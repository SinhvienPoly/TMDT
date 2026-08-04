import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import {
  Repository,
  DataSource,
  EntityManager,
  ObjectLiteral,
  EntityTarget,
} from 'typeorm';
import {
  InventoryTransaction,
  TransactionType,
  TransactionStatus,
} from './entities/inventory-transaction.entity';
import { InventoryStock } from './entities/inventory-stock.entity';
import {
  PurchaseOrder,
  PurchaseOrderStatus,
} from './entities/purchase-order.entity';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity';
import {
  StockTransfer,
  TransferStatus,
} from './entities/stock-transfer.entity';
import { StockTransferItem } from './entities/stock-transfer-item.entity';
import { Stocktake, StocktakeStatus } from './entities/stocktake.entity';
import { StocktakeItem } from './entities/stocktake-item.entity';
import {
  CreateTransactionDto,
  CreatePurchaseOrderDto,
  ReceivePurchaseOrderDto,
  CreateStockTransferDto,
  CreateStocktakeDto,
  InventoryQueryDto,
} from './dto/inventory.dto';
import {
  DATA_SOURCE,
  INVENTORY_STOCK_REPOSITORY,
  INVENTORY_TRANSACTION_REPOSITORY,
  PURCHASE_ORDER_ITEMS_REPOSITORY,
  PURCHASE_ORDER_REPOSITORY,
  STOCK_TAKE_REPOSITORY,
  STOCK_TRANSFER_ITEMS_REPOSITORY,
  STOCK_TRANSFER_REPOSITORY,
} from 'common/const';

/** Các loại giao dịch XUẤT hàng (quantity sẽ được lưu âm) */
const OUTBOUND_TYPES = new Set([
  TransactionType.SALE_OUT,
  TransactionType.RETURN_OUT,
  TransactionType.TRANSFER_OUT,
  TransactionType.ADJUSTMENT_OUT,
  TransactionType.DAMAGE_OUT,
  TransactionType.SAMPLE_OUT,
  TransactionType.RESERVE,
]);

@Injectable()
export class InventoryService {
  constructor(
    @Inject(INVENTORY_TRANSACTION_REPOSITORY)
    private readonly txRepo: Repository<InventoryTransaction>,
    @Inject(INVENTORY_STOCK_REPOSITORY)
    private readonly stockRepo: Repository<InventoryStock>,
    @Inject(PURCHASE_ORDER_REPOSITORY)
    private readonly poRepo: Repository<PurchaseOrder>,
    @Inject(PURCHASE_ORDER_ITEMS_REPOSITORY)
    private readonly poItemRepo: Repository<PurchaseOrderItem>,
    @Inject(STOCK_TRANSFER_REPOSITORY)
    private readonly transferRepo: Repository<StockTransfer>,
    @Inject(STOCK_TRANSFER_ITEMS_REPOSITORY)
    private readonly transferItemRepo: Repository<StockTransferItem>,
    @Inject(STOCK_TAKE_REPOSITORY)
    private readonly stocktakeRepo: Repository<Stocktake>,
    @Inject(STOCK_TRANSFER_ITEMS_REPOSITORY)
    private readonly stocktakeItemRepo: Repository<StocktakeItem>,

    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
  ) {}

