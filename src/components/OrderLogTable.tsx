import React from 'react';
import { MeeshoOrder } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Search, Calendar, MapPin, Tag, Package } from 'lucide-react';

interface OrderLogTableProps {
  orders: MeeshoOrder[];
}

export const OrderLogTable: React.FC<OrderLogTableProps> = ({ orders }) => {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");

  const filteredOrders = React.useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.subOrderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerState.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "ALL" || order.reasonForCreditEntry === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const totals = React.useMemo(() => {
    return filteredOrders.reduce((acc, curr) => ({
      listedPrice: acc.listedPrice + curr.supplierListedPrice,
      discountedPrice: acc.discountedPrice + curr.supplierDiscountedPrice,
    }), {
      listedPrice: 0,
      discountedPrice: 0,
    });
  }, [filteredOrders]);

  return (
    <div className="bg-white rounded-lg border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-700">
      <div className="p-6 border-b border-slate-50 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Detailed Order Log</h3>
            <p className="text-sm text-slate-500">View and filter every individual transaction</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search Order ID, SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-64 transition-all"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="SHIPPED">Shipped</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="READY_TO_SHIP">Ready to Ship</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <th className="px-6 py-4">Order Info</th>
              <th className="px-6 py-4">Product & SKU</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Order Price</th>
              <th className="px-6 py-4">Bank Settlement</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredOrders.map((order) => (
              <tr key={order.subOrderNo} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900">#{order.subOrderNo.split('_')[0]}</span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                      <Calendar size={10} />
                      {order.orderDate}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-sm text-[10px] font-bold uppercase">
                        {order.sku}
                      </span>
                      <span className="text-xs font-medium text-slate-600 truncate max-w-[200px]">
                        {order.productName}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">Qty: {order.quantity} | Size: {order.size}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin size={14} className="text-slate-400" />
                    {order.customerState}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-slate-500">{formatCurrency(order.supplierListedPrice)}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-bold text-indigo-600">{formatCurrency(order.supplierDiscountedPrice)}</span>
                </td>
                <td className="px-6 py-4">
                  <StatusPill status={order.reasonForCreditEntry} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-900 text-white font-bold">
            <tr>
              <td className="px-6 py-4" colSpan={3}>TOTAL ({filteredOrders.length} Orders)</td>
              <td className="px-6 py-4 text-slate-300">{formatCurrency(totals.listedPrice)}</td>
              <td className="px-6 py-4 text-emerald-400">{formatCurrency(totals.discountedPrice)}</td>
              <td className="px-6 py-4"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      {filteredOrders.length === 0 && (
        <div className="p-12 text-center">
          <Package size={48} className="mx-auto text-slate-200 mb-4" />
          <p className="text-slate-500">No orders found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

const StatusPill = ({ status }: { status: string }) => {
  const styles = {
    SHIPPED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700",
    READY_TO_SHIP: "bg-amber-100 text-amber-700",
  };

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wide",
      styles[status as keyof typeof styles] || "bg-slate-100 text-slate-600"
    )}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};
