import fs from 'fs';
import path from 'path';
import { 
  User, FounderProfile, InvestorProfile, Startup, Chat, Message, Notification, FundingStage, Activity, SystemStats
} from '../types';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userId -> passwordHash
  founderProfiles: FounderProfile[];
  investorProfiles: InvestorProfile[];
  startups: Startup[];
  savedStartups: { investorId: string; startupId: string }[];
  chats: Chat[];
  messages: Message[];
  notifications: Notification[];
  activities: Activity[];
}

const DEFAULT_DB: DatabaseSchema = {
  users: [
    {
      id: "u-founder-1",
      email: "founder1@orbit.com",
      name: "Sophia Vance",
      role: "FOUNDER",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      createdAt: new Date().toISOString()
    },
    {
      id: "u-founder-2",
      email: "founder2@bio.io",
      name: "Marcus Chen",
      role: "FOUNDER",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      createdAt: new Date().toISOString()
    },
    {
      id: "u-investor-1",
      email: "investor1@apex.com",
      name: "Elena Rostova",
      role: "INVESTOR",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      createdAt: new Date().toISOString()
    },
    {
      id: "u-investor-2",
      email: "investor2@vanguard.com",
      name: "David Sterling",
      role: "INVESTOR",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      createdAt: new Date().toISOString()
    }
  ],
  passwords: {
    "u-founder-1": "password123",
    "u-founder-2": "password123",
    "u-investor-1": "password123",
    "u-investor-2": "password123"
  },
  founderProfiles: [
    {
      id: "f-1",
      userId: "u-founder-1",
      bio: "Serial aerospace entrepreneur. Former senior systems engineer at SpaceX. Building the future of orbital cargo transportation.",
      companyName: "OrbitAerospace",
      linkedinUrl: "https://linkedin.com/in/sophiavance-orbit",
      createdAt: new Date().toISOString()
    },
    {
      id: "f-2",
      userId: "u-founder-2",
      bio: "Ph.D. in Molecular Biology from Stanford. Focused on carbon-capturing enzymes to reverse industrial emissions.",
      companyName: "Enzymatica Bio",
      linkedinUrl: "https://linkedin.com/in/marcuschen-bio",
      createdAt: new Date().toISOString()
    }
  ],
  investorProfiles: [
    {
      id: "i-1",
      userId: "u-investor-1",
      bio: "Partner at Apex Ventures. We invest $250k - $2M in Deep Tech, Clean Energy, and Orbital Logistics.",
      companyName: "Apex Ventures",
      linkedinUrl: "https://linkedin.com/in/elenarostova",
      investmentStagePref: ["SEED", "SERIES_A"],
      industriesPref: ["Deep Tech", "Aerospace", "Clean Energy"],
      minTicketSize: 250000,
      maxTicketSize: 2000000,
      createdAt: new Date().toISOString()
    },
    {
      id: "i-2",
      userId: "u-investor-2",
      bio: "Managing Director at Sterling Growth. Generalist investor looking for highly scalable SaaS or Enterprise AI products.",
      companyName: "Sterling Growth",
      linkedinUrl: "https://linkedin.com/in/davidsterling",
      investmentStagePref: ["SERIES_A", "SERIES_B"],
      industriesPref: ["Artificial Intelligence", "SaaS", "Enterprise Tech"],
      minTicketSize: 500000,
      maxTicketSize: 5000000,
      createdAt: new Date().toISOString()
    }
  ],
  startups: [
    {
      id: "s-1",
      founderProfileId: "f-1",
      founderName: "Sophia Vance",
      founderId: "u-founder-1",
      name: "OrbitAerospace",
      tagline: "Autonomous Orbital Delivery and Shuttle Systems",
      description: "OrbitAerospace designs and manufactures reusable, autonomous micro-shuttles that deliver critical payloads directly from low Earth orbit to any runway on Earth. By utilizing lightweight carbon-composite frames and high-efficiency hybrid engines, we reduce payload delivery cost by up to 60% compared to legacy spacecraft. We have successfully conducted two atmospheric sub-orbital drop tests and secured $1.2M in pre-orders.",
      industry: "Aerospace",
      fundingStage: "SEED",
      fundingGoal: 3500000,
      fundingRaised: 1200000,
      pitchDeckUrl: "https://example.com/orbit_aerospace_pitch.pdf",
      pitchVideoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      country: "United States",
      websiteUrl: "https://orbitaerospace.io",
      createdAt: new Date().toISOString(),
      viewsCount: 142,
      interestCount: 18,
      documents: [
        {
          id: "doc-1",
          startupId: "s-1",
          name: "Q2_2026_Pitch_Deck.pdf",
          type: "PITCH_DECK",
          fileUrl: "/docs/sample-pitch.pdf",
          createdAt: new Date().toISOString()
        },
        {
          id: "doc-2",
          startupId: "s-1",
          name: "Financial_Projections_2026-2030.pdf",
          type: "FINANCIALS",
          fileUrl: "/docs/financials.pdf",
          createdAt: new Date().toISOString()
        }
      ]
    },
    {
      id: "s-2",
      founderProfileId: "f-2",
      founderName: "Marcus Chen",
      founderId: "u-founder-2",
      name: "Enzymatica Bio",
      tagline: "Enzymatic Bioreactors for Industrial Carbon Capture",
      description: "Enzymatica Bio develops industrial bioreactors powered by custom-evolved carbonic anhydrase enzymes that instantly convert carbon dioxide emissions into stable calcium carbonate. Our drop-in stackable filters require zero thermal energy inputs and fit onto pre-existing factory smokestacks. By generating commercially saleable construction-grade concrete aggregates as a byproduct, carbon capture transforms from a pure compliance cost into a profitable resource stream.",
      industry: "Clean Energy",
      fundingStage: "PRE_SEED",
      fundingGoal: 1500000,
      fundingRaised: 400000,
      pitchDeckUrl: "https://example.com/enzymatica_bio_deck.pdf",
      pitchVideoUrl: "https://www.w3schools.com/html/movie.mp4",
      country: "Singapore",
      websiteUrl: "https://enzymaticabio.com",
      createdAt: new Date().toISOString(),
      viewsCount: 98,
      interestCount: 12,
      documents: [
        {
          id: "doc-3",
          startupId: "s-2",
          name: "Enzymatica_Investor_Memo_2026.pdf",
          type: "PITCH_DECK",
          fileUrl: "/docs/enzymatica-pitch.pdf",
          createdAt: new Date().toISOString()
        }
      ]
    }
  ],
  savedStartups: [
    { investorId: "u-investor-1", startupId: "s-1" }
  ],
  chats: [
    {
      id: "c-1",
      startupId: "s-1",
      startupName: "OrbitAerospace",
      investorId: "u-investor-1",
      investorName: "Elena Rostova",
      founderId: "u-founder-1",
      founderName: "Sophia Vance",
      lastMessageText: "We would love to schedule a briefing call. Does next Tuesday work for you?",
      lastMessageAt: new Date(Date.now() - 3600000).toISOString(),
      unreadCount: 0
    }
  ],
  messages: [
    {
      id: "m-1",
      chatId: "c-1",
      senderId: "u-investor-1",
      senderName: "Elena Rostova",
      content: "Hello Sophia! I read your Pitch Deck on OrbitAerospace. Your propulsion efficiency stats are incredibly promising. What is your flight frequency target for 2027?",
      isRead: true,
      createdAt: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: "m-2",
      chatId: "c-1",
      senderId: "u-founder-1",
      senderName: "Sophia Vance",
      content: "Hi Elena! Thank you for reaching out. For 2027, our plan is to establish bi-weekly orbital cargo rotations. I have uploaded our Q2 financials for your review.",
      isRead: true,
      createdAt: new Date(Date.now() - 5400000).toISOString()
    },
    {
      id: "m-3",
      chatId: "c-1",
      senderId: "u-investor-1",
      senderName: "Elena Rostova",
      content: "We would love to schedule a briefing call. Does next Tuesday work for you?",
      isRead: true,
      createdAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  notifications: [
    {
      id: "n-1",
      userId: "u-founder-1",
      title: "New Saved Action",
      message: "Elena Rostova (Apex Ventures) bookmarked OrbitAerospace.",
      isRead: false,
      createdAt: new Date(Date.now() - 10000000).toISOString()
    },
    {
      id: "n-2",
      userId: "u-founder-1",
      title: "New Message Received",
      message: "Elena Rostova sent you a message: 'We would love to schedule a briefing call...'",
      isRead: false,
      createdAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  activities: [
    {
      id: "act-1",
      type: "USER_REGISTER",
      userId: "u-founder-1",
      userName: "Sophia Vance",
      userEmail: "founder1@orbit.com",
      details: "Registered a new account as Founder",
      createdAt: new Date(Date.now() - 40000000).toISOString()
    },
    {
      id: "act-2",
      type: "USER_REGISTER",
      userId: "u-investor-1",
      userName: "Elena Rostova",
      userEmail: "investor1@apex.com",
      details: "Registered a new account as Investor",
      createdAt: new Date(Date.now() - 35000000).toISOString()
    },
    {
      id: "act-3",
      type: "STARTUP_REGISTER",
      userId: "u-founder-1",
      userName: "Sophia Vance",
      userEmail: "founder1@orbit.com",
      details: "Registered startup 'OrbitAerospace' targeting $3.5M Series Seed",
      createdAt: new Date(Date.now() - 30000000).toISOString()
    },
    {
      id: "act-4",
      type: "BOOKMARK_TOGGLE",
      userId: "u-investor-1",
      userName: "Elena Rostova",
      userEmail: "investor1@apex.com",
      details: "Bookmarked startup 'OrbitAerospace' into watchlist",
      createdAt: new Date(Date.now() - 25000000).toISOString()
    },
    {
      id: "act-5",
      type: "CHAT_INITIATED",
      userId: "u-investor-1",
      userName: "Elena Rostova",
      userEmail: "investor1@apex.com",
      details: "Opened deal terms briefing thread with OrbitAerospace",
      createdAt: new Date(Date.now() - 20000000).toISOString()
    },
    {
      id: "act-6",
      type: "MESSAGE_SEND",
      userId: "u-investor-1",
      userName: "Elena Rostova",
      userEmail: "investor1@apex.com",
      details: "Sent pitch briefing message to Sophia Vance",
      createdAt: new Date(Date.now() - 15000000).toISOString()
    }
  ]
};

class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = { ...DEFAULT_DB };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure any missing root collections are defined
        this.data.users = this.data.users || [];
        this.data.passwords = this.data.passwords || {};
        this.data.founderProfiles = this.data.founderProfiles || [];
        this.data.investorProfiles = this.data.investorProfiles || [];
        this.data.startups = this.data.startups || [];
        this.data.savedStartups = this.data.savedStartups || [];
        this.data.chats = this.data.chats || [];
        this.data.messages = this.data.messages || [];
        this.data.notifications = this.data.notifications || [];
        this.data.activities = this.data.activities || [];
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Failed to load db.json, using defaults.", e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to write to db.json", e);
    }
  }

  // --- Auth APIs ---
  public getUsers() { return this.data.users; }
  
  public findUserByEmail(email: string) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public findUserById(id: string) {
    return this.data.users.find(u => u.id === id);
  }

  public getPasswordHash(userId: string) {
    return this.data.passwords[userId];
  }

  public registerUser(email: string, passwordHash: string, name: string, role: 'FOUNDER' | 'INVESTOR' | 'ADMIN') {
    const existing = this.findUserByEmail(email);
    if (existing) return null;

    const userId = `u-${Math.random().toString(36).substring(2, 9)}`;
    const newUser: User = {
      id: userId,
      email: email.toLowerCase(),
      name,
      role,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString()
    };

    this.data.users.push(newUser);
    this.data.passwords[userId] = passwordHash;
    this.logActivity("USER_REGISTER", userId, `Registered as a new ${role.toLowerCase()} on the platform`);

    if (role === 'FOUNDER') {
      const founderProfile: FounderProfile = {
        id: `f-${Math.random().toString(36).substring(2, 9)}`,
        userId: userId,
        companyName: "",
        bio: "",
        linkedinUrl: "",
        createdAt: new Date().toISOString()
      };
      this.data.founderProfiles.push(founderProfile);
    } else if (role === 'INVESTOR') {
      const investorProfile: InvestorProfile = {
        id: `i-${Math.random().toString(36).substring(2, 9)}`,
        userId: userId,
        companyName: "",
        bio: "",
        linkedinUrl: "",
        investmentStagePref: [],
        industriesPref: [],
        minTicketSize: 0,
        maxTicketSize: 0,
        createdAt: new Date().toISOString()
      };
      this.data.investorProfiles.push(investorProfile);
    }

    this.save();
    return newUser;
  }

  // --- Profile CRUD ---
  public getFounderProfile(userId: string) {
    return this.data.founderProfiles.find(fp => fp.userId === userId);
  }

  public updateFounderProfile(userId: string, updates: Partial<FounderProfile>) {
    const idx = this.data.founderProfiles.findIndex(fp => fp.userId === userId);
    if (idx !== -1) {
      this.data.founderProfiles[idx] = { ...this.data.founderProfiles[idx], ...updates, updatedAt: new Date().toISOString() };
      this.save();
      return this.data.founderProfiles[idx];
    }
    return null;
  }

  public getInvestorProfile(userId: string) {
    return this.data.investorProfiles.find(ip => ip.userId === userId);
  }

  public updateInvestorProfile(userId: string, updates: Partial<InvestorProfile>) {
    const idx = this.data.investorProfiles.findIndex(ip => ip.userId === userId);
    if (idx !== -1) {
      this.data.investorProfiles[idx] = { ...this.data.investorProfiles[idx], ...updates, updatedAt: new Date().toISOString() };
      this.save();
      return this.data.investorProfiles[idx];
    }
    return null;
  }

  // --- Startup CRUD ---
  public getStartups() {
    return this.data.startups;
  }

  public getStartupById(id: string) {
    const s = this.data.startups.find(st => st.id === id);
    if (s) {
      s.viewsCount = (s.viewsCount || 0) + 1;
      this.save();
    }
    return s;
  }

  public getStartupsByFounder(userId: string) {
    const fProfile = this.getFounderProfile(userId);
    if (!fProfile) return [];
    return this.data.startups.filter(st => st.founderProfileId === fProfile.id);
  }

  public createStartup(userId: string, startupData: Omit<Startup, 'id' | 'founderProfileId' | 'founderName' | 'founderId' | 'createdAt' | 'viewsCount' | 'interestCount' | 'documents'>) {
    const fProfile = this.getFounderProfile(userId);
    const user = this.findUserById(userId);
    if (!fProfile || !user) return null;

    const newStartup: Startup = {
      ...startupData,
      id: `s-${Math.random().toString(36).substring(2, 9)}`,
      founderProfileId: fProfile.id,
      founderName: user.name,
      founderId: userId,
      createdAt: new Date().toISOString(),
      viewsCount: 0,
      interestCount: 0,
      documents: []
    };

    this.data.startups.push(newStartup);
    this.logActivity("STARTUP_REGISTER", userId, `Registered startup '${newStartup.name}' targeting $${(newStartup.fundingGoal / 1e6).toFixed(1)}M in ${newStartup.industry}`);
    this.save();
    return newStartup;
  }

  public updateStartup(id: string, userId: string, updates: Partial<Startup>) {
    const idx = this.data.startups.findIndex(st => st.id === id);
    if (idx === -1) return null;
    
    const startup = this.data.startups[idx];
    if (startup.founderId !== userId) return null; // Unauthorised

    this.data.startups[idx] = { ...startup, ...updates } as Startup;
    this.logActivity("STARTUP_UPDATE", userId, `Updated details of startup '${startup.name}'`);
    this.save();
    return this.data.startups[idx];
  }

  public deleteStartup(id: string, userId: string) {
    const idx = this.data.startups.findIndex(st => st.id === id);
    if (idx === -1) return false;
    if (this.data.startups[idx].founderId !== userId) return false;

    const startupName = this.data.startups[idx].name;
    this.data.startups.splice(idx, 1);
    this.data.savedStartups = this.data.savedStartups.filter(ss => ss.startupId !== id);
    this.data.chats = this.data.chats.filter(c => c.startupId !== id);
    this.logActivity("STARTUP_DELETE", userId, `Deleted startup profile '${startupName}'`);
    this.save();
    return true;
  }

  // --- Document CRUD ---
  public addDocument(startupId: string, name: string, type: 'PITCH_DECK' | 'FINANCIALS' | 'LEGAL' | 'OTHER', fileUrl: string) {
    const sIdx = this.data.startups.findIndex(st => st.id === startupId);
    if (sIdx === -1) return null;

    const newDoc = {
      id: `doc-${Math.random().toString(36).substring(2, 9)}`,
      startupId,
      name,
      type,
      fileUrl,
      createdAt: new Date().toISOString()
    };

    this.data.startups[sIdx].documents = this.data.startups[sIdx].documents || [];
    this.data.startups[sIdx].documents.push(newDoc);
    this.save();
    return newDoc;
  }

  public removeDocument(startupId: string, docId: string) {
    const sIdx = this.data.startups.findIndex(st => st.id === startupId);
    if (sIdx === -1) return false;

    const originalDocs = this.data.startups[sIdx].documents || [];
    const filtered = originalDocs.filter(d => d.id !== docId);
    
    if (originalDocs.length === filtered.length) return false;
    
    this.data.startups[sIdx].documents = filtered;
    this.save();
    return true;
  }

  // --- Saved/Bookmarked Startups ---
  public getSavedStartups(investorId: string) {
    const savedIds = this.data.savedStartups
      .filter(ss => ss.investorId === investorId)
      .map(ss => ss.startupId);
    return this.data.startups.filter(st => savedIds.includes(st.id));
  }

  public toggleSaveStartup(investorId: string, startupId: string) {
    const sIdx = this.data.startups.findIndex(st => st.id === startupId);
    if (sIdx === -1) return { error: "Startup not found" };

    const idx = this.data.savedStartups.findIndex(ss => ss.investorId === investorId && ss.startupId === startupId);
    let saved = false;

    const startupName = this.data.startups[sIdx].name;
    if (idx !== -1) {
      // Remove
      this.data.savedStartups.splice(idx, 1);
      this.data.startups[sIdx].interestCount = Math.max(0, (this.data.startups[sIdx].interestCount || 1) - 1);
      this.logActivity("BOOKMARK_TOGGLE", investorId, `Removed startup '${startupName}' from bookmarks`);
    } else {
      // Add
      this.data.savedStartups.push({ investorId, startupId });
      this.data.startups[sIdx].interestCount = (this.data.startups[sIdx].interestCount || 0) + 1;
      saved = true;

      // Add notification to founder
      const founderUserId = this.data.startups[sIdx].founderId;
      const investorUser = this.findUserById(investorId);
      if (investorUser) {
        this.addNotification(
          founderUserId,
          "Startup Bookmarked",
          `${investorUser.name} saved your startup ${this.data.startups[sIdx].name} to their list.`
        );
      }
      this.logActivity("BOOKMARK_TOGGLE", investorId, `Bookmarked startup '${startupName}'`);
    }

    this.save();
    return { saved, interestCount: this.data.startups[sIdx].interestCount };
  }

  // --- Messaging / Real-Time Chats ---
  public getChats(userId: string) {
    return this.data.chats.filter(c => c.founderId === userId || c.investorId === userId);
  }

  public getMessages(chatId: string, userId: string) {
    const chat = this.data.chats.find(c => c.id === chatId);
    if (!chat) return [];
    if (chat.founderId !== userId && chat.investorId !== userId) return []; // Access forbidden

    // Mark messages as read
    let updated = false;
    this.data.messages = this.data.messages.map(m => {
      if (m.chatId === chatId && m.senderId !== userId && !m.isRead) {
        m.isRead = true;
        updated = true;
      }
      return m;
    });

    if (updated) {
      chat.unreadCount = 0;
      this.save();
    }

    return this.data.messages.filter(m => m.chatId === chatId);
  }

  public createOrGetChat(investorId: string, startupId: string) {
    const startup = this.data.startups.find(st => st.id === startupId);
    if (!startup) return null;

    const investor = this.findUserById(investorId);
    if (!investor) return null;

    const existingChat = this.data.chats.find(c => c.startupId === startupId && c.investorId === investorId);
    if (existingChat) return existingChat;

    const newChat: Chat = {
      id: `c-${Math.random().toString(36).substring(2, 9)}`,
      startupId,
      startupName: startup.name,
      investorId,
      investorName: investor.name,
      founderId: startup.founderId,
      founderName: startup.founderName,
      lastMessageText: "Chat initiated",
      lastMessageAt: new Date().toISOString(),
      unreadCount: 0
    };

    this.data.chats.push(newChat);
    this.save();
    return newChat;
  }

  public sendMessage(chatId: string, senderId: string, content: string, fileUrl?: string, fileName?: string) {
    const chat = this.data.chats.find(c => c.id === chatId);
    if (!chat) return null;
    if (chat.founderId !== senderId && chat.investorId !== senderId) return null;

    const sender = this.findUserById(senderId);
    if (!sender) return null;

    const newMessage: Message = {
      id: `m-${Math.random().toString(36).substring(2, 9)}`,
      chatId,
      senderId,
      senderName: sender.name,
      content,
      isRead: false,
      fileUrl,
      fileName,
      createdAt: new Date().toISOString()
    };

    this.data.messages.push(newMessage);

    chat.lastMessageText = fileUrl ? `📎 File: ${fileName || "Attachment"}` : content;
    chat.lastMessageAt = newMessage.createdAt;
    
    this.logActivity(
      "MESSAGE_SEND",
      senderId,
      `Sent ${fileUrl ? "attachment" : "message"} inside conversation regarding startup '${chat.startupName}'`
    );
    chat.unreadCount = (chat.unreadCount || 0) + 1;

    // Send a notification to recipient
    const recipientId = chat.founderId === senderId ? chat.investorId : chat.founderId;
    this.addNotification(
      recipientId,
      "New Message Received",
      `${sender.name} sent you a message regarding ${chat.startupName}: "${content.substring(0, 45)}${content.length > 45 ? '...' : ''}"`
    );

    this.save();
    return newMessage;
  }

  // --- Notifications ---
  public getNotifications(userId: string) {
    return this.data.notifications.filter(n => n.userId === userId);
  }

  public addNotification(userId: string, title: string, message: string) {
    const newNotif: Notification = {
      id: `n-${Math.random().toString(36).substring(2, 9)}`,
      userId,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(newNotif);
    this.save();
    return newNotif;
  }

  public markNotificationAsRead(id: string, userId: string) {
    const idx = this.data.notifications.findIndex(n => n.id === id && n.userId === userId);
    if (idx !== -1) {
      this.data.notifications[idx].isRead = true;
      this.save();
      return true;
    }
    return false;
  }

  public markAllNotificationsAsRead(userId: string) {
    this.data.notifications = this.data.notifications.map(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
      return n;
    });
    this.save();
    return true;
  }

  // --- Dashboard Stats ---
  public getFounderStats(userId: string) {
    const startups = this.getStartupsByFounder(userId);
    let totalViews = 0;
    let totalInterest = 0;
    let totalGoal = 0;
    let totalRaised = 0;

    startups.forEach(s => {
      totalViews += s.viewsCount || 0;
      totalInterest += s.interestCount || 0;
      totalGoal += s.fundingGoal;
      totalRaised += s.fundingRaised;
    });

    const activeInquiries = this.data.chats.filter(c => c.founderId === userId).length;

    // Generate neat mock trend line
    const recentViewsHistory = [
      { date: "Mon", count: Math.floor(totalViews * 0.1) },
      { date: "Tue", count: Math.floor(totalViews * 0.12) },
      { date: "Wed", count: Math.floor(totalViews * 0.15) },
      { date: "Thu", count: Math.floor(totalViews * 0.2) },
      { date: "Fri", count: Math.floor(totalViews * 0.18) },
      { date: "Sat", count: Math.floor(totalViews * 0.11) },
      { date: "Sun", count: Math.floor(totalViews * 0.14) }
    ];

    return {
      views: totalViews || 234, // sensible defaults if empty
      bookmarkedCount: totalInterest || 15,
      incomingInquiries: activeInquiries,
      fundingGoal: totalGoal,
      fundingRaised: totalRaised,
      recentViewsHistory
    };
  }

  // --- Admin Methods ---
  public logActivity(type: string, userId: string, details: string) {
    const user = this.findUserById(userId);
    const newAct: Activity = {
      id: `act-${Math.random().toString(36).substring(2, 9)}`,
      type,
      userId,
      userName: user ? user.name : "System",
      userEmail: user ? user.email : "system@founderbridge.com",
      details,
      createdAt: new Date().toISOString()
    };
    this.data.activities = this.data.activities || [];
    this.data.activities.unshift(newAct);
    this.save();
    return newAct;
  }

  public getActivities() {
    this.data.activities = this.data.activities || [];
    return this.data.activities;
  }

  public getSystemStats(): SystemStats {
    const totalUsers = this.data.users.length;
    const totalFounders = this.data.users.filter(u => u.role === 'FOUNDER').length;
    const totalInvestors = this.data.users.filter(u => u.role === 'INVESTOR').length;
    const totalAdmins = this.data.users.filter(u => u.role === 'ADMIN').length;
    const totalStartups = this.data.startups.length;
    
    let totalFundingGoal = 0;
    let totalFundingRaised = 0;
    this.data.startups.forEach(s => {
      totalFundingGoal += s.fundingGoal || 0;
      totalFundingRaised += s.fundingRaised || 0;
    });

    const totalChats = this.data.chats.length;
    const totalMessages = this.data.messages.length;

    return {
      totalUsers,
      totalFounders,
      totalInvestors,
      totalAdmins,
      totalStartups,
      totalFundingGoal,
      totalFundingRaised,
      totalChats,
      totalMessages
    };
  }

  public updateUserRole(userId: string, newRole: 'FOUNDER' | 'INVESTOR' | 'ADMIN', operatorUserId: string) {
    const uIdx = this.data.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return null;

    const oldUser = this.data.users[uIdx];
    const oldRole = oldUser.role;
    oldUser.role = newRole;

    // Ensure profiles exist
    if (newRole === 'FOUNDER') {
      const exists = this.data.founderProfiles.some(fp => fp.userId === userId);
      if (!exists) {
        this.data.founderProfiles.push({
          id: `f-${Math.random().toString(36).substring(2, 9)}`,
          userId: userId,
          companyName: "",
          bio: "",
          linkedinUrl: "",
          createdAt: new Date().toISOString()
        });
      }
    } else if (newRole === 'INVESTOR') {
      const exists = this.data.investorProfiles.some(ip => ip.userId === userId);
      if (!exists) {
        this.data.investorProfiles.push({
          id: `i-${Math.random().toString(36).substring(2, 9)}`,
          userId: userId,
          companyName: "",
          bio: "",
          linkedinUrl: "",
          investmentStagePref: [],
          industriesPref: [],
          minTicketSize: 0,
          maxTicketSize: 0,
          createdAt: new Date().toISOString()
        });
      }
    }

    this.logActivity(
      "USER_ROLE_UPDATE",
      operatorUserId,
      `Updated role of user '${oldUser.name}' (${oldUser.email}) from ${oldRole} to ${newRole}`
    );

    this.save();
    return oldUser;
  }

  public deleteUserByAdmin(userId: string, operatorUserId: string) {
    const uIdx = this.data.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return false;

    const userToDelete = this.data.users[uIdx];

    // Delete user
    this.data.users.splice(uIdx, 1);
    delete this.data.passwords[userId];

    // Delete profiles
    this.data.founderProfiles = this.data.founderProfiles.filter(fp => fp.userId !== userId);
    this.data.investorProfiles = this.data.investorProfiles.filter(ip => ip.userId !== userId);

    // Delete startups and cleanup
    const userStartups = this.data.startups.filter(s => s.founderId === userId);
    userStartups.forEach(s => {
      this.data.savedStartups = this.data.savedStartups.filter(ss => ss.startupId !== s.id);
      this.data.chats = this.data.chats.filter(c => c.startupId !== s.id);
    });
    this.data.startups = this.data.startups.filter(s => s.founderId !== userId);

    // Filter investor saved startups
    this.data.savedStartups = this.data.savedStartups.filter(ss => ss.investorId !== userId);

    // Chats cleanup
    this.data.chats = this.data.chats.filter(c => c.founderId !== userId && c.investorId !== userId);
    this.data.notifications = this.data.notifications.filter(n => n.userId !== userId);

    this.logActivity(
      "USER_DELETE",
      operatorUserId,
      `Permanently deleted user '${userToDelete.name}' (${userToDelete.email}) and purged all their platform assets`
    );

    this.save();
    return true;
  }

  public getAllChatsAdmin() {
    return this.data.chats;
  }

  public getMessagesAdmin(chatId: string) {
    return this.data.messages.filter(m => m.chatId === chatId);
  }

  public deleteStartupByAdmin(startupId: string, adminUserId: string) {
    const idx = this.data.startups.findIndex(st => st.id === startupId);
    if (idx === -1) return false;
    
    const startup = this.data.startups[idx];
    this.data.startups.splice(idx, 1);
    this.data.savedStartups = this.data.savedStartups.filter(ss => ss.startupId !== startupId);
    this.data.chats = this.data.chats.filter(c => c.startupId !== startupId);

    this.logActivity(
      "STARTUP_DELETE_ADMIN",
      adminUserId,
      `Admin deleted startup profile '${startup.name}' (${startup.industry})`
    );

    this.save();
    return true;
  }
}

export const db = new DatabaseManager();
