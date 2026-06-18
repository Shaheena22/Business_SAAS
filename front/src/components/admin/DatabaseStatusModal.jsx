import { Database, X } from 'lucide-react';

function DatabaseStatusModal({ dbStatus, setShowDbModal }) {
  if (!dbStatus) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <Database size={15} className="text-indigo-600 dark:text-indigo-400" />
            Database Connection Health
          </span>
          <button onClick={() => setShowDbModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-800/40">
            <span className="text-slate-400">Connection Status:</span>
            <span className={`font-bold flex items-center gap-1.5 ${dbStatus.status === 'Connected' ? 'text-emerald-500' : 'text-red-500'}`}>
              <span className="w-2 h-2 rounded-full bg-current"></span>
              {dbStatus.status}
            </span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-800/40">
            <span className="text-slate-400">Database Type:</span>
            <span className="font-semibold">{dbStatus.isInMemory ? 'Local In-Memory Replica Set (Fallback)' : 'MongoDB Atlas (Production Cloud)'}</span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-800/40">
            <span className="text-slate-400">Active Host:</span>
            <span className="font-mono bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded truncate max-w-[200px]" title={dbStatus.host}>
              {dbStatus.host}
            </span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-800/40">
            <span className="text-slate-400">Database Name:</span>
            <span className="font-semibold">{dbStatus.dbName}</span>
          </div>
        </div>
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={() => setShowDbModal(false)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg text-xs"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

export default DatabaseStatusModal;
