import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  User, 
  Bot, 
  UserCheck, 
  Phone, 
  Clock, 
  CheckCheck,
  Building,
  RefreshCw,
  Box,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';
import ImageCarousel from '../ImageCarousel';

export default function LiveChatView({ onEventOccurred }) {
  const [conversations, setConversations] = useState([]);
  const [selectedPhone, setSelectedPhone] = useState(null);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [agentReplyText, setAgentReplyText] = useState('');
  const [isTakeover, setIsTakeover] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const chatBottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const list = await api.getConversations();
      setConversations(list);
      if (!selectedPhone && list.length > 0) {
        setSelectedPhone(list[0].phone);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  const loadThread = async (phone) => {
    if (!phone) return;
    try {
      const data = await api.getThread(phone);
      setMessages(data.messages || []);
      setActiveUser(data.user || null);
      setIsTakeover(!!data.user?.is_human_takeover);
    } catch (err) {
      console.error('Failed to load thread:', err);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedPhone) {
      loadThread(selectedPhone);
    }
  }, [selectedPhone]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleToggleTakeover = async () => {
    if (!selectedPhone) return;
    const newStatus = !isTakeover;
    try {
      await api.toggleTakeover(selectedPhone, newStatus);
      setIsTakeover(newStatus);
      await loadConversations();
    } catch (err) {
      console.error('Takeover toggle failed:', err);
    }
  };

  const handleSendAgentReply = async (e) => {
    e.preventDefault();
    if (!selectedPhone || !agentReplyText.trim()) return;

    setLoading(true);
    try {
      await api.sendAgentReply(selectedPhone, agentReplyText.trim());
      setAgentReplyText('');
      await loadThread(selectedPhone);
      await loadConversations();
      if (onEventOccurred) onEventOccurred();
    } catch (err) {
      console.error('Agent reply failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredConversations = conversations.filter(c => 
    (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.phone || '').includes(searchQuery)
  );

  return (
    <div className="h-[calc(100vh-140px)] rounded-2xl bg-white border border-stone-200 shadow-xs overflow-hidden flex flex-col md:flex-row">
      {/* Left Sidebar: Conversations List */}
      <div className="w-full md:w-80 border-r border-stone-200 flex flex-col bg-[#FBFBFA] shrink-0">
        <div className="p-3.5 border-b border-stone-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Active Chats</h3>
            <button
              onClick={loadConversations}
              className="text-slate-500 hover:text-slate-800 p-1 rounded-lg hover:bg-stone-200/60 transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search phone or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-stone-300 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 shadow-xs"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-stone-200/80">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No active conversations found.</div>
          ) : (
            filteredConversations.map((c) => {
              const isSelected = selectedPhone === c.phone;
              return (
                <div
                  key={c.phone}
                  onClick={() => setSelectedPhone(c.phone)}
                  className={`p-3.5 cursor-pointer transition flex items-start gap-3 ${
                    isSelected ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-stone-100/70'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-white border border-stone-200 flex items-center justify-center font-bold text-xs text-emerald-700 shadow-xs shrink-0">
                    {c.name ? c.name.substring(0, 2).toUpperCase() : 'WA'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <p className="text-xs font-semibold text-slate-900 truncate">{c.name || c.phone}</p>
                      <span className="text-[10px] text-slate-400">
                        {c.last_timestamp ? new Date(c.last_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 truncate leading-tight">
                      {c.last_sender === 'user' ? 'Customer: ' : 'Bot: '}
                      {c.last_message || 'Started chat'}
                    </p>

                    {c.is_human_takeover === 1 && (
                      <span className="inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                        👤 Human Mode
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area: Chat Console */}
      <div className="flex-1 flex flex-col bg-[#F8F9F7]">
        {selectedPhone ? (
          <>
            {/* Header */}
            <div className="h-16 px-6 border-b border-stone-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs">
                  {activeUser?.name ? activeUser.name.substring(0, 2).toUpperCase() : 'CU'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>{activeUser?.name || selectedPhone}</span>
                    <span className="text-xs font-normal text-slate-500">({selectedPhone})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Status: <span className="text-emerald-700 font-medium">WhatsApp Connected</span>
                  </p>
                </div>
              </div>

              {/* Bot vs Human Takeover Toggle */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-800">
                    {isTakeover ? 'Human Agent Control' : 'AI Bot Automation'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {isTakeover ? 'AI auto-reply is paused' : 'AI handles replies automatically'}
                  </p>
                </div>

                <button
                  onClick={handleToggleTakeover}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                    isTakeover
                      ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  }`}
                >
                  {isTakeover ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Release to AI</span>
                    </>
                  ) : (
                    <>
                      <Bot className="w-3.5 h-3.5" />
                      <span>Take Over Chat</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F8F9F7]">
              {messages.map((m) => {
                const isUser = m.sender === 'user';
                const isAgent = m.sender === 'agent';

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                      {isUser ? (
                        <>
                          <User className="w-3 h-3 text-slate-500" />
                          <span>{m.user_name || 'Customer'}</span>
                        </>
                      ) : isAgent ? (
                        <>
                          <UserCheck className="w-3 h-3 text-amber-600" />
                          <span className="text-amber-700 font-semibold">Support Agent (You)</span>
                        </>
                      ) : (
                        <>
                          <Bot className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">AI Nyati Bot</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    <div
                      className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs overflow-hidden ${
                        isUser
                          ? 'bg-white text-slate-800 rounded-tl-sm border border-stone-200'
                          : isAgent
                          ? 'bg-amber-100/90 text-amber-950 rounded-tr-sm border border-amber-300'
                          : 'bg-emerald-50 text-emerald-950 rounded-tr-sm border border-emerald-200'
                      }`}
                    >
                      {(() => {
                        let mediaUrls = [];
                        let buttons = null;
                        let model3dUrl = '';
                        let model3dLabel = 'View 3D Model';
                        try {
                          const parsed = typeof m.raw_payload === 'string'
                            ? JSON.parse(m.raw_payload)
                            : m.raw_payload;
                          const fallbackSingle = parsed?.mediaUrl || parsed?.imageUrl;
                          mediaUrls = Array.isArray(parsed?.mediaUrls) && parsed.mediaUrls.length > 0
                            ? parsed.mediaUrls.filter(Boolean)
                            : (fallbackSingle ? [fallbackSingle] : []);
                          buttons = parsed?.buttons;
                          model3dUrl = parsed?.model3dUrl || '';
                          model3dLabel = parsed?.model3dLabel || 'View 3D Model';
                        } catch (e) {}
                        return (
                          <>
                            <ImageCarousel
                              images={mediaUrls}
                              heightClass="h-44"
                              wrapperClassName="-mx-3.5 -mt-3.5 mb-2.5 overflow-hidden rounded-t-xl border-b border-stone-200/60"
                              altPrefix="Attached Media"
                              hideOnError
                            />
                            <div className="whitespace-pre-wrap">{m.message}</div>
                            {model3dUrl && (
                              <div className="mt-2.5 pt-2 border-t border-stone-200/70">
                                <a
                                  href={model3dUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-1.5 px-2.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-[11px] border border-sky-300 flex items-center justify-center gap-1.5 shadow-2xs transition"
                                >
                                  <Box className="w-3 h-3 text-sky-700" />
                                  <span>{model3dLabel}</span>
                                  <ExternalLink className="w-2.5 h-2.5 opacity-75" />
                                </a>
                              </div>
                            )}
                            {buttons && buttons.length > 0 && (
                              <div className="mt-2.5 pt-2 border-t border-stone-200/70 flex flex-col gap-1.5">
                                {buttons.map((b, bIdx) => (
                                  <div
                                    key={b.id || bIdx}
                                    className="py-1 px-2.5 rounded-lg bg-white/90 text-emerald-800 font-semibold text-[11px] border border-emerald-300 text-center shadow-2xs"
                                  >
                                    {b.title}
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Reply Input Bar */}
            <form onSubmit={handleSendAgentReply} className="p-3 border-t border-stone-200 bg-white flex items-center gap-3">
              <input
                type="text"
                placeholder={isTakeover ? "Reply to customer on WhatsApp as Human Agent..." : "Type reply (Tip: Take over chat to pause AI bot)..."}
                value={agentReplyText}
                onChange={(e) => setAgentReplyText(e.target.value)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 shadow-xs"
              />
              <button
                type="submit"
                disabled={loading || !agentReplyText.trim()}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send WhatsApp</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
            Select a conversation on the left to view and chat.
          </div>
        )}
      </div>
    </div>
  );
}
