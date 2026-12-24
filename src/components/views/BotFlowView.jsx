import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import ImageCarousel from '../ImageCarousel';

const DEFAULT_TRIGGERS = ['hi', 'hii', 'hello', 'hey', 'namaste', 'start', 'menu'];

const createId = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

function normalizeExternalUrl(rawUrl) {
  let trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  const iframeMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeMatch?.[1]) {
    trimmed = iframeMatch[1].trim();
  }
  trimmed = trimmed.replace(/\s+/g, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function cloneNode(node) {
  return node ? JSON.parse(JSON.stringify(node)) : null;
}

function getNodeImages(node) {
  if (!node) return [];
  if (Array.isArray(node.mediaUrls) && node.mediaUrls.length > 0) {
    return node.mediaUrls.filter(Boolean);
  }
  return node.mediaUrl ? [node.mediaUrl] : [];
}

function normalizeTreeNode(node) {
  if (!node || typeof node !== 'object') return null;
  const mediaUrls = getNodeImages(node);
  return {
    ...node,
    mediaUrl: mediaUrls[0] || '',
    mediaUrls,
    model3dUrl: String(node.model3dUrl || '').trim(),
    model3dLabel: String(node.model3dLabel || 'View 3D Model').trim() || 'View 3D Model',
    buttons: (Array.isArray(node.buttons) ? node.buttons : []).map((btn) => {
      const rawReplies = Array.isArray(btn.replies)
        ? btn.replies
        : btn.child
        ? [btn.child]
        : [];
      return {
        id: btn.id || createId('btn'),
        label: String(btn.label || ''),
        replies: rawReplies.map(normalizeTreeNode).filter(Boolean)
      };
    })
  };
}

/**
 * Recursively updates, appends, or deletes a reply node along path: Array<{ btnId, replyIndex }>
 */
function updateNodeInTree(node, path, mode, nextNodeValue) {
  if (!node) {
    return path.length === 0 ? nextNodeValue : null;
  }
  if (path.length === 0) {
    return nextNodeValue;
  }

  const [step, ...rest] = path;
  return {
    ...node,
    buttons: (node.buttons || []).map((btn) => {
      if (btn.id !== step.btnId) return btn;
      const curReplies = Array.isArray(btn.replies) ? [...btn.replies] : [];

      if (rest.length === 0) {
        if (mode === 'add') {
          if (nextNodeValue) curReplies.push(nextNodeValue);
        } else if (nextNodeValue === null) {
          curReplies.splice(step.replyIndex, 1);
        } else if (curReplies[step.replyIndex]) {
          curReplies[step.replyIndex] = nextNodeValue;
        }
        return { ...btn, replies: curReplies };
      }

      if (curReplies[step.replyIndex]) {
        curReplies[step.replyIndex] = updateNodeInTree(
          curReplies[step.replyIndex],
          rest,
          mode,
          nextNodeValue
        );
      }
      return { ...btn, replies: curReplies };
    })
  };
}

/**
 * Recursively reads a node at path: Array<{ btnId, replyIndex }>
 */
function getNodeAtPath(rootNode, path) {
  let cur = rootNode;
  for (const step of path) {
    if (!cur || !Array.isArray(cur.buttons)) return null;
    const found = cur.buttons.find((b) => b.id === step.btnId);
    if (!found || !Array.isArray(found.replies)) return null;
    cur = found.replies[step.replyIndex] || null;
  }
  return cur;
}

/**
 * Clean vertical arrow connector between flow blocks
 */
function FlowArrowConnector({ label, dashed = false }) {
  return (
    <div className="flex flex-col items-center my-1 select-none">
      <div
        className={`w-0.5 h-4 ${
          dashed ? 'border-l-2 border-dashed border-stone-300 bg-transparent' : 'bg-emerald-400'
        }`}
      />
      {label && (
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shadow-2xs ${
            dashed
              ? 'bg-stone-50 text-slate-500 border-stone-300'
              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
          }`}
        >
          {label}
        </span>
      )}
      <div
        className={`w-0.5 h-3 ${
          dashed ? 'border-l-2 border-dashed border-stone-300 bg-transparent' : 'bg-emerald-400'
        }`}
      />
      <ArrowDown className={`w-4 h-4 -mt-1 ${dashed ? 'text-stone-400' : 'text-emerald-600'}`} />
    </div>
  );
}

/**
 * Floating Window Modal for creating/editing any node (Image + Message + Unlimited Buttons + Cancel/Submit)
 */
function FloatingTemplateModal({
  title,
  initialNode,
  onCancel,
  onSubmit
}) {
  const [mediaUrls, setMediaUrls] = useState(() => getNodeImages(initialNode));
  const [message, setMessage] = useState(initialNode?.message || '');
  const [model3dUrl, setModel3dUrl] = useState(initialNode?.model3dUrl || '');
  const [model3dLabel, setModel3dLabel] = useState(initialNode?.model3dLabel || 'View 3D Model');
  const [buttons, setButtons] = useState(() =>
    Array.isArray(initialNode?.buttons)
      ? initialNode.buttons.map((b) => ({ ...b }))
      : []
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('photo', file);
        const res = await api.uploadBotFlowPhoto(formData);
        if (res?.success && res.url) {
          uploadedUrls.push(res.url);
        } else {
          throw new Error(res?.error || `Failed to upload ${file.name}`);
        }
      }
      setMediaUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (idx) => {
    setMediaUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddButton = () => {
    setButtons((prev) => [
      ...prev,
      {
        id: createId('btn'),
        label: '',
        replies: []
      }
    ]);
  };

  const handleUpdateButtonLabel = (idx, label) => {
    setButtons((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], label };
      return next;
    });
  };

  const handleRemoveButton = (idx) => {
    setButtons((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned3dUrl = normalizeExternalUrl(model3dUrl);
    if (!message.trim() && mediaUrls.length === 0 && !cleaned3dUrl) {
      setError('Please enter a message, upload an image, or add a 3D model link before submitting.');
      return;
    }

    const cleanButtons = buttons
      .map((b) => ({
        id: b.id || createId('btn'),
        label: String(b.label || '').trim(),
        replies: Array.isArray(b.replies) ? b.replies : b.child ? [b.child] : []
      }))
      .filter((b) => b.label.length > 0);

    onSubmit({
      id: initialNode?.id || createId('node'),
      mediaUrl: mediaUrls[0] || '',
      mediaUrls,
      message: message.trim(),
      model3dUrl: cleaned3dUrl,
      model3dLabel: String(model3dLabel || 'View 3D Model').trim() || 'View 3D Model',
      buttons: cleanButtons
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3 bg-stone-50/70">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Multiple Images Upload Section */}
          <div className="space-y-2.5 p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                <span>Images ({mediaUrls.length} uploaded • Optional)</span>
              </label>
              {mediaUrls.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMediaUrls([])}
                  className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Remove All
                </button>
              )}
            </div>

            {mediaUrls.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {mediaUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative group rounded-xl overflow-hidden border border-emerald-200 bg-white aspect-square"
                  >
                    <img
                      src={resolveMediaUrl(url)}
                      alt={`Uploaded ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition"
                      title="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white hover:bg-emerald-50/70 border border-dashed border-emerald-300 text-xs font-semibold text-emerald-800 cursor-pointer transition">
              <Upload className="w-4 h-4 text-emerald-700" />
              <span>
                {uploading
                  ? 'Uploading image(s)...'
                  : mediaUrls.length > 0
                  ? '+ Add More Images (.jpg, .jpeg, .png, .webp)'
                  : 'Click to Upload Image(s) (.jpg, .jpeg, .png, .webp)'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          {/* 2. Message Section */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 block">
              Message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type the WhatsApp message that will be sent to the customer..."
              className="w-full text-xs p-3 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:ring-1 focus:ring-emerald-500 outline-hidden leading-relaxed"
            />
          </div>

          {/* 3. 3D Model Link Box (Opens in Customer Browser) */}
          <div className="space-y-2.5 p-3.5 rounded-xl bg-sky-50/60 border border-sky-200">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-sky-700" />
                <span>3D Model Link (Opens in Browser • Optional)</span>
              </label>
              {model3dUrl && (
                <button
                  type="button"
                  onClick={() => setModel3dUrl('')}
                  className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="space-y-2">
              <input
                type="text"
                value={model3dUrl}
                onChange={(e) => setModel3dUrl(e.target.value)}
                placeholder="Paste 3D model / virtual tour link or iframe URL"
                className="w-full text-xs p-2.5 rounded-lg bg-white border border-sky-200 focus:ring-1 focus:ring-sky-500 outline-hidden"
              />
              <input
                type="text"
                maxLength={20}
                value={model3dLabel}
                onChange={(e) => setModel3dLabel(e.target.value)}
                placeholder="Button label shown to customer (e.g. View 3D Model)"
                className="w-full text-xs p-2 rounded-lg bg-white border border-sky-200 focus:ring-1 focus:ring-sky-500 outline-hidden font-medium"
              />
              <p className="text-[11px] text-sky-800/80 leading-snug">
                Tip: Direct link ya &lt;iframe&gt; URL paste kar sakte hain — customer ke click par browser mein open hoga.
              </p>
            </div>
          </div>

          {/* 3. Unlimited Buttons Section */}
          <div className="space-y-2.5 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                Buttons ({buttons.length})
              </span>
              <button
                type="button"
                onClick={handleAddButton}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Button</span>
              </button>
            </div>

            {buttons.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-2 bg-white rounded-lg border border-dashed border-stone-300">
                No buttons added yet. Click <b>Add Button</b> to add buttons below this message.
              </p>
            ) : (
              <div className="space-y-2">
                {buttons.map((btn, idx) => (
                  <div key={btn.id || idx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-slate-600 flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={btn.label}
                      onChange={(e) => handleUpdateButtonLabel(idx, e.target.value)}
                      placeholder={`Button ${idx + 1} text (e.g. Explore by Zone)`}
                      className="flex-1 text-xs p-2 rounded-lg bg-white border border-stone-200 focus:ring-1 focus:ring-emerald-500 outline-hidden font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveButton(idx)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Remove button"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer: Cancel & Submit */}
        <div className="px-5 py-3.5 border-t border-stone-200 bg-stone-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-white hover:bg-stone-100 text-slate-700 border border-stone-300 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Recursive Flowchart Node Card & Branches with Arrow Lines
 */
function FlowNodeBranch({
  node,
  path,
  parentButtonLabel,
  onEditNode,
  onDeleteNode,
  onOpenButtonModal
}) {
  if (!node) return null;
  const buttons = Array.isArray(node.buttons) ? node.buttons : [];

  return (
    <div className="flex flex-col items-center shrink-0">
      {/* Message Card (WhatsApp Style Node) */}
      <div className="w-[340px] sm:w-[370px] shrink-0 bg-white rounded-2xl border-2 border-emerald-200 shadow-sm overflow-hidden">
        <div className="px-4 py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-emerald-900 truncate">
            {parentButtonLabel ? `Reply on "${parentButtonLabel}"` : 'Welcome Reply (On Hii / Hello)'}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEditNode(path, parentButtonLabel)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer"
              title="Edit message & buttons"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteNode(path)}
              className="p-1 rounded-lg bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 border border-stone-200 cursor-pointer"
              title="Delete this message block"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Single-Image Horizontal Swipe Carousel (1 image visible at a time) */}
        <ImageCarousel
          images={getNodeImages(node)}
          heightClass="h-48"
          wrapperClassName="border-b border-stone-200"
          altPrefix="Message Attachment"
          fit="contain"
        />

        {/* Message Body */}
        {node.message && (
          <div className="p-4 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
            {node.message}
          </div>
        )}

        {/* Optional 3D Model Browser Button Preview */}
        {node.model3dUrl && (
          <div className="px-4 pb-3">
            <a
              href={normalizeExternalUrl(node.model3dUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Box className="w-3.5 h-3.5 text-sky-700" />
              <span>{node.model3dLabel || 'View 3D Model'}</span>
              <ExternalLink className="w-3 h-3 opacity-75" />
            </a>
          </div>
        )}

        {/* Buttons inside Card — Shows both Edit Flow (when replies exist) and + Add Reply */}
        {buttons.length > 0 && (
          <div className="border-t border-stone-200 divide-y divide-stone-100 bg-stone-50/70">
            {buttons.map((btn) => {
              const replies = Array.isArray(btn.replies) ? btn.replies : [];
              const hasReplies = replies.length > 0;
              return (
                <div
                  key={btn.id}
                  className="w-full py-2.5 px-4 flex items-center justify-center gap-2 flex-wrap hover:bg-emerald-50/40 transition"
                >
                  <button
                    type="button"
                    onClick={() =>
                      hasReplies
                        ? onOpenButtonModal([...path, { btnId: btn.id, replyIndex: 0 }], 'edit', btn.label)
                        : onOpenButtonModal([...path, { btnId: btn.id, replyIndex: -1 }], 'add', btn.label)
                    }
                    className="text-xs font-bold text-sky-700 hover:text-emerald-800 cursor-pointer"
                  >
                    {btn.label}
                  </button>

                  {hasReplies && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenButtonModal([...path, { btnId: btn.id, replyIndex: 0 }], 'edit', btn.label)
                      }
                      className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 cursor-pointer transition"
                    >
                      Edit Flow{replies.length > 1 ? ` (${replies.length})` : ''}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onOpenButtonModal([...path, { btnId: btn.id, replyIndex: -1 }], 'add', btn.label)
                    }
                    className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 cursor-pointer transition"
                  >
                    + Add Reply
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Outgoing Branches with Connecting Arrows for Buttons */}
      {buttons.length > 0 && (
        <div className="mt-2 flex flex-nowrap justify-center items-start gap-8">
          {buttons.map((btn) => {
            const replies = Array.isArray(btn.replies) ? btn.replies : [];
            return (
              <div key={btn.id} className="flex flex-col items-center shrink-0">
                <FlowArrowConnector label={`Click: ${btn.label}`} dashed={replies.length === 0} />

                {replies.length > 0 ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-nowrap justify-center items-start gap-6">
                      {replies.map((replyNode, rIdx) => {
                        const replyPath = [...path, { btnId: btn.id, replyIndex: rIdx }];
                        return (
                          <div key={replyNode.id || rIdx} className="flex flex-col items-center shrink-0">
                            <FlowNodeBranch
                              node={replyNode}
                              path={replyPath}
                              parentButtonLabel={
                                replies.length > 1 ? `${btn.label} #${rIdx + 1}` : btn.label
                              }
                              onEditNode={(p, lbl) => onEditNode(p, lbl)}
                              onDeleteNode={onDeleteNode}
                              onOpenButtonModal={onOpenButtonModal}
                            />
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenButtonModal([...path, { btnId: btn.id, replyIndex: -1 }], 'add', btn.label)
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-dashed border-emerald-300 text-[11px] font-semibold shadow-2xs flex items-center gap-1 cursor-pointer transition"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ Add Reply for &quot;{btn.label}&quot;</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenButtonModal([...path, { btnId: btn.id, replyIndex: -1 }], 'add', btn.label)
                    }
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-dashed border-emerald-300 text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Reply for &quot;{btn.label}&quot;</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BotFlowView({ onTabChange }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [flowTree, setFlowTree] = useState({
    triggers: DEFAULT_TRIGGERS,
    rootNode: null
  });

  // Floating Window state: { path: string[], parentLabel: string | null } | null
  const [modalTarget, setModalTarget] = useState(null);
  const canvasRef = useRef(null);
  const hasAutoCenteredRef = useRef(false);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });

  const centerFlowCanvas = (smooth = false) => {
    const el = canvasRef.current;
    if (!el) return;
    const targetLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    el.scrollTo({ left: targetLeft, behavior: smooth ? 'smooth' : 'auto' });
  };

  const scrollCanvasBy = (delta) => {
    const el = canvasRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  useEffect(() => {
    loadFlow();
  }, []);

  useEffect(() => {
    if (!loading && flowTree.rootNode && !hasAutoCenteredRef.current) {
      hasAutoCenteredRef.current = true;
      const raf = requestAnimationFrame(() => centerFlowCanvas(false));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading, flowTree.rootNode]);

  const loadFlow = async () => {
    try {
      setLoading(true);
      const res = await api.getBotFlow();
      const tree = res?.data?.flowTree;
      if (tree && typeof tree === 'object') {
        setFlowTree({
          triggers:
            Array.isArray(tree.triggers) && tree.triggers.length > 0
              ? tree.triggers
              : DEFAULT_TRIGGERS,
          rootNode: normalizeTreeNode(tree.rootNode || null)
        });
      }
    } catch (err) {
      console.error('Failed to load bot flow:', err);
      setStatusMessage({ type: 'error', text: 'Failed to load bot flow.' });
    } finally {
      setLoading(false);
    }
  };

  const persistTree = async (nextTree, successMsg = '✅ Flow saved and active on WhatsApp!') => {
    try {
      setSaving(true);
      await api.saveBotFlow({ flowTree: nextTree });
      setStatusMessage({ type: 'success', text: successMsg });
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: 'Failed to save flow: ' + (err.response?.data?.error || err.message)
      });
    } finally {
      setSaving(false);
    }
  };

  const handleModalSubmit = async (submittedNode) => {
    if (!modalTarget) return;
    const { path, mode } = modalTarget;
    const nextRoot = updateNodeInTree(cloneNode(flowTree.rootNode), path, mode, submittedNode);
    const nextTree = { ...flowTree, rootNode: nextRoot };
    setFlowTree(nextTree);
    setModalTarget(null);
    await persistTree(nextTree);
  };

  const handleDeleteNode = async (path) => {
    const label = path.length === 0 ? 'the entire Welcome flow' : 'this reply message';
    if (!window.confirm(`Delete ${label}?`)) return;
    const nextRoot =
      path.length === 0
        ? null
        : updateNodeInTree(cloneNode(flowTree.rootNode), path, 'edit', null);
    const nextTree = { ...flowTree, rootNode: nextRoot };
    setFlowTree(nextTree);
    await persistTree(nextTree, 'Message block deleted.');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mr-3" />
        Loading Bot Flow...
      </div>
    );
  }

  const editingNode =
    modalTarget && modalTarget.mode === 'edit'
      ? getNodeAtPath(flowTree.rootNode, modalTarget.path)
      : null;

  return (
    <div className="space-y-6 w-full max-w-[1440px] mx-auto pb-16">
      {/* Top Bar */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">Bot Flow &amp; Replies Builder</h2>
          <p className="text-xs text-slate-500">
            Starts when a customer sends <b>Hii</b> or <b>Hello</b> on WhatsApp. Click <b>+ Add</b> or click any button to configure its photo, message, and sub-buttons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onTabChange && (
            <button
              type="button"
              onClick={() => onTabChange('simulator')}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
              <span>Test Simulator</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => persistTree(flowTree)}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Flow'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Top Navigation Helper Bar for Wide Flowcharts */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 shadow-2xs text-xs">
        <span className="text-slate-500">
          Tip: Wide flowcharts ke liye buttons use karein ya background drag karke left/right scroll karein.
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollCanvasBy(-420)}
            className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Left</span>
          </button>
          <button
            type="button"
            onClick={() => centerFlowCanvas(true)}
            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Center Start</span>
          </button>
          <button
            type="button"
            onClick={() => scrollCanvasBy(420)}
            className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <span>Right</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Single Flowchart Workspace Canvas */}
      <div
        ref={canvasRef}
        onMouseDown={(e) => {
          if (e.target.closest('button, input, textarea, a, label, img')) return;
          const el = canvasRef.current;
          if (!el) return;
          dragStateRef.current = {
            active: true,
            startX: e.pageX,
            startScrollLeft: el.scrollLeft
          };
        }}
        onMouseMove={(e) => {
          const st = dragStateRef.current;
          const el = canvasRef.current;
          if (!st.active || !el) return;
          e.preventDefault();
          el.scrollLeft = st.startScrollLeft - (e.pageX - st.startX);
        }}
        onMouseUp={() => { dragStateRef.current.active = false; }}
        onMouseLeave={() => { dragStateRef.current.active = false; }}
        className="bg-[#EFEAE2]/60 rounded-2xl border border-stone-200 p-6 sm:p-8 min-h-[520px] overflow-x-auto cursor-grab active:cursor-grabbing"
      >
        <div className="w-max min-w-full flex flex-col items-center px-4">
        {/* Entry Trigger Box */}
        <div className="bg-slate-900 text-white px-6 py-3 rounded-full shadow-md flex flex-col items-center gap-1">
          <span className="text-xs font-bold tracking-wide">
            Start • Customer sends &quot;Hii&quot; or &quot;Hello&quot;
          </span>
          <input
            type="text"
            value={flowTree.triggers.join(', ')}
            onChange={(e) => {
              const nextTriggers = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              setFlowTree((prev) => ({
                ...prev,
                triggers: nextTriggers.length > 0 ? nextTriggers : DEFAULT_TRIGGERS
              }));
            }}
            className="text-[10px] text-emerald-300 bg-slate-800 px-3 py-0.5 rounded-full text-center border border-slate-700 outline-hidden w-64"
            title="Start trigger keywords (comma-separated)"
          />
        </div>

        <FlowArrowConnector label="Starts Conversation" dashed={!flowTree.rootNode} />

        {/* Root Node or Initial + Add Button */}
        {!flowTree.rootNode ? (
          <button
            type="button"
            onClick={() => setModalTarget({ path: [], mode: 'add', parentLabel: null })}
            className="px-7 py-4 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-dashed border-emerald-400 text-emerald-800 shadow-sm flex flex-col items-center gap-1.5 cursor-pointer transition"
          >
            <span className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Plus className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold">+ Add</span>
            <span className="text-[11px] text-slate-500">
              Click to add photo, message, and buttons
            </span>
          </button>
        ) : (
          <FlowNodeBranch
            node={flowTree.rootNode}
            path={[]}
            parentButtonLabel={null}
            onEditNode={(path, parentLabel) => setModalTarget({ path, mode: 'edit', parentLabel })}
            onDeleteNode={handleDeleteNode}
            onOpenButtonModal={(path, mode, parentLabel) =>
              setModalTarget({ path, mode, parentLabel })
            }
          />
        )}
        </div>
      </div>

      {/* Floating Template Modal */}
      {modalTarget && (
        <FloatingTemplateModal
          title={
            modalTarget.parentLabel
              ? modalTarget.mode === 'add'
                ? `Add Reply When "${modalTarget.parentLabel}" Is Clicked`
                : `Edit Reply for "${modalTarget.parentLabel}"`
              : 'Configure Welcome Message (On Hii / Hello)'
          }
          initialNode={editingNode}
          onCancel={() => setModalTarget(null)}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}
