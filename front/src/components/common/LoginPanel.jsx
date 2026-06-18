import { useState } from 'react';
import { Mail, Lock, LogIn, Sparkles, Briefcase, Eye, EyeOff, X } from 'lucide-react';

function LoginPanel({ 
  loginEmail, 
  setLoginEmail, 
  loginPassword, 
  setLoginPassword, 
  handleLogin, 
  authLoading, 
  authError, 
  authSuccess,
  onForgotPassword
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  const modalContent = {
    privacy: {
      title: "Privacy Policy",
      content: "We collect personal information, such as your name, contact details, and browsing behavior, solely for the purpose of providing and improving our services. This data is stored securely, and we implement industry-standard security measures to protect it. We do not share your data with third parties without your explicit consent. You have the right to access, correct, or delete your personal information at any time."
    },
    terms: {
      title: "Terms of Use",
      content: "By using our site, you agree to these terms. You must not misuse the services, including engaging in illegal activities, infringing intellectual property, or harassing others. We reserve the right to suspend or terminate accounts that violate these terms."
    },
    help: {
      title: "Health Center Terms",
      content: "When using our health services, all personal and medical data is treated with strict confidentiality. Data is securely stored and used only for providing care or as required by law. Patients have the right to access, review, and request corrections to their health records at any time."
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden font-sans">
      {/* Dynamic Animated Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/30 rounded-full blur-[120px] mix-blend-screen animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/20 rounded-full blur-[120px] mix-blend-screen animate-blob animation-delay-2000"></div>
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/30 rounded-full blur-[100px] mix-blend-screen animate-blob animation-delay-4000"></div>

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
              Enterprise Operations Workspace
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
          <form onSubmit={handleLogin} className="space-y-6">
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1 block">Work Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between ml-1">
                <label className="text-sm font-semibold text-slate-300 block">Password</label>
                <a href="#" onClick={(e) => { e.preventDefault(); onForgotPassword && onForgotPassword(); }} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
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
              disabled={authLoading}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-lg shadow-lg shadow-indigo-500/30 transform transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-8"
            >
              {authLoading ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Secure Sign In <LogIn className="w-5 h-5" />
                </>
              )}
            </button>

          </form>

        </div>
        
        {/* Footer */}
        <div className="text-center mt-8 text-slate-500 text-xs flex items-center justify-center gap-4">
          <a href="#" onClick={(e) => { e.preventDefault(); setActiveModal('privacy'); }} className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <span>•</span>
          <a href="#" onClick={(e) => { e.preventDefault(); setActiveModal('terms'); }} className="hover:text-slate-300 transition-colors">Terms of Service</a>
          <span>•</span>
          <a href="#" onClick={(e) => { e.preventDefault(); setActiveModal('help'); }} className="hover:text-slate-300 transition-colors">Help Center</a>
        </div>

      </div>

      {/* Info Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 border border-slate-700 shadow-2xl rounded-2xl p-6 max-w-md w-full relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-4">{modalContent[activeModal].title}</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              {modalContent[activeModal].content}
            </p>
            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPanel;
