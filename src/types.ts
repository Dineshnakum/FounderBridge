export type Role = 'FOUNDER' | 'INVESTOR' | 'ADMIN';

export type FundingStage = 'PRE_SEED' | 'SEED' | 'SERIES_A' | 'SERIES_B' | 'SERIES_C' | 'LATE_STAGE';

export type DocumentType = 'PITCH_DECK' | 'FINANCIALS' | 'LEGAL' | 'OTHER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
}

export interface FounderProfile {
  id: string;
  userId: string;
  bio?: string;
  companyName?: string;
  linkedinUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface InvestorProfile {
  id: string;
  userId: string;
  bio?: string;
  companyName?: string;
  linkedinUrl?: string;
  investmentStagePref: FundingStage[];
  industriesPref: string[];
  minTicketSize: number;
  maxTicketSize: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Startup {
  id: string;
  founderProfileId: string;
  founderName: string;
  founderId: string; // User ID
  name: string;
  tagline: string;
  description: string;
  industry: string;
  fundingStage: FundingStage;
  fundingGoal: number;
  fundingRaised: number;
  pitchDeckUrl?: string;
  pitchVideoUrl?: string;
  country: string;
  websiteUrl?: string;
  createdAt: string;
  documents: Document[];
  viewsCount?: number;
  interestCount?: number;
}

export interface Document {
  id: string;
  startupId: string;
  name: string;
  type: DocumentType;
  fileUrl: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  startupId: string;
  startupName: string;
  investorId: string; // user ID of investor
  investorName: string;
  founderId: string; // user ID of founder
  founderName: string;
  lastMessageText?: string;
  lastMessageAt?: string;
  unreadCount?: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  content: string;
  isRead: boolean;
  fileUrl?: string;
  fileName?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: string;
  userId: string;
  userName: string;
  userEmail: string;
  details: string;
  createdAt: string;
}

export interface SystemStats {
  totalUsers: number;
  totalFounders: number;
  totalInvestors: number;
  totalAdmins: number;
  totalStartups: number;
  totalFundingGoal: number;
  totalFundingRaised: number;
  totalChats: number;
  totalMessages: number;
}

export interface DashboardStats {
  views: number;
  bookmarkedCount: number;
  incomingInquiries: number;
  fundingGoal: number;
  fundingRaised: number;
  recentViewsHistory: { date: string; count: number }[];
}
