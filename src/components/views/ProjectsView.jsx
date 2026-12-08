import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit2, 
  X,
  FileText
} from 'lucide-react';
import { api } from '../../services/api';

export default function ProjectsView({ projects = [], projectDocuments = [], onRefresh, onTabChange }) {
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'Residential',
    location: '',
    progress: 50,
    status: 'Under Construction',
    total_units: 100,
    handover_date: 'December 2027',
    rera_number: '',
    budget: '',
    description: '',
    milestones: [
      { title: 'Foundation & Piling', status: 'Completed', date: 'Jan 2025' },
      { title: 'Superstructure Slabs', status: 'In Progress', date: 'Nov 2026' },
      { title: 'Finishes & Handover', status: 'Pending', date: 'Dec 2027' }
    ]
  });

  const handleOpenAdd = () => {
    setEditingProject(null);
    setFormData({
      name: '',
      code: 'NYATI-' + Math.floor(100 + Math.random() * 900),
      category: 'Residential',
      location: '',
      progress: 50,
      status: 'Under Construction',
      total_units: 100,
      handover_date: 'December 2027',
      rera_number: 'P51' + Math.floor(10000000 + Math.random() * 90000000),
      budget: '₹250 Crores',
      description: '',
      milestones: [
        { title: 'Foundation & Piling', status: 'Completed', date: 'Jan 2025' },
        { title: 'Superstructure Slabs', status: 'In Progress', date: 'Nov 2026' },
        { title: 'Finishes & Handover', status: 'Pending', date: 'Dec 2027' }
      ]
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProject(p);
    setFormData({
      name: p.name,
      code: p.code,
      category: p.category,
      location: p.location,
      progress: p.progress,
      status: p.status,
      total_units: p.total_units || 0,
      handover_date: p.handover_date || '',
      rera_number: p.rera_number || '',
      budget: p.budget || '',
      description: p.description || '',
      milestones: p.milestones || []
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await api.updateProject(editingProject.id, formData);
      } else {
        await api.createProject(formData);
      }
      setShowModal(false);
      onRefresh();
    } catch (err) {
      console.error('Failed to save project:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await api.deleteProject(id);
        onRefresh();
      } catch (err) {
        console.error('Failed to delete project:', err);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            <span>Nyati Construction & Real Estate Portfolio</span>
          </h2>
          <p className="text-xs text-slate-500">
            Real-time project data queried by the WhatsApp bot when customers ask about progress, brochures, or RERA IDs.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((p) => (
          <div key={p.id} className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4 hover:border-stone-300 transition">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {p.category}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">{p.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{p.location}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(p)}
                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-600 transition"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 bg-stone-50 p-3 rounded-xl border border-stone-200">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Construction Completion</span>
                <span className="font-extrabold text-emerald-700">{p.progress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                  style={{ width: `${p.progress}%` }}
                />
              </div>
            </div>

            {/* Key Specs */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-slate-500 block">Status</span>
                <span className="font-semibold text-slate-800">{p.status}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-slate-500 block">Target Handover</span>
                <span className="font-semibold text-slate-800">{p.handover_date}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-slate-500 block">RERA Number</span>
                <span className="font-mono text-emerald-700">{p.rera_number || 'N/A'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-slate-500 block">Project Code</span>
                <span className="font-mono text-blue-700">{p.code}</span>
              </div>
            </div>

            {/* Milestones list */}
            {p.milestones && p.milestones.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Milestone Checkpoints</p>
                <div className="space-y-1">
                  {p.milestones.slice(0, 3).map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1 px-2.5 rounded-lg bg-stone-50 border border-stone-200/80">
                      <span className="text-slate-700 flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          m.status === 'Completed' ? 'bg-emerald-500' :
                          m.status === 'In Progress' ? 'bg-blue-500' : 'bg-slate-400'
                        }`} />
                        <span>{m.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-500">{m.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Project Documents (AI RAG) bar */}
            {(() => {
              const docCount = (projectDocuments || []).filter(d => d.project_id === p.id).length;
              return (
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1.5 font-medium">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span><b>{docCount}</b> Project Document{docCount !== 1 ? 's' : ''} (AI RAG)</span>
                  </span>
                  {onTabChange && (
                    <button
                      type="button"
                      onClick={() => onTabChange('knowledge')}
                      className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                    >
                      Manage Documents →
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        ))}
      </div>

      {/* Add / Edit Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingProject ? 'Edit Project Details' : 'Add New Project'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-600 block mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Nyati Elysia"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">Project Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Township">Township</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Lower Parel, Mumbai"
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Progress Percentage ({formData.progress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">RERA Number</label>
                  <input
                    type="text"
                    value={formData.rera_number}
                    onChange={(e) => setFormData({ ...formData, rera_number: e.target.value })}
                    placeholder="P51900001345"
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Handover Date</label>
                  <input
                    type="text"
                    value={formData.handover_date}
                    onChange={(e) => setFormData({ ...formData, handover_date: e.target.value })}
                    placeholder="e.g. December 2027"
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 block mb-1">Description / Project Specs</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Details for AI knowledge base..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
