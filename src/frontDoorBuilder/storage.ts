import {
  BuilderRootState,
  DataFieldDef,
  EntityItem,
  FlowNode,
  ValidationIssue,
  WorkspaceConfig
} from './types';
import {
  createBlankWorkspace,
  createNyatiPune10Workspace,
  uid
} from './starterTemplates';

const STORAGE_KEY = 'nyati_front_door_builder_v1';

export interface BuilderStorageAdapter {
  load(): BuilderRootState | null;
  save(state: BuilderRootState): void;
  clear(): void;
}

export const localStorageAdapter: BuilderStorageAdapter = {
  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.workspaces) && parsed.workspaces.length > 0) {
        return parsed as BuilderRootState;
      }
      return null;
    } catch (err) {
      console.error('[FrontDoorStorage] Failed to load state:', err);
      return null;
    }
  },
  save(state: BuilderRootState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('[FrontDoorStorage] Failed to save state:', err);
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error('[FrontDoorStorage] Failed to clear state:', err);
    }
  }
};

export function createInitialBuilderState(adapter: BuilderStorageAdapter = localStorageAdapter): BuilderRootState {
  const existing = adapter.load();
  if (existing) {
    return existing;
  }

  const nyatiWs = createNyatiPune10Workspace('Workspace A — Nyati Residential');
  const blankWs = createBlankWorkspace('Workspace B — Blank Template');

  const initial: BuilderRootState = {
    activeWorkspaceId: nyatiWs.id,
    builderMode: 'simple',
    workspaces: [nyatiWs, blankWs]
  };
  adapter.save(initial);
  return initial;
}

export function interpolateVariables(
  text: string,
  workspace: WorkspaceConfig,
  entity?: EntityItem | null
): string {
  if (!text || typeof text !== 'string') return '';

  const tokenMap: Record<string, string> = {
    developer_name: workspace.brand.developerName || '',
    business_phone: workspace.brand.businessPhone || '',
    tagline: workspace.brand.tagline || ''
  };

  if (entity) {
    tokenMap.project_name = entity.name || String(entity.values?.project_name || '');
    for (const [k, v] of Object.entries(entity.values || {})) {
      tokenMap[k] = v === undefined || v === null ? '' : String(v);
    }
  }

  return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (full, key) => {
    if (Object.prototype.hasOwnProperty.call(tokenMap, key)) {
      return tokenMap[key];
    }
    return full;
  });
}

export function matchTriggerNode(
  inputText: string,
  workspace: WorkspaceConfig,
  adRef = '',
  qrParam = ''
): FlowNode | null {
  const cleanText = String(inputText || '').trim();
  const lowerText = cleanText.toLowerCase();
  const cleanAd = String(adRef || '').trim().toLowerCase();
  const cleanQr = String(qrParam || '').trim().toLowerCase();

  for (const node of workspace.nodes) {
    for (const trg of node.triggers || []) {
      if (cleanAd && trg.adCampaignRefId && trg.adCampaignRefId.trim().toLowerCase() === cleanAd) {
        return node;
      }
      if (cleanQr && trg.qrParam && trg.qrParam.trim().toLowerCase() === cleanQr) {
        return node;
      }
      if (!lowerText) continue;

      const kws = (trg.keywords || []).map(k => String(k).trim()).filter(Boolean);
      if (trg.matchType === 'exact') {
        if (kws.some(k => k.toLowerCase() === lowerText)) return node;
      } else if (trg.matchType === 'contains') {
        if (kws.some(k => lowerText.includes(k.toLowerCase()))) return node;
      } else if (trg.matchType === 'regex') {
        for (const pattern of kws) {
          try {
            const re = new RegExp(pattern, 'i');
            if (re.test(cleanText)) return node;
          } catch {
            // Invalid regex ignored during runtime matching (caught by validator)
          }
        }
      }
    }
  }
  return null;
}

