import { Lock, Sparkles, Briefcase, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

function ResetPasswordPanel({
  newPassword,
  setNewPassword,
  handleResetPassword,
  authLoading,
  authError,
  authSuccess,
  onBackToLogin
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden font-sans">
      {/* Dynamic Animated Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/30 rounded-full blur-[120px] mix-blend-screen animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/20 rounded-full blur-[120px] mix-blend-screen animate-blob animation-delay-2000"></div>

      <div className="w-full max-w-md p-8 relative z-10">
        
        {/* Glassmorphism Card */}
        <div className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/50 border border-white/20 dark:border-slate-700/50 shadow-2xl rounded-3xl p-10 transform transition-all duration-500 hover:shadow-indigo-500/10">
          
          {/* Logo / Brand Lockup */}
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg flex items-center justify-center mb-4 transform -rotate-6 hover:rotate-0 transition-all duration-300">
              <Briefcase className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              Hub <Sparkles className="text-indigo-400 w-5 h-5" />
            </h1>
            <p className="text-slate-400 text-sm mt-2 font-medium">
              Create New Password
            </p>
          </div>

          {/* Alerts */}
          {authError && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
              <div className="mt-0.5">⚠️</div>
              <div>{authError}</div>
            </div>
          )}

          {authSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
              <div className="mt-0.5">✅</div>
              <div>{authSuccess}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1 block">New Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading || authSuccess}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-lg shadow-lg shadow-indigo-500/30 transform transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-8"
            >
              {authLoading ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Save Password <CheckCircle2 className="w-5 h-5" />
                </>
              )}
            </button>
            
            {authSuccess && (
              <div className="text-center mt-6">
                <button 
                  type="button" 
                  onClick={onBackToLogin}
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Go to Login
                </button>
              </div>
            )}
          </form>

        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPanel;
