import {
  BrandTheme,
  DashboardLayoutConfig,
  DataFieldDef,
  EntityItem,
  FlowNode,
  FlowSection,
  WorkspaceConfig
} from './types';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayoutConfig = {
  visibleMetrics: [
    'active_sections',
    'total_nodes',
    'total_entities',
    'total_buttons',
    'broken_routes',
    'published_version'
  ],
  paneOrder: ['tree', 'editor', 'simulator'],
  visiblePanes: {
    tree: true,
    editor: true,
    simulator: true,
    warnings: true,
    stats: true,
    data_quick: false
  }
};

export function createDefaultBrand(overrides: Partial<BrandTheme> = {}): BrandTheme {
  return {
    developerName: 'Your Brand Residences',
    verifiedBadge: true,
    businessPhone: '+91 98000 00000',
    avatarUrl: '',
    tagline: 'Official WhatsApp Concierge',
    defaultGreetingHeader: 'Welcome to Official Concierge',
    primaryColor: '#059669',
    secondaryColor: '#075E54',
    buttonStyle: 'rounded',
    wallpaperPreset: 'whatsapp_classic',
    wallpaperCustomUrl: '',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    ...overrides
  };
}

export function createEmptyNode(sectionId: string, partial: Partial<FlowNode> = {}): FlowNode {
  return {
    id: partial.id || uid('node'),
    sectionId,
    title: partial.title || 'New Screen',
    type: partial.type || 'quick_reply',
    linkedEntityId: partial.linkedEntityId || '',
    headerType: partial.headerType || 'text',
    headerText: partial.headerText ?? '',
    headerMediaUrl: partial.headerMediaUrl || '',
    headerMediaName: partial.headerMediaName || '',
    subheader: partial.subheader || '',
    bodyText: partial.bodyText ?? 'Hello! Choose an option below to continue.',
    footerText: partial.footerText || '',
    specRows: partial.specRows || [],
    buttons: partial.buttons || [],
    listButtonText: partial.listButtonText || 'Explore Options',
    listSections: partial.listSections || [],
    locationPin: partial.locationPin || {
      name: '',
      address: '',
      latitude: '',
      longitude: ''
    },
    externalUrl: partial.externalUrl || '',
    externalUrlLabel: partial.externalUrlLabel || 'Open Link',
    triggers: partial.triggers || [],
    webhookPayloadMap: partial.webhookPayloadMap || '',
    order: partial.order ?? 0
  };
}

export function createBlankWorkspace(workspaceName = 'Blank Developer Workspace'): WorkspaceConfig {
  const now = new Date().toISOString();
  const secId = 'sec_entry';
  const entryId = 'screen_1_welcome';

  const dataSchema: DataFieldDef[] = [
    { id: 'fld_project_name', key: 'project_name', label: 'Project Name', type: 'text', required: true },
    { id: 'fld_price', key: 'price', label: 'Starting Price', type: 'text' },
    { id: 'fld_rera', key: 'rera_id', label: 'MahaRERA ID', type: 'text' },
    { id: 'fld_possession', key: 'possession', label: 'Possession', type: 'text' },
    { id: 'fld_brochure', key: 'brochure_url', label: 'Brochure PDF', type: 'media' }
  ];

  const welcomeNode = createEmptyNode(secId, {
    id: entryId,
    title: 'Welcome Menu',
    type: 'welcome',
    headerType: 'text',
    headerText: 'Official WhatsApp Desk',
    bodyText: 'Namaste! Welcome to {{developer_name}}.\n\nHow can we help you today?',
    footerText: 'Select an option below',
    buttons: [
      {
        id: uid('btn'),
        label: 'Explore Projects',
        payloadId: 'btn_explore',
        actionType: 'end_flow'
      }
    ],
    triggers: [
      {
        id: uid('trg'),
        matchType: 'exact',
        keywords: ['hi', 'hello', 'menu', 'start'],
        adCampaignRefId: 'AD_FRONT_DOOR',
        qrParam: 'qr_main'
      }
    ],
    order: 0
  });

  return {
    id: uid('ws'),
    name: workspaceName,
    templateOrigin: 'blank',
    createdAt: now,
    updatedAt: now,
    brand: createDefaultBrand(),
    dashboard: { ...DEFAULT_DASHBOARD_LAYOUT },
    entryNodeId: entryId,
    dataSchema,
    entities: [],
    sections: [
      {
        id: secId,
        name: 'Entry Menus',
        color: '#059669',
        icon: 'Home',
        collapsed: false,
        order: 0
      }
    ],
    nodes: [welcomeNode],
    publishedVersion: 1,
    versionHistory: []
  };
}

