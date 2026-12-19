import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/views/DashboardView';
import LiveChatView from './components/views/LiveChatView';
import SimulatorView from './components/views/SimulatorView';
import ProjectsView from './components/views/ProjectsView';
import TicketsView from './components/views/TicketsView';
import KnowledgeBaseView from './components/views/KnowledgeBaseView';
import SettingsView from './components/views/SettingsView';
import CampaignsView from './components/views/CampaignsView';
import BotFlowView from './components/views/BotFlowView';
import FestivalCalendarView from './components/views/FestivalCalendarView';
import OliverStudioView from './components/views/OliverStudioView';
import FrontDoorBuilderView from './frontDoorBuilder/FrontDoorBuilderView';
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
    });

    return () => {
      clearInterval(healthInterval);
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

  return (
    <div className="h-screen max-h-screen bg-[#F9F9F7] flex flex-col text-slate-800 overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        backendHealthy={backendHealthy}
      />

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          stats={stats}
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

          {activeTab === 'front-door-builder' && (
            <FrontDoorBuilderView />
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
    </div>
  );
}

