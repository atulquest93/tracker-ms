export interface MeeshoOrder {
  reasonForCreditEntry: string;
  subOrderNo: string;
  catalogId: string;
  orderDate: string;
  orderSource: string;
  customerState: string;
  productName: string;
  sku: string;
  size: string;
  quantity: number;
  supplierListedPrice: number;
  supplierDiscountedPrice: number;
  packetId: string;
}

export interface SKUPerformance {
  sku: string;
  productName: string;
  totalOrders: number;
  totalQuantity: number;
  totalRevenue: number;
  shippedCount: number;
  cancelledCount: number;
  readyToShipCount: number;
  salesAmount: number;
  returnAmount: number;
  packingCount: number;
  packingCharge: number;
  totalPackingCost: number;
  netProfit: number;
}
