import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  History,
  Rocket,
  RotateCcw,
  Upload
} from 'lucide-react';
import { ValidationIssue, WorkspaceConfig } from '../types';
import { buildMetaNodePayload } from '../storage';

interface ValidationPublishPanelProps {
  workspace: WorkspaceConfig;
  issues: ValidationIssue[];
  onPublish: (note: string) => void;
  onRollback: (snapshotId: string) => void;
  onImportWorkspaceJson: (ws: WorkspaceConfig) => void;
  onJumpToNode: (nodeId: string) => void;
}

export default function ValidationPublishPanel({
  workspace,
  issues,
  onPublish,
  onRollback,
  onImportWorkspaceJson,
  onJumpToNode
}: ValidationPublishPanelProps) {
  const [publishNote, setPublishNote] = useState('');
  const [previewNodeId, setPreviewNodeId] = useState<string>(
    workspace.entryNodeId || workspace.nodes[0]?.id || ''
  );
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [importError, setImportError] = useState('');

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  const previewNode =
    workspace.nodes.find((n) => n.id === previewNodeId) || workspace.nodes[0] || null;
  const metaPayloadJson = previewNode
    ? JSON.stringify(buildMetaNodePayload(previewNode, workspace), null, 2)
    : '{}';

  const handleExportFlow = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workspace.name.replace(/\s+/g, '_')}_flow_v${workspace.publishedVersion}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFlow = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.sections)) {
          setImportError('Invalid Flow JSON: missing nodes or sections array.');
          return;
        }
        onImportWorkspaceJson(parsed as WorkspaceConfig);
      } catch {
        setImportError('Failed to parse Flow JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(metaPayloadJson);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Automated Validator + Publish & Rollback */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                WhatsApp Business Compliance Validator
              </h3>
              <p className="text-xs text-slate-500">
                Checks &gt;20 char buttons, &gt;3 buttons, &gt;10 list rows, broken route links, and missing attachments.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                errors.length === 0
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {errors.length} Errors • {warnings.length} Warnings
            </span>
          </div>

          {issues.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>All screens, quick-reply buttons, list rows, and routes pass WhatsApp Cloud API validation!</span>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {issues.map((iss) => (
                <div
                  key={iss.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                    iss.severity === 'error'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    {iss.severity === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      {iss.nodeTitle && <p className="font-bold">{iss.nodeTitle}</p>}
                      <p>{iss.message}</p>
                    </div>
                  </div>
                  {iss.nodeId && (
                    <button
                      type="button"
                      onClick={() => onJumpToNode(iss.nodeId!)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-[11px] font-semibold text-slate-800 hover:bg-stone-50 shrink-0 cursor-pointer"
                    >
                      Fix Screen
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Publish & Version History */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Rocket className="w-4 h-4 text-emerald-600" />
              <span>Publish Snapshot &amp; Version History</span>
            </h3>
            <span className="text-xs font-semibold text-slate-600">
              Current Version: <b>v{workspace.publishedVersion}</b>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={publishNote}
              onChange={(e) => setPublishNote(e.target.value)}
              placeholder="Release note (e.g. Updated Pune zone pricing)"
              className="flex-1 text-xs p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            />
            <button
              type="button"
              disabled={errors.length > 0}
              onClick={() => {
                onPublish(publishNote.trim() || `Published v${workspace.publishedVersion + 1}`);
                setPublishNote('');
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Publish Snapshot</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportFlow}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Flow JSON</span>
            </button>
            <label className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import Flow JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportFlow}
                className="hidden"
              />
            </label>
          </div>

          {importError && <p className="text-xs text-red-600 font-semibold">{importError}</p>}

          <div className="space-y-2 pt-2">
            <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span>Published History ({workspace.versionHistory.length})</span>
            </p>
            {workspace.versionHistory.length === 0 ? (
              <p className="text-xs text-slate-400">No published snapshots saved yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {workspace.versionHistory.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {snap.label} — <span className="font-normal text-slate-600">{snap.note}</span>
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(snap.publishedAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Rollback workspace to ${snap.label}?`)) {
                          onRollback(snap.id);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-stone-300 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Rollback</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Meta WhatsApp Cloud API Payload Preview */}
      <div className="lg:col-span-5 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xs p-5 flex flex-col space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
            <Code2 className="w-4 h-4" />
            <span>Meta Cloud API Payload Preview</span>
          </h3>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3 h-3" />
            <span>{copiedPayload ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        <select
          value={previewNode?.id || ''}
          onChange={(e) => setPreviewNodeId(e.target.value)}
          className="w-full text-xs p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 outline-hidden"
        >
          {workspace.nodes.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title} ({n.type})
            </option>
          ))}
        </select>

        <pre className="flex-1 text-[11px] font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-800 overflow-auto max-h-[520px] text-emerald-200">
          {metaPayloadJson}
        </pre>
      </div>
    </div>
  );
}
