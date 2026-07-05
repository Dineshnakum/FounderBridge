import { useState, useEffect } from 'react';
import { 
  BarChart2, FileText, Plus, Trash, Globe, DollarSign, Video, Eye, Link, 
  Settings, Upload, RefreshCw, Layers, CheckCircle2, AlertCircle, MessageSquare
} from 'lucide-react';
import { api } from '../lib/api';
import { Startup, Document, FundingStage, DocumentType } from '../types';

interface FounderDashboardProps {
  user: any;
  onNavigateToChat: () => void;
}

export default function FounderDashboard({ user, onNavigateToChat }: FounderDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [startup, setStartup] = useState<Startup | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Forms states
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('');
  const [fundingStage, setFundingStage] = useState<FundingStage>('SEED');
  const [fundingGoal, setFundingGoal] = useState<number>(1000000);
  const [fundingRaised, setFundingRaised] = useState<number>(100000);
  const [country, setCountry] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [pitchVideoUrl, setPitchVideoUrl] = useState('');

  // Document uploader states
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState<DocumentType>('PITCH_DECK');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  // General error/success alerts
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Dashboard active sub-tab
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'dataroom'>('overview');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const statsData = await api.getFounderStats();
        setStats(statsData);

        const startups = await api.getStartups();
        // find startup associated with current founder
        const myStartup = startups.find((st: any) => st.founderId === user.id);
        if (myStartup) {
          setStartup(myStartup);
          // populate form states
          setName(myStartup.name);
          setTagline(myStartup.tagline);
          setDescription(myStartup.description);
          setIndustry(myStartup.industry);
          setFundingStage(myStartup.fundingStage);
          setFundingGoal(myStartup.fundingGoal);
          setFundingRaised(myStartup.fundingRaised);
          setCountry(myStartup.country);
          setWebsiteUrl(myStartup.websiteUrl || '');
          setPitchVideoUrl(myStartup.pitchVideoUrl || '');
        } else {
          setStartup(null);
        }
      } catch (err: any) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user.id, refreshKey]);

  // Handle Startup Registration/Update
  const handleSaveStartup = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    const payload = {
      name,
      tagline,
      description,
      industry,
      fundingStage,
      fundingGoal: Number(fundingGoal),
      fundingRaised: Number(fundingRaised),
      country,
      websiteUrl,
      pitchVideoUrl
    };

    try {
      if (startup) {
        const updated = await api.updateStartup(startup.id, payload);
        setStartup(updated);
        setAlert({ type: 'success', msg: 'Startup parameters synchronized successfully.' });
      } else {
        const created = await api.createStartup(payload);
        setStartup(created);
        setAlert({ type: 'success', msg: 'Startup listing registered into FounderBridge.' });
      }
      setIsEditing(false);
      setRefreshKey(prev => prev + 1);
    } catch (err: any) {
      setAlert({ type: 'error', msg: err.message || 'Synchronization transaction failed.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle document upload
  const handleUploadDocument = async (e: any) => {
    e.preventDefault();
    if (!startup) return;
    if (!docName || !docFile) {
      setAlert({ type: 'error', msg: 'Please define document title and select a payload file.' });
      return;
    }

    setDocLoading(true);
    setAlert(null);

    try {
      // Simulate file upload transaction
      const uploadRes = await api.uploadFile(docFile.name, docFile.type);
      
      // Associate with startup
      const newDoc = await api.addDocument(startup.id, {
        name: docName,
        type: docType,
        fileUrl: uploadRes.fileUrl
      });

      // Update local state
      setStartup(prev => {
        if (!prev) return null;
        return {
          ...prev,
          documents: [...(prev.documents || []), newDoc]
        };
      });

      setDocName('');
      setDocFile(null);
      // Reset input element
      const fileInput = document.getElementById('doc-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      setAlert({ type: 'success', msg: 'Secure document payload registered into active data room.' });
    } catch (err: any) {
      setAlert({ type: 'error', msg: err.message || 'Document upload process failed.' });
    } finally {
      setDocLoading(false);
    }
  };

  // Handle document remove
  const handleRemoveDocument = async (docId: string) => {
    if (!startup) return;
    setLoading(true);
    setAlert(null);

    try {
      await api.removeDocument(startup.id, docId);
      setStartup(prev => {
        if (!prev) return null;
        return {
          ...prev,
          documents: (prev.documents || []).filter(d => d.id !== docId)
        };
      });
      setAlert({ type: 'success', msg: 'Document payload deleted and erased from secure storage.' });
    } catch (err: any) {
      setAlert({ type: 'error', msg: err.message || 'Failed to remove document.' });
    } finally {
      setLoading(false);
    }
  };

  // Pitching calculation helper
  const fundingPercent = startup ? Math.min(100, Math.round((startup.fundingRaised / startup.fundingGoal) * 100)) : 0;

  if (loading && !startup && !stats) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center text-slate-400 gap-2">
        <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
        Synchronizing analytical engines...
      </div>
    );
  }

  return (
    <div id="founder-dashboard" className="min-h-screen bg-transparent text-slate-100 p-6 max-w-6xl mx-auto pt-24 pb-20">
      
      {/* Alert Banner */}
      {alert && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 mb-6 ${alert.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
          {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span className="text-xs font-medium leading-relaxed">{alert.msg}</span>
        </div>
      )}

      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
        <div>
          <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase block">Founder Dashboard</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
            Hello, {user.name} 
            {startup && <span className="text-sm font-semibold text-slate-350 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">@{startup.name}</span>}
          </h1>
          <p className="text-slate-300 text-xs mt-1">Manage deal room, supplemental files, and track analytical investor metrics.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => { setRefreshKey(prev => prev + 1); }}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition duration-150 flex items-center justify-center cursor-pointer"
            title="Refresh metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button
            onClick={onNavigateToChat}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition duration-150 flex items-center gap-2 shadow-lg shadow-indigo-600/15 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Active Messages
          </button>
        </div>
      </div>

      {/* Startup Setup Prompt (if founder hasn't registered a startup profile yet) */}
      {!startup ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center max-w-xl mx-auto backdrop-blur-md shadow-2xl">
          <Layers className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">Build your Startup Pitch Room</h2>
          <p className="text-slate-300 text-xs leading-relaxed mb-6">
            Register your startup parameters, funding target size, and details to unlock the validated database directory and enable direct inbound investor communications.
          </p>
          <button
            onClick={() => setIsEditing(true)}
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition duration-150 cursor-pointer"
          >
            Initiate Profile Build
          </button>
        </div>
      ) : (
        <>
          {/* Dashboard Hub Navigation Tab Bar */}
          <div className="flex border-b border-white/10 gap-6 mb-8 text-xs font-bold">
            <button
              onClick={() => { setActiveTab('overview'); setIsEditing(false); }}
              className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'overview' ? 'border-b-2 border-indigo-500 text-white' : 'text-slate-400 hover:text-slate-350'}`}
            >
              Analytics Hub
            </button>
            <button
              onClick={() => { setActiveTab('details'); }}
              className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'details' ? 'border-b-2 border-indigo-500 text-white' : 'text-slate-400 hover:text-slate-355'}`}
            >
              Startup Parameters
            </button>
            <button
              onClick={() => { setActiveTab('dataroom'); setIsEditing(false); }}
              className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'dataroom' ? 'border-b-2 border-indigo-500 text-white' : 'text-slate-400 hover:text-slate-355'}`}
            >
              Secure Data Room ({startup.documents?.length || 0})
            </button>
          </div>

          {/* Tab 1: OVERVIEW & PERFORMANCE METRICS */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              
              {/* Analytics Metric Cards Grid */}
              <div id="analytics-grid" className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* Views Counter */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition">
                  <div className="flex justify-between items-start text-slate-400 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Total Profile Views</span>
                    <Eye className="w-4 h-4 text-slate-300" />
                  </div>
                  <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {stats?.views || startup.viewsCount || 0}
                  </span>
                  <p className="text-[10px] text-emerald-400 mt-1">▲ 14.2% from previous week</p>
                </div>

                {/* Bookmark/Interest Counter */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition">
                  <div className="flex justify-between items-start text-slate-400 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Investor Bookmarks</span>
                    <BarChart2 className="w-4 h-4 text-slate-300" />
                  </div>
                  <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {stats?.bookmarkedCount || startup.interestCount || 0}
                  </span>
                  <p className="text-[10px] text-slate-450 mt-1">Qualified buyer pipeline</p>
                </div>

                {/* Incoming Conversations */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition">
                  <div className="flex justify-between items-start text-slate-400 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Active Inbound Deals</span>
                    <MessageSquare className="w-4 h-4 text-slate-300" />
                  </div>
                  <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {stats?.incomingInquiries || 0}
                  </span>
                  <p className="text-[10px] text-indigo-400 mt-1">Direct message requests</p>
                </div>

                {/* Funding Raised Progress */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition">
                  <div className="flex justify-between items-start text-slate-400 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Target Fund Raised</span>
                    <DollarSign className="w-4 h-4 text-indigo-400" />
                  </div>
                  <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {fundingPercent}%
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    ${(startup.fundingRaised / 1000000).toFixed(1)}M of ${(startup.fundingGoal / 1000000).toFixed(1)}M goal
                  </p>
                </div>

              </div>

              {/* Middle Section: Progress and Custom SVG Visual Chart */}
              <div className="grid md:grid-cols-3 gap-6">
                
                {/* Visual Chart - CSS/SVG Custom styled Spark Line */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl md:col-span-2 backdrop-blur-md">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wide">Weekly Engagement Velocity</h3>
                      <p className="text-[10px] text-slate-450 mt-0.5">Slide deck analytics and diagnostic logs</p>
                    </div>
                    <span className="text-[10px] bg-indigo-500/15 text-indigo-300 font-medium px-2 py-0.5 rounded border border-indigo-500/10">Active</span>
                  </div>

                  {/* Sparkline chart bar drawing */}
                  <div className="h-44 w-full flex items-end justify-between gap-2 pt-4">
                    {stats?.recentViewsHistory?.map((pt: any, i: number) => {
                      const maxCount = Math.max(...stats.recentViewsHistory.map((x: any) => x.count)) || 1;
                      const heightPercent = Math.max(10, Math.round((pt.count / maxCount) * 100));
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[9px] text-slate-400 opacity-0 group-hover:opacity-100 transition duration-150 block">{pt.count} views</span>
                          <div className="w-full bg-white/5 rounded-t-lg h-32 relative overflow-hidden flex items-end border border-white/10">
                            <div 
                              style={{ height: `${heightPercent}%` }} 
                              className="w-full bg-indigo-600 group-hover:bg-indigo-500 transition-all duration-300 rounded-t"
                            ></div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-450">{pt.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Startup Summary Box */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col justify-between backdrop-blur-md">
                  <div>
                    <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wide mb-4">Deal Profile Summary</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Startup Name</span>
                        <span className="text-sm font-bold text-white block">{startup.name}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Funding stage</span>
                        <span className="inline-block mt-1 text-[10px] font-bold text-indigo-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded uppercase">
                          {startup.fundingStage}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Diagnostic Industry</span>
                        <span className="text-xs text-slate-300 block font-semibold mt-0.5">{startup.industry}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10">
                    <button
                      onClick={() => setActiveTab('details')}
                      className="w-full py-2.5 rounded-xl border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Adjust Parameters
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Tab 2: EDIT STARTUP DETAILS */}
          {activeTab === 'details' && (
            <div className="bg-white/5 border border-white/10 p-8 rounded-3xl max-w-2xl mx-auto backdrop-blur-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Startup Parameters</h3>
                  <p className="text-slate-300 text-xs">These parameters drive discoverability indexing across active investors.</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveStartup} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startup-name" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Company Name</label>
                    <input
                      id="startup-name"
                      type="text"
                      disabled={!isEditing}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="startup-country" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Geographic Country</label>
                    <input
                      id="startup-country"
                      type="text"
                      disabled={!isEditing}
                      placeholder="e.g. United States, Singapore"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="startup-tagline" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">One-sentence Tagline</label>
                  <input
                    id="startup-tagline"
                    type="text"
                    disabled={!isEditing}
                    placeholder="Brief description of the core innovation"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="startup-desc" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Interactive Pitch Pitch Description</label>
                  <textarea
                    id="startup-desc"
                    disabled={!isEditing}
                    rows={4}
                    placeholder="Provide in-depth overview covering technology mechanics, market sizes, and traction..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startup-industry" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Industry Sector</label>
                    <input
                      id="startup-industry"
                      type="text"
                      disabled={!isEditing}
                      placeholder="e.g. Aerospace, Clean Energy, SaaS"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="startup-stage" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Funding stage</label>
                    <select
                      id="startup-stage"
                      disabled={!isEditing}
                      value={fundingStage}
                      onChange={(e) => setFundingStage(e.target.value as FundingStage)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="PRE_SEED">Pre-Seed</option>
                      <option value="SEED">Seed</option>
                      <option value="SERIES_A">Series A</option>
                      <option value="SERIES_B">Series B</option>
                      <option value="SERIES_C">Series C</option>
                      <option value="LATE_STAGE">Late Stage</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startup-goal" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Funding Goal ($)</label>
                    <input
                      id="startup-goal"
                      type="number"
                      disabled={!isEditing}
                      value={fundingGoal}
                      onChange={(e) => setFundingGoal(Number(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="startup-raised" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Funding Raised to Date ($)</label>
                    <input
                      id="startup-raised"
                      type="number"
                      disabled={!isEditing}
                      value={fundingRaised}
                      onChange={(e) => setFundingRaised(Number(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startup-web" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Website URL</label>
                    <input
                      id="startup-web"
                      type="url"
                      disabled={!isEditing}
                      placeholder="https://example.com"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="startup-video" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Pitch Video Link (MP4 or Youtube)</label>
                    <input
                      id="startup-video"
                      type="text"
                      disabled={!isEditing}
                      placeholder="e.g. https://www.w3schools.com/html/mov_bbb.mp4"
                      value={pitchVideoUrl}
                      onChange={(e) => setPitchVideoUrl(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 disabled:opacity-60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-2 justify-end pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-400 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      Synchronize Changes
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* Tab 3: SECURE DATA ROOM & DOCUMENT UPLOAD */}
          {activeTab === 'dataroom' && (
            <div className="grid md:grid-cols-3 gap-8">
              
              {/* Left Form: Add Document */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl h-fit backdrop-blur-md">
                <h3 className="text-sm font-bold text-white mb-1.5 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-indigo-400" />
                  Register Payload
                </h3>
                <p className="text-slate-400 text-[10px] mb-5 leading-normal">
                  Supplemental documents will be secured behind authentication and served only to approved investors.
                </p>

                <form onSubmit={handleUploadDocument} className="space-y-4">
                  <div>
                    <label htmlFor="doc-title" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Document Title</label>
                    <input
                      id="doc-title"
                      type="text"
                      required
                      placeholder="e.g. Series Seed Capital Allocation Memo"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="doc-category" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Payload Classification</label>
                    <select
                      id="doc-category"
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as DocumentType)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="PITCH_DECK">Pitch Deck</option>
                      <option value="FINANCIALS">Financial Projections</option>
                      <option value="LEGAL">Legal / Incorporations</option>
                      <option value="OTHER">Other / Supplemental</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="doc-file-input" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Select File Payload (PDF, Excel, PNG)</label>
                    <input
                      id="doc-file-input"
                      type="file"
                      required
                      onChange={(e) => setDocFile(e.target.files ? e.target.files[0] : null)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-300 file:mr-3 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={docLoading}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
                  >
                    {docLoading ? 'Uploading document...' : 'Inject into Data Room'}
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Right List: Display Documents */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl md:col-span-2 backdrop-blur-md">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Documents Storage</h3>
                    <p className="text-slate-300 text-[10px] mt-0.5">Approved investors have read-access to the following structures.</p>
                  </div>
                  <span className="text-[10px] text-slate-300 bg-white/5 px-2 py-0.5 rounded border border-white/10 font-bold uppercase tracking-wider">SECURE</span>
                </div>

                {!startup.documents || startup.documents.length === 0 ? (
                  <div className="border border-dashed border-white/20 rounded-xl p-12 text-center text-slate-500 text-xs">
                    No supplementary files reside in the active data room. Use the upload card to register pitch documents.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {startup.documents.map((doc) => (
                      <div 
                        key={doc.id} 
                        className="bg-white/5 border border-white/10 p-4 rounded-xl flex justify-between items-center hover:bg-white/10 transition duration-150"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white">{doc.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded border border-white/10 text-slate-300 font-bold uppercase">{doc.type}</span>
                              <span className="text-[9px] text-slate-450">{new Date(doc.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={doc.fileUrl}
                            download
                            onClick={(e) => {
                              e.preventDefault();
                              alert(`Simulated secure sandbox download link generated: ${doc.fileUrl}`);
                            }}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-slate-200 transition"
                            title="Download document payload"
                          >
                            <Link className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleRemoveDocument(doc.id)}
                            className="p-2 rounded-lg bg-red-950/20 hover:bg-red-950/45 border border-red-950/10 text-red-400 transition cursor-pointer"
                            title="Delete document payload"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
}
