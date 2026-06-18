import React, { useState, useEffect } from 'react';
import { financeAPI } from '../../api';
import { UserCheck, DollarSign, PieChart, AlertCircle, Loader2 } from 'lucide-react';

function ManagerAnalyticsPanel({ managers }) {
  const [managerId, setManagerId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (managerId) {
      fetchAnalytics();
    } else {
      setAnalytics(null);
    }
  }, [managerId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await financeAPI.getProfitAnalysis({ managerId });
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch manager analytics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animation-fade-in pt-4">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <PieChart size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Manager Analytics</h2>
          <p className="text-slate-500 dark:text-slate-400">View detailed financial performance metrics for individual managers.</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Select Manager</label>
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <UserCheck size={18} className="text-slate-400" />
          </div>
          <select
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
            className="w-full pl-10 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-200"
          >
            <option value="">-- Choose a manager --</option>
            {managers.map(m => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center p-12 text-indigo-600">
          <Loader2 size={32} className="animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 border border-red-200">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {analytics && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-xl border border-indigo-100 dark:border-indigo-900/30 bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900 text-center">
            <div className="w-12 h-12 mx-auto bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3">
              <DollarSign size={24} />
            </div>
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Total Revenue</h3>
            <p className="text-3xl font-bold text-slate-800 dark:text-white">${analytics.revenue.toFixed(2)}</p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
             <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 mt-4">Cost Price (Purchases)</h3>
             <p className="text-2xl font-bold text-slate-800 dark:text-white">${analytics.purchaseCost.toFixed(2)}</p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
             <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 mt-4">Selling Price (Sales)</h3>
             <p className="text-2xl font-bold text-slate-800 dark:text-white">${analytics.revenue.toFixed(2)}</p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
             <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 mt-4">GST Received</h3>
             <p className="text-2xl font-bold text-indigo-500">${(analytics.gstReceived || 0).toFixed(2)}</p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
             <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 mt-4">GST Paid</h3>
             <p className="text-2xl font-bold text-amber-500">${(analytics.gstPaid || 0).toFixed(2)}</p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50/50 to-white dark:from-emerald-900/10 dark:to-slate-900 text-center">
             <h3 className="text-sm font-bold text-emerald-600/70 dark:text-emerald-500/70 uppercase tracking-wider mb-1 mt-4">Net Profit</h3>
             <p className={`text-3xl font-bold ${analytics.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                ${analytics.netProfit.toFixed(2)}
             </p>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50/50 to-white dark:from-blue-900/10 dark:to-slate-900 text-center col-span-1 md:col-span-2 lg:col-span-1">
             <div className="w-12 h-12 mx-auto bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
               <UserCheck size={24} />
             </div>
             <h3 className="text-sm font-bold text-blue-600/70 dark:text-blue-500/70 uppercase tracking-wider mb-1 mt-1">Total Customers</h3>
             <p className="text-3xl font-bold text-blue-600">
                {analytics.totalCustomers || 0}
             </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagerAnalyticsPanel;
