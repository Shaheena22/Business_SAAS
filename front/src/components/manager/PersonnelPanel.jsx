import { useState } from 'react';
import { Plus, X, UserCheck, Shield } from 'lucide-react';
import { authAPI, staffAPI } from '../../api';

function PersonnelPanel({ managers, user, fetchAllData }) {
  const isStaff = user.role === 'Staff';
  const isAdmin = user.role === 'Admin';
  const isManager = user.role === 'Manager';

  // Modal states
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  const [managerData, setManagerData] = useState({ name: '', email: '', password: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingManagerId, setEditingManagerId] = useState(null);

  const handleSubmitManager = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (editingManagerId) {
        const res = await authAPI.updateManager(editingManagerId, managerData);
        if (res.data?.success) {
          setSuccess('Manager account updated successfully!');
        }
      } else {
        const res = await authAPI.createManager(managerData);
        if (res.data?.success) {
          setSuccess('Manager account created successfully!');
        }
      }
      setManagerData({ name: '', email: '', password: '' });
      setTimeout(() => {
        setShowManagerModal(false);
        setEditingManagerId(null);
        setSuccess('');
      }, 1500);
      if (fetchAllData) fetchAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save manager.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteManager = async (managerId) => {
    if (!window.confirm("Are you sure you want to export and delete this manager?")) return;
    try {
      const res = await authAPI.exportAndDeleteManager(managerId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Manager_Export_${managerId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (fetchAllData) fetchAllData();
      alert("Manager deleted and data exported!");
    } catch (err) {
      alert("Failed to delete manager.");
    }
  };



  const handleToggleManagerStatus = async (managerId, currentStatus) => {
    try {
      const newStatus = currentStatus === false ? true : false;
      await authAPI.updateManager(managerId, { isActive: newStatus });
      if (fetchAllData) fetchAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Manager Accounts Administration</h2>
          <p className="text-xs text-slate-500">Add, update, activate, and suspend manager accounts.</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button
              onClick={() => {
                setError('');
                setSuccess('');
                setEditingManagerId(null);
                setManagerData({ name: '', email: '', password: '' });
                setShowManagerModal(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-2 rounded-lg font-semibold flex items-center gap-1.5"
            >
              <Shield size={14} /> Add Manager Account
            </button>
          )}
        </div>
      </div>

      {/* Manager Database Registry */}
      <div className="space-y-4 pt-4">
        <div className="glass-panel rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {managers.map(m => (
                <tr key={m._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-4 font-bold text-slate-850 dark:text-slate-200">{m.name}</td>
                  <td className="p-4">{m.email}</td>
                  <td className="p-4">
                    <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                      {m.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full uppercase font-bold text-[9px] ${
                      m.isActive !== false ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {m.isActive !== false ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditingManagerId(m._id);
                        setManagerData({ name: m.name, email: m.email, password: '' });
                        setShowManagerModal(true);
                      }}
                      className="text-xs font-semibold px-3 py-1.5 rounded transition-colors bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:hover:bg-indigo-900/40"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleToggleManagerStatus(m._id, m.isActive)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded transition-colors ${
                        m.isActive !== false ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40'
                      }`}
                    >
                      {m.isActive !== false ? 'Suspend' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleDeleteManager(m._id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      Export & Delete
                    </button>
                  </td>
                </tr>
              ))}
              {managers.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500 italic">No managers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Manager */}
      {showManagerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4 text-slate-800 dark:text-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="font-bold text-sm flex items-center gap-1.5">
                <Shield size={15} className="text-indigo-600" />
                {editingManagerId ? 'Edit Manager Account' : 'Add Manager Account'}
              </span>
              <button onClick={() => setShowManagerModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"><X size={14} /></button>
            </div>
            {error && <div className="p-2 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded">{error}</div>}
            {success && <div className="p-2 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded">{success}</div>}
            <form onSubmit={handleSubmitManager} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  value={managerData.name}
                  onChange={(e) => setManagerData({ ...managerData, name: e.target.value })}
                  className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded focus:outline-none text-slate-800 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  value={managerData.email}
                  onChange={(e) => setManagerData({ ...managerData, email: e.target.value })}
                  className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded focus:outline-none text-slate-800 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Access Password</label>
                <input
                  type="password"
                  value={managerData.password}
                  onChange={(e) => setManagerData({ ...managerData, password: e.target.value })}
                  className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded focus:outline-none text-slate-800 dark:text-slate-100"
                  minLength={6}
                  required={!editingManagerId}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (editingManagerId ? 'Update Manager Account' : 'Create Manager Account')}
              </button>
            </form>
          </div>
        </div>
      )}


    </div>
  );
}

export default PersonnelPanel;
