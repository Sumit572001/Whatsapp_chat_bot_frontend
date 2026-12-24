import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Stats
  getStats: () => axios.get(`${API_BASE}/stats`).then(r => r.data),

  // Conversations
  getConversations: () => axios.get(`${API_BASE}/conversations`).then(r => r.data),
  getThread: (phone) => axios.get(`${API_BASE}/conversations/${phone}`).then(r => r.data),
  sendAgentReply: (phone, message) => axios.post(`${API_BASE}/conversations/${phone}/reply`, { message }).then(r => r.data),
  toggleTakeover: (phone, takeover) => axios.post(`${API_BASE}/conversations/${phone}/takeover`, { takeover }).then(r => r.data),

  // Projects
  getProjects: () => axios.get(`${API_BASE}/projects`).then(r => r.data),
  createProject: (data) => axios.post(`${API_BASE}/projects`, data).then(r => r.data),
  updateProject: (id, data) => axios.put(`${API_BASE}/projects/${id}`, data).then(r => r.data),
  deleteProject: (id) => axios.delete(`${API_BASE}/projects/${id}`).then(r => r.data),

  // Tickets & Query Templates
  getTickets: () => axios.get(`${API_BASE}/tickets`).then(r => r.data),
  updateTicketStatus: (id, status, notes = '', notifyCustomer = false) => 
    axios.put(`${API_BASE}/tickets/${id}/status`, { status, notes, notifyCustomer }).then(r => r.data),
  getQueryTemplates: () => axios.get(`${API_BASE}/tickets/templates`).then(r => r.data),
  createQueryTemplate: (data) => axios.post(`${API_BASE}/tickets/templates`, data).then(r => r.data),
  updateQueryTemplate: (templateId, data) => axios.put(`${API_BASE}/tickets/templates/${templateId}`, data).then(r => r.data),
  deleteQueryTemplate: (templateId) => axios.delete(`${API_BASE}/tickets/templates/${templateId}`).then(r => r.data),
  sendQueryTemplate: (id, data) => axios.post(`${API_BASE}/tickets/${id}/send-template`, data).then(r => r.data),

  // Call Back Requests & Templates
  getCallbacks: () => axios.get(`${API_BASE}/callbacks`).then(r => r.data),
  getCallbackTemplates: () => axios.get(`${API_BASE}/callbacks/templates`).then(r => r.data),
  createCallbackTemplate: (data) => axios.post(`${API_BASE}/callbacks/templates`, data).then(r => r.data),
  updateCallbackTemplate: (templateId, data) => axios.put(`${API_BASE}/callbacks/templates/${templateId}`, data).then(r => r.data),
  deleteCallbackTemplate: (templateId) => axios.delete(`${API_BASE}/callbacks/templates/${templateId}`).then(r => r.data),
  sendCallbackTemplate: (id, data) => axios.post(`${API_BASE}/callbacks/${id}/send-template`, data).then(r => r.data),

  // Site Visits & OTP + Sales Contacts
  getSiteVisits: () => axios.get(`${API_BASE}/site-visits`).then(r => r.data),
  updateSiteVisit: (id, data) => axios.patch(`${API_BASE}/site-visits/${id}`, data).then(r => r.data),
  sendSiteVisitToSales: (id, data) => axios.post(`${API_BASE}/site-visits/${id}/send-sales`, data).then(r => r.data),
  verifySiteVisitOtp: (id, otp) => axios.post(`${API_BASE}/site-visits/${id}/verify-otp`, { otp }).then(r => r.data),
  deleteSiteVisit: (id) => axios.delete(`${API_BASE}/site-visits/${id}`).then(r => r.data),
  addSalesContact: (data) => axios.post(`${API_BASE}/site-visits/contacts`, data).then(r => r.data),
  deleteSalesContact: (contactId) => axios.delete(`${API_BASE}/site-visits/contacts/${contactId}`).then(r => r.data),

  // Knowledge Base
  getKnowledgeBase: () => axios.get(`${API_BASE}/knowledge-base`).then(r => r.data),
  createKnowledgeDoc: (data) => axios.post(`${API_BASE}/knowledge-base`, data).then(r => r.data),
  updateKnowledgeDoc: (id, data) => axios.put(`${API_BASE}/knowledge-base/${id}`, data).then(r => r.data),
  deleteKnowledgeDoc: (id) => axios.delete(`${API_BASE}/knowledge-base/${id}`).then(r => r.data),

  // Project Documents & Brochures (AI RAG)
  getProjectDocuments: (projectId) => axios.get(`${API_BASE}/project-documents`, { params: projectId ? { projectId } : {} }).then(r => r.data),
  uploadProjectDocument: (formData) => axios.post(`${API_BASE}/project-documents/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  deleteProjectDocument: (id) => axios.delete(`${API_BASE}/project-documents/${id}`).then(r => r.data),
  downloadProjectDocumentUrl: (id) => `${API_BASE}/project-documents/${id}/download`,

  // Settings
  getSettings: () => axios.get(`${API_BASE}/settings`).then(r => r.data),
  saveSettings: (data) => axios.post(`${API_BASE}/settings`, data).then(r => r.data),

  // Bot Flow & Custom Responses
  getBotFlow: () => axios.get(`${API_BASE}/bot-flow`).then(r => r.data),
  saveBotFlow: (data) => axios.post(`${API_BASE}/bot-flow`, data).then(r => r.data),
  resetBotFlow: () => axios.post(`${API_BASE}/bot-flow/reset`).then(r => r.data),
  uploadBotFlowPhoto: (formData) => axios.post(`${API_BASE}/bot-flow/upload-photo`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),

  // Broadcast Campaigns
  sendBroadcast: (data) => axios.post(`${API_BASE}/broadcast`, data).then(r => r.data),
  getCampaigns: () => axios.get(`${API_BASE}/broadcast/history`).then(r => r.data),

  // Festivals & Auto-Greetings Calendar
  getFestivals: (year, month) => axios.get(`${API_BASE}/festivals`, { params: { year, month } }).then(r => r.data),
  getFestivalById: (id) => axios.get(`${API_BASE}/festivals/${id}`).then(r => r.data),
  createFestival: (data) => axios.post(`${API_BASE}/festivals`, data).then(r => r.data),
  updateFestival: (id, data) => axios.put(`${API_BASE}/festivals/${id}`, data).then(r => r.data),
  deleteFestival: (id) => axios.delete(`${API_BASE}/festivals/${id}`).then(r => r.data),
  generateAIWish: (id) => axios.post(`${API_BASE}/festivals/${id}/generate-ai-wish`).then(r => r.data),
  generateCustomAIWish: (festivalName, festivalDate) => axios.post(`${API_BASE}/festivals/generate-ai-wish`, { festivalName, festivalDate }).then(r => r.data),
  triggerFestivalBroadcast: (id, testPhone) => axios.post(`${API_BASE}/festivals/${id}/send-now`, { testPhone }).then(r => r.data),

  // Oliver AI Studio (Custom Gemini Training, Books, Websites & Algorithm)
  getOliverOverview: () => axios.get(`${API_BASE}/oliver/overview`).then(r => r.data),
  getOliverFolders: () => axios.get(`${API_BASE}/oliver/folders`).then(r => r.data),
  createOliverFolder: (data) => axios.post(`${API_BASE}/oliver/folders`, data).then(r => r.data),
  deleteOliverFolder: (id) => axios.delete(`${API_BASE}/oliver/folders/${id}`).then(r => r.data),
  uploadOliverDocument: (formData) => axios.post(`${API_BASE}/oliver/documents/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  downloadOliverDocumentUrl: (id) => `${API_BASE}/oliver/documents/${id}/download`,
  deleteOliverDocument: (id) => axios.delete(`${API_BASE}/oliver/documents/${id}`).then(r => r.data),
  crawlOliverWebsite: (data) => axios.post(`${API_BASE}/oliver/websites/crawl`, data).then(r => r.data),
  deleteOliverWebsite: (id) => axios.delete(`${API_BASE}/oliver/websites/${id}`).then(r => r.data),
  addOliverTrainingExample: (data) => axios.post(`${API_BASE}/oliver/training-examples`, data).then(r => r.data),
  deleteOliverTrainingExample: (id) => axios.delete(`${API_BASE}/oliver/training-examples/${id}`).then(r => r.data),
  updateOliverAlgorithm: (data) => axios.put(`${API_BASE}/oliver/algorithm`, data).then(r => r.data),
  trainOliverModel: () => axios.post(`${API_BASE}/oliver/train`).then(r => r.data),
  chatWithOliver: (message, projectId = null) => axios.post(`${API_BASE}/oliver/chat`, { message, projectId }).then(r => r.data),
  clearOliverChat: () => axios.delete(`${API_BASE}/oliver/chat`).then(r => r.data),

  // Oliver Data Section (Algorithm: Sales/Human, Technical & 60% Token Auto-Shift)
  getOliverData: () => axios.get(`${API_BASE}/oliver/data`).then(r => r.data),
  addOliverDataInstruction: (section, data) => axios.post(`${API_BASE}/oliver/data/${section}/instructions`, data).then(r => r.data),
  updateOliverDataItem: (id, data) => axios.patch(`${API_BASE}/oliver/data/items/${id}`, data).then(r => r.data),
  deleteOliverDataItem: (id) => axios.delete(`${API_BASE}/oliver/data/items/${id}`).then(r => r.data),
  addOliverDataContext: (section, formData) => axios.post(`${API_BASE}/oliver/data/${section}/context`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  updateOliverTokenPolicy: (data) => axios.put(`${API_BASE}/oliver/data/token-policy`, data).then(r => r.data),

  // Reports
  exportTicketsUrl: `${API_BASE}/reports/tickets/csv`,
  exportConversationsUrl: `${API_BASE}/reports/conversations/csv`,

  // Simulator
  simulatorSend: (data) => axios.post(`${API_BASE}/simulator/send`, data).then(r => r.data),
  simulatorReset: (phone) => axios.post(`${API_BASE}/simulator/reset`, { phone }).then(r => r.data),

  // Health
  checkHealth: () => axios.get(`${API_BASE}/health`).then(r => r.data),

  // Admin Auth
  login: (userId, password) => axios.post(`${API_BASE}/auth/login`, { userId, password }).then(r => r.data),
  verifyAuth: (token) => axios.get(`${API_BASE}/auth/verify`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.data),
  logout: (token) => axios.post(`${API_BASE}/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.data),
};

// Resolve relative backend media URLs (e.g. /api/bot-flow/media/...) against API_BASE
// so cross-origin/subpath server builds fetch images from the backend host instead of frontend origin.
export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;

  const cleanApiBase = String(API_BASE || '/api').replace(/\/+$/, '');
  if (trimmed.startsWith('/api/')) {
    return `${cleanApiBase}${trimmed.slice(4)}`;
  }
  if (trimmed.startsWith('/')) {
    return `${cleanApiBase.replace(/\/api$/i, '')}${trimmed}`;
  }
  return trimmed;
}

// WebSocket Real-time subscriber
export function createWebSocketConnection(onEvent) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws`;

  let ws = null;
  let reconnectTimer = null;

  function connect() {
    try {
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[WS] Connected to backend gateway');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (onEvent) onEvent(data);
        } catch (e) {}
      };

      ws.onclose = () => {
        console.log('[WS] Disconnected, retrying in 3s...');
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      reconnectTimer = setTimeout(connect, 3000);
    }
  }

  connect();

  return {
    close: () => {
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    }
  };
}

