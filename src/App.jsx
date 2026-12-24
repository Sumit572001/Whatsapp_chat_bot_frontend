import React, { useState, useEffect, useRef } from 'react';
import { PhoneCall, Ticket, X } from 'lucide-react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/views/DashboardView';
import LiveChatView from './components/views/LiveChatView';
import SimulatorView from './components/views/SimulatorView';
import ProjectsView from './components/views/ProjectsView';
import TicketsView from './components/views/TicketsView';
import CallbackView from './components/views/CallbackView';
import SiteVisitsView from './components/views/SiteVisitsView';
import KnowledgeBaseView from './components/views/KnowledgeBaseView';
import SettingsView from './components/views/SettingsView';
import CampaignsView from './components/views/CampaignsView';
import BotFlowView from './components/views/BotFlowView';
import FestivalCalendarView from './components/views/FestivalCalendarView';
import OliverStudioView from './components/views/OliverStudioView';
import LoginPage from './components/LoginPage';
import { api, createWebSocketConnection } from './services/api';

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authUser, setAuthUser] = useState(null);
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('nyati_auth_token') || sessionStorage.getItem('nyati_auth_token') || '');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState([]);
  const [projectDocuments, setProjectDocuments] = useState([]);
  const [backendHealthy, setBackendHealthy] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [siteVisitRefreshKey, setSiteVisitRefreshKey] = useState(0);
  const [liveToast, setLiveToast] = useState(null);
  const toastTimerRef = useRef(null);

  const loadAllData = async () => {
    try {
      const [statsData, projectsData, ticketsData, kbData, projectDocsData, healthData] = await Promise.all([
        api.getStats().catch(() => null),
        api.getProjects().catch(() => []),
        api.getTickets().catch(() => []),
        api.getKnowledgeBase().catch(() => []),
        api.getProjectDocuments().catch(() => []),
        api.checkHealth().catch(() => null)
      ]);

      if (statsData) setStats(statsData);
      if (projectsData) setProjects(projectsData);
      if (ticketsData) setTickets(ticketsData);
      if (kbData) setKnowledgeDocs(kbData);
      if (projectDocsData) setProjectDocuments(projectDocsData);
      setBackendHealthy(!!healthData);
    } catch (err) {
      console.error('Data load error:', err);
    }
  };

  useEffect(() => {
    const verifyExistingToken = async () => {
      const token = localStorage.getItem('nyati_auth_token') || sessionStorage.getItem('nyati_auth_token');
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const res = await api.verifyAuth(token);
        if (res && res.authenticated) {
          setAuthUser(res.user);
          setAuthToken(token);
        } else {
          localStorage.removeItem('nyati_auth_token');
          sessionStorage.removeItem('nyati_auth_token');
        }
      } catch (e) {
        localStorage.removeItem('nyati_auth_token');
        sessionStorage.removeItem('nyati_auth_token');
      } finally {
        setAuthChecking(false);
      }
    };
    verifyExistingToken();
  }, []);

  useEffect(() => {
    if (!authUser) return;

    loadAllData();

    // Check health every 15s
    const healthInterval = setInterval(() => {
      api.checkHealth()
        .then(() => setBackendHealthy(true))
        .catch(() => setBackendHealthy(false));
    }, 15000);

    // WebSocket real-time subscription
    const ws = createWebSocketConnection((event) => {
      console.log('[Live Gateway Event]:', event.type);
      if (event.type === 'new_message' || event.type === 'new_ticket') {
        loadAllData();
      }
      if (event.type === 'new_site_visit' || event.type === 'site_visit_updated') {
        setSiteVisitRefreshKey((k) => k + 1);
      }
      if (event.type === 'new_site_visit') {
        const p = event.payload || event;
        setLiveToast({
          id: p.visitId || Date.now(),
          targetTab: 'site-visits',
          ticketNumber: p.visitRef || '',
          customerName: p.customerName || 'Customer',
          phone: p.phone || '',
          isCallback: false,
          title: `🔐 New Site Visit OTP: ${p.otp || ''}`,
          message: `${p.customerName || 'Customer'} (${p.phone}) requested a site visit (${p.siteName || 'General'}). OTP: ${p.otp}`
        });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setLiveToast(null), 12000);
      }
      if (event.type === 'new_ticket') {
        const p = event.payload || event;
        const isCallback = p.isCallback || p.category === 'Callback Request';
        setLiveToast({
          id: p.ticketId || Date.now(),
          ticketId: p.ticketId || null,
          ticketNumber: p.ticketNumber || '',
          customerName: p.customerName || 'Customer',
          phone: p.phone || '',
          isCallback,
          title: isCallback ? '📞 New Callback Request!' : '🎫 New Customer Query',
          message: isCallback
            ? `${p.customerName || 'Customer'} (${p.phone}) ne callback request kiya hai. Call karne ke liye click karein.`
            : `${p.customerName || 'Customer'} (${p.phone}): ${p.subject || 'New inquiry'}`
        });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setLiveToast(null), 12000);
      }
    });

    return () => {
      clearInterval(healthInterval);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      ws.close();
    };
  }, [authUser]);

  const handleLoginSuccess = (user, token) => {
    setAuthUser(user);
    setAuthToken(token);
  };

  const handleLogout = async () => {
    try {
      if (authToken) await api.logout(authToken);
    } catch (e) {}
    localStorage.removeItem('nyati_auth_token');
    sessionStorage.removeItem('nyati_auth_token');
    setAuthUser(null);
    setAuthToken('');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
        <p className="text-xs text-emerald-300 font-medium tracking-wide">Verifying Nyati Executive Session...</p>
      </div>
    );
  }

  if (!authUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const openCallbacksCount = tickets.filter(
    (t) => t.category === 'Callback Request' && t.status === 'Open'
  ).length;

  const openAlertsCount = tickets.filter((t) => t.status === 'Open').length;

  const orderedNotifications = [...tickets].sort((a, b) => {
    const aOpen = a.status === 'Open' ? 1 : 0;
    const bOpen = b.status === 'Open' ? 1 : 0;
    if (aOpen !== bOpen) return bOpen - aOpen;
    return String(b.created_at || '').localeCompare(String(a.created_at || ''));
  });

  const handleOpenTicket = (ticketId = null) => {
    setSelectedTicketId(ticketId);
    setActiveTab('tickets');
    setLiveToast(null);
  };

  return (
    <div className="h-screen max-h-screen bg-[#F9F9F7] flex flex-col text-slate-800 overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        notifications={orderedNotifications}
        unreadCount={openAlertsCount}
        onSelectNotification={(ticketId) => handleOpenTicket(ticketId)}
        onOpenTickets={() => handleOpenTicket(null)}
      />

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          stats={stats}
          openCallbacksCount={openCallbacksCount}
          authUser={authUser}
          onLogout={handleLogout}
        />

        {/* Center Main View Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 min-h-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              projects={projects}
              tickets={tickets}
              onTabChange={setActiveTab}
              onSelectTicket={(ticketId) => handleOpenTicket(ticketId)}
            />
          )}

          {activeTab === 'live-chat' && (
            <LiveChatView
              onEventOccurred={loadAllData}
            />
          )}

          {activeTab === 'simulator' && (
            <SimulatorView
              onEventOccurred={loadAllData}
            />
          )}

          {activeTab === 'bot-flow' && (
            <BotFlowView
              onTabChange={setActiveTab}
            />
          )}

          {activeTab === 'campaigns' && (
            <CampaignsView
              projects={projects}
            />
          )}

          {activeTab === 'festivals' && (
            <FestivalCalendarView />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              projects={projects}
              projectDocuments={projectDocuments}
              onRefresh={loadAllData}
              onTabChange={setActiveTab}
            />
          )}

          {activeTab === 'tickets' && (
            <TicketsView
              tickets={tickets}
              onRefresh={loadAllData}
              selectedTicketId={selectedTicketId}
            />
          )}

          {activeTab === 'callback' && (
            <CallbackView
              tickets={tickets}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'site-visits' && (
            <SiteVisitsView
              projects={projects}
              refreshSignal={siteVisitRefreshKey}
            />
          )}

          {activeTab === 'knowledge' && (
            <KnowledgeBaseView
              knowledgeDocs={knowledgeDocs}
              projectDocuments={projectDocuments}
              projects={projects}
              onRefresh={loadAllData}
              onTabChange={setActiveTab}
            />
          )}

          {activeTab === 'oliver' && (
            <OliverStudioView projects={projects} />
          )}

          {activeTab === 'settings' && (
            <SettingsView />
          )}
        </main>
      </div>

      {/* Real-time Floating Notification Toast */}
      {liveToast && (
        <div className="fixed bottom-5 right-5 z-50 w-80 sm:w-96 rounded-2xl bg-white border-2 border-rose-300 shadow-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  liveToast.isCallback
                    ? 'bg-rose-600 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {liveToast.isCallback ? (
                  <PhoneCall className="w-4 h-4 animate-pulse" />
                ) : (
                  <Ticket className="w-4 h-4" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{liveToast.title}</p>
                {liveToast.ticketNumber && (
                  <p className="text-[10px] font-mono text-emerald-700 font-semibold">
                    Ref #{liveToast.ticketNumber}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-stone-100 cursor-pointer"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">{liveToast.message}</p>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                if (liveToast.targetTab === 'site-visits') {
                  setActiveTab('site-visits');
                  setLiveToast(null);
                } else {
                  handleOpenTicket(liveToast.ticketId);
                }
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              {liveToast.targetTab === 'site-visits' ? 'Open Site Visits & OTP' : 'View in Queries & Call'}
            </button>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

