import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Key, 
  Globe, 
  Building2, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Sparkles
} from 'lucide-react';
import { api } from '../../services/api';

export default function SettingsView() {
  const [settings, setSettings] = useState(null);
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [businessAccountId, setBusinessAccountId] = useState('');
  const [verifyToken, setVerifyToken] = useState('nyati_whatsapp_webhook_secret_2026');
  const [publicBaseUrl, setPublicBaseUrl] = useState('');

  const [aiProvider, setAiProvider] = useState('gemini');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [openaiApiKey, setOpenaiApiKey] = useState('');

  const [companyName, setCompanyName] = useState('Nyati Group');
  const [companyPhone, setCompanyPhone] = useState('+91 98765 43210');
  const [companyEmail, setCompanyEmail] = useState('support@nyatigroup.com');
  const [companyAddress, setCompanyAddress] = useState('Nyati Unitree, Nagar Road, Yerwada, Pune, Maharashtra 411006');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
      if (data.whatsapp) {
        setPhoneNumberId(data.whatsapp.phoneNumberId || '');
        setBusinessAccountId(data.whatsapp.businessAccountId || '');
        setVerifyToken(data.whatsapp.verifyToken || 'nyati_whatsapp_webhook_secret_2026');
        setPublicBaseUrl(data.whatsapp.publicBaseUrl || '');
      }
      if (data.ai) {
        setAiProvider(data.ai.provider || 'gemini');
      }
      if (data.company) {
        setCompanyName(data.company.name || 'Nyati Group');
        setCompanyPhone(data.company.phone || '+91 98765 43210');
        setCompanyEmail(data.company.email || 'support@nyatigroup.com');
        setCompanyAddress(data.company.address || 'Nyati Unitree, Nagar Road, Yerwada, Pune');
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaveSuccess(false);

    try {
      await api.saveSettings({
        whatsapp: {
          phoneNumberId,
          accessToken,
          businessAccountId,
          verifyToken,
          publicBaseUrl
        },
        ai: {
          provider: aiProvider,
          geminiApiKey,
          openaiApiKey
        },
        company: {
          name: companyName,
          phone: companyPhone,
          email: companyEmail,
          address: companyAddress
        }
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
      await loadSettings();
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const cleanPublicBase = (publicBaseUrl || '').trim().replace(/\/+$/, '');
  const webhookUrl = cleanPublicBase
    ? `${cleanPublicBase}/webhook`
    : `${window.location.protocol}//${window.location.hostname}:5000/webhook`;

  const handleCopyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-600" />
            <span>API Credentials & Configuration</span>
          </h2>
          <p className="text-xs text-slate-500">
            Configure Meta WhatsApp Cloud API credentials, Gemini AI models, and company profile.
          </p>
        </div>

        {saveSuccess && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>Settings saved successfully!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Meta WhatsApp Cloud API */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>1. Meta WhatsApp Cloud API Credentials</span>
            </h3>
            <a
              href="https://developers.facebook.com/apps"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold"
            >
              <span>Meta Developer Hub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Webhook URL display */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700">Your Webhook Callback URL</span>
              <button
                type="button"
                onClick={handleCopyWebhook}
                className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy URL'}</span>
              </button>
            </div>
            <p className="font-mono text-xs text-emerald-800 bg-white p-2.5 rounded-lg border border-stone-200 select-all shadow-xs">
              {webhookUrl}
            </p>
            <p className="text-[11px] text-slate-500">
              Paste this URL into your Meta App &gt; WhatsApp &gt; Configuration &gt; Webhook Callback URL.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-600 block mb-1">Phone Number ID</label>
              <input
                type="text"
                value={phoneNumberId}
                onChange={(e) => setPhoneNumberId(e.target.value)}
                placeholder="e.g. 104592039201948"
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">WhatsApp Business Account ID (WABA)</label>
              <input
                type="text"
                value={businessAccountId}
                onChange={(e) => setBusinessAccountId(e.target.value)}
                placeholder="e.g. 294029103940192"
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-slate-600 block mb-1">
                WhatsApp Cloud API Access Token (System User Permanent Token)
                {settings?.whatsapp?.hasAccessToken && (
                  <span className="ml-2 text-emerald-700 font-semibold text-[10px]">✓ Configured</span>
                )}
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder={settings?.whatsapp?.hasAccessToken ? "•••••••••••••••••••••••••••••••• (Leave blank to keep unchanged)" : "EAAG..."}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-slate-600 block mb-1">Webhook Verify Token</label>
              <input
                type="text"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-slate-600 block mb-1">
                Public HTTPS Domain / Base URL <span className="text-[10px] text-emerald-700 font-semibold">(Required for Live WhatsApp Photos &amp; Carousel)</span>
              </label>
              <input
                type="url"
                value={publicBaseUrl}
                onChange={(e) => setPublicBaseUrl(e.target.value)}
                placeholder="https://bot.nyatigroup.com (or your HTTPS tunnel/domain without trailing slash)"
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Automatically converts local uploaded photos (<code>/api/bot-flow/media/...</code>) into public HTTPS URLs for Meta WhatsApp API.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: AI Brain Configuration */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-600" />
              <span>2. AI Engine (Gemini / OpenAI API)</span>
            </h3>
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Local RAG active when no key is entered</span>
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="text-slate-600 block mb-1">Primary AI Provider</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ai_provider"
                    value="gemini"
                    checked={aiProvider === 'gemini'}
                    onChange={() => setAiProvider('gemini')}
                    className="accent-emerald-600"
                  />
                  <span className="font-semibold text-slate-800">Google Gemini API (Recommended)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ai_provider"
                    value="openai"
                    checked={aiProvider === 'openai'}
                    onChange={() => setAiProvider('openai')}
                    className="accent-emerald-600"
                  />
                  <span className="font-semibold text-slate-800">OpenAI (GPT-4o)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-600 block mb-1">
                  Google Gemini API Key
                  {settings?.ai?.hasGeminiKey && (
                    <span className="ml-2 text-emerald-700 font-semibold text-[10px]">✓ Configured</span>
                  )}
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder={settings?.ai?.hasGeminiKey ? "•••••••••••••••• (Leave blank to keep)" : "AQ.Ab... or AIzaSy..."}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-slate-600 block mb-1">
                  OpenAI API Key (Optional)
                  {settings?.ai?.hasOpenaiKey && (
                    <span className="ml-2 text-emerald-700 font-semibold text-[10px]">✓ Configured</span>
                  )}
                </label>
                <input
                  type="password"
                  value={openaiApiKey}
                  onChange={(e) => setOpenaiApiKey(e.target.value)}
                  placeholder={settings?.ai?.hasOpenaiKey ? "•••••••••••••••• (Leave blank to keep)" : "sk-..."}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono focus:border-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Company Profile */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-600" />
              <span>3. Company Profile for WhatsApp Bot</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-600 block mb-1">Company Display Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Official Support Helpline</label>
              <input
                type="text"
                value={companyPhone}
                onChange={(e) => setCompanyPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Support Email</label>
              <input
                type="text"
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Head Office Address</label>
              <input
                type="text"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {loading ? 'Saving Changes...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
