import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Crown,
  FolderPlus,
  GripVertical,
  Plus,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { FlowNode, FlowSection, ValidationIssue } from '../types';

interface FlowTreeSidebarProps {
  sections: FlowSection[];
  nodes: FlowNode[];
  selectedNodeId: string;
  entryNodeId: string;
  issues: ValidationIssue[];
  onSelectNode: (nodeId: string) => void;
  onAddSection: (name: string) => void;
  onRenameSection: (sectionId: string, name: string) => void;
  onUpdateSectionColor: (sectionId: string, color: string) => void;
  onToggleCollapse: (sectionId: string) => void;
  onDuplicateSection: (sectionId: string) => void;
  onMoveSection: (sectionId: string, direction: -1 | 1) => void;
  onReorderSectionsDrag: (sourceId: string, targetId: string) => void;
  onDeleteSection: (sectionId: string, reassignSectionId: string | null) => void;
  onAddNode: (sectionId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onMoveNodeToSection: (nodeId: string, targetSectionId: string) => void;
}

const SECTION_COLORS = ['#059669', '#0284c7', '#7c3aed', '#d97706', '#e11d48', '#475569'];

export default function FlowTreeSidebar({
  sections,
  nodes,
  selectedNodeId,
  entryNodeId,
  issues,
  onSelectNode,
  onAddSection,
  onRenameSection,
  onUpdateSectionColor,
  onToggleCollapse,
  onDuplicateSection,
  onMoveSection,
  onReorderSectionsDrag,
  onDeleteSection,
  onAddNode,
  onDuplicateNode,
  onDeleteNode,
  onMoveNodeToSection
}: FlowTreeSidebarProps) {
  const [search, setSearch] = useState('');
  const [newSectionName, setNewSectionName] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionName, setEditingSectionName] = useState('');
  const [dragSectionId, setDragSectionId] = useState<string | null>(null);
  const [dragNodeId, setDragNodeId] = useState<string | null>(null);
  const [deleteTargetSection, setDeleteTargetSection] = useState<FlowSection | null>(null);
  const [reassignSectionId, setReassignSectionId] = useState<string>('');

  const issueNodeIds = useMemo(
    () => new Set(issues.filter((i) => i.severity === 'error' && i.nodeId).map((i) => i.nodeId as string)),
    [issues]
  );

