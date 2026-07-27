import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { Order, OrderStatus, PaymentStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import {
  OrderShipping,
  ShippingStatus,
} from './entities/order-shipping.entity';
import {
  OrderPayment,
  PaymentMethod,
  PaymentTransactionStatus,
} from './entities/order-payment.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import {
  CreateOrderDto,
  UpdateOrderDto,
  ChangeOrderStatusDto,
  CancelOrderDto,
  AddPaymentDto,
  UpdateShippingDto,
  OrderQueryDto,
} from './dto/order.dto';
import {
  DATA_SOURCE,
  ORDER_ITEM_REPOSITORY,
  ORDER_PAYMENT_REPOSITORY,
  ORDER_REPOSITORY,
  // ORDER_SHIPPING_REPOSITORY,
  ORDER_STATUS_HISTORY_REPOSITORY,
  PRODUCT_REPOSITORY,
  PRODUCT_VARIANT_REPOSITORY,
} from 'common/const';

/** Luồng trạng thái hợp lệ: key → các trạng thái có thể chuyển sang */
const VALID_TRANSITIONS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.READY_TO_SHIP, OrderStatus.CANCELLED],
  [OrderStatus.READY_TO_SHIP]: [OrderStatus.SHIPPING, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPING]: [OrderStatus.DELIVERED, OrderStatus.RETURN_REQUESTED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURN_REQUESTED],
  [OrderStatus.RETURN_REQUESTED]: [
    OrderStatus.RETURNING,
    OrderStatus.CONFIRMED,
  ],
  [OrderStatus.RETURNING]: [OrderStatus.RETURNED],
  [OrderStatus.RETURNED]: [OrderStatus.REFUNDED],
};

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepo: Repository<Order>,
    @Inject(ORDER_ITEM_REPOSITORY)
    // private readonly itemRepo: Repository<OrderItem>,
    // @Inject(ORDER_SHIPPING_REPOSITORY)
    private readonly shippingRepo: Repository<OrderShipping>,
    @Inject(ORDER_PAYMENT_REPOSITORY)
    private readonly paymentRepo: Repository<OrderPayment>,
    @Inject(ORDER_STATUS_HISTORY_REPOSITORY)
    private readonly historyRepo: Repository<OrderStatusHistory>,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: Repository<Product>,
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variantRepo: Repository<ProductVariant>,

    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
  ) {}

  // ─── Tạo đơn hàng ────────────────────────────────────────────────────────

  async create(dto: CreateOrderDto): Promise<Order | null> {
    return this.dataSource.transaction(async (manager) => {
      // 1. Tính tiền từng dòng
      let subtotal = 0;
      const orderItems: Partial<OrderItem>[] = [];

      for (const itemDto of dto.items) {
        const { product, variant } = await this.resolveProduct(
          itemDto.productId,
          itemDto.variantId,
        );

        const effectivePrice = this.getEffectivePrice(product, variant!);
        const lineDiscount = itemDto.discountAmount ?? 0;
        const lineTotal = effectivePrice * itemDto.quantity - lineDiscount;
        subtotal += lineTotal;

        orderItems.push({
          productId: product.id,
          variantId: variant?.id ?? null!,
          productName: product.name,
          sku: variant?.sku ?? product.sku,
          variantName: variant?.displayName ?? null!,
          imageUrl: variant?.imageUrl ?? null!,
          originalQuantity: itemDto.quantity,
          quantity: itemDto.quantity,
          originalPrice: product.price,
          unitPrice: effectivePrice,
          discountAmount: lineDiscount,
          lineTotal,
          weightGram: variant?.weightGram ?? product.weightGram ?? 0,
          isBulky: product.isBulky ?? false,
          note: itemDto.note,
        });
      }

      // 2. Tính tổng đơn
      const discount = dto.discountAmount ?? 0;
      const shippingFee = 0; // Sẽ tính sau qua ShippingModule nếu có
      const totalAmount = Math.max(0, subtotal - discount + shippingFee);
      const code = await this.generateCode(manager);

      // 3. Tạo đơn hàng
      const order = manager.create(Order, {
        code,
        customerId: dto.customerId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        customerEmail: dto.customerEmail,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
        channel: dto.channel,
        shopLocationId: dto.shopLocationId,
        subtotal,
        discountAmount: discount,
        couponCode: dto.couponCode,
        shippingFee,
        totalAmount,
        paidAmount: 0,
        customerNote: dto.customerNote,
        internalNote: dto.internalNote,
        assignedTo: dto.assignedTo,
      });
      const savedOrder = await manager.save(Order, order);

      // 4. Lưu items
      const items = orderItems.map((i) =>
        manager.create(OrderItem, { ...i, orderId: savedOrder.id }),
      );
      await manager.save(OrderItem, items);

      // 5. Tạo shipping
      const addr = dto.shippingAddress;
      const shipping = manager.create(OrderShipping, {
        orderId: savedOrder.id,
        status: ShippingStatus.PENDING,
        recipientName: addr.recipientName,
        recipientPhone: addr.recipientPhone,
        fullAddress: addr.fullAddress,
        ward: addr.ward,
        district: addr.district,
        city: addr.city,
        latitude: addr.latitude,
        longitude: addr.longitude,
        shippingFee,
        codAmount:
          dto.paymentMethod === ('cod' as PaymentMethod) ? totalAmount : 0,
      });
      await manager.save(OrderShipping, shipping);

      // 6. Ghi lịch sử trạng thái

      const saveHistory = manager.create(OrderStatusHistory, {
        orderId: savedOrder.id,
        reason: 'Đơn hàng được tạo',
        toStatus: OrderStatus.PENDING,
        fromStatus: null!,
      });

      await manager.save(OrderStatusHistory, saveHistory);

      return manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: ['items', 'shippings', 'payments', 'statusHistory'],
      });
    });
  }

  // ─── Lấy đơn hàng ────────────────────────────────────────────────────────

  async findAll(query: OrderQueryDto) {
    const {
      status,
      customerId,
      shopLocationId,
      channel,
      search,
      fromDate,
      toDate,
      minAmount,
      maxAmount,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      page = 1,
      limit = 20,
    } = query;

    const qb = this.orderRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.shippings', 'shipping')
      .where('o.deletedAt IS NULL');

    if (status) qb.andWhere('o.status = :status', { status });
    if (customerId) qb.andWhere('o.customerId = :customerId', { customerId });
    if (shopLocationId)
      qb.andWhere('o.shopLocationId = :shopLocationId', { shopLocationId });
    if (channel) qb.andWhere('o.channel = :channel', { channel });
    if (minAmount) qb.andWhere('o.totalAmount >= :minAmount', { minAmount });
    if (maxAmount) qb.andWhere('o.totalAmount <= :maxAmount', { maxAmount });
    if (fromDate)
      qb.andWhere('o.createdAt >= :fromDate', { fromDate: new Date(fromDate) });
    if (toDate)
      qb.andWhere('o.createdAt <= :toDate', { toDate: new Date(toDate) });
    if (search) {
      qb.andWhere(
        '(o.code ILIKE :s OR o.customerName ILIKE :s OR o.customerPhone ILIKE :s)',
        { s: `%${search}%` },
      );
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy(`o.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data: data.map((o) => this.formatOrder(o)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: [
        'items',
        'items.product',
        'items.variant',
        'shippings',
        'payments',
        'statusHistory',
        'shopLocation',
      ],
    });
    if (!order)
      throw new NotFoundException(`Không tìm thấy đơn hàng ID: ${id}`);
    return order;
  }

  async findByCode(code: string): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { code },
      relations: [
        'items',
        'items.product',
        'items.variant',
        'shippings',
        'payments',
        'statusHistory',
      ],
    });
    if (!order) throw new NotFoundException(`Không tìm thấy đơn hàng: ${code}`);
    return order;
  }

  // ─── Cập nhật ────────────────────────────────────────────────────────────

  async update(id: number, dto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Không thể cập nhật đơn hàng đã huỷ');
    }
    await this.orderRepo.update(id, dto);
    return this.findOne(id);
  }

  // ─── Thay đổi trạng thái ─────────────────────────────────────────────────

  async changeStatus(
    id: number,
    dto: ChangeOrderStatusDto,
  ): Promise<Order | null> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, { where: { id } });
      if (!order)
        throw new NotFoundException(`Không tìm thấy đơn hàng ID: ${id}`);

      this.assertValidTransition(order.status, dto.status);

      // Cập nhật timestamp tương ứng
      const timestamps: Partial<Order> = {};
      if (dto.status === OrderStatus.CONFIRMED)
        timestamps.confirmedAt = new Date();
      if (dto.status === OrderStatus.SHIPPING)
        timestamps.shippedAt = new Date();
      if (dto.status === OrderStatus.DELIVERED)
        timestamps.deliveredAt = new Date();
      if (dto.status === OrderStatus.CANCELLED)
        timestamps.cancelledAt = new Date();

      await manager.update(Order, id, { status: dto.status, ...timestamps });

      // Ghi lịch sử
      await manager.save(
        OrderStatusHistory,
        manager.create(OrderStatusHistory, {
          orderId: id,
          fromStatus: order.status,
          toStatus: dto.status,
          reason: dto.reason,
          createdBy: dto.createdBy,
          createdByName: dto.createdByName,
        }),
      );

      return manager.findOne(Order, {
        where: { id },
        relations: ['items', 'shippings', 'payments', 'statusHistory'],
      });
    });
  }

  // ─── Huỷ đơn ─────────────────────────────────────────────────────────────

  async cancel(id: number, dto: CancelOrderDto): Promise<Order | null> {
    const order = await this.findOne(id);
    if (!order.isCancellable) {
      throw new BadRequestException(
        `Không thể huỷ đơn ở trạng thái "${order.status}". Chỉ huỷ được khi đang chờ hoặc đã xác nhận.`,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      await manager.update(Order, id, {
        status: OrderStatus.CANCELLED,
        cancelReason: dto.reason,
        cancelledAt: new Date(),
      });

      await manager.save(
        OrderStatusHistory,
        manager.create(OrderStatusHistory, {
          orderId: id,
          fromStatus: order.status,
          toStatus: OrderStatus.CANCELLED,
          reason: dto.reason,
          createdBy: dto.createdBy,
        }),
      );

      return manager.findOne(Order, {
        where: { id },
        relations: ['items', 'shippings', 'statusHistory'],
      });
    });
  }

  // ─── Xác nhận đơn (shortcut) ─────────────────────────────────────────────

  async confirm(id: number, staffId?: number): Promise<Order | null> {
    return this.changeStatus(id, {
      status: OrderStatus.CONFIRMED,
      reason: 'Đơn hàng đã được xác nhận',
      createdBy: staffId,
    });
  }

  // ─── Thanh toán ──────────────────────────────────────────────────────────

  async addPayment(orderId: number, dto: AddPaymentDto): Promise<OrderPayment> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, { where: { id: orderId } });
      if (!order)
        throw new NotFoundException(`Không tìm thấy đơn hàng ID: ${orderId}`);
      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException(
          'Không thể thêm thanh toán vào đơn đã huỷ',
        );
      }
      if (dto.amount > order.remainingAmount) {
        throw new BadRequestException(
          `Số tiền thanh toán (${this.formatVND(dto.amount)}) vượt quá số tiền còn lại (${this.formatVND(order.remainingAmount)})`,
        );
      }

      const payment = manager.create(OrderPayment, {
        orderId,
        method: dto.method,
        status: PaymentTransactionStatus.SUCCESS,
        amount: dto.amount,
        transactionRef: dto.transactionRef,
        bankTransactionId: dto.bankTransactionId,
        bankCode: dto.bankCode,
        note: dto.note,
        createdBy: dto.createdBy,
        paidAt: new Date(),
      });
      const savedPayment = await manager.save(OrderPayment, payment);

      // Cập nhật paidAmount & paymentStatus
      const newPaid = order.paidAmount + dto.amount;
      const totalAmount = order.totalAmount;
      const paymentStatus =
        newPaid >= totalAmount
          ? PaymentStatus.PAID
          : newPaid > 0
            ? PaymentStatus.PARTIALLY_PAID
            : PaymentStatus.UNPAID;

      await manager.update(Order, orderId, {
        paidAmount: newPaid,
        paymentStatus,
      });

      return savedPayment;
    });
  }

  async getPayments(orderId: number): Promise<OrderPayment[]> {
    await this.findOne(orderId);
    return this.paymentRepo.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  // ─── Giao hàng ───────────────────────────────────────────────────────────

  async updateShipping(
    orderId: number,
    dto: UpdateShippingDto,
  ): Promise<OrderShipping | null> {
    const shipping = await this.shippingRepo.findOne({ where: { orderId } });
    if (!shipping)
      throw new NotFoundException(
        `Không tìm thấy thông tin giao hàng cho đơn #${orderId}`,
      );

    const update = { ...dto };
    if (dto.estimatedDeliveryAt) {
      update.estimatedDeliveryAt = new Date(
        dto.estimatedDeliveryAt,
      ).toDateString();
    }
    await this.shippingRepo.update(shipping.id, update);
    return this.shippingRepo.findOne({ where: { id: shipping.id } });
  }

  async markShipped(
    orderId: number,
    trackingCode?: string,
    staffId?: number,
  ): Promise<Order | null> {
    return this.dataSource.transaction(async (manager) => {
      await manager.update(
        OrderShipping,
        { orderId },
        {
          status: ShippingStatus.IN_TRANSIT,
          trackingCode: trackingCode,
          pickedUpAt: new Date(),
        },
      );

      return this.changeStatus(orderId, {
        status: OrderStatus.SHIPPING,
        reason: trackingCode
          ? `Đã giao vận chuyển. Mã vận đơn: ${trackingCode}`
          : 'Đã giao vận chuyển',
        createdBy: staffId,
      });
    });
  }

  async markDelivered(
    orderId: number,
    staffId?: number,
  ): Promise<Order | null> {
    await this.shippingRepo.update(
      { orderId },
      {
        status: ShippingStatus.DELIVERED,
        deliveredAt: new Date(),
      },
    );

    return this.changeStatus(orderId, {
      status: OrderStatus.DELIVERED,
      reason: 'Giao hàng thành công',
      createdBy: staffId,
    });
  }

  async markDeliveryFailed(
    orderId: number,
    reason: string,
  ): Promise<OrderShipping | null> {
    const shipping = await this.shippingRepo.findOne({ where: { orderId } });
    if (!shipping)
      throw new NotFoundException(`Không tìm thấy thông tin giao hàng`);

    await this.shippingRepo.update(shipping.id, {
      status: ShippingStatus.FAILED,
      failedAttempts: (shipping.failedAttempts || 0) + 1,
      failureReason: reason,
    });

    return this.shippingRepo.findOne({ where: { id: shipping.id } });
  }

  // ─── Lịch sử trạng thái ──────────────────────────────────────────────────

  async getStatusHistory(orderId: number): Promise<OrderStatusHistory[]> {
    await this.findOne(orderId);
    return this.historyRepo.find({
      where: { orderId },
      order: { createdAt: 'ASC' },
    });
  }

  // ─── Thống kê ────────────────────────────────────────────────────────────

  async getStats(shopLocationId?: number) {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .where('o.deletedAt IS NULL');
    if (shopLocationId)
      qb.andWhere('o.shopLocationId = :shopLocationId', { shopLocationId });

    const [
      total,
      pending,
      confirmed,
      processing,
      shipping,
      delivered,
      cancelled,
    ] = await Promise.all([
      qb.getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.PENDING })
        .getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.CONFIRMED })
        .getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.PROCESSING })
        .getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.SHIPPING })
        .getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.DELIVERED })
        .getCount(),
      qb
        .clone()
        .andWhere('o.status = :s', { s: OrderStatus.CANCELLED })
        .getCount(),
    ]);

    const revenue = await qb
      .clone()
      .andWhere('o.status = :s', { s: OrderStatus.DELIVERED })
      .select('SUM(o.totalAmount)', 'total')
      .getRawOne<{ total: string | null }>();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRevenue = await qb
      .clone()
      .andWhere('o.status = :s', { s: OrderStatus.DELIVERED })
      .andWhere('o.deliveredAt >= :today', { today })
      .select('SUM(o.totalAmount)', 'total')
      .getRawOne<{ total: string | null }>();

    return {
      total,
      byStatus: {
        pending,
        confirmed,
        processing,
        shipping,
        delivered,
        cancelled,
      },
      revenue: {
        total: Number(revenue?.total ?? 0),
        totalFormatted: this.formatVND(Number(revenue?.total ?? 0)),
        today: Number(todayRevenue?.total ?? 0),
        todayFormatted: this.formatVND(Number(todayRevenue?.total ?? 0)),
      },
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private async resolveProduct(productId: number, variantId?: number) {
    const product = await this.productRepo.findOne({
      where: { id: productId },
    });
    if (!product)
      throw new NotFoundException(`Không tìm thấy sản phẩm ID: ${productId}`);

    let variant: ProductVariant | null = null;
    if (variantId) {
      variant = await this.variantRepo.findOne({ where: { id: variantId } });
      if (!variant)
        throw new NotFoundException(`Không tìm thấy biến thể ID: ${variantId}`);
    }

    return { product, variant };
  }

  private getEffectivePrice(
    product: Product,
    variant?: ProductVariant,
  ): number {
    if (variant?.price != null) return variant.salePrice ?? variant.price;
    return product.salePrice ?? product.price;
  }

  private assertValidTransition(from: OrderStatus, to: OrderStatus): void {
    const allowed = VALID_TRANSITIONS[from] ?? [];
    if (!allowed.includes(to)) {
      throw new BadRequestException(
        `Không thể chuyển trạng thái từ "${from}" sang "${to}". Cho phép: ${allowed.join(', ') || 'không có'}`,
      );
    }
  }

  private async generateCode(manager: EntityManager): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await manager.count(Order);
    return `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  private formatOrder(order: Order) {
    return {
      ...order,
      remainingAmount: order.remainingAmount,
      remainingAmountFormatted: this.formatVND(order.remainingAmount),
      totalAmountFormatted: this.formatVND(order.totalAmount),
      paidAmountFormatted: this.formatVND(order.paidAmount),
      isCancellable: order.isCancellable,
      isPaid: order.isPaid,
    };
  }

  formatVND(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }
}
