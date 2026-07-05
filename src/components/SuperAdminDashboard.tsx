import { useState, useEffect } from 'react';
import { 
  Users, Rocket, TrendingUp, Activity as ActivityIcon, Search, Trash2, MessageSquare, 
  FileText, CheckCircle, RefreshCw, ChevronRight, Filter, Clock, ArrowLeftRight, ShieldAlert,
  Sliders, UserX, Briefcase, Sparkles, Building, Globe, Mail, MessageCircle, AlertCircle
} from 'lucide-react';
import { api } from '../lib/api';
import { Activity, User, Startup, Chat, Message, SystemStats } from '../types';

interface SuperAdminDashboardProps {
  user: User;
}

export default function SuperAdminDashboard({ user }: SuperAdminDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'activities' | 'users' | 'startups' | 'chats'>('overview');
  
  // Data states
  const [activities, setActivities] = useState<Activity[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Searches
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [startupSearch, setStartupSearch] = useState('');
  const [startupIndustryFilter, setStartupIndustryFilter] = useState('ALL');

  // Selected Chat for monitoring
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [loadingChatMessages, setLoadingChatMessages] = useState(false);

  // Confirmation modals / interactive prompts states
  const [modifyingUserId, setModifyingUserId] = useState<string | null>(null);
  const [updatingRole, setUpdatingRole] = useState<string>('');

  useEffect(() => {
    loadAllAdminData();
  }, [refreshing]);

  // Load messages whenever selectedChat changes
  useEffect(() => {
    if (selectedChat) {
      loadChatMessages(selectedChat.id);
    }
  }, [selectedChat]);

  const loadAllAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [activitiesData, statsData, usersData, startupsData, chatsData] = await Promise.all([
        api.getAdminActivities(),
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getStartups(), // Using existing general startup fetch
        api.getAdminChats()
      ]);

      setActivities(activitiesData);
      setStats(statsData);
      setUsers(usersData);
      setStartups(startupsData);
      setChats(chatsData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sync Super Admin databases.');
    } finally {
      setLoading(false);
    }
  };

  const loadChatMessages = async (chatId: string) => {
    setLoadingChatMessages(true);
    try {
      const messages = await api.getAdminChatMessages(chatId);
      setChatMessages(messages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingChatMessages(false);
    }
  };

  const handleUpdateRole = async (targetUserId: string, newRole: string) => {
    try {
      await api.updateUserRole(targetUserId, newRole);
      // Trigger full database sync
      setRefreshing(p => !p);
      setModifyingUserId(null);
    } catch (err: any) {
      alert(err.message || "Failed to update user role.");
    }
  };

  const handleDeleteUser = async (targetUserId: string, targetUserName: string) => {
    if (!confirm(`Are you absolutely sure you want to permanently delete user "${targetUserName}"?\nThis will purge their user record, security credentials, startup profile (if any), and active deal chats.`)) {
      return;
    }

    try {
      await api.deleteUserByAdmin(targetUserId);
      setRefreshing(p => !p);
    } catch (err: any) {
      alert(err.message || "Failed to delete user.");
    }
  };

  const handleDeleteStartup = async (startupId: string, startupName: string) => {
    if (!confirm(`Are you sure you want to remove startup "${startupName}"?\nThis action will delete the startup, its support document archives, and active conversation threads.`)) {
      return;
    }

    try {
      await api.deleteStartupByAdmin(startupId);
      setRefreshing(p => !p);
    } catch (err: any) {
      alert(err.message || "Failed to delete startup.");
    }
  };

  // Format currencies
  const formatUSD = (val: number) => {
    if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
    if (val >= 1e3) return `$${(val / 1e3).toFixed(0)}k`;
    return `$${val}`;
  };

  // Helper for activity style/colors
  const getActivityMetadata = (type: string) => {
    switch(type) {
      case 'USER_REGISTER':
        return { color: 'text-emerald-400 bg-emerald-500/10', text: 'REGISTRATION' };
      case 'USER_LOGIN':
        return { color: 'text-sky-400 bg-sky-500/10', text: 'SESSION LOGIN' };
      case 'STARTUP_REGISTER':
        return { color: 'text-purple-400 bg-purple-500/10', text: 'STARTUP LAUNCH' };
      case 'STARTUP_UPDATE':
        return { color: 'text-amber-400 bg-amber-500/10', text: 'STARTUP EDIT' };
      case 'STARTUP_DELETE':
      case 'STARTUP_DELETE_ADMIN':
        return { color: 'text-rose-400 bg-rose-500/10', text: 'STARTUP REMOVAL' };
      case 'BOOKMARK_TOGGLE':
        return { color: 'text-pink-400 bg-pink-500/10', text: 'DEAL INTERACTION' };
      case 'MESSAGE_SEND':
        return { color: 'text-indigo-400 bg-indigo-500/10', text: 'DEAL CORRESPONDENCE' };
      case 'CHAT_INITIATED':
        return { color: 'text-violet-400 bg-violet-500/10', text: 'DEAL MEETING INIT' };
      case 'USER_ROLE_UPDATE':
        return { color: 'text-yellow-400 bg-yellow-500/10', text: 'ROLE MODIFIED' };
      case 'USER_DELETE':
        return { color: 'text-red-400 bg-red-500/10', text: 'USER PURGE' };
      default:
        return { color: 'text-slate-400 bg-slate-500/10', text: 'SYSTEM EVENT' };
    }
  };

  // Filtered lists
  const filteredActivities = activities.filter(act => {
    const matchesSearch = 
      act.userName.toLowerCase().includes(activitySearch.toLowerCase()) ||
      act.userEmail.toLowerCase().includes(activitySearch.toLowerCase()) ||
      act.details.toLowerCase().includes(activitySearch.toLowerCase()) ||
      act.type.toLowerCase().includes(activitySearch.toLowerCase());
    
    const matchesFilter = activityTypeFilter === 'ALL' || act.type === activityTypeFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredStartups = startups.filter(s => {
    const matchesSearch = 
      s.name.toLowerCase().includes(startupSearch.toLowerCase()) ||
      s.tagline.toLowerCase().includes(startupSearch.toLowerCase()) ||
      s.founderName.toLowerCase().includes(startupSearch.toLowerCase()) ||
      s.industry.toLowerCase().includes(startupSearch.toLowerCase());
    
    const matchesIndustry = startupIndustryFilter === 'ALL' || s.industry.toLowerCase() === startupIndustryFilter.toLowerCase();
    return matchesSearch && matchesIndustry;
  });

  // Unique industries for startups filter
  const industries = Array.from(new Set(startups.map(s => s.industry)));

  // Unique activity types for filter dropdown
  const activityTypes = Array.from(new Set(activities.map(act => act.type)));

  if (loading && !refreshing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
          <p className="text-slate-400 text-xs tracking-wider uppercase font-semibold">Synchronizing System Ledgers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-20 px-6 pb-12">
      
      {/* Admin Header */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Super Admin Mode
            </span>
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Ledger Audit
            </span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Venture Control Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">Global oversight, activity ledger auditing, role provisioning, and chat monitoring pipelines.</p>
        </div>

        <button
          onClick={() => {
            setRefreshing(true);
            setRefreshing(false);
          }}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-xs font-bold text-slate-200 rounded-xl flex items-center gap-2 transition duration-150 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync Databases
        </button>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto mb-6 p-4 rounded-xl bg-red-950/20 border border-red-500/30 flex gap-3 items-start">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">System Sync Failure</h4>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Control Tabs Panel */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Sidebar Menu */}
        <div className="lg:col-span-1 space-y-2">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Auditing Dashboards</h3>
            <div className="space-y-1">
              <button
                onClick={() => { setActiveTab('overview'); setSelectedChat(null); }}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center gap-2.5 cursor-pointer ${activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <TrendingUp className="w-4 h-4" />
                Overview Metrics
              </button>
              
              <button
                onClick={() => { setActiveTab('activities'); setSelectedChat(null); }}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${activeTab === 'activities' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2.5">
                  <ActivityIcon className="w-4 h-4" />
                  Activity Ledger
                </div>
                <span className="text-[9px] font-black bg-slate-950/40 text-slate-300 px-1.5 py-0.5 rounded-full border border-white/5">
                  {activities.length}
                </span>
              </button>

              <button
                onClick={() => { setActiveTab('users'); setSelectedChat(null); }}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${activeTab === 'users' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4" />
                  Users Directory
                </div>
                <span className="text-[9px] font-black bg-slate-950/40 text-slate-300 px-1.5 py-0.5 rounded-full border border-white/5">
                  {users.length}
                </span>
              </button>

              <button
                onClick={() => { setActiveTab('startups'); setSelectedChat(null); }}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${activeTab === 'startups' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2.5">
                  <Rocket className="w-4 h-4" />
                  Startup Vault
                </div>
                <span className="text-[9px] font-black bg-slate-950/40 text-slate-300 px-1.5 py-0.5 rounded-full border border-white/5">
                  {startups.length}
                </span>
              </button>

              <button
                onClick={() => { setActiveTab('chats'); setSelectedChat(null); }}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${activeTab === 'chats' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4" />
                  Briefing Auditor
                </div>
                <span className="text-[9px] font-black bg-slate-950/40 text-slate-300 px-1.5 py-0.5 rounded-full border border-white/5">
                  {chats.length}
                </span>
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-950/30 to-purple-950/30 border border-indigo-500/10 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-indigo-400 mb-2">
              <ShieldAlert className="w-4 h-4" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider">Security Protocol</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              You possess complete system clearance. Any action performed here directly mutates the production state and is permanently logged onto the dual-signed activity chain. Please exercise executive discretion.
            </p>
          </div>
        </div>

        {/* Right Auditing Stage */}
        <div className="lg:col-span-4">
          
          {/* ========================================== */}
          {/* OVERVIEW DASHBOARD TAB */}
          {/* ========================================== */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6">
              
              {/* Metric Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Metric 1 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Total Users</span>
                    <span className="text-3xl font-black text-white">{stats.totalUsers}</span>
                    <div className="flex gap-2 mt-2 text-[9px] font-bold">
                      <span className="text-indigo-400">{stats.totalFounders} Founders</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-emerald-400">{stats.totalInvestors} Investors</span>
                    </div>
                  </div>
                  <div className="p-3 bg-indigo-500/15 text-indigo-400 rounded-xl">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Startups Vaulted</span>
                    <span className="text-3xl font-black text-white">{stats.totalStartups}</span>
                    <div className="flex gap-1.5 mt-2 text-[9px] font-bold text-indigo-400 items-center">
                      <Sparkles className="w-3 h-3" />
                      <span>Live profiles indexed</span>
                    </div>
                  </div>
                  <div className="p-3 bg-purple-500/15 text-purple-400 rounded-xl">
                    <Rocket className="w-5 h-5" />
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Capital Secured</span>
                    <span className="text-3xl font-black text-white">{formatUSD(stats.totalFundingRaised)}</span>
                    <div className="flex gap-2 mt-2 text-[9px] font-bold">
                      <span className="text-slate-400">Targeting: {formatUSD(stats.totalFundingGoal)}</span>
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded-xl">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Audited Chat Links</span>
                    <span className="text-3xl font-black text-white">{stats.totalChats}</span>
                    <div className="flex gap-1 mt-2 text-[9px] font-bold text-slate-400">
                      <span>Exchanged {stats.totalMessages} messaging packets</span>
                    </div>
                  </div>
                  <div className="p-3 bg-sky-500/15 text-sky-400 rounded-xl">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* Grid 2 - System Status */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Live Activity Stream (Recent 4) */}
                <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Live Operations Ledger</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Real-time terminal event feed of active network operations.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('activities')}
                      className="text-[10px] text-indigo-400 hover:underline font-bold transition flex items-center gap-0.5"
                    >
                      Audit full ledger
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3 flex-1">
                    {activities.slice(0, 5).map((act) => {
                      const meta = getActivityMetadata(act.type);
                      return (
                        <div key={act.id} className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition flex items-start gap-3">
                          <span className={`text-[8px] font-black px-2 py-1 rounded border border-white/10 tracking-wider ${meta.color} self-start shrink-0`}>
                            {meta.text}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-200 leading-normal font-medium">{act.details}</p>
                            <div className="flex items-center gap-1.5 mt-1.5 text-[9px] text-slate-400 font-bold">
                              <span className="text-slate-300 font-bold">{act.userName}</span>
                              <span>•</span>
                              <span>{act.userEmail}</span>
                              <span>•</span>
                              <div className="flex items-center gap-1 text-slate-500">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(act.createdAt).toLocaleTimeString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {activities.length === 0 && (
                      <div className="text-center py-10 text-xs text-slate-500">
                        No operations logged in this session.
                      </div>
                    )}
                  </div>
                </div>

                {/* System Health / Clearance Info */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-white mb-3">Clearance Diagnostics</h3>
                    
                    <div className="space-y-3.5">
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs text-slate-400">Operator Node</span>
                        <span className="text-xs font-mono font-bold text-slate-250 truncate max-w-[120px]" title={user.email}>{user.email}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs text-slate-400">Assigned Clearance</span>
                        <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                          {user.role}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs text-slate-400">Database Ledger</span>
                        <span className="text-xs font-mono font-bold text-emerald-400">db.json (Active)</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs text-slate-400">Security Encryption</span>
                        <span className="text-xs font-bold text-indigo-400">HMAC-SHA256 Signed</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl mt-6 flex gap-2.5 items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Latching Success</h4>
                      <p className="text-[10px] text-slate-400 leading-normal mt-0.5">Dual encrypted pathway fully synced. Communication, startups profiles, and logs streams latched successfully.</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* ACTIVITY LEDGER TAB */}
          {/* ========================================== */}
          {activeTab === 'activities' && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg space-y-4">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Platform Operation Audit Logs</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Comprehensive chronological database of all network triggers, user logins, message packets, and modifications.</p>
                </div>
                
                {/* Reset filters */}
                {(activitySearch || activityTypeFilter !== 'ALL') && (
                  <button
                    onClick={() => { setActivitySearch(''); setActivityTypeFilter('ALL'); }}
                    className="text-[10px] text-indigo-400 hover:underline font-bold"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              {/* Filters Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Search */}
                <div className="sm:col-span-2 relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search logs by keyword, details, name, or email..."
                    value={activitySearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Dropdown type filter */}
                <div className="relative">
                  <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={activityTypeFilter}
                    onChange={(e) => setActivityTypeFilter(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="ALL">All Event Types</option>
                    {activityTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* List of filtered activities */}
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {filteredActivities.map((act) => {
                  const meta = getActivityMetadata(act.type);
                  return (
                    <div key={act.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10/10 transition flex gap-4 items-start">
                      <div className="text-center shrink-0">
                        <span className={`text-[8px] font-black px-2 py-1 rounded border border-white/10 tracking-wider block ${meta.color}`}>
                          {meta.text}
                        </span>
                        <span className="text-[8px] font-mono font-bold text-slate-500 block mt-2 tracking-wider">#{act.id}</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-150 font-bold leading-normal">{act.details}</p>
                        
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] text-slate-400 font-bold">
                          <div className="flex items-center gap-1">
                            <span className="text-white">{act.userName}</span>
                            <span className="text-slate-500">({act.userEmail})</span>
                          </div>
                          <span className="text-slate-600">•</span>
                          <div className="flex items-center gap-1 text-slate-500">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span>{new Date(act.createdAt).toLocaleString()}</span>
                          </div>
                          <span className="text-slate-600">•</span>
                          <span className="text-[9px] text-slate-500 font-mono">UID: {act.userId}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredActivities.length === 0 && (
                  <div className="text-center py-16 text-slate-500">
                    <ShieldAlert className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="text-xs font-bold uppercase tracking-wider">No matching logs registered</p>
                    <p className="text-[10px] text-slate-500 mt-1">Adjust search metrics or filters to query older data.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* USER MANAGEMENT TAB */}
          {/* ========================================== */}
          {activeTab === 'users' && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg space-y-4">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white">System User Index</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Audit credentials records, modify permissions, change roles, or purge registered user profiles.</p>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search users by name, email, or UID..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="relative">
                  <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="FOUNDER">Founders only</option>
                    <option value="INVESTOR">Investors only</option>
                    <option value="ADMIN">Admins only</option>
                  </select>
                </div>
              </div>

              {/* User Table/List */}
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full border-collapse text-left text-xs text-slate-300">
                  <thead className="bg-white/5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-4">User Details</th>
                      <th className="p-4">Assigned Role</th>
                      <th className="p-4">Registered Date</th>
                      <th className="p-4">Unique Account ID</th>
                      <th className="p-4 text-right">Administrative Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((u) => {
                      const isMe = u.id === user.id;
                      const isModifying = modifyingUserId === u.id;
                      
                      return (
                        <tr key={u.id} className="hover:bg-white/5 transition">
                          
                          {/* User details */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img 
                                src={u.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}`} 
                                alt={u.name} 
                                className="w-8 h-8 rounded-full border border-white/10 shrink-0" 
                              />
                              <div className="min-w-0">
                                <span className="font-extrabold text-white block truncate">{u.name} {isMe && <span className="text-[8px] uppercase tracking-widest text-indigo-400 font-black ml-1">(You)</span>}</span>
                                <span className="text-[10px] text-slate-400 block truncate font-medium">{u.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="p-4">
                            {isModifying ? (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={updatingRole}
                                  onChange={(e) => setUpdatingRole(e.target.value)}
                                  className="bg-slate-900 border border-white/20 rounded-lg text-xs px-2 py-1 text-white focus:outline-none"
                                >
                                  <option value="FOUNDER">FOUNDER</option>
                                  <option value="INVESTOR">INVESTOR</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                                <button
                                  onClick={() => handleUpdateRole(u.id, updatingRole)}
                                  className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-[10px] font-extrabold text-white"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setModifyingUserId(null)}
                                  className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-bold text-slate-400"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-full border uppercase tracking-wider ${u.role === 'ADMIN' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : u.role === 'FOUNDER' ? 'bg-sky-500/10 border-sky-500/20 text-sky-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'}`}>
                                {u.role}
                              </span>
                            )}
                          </td>

                          {/* Registered at */}
                          <td className="p-4 text-slate-400 font-bold">
                            {new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>

                          {/* Account ID */}
                          <td className="p-4 font-mono text-[10px] text-slate-500">
                            {u.id}
                          </td>

                          {/* Actions */}
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2.5">
                              {!isMe && !isModifying && (
                                <>
                                  <button
                                    onClick={() => { setModifyingUserId(u.id); setUpdatingRole(u.role); }}
                                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition duration-150 cursor-pointer text-[10px] font-extrabold"
                                    title="Provision User Role"
                                  >
                                    Provision Role
                                  </button>
                                  
                                  <button
                                    onClick={() => handleDeleteUser(u.id, u.name)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 transition duration-150 cursor-pointer"
                                    title="Purge User Profile"
                                  >
                                    <UserX className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {isMe && <span className="text-[10px] text-slate-500 font-bold uppercase italic mr-4">Protected Account</span>}
                            </div>
                          </td>

                        </tr>
                      );
                    })}

                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                          <Users className="w-6 h-6 mx-auto text-slate-600 mb-2" />
                          <p className="text-xs font-bold uppercase tracking-wider">No Users Found</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* STARTUPS TAB */}
          {/* ========================================== */}
          {activeTab === 'startups' && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-lg space-y-4">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Live Startups Ledger</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Audit indexed startup pitch cards, funding progress, and remove active directory listings.</p>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search startups by name, tagline, founder, or industry..."
                    value={startupSearch}
                    onChange={(e) => setStartupSearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="relative">
                  <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={startupIndustryFilter}
                    onChange={(e) => setStartupIndustryFilter(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="ALL">All Industries</option>
                    {industries.map(ind => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Startups Grid list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredStartups.map((s) => {
                  const raisedPercent = Math.min(100, Math.floor(((s.fundingRaised || 0) / s.fundingGoal) * 100));
                  
                  return (
                    <div key={s.id} className="bg-white/5 border border-white/10 hover:border-white/25 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between transition">
                      <div>
                        
                        {/* Title and Industry */}
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                              {s.industry}
                            </span>
                            <h4 className="text-sm font-extrabold text-white mt-2">{s.name}</h4>
                            <p className="text-[11px] text-slate-400 font-medium leading-normal mt-1">{s.tagline}</p>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteStartup(s.id, s.name)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/15 text-rose-400 hover:text-rose-300 transition duration-150 cursor-pointer"
                            title="Delete Startup Listing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Founder details */}
                        <div className="flex items-center gap-2 py-2.5 border-t border-b border-white/5 mb-4">
                          <div className="p-1.5 bg-slate-900 rounded-lg text-slate-400 border border-white/5">
                            <Briefcase className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">FOUNDER / PROPRIETOR</span>
                            <span className="text-xs text-slate-200 font-bold">{s.founderName}</span>
                          </div>
                        </div>

                        {/* Funding target progression bar */}
                        <div className="space-y-1.5 mb-4">
                          <div className="flex justify-between text-[10px] font-extrabold uppercase">
                            <span className="text-slate-400">Capital Progress</span>
                            <span className="text-indigo-400">{raisedPercent}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${raisedPercent}%` }}></div>
                          </div>
                          <div className="flex justify-between text-[10px] font-extrabold">
                            <span className="text-white">Raised: {formatUSD(s.fundingRaised || 0)}</span>
                            <span className="text-slate-400">Target: {formatUSD(s.fundingGoal)}</span>
                          </div>
                        </div>

                      </div>

                      {/* Footer stats metadata */}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase border-t border-white/5 pt-3">
                        <div className="flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5 text-slate-500" />
                          <span>{s.country}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span>{s.viewsCount || 0} Views</span>
                          <span>{s.interestCount || 0} Watchlist</span>
                        </div>
                      </div>

                    </div>
                  );
                })}

                {filteredStartups.length === 0 && (
                  <div className="col-span-2 text-center py-16 text-slate-500 bg-white/5 border border-white/10 rounded-2xl">
                    <Rocket className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="text-xs font-bold uppercase tracking-wider">No matching startups vaulted</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* BRIEFING THREAD AUDITOR TAB */}
          {/* ========================================== */}
          {activeTab === 'chats' && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* Active Threads list */}
              <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md shadow-lg flex flex-col h-[600px] overflow-hidden">
                <div className="mb-4">
                  <h3 className="text-sm font-extrabold text-white">Venture Correspondence Threads</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Monitoring all active deal negotiation pipelines and discussions.</p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {chats.map((ch) => {
                    const isSelected = selectedChat?.id === ch.id;
                    return (
                      <div
                        key={ch.id}
                        onClick={() => setSelectedChat(ch)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition flex flex-col gap-1.5 ${isSelected ? 'bg-indigo-600/20 border-indigo-500/40' : 'bg-transparent border-white/5 hover:bg-white/5'}`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">STARTUP</span>
                            <span className="text-xs font-extrabold text-white block -mt-0.5">@{ch.startupName}</span>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-[8px] font-bold text-slate-500 block">
                              {ch.lastMessageAt ? new Date(ch.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        </div>

                        <div className="py-1.5 border-t border-b border-white/5 flex justify-between gap-2 text-[10px] text-slate-300 font-bold">
                          <div>
                            <span className="text-slate-500">Investor:</span> {ch.investorName}
                          </div>
                          <div>
                            <span className="text-slate-500">Founder:</span> {ch.founderName}
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-400 truncate mt-1">
                          {ch.lastMessageText || 'No conversation packets exchange...'}
                        </p>
                      </div>
                    );
                  })}

                  {chats.length === 0 && (
                    <div className="text-center py-20 text-slate-500">
                      <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-xs font-bold uppercase tracking-wider">No Active Threads</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Thread Audience transcript panel */}
              <div className="lg:col-span-3 bg-white/5 border border-white/10 rounded-2xl flex flex-col h-[600px] overflow-hidden backdrop-blur-md shadow-lg relative">
                {selectedChat ? (
                  <>
                    {/* Header */}
                    <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
                          <MessageCircle className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-xs font-black text-white uppercase tracking-wider">Audit Thread: @{selectedChat.startupName}</h3>
                          <p className="text-[9px] text-slate-400 mt-0.5">Investor: {selectedChat.investorName} • Founder: {selectedChat.founderName}</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => loadChatMessages(selectedChat.id)}
                        className="p-1 rounded bg-slate-900 border border-white/10 hover:bg-slate-850 text-slate-400 transition cursor-pointer"
                        title="Reload Messages Feed"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Chat log body */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {loadingChatMessages ? (
                        <div className="h-full flex items-center justify-center">
                          <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin" />
                        </div>
                      ) : chatMessages.length === 0 ? (
                        <div className="h-full flex flex-col justify-center items-center text-slate-500 text-xs">
                          No text content registered in this briefing channel.
                        </div>
                      ) : (
                        chatMessages.map((m) => {
                          const isInvestor = m.senderId === selectedChat.investorId;
                          return (
                            <div key={m.id} className={`flex ${isInvestor ? 'justify-start' : 'justify-end'}`}>
                              <div className={`max-w-md rounded-2xl p-4 text-xs leading-normal ${isInvestor ? 'bg-white/15 border border-white/10 text-white rounded-tl-none' : 'bg-indigo-600/20 border border-indigo-500/20 text-indigo-100 rounded-tr-none'}`}>
                                <div className="flex justify-between items-baseline gap-2 mb-1">
                                  <span className="text-[8px] font-black uppercase tracking-wider text-slate-300">{m.senderName}</span>
                                  <span className="text-[8px] font-extrabold text-slate-500">
                                    {isInvestor ? 'INVESTOR' : 'FOUNDER'}
                                  </span>
                                </div>
                                <p className="text-xs leading-relaxed">{m.content}</p>

                                {m.fileUrl && (
                                  <div className="mt-3 p-2 rounded-lg bg-slate-950/40 border border-white/5 flex items-center gap-2">
                                    <FileText className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                                    <span className="text-[9px] text-slate-300 font-bold truncate max-w-[150px]">{m.fileName}</span>
                                  </div>
                                )}

                                <div className="text-right mt-1.5">
                                  <span className="text-[8px] text-slate-500 font-bold">
                                    {new Date(m.createdAt).toLocaleTimeString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center text-slate-500 p-8 text-center">
                    <ShieldAlert className="w-10 h-10 text-slate-600 mb-3" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Audience Monitor</h3>
                    <p className="text-[10px] text-slate-500 max-w-xs mt-1.5 leading-normal">
                      Select any active deal negotiation thread from the left ledger panel to launch the real-time communications auditor stream.
                    </p>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
