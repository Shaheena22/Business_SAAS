import { useState, useEffect } from 'react';
import { financeAPI } from '../../api';

function PurchaseHistoryPanel({ user, managers }) {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Manager filter state for Admins
  const [selectedManagerId, setSelectedManagerId] = useState('');
  
  // Date filter states
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Default to start of current month
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (user?.role === 'Admin' && selectedManagerId) {
        params.managerId = selectedManagerId;
      }
      
      const res = await financeAPI.getPurchases(params);
      if (res.data.success) {
        setPurchases(res.data.data);
      }
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPurchases();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, selectedManagerId]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Purchase History</h2>
          <p className="text-xs text-slate-500">View past inventory intakes and supplier purchases.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-xl flex items-end gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-2 bg-slate-100 dark:bg-slate-900 border-none rounded text-sm focus:outline-none dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-2 bg-slate-100 dark:bg-slate-900 border-none rounded text-sm focus:outline-none dark:text-white"
          />
        </div>
        
        {/* Manager Filter for Admin */}
        {user?.role === 'Admin' && (
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Manager</label>
            <select
              value={selectedManagerId}
              onChange={(e) => setSelectedManagerId(e.target.value)}
              className="p-2 bg-slate-100 dark:bg-slate-900 border-none rounded text-sm focus:outline-none dark:text-white"
            >
              <option value="">-- All Managers --</option>
              {managers && managers.map(m => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>
        )}
        
        <button
          onClick={fetchPurchases}
          className="bg-indigo-600 text-white text-xs px-4 py-2.5 rounded-lg font-bold hover:bg-indigo-700"
        >
          Apply Filter
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="glass-panel rounded-xl overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
              <th className="p-4">Date</th>
              <th className="p-4">Purchase No.</th>
              <th className="p-4">Supplier</th>
              <th className="p-4">Items / Products</th>
              <th className="p-4">Total Cost</th>
              <th className="p-4">Total GST Paid</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500 italic">Loading purchases...</td>
              </tr>
            ) : purchases.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500 italic">No purchases found for this period.</td>
              </tr>
            ) : (
              purchases.map(p => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="p-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 font-bold text-indigo-600 dark:text-indigo-400">{p.purchaseNumber}</td>
                  <td className="p-4 font-semibold">{p.supplier ? p.supplier.name : 'Unknown'}</td>
                  <td className="p-4 text-slate-500">
                    {p.items?.map(i => i.product?.name || 'Unknown Item').join(', ')}
                  </td>
                  <td className="p-4 font-bold text-slate-700 dark:text-slate-200">
                    ${p.totalAmount ? p.totalAmount.toFixed(2) : '0.00'}
                  </td>
                  <td className="p-4 font-bold text-amber-600 dark:text-amber-400">
                    ${p.totalGST ? p.totalGST.toFixed(2) : '0.00'}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full uppercase font-bold text-[9px] ${
                      p.status === 'Received' ? 'bg-emerald-500/10 text-emerald-500' :
                      p.status === 'Cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PurchaseHistoryPanel;
