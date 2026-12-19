import React, { useRef } from 'react';
import {
  Crown,
  Link2,
  MapPin,
  Plus,
  Tag,
  Trash2,
  Upload
} from 'lucide-react';
import {
  BuilderMode,
  DataFieldDef,
  EntityItem,
  FlowNode,
  FlowNodeType,
  FlowSection,
  SpecRow,
  TriggerRule
} from '../types';
import { uid } from '../starterTemplates';
import ButtonRouteEditor from './ButtonRouteEditor';
import ListSectionEditor from './ListSectionEditor';

interface NodeEditorProps {
  node: FlowNode | null;
  sections: FlowSection[];
  allNodes: FlowNode[];
  entities: EntityItem[];
  dataSchema: DataFieldDef[];
  entryNodeId: string;
  builderMode: BuilderMode;
  onUpdateNode: (nodeId: string, patch: Partial<FlowNode>) => void;
  onSetEntryNode: (nodeId: string) => void;
}

const NODE_TYPE_OPTIONS: { value: FlowNodeType; label: string }[] = [
  { value: 'welcome', label: 'Welcome Menu' },
  { value: 'quick_reply', label: 'Quick-Reply Message' },
  { value: 'list_message', label: 'WhatsApp List Message' },
  { value: 'entity_card', label: 'Entity / Project Card' },
  { value: 'media_pdf', label: 'Media / PDF Card' },
  { value: 'location_pin', label: 'Location Pin Card' },
  { value: 'post_booking', label: 'Post-Booking Template' },
  { value: 'custom_text', label: 'Custom Text Reply' },
  { value: 'external_link', label: 'External Link / Callback' }
];

