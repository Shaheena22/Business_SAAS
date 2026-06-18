import { ShieldAlert } from 'lucide-react';

function AuditLogsPanel({ auditLogs, user }) {
  if (user.role !== 'Admin') {
    return (
      <div className="glass-panel p-10 rounded-xl text-center space-y-3">
        <ShieldAlert size={48} className="text-red-500 mx-auto" />
        <h3 className="font-bold text-lg">Authorization Failed</h3>
        <p className="text-xs text-slate-400">User role {user.role} is not authorized to access this route namespace.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">System Audit logs (Admin Only)</h2>
          <p className="text-xs text-slate-500">Track data changes, logins, and settings updates.</p>
        </div>
      </div>

      <div className="glass-panel rounded-xl overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
              <th className="p-4">User</th>
              <th className="p-4">Module</th>
              <th className="p-4">Action</th>
              <th className="p-4">Context IP</th>
              <th className="p-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {auditLogs.map(log => (
              <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                <td className="p-4 font-bold">{log.userName}</td>
                <td className="p-4">
                  <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{log.module}</span>
                </td>
                <td className="p-4 font-semibold text-indigo-600 dark:text-indigo-400">{log.action}</td>
                <td className="p-4 text-slate-500">
                  <span className="block font-semibold">{log.ipAddress}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{log.userAgent}</span>
                </td>
                <td className="p-4 text-slate-400">{new Date(log.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AuditLogsPanel;
