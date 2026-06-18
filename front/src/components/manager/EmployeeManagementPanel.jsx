import { useState, useMemo } from 'react';
import { UserCheck, X, Briefcase, Mail, Phone, Building, CalendarDays, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { staffAPI } from '../../api';

function EmployeeManagementPanel({ employees, attendance, leaves, tasks, fetchAllData, user, managers }) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [adminSelectedManagerId, setAdminSelectedManagerId] = useState('');
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states for creating employee
  const [employeeData, setEmployeeData] = useState({
    firstName: '',
    lastName: '',
    employeeCode: '',
    designation: '',
    department: '',
    phone: '',
    email: '',
    salary: '',
    password: ''
  });

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await staffAPI.createEmployee({
        ...employeeData,
        salary: Number(employeeData.salary) || 0
      });
      if (res.data.success) {
        setSuccess('Employee record created successfully!');
        setEmployeeData({
          firstName: '',
          lastName: '',
          employeeCode: '',
          designation: '',
          department: '',
          phone: '',
          email: '',
          salary: '',
          password: ''
        });
        setTimeout(() => {
          setShowEmployeeModal(false);
          setSuccess('');
        }, 1500);
        if (fetchAllData) fetchAllData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee.');
    } finally {
      setLoading(false);
    }
  };

  // Derive selected employee
  const selectedEmployee = useMemo(() => {
    return employees.find(emp => emp._id === selectedEmployeeId) || null;
  }, [employees, selectedEmployeeId]);

  // Filter employees based on admin's selected manager
  const filteredEmployees = useMemo(() => {
    if (user?.role === 'Admin') {
      if (!adminSelectedManagerId) return []; // Require manager selection to see employees
      return employees.filter(emp => emp.managerId === adminSelectedManagerId);
    }
    return employees;
  }, [employees, user?.role, adminSelectedManagerId]);

  // Filter data for selected employee
  const employeeAttendance = useMemo(() => {
    if (!selectedEmployeeId) return [];
    return attendance.filter(att => att.employee && att.employee._id === selectedEmployeeId);
  }, [attendance, selectedEmployeeId]);

  const employeeLeaves = useMemo(() => {
    if (!selectedEmployeeId) return [];
    return leaves.filter(l => l.employee && l.employee._id === selectedEmployeeId);
  }, [leaves, selectedEmployeeId]);

  const employeeTasks = useMemo(() => {
    if (!selectedEmployeeId) return [];
    return tasks.filter(t => t.assignedTo && t.assignedTo._id === selectedEmployeeId);
  }, [tasks, selectedEmployeeId]);

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-100">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Employee Management</h2>
          <p className="text-xs text-slate-500">Manage your staff accounts, view attendance, leaves, and performance tasks.</p>
        </div>
        <button
          onClick={() => setShowEmployeeModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors"
        >
          <UserCheck size={14} /> Add Employee Profile
        </button>
      </div>

      {/* Admin Manager Dropdown */}
      {user?.role === 'Admin' && managers && (
        <div className="glass-panel p-5 rounded-xl mb-6">
          <label className="block text-sm font-semibold mb-2">Select Manager to view their Employees</label>
          <select
            value={adminSelectedManagerId}
            onChange={(e) => {
              setAdminSelectedManagerId(e.target.value);
              setSelectedEmployeeId(''); // Reset employee selection
            }}
            className="w-full md:w-1/2 p-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white"
          >
            <option value="">-- Select a Manager --</option>
            {managers.map(m => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Selector Dropdown */}
      {(user?.role !== 'Admin' || adminSelectedManagerId) && (
        <div className="glass-panel p-5 rounded-xl">
          <label className="block text-sm font-semibold mb-2">Select Employee</label>
          <select
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="w-full md:w-1/2 p-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white"
          >
            <option value="">-- Choose an Employee to view details --</option>
            {filteredEmployees.map(emp => (
              <option key={emp._id} value={emp._id}>
                {emp.firstName} {emp.lastName} ({emp.employeeCode})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Employee Details Panel */}
      {selectedEmployee && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Top Profile Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-5 rounded-xl flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-2xl">
                {selectedEmployee.firstName[0]}{selectedEmployee.lastName[0]}
              </div>
              <div>
                <h3 className="font-bold text-lg">{selectedEmployee.firstName} {selectedEmployee.lastName}</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">{selectedEmployee.employeeCode}</span>
                <span className="mt-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase">
                  {selectedEmployee.status || 'Active'}
                </span>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-xl md:col-span-2 grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Briefcase size={16} /> <span className="font-medium text-slate-800 dark:text-slate-200">{selectedEmployee.designation || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Building size={16} /> <span className="font-medium text-slate-800 dark:text-slate-200">{selectedEmployee.department || 'N/A'}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Mail size={16} /> <span className="font-medium text-slate-800 dark:text-slate-200">{selectedEmployee.email || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Phone size={16} /> <span className="font-medium text-slate-800 dark:text-slate-200">{selectedEmployee.phone || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Logs */}
            <div className="glass-panel rounded-xl overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <Clock size={16} className="text-indigo-500" />
                <h3 className="font-bold text-sm">Recent Attendance Logs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                      <th className="p-3">Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Check In</th>
                      <th className="p-3">Check Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {employeeAttendance.length === 0 ? (
                      <tr><td colSpan="4" className="p-4 text-center italic text-slate-500">No attendance records found.</td></tr>
                    ) : (
                      employeeAttendance.slice(0, 10).map(att => (
                        <tr key={att._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                          <td className="p-3 font-medium">{new Date(att.date).toLocaleDateString()}</td>
                          <td className="p-3">
                            <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">
                              {att.status}
                            </span>
                          </td>
                          <td className="p-3">{att.checkIn || '--'}</td>
                          <td className="p-3">{att.checkOut || '--'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Leave History */}
            <div className="glass-panel rounded-xl overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <CalendarDays size={16} className="text-amber-500" />
                <h3 className="font-bold text-sm">Leave History</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                      <th className="p-3">Duration</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {employeeLeaves.length === 0 ? (
                      <tr><td colSpan="3" className="p-4 text-center italic text-slate-500">No leave requests found.</td></tr>
                    ) : (
                      employeeLeaves.map(leave => (
                        <tr key={leave._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                          <td className="p-3">
                            <div className="font-medium">{new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}</div>
                          </td>
                          <td className="p-3">{leave.type}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              leave.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                              leave.status === 'Rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}>
                              {leave.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Assigned Tasks */}
            <div className="glass-panel rounded-xl overflow-hidden lg:col-span-2">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-blue-500" />
                <h3 className="font-bold text-sm">Assigned Tasks</h3>
              </div>
              <div className="p-4">
                {employeeTasks.length === 0 ? (
                  <p className="text-center italic text-slate-500 text-xs">No tasks assigned.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {employeeTasks.map(task => (
                      <div key={task._id} className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-sm">{task.title}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}>
                            {task.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{task.description}</p>
                        <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Employee */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4 text-slate-800 dark:text-slate-100 animate-scale-in">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="font-bold text-sm flex items-center gap-1.5">
                <UserCheck size={16} className="text-emerald-600" />
                Create Employee Profile
              </span>
              <button onClick={() => setShowEmployeeModal(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"><X size={14} /></button>
            </div>
            {error && <div className="p-3 bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900 rounded-lg font-medium">{error}</div>}
            {success && <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 rounded-lg font-medium">{success}</div>}
            <form onSubmit={handleCreateEmployee} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={employeeData.firstName}
                    onChange={(e) => setEmployeeData({ ...employeeData, firstName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={employeeData.lastName}
                    onChange={(e) => setEmployeeData({ ...employeeData, lastName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Employee Code</label>
                  <input
                    type="text"
                    value={employeeData.employeeCode}
                    onChange={(e) => setEmployeeData({ ...employeeData, employeeCode: e.target.value })}
                    placeholder="EMP-XXXX"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Salary (Monthly)</label>
                  <input
                    type="number"
                    value={employeeData.salary}
                    onChange={(e) => setEmployeeData({ ...employeeData, salary: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Designation</label>
                  <input
                    type="text"
                    value={employeeData.designation}
                    onChange={(e) => setEmployeeData({ ...employeeData, designation: e.target.value })}
                    placeholder="Software Engineer"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Department</label>
                  <input
                    type="text"
                    value={employeeData.department}
                    onChange={(e) => setEmployeeData({ ...employeeData, department: e.target.value })}
                    placeholder="Engineering"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={employeeData.phone}
                    onChange={(e) => setEmployeeData({ ...employeeData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={employeeData.email}
                    onChange={(e) => setEmployeeData({ ...employeeData, email: e.target.value })}
                    placeholder="staff@company.com"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mt-2">
                <span className="text-[10px] text-indigo-500 font-bold tracking-wider uppercase block mb-3 flex items-center gap-1.5">
                  <ShieldAlert size={12} /> System Login Account (Optional)
                </span>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Access Password</label>
                  <input
                    type="password"
                    value={employeeData.password}
                    onChange={(e) => setEmployeeData({ ...employeeData, password: e.target.value })}
                    placeholder="Provide a secure password for system access"
                    className="w-full p-2.5 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    minLength={6}
                  />
                  <p className="text-[10px] text-slate-500 mt-1.5">If email and password are provided, the employee will be able to log in to the portal as Staff.</p>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-3 rounded-xl text-sm mt-4 shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
              >
                {loading ? 'Creating...' : 'Create Employee Profile'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeManagementPanel;
