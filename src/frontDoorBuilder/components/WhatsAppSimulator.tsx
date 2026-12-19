import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCheck,
  ExternalLink,
  FileText,
  List,
  MapPin,
  RotateCcw,
  Send,
  X
} from 'lucide-react';
import {
  ButtonActionType,
  FlowNode,
  ListRow,
  WorkspaceConfig
} from '../types';
import { interpolateVariables, matchTriggerNode } from '../storage';

interface SimMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
  node?: FlowNode;
}

interface WhatsAppSimulatorProps {
  workspace: WorkspaceConfig;
  selectedNodeId: string;
  onJumpToEditorNode: (nodeId: string) => void;
}

export default function WhatsAppSimulator({
  workspace,
  selectedNodeId,
  onJumpToEditorNode
}: WhatsAppSimulatorProps) {
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string>(workspace.entryNodeId);
  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [inputText, setInputText] = useState('');
  const [drawerNode, setDrawerNode] = useState<FlowNode | null>(null);
  const [drawerSelectedRowId, setDrawerSelectedRowId] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const nowTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const pushBotNode = (nodeId: string, recordHistory = true) => {
    const target = workspace.nodes.find((n) => n.id === nodeId);
    if (!target) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Broken route: Target node "${nodeId}" does not exist.`,
          timestamp: nowTime()
        }
      ]);
      return;
    }

    if (recordHistory && currentNodeId && currentNodeId !== nodeId) {
      setHistoryStack((prev) => [...prev, currentNodeId]);
    }
    setCurrentNodeId(target.id);
    setMessages((prev) => [
      ...prev,
      {
        id: `bot_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        sender: 'bot',
        text: target.bodyText,
        timestamp: nowTime(),
        node: target
      }
    ]);
  };

  const restartFlow = () => {
    const entry = workspace.nodes.find((n) => n.id === workspace.entryNodeId) || workspace.nodes[0];
    setHistoryStack([]);
    setDrawerNode(null);
    if (!entry) {
      setMessages([]);
      setCurrentNodeId('');
      return;
    }
    setCurrentNodeId(entry.id);
    setMessages([
      {
        id: `usr_start_${Date.now()}`,
        sender: 'user',
        text: 'Hi',
        timestamp: nowTime()
      },
      {
        id: `bot_start_${Date.now()}`,
        sender: 'bot',
        text: entry.bodyText,
        timestamp: nowTime(),
        node: entry
      }
    ]);
  };

  // Re-initialize on workspace switch
  useEffect(() => {
    restartFlow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace.id]);

  // Keep visible node synchronized with live edits without wiping chat
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => {
        if (!m.node) return m;
        const latest = workspace.nodes.find((n) => n.id === m.node?.id);
        return latest ? { ...m, node: latest, text: latest.bodyText } : m;
      })
    );
  }, [workspace.nodes]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const executeAction = (
    label: string,
    actionType: ButtonActionType,
    opts: {
      targetNodeId?: string;
      externalUrl?: string;
      mediaUrl?: string;
      mediaName?: string;
      webhookEndpoint?: string;
      locationData?: { name: string; address: string };
    },
    contextNode?: FlowNode
  ) => {
    const entity = contextNode
      ? workspace.entities.find((e) => e.id === contextNode.linkedEntityId) || null
      : null;

    setMessages((prev) => [
      ...prev,
      {
        id: `usr_${Date.now()}`,
        sender: 'user',
        text: label,
        timestamp: nowTime()
      }
    ]);

    if (actionType === 'route_node') {
      pushBotNode(opts.targetNodeId || '');
    } else if (actionType === 'send_media') {
      const resolvedUrl = interpolateVariables(opts.mediaUrl || '', workspace, entity);
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'bot',
          text: `📄 Sent attachment: ${opts.mediaName || 'Brochure.pdf'}\n${resolvedUrl || '(No file URL set)'}`,
          timestamp: nowTime()
        }
      ]);
    } else if (actionType === 'external_url') {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `External URL triggered: ${opts.externalUrl || '(No URL set)'}`,
          timestamp: nowTime()
        }
      ]);
    } else if (actionType === 'location_pin') {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'bot',
          text: `📍 Location Pin: ${opts.locationData?.name || 'Site Office'}\n${opts.locationData?.address || ''}`,
          timestamp: nowTime()
        }
      ]);
    } else if (actionType === 'human_handover') {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Handover queued for human advisor (${workspace.brand.businessPhone}). Deterministic flow paused.`,
          timestamp: nowTime()
        }
      ]);
    } else if (actionType === 'trigger_webhook') {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Webhook triggered: ${opts.webhookEndpoint || '(No endpoint configured)'}`,
          timestamp: nowTime()
        }
      ]);
    } else if (actionType === 'end_flow') {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: 'Conversation flow ended. Type "hi" or click Restart to begin again.',
          timestamp: nowTime()
        }
      ]);
    }
  };

  const handleSendText = () => {
    const clean = inputText.trim();
    if (!clean) return;
    setInputText('');

    setMessages((prev) => [
      ...prev,
      { id: `usr_${Date.now()}`, sender: 'user', text: clean, timestamp: nowTime() }
    ]);

    const matched = matchTriggerNode(clean, workspace);
    if (matched) {
      pushBotNode(matched.id);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: 'Deterministic Front Door: No matching trigger keyword found (free-text AI interception is disabled). Use a trigger keyword like "hi" or tap a button.',
          timestamp: nowTime()
        }
      ]);
    }
  };

  const handleBack = () => {
    if (historyStack.length === 0) return;
    const prevId = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    pushBotNode(prevId, false);
  };

  const handleDrawerSubmit = () => {
    if (!drawerNode || !drawerSelectedRowId) return;
    let foundRow: ListRow | null = null;
    for (const sec of drawerNode.listSections) {
      const r = sec.rows.find((item) => item.id === drawerSelectedRowId);
      if (r) {
        foundRow = r;
        break;
      }
    }
    const sourceNode = drawerNode;
    setDrawerNode(null);
    setDrawerSelectedRowId('');
    if (foundRow) {
      executeAction(
        foundRow.title,
        foundRow.actionType,
        {
          targetNodeId: foundRow.targetNodeId,
          externalUrl: foundRow.externalUrl
        },
        sourceNode
      );
    }
  };

  const btnRadiusClass =
    workspace.brand.buttonStyle === 'pill'
      ? 'rounded-full'
      : workspace.brand.buttonStyle === 'square'
      ? 'rounded-none'
      : 'rounded-lg';

  const wallpaperStyle: React.CSSProperties =
    workspace.brand.wallpaperPreset === 'custom' && workspace.brand.wallpaperCustomUrl
      ? {
          backgroundImage: `url(${workspace.brand.wallpaperCustomUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }
      : workspace.brand.wallpaperPreset === 'clean_neutral'
      ? { backgroundColor: '#F5F5F4' }
      : workspace.brand.wallpaperPreset === 'dark_slate'
      ? { backgroundColor: '#0F172A' }
      : {
          backgroundColor: '#ECE5DD',
          backgroundImage: 'radial-gradient(#cbd5e1 0.8px, transparent 0.8px)',
          backgroundSize: '16px 16px'
        };

  return (
    <div
      className="bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col h-full overflow-hidden"
      style={{ fontFamily: workspace.brand.fontFamily }}
    >
      {/* Simulator Controls Bar */}
      <div className="p-3 border-b border-stone-100 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs font-bold text-slate-900">Live Simulator</span>
            {currentNodeId && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 truncate max-w-[135px]">
                {currentNodeId}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleBack}
              disabled={historyStack.length === 0}
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-[11px] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={restartFlow}
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restart</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={selectedNodeId}
            onChange={(e) => {
              onJumpToEditorNode(e.target.value);
              pushBotNode(e.target.value);
            }}
            className="flex-1 text-[11px] p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
          >
            {workspace.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                Jump to: {n.title} ({n.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* WhatsApp Phone Frame */}
      <div className="flex-1 p-3 bg-stone-100/70 flex flex-col min-h-0">
        <div className="flex-1 rounded-[28px] border-4 border-slate-800 bg-slate-900 overflow-hidden flex flex-col shadow-lg relative min-h-[480px]">
          {/* WhatsApp Header */}
          <div
            className="px-3.5 py-2.5 text-white flex items-center gap-2.5 shrink-0 shadow-xs"
            style={{ backgroundColor: workspace.brand.secondaryColor || '#075E54' }}
          >
            <div className="w-8 h-8 rounded-full bg-white/95 text-slate-800 flex items-center justify-center overflow-hidden shrink-0">
              {workspace.brand.avatarUrl ? (
                <img
                  src={workspace.brand.avatarUrl}
                  alt={workspace.brand.developerName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-4 h-4 text-emerald-700" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p className="text-xs font-bold truncate">{workspace.brand.developerName}</p>
                {workspace.brand.verifiedBadge && (
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-white/80 truncate">{workspace.brand.tagline}</p>
            </div>
          </div>

          {/* Chat Thread */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5" style={wallpaperStyle}>
            {messages.map((m) => {
              if (m.sender === 'system') {
                return (
                  <div key={m.id} className="flex justify-center">
                    <span className="text-[10px] px-2.5 py-1 rounded-lg bg-amber-100/95 text-amber-900 border border-amber-200 shadow-2xs text-center max-w-[92%]">
                      {m.text}
                    </span>
                  </div>
                );
              }

              const isUser = m.sender === 'user';
              const node = m.node;
              const entity = node
                ? workspace.entities.find((e) => e.id === node.linkedEntityId) || null
                : null;

              const headerText = node
                ? interpolateVariables(node.headerText, workspace, entity)
                : '';
              const subheader = node
                ? interpolateVariables(node.subheader, workspace, entity)
                : '';
              const body = node
                ? interpolateVariables(node.bodyText, workspace, entity)
                : m.text;
              const footer = node
                ? interpolateVariables(node.footerText, workspace, entity)
                : '';
              const mediaUrl = node
                ? interpolateVariables(node.headerMediaUrl, workspace, entity)
                : '';

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl text-[11px] shadow-xs overflow-hidden ${
                      isUser
                        ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-none p-2.5'
                        : 'bg-white text-slate-900 rounded-tl-none border border-stone-200'
                    }`}
                  >
                    {!isUser && node?.headerType === 'image' && mediaUrl && (
                      <img
                        src={mediaUrl}
                        alt={headerText || node.title}
                        className="w-full h-32 object-cover border-b border-stone-100"
                      />
                    )}

                    {!isUser && node?.headerType === 'pdf' && (
                      <div className="m-2 p-2 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-900 truncate">
                            {node.headerMediaName || 'Document.pdf'}
                          </p>
                          <p className="text-[9px] text-rose-700 truncate">PDF Attachment</p>
                        </div>
                      </div>
                    )}

                    <div className={isUser ? '' : 'p-2.5 space-y-1.5'}>
                      {!isUser && node?.headerType === 'text' && headerText && (
                        <p className="font-bold text-slate-900 text-xs">{headerText}</p>
                      )}
                      {!isUser && subheader && (
                        <p className="text-[10px] font-semibold text-emerald-700">{subheader}</p>
                      )}

                      <div className="whitespace-pre-wrap leading-relaxed">{body}</div>

                      {/* Spec Rows */}
                      {!isUser && node && node.specRows.length > 0 && (
                        <div className="mt-1.5 pt-1.5 border-t border-stone-100 space-y-1">
                          {node.specRows.map((sp) => (
                            <div key={sp.id} className="flex justify-between gap-2 text-[10px]">
                              <span className="text-slate-500 font-semibold">{sp.label}</span>
                              <span className="text-slate-900 font-medium text-right">
                                {interpolateVariables(sp.value, workspace, entity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Location Pin Box */}
                      {!isUser && node?.type === 'location_pin' && (
                        <div className="mt-1.5 p-2 rounded-lg bg-blue-50 border border-blue-200 flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <div className="text-[10px]">
                            <p className="font-bold text-slate-900">
                              {node.locationPin.name || node.title}
                            </p>
                            <p className="text-slate-600">{node.locationPin.address}</p>
                          </div>
                        </div>
                      )}

                      {/* External URL CTA */}
                      {!isUser && node?.type === 'external_link' && node.externalUrl && (
                        <a
                          href={node.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{node.externalUrlLabel || node.externalUrl}</span>
                        </a>
                      )}

                      {!isUser && footer && (
                        <p className="text-[10px] text-slate-400 pt-0.5">{footer}</p>
                      )}

                      <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400">
                        <span>{m.timestamp}</span>
                        {isUser && <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />}
                      </div>
                    </div>

                    {/* Stacked Quick-Reply Buttons */}
                    {!isUser && node && node.buttons.length > 0 && (
                      <div className="px-2 pb-2 space-y-1">
                        {node.buttons.slice(0, 3).map((btn) => (
                          <button
                            key={btn.id}
                            type="button"
                            onClick={() =>
                              executeAction(
                                btn.label,
                                btn.actionType,
                                {
                                  targetNodeId: btn.targetNodeId,
                                  externalUrl: btn.externalUrl,
                                  mediaUrl: btn.mediaUrl,
                                  mediaName: btn.mediaName,
                                  webhookEndpoint: btn.webhookEndpoint,
                                  locationData: btn.locationData
                                },
                                node
                              )
                            }
                            style={{ color: workspace.brand.primaryColor || '#059669' }}
                            className={`w-full py-1.5 px-2.5 bg-stone-50 hover:bg-emerald-50 border border-stone-200 font-semibold text-[11px] transition cursor-pointer ${btnRadiusClass}`}
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* List Drawer Open Trigger */}
                    {!isUser && node && node.listSections.length > 0 && (
                      <div className="border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerNode(node);
                            setDrawerSelectedRowId('');
                          }}
                          style={{ color: workspace.brand.primaryColor || '#059669' }}
                          className="w-full py-2 px-3 bg-white hover:bg-emerald-50/70 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <List className="w-3.5 h-3.5" />
                          <span>{node.listButtonText || 'Explore Options'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Input Composer */}
          <div className="p-2 bg-[#f0f2f5] border-t border-stone-200 flex items-center gap-1.5 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
              placeholder='Type trigger (e.g. "hi", "zone")...'
              className="flex-1 text-xs py-1.5 px-3 rounded-full bg-white border border-stone-200 outline-hidden"
            />
            <button
              type="button"
              onClick={handleSendText}
              style={{ backgroundColor: workspace.brand.primaryColor || '#059669' }}
              className="w-8 h-8 rounded-full text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Native WhatsApp Radio-Button List Modal Drawer */}
          {drawerNode && (
            <div className="absolute inset-0 bg-slate-900/50 z-20 flex flex-col justify-end">
              <div className="bg-white rounded-t-2xl max-h-[82%] flex flex-col overflow-hidden shadow-2xl">
                <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">
                    {drawerNode.listButtonText || 'Select Option'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawerNode(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {drawerNode.listSections.map((sec) => (
                    <div key={sec.id} className="space-y-1.5">
                      <p
                        className="text-[10px] font-bold uppercase tracking-wider px-1"
                        style={{ color: workspace.brand.primaryColor || '#059669' }}
                      >
                        {sec.title}
                      </p>
                      <div className="divide-y divide-stone-100 rounded-xl border border-stone-200 overflow-hidden">
                        {sec.rows.map((row) => (
                          <label
                            key={row.id}
                            className="p-2.5 flex items-center justify-between gap-2 bg-white hover:bg-stone-50 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {row.title}
                              </p>
                              {row.description && (
                                <p className="text-[10px] text-slate-500 truncate">
                                  {row.description}
                                </p>
                              )}
                            </div>
                            <input
                              type="radio"
                              name="wa_list_radio"
                              checked={drawerSelectedRowId === row.id}
                              onChange={() => setDrawerSelectedRowId(row.id)}
                              className="shrink-0"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 border-t border-stone-200 bg-stone-50">
                  <button
                    type="button"
                    disabled={!drawerSelectedRowId}
                    onClick={handleDrawerSubmit}
                    style={{ backgroundColor: workspace.brand.primaryColor || '#059669' }}
                    className="w-full py-2 rounded-xl text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Send Selection
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
