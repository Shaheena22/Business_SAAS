
function SettingsPanel({
  company,
  gstNumber,
  setGstNumber,
  currency,
  setCurrency,
  dateFormat,
  setDateFormat,
  timezone,
  setTimezone,
  handleUpdateSettings
}) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Organization Configurations</h2>
          <p className="text-xs text-slate-500">Configure tenant currencies, dateFormat settings, and GST identification.</p>
        </div>
      </div>

      <div className="max-w-2xl glass-panel p-6 rounded-xl text-xs space-y-4">
        <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">General Company Profile</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">Company Name</label>
            <input type="text" value={company?.name || ''} readOnly className="w-full p-2 bg-slate-150 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white cursor-not-allowed" />
          </div>
          <div>
            <label className="block font-semibold mb-1">GST Registration Number</label>
            <input type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-1">Standard Currency</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white">
              <option value="USD">USD ($)</option>
              <option value="INR">INR (₹)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Date Format</label>
            <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white">
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="DD-MM-YYYY">DD-MM-YYYY</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">System Timezone</label>
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white">
              <option value="UTC">UTC (GMT+0)</option>
              <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
            </select>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={handleUpdateSettings}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg"
          >
            Commit Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsPanel;
