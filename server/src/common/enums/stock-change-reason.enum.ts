export enum StockChangeReason {
  IMPORT = 'import', // Nhập hàng
  SALE = 'sale', // Bán hàng
  RETURN = 'return', // Khách trả hàng
  ADJUSTMENT = 'adjustment', // Điều chỉnh thủ công (kiểm kho)
  RESERVE = 'reserve', // Lưu hàng
  CANCEL = 'cancel', // Hoàn trả kho khi đơn hàng bị hủy
}
