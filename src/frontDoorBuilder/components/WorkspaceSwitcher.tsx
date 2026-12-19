import React, { useState } from 'react';
import {
  Copy,
  Edit3,
  Layers,
  Plus,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Check,
  X
} from 'lucide-react';
import { BuilderMode, BuilderTabId, WorkspaceConfig } from '../types';

interface WorkspaceSwitcherProps {
  workspaces: WorkspaceConfig[];
  activeWorkspace: WorkspaceConfig;
  activeTab: BuilderTabId;
  builderMode: BuilderMode;
  canUndo: boolean;
  canRedo: boolean;
  errorCount: number;
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: (template: 'blank' | 'nyati_10', name: string) => void;
  onDuplicateWorkspace: () => void;
  onRenameWorkspace: (name: string) => void;
  onDeleteWorkspace: (id: string) => void;
  onChangeTab: (tab: BuilderTabId) => void;
  onChangeMode: (mode: BuilderMode) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const TABS: { id: BuilderTabId; label: string }[] = [
  { id: 'flow', label: '1. Flow Builder' },
  { id: 'data', label: '2. Data & Templates' },
  { id: 'brand', label: '3. Brand & Dashboard' },
  { id: 'publish', label: '4. Publish & API Export' }
];

export default function WorkspaceSwitcher({
  workspaces,
  activeWorkspace,
  activeTab,
  builderMode,
  canUndo,
  canRedo,
  errorCount,
  onSelectWorkspace,
  onCreateWorkspace,
  onDuplicateWorkspace,
  onRenameWorkspace,
  onDeleteWorkspace,
  onChangeTab,
  onChangeMode,
  onUndo,
  onRedo
}: WorkspaceSwitcherProps) {
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(activeWorkspace.name);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsTemplate, setNewWsTemplate] = useState<'blank' | 'nyati_10'>('blank');

  const commitRename = () => {
    const clean = draftName.trim();
    if (clean) onRenameWorkspace(clean);
    setRenaming(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      newWsName.trim() ||
      (newWsTemplate === 'nyati_10' ? 'Nyati Pune Clone' : 'Custom Developer Workspace');
    onCreateWorkspace(newWsTemplate, label);
    setNewWsName('');
    setShowNewModal(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-4 space-y-3">
      {/* Top Toolbar: Workspace Selector + Undo/Redo + Role Mode */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-xs shrink-0"
            style={{ backgroundColor: activeWorkspace.brand.primaryColor || '#059669' }}
          >
            <Layers className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {renaming ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setRenaming(false);
                  }}
                  autoFocus
                  className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-emerald-400 bg-white outline-hidden"
                />
                <button
                  type="button"
                  onClick={commitRename}
                  className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  title="Save workspace name"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenaming(false)}
                  className="p-1.5 rounded-lg bg-stone-100 text-slate-600 hover:bg-stone-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <>
                <select
                  value={activeWorkspace.id}
                  onChange={(e) => onSelectWorkspace(e.target.value)}
                  className="text-xs font-bold text-slate-900 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                >
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>
                      {ws.name} ({ws.nodes.length} screens)
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setDraftName(activeWorkspace.name);
                    setRenaming(true);
                  }}
                  className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-600 cursor-pointer"
                  title="Rename current workspace"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onDuplicateWorkspace}
                  className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-600 cursor-pointer"
                  title="Duplicate workspace"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {workspaces.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete workspace "${activeWorkspace.name}"?`)) {
                        onDeleteWorkspace(activeWorkspace.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-stone-50 hover:bg-red-50 border border-stone-200 text-slate-500 hover:text-red-600 cursor-pointer"
                    title="Delete workspace"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Workspace</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Controls: Undo/Redo + Simple/Advanced Mode */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-stone-100 rounded-xl p-0.5 border border-stone-200">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-40 flex items-center gap-1 cursor-pointer transition"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-40 flex items-center gap-1 cursor-pointer transition"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
          </div>

          <div className="flex items-center bg-stone-100 rounded-xl p-0.5 border border-stone-200">
            <button
              type="button"
              onClick={() => onChangeMode('simple')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                builderMode === 'simple'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simple Mode</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('advanced')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                builderMode === 'advanced'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Advanced Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4-Tab Modular Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-stone-50 text-slate-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                <span>{t.label}</span>
                {t.id === 'publish' && errorCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-red-500 text-white">
                    {errorCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500">
          Active Brand: <b className="text-slate-800">{activeWorkspace.brand.developerName}</b> • Draft v
          {activeWorkspace.publishedVersion}
        </p>
      </div>

      {/* New Workspace Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-stone-200 shadow-xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Create New Developer Workspace</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Workspace Name</label>
              <input
                type="text"
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                placeholder="e.g. Workspace C — Lodha Commercial"
                className="w-full text-xs p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Starter Template</label>
              <div className="grid grid-cols-1 gap-2">
                <label
                  className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 ${
                    newWsTemplate === 'blank'
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="wsTpl"
                    checked={newWsTemplate === 'blank'}
                    onChange={() => setNewWsTemplate('blank')}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Blank Developer Workspace</p>
                    <p className="text-[11px] text-slate-500">
                      Clean slate with 1 Welcome Menu node and reusable starter schema fields.
                    </p>
                  </div>
                </label>

                <label
                  className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 ${
                    newWsTemplate === 'nyati_10'
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="wsTpl"
                    checked={newWsTemplate === 'nyati_10'}
                    onChange={() => setNewWsTemplate('nyati_10')}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Nyati Group Pune (10 Projects)</p>
                    <p className="text-[11px] text-slate-500">
                      Full 4-zone + 3-budget flow, 10 Pune project cards, and 2 post-booking templates.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 text-slate-700 hover:bg-stone-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
              >
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
