import { Plus } from 'lucide-react';

function LeavesPanel({ leaves, attendance, setShowLeaveModal, triggerLeaveStatus, user }) {
  const isApprover = user.role === 'Admin' || user.role === 'Manager';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Leaves Planner</h2>
          <p className="text-xs text-slate-500">Track leave requests and process approvals/rejections.</p>
        </div>
        {user.role === 'Staff' && (
          <button
            onClick={() => setShowLeaveModal(true)}
            className="bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
          >
            <Plus size={14} /> Request Leave
          </button>
        )}
      </div>

      <div className="glass-panel rounded-xl overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
              <th className="p-4">Employee</th>
              <th className="p-4">Type</th>
              <th className="p-4">Dates</th>
              <th className="p-4">Reason</th>
              <th className="p-4">Status</th>
              {isApprover && <th className="p-4 text-center">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {leaves.map(l => (
              <tr key={l._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                <td className="p-4 font-bold">
                  {l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : (l.employeeName || 'Staff')}
                </td>
                <td className="p-4">
                  <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{l.type}</span>
                </td>
                <td className="p-4">{new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()}</td>
                <td className="p-4 max-w-xs truncate text-slate-500">{l.reason}</td>
                <td className="p-4 font-semibold">
                  <span className={`px-2 py-0.5 rounded-full uppercase font-bold text-[9px] ${
                    l.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' :
                    l.status === 'Rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>{l.status}</span>
                </td>
                {isApprover && (
                  <td className="p-4 text-center">
                    {l.status === 'Pending' ? (
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => triggerLeaveStatus(l._id, 'Approved')}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white px-2 py-1 rounded text-[10px] font-bold"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => triggerLeaveStatus(l._id, 'Rejected')}
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-[10px] font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-[10px]">Processed</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Attendance Module for Managers/Admins */}
      {isApprover && (
        <div className="space-y-4 pt-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold tracking-tight">Employee Attendance Log</h3>
              <p className="text-xs text-slate-500">Monitor daily check-ins and attendance statuses.</p>
            </div>
          </div>
          <div className="glass-panel rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Check-Out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(attendance || []).map(att => (
                  <tr key={att._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="p-4 font-bold">
                      {att.employee ? `${att.employee.firstName} ${att.employee.lastName}` : (att.employeeName || 'Staff')}
                    </td>
                    <td className="p-4">{new Date(att.date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full uppercase font-bold text-[9px] ${
                        att.status === 'Present' ? 'bg-emerald-500/10 text-emerald-500' :
                        att.status === 'Absent' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {att.status}
                      </span>
                    </td>
                    <td className="p-4">{att.checkIn || '--'}</td>
                    <td className="p-4">{att.checkOut || '--'}</td>
                  </tr>
                ))}
                {(!attendance || attendance.length === 0) && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-500 italic">No attendance records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeavesPanel;
