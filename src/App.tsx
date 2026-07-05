import { useState, useEffect, useRef } from 'react';
import { Bell, MessageSquare, LogOut, Briefcase, Shield, RefreshCw, Layers, Check, Sparkles } from 'lucide-react';
import LandingView from './components/LandingView';
import AuthView from './components/AuthView';
import FounderDashboard from './components/FounderDashboard';
import InvestorDashboard from './components/InvestorDashboard';
import ChatView from './components/ChatView';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import { api, getSavedUser, setAuthToken, setSavedUser } from './lib/api';
import { Notification } from './types';

export default function App() {
  const [user, setUser] = useState<any>(getSavedUser());
  const [view, setView] = useState<'landing' | 'auth' | 'dashboard' | 'chat'>('landing');
  const [initialAuthRole, setInitialAuthRole] = useState<'FOUNDER' | 'INVESTOR'>('FOUNDER');

  // Notifications states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifUnreadCount, setNotifUnreadCount] = useState(0);

  const notifRef = useRef<HTMLDivElement | null>(null);

  // Authenticate from local storage at launch
  useEffect(() => {
    if (user) {
      setView('dashboard');
      loadNotifications();
    }
  }, []);

  // Poll for notifications if user is logged in
  useEffect(() => {
    if (!user) return;

    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 8000); // Check every 8 seconds for notifications

    return () => clearInterval(interval);
  }, [user]);

  // Handle outside notification click closure
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const list = await api.getNotifications();
      setNotifications(list);
      setNotifUnreadCount(list.filter((n: any) => !n.isRead).length);
    } catch (e) {
      console.error("Failed to load notifications list", e);
    }
  };

  const handleMarkNotificationRead = async (id: string, e: any) => {
    e.stopPropagation();
    try {
      await api.markAsRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      setNotifUnreadCount(c => Math.max(0, c - 1));
    } catch (err) {
      console.error("Failed to mark notification read", err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await api.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setNotifUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const handleAuthSuccess = (authenticatedUser: any) => {
    setUser(authenticatedUser);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    setSavedUser(null);
    setView('landing');
    setShowNotifications(false);
  };

  const navigateToAuth = (preferredRole?: 'FOUNDER' | 'INVESTOR') => {
    if (preferredRole) {
      setInitialAuthRole(preferredRole);
    }
    setView('auth');
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans selection:bg-indigo-500/30 selection:text-white relative overflow-x-hidden">
      
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[150px] pointer-events-none z-0"></div>
      
      {/* GLOBAL NAVBAR (Visible when authenticated, and subtle on landing) */}
      <header className="fixed top-0 inset-x-0 h-16 border-b border-white/10 bg-white/5 backdrop-blur-md z-40 px-6 flex justify-between items-center">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setView(user ? 'dashboard' : 'landing')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10">
            <Layers className="w-5 h-5 group-hover:rotate-6 transition duration-200" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-white tracking-tight block">FounderBridge</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block -mt-0.5">Ventures</span>
          </div>
        </div>

        {/* User Specific Actions */}
        {user ? (
          <div className="flex items-center gap-3">
            
            {/* Role Badge Indicator */}
            <span className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
              user.role === 'ADMIN' 
                ? 'bg-purple-500/10 border-purple-500/20 text-purple-300' 
                : user.role === 'FOUNDER' 
                  ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' 
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            }`}>
              {user.role === 'ADMIN' ? <Shield className="w-3 h-3" /> : user.role === 'FOUNDER' ? <Briefcase className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
              {user.role}
            </span>

            {/* Notifications Bell Container */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(prev => !prev)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifUnreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 text-white font-bold text-[8px] flex items-center justify-center animate-bounce">
                    {notifUnreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown Panel */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Alert Feed</span>
                    {notifUnreadCount > 0 && (
                      <button
                        onClick={handleMarkAllNotificationsRead}
                        className="text-[10px] text-indigo-400 hover:underline font-bold transition cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* Feed container */}
                  <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
                    {notifications.length === 0 ? (
                      <div className="text-[10px] text-slate-500 text-center py-10">
                        All clear. No notifications registered.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={(e) => !notif.isRead && handleMarkNotificationRead(notif.id, e)}
                          className={`p-4 hover:bg-white/5 transition cursor-pointer flex gap-3 items-start ${!notif.isRead ? 'bg-indigo-500/10' : ''}`}
                        >
                          <div className={`p-1.5 rounded-lg mt-0.5 ${!notif.isRead ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start gap-1">
                              <h4 className={`text-xs font-bold ${!notif.isRead ? 'text-white' : 'text-slate-400'}`}>{notif.title}</h4>
                              {!notif.isRead && (
                                <button
                                  onClick={(e) => handleMarkNotificationRead(notif.id, e)}
                                  className="text-[9px] text-emerald-400 font-bold flex items-center gap-0.5 hover:underline"
                                  title="Mark read"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 leading-normal mt-1">{notif.message}</p>
                            <span className="text-[8px] text-slate-500 block mt-2">{new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Shortcut Active chat */}
            <button
              onClick={() => setView('chat')}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${view === 'chat' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10'}`}
              title="Venture Briefing Rooms"
            >
              <MessageSquare className="w-4 h-4" />
            </button>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-red-950/20 text-slate-400 hover:text-red-400 border border-white/10 hover:border-red-950/10 transition cursor-pointer"
              title="Logout Session"
            >
              <LogOut className="w-4 h-4" />
            </button>

          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateToAuth()}
              className="text-xs font-semibold text-slate-400 hover:text-slate-200 px-3 py-1.5 transition cursor-pointer"
            >
              Login
            </button>
            <button
              onClick={() => navigateToAuth()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/10 cursor-pointer"
            >
              Register
            </button>
          </div>
        )}
      </header>

      {/* VIEW PANEL ROUTING CONTAINER */}
      <main className="min-h-screen">
        
        {/* Unauthenticated view routers */}
        {!user ? (
          <>
            {view === 'landing' && (
              <LandingView 
                onGetStarted={navigateToAuth} 
                onBrowseStartups={() => navigateToAuth('INVESTOR')} 
              />
            )}
            {view === 'auth' && (
              <AuthView 
                initialRole={initialAuthRole} 
                onAuthSuccess={handleAuthSuccess} 
                onBack={() => setView('landing')} 
              />
            )}
          </>
        ) : (
          <>
            {/* Authenticated view routers */}
            {view === 'chat' ? (
              <ChatView 
                user={user} 
                onBackToDashboard={() => setView('dashboard')} 
              />
            ) : (
              // Dashboard views based on logged in user role
              user.role === 'ADMIN' ? (
                <SuperAdminDashboard 
                  user={user} 
                />
              ) : user.role === 'FOUNDER' ? (
                <FounderDashboard 
                  user={user} 
                  onNavigateToChat={() => setView('chat')} 
                />
              ) : (
                <InvestorDashboard 
                  user={user} 
                  onNavigateToChat={() => setView('chat')} 
                />
              )
            )}
          </>
        )}

      </main>

    </div>
  );
}