interface SeedProjectSpec {
  id: string;
  nodeId: string;
  name: string;
  zone: string;
  zoneGroup: string;
  configuration: string;
  carpetArea: string;
  price: string;
  budgetTier: string;
  possession: string;
  reraId: string;
  towers: string;
  amenities: string;
  paymentPlan: string;
  brochureUrl: string;
  videoTourUrl: string;
  contactPerson: string;
}

const NYATI_10_PROJECTS: SeedProjectSpec[] = [
  {
    id: 'ent_exuberance_iv',
    nodeId: 'proj_exuberance_iv',
    name: 'Nyati Exuberance IV',
    zone: 'Undri, Pune',
    zoneGroup: 'South-East Pune',
    configuration: '2 & 3 BHK Homes',
    carpetArea: '745 – 1,085 sq.ft.',
    price: '₹68 Lakhs*',
    budgetTier: 'Under ₹90L',
    possession: 'Dec 2027',
    reraId: 'P52100051204',
    towers: '4 High-Rise Towers (22 Floors)',
    amenities: 'Clubhouse, Infinity Pool, Kids Arena, Jogging Track',
    paymentPlan: 'Construction Linked Plan (CLP)',
    brochureUrl: 'https://example.com/brochures/nyati-exuberance-iv.pdf',
    videoTourUrl: 'https://example.com/tours/exuberance-iv',
    contactPerson: 'Aarav Kulkarni • +91 98220 11001'
  },
  {
    id: 'ent_esteban_ii',
    nodeId: 'proj_esteban_ii',
    name: 'Nyati Esteban II',
    zone: 'Undri, Pune',
    zoneGroup: 'South-East Pune',
    configuration: '3 & 3.5 BHK',
    carpetArea: '1,180 – 1,490 sq.ft.',
    price: '₹1.15 Cr*',
    budgetTier: '₹90L – ₹1.8Cr',
    possession: 'Mar 2027',
    reraId: 'P52100048811',
    towers: '3 Signature Towers',
    amenities: 'Rooftop Lounge, Squash Court, Landscaped Podium',
    paymentPlan: '20:60:20 Subvention Option',
    brochureUrl: 'https://example.com/brochures/nyati-esteban-ii.pdf',
    videoTourUrl: 'https://example.com/tours/esteban-ii',
    contactPerson: 'Meera Joshi • +91 98220 11002'
  },
  {
    id: 'ent_esteban_iii',
    nodeId: 'proj_esteban_iii',
    name: 'Nyati Esteban III',
    zone: 'Undri, Pune',
    zoneGroup: 'South-East Pune',
    configuration: '3 & 4 BHK',
    carpetArea: '1,340 – 1,820 sq.ft.',
    price: '₹1.42 Cr*',
    budgetTier: '₹90L – ₹1.8Cr',
    possession: 'Sep 2028',
    reraId: 'P52100054320',
    towers: '2 Sky Towers',
    amenities: 'Heated Pool, Co-working Pavilion, Spa & Gym',
    paymentPlan: 'Construction Linked Plan (CLP)',
    brochureUrl: 'https://example.com/brochures/nyati-esteban-iii.pdf',
    videoTourUrl: 'https://example.com/tours/esteban-iii',
    contactPerson: 'Meera Joshi • +91 98220 11003'
  },
  {
    id: 'ent_era_iv',
    nodeId: 'proj_era_iv',
    name: 'Nyati Era IV',
    zone: 'Dhanori, Pune',
    zoneGroup: 'East Pune',
    configuration: '2 & 3 BHK Smart',
    carpetArea: '710 – 980 sq.ft.',
    price: '₹72 Lakhs*',
    budgetTier: 'Under ₹90L',
    possession: 'Jun 2027',
    reraId: 'P52100052109',
    towers: '5 Residential Wings',
    amenities: 'Solar Amphitheatre, EV Charging, Multi-purpose Turf',
    paymentPlan: '10:80:10 Flexi Plan',
    brochureUrl: 'https://example.com/brochures/nyati-era-iv.pdf',
    videoTourUrl: 'https://example.com/tours/era-iv',
    contactPerson: 'Rohan Deshmukh • +91 98220 11004'
  },
  {
    id: 'ent_equinox_i',
    nodeId: 'proj_equinox_i',
    name: 'Nyati Equinox I',
    zone: 'Bavdhan, Pune',
    zoneGroup: 'West Pune',
    configuration: '2, 3 & 4 BHK',
    carpetArea: '890 – 1,710 sq.ft.',
    price: '₹1.28 Cr*',
    budgetTier: '₹90L – ₹1.8Cr',
    possession: 'Dec 2026',
    reraId: 'P52100046218',
    towers: '6 Hill-View Towers',
    amenities: 'Hilltop Club, Olympic Pool, Reflexology Park',
    paymentPlan: 'Construction Linked Plan (CLP)',
    brochureUrl: 'https://example.com/brochures/nyati-equinox-i.pdf',
    videoTourUrl: 'https://example.com/tours/equinox-i',
    contactPerson: 'Sneha Patil • +91 98220 11005'
  },
  {
    id: 'ent_emerald_iii',
    nodeId: 'proj_emerald_iii',
    name: 'Nyati Emerald III',
    zone: 'Baner, Pune',
    zoneGroup: 'West Pune',
    configuration: '3 & 4 BHK Luxury',
    carpetArea: '1,290 – 1,980 sq.ft.',
    price: '₹1.68 Cr*',
    budgetTier: '₹90L – ₹1.8Cr',
    possession: 'Aug 2027',
    reraId: 'P52100050912',
    towers: '3 Green Gold Towers',
    amenities: 'Baner Express Entry, Botanical Deck, Indoor Badminton',
    paymentPlan: '25:50:25 Milestone Plan',
    brochureUrl: 'https://example.com/brochures/nyati-emerald-iii.pdf',
    videoTourUrl: 'https://example.com/tours/emerald-iii',
    contactPerson: 'Vikram Gokhale • +91 98220 11006'
  },
  {
    id: 'ent_evania',
    nodeId: 'proj_evania',
    name: 'Nyati Evania',
    zone: 'Sadashiv Peth, Pune',
    zoneGroup: 'Central & South Pune',
    configuration: '3 & 4 BHK Heritage',
    carpetArea: '1,450 – 2,120 sq.ft.',
    price: '₹2.65 Cr*',
    budgetTier: '₹1.8Cr+ Luxury',
    possession: 'Nov 2027',
    reraId: 'P52100053188',
    towers: 'Boutique Single Tower',
    amenities: 'Automated Tower Parking, Terrace Yoga Deck, Concierge',
    paymentPlan: 'Bespoke Milestone Plan',
    brochureUrl: 'https://example.com/brochures/nyati-evania.pdf',
    videoTourUrl: 'https://example.com/tours/evania',
    contactPerson: 'Ananya Chitale • +91 98220 11007'
  },
  {
    id: 'ent_evoque',
    nodeId: 'proj_evoque',
    name: 'Nyati Evoque',
    zone: 'Kalyani Nagar, Pune',
    zoneGroup: 'East Pune',
    configuration: '3.5 & 4.5 BHK',
    carpetArea: '1,920 – 2,850 sq.ft.',
    price: '₹3.90 Cr*',
    budgetTier: '₹1.8Cr+ Luxury',
    possession: 'Ready / Finishing',
    reraId: 'P52100041990',
    towers: '2 Ultra-Luxury Towers',
    amenities: 'Private Elevator Lobby, Temperature-Controlled Pool, Cigar Lounge',
    paymentPlan: '20:80 Possession Linked',
    brochureUrl: 'https://example.com/brochures/nyati-evoque.pdf',
    videoTourUrl: 'https://example.com/tours/evoque',
    contactPerson: 'Karan Malhotra • +91 98220 11008'
  },
  {
    id: 'ent_elenor',
    nodeId: 'proj_elenor',
    name: 'Nyati Elenor',
    zone: 'Lulla Nagar, Pune',
    zoneGroup: 'Central & South Pune',
    configuration: '3 & 4 BHK Sky Homes',
    carpetArea: '1,510 – 2,240 sq.ft.',
    price: '₹2.35 Cr*',
    budgetTier: '₹1.8Cr+ Luxury',
    possession: 'May 2028',
    reraId: 'P52100055011',
    towers: '2 Landmark Towers',
    amenities: 'Glass Skywalk, Library Cafe, Banquet Terrace',
    paymentPlan: 'Construction Linked Plan (CLP)',
    brochureUrl: 'https://example.com/brochures/nyati-elenor.pdf',
    videoTourUrl: 'https://example.com/tours/elenor',
    contactPerson: 'Neha Sharma • +91 98220 11009'
  },
  {
    id: 'ent_emblem',
    nodeId: 'proj_emblem',
    name: 'Nyati Emblem',
    zone: 'Sahakar Nagar-2, Pune',
    zoneGroup: 'Central & South Pune',
    configuration: '3 BHK Boutique',
    carpetArea: '1,210 – 1,430 sq.ft.',
    price: '₹1.95 Cr*',
    budgetTier: '₹1.8Cr+ Luxury',
    possession: 'Feb 2027',
    reraId: 'P52100049301',
    towers: 'Boutique Mid-Rise Wing',
    amenities: 'Senior Citizen Plaza, Fitness Studio, 24x7 Security',
    paymentPlan: 'Construction Linked Plan (CLP)',
    brochureUrl: 'https://example.com/brochures/nyati-emblem.pdf',
    videoTourUrl: 'https://example.com/tours/emblem',
    contactPerson: 'Siddharth Joshi • +91 98220 11010'
  }
];

