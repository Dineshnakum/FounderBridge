import { useState, useEffect } from 'react';
import { 
  Search, SlidersHorizontal, Bookmark, MessageSquare, MapPin, 
  FileText, Play, Target, CheckCircle2, ChevronRight, Globe, 
  DollarSign, RefreshCw, X, Shield, Activity, Users
} from 'lucide-react';
import { api } from '../lib/api';
import { Startup, InvestorProfile, FundingStage } from '../types';

interface InvestorDashboardProps {
  user: any;
  onNavigateToChat: () => void;
}

export default function InvestorDashboard({ user, onNavigateToChat }: InvestorDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [savedStartups, setSavedStartups] = useState<Startup[]>([]);
  const [investorProfile, setInvestorProfile] = useState<InvestorProfile | null>(null);
  
  // Browsing filters
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [countryFilter, setCountryFilter] = useState('ALL');

  // Preference forms
  const [companyName, setCompanyName] = useState('');
  const [bio, setBio] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [minTicket, setMinTicket] = useState(100000);
  const [maxTicket, setMaxTicket] = useState(1000000);
  const [selectedStages, setSelectedStages] = useState<FundingStage[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

  // Selected startup details modal
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);
  const [chatInitiating, setChatInitiating] = useState(false);

  // General state triggers
  const [activeTab, setActiveTab] = useState<'pipeline' | 'bookmarks' | 'preferences'>('pipeline');
  const [refreshKey, setRefreshKey] = useState(0);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Industries available for tags
  const SECTORS_LIST = ["Aerospace", "Deep Tech", "Clean Energy", "Artificial Intelligence", "SaaS", "BioTech", "Fintech"];

  // Fetch Startup listing & profile
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Fetch startup parameters with active filters
        const filters = {
          industry: industryFilter,
          stage: stageFilter,
          country: countryFilter,
          search: search
        };
        const allStartups = await api.getStartups(filters);
        setStartups(allStartups);

        // Fetch bookmarked startups list
        const bookmarked = await api.getSavedStartups();
        setSavedStartups(bookmarked);

        // Fetch investor bio preferences
        const profile = await api.getInvestorProfile();
        if (profile) {
          setInvestorProfile(profile);
          setCompanyName(profile.companyName || '');
          setBio(profile.bio || '');
          setLinkedinUrl(profile.linkedinUrl || '');
          setMinTicket(profile.minTicketSize || 100000);
          setMaxTicket(profile.maxTicketSize || 1000000);
          setSelectedStages(profile.investmentStagePref || []);
          setSelectedSectors(profile.industriesPref || []);
        }
      } catch (err: any) {
        console.error("Failed to load investment data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [refreshKey, industryFilter, stageFilter, countryFilter, search]);

  // Handle Save Preferences
  const handleSavePreferences = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    const payload = {
      companyName,
      bio,
      linkedinUrl,
      minTicketSize: Number(minTicket),
      maxTicketSize: Number(maxTicket),
      investmentStagePref: selectedStages,
      industriesPref: selectedSectors
    };

    try {
      const updated = await api.updateInvestorProfile(payload);
      setInvestorProfile(updated);
      setAlert({ type: 'success', msg: 'Investor profile preferences synchronized securely.' });
    } catch (err: any) {
      setAlert({ type: 'error', msg: err.message || 'Preference update failed.' });
    } finally {
      setLoading(false);
    }
  };

  // Toggle saving a startup bookmark
  const handleToggleSave = async (startupId: string, e?: any) => {
    if (e) e.stopPropagation();
    try {
      const res = await api.toggleSaveStartup(startupId);
      
      // Update local listing states
      setRefreshKey(p => p + 1);

      // If modal startup matches, update its view counters
      if (selectedStartup && selectedStartup.id === startupId) {
        setSelectedStartup(prev => {
          if (!prev) return null;
          return {
            ...prev,
            interestCount: res.interestCount
          };
        });
      }
    } catch (err) {
      console.error("Failed to bookmark startup", err);
    }
  };

  // Handle Chat Initiation
  const handleInitiateChat = async (startupId: string) => {
    setChatInitiating(true);
    try {
      // Initiate thread
      await api.createChat(startupId);
      // Close details modal
      setSelectedStartup(null);
      // Navigate to chat
      onNavigateToChat();
    } catch (err: any) {
      alert(`Chat initiation failed: ${err.message}`);
    } finally {
      setChatInitiating(false);
    }
  };

  const handleStageTagClick = (stage: FundingStage) => {
    if (selectedStages.includes(stage)) {
      setSelectedStages(selectedStages.filter(s => s !== stage));
    } else {
      setSelectedStages([...selectedStages, stage]);
    }
  };

  const handleSectorTagClick = (sector: string) => {
    if (selectedSectors.includes(sector)) {
      setSelectedSectors(selectedSectors.filter(s => s !== sector));
    } else {
      setSelectedSectors([...selectedSectors, sector]);
    }
  };

  const isSaved = (startupId: string) => savedStartups.some(s => s.id === startupId);

  return (
    <div id="investor-dashboard" className="min-h-screen bg-transparent text-slate-100 p-6 max-w-6xl mx-auto pt-24 pb-20">
      
      {/* Status banner alerts */}
      {alert && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 mb-6 ${alert.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs font-medium leading-relaxed">{alert.msg}</span>
        </div>
      )}

      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
        <div>
          <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase block">Capital Allocator Deck</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
            Hello, {user.name} 
            {investorProfile?.companyName && <span className="text-sm font-semibold text-slate-300 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">@{investorProfile.companyName}</span>}
          </h1>
          <p className="text-slate-300 text-xs mt-1">Directly browse validated diagnostic decks, save prospects, and discuss deal structures.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setRefreshKey(p => p + 1)}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition duration-150 flex items-center justify-center cursor-pointer"
            title="Refresh pipeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button
            onClick={onNavigateToChat}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition duration-150 flex items-center gap-2 shadow-lg shadow-indigo-600/15 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Venture Chat
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-white/10 gap-6 mb-8 text-xs font-bold">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'pipeline' ? 'border-b-2 border-emerald-400 text-white' : 'text-slate-400 hover:text-slate-300'}`}
        >
          Venture Pipeline
        </button>
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'bookmarks' ? 'border-b-2 border-emerald-400 text-white' : 'text-slate-400 hover:text-slate-300'}`}
        >
          Bookmarks ({savedStartups.length})
        </button>
        <button
          onClick={() => setActiveTab('preferences')}
          className={`pb-4 tracking-wider uppercase transition cursor-pointer ${activeTab === 'preferences' ? 'border-b-2 border-emerald-400 text-white' : 'text-slate-400 hover:text-slate-300'}`}
        >
          Investment Criteria
        </button>
      </div>

      {/* TAB 1: PIPELINE BROWSING */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          
          {/* Filtering Header Box */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center backdrop-blur-md">
            
            {/* Search Input */}
            <div className="relative w-full md:flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search startups by name, tagline, keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Quick Filter Selection Panels */}
            <div className="flex flex-wrap md:flex-nowrap gap-3 w-full md:w-auto">
              {/* Sector Dropdown */}
              <div className="flex-1 md:w-36">
                <select
                  value={industryFilter}
                  onChange={(e) => setIndustryFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="ALL">All Sectors</option>
                  <option value="Aerospace">Aerospace</option>
                  <option value="Clean Energy">Clean Energy</option>
                  <option value="Deep Tech">Deep Tech</option>
                  <option value="Artificial Intelligence">AI / SaaS</option>
                  <option value="BioTech">BioTech</option>
                </select>
              </div>

              {/* Stage Dropdown */}
              <div className="flex-1 md:w-36">
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="ALL">All Stages</option>
                  <option value="PRE_SEED">Pre-Seed</option>
                  <option value="SEED">Seed</option>
                  <option value="SERIES_A">Series A</option>
                  <option value="SERIES_B">Series B</option>
                  <option value="SERIES_C">Series C</option>
                </select>
              </div>

              {/* Country Selection */}
              <div className="flex-1 md:w-36">
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="ALL">All Geography</option>
                  <option value="United States">United States</option>
                  <option value="Singapore">Singapore</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>

            </div>

          </div>

          {/* Active Listings Grid */}
          {startups.length === 0 ? (
            <div className="border border-dashed border-white/20 p-16 rounded-2xl text-center text-slate-400 text-xs leading-normal backdrop-blur-md">
              No startups currently match your diagnostics search parameters. Try widening filters.
            </div>
          ) : (
            <div id="startup-directory-grid" className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {startups.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setSelectedStartup(st)}
                  className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition duration-150 cursor-pointer flex flex-col justify-between group backdrop-blur-md"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] bg-white/5 border border-white/10 font-bold tracking-wider uppercase text-emerald-400 px-2 py-0.5 rounded">
                        {st.fundingStage}
                      </span>
                      <button
                        onClick={(e) => handleToggleSave(st.id, e)}
                        className={`p-2 rounded-lg border transition cursor-pointer ${isSaved(st.id) ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'}`}
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">{st.name}</h3>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      {st.country} • {st.industry}
                    </p>
                    <p className="text-slate-300 text-xs leading-normal mt-4 line-clamp-3">
                      {st.tagline}
                    </p>
                  </div>

                  {/* Fundraise metrics tracking */}
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <div className="flex justify-between text-[10px] mb-1.5 font-bold uppercase tracking-wide">
                      <span className="text-slate-400">Raised progress</span>
                      <span className="text-white">{Math.min(100, Math.round((st.fundingRaised / st.fundingGoal) * 100))}%</span>
                    </div>
                    {/* Progress Bar background */}
                    <div className="w-full bg-white/5 h-2 rounded overflow-hidden">
                      <div 
                        style={{ width: `${Math.min(100, Math.round((st.fundingRaised / st.fundingGoal) * 100))}%` }} 
                        className="bg-emerald-500 h-full rounded"
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] mt-2 text-slate-400 font-bold">
                      <span>${(st.fundingRaised / 1000000).toFixed(1)}M Raised</span>
                      <span>Target: ${(st.fundingGoal / 1000000).toFixed(1)}M</span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* TAB 2: BOOKMARKED STARTUPS */}
      {activeTab === 'bookmarks' && (
        <div>
          {savedStartups.length === 0 ? (
            <div className="border border-dashed border-white/20 p-16 rounded-2xl text-center text-slate-400 text-xs leading-normal backdrop-blur-md">
              No deal profiles saved. Bookmark startups in the Venture Pipeline to track them here.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {savedStartups.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setSelectedStartup(st)}
                  className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition duration-150 cursor-pointer flex flex-col justify-between backdrop-blur-md"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-bold tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded">
                        {st.fundingStage}
                      </span>
                      <button
                        onClick={(e) => handleToggleSave(st.id, e)}
                        className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 transition cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-white">{st.name}</h3>
                    <p className="text-slate-300 text-xs mt-3 leading-normal line-clamp-2">{st.tagline}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{st.industry}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleInitiateChat(st.id); }}
                      className="text-xs font-bold text-emerald-400 flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      Bypass Chat
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CRITERIA PREFERENCES */}
      {activeTab === 'preferences' && (
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl max-w-2xl mx-auto backdrop-blur-md shadow-2xl">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white">Investment Mandate Criteria</h3>
            <p className="text-slate-300 text-xs">Specify sectors and metrics parameters to automatically flag matching founders.</p>
          </div>

          <form onSubmit={handleSavePreferences} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="company-name" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Company / Fund Name</label>
                <input
                  id="company-name"
                  type="text"
                  placeholder="e.g. Apex Ventures"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-450 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="linkedin-url" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Linkedin Verification URL</label>
                <input
                  id="linkedin-url"
                  type="url"
                  placeholder="https://linkedin.com/..."
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-450 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="investor-bio" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Investment Biography / Focus Statement</label>
              <textarea
                id="investor-bio"
                rows={4}
                placeholder="Describe your mandate, previous investments, and standard process..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white placeholder-slate-450 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="min-ticket" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Minimum Check Size ($)</label>
                <input
                  id="min-ticket"
                  type="number"
                  value={minTicket}
                  onChange={(e) => setMinTicket(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="max-ticket" className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Maximum Check Size ($)</label>
                <input
                  id="max-ticket"
                  type="number"
                  value={maxTicket}
                  onChange={(e) => setMaxTicket(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Stage Selector Tags */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Target Funding Stages</label>
              <div className="flex flex-wrap gap-2">
                {(["PRE_SEED", "SEED", "SERIES_A", "SERIES_B", "SERIES_C"] as FundingStage[]).map((st) => {
                  const selected = selectedStages.includes(st);
                  return (
                    <button
                      type="button"
                      key={st}
                      onClick={() => handleStageTagClick(st)}
                      className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase transition cursor-pointer ${selected ? 'bg-emerald-500/10 border-emerald-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sectors Selector Tags */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Target Sectors</label>
              <div className="flex flex-wrap gap-2">
                {SECTORS_LIST.map((sect) => {
                  const selected = selectedSectors.includes(sect);
                  return (
                    <button
                      type="button"
                      key={sect}
                      onClick={() => handleSectorTagClick(sect)}
                      className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase transition cursor-pointer ${selected ? 'bg-emerald-500/10 border-emerald-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}
                    >
                      {sect}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </form>
        </div>
      )}
      {/* DETAIL INSPECT MODAL (DATA ROOM DIALOG) */}
      {selectedStartup && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xl flex justify-center items-center p-4 z-50 overflow-y-auto">
          
          <div className="bg-slate-950/85 border border-white/10 w-full max-w-3xl rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col justify-between backdrop-blur-2xl">
            
            {/* Modal Top Header Bar */}
            <div className="flex justify-between items-start p-6 border-b border-white/10">
              <div>
                <span className="text-[10px] bg-white/5 border border-white/10 text-emerald-400 font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                  {selectedStartup.fundingStage}
                </span>
                <h2 className="text-xl font-bold text-white tracking-tight mt-3">{selectedStartup.name}</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">{selectedStartup.industry} • {selectedStartup.country}</p>
              </div>

              <button
                onClick={() => setSelectedStartup(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Scroll Container */}
            <div className="p-6 space-y-6 flex-1">
              
              {/* Media Pitch Video (Simulated Embed player or interactive visual) */}
              {selectedStartup.pitchVideoUrl ? (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Founder Pitch Video</span>
                  <div className="aspect-video bg-white/5 border border-white/10 rounded-xl overflow-hidden relative group">
                    <video
                      src={selectedStartup.pitchVideoUrl}
                      controls
                      className="w-full h-full object-cover"
                      poster="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80"
                    />
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-white/5 border border-white/10 rounded-xl flex flex-col justify-center items-center text-slate-500 p-6 text-center text-xs">
                  <Play className="w-10 h-10 mb-2 text-slate-600" />
                  No embedded founder introduction video uploaded.
                </div>
              )}

              {/* Startup Tagline */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Executive Summary</span>
                <p className="text-white text-sm font-semibold leading-relaxed mt-1">{selectedStartup.tagline}</p>
                <p className="text-slate-300 text-xs leading-relaxed mt-2">{selectedStartup.description}</p>
              </div>

              {/* Raised Financial Bar */}
              <div className="bg-white/5 p-5 rounded-2xl border border-white/10 backdrop-blur-md">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wide text-slate-300 mb-2">
                  <span>Funding Allocation Progress</span>
                  <span>{Math.min(100, Math.round((selectedStartup.fundingRaised / selectedStartup.fundingGoal) * 100))}%</span>
                </div>
                
                <div className="w-full bg-white/5 h-2.5 rounded overflow-hidden">
                  <div 
                    style={{ width: `${Math.min(100, Math.round((selectedStartup.fundingRaised / selectedStartup.fundingGoal) * 100))}%` }} 
                    className="bg-emerald-455 h-full rounded bg-emerald-500"
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">Funding Secured</span>
                    <span className="text-white font-bold block">${selectedStartup.fundingRaised.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">Target Goal</span>
                    <span className="text-white font-bold block">${selectedStartup.fundingGoal.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* SECURE DATA ROOM - Documents list */}
              <div>
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wide block mb-3">Vetted Pitch Documents Room</span>
                {!selectedStartup.documents || selectedStartup.documents.length === 0 ? (
                  <div className="text-xs text-slate-400 italic p-4 bg-white/5 border border-white/10 rounded-xl">
                    No documents uploaded in the secure data room yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selectedStartup.documents.map((doc) => (
                      <div 
                        key={doc.id} 
                        className="bg-white/5 border border-white/10 p-3.5 rounded-xl flex justify-between items-center hover:bg-white/10 hover:border-white/20 transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-white block">{doc.name}</span>
                            <span className="text-[9px] bg-white/5 text-slate-350 px-1.5 py-0.5 rounded border border-white/10 font-bold uppercase inline-block mt-1">{doc.type}</span>
                          </div>
                        </div>
                        <a
                          href={doc.fileUrl}
                          download
                          onClick={(e) => {
                            e.preventDefault();
                            alert(`Downloading simulated secure document: ${doc.name}`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] text-indigo-400 font-bold transition flex items-center gap-1"
                        >
                          Unlock Payload
                          <ChevronRight className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Founder Reference Bio */}
              <div className="pt-4 border-t border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Founder Contact Reference</span>
                <span className="text-xs text-white font-bold block mt-1.5">{selectedStartup.founderName}</span>
                <p className="text-[10px] text-slate-400 mt-1">Direct message requests regarding this listing will notify this verified profile.</p>
              </div>

            </div>

            {/* Modal Bottom Actions Row */}
            <div className="p-6 bg-white/5 border-t border-white/10 rounded-b-3xl flex justify-between items-center gap-4 backdrop-blur-md">
              <button
                onClick={() => handleToggleSave(selectedStartup.id)}
                className={`px-4 py-3 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${isSaved(selectedStartup.id) ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}
              >
                <Bookmark className="w-4 h-4 fill-current" />
                {isSaved(selectedStartup.id) ? 'Bookmarked' : 'Bookmark Deal'}
              </button>

              <button
                onClick={() => handleInitiateChat(selectedStartup.id)}
                disabled={chatInitiating}
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
              >
                <MessageSquare className="w-4 h-4" />
                {chatInitiating ? 'Opening Line...' : 'Initiate Briefing Room'}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
