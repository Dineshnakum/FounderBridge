import { useState } from 'react';
import { Mail, Lock, User as UserIcon, Shield, Briefcase, ChevronRight } from 'lucide-react';
import { api, setAuthToken, setSavedUser } from '../lib/api';

interface AuthViewProps {
  initialRole?: 'FOUNDER' | 'INVESTOR' | 'ADMIN';
  onAuthSuccess: (user: any) => void;
  onBack: () => void;
}

export default function AuthView({ initialRole = 'FOUNDER', onAuthSuccess, onBack }: AuthViewProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'FOUNDER' | 'INVESTOR' | 'ADMIN'>(initialRole);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const data = await api.login({ email, password });
        setAuthToken(data.token);
        setSavedUser(data.user);
        onAuthSuccess(data.user);
      } else {
        const data = await api.register({ email, password, name, role });
        setAuthToken(data.token);
        setSavedUser(data.user);
        onAuthSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-container" className="min-h-screen bg-transparent flex flex-col justify-center items-center px-4 relative z-10">
      <div className="absolute top-20 left-10 z-10">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-slate-100 text-xs flex items-center gap-1.5 transition cursor-pointer"
        >
          ← Back to Landing
        </button>
      </div>

      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl z-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-white tracking-tight mb-2">
            {isLogin ? 'Welcome back to FounderBridge' : 'Create your secure account'}
          </h2>
          <p className="text-slate-300 text-xs">
            {isLogin ? "Enter security parameters to resume dealroom access." : "Establish credentials to browse vetted opportunities."}
          </p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 bg-white/5 p-1 rounded-xl mb-6 border border-white/10">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${isLogin ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${!isLogin ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Register
          </button>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg mb-6 leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* User Role Selection (During Registration Only) */}
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-350 uppercase tracking-wider block">Select Platform Role</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('FOUNDER')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition text-center cursor-pointer ${role === 'FOUNDER' ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'}`}
                >
                  <Briefcase className="w-4 h-4 text-indigo-400" />
                  <span className="text-[11px] font-bold block">Founder</span>
                  <span className="text-[8px] text-slate-500 block leading-tight">Need Capital</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('INVESTOR')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition text-center cursor-pointer ${role === 'INVESTOR' ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'}`}
                >
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="text-[11px] font-bold block">Investor</span>
                  <span className="text-[8px] text-slate-500 block leading-tight">Find Deals</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition text-center cursor-pointer ${role === 'ADMIN' ? 'border-purple-500 bg-purple-500/10 text-white' : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'}`}
                >
                  <UserIcon className="w-4 h-4 text-purple-400" />
                  <span className="text-[11px] font-bold block">Admin</span>
                  <span className="text-[8px] text-slate-500 block leading-tight">Manage App</span>
                </button>
              </div>
            </div>
          )}

          {/* Full Name (During Registration Only) */}
          {!isLogin && (
            <div className="space-y-1">
              <label htmlFor="name-input" className="text-xs font-bold text-slate-350 uppercase block">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="name-input"
                  type="text"
                  required
                  placeholder="Sophia Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-1">
            <label htmlFor="email-input" className="text-xs font-bold text-slate-350 uppercase block">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="email-input"
                type="email"
                required
                placeholder="sophia@orbitaerospace.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label htmlFor="password-input" className="text-xs font-bold text-slate-355 uppercase block">Security Password</label>
              {isLogin && (
                <button
                  type="button"
                  onClick={() => alert("To reset password, please contact system administration support at support@founderbridge.io")}
                  className="text-[10px] text-indigo-400 hover:underline transition cursor-pointer"
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 mt-6 cursor-pointer"
          >
            {loading ? 'Processing transaction...' : isLogin ? 'Access Platform' : 'Generate Account'}
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Default Login Credentials helper callout for testing */}
          <div className="bg-white/5 border border-white/10 p-3 rounded-xl mt-6">
            <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1">Interactive Sandbox Credentials</p>
            <p className="text-[10px] text-slate-400 leading-normal">
              <strong>Founder:</strong> founder1@orbit.com | password123 <br />
              <strong>Investor:</strong> investor1@apex.com | password123
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}
