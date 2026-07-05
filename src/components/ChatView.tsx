import { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, CheckCheck, RefreshCw, FileText, ArrowLeft, Briefcase, Landmark } from 'lucide-react';
import { api } from '../lib/api';
import { Chat, Message } from '../types';

interface ChatViewProps {
  user: any;
  onBackToDashboard: () => void;
}

export default function ChatView({ user, onBackToDashboard }: ChatViewProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const pollIntervalRef = useRef<any>(null);

  // Load threads
  useEffect(() => {
    async function fetchChats() {
      try {
        const list = await api.getChats();
        setChats(list);
        if (list.length > 0 && !activeChat) {
          // Default select first chat
          setActiveChat(list[0]);
        }
      } catch (e) {
        console.error("Failed to load chats", e);
      } finally {
        setLoading(false);
      }
    }
    fetchChats();
  }, [refreshing]);

  // Load active chat messages & initiate auto polling
  useEffect(() => {
    if (!activeChat) return;

    async function loadMessages() {
      try {
        const list = await api.getMessages(activeChat!.id);
        setMessages(list);
        scrollToBottom();
      } catch (e) {
        console.error("Failed to get chat messages", e);
      }
    }

    loadMessages();

    // Setup active poll interval (every 4 seconds) to simulate real-time socket updates
    pollIntervalRef.current = setInterval(() => {
      loadMessages();
    }, 4000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [activeChat]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Dispatch message
  const handleSendMessage = async (e: any) => {
    e.preventDefault();
    if (!activeChat || (!text.trim() && !attachment)) return;

    const currentText = text;
    setText(''); // Instant clean input for great UX

    try {
      let fileUrl = undefined;
      let fileName = undefined;

      if (attachment) {
        setUploading(true);
        // Dispatch attachment payload to upload mock API
        const uploadRes = await api.uploadFile(attachment.name, attachment.type);
        fileUrl = uploadRes.fileUrl;
        fileName = uploadRes.fileName;
        setAttachment(null);
      }

      // Dispatch Message API
      const newMsg = await api.sendMessage(activeChat.id, {
        content: currentText,
        fileUrl,
        fileName
      });

      // Append locally for zero latency feedback
      setMessages(prev => [...prev, newMsg]);
      scrollToBottom();

      // Refresh chats sidebar snippet
      setRefreshing(p => !p);

      // --- SIMULATED REAL-TIME BOT REPLY FOR BETTER TESTING ---
      // To simulate active engagement, trigger an automated respondent reply if text includes question marks or terms
      if (currentText.toLowerCase().includes('flight') || currentText.toLowerCase().includes('call') || currentText.toLowerCase().includes('meeting') || currentText.toLowerCase().includes('pitch')) {
        setTimeout(async () => {
          if (!activeChat) return;
          const responderRole = user.role === 'FOUNDER' ? 'Elena Rostova (Investor)' : 'Sophia Vance (Founder)';
          const responderId = user.role === 'FOUNDER' ? activeChat.investorId : activeChat.founderId;
          
          await api.sendMessage(activeChat.id, {
            content: `[Simulated Reply] That sounds great! I would love to explore this further. Let's schedule a deep-dive call via Zoom. Feel free to download our financials worksheet under the Data Room tab.`,
          });
          
          const list = await api.getMessages(activeChat.id);
          setMessages(list);
          scrollToBottom();
          setRefreshing(p => !p);
        }, 3500);
      }

    } catch (err: any) {
      alert(`Message dispatch transaction failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const getRecipientName = (chat: Chat) => {
    return user.role === 'FOUNDER' ? chat.investorName : chat.founderName;
  };

  const getRecipientRole = (chat: Chat) => {
    return user.role === 'FOUNDER' ? 'Lead Investor' : 'Startup Founder';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center text-slate-400 text-xs">
        Connecting briefing rooms...
      </div>
    );
  }

  return (
    <div id="chats-view" className="min-h-screen bg-transparent text-slate-100 flex flex-col pt-16">
      
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 flex gap-4 h-[calc(100vh-5rem)]">
        
        {/* Left Side: Active Threads Lists */}
        <div className="w-80 bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden backdrop-blur-md shadow-xl">
          
          {/* Thread Header */}
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Briefing Threads</h3>
              <p className="text-[10px] text-slate-400">Dual-encrypted pathways</p>
            </div>
            <button
              onClick={() => setRefreshing(p => !p)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title="Sync threads"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Threads Listing Box */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {chats.length === 0 ? (
              <div className="text-[10px] text-slate-500 text-center p-8">
                No active messaging briefings. Initiate communication via the Startup Directory page.
              </div>
            ) : (
              chats.map((ch) => {
                const selected = activeChat?.id === ch.id;
                return (
                  <div
                    key={ch.id}
                    onClick={() => setActiveChat(ch)}
                    className={`p-3.5 rounded-xl cursor-pointer transition ${selected ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-400 hover:bg-white/10'}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-xs font-bold block ${selected ? 'text-white' : 'text-slate-250'}`}>
                        {getRecipientName(ch)}
                      </span>
                      <span className={`text-[8px] font-bold block ${selected ? 'text-indigo-200' : 'text-slate-500'}`}>
                        {ch.lastMessageAt ? new Date(ch.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>

                    <div className="flex justify-between items-center mt-1">
                      <span className={`text-[10px] block ${selected ? 'text-indigo-150' : 'text-slate-400'} font-bold`}>
                        @{ch.startupName}
                      </span>
                      {ch.unreadCount && ch.unreadCount > 0 ? (
                        <span className="bg-emerald-500 text-white font-bold text-[8px] px-1.5 py-0.5 rounded-full">
                          {ch.unreadCount}
                        </span>
                      ) : null}
                    </div>

                    <span className={`text-[10px] truncate block mt-2 ${selected ? 'text-indigo-100' : 'text-slate-300'}`}>
                      {ch.lastMessageText || 'Chat thread opened...'}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-3 bg-white/5 border-t border-white/10">
            <button
              onClick={onBackToDashboard}
              className="w-full py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Dashboard
            </button>
          </div>

        </div>

        {/* Right Side: Active Conversation Panel */}
        <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden relative backdrop-blur-md shadow-xl">
          
          {activeChat ? (
            <>
              {/* Active Conversation Header */}
              <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/10">
                    {user.role === 'FOUNDER' ? <Landmark className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{getRecipientName(activeChat)}</h3>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      {getRecipientRole(activeChat)} • Discussion regarding <strong className="text-slate-200">@{activeChat.startupName}</strong>
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Secured Link
                </span>
              </div>

              {/* Chat Messages List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col justify-center items-center text-slate-500 text-xs">
                    No records on file. Dispatch a greeting to open terms negotiation.
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user.id;
                    return (
                      <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-md rounded-2xl p-4 text-xs leading-relaxed ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white/10 border border-white/10 text-slate-250 rounded-tl-none backdrop-blur-sm shadow-sm'}`}>
                          
                          {/* Sender name */}
                          <span className={`text-[8px] font-bold block mb-1 uppercase tracking-wider ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                            {isMe ? 'Me' : m.senderName}
                          </span>

                          <p>{m.content}</p>

                          {/* Render Document/Image Attachment share if exists */}
                          {m.fileUrl && (
                            <div className="mt-3 p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-2">
                              <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                              <div className="overflow-hidden">
                                <span className="text-[10px] text-white font-semibold truncate block">{m.fileName}</span>
                                <a
                                  href={m.fileUrl}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    alert(`Reviewing shared attachment: ${m.fileName}`);
                                  }}
                                  className="text-[9px] text-emerald-400 hover:underline inline-block mt-0.5"
                                >
                                  Inspect Attachment
                                </a>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-end items-center gap-1 mt-1.5">
                            <span className={`text-[8px] block ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isMe && <CheckCheck className="w-3 h-3 text-indigo-300" />}
                          </div>

                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="p-4 bg-white/5 border-t border-white/10 space-y-2 backdrop-blur-md">
                
                {/* File Upload indicator */}
                {attachment && (
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span className="text-[10px] text-slate-300 font-bold truncate max-w-xs">{attachment.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-[10px] text-slate-400 hover:text-slate-200 font-bold px-1.5 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="relative flex items-center">
                    <input
                      type="file"
                      id="chat-file-input"
                      className="hidden"
                      onChange={(e) => setAttachment(e.target.files ? e.target.files[0] : null)}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('chat-file-input')?.click()}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                      title="Attach documents"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Negotiate terms, write inquiries..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />

                  <button
                    type="submit"
                    disabled={uploading || (!text.trim() && !attachment)}
                    className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
                  >
                    Send
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-slate-500 text-xs">
              No active briefing select. Select a thread on the left pane or open a directory deck.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
