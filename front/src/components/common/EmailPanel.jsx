import React, { useState } from 'react';
import { customerAPI } from '../../api';
import { Send, Mail, User, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

function EmailPanel({ customers, managers, user }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!selectedCustomerId || !subject || !message) {
      setStatus({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      await customerAPI.sendEmail(selectedCustomerId, { subject, message });
      setStatus({ type: 'success', text: 'Official email successfully dispatched to customer.' });
      setSubject('');
      setMessage('');
      setSelectedCustomerId('');
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Failed to send email.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animation-fade-in pt-4">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <Mail size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Communications Center</h2>
          <p className="text-slate-500 dark:text-slate-400">Send official branded emails directly to your clients.</p>
        </div>
      </div>

      <div className="glass-panel p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        {status && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border ${
            status.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50' 
              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/50'
          }`}>
            {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span className="font-medium">{status.text}</span>
          </div>
        )}

        <form onSubmit={handleSendEmail} className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Select Recipient</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User size={18} className="text-slate-400" />
              </div>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full pl-10 p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-200"
              >
                <option value="">-- Choose a recipient --</option>
                {user?.role === 'Admin' ? (
                  managers.filter(m => m.email).map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.email})
                    </option>
                  ))
                ) : (
                  customers.filter(c => c.email).map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.email})
                    </option>
                  ))
                )}
              </select>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {user?.role === 'Admin' ? 'Only managers with a registered email address are shown.' : 'Only customers with a registered email address are shown.'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Important Update Regarding Your Account"
              className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Message Content</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your official message here. It will be automatically formatted into our branded letterhead..."
              rows={6}
              className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-200 resize-y"
            ></textarea>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              <span>{loading ? 'Dispatching...' : 'Send Official Notification'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmailPanel;
