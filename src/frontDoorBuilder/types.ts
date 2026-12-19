export type ButtonStyle = 'pill' | 'rounded' | 'square';
export type WallpaperPreset = 'whatsapp_classic' | 'clean_neutral' | 'dark_slate' | 'custom';
export type BuilderMode = 'simple' | 'advanced';

export type BuilderTabId = 'flow' | 'data' | 'brand' | 'publish';
export type BuilderPaneId = 'tree' | 'editor' | 'simulator' | 'warnings' | 'stats' | 'data_quick';
export type MetricWidgetId =
  | 'active_sections'
  | 'total_nodes'
  | 'total_entities'
  | 'total_buttons'
  | 'broken_routes'
  | 'published_version';

export interface BrandTheme {
  developerName: string;
  verifiedBadge: boolean;
  businessPhone: string;
  avatarUrl: string;
  tagline: string;
  defaultGreetingHeader: string;
  primaryColor: string;
  secondaryColor: string;
  buttonStyle: ButtonStyle;
  wallpaperPreset: WallpaperPreset;
  wallpaperCustomUrl: string;
  fontFamily: string;
}

export interface DashboardLayoutConfig {
  visibleMetrics: MetricWidgetId[];
  paneOrder: BuilderPaneId[];
  visiblePanes: Record<BuilderPaneId, boolean>;
}

export type DataFieldType =
  | 'text'
  | 'number'
  | 'dropdown'
  | 'date'
  | 'url'
  | 'media'
  | 'toggle';

export interface DataFieldDef {
  id: string;
  key: string;
  label: string;
  type: DataFieldType;
  options?: string[];
  required?: boolean;
}

export interface EntityItem {
  id: string;
  name: string;
  values: Record<string, string | number | boolean>;
  linkedNodeId?: string;
}

export interface FlowSection {
  id: string;
  name: string;
  color: string;
  icon: string;
  collapsed: boolean;
  order: number;
}

export interface SpecRow {
  id: string;
  label: string;
  value: string;
}

export type ButtonActionType =
  | 'route_node'
  | 'send_media'
  | 'external_url'
  | 'location_pin'
  | 'human_handover'
  | 'trigger_webhook'
  | 'end_flow';

export interface ButtonRoute {
  id: string;
  label: string;
  payloadId: string;
  actionType: ButtonActionType;
  targetNodeId?: string;
  externalUrl?: string;
  mediaUrl?: string;
  mediaName?: string;
  webhookEndpoint?: string;
  locationData?: {
    name: string;
    address: string;
    latitude: string;
    longitude: string;
  };
}

export interface ListRow {
  id: string;
  title: string;
  description: string;
  payloadId: string;
  actionType: ButtonActionType;
  targetNodeId?: string;
  externalUrl?: string;
}

export interface ListSection {
  id: string;
  title: string;
  rows: ListRow[];
}

export interface TriggerRule {
  id: string;
  matchType: 'exact' | 'contains' | 'regex';
  keywords: string[];
  adCampaignRefId?: string;
  qrParam?: string;
}

export type FlowNodeType =
  | 'welcome'
  | 'quick_reply'
  | 'list_message'
  | 'entity_card'
  | 'media_pdf'
  | 'location_pin'
  | 'post_booking'
  | 'custom_text'
  | 'external_link';

export interface FlowNode {
  id: string;
  sectionId: string;
  title: string;
  type: FlowNodeType;
  linkedEntityId?: string;
  headerType: 'none' | 'text' | 'image' | 'pdf';
  headerText: string;
  headerMediaUrl: string;
  headerMediaName: string;
  subheader: string;
  bodyText: string;
  footerText: string;
  specRows: SpecRow[];
  buttons: ButtonRoute[];
  listButtonText: string;
  listSections: ListSection[];
  locationPin: {
    name: string;
    address: string;
    latitude: string;
    longitude: string;
  };
  externalUrl: string;
  externalUrlLabel: string;
  triggers: TriggerRule[];
  webhookPayloadMap?: string;
  order: number;
}

export interface VersionSnapshot {
  id: string;
  versionNumber: number;
  label: string;
  publishedAt: string;
  note: string;
  snapshotJson: string;
}

export interface WorkspaceConfig {
  id: string;
  name: string;
  templateOrigin: 'blank' | 'nyati_10' | 'custom';
  createdAt: string;
  updatedAt: string;
  brand: BrandTheme;
  dashboard: DashboardLayoutConfig;
  entryNodeId: string;
  dataSchema: DataFieldDef[];
  entities: EntityItem[];
  sections: FlowSection[];
  nodes: FlowNode[];
  publishedVersion: number;
  publishedSnapshotJson?: string;
  versionHistory: VersionSnapshot[];
}

export interface BuilderRootState {
  activeWorkspaceId: string;
  builderMode: BuilderMode;
  workspaces: WorkspaceConfig[];
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  nodeId?: string;
  nodeTitle?: string;
  field?: string;
  message: string;
}
