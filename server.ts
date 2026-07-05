import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db.js';
import { generateToken, requireAuth } from './src/server/auth.js';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Custom middleware to augment Express Request type with User object
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: string;
        name: string;
      };
    }
  }
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// Register a new user
app.post('/api/auth/register', (req, res) => {
  const { email, password, name, role } = req.body;
  
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: 'Please provide email, password, name, and role' });
  }
  
  if (role !== 'FOUNDER' && role !== 'INVESTOR' && role !== 'ADMIN') {
    return res.status(400).json({ error: 'Role must be either FOUNDER, INVESTOR, or ADMIN' });
  }

  // Simple clean mock hash (represented as string prefix for easy checking)
  const passwordHash = `sha_${password}`;
  const newUser = db.registerUser(email, passwordHash, name, role);
  
  if (!newUser) {
    return res.status(409).json({ error: 'User with this email already exists' });
  }

  const token = generateToken({
    userId: newUser.id,
    email: newUser.email,
    role: newUser.role,
    name: newUser.name
  });

  res.status(201).json({
    user: newUser,
    token
  });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  const user = db.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const expectedHash = `sha_${password}`;
  const actualHash = db.getPasswordHash(user.id);

  if (expectedHash !== actualHash && password !== actualHash) { // support both hash & seed plaintext
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name
  });

  db.logActivity('USER_LOGIN', user.id, 'Logged into the platform');

  res.json({
    user,
    token
  });
});

// Get current user details
app.get('/api/auth/me', requireAuth, (req: any, res) => {
  const user = db.findUserById(req.user.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user });
});


// ==========================================
// STARTUP DIRECTORY & CRUD APIs
// ==========================================

// Get all startups with filtering/searching
app.get('/api/startups', (req, res) => {
  const { industry, stage, country, search } = req.query;
  let list = db.getStartups();

  if (industry && industry !== 'ALL') {
    list = list.filter(s => s.industry.toLowerCase() === (industry as string).toLowerCase());
  }

  if (stage && stage !== 'ALL') {
    list = list.filter(s => s.fundingStage === (stage as string));
  }

  if (country && country !== 'ALL') {
    list = list.filter(s => s.country.toLowerCase() === (country as string).toLowerCase());
  }

  if (search) {
    const term = (search as string).toLowerCase();
    list = list.filter(s => 
      s.name.toLowerCase().includes(term) || 
      s.tagline.toLowerCase().includes(term) || 
      s.description.toLowerCase().includes(term)
    );
  }

  res.json(list);
});

// Get startup by ID
app.get('/api/startups/:id', (req, res) => {
  const startup = db.getStartupById(req.params.id);
  if (!startup) {
    return res.status(404).json({ error: 'Startup profile not found' });
  }
  res.json(startup);
});

// Create startup (FOUNDER only)
app.post('/api/startups', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Only founders can register startups' });
  }

  const { name, tagline, description, industry, fundingStage, fundingGoal, fundingRaised, country, websiteUrl, pitchVideoUrl } = req.body;
  
  if (!name || !tagline || !description || !industry || !fundingStage || !fundingGoal || !country) {
    return res.status(400).json({ error: 'Missing required fields for startup' });
  }

  const startup = db.createStartup(req.user.userId, {
    name,
    tagline,
    description,
    industry,
    fundingStage,
    fundingGoal: Number(fundingGoal),
    fundingRaised: Number(fundingRaised || 0),
    country,
    websiteUrl: websiteUrl || "",
    pitchVideoUrl: pitchVideoUrl || ""
  });

  if (!startup) {
    return res.status(500).json({ error: 'Failed to create startup profile' });
  }

  res.status(201).json(startup);
});

// Update startup (FOUNDER only)
app.put('/api/startups/:id', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Only founders can update startups' });
  }

  const updated = db.updateStartup(req.params.id, req.user.userId, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Startup not found or unauthorized' });
  }

  res.json(updated);
});

// Delete startup (FOUNDER only)
app.delete('/api/startups/:id', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Only founders can delete startups' });
  }

  const success = db.deleteStartup(req.params.id, req.user.userId);
  if (!success) {
    return res.status(404).json({ error: 'Startup not found or unauthorized' });
  }

  res.json({ success: true, message: 'Startup successfully deleted' });
});


