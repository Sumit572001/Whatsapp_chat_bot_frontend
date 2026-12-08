import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  Send, 
  Download, 
  FileSpreadsheet, 
  Check, 
  Clock, 
  Users, 
  Sparkles,
  Building,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../services/api';

const defaultTemplates = [
  {
    title: '🏗️ Slab Casting Milestone Alert',
    projectName: 'Nyati Elysia',
    text: `🏗️ *Milestone Update: Nyati Elysia*\n\nDear Valued Buyer,\nWe are delighted to share that *Tower B 45th Floor RCC Slab Casting* has been completed ahead of schedule!\n\nVerified site inspection photos and structural QA certificates are now uploaded to your customer portal.\n\nReply *Status* anytime to track ongoing progress.`
  },
  {
    title: '🎉 Festival Festive Booking Offer',
    projectName: 'Nyati Emerald',
    text: `✨ *Exclusive Festive Privilege: Nyati Emerald*\n\nBook your dream 2 BHK sky residence this weekend with:\n• *Zero Stamp Duty*\n• *20:80 Special Subvention Bank Loan Scheme*\n• Pre-approved loans from HDFC & SBI.\n\nReply *Book Visit* to reserve your VIP preview slot!`
  },
  {
    title: '📋 RERA & Quality Assurance Audit',
    projectName: null,
    text: `📜 *Quarterly RERA Compliance & Structural Quality Audit*\n\nNyati Group has completed its Q3 structural & fire-safety audit with a 99.4% quality score.\n\nTransparency is our foundation. Download the full audit report on our website or reply *Brochure*.`
  }
];

export default function CampaignsView({ projects = [] }) {
  const [projectList, setProjectList] = useState(projects || []);
  const [campaigns, setCampaigns] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetGroup, setTargetGroup] = useState('all');
  const [selectedProject, setSelectedProject] = useState('');
  const [sending, setSending] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  // Load project list if not passed from parent
  useEffect(() => {
    if (!projects || projects.length === 0) {
      api.getProjects()
        .then((res) => {
          const list = Array.isArray(res) ? res : (res?.projects || []);
          setProjectList(list);
        })
        .catch(() => {});
    } else {
      setProjectList(projects);
    }
  }, [projects]);

  const loadHistory = async () => {
    try {
      const list = await api.getCampaigns();
      setCampaigns(list || []);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSelectTemplate = (tmpl) => {
    setTitle(tmpl.title);
    setMessage(tmpl.text);
    if (tmpl.projectName) {
      const matched = projectList.find(p => p.name.toLowerCase().includes(tmpl.projectName.toLowerCase()));
      if (matched) {
        setSelectedProject(matched.id);
        setTargetGroup('specific_project');
        return;
      }
    }
  };

  // Handle Target Project dropdown selection (Always active & clickable!)
  const handleProjectSelect = (e) => {
    const val = e.target.value;
    setSelectedProject(val);
    if (val) {
      setTargetGroup('specific_project');
    } else {
      setTargetGroup('all');
    }
  };

  const handleAudienceChange = (e) => {
    const val = e.target.value;
    setTargetGroup(val);
    if (val === 'all') {
      setSelectedProject('');
    } else if (val === 'specific_project' && !selectedProject && projectList.length > 0) {
      setSelectedProject(projectList[0].id);
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSending(true);
    setSuccessResult(null);

    try {
      const res = await api.sendBroadcast({
        title: title || 'WhatsApp Broadcast Announcement',
        message,
        targetGroup,
        projectId: selectedProject || null
      });

      setSuccessResult(res);
      setTitle('');
      setMessage('');
      await loadHistory();
    } catch (err) {
      console.error('Failed to send broadcast:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-emerald-600" />
            <span>WhatsApp Broadcast & Campaign Engine</span>
          </h2>
          <p className="text-xs text-slate-500">
            Send bulk milestone announcements, festive booking promotions, and compliance alerts to verified customer numbers.
          </p>
        </div>

        {/* CSV Export Buttons */}
        <div className="flex items-center gap-3">
          <a
            href={api.exportTicketsUrl}
            download
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold border border-stone-300 flex items-center gap-2 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Tickets (CSV)</span>
          </a>
          <a
            href={api.exportConversationsUrl}
            download
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold border border-stone-300 flex items-center gap-2 transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export Chat Logs</span>
          </a>
        </div>
      </div>

      {/* Grid: Composer & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Composer (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 shadow-xs rounded-2xl p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Compose WhatsApp Broadcast</span>
          </h3>

          {/* Preset Template Chips */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-600 block">Quick Templates</label>
            <div className="flex flex-wrap gap-2">
              {defaultTemplates.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectTemplate(t)}
                  className="px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-[11px] text-slate-700 transition"
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-600 block mb-1">Campaign Title (Internal Reference)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Nyati Elysia Slab 45 Casted"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Audience Segment</label>
                <select
                  value={targetGroup}
                  onChange={handleAudienceChange}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="all">📢 All WhatsApp Clients</option>
                  <option value="specific_project">🏢 Specific Project Flat Buyers</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Target Project</label>
                <select
                  value={selectedProject}
                  onChange={handleProjectSelect}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                >
                  <option value="">{targetGroup === 'all' ? 'All Projects (General Broadcast)' : 'Choose a Project...'}</option>
                  {projectList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code || p.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-slate-600 block mb-1">WhatsApp Message Body</label>
              <textarea
                rows="7"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Use *bold* for emphasis, bullet points, and emojis..."
                className="w-full p-3 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-sans focus:outline-none focus:border-emerald-600"
              />
            </div>

            {successResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Broadcast delivered to {successResult.successCount} recipients!
                </span>
                <span className="text-[10px] text-emerald-700 font-mono">Status: Delivered</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Dispatching Broadcast...' : 'Launch WhatsApp Broadcast'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Live Chat Preview & Stats (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-stone-100 border border-stone-300/80 rounded-2xl p-4 space-y-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Live WhatsApp Preview
            </span>

            {/* Smartphone Chat Bubble Mockup */}
            <div className="bg-[#EFEAE2] p-4 rounded-xl min-h-[220px] flex flex-col justify-end shadow-inner border border-stone-300/60">
              <div className="bg-[#D9FDD3] text-slate-900 text-xs p-3 rounded-xl rounded-tr-none shadow-xs max-w-[92%] ml-auto whitespace-pre-line leading-relaxed">
                {message || (
                  <span className="text-slate-400 italic">
                    Type message on the left or select a template to preview WhatsApp bubble...
                  </span>
                )}
                <div className="text-[9px] text-slate-400 text-right mt-1.5 flex items-center justify-end gap-1">
                  <span>Just now</span>
                  <span>•</span>
                  <span>Delivered</span>
                </div>
              </div>
            </div>
          </div>

          {/* Past Broadcast Campaigns Table */}
          <div className="bg-white border border-stone-200 shadow-xs rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Recent Campaign Logs
            </h4>

            {campaigns.length === 0 ? (
              <p className="text-slate-400 text-xs py-4 text-center">No broadcast campaigns launched yet.</p>
            ) : (
              <div className="divide-y divide-stone-100 max-h-56 overflow-y-auto pr-1">
                {campaigns.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{c.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {c.project_name ? `Project: ${c.project_name}` : 'All Registered Clients'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <Check className="w-3 h-3" />
                        {c.recipient_count} Sent
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(c.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
