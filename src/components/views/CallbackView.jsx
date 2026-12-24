import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PhoneCall,
  Plus,
  Search,
  Send,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import TemplateModal from '../TemplateModal';
import { SavedTemplatesOverview, TemplateSenderPanel } from '../TemplatePickerSection';

export default function CallbackView({ tickets = [], onRefresh }) {
  const [selectedId, setSelectedId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [draftMessage, setDraftMessage] = useState('');

  const [templateModal, setTemplateModal] = useState(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [banner, setBanner] = useState(null);

  const callbackList = useMemo(() => {
    return (Array.isArray(tickets) ? tickets : [])
      .filter((t) => t.category === 'Callback Request')
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  }, [tickets]);

  const selectedCallback = useMemo(
    () => callbackList.find((c) => c.id === selectedId) || null,
    [callbackList, selectedId]
  );

  const loadTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const res = await api.getCallbackTemplates();
      setTemplates(Array.isArray(res?.templates) ? res.templates : []);
    } catch (err) {
      console.error('Failed to load callback templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const renderMessageForCustomer = (rawMsg, customer) => {
    if (!rawMsg) return '';
    const name =
      customer?.customer_name && customer.customer_name !== 'Customer'
        ? customer.customer_name
        : "Sir/Ma'am";
    return String(rawMsg).replace(/\{name\}/gi, name);
  };

  const handleSelectCustomer = (cb) => {
    setSelectedId(cb.id);
    if (selectedTemplateId) {
      const tpl = templates.find((t) => t.id === selectedTemplateId);
      if (tpl) setDraftMessage(renderMessageForCustomer(tpl.message, cb));
    }
  };

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplateId(tpl.id);
    setDraftMessage(renderMessageForCustomer(tpl.message, selectedCallback));
  };

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4000);
  };

  const handleSaveTemplate = async ({ id, title, tag, message }) => {
    try {
      setSavingTemplate(true);
      const res = id
        ? await api.updateCallbackTemplate(id, { title, tag, message })
        : await api.createCallbackTemplate({ title, tag, message });

      if (Array.isArray(res?.templates)) {
        setTemplates(res.templates);
      } else {
        await loadTemplates();
      }
      if (res?.template) {
        setSelectedTemplateId(res.template.id);
        setDraftMessage(renderMessageForCustomer(res.template.message, selectedCallback));
      }
      setTemplateModal(null);
      showBanner('success', id ? 'Template updated.' : 'New callback template created!');
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to save template.');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (tplId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this callback template?')) return;
    try {
      const res = await api.deleteCallbackTemplate(tplId);
      const next = Array.isArray(res?.templates) ? res.templates : templates.filter((t) => t.id !== tplId);
      setTemplates(next);
      if (selectedTemplateId === tplId) {
        setSelectedTemplateId(null);
        setDraftMessage('');
      }
      showBanner('success', 'Template deleted.');
    } catch (err) {
      showBanner('error', 'Failed to delete template.');
    }
  };

  const handleSendTemplateToCustomer = async () => {
    if (!selectedCallback || !draftMessage.trim()) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    try {
      setSending(true);
      await api.sendCallbackTemplate(selectedCallback.id, {
        templateId: tpl?.id || '',
        templateTitle: tpl?.title || 'Custom Callback Message',
        message: draftMessage.trim(),
        markStatus: selectedCallback.status === 'Open' ? 'In Progress' : selectedCallback.status
      });
      if (onRefresh) await onRefresh();
      showBanner(
        'success',
        `WhatsApp message sent to ${selectedCallback.customer_name || selectedCallback.phone}!`
      );
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to send template on WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedCallback) return;
    try {
      setUpdatingStatus(true);
      await api.updateTicketStatus(selectedCallback.id, status, selectedCallback.resolution_notes || '', false);
      if (onRefresh) await onRefresh();
      showBanner('success', `Marked as ${status === 'Resolved' ? 'Attended' : status}.`);
    } catch (err) {
      showBanner('error', 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const pendingCount = callbackList.filter((c) => c.status === 'Open').length;
  const followUpCount = callbackList.filter((c) => c.status === 'In Progress').length;
  const attendedCount = callbackList.filter((c) => c.status === 'Resolved').length;

  const filteredCallbacks = callbackList.filter((c) => {
    const matchesStatus =
      filterStatus === 'ALL'
        ? true
        : filterStatus === 'Pending'
        ? c.status === 'Open'
        : filterStatus === 'Follow-up Sent'
        ? c.status === 'In Progress'
        : c.status === 'Resolved';
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (c.customer_name || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q) ||
      (c.ticket_number || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    if (status === 'Resolved') {
      return { label: 'Attended', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    if (status === 'In Progress') {
      return { label: 'Follow-up Sent', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
    return { label: 'Pending Call', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-rose-600" />
            <span>Call Back Requests &amp; Follow-up Templates</span>
          </h2>
          <p className="text-xs text-slate-500">
            Customers who clicked <b>Request for Callback</b> on WhatsApp. Select one customer at a time to call or send a personalized follow-up template.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            <Clock className="w-3.5 h-3.5" />
            <span>{pendingCount} Pending</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
            <Send className="w-3.5 h-3.5" />
            <span>{followUpCount} Follow-up Sent</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{attendedCount} Attended</span>
          </div>
          <button
            type="button"
            onClick={() => setTemplateModal({ mode: 'create', template: null })}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition"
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

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Single-Select Callback List (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-3.5 border-b border-stone-200 space-y-3">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search customer name, phone, or #ref..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['ALL', 'Pending', 'Follow-up Sent', 'Attended'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition ${
                    filterStatus === st
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-stone-100 max-h-[620px] overflow-y-auto">
            {filteredCallbacks.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500 space-y-1.5">
                <PhoneCall className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="font-medium">No callback requests found.</p>
                <p className="text-[11px] text-slate-400">
                  When a customer clicks &quot;Request for Callback&quot; on WhatsApp, they will appear here.
                </p>
              </div>
            ) : (
              filteredCallbacks.map((cb) => {
                const isSelected = selectedCallback?.id === cb.id;
                const badge = getStatusBadge(cb.status);
                return (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() => handleSelectCustomer(cb)}
                    className={`w-full text-left p-4 transition flex flex-col gap-1.5 cursor-pointer ${
                      isSelected ? 'bg-emerald-50/75 border-l-4 border-emerald-600' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {cb.customer_name || 'Customer'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-emerald-700 font-semibold">📞 {cb.phone}</span>
                      <span className="font-mono text-slate-400">#{cb.ticket_number}</span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                      <span className="truncate">{cb.project_name || 'Callback Request'}</span>
                      <span className="shrink-0">{new Date(cb.created_at).toLocaleString()}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Single Customer Details + Template Picker & Send (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl shadow-xs p-5 space-y-5">
          {!selectedCallback ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm font-bold text-slate-900">Select a Customer from the Left</h3>
                <p className="text-xs text-slate-500">
                  Kisi ek customer par click karein taaki aap unka number dekh sakein, call kar sakein, ya unhe personalized WhatsApp template send kar sakein.
                </p>
              </div>

              <SavedTemplatesOverview
                heading="Saved Callback Templates"
                templates={templates}
                onCreateClick={() => setTemplateModal({ mode: 'create', template: null })}
                onEditClick={(tpl) => setTemplateModal({ mode: 'edit', template: tpl })}
                onDeleteClick={handleDeleteTemplate}
              />
            </div>
          ) : (
            <>
              {/* Selected Customer Summary Bar */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">
                      {selectedCallback.customer_name || 'Customer'}
                    </h3>
                    <span className="font-mono text-[11px] font-bold text-emerald-700">
                      #{selectedCallback.ticket_number}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        getStatusBadge(selectedCallback.status).cls
                      }`}
                    >
                      {getStatusBadge(selectedCallback.status).label}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-700">
                    WhatsApp: <b>{selectedCallback.phone}</b> • {new Date(selectedCallback.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${selectedCallback.phone}`}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call Now</span>
                  </a>
                  {selectedCallback.status !== 'Resolved' ? (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleUpdateStatus('Resolved')}
                      className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer transition"
                    >
                      Mark Attended
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleUpdateStatus('Open')}
                      className="px-3 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-slate-800 text-xs font-semibold cursor-pointer transition"
                    >
                      Reopen Pending
                    </button>
                  )}
                </div>
              </div>

              <TemplateSenderPanel
                templates={templates}
                loadingTemplates={loadingTemplates}
                selectedTemplateId={selectedTemplateId}
                customerLabel={selectedCallback.customer_name || selectedCallback.phone}
                customerPhone={selectedCallback.phone}
                draftMessage={draftMessage}
                onChangeDraft={setDraftMessage}
                onSelectTemplate={handleSelectTemplate}
                onCreateClick={() => setTemplateModal({ mode: 'create', template: null })}
                onEditClick={(tpl) => setTemplateModal({ mode: 'edit', template: tpl })}
                onDeleteClick={handleDeleteTemplate}
                onSend={handleSendTemplateToCustomer}
                sending={sending}
                sendHintText="Sends directly on WhatsApp & marks Follow-up Sent"
              />

              {selectedCallback.resolution_notes && (
                <div className="space-y-1.5 pt-2 border-t border-stone-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Follow-up History
                  </span>
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-slate-700 whitespace-pre-wrap max-h-32 overflow-y-auto">
                    {selectedCallback.resolution_notes}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {templateModal && (
        <TemplateModal
          initialTemplate={templateModal.template}
          modalTitle="Callback Template"
          namePlaceholder="e.g. VIP Client Follow-up"
          messagePlaceholder="Namaste {name}, humne aapka callback request dekha..."
          tipText="Tip: Use {name} for customer name"
          onCancel={() => setTemplateModal(null)}
          onSave={handleSaveTemplate}
          saving={savingTemplate}
        />
      )}
    </div>
  );
}
