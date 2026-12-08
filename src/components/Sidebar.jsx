import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Smartphone, 
  Building2, 
  LifeBuoy, 
  BookOpen, 
  Settings,
  Megaphone,
  GitFork,
  CalendarDays,
  Bot,
  LogOut
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard, badge: null },
  { id: 'live-chat', label: 'Live WhatsApp Console', icon: MessageSquare, badge: 'Live' },
  { id: 'simulator', label: 'WhatsApp Simulator', icon: Smartphone, badge: 'Interactive' },
  { id: 'bot-flow', label: 'Bot Flow & Replies', icon: GitFork, badge: 'Flows' },
  { id: 'campaigns', label: 'Broadcast & Alerts', icon: Megaphone, badge: 'New' },
  { id: 'festivals', label: 'Festival Wishes Calendar', icon: CalendarDays, badge: 'AI Auto' },
  { id: 'projects', label: 'Our Projects', icon: Building2, badge: null },
  { id: 'tickets', label: 'Queries & Complaints', icon: LifeBuoy, badge: null },
  { id: 'knowledge', label: 'AI Knowledge Base', icon: BookOpen, badge: 'RAG' },
  { id: 'oliver', label: 'Oliver AI Studio', icon: Bot, badge: 'Oliver' },
  { id: 'settings', label: 'Meta API & Config', icon: Settings, badge: null },
];

export default function Sidebar({ activeTab, onTabChange, stats, authUser, onLogout }) {
  return (
    <aside className="w-72 border-r border-stone-200 bg-[#F8F9F7] flex flex-col justify-between p-4 shrink-0 h-full overflow-y-auto select-none sticky top-0">
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Management Suite</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-200/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-700' : 'text-slate-500'}`} />
                    <span className="whitespace-nowrap truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-200/70 text-slate-600 border border-stone-300/60 shrink-0 ml-1">
                      {item.badge}
                    </span>
                  )}
                  {item.id === 'tickets' && stats?.openTickets > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 shrink-0 ml-1">
                      {stats.openTickets}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200">
        <div className="flex items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white border border-stone-300 flex items-center justify-center font-bold text-xs text-emerald-700 shadow-xs shrink-0">
              SV
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-800 truncate">{authUser?.name || 'Sumit Verma'}</p>
              <p className="text-[10px] text-slate-500 truncate">{authUser?.role || 'Nyati Group Admin'}</p>
            </div>
          </div>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
