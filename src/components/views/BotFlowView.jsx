import React, { useState, useEffect } from 'react';
import { 
  GitFork, 
  Save, 
  RotateCcw, 
  Smartphone, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  Sparkles,
  Tag,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  MousePointerClick,
  Upload,
  Menu
} from 'lucide-react';
import { api } from '../../services/api';

const ACTION_PRESETS = {
  'sec_projects': '🏢 Our Projects',
  'sec_status': '📊 Project Status',
  'btn_menu_more': '📋 Main Menu',
  'sec_visit': '🚗 Book Site Visit',
  'sec_query': '📝 Raise Query',
  'btn_welcome': '👋 Welcome Greeting'
};

const getActionTitle = (actionId, currentSections = []) => {
  if (ACTION_PRESETS[actionId]) {
    return ACTION_PRESETS[actionId];
  }
  const matched = (currentSections || []).find(s => s.id === actionId);
  if (matched && matched.title) {
    return matched.title.substring(0, 20);
  }
  return '';
};

function DirectPhotoUploader({ mediaUrl, onChange, label = 'Photo Attachment (Optional)' }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await api.uploadBotFlowPhoto(formData);
      if (res?.success && res.url) {
        onChange(res.url);
      } else {
        setUploadError(res?.error || 'Photo upload failed.');
      }
    } catch (err) {
      setUploadError(err.response?.data?.error || err.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2 p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/80">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
          <span>{label}</span>
        </label>
        {mediaUrl && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[10px] text-red-600 hover:underline font-semibold cursor-pointer"
          >
            Remove Photo
          </button>
        )}
      </div>

      {mediaUrl ? (
        <div className="flex items-center gap-3 p-2 bg-white rounded-lg border border-emerald-200">
          <img
            src={mediaUrl}
            alt="Uploaded WhatsApp Attachment"
            className="w-16 h-16 rounded-lg object-cover border border-stone-200 shrink-0 bg-stone-100"
          />
          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-[11px] font-semibold text-emerald-800">
              Photo attached — will appear on WhatsApp
            </p>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 text-[11px] font-semibold border border-stone-200 cursor-pointer transition">
              <Upload className="w-3 h-3" />
              <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white hover:bg-emerald-50/70 border border-dashed border-emerald-300 text-xs font-semibold text-emerald-800 cursor-pointer transition">
          <Upload className="w-4 h-4 text-emerald-700" />
          <span>{uploading ? 'Uploading photo...' : 'Click to Upload Photo (.jpg, .png, .webp)'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}

      {uploadError && (
        <p className="text-[11px] text-red-600 font-medium">{uploadError}</p>
      )}
    </div>
  );
}

function MainMenuDetailsPanel({ mainMenu, setMainMenu }) {
  const items = Array.isArray(mainMenu?.items) ? mainMenu.items : [];

  const handleAddMenuItem = () => {
    if (items.length >= 10) return;
    const newItem = {
      id: 'menu_item_' + Date.now(),
      title: '',
      description: '',
      mediaUrl: ''
    };
    setMainMenu(prev => ({
      ...prev,
      items: [...(Array.isArray(prev.items) ? prev.items : []), newItem]
    }));
  };

  const handleUpdateMenuItem = (idx, field, value) => {
    setMainMenu(prev => {
      const next = [...(Array.isArray(prev.items) ? prev.items : [])];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, items: next };
    });
  };

  const handleRemoveMenuItem = (idx) => {
    const target = items[idx];
    if (!window.confirm(`Remove project "${target?.title || 'Project Card'}" from Menu?`)) return;
    setMainMenu(prev => ({
      ...prev,
      items: (Array.isArray(prev.items) ? prev.items : []).filter((_, i) => i !== idx)
    }));
  };

  return (
    <div className="space-y-4 p-4 rounded-xl bg-emerald-50/40 border border-emerald-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200/80 pb-3">
        <div>
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Menu className="w-4 h-4 text-emerald-700" />
            <span>Menu Project Cards ({items.length}/10 — Horizontal Scroll in WhatsApp)</span>
          </h4>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Add each project with its Name, Photo, and Description. All projects appear horizontally scrollable on WhatsApp with a &quot;View Project&quot; button.
          </p>
        </div>
        {items.length < 10 && (
          <button
            type="button"
            onClick={handleAddMenuItem}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shadow-xs transition shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Project</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-xl border border-dashed border-emerald-300 text-xs text-slate-500 space-y-2">
          <p>No project cards added to Menu yet.</p>
          <button
            type="button"
            onClick={handleAddMenuItem}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Project</span>
          </button>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="min-w-[300px] max-w-[320px] shrink-0 bg-white p-3.5 rounded-xl border border-stone-200 space-y-3 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Project #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMenuItem(idx)}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition cursor-pointer"
                    title="Remove project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 1. Project Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-700">1. Project Name</label>
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => handleUpdateMenuItem(idx, 'title', e.target.value)}
                    className="w-full text-xs font-semibold text-slate-900 px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden"
                    placeholder="e.g. Nyati Elysia"
                  />
                </div>

                {/* 2. Project Photo Upload */}
                <DirectPhotoUploader
                  mediaUrl={item.mediaUrl || ''}
                  onChange={(url) => handleUpdateMenuItem(idx, 'mediaUrl', url)}
                  label="2. Project Photo Upload"
                />

                {/* 3. Project Description */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-700">3. Project Description</label>
                  <textarea
                    rows={3}
                    value={item.description || item.reply || ''}
                    onChange={(e) => handleUpdateMenuItem(idx, 'description', e.target.value)}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden leading-relaxed"
                    placeholder="Write details about this project (location, configurations, highlights)..."
                  />
                </div>
              </div>

              {/* Card Button Preview */}
              <div className="pt-2 border-t border-stone-100">
                <div className="w-full py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-center text-[11px] font-semibold">
                  View Project
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function BotFlowView({ onTabChange }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [showWelcomePreview, setShowWelcomePreview] = useState(true);
  const [expandedMenuKey, setExpandedMenuKey] = useState(null);

  // Main Flow state with Welcome, Main Menu Directory, and Unlimited Sections
  const [welcome, setWelcome] = useState({
    triggers: ['hi', 'hello', 'hey', 'namaste', 'start', 'restart', 'menu'],
    header: '🏗️ Nyati Real Estate Services',
    mediaUrl: '',
    message: 'Namaste {name}! Welcome to *Nyati Group*! 🏗️\n\nI am your 24/7 AI-Powered Construction & Real Estate Assistant.\n\nPlease choose an option below or type any question in Hindi or English:',
    footer: 'Select an option or type your query',
    buttons: [
      { id: 'sec_projects', title: '🏢 Our Projects' },
      { id: 'sec_status', title: '📊 Project Status' },
      { id: 'btn_menu_more', title: '📋 Main Menu' }
    ]
  });

  const [mainMenu, setMainMenu] = useState({
    header: '🏗️ Nyati Main Directory',
    body: 'Please select what you are looking for from our options below:',
    buttonText: 'Explore Options',
    sectionTitle: 'Nyati Directory & Services',
    footer: 'Select any option to continue',
    items: []
  });

  const [sections, setSections] = useState([]);

  // Load existing configuration from backend
  useEffect(() => {
    loadFlow();
  }, []);

  const loadFlow = async () => {
    try {
      setLoading(true);
      const res = await api.getBotFlow();
      if (res && res.data) {
        if (res.data.welcome) {
          const w = res.data.welcome;
          if (!Array.isArray(w.buttons) || w.buttons.length === 0) {
            w.buttons = [
              { id: 'sec_projects', title: '🏢 Our Projects' },
              { id: 'sec_status', title: '📊 Project Status' },
              { id: 'btn_menu_more', title: '📋 Main Menu' }
            ];
          }
          setWelcome(w);
        }
        if (Array.isArray(res.data.sections)) {
          const normalized = res.data.sections.map(s => {
            if (!Array.isArray(s.buttons) || s.buttons.length === 0) {
              return {
                ...s,
                buttons: [
                  { id: 'sec_projects', title: '🏢 Our Projects' },
                  { id: 'btn_menu_more', title: '📋 Main Menu' }
                ]
              };
            }
            return {
              ...s,
              buttons: s.buttons.map(b => {
                if (b.id === 'btn_welcome' && (!b.title || b.title.includes('Site Visit') || b.title.includes('Our Projects'))) {
                  return { ...b, title: '👋 Welcome Greeting' };
                }
                return b;
              })
            };
          });
          setSections(normalized);

          const rawMenu = res.data.mainMenu || {};
          setMainMenu({
            header: rawMenu.header || '🏗️ Nyati Main Directory',
            body: rawMenu.body || 'Please select what you are looking for from our options below:',
            buttonText: rawMenu.buttonText || 'Explore Options',
            sectionTitle: rawMenu.sectionTitle || 'Nyati Directory & Services',
            footer: rawMenu.footer || 'Select any option to continue',
            items: Array.isArray(rawMenu.items) ? rawMenu.items : []
          });
        }
      }
    } catch (err) {
      console.error('Failed to load bot flow:', err);
      setStatusMessage({ type: 'error', text: 'Failed to load bot flow configuration.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setStatusMessage(null);
      await api.saveBotFlow({ welcome, mainMenu, sections });
      setStatusMessage({ 
        type: 'success', 
        text: '✅ All message sections and interactive buttons saved! Bot will now use these exact buttons.' 
      });
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err) {
      console.error('Failed to save bot flow:', err);
      setStatusMessage({ type: 'error', text: 'Failed to save changes: ' + (err.response?.data?.error || err.message) });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all bot messages and sections to factory defaults?')) {
      return;
    }
    try {
      setSaving(true);
      const res = await api.resetBotFlow();
      if (res && res.data) {
        if (res.data.welcome) setWelcome(res.data.welcome);
        if (Array.isArray(res.data.sections)) {
          setSections(res.data.sections);
          const rawMenu = res.data.mainMenu || {};
          setMainMenu({
            header: rawMenu.header || '🏗️ Nyati Main Directory',
            body: rawMenu.body || 'Please select what you are looking for from our options below:',
            buttonText: rawMenu.buttonText || 'Explore Options',
            sectionTitle: rawMenu.sectionTitle || 'Nyati Directory & Services',
            footer: rawMenu.footer || 'Select any option to continue',
            items: Array.isArray(rawMenu.items) && rawMenu.items.length > 0
              ? rawMenu.items
              : res.data.sections.map(s => ({
                  id: s.id,
                  title: (s.title || '').substring(0, 24),
                  description: (s.description || '').substring(0, 72),
                  replyType: s.replyType || 'text',
                  reply: s.reply || '',
                  mediaUrl: s.mediaUrl || '',
                  buttons: s.buttons || []
                }))
          });
        }
      }
      setStatusMessage({ type: 'success', text: 'Reset to default sections successfully!' });
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      console.error('Failed to reset:', err);
      setStatusMessage({ type: 'error', text: 'Reset failed: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  // Add a brand new section with pre-configured default buttons
  const handleAddNewSection = () => {
    const newId = 'sec_custom_' + Date.now();
    const newSection = {
      id: newId,
      title: '✨ New Custom Topic / Button',
      description: 'Short 1-line description for WhatsApp menu',
      keywords: ['keyword1', 'keyword2'],
      replyType: 'text',
      reply: 'Type the exact automated reply that the bot will send when a user clicks this section or types these keywords.',
      mediaUrl: '',
      buttons: [
        { id: 'sec_projects', title: '🏢 Our Projects' },
        { id: 'btn_menu_more', title: '📋 Main Menu' }
      ]
    };
    setSections(prev => [newSection, ...prev]);
    setStatusMessage({ type: 'success', text: 'New section added! Enter title, keywords, reply message & interactive buttons below.' });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Update a field inside a section
  const handleUpdateSection = (index, field, value) => {
    setSections(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Remove a section and persist immediately so deleted sections do not reappear on reload
  const handleRemoveSection = async (index) => {
    const sec = sections[index];
    if (!window.confirm(`Delete section "${sec.title || 'Untitled'}"?`)) return;
    const remaining = sections.filter((_, i) => i !== index);
    setSections(remaining);
    try {
      await api.saveBotFlow({ welcome, mainMenu, sections: remaining });
      setStatusMessage({ type: 'success', text: `Section "${sec.title || 'Untitled'}" deleted.` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      console.error('Failed to persist section deletion:', err);
    }
  };

  // Welcome Button Handlers (Max 3)
  const handleAddWelcomeButton = () => {
    setWelcome(prev => {
      const cur = Array.isArray(prev.buttons) ? [...prev.buttons] : [];
      if (cur.length >= 3) return prev;
      const defaults = [
        { id: 'sec_projects', title: '🏢 Our Projects' },
        { id: 'sec_status', title: '📊 Project Status' },
        { id: 'btn_menu_more', title: '📋 Main Menu' }
      ];
      const newBtn = defaults[cur.length] || { id: 'btn_menu_more', title: '📋 Main Menu' };
      return { ...prev, buttons: [...cur, newBtn] };
    });
  };

  const handleUpdateWelcomeButton = (btnIdx, field, value) => {
    setWelcome(prev => {
      const cur = Array.isArray(prev.buttons) ? [...prev.buttons] : [];
      if (!cur[btnIdx]) return prev;
      cur[btnIdx] = { ...cur[btnIdx], [field]: value };
      return { ...prev, buttons: cur };
    });
  };

  const handleRemoveWelcomeButton = (btnIdx) => {
    setWelcome(prev => {
      const cur = Array.isArray(prev.buttons) ? [...prev.buttons] : [];
      return { ...prev, buttons: cur.filter((_, i) => i !== btnIdx) };
    });
  };

  // Auto-sync button title when action dropdown is selected in Welcome Greeting
  const handleSelectWelcomeAction = (btnIdx, newActionId) => {
    const autoTitle = getActionTitle(newActionId, sections);
    setWelcome(prev => {
      const cur = Array.isArray(prev.buttons) ? [...prev.buttons] : [];
      if (!cur[btnIdx]) return prev;
      cur[btnIdx] = {
        ...cur[btnIdx],
        id: newActionId,
        title: autoTitle || cur[btnIdx].title || 'Button'
      };
      return { ...prev, buttons: cur };
    });
    if (newActionId === 'btn_menu_more') {
      setExpandedMenuKey(`welcome-${btnIdx}`);
    }
  };

  // Section Button Handlers (Max 3)
  const handleAddSectionButton = (secIdx) => {
    setSections(prev => {
      const updated = [...prev];
      const sec = { ...updated[secIdx] };
      const cur = Array.isArray(sec.buttons) ? [...sec.buttons] : [];
      if (cur.length >= 3) return prev;
      const defaults = [
        { id: 'sec_projects', title: '🏢 Our Projects' },
        { id: 'btn_menu_more', title: '📋 Main Menu' },
        { id: 'sec_visit', title: '🚗 Book Site Visit' }
      ];
      const newBtn = defaults[cur.length] || { id: 'btn_menu_more', title: '📋 Main Menu' };
      sec.buttons = [...cur, newBtn];
      updated[secIdx] = sec;
      return updated;
    });
  };

  const handleUpdateSectionButton = (secIdx, btnIdx, field, value) => {
    setSections(prev => {
      const updated = [...prev];
      const sec = { ...updated[secIdx] };
      const cur = Array.isArray(sec.buttons) ? [...sec.buttons] : [];
      if (!cur[btnIdx]) return prev;
      cur[btnIdx] = { ...cur[btnIdx], [field]: value };
      sec.buttons = cur;
      updated[secIdx] = sec;
      return updated;
    });
  };

  const handleRemoveSectionButton = (secIdx, btnIdx) => {
    setSections(prev => {
      const updated = [...prev];
      const sec = { ...updated[secIdx] };
      const cur = Array.isArray(sec.buttons) ? [...sec.buttons] : [];
      sec.buttons = cur.filter((_, i) => i !== btnIdx);
      updated[secIdx] = sec;
      return updated;
    });
  };

  // Auto-sync button title when action dropdown is selected in Section Buttons
  const handleSelectSectionAction = (secIdx, btnIdx, newActionId) => {
    const autoTitle = getActionTitle(newActionId, sections);
    setSections(prev => {
      const updated = [...prev];
      const sec = { ...updated[secIdx] };
      const cur = Array.isArray(sec.buttons) ? [...sec.buttons] : [];
      if (!cur[btnIdx]) return prev;
      cur[btnIdx] = {
        ...cur[btnIdx],
        id: newActionId,
        title: autoTitle || cur[btnIdx].title || 'Button'
      };
      sec.buttons = cur;
      updated[secIdx] = sec;
      return updated;
    });
    if (newActionId === 'btn_menu_more') {
      setExpandedMenuKey(`sec-${secIdx}-${btnIdx}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mr-3"></div>
        Loading Bot Messages...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Status Alert Banner */}
      {statusMessage && (
        <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2.5 border ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* SECTION 1: Welcome Message on "Hi" */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">1. Welcome Greeting (When user sends "Hi" or "Hello")</h2>
          </div>
          <button
            onClick={() => setShowWelcomePreview(!showWelcomePreview)}
            className="text-[11px] font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            {showWelcomePreview ? 'Hide Phone Preview' : 'Show Phone Preview'}
            {showWelcomePreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className={showWelcomePreview ? "md:col-span-7 space-y-3" : "md:col-span-12 space-y-3"}>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600">Trigger Keywords (Comma separated)</label>
              <input
                type="text"
                value={welcome?.triggers?.join(', ') || ''}
                onChange={(e) => {
                  const arr = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                  setWelcome(prev => ({ ...prev, triggers: arr }));
                }}
                className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg outline-hidden focus:ring-1 focus:ring-emerald-500"
                placeholder="hi, hello, hey, start, restart, menu"
              />
            </div>

            {/* Direct Header Photo Upload (No URL Input) */}
            <DirectPhotoUploader
              mediaUrl={welcome?.mediaUrl || ''}
              onChange={(url) => setWelcome(prev => ({ ...prev, mediaUrl: url }))}
              label="Header Photo Attachment (Optional - Upload Directly)"
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-600">Welcome Message Body</label>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.2 rounded border border-emerald-200">
                  Tip: Use {'{name}'} for user's name
                </span>
              </div>
              <textarea
                rows={4}
                value={welcome?.message || ''}
                onChange={(e) => setWelcome(prev => ({ ...prev, message: e.target.value }))}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:ring-1 focus:ring-emerald-500 font-sans leading-relaxed"
                placeholder="Namaste {name}! Welcome to Nyati Group..."
              />
            </div>

            {/* Welcome Interactive Reply Buttons Editor */}
            <div className="space-y-2 p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold text-slate-800">
                    Interactive Reply Buttons ({(welcome?.buttons || []).length}/3)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Max 3 buttons • Max 20 chars each
                  </span>
                </div>
                {(welcome?.buttons || []).length < 3 && (
                  <button
                    type="button"
                    onClick={handleAddWelcomeButton}
                    className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-100/60 px-2 py-0.5 rounded-md border border-emerald-300 transition flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Button</span>
                  </button>
                )}
              </div>

              {(welcome?.buttons || []).length === 0 ? (
                <div className="text-center py-2 text-[11px] text-slate-500 bg-white rounded-lg border border-dashed border-stone-300">
                  No buttons added.{' '}
                  <button
                    type="button"
                    onClick={handleAddWelcomeButton}
                    className="text-emerald-700 font-semibold underline"
                  >
                    Click to add button
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {welcome.buttons.map((b, bIdx) => {
                    const rowKey = `welcome-${bIdx}`;
                    const isMenuAction = b.id === 'btn_menu_more';
                    const isExpanded = expandedMenuKey === rowKey;
                    return (
                      <div key={bIdx} className="space-y-2">
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-stone-200">
                          <span className="text-[10px] font-bold text-slate-500 bg-stone-100 px-1.5 py-0.5 rounded shrink-0">
                            {bIdx + 1}
                          </span>
                          <div className="flex-1 min-w-0 relative">
                            <input
                              type="text"
                              maxLength={20}
                              value={b.title || ''}
                              onChange={(e) => handleUpdateWelcomeButton(bIdx, 'title', e.target.value)}
                              className="w-full text-xs p-1.5 pr-10 bg-stone-50 border border-stone-200 rounded-md focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden font-medium"
                              placeholder="Button Label (e.g. 🏢 Our Projects)"
                            />
                            <span className={`absolute right-2 top-1.5 text-[9px] font-mono ${
                              (b.title || '').length >= 18 ? 'text-amber-600 font-bold' : 'text-slate-400'
                            }`}>
                              {(b.title || '').length}/20
                            </span>
                          </div>
                          <div className="w-48 shrink-0">
                            <select
                              value={b.id || 'sec_projects'}
                              onChange={(e) => handleSelectWelcomeAction(bIdx, e.target.value)}
                              className="w-full text-xs p-1.5 bg-stone-50 border border-stone-200 rounded-md focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden text-slate-700"
                            >
                              <optgroup label="Standard Actions">
                                <option value="sec_projects">🏢 View Projects List</option>
                                <option value="sec_status">📊 Project Status</option>
                                <option value="btn_menu_more">📋 Open Main Menu</option>
                                <option value="sec_visit">🚗 Book Site Visit</option>
                                <option value="sec_query">📝 Raise Query / Ticket</option>
                                <option value="btn_welcome">👋 Welcome Greeting</option>
                              </optgroup>
                              <optgroup label="Message Sections">
                                {sections.map(s => (
                                  <option key={s.id} value={s.id}>
                                    {s.title || s.id}
                                  </option>
                                ))}
                              </optgroup>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveWelcomeButton(bIdx)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition shrink-0"
                            title="Remove button"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {isMenuAction && (
                          <div className="ml-4 space-y-2">
                            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
                              <span className="text-[11px] font-semibold text-emerald-900 flex items-center gap-1.5">
                                <Menu className="w-3.5 h-3.5 text-emerald-700" />
                                Main Menu selected ({(mainMenu?.items || []).length} company menus configured)
                              </span>
                              <button
                                type="button"
                                onClick={() => setExpandedMenuKey(isExpanded ? null : rowKey)}
                                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-white px-2.5 py-1 rounded-md border border-emerald-300 flex items-center gap-1 cursor-pointer transition"
                              >
                                <span>{isExpanded ? 'Hide Menu Details' : 'Add / Edit Menu Details'}</span>
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                            </div>
                            {isExpanded && (
                              <MainMenuDetailsPanel mainMenu={mainMenu} setMainMenu={setMainMenu} />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {showWelcomePreview && (
            <div className="md:col-span-5 bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 text-center">
                Customer Screen Preview
              </p>
              <div className="bg-[#EFEAE2] p-3 rounded-xl space-y-2 border border-stone-300/60 shadow-inner">
                <div className="self-end max-w-[75%] ml-auto bg-[#D9FDD3] text-slate-800 text-[11px] p-2 rounded-xl rounded-tr-none shadow-xs">
                  Hi
                </div>
                <div className="max-w-[90%] bg-white text-slate-800 text-[11px] rounded-xl rounded-tl-none shadow-xs border border-stone-200 overflow-hidden">
                  {/* Photo at the top of message card */}
                  {welcome?.mediaUrl && (
                    <div className="w-full h-36 overflow-hidden border-b border-stone-100 bg-stone-100">
                      <img
                        src={welcome.mediaUrl}
                        alt="Welcome Header"
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <div className="p-2.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-800">
                    {welcome?.message ? welcome.message.replace(/\{name\}/g, 'Sumit') : ''}
                  </div>

                  {/* Dynamically Render Configured Buttons in Phone Preview */}
                  {welcome?.buttons && welcome.buttons.length > 0 && (
                    <div className="border-t border-stone-100 divide-y divide-stone-100 bg-stone-50/60 text-center text-[10.5px] font-semibold text-emerald-700">
                      {welcome.buttons.map((b, bIdx) => (
                        <div key={b.id || bIdx} className="py-1.5 px-2 truncate hover:bg-emerald-50 transition cursor-default">
                          {b.title || `Button ${bIdx + 1}`}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Custom Message Sections (Unlimited) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">2. Bot Reply Sections & Menu Topics ({sections.length} Sections)</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Create and customize message topics. Each section auto-responds on matching trigger keywords.
            </p>
          </div>

          <button
            onClick={handleAddNewSection}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + Add New Section
          </button>
        </div>

        {/* Section Cards List */}
        {sections.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-stone-300 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-600">No reply sections created yet.</p>
            <p className="text-[11px] text-slate-400">
              Click <b>+ Add New Section</b> above to create a new topic only when you need one.
            </p>
          </div>
        ) : (
        <div className="space-y-4">
          {sections.map((sec, idx) => (
            <div key={sec.id || idx} className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-3.5 hover:border-emerald-300 transition-all">
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 border border-emerald-200">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={sec.title || ''}
                      onChange={(e) => handleUpdateSection(idx, 'title', e.target.value)}
                      className="text-xs sm:text-sm font-bold text-slate-900 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 w-full max-w-md focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden"
                      placeholder="Section / Button Title (e.g. 🏢 Our Projects, 🎁 Offers)"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 bg-stone-100 px-2 py-0.5 rounded">
                    {sec.replyType || 'text'}
                  </span>
                  <button
                    onClick={() => handleRemoveSection(idx)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete this section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Trigger Keywords */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-emerald-600" />
                  Trigger Keywords (Comma-separated - matches when customer types any of these):
                </label>
                <input
                  type="text"
                  value={Array.isArray(sec.keywords) ? sec.keywords.join(', ') : sec.keywords || ''}
                  onChange={(e) => {
                    const arr = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                    handleUpdateSection(idx, 'keywords', arr);
                  }}
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden"
                  placeholder="e.g. price, cost, rate, budget, offers"
                />
              </div>

              {/* Direct Section Photo Upload (No URL Input) */}
              <DirectPhotoUploader
                mediaUrl={sec.mediaUrl || ''}
                onChange={(url) => handleUpdateSection(idx, 'mediaUrl', url)}
                label="Section Photo Attachment (Optional - Upload Directly)"
              />

              {/* Bot Reply Message Textarea */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">
                  Bot Reply Message (Automated response sent to the customer):
                </label>
                <textarea
                  rows={4}
                  value={sec.reply || ''}
                  onChange={(e) => handleUpdateSection(idx, 'reply', e.target.value)}
                  className="w-full text-xs p-3 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden leading-relaxed font-sans"
                  placeholder="Enter the exact response message..."
                />
              </div>

              {/* Interactive Reply Buttons (Up to 3 buttons) */}
              <div className="space-y-2 p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[11px] font-bold text-slate-800">
                      Interactive Reply Buttons ({(sec.buttons || []).length}/3)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      WhatsApp quick buttons below this message (Max 20 chars each)
                    </span>
                  </div>
                  {(sec.buttons || []).length < 3 && (
                    <button
                      type="button"
                      onClick={() => handleAddSectionButton(idx)}
                      className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-100/60 px-2 py-0.5 rounded-md border border-emerald-300 transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Button</span>
                    </button>
                  )}
                </div>

                {(sec.buttons || []).length === 0 ? (
                  <div className="text-center py-2 text-[11px] text-slate-500 bg-white rounded-lg border border-dashed border-stone-300">
                    No interactive buttons added yet.{' '}
                    <button
                      type="button"
                      onClick={() => handleAddSectionButton(idx)}
                      className="text-emerald-700 font-semibold underline cursor-pointer"
                    >
                      Click to add a button
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {sec.buttons.map((b, bIdx) => {
                      const rowKey = `sec-${idx}-${bIdx}`;
                      const isMenuAction = b.id === 'btn_menu_more';
                      const isExpanded = expandedMenuKey === rowKey;
                      return (
                        <div key={bIdx} className="space-y-2">
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-lg bg-white border border-stone-200 shadow-2xs">
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-bold text-slate-500 bg-stone-100 px-1.5 py-0.5 rounded">
                                Btn {bIdx + 1}
                              </span>
                            </div>

                            {/* Button Label Input */}
                            <div className="flex-1 min-w-0 relative">
                              <input
                                type="text"
                                maxLength={20}
                                value={b.title || ''}
                                onChange={(e) => handleUpdateSectionButton(idx, bIdx, 'title', e.target.value)}
                                className="w-full text-xs p-1.5 pr-10 bg-stone-50 border border-stone-200 rounded-md focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden font-medium"
                                placeholder="Button Label (e.g. 🏢 Our Projects)"
                              />
                              <span className={`absolute right-2 top-1.5 text-[9px] font-mono ${
                                (b.title || '').length >= 18 ? 'text-amber-600 font-bold' : 'text-slate-400'
                              }`}>
                                {(b.title || '').length}/20
                              </span>
                            </div>

                            {/* Action Destination Select */}
                            <div className="sm:w-56 shrink-0">
                              <select
                                value={b.id || 'sec_projects'}
                                onChange={(e) => handleSelectSectionAction(idx, bIdx, e.target.value)}
                                className="w-full text-xs p-1.5 bg-stone-50 border border-stone-200 rounded-md focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden text-slate-700"
                              >
                                <optgroup label="Standard Actions">
                                  <option value="sec_projects">🏢 View Projects (List)</option>
                                  <option value="sec_status">📊 Project Status</option>
                                  <option value="btn_menu_more">📋 Open Main Menu</option>
                                  <option value="sec_visit">🚗 Book Site Visit</option>
                                  <option value="sec_query">📝 Raise Query / Ticket</option>
                                  <option value="btn_welcome">👋 Welcome Greeting</option>
                                </optgroup>
                                <optgroup label="Other Message Sections">
                                  {sections
                                    .filter(s => s.id !== sec.id)
                                    .map(s => (
                                      <option key={s.id} value={s.id}>
                                        {s.title || s.id}
                                      </option>
                                    ))
                                  }
                                </optgroup>
                              </select>
                            </div>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleRemoveSectionButton(idx, bIdx)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition shrink-0 self-end sm:self-auto cursor-pointer"
                              title="Remove button"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {isMenuAction && (
                            <div className="ml-2 sm:ml-4 space-y-2">
                              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
                                <span className="text-[11px] font-semibold text-emerald-900 flex items-center gap-1.5">
                                  <Menu className="w-3.5 h-3.5 text-emerald-700" />
                                  Open Main Menu selected ({(mainMenu?.items || []).length} company menus configured)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setExpandedMenuKey(isExpanded ? null : rowKey)}
                                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-white px-2.5 py-1 rounded-md border border-emerald-300 flex items-center gap-1 cursor-pointer transition"
                                >
                                  <span>{isExpanded ? 'Hide Menu Details' : 'Add / Edit Menu Details'}</span>
                                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                              </div>
                              {isExpanded && (
                                <MainMenuDetailsPanel mainMenu={mainMenu} setMainMenu={setMainMenu} />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* WhatsApp Pill Preview */}
                {(sec.buttons || []).length > 0 && (
                  <div className="pt-1 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-medium">WhatsApp Button Preview:</span>
                    {sec.buttons.map((b, bIdx) => (
                      <span
                        key={bIdx}
                        className="text-[10px] font-semibold text-emerald-800 bg-white border border-emerald-300 px-2 py-0.5 rounded-md shadow-2xs"
                      >
                        {b.title || `Button ${bIdx + 1}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        )}

        {/* Bottom Add Section Button */}
        {sections.length > 0 && (
          <div className="pt-2 text-center">
            <button
              onClick={handleAddNewSection}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              + Add Another Message Section
            </button>
          </div>
        )}
      </div>

      {/* Fixed Save Bar at Bottom */}
      <div className="sticky bottom-4 bg-white/95 backdrop-blur-xs p-4 rounded-2xl border border-stone-200 shadow-lg flex items-center justify-between gap-4">
        <p className="text-xs text-slate-600">
          You have configured <b>{sections.length}</b> active message sections. Click Save to apply changes to the live bot.
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={saving}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-stone-100 rounded-xl transition-all cursor-pointer"
            title="Reset to Factory Defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {onTabChange && (
            <button
              onClick={() => onTabChange('simulator')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-all cursor-pointer"
              title="Test messages in WhatsApp Simulator"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
              Test Simulator
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs rounded-xl transition-all disabled:opacity-50 shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
