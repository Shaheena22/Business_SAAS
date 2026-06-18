import { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  DollarSign, AlertTriangle, Package, ShieldAlert, CheckCircle2, Sparkles, 
  RefreshCw, UserCheck, CalendarDays, Clock, ListTodo, Send, CheckSquare, Square 
} from 'lucide-react';
import { staffAPI } from '../../api';
import ManagerAnalyticsPanel from '../admin/ManagerAnalyticsPanel';

function DashboardPanel({
  company,
  profitSummary,
  suppliers,
  products,
  salesChartData,
  aiSalesVal,
  user,
  fetchAllData,
  attendance,
  employees,
  leaves,
  managers = []
}) {
  const isStaff = user.role === 'Staff';
  const isAdmin = user.role === 'Admin';
  const isManager = user.role === 'Manager';

  // State for Staff Quick Leave
  const [leaveForm, setLeaveForm] = useState({ type: 'Casual', startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch linked employee profile for Staff
  const currentEmployee = !isStaff ? null : (user.employeeProfile || null);

  // Filter tasks and leaves for Staff
  const staffTasks = !isStaff ? [] : user.tasks || [];
  const staffLeaves = !isStaff ? [] : user.leaves || [];

  // General dashboard metrics
  const totalOutstandingBalance = suppliers.reduce((a, b) => a + b.outstandingBalance, 0);
  const totalInventoryValuation = products.reduce((a, b) => a + (b.quantity * b.costPrice), 0);
  const totalInventoryUnits = products.reduce((a, b) => a + b.quantity, 0);
  const lowStockProducts = products.filter(p => p.quantity <= p.thresholdQuantity);

  // Toggle Staff Task Status
  const handleToggleTask = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      await staffAPI.updateTaskStatus(taskId, nextStatus);
      if (fetchAllData) fetchAllData();
      alert(`Task status updated to ${nextStatus}!`);
    } catch (err) {
      alert(`Failed to update task: ${err.message}`);
    }
  };

  // Submit Staff Leave Request
  const handleSubmitLeave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await staffAPI.requestLeave({
        employeeId: currentEmployee?._id,
        ...leaveForm
      });
      if (res.data.success) {
        setMessage('Leave request submitted successfully!');
        setLeaveForm({ type: 'Casual', startDate: '', endDate: '', reason: '' });
        if (fetchAllData) fetchAllData();
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle Staff Attendance Punch (Check In / Check Out)
  const handlePunch = async (type) => {
    if (!currentEmployee?._id) {
      alert('Error: Your user account is not linked to an employee profile.');
      return;
    }
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      const res = await staffAPI.recordAttendance({
        employeeId: currentEmployee._id,
        type,
        timeString
      });
      if (res.data.success) {
        alert(`Successfully ${type === 'checkIn' ? 'Checked In' : 'Checked Out'} at ${timeString}!`);
        if (fetchAllData) fetchAllData();
      }
    } catch (err) {
      alert(`Punch failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Render Admin Dashboard Layout
  const renderAdminDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Executive Command Center</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Financial status and forecast metrics for **{company?.name}**.</p>
        </div>
        <button
          onClick={() => {
            if (fetchAllData) fetchAllData();
            alert('Refreshed administrative data streams.');
          }}
          className="flex items-center gap-1.5 text-xs bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 font-semibold transition-colors"
        >
          <RefreshCw size={12} /> Sync Ledger Data
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Gross Revenue</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-indigo-600 dark:text-indigo-400">${profitSummary.revenue.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg text-indigo-600 dark:text-indigo-400">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className={`font-semibold ${(profitSummary.profitMargin || 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {(profitSummary.profitMargin || 0).toFixed(1)}% margin
            </span>
            <span>live ledger</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Suppliers Liability</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-amber-500">${totalOutstandingBalance.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-500">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-amber-500">Accounts payable</span>
            <span>live ledger</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Asset Valuation</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-emerald-500">${totalInventoryValuation.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-500">
              <Package size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-emerald-500">{totalInventoryUnits} units</span>
            <span>warehouse stock</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Low Stock SKUs</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-rose-500">{lowStockProducts.length.toString()}</h3>
            </div>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-rose-500">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-rose-500">{lowStockProducts.length > 0 ? 'Action required' : 'Stock level safe'}</span>
            <span>warnings</span>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5 rounded-xl flex flex-col h-96 border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Revenue Flow Analytics</h4>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500">Monthly breakdown</span>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="Sales" stroke="#4F46E5" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="glass-panel p-5 rounded-xl flex flex-col h-96 border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100">Critical Threshold Indicators</h4>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {lowStockProducts.map(p => (
              <div key={p._id} className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold block text-rose-600 dark:text-rose-450">{p.name}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">SKU: {p.sku}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold block text-rose-650 dark:text-rose-400">{p.quantity} Units</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Alert level: {p.thresholdQuantity}</span>
                </div>
              </div>
            ))}
            {lowStockProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                <span className="text-xs font-semibold">Inventory levels healthy</span>
              </div>
            )}
          </div>
        </div>

        {/* Manager Accounts Metrics */}
        <div className="glass-panel p-5 rounded-xl flex flex-col h-96 border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <UserCheck size={16} className="text-indigo-600" />
            Manager Accounts Metrics
          </h4>
          <div className="flex-1 flex flex-col justify-center space-y-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{managers.length}</div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">Total Managers</div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {managers.filter(m => m.isActive !== false).length}
                </div>
                <div className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 font-semibold uppercase mt-1">Active</div>
              </div>
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-100 dark:border-rose-800/50">
                <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                  {managers.filter(m => m.isActive === false).length}
                </div>
                <div className="text-[10px] text-rose-600/70 dark:text-rose-400/70 font-semibold uppercase mt-1">Inactive / Suspended</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* AI Forecasting Banner */}
      <div className="glass-panel p-5 rounded-xl border border-indigo-500/20 bg-indigo-50/10 dark:bg-indigo-950/5 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl"></div>
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-3">
          <Sparkles size={16} /> AI Predictive Operational Assistant
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl mb-4">
          Using linear regression analytics and average sales velocity models to calculate restock dates and forecasting cash flows.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 block font-semibold">Projected Next Month Sales</span>
            <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1 block">
              ${aiSalesVal.toFixed(2)}
            </span>
            <span className="text-[10px] text-emerald-500 font-semibold block mt-1">▲ AI Model forecast (+15% trend)</span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 block font-semibold">Predicted Restock Exhaustions</span>
            <span className="text-lg font-bold text-amber-500 mt-1 block">Copper Tubes</span>
            <span className="text-[10px] text-slate-400 block mt-1">Exhaustion predicted in 4 days.</span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 block font-semibold">Customer At Risk Churn</span>
            <span className="text-lg font-bold text-rose-500 mt-1 block">Global Distributors</span>
            <span className="text-[10px] text-slate-400 block mt-1">No checkout since 60 days. Risk: High.</span>
          </div>
        </div>
      </div>

      {/* Embed Manager Analytics Directly in Dashboard */}
      <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ManagerAnalyticsPanel managers={managers} />
      </div>
    </div>
  );

  // Render Manager Dashboard Layout
  const renderManagerDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Operations Control Center</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Warehouse stock, staff rosters, and logistics trackers.</p>
        </div>
        <button
          onClick={() => {
            if (fetchAllData) fetchAllData();
            alert('Refreshed inventory and attendance metrics.');
          }}
          className="flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-semibold transition-colors"
        >
          <RefreshCw size={12} /> Sync Warehouse Data
        </button>
      </div>

      {/* Logistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-xl border border-emerald-500/10 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Inventory Valuation</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-emerald-600 dark:text-emerald-400">${totalInventoryValuation.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600">
              <Package size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-emerald-500">{totalInventoryUnits} units</span>
            <span>total stock</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-emerald-500/10 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Low Stock Products</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-rose-500">{lowStockProducts.length.toString()}</h3>
            </div>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-rose-500">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-rose-550">{lowStockProducts.length > 0 ? 'Requires Purchase Order' : 'Levels Healthy'}</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-emerald-500/10 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Staff Punch Ins</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-indigo-500">
                {attendance.filter(a => a.status === 'Present').length} / {employees.length}
              </h3>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg text-indigo-500">
              <UserCheck size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-indigo-500">Active duty list</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-emerald-500/10 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pending Leaves</span>
              <h3 className="text-2xl font-bold mt-1 tracking-tight text-amber-500">
                {leaves.filter(l => l.status === 'Pending').length}
              </h3>
            </div>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-500">
              <CalendarDays size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-amber-500">Awaiting reviews</span>
          </div>
        </div>
      </div>

      {/* Manager Operations Charts & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5 rounded-xl flex flex-col h-96 border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Stock Level Distribution</h4>
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded text-emerald-600">Top Inventory Quantities</span>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={products.slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="quantity" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Operations Tasks */}
        <div className="glass-panel p-5 rounded-xl flex flex-col h-96 border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100">System Logs & WhatsApp Dispatch</h4>
          <div className="flex-1 space-y-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <div className="font-semibold text-xs text-slate-400">Total Suppliers Configured</div>
              <div className="text-xl font-bold mt-1 text-slate-800 dark:text-slate-100">{suppliers.length}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <div className="font-semibold text-xs text-slate-400">Low Stock Warnings</div>
              <div className="text-xl font-bold mt-1 text-rose-500">{lowStockProducts.length}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <div className="font-semibold text-xs text-slate-400">Leaves Reviewed Today</div>
              <div className="text-xl font-bold mt-1 text-indigo-500">
                {leaves.filter(l => l.status !== 'Pending').length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Staff (Employee) Dashboard Layout
  const renderStaffDashboard = () => {
    // Punch shift status card
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayPunch = attendance.find(a => {
      const punchDate = new Date(a.date);
      punchDate.setHours(0, 0, 0, 0);
      return punchDate.getTime() === today.getTime();
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Personal Workspace Console</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Manage your shifts, view checklists, and request leaves.</p>
          </div>
          <button
            onClick={() => {
              if (fetchAllData) fetchAllData();
              alert('Refreshed personal schedule tasks.');
            }}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 text-white px-3 py-2 rounded-lg font-semibold hover:bg-indigo-750 transition-colors"
          >
            <RefreshCw size={12} /> Sync Workspace
          </button>
        </div>

        {/* Staff KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-panel p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between">
            <div className="flex justify-between items-start w-full">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Attendance Status</span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                  {todayPunch ? (
                    <span className="text-emerald-500 flex items-center gap-1">
                      <Clock size={16} /> Punched In ({todayPunch.checkIn})
                    </span>
                  ) : (
                    <span className="text-amber-500 flex items-center gap-1">
                      <Clock size={16} /> Not Punched In
                    </span>
                  )}
                </h3>
              </div>
              <div className={`p-2 rounded-lg ${todayPunch ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'}`}>
                <Clock size={20} />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button 
                onClick={() => handlePunch('checkIn')} 
                disabled={!!todayPunch || loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Check In
              </button>
              <button 
                onClick={() => handlePunch('checkOut')} 
                disabled={!todayPunch || !!todayPunch.checkOut || loading}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Check Out
              </button>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">My Pending Tasks</span>
              <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {staffTasks.filter(t => t.status !== 'Completed').length}
              </h3>
            </div>
            <div className="p-2 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 rounded-lg">
              <ListTodo size={20} />
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Leave Applications</span>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                {staffLeaves.length} requested
              </h3>
            </div>
            <div className="p-2 bg-slate-50 text-slate-600 dark:bg-slate-950/20 rounded-lg">
              <CalendarDays size={20} />
            </div>
          </div>
        </div>

        {/* Staff Main Workspace Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Task Checklist */}
          <div className="lg:col-span-2 glass-panel p-5 rounded-xl flex flex-col min-h-[300px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h4 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <ListTodo className="text-indigo-600" size={16} />
              My Assigned Operations Checklist
            </h4>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {staffTasks.map(task => {
                const isCompleted = task.status === 'Completed';
                return (
                  <div key={task._id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <button 
                        type="button" 
                        onClick={() => handleToggleTask(task._id, task.status)}
                        className="text-indigo-600 dark:text-indigo-400 transition-transform active:scale-95"
                      >
                        {isCompleted ? <CheckSquare size={18} /> : <Square size={18} />}
                      </button>
                      <div className="leading-normal">
                        <span className={`font-bold block ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>{task.title}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{task.description || 'No description provided.'}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        isCompleted ? 'bg-emerald-500/10 text-emerald-500' :
                        task.status === 'In Progress' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>{task.status}</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
              {staffTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                  <span className="font-semibold text-xs">No pending tasks on your checklist!</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Leave Application Form */}
          <div className="glass-panel p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h4 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <CalendarDays className="text-indigo-600" size={16} />
              Quick Leave Request
            </h4>
            {message && (
              <div className={`p-2 mb-3 rounded text-xs ${message.startsWith('Error') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                {message}
              </div>
            )}
            <form onSubmit={handleSubmitLeave} className="space-y-3 text-xs text-slate-800 dark:text-slate-100">
              <div>
                <label className="block font-semibold mb-1">Leave Type</label>
                <select 
                  value={leaveForm.type} 
                  onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
                  className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white"
                >
                  <option value="Casual">Casual</option>
                  <option value="Sick">Sick</option>
                  <option value="Annual">Annual</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Start Date</label>
                  <input 
                    type="date" 
                    value={leaveForm.startDate} 
                    onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" 
                    required 
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">End Date</label>
                  <input 
                    type="date" 
                    value={leaveForm.endDate} 
                    onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" 
                    required 
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Reason Description</label>
                <textarea 
                  value={leaveForm.reason} 
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none h-16 dark:text-white"
                  required 
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Send size={12} /> {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  };

  if (isAdmin) return renderAdminDashboard();
  if (isManager) return renderManagerDashboard();
  return renderStaffDashboard();
}

export default DashboardPanel;
