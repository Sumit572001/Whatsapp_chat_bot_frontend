import React, { useEffect, useState } from 'react';
import {
  LifeBuoy,
  PhoneCall,
  Plus,
  Search,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import TemplateModal from '../TemplateModal';
import { SavedTemplatesOverview, TemplateSenderPanel } from '../TemplatePickerSection';

export default function TicketsView({ tickets = [], onRefresh, selectedTicketId = null }) {
  const [selectedId, setSelectedId] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [updating, setUpdating] = useState(false);

  // Query Templates State (mirrors Call Back section)
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [templateModal, setTemplateModal] = useState(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [sendingTemplate, setSendingTemplate] = useState(false);
  const [banner, setBanner] = useState(null);

  const selectedTicket = tickets.find((t) => t.id === selectedId) || null;

  useEffect(() => {
    if (!selectedTicketId || !Array.isArray(tickets)) return;
    const match = tickets.find((t) => t.id === selectedTicketId);
    if (match) {
      setSelectedId(match.id);
      setResolutionNotes(match.resolution_notes || '');
      setFilterStatus('ALL');
    }
  }, [selectedTicketId, tickets]);

  const loadTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const res = await api.getQueryTemplates();
      setTemplates(Array.isArray(res?.templates) ? res.templates : []);
    } catch (err) {
      console.error('Failed to load query templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4000);
  };

  const renderMessageForTicket = (rawMsg, ticket) => {
    if (!rawMsg) return '';
    const name =
      ticket?.customer_name && ticket.customer_name !== 'Customer'
        ? ticket.customer_name
        : "Sir/Ma'am";
    return String(rawMsg)
      .replace(/\{name\}/gi, name)
      .replace(/\{ticket\}/gi, ticket?.ticket_number || '');
  };

  const handleSelectTicket = (t) => {
    setSelectedId(t.id);
    setResolutionNotes(t.resolution_notes || '');
    if (selectedTemplateId) {
      const tpl = templates.find((item) => item.id === selectedTemplateId);
      if (tpl) setDraftMessage(renderMessageForTicket(tpl.message, t));
    }
  };

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplateId(tpl.id);
    setDraftMessage(renderMessageForTicket(tpl.message, selectedTicket));
  };

  const handleSaveTemplate = async ({ id, title, tag, message }) => {
    try {
      setSavingTemplate(true);
      const res = id
        ? await api.updateQueryTemplate(id, { title, tag, message })
        : await api.createQueryTemplate({ title, tag, message });

      if (Array.isArray(res?.templates)) {
        setTemplates(res.templates);
      } else {
        await loadTemplates();
      }
      if (res?.template) {
        setSelectedTemplateId(res.template.id);
        setDraftMessage(renderMessageForTicket(res.template.message, selectedTicket));
      }
      setTemplateModal(null);
      showBanner('success', id ? 'Query template updated.' : 'New query template created!');
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to save template.');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (tplId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this query template?')) return;
    try {
      const res = await api.deleteQueryTemplate(tplId);
      const next = Array.isArray(res?.templates) ? res.templates : templates.filter((t) => t.id !== tplId);
      setTemplates(next);
      if (selectedTemplateId === tplId) {
        setSelectedTemplateId(null);
        setDraftMessage('');
      }
      showBanner('success', 'Query template deleted.');
    } catch (err) {
      showBanner('error', 'Failed to delete template.');
    }
  };

  const handleSendTemplateToTicket = async () => {
    if (!selectedTicket || !draftMessage.trim()) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    try {
      setSendingTemplate(true);
      const res = await api.sendQueryTemplate(selectedTicket.id, {
        templateId: tpl?.id || '',
        templateTitle: tpl?.title || 'Query Follow-up',
        message: draftMessage.trim(),
        markStatus: selectedTicket.status === 'Open' ? 'In Progress' : selectedTicket.status
      });
      if (res?.ticket?.resolution_notes !== undefined) {
        setResolutionNotes(res.ticket.resolution_notes);
      }
      if (onRefresh) await onRefresh();
      showBanner(
        'success',
        `WhatsApp template sent to ${selectedTicket.customer_name || selectedTicket.phone}!`
      );
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to send template on WhatsApp.');
    } finally {
      setSendingTemplate(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedTicket) return;
    setUpdating(true);
    try {
      await api.updateTicketStatus(selectedTicket.id, status, resolutionNotes, notifyCustomer);
      setResolutionNotes('');
      setSelectedId(null);
      if (onRefresh) await onRefresh();
      showBanner('success', `Ticket #${selectedTicket.ticket_number} marked as ${status}.`);
    } catch (err) {
      console.error('Failed to update ticket:', err);
      showBanner('error', 'Failed to update ticket status.');
    } finally {
      setUpdating(false);
    }
  };

  const openCallbacksCount = tickets.filter(
    (t) => t.category === 'Callback Request' && t.status === 'Open'
  ).length;

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus =
      filterStatus === 'ALL'
        ? true
        : filterStatus === 'Callbacks'
        ? t.category === 'Callback Request'
        : t.status === filterStatus;
    const matchesSearch =
      t.ticket_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.phone || '').includes(searchQuery) ||
      (t.subject || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-amber-600" />
            <span>Customer Queries &amp; Grievances Redressal</span>
          </h2>
          <p className="text-xs text-slate-500">
            Tickets generated automatically via the WhatsApp chatbot when users raise issues or request site inspections.
          </p>
        </div>

        {/* Filter Pills + Create Template */}
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'Callbacks', 'Open', 'In Progress', 'Resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterStatus === st
                  ? st === 'Callbacks'
                    ? 'bg-rose-50 text-rose-700 border border-rose-300'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                  : 'bg-stone-100 text-slate-600 hover:text-slate-900 border border-stone-200'
              }`}
            >
              <span>{st === 'Callbacks' ? '📞 Callbacks' : st}</span>
              {st === 'Callbacks' && openCallbacksCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px]">
                  {openCallbacksCount}
                </span>
              )}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTemplateModal({ mode: 'create', template: null })}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Template</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold border flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="p-0.5 hover:opacity-70 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Grid: Tickets List (5 cols) & Details + Saved Templates Panel (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tickets List (5 cols, Single Select) */}
        <div className="lg:col-span-5 bg-white border border-stone-200 shadow-xs rounded-2xl overflow-hidden">
          <div className="p-3.5 border-b border-stone-200 flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ticket #, customer name, phone, or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="divide-y divide-stone-200 max-h-[640px] overflow-y-auto">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No tickets found matching current filter.</div>
            ) : (
              filteredTickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTicket(t)}
                    className={`p-4 cursor-pointer transition flex flex-col gap-2 ${
                      isSelected ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-emerald-700">#{t.ticket_number}</span>
                        {t.category === 'Callback Request' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                            <PhoneCall className="w-2.5 h-2.5" />
                            <span>Callback Request</span>
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                          t.status === 'In Progress' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                          'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">{new Date(t.created_at).toLocaleDateString()}</span>
                    </div>

                    <p className="text-xs font-semibold text-slate-900">{t.subject}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{t.description}</p>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>👤 {t.customer_name} ({t.phone})</span>
                      <span>🏗️ {t.project_name || 'General Query'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Selected Ticket Details + Query Templates & WhatsApp Sender (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 shadow-xs rounded-2xl p-5 space-y-5">
          {!selectedTicket ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <LifeBuoy className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm font-bold text-slate-900">Select a Query or Complaint from the Left</h3>
                <p className="text-xs text-slate-500">
                  Kisi ek ticket par click karein taaki aap customer ki query dekh sakein, status update karein, ya unhe personalized WhatsApp template send kar sakein.
                </p>
              </div>

              <SavedTemplatesOverview
                heading="Saved Query &amp; Complaint Templates"
                templates={templates}
                onCreateClick={() => setTemplateModal({ mode: 'create', template: null })}
                onEditClick={(tpl) => setTemplateModal({ mode: 'edit', template: tpl })}
                onDeleteClick={handleDeleteTemplate}
              />
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between border-b border-stone-200 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-emerald-700">Ticket #{selectedTicket.ticket_number}</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{selectedTicket.subject}</h3>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  selectedTicket.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' :
                  selectedTicket.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  {selectedTicket.status}
                </span>
              </div>

              {/* Customer Info */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.customer_name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">WhatsApp Phone:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-700">{selectedTicket.phone}</span>
                    {selectedTicket.phone && (
                      <a
                        href={`tel:${selectedTicket.phone}`}
                        className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold flex items-center gap-1 transition"
                      >
                        <PhoneCall className="w-2.5 h-2.5" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Related Project:</span>
                  <span className="text-slate-800">{selectedTicket.project_name || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Priority:</span>
                  <span className="text-amber-700 font-semibold">{selectedTicket.priority}</span>
                </div>
              </div>

              {/* Query Description */}
              <div className="space-y-1 text-xs">
                <label className="text-slate-500 font-semibold block">Customer Message / Inquiry:</label>
                <div className="p-3 rounded-xl bg-stone-50 text-slate-800 leading-relaxed whitespace-pre-wrap border border-stone-200">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Saved Query Templates Picker + WhatsApp Send */}
              <div className="pt-2 border-t border-stone-200">
                <TemplateSenderPanel
                  templates={templates}
                  loadingTemplates={loadingTemplates}
                  selectedTemplateId={selectedTemplateId}
                  customerLabel={`${selectedTicket.customer_name || selectedTicket.phone} (#${selectedTicket.ticket_number})`}
                  customerPhone={selectedTicket.phone}
                  draftMessage={draftMessage}
                  onChangeDraft={setDraftMessage}
                  onSelectTemplate={handleSelectTemplate}
                  onCreateClick={() => setTemplateModal({ mode: 'create', template: null })}
                  onEditClick={(tpl) => setTemplateModal({ mode: 'edit', template: tpl })}
                  onDeleteClick={handleDeleteTemplate}
                  onSend={handleSendTemplateToTicket}
                  sending={sendingTemplate}
                  sendHintText="Sends directly on WhatsApp & marks In Progress"
                />
              </div>

              {/* Resolution Form */}
              <div className="space-y-3 pt-3 border-t border-stone-200">
                <label className="text-xs font-semibold text-slate-700 block">
                  Engineer Resolution Notes / Action Taken:
                </label>
                <textarea
                  rows="3"
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Explain resolution (e.g. 'Site engineer inspection completed. Photo uploaded to portal')..."
                  className="w-full p-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="notifyWa"
                    checked={notifyCustomer}
                    onChange={(e) => setNotifyCustomer(e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                  <label htmlFor="notifyWa" className="text-xs text-slate-600 select-none cursor-pointer">
                    Send instant WhatsApp notification update to customer
                  </label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    disabled={updating}
                    onClick={() => handleUpdateStatus('In Progress')}
                    className="flex-1 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold border border-blue-200 transition cursor-pointer"
                  >
                    Set In Progress
                  </button>
                  <button
                    disabled={updating}
                    onClick={() => handleUpdateStatus('Resolved')}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-xs cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {templateModal && (
        <TemplateModal
          initialTemplate={templateModal.template}
          modalTitle="Query Template"
          namePlaceholder="e.g. Site Inspection Scheduled"
          messagePlaceholder="Namaste {name}, aapki query (#{ticket}) par kaam chal raha hai..."
          tipText="Tip: Use {name} and {ticket}"
          onCancel={() => setTemplateModal(null)}
          onSave={handleSaveTemplate}
          saving={savingTemplate}
        />
      )}
    </div>
  );
}
