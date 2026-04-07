import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { 
  TrendingUp, Package, XCircle, CheckCircle2, 
  IndianRupee, ShoppingBag, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { MeeshoOrder, SKUPerformance } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface DashboardProps {
  orders: MeeshoOrder[];
}

export const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  const stats = React.useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, curr) => acc + curr.supplierDiscountedPrice, 0);
    const shippedOrders = orders.filter(o => o.reasonForCreditEntry === 'SHIPPED').length;
    const cancelledOrders = orders.filter(o => o.reasonForCreditEntry === 'CANCELLED').length;
    const readyToShip = orders.filter(o => o.reasonForCreditEntry === 'READY_TO_SHIP').length;
    
    const skuMap = new Map<string, SKUPerformance>();
    orders.forEach(order => {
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
        packingCharge: 0,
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
      }
      if (order.reasonForCreditEntry === 'CANCELLED') {
        existing.cancelledCount += 1;
        existing.returnAmount += order.supplierDiscountedPrice;
      }
      if (order.reasonForCreditEntry === 'READY_TO_SHIP') {
        existing.readyToShipCount += 1;
        existing.salesAmount += order.supplierDiscountedPrice;
        existing.packingCount += order.quantity;
      }
      
      // Update profit for dashboard (using 0 packing charge as default)
      existing.netProfit = existing.salesAmount - existing.returnAmount;
      
      skuMap.set(order.sku, existing);
    });

    const skuPerformance = Array.from(skuMap.values()).sort((a, b) => b.totalRevenue - a.totalRevenue);
    
    // Status distribution for pie chart
    const statusData = [
      { name: 'Shipped', value: shippedOrders, color: '#10b981' },
      { name: 'Cancelled', value: cancelledOrders, color: '#ef4444' },
      { name: 'Ready to Ship', value: readyToShip, color: '#f59e0b' },
    ].filter(d => d.value > 0);

    return {
      totalOrders,
      totalRevenue,
      shippedOrders,
      cancelledOrders,
      readyToShip,
      skuPerformance,
      statusData
    };
  }, [orders]);

  const topSkus = stats.skuPerformance.slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Revenue" 
          value={formatCurrency(stats.totalRevenue)} 
          icon={<IndianRupee size={20} />}
          trend="+12.5%"
          trendUp={true}
          color="indigo"
        />
        <MetricCard 
          title="Total Orders" 
          value={stats.totalOrders.toString()} 
          icon={<ShoppingBag size={20} />}
          trend="+8.2%"
          trendUp={true}
          color="blue"
        />
        <MetricCard 
          title="Shipped Orders" 
          value={stats.shippedOrders.toString()} 
          icon={<CheckCircle2 size={20} />}
          trend="+15.3%"
          trendUp={true}
          color="emerald"
        />
        <MetricCard 
          title="Cancelled Orders" 
          value={stats.cancelledOrders.toString()} 
          icon={<XCircle size={20} />}
          trend="-2.4%"
          trendUp={false}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SKU Performance Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900">Top Performing SKUs</h3>
            <TrendingUp size={20} className="text-slate-400" />
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkus} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="sku" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fontWeight: 500, fill: '#64748b' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                  }}
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
                <Bar 
                  dataKey="totalRevenue" 
                  fill="#6366f1" 
                  radius={[0, 4, 4, 0]} 
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Order Status</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '6px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                  }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-3">
            {stats.statusData.map((status) => (
              <div key={status.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: status.color }} />
                  <span className="text-slate-600">{status.name}</span>
                </div>
                <span className="font-semibold text-slate-900">
                  {((status.value / stats.totalOrders) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean;
  color: 'indigo' | 'blue' | 'emerald' | 'red';
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, trend, trendUp, color }) => {
  const colorClasses = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2.5 rounded-xl", colorClasses[color])}>
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-sm",
          trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
        )}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h4 className="text-2xl font-bold text-slate-900 mt-1">{value}</h4>
      </div>
    </motion.div>
  );
};