  const sortedSections = useMemo(
    () => [...sections].sort((a, b) => a.order - b.order),
    [sections]
  );

  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newSectionName.trim() || `Section ${sections.length + 1}`;
    onAddSection(label);
    setNewSectionName('');
    setShowAddSection(false);
  };

  const openDeleteSectionModal = (sec: FlowSection) => {
    const childCount = nodes.filter((n) => n.sectionId === sec.id).length;
    const otherSections = sortedSections.filter((s) => s.id !== sec.id);
    if (childCount === 0) {
      if (window.confirm(`Delete empty section "${sec.name}"?`)) {
        onDeleteSection(sec.id, null);
      }
      return;
    }
    setDeleteTargetSection(sec);
    setReassignSectionId(otherSections[0]?.id || '__DELETE__');
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-stone-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Flow Tree</h3>
          <button
            type="button"
            onClick={() => setShowAddSection(!showAddSection)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer transition"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>+ New Section</span>
          </button>
        </div>

        {showAddSection && (
          <form onSubmit={handleCreateSection} className="flex gap-1.5">
            <input
              type="text"
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              placeholder="Section / Folder name..."
              autoFocus
              className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Add
            </button>
          </form>
        )}

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search screens or IDs..."
            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Section & Node Tree */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {sortedSections.map((sec, secIdx) => {
          const secNodes = nodes
            .filter((n) => n.sectionId === sec.id)
            .filter((n) => {
              if (!search.trim()) return true;
              const q = search.toLowerCase();
              return (
                n.title.toLowerCase().includes(q) ||
                n.id.toLowerCase().includes(q) ||
                n.type.toLowerCase().includes(q)
              );
            })
            .sort((a, b) => a.order - b.order);

          return (
            <div
              key={sec.id}
              draggable
              onDragStart={() => setDragSectionId(sec.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragNodeId) {
                  onMoveNodeToSection(dragNodeId, sec.id);
                  setDragNodeId(null);
                } else if (dragSectionId && dragSectionId !== sec.id) {
                  onReorderSectionsDrag(dragSectionId, sec.id);
                }
                setDragSectionId(null);
              }}
              className="rounded-xl border border-stone-200 bg-stone-50/70 overflow-hidden"
            >
              {/* Section Header */}
              <div className="px-2.5 py-2 flex items-center justify-between gap-1 bg-white border-b border-stone-100">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <GripVertical className="w-3 h-3 text-slate-300 shrink-0 cursor-grab" />
                  <button
                    type="button"
                    onClick={() => onToggleCollapse(sec.id)}
                    className="text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                  >
                    {sec.collapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: sec.color }}
                  />
                  {editingSectionId === sec.id ? (
                    <input
                      type="text"
                      value={editingSectionName}
                      onChange={(e) => setEditingSectionName(e.target.value)}
                      onBlur={() => {
                        if (editingSectionName.trim()) {
                          onRenameSection(sec.id, editingSectionName.trim());
                        }
                        setEditingSectionId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (editingSectionName.trim()) {
                            onRenameSection(sec.id, editingSectionName.trim());
                          }
                          setEditingSectionId(null);
                        }
                      }}
                      autoFocus
                      className="text-xs font-bold px-1.5 py-0.5 border border-emerald-400 rounded bg-white w-full outline-hidden"
                    />
                  ) : (
                    <button
                      type="button"
                      onDoubleClick={() => {
                        setEditingSectionId(sec.id);
                        setEditingSectionName(sec.name);
                      }}
                      onClick={() => onToggleCollapse(sec.id)}
                      className="text-xs font-bold text-slate-800 truncate text-left cursor-pointer"
                      title="Double-click to rename"
                    >
                      {sec.name} ({secNodes.length})
                    </button>
                  )}
                </div>

                {/* Section Controls */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <select
                    value={sec.color}
                    onChange={(e) => onUpdateSectionColor(sec.id, e.target.value)}
                    className="w-4 h-4 rounded-full cursor-pointer border-0 bg-transparent text-[9px]"
                    title="Section color tag"
                    style={{ backgroundColor: sec.color, color: 'transparent' }}
                  >
                    {SECTION_COLORS.map((c) => (
                      <option key={c} value={c} style={{ backgroundColor: c, color: '#fff' }}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onMoveSection(sec.id, -1)}
                    disabled={secIdx === 0}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    title="Move Section Up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSection(sec.id, 1)}
                    disabled={secIdx === sortedSections.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    title="Move Section Down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSection(sec.id)}
                    className="p-1 text-slate-400 hover:text-emerald-700 cursor-pointer"
                    title="Duplicate Section"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddNode(sec.id)}
                    className="p-1 text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                    title="Add Node in this Section"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  {sortedSections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => openDeleteSectionModal(sec)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Delete Section"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Nodes List */}
              {!sec.collapsed && (
                <div className="p-1.5 space-y-1">
                  {secNodes.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddNode(sec.id)}
                      className="w-full py-2 text-[11px] text-slate-500 hover:text-emerald-700 border border-dashed border-stone-300 rounded-lg bg-white cursor-pointer"
                    >
                      + New Node in {sec.name}
                    </button>
                  ) : (
                    secNodes.map((node) => {
                      const isSelected = node.id === selectedNodeId;
                      const isEntry = node.id === entryNodeId;
                      const hasError = issueNodeIds.has(node.id);
                      return (
                        <div
                          key={node.id}
                          draggable
                          onDragStart={(e) => {
                            e.stopPropagation();
                            setDragNodeId(node.id);
                          }}
                          onClick={() => onSelectNode(node.id)}
                          className={`group px-2.5 py-2 rounded-lg border cursor-pointer transition flex items-center justify-between gap-1.5 ${
                            isSelected
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                              : 'bg-white border-stone-200 hover:border-emerald-300 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              {isEntry && (
                                <Crown
                                  className="w-3 h-3 text-amber-500 shrink-0"
                                  title="Entry Point Node"
                                />
                              )}
                              <span className="text-xs font-semibold truncate">{node.title}</span>
                              {hasError && (
                                <span
                                  className="w-2 h-2 rounded-full bg-red-500 shrink-0"
                                  title="Validation issue"
                                />
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono truncate">
                              {node.type} • {node.id}
                            </p>
                          </div>

                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDuplicateNode(node.id);
                              }}
                              className="p-1 text-slate-400 hover:text-emerald-700 rounded cursor-pointer"
                              title="Duplicate screen"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            {nodes.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Delete node "${node.title}"?`)) {
                                    onDeleteNode(node.id);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                title="Delete screen"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Orphan Node Reassignment Modal when deleting a non-empty section */}
      {deleteTargetSection && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Delete Section &quot;{deleteTargetSection.name}&quot;
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTargetSection(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              This section contains{' '}
              <b>{nodes.filter((n) => n.sectionId === deleteTargetSection.id).length}</b> nodes.
              Choose where to move those orphan nodes before deleting:
            </p>
            <select
              value={reassignSectionId}
              onChange={(e) => setReassignSectionId(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            >
              {sortedSections
                .filter((s) => s.id !== deleteTargetSection.id)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    Move nodes to: {s.name}
                  </option>
                ))}
              <option value="__DELETE__">Delete orphan nodes permanently</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTargetSection(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSection(
                    deleteTargetSection.id,
                    reassignSectionId === '__DELETE__' ? null : reassignSectionId
                  );
                  setDeleteTargetSection(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