// ==========================================
// INVESTOR BOOKMARKS & BOOKMARK APIs
// ==========================================

// Toggle save/bookmark startup (INVESTOR only)
app.post('/api/startups/:id/toggle-save', requireAuth, (req: any, res) => {
  if (req.user.role !== 'INVESTOR') {
    return res.status(403).json({ error: 'Only investors can bookmark startups' });
  }

  const result = db.toggleSaveStartup(req.user.userId, req.params.id);
  if ('error' in result) {
    return res.status(404).json({ error: result.error });
  }

  res.json(result);
});

// Get currently saved startups (INVESTOR only)
app.get('/api/startups/saved/list', requireAuth, (req: any, res) => {
  if (req.user.role !== 'INVESTOR') {
    return res.status(403).json({ error: 'Only investors can view bookmarked startups' });
  }

  const saved = db.getSavedStartups(req.user.userId);
  res.json(saved);
});


// ==========================================
// PROFILE GET / UPDATE APIs
// ==========================================

// Get/Update Founder Profile
app.get('/api/profiles/founder', requireAuth, (req: any, res) => {
  const profile = db.getFounderProfile(req.user.userId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  res.json(profile);
});

app.put('/api/profiles/founder', requireAuth, (req: any, res) => {
  const profile = db.updateFounderProfile(req.user.userId, req.body);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  res.json(profile);
});

// Get/Update Investor Profile
app.get('/api/profiles/investor', requireAuth, (req: any, res) => {
  const profile = db.getInvestorProfile(req.user.userId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  res.json(profile);
});

app.put('/api/profiles/investor', requireAuth, (req: any, res) => {
  const profile = db.updateInvestorProfile(req.user.userId, req.body);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  res.json(profile);
});


// ==========================================
// MESSAGING & CHAT APIs
// ==========================================

// Fetch all active chats
app.get('/api/chats', requireAuth, (req: any, res) => {
  const chats = db.getChats(req.user.userId);
  res.json(chats);
});

// Create or retrieve a chat thread with a startup (INVESTOR only initiates)
app.post('/api/chats', requireAuth, (req: any, res) => {
  if (req.user.role !== 'INVESTOR') {
    return res.status(403).json({ error: 'Only investors can initiate direct chat threads' });
  }

  const { startupId } = req.body;
  if (!startupId) {
    return res.status(400).json({ error: 'Please provide startupId' });
  }

  const chat = db.createOrGetChat(req.user.userId, startupId);
  if (!chat) {
    return res.status(404).json({ error: 'Startup or investor profiles not found' });
  }

  res.status(201).json(chat);
});

// Fetch all messages in a chat (marks unread as read)
app.get('/api/chats/:id/messages', requireAuth, (req: any, res) => {
  const messages = db.getMessages(req.params.id, req.user.userId);
  res.json(messages);
});

// Send a message inside a chat thread
app.post('/api/chats/:id/messages', requireAuth, (req: any, res) => {
  const { content, fileUrl, fileName } = req.body;
  
  if (!content && !fileUrl) {
    return res.status(400).json({ error: 'Message content or attachment is required' });
  }

  const message = db.sendMessage(req.params.id, req.user.userId, content || "", fileUrl, fileName);
  if (!message) {
    return res.status(404).json({ error: 'Chat not found or access unauthorized' });
  }

  res.status(201).json(message);
});


// ==========================================
// DOCUMENT MANAGEMENT APIs
// ==========================================

// Add a supporting document to a startup profile (FOUNDER only)
app.post('/api/startups/:id/documents', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Only founders can manage startup documents' });
  }

  const { name, type, fileUrl } = req.body;
  if (!name || !type || !fileUrl) {
    return res.status(400).json({ error: 'Missing document fields (name, type, fileUrl)' });
  }

  // Confirm ownership of startup
  const startup = db.getStartupById(req.params.id);
  if (!startup || startup.founderId !== req.user.userId) {
    return res.status(403).json({ error: 'Unauthorized to modify this startup documents' });
  }

  const document = db.addDocument(req.params.id, name, type, fileUrl);
  res.status(201).json(document);
});

