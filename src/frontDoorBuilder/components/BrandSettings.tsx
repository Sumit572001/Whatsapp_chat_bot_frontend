import React from 'react';
import {
  BadgeCheck,
  Building2,
  Palette,
  RefreshCw,
  Upload
} from 'lucide-react';
import {
  BrandTheme,
  ButtonStyle,
  WallpaperPreset,
  WorkspaceConfig
} from '../types';

interface BrandSettingsProps {
  workspace: WorkspaceConfig;
  onUpdateBrand: (next: BrandTheme) => void;
  onLoadStarterTemplate: (template: 'blank' | 'nyati_10') => void;
}

const FONT_OPTIONS = [
  { label: 'Inter (Host Dashboard Default)', value: 'Inter, ui-sans-serif, system-ui, sans-serif' },
  { label: 'System UI Clean', value: 'system-ui, -apple-system, sans-serif' },
  { label: 'Plus Jakarta / Modern', value: '"Segoe UI", Roboto, sans-serif' },
  { label: 'Monospace Technical', value: 'ui-monospace, SFMono-Regular, monospace' }
];

export default function BrandSettings({
  workspace,
  onUpdateBrand,
  onLoadStarterTemplate
}: BrandSettingsProps) {
  const brand = workspace.brand;

  const patch = (next: Partial<BrandTheme>) => {
    onUpdateBrand({ ...brand, ...next });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      patch({ avatarUrl: String(reader.result || '') });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Brand Identity */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-stone-100 pb-3">
          <Building2 className="w-4 h-4 text-emerald-600" />
          <span>White-Label Brand Identity</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-600">Developer / Company Name</label>
            <input
              type="text"
              value={brand.developerName}
              onChange={(e) => patch({ developerName: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Business Phone Number</label>
            <input
              type="text"
              value={brand.businessPhone}
              onChange={(e) => patch({ businessPhone: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200 mt-4 sm:mt-0">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Green Badge</span>
            </span>
            <input
              type="checkbox"
              checked={brand.verifiedBadge}
              onChange={(e) => patch({ verifiedBadge: e.target.checked })}
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-600">Subtitle / Tagline</label>
            <input
              type="text"
              value={brand.tagline}
              onChange={(e) => patch({ tagline: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-600">Default Greeting Header</label>
            <input
              type="text"
              value={brand.defaultGreetingHeader}
              onChange={(e) => patch({ defaultGreetingHeader: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label className="font-semibold text-slate-600 block">Logo / Avatar URL or Upload</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={brand.avatarUrl}
                onChange={(e) => patch({ avatarUrl: e.target.value })}
                placeholder="https://... or upload image"
                className="flex-1 p-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono outline-hidden"
              />
              <label className="px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Theme Tokens + Starter Template Switcher */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-stone-100 pb-3">
            <Palette className="w-4 h-4 text-emerald-600" />
            <span>Visual Theme Tokens</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Primary Accent Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brand.primaryColor}
                  onChange={(e) => patch({ primaryColor: e.target.value })}
                  className="w-10 h-9 rounded-lg border border-stone-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={brand.primaryColor}
                  onChange={(e) => patch({ primaryColor: e.target.value })}
                  className="flex-1 p-2 rounded-xl bg-stone-50 border border-stone-200 font-mono outline-hidden"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Header / Secondary Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brand.secondaryColor}
                  onChange={(e) => patch({ secondaryColor: e.target.value })}
                  className="w-10 h-9 rounded-lg border border-stone-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={brand.secondaryColor}
                  onChange={(e) => patch({ secondaryColor: e.target.value })}
                  className="flex-1 p-2 rounded-xl bg-stone-50 border border-stone-200 font-mono outline-hidden"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Quick-Reply Button Style</label>
              <select
                value={brand.buttonStyle}
                onChange={(e) => patch({ buttonStyle: e.target.value as ButtonStyle })}
                className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
              >
                <option value="rounded">Rounded (Standard WhatsApp)</option>
                <option value="pill">Pill (Fully Rounded)</option>
                <option value="square">Sharp Square</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Font Family</label>
              <select
                value={brand.fontFamily}
                onChange={(e) => patch({ fontFamily: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Chat Wallpaper Preset</label>
              <select
                value={brand.wallpaperPreset}
                onChange={(e) =>
                  patch({ wallpaperPreset: e.target.value as WallpaperPreset })
                }
                className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 outline-hidden"
              >
                <option value="whatsapp_classic">Light Classic (#ECE5DD)</option>
                <option value="clean_neutral">Clean Neutral Light</option>
                <option value="dark_slate">Executive Dark Slate</option>
                <option value="custom">Custom Image URL</option>
              </select>
            </div>

            {brand.wallpaperPreset === 'custom' && (
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Custom Wallpaper URL</label>
                <input
                  type="url"
                  value={brand.wallpaperCustomUrl}
                  onChange={(e) => patch({ wallpaperCustomUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono outline-hidden"
                />
              </div>
            )}
          </div>
        </div>

        {/* Starter Template Loader */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-600" />
            <span>Load Starter Template into Current Workspace</span>
          </h3>
          <p className="text-xs text-slate-500">
            Replaces current workspace flows &amp; schema with either a blank canvas or the pre-seeded 10-project Nyati Pune template (100% editable afterwards).
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Replace current workspace with Blank Developer Canvas?')) {
                  onLoadStarterTemplate('blank');
                }
              }}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold cursor-pointer"
            >
              Load Blank Canvas
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Load Nyati Group Pune (10 Projects) starter seed into this workspace?')) {
                  onLoadStarterTemplate('nyati_10');
                }
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Load Nyati Group Pune (10 Projects)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