export function validateWorkspace(workspace: WorkspaceConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodeIds = new Set(workspace.nodes.map(n => n.id));

  if (!workspace.entryNodeId || !nodeIds.has(workspace.entryNodeId)) {
    issues.push({
      id: uid('val'),
      severity: 'error',
      field: 'entryNodeId',
      message: 'Entry Point Node is missing or points to a deleted screen.'
    });
  }

  for (const node of workspace.nodes) {
    const label = node.title || node.id;
    const entity = workspace.entities.find(e => e.id === node.linkedEntityId) || null;

    if (!node.bodyText || !node.bodyText.trim()) {
      issues.push({
        id: uid('val'),
        severity: 'warning',
        nodeId: node.id,
        nodeTitle: label,
        field: 'bodyText',
        message: 'Message body text is empty.'
      });
    }

    if (node.headerType === 'image' || node.headerType === 'pdf' || node.type === 'media_pdf') {
      const resolvedUrl = interpolateVariables(node.headerMediaUrl, workspace, entity);
      if (!resolvedUrl.trim()) {
        issues.push({
          id: uid('val'),
          severity: 'warning',
          nodeId: node.id,
          nodeTitle: label,
          field: 'headerMediaUrl',
          message: 'Media / PDF attachment URL is missing.'
        });
      }
    }

    if (node.type === 'external_link' && !node.externalUrl.trim()) {
      issues.push({
        id: uid('val'),
        severity: 'error',
        nodeId: node.id,
        nodeTitle: label,
        field: 'externalUrl',
        message: 'External Link node is missing its target URL.'
      });
    }

    if (node.buttons.length > 3) {
      issues.push({
        id: uid('val'),
        severity: 'error',
        nodeId: node.id,
        nodeTitle: label,
        field: 'buttons',
        message: `Has ${node.buttons.length} quick-reply buttons (WhatsApp Business max is 3).`
      });
    }

    node.buttons.forEach((btn, idx) => {
      if (!btn.label.trim()) {
        issues.push({
          id: uid('val'),
          severity: 'error',
          nodeId: node.id,
          nodeTitle: label,
          field: `buttons[${idx}].label`,
          message: `Button #${idx + 1} label cannot be empty.`
        });
      }
      if (btn.label.length > 20) {
        issues.push({
          id: uid('val'),
          severity: 'error',
          nodeId: node.id,
          nodeTitle: label,
          field: `buttons[${idx}].label`,
          message: `Button "${btn.label}" exceeds 20 chars (${btn.label.length}/20).`
        });
      }
      if (btn.actionType === 'route_node' && (!btn.targetNodeId || !nodeIds.has(btn.targetNodeId))) {
        issues.push({
          id: uid('val'),
          severity: 'error',
          nodeId: node.id,
          nodeTitle: label,
          field: `buttons[${idx}].targetNodeId`,
          message: `Button "${btn.label || `#${idx + 1}`}" routes to a missing or deleted node.`
        });
      }
      if (btn.actionType === 'external_url' && !(btn.externalUrl || '').trim()) {
        issues.push({
          id: uid('val'),
          severity: 'error',
          nodeId: node.id,
          nodeTitle: label,
          field: `buttons[${idx}].externalUrl`,
          message: `Button "${btn.label}" is missing an external URL.`
        });
      }
      if (btn.actionType === 'send_media') {
        const media = interpolateVariables(btn.mediaUrl || '', workspace, entity);
        if (!media.trim()) {
          issues.push({
            id: uid('val'),
            severity: 'warning',
            nodeId: node.id,
            nodeTitle: label,
            field: `buttons[${idx}].mediaUrl`,
            message: `Button "${btn.label}" has no PDF/media file URL.`
          });
        }
      }
    });

    if (node.type === 'list_message' || node.listSections.length > 0) {
      let totalRows = 0;
      node.listSections.forEach((sec, sIdx) => {
        if (!sec.title.trim()) {
          issues.push({
            id: uid('val'),
            severity: 'error',
            nodeId: node.id,
            nodeTitle: label,
            field: `listSections[${sIdx}].title`,
            message: `List section #${sIdx + 1} header title is empty.`
          });
        }
        sec.rows.forEach((row, rIdx) => {
          totalRows += 1;
          if (!row.title.trim()) {
            issues.push({
              id: uid('val'),
              severity: 'error',
              nodeId: node.id,
              nodeTitle: label,
              field: `listSections[${sIdx}].rows[${rIdx}]`,
              message: `List row #${rIdx + 1} in "${sec.title}" is missing a title.`
            });
          }
          if (row.title.length > 24) {
            issues.push({
              id: uid('val'),
              severity: 'error',
              nodeId: node.id,
              nodeTitle: label,
              field: `listSections[${sIdx}].rows[${rIdx}]`,
              message: `List row "${row.title}" exceeds 24 chars (${row.title.length}/24).`
            });
          }
          if ((row.description || '').length > 72) {
            issues.push({
              id: uid('val'),
              severity: 'error',
              nodeId: node.id,
              nodeTitle: label,
              field: `listSections[${sIdx}].rows[${rIdx}]`,
              message: `List row "${row.title}" description exceeds 72 chars (${row.description.length}/72).`
            });
          }
          if (row.actionType === 'route_node' && (!row.targetNodeId || !nodeIds.has(row.targetNodeId))) {
            issues.push({
              id: uid('val'),
              severity: 'error',
              nodeId: node.id,
              nodeTitle: label,
              field: `listSections[${sIdx}].rows[${rIdx}]`,
              message: `List row "${row.title}" routes to a missing or deleted node.`
            });
          }
        });
      });

      if (totalRows > 10) {
        issues.push({
          id: uid('val'),
          severity: 'error',
          nodeId: node.id,
          nodeTitle: label,
          field: 'listSections',
          message: `List message has ${totalRows}/10 rows across sections (WhatsApp limit is 10 total rows).`
        });
      }
    }

    for (const trg of node.triggers || []) {
      if (trg.matchType === 'regex') {
        for (const pattern of trg.keywords || []) {
          try {
            new RegExp(pattern, 'i');
          } catch {
            issues.push({
              id: uid('val'),
              severity: 'error',
              nodeId: node.id,
              nodeTitle: label,
              field: 'triggers',
              message: `Invalid trigger regex pattern "${pattern}".`
            });
          }
        }
      }
    }
  }

  return issues;
}

