import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  GripVertical,
  MousePointerClick,
  Plus,
  Trash2
} from 'lucide-react';
import { BuilderMode, ButtonActionType, ButtonRoute, FlowNode } from '../types';
import { uid } from '../starterTemplates';

interface ButtonRouteEditorProps {
  buttons: ButtonRoute[];
  allNodes: FlowNode[];
  builderMode: BuilderMode;
  onChange: (next: ButtonRoute[]) => void;
}

const ACTION_OPTIONS: { value: ButtonActionType; label: string }[] = [
  { value: 'route_node', label: 'Route to Node / Screen' },
  { value: 'send_media', label: 'Send PDF / Media' },
  { value: 'external_url', label: 'Open External URL' },
  { value: 'location_pin', label: 'Send Location Pin' },
  { value: 'human_handover', label: 'Handover to Human Agent' },
  { value: 'trigger_webhook', label: 'Trigger Webhook' },
  { value: 'end_flow', label: 'End Flow' }
];

export default function ButtonRouteEditor({
  buttons,
  allNodes,
  builderMode,
  onChange
}: ButtonRouteEditorProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const handleAdd = () => {
    if (buttons.length >= 3) return;
    const nextBtn: ButtonRoute = {
      id: uid('btn'),
      label: `Option ${buttons.length + 1}`,
      payloadId: `btn_${buttons.length + 1}`,
      actionType: 'route_node',
      targetNodeId: allNodes[0]?.id || ''
    };
    onChange([...buttons, nextBtn]);
  };

  const updateAt = (idx: number, patch: Partial<ButtonRoute>) => {
    const next = [...buttons];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const moveAt = (from: number, to: number) => {
    if (to < 0 || to >= buttons.length || from === to) return;
    const next = [...buttons];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const removeAt = (idx: number) => {
    onChange(buttons.filter((_, i) => i !== idx));
  };

  return (
    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-xs font-bold text-slate-800">
            Quick-Reply Buttons ({buttons.length}/3)
          </span>
          <span className="text-[10px] text-slate-400">WhatsApp limit: 0–3, max 20 chars each</span>
        </div>

        {buttons.length < 3 && (
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add Button</span>
          </button>
        )}
      </div>

      {buttons.length === 0 ? (
        <div className="text-center py-3 bg-white rounded-xl border border-dashed border-stone-300 text-[11px] text-slate-500">
          No quick-reply buttons on this screen.
        </div>
      ) : (
        <div className="space-y-2">
          {buttons.map((btn, idx) => {
            const tooLong = btn.label.length > 20;
            return (
              <div
                key={btn.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null) moveAt(dragIdx, idx);
                  setDragIdx(null);
                }}
                className={`p-2.5 rounded-xl bg-white border space-y-2 ${
                  tooLong ? 'border-red-400 ring-1 ring-red-200' : 'border-stone-200'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <GripVertical className="w-3.5 h-3.5 text-slate-300 cursor-grab shrink-0" />
                  <span className="text-[10px] font-bold bg-stone-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">
                    #{idx + 1}
                  </span>

                  <div className="flex-1 min-w-[160px] relative">
                    <input
                      type="text"
                      value={btn.label}
                      onChange={(e) => updateAt(idx, { label: e.target.value })}
                      className={`w-full text-xs p-1.5 pr-12 rounded-lg border outline-hidden font-semibold ${
                        tooLong
                          ? 'bg-red-50 border-red-400 text-red-900'
                          : 'bg-stone-50 border-stone-200 focus:bg-white focus:ring-1 focus:ring-emerald-500'
                      }`}
                      placeholder="Button label (max 20 chars)"
                    />
                    <span
                      className={`absolute right-2 top-1.5 text-[10px] font-mono ${
                        tooLong
                          ? 'text-red-600 font-bold'
                          : btn.label.length >= 18
                          ? 'text-amber-600 font-bold'
                          : 'text-slate-400'
                      }`}
                    >
                      {btn.label.length}/20
                    </span>
                  </div>

                  <select
                    value={btn.actionType}
                    onChange={(e) =>
                      updateAt(idx, { actionType: e.target.value as ButtonActionType })
                    }
                    className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 text-slate-700 outline-hidden"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveAt(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveAt(idx, idx + 1)}
                      disabled={idx === buttons.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAt(idx)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {tooLong && (
                  <div className="flex items-center justify-between text-[11px] text-red-700 bg-red-50 px-2.5 py-1 rounded-lg border border-red-200">
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Hard block: WhatsApp rejects labels longer than 20 characters.
                    </span>
                    <button
                      type="button"
                      onClick={() => updateAt(idx, { label: btn.label.slice(0, 20) })}
                      className="font-bold underline cursor-pointer"
                    >
                      Trim to 20
                    </button>
                  </div>
                )}

                {/* Conditional Target Destination Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {btn.actionType === 'route_node' && (
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                        Target Screen / Node
                      </label>
                      <select
                        value={btn.targetNodeId || ''}
                        onChange={(e) => updateAt(idx, { targetNodeId: e.target.value })}
                        className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                      >
                        <option value="">-- Select Target Screen --</option>
                        {allNodes.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.title} ({n.id})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {btn.actionType === 'send_media' && (
                    <>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                          PDF / Media URL (supports &#123;&#123;brochure_url&#125;&#125;)
                        </label>
                        <input
                          type="text"
                          value={btn.mediaUrl || ''}
                          onChange={(e) => updateAt(idx, { mediaUrl: e.target.value })}
                          placeholder="https://... or {{brochure_url}}"
                          className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                          Attachment Filename
                        </label>
                        <input
                          type="text"
                          value={btn.mediaName || ''}
                          onChange={(e) => updateAt(idx, { mediaName: e.target.value })}
                          placeholder="Brochure.pdf"
                          className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                        />
                      </div>
                    </>
                  )}

                  {btn.actionType === 'external_url' && (
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                        External URL
                      </label>
                      <input
                        type="url"
                        value={btn.externalUrl || ''}
                        onChange={(e) => updateAt(idx, { externalUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                      />
                    </div>
                  )}

                  {btn.actionType === 'location_pin' && (
                    <>
                      <input
                        type="text"
                        value={btn.locationData?.name || ''}
                        onChange={(e) =>
                          updateAt(idx, {
                            locationData: {
                              name: e.target.value,
                              address: btn.locationData?.address || '',
                              latitude: btn.locationData?.latitude || '',
                              longitude: btn.locationData?.longitude || ''
                            }
                          })
                        }
                        placeholder="Pin Name (e.g. Site Office)"
                        className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                      />
                      <input
                        type="text"
                        value={btn.locationData?.address || ''}
                        onChange={(e) =>
                          updateAt(idx, {
                            locationData: {
                              name: btn.locationData?.name || '',
                              address: e.target.value,
                              latitude: btn.locationData?.latitude || '',
                              longitude: btn.locationData?.longitude || ''
                            }
                          })
                        }
                        placeholder="Full Address"
                        className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                      />
                    </>
                  )}

                  {btn.actionType === 'trigger_webhook' && (
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                        Webhook Callback Endpoint
                      </label>
                      <input
                        type="text"
                        value={btn.webhookEndpoint || ''}
                        onChange={(e) => updateAt(idx, { webhookEndpoint: e.target.value })}
                        placeholder="https://api.yourdomain.com/hooks/whatsapp"
                        className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                      />
                    </div>
                  )}

                  {builderMode === 'advanced' && (
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                        Button ID / Webhook Payload Key
                      </label>
                      <input
                        type="text"
                        value={btn.payloadId}
                        onChange={(e) => updateAt(idx, { payloadId: e.target.value })}
                        className="w-full text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
