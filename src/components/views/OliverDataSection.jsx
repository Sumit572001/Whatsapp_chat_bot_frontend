import React, { useState } from 'react';
import {
  Cpu,
  Wrench,
  TrendingUp,
  UserCheck,
  Plus,
  Trash2,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Power,
  Eye,
  X,
  Sparkles
} from 'lucide-react';
import { api } from '../../services/api';

export default function OliverDataSection({ dataItems = [], onRefresh }) {
  // Navigation: 'algorithm' | 'technical'
  const [dataGroup, setDataGroup] = useState('algorithm');
  // Sub-navigation inside Algorithm: 'sales' | 'human'
  const [algoSubTab, setAlgoSubTab] = useState('sales');

  const activeSection = dataGroup === 'technical' ? 'technical' : algoSubTab;

  // Add Instruction Form
  const [instTitle, setInstTitle] = useState('');
  const [instContent, setInstContent] = useState('');
  const [instKeywords, setInstKeywords] = useState('');
  const [savingInst, setSavingInst] = useState(false);

  // Add Context Form
  const [showContextModal, setShowContextModal] = useState(false);
  const [ctxTitle, setCtxTitle] = useState('');
  const [ctxText, setCtxText] = useState('');
  const [ctxFile, setCtxFile] = useState(null);
  const [savingCtx, setSavingCtx] = useState(false);

  // Preview Modal
  const [previewItem, setPreviewItem] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const sectionItems = dataItems.filter(i => i.section === activeSection);
  const instructions = sectionItems.filter(i => i.item_type === 'instruction');
  const contexts = sectionItems.filter(i => i.item_type === 'context');

  const sectionMeta = {
    sales: {
      title: 'Sales Instructions & Context',
      subtitle: 'Add prompts to guide Gemini on which projects to prioritize (e.g., highlight Elenor project), sales pitch style, and offer focus.',
      placeholder: 'Example: Whenever clients ask about residential options or luxury flats, prioritize and present the Elenor project with key highlights first.',
      keywordPlaceholder: 'e.g. elenor, elysia, 3 bhk (optional project/topic boost)'
    },
    human: {
      title: 'Human Tone & Empathy Instructions',
      subtitle: 'Configure how human-like, warm, conversational, and helpful Gemini should sound when interacting with customers.',
      placeholder: 'Example: Speak politely like a senior Nyati relationship manager. Use warm Hindi/English conversational tone and smoothly offer a human callback for sensitive issues.',
      keywordPlaceholder: 'e.g. complaint, urgent, callback (optional keywords)'
    },
    technical: {
      title: 'Technical Instructions & Context',
      subtitle: 'Add engineering standards, technical compliance prompts, structural specs, or technical context files for Gemini AI.',
      placeholder: 'Example: Always verify and explain IS-456 concrete standards, exact MahaRERA registration numbers, and carpet area definitions accurately.',
      keywordPlaceholder: 'e.g. rera, concrete, carpet area (optional keywords)'
    }
  };

  const currentMeta = sectionMeta[activeSection];

  const handleAddInstruction = async (e) => {
    e.preventDefault();
    if (!instContent.trim()) return;
    setSavingInst(true);
    setFeedback(null);
    try {
      await api.addOliverDataInstruction(activeSection, {
        title: instTitle.trim() || `${activeSection.toUpperCase()} Rule`,
        content: instContent.trim(),
        priority_keywords: instKeywords.trim()
      });
      setInstTitle('');
      setInstContent('');
      setInstKeywords('');
      setFeedback({ type: 'success', text: `Instruction saved to MongoDB & active in Gemini AI (${activeSection.toUpperCase()})!` });
      if (onRefresh) await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setSavingInst(false);
    }
  };

  const handleToggleItem = async (item) => {
    try {
      await api.updateOliverDataItem(item.id, { is_active: item.is_active ? 0 : 1 });
      if (onRefresh) await onRefresh();
    } catch (err) {
      alert('Failed to toggle item: ' + err.message);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this instruction/context from Gemini Data?')) return;
    try {
      await api.deleteOliverDataItem(id);
      if (onRefresh) await onRefresh();
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  const handleAddContext = async (e) => {
    e.preventDefault();
    if (!ctxText.trim() && !ctxFile) return;
    setSavingCtx(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      if (ctxFile) fd.append('file', ctxFile);
      if (ctxTitle.trim()) fd.append('title', ctxTitle.trim());
      if (ctxText.trim()) fd.append('content', ctxText.trim());

      await api.addOliverDataContext(activeSection, fd);
      setShowContextModal(false);
      setCtxTitle('');
      setCtxText('');
      setCtxFile(null);
      setFeedback({ type: 'success', text: `Context added to ${activeSection.toUpperCase()} & indexed into Gemini!` });
      if (onRefresh) await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setSavingCtx(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Level 1 Navigation inside Data: Algorithm vs Technical */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDataGroup('algorithm')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              dataGroup === 'algorithm'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-stone-100 hover:bg-stone-200 text-slate-700'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Algorithm</span>
            <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-white/15">
              {dataItems.filter(i => i.section === 'sales' || i.section === 'human').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDataGroup('technical')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              dataGroup === 'technical'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-stone-100 hover:bg-stone-200 text-slate-700'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Technical</span>
            <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-white/15">
              {dataItems.filter(i => i.section === 'technical').length}
            </span>
          </button>
        </div>
      </div>

      {/* Level 2 Navigation inside Algorithm: Sales & Human */}
      {dataGroup === 'algorithm' && (
        <div className="flex items-center gap-2 pl-1">
          <button
            type="button"
            onClick={() => setAlgoSubTab('sales')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer border ${
              algoSubTab === 'sales'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                : 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Sales</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              algoSubTab === 'sales' ? 'bg-emerald-900 text-white' : 'bg-stone-100 text-slate-600'
            }`}>
              {dataItems.filter(i => i.section === 'sales').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAlgoSubTab('human')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer border ${
              algoSubTab === 'human'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                : 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Human</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              algoSubTab === 'human' ? 'bg-emerald-900 text-white' : 'bg-stone-100 text-slate-600'
            }`}>
              {dataItems.filter(i => i.section === 'human').length}
            </span>
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Claude-Project Style Workspace: Left = Instructions, Right = Context */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT CARD: INSTRUCTIONS (Prompts that tailor Gemini responses across the system) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="border-b border-stone-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{currentMeta.title} — Instructions</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{currentMeta.subtitle}</p>
          </div>

          <form onSubmit={handleAddInstruction} className="space-y-3 p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Instruction Title</label>
                <input
                  type="text"
                  value={instTitle}
                  onChange={(e) => setInstTitle(e.target.value)}
                  placeholder={`e.g. Prioritize Elenor (${activeSection})`}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Priority Focus Keywords (Optional)</label>
                <input
                  type="text"
                  value={instKeywords}
                  onChange={(e) => setInstKeywords(e.target.value)}
                  placeholder={currentMeta.keywordPlaceholder}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Prompt / Instruction for Gemini AI *</label>
              <textarea
                rows={3}
                required
                value={instContent}
                onChange={(e) => setInstContent(e.target.value)}
                placeholder={currentMeta.placeholder}
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600 resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={savingInst || !instContent.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{savingInst ? 'Saving...' : 'Add Instruction to Gemini'}</span>
            </button>
          </form>

          {/* Saved Instructions List */}
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {instructions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-stone-200 rounded-xl">
                No active instructions in <strong>{activeSection.toUpperCase()}</strong> yet. Add a prompt above to tailor Gemini AI&apos;s responses!
              </div>
            ) : (
              instructions.map(ins => (
                <div
                  key={ins.id}
                  className={`p-3.5 rounded-xl border transition text-xs space-y-1.5 ${
                    ins.is_active ? 'bg-white border-stone-200' : 'bg-stone-50 border-stone-200 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ins.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-slate-600'
                      }`}>
                        {ins.is_active ? 'ACTIVE' : 'PAUSED'}
                      </span>
                      <h4 className="font-bold text-slate-900">{ins.title}</h4>
                      {ins.priority_keywords && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-medium">
                          Boost: {ins.priority_keywords}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleItem(ins)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          ins.is_active ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-stone-200 text-slate-400'
                        }`}
                        title={ins.is_active ? 'Pause Instruction' : 'Activate Instruction'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(ins.id)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-rose-300 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete Instruction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{ins.content}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT CARD: CONTEXT (Like Claude's Context Box — Add PDFs, docs, or text) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Context</h3>
              <p className="text-[11px] text-slate-500">
                Add PDFs, documents, or text to reference in {activeSection.toUpperCase()}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowContextModal(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Context</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {contexts.length === 0 ? (
              <div
                onClick={() => setShowContextModal(true)}
                className="py-12 px-4 text-center border-2 border-dashed border-stone-200 hover:border-emerald-400 rounded-2xl bg-stone-50/50 cursor-pointer transition space-y-2"
              >
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-600">
                  Add PDFs, documents, or other text to reference in {activeSection.toUpperCase()}.
                </p>
                <p className="text-[11px] text-emerald-700 font-semibold">+ Click to add context</p>
              </div>
            ) : (
              contexts.map(ctx => (
                <div key={ctx.id} className="p-3 rounded-xl border border-stone-200 bg-stone-50/50 flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold uppercase">
                        {ctx.file_ext ? ctx.file_ext.replace('.', '') : 'TEXT'}
                      </span>
                      <h4 className="font-bold text-slate-900 truncate">{ctx.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{ctx.content}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(ctx)}
                      className="p-1.5 rounded-lg bg-white border border-stone-200 text-slate-500 hover:text-emerald-700 cursor-pointer"
                      title="Preview Context"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(ctx.id)}
                      className="p-1.5 rounded-lg bg-white border border-stone-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Remove Context"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Context Modal */}
      {showContextModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>Add Context to {activeSection.toUpperCase()}</span>
              </h3>
              <button onClick={() => setShowContextModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddContext} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Context Title</label>
                <input
                  type="text"
                  value={ctxTitle}
                  onChange={(e) => setCtxTitle(e.target.value)}
                  placeholder="e.g. Elenor Sales Pitch / Technical Spec Sheet"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Upload File (Optional: PDF, Word, PPT, TXT)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv"
                  onChange={(e) => setCtxFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-700"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Or Paste Reference Text</label>
                <textarea
                  rows={5}
                  value={ctxText}
                  onChange={(e) => setCtxText(e.target.value)}
                  placeholder="Paste project details, pricing highlights, or technical specs here..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowContextModal(false)} className="px-4 py-2 rounded-xl bg-stone-100 text-slate-700 font-semibold cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCtx || (!ctxText.trim() && !ctxFile)}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingCtx ? 'Saving...' : 'Save Context & Index'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Context Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <h3 className="text-sm font-bold text-slate-900">{previewItem.title}</h3>
              <button onClick={() => setPreviewItem(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="max-h-80 overflow-y-auto p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-slate-700 whitespace-pre-wrap font-mono">
              {previewItem.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