export function buildMetaNodePayload(node: FlowNode, workspace: WorkspaceConfig): Record<string, unknown> {
  const entity = workspace.entities.find(e => e.id === node.linkedEntityId) || null;
  const specBlock = node.specRows.length > 0
    ? `\n\n${node.specRows.map(r => `• *${r.label}:* ${interpolateVariables(r.value, workspace, entity)}`).join('\n')}`
    : '';
  const body = `${interpolateVariables(node.bodyText, workspace, entity)}${specBlock}`.substring(0, 1024);
  const headerText = interpolateVariables(node.headerText, workspace, entity);
  const footerText = interpolateVariables(node.footerText, workspace, entity);
  const mediaUrl = interpolateVariables(node.headerMediaUrl, workspace, entity);

  if (node.type === 'location_pin') {
    return {
      messaging_product: 'whatsapp',
      to: '<CUSTOMER_WA_ID>',
      type: 'location',
      location: {
        name: interpolateVariables(node.locationPin.name || node.title, workspace, entity),
        address: interpolateVariables(node.locationPin.address, workspace, entity),
        latitude: Number(node.locationPin.latitude) || 18.5204,
        longitude: Number(node.locationPin.longitude) || 73.8567
      }
    };
  }

  if (node.type === 'media_pdf' && node.buttons.length === 0) {
    return {
      messaging_product: 'whatsapp',
      to: '<CUSTOMER_WA_ID>',
      type: 'document',
      document: {
        link: mediaUrl || 'https://example.com/document.pdf',
        filename: node.headerMediaName || 'Document.pdf',
        caption: body
      }
    };
  }

  if (node.type === 'list_message' || node.listSections.length > 0) {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: '<CUSTOMER_WA_ID>',
      type: 'interactive',
      interactive: {
        type: 'list',
        ...(headerText ? { header: { type: 'text', text: headerText.substring(0, 60) } } : {}),
        body: { text: body },
        ...(footerText ? { footer: { text: footerText.substring(0, 60) } } : {}),
        action: {
          button: (node.listButtonText || 'Explore Options').substring(0, 20),
          sections: node.listSections.map(sec => ({
            title: sec.title.substring(0, 24),
            rows: sec.rows.slice(0, 10).map(row => ({
              id: row.payloadId || row.id,
              title: row.title.substring(0, 24),
              ...(row.description ? { description: row.description.substring(0, 72) } : {})
            }))
          }))
        }
      }
    };
  }

  if (node.buttons.length > 0) {
    const header =
      node.headerType === 'image' && mediaUrl
        ? { type: 'image', image: { link: mediaUrl } }
        : node.headerType === 'pdf' && mediaUrl
        ? { type: 'document', document: { link: mediaUrl, filename: node.headerMediaName || 'Attachment.pdf' } }
        : headerText
        ? { type: 'text', text: headerText.substring(0, 60) }
        : undefined;

    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: '<CUSTOMER_WA_ID>',
      type: 'interactive',
      interactive: {
        type: 'button',
        ...(header ? { header } : {}),
        body: { text: body },
        ...(footerText ? { footer: { text: footerText.substring(0, 60) } } : {}),
        action: {
          buttons: node.buttons.slice(0, 3).map(b => ({
            type: 'reply',
            reply: {
              id: b.payloadId || b.id,
              title: b.label.substring(0, 20)
            }
          }))
        }
      }
    };
  }

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: '<CUSTOMER_WA_ID>',
    type: 'text',
    text: {
      preview_url: node.type === 'external_link',
      body: node.type === 'external_link' && node.externalUrl
        ? `${body}\n\n${node.externalUrlLabel || 'Link'}: ${node.externalUrl}`
        : body
    }
  };
}

