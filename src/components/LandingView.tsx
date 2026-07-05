import { ArrowRight, Shield, Zap, TrendingUp, Compass, Landmark, Briefcase, BarChart, Users } from 'lucide-react';

interface LandingViewProps {
  onGetStarted: (role?: 'FOUNDER' | 'INVESTOR') => void;
  onBrowseStartups: () => void;
}

export default function LandingView({ onGetStarted, onBrowseStartups }: LandingViewProps) {
  const stats = [
    { label: "Total Capital Raised", value: "$142M+", icon: Landmark },
    { label: "Active Investors", value: "380+", icon: Users },
    { label: "Premium Startups", value: "1,200+", icon: Briefcase },
    { label: "Average Match Time", value: "18 Days", icon: Zap }
  ];

  const features = [
    {
      title: "Vetted Startup Directory",
      desc: "Every startup undergoes a robust initial technical and legal review to verify credentials and metrics.",
      icon: Compass,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-400"
    },
    {
      title: "Direct Secure Messaging",
      desc: "Founders can discuss deal structures, upload supplemental data sheets, and schedule calls securely.",
      icon: Shield,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400"
    },
    {
      title: "Investor Preferences Match",
      desc: "Our automated system routes startup decks directly to capital partners whose investment criteria perfectly match.",
      icon: TrendingUp,
      color: "from-purple-500/20 to-pink-500/20 text-purple-400"
    },
    {
      title: "Advanced Data Rooms",
      desc: "Comprehensive document tracking. Track real-time slide-level analytics and capture investor interest indexes.",
      icon: BarChart,
      color: "from-amber-500/20 to-orange-500/20 text-amber-400"
    }
  ];

  return (
    <div id="landing-container" className="min-h-screen bg-transparent text-slate-100 flex flex-col justify-between overflow-x-hidden relative">
      
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 pt-24 pb-24 z-10 relative">
        
        {/* Navigation row / Badge */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/5 text-indigo-300 border border-white/10 backdrop-blur">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            Now Live: Q3 2026 Dealflow Intake Active
          </span>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-white to-slate-400 bg-clip-text text-transparent mb-6">
            Connecting High-Growth Founders with Elite Capital
          </h1>
          <p className="text-lg md:text-xl text-slate-300 font-normal leading-relaxed mb-10">
            FounderBridge is the secure SaaS platform designed for high-conviction dealmaking. No noise. Just high-vetted startup diagnostics matched with qualified seed and growth allocators.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              id="cta-browse-startups"
              onClick={onBrowseStartups}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition duration-200 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              Explore Dealroom Directory
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              id="cta-register"
              onClick={() => onGetStarted()}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-medium transition duration-200 cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div id="stats-grid" className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-24">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <div 
                key={idx} 
                className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md flex flex-col justify-between hover:bg-white/10 transition duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-slate-400 text-sm font-medium">{st.label}</span>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl md:text-3xl font-bold tracking-tight text-white">{st.value}</span>
              </div>
            );
          })}
        </div>

        {/* Double-Feature Tracks */}
        <div className="grid md:grid-cols-2 gap-8 mb-24">
          {/* Founder Track */}
          <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md relative overflow-hidden group hover:bg-white/10 transition duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all duration-300"></div>
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              For Startup Founders
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              Create a data room, publish key diagnostic metrics, upload pitch decks, and present directly to vetted lead syndicates and institutions.
            </p>
            <ul className="space-y-3 mb-8 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                Securely host documents & financials
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                In-depth slide engagement tracking
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                Direct match scoring based on target tickets
              </li>
            </ul>
            <button
              onClick={() => onGetStarted('FOUNDER')}
              className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-semibold hover:text-blue-300 transition duration-150 cursor-pointer"
            >
              List your startup now
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Investor Track */}
          <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md relative overflow-hidden group hover:bg-white/10 transition duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-300"></div>
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              For Qualified Investors
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              Specify your sectors, check sizes, stages, and geofocus. Safely browse validated startup metrics, save prospects, and discuss terms directly.
            </p>
            <ul className="space-y-3 mb-8 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Instant pipeline filter with save presets
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Complete compliance documentation access
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Warm-intro secure messaging bypass
              </li>
            </ul>
            <button
              onClick={() => onGetStarted('INVESTOR')}
              className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold hover:text-emerald-300 transition duration-150 cursor-pointer"
            >
              Register as capital allocator
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="border-t border-white/10 pt-20">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-4">
              Engineered for Frictionless Dealflow
            </h2>
            <p className="text-slate-350 text-sm md:text-base max-w-xl mx-auto">
              We cut through the spam so you can focus on building relationships and closing allocations.
            </p>
          </div>

          <div id="features-grid" className="grid sm:grid-cols-2 gap-6">
            {features.map((ft, idx) => {
              const Icon = ft.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md flex gap-4 transition duration-200 hover:bg-white/10"
                >
                  <div className={`p-3 rounded-xl bg-gradient-to-br h-fit ${ft.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white mb-2">{ft.title}</h4>
                    <p className="text-slate-350 text-xs leading-relaxed">{ft.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-white/5 py-8 text-center text-slate-400 text-xs backdrop-blur-md z-10">
        <p>© 2026 FounderBridge Technologies Inc. All rights reserved. Vetted fundraising matching workspace.</p>
      </footer>
    </div>
  );
}