export function createNyatiPune10Workspace(workspaceName = 'Nyati Group Pune (10 Projects)'): WorkspaceConfig {
  const now = new Date().toISOString();

  const secEntry = 'sec_entry';
  const secDiscovery = 'sec_discovery';
  const secProjects = 'sec_projects';
  const secTemplates = 'sec_post_booking';

  const dataSchema: DataFieldDef[] = [
    { id: 'f_name', key: 'project_name', label: 'Project Name', type: 'text', required: true },
    { id: 'f_zone', key: 'zone', label: 'Location / Zone', type: 'text', required: true },
    { id: 'f_config', key: 'configuration', label: 'Configuration', type: 'text' },
    { id: 'f_carpet', key: 'carpet_area', label: 'Carpet Area', type: 'text' },
    { id: 'f_price', key: 'price', label: 'Starting Price', type: 'text', required: true },
    { id: 'f_tier', key: 'budget_tier', label: 'Budget Tier', type: 'dropdown', options: ['Under ₹90L', '₹90L – ₹1.8Cr', '₹1.8Cr+ Luxury'] },
    { id: 'f_poss', key: 'possession', label: 'Possession', type: 'text' },
    { id: 'f_rera', key: 'rera_id', label: 'MahaRERA ID', type: 'text' },
    { id: 'f_towers', key: 'towers', label: 'Towers', type: 'text' },
    { id: 'f_amenities', key: 'amenities', label: 'Key Amenities', type: 'text' },
    { id: 'f_pay', key: 'payment_plan', label: 'Payment Plan', type: 'text' },
    { id: 'f_brochure', key: 'brochure_url', label: 'Brochure PDF', type: 'media' },
    { id: 'f_video', key: 'video_tour_url', label: 'Video Tour URL', type: 'url' },
    { id: 'f_contact', key: 'contact_person', label: 'Contact Person', type: 'text' }
  ];

  const entities: EntityItem[] = NYATI_10_PROJECTS.map((p) => ({
    id: p.id,
    name: p.name,
    linkedNodeId: p.nodeId,
    values: {
      project_name: p.name,
      zone: p.zone,
      configuration: p.configuration,
      carpet_area: p.carpetArea,
      price: p.price,
      budget_tier: p.budgetTier,
      possession: p.possession,
      rera_id: p.reraId,
      towers: p.towers,
      amenities: p.amenities,
      payment_plan: p.paymentPlan,
      brochure_url: p.brochureUrl,
      video_tour_url: p.videoTourUrl,
      contact_person: p.contactPerson
    }
  }));

  const welcomeNode = createEmptyNode(secEntry, {
    id: 'screen_1_welcome',
    title: 'Welcome Entry Menu',
    type: 'welcome',
    headerType: 'text',
    headerText: 'Nyati Group • Pune Homes',
    subheader: 'Official WhatsApp Front Door',
    bodyText: 'Namaste! Welcome to *{{developer_name}}*.\n\nExplore our 10 landmark residential developments across Pune. Choose how you want to start:',
    footerText: '25+ Years • ISO & IGBC Certified',
    buttons: [
      {
        id: 'btn_w_zone',
        label: 'Explore by Zone',
        payloadId: 'explore_zone',
        actionType: 'route_node',
        targetNodeId: 'screen_1a_zones'
      },
      {
        id: 'btn_w_budget',
        label: 'Search by Budget',
        payloadId: 'search_budget',
        actionType: 'route_node',
        targetNodeId: 'screen_1b_budget'
      },
      {
        id: 'btn_w_callback',
        label: 'Request Callback',
        payloadId: 'request_callback',
        actionType: 'route_node',
        targetNodeId: 'screen_callback'
      }
    ],
    triggers: [
      {
        id: 'trg_welcome_1',
        matchType: 'exact',
        keywords: ['hi', 'hello', 'hey', 'namaste', 'start', 'menu'],
        adCampaignRefId: 'META_NYATI_MAIN',
        qrParam: 'nyati_front_door'
      }
    ],
    order: 0
  });

  const zonesListNode = createEmptyNode(secDiscovery, {
    id: 'screen_1a_zones',
    title: 'Explore by Zone (List)',
    type: 'list_message',
    headerType: 'text',
    headerText: 'Pune Residential Zones',
    bodyText: 'Select any zone and project below to view MahaRERA ID, carpet area, starting price, and brochure PDF:',
    footerText: '10 Active Projects Across 4 Zones',
    listButtonText: 'Select Pune Zone',
    listSections: [
      {
        id: 'lsec_se',
        title: 'South-East (Undri)',
        rows: [
          { id: 'r_exub', title: 'Exuberance IV • Undri', description: '2 & 3 BHK • Starting ₹68L*', payloadId: 'proj_exuberance_iv', actionType: 'route_node', targetNodeId: 'proj_exuberance_iv' },
          { id: 'r_est2', title: 'Esteban-II • Undri', description: '3 & 3.5 BHK • Starting ₹1.15Cr*', payloadId: 'proj_esteban_ii', actionType: 'route_node', targetNodeId: 'proj_esteban_ii' },
          { id: 'r_est3', title: 'Esteban-III • Undri', description: '3 & 4 BHK • Starting ₹1.42Cr*', payloadId: 'proj_esteban_iii', actionType: 'route_node', targetNodeId: 'proj_esteban_iii' }
        ]
      },
      {
        id: 'lsec_east',
        title: 'East Pune',
        rows: [
          { id: 'r_era4', title: 'Era IV • Dhanori', description: '2 & 3 BHK Smart • ₹72L*', payloadId: 'proj_era_iv', actionType: 'route_node', targetNodeId: 'proj_era_iv' },
          { id: 'r_evoq', title: 'Evoque • Kalyani Nagar', description: '3.5 & 4.5 BHK • ₹3.90Cr*', payloadId: 'proj_evoque', actionType: 'route_node', targetNodeId: 'proj_evoque' }
        ]
      },
      {
        id: 'lsec_west',
        title: 'West Pune',
        rows: [
          { id: 'r_equi', title: 'Equinox I • Bavdhan', description: '2, 3 & 4 BHK • ₹1.28Cr*', payloadId: 'proj_equinox_i', actionType: 'route_node', targetNodeId: 'proj_equinox_i' },
          { id: 'r_emer', title: 'Emerald III • Baner', description: '3 & 4 BHK Luxury • ₹1.68Cr*', payloadId: 'proj_emerald_iii', actionType: 'route_node', targetNodeId: 'proj_emerald_iii' }
        ]
      },
      {
        id: 'lsec_central',
        title: 'Central & South Pune',
        rows: [
          { id: 'r_evan', title: 'Evania • Sadashiv Peth', description: '3 & 4 BHK Heritage • ₹2.65Cr*', payloadId: 'proj_evania', actionType: 'route_node', targetNodeId: 'proj_evania' },
          { id: 'r_elen', title: 'Elenor • Lulla Nagar', description: '3 & 4 BHK Sky • ₹2.35Cr*', payloadId: 'proj_elenor', actionType: 'route_node', targetNodeId: 'proj_elenor' },
          { id: 'r_embl', title: 'Emblem • Sahakar Nagar2', description: '3 BHK Boutique • ₹1.95Cr*', payloadId: 'proj_emblem', actionType: 'route_node', targetNodeId: 'proj_emblem' }
        ]
      }
    ],
    triggers: [{ id: 'trg_zones', matchType: 'contains', keywords: ['zone', 'location', 'undri', 'baner'] }],
    order: 0
  });

  const budgetListNode = createEmptyNode(secDiscovery, {
    id: 'screen_1b_budget',
    title: 'Search by Budget (List)',
    type: 'list_message',
    headerType: 'text',
    headerText: 'Browse By Budget',
    bodyText: 'Pick a price bracket or project directly to review floor plans and payment schedules:',
    footerText: 'Pre-approved SBI, HDFC & ICICI',
    listButtonText: 'Choose Budget',
    listSections: [
      {
        id: 'bsec_t1',
        title: 'Under ₹90 Lakhs',
        rows: [
          { id: 'br_exub', title: 'Exuberance IV (₹68L*)', description: 'Undri • 2 & 3 BHK Homes', payloadId: 'proj_exuberance_iv', actionType: 'route_node', targetNodeId: 'proj_exuberance_iv' },
          { id: 'br_era4', title: 'Era IV (₹72L*)', description: 'Dhanori • 2 & 3 BHK Smart', payloadId: 'proj_era_iv', actionType: 'route_node', targetNodeId: 'proj_era_iv' }
        ]
      },
      {
        id: 'bsec_t2',
        title: '₹90L – ₹1.8 Cr Premium',
        rows: [
          { id: 'br_est2', title: 'Esteban-II (₹1.15Cr*)', description: 'Undri • 3 & 3.5 BHK', payloadId: 'proj_esteban_ii', actionType: 'route_node', targetNodeId: 'proj_esteban_ii' },
          { id: 'br_equi', title: 'Equinox I (₹1.28Cr*)', description: 'Bavdhan • Hill-View Towers', payloadId: 'proj_equinox_i', actionType: 'route_node', targetNodeId: 'proj_equinox_i' },
          { id: 'br_est3', title: 'Esteban-III (₹1.42Cr*)', description: 'Undri • 3 & 4 BHK', payloadId: 'proj_esteban_iii', actionType: 'route_node', targetNodeId: 'proj_esteban_iii' },
          { id: 'br_emer', title: 'Emerald III (₹1.68Cr*)', description: 'Baner • Luxury Residences', payloadId: 'proj_emerald_iii', actionType: 'route_node', targetNodeId: 'proj_emerald_iii' }
        ]
      },
      {
        id: 'bsec_t3',
        title: '₹1.8 Cr+ Signature',
        rows: [
          { id: 'br_embl', title: 'Emblem (₹1.95Cr*)', description: 'Sahakar Nagar-2 • 3 BHK', payloadId: 'proj_emblem', actionType: 'route_node', targetNodeId: 'proj_emblem' },
          { id: 'br_elen', title: 'Elenor (₹2.35Cr*)', description: 'Lulla Nagar • Sky Homes', payloadId: 'proj_elenor', actionType: 'route_node', targetNodeId: 'proj_elenor' },
          { id: 'br_evan', title: 'Evania (₹2.65Cr*)', description: 'Sadashiv Peth • Heritage', payloadId: 'proj_evania', actionType: 'route_node', targetNodeId: 'proj_evania' },
          { id: 'br_evoq', title: 'Evoque (₹3.90Cr*)', description: 'Kalyani Nagar • Ultra-Lux', payloadId: 'proj_evoque', actionType: 'route_node', targetNodeId: 'proj_evoque' }
        ]
      }
    ],
    triggers: [{ id: 'trg_budget', matchType: 'contains', keywords: ['budget', 'price', 'cost'] }],
    order: 1
  });

  const filterPromptNode = createEmptyNode(secDiscovery, {
    id: 'screen_1c_filter',
    title: 'Filter Prompt & Shortlist',
    type: 'quick_reply',
    headerType: 'text',
    headerText: 'Quick Property Filter',
    bodyText: 'Want to narrow down faster? Jump to Zone directory, Budget tiers, or request an advisor callback.',
    footerText: 'Instant Deterministic Routing',
    buttons: [
      { id: 'btn_f_zone', label: 'Explore by Zone', actionType: 'route_node', payloadId: 'go_zone', targetNodeId: 'screen_1a_zones' },
      { id: 'btn_f_bud', label: 'Search by Budget', actionType: 'route_node', payloadId: 'go_budget', targetNodeId: 'screen_1b_budget' },
      { id: 'btn_f_home', label: 'Main Welcome', actionType: 'route_node', payloadId: 'go_home', targetNodeId: 'screen_1_welcome' }
    ],
    order: 2
  });

  const callbackNode = createEmptyNode(secEntry, {
    id: 'screen_callback',
    title: 'Request Callback Desk',
    type: 'quick_reply',
    headerType: 'text',
    headerText: 'Priority Sales Callback',
    bodyText: 'Thank you for choosing {{developer_name}}!\n\nOur dedicated property advisor will reach out from {{business_phone}}. You can also hand over directly to an executive below:',
    footerText: 'Mon – Sun • 10 AM to 7 PM IST',
    buttons: [
      { id: 'btn_cb_agent', label: 'Talk to Advisor', payloadId: 'handover_sales', actionType: 'human_handover' },
      { id: 'btn_cb_zone', label: 'Browse Zones', payloadId: 'cb_zones', actionType: 'route_node', targetNodeId: 'screen_1a_zones' },
      { id: 'btn_cb_home', label: 'Back to Home', payloadId: 'cb_home', actionType: 'route_node', targetNodeId: 'screen_1_welcome' }
    ],
    order: 1
  });

  const projectNodes: FlowNode[] = NYATI_10_PROJECTS.map((p, idx) =>
    createEmptyNode(secProjects, {
      id: p.nodeId,
      title: p.name,
      type: 'entity_card',
      linkedEntityId: p.id,
      headerType: 'text',
      headerText: '{{project_name}}',
      subheader: '{{zone}}',
      bodyText:
        '*{{project_name}}* — {{configuration}}\n\nStarting at *{{price}}* with {{payment_plan}}.\nKey Amenities: {{amenities}}',
      footerText: 'RERA: {{rera_id}} • {{possession}}',
      specRows: [
        { id: uid('sp'), label: 'Location', value: '{{zone}}' },
        { id: uid('sp'), label: 'Carpet Area', value: '{{carpet_area}}' },
        { id: uid('sp'), label: 'Starting Price', value: '{{price}}' },
        { id: uid('sp'), label: 'Possession', value: '{{possession}}' },
        { id: uid('sp'), label: 'MahaRERA', value: '{{rera_id}}' },
        { id: uid('sp'), label: 'Advisor', value: '{{contact_person}}' }
      ],
      buttons: [
        {
          id: uid('pbtn'),
          label: 'Get Brochure PDF',
          payloadId: `brochure_${p.id}`,
          actionType: 'send_media',
          mediaUrl: '{{brochure_url}}',
          mediaName: `${p.name} Brochure.pdf`
        },
        {
          id: uid('pbtn'),
          label: 'Book Site Visit',
          payloadId: `visit_${p.id}`,
          actionType: 'route_node',
          targetNodeId: 'template_24h_visit'
        },
        {
          id: uid('pbtn'),
          label: 'All Zones Menu',
          payloadId: 'back_zones',
          actionType: 'route_node',
          targetNodeId: 'screen_1a_zones'
        }
      ],
      triggers: [
        {
          id: uid('trg'),
          matchType: 'contains',
          keywords: [p.name.replace('Nyati ', '').toLowerCase()]
        }
      ],
      order: idx
    })
  );

  const template24hVisit = createEmptyNode(secTemplates, {
    id: 'template_24h_visit',
    title: '24h Site Visit Confirmation',
    type: 'post_booking',
    headerType: 'text',
    headerText: 'Site Visit Scheduled',
    bodyText:
      'Namaste! Your VIP site visit with *{{developer_name}}* is queued.\n\nOur relationship desk ({{business_phone}}) will share your gate pass and chauffeur pickup 2 hours before arrival.',
    footerText: 'Template: template_24h_visit',
    specRows: [
      { id: uid('sp'), label: 'Window', value: '24 Hours Before Visit' },
      { id: uid('sp'), label: 'Assistance', value: 'Complimentary Chauffeur + Tour' }
    ],
    buttons: [
      { id: 'btn_t24_home', label: 'Back to Home', payloadId: 't24_home', actionType: 'route_node', targetNodeId: 'screen_1_welcome' },
      { id: 'btn_t24_agent', label: 'Talk to Host', payloadId: 't24_agent', actionType: 'human_handover' }
    ],
    order: 0
  });

  const template90dNurture = createEmptyNode(secTemplates, {
    id: 'template_90d_nurture',
    title: '90d Construction Nurture',
    type: 'post_booking',
    headerType: 'text',
    headerText: 'Milestone Progress Update',
    bodyText:
      'Greetings from *{{developer_name}}*!\n\nHere is your 90-day construction & payment milestone check-in. Explore updated photos or request your RERA progress sheet.',
    footerText: 'Template: template_90d_nurture',
    specRows: [
      { id: uid('sp'), label: 'Cadence', value: '90-Day Construction Update' },
      { id: uid('sp'), label: 'Compliance', value: 'MahaRERA Verified' }
    ],
    buttons: [
      { id: 'btn_t90_zone', label: 'View Projects', payloadId: 't90_zones', actionType: 'route_node', targetNodeId: 'screen_1a_zones' },
      { id: 'btn_t90_cb', label: 'Call Support', payloadId: 't90_cb', actionType: 'route_node', targetNodeId: 'screen_callback' }
    ],
    order: 1
  });

  const sections: FlowSection[] = [
    { id: secEntry, name: 'Entry Menus', color: '#059669', icon: 'Home', collapsed: false, order: 0 },
    { id: secDiscovery, name: 'Zone & Budget Discovery', color: '#0284c7', icon: 'Compass', collapsed: false, order: 1 },
    { id: secProjects, name: '10 Pune Projects', color: '#7c3aed', icon: 'Building2', collapsed: false, order: 2 },
    { id: secTemplates, name: 'Post-Booking Templates', color: '#d97706', icon: 'CalendarCheck', collapsed: false, order: 3 }
  ];

  return {
    id: uid('ws'),
    name: workspaceName,
    templateOrigin: 'nyati_10',
    createdAt: now,
    updatedAt: now,
    brand: createDefaultBrand({
      developerName: 'Nyati Group',
      verifiedBadge: true,
      businessPhone: '+91 98765 43210',
      tagline: 'Luxury Residences & Infrastructure • Pune',
      defaultGreetingHeader: 'Nyati Group • Pune Homes',
      primaryColor: '#059669',
      secondaryColor: '#075E54'
    }),
    dashboard: { ...DEFAULT_DASHBOARD_LAYOUT },
    entryNodeId: 'screen_1_welcome',
    dataSchema,
    entities,
    sections,
    nodes: [
      welcomeNode,
      zonesListNode,
      budgetListNode,
      filterPromptNode,
      callbackNode,
      ...projectNodes,
      template24hVisit,
      template90dNurture
    ],
    publishedVersion: 1,
    versionHistory: []
  };
}
