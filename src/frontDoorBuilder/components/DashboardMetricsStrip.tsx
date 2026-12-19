import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutGrid,
  MousePointerClick,
  Rocket,
  Sliders
} from 'lucide-react';
import {
  BuilderPaneId,
  DashboardLayoutConfig,
  MetricWidgetId,
  ValidationIssue,
  WorkspaceConfig
} from '../types';

interface DashboardMetricsStripProps {
  workspace: WorkspaceConfig;
  issues: ValidationIssue[];
  showFlowPaneControls: boolean;
  onUpdateDashboard: (next: DashboardLayoutConfig) => void;
}

const METRIC_META: Record<
  MetricWidgetId,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  active_sections: { label: 'Active Sections', icon: FolderKanban },
  total_nodes: { label: 'Nodes / Screens', icon: LayoutGrid },
  total_entities: { label: 'Projects / Items', icon: Building2 },
  total_buttons: { label: 'Total Buttons', icon: MousePointerClick },
  broken_routes: { label: 'Validation Errors', icon: AlertTriangle },
  published_version: { label: 'Published Version', icon: Rocket }
};

const PANE_LABELS: Record<BuilderPaneId, string> = {
  tree: 'Flow Tree',
  editor: 'Node Editor',
  simulator: 'Live Simulator',
  warnings: 'Validation Strip',
  stats: 'Quick Stats Bar',
  data_quick: 'Quick Data Strip'
};

export default function DashboardMetricsStrip({
  workspace,
  issues,
  showFlowPaneControls,
  onUpdateDashboard
}: DashboardMetricsStripProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const dashboard = workspace.dashboard;
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const totalButtons = workspace.nodes.reduce(
    (sum, n) =>
      sum +
      n.buttons.length +
      n.listSections.reduce((sSum, s) => sSum + s.rows.length, 0),
    0
  );

  const values: Record<MetricWidgetId, { value: string; accent?: string }> = {
    active_sections: { value: String(workspace.sections.length) },
    total_nodes: { value: String(workspace.nodes.length) },
    total_entities: { value: String(workspace.entities.length) },
    total_buttons: { value: String(totalButtons) },
    broken_routes: {
      value: String(errorCount),
      accent: errorCount > 0 ? 'text-red-600' : 'text-emerald-700'
    },
    published_version: {
      value: workspace.publishedSnapshotJson
        ? `v${workspace.publishedVersion} Live`
        : `Draft (v${workspace.publishedVersion})`,
      accent: workspace.publishedSnapshotJson ? 'text-emerald-700' : 'text-amber-700'
    }
  };

  const toggleMetric = (id: MetricWidgetId) => {
    const exists = dashboard.visibleMetrics.includes(id);
    const nextMetrics = exists
      ? dashboard.visibleMetrics.filter((m) => m !== id)
      : [...dashboard.visibleMetrics, id];
    onUpdateDashboard({ ...dashboard, visibleMetrics: nextMetrics });
  };

  const togglePane = (paneId: BuilderPaneId) => {
    onUpdateDashboard({
      ...dashboard,
      visiblePanes: {
        ...dashboard.visiblePanes,
        [paneId]: !dashboard.visiblePanes[paneId]
      }
    });
  };

  const movePaneOrder = (idx: number, dir: -1 | 1) => {
    const next = [...dashboard.paneOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onUpdateDashboard({ ...dashboard, paneOrder: next });
  };

  if (!dashboard.visiblePanes.stats && !showFlowPaneControls) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      {dashboard.visiblePanes.stats && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 flex-1">
            {dashboard.visibleMetrics.map((mId) => {
              const meta = METRIC_META[mId];
              if (!meta) return null;
              const Icon = meta.icon;
              const stat = values[mId];
              return (
                <div
                  key={mId}
                  className="bg-white px-3.5 py-2.5 rounded-xl border border-stone-200 shadow-xs flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                      {meta.label}
                    </p>
                    <p className={`text-sm font-bold mt-0.5 ${stat.accent || 'text-slate-900'}`}>
                      {stat.value}
                    </p>
                  </div>
                  <Icon className="w-4 h-4 text-emerald-600 shrink-0 opacity-80" />
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCustomizeOpen(!customizeOpen)}
            className="px-3 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            <span>Customize Layout</span>
          </button>
        </div>
      )}

      {!dashboard.visiblePanes.stats && showFlowPaneControls && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setCustomizeOpen(!customizeOpen)}
            className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            <span>Show / Customize Panels</span>
          </button>
        </div>
      )}

      {customizeOpen && (
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <p className="font-bold text-slate-800">Visible Dashboard Metric Tiles</p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(METRIC_META) as MetricWidgetId[]).map((mId) => {
                const active = dashboard.visibleMetrics.includes(mId);
                return (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => toggleMetric(mId)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-stone-50 border-stone-200 text-slate-500'
                    }`}
                  >
                    {active ? <CheckCircle2 className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{METRIC_META[mId].label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-slate-800">Toggle &amp; Reorder Builder Panes</p>
            <div className="flex flex-wrap gap-2">
              {dashboard.paneOrder.map((paneId, idx) => {
                const visible = dashboard.visiblePanes[paneId];
                return (
                  <div
                    key={paneId}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-stone-50 border border-stone-200"
                  >
                    <button
                      type="button"
                      onClick={() => movePaneOrder(idx, -1)}
                      disabled={idx === 0}
                      className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Move Left"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePane(paneId)}
                      className={`text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                        visible ? 'text-emerald-800' : 'text-slate-400 line-through'
                      }`}
                    >
                      {visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{PANE_LABELS[paneId]}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => movePaneOrder(idx, 1)}
                      disabled={idx === dashboard.paneOrder.length - 1}
                      className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Move Right"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {(['stats', 'warnings', 'data_quick'] as BuilderPaneId[]).map((extra) => (
                <button
                  key={extra}
                  type="button"
                  onClick={() => togglePane(extra)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    dashboard.visiblePanes[extra]
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-stone-50 border-stone-200 text-slate-500'
                  }`}
                >
                  {dashboard.visiblePanes[extra] ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3" />
                  )}
                  <span>{PANE_LABELS[extra]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
