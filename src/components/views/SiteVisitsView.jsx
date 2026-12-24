import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  KeyRound,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import { api } from '../../services/api';

function AddSalesContactModal({ siteOptions = [], defaultSite = '', onCancel, onSave, saving }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedSite, setSelectedSite] = useState(defaultSite || '');
  const [customSite, setCustomSite] = useState('');
  const [role, setRole] = useState('Site Sales Executive');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalSite = selectedSite === '__custom__' ? customSite.trim() : selectedSite.trim();
    if (!name.trim()) {
      setError('Please enter Sales Person Name.');
      return;
    }
    if (!phone.replace(/[^0-9]/g, '') || phone.replace(/[^0-9]/g, '').length < 10) {
      setError('Please enter a valid 10+ digit WhatsApp phone number.');
      return;
    }
    if (!finalSite) {
      setError('Site / Project selection is mandatory! Please select which site this person belongs to.');
      return;
    }
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      site_name: finalSite,
      role: role.trim() || 'Site Sales Executive'
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Add Site Sales Person Contact</h3>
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

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              Sales Person Name <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amit Kulkarni"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              WhatsApp Phone Number <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 919876543210 (with country code)"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono focus:bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              Which Site / Project? <span className="text-rose-600">* (Mandatory)</span>
            </label>
            <select
              required
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
            >
              <option value="">-- Select Site / Project (Mandatory) --</option>
              {siteOptions.map((site) => (
                <option key={site} value={site}>
                  {site}
                </option>
              ))}
              <option value="__custom__">+ Enter Custom Site Name...</option>
            </select>

            {selectedSite === '__custom__' && (
              <input
                type="text"
                value={customSite}
                onChange={(e) => setCustomSite(e.target.value)}
                placeholder="Type exact site name (e.g. Nyati Elenor)"
                className="mt-2 w-full px-3 py-2 rounded-xl bg-stone-50 border border-emerald-300 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
              />
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">Role / Designation (Optional)</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Site Sales Executive"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white focus:outline-none focus:border-emerald-600"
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
            {saving ? 'Saving...' : 'Save Contact'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SiteVisitsView({ projects = [], refreshSignal = 0 }) {
  const [visits, setVisits] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [showAddContact, setShowAddContact] = useState(false);
  const [showAllContactsDrawer, setShowAllContactsDrawer] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  const [editSiteName, setEditSiteName] = useState('');
  const [editVisitDate, setEditVisitDate] = useState('');
  const [selectedSalesContactId, setSelectedSalesContactId] = useState('');
  const [showAllSitesContacts, setShowAllSitesContacts] = useState(false);
  const [sendingToSales, setSendingToSales] = useState(false);

  const [otpInput, setOtpInput] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [banner, setBanner] = useState(null);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4500);
  };

  const loadData = async () => {
    try {
      const res = await api.getSiteVisits();
      setVisits(Array.isArray(res?.visits) ? res.visits : []);
      setContacts(Array.isArray(res?.contacts) ? res.contacts : []);
    } catch (err) {
      console.error('Failed to load site visits:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [refreshSignal]);

  const selectedVisit = useMemo(
    () => visits.find((v) => v.id === selectedId) || null,
    [visits, selectedId]
  );

  // Sync edit inputs when switching or updating selected visit
  useEffect(() => {
    if (!selectedVisit) return;
    setEditSiteName(selectedVisit.site_name || '');
    setEditVisitDate(selectedVisit.visit_date || '');
    setOtpInput('');
    if (selectedVisit.assigned_sales_id) {
      setSelectedSalesContactId(selectedVisit.assigned_sales_id);
    } else {
      const matched = contacts.filter((c) => {
        const sLower = String(selectedVisit.site_name || '').toLowerCase();
        const cLower = String(c.site_name || '').toLowerCase();
        return sLower && cLower && (sLower.includes(cLower) || cLower.includes(sLower));
      });
      setSelectedSalesContactId(matched[0]?.id || '');
    }
  }, [selectedVisit?.id, selectedVisit?.site_name, selectedVisit?.visit_date]);

  const siteOptions = useMemo(() => {
    const set = new Set();
    for (const p of projects) {
      if (p?.name) set.add(p.name);
    }
    for (const v of visits) {
      if (v?.site_name && v.site_name !== 'General Site Visit') set.add(v.site_name);
    }
    for (const c of contacts) {
      if (c?.site_name) set.add(c.site_name);
    }
    return Array.from(set);
  }, [projects, visits, contacts]);

  const matchingSiteContacts = useMemo(() => {
    if (!selectedVisit) return contacts;
    if (showAllSitesContacts) return contacts;
    const siteLower = String(editSiteName || selectedVisit.site_name || '').toLowerCase().trim();
    if (!siteLower || siteLower === 'general site visit') return contacts;
    return contacts.filter((c) => {
      const cLower = String(c.site_name || '').toLowerCase().trim();
      return cLower === siteLower || siteLower.includes(cLower) || cLower.includes(siteLower);
    });
  }, [contacts, selectedVisit, editSiteName, showAllSitesContacts]);

  const handleSaveContact = async (payload) => {
    try {
      setSavingContact(true);
      const res = await api.addSalesContact(payload);
      if (Array.isArray(res?.contacts)) {
        setContacts(res.contacts);
      } else {
        await loadData();
      }
      if (res?.contact?.id) {
        setSelectedSalesContactId(res.contact.id);
      }
      setShowAddContact(false);
      showBanner('success', `Sales contact "${payload.name}" added for ${payload.site_name}!`);
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to add contact.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('Remove this sales contact?')) return;
    try {
      const res = await api.deleteSalesContact(contactId);
      setContacts(Array.isArray(res?.contacts) ? res.contacts : contacts.filter((c) => c.id !== contactId));
      if (selectedSalesContactId === contactId) setSelectedSalesContactId('');
      showBanner('success', 'Sales contact removed.');
    } catch (err) {
      showBanner('error', 'Failed to delete contact.');
    }
  };

  const handleSaveVisitDetails = async () => {
    if (!selectedVisit) return;
    try {
      await api.updateSiteVisit(selectedVisit.id, {
        site_name: editSiteName,
        visit_date: editVisitDate
      });
      await loadData();
      showBanner('success', 'Site visit details updated.');
    } catch (err) {
      showBanner('error', 'Failed to update visit details.');
    }
  };

  const handleSendToSalesPerson = async () => {
    if (!selectedVisit || !selectedSalesContactId) return;
    try {
      setSendingToSales(true);
      const res = await api.sendSiteVisitToSales(selectedVisit.id, {
        salesContactId: selectedSalesContactId,
        siteName: editSiteName,
        visitDate: editVisitDate
      });
      await loadData();
      const salesName = res?.visit?.assigned_sales_name || 'sales person';
      showBanner(
        'success',
        `Customer OTP (*${selectedVisit.otp}*) & visit details sent on WhatsApp to ${salesName}!`
      );
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Failed to send details to sales person.');
    } finally {
      setSendingToSales(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!selectedVisit || !otpInput.trim()) return;
    try {
      setVerifyingOtp(true);
      await api.verifySiteVisitOtp(selectedVisit.id, otpInput.trim());
      await loadData();
      setOtpInput('');
      showBanner('success', `OTP verified! ${selectedVisit.customer_name} marked as Visited.`);
    } catch (err) {
      showBanner('error', err.response?.data?.error || 'Invalid OTP code.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const pendingSendCount = visits.filter((v) => v.status === 'OTP Generated').length;
  const sentSalesCount = visits.filter((v) => v.status === 'Sent to Sales').length;
  const verifiedCount = visits.filter((v) => v.status === 'Verified').length;

  const filteredVisits = visits.filter((v) => {
    const matchesStatus =
      filterStatus === 'ALL'
        ? true
        : filterStatus === 'Pending Send'
        ? v.status === 'OTP Generated'
        : v.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (v.customer_name || '').toLowerCase().includes(q) ||
      (v.customer_phone || '').includes(q) ||
      (v.site_name || '').toLowerCase().includes(q) ||
      (v.otp || '').includes(q) ||
      (v.visit_ref || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    if (status === 'Verified') {
      return { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    if (status === 'Sent to Sales') {
      return { label: 'Sent to Sales', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
    return { label: 'OTP Generated', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-emerald-600" />
            <span>Site Visits &amp; OTP Verification</span>
          </h2>
          <p className="text-xs text-slate-500">
            When a customer clicks <b>Site Visit</b> on WhatsApp, an OTP is generated and sent to them. Marketing can manually forward the customer&apos;s OTP &amp; visit details to the site&apos;s sales person.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{pendingSendCount} Pending Send</span>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 flex items-center gap-1">
            <Send className="w-3.5 h-3.5" />
            <span>{sentSalesCount} Sent to Sales</span>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{verifiedCount} Verified</span>
          </span>
          <button
            type="button"
            onClick={() => setShowAllContactsDrawer((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
          >
            <Users className="w-3.5 h-3.5 text-slate-600" />
            <span>Sales Contacts ({contacts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddContact(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Contact</span>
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

      {/* Optional Manage Sales Team Directory Panel */}
      {showAllContactsDrawer && (
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Registered Site Sales Team Contacts</h3>
              <p className="text-[11px] text-slate-500">Each contact is linked to their assigned Site / Project.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddContact(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              + Add New Sales Person
            </button>
          </div>
          {contacts.length === 0 ? (
            <div className="p-4 rounded-xl bg-stone-50 border border-dashed border-stone-300 text-xs text-slate-500 text-center">
              No sales contacts added yet. Click <b>+ Add Contact</b> to add site-wise sales executives.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {contacts.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-bold text-slate-900 truncate">{c.name}</p>
                    <p className="text-[11px] font-mono text-emerald-700 font-semibold">📞 {c.phone}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-slate-700">
                      <Building2 className="w-2.5 h-2.5 text-emerald-600" />
                      <span className="truncate">{c.site_name}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    title="Delete contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Site Visits & OTP List (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-3.5 border-b border-stone-200 space-y-3">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search customer, phone, site, OTP, or #SV..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['ALL', 'Pending Send', 'Sent to Sales', 'Verified'].map((st) => (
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

          <div className="divide-y divide-stone-100 max-h-[640px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading site visits...</div>
            ) : filteredVisits.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500 space-y-1.5">
                <KeyRound className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="font-medium">No site visit OTP requests yet.</p>
                <p className="text-[11px] text-slate-400">
                  When a customer clicks <b>Site Visit</b> on WhatsApp, their OTP and visit details will appear here automatically.
                </p>
              </div>
            ) : (
              filteredVisits.map((v) => {
                const isSelected = selectedVisit?.id === v.id;
                const badge = getStatusBadge(v.status);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`w-full text-left p-4 transition flex flex-col gap-1.5 cursor-pointer ${
                      isSelected ? 'bg-emerald-50/75 border-l-4 border-emerald-600' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {v.customer_name || 'Customer'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                          OTP: {v.otp}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-emerald-700 font-semibold">📞 {v.customer_phone}</span>
                      <span className="font-mono text-slate-400">#{v.visit_ref}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-600 pt-0.5">
                      <span className="truncate font-medium">🏢 {v.site_name}</span>
                      <span className="shrink-0 text-[10px] text-slate-500">📅 {v.visit_date}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Site Visit Details & Manual Sales Assignment (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl shadow-xs p-5 space-y-5">
          {!selectedVisit ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Select a Site Visit Request from the Left</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Kisi ek customer par click karein taaki aap unka generated <b>OTP</b>, <b>Site</b>, aur <b>Visit Date</b> dekh sakein aur manually us site ke sales person ko WhatsApp par send kar sakein.
              </p>
            </div>
          ) : (
            <>
              {/* Customer & OTP Summary Header */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">{selectedVisit.customer_name}</h3>
                    <span className="font-mono text-xs font-bold text-emerald-700">#{selectedVisit.visit_ref}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        getStatusBadge(selectedVisit.status).cls
                      }`}
                    >
                      {getStatusBadge(selectedVisit.status).label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-700">
                    <span>WhatsApp: <b>{selectedVisit.customer_phone}</b></span>
                    <a
                      href={`tel:${selectedVisit.customer_phone}`}
                      className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-2.5 h-2.5" />
                      <span>Call</span>
                    </a>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Requested: {new Date(selectedVisit.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Big OTP Badge */}
                <div className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-center shrink-0">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Customer Visit OTP</span>
                  <span className="text-xl font-mono font-extrabold tracking-widest text-emerald-400">
                    {selectedVisit.otp}
                  </span>
                </div>
              </div>

              {/* Editable Site & Visit Date */}
              <div className="p-4 rounded-xl bg-stone-50/70 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    1. Visit Site &amp; Schedule Details
                  </h4>
                  <button
                    type="button"
                    onClick={handleSaveVisitDetails}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600 block">Site / Project</label>
                    <input
                      type="text"
                      list="site-options-list"
                      value={editSiteName}
                      onChange={(e) => setEditSiteName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:border-emerald-600"
                    />
                    <datalist id="site-options-list">
                      {siteOptions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600 block">Visit Date &amp; Time</label>
                    <input
                      type="text"
                      value={editVisitDate}
                      onChange={(e) => setEditVisitDate(e.target.value)}
                      placeholder="e.g. 26 Dec, 11:00 AM"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>

              {/* Manual Send OTP & Customer Details to Site Sales Person */}
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      2. Manually Send OTP &amp; Details to Site Sales Person
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      Select the sales executive for <b>{editSiteName || selectedVisit.site_name}</b> to forward Customer Details + OTP on WhatsApp:
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddContact(true)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Contact</span>
                  </button>
                </div>

                {contacts.length === 0 ? (
                  <div className="p-4 rounded-xl bg-white border border-dashed border-emerald-300 text-center text-xs text-slate-500">
                    No sales contacts added yet. Click <b>+ Add Contact</b> to add a sales person and assign their site.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-700">
                        Select Sales Person ({matchingSiteContacts.length} shown):
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowAllSitesContacts((prev) => !prev)}
                        className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        {showAllSitesContacts ? 'Filter by Matching Site Only' : 'Show Contacts from All Sites'}
                      </button>
                    </div>

                    <select
                      value={selectedSalesContactId}
                      onChange={(e) => setSelectedSalesContactId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-emerald-300 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      <option value="">-- Choose Site Sales Person --</option>
                      {matchingSiteContacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone}) — Site: {c.site_name}
                        </option>
                      ))}
                    </select>

                    {!showAllSitesContacts && matchingSiteContacts.length === 0 && contacts.length > 0 && (
                      <p className="text-[11px] text-amber-700">
                        No sales contact mapped specifically to &quot;{editSiteName || selectedVisit.site_name}&quot;. Click <b>Add Contact</b> or <b>Show Contacts from All Sites</b>.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-[11px] text-slate-600">
                        {selectedVisit.assigned_sales_name
                          ? `Last sent to: ${selectedVisit.assigned_sales_name} (${selectedVisit.assigned_sales_phone})`
                          : 'Not yet forwarded to sales team'}
                      </span>
                      <button
                        type="button"
                        disabled={sendingToSales || !selectedSalesContactId}
                        onClick={handleSendToSalesPerson}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{sendingToSales ? 'Sending...' : 'Send OTP & Details to Sales'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Verify OTP at Site */}
              {selectedVisit.status !== 'Verified' && (
                <form
                  onSubmit={handleVerifyOtp}
                  className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Verify Customer OTP at Site</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">Enter the 6-digit OTP shared by the customer to mark visit completed.</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Enter OTP"
                      className="w-28 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs font-mono text-center tracking-widest focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      disabled={verifyingOtp || !otpInput.trim()}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition"
                    >
                      {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {showAddContact && (
        <AddSalesContactModal
          siteOptions={siteOptions}
          defaultSite={editSiteName && editSiteName !== 'General Site Visit' ? editSiteName : ''}
          onCancel={() => setShowAddContact(false)}
          onSave={handleSaveContact}
          saving={savingContact}
        />
      )}
    </div>
  );
}
