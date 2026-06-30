import { useState, useEffect } from 'react';
import { Search, Eye, Edit2, Trash2, Send, BookOpen, Users, Code2, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getSubjects, createSubject, deleteSubject, applyToSubject } from '../lib/db';
import type { Database } from '../lib/supabase';
import type { Role } from '../types';

type Subject = Database['public']['Tables']['subjects']['Row'];

interface Props {
  role: Role;
}

const statusConfig = {
  available: { label: 'Disponible', badge: 'badge-success' },
  taken: { label: 'Pris', badge: 'badge-error' },
  pending: { label: 'En attente', badge: 'badge-warning' },
  completed: { label: 'Complété', badge: 'badge-neutral' },
};

const typeConfig = {
  PFE: 'bg-primary-50 text-primary-800 border border-primary-100',
  PFA: 'bg-secondary-100 text-secondary-700 border border-secondary-200',
};

function SubjectDetail({ subject, onClose, role, onApply }: { subject: Subject; onClose: () => void; role: Role; onApply: (id: string) => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${typeConfig[subject.type]}`}>{subject.type}</span>
                <span className={`badge ${statusConfig[subject.status].badge}`}>{statusConfig[subject.status].label}</span>
              </div>
              <h2 className="text-xl font-bold text-primary-800 leading-tight">{subject.title}</h2>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors shrink-0 ml-4">
              <X size={20} />
            </button>
          </div>
          <div className="flex flex-col gap-5">
            <div>
              <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Description</label>
              <p className="text-neutral-700 leading-relaxed">{subject.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Encadrant</label>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-sm font-bold">
                    {subject.supervisor_name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-neutral-800">{subject.supervisor_name}</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Département</label>
                <span className="text-sm text-neutral-700">{subject.department}</span>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Technologies</label>
              <div className="flex flex-wrap gap-2">
                {subject.technologies.map((t) => (
                  <span key={t} className="flex items-center gap-1.5 bg-neutral-100 text-neutral-700 px-3 py-1.5 rounded-lg text-sm">
                    <Code2 size={12} />{t}
                  </span>
                ))}
              </div>
            </div>
            {role === 'student' && subject.status === 'available' && (
              <button onClick={() => { onApply(subject.id); onClose(); }} className="btn-primary flex items-center justify-center gap-2 mt-2">
                <Send size={16} />
                Postuler à ce sujet
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Subjects({ role }: Props) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'PFE' | 'PFA'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | Subject['status']>('all');
  const [selected, setSelected] = useState<Subject | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', type: 'PFE' as 'PFE' | 'PFA', department: 'Génie Logiciel', technologies: '' });
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserName, setCurrentUserName] = useState('');

  useEffect(() => {
    loadSubjects();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setCurrentUserId(data.user.id);
        supabase.from('profiles').select('name').eq('id', data.user.id).maybeSingle()
          .then(({ data: p }) => { if (p) setCurrentUserName(p.name); });
      }
    });
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data);
    } catch (err) {
      console.error('Error loading subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (subjectId: string) => {
    if (!currentUserId) return;
    try {
      await applyToSubject(currentUserId, subjectId);
      alert('Candidature envoyée avec succès !');
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('duplicate')) {
        alert('Vous avez déjà postulé à ce sujet.');
      } else {
        console.error('Error applying:', err);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce sujet ?')) return;
    try {
      await deleteSubject(id);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const techs = form.technologies.split(',').map((t) => t.trim()).filter(Boolean);
      const newSubject = await createSubject({
        title: form.title,
        description: form.description,
        technologies: techs,
        supervisor_id: currentUserId,
        supervisor_name: currentUserName,
        status: 'available',
        type: form.type,
        department: form.department,
      });
      if (newSubject) setSubjects((prev) => [newSubject as Subject, ...prev]);
      setShowForm(false);
      setForm({ title: '', description: '', type: 'PFE', department: 'Génie Logiciel', technologies: '' });
    } catch (err) {
      console.error('Error creating subject:', err);
    } finally {
      setSaving(false);
    }
  };

  const filtered = subjects.filter((s) => {
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.supervisor_name.toLowerCase().includes(search.toLowerCase()) ||
      s.technologies.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchType = filterType === 'all' || s.type === filterType;
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 size={32} className="text-primary-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 animate-fade-in">
      {selected && (
        <SubjectDetail subject={selected} onClose={() => setSelected(null)} role={role} onApply={handleApply} />
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title">Sujets PFE / PFA</h1>
          <p className="text-neutral-500 mt-1 text-sm">{filtered.length} sujet(s) trouvé(s)</p>
        </div>
        {(role === 'teacher' || role === 'admin') && (
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <BookOpen size={16} />
            Proposer un sujet
          </button>
        )}
      </div>

      <div className="card py-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              className="input pl-9"
              placeholder="Rechercher par titre, encadrant ou technologie..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'PFE', 'PFA'] as const).map((t) => (
              <button key={t} onClick={() => setFilterType(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterType === t ? 'bg-primary-800 text-white' : 'border border-neutral-200 text-neutral-600 hover:border-primary-800 hover:text-primary-800'}`}>
                {t === 'all' ? 'Tous' : t}
              </button>
            ))}
            <div className="w-px bg-neutral-200" />
            {(['all', 'available', 'taken', 'pending'] as const).map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterStatus === s ? 'bg-primary-800 text-white' : 'border border-neutral-200 text-neutral-600 hover:border-primary-800 hover:text-primary-800'}`}>
                {s === 'all' ? 'Tous statuts' : statusConfig[s].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((subject) => (
          <div key={subject.id} className="card-hover flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${typeConfig[subject.type]}`}>{subject.type}</span>
              <span className={`badge ${statusConfig[subject.status].badge}`}>{statusConfig[subject.status].label}</span>
            </div>
            <h3 className="font-semibold text-primary-800 leading-snug mb-2 flex-1">{subject.title}</h3>
            <p className="text-sm text-neutral-500 leading-relaxed mb-4 line-clamp-2">{subject.description}</p>
            <div className="flex items-center gap-2 mb-4 text-sm text-neutral-600">
              <Users size={14} className="shrink-0" />
              <span className="truncate">{subject.supervisor_name}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-5">
              {subject.technologies.slice(0, 3).map((t) => (
                <span key={t} className="badge badge-info text-xs">{t}</span>
              ))}
              {subject.technologies.length > 3 && (
                <span className="badge badge-neutral text-xs">+{subject.technologies.length - 3}</span>
              )}
            </div>
            <div className="border-t border-neutral-100 pt-4 flex items-center gap-2">
              <button onClick={() => setSelected(subject)} className="flex items-center gap-1.5 text-sm text-primary-800 font-medium hover:underline">
                <Eye size={14} /> Voir
              </button>
              {(role === 'teacher' || role === 'admin') && (
                <>
                  <button className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary-800 transition-colors ml-3">
                    <Edit2 size={14} /> Modifier
                  </button>
                  <button onClick={() => handleDelete(subject.id)} className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 transition-colors ml-auto">
                    <Trash2 size={14} /> Supprimer
                  </button>
                </>
              )}
              {role === 'student' && subject.status === 'available' && (
                <button onClick={() => handleApply(subject.id)} className="ml-auto flex items-center gap-1.5 btn-primary py-1.5 px-4 text-sm">
                  <Send size={14} /> Postuler
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="card text-center py-16">
          <BookOpen size={48} className="text-neutral-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-500 mb-2">Aucun sujet trouvé</h3>
          <p className="text-sm text-neutral-400">Modifiez vos critères de recherche.</p>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl animate-slide-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary-800">Proposer un nouveau sujet</h2>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="flex flex-col gap-4">
                <div>
                  <label className="label">Titre du sujet *</label>
                  <input className="input" placeholder="Ex: Développement d'une application..." required
                    value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea className="input resize-none" rows={4} placeholder="Décrivez l'objectif et le contexte..."
                    value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Type</label>
                    <select className="input" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'PFE' | 'PFA' }))}>
                      <option value="PFE">PFE</option>
                      <option value="PFA">PFA</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Département</label>
                    <select className="input" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}>
                      {['Génie Logiciel', 'Intelligence Artificielle', 'Réseaux & Télécoms', 'Sécurité Informatique', "Systèmes d'Information"].map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Technologies (séparées par des virgules)</label>
                  <input className="input" placeholder="React, Node.js, PostgreSQL..."
                    value={form.technologies} onChange={(e) => setForm((f) => ({ ...f, technologies: e.target.value }))} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Annuler</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                    Publier le sujet
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
