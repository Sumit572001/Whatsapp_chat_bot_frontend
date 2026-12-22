import React from 'react';
import { 
  Users, 
  MessageSquare, 
  LifeBuoy, 
  Building2, 
  Bot, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  PhoneCall,
  ShieldCheck,
  Building
} from 'lucide-react';
import StatCard from '../StatCard';

export default function DashboardView({ stats, projects, tickets = [], onTabChange, onSelectTicket }) {
  const pendingCallbacks = Array.isArray(tickets)
    ? tickets.filter((t) => t.category === 'Callback Request' && t.status === 'Open')
    : [];
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Nyati WhatsApp Automation Control Center</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            24/7 AI-driven customer assistance, automated milestone tracking, interactive menus, and human-in-the-loop support for construction & real estate projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onTabChange('simulator')}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition shadow-xs flex items-center gap-2 active:scale-95"
          >
            <span>Launch Test Phone</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onTabChange('live-chat')}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 font-semibold text-xs border border-stone-300 transition"
          >
            Live WhatsApp Console
          </button>
        </div>
      </div>

      {/* Pending Callback Requests Alert */}
      {pendingCallbacks.length > 0 && (
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-950">
                  Pending Callback Requests ({pendingCallbacks.length})
                </h3>
                <p className="text-xs text-rose-700">
                  Customers clicked &quot;Request for Callback&quot; on WhatsApp and are waiting for a call.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onTabChange('tickets')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shrink-0"
            >
              Open All Callbacks
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingCallbacks.slice(0, 6).map((cb) => (
              <div
                key={cb.id}
                className="p-3 rounded-xl bg-white border border-rose-200 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {cb.customer_name || 'Customer'}
                  </p>
                  <p className="text-[11px] font-mono text-emerald-700 font-semibold">
                    📞 {cb.phone}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    #{cb.ticket_number} • {new Date(cb.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => (onSelectTicket ? onSelectTicket(cb.id) : onTabChange('tickets'))}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold cursor-pointer shrink-0"
                >
                  View &amp; Call
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="WhatsApp Users"
          value={stats?.totalUsers || 0}
          subtitle="Registered customer contacts"
          icon={Users}
          color="emerald"
        />
        <StatCard
          title="Conversations"
          value={stats?.totalConversations || 0}
          subtitle="Messages processed via bot & agent"
          icon={MessageSquare}
          color="blue"
        />
        <StatCard
          title="Open Queries"
          value={stats?.openTickets || 0}
          subtitle={`${stats?.inProgressTickets || 0} in progress, ${stats?.resolvedTickets || 0} resolved`}
          icon={LifeBuoy}
          color="amber"
        />
        <StatCard
          title="Active Projects"
          value={stats?.totalProjects || 0}
          subtitle="Monitored in project database"
          icon={Building2}
          color="purple"
        />
      </div>

      {/* Two Column Section: Project Progress & Visual Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Construction Projects Progress */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-600" />
                <span>Ongoing Construction Projects Progress</span>
              </h3>
              <p className="text-xs text-slate-500">Live milestone completion reported by site engineers</p>
            </div>
            <button
              onClick={() => onTabChange('projects')}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4 pt-2">
            {projects && projects.length > 0 ? (
              projects.map((p) => (
                <div key={p.id} className="space-y-1.5 p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{p.name}</span>
                      <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-600 border border-stone-200">
                        {p.category}
                      </span>
                    </div>
                    <span className="font-bold text-emerald-700">{p.progress}%</span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                    <span>📍 {p.location}</span>
                    <span>Handover: {p.handover_date || 'TBD'}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">No projects currently loaded.</p>
            )}
          </div>
        </div>

        {/* WhatsApp Chatbot Architecture Flow */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-600" />
              <span>Nyati WhatsApp Architecture Pipeline</span>
            </h3>
            <p className="text-xs text-slate-500">End-to-end integration path from customer to AI answer</p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                1
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-900">Customer Sends Message on WhatsApp</p>
                <p className="text-slate-500 text-[11px]">User writes "Hi", asks for project progress, or chooses interactive buttons.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs shrink-0">
                2
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-900">Meta WhatsApp Cloud API & Webhook</p>
                <p className="text-slate-500 text-[11px]">Meta verifies and pushes webhook payload to our Node.js Express server.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs shrink-0">
                3
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-900">RAG Knowledge Engine & AI Brain</p>
                <p className="text-slate-500 text-[11px]">Queries matched against company documents, project milestone database, and FAQs via Gemini / OpenAI.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                4
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-900">Instant Automated Reply & Ticket Creation</p>
                <p className="text-slate-500 text-[11px]">Customer receives WhatsApp reply in &lt;1.5 seconds. Grievance tickets sync directly to Admin dashboard.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Queries / Tickets */}
      <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-amber-600" />
              <span>Recent Customer Queries & Tickets</span>
            </h3>
            <p className="text-xs text-slate-500">Issues raised via WhatsApp chatbot</p>
          </div>
          <button
            onClick={() => onTabChange('tickets')}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
          >
            <span>View All Tickets</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-600 border-b border-stone-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Ticket ID</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {tickets && tickets.slice(0, 4).map((t) => (
                <tr key={t.id} className="hover:bg-stone-50/70 transition">
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">#{t.ticket_number}</td>
                  <td className="py-3 px-4 text-slate-800 font-medium">{t.customer_name} ({t.phone})</td>
                  <td className="py-3 px-4 text-slate-600">{t.project_name || 'General'}</td>
                  <td className="py-3 px-4 text-slate-600">{t.category}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                      t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                      t.status === 'In Progress' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                      'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">{new Date(t.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
