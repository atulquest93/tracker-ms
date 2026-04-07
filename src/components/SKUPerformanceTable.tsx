import React from 'react';
import { MeeshoOrder, SKUPerformance } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Search, Filter, ArrowUpDown, ExternalLink, Package, Edit2, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SKUPerformanceTableProps {
  orders: MeeshoOrder[];
  skuPackingCharges: Record<string, number>;
  onUpdatePackingCharge: (sku: string, charge: number) => void;
}

export const SKUPerformanceTable: React.FC<SKUPerformanceTableProps> = ({ 
  orders, 
  skuPackingCharges,
  onUpdatePackingCharge 
}) => {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [editingSku, setEditingSku] = React.useState<SKUPerformance | null>(null);
  const [tempCharge, setTempCharge] = React.useState<string>("");

  const skuData = React.useMemo(() => {
    const skuMap = new Map<string, SKUPerformance>();
    orders.forEach(order => {
      const packingCharge = skuPackingCharges[order.sku] || 0;
      const existing = skuMap.get(order.sku) || {
        sku: order.sku,
        productName: order.productName,
        totalOrders: 0,
        totalQuantity: 0,
        totalRevenue: 0,
        shippedCount: 0,
        cancelledCount: 0,
        readyToShipCount: 0,
        salesAmount: 0,
        returnAmount: 0,
        packingCount: 0,
        packingCharge: packingCharge,
        totalPackingCost: 0,
        netProfit: 0,
      };
      
      existing.totalOrders += 1;
      existing.totalQuantity += order.quantity;
      existing.totalRevenue += order.supplierDiscountedPrice;
      
      if (order.reasonForCreditEntry === 'SHIPPED') {
        existing.shippedCount += 1;
        existing.salesAmount += order.supplierDiscountedPrice;
        existing.packingCount += order.quantity;
      } else if (order.reasonForCreditEntry === 'CANCELLED') {
        existing.cancelledCount += 1;
        existing.returnAmount += order.supplierDiscountedPrice;
      } else if (order.reasonForCreditEntry === 'READY_TO_SHIP') {
        existing.readyToShipCount += 1;
        existing.salesAmount += order.supplierDiscountedPrice;
        existing.packingCount += order.quantity;
      }
      
      // Recalculate costs and profit
      existing.packingCharge = packingCharge;
      existing.totalPackingCost = existing.packingCount * packingCharge;
      existing.netProfit = existing.salesAmount - existing.returnAmount - existing.totalPackingCost;
      
      skuMap.set(order.sku, existing);
    });

    return Array.from(skuMap.values())
      .filter(item => 
        item.sku.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.productName.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => b.netProfit - a.netProfit);
  }, [orders, searchTerm, skuPackingCharges]);

  const totals = React.useMemo(() => {
    return skuData.reduce((acc, curr) => ({
      totalOrders: acc.totalOrders + curr.totalOrders,
      totalQuantity: acc.totalQuantity + curr.totalQuantity,
      salesAmount: acc.salesAmount + curr.salesAmount,
      returnAmount: acc.returnAmount + curr.returnAmount,
      packingCount: acc.packingCount + curr.packingCount,
      totalPackingCost: acc.totalPackingCost + curr.totalPackingCost,
      netProfit: acc.netProfit + curr.netProfit,
    }), {
      totalOrders: 0,
      totalQuantity: 0,
      salesAmount: 0,
      returnAmount: 0,
      packingCount: 0,
      totalPackingCost: 0,
      netProfit: 0,
    });
  }, [skuData]);

  const handleEditCharge = (sku: SKUPerformance) => {
    setEditingSku(sku);
    setTempCharge(sku.packingCharge.toString());
  };

  const handleSaveCharge = () => {
    if (editingSku) {
      onUpdatePackingCharge(editingSku.sku, parseFloat(tempCharge) || 0);
      setEditingSku(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-700">
        <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">SKU Performance Analytics</h3>
            <p className="text-sm text-slate-500">Sales, returns, and net profit after packing costs</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search SKU or Product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-64 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">SKU Details</th>
                <th className="px-6 py-4">Sales</th>
                <th className="px-6 py-4">Return</th>
                <th className="px-6 py-4">Packing Cost</th>
                <th className="px-6 py-4">Net Profit</th>
                <th className="px-6 py-4 text-right">Charge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {skuData.map((item) => (
                <tr key={item.sku} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{item.sku}</span>
                      <span className="text-xs text-slate-500 truncate max-w-[200px]">{item.productName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-emerald-600">{formatCurrency(item.salesAmount)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-red-500">{formatCurrency(item.returnAmount)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-700">{formatCurrency(item.totalPackingCost)}</span>
                      <span className="text-[10px] text-slate-400">({item.packingCount} units × {formatCurrency(item.packingCharge)})</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-sm font-black",
                      item.netProfit >= 0 ? "text-indigo-600" : "text-red-600"
                    )}>
                      {formatCurrency(item.netProfit)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleEditCharge(item)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-900 text-white font-bold">
              <tr>
                <td className="px-6 py-4">TOTAL</td>
                <td className="px-6 py-4 text-emerald-400">{formatCurrency(totals.salesAmount)}</td>
                <td className="px-6 py-4 text-red-400">{formatCurrency(totals.returnAmount)}</td>
                <td className="px-6 py-4 text-slate-300">{formatCurrency(totals.totalPackingCost)}</td>
                <td className="px-6 py-4 text-indigo-400">{formatCurrency(totals.netProfit)}</td>
                <td className="px-6 py-4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Packing Charge Modal */}
      <AnimatePresence>
        {editingSku && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h4 className="text-lg font-bold text-slate-900">Set Packing Charge</h4>
                <button onClick={() => setEditingSku(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                    SKU: {editingSku.sku}
                  </label>
                  <p className="text-sm text-slate-600 mb-4">{editingSku.productName}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">
                    Packing Charge per Unit (₹)
                  </label>
                  <input
                    type="number"
                    value={tempCharge}
                    onChange={(e) => setTempCharge(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 text-lg font-bold"
                    placeholder="0.00"
                    autoFocus
                  />
                </div>
              </div>
              <div className="p-6 bg-slate-50 flex gap-3">
                <button 
                  onClick={() => setEditingSku(null)}
                  className="flex-1 px-4 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveCharge}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700 rounded-lg shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all"
                >
                  <Save size={18} />
                  Save Charge
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatusBadge = ({ count, label, color }: { count: number, label: string, color: 'emerald' | 'red' | 'amber' }) => {
  if (count === 0) return null;
  
  const colors = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    red: "bg-red-50 text-red-700 border-red-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
  };

  return (
    <div className={cn("px-2 py-0.5 rounded-sm text-[10px] font-bold border uppercase tracking-tight", colors[color])}>
      {count} {label}
    </div>
  );
};


