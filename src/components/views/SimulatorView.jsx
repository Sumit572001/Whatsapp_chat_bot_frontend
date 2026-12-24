import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  RotateCcw, 
  Smartphone, 
  Sparkles, 
  CheckCheck, 
  Building2, 
  BadgeCheck, 
  Phone, 
  Video, 
  MoreVertical,
  Paperclip,
  Smile,
  RefreshCw,
  GitFork,
  Box,
  ExternalLink
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import ImageCarousel from '../ImageCarousel';
import NyatiLogo from '../NyatiLogo';

export default function SimulatorView({ onEventOccurred }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [testPhone, setTestPhone] = useState('919876543210');
  const [customerName, setCustomerName] = useState('Sumit Verma');
  const [flowTree, setFlowTree] = useState(null);
  const [flowLoading, setFlowLoading] = useState(false);
  const chatEndRef = useRef(null);

  const loadFlowConfig = async () => {
    try {
      setFlowLoading(true);
      const res = await api.getBotFlow();
      setFlowTree(res?.data?.flowTree || null);
    } catch (err) {
      console.error('Failed to load bot flow for simulator:', err);
    } finally {
      setFlowLoading(false);
    }
  };

  // Load initial history for test phone
  const loadChat = async () => {
    try {
      const data = await api.getThread(testPhone);
      if (data && data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Failed to load simulator chat:', err);
    }
  };

  useEffect(() => {
    loadChat();
  }, [testPhone]);

  useEffect(() => {
    loadFlowConfig();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message from simulated user
  const handleSendMessage = async (textToSend, actionId = null) => {
    const text = textToSend !== undefined ? textToSend : inputText;
    if (!text && !actionId) return;

    setLoading(true);
    setInputText('');

    try {
      const res = await api.simulatorSend({
        phone: testPhone,
        userName: customerName,
        text: text,
        interactiveId: actionId
      });

      if (res.messages) {
        setMessages(res.messages);
      } else {
        await loadChat();
      }

      if (onEventOccurred) onEventOccurred();
    } catch (err) {
      console.error('Simulator error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = async () => {
    try {
      await api.simulatorReset(testPhone);
      setMessages([]);
      if (onEventOccurred) onEventOccurred();
    } catch (err) {
      console.error('Failed to reset chat:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-600" />
            <span>Interactive WhatsApp Phone Simulator</span>
          </h2>
          <p className="text-xs text-slate-500">
            Test the live chatbot interactive menus, AI RAG answers, and button clicks as a customer in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetChat}
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold border border-stone-300 flex items-center gap-2 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Chat</span>
          </button>
        </div>
      </div>

      {/* Simulator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Controls & Quick Prompts (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Simulator Settings</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Simulated Phone (WaId)</label>
                <input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-800 font-mono focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Quick Click Prompts (Synced Live with Bot Flow & Replies) */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <GitFork className="w-3.5 h-3.5 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Quick Test Actions</h3>
              </div>
              <button
                type="button"
                onClick={loadFlowConfig}
                disabled={flowLoading}
                className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer"
                title="Refresh from Bot Flow & Replies"
              >
                <RefreshCw className={`w-3 h-3 ${flowLoading ? 'animate-spin' : ''}`} />
                <span>Sync Flow</span>
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Synced with your <b>Bot Flow &amp; Replies</b> chart. Click any step or type freely on the phone:
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSendMessage((flowTree?.triggers && flowTree.triggers[0]) || 'Hii')}
                className="p-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 text-left text-xs text-emerald-900 font-semibold border border-emerald-200 flex items-center justify-between transition cursor-pointer"
              >
                <span>👋 1. Send &quot;{(flowTree?.triggers && flowTree.triggers[0]) || 'Hii'}&quot; (Start Bot Flow)</span>
                <span className="text-[10px] text-emerald-700">Welcome card</span>
              </button>

              {Array.isArray(flowTree?.rootNode?.buttons) && flowTree.rootNode.buttons.length > 0 ? (
                flowTree.rootNode.buttons.map((btn, idx) => {
                  const replyCount = Array.isArray(btn.replies) ? btn.replies.length : btn.child ? 1 : 0;
                  return (
                    <button
                      key={btn.id || idx}
                      type="button"
                      disabled={loading}
                      onClick={() => handleSendMessage(btn.label, btn.id)}
                      className="p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 text-left text-xs text-slate-800 font-medium border border-stone-200 flex items-center justify-between gap-2 transition cursor-pointer"
                    >
                      <span className="truncate">🔘 {idx + 2}. Click &quot;{btn.label}&quot;</span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {replyCount > 0 ? `${replyCount} reply` : 'Configured btn'}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-2.5 rounded-xl bg-stone-50 text-[11px] text-slate-500 border border-dashed border-stone-200">
                  No welcome buttons configured in Bot Flow &amp; Replies yet.
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => handleSendMessage('What are the flat configurations, carpet area, amenities, and RERA details in our brochures?')}
                className="p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 text-left text-xs text-amber-900 font-medium border border-amber-200 flex items-center justify-between gap-2 transition cursor-pointer"
              >
                <span>🤖 Ask Out-of-Box AI Question (PDF / Brochure)</span>
                <span className="text-[10px] text-amber-700 shrink-0">AI + Resume</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Realistic Phone Mockup (7 cols) */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-[420px] rounded-[40px] border-4 border-slate-700 bg-slate-900 shadow-xl overflow-hidden flex flex-col h-[700px] relative">
            
            {/* Phone Notch / Speaker */}
            <div className="bg-slate-900 pt-2 pb-1 flex justify-center items-center shrink-0">
              <div className="w-24 h-4 bg-slate-800 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-slate-900 mr-2" />
                <div className="w-8 h-1.5 rounded-full bg-slate-700" />
              </div>
            </div>

            {/* WhatsApp App Header */}
            <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between shadow-md shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <NyatiLogo sizeClass="w-10 h-10" className="shadow-inner border-white/60" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <h4 className="text-sm font-bold tracking-tight">Nyati Assistant</h4>
                    <BadgeCheck className="w-4 h-4 text-emerald-300 fill-emerald-300 text-emerald-800" />
                  </div>
                  <p className="text-[11px] text-emerald-100/90">Official Business Account</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-emerald-100">
                <Video className="w-4 h-4 opacity-75" />
                <Phone className="w-4 h-4 opacity-75" />
                <MoreVertical className="w-4 h-4 opacity-75" />
              </div>
            </div>

            {/* WhatsApp Chat Body */}
            <div 
              className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#EFEAE2]"
              style={{
                backgroundImage: 'radial-gradient(#cbd5e1 0.75px, transparent 0.75px)',
                backgroundSize: '16px 16px'
              }}
            >
              <div className="flex justify-center my-1">
                <span className="text-[10px] uppercase font-semibold tracking-wider px-3 py-1 rounded-lg bg-amber-100 text-amber-900 shadow-xs border border-amber-200">
                  🔒 End-to-end encrypted official chat
                </span>
              </div>

              {messages.length === 0 ? (
                <div className="text-center py-12 px-4 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Say "Hi" below to start the conversation!</p>
                </div>
              ) : (
                messages.map((m, idx) => {
                  const isUser = m.sender === 'user';
                  let parsedPayload = null;
                  if (m.raw_payload) {
                    if (typeof m.raw_payload === 'string') {
                      try {
                        parsedPayload = JSON.parse(m.raw_payload);
                      } catch {
                        parsedPayload = null;
                      }
                    } else if (typeof m.raw_payload === 'object') {
                      parsedPayload = m.raw_payload;
                    }
                  }
                  const buttons = Array.isArray(parsedPayload?.buttons) ? parsedPayload.buttons : [];
                  const sections = Array.isArray(parsedPayload?.sections) ? parsedPayload.sections : [];
                  const cards = Array.isArray(parsedPayload?.cards) ? parsedPayload.cards : [];
                  const model3dUrl = parsedPayload?.model3dUrl || '';
                  const model3dLabel = parsedPayload?.model3dLabel || 'View 3D Model';
                  const fallbackSingleMedia = parsedPayload?.mediaUrl || parsedPayload?.imageUrl;
                  const mediaUrls = Array.isArray(parsedPayload?.mediaUrls) && parsedPayload.mediaUrls.length > 0
                    ? parsedPayload.mediaUrls.filter(Boolean)
                    : (fallbackSingleMedia ? [fallbackSingleMedia] : []);

                  return (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`${cards.length > 0 ? 'w-full' : 'max-w-[85%]'} p-3 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-[#d9fdd3] text-slate-900 rounded-2xl rounded-tr-sm shadow-xs'
                            : 'bg-white text-slate-900 rounded-2xl rounded-tl-sm shadow-xs border border-stone-200 overflow-hidden'
                        }`}
                      >
                        {/* Media Photo Attachment(s) — Single Image Horizontal Swipe Carousel */}
                        <ImageCarousel
                          images={mediaUrls}
                          heightClass="h-44"
                          wrapperClassName="-mx-3 -mt-3 mb-2.5 overflow-hidden rounded-t-2xl border-b border-stone-200"
                          altPrefix="WhatsApp Media"
                          hideOnError
                        />

                        {/* Text Content */}
                        <div className="whitespace-pre-wrap font-sans">
                          {cards.length > 0 ? (parsedPayload?.bodyText || m.message) : m.message}
                        </div>

                        {/* Horizontal Scrollable Carousel Project Cards */}
                        {cards.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-slate-200">
                            <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory">
                              {cards.map((card, cIdx) => (
                                <div
                                  key={card.id || cIdx}
                                  className="min-w-[220px] max-w-[230px] shrink-0 snap-start rounded-xl bg-stone-50 border border-stone-200 overflow-hidden shadow-xs flex flex-col justify-between"
                                >
                                  <div>
                                    {card.mediaUrl ? (
                                      <img
                                        src={resolveMediaUrl(card.mediaUrl)}
                                        alt={card.title || 'Project'}
                                        className="w-full h-32 object-cover border-b border-stone-200"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                      />
                                    ) : (
                                      <div className="w-full h-24 bg-emerald-50 border-b border-stone-200 flex items-center justify-center text-emerald-700">
                                        <Building2 className="w-7 h-7 opacity-70" />
                                      </div>
                                    )}
                                    <div className="p-2.5 space-y-1">
                                      <p className="font-bold text-slate-900 text-xs leading-snug">
                                        {card.title || `Project ${cIdx + 1}`}
                                      </p>
                                      {card.description && (
                                        <p className="text-[11px] text-slate-600 whitespace-pre-wrap line-clamp-4 leading-snug">
                                          {card.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="p-2 pt-0">
                                    <button
                                      type="button"
                                      onClick={() => handleSendMessage(card.title || 'View Project', card.id)}
                                      className="w-full py-1.5 px-3 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-300 transition active:scale-98 cursor-pointer"
                                    >
                                      {card.buttonLabel || 'View Project'}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 3D Model External Browser Button (if any) */}
                        {model3dUrl && (
                          <div className="mt-3 pt-2 border-t border-slate-200 space-y-1.5">
                            <a
                              href={model3dUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2 px-3 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-xs border border-sky-300 flex items-center justify-center gap-1.5 transition"
                            >
                              <Box className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                              <span className="truncate">{model3dLabel}</span>
                              <ExternalLink className="w-3 h-3 opacity-75 shrink-0" />
                            </a>
                            <a
                              href={model3dUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-[10px] text-sky-700 hover:underline truncate px-1 text-center"
                              title={model3dUrl}
                            >
                              {model3dUrl}
                            </a>
                          </div>
                        )}

                        {/* Interactive Buttons (if any) */}
                        {buttons && buttons.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-slate-200 flex flex-col gap-1.5">
                            {buttons.map((b) => (
                              <button
                                key={b.id}
                                onClick={() => handleSendMessage(b.title, b.id)}
                                className="w-full py-1.5 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs border border-emerald-300 transition active:scale-98"
                              >
                                {b.title}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Interactive List Sections (if any) */}
                        {sections && sections.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-slate-200 space-y-2">
                            {sections.map((sec, sIdx) => (
                              <div key={sIdx} className="space-y-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{sec.title}</p>
                                <div className="space-y-1">
                                  {(sec.rows || []).map((r) => (
                                    <button
                                      key={r.id}
                                      onClick={() => handleSendMessage(r.title, r.id)}
                                      className="w-full p-2 text-left rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 transition"
                                    >
                                      <p className="font-semibold text-emerald-700">{r.title}</p>
                                      {r.description && <p className="text-[10px] text-slate-500">{r.description}</p>}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Timestamp & Ticks */}
                        <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                          <span>{m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                          {isUser && <CheckCheck className="w-3.5 h-3.5 text-blue-500" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {loading && (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white shadow-xs w-fit text-xs text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] ml-1">AI bot is typing...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-2 bg-[#f0f2f5] flex items-center gap-2 shrink-0 border-t border-slate-200">
              <button className="text-slate-500 hover:text-slate-700 p-1">
                <Smile className="w-5 h-5" />
              </button>
              <button className="text-slate-500 hover:text-slate-700 p-1">
                <Paperclip className="w-5 h-5" />
              </button>
              <input
                type="text"
                placeholder="Type a message or question..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                disabled={loading}
                className="flex-1 py-2 px-3 rounded-xl bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none shadow-xs border border-stone-200"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={loading || !inputText.trim()}
                className="w-9 h-9 rounded-full bg-[#00a884] hover:bg-[#008f6f] disabled:opacity-50 text-white flex items-center justify-center shadow-md transition active:scale-95 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
