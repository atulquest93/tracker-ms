import React from 'react';
import { MeeshoOrder } from './types';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { SKUPerformanceTable } from './components/SKUPerformanceTable';
import { OrderLogTable } from './components/OrderLogTable';
import { 
  LayoutDashboard, 
  BarChart3, 
  ListOrdered, 
  LogOut, 
  TrendingUp,
  PackageSearch,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'dashboard' | 'sku' | 'orders';

export default function App() {
  const [orders, setOrders] = React.useState<MeeshoOrder[]>([]);
  const [activeTab, setActiveTab] = React.useState<Tab>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(true);
  const [skuPackingCharges, setSkuPackingCharges] = React.useState<Record<string, number>>({});

  const handleDataLoaded = (data: MeeshoOrder[]) => {
    setOrders(data);
    setActiveTab('dashboard');
  };

  const resetData = () => {
    setOrders([]);
  };

  const updatePackingCharge = (sku: string, charge: number) => {
    setSkuPackingCharges(prev => ({ ...prev, [sku]: charge }));
  };

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-600 rounded-lg shadow-xl shadow-indigo-200 mb-6 rotate-3">
            <TrendingUp size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Meesho <span className="text-indigo-600">Pro Analytics</span>
          </h1>
          <p className="text-slate-500 mt-3 text-lg max-w-md mx-auto">
            Transform your raw order exports into actionable business intelligence.
          </p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-4xl bg-white rounded-lg shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          <FileUpload onDataLoaded={handleDataLoaded} />
        </motion.div>

        <div className="mt-12 flex items-center gap-8 text-slate-400 grayscale opacity-50">
          <div className="flex items-center gap-2">
            <PackageSearch size={20} />
            <span className="font-medium">SKU Tracking</span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 size={20} />
            <span className="font-medium">Revenue Analysis</span>
          </div>
          <div className="flex items-center gap-2">
            <ListOrdered size={20} />
            <span className="font-medium">Order Logs</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Sidebar */}
      <aside className={cn(
        "bg-white border-r border-slate-100 flex flex-col sticky top-0 h-screen transition-all duration-300",
        isSidebarCollapsed ? "w-20" : "w-72"
      )}>
        <div className={cn("p-6 flex items-center", isSidebarCollapsed ? "justify-center" : "justify-between")}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <TrendingUp size={20} />
            </div>
            {!isSidebarCollapsed && (
              <span className="font-black text-xl tracking-tight text-slate-900 whitespace-nowrap">Pro Analytics</span>
            )}
          </div>
        </div>

        <div className="px-4 mb-4">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full flex items-center justify-center p-2 hover:bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-all"
          >
            {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
            collapsed={isSidebarCollapsed}
          />
          <NavButton 
            active={activeTab === 'sku'} 
            onClick={() => setActiveTab('sku')}
            icon={<BarChart3 size={20} />}
            label="SKU Performance"
            collapsed={isSidebarCollapsed}
          />
          <NavButton 
            active={activeTab === 'orders'} 
            onClick={() => setActiveTab('orders')}
            icon={<ListOrdered size={20} />}
            label="Order Log"
            collapsed={isSidebarCollapsed}
          />
        </nav>

        <div className="p-4 mt-auto border-t border-slate-50">
          <button 
            onClick={resetData}
            className={cn(
              "flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 font-medium",
              isSidebarCollapsed && "justify-center px-0"
            )}
            title="Upload New File"
          >
            <LogOut size={20} />
            {!isSidebarCollapsed && <span>Upload New File</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight capitalize">
              {activeTab === 'sku' ? 'SKU Performance' : activeTab === 'orders' ? 'Order Log' : 'Analytics Overview'}
            </h2>
            <p className="text-slate-500 mt-1">
              Tracking {orders.length} orders from recent export
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-sm bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium text-slate-600">Live Analysis</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && <Dashboard orders={orders} />}
            {activeTab === 'sku' && (
              <SKUPerformanceTable 
                orders={orders} 
                skuPackingCharges={skuPackingCharges}
                onUpdatePackingCharge={updatePackingCharge}
              />
            )}
            {activeTab === 'orders' && <OrderLogTable orders={orders} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
}

function NavButton({ active, onClick, icon, label, collapsed }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-4 py-3.5 rounded-lg font-semibold transition-all duration-200 group",
        active 
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" 
          : "text-slate-500 hover:text-indigo-600 hover:bg-slate-50",
        collapsed && "justify-center px-0"
      )}
      title={collapsed ? label : undefined}
    >
      <span className={cn(
        "transition-transform duration-200 flex-shrink-0",
        active ? "scale-110" : "group-hover:scale-110"
      )}>
        {icon}
      </span>
      {!collapsed && <span className="whitespace-nowrap">{label}</span>}
    </button>
  );
}


