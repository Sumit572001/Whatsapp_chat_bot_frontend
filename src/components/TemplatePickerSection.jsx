import React from 'react';
import { Edit3, Plus, Send, Trash2 } from 'lucide-react';

/**
 * Shared Saved Templates grid (used when no item is selected yet) &
 * Interactive Template Picker + Editable Preview + WhatsApp Send (when an item is selected).
 */
export function SavedTemplatesOverview({
  heading = 'Saved Templates',
  templates = [],
  onCreateClick,
  onEditClick,
  onDeleteClick
}) {
  return (
    <div className="pt-4 border-t border-stone-200 text-left space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700">
          {heading} ({templates.length})
        </span>
        <button
          type="button"
          onClick={onCreateClick}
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
                  onClick={() => onEditClick(tpl)}
                  className="p-1 text-slate-400 hover:text-emerald-700 cursor-pointer"
                  title="Edit template"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => onDeleteClick(tpl.id, e)}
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
  );
}

export function TemplateSenderPanel({
  templates = [],
  loadingTemplates = false,
  selectedTemplateId,
  customerLabel,
  customerPhone,
  draftMessage,
  onChangeDraft,
  onSelectTemplate,
  onCreateClick,
  onEditClick,
  onDeleteClick,
  onSend,
  sending = false,
  sendHintText = 'Sends directly on WhatsApp & updates status.'
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              1. Choose a Template ({templates.length} Saved)
            </h4>
            <p className="text-[11px] text-slate-500">
              Select one template to send specifically to <b>{customerLabel}</b>:
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateClick}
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
                  onClick={() => onSelectTemplate(tpl)}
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
                          onEditClick(tpl);
                        }}
                        className="p-1 rounded hover:bg-white text-slate-400 hover:text-emerald-700 cursor-pointer"
                        title="Edit template"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => onDeleteClick(tpl.id, e)}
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

      <div className="space-y-2.5 pt-2 border-t border-stone-200">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          2. WhatsApp Message Preview (Editable Before Send)
        </label>
        <textarea
          rows={4}
          value={draftMessage}
          onChange={(e) => onChangeDraft(e.target.value)}
          placeholder="Click any template above, or type a personalized WhatsApp message for this customer..."
          className="w-full p-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 leading-relaxed"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            {sendHintText} (<b>{customerPhone}</b>)
          </span>
          <button
            type="button"
            disabled={sending || !draftMessage.trim()}
            onClick={onSend}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer transition shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Sending...' : 'Send Template on WhatsApp'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
