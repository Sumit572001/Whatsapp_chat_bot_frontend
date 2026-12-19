import React, { useState } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  Plus,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';
import { DataFieldDef, DataFieldType, EntityItem, WorkspaceConfig } from '../types';
import { createEmptyNode, uid } from '../starterTemplates';
import { entitiesToCsv, parseCsvToEntities } from '../storage';

interface DataSchemaManagerProps {
  workspace: WorkspaceConfig;
  onUpdateSchemaAndEntities: (
    nextSchema: DataFieldDef[],
    nextEntities: EntityItem[],
    extraNodesToAdd?: ReturnType<typeof createEmptyNode>[]
  ) => void;
  onOpenNodeInFlow: (nodeId: string) => void;
}

const FIELD_TYPES: { value: DataFieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number / Currency' },
  { value: 'dropdown', label: 'Dropdown / Tag' },
  { value: 'date', label: 'Date' },
  { value: 'url', label: 'URL' },
  { value: 'media', label: 'PDF / Media URL' },
  { value: 'toggle', label: 'Yes / No Toggle' }
];

export default function DataSchemaManager({
  workspace,
  onUpdateSchemaAndEntities,
  onOpenNodeInFlow
}: DataSchemaManagerProps) {
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<DataFieldType>('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [importNotice, setImportNotice] = useState('');

  const schema = workspace.dataSchema;
  const entities = workspace.entities;

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newFieldLabel.trim();
    if (!label) return;
    const rawKey = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const key = schema.some((f) => f.key === rawKey) ? `${rawKey}_${schema.length + 1}` : rawKey;

    const field: DataFieldDef = {
      id: uid('fld'),
      key,
      label,
      type: newFieldType,
      options:
        newFieldType === 'dropdown'
          ? newFieldOptions
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined
    };

    onUpdateSchemaAndEntities([...schema, field], entities);
    setNewFieldLabel('');
    setNewFieldOptions('');
  };

  const handleDeleteField = (fieldId: string) => {
    if (!window.confirm('Delete this custom schema field?')) return;
    onUpdateSchemaAndEntities(
      schema.filter((f) => f.id !== fieldId),
      entities
    );
  };

  const handleAddEntity = () => {
    const item: EntityItem = {
      id: uid('ent'),
      name: `New Project ${entities.length + 1}`,
      values: { project_name: `New Project ${entities.length + 1}` }
    };
    onUpdateSchemaAndEntities(schema, [...entities, item]);
  };

  const handleUpdateEntityName = (entId: string, name: string) => {
    onUpdateSchemaAndEntities(
      schema,
      entities.map((e) =>
        e.id === entId
          ? { ...e, name, values: { ...e.values, project_name: name } }
          : e
      )
    );
  };

  const handleUpdateCell = (
    entId: string,
    key: string,
    val: string | number | boolean
  ) => {
    onUpdateSchemaAndEntities(
      schema,
      entities.map((e) =>
        e.id === entId ? { ...e, values: { ...e.values, [key]: val } } : e
      )
    );
  };

  const handleDeleteEntity = (entId: string) => {
    if (!window.confirm('Delete this entity row?')) return;
    onUpdateSchemaAndEntities(
      schema,
      entities.filter((e) => e.id !== entId)
    );
  };

  const handleGenerateNodeForEntity = (ent: EntityItem) => {
    if (ent.linkedNodeId && workspace.nodes.some((n) => n.id === ent.linkedNodeId)) {
      onOpenNodeInFlow(ent.linkedNodeId);
      return;
    }
    const targetSecId = workspace.sections[0]?.id || 'sec_entry';
    const newNode = createEmptyNode(targetSecId, {
      id: uid('card'),
      title: ent.name,
      type: 'entity_card',
      linkedEntityId: ent.id,
      headerType: 'text',
      headerText: '{{project_name}}',
      bodyText: `Details for *{{project_name}}*`,
      specRows: schema.slice(0, 5).map((f) => ({
        id: uid('sp'),
        label: f.label,
        value: `{{${f.key}}}`
      })),
      order: workspace.nodes.length
    });
    const nextEntities = entities.map((e) =>
      e.id === ent.id ? { ...e, linkedNodeId: newNode.id } : e
    );
    onUpdateSchemaAndEntities(schema, nextEntities, [newNode]);
    onOpenNodeInFlow(newNode.id);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const { entities: imported, newFields } = parseCsvToEntities(text, schema);
      if (imported.length === 0) {
        setImportNotice('No data rows found in CSV.');
        return;
      }
      onUpdateSchemaAndEntities([...schema, ...newFields], [...entities, ...imported]);
      setImportNotice(
        `Imported ${imported.length} records and ${newFields.length} new schema fields from CSV.`
      );
    };
    reader.readAsText(file);
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (!Array.isArray(parsed)) {
          setImportNotice('JSON file must contain an array of project objects.');
          return;
        }
        const imported: EntityItem[] = parsed.map((obj, idx) => {
          const name = String(obj.name || obj.project_name || `Imported Item ${idx + 1}`);
          return {
            id: uid('ent'),
            name,
            values: { ...obj, project_name: obj.project_name || name }
          };
        });
        onUpdateSchemaAndEntities(schema, [...entities, ...imported]);
        setImportNotice(`Imported ${imported.length} entities from JSON.`);
      } catch {
        setImportNotice('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Data Fields Schema Editor */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <span>Custom Data Fields Schema Editor ({schema.length} Fields)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Define reusable custom fields for any developer/vertical. Use generated{' '}
              <code>{'{{variable}}'}</code> tokens in any message screen.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddField} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Field Label</label>
            <input
              type="text"
              value={newFieldLabel}
              onChange={(e) => setNewFieldLabel(e.target.value)}
              placeholder="e.g. Carpet Area, MahaRERA ID, Brochure"
              className="w-full text-xs p-2 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Field Type</label>
            <select
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value as DataFieldType)}
              className="w-full text-xs p-2 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
            >
              {FIELD_TYPES.map((ft) => (
                <option key={ft.value} value={ft.value}>
                  {ft.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Dropdown Options (if Dropdown)
            </label>
            <input
              type="text"
              disabled={newFieldType !== 'dropdown'}
              value={newFieldOptions}
              onChange={(e) => setNewFieldOptions(e.target.value)}
              placeholder="Option A, Option B"
              className="w-full text-xs p-2 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50 outline-hidden"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Field</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2">
          {schema.map((f) => (
            <div
              key={f.id}
              className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2 text-xs"
            >
              <span className="font-bold text-slate-800">{f.label}</span>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                {`{{${f.key}}}`}
              </span>
              <span className="text-[10px] uppercase text-slate-400">{f.type}</span>
              <button
                type="button"
                onClick={() => handleDeleteField(f.id)}
                className="text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Spreadsheet-style Entity / Project Manager */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Project / Entity Records ({entities.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Update any value once to refresh every WhatsApp screen linked via variable tokens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>Import CSV</span>
              <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  entitiesToCsv(schema, entities),
                  `${workspace.name.replace(/\s+/g, '_')}_entities.csv`,
                  'text/csv'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <label className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  JSON.stringify(entities, null, 2),
                  `${workspace.name.replace(/\s+/g, '_')}_entities.json`,
                  'application/json'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleAddEntity}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Record</span>
            </button>
          </div>
        </div>

        {importNotice && (
          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
            {importNotice}
          </div>
        )}

        <div className="overflow-x-auto border border-stone-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="p-2.5 font-bold min-w-[170px]">Record Name</th>
                {schema.map((f) => (
                  <th key={f.id} className="p-2.5 font-bold min-w-[155px]">
                    {f.label}
                  </th>
                ))}
                <th className="p-2.5 font-bold text-right min-w-[160px]">Flow Card / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {entities.length === 0 ? (
                <tr>
                  <td colSpan={schema.length + 2} className="p-6 text-center text-slate-400">
                    No records yet. Click <b>+ Add Record</b> or upload a CSV/JSON sheet above.
                  </td>
                </tr>
              ) : (
                entities.map((ent) => (
                  <tr key={ent.id} className="hover:bg-stone-50/70">
                    <td className="p-2">
                      <input
                        type="text"
                        value={ent.name}
                        onChange={(e) => handleUpdateEntityName(ent.id, e.target.value)}
                        className="w-full p-1.5 rounded-lg bg-white border border-stone-200 font-semibold outline-hidden focus:ring-1 focus:ring-emerald-500"
                      />
                    </td>
                    {schema.map((f) => {
                      const val = ent.values?.[f.key];
                      return (
                        <td key={f.id} className="p-2">
                          {f.type === 'toggle' ? (
                            <input
                              type="checkbox"
                              checked={Boolean(val)}
                              onChange={(e) => handleUpdateCell(ent.id, f.key, e.target.checked)}
                            />
                          ) : f.type === 'dropdown' && f.options && f.options.length > 0 ? (
                            <select
                              value={String(val || '')}
                              onChange={(e) => handleUpdateCell(ent.id, f.key, e.target.value)}
                              className="w-full p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden"
                            >
                              <option value="">-- Select --</option>
                              {f.options.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}
                              value={val === undefined || val === null ? '' : String(val)}
                              onChange={(e) => handleUpdateCell(ent.id, f.key, e.target.value)}
                              className="w-full p-1.5 rounded-lg bg-white border border-stone-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
                            />
                          )}
                        </td>
                      );
                    })}
                    <td className="p-2 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleGenerateNodeForEntity(ent)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>
                          {ent.linkedNodeId && workspace.nodes.some((n) => n.id === ent.linkedNodeId)
                            ? 'Open Card'
                            : 'Create Card'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntity(ent.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
