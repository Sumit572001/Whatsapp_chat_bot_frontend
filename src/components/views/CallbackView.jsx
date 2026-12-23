import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  PhoneCall,
  Plus,
  Search,
  Send,
  Trash2,
  X
} from 'lucide-react';
import { api } from '../../services/api';

function TemplateModal({ initialTemplate, onCancel, onSave, saving }) {
  const [title, setTitle] = useState(initialTemplate?.title || '');
  const [tag, setTag] = useState(initialTemplate?.tag || 'Standard');
  const [message, setMessage] = useState(initialTemplate?.message || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Please enter both Template Name and Message.');
      return;
    }
    onSave({
      id: initialTemplate?.id || null,
      title: title.trim(),
      tag: tag.trim() || 'Standard',
      message: message.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-lg overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              {initialTemplate ? 'Edit Callback Template' : 'Create Callback Template'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Template Name</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. VIP Client Follow-up"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Label / Tag</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. Important"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">WhatsApp Message</label>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Tip: Use {'{name}'} for customer name
              </span>
            </div>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Namaste {name}, humne aapka callback request dekha..."
              className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600 leading-relaxed"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-stone-200 bg-stone-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-white hover:bg-stone-100 text-slate-700 border border-stone-300 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Template'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CallbackView({ tickets = [], onRefresh }) {
  const [selectedId, setSelectedId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [draftMessage, setDraftMessage] = useState('');

  const [templateModal, setTemplateModal] = useState(null); // null | { mode: 'create' | 'edit', template }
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
      const list = Array.isArray(res?.templates) ? res.templates : [];
      setTemplates(list);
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
      let res;
      if (id) {
        res = await api.updateCallbackTemplate(id, { title, tag, message });
      } else {
        res = await api.createCallbackTemplate({ title, tag, message });
      }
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
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-0.5 hover:opacity-70 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 2-Column Layout: Single-Select Callback List (left) + Single Customer Template Sender (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Callback Requests List (5 cols, Single Select Only) */}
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
                      isSelected
                        ? 'bg-emerald-50/75 border-l-4 border-emerald-600'
                        : 'hover:bg-stone-50'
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

              {/* Still allow viewing/managing saved templates even before selecting a customer */}
              <div className="pt-4 border-t border-stone-200 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Saved Callback Templates ({templates.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setTemplateModal({ mode: 'create', template: null })}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    + Add New Template
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 truncate">{tpl.title}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setTemplateModal({ mode: 'edit', template: tpl })}
                            className="p-1 text-slate-400 hover:text-emerald-700 cursor-pointer"
                            title="Edit template"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete template"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-slate-600">
                        {tpl.tag}
                      </span>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{tpl.message}</p>
                    </div>
                  ))}
                </div>
              </div>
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

              {/* Template Selector (Single Template Pick for this Specific Customer) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      1. Choose a Template ({templates.length} Saved)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Select one template to send specifically to <b>{selectedCallback.customer_name || selectedCallback.phone}</b>:
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTemplateModal({ mode: 'create', template: null })}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-200 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Template</span>
                  </button>
                </div>

                {loadingTemplates ? (
                  <p className="text-xs text-slate-400 py-4">Loading templates...</p>
                ) : templates.length === 0 ? (
                  <div className="p-6 rounded-xl bg-stone-50 border border-dashed border-stone-300 text-center text-xs text-slate-500">
                    No templates created yet. Click <b>+ Create Template</b> above to make one!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {templates.map((tpl) => {
                      const active = selectedTemplateId === tpl.id;
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => handleSelectTemplate(tpl)}
                          className={`p-3 rounded-xl border cursor-pointer transition space-y-1.5 ${
                            active
                              ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500'
                              : 'bg-stone-50 hover:bg-stone-100 border-stone-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">{tpl.title}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setTemplateModal({ mode: 'edit', template: tpl });
                                }}
                                className="p-1 rounded hover:bg-white text-slate-400 hover:text-emerald-700 cursor-pointer"
                                title="Edit template"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                                className="p-1 rounded hover:bg-white text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Delete template"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-slate-600">
                            {tpl.tag}
                          </span>
                          <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                            {tpl.message}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Message Preview & Send Box */}
              <div className="space-y-2.5 pt-2 border-t border-stone-200">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  2. WhatsApp Message Preview (Editable Before Send)
                </label>
                <textarea
                  rows={4}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Click any template above, or type a personalized WhatsApp callback message for this customer..."
                  className="w-full p-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 leading-relaxed"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    Sends directly to <b>{selectedCallback.phone}</b> on WhatsApp &amp; marks Follow-up Sent.
                  </span>
                  <button
                    type="button"
                    disabled={sending || !draftMessage.trim()}
                    onClick={handleSendTemplateToCustomer}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer transition shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? 'Sending...' : 'Send Template on WhatsApp'}</span>
                  </button>
                </div>
              </div>

              {/* Sent Follow-up Log */}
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
          onCancel={() => setTemplateModal(null)}
          onSave={handleSaveTemplate}
          saving={savingTemplate}
        />
      )}
    </div>
  );
}
