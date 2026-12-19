import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  BuilderMode,
  BuilderPaneId,
  BuilderRootState,
  BuilderTabId,
  FlowNode,
  FlowSection,
  VersionSnapshot,
  WorkspaceConfig
} from './types';
import {
  createBlankWorkspace,
  createEmptyNode,
  createNyatiPune10Workspace,
  uid
} from './starterTemplates';
import {
  createInitialBuilderState,
  localStorageAdapter,
  validateWorkspace
} from './storage';
import WorkspaceSwitcher from './components/WorkspaceSwitcher';
import DashboardMetricsStrip from './components/DashboardMetricsStrip';
import FlowTreeSidebar from './components/FlowTreeSidebar';
import NodeEditor from './components/NodeEditor';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import DataSchemaManager from './components/DataSchemaManager';
import BrandSettings from './components/BrandSettings';
import ValidationPublishPanel from './components/ValidationPublishPanel';

export default function FrontDoorBuilderView() {
  const [rootState, setRootState] = useState<BuilderRootState>(() =>
    createInitialBuilderState(localStorageAdapter)
  );
  const [undoStack, setUndoStack] = useState<BuilderRootState[]>([]);
  const [redoStack, setRedoStack] = useState<BuilderRootState[]>([]);
  const [activeTab, setActiveTab] = useState<BuilderTabId>('flow');

  const activeWorkspace = useMemo(
    () =>
      rootState.workspaces.find((w) => w.id === rootState.activeWorkspaceId) ||
      rootState.workspaces[0],
    [rootState]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    activeWorkspace.entryNodeId || activeWorkspace.nodes[0]?.id || ''
  );

  // Sync selected node when workspace changes or node is removed
  useEffect(() => {
    const exists = activeWorkspace.nodes.some((n) => n.id === selectedNodeId);
    if (!exists) {
      setSelectedNodeId(activeWorkspace.entryNodeId || activeWorkspace.nodes[0]?.id || '');
    }
  }, [activeWorkspace, selectedNodeId]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    localStorageAdapter.save(rootState);
  }, [rootState]);

  const commitRootState = useCallback((updater: (prev: BuilderRootState) => BuilderRootState) => {
    setRootState((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setUndoStack((u) => [...u.slice(-29), prev]);
      setRedoStack([]);
      return next;
    });
  }, []);

  const updateActiveWorkspace = useCallback(
    (updater: (ws: WorkspaceConfig) => WorkspaceConfig) => {
      commitRootState((prev) => ({
        ...prev,
        workspaces: prev.workspaces.map((ws) =>
          ws.id === prev.activeWorkspaceId
            ? { ...updater(ws), updatedAt: new Date().toISOString() }
            : ws
        )
      }));
    },
    [commitRootState]
  );

  const handleUndo = useCallback(() => {
    setUndoStack((prevUndo) => {
      if (prevUndo.length === 0) return prevUndo;
      const previous = prevUndo[prevUndo.length - 1];
      setRedoStack((r) => [...r.slice(-29), rootState]);
      setRootState(previous);
      return prevUndo.slice(0, -1);
    });
  }, [rootState]);

  const handleRedo = useCallback(() => {
    setRedoStack((prevRedo) => {
      if (prevRedo.length === 0) return prevRedo;
      const next = prevRedo[prevRedo.length - 1];
      setUndoStack((u) => [...u.slice(-29), rootState]);
      setRootState(next);
      return prevRedo.slice(0, -1);
    });
  }, [rootState]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditable) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const issues = useMemo(() => validateWorkspace(activeWorkspace), [activeWorkspace]);
  const errorCount = useMemo(
    () => issues.filter((i) => i.severity === 'error').length,
    [issues]
  );

  const selectedNode = useMemo(
    () => activeWorkspace.nodes.find((n) => n.id === selectedNodeId) || null,
    [activeWorkspace.nodes, selectedNodeId]
  );

  // Workspace Handlers
  const handleSelectWorkspace = (id: string) => {
    setRootState((prev) => ({ ...prev, activeWorkspaceId: id }));
  };

  const handleCreateWorkspace = (template: 'blank' | 'nyati_10', name: string) => {
    const ws =
      template === 'nyati_10'
        ? createNyatiPune10Workspace(name)
        : createBlankWorkspace(name);
    commitRootState((prev) => ({
      ...prev,
      activeWorkspaceId: ws.id,
      workspaces: [...prev.workspaces, ws]
    }));
    setSelectedNodeId(ws.entryNodeId);
  };

  const handleDuplicateWorkspace = () => {
    const cloned: WorkspaceConfig = JSON.parse(JSON.stringify(activeWorkspace));
    cloned.id = uid('ws');
    cloned.name = `${activeWorkspace.name} (Copy)`;
    cloned.createdAt = new Date().toISOString();
    cloned.updatedAt = cloned.createdAt;
    commitRootState((prev) => ({
      ...prev,
      activeWorkspaceId: cloned.id,
      workspaces: [...prev.workspaces, cloned]
    }));
  };

  const handleDeleteWorkspace = (id: string) => {
    commitRootState((prev) => {
      if (prev.workspaces.length <= 1) return prev;
      const remaining = prev.workspaces.filter((w) => w.id !== id);
      return {
        ...prev,
        activeWorkspaceId:
          prev.activeWorkspaceId === id ? remaining[0].id : prev.activeWorkspaceId,
        workspaces: remaining
      };
    });
  };

  // Flow Section & Node Handlers
  const handleAddSection = (name: string) => {
    const newSec: FlowSection = {
      id: uid('sec'),
      name,
      color: '#0284c7',
      icon: 'Folder',
      collapsed: false,
      order: activeWorkspace.sections.length
    };
    updateActiveWorkspace((ws) => ({ ...ws, sections: [...ws.sections, newSec] }));
  };

  const handleMoveSection = (sectionId: string, dir: -1 | 1) => {
    updateActiveWorkspace((ws) => {
      const sorted = [...ws.sections].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((s) => s.id === sectionId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= sorted.length) return ws;
      [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
      return { ...ws, sections: sorted.map((s, i) => ({ ...s, order: i })) };
    });
  };

  const handleReorderSectionsDrag = (sourceId: string, targetId: string) => {
    updateActiveWorkspace((ws) => {
      const sorted = [...ws.sections].sort((a, b) => a.order - b.order);
      const from = sorted.findIndex((s) => s.id === sourceId);
      const to = sorted.findIndex((s) => s.id === targetId);
      if (from < 0 || to < 0 || from === to) return ws;
      const [moved] = sorted.splice(from, 1);
      sorted.splice(to, 0, moved);
      return { ...ws, sections: sorted.map((s, i) => ({ ...s, order: i })) };
    });
  };

  const handleDuplicateSection = (sectionId: string) => {
    updateActiveWorkspace((ws) => {
      const src = ws.sections.find((s) => s.id === sectionId);
      if (!src) return ws;
      const newSecId = uid('sec');
      const newSec: FlowSection = {
        ...src,
        id: newSecId,
        name: `${src.name} (Copy)`,
        order: ws.sections.length
      };
      const clonedNodes = ws.nodes
        .filter((n) => n.sectionId === sectionId)
        .map((n, idx) => ({
          ...JSON.parse(JSON.stringify(n)),
          id: uid('node'),
          sectionId: newSecId,
          title: `${n.title} (Copy)`,
          order: idx
        }));
      return {
        ...ws,
        sections: [...ws.sections, newSec],
        nodes: [...ws.nodes, ...clonedNodes]
      };
    });
  };

  const handleDeleteSection = (sectionId: string, reassignSectionId: string | null) => {
    updateActiveWorkspace((ws) => {
      const remainingSections = ws.sections
        .filter((s) => s.id !== sectionId)
        .map((s, i) => ({ ...s, order: i }));
      const nextNodes = reassignSectionId
        ? ws.nodes.map((n) =>
            n.sectionId === sectionId ? { ...n, sectionId: reassignSectionId } : n
          )
        : ws.nodes.filter((n) => n.sectionId !== sectionId);
      const entryOk = nextNodes.some((n) => n.id === ws.entryNodeId);
      return {
        ...ws,
        sections: remainingSections,
        nodes: nextNodes,
        entryNodeId: entryOk ? ws.entryNodeId : nextNodes[0]?.id || ''
      };
    });
  };

  const handleAddNode = (sectionId: string) => {
    const newNode = createEmptyNode(sectionId, {
      id: uid('screen'),
      title: `Screen ${activeWorkspace.nodes.length + 1}`,
      order: activeWorkspace.nodes.filter((n) => n.sectionId === sectionId).length
    });
    updateActiveWorkspace((ws) => ({ ...ws, nodes: [...ws.nodes, newNode] }));
    setSelectedNodeId(newNode.id);
  };

  const handleDuplicateNode = (nodeId: string) => {
    const src = activeWorkspace.nodes.find((n) => n.id === nodeId);
    if (!src) return;
    const copy: FlowNode = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid('screen'),
      title: `${src.title} (Copy)`,
      order: activeWorkspace.nodes.length
    };
    updateActiveWorkspace((ws) => ({ ...ws, nodes: [...ws.nodes, copy] }));
    setSelectedNodeId(copy.id);
  };

  const handleDeleteNode = (nodeId: string) => {
    updateActiveWorkspace((ws) => {
      const nextNodes = ws.nodes.filter((n) => n.id !== nodeId);
      return {
        ...ws,
        nodes: nextNodes,
        entryNodeId: ws.entryNodeId === nodeId ? nextNodes[0]?.id || '' : ws.entryNodeId
      };
    });
  };

  const handleUpdateNode = (nodeId: string, patch: Partial<FlowNode>) => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      nodes: ws.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n))
    }));
  };

  const handlePublishSnapshot = (note: string) => {
    updateActiveWorkspace((ws) => {
      const nextVersion = ws.publishedVersion + 1;
      const corePayload = {
        brand: ws.brand,
        entryNodeId: ws.entryNodeId,
        dataSchema: ws.dataSchema,
        entities: ws.entities,
        sections: ws.sections,
        nodes: ws.nodes
      };
      const snapshotJson = JSON.stringify(corePayload);
      const snap: VersionSnapshot = {
        id: uid('ver'),
        versionNumber: nextVersion,
        label: `v${nextVersion}`,
        publishedAt: new Date().toISOString(),
        note,
        snapshotJson
      };
      return {
        ...ws,
        publishedVersion: nextVersion,
        publishedSnapshotJson: snapshotJson,
        versionHistory: [snap, ...ws.versionHistory]
      };
    });
  };

  const handleRollbackSnapshot = (snapshotId: string) => {
    updateActiveWorkspace((ws) => {
      const target = ws.versionHistory.find((v) => v.id === snapshotId);
      if (!target) return ws;
      try {
        const parsed = JSON.parse(target.snapshotJson);
        return {
          ...ws,
          brand: parsed.brand || ws.brand,
          entryNodeId: parsed.entryNodeId || ws.entryNodeId,
          dataSchema: parsed.dataSchema || ws.dataSchema,
          entities: parsed.entities || ws.entities,
          sections: parsed.sections || ws.sections,
          nodes: parsed.nodes || ws.nodes,
          publishedSnapshotJson: target.snapshotJson
        };
      } catch {
        return ws;
      }
    });
  };

  const handleLoadStarterTemplate = (template: 'blank' | 'nyati_10') => {
    const fresh =
      template === 'nyati_10'
        ? createNyatiPune10Workspace(activeWorkspace.name)
        : createBlankWorkspace(activeWorkspace.name);
    updateActiveWorkspace((ws) => ({
      ...fresh,
      id: ws.id,
      name: ws.name,
      createdAt: ws.createdAt,
      dashboard: ws.dashboard
    }));
    setSelectedNodeId(fresh.entryNodeId);
    setActiveTab('flow');
  };

  const visibleFlowPanes = activeWorkspace.dashboard.paneOrder.filter(
    (p): p is BuilderPaneId =>
      (p === 'tree' || p === 'editor' || p === 'simulator') &&
      activeWorkspace.dashboard.visiblePanes[p]
  );

  const paneColSpanClass = (paneId: BuilderPaneId) => {
    if (visibleFlowPanes.length === 1) return 'xl:col-span-12';
    if (visibleFlowPanes.length === 2) {
      return paneId === 'editor' ? 'xl:col-span-7' : 'xl:col-span-5';
    }
    if (paneId === 'tree') return 'xl:col-span-3';
    if (paneId === 'editor') return 'xl:col-span-5';
    return 'xl:col-span-4';
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-12">
      <WorkspaceSwitcher
        workspaces={rootState.workspaces}
        activeWorkspace={activeWorkspace}
        activeTab={activeTab}
        builderMode={rootState.builderMode}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        errorCount={errorCount}
        onSelectWorkspace={handleSelectWorkspace}
        onCreateWorkspace={handleCreateWorkspace}
        onDuplicateWorkspace={handleDuplicateWorkspace}
        onRenameWorkspace={(name) => updateActiveWorkspace((ws) => ({ ...ws, name }))}
        onDeleteWorkspace={handleDeleteWorkspace}
        onChangeTab={setActiveTab}
        onChangeMode={(mode: BuilderMode) =>
          setRootState((prev) => ({ ...prev, builderMode: mode }))
        }
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      <DashboardMetricsStrip
        workspace={activeWorkspace}
        issues={issues}
        showFlowPaneControls={activeTab === 'flow'}
        onUpdateDashboard={(dashboard) =>
          updateActiveWorkspace((ws) => ({ ...ws, dashboard }))
        }
      />

      {/* Optional Validation Warnings Banner in Flow Tab */}
      {activeTab === 'flow' &&
        activeWorkspace.dashboard.visiblePanes.warnings &&
        issues.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-900">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Validator detected <b>{errorCount} errors</b> and{' '}
                <b>{issues.length - errorCount} warnings</b>. Review before publishing.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('publish')}
              className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer shrink-0"
            >
              Open Validator
            </button>
          </div>
        )}

      {/* Optional Quick Data Strip in Flow Tab */}
      {activeTab === 'flow' && activeWorkspace.dashboard.visiblePanes.data_quick && (
        <div className="bg-white border border-stone-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
          <span className="text-slate-600">
            <b>Quick Data Summary:</b> {activeWorkspace.entities.length} records across{' '}
            {activeWorkspace.dataSchema.length} custom schema fields.
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('data')}
            className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold cursor-pointer"
          >
            Edit Schema &amp; Data
          </button>
        </div>
      )}

      {/* TAB 1: 3-PANE FLOW BUILDER */}
      {activeTab === 'flow' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch min-h-[680px]">
          {visibleFlowPanes.map((paneId) => {
            if (paneId === 'tree') {
              return (
                <div key="tree" className={`${paneColSpanClass('tree')} min-h-[640px]`}>
                  <FlowTreeSidebar
                    sections={activeWorkspace.sections}
                    nodes={activeWorkspace.nodes}
                    selectedNodeId={selectedNodeId}
                    entryNodeId={activeWorkspace.entryNodeId}
                    issues={issues}
                    onSelectNode={setSelectedNodeId}
                    onAddSection={handleAddSection}
                    onRenameSection={(sectionId, name) =>
                      updateActiveWorkspace((ws) => ({
                        ...ws,
                        sections: ws.sections.map((s) =>
                          s.id === sectionId ? { ...s, name } : s
                        )
                      }))
                    }
                    onUpdateSectionColor={(sectionId, color) =>
                      updateActiveWorkspace((ws) => ({
                        ...ws,
                        sections: ws.sections.map((s) =>
                          s.id === sectionId ? { ...s, color } : s
                        )
                      }))
                    }
                    onToggleCollapse={(sectionId) =>
                      updateActiveWorkspace((ws) => ({
                        ...ws,
                        sections: ws.sections.map((s) =>
                          s.id === sectionId ? { ...s, collapsed: !s.collapsed } : s
                        )
                      }))
                    }
                    onDuplicateSection={handleDuplicateSection}
                    onMoveSection={handleMoveSection}
                    onReorderSectionsDrag={handleReorderSectionsDrag}
                    onDeleteSection={handleDeleteSection}
                    onAddNode={handleAddNode}
                    onDuplicateNode={handleDuplicateNode}
                    onDeleteNode={handleDeleteNode}
                    onMoveNodeToSection={(nodeId, targetSectionId) =>
                      handleUpdateNode(nodeId, { sectionId: targetSectionId })
                    }
                  />
                </div>
              );
            }

            if (paneId === 'editor') {
              return (
                <div key="editor" className={`${paneColSpanClass('editor')} min-h-[640px]`}>
                  <NodeEditor
                    node={selectedNode}
                    sections={activeWorkspace.sections}
                    allNodes={activeWorkspace.nodes}
                    entities={activeWorkspace.entities}
                    dataSchema={activeWorkspace.dataSchema}
                    entryNodeId={activeWorkspace.entryNodeId}
                    builderMode={rootState.builderMode}
                    onUpdateNode={handleUpdateNode}
                    onSetEntryNode={(nodeId) =>
                      updateActiveWorkspace((ws) => ({ ...ws, entryNodeId: nodeId }))
                    }
                  />
                </div>
              );
            }

            return (
              <div key="simulator" className={`${paneColSpanClass('simulator')} min-h-[640px]`}>
                <WhatsAppSimulator
                  workspace={activeWorkspace}
                  selectedNodeId={selectedNodeId}
                  onJumpToEditorNode={setSelectedNodeId}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: DATA & TEMPLATES */}
      {activeTab === 'data' && (
        <DataSchemaManager
          workspace={activeWorkspace}
          onUpdateSchemaAndEntities={(dataSchema, entities, extraNodesToAdd = []) =>
            updateActiveWorkspace((ws) => ({
              ...ws,
              dataSchema,
              entities,
              nodes: extraNodesToAdd.length > 0 ? [...ws.nodes, ...extraNodesToAdd] : ws.nodes
            }))
          }
          onOpenNodeInFlow={(nodeId) => {
            setSelectedNodeId(nodeId);
            setActiveTab('flow');
          }}
        />
      )}

      {/* TAB 3: BRAND & DASHBOARD SETTINGS */}
      {activeTab === 'brand' && (
        <BrandSettings
          workspace={activeWorkspace}
          onUpdateBrand={(brand) => updateActiveWorkspace((ws) => ({ ...ws, brand }))}
          onLoadStarterTemplate={handleLoadStarterTemplate}
        />
      )}

      {/* TAB 4: PUBLISH & API EXPORT */}
      {activeTab === 'publish' && (
        <ValidationPublishPanel
          workspace={activeWorkspace}
          issues={issues}
          onPublish={handlePublishSnapshot}
          onRollback={handleRollbackSnapshot}
          onImportWorkspaceJson={(imported) => {
            const safeWs: WorkspaceConfig = {
              ...activeWorkspace,
              ...imported,
              id: uid('ws'),
              name: imported.name ? `${imported.name} (Imported)` : 'Imported Workspace',
              updatedAt: new Date().toISOString()
            };
            commitRootState((prev) => ({
              ...prev,
              activeWorkspaceId: safeWs.id,
              workspaces: [...prev.workspaces, safeWs]
            }));
            setSelectedNodeId(safeWs.entryNodeId || safeWs.nodes[0]?.id || '');
            setActiveTab('flow');
          }}
          onJumpToNode={(nodeId) => {
            setSelectedNodeId(nodeId);
            setActiveTab('flow');
          }}
        />
      )}
    </div>
  );
}