  // ════════════════════════════════════════════════════════════════════════════
  // GIAO DỊCH KHO (InventoryTransaction)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Tạo một giao dịch kho bất kỳ và cập nhật InventoryStock
   */
  async createTransaction(
    dto: CreateTransactionDto,
  ): Promise<InventoryTransaction> {
    return this.dataSource.transaction(async (manager) => {
      // 1. Lấy hoặc tạo bản ghi stock
      const stock = await this.getOrCreateStock(
        manager,
        dto.productId,
        dto.variantId!,
        dto.shopLocationId,
      );

      // 2. Tính quantity thực (âm nếu xuất)
      const isOutbound = OUTBOUND_TYPES.has(dto.type);
      const quantity = isOutbound
        ? -Math.abs(dto.quantity)
        : Math.abs(dto.quantity);

      // 3. Kiểm tra tồn kho đủ khi xuất
      if (isOutbound && dto.type !== TransactionType.RESERVE) {
        const available = stock.quantityOnHand - stock.quantityReserved;
        if (available < dto.quantity) {
          throw new BadRequestException(
            `Tồn kho không đủ. Có thể xuất: ${available}, yêu cầu: ${dto.quantity}`,
          );
        }
      }

      const stockBefore = stock.quantityOnHand;
      const stockAfter = stockBefore + quantity;

      // 4. Tạo transaction
      const tx = manager.create(InventoryTransaction, {
        productId: dto.productId,
        variantId: dto.variantId,
        shopLocationId: dto.shopLocationId,
        type: dto.type,
        status: TransactionStatus.CONFIRMED,
        quantity,
        stockBefore,
        stockAfter,
        unitPrice: dto.unitPrice,
        totalValue: dto.unitPrice ? Math.abs(quantity) * dto.unitPrice : null!,
        referenceType: dto.referenceType,
        referenceId: dto.referenceId,
        referenceCode: dto.referenceCode,
        partnerName: dto.partnerName,
        destinationShopId: dto.destinationShopId,
        note: dto.note,
      });
      const savedTx = await manager.save(InventoryTransaction, tx);

      // 5. Cập nhật stock snapshot
      await this.updateStockAfterTransaction(manager, stock, savedTx);

      return savedTx;
    });
  }

