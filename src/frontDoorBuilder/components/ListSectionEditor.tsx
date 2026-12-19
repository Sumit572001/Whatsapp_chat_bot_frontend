import React from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ListChecks,
  Plus,
  Trash2
} from 'lucide-react';
import {
  BuilderMode,
  ButtonActionType,
  FlowNode,
  ListRow,
  ListSection
} from '../types';
import { uid } from '../starterTemplates';

interface ListSectionEditorProps {
  listButtonText: string;
  listSections: ListSection[];
  allNodes: FlowNode[];
  builderMode: BuilderMode;
  onChangeButtonText: (val: string) => void;
  onChangeSections: (next: ListSection[]) => void;
}

export default function ListSectionEditor({
  listButtonText,
  listSections,
  allNodes,
  builderMode,
  onChangeButtonText,
  onChangeSections
}: ListSectionEditorProps) {
  const totalRows = listSections.reduce((acc, s) => acc + s.rows.length, 0);
  const overRowLimit = totalRows > 10;

  const handleAddSection = () => {
    const nextSec: ListSection = {
      id: uid('lsec'),
      title: `Section ${listSections.length + 1}`,
      rows: []
    };
    onChangeSections([...listSections, nextSec]);
  };

  const updateSectionTitle = (secIdx: number, title: string) => {
    const next = [...listSections];
    next[secIdx] = { ...next[secIdx], title };
    onChangeSections(next);
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= listSections.length) return;
    const next = [...listSections];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChangeSections(next);
  };

  const removeSection = (secIdx: number) => {
    onChangeSections(listSections.filter((_, i) => i !== secIdx));
  };

  const handleAddRow = (secIdx: number) => {
    const next = [...listSections];
    const row: ListRow = {
      id: uid('row'),
      title: `Row ${totalRows + 1}`,
      description: '',
      payloadId: `row_${totalRows + 1}`,
      actionType: 'route_node',
      targetNodeId: allNodes[0]?.id || ''
    };
    next[secIdx] = { ...next[secIdx], rows: [...next[secIdx].rows, row] };
    onChangeSections(next);
  };

  const updateRow = (secIdx: number, rowIdx: number, patch: Partial<ListRow>) => {
    const next = [...listSections];
    const rows = [...next[secIdx].rows];
    rows[rowIdx] = { ...rows[rowIdx], ...patch };
    next[secIdx] = { ...next[secIdx], rows };
    onChangeSections(next);
  };

  const moveRow = (secIdx: number, rowIdx: number, dir: -1 | 1) => {
    const target = rowIdx + dir;
    const rows = [...listSections[secIdx].rows];
    if (target < 0 || target >= rows.length) return;
    [rows[rowIdx], rows[target]] = [rows[target], rows[rowIdx]];
    const next = [...listSections];
    next[secIdx] = { ...next[secIdx], rows };
    onChangeSections(next);
  };

  const removeRow = (secIdx: number, rowIdx: number) => {
    const next = [...listSections];
    next[secIdx] = {
      ...next[secIdx],
      rows: next[secIdx].rows.filter((_, i) => i !== rowIdx)
    };
    onChangeSections(next);
  };

  return (
    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-slate-800">
            WhatsApp Interactive List Sections
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddSection}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3 h-3" />
          <span>+ Add List Section</span>
        </button>
      </div>

      {/* Trigger CTA & XX/10 Compliance Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-stone-200">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-600">
            Drawer Open Button Label ({listButtonText.length}/20)
          </label>
          <input
            type="text"
            maxLength={20}
            value={listButtonText}
            onChange={(e) => onChangeButtonText(e.target.value)}
            placeholder="Explore Options"
            className="w-full text-xs p-2 rounded-lg bg-stone-50 border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className={overRowLimit ? 'text-red-700' : 'text-slate-600'}>
              Total Rows Compliance Bar
            </span>
            <span className={`font-mono font-bold ${overRowLimit ? 'text-red-600' : 'text-emerald-700'}`}>
              {totalRows}/10 rows
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
            <div
              className={`h-full transition-all ${
                overRowLimit ? 'bg-red-500' : totalRows >= 9 ? 'bg-amber-500' : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.min(100, (totalRows / 10) * 100)}%` }}
            />
          </div>
          {overRowLimit && (
            <p className="text-[10px] text-red-600 flex items-center gap-1 font-semibold">
              <AlertCircle className="w-3 h-3" />
              WhatsApp allows a maximum of 10 total rows across all sections.
            </p>
          )}
        </div>
      </div>

      {/* Sections */}
      {listSections.length === 0 ? (
        <div className="text-center py-4 bg-white rounded-xl border border-dashed border-stone-300 text-xs text-slate-500">
          No list sections yet. Click <b>+ Add List Section</b> above to create custom grouped rows.
        </div>
      ) : (
        <div className="space-y-3">
          {listSections.map((sec, sIdx) => (
            <div key={sec.id} className="bg-white rounded-xl border border-stone-200 p-3 space-y-2.5">
              <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Sec {sIdx + 1}
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={sec.title}
                  onChange={(e) => updateSectionTitle(sIdx, e.target.value)}
                  className="flex-1 text-xs font-bold text-slate-900 px-2 py-1 rounded-lg bg-stone-50 border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
                  placeholder="Section Header (max 24 chars)"
                />
                <span className="text-[10px] text-slate-400 font-mono">{sec.title.length}/24</span>
                <button
                  type="button"
                  onClick={() => moveSection(sIdx, -1)}
                  disabled={sIdx === 0}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sIdx, 1)}
                  disabled={sIdx === listSections.length - 1}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAddRow(sIdx)}
                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-200 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Row</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeSection(sIdx)}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {sec.rows.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-2">
                  No rows in this section. Click <b>+ Add Row</b>.
                </p>
              ) : (
                <div className="space-y-2">
                  {sec.rows.map((row, rIdx) => {
                    const titleTooLong = row.title.length > 24;
                    const descTooLong = (row.description || '').length > 72;
                    return (
                      <div
                        key={row.id}
                        className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-2"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="relative">
                            <input
                              type="text"
                              value={row.title}
                              onChange={(e) => updateRow(sIdx, rIdx, { title: e.target.value })}
                              placeholder="Row Title (max 24 chars)"
                              className={`w-full text-xs p-1.5 pr-11 rounded-lg border outline-hidden font-semibold ${
                                titleTooLong
                                  ? 'bg-red-50 border-red-400 text-red-900'
                                  : 'bg-white border-stone-200'
                              }`}
                            />
                            <span
                              className={`absolute right-2 top-1.5 text-[10px] font-mono ${
                                titleTooLong ? 'text-red-600 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {row.title.length}/24
                            </span>
                          </div>

                          <div className="relative">
                            <input
                              type="text"
                              value={row.description}
                              onChange={(e) =>
                                updateRow(sIdx, rIdx, { description: e.target.value })
                              }
                              placeholder="Row Description (optional, max 72 chars)"
                              className={`w-full text-xs p-1.5 pr-11 rounded-lg border outline-hidden ${
                                descTooLong
                                  ? 'bg-red-50 border-red-400 text-red-900'
                                  : 'bg-white border-stone-200'
                              }`}
                            />
                            <span
                              className={`absolute right-2 top-1.5 text-[10px] font-mono ${
                                descTooLong ? 'text-red-600 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {(row.description || '').length}/72
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={row.actionType}
                            onChange={(e) =>
                              updateRow(sIdx, rIdx, {
                                actionType: e.target.value as ButtonActionType
                              })
                            }
                            className="text-xs p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden"
                          >
                            <option value="route_node">Route to Node</option>
                            <option value="external_url">External URL</option>
                            <option value="human_handover">Handover Agent</option>
                            <option value="end_flow">End Flow</option>
                          </select>

                          {row.actionType === 'route_node' && (
                            <select
                              value={row.targetNodeId || ''}
                              onChange={(e) =>
                                updateRow(sIdx, rIdx, { targetNodeId: e.target.value })
                              }
                              className="flex-1 min-w-[160px] text-xs p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden"
                            >
                              <option value="">-- Select Target Screen --</option>
                              {allNodes.map((n) => (
                                <option key={n.id} value={n.id}>
                                  {n.title} ({n.id})
                                </option>
                              ))}
                            </select>
                          )}

                          {row.actionType === 'external_url' && (
                            <input
                              type="url"
                              value={row.externalUrl || ''}
                              onChange={(e) =>
                                updateRow(sIdx, rIdx, { externalUrl: e.target.value })
                              }
                              placeholder="https://..."
                              className="flex-1 min-w-[160px] text-xs p-1.5 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
                            />
                          )}

                          {builderMode === 'advanced' && (
                            <input
                              type="text"
                              value={row.payloadId}
                              onChange={(e) =>
                                updateRow(sIdx, rIdx, { payloadId: e.target.value })
                              }
                              placeholder="Row Payload ID"
                              className="w-36 text-xs p-1.5 rounded-lg bg-white border border-stone-200 font-mono outline-hidden"
                            />
                          )}

                          <div className="flex items-center gap-0.5 ml-auto">
                            <button
                              type="button"
                              onClick={() => moveRow(sIdx, rIdx, -1)}
                              disabled={rIdx === 0}
                              className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveRow(sIdx, rIdx, 1)}
                              disabled={rIdx === sec.rows.length - 1}
                              className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeRow(sIdx, rIdx)}
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