function escapeCsvCell(val: unknown): string {
  const s = val === undefined || val === null ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function entitiesToCsv(schema: DataFieldDef[], entities: EntityItem[]): string {
  const headers = ['name', ...schema.map(f => f.key)];
  const rows = entities.map(ent => [
    escapeCsvCell(ent.name),
    ...schema.map(f => escapeCsvCell(ent.values?.[f.key] ?? ''))
  ]);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map(s => s.trim());
}

export function parseCsvToEntities(
  csvText: string,
  schema: DataFieldDef[]
): { entities: EntityItem[]; newFields: DataFieldDef[] } {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter(l => l.trim().length > 0);

  if (lines.length < 2) {
    return { entities: [], newFields: [] };
  }

  const rawHeaders = splitCsvLine(lines[0]).map(h =>
    h.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '')
  );

  const existingKeys = new Set(schema.map(f => f.key));
  const newFields: DataFieldDef[] = [];

  for (const h of rawHeaders) {
    if (h && h !== 'name' && !existingKeys.has(h)) {
      existingKeys.add(h);
      newFields.push({
        id: uid('fld'),
        key: h,
        label: h.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        type: 'text'
      });
    }
  }

  const entities: EntityItem[] = [];
  for (let r = 1; r < lines.length; r++) {
    const cells = splitCsvLine(lines[r]);
    const values: Record<string, string | number | boolean> = {};
    let rowName = '';

    rawHeaders.forEach((h, idx) => {
      if (!h) return;
      const cell = cells[idx] ?? '';
      if (h === 'name' || h === 'project_name') {
        if (!rowName || h === 'name') rowName = cell;
      }
      if (h !== 'name') {
        values[h] = cell;
      }
    });

    if (!rowName) rowName = `Project ${r}`;
    if (!values.project_name && existingKeys.has('project_name')) {
      values.project_name = rowName;
    }

    entities.push({
      id: uid('ent'),
      name: rowName,
      values
    });
  }

  return { entities, newFields };
}