  /**
   * Huỷ / đảo ngược một giao dịch
   */
  async reverseTransaction(
    txId: number,
    note: string,
  ): Promise<InventoryTransaction> {
    const original = await this.txRepo.findOne({ where: { id: txId } });
    if (!original)
      throw new NotFoundException(`Không tìm thấy giao dịch ID: ${txId}`);
    if (original.status === TransactionStatus.CANCELLED) {
      throw new BadRequestException('Giao dịch đã bị huỷ');
    }

    return this.dataSource.transaction(async (manager) => {
      // Đổi loại giao dịch ngược chiều
      const reverseType = this.getReverseType(original.type);
      const reverseDto: CreateTransactionDto = {
        productId: original.productId,
        variantId: original.variantId,
        shopLocationId: original.shopLocationId,
        type: reverseType,
        quantity: Math.abs(original.quantity),
        unitPrice: original.unitPrice,
        referenceType: 'reversal',
        referenceId: String(original.id),
        note: note || `Đảo ngược giao dịch #${original.id}`,
      };

      await manager.update(InventoryTransaction, txId, {
        status: TransactionStatus.CANCELLED,
      });
      return this.createTransaction(reverseDto);
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PHIẾU NHẬP HÀNG (PurchaseOrder)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Tạo phiếu nhập hàng
   */
  async createPurchaseOrder(
    dto: CreatePurchaseOrderDto,
  ): Promise<PurchaseOrder | null> {
    return this.dataSource.transaction(async (manager) => {
      const code = await this.generateCode('PO', manager, PurchaseOrder);

      // Tính tổng tiền
      let subtotal = 0;
      const items = dto.items.map((item) => {
        const lineTotal =
          item.quantityOrdered * item.unitPrice - (item.discountAmount || 0);
        subtotal += lineTotal;
        return manager.create(PurchaseOrderItem, {
          ...item,
          lineTotal,
          discountAmount: item.discountAmount || 0,
        });
      });

      const totalAmount =
        subtotal -
        0 + // discount toàn đơn (mở rộng sau)
        (dto.shippingCost || 0) +
        (dto.taxAmount || 0);

      const po = manager.create(PurchaseOrder, {
        code,
        supplierName: dto.supplierName,
        supplierPhone: dto.supplierPhone,
        supplierAddress: dto.supplierAddress,
        shopLocationId: dto.shopLocationId,
        shippingCost: dto.shippingCost || 0,
        taxAmount: dto.taxAmount || 0,
        subtotal,
        totalAmount,
        expectedAt: dto.expectedAt ? new Date(dto.expectedAt) : null!,
        note: dto.note,
        status: PurchaseOrderStatus.ORDERED,
      });

      const savedPO = await manager.save(PurchaseOrder, po);
      for (const item of items) {
        item.purchaseOrderId = savedPO.id;
      }
      await manager.save(PurchaseOrderItem, items);

      return manager.findOne(PurchaseOrder, {
        where: { id: savedPO.id },
        relations: ['items', 'items.product', 'shopLocation'],
      });
    });
  }

  /**
   * Nhận hàng vào kho theo phiếu nhập
   */
  async receivePurchaseOrder(
    poId: number,
    dto: ReceivePurchaseOrderDto,
  ): Promise<PurchaseOrder | null> {
    const po = await this.poRepo.findOne({
      where: { id: poId },
      relations: ['items'],
    });
    if (!po) throw new NotFoundException(`Không tìm thấy phiếu nhập #${poId}`);
    if (po.status === PurchaseOrderStatus.CANCELLED) {
      throw new BadRequestException('Phiếu nhập đã bị huỷ');
    }

    return this.dataSource.transaction(async (manager) => {
      for (const receiveItem of dto.items) {
        const item = po.items.find((i) => i.id === receiveItem.itemId);
        if (!item) continue;

        const remaining = item.quantityOrdered - item.quantityReceived;
        const qty = Math.min(receiveItem.quantityReceived, remaining);
        if (qty <= 0) continue;

        // Tạo giao dịch nhập kho
        await this.createTransaction({
          productId: item.productId,
          variantId: item.variantId,
          shopLocationId: po.shopLocationId,
          type: TransactionType.PURCHASE_IN,
          quantity: qty,
          unitPrice: item.unitPrice,
          referenceType: 'purchase_order',
          referenceId: String(po.id),
          referenceCode: po.code,
          partnerName: po.supplierName,
          note: dto.note,
        });

        await manager.update(PurchaseOrderItem, item.id, {
          quantityReceived: item.quantityReceived + qty,
        });
      }

      // Cập nhật trạng thái PO
      const updatedItems = await this.poItemRepo.find({
        where: { purchaseOrderId: poId },
      });
      const allReceived = updatedItems.every(
        (i) => i.quantityReceived >= i.quantityOrdered,
      );
      const anyReceived = updatedItems.some((i) => i.quantityReceived > 0);

      await manager.update(PurchaseOrder, poId, {
        status: allReceived
          ? PurchaseOrderStatus.RECEIVED
          : anyReceived
            ? PurchaseOrderStatus.PARTIAL
            : po.status,
        receivedAt: allReceived ? new Date() : null!,
      });

      return this.poRepo.findOne({
        where: { id: poId },
        relations: ['items', 'shopLocation'],
      });
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // CHUYỂN KHO (StockTransfer)
  // ════════════════════════════════════════════════════════════════════════════

  async createStockTransfer(
    dto: CreateStockTransferDto,
  ): Promise<StockTransfer | null> {
    if (dto.fromShopId === dto.toShopId) {
      throw new BadRequestException(
        'Kho nguồn và kho đích không được trùng nhau',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const code = await this.generateCode('ST', manager, StockTransfer);

      const transfer = manager.create(StockTransfer, {
        code,
        fromShopId: dto.fromShopId,
        toShopId: dto.toShopId,
        reason: dto.reason,
        expectedAt: dto.expectedAt ? new Date(dto.expectedAt) : null!,
        note: dto.note,
        status: TransferStatus.APPROVED,
      });
      const saved = await manager.save(StockTransfer, transfer);

      const items = dto.items.map((i) =>
        manager.create(StockTransferItem, { ...i, stockTransferId: saved.id }),
      );
      await manager.save(StockTransferItem, items);

      return manager.findOne(StockTransfer, {
        where: { id: saved.id },
        relations: ['items', 'fromShop', 'toShop'],
      });
    });
  }

  /**
   * Xác nhận xuất hàng khỏi kho nguồn
   */
  async shipTransfer(
    transferId: number,
    note?: string,
  ): Promise<StockTransfer | null> {
    const transfer = await this.transferRepo.findOne({
      where: { id: transferId },
      relations: ['items'],
    });
    if (!transfer)
      throw new NotFoundException(
        `Không tìm thấy phiếu chuyển kho #${transferId}`,
      );
    if (transfer.status !== TransferStatus.APPROVED) {
      throw new BadRequestException('Phiếu chuyển kho chưa được duyệt');
    }

    return this.dataSource.transaction(async (manager) => {
      for (const item of transfer.items) {
        // Xuất khỏi kho nguồn
        await this.createTransaction({
          productId: item.productId,
          variantId: item.variantId,
          shopLocationId: transfer.fromShopId,
          type: TransactionType.TRANSFER_OUT,
          quantity: item.quantityRequested,
          destinationShopId: transfer.toShopId,
          referenceType: 'stock_transfer',
          referenceId: String(transfer.id),
          referenceCode: transfer.code,
          note: note || `Chuyển kho ${transfer.code}`,
        });

        await manager.update(StockTransferItem, item.id, {
          quantityShipped: item.quantityRequested,
        });
      }

      await manager.update(StockTransfer, transferId, {
        status: TransferStatus.SHIPPING,
        shippedAt: new Date(),
      });

      return this.transferRepo.findOne({
        where: { id: transferId },
        relations: ['items', 'fromShop', 'toShop'],
      });
    });
  }

  /**
   * Xác nhận kho đích nhận hàng
   */
  async receiveTransfer(
    transferId: number,
    note?: string,
  ): Promise<StockTransfer | null> {
    const transfer = await this.transferRepo.findOne({
      where: { id: transferId },
      relations: ['items'],
    });
    if (!transfer)
      throw new NotFoundException(
        `Không tìm thấy phiếu chuyển kho #${transferId}`,
      );
    if (transfer.status !== TransferStatus.SHIPPING) {
      throw new BadRequestException('Hàng chưa được xuất kho');
    }

    return this.dataSource.transaction(async (manager) => {
      for (const item of transfer.items) {
        // Nhập vào kho đích
        await this.createTransaction({
          productId: item.productId,
          variantId: item.variantId,
          shopLocationId: transfer.toShopId,
          type: TransactionType.TRANSFER_IN,
          quantity: item.quantityShipped,
          referenceType: 'stock_transfer',
          referenceId: String(transfer.id),
          referenceCode: transfer.code,
          note: note || `Nhận chuyển kho ${transfer.code}`,
        });

        await manager.update(StockTransferItem, item.id, {
          quantityReceived: item.quantityShipped,
        });
      }

      await manager.update(StockTransfer, transferId, {
        status: TransferStatus.RECEIVED,
        receivedAt: new Date(),
      });

      return this.transferRepo.findOne({
        where: { id: transferId },
        relations: ['items', 'fromShop', 'toShop'],
      });
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // KIỂM KÊ (Stocktake)
  // ════════════════════════════════════════════════════════════════════════════

  async createStocktake(dto: CreateStocktakeDto): Promise<Stocktake | null> {
    return this.dataSource.transaction(async (manager) => {
      const code = await this.generateCode('SK', manager, Stocktake);

      const stocktake = manager.create(Stocktake, {
        code,
        shopLocationId: dto.shopLocationId,
        note: dto.note,
        status: StocktakeStatus.IN_PROGRESS,
        totalItems: dto.items.length,
      });
      const saved = await manager.save(Stocktake, stocktake);

      // Lấy tồn kho hiện tại của từng sản phẩm
      let discrepancyItems = 0;
      let totalDiscrepancyValue = 0;

      const stocktakeItems: StocktakeItem[] = [];
      for (const itemDto of dto.items) {
        const stock = await this.stockRepo.findOne({
          where: {
            productId: itemDto.productId,
            variantId: itemDto.variantId ?? null!,
            shopLocationId: dto.shopLocationId,
          },
        });

        const quantitySystem = stock?.quantityOnHand ?? 0;
        const discrepancy = itemDto.quantityActual - quantitySystem;
        const unitCostPrice = stock?.averageCostPrice ?? 0;
        const discrepancyValue = discrepancy * unitCostPrice;

        if (discrepancy !== 0) {
          discrepancyItems++;
          totalDiscrepancyValue += discrepancyValue;
        }

        stocktakeItems.push(
          manager.create(StocktakeItem, {
            stocktakeId: saved.id,
            productId: itemDto.productId,
            variantId: itemDto.variantId,
            quantitySystem,
            quantityActual: itemDto.quantityActual,
            discrepancy,
            unitCostPrice,
            discrepancyValue,
            note: itemDto.note,
          }),
        );
      }

      await manager.save(StocktakeItem, stocktakeItems);
      await manager.update(Stocktake, saved.id, {
        discrepancyItems,
        totalDiscrepancyValue,
      });

      return manager.findOne(Stocktake, {
        where: { id: saved.id },
        relations: ['items', 'shopLocation'],
      });
    });
  }

  /**
   * Hoàn thành kiểm kê - áp dụng điều chỉnh tồn kho
   */
  async completeStocktake(
    stocktakeId: number,
    note?: string,
  ): Promise<Stocktake | null> {
    const stocktake = await this.stocktakeRepo.findOne({
      where: { id: stocktakeId },
      relations: ['items'],
    });
    if (!stocktake)
      throw new NotFoundException(
        `Không tìm thấy phiếu kiểm kê #${stocktakeId}`,
      );
    if (stocktake.status !== StocktakeStatus.IN_PROGRESS) {
      throw new BadRequestException(
        'Phiếu kiểm kê không ở trạng thái đang kiểm',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      for (const item of stocktake.items) {
        if (item.discrepancy === 0) continue;

        // Tạo giao dịch điều chỉnh
        await this.createTransaction({
          productId: item.productId,
          variantId: item.variantId,
          shopLocationId: stocktake.shopLocationId,
          type:
            item.discrepancy > 0
              ? TransactionType.ADJUSTMENT_IN
              : TransactionType.ADJUSTMENT_OUT,
          quantity: Math.abs(item.discrepancy),
          unitPrice: item.unitCostPrice,
          referenceType: 'stocktake',
          referenceId: String(stocktake.id),
          referenceCode: stocktake.code,
          note: note || `Điều chỉnh kiểm kê ${stocktake.code}`,
        });
      }

      await manager.update(Stocktake, stocktakeId, {
        status: StocktakeStatus.COMPLETED,
        completedAt: new Date(),
      });

      return this.stocktakeRepo.findOne({
        where: { id: stocktakeId },
        relations: ['items', 'shopLocation'],
      });
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // QUERY & BÁO CÁO
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Lấy tồn kho hiện tại của sản phẩm
   */
  async getStock(productId: number, shopLocationId?: number) {
    const where = { productId, shopLocationId };
    if (shopLocationId) where.shopLocationId = shopLocationId;

    const stocks = await this.stockRepo.find({
      where,
      relations: ['shopLocation', 'variant'],
      order: { shopLocationId: 'ASC' },
    });

    return stocks.map((s) => ({
      ...s,
      quantityAvailable: s.quantityAvailable,
      totalInventoryValueFormatted: this.formatVND(s.totalInventoryValue),
      averageCostPriceFormatted: this.formatVND(s.averageCostPrice),
    }));
  }

  /**
   * Lấy lịch sử giao dịch
   */
  async getTransactionHistory(query: InventoryQueryDto) {
    const {
      productId,
      shopLocationId,
      type,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
    } = query;

    const qb = this.txRepo
      .createQueryBuilder('tx')
      .leftJoinAndSelect('tx.product', 'product')
      .leftJoinAndSelect('tx.variant', 'variant')
      .leftJoinAndSelect('tx.shopLocation', 'shop')
      .orderBy('tx.createdAt', 'DESC');

    if (productId) qb.andWhere('tx.productId = :productId', { productId });
    if (shopLocationId)
      qb.andWhere('tx.shopLocationId = :shopLocationId', { shopLocationId });
    if (type) qb.andWhere('tx.type = :type', { type });
    if (fromDate)
      qb.andWhere('tx.createdAt >= :fromDate', {
        fromDate: new Date(fromDate),
      });
    if (toDate)
      qb.andWhere('tx.createdAt <= :toDate', { toDate: new Date(toDate) });

    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data: data.map((tx) => ({
        ...tx,
        direction: tx.isInbound ? 'Nhập' : 'Xuất',
        absoluteQuantity: tx.absoluteQuantity,
        totalValueFormatted: tx.totalValue
          ? this.formatVND(tx.totalValue)
          : null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Báo cáo tồn kho thấp
   */
  async getLowStockReport(shopLocationId?: number) {
    const qb = this.stockRepo
      .createQueryBuilder('stock')
      .leftJoinAndSelect('stock.product', 'product')
      .leftJoinAndSelect('stock.variant', 'variant')
      .leftJoinAndSelect('stock.shopLocation', 'shop')
      .where('stock.isLowStock = true OR stock.isOutOfStock = true')
      .orderBy('stock.quantityOnHand', 'ASC');

    if (shopLocationId) {
      qb.andWhere('stock.shopLocationId = :shopLocationId', { shopLocationId });
    }

    const stocks = await qb.getMany();
    return stocks.map((s) => ({
      productId: s.productId,
      productName: s.product?.name,
      variantId: s.variantId,
      variantName: s.variant?.displayName,
      shopName: s.shopLocation?.name,
      quantityOnHand: s.quantityOnHand,
      quantityAvailable: s.quantityAvailable,
      quantityReserved: s.quantityReserved,
      lowStockThreshold: s.lowStockThreshold,
      status: s.isOutOfStock ? '🔴 Hết hàng' : '🟡 Sắp hết',
    }));
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ════════════════════════════════════════════════════════════════════════════

  private async getOrCreateStock(
    manager: EntityManager,
    productId: number,
    variantId: number,
    shopLocationId: number,
  ): Promise<InventoryStock> {
    let stock = await manager.findOne(InventoryStock, {
      where: { productId, variantId: variantId ?? null, shopLocationId },
    });
    if (!stock) {
      stock = manager.create(InventoryStock, {
        productId,
        variantId: variantId || null!,
        shopLocationId,
        quantityOnHand: 0,
        quantityReserved: 0,
        quantityIncoming: 0,
        averageCostPrice: 0,
        totalInventoryValue: 0,
      });
      stock = await manager.save(InventoryStock, stock);
    }
    return stock;
  }

  private async updateStockAfterTransaction(
    manager: EntityManager,
    stock: InventoryStock,
    tx: InventoryTransaction,
  ): Promise<void> {
    const newQty = stock.quantityOnHand + tx.quantity;

    // Cập nhật giá vốn bình quân khi nhập hàng
    let newAvgCost = stock.averageCostPrice;
    if (tx.quantity > 0 && tx.unitPrice) {
      const totalOldValue = stock.quantityOnHand * stock.averageCostPrice;
      const totalNewValue = tx.quantity * tx.unitPrice;
      const totalQty = stock.quantityOnHand + tx.quantity;
      newAvgCost =
        totalQty > 0
          ? Math.round((totalOldValue + totalNewValue) / totalQty)
          : 0;
    }

    // Cập nhật reserved khi RESERVE / UNRESERVE
    let newReserved = stock.quantityReserved;
    if (tx.type === TransactionType.RESERVE) {
      newReserved += Math.abs(tx.quantity);
    } else if (tx.type === TransactionType.UNRESERVE) {
      newReserved = Math.max(0, newReserved - Math.abs(tx.quantity));
    } else if (tx.type === TransactionType.SALE_OUT) {
      // Khi xuất bán → giải phóng reserved tương ứng
      newReserved = Math.max(0, newReserved - Math.abs(tx.quantity));
    }

    const isLowStock = newQty > 0 && newQty <= stock.lowStockThreshold;
    const isOutOfStock = newQty <= 0;

    await manager.update(InventoryStock, stock.id, {
      quantityOnHand: Math.max(0, newQty),
      quantityReserved: newReserved,
      averageCostPrice: newAvgCost,
      totalInventoryValue: Math.max(0, newQty) * newAvgCost,
      isLowStock,
      isOutOfStock,
      lastTransactionId: tx.id,
      lastReceivedAt: tx.quantity > 0 ? new Date() : stock.lastReceivedAt,
      lastSoldAt:
        tx.type === TransactionType.SALE_OUT ? new Date() : stock.lastSoldAt,
    });
  }

  private getReverseType(type: TransactionType): TransactionType {
    const map: Partial<Record<TransactionType, TransactionType>> = {
      [TransactionType.PURCHASE_IN]: TransactionType.RETURN_OUT,
      [TransactionType.RETURN_IN]: TransactionType.SALE_OUT,
      [TransactionType.TRANSFER_IN]: TransactionType.TRANSFER_OUT,
      [TransactionType.ADJUSTMENT_IN]: TransactionType.ADJUSTMENT_OUT,
      [TransactionType.SALE_OUT]: TransactionType.RETURN_IN,
      [TransactionType.DAMAGE_OUT]: TransactionType.ADJUSTMENT_IN,
      [TransactionType.RESERVE]: TransactionType.UNRESERVE,
    };
    return map[type] || TransactionType.ADJUSTMENT_IN;
  }

  private async generateCode(
    prefix: string,
    manager: EntityManager,
    entity: EntityTarget<ObjectLiteral>,
  ): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await manager.count(entity);
    return `${prefix}-${dateStr}-${String(count + 1).padStart(3, '0')}`;
  }

  formatVND(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }
}
