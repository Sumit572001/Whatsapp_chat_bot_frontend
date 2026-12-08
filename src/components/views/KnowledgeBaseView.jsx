import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Tag, 
  Edit2, 
  Trash2, 
  Sparkles,
  X,
  FileText,
  Upload,
  Download,
  Eye,
  File,
  CheckCircle2,
  AlertCircle,
  Building2,
  Filter,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { api } from '../../services/api';

export default function KnowledgeBaseView({ 
  knowledgeDocs = [], 
  projectDocuments = [], 
  projects = [], 
  onRefresh,
  onTabChange 
}) {
  const [activeSubTab, setActiveSubTab] = useState('project_docs'); // 'project_docs' | 'articles'

  // Document Upload & Preview states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProjectId, setUploadProjectId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);

  // Document Filter & Search
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('all');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);

  // General Articles states
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [articleFormData, setArticleFormData] = useState({
    title: '',
    category: 'General',
    content: '',
    tags: ''
  });

  // Handle Document Upload
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadError(null);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadProjectId) {
      setUploadError('Please select a project to map this document to.');
      return;
    }
    if (!selectedFile) {
      setUploadError('Please choose a file to upload (.pdf, .docx, .ppt, .pptx, brochure).');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('project_id', uploadProjectId);

      const matchedProj = projects.find(p => p.id === uploadProjectId);
      if (matchedProj) {
        formData.append('project_name', matchedProj.name);
      }

      await api.uploadProjectDocument(formData);
      setUploadSuccess(`Document "${selectedFile.name}" uploaded and parsed successfully!`);
      setSelectedFile(null);
      setUploadProjectId('');
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadSuccess(null);
      }, 1500);

      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadError(err.response?.data?.error || err.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id, name) => {
    if (window.confirm(`Delete document "${name}" from the Project Knowledge Base? Gemini AI will no longer use it for answers.`)) {
      try {
        await api.deleteProjectDocument(id);
        if (onRefresh) onRefresh();
      } catch (err) {
        console.error('Delete document failed:', err);
        alert('Failed to delete document: ' + err.message);
      }
    }
  };

  // Article handlers
  const handleOpenAddArticle = () => {
    setEditingDoc(null);
    setArticleFormData({
      title: '',
      category: 'General',
      content: '',
      tags: ''
    });
    setShowArticleModal(true);
  };

  const handleOpenEditArticle = (doc) => {
    setEditingDoc(doc);
    setArticleFormData({
      title: doc.title,
      category: doc.category,
      content: doc.content,
      tags: doc.tags || ''
    });
    setShowArticleModal(true);
  };

  const handleArticleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDoc) {
        await api.updateKnowledgeDoc(editingDoc.id, articleFormData);
      } else {
        await api.createKnowledgeDoc(articleFormData);
      }
      setShowArticleModal(false);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to save article:', err);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (window.confirm('Delete this article from the AI Knowledge Base?')) {
      try {
        await api.deleteKnowledgeDoc(id);
        if (onRefresh) onRefresh();
      } catch (err) {
        console.error('Failed to delete article:', err);
      }
    }
  };

  // Helper for file type icons and colors
  const getFileBadge = (filename = '', fileType = '') => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') {
      return { icon: FileText, label: 'PDF', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    }
    if (['doc', 'docx'].includes(ext)) {
      return { icon: FileText, label: 'WORD', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
    }
    if (['ppt', 'pptx'].includes(ext)) {
      return { icon: Layers, label: 'PPT', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
    }
    if (['png', 'jpg', 'jpeg'].includes(ext)) {
      return { icon: FileSpreadsheet, label: 'IMAGE', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' };
    }
    return { icon: File, label: ext?.toUpperCase() || 'DOC', bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Filtered Project Documents
  const filteredProjectDocs = projectDocuments.filter(doc => {
    const matchesProj = selectedProjectFilter === 'all' || doc.project_id === selectedProjectFilter;
    const matchesQuery = !docSearchQuery || 
      (doc.original_name || '').toLowerCase().includes(docSearchQuery.toLowerCase()) ||
      (doc.project_name || '').toLowerCase().includes(docSearchQuery.toLowerCase()) ||
      (doc.extracted_text || '').toLowerCase().includes(docSearchQuery.toLowerCase());
    return matchesProj && matchesQuery;
  });

  // Filtered Articles
  const filteredArticles = knowledgeDocs.filter(d => 
    (d.title || '').toLowerCase().includes(articleSearchQuery.toLowerCase()) ||
    (d.tags || '').toLowerCase().includes(articleSearchQuery.toLowerCase()) ||
    (d.content || '').toLowerCase().includes(articleSearchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner / Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <span>AI Knowledge Base & Project RAG Documents</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage project brochures, floor specs, and policies. When customers ask out-of-the-box queries on WhatsApp, Gemini AI analyzes these documents to reply accurately.
          </p>
        </div>

        {/* Action Button based on active tab */}
        {activeSubTab === 'project_docs' ? (
          <button
            onClick={() => {
              setUploadProjectId(projects[0]?.id || '');
              setSelectedFile(null);
              setUploadError(null);
              setShowUploadModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 transition shadow-xs cursor-pointer shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>+ Upload Project Document</span>
          </button>
        ) : (
          <button
            onClick={handleOpenAddArticle}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 transition shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Knowledge Article</span>
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
        <button
          onClick={() => setActiveSubTab('project_docs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'project_docs'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-600 border border-stone-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Project Documents & Brochures (Gemini RAG)</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeSubTab === 'project_docs' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-slate-600'
          }`}>
            {projectDocuments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('articles')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'articles'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white hover:bg-stone-100 text-slate-600 border border-stone-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>General Company FAQs & Policies</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeSubTab === 'articles' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-slate-600'
          }`}>
            {knowledgeDocs.length}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: PROJECT DOCUMENTS & BROCHURES ================= */}
      {activeSubTab === 'project_docs' && (
        <div className="space-y-4">
          {/* Controls Bar: Project Filter & Search */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <Filter className="w-4 h-4 text-emerald-600 shrink-0" />
              <label className="text-xs font-semibold text-slate-700 shrink-0">Filter by Project:</label>
              <select
                value={selectedProjectFilter}
                onChange={(e) => setSelectedProjectFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-emerald-600 w-full sm:w-64"
              >
                <option value="all">All Projects ({projectDocuments.length} Documents)</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search documents by specs, carpet area, price..."
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Documents Grid / Cards */}
          {filteredProjectDocs.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No project documents found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Upload project brochures, specs, carpet area charts, or payment plans (.pdf, .docx, .ppt). Gemini AI will answer WhatsApp questions directly from these files.
              </p>
              <button
                onClick={() => {
                  setUploadProjectId(projects[0]?.id || '');
                  setShowUploadModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload First Project Document</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjectDocs.map((doc) => {
                const badge = getFileBadge(doc.filename, doc.file_type);
                const BadgeIcon = badge.icon;
                const textLength = (doc.extracted_text || '').length;

                return (
                  <div
                    key={doc.id}
                    className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2.5">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}>
                          <BadgeIcon className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>

                        <span className="text-[11px] font-semibold text-slate-700 bg-stone-100 px-2.5 py-0.5 rounded-md flex items-center gap-1 truncate max-w-[240px]">
                          <Building2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="truncate">{doc.project_name}</span>
                        </span>
                      </div>

                      {/* Document Name */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1" title={doc.original_name}>
                          {doc.original_name}
                        </h4>
                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                          <span>Size: <b>{formatFileSize(doc.file_size)}</b></span>
                          <span>•</span>
                          <span>Uploaded: <b>{new Date(doc.created_at).toLocaleDateString()}</b></span>
                        </div>
                      </div>

                      {/* Text Extraction Status */}
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs flex items-center justify-between">
                        <span className="text-[11px] text-slate-600 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>AI Parsed & Indexed ({textLength.toLocaleString()} chars)</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Text</span>
                        </button>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                      <a
                        href={api.downloadProjectDocumentUrl(doc.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:text-emerald-700 font-semibold flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-stone-100 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download File</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteDocument(doc.id, doc.original_name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: GENERAL COMPANY ARTICLES & FAQS ================= */}
      {activeSubTab === 'articles' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by keywords, tags, or question content..."
              value={articleSearchQuery}
              onChange={(e) => setArticleSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((doc) => (
              <div key={doc.id} className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3 hover:border-emerald-300 transition flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {doc.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditArticle(doc)}
                        className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-stone-100 rounded-lg transition cursor-pointer"
                        title="Edit Article"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteArticle(doc.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{doc.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 whitespace-pre-line">
                    {doc.content}
                  </p>
                </div>

                {doc.tags && (
                  <div className="pt-2 border-t border-stone-100 flex items-center gap-1.5 flex-wrap">
                    <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                    {doc.tags.split(',').map((t, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-slate-600 font-medium">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= MODAL: UPLOAD PROJECT DOCUMENT ================= */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Upload Project Knowledge Document</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              {/* Project Selection */}
              <div>
                <label className="text-slate-700 font-semibold block mb-1">
                  Target Project *
                </label>
                <select
                  value={uploadProjectId}
                  onChange={(e) => setUploadProjectId(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600 font-medium"
                >
                  <option value="">Select a Project...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.location})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Gemini AI will consult this document when users ask questions regarding this project.
                </p>
              </div>

              {/* File Upload Drop Zone */}
              <div>
                <label className="text-slate-700 font-semibold block mb-1">
                  Document File (.pdf, .docx, .ppt, .pptx, brochure) *
                </label>
                <div className="border-2 border-dashed border-stone-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-stone-50/50 hover:bg-emerald-50/20 transition cursor-pointer relative">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    required
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-2 pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                      <Upload className="w-5 h-5" />
                    </div>
                    {selectedFile ? (
                      <div>
                        <p className="font-bold text-slate-800 text-xs truncate max-w-xs mx-auto">
                          {selectedFile.name}
                        </p>
                        <p className="text-[10px] text-emerald-700 font-semibold">
                          {formatFileSize(selectedFile.size)} • Ready for AI Parsing
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-semibold text-slate-700 text-xs">
                          Click to browse or drag file here
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Supported: PDF, Word (DOC/DOCX), PPT/PPTX, Brochures (Max 30 MB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  disabled={uploading}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile || !uploadProjectId}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs transition"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></div>
                      <span>Extracting & Indexing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Upload & Index for Gemini</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PREVIEW EXTRACTED TEXT ================= */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-stone-200 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm truncate max-w-md">
                    Parsed Text: {previewDoc.original_name}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Project: {previewDoc.project_name} • {(previewDoc.extracted_text || '').length} characters parsed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-slate-800 leading-relaxed whitespace-pre-wrap select-all">
              {previewDoc.extracted_text || 'No text extracted from this document.'}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-200 shrink-0">
              <span className="text-[11px] text-slate-400">
                This exact text is analyzed by Gemini 2.5 Flash to answer user queries accurately.
              </span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT ARTICLE ================= */}
      {showArticleModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {editingDoc ? 'Edit Knowledge Article' : 'New Knowledge Article'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowArticleModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleArticleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Article Title *</label>
                <input
                  type="text"
                  required
                  value={articleFormData.title}
                  onChange={(e) => setArticleFormData({ ...articleFormData, title: e.target.value })}
                  placeholder="e.g. Home Loan EMI FAQs, Handover Checklist..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Category</label>
                <select
                  value={articleFormData.category}
                  onChange={(e) => setArticleFormData({ ...articleFormData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="General">General Corporate</option>
                  <option value="Booking & Finance">Booking & Finance</option>
                  <option value="Quality & Engineering">Quality & Engineering</option>
                  <option value="Complaints & Redressal">Complaints & Redressal</option>
                  <option value="Site Visit">Site Visit Policies</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Article Content *</label>
                <textarea
                  required
                  rows={6}
                  value={articleFormData.content}
                  onChange={(e) => setArticleFormData({ ...articleFormData, content: e.target.value })}
                  placeholder="Detailed factual content that AI should know..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Keywords / Tags (Comma separated)</label>
                <input
                  type="text"
                  value={articleFormData.tags}
                  onChange={(e) => setArticleFormData({ ...articleFormData, tags: e.target.value })}
                  placeholder="e.g. loan, emi, sbi, hdfc, bank, interest"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowArticleModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-xs transition"
                >
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
