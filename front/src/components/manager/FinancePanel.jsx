import { Plus, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

function FinancePanel({ invoices, expenses, setShowExpenseModal }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Finance Invoicing & Ledgers</h2>
          <p className="text-xs text-slate-500">Track invoices, expenses, payment terms, and download PDFKit sheets.</p>
        </div>
        <button
          onClick={() => setShowExpenseModal(true)}
          className="bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
        >
          <Plus size={14} /> Record Corporate Expense
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoices list */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-xl space-y-4">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">Customer Invoice Registry</h3>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="p-3">Invoice</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3 text-right">Total Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">PDF Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {invoices.map(inv => (
                  <tr key={inv._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="p-3 font-bold">{inv.invoiceNumber}</td>
                    <td className="p-3">{inv.customer?.name || inv.customerName}</td>
                    <td className="p-3 text-right font-semibold">${(inv.totalAmount || 0).toFixed(2)}</td>
                    <td className="p-3 font-semibold">
                      <span className={`px-2 py-0.5 rounded-full uppercase font-bold text-[9px] ${
                        inv.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>{inv.status}</span>
                    </td>
                    <td className="p-3 text-center">
                      <Link
                        to={`http://localhost:5000/api/v1/finance/invoices/${inv._id}/pdf?token=${localStorage.getItem('token')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 justify-center mx-auto"
                      >
                        <Download size={12} /> Download PDF
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expenses feed */}
        <div className="glass-panel p-5 rounded-xl space-y-4">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">Business Expense logs</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 text-xs">
            {expenses.map(e => (
              <div key={e._id} className="p-3 bg-slate-100 dark:bg-slate-900 rounded-lg flex justify-between items-center">
                <div>
                  <span className="font-bold block">{e.category}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{e.description || 'General Expense'} | {new Date(e.date || e.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-red-500 block">${(e.amount || 0).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FinancePanel;