export default function NodeEditor({
  node,
  sections,
  allNodes,
  entities,
  dataSchema,
  entryNodeId,
  builderMode,
  onUpdateNode,
  onSetEntryNode
}: NodeEditorProps) {
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  if (!node) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-slate-500">
        Select a screen from the Flow Tree to edit its content, buttons, and triggers.
      </div>
    );
  }

  const isEntry = node.id === entryNodeId;

  const insertToken = (tokenKey: string) => {
    const token = `{{${tokenKey}}}`;
    const el = bodyRef.current;
    if (!el) {
      onUpdateNode(node.id, { bodyText: `${node.bodyText} ${token}`.trim() });
      return;
    }
    const start = el.selectionStart ?? node.bodyText.length;
    const end = el.selectionEnd ?? node.bodyText.length;
    const next = node.bodyText.slice(0, start) + token + node.bodyText.slice(end);
    onUpdateNode(node.id, { bodyText: next });
  };

  const addSpecRow = () => {
    const next: SpecRow = { id: uid('sp'), label: 'Label', value: '' };
    onUpdateNode(node.id, { specRows: [...node.specRows, next] });
  };

  const updateSpecRow = (idx: number, patch: Partial<SpecRow>) => {
    const next = [...node.specRows];
    next[idx] = { ...next[idx], ...patch };
    onUpdateNode(node.id, { specRows: next });
  };

  const removeSpecRow = (idx: number) => {
    onUpdateNode(node.id, { specRows: node.specRows.filter((_, i) => i !== idx) });
  };

  const addTriggerRule = () => {
    const next: TriggerRule = {
      id: uid('trg'),
      matchType: 'contains',
      keywords: [],
      adCampaignRefId: '',
      qrParam: ''
    };
    onUpdateNode(node.id, { triggers: [...node.triggers, next] });
  };

  const updateTrigger = (idx: number, patch: Partial<TriggerRule>) => {
    const next = [...node.triggers];
    next[idx] = { ...next[idx], ...patch };
    onUpdateNode(node.id, { triggers: next });
  };

  const removeTrigger = (idx: number) => {
    onUpdateNode(node.id, { triggers: node.triggers.filter((_, i) => i !== idx) });
  };

  const handleHeaderMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateNode(node.id, {
        headerMediaUrl: String(reader.result || ''),
        headerMediaName: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const variableTokens = [
    'developer_name',
    'business_phone',
    ...dataSchema.map((f) => f.key)
  ];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Node Top Header */}
      <div className="p-4 border-b border-stone-100 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex-1 min-w-[180px]">
            <input
              type="text"
              value={node.title}
              onChange={(e) => onUpdateNode(node.id, { title: e.target.value })}
              className="w-full text-sm font-bold text-slate-900 px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden"
              placeholder="Screen / Node Title"
            />
          </div>

          <button
            type="button"
            onClick={() => onSetEntryNode(node.id)}
            disabled={isEntry}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              isEntry
                ? 'bg-amber-50 text-amber-800 border border-amber-300'
                : 'bg-stone-50 hover:bg-amber-50 text-slate-700 border border-stone-200'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>{isEntry ? 'Entry Point Screen' : 'Set as Entry Point'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div>
            <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
              Node / Screen Type
            </label>
            <select
              value={node.type}
              onChange={(e) => onUpdateNode(node.id, { type: e.target.value as FlowNodeType })}
              className="w-full p-2 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            >
              {NODE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
              Move to Section
            </label>
            <select
              value={node.sectionId}
              onChange={(e) => onUpdateNode(node.id, { sectionId: e.target.value })}
              className="w-full p-2 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
              Linked Data Record (&#123;&#123;variables&#125;&#125;)
            </label>
            <select
              value={node.linkedEntityId || ''}
              onChange={(e) => onUpdateNode(node.id, { linkedEntityId: e.target.value })}
              className="w-full p-2 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            >
              <option value="">None (Static / Brand Vars Only)</option>
              {entities.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Structured Content Card */}
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
          <p className="text-xs font-bold text-slate-800">Structured Card Content</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                Header Type
              </label>
              <select
                value={node.headerType}
                onChange={(e) =>
                  onUpdateNode(node.id, {
                    headerType: e.target.value as FlowNode['headerType']
                  })
                }
                className="w-full text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              >
                <option value="none">No Header</option>
                <option value="text">Text Header</option>
                <option value="image">Image Header</option>
                <option value="pdf">PDF Document Attachment</option>
              </select>
            </div>

            {node.headerType === 'text' && (
              <div className="sm:col-span-2">
                <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                  Header Text (max 60 chars)
                </label>
                <input
                  type="text"
                  value={node.headerText}
                  onChange={(e) => onUpdateNode(node.id, { headerText: e.target.value })}
                  placeholder="e.g. {{project_name}} Highlights"
                  className="w-full text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
                />
              </div>
            )}

            {(node.headerType === 'image' || node.headerType === 'pdf') && (
              <div className="sm:col-span-2 flex items-end gap-2">
                <div className="flex-1">
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                    {node.headerType === 'pdf' ? 'PDF File URL' : 'Image URL'}
                  </label>
                  <input
                    type="text"
                    value={node.headerMediaUrl}
                    onChange={(e) => onUpdateNode(node.id, { headerMediaUrl: e.target.value })}
                    placeholder="https://... or {{brochure_url}}"
                    className="w-full text-xs p-2 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
                  />
                </div>
                <label className="px-2.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept={node.headerType === 'pdf' ? '.pdf,application/pdf' : 'image/*'}
                    onChange={handleHeaderMediaUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                Subheader (Optional)
              </label>
              <input
                type="text"
                value={node.subheader}
                onChange={(e) => onUpdateNode(node.id, { subheader: e.target.value })}
                placeholder="e.g. {{zone}}"
                className="w-full text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                Footer Text (Optional)
              </label>
              <input
                type="text"
                value={node.footerText}
                onChange={(e) => onUpdateNode(node.id, { footerText: e.target.value })}
                placeholder="e.g. RERA: {{rera_id}}"
                className="w-full text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              />
            </div>
          </div>

          {/* Body Text + {{variable}} Autocomplete Chips */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-700">Message Body Text</label>
              <span className="text-[10px] text-slate-400 font-mono">
                {node.bodyText.length}/1024 chars
              </span>
            </div>
            <textarea
              ref={bodyRef}
              rows={4}
              value={node.bodyText}
              onChange={(e) => onUpdateNode(node.id, { bodyText: e.target.value })}
              className="w-full text-xs p-2.5 rounded-xl bg-white border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500 leading-relaxed"
              placeholder="Write deterministic message text. Click variable chips below to insert dynamic fields..."
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-semibold text-slate-500">Insert Variable:</span>
              {variableTokens.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => insertToken(key)}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
                >
                  {`{{${key}}}`}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Spec Key-Value Rows */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">
                Card Spec Rows ({node.specRows.length})
              </span>
              <button
                type="button"
                onClick={addSpecRow}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-stone-300 text-[11px] font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>+ Add Spec Row</span>
              </button>
            </div>
            {node.specRows.map((sp, sIdx) => (
              <div key={sp.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={sp.label}
                  onChange={(e) => updateSpecRow(sIdx, { label: e.target.value })}
                  placeholder="Field Label"
                  className="w-1/3 text-xs p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden font-semibold"
                />
                <input
                  type="text"
                  value={sp.value}
                  onChange={(e) => updateSpecRow(sIdx, { value: e.target.value })}
                  placeholder="Value or {{variable}}"
                  className="flex-1 text-xs p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => removeSpecRow(sIdx)}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Location Pin / External Link Specialized Fields */}
        {node.type === 'location_pin' && (
          <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200 space-y-2">
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>Location Pin Coordinates</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={node.locationPin.name}
                onChange={(e) =>
                  onUpdateNode(node.id, {
                    locationPin: { ...node.locationPin, name: e.target.value }
                  })
                }
                placeholder="Place Name"
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              />
              <input
                type="text"
                value={node.locationPin.address}
                onChange={(e) =>
                  onUpdateNode(node.id, {
                    locationPin: { ...node.locationPin, address: e.target.value }
                  })
                }
                placeholder="Full Street Address"
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              />
              <input
                type="text"
                value={node.locationPin.latitude}
                onChange={(e) =>
                  onUpdateNode(node.id, {
                    locationPin: { ...node.locationPin, latitude: e.target.value }
                  })
                }
                placeholder="Latitude (e.g. 18.5204)"
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
              />
              <input
                type="text"
                value={node.locationPin.longitude}
                onChange={(e) =>
                  onUpdateNode(node.id, {
                    locationPin: { ...node.locationPin, longitude: e.target.value }
                  })
                }
                placeholder="Longitude (e.g. 73.8567)"
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
              />
            </div>
          </div>
        )}

        {node.type === 'external_link' && (
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>External Link / Callback Destination</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={node.externalUrlLabel}
                onChange={(e) => onUpdateNode(node.id, { externalUrlLabel: e.target.value })}
                placeholder="Button / Link Title"
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 outline-hidden"
              />
              <input
                type="url"
                value={node.externalUrl}
                onChange={(e) => onUpdateNode(node.id, { externalUrl: e.target.value })}
                placeholder="https://..."
                className="text-xs p-2 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
              />
            </div>
          </div>
        )}

        {/* Quick-Reply Buttons Editor */}
        <ButtonRouteEditor
          buttons={node.buttons}
          allNodes={allNodes}
          builderMode={builderMode}
          onChange={(nextButtons) => onUpdateNode(node.id, { buttons: nextButtons })}
        />

        {/* WhatsApp List Sections Editor */}
        {(node.type === 'list_message' || node.listSections.length > 0) && (
          <ListSectionEditor
            listButtonText={node.listButtonText}
            listSections={node.listSections}
            allNodes={allNodes}
            builderMode={builderMode}
            onChangeButtonText={(val) => onUpdateNode(node.id, { listButtonText: val })}
            onChangeSections={(nextSecs) => onUpdateNode(node.id, { listSections: nextSecs })}
          />
        )}

        {/* Deterministic Trigger Rules */}
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-600" />
              <span>Deterministic Triggers ({node.triggers.length})</span>
            </span>
            <button
              type="button"
              onClick={addTriggerRule}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>Add Trigger</span>
            </button>
          </div>

          {node.triggers.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              No keyword/Ad/QR triggers attached. Reached via button/row routing or Entry Point.
            </p>
          ) : (
            <div className="space-y-2">
              {node.triggers.map((trg, tIdx) => (
                <div
                  key={trg.id}
                  className="p-2.5 rounded-lg bg-white border border-stone-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={trg.matchType}
                      onChange={(e) =>
                        updateTrigger(tIdx, {
                          matchType: e.target.value as TriggerRule['matchType']
                        })
                      }
                      className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                    >
                      <option value="exact">Exact Match</option>
                      <option value="contains">Contains Keyword</option>
                      {builderMode === 'advanced' && <option value="regex">Regex Pattern</option>}
                    </select>
                    <input
                      type="text"
                      value={trg.keywords.join(', ')}
                      onChange={(e) =>
                        updateTrigger(tIdx, {
                          keywords: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                        })
                      }
                      placeholder="Keywords (comma separated): hi, menu, brochure"
                      className="flex-1 min-w-[160px] text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => removeTrigger(tIdx)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={trg.adCampaignRefId || ''}
                      onChange={(e) => updateTrigger(tIdx, { adCampaignRefId: e.target.value })}
                      placeholder="Ad Campaign Ref ID (optional)"
                      className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                    />
                    <input
                      type="text"
                      value={trg.qrParam || ''}
                      onChange={(e) => updateTrigger(tIdx, { qrParam: e.target.value })}
                      placeholder="QR Code Parameter (optional)"
                      className="text-xs p-1.5 rounded-lg bg-stone-50 border border-stone-200 font-mono outline-hidden"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Advanced Mode: Node ID & Webhook Mapping */}
        {builderMode === 'advanced' && (
          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400">Advanced Schema Inspector</span>
              <span className="font-mono text-[10px] text-slate-400">Node ID: {node.id}</span>
            </div>
            <label className="text-[10px] text-slate-400 block">
              Webhook Payload Mapping (Optional JSON)
            </label>
            <textarea
              rows={2}
              value={node.webhookPayloadMap || ''}
              onChange={(e) => onUpdateNode(node.id, { webhookPayloadMap: e.target.value })}
              placeholder='{"crm_stage": "front_door", "screen": "{{project_name}}"}'
              className="w-full text-[11px] p-2 rounded-lg bg-slate-800 border border-slate-700 font-mono text-emerald-200 outline-hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
}