// Remove a document (FOUNDER only)
app.delete('/api/startups/:id/documents/:docId', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Only founders can manage startup documents' });
  }

  // Confirm ownership
  const startup = db.getStartupById(req.params.id);
  if (!startup || startup.founderId !== req.user.userId) {
    return res.status(403).json({ error: 'Unauthorized to modify this startup documents' });
  }

  const success = db.removeDocument(req.params.id, req.params.docId);
  if (!success) {
    return res.status(404).json({ error: 'Document not found' });
  }

  res.json({ success: true, message: 'Document removed' });
});


// ==========================================
// NOTIFICATIONS APIs
// ==========================================

app.get('/api/notifications', requireAuth, (req: any, res) => {
  const list = db.getNotifications(req.user.userId);
  res.json(list);
});

app.post('/api/notifications/:id/read', requireAuth, (req: any, res) => {
  const success = db.markNotificationAsRead(req.params.id, req.user.userId);
  res.json({ success });
});

app.post('/api/notifications/read-all', requireAuth, (req: any, res) => {
  const success = db.markAllNotificationsAsRead(req.user.userId);
  res.json({ success });
});


// ==========================================
// PERFORMANCE METRICS / ANALYTICS
// ==========================================

app.get('/api/stats/founder', requireAuth, (req: any, res) => {
  if (req.user.role !== 'FOUNDER') {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  const stats = db.getFounderStats(req.user.userId);
  res.json(stats);
});


// ==========================================
// FILE UPLOAD SIMULATOR API
// ==========================================

app.post('/api/upload', requireAuth, (req: any, res) => {
  const { fileName, fileType } = req.body;
  
  if (!fileName) {
    return res.status(400).json({ error: 'File name is required' });
  }

  // Return a beautiful mocked pitch url inside our file schema
  const simulatedUrl = `/docs/simulated_${Math.random().toString(36).substring(2, 9)}_${fileName}`;
  
  res.json({
    success: true,
    fileUrl: simulatedUrl,
    fileName: fileName
  });
});


// ==========================================
// SUPER ADMIN ENDPOINTS
// ==========================================

function requireAdmin(req: any, res: any, next: any) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied: Super Admin privileges required' });
  }
  next();
}

// Get all system activity logs
app.get('/api/admin/activities', requireAuth, requireAdmin, (req, res) => {
  const list = db.getActivities();
  res.json(list);
});

// Get global system-wide metrics/stats
app.get('/api/admin/stats', requireAuth, requireAdmin, (req, res) => {
  const stats = db.getSystemStats();
  res.json(stats);
});

// Get all users in the system
app.get('/api/admin/users', requireAuth, requireAdmin, (req, res) => {
  const users = db.getUsers();
  res.json(users);
});

// Update a user's role (including setting them to ADMIN)
app.put('/api/admin/users/:id/role', requireAuth, requireAdmin, (req: any, res) => {
  const { role } = req.body;
  if (!role || (role !== 'FOUNDER' && role !== 'INVESTOR' && role !== 'ADMIN')) {
    return res.status(400).json({ error: 'Invalid role. Must be FOUNDER, INVESTOR, or ADMIN' });
  }

  const updatedUser = db.updateUserRole(req.params.id, role, req.user.userId);
  if (!updatedUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(updatedUser);
});

// Delete a user entirely from the system
app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req: any, res) => {
  const success = db.deleteUserByAdmin(req.params.id, req.user.userId);
  if (!success) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ success: true, message: 'User permanently purged from platform' });
});

// Get all chats across the entire system
app.get('/api/admin/chats', requireAuth, requireAdmin, (req, res) => {
  const chats = db.getAllChatsAdmin();
  res.json(chats);
});

// Get messages for any chat on the platform
app.get('/api/admin/chats/:id/messages', requireAuth, requireAdmin, (req, res) => {
  const messages = db.getMessagesAdmin(req.params.id);
  res.json(messages);
});

// Delete a startup by admin
app.delete('/api/admin/startups/:id', requireAuth, requireAdmin, (req: any, res) => {
  const success = db.deleteStartupByAdmin(req.params.id, req.user.userId);
  if (!success) {
    return res.status(404).json({ error: 'Startup not found' });
  }
  res.json({ success: true, message: 'Startup successfully removed' });
});


// ==========================================
// VITE DEV SERVER AND ASSET ROUTING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FounderBridge server started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
