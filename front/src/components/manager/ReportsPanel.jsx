import { useState, useEffect } from 'react';
import { Download, Calendar, Filter, BarChart3, TrendingUp, DollarSign } from 'lucide-react';
import { financeAPI } from '../../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#818cf8', '#34d399', '#f43f5e', '#fbbf24'];

function ReportsPanel({ invoices, products, user, managers }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [managerId, setManagerId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const params = {};
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      if (managerId) {
        params.managerId = managerId;
      }
      const res = await financeAPI.getProfitAnalysis(params);
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, managerId]);

  const formatCurrency = (val) => {
    if (val == null) return '$0.00';
    return val < 0 ? `-$${Math.abs(val).toFixed(2)}` : `$${val.toFixed(2)}`;
  };

  const handleExportSales = () => {
    let csv = 'Order Number,Customer,Total Amount,Status,Date\r\n';
    invoices.forEach(inv => {
      csv += `${inv.invoiceNumber},${inv.customer?.name || inv.customerName || 'N/A'},$${(inv.totalAmount || 0).toFixed(2)},${inv.status},${new Date(inv.createdAt).toLocaleDateString()}\r\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'sales_report.csv');
    a.click();
  };

  const handleExportInventory = () => {
    let csv = 'SKU,Product Name,Category,Price,Quantity,Status\r\n';
    products.forEach(p => {
      csv += `${p.sku},${p.name},${p.category || 'N/A'},$${p.price.toFixed(2)},${p.quantity},${p.status}\r\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'inventory_report.csv');
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Analytical Reports & Analytics</h2>
          <p className="text-xs text-slate-500">View filtered performance, GST metrics, and export data.</p>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-xl flex flex-wrap gap-4 items-end text-xs">
        <div>
          <label className="block font-semibold mb-1 text-slate-600 dark:text-slate-400">Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
        </div>
        <div>
          <label className="block font-semibold mb-1 text-slate-600 dark:text-slate-400">End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
        </div>
        
        {user?.role === 'Admin' && managers && (
          <div>
            <label className="block font-semibold mb-1 text-slate-600 dark:text-slate-400">Filter by Manager</label>
            <select value={managerId} onChange={(e) => setManagerId(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white min-w-[150px]">
              <option value="">All Managers</option>
              {managers.map(m => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>
        )}

        <button onClick={() => {setStartDate(''); setEndDate(''); setManagerId('');}} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded font-semibold hover:bg-slate-200 dark:hover:bg-slate-700">
          Clear Filters
        </button>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="glass-panel p-4 rounded-xl text-center">
               <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Total Revenue</div>
               <div className="text-xl font-bold text-slate-800 dark:text-white">{formatCurrency(analytics.revenue)}</div>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
               <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Net Profit</div>
               <div className={`text-xl font-bold ${analytics.netProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>{formatCurrency(analytics.netProfit)}</div>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
               <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">GST Received</div>
               <div className="text-xl font-bold text-indigo-500">{formatCurrency(analytics.gstReceived)}</div>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
               <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">GST Paid</div>
               <div className="text-xl font-bold text-amber-500">{formatCurrency(analytics.gstPaid)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="glass-panel p-5 rounded-xl border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <BarChart3 size={16} className="text-indigo-600" />
                Financial Overview
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Revenue', amount: analytics.revenue },
                    { name: 'COGS', amount: analytics.cogs || 0 },
                    { name: 'Expenses', amount: analytics.expenseCost },
                    { name: 'Net Profit', amount: Math.max(0, analytics.netProfit) },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" dark={{ stroke: '#334155' }} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={60} tickFormatter={(val) => `$${val}`} />
                    <RechartsTooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                      {[
                        { name: 'Revenue', amount: analytics.revenue },
                        { name: 'COGS', amount: analytics.cogs || 0 },
                        { name: 'Expenses', amount: analytics.expenseCost },
                        { name: 'Net Profit', amount: Math.max(0, analytics.netProfit) },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-xl border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-sm mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <TrendingUp size={16} className="text-indigo-600" />
                GST Distribution
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'GST Received', value: analytics.gstReceived || 0 },
                        { name: 'GST Paid', value: analytics.gstPaid || 0 }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[
                        { name: 'GST Received', value: analytics.gstReceived || 0 },
                        { name: 'GST Paid', value: analytics.gstPaid || 0 }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#6366f1', '#f59e0b'][index % 2]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value) => `$${value.toFixed(2)}`} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between h-48">
          <div>
            <h3 className="font-bold text-sm mb-2">Sales transaction CSV Exporter</h3>
            <p className="text-xs text-slate-500">Retrieves raw transaction lines, GST values, order statuses, and formats as CSV download.</p>
          </div>
          <button
            onClick={handleExportSales}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors self-start"
          >
            <Download size={14} /> Export Sales report (.csv)
          </button>
        </div>

        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between h-48">
          <div>
            <h3 className="font-bold text-sm mb-2">Warehouse stock levels Exporter</h3>
            <p className="text-xs text-slate-500">Retrieves all product SKUs, remaining quantities, cost totals, categories, and formats as CSV download.</p>
          </div>
          <button
            onClick={handleExportInventory}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors self-start"
          >
            <Download size={14} /> Export Inventory report (.csv)
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportsPanel;
