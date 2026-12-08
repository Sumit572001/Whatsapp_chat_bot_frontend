import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Upload,
  Globe,
  Cpu,
  Send,
  FileText,
  Trash2,
  Download,
  Eye,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Layers,
  Database,
  Sliders,
  Plus,
  X,
  Zap,
  ShieldCheck,
  RefreshCw,
  MessageSquare,
  GraduationCap,
  Edit3,
  ExternalLink,
  Folder,
  FolderPlus,
  FolderOpen,
  ArrowLeft
} from 'lucide-react';
import { api } from '../../services/api';
import OliverDataSection from './OliverDataSection';

export default function OliverStudioView({ projects = [] }) {
  const [activeTab, setActiveTab] = useState('documents'); // 'documents' | 'websites' | 'training'
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  // Document Upload & Folder State
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Construction Book');
  const [docProjectName, setDocProjectName] = useState('');
  const [uploadFolderId, setUploadFolderId] = useState('root');
  const [activeFolderId, setActiveFolderId] = useState(null); // null = Root / All Folders view
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderProjectId, setNewFolderProjectId] = useState('general');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [docFeedback, setDocFeedback] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);

  // Website Crawler State
  const [webUrl, setWebUrl] = useState('');
  const [webCategory, setWebCategory] = useState('Nyati Official Website');
  const [manualMode, setManualMode] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualText, setManualText] = useState('');
  const [crawling, setCrawling] = useState(false);
  const [webFeedback, setWebFeedback] = useState(null);

  // Training Pairs & Algorithm Config State
  const [trainQuestion, setTrainQuestion] = useState('');
  const [trainAnswer, setTrainAnswer] = useState('');
  const [trainTag, setTrainTag] = useState('Construction Knowledge');
  const [trainWeight, setTrainWeight] = useState(8);
  const [algoForm, setAlgoForm] = useState(null);
  const [trainingBusy, setTrainingBusy] = useState(false);
  const [algoFeedback, setAlgoFeedback] = useState(null);

  // Bottom Chat with Oliver State
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [teachModal, setTeachModal] = useState(null); // { question, ideal_answer }
  const chatEndRef = useRef(null);

  const loadOverview = async () => {
    try {
      const data = await api.getOliverOverview();
      setOverview(data);
      setChatHistory(data.chatHistory || []);
      if (data.algorithmConfig && !algoForm) {
        setAlgoForm(data.algorithmConfig);
      } else if (data.algorithmConfig) {
        setAlgoForm(prev => ({
          ...data.algorithmConfig,
          ...prev,
          trainingEpochs: data.algorithmConfig.trainingEpochs,
          totalChunks: data.algorithmConfig.totalChunks,
          vocabularySize: data.algorithmConfig.vocabularySize,
          readinessScore: data.algorithmConfig.readinessScore,
          lastTrainedAt: data.algorithmConfig.lastTrainedAt
        }));
      }
    } catch (err) {
      console.error('Failed to load Oliver Studio:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Upload Document -> MongoDB + Auto-Train
  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setDocFeedback({ type: 'error', text: 'Please choose a PDF, Word (.doc/.docx), PPT (.ppt/.pptx), or TXT file.' });
      return;
    }
    setUploading(true);
    setDocFeedback(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', docTitle.trim() || selectedFile.name);
      formData.append('category', docCategory);

      const finalProjectName = docProjectName.trim() || 'Nyati Group General';
      const matchedProj = projects.find(p => p.name.toLowerCase() === finalProjectName.toLowerCase());
      formData.append('project_id', matchedProj ? matchedProj.id : (finalProjectName === 'Nyati Group General' ? 'general' : 'custom'));
      formData.append('project_name', finalProjectName);

      const targetFolderId = uploadFolderId || 'root';
      formData.append('folder_id', targetFolderId);
      const matchedFolder = (overview?.folders || []).find(f => f.id === targetFolderId);
      formData.append('folder_name', matchedFolder ? matchedFolder.name : 'General (Root)');

      const res = await api.uploadOliverDocument(formData);
      setDocFeedback({
        type: 'success',
        text: `${res.message} (${res.trainReport?.totalChunks || 0} total chunks indexed in MongoDB)`
      });
      setSelectedFile(null);
      setDocTitle('');
      const fileInput = document.getElementById('oliver-file-input');
      if (fileInput) fileInput.value = '';
      await loadOverview();
    } catch (err) {
      setDocFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from MongoDB & Oliver's training corpus?`)) return;
    try {
      await api.deleteOliverDocument(id);
      await loadOverview();
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  // Folder Management Handlers
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const res = await api.createOliverFolder({
        name: newFolderName.trim(),
        project_id: 'general',
        project_name: newFolderName.trim()
      });
      setShowCreateFolderModal(false);
      setNewFolderName('');
      await loadOverview();
      if (res?.folder) {
        setActiveFolderId(res.folder.id);
        setUploadFolderId(res.folder.id);
      }
    } catch (err) {
      alert('Failed to create folder: ' + (err.response?.data?.error || err.message));
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleDeleteFolder = async (e, folder) => {
    e.stopPropagation();
    if (!window.confirm(`Delete folder "${folder.name}"? Files inside will remain safe in General (Root).`)) return;
    try {
      await api.deleteOliverFolder(folder.id);
      if (activeFolderId === folder.id) {
        setActiveFolderId(null);
        setUploadFolderId('root');
      }
      await loadOverview();
    } catch (err) {
      alert('Failed to delete folder: ' + err.message);
    }
  };

  const openFolder = (folder) => {
    setActiveFolderId(folder.id);
    setUploadFolderId(folder.id);
    if (!docProjectName.trim() && folder.name) {
      setDocProjectName(folder.name);
    }
  };

  const exitFolder = () => {
    setActiveFolderId(null);
    setUploadFolderId('root');
  };

  // Crawl Nyati Website -> MongoDB + Auto-Train
  const handleCrawlWebsite = async (e) => {
    e.preventDefault();
    if (!manualMode && !webUrl.trim()) {
      setWebFeedback({ type: 'error', text: 'Please enter a Nyati website or portal URL.' });
      return;
    }
    if (manualMode && !manualText.trim()) {
      setWebFeedback({ type: 'error', text: 'Please paste the website portal content to index.' });
      return;
    }

    setCrawling(true);
    setWebFeedback(null);

    try {
      const res = await api.crawlOliverWebsite({
        url: webUrl.trim(),
        category: webCategory,
        manualTitle: manualMode ? manualTitle.trim() : '',
        manualText: manualMode ? manualText.trim() : ''
      });
      setWebFeedback({
        type: 'success',
        text: `Indexed "${res.website?.title}" (${res.website?.word_count || 0} words) into MongoDB & trained Oliver!`
      });
      setWebUrl('');
      setManualTitle('');
      setManualText('');
      await loadOverview();
    } catch (err) {
      setWebFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setCrawling(false);
    }
  };

  const handleDeleteWebsite = async (id, title) => {
    if (!window.confirm(`Remove website "${title}" from Oliver's MongoDB corpus?`)) return;
    try {
      await api.deleteOliverWebsite(id);
      await loadOverview();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  // Add Supervised Training Pair
  const handleAddTrainingPair = async (e) => {
    e.preventDefault();
    if (!trainQuestion.trim() || !trainAnswer.trim()) return;
    setTrainingBusy(true);
    setAlgoFeedback(null);
    try {
      await api.addOliverTrainingExample({
        question: trainQuestion.trim(),
        ideal_answer: trainAnswer.trim(),
        intent_tag: trainTag,
        priority_weight: trainWeight,
        source_note: 'Custom Admin Training'
      });
      setTrainQuestion('');
      setTrainAnswer('');
      setAlgoFeedback({ type: 'success', text: 'Training rule added to MongoDB and Oliver re-trained!' });
      await loadOverview();
    } catch (err) {
      setAlgoFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setTrainingBusy(false);
    }
  };

  const handleDeleteTrainingPair = async (id) => {
    try {
      await api.deleteOliverTrainingExample(id);
      await loadOverview();
    } catch (err) {
      alert('Failed to delete training rule: ' + err.message);
    }
  };

  // Save Algorithm Hyperparameters & Run Training Epoch
  const handleSaveAndTrainAlgorithm = async () => {
    if (!algoForm) return;
    setTrainingBusy(true);
    setAlgoFeedback(null);
    try {
      const res = await api.updateOliverAlgorithm(algoForm);
      setAlgoForm(res.algorithmConfig);
      setAlgoFeedback({
        type: 'success',
        text: `Epoch #${res.trainReport?.epoch} complete! ${res.trainReport?.totalChunks} chunks & ${res.trainReport?.vocabularySize} tokens indexed in MongoDB.`
      });
      await loadOverview();
    } catch (err) {
      setAlgoFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setTrainingBusy(false);
    }
  };

  const handleRunTrainingOnly = async () => {
    setTrainingBusy(true);
    setAlgoFeedback(null);
    try {
      const report = await api.trainOliverModel();
      setAlgoFeedback({
        type: 'success',
        text: `⚡ Oliver Epoch #${report.epoch} trained in ${report.durationMs}ms (${report.totalChunks} chunks, ${report.vocabularySize} vocab tokens, Readiness ${report.readinessScore}%)`
      });
      await loadOverview();
    } catch (err) {
      setAlgoFeedback({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setTrainingBusy(false);
    }
  };

  // Chat with Oliver (Bottom Interactive Console)
  const handleSendChat = async (customText = null) => {
    const query = (customText ?? chatInput).trim();
    if (!query || chatSending) return;

    if (!customText) setChatInput('');
    setChatSending(true);

    // Optimistically show admin message
    const tempId = 'temp-' + Date.now();
    setChatHistory(prev => [...prev, { id: tempId, role: 'admin', message: query, timestamp: new Date().toISOString() }]);

    try {
      const res = await api.chatWithOliver(query);
      setChatHistory(prev => [
        ...prev.filter(m => m.id !== tempId),
        res.adminMessage,
        res.oliverMessage
      ]);
      loadOverview();
    } catch (err) {
      setChatHistory(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'oliver',
          message: `⚠️ Error reaching Oliver: ${err.response?.data?.error || err.message}`,
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setChatSending(false);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm('Clear Oliver test chat history?')) return;
    await api.clearOliverChat();
    setChatHistory([]);
  };

  // Teach correction directly from chat reply
  const handleSaveCorrectionTraining = async (e) => {
    e.preventDefault();
    if (!teachModal?.question || !teachModal?.ideal_answer) return;
    try {
      await api.addOliverTrainingExample({
        question: teachModal.question,
        ideal_answer: teachModal.ideal_answer,
        intent_tag: 'Chat Correction',
        priority_weight: 9,
        source_note: 'RLHF Chat Correction'
      });
      setTeachModal(null);
      await loadOverview();
    } catch (err) {
      alert('Failed to save training correction: ' + err.message);
    }
  };

  const formatBytes = (bytes = 0) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const getExtBadge = (filename = '') => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'bg-red-50 text-red-700 border-red-200';
    if (['doc', 'docx'].includes(ext)) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (['ppt', 'pptx'].includes(ext)) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const folders = overview?.folders || [];
  const documents = overview?.documents || [];
  const activeFolderObj = folders.find(f => f.id === activeFolderId) || null;
  const displayedDocuments = activeFolderId
    ? documents.filter(d => d.folder_id === activeFolderId)
    : documents.filter(d => !d.folder_id || d.folder_id === 'root');
  const websites = overview?.websites || [];
  const trainingExamples = overview?.trainingExamples || [];
  const stats = overview?.stats || {};

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ================= TOP HERO BANNER: OLIVER AI ================= */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white shadow-md border border-emerald-800/40">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <Bot className="w-7 h-7 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Oliver AI — Custom Trained Construction & Real Estate Brain</h2>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 pt-4 border-t border-white/10 text-xs">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 text-[11px] block">Books & Files (MongoDB)</span>
            <span className="text-lg font-bold text-white">{stats.totalDocuments || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 text-[11px] block">Nyati Websites Indexed</span>
            <span className="text-lg font-bold text-white">{stats.totalWebsites || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 text-[11px] block">Custom Training Rules</span>
            <span className="text-lg font-bold text-white">{stats.totalTrainingPairs || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 text-[11px] block">Indexed Chunks / Vocab</span>
            <span className="text-lg font-bold text-emerald-300">{stats.totalChunks || 0} <span className="text-[11px] font-normal text-slate-300">/ {stats.vocabularySize || 0}</span></span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 text-[11px] block">Model Readiness</span>
            <span className="text-lg font-bold text-amber-300">{stats.readinessScore || 0}%</span>
          </div>
        </div>
      </div>

      {/* ================= MANAGEMENT TABS ================= */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'documents'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-700 border border-stone-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Construction Books, Brochures, PDF/Word/PPT</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-bold">{documents.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('websites')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'websites'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-700 border border-stone-200'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Nyati Website & Portal Data</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-bold">{websites.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('training')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'training'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-700 border border-stone-200'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Custom Training & Algorithm Studio</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-bold">Epoch #{stats.trainingEpochs || 0}</span>
        </button>

        <button
          onClick={() => setActiveTab('data')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'data'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-700 border border-stone-200'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Data</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-bold">
            {(overview?.dataItems || []).length}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: UPLOADED BOOKS & DOCUMENTS (MONGODB) ================= */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload Panel */}
          <form onSubmit={handleUploadDocument} className="lg:col-span-5 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>Upload Books, Brochures, PDF, Word & PPT</span>
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                Saved in MongoDB
              </span>
            </div>

            {docFeedback && (
              <div className={`p-2.5 rounded-xl text-xs border flex items-start gap-2 ${
                docFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {docFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{docFeedback.text}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Document / Book Title (Optional)</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. IS-456 Construction Manual / Nyati Elysia Brochure"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Knowledge Category</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="Construction Book">Construction Book</option>
                    <option value="Project Brochure">Project Brochure</option>
                    <option value="Technical Specification">Technical Spec</option>
                    <option value="Presentation Deck">PPT Presentation</option>
                    <option value="RERA & Legal">RERA / Legal</option>
                    <option value="Sales & Pricing">Sales & Pricing</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Project Name</label>
                  <input
                    type="text"
                    value={docProjectName}
                    onChange={(e) => setDocProjectName(e.target.value)}
                    placeholder="e.g. Nyati Elysia / Nyati Equinox"
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Save Inside Folder</label>
                  <button
                    type="button"
                    onClick={() => setShowCreateFolderModal(true)}
                    className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>+ New Folder</span>
                  </button>
                </div>
                <select
                  value={uploadFolderId}
                  onChange={(e) => {
                    const fId = e.target.value;
                    setUploadFolderId(fId);
                    const fObj = folders.find(f => f.id === fId);
                    if (fObj && !docProjectName.trim() && fObj.name) {
                      setDocProjectName(fObj.name);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="root">📁 General / Root (No Folder)</option>
                  {folders.map(f => (
                    <option key={f.id} value={f.id}>📂 {f.name}</option>
                  ))}
                </select>
                {activeFolderObj && (
                  <p className="text-[10px] text-emerald-700 font-medium mt-1">
                    ✓ Uploading directly into project folder: <strong>{activeFolderObj.name}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select File (.pdf, .doc, .docx, .ppt, .pptx, .txt)</label>
                <div className="border-2 border-dashed border-stone-300 hover:border-emerald-500 rounded-xl p-4 text-center bg-stone-50 transition-colors">
                  <input
                    id="oliver-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,.png,.jpg,.jpeg"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label htmlFor="oliver-file-input" className="cursor-pointer block space-y-1">
                    <Upload className="w-6 h-6 text-emerald-600 mx-auto" />
                    <p className="font-semibold text-slate-800">
                      {selectedFile ? selectedFile.name : 'Click to choose Construction Book, PDF, Word, or PPT'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {selectedFile ? `${formatBytes(selectedFile.size)} ready to index into MongoDB` : 'Max 15 MB • Stored directly in MongoDB'}
                    </p>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Database className="w-4 h-4" />
                <span>{uploading ? 'Parsing & Saving to MongoDB...' : 'Upload to MongoDB & Train Oliver'}</span>
              </button>
            </div>
          </form>

          {/* Uploaded Documents & Project Folders Explorer */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                {activeFolderObj ? (
                  <>
                    <button
                      type="button"
                      onClick={exitFolder}
                      className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Folders</span>
                    </button>
                    <span className="text-slate-300">/</span>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 truncate">
                      <FolderOpen className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate">{activeFolderObj.name}</span>
                      <span className="text-xs font-normal text-slate-500">({displayedDocuments.length})</span>
                    </h3>
                  </>
                ) : (
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Project Folders &amp; Files in MongoDB ({folders.length} folders • {documents.length} files)</span>
                  </h3>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowCreateFolderModal(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer shrink-0"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Create Folder</span>
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500 py-8 text-center">Loading folders &amp; documents from MongoDB...</p>
            ) : (
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {/* Folder Cards Grid (only shown at Root level) */}
                {!activeFolderObj && folders.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Project Folders ({folders.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {folders.map(folder => {
                        const fileCount = documents.filter(d => d.folder_id === folder.id).length;
                        return (
                          <div
                            key={folder.id}
                            onClick={() => openFolder(folder)}
                            className="p-3 rounded-xl border border-stone-200 hover:border-amber-400 bg-amber-50/35 hover:bg-amber-50/70 cursor-pointer transition flex items-center justify-between gap-2 group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                                <Folder className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate group-hover:text-amber-900">{folder.name}</p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {fileCount} {fileCount === 1 ? 'file' : 'files'} • {folder.project_name}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteFolder(e, folder)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white border border-transparent hover:border-rose-200 cursor-pointer shrink-0"
                              title="Delete Folder"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Documents List inside Active Folder or Root */}
                {displayedDocuments.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-xl bg-stone-50/50">
                    {activeFolderObj ? (
                      <>
                        <FolderOpen className="w-8 h-8 text-amber-400 mx-auto" />
                        <p className="text-xs font-semibold text-slate-700">
                          Folder "{activeFolderObj.name}" is empty
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                          Upload PDFs, Word docs, brochures, or PPTs on the left — they will be saved exclusively inside <strong>{activeFolderObj.name}</strong>!
                        </p>
                      </>
                    ) : folders.length === 0 ? (
                      <>
                        <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-xs font-semibold text-slate-700">No Project Folders or Files uploaded yet</p>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                          Click <strong>Create Folder</strong> above to make project-specific folders, or upload PDFs, Word docs &amp; PPTs on the left!
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] text-slate-400">
                        Click any folder above to view or upload project-specific files inside it.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {!activeFolderObj && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                        General / Root Files ({displayedDocuments.length})
                      </span>
                    )}
                    {displayedDocuments.map(doc => (
                      <div key={doc.id} className="p-3.5 rounded-xl border border-stone-200 hover:border-emerald-300 bg-stone-50/40 flex items-start justify-between gap-3 transition">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getExtBadge(doc.original_name)}`}>
                              {doc.file_ext?.replace('.', '') || 'FILE'}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 truncate">{doc.title || doc.original_name}</h4>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                            <span>📁 {doc.category}</span>
                            <span>🏢 {doc.project_name}</span>
                            <span>📊 {formatBytes(doc.file_size)}</span>
                            <span>🧩 {doc.chunk_count || 0} chunks ({doc.word_count || 0} words)</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewItem({ title: doc.title || doc.original_name, text: doc.extracted_text, meta: `${doc.category} • ${doc.word_count} words` })}
                            className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-emerald-400 text-slate-600 hover:text-emerald-700 cursor-pointer"
                            title="View Extracted Text"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={api.downloadOliverDocumentUrl(doc.id)}
                            className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-blue-400 text-slate-600 hover:text-blue-700"
                            title="Download Original File from MongoDB"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(doc.id, doc.original_name)}
                            className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-rose-400 text-slate-500 hover:text-rose-600 cursor-pointer"
                            title="Delete from MongoDB"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: NYATI WEBSITE & PORTAL DATA ================= */}
      {activeTab === 'websites' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Crawler Form */}
          <form onSubmit={handleCrawlWebsite} className="lg:col-span-5 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Index Nyati Website / Portal URL</span>
              </h3>
              <button
                type="button"
                onClick={() => setManualMode(!manualMode)}
                className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                {manualMode ? 'Switch to Live URL Scan' : 'Or Paste Portal Text Manually'}
              </button>
            </div>

            {webFeedback && (
              <div className={`p-2.5 rounded-xl text-xs border flex items-start gap-2 ${
                webFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {webFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{webFeedback.text}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Portal / Website Category</label>
                <select
                  value={webCategory}
                  onChange={(e) => setWebCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                >
                  <option value="Nyati Official Website">Nyati Official Website</option>
                  <option value="Nyati Area / Project Portal">Nyati Area / Project Portal</option>
                  <option value="RERA & Compliance Portal">RERA & Compliance Portal</option>
                  <option value="Customer Care / FAQ Page">Customer Care / FAQ Page</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Website / Portal URL</label>
                <input
                  type="text"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  placeholder="https://www.nyatigroup.com"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono text-[11px]"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setWebUrl('https://www.nyatigroup.com')}
                    className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 cursor-pointer"
                  >
                    + nyatigroup.com
                  </button>
                  <button
                    type="button"
                    onClick={() => setWebUrl('https://www.nyatigroup.com/projects')}
                    className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 cursor-pointer"
                  >
                    + nyatigroup.com/projects
                  </button>
                </div>
              </div>

              {manualMode && (
                <>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Page Title</label>
                    <input
                      type="text"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      placeholder="e.g. Nyati Customer Portal Overview"
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Paste Website / Portal Information</label>
                    <textarea
                      rows={5}
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      placeholder="Paste content from Nyati Group website or internal portal here..."
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 resize-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={crawling}
                className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${crawling ? 'animate-spin' : ''}`} />
                <span>{crawling ? 'Scanning & Indexing into MongoDB...' : (manualMode ? 'Save Portal Data & Train Oliver' : 'Scan Website & Train Oliver')}</span>
              </button>
            </div>
          </form>

          {/* Indexed Websites List */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Indexed Nyati Websites & Portals ({websites.length})</span>
              </h3>
              <span className="text-[11px] text-slate-500">Stored in MongoDB `oliver_websites`</span>
            </div>

            {websites.length === 0 ? (
              <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-xl bg-stone-50/50">
                <Globe className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">No Nyati website pages indexed yet</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Enter any Nyati Group website URL on the left to scan and save all its information into MongoDB for Oliver to analyze.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                {websites.map(site => (
                  <div key={site.id} className="p-3.5 rounded-xl border border-stone-200 hover:border-blue-300 bg-stone-50/40 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          WEB PORTAL
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 truncate">{site.title}</h4>
                      </div>
                      <p className="text-[11px] text-blue-600 font-mono truncate">{site.url}</p>
                      <div className="flex flex-wrap gap-x-3 text-[11px] text-slate-500">
                        <span>📂 {site.category}</span>
                        <span>🧩 {site.chunk_count || 0} chunks ({site.word_count || 0} words)</span>
                        <span>🕒 {new Date(site.last_crawled_at).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewItem({ title: site.title, text: site.extracted_text, meta: site.url })}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-blue-400 text-slate-600 cursor-pointer"
                        title="Preview Indexed Website Content"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWebsite(site.id, site.title)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-rose-400 text-slate-500 hover:text-rose-600 cursor-pointer"
                        title="Remove Website"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: CUSTOM LLM TRAINING & ALGORITHM STUDIO ================= */}
      {activeTab === 'training' && algoForm && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Supervised Training Examples (Teach Oliver Like an LLM) */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <span>Supervised Training Pairs (Fine-Tune Oliver)</span>
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                High-Priority Few-Shot Memory
              </span>
            </div>

            <form onSubmit={handleAddTrainingPair} className="space-y-3 text-xs p-3.5 rounded-xl bg-stone-50 border border-stone-200">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Training Question / User Query Pattern</label>
                <input
                  type="text"
                  required
                  value={trainQuestion}
                  onChange={(e) => setTrainQuestion(e.target.value)}
                  placeholder="e.g. What grade of concrete does Nyati use for high-rise slabs?"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Trained Ideal Answer / Rule for Oliver</label>
                <textarea
                  rows={3}
                  required
                  value={trainAnswer}
                  onChange={(e) => setTrainAnswer(e.target.value)}
                  placeholder="Teach Oliver the exact verified answer, formula, or tone to use..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Topic / Intent Tag</label>
                  <input
                    type="text"
                    value={trainTag}
                    onChange={(e) => setTrainTag(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Priority Weight (1–10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={trainWeight}
                    onChange={(e) => setTrainWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={trainingBusy}
                className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Training Example & Train Oliver</span>
              </button>
            </form>

            {/* List of Trained Examples */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {trainingExamples.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No custom supervised training pairs added yet.</p>
              ) : (
                trainingExamples.map(tp => (
                  <div key={tp.id} className="p-3 rounded-xl border border-stone-200 bg-white space-y-1 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">Q: {tp.question}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteTrainingPair(tp.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-slate-600 leading-relaxed">A: {tp.ideal_answer}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-slate-600">{tp.intent_tag}</span>
                      <span>Weight: {tp.priority_weight}/10</span>
                      <span>• {tp.source_note}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Custom Proprietary Algorithm Engine Tuner */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-600" />
                <span>Custom Oliver Algorithm & Hyperparameters</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                Hybrid BM25 + TF-IDF
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">AI Persona Name</label>
                  <input
                    type="text"
                    value={algoForm.aiName || 'Oliver'}
                    onChange={(e) => setAlgoForm({ ...algoForm, aiName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Top-K Context Chunks ({algoForm.topK})</label>
                  <input
                    type="range"
                    min="2"
                    max="12"
                    value={algoForm.topK}
                    onChange={(e) => setAlgoForm({ ...algoForm, topK: Number(e.target.value) })}
                    className="w-full accent-emerald-600 mt-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Chunk Size ({algoForm.chunkSize} chars)</label>
                  <input
                    type="range"
                    min="400"
                    max="2400"
                    step="100"
                    value={algoForm.chunkSize}
                    onChange={(e) => setAlgoForm({ ...algoForm, chunkSize: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Chunk Overlap ({algoForm.chunkOverlap} chars)</label>
                  <input
                    type="range"
                    min="0"
                    max="400"
                    step="50"
                    value={algoForm.chunkOverlap}
                    onChange={(e) => setAlgoForm({ ...algoForm, chunkOverlap: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block">BM25 Weight</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="5"
                    value={algoForm.bm25Weight}
                    onChange={(e) => setAlgoForm({ ...algoForm, bm25Weight: Number(e.target.value) })}
                    className="w-full mt-1 px-2 py-1.5 rounded-lg bg-white border border-stone-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block">Book/Doc Boost</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="5"
                    value={algoForm.documentBoost}
                    onChange={(e) => setAlgoForm({ ...algoForm, documentBoost: Number(e.target.value) })}
                    className="w-full mt-1 px-2 py-1.5 rounded-lg bg-white border border-stone-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block">Website Boost</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="5"
                    value={algoForm.websiteBoost}
                    onChange={(e) => setAlgoForm({ ...algoForm, websiteBoost: Number(e.target.value) })}
                    className="w-full mt-1 px-2 py-1.5 rounded-lg bg-white border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <p className="font-bold text-emerald-950">Strict Grounded Data-Only Mode</p>
                    <p className="text-[10px] text-emerald-800">Oliver will ONLY answer from our MongoDB uploaded files, websites & training data.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!algoForm.strictGroundedOnly}
                  onChange={(e) => setAlgoForm({ ...algoForm, strictGroundedOnly: e.target.checked })}
                  className="w-4 h-4 accent-emerald-700 cursor-pointer"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Custom System Instructions (Oliver Brain Prompt)</label>
                <textarea
                  rows={3}
                  value={algoForm.customSystemInstructions || ''}
                  onChange={(e) => setAlgoForm({ ...algoForm, customSystemInstructions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 resize-none leading-relaxed"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveAndTrainAlgorithm}
                disabled={trainingBusy}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>{trainingBusy ? 'Re-Indexing Corpus...' : 'Save Algorithm Parameters & Train Oliver'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: DATA (Algorithm: Sales / Human, Technical & 60% Token Shift) ================= */}
      {activeTab === 'data' && (
        <OliverDataSection
          dataItems={overview?.dataItems || []}
          tokenPolicy={overview?.tokenPolicy}
          onRefresh={loadOverview}
        />
      )}

      {/* ================= BOTTOM SECTION: CHAT DIRECTLY WITH OLIVER ================= */}
      <div className="rounded-2xl bg-white border-2 border-emerald-200 shadow-sm overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 bg-stone-50 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ask Oliver — Direct Knowledge &amp; Document Analysis Chat
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearChat}
            className="text-xs px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-slate-600 font-medium cursor-pointer self-start sm:self-auto"
          >
            Clear Chat
          </button>
        </div>

        {/* Quick Sample Prompts */}
        <div className="px-4 py-2 bg-stone-50/50 border-b border-stone-200 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 font-semibold mr-1">Try asking Oliver:</span>
          {[
            'Hi Oliver, introduce yourself and tell me what documents you know',
            'What is the 3 BHK carpet area and price in Nyati Elysia?',
            'Summarize the Nyati website information you have indexed',
            'Explain construction details from our uploaded books'
          ].map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendChat(prompt)}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-slate-700 transition cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Messages Container */}
        <div className="p-4 h-96 overflow-y-auto space-y-4 bg-[#FAFAF8]">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
              <MessageSquare className="w-9 h-9 text-emerald-600/40" />
              <p className="text-xs font-semibold text-slate-700">Chat with Oliver is ready!</p>
              <p className="text-[11px] max-w-md">
                Ask any question below. Oliver uses your custom BM25 ranking algorithm + MongoDB books, PDFs, Word, PPTs & Nyati website pages to answer accurately via Gemini.
              </p>
            </div>
          ) : (
            chatHistory.map((msg, idx) => {
              const isAdmin = msg.role === 'admin';
              const prevAdminMsg = !isAdmin && idx > 0 && chatHistory[idx - 1]?.role === 'admin'
                ? chatHistory[idx - 1].message
                : '';

              return (
                <div key={msg.id || idx} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 text-xs space-y-2 shadow-xs ${
                    isAdmin
                      ? 'bg-emerald-700 text-white rounded-br-xs'
                      : 'bg-white border border-stone-200 text-slate-800 rounded-bl-xs'
                  }`}>
                    <div className="flex items-center justify-between gap-4 text-[10px] opacity-80">
                      <span className="font-bold flex items-center gap-1">
                        {isAdmin ? 'You (Admin)' : '🤖 Oliver (Nyati AI)'}
                      </span>
                      <span>{msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                    </div>

                    <div className="whitespace-pre-wrap leading-relaxed">{msg.message}</div>

                    {/* Citations & Algorithm Metrics for Oliver's response */}
                    {!isAdmin && msg.citations && msg.citations.length > 0 && (
                      <div className="pt-2 border-t border-stone-100 space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Sources Analyzed ({msg.citations.length}):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.citations.map((cit, cIdx) => (
                            <span
                              key={cIdx}
                              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-stone-100 text-slate-700 border border-stone-200"
                              title={cit.excerpt}
                            >
                              <span className="font-semibold text-emerald-700">[{cit.sourceType}]</span>
                              <span className="truncate max-w-[160px]">{cit.title}</span>
                              <span className="text-[9px] font-mono text-slate-400">({cit.score})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* RLHF 1-Click Teach Correction Button */}
                    {!isAdmin && prevAdminMsg && (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setTeachModal({ question: prevAdminMsg, ideal_answer: msg.message })}
                          className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Teach / Improve this Answer</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat();
          }}
          className="p-3.5 bg-white border-t border-stone-200 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask Oliver about uploaded construction books, brochures, PPTs, or Nyati website..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={chatSending || !chatInput.trim()}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{chatSending ? 'Thinking...' : 'Ask Oliver'}</span>
          </button>
        </form>
      </div>

      {/* ================= PREVIEW EXTRACTED CONTENT MODAL ================= */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{previewItem.title}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">{previewItem.meta}</p>
              </div>
              <button onClick={() => setPreviewItem(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-mono">
              {previewItem.text || 'No extracted text content available.'}
            </div>
          </div>
        </div>
      )}

      {/* ================= TEACH CORRECTION MODAL ================= */}
      {teachModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <span>Teach Oliver the Ideal Answer (Fine-Tuning)</span>
              </h3>
              <button onClick={() => setTeachModal(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCorrectionTraining} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={teachModal.question}
                  onChange={(e) => setTeachModal({ ...teachModal, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Corrected / Ideal Answer for Oliver</label>
                <textarea
                  rows={5}
                  required
                  value={teachModal.ideal_answer}
                  onChange={(e) => setTeachModal({ ...teachModal, ideal_answer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setTeachModal(null)} className="px-4 py-2 rounded-xl bg-stone-100 text-slate-700 font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer">
                  Save & Train Oliver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= CREATE PROJECT FOLDER MODAL ================= */}
      {showCreateFolderModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-emerald-600" />
                <span>Create Project Folder</span>
              </h3>
              <button onClick={() => setShowCreateFolderModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateFolder} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Folder Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Project Docs / Construction Manuals"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateFolderModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingFolder || !newFolderName.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {creatingFolder ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
