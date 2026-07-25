export enum MovementType {
  IN = 'IN', // nhập kho (mua hàng, trả hàng...)
  OUT = 'OUT', // xuất kho (bán hàng, hủy hàng...)
  ADJUSTMENT = 'ADJUSTMENT', // điều chỉnh kiểm kê (+/-)
  TRANSFER = 'TRANSFER', // chuyển kho nội bộ (từ warehouse này sang warehouse khác)
}
