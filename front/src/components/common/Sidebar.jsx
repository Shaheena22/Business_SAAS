import {
  LayoutDashboard, Users, ShoppingCart, Package, Truck, UserCheck,
  CalendarDays, DollarSign, BarChart3, ShieldAlert,
  Settings, Sparkles, Mail
} from 'lucide-react';

function Sidebar({ activeMenu, setActiveMenu, isSidebarOpen, setIsSidebarOpen, user }) {
  const userRole = user?.role || 'Staff';

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'Staff'] },
    { name: 'Customers', icon: Users, roles: ['Admin', 'Manager', 'Staff'] },
    { name: 'Employee Management', icon: UserCheck, roles: ['Admin', 'Manager'] },
    { name: 'Communications', icon: Mail, roles: ['Admin', 'Manager', 'Staff'] },
    { name: 'Orders POS', icon: ShoppingCart, roles: ['Admin', 'Manager', 'Staff'] },
    { name: 'Inventory', icon: Package, roles: ['Admin', 'Manager', 'Staff'] }, // Renamed from Products Catalog
    { name: 'Purchase History', icon: Package, roles: ['Admin', 'Manager', 'Staff'] },
    { name: 'Suppliers', icon: Truck, roles: ['Admin', 'Manager'] },
    { name: 'Manager Accounts', icon: ShieldAlert, roles: ['Admin'] }, // Admin only
    { name: 'Leaves Planner', icon: CalendarDays, roles: ['Manager', 'Staff'] },
    { name: 'Finance & Invoices', icon: DollarSign, roles: ['Manager'] }, // Removed Admin
    { name: 'Analytical Reports', icon: BarChart3, roles: ['Admin', 'Manager'] },
    { name: 'Manager Analytics', icon: BarChart3, roles: ['Admin'] }, // New module for Admin
    { name: 'System Audit Logs', icon: ShieldAlert, roles: ['Admin'] },
    { name: 'Settings panel', icon: Settings, roles: ['Admin'] },
  ];

  // Filter menu items by active role
  const visibleMenus = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className={`glass-panel border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} shrink-0`}>
      
      <div className="p-5 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Sparkles size={20} className="animate-pulse" />
        </div>
        {isSidebarOpen && (
          <div className="leading-none">
            <h1 className="font-bold text-sm tracking-tight text-indigo-600 dark:text-indigo-400">BIZHUB</h1>
            <span className="text-[10px] text-slate-400">Operations Suite</span>
          </div>
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleMenus.map(item => {
          const Icon = item.icon;
          const isActive = activeMenu === item.name;
          return (
            <button
              key={item.name}
              onClick={() => setActiveMenu(item.name)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold active-menu-glow'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-indigo-600 dark:text-indigo-400' : ''} />
              {isSidebarOpen && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {isSidebarOpen ? 'Collapse Menu' : '≫'}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
