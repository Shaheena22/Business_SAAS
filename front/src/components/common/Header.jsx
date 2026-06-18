import { useState } from 'react';
import { Search, Sun, Moon, Bell, AlertTriangle } from 'lucide-react';

function Header({
  globalSearch,
  setGlobalSearch,
  darkMode,
  setDarkMode,
  notifications,
  setNotifications,
  user,
  company,
  handleLogout
}) {
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  return (
    <header className="glass-panel border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between px-6 shrink-0 relative z-30">
      
      <div className="flex items-center gap-4 w-96">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search SKUs, names, records everywhere..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border-none focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        


        {/* Theme toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notifications dropdown alert */}
        <div className="relative">
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors relative"
          >
            <Bell size={16} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-slate-950 animate-bounce"></span>
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <span className="font-bold text-xs">Notifications</span>
                <button
                  onClick={() => {
                    setNotifications([]);
                    setNotifDropdownOpen(false);
                  }}
                  className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Clear all alerts
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto">
                {notifications.map(n => (
                  <div key={n._id} className="px-4 py-2.5 border-b border-slate-50 dark:border-slate-800/40 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 bg-indigo-50/30 dark:bg-indigo-950/10">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <AlertTriangle size={12} className="text-amber-500" />
                      {n.title}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <div className="px-4 py-6 text-center text-slate-400 text-xs italic">No active system alerts.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile menu details */}
        <div className="relative">
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="text-left hidden md:block leading-none">
              <span className="text-xs font-bold block">{user?.name}</span>
              <span className="text-[9px] text-slate-400">{user?.role}</span>
            </div>
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 text-xs">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 leading-tight">
                <span className="font-semibold block">{company?.name || 'My Tenant'}</span>
                <span className="text-[10px] text-slate-400">{user?.email}</span>
              </div>
              <div className="p-2 space-y-1">
                <button
                  onClick={() => {
                    setProfileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-2 py-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 font-bold"
                >
                  Sign Out / Exit Suite
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Header;
