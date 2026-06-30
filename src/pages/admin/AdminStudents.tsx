import { useState, useEffect } from 'react';
import { Search, Eye, Edit2, Trash2, X, GraduationCap, Loader2 } from 'lucide-react';
import { getAllProfiles } from '../../lib/db';
import type { Database } from '../../lib/supabase';

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function AdminStudents() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const all = await getAllProfiles();
      // Show all users (students first, then others)
      setStudents(all.filter((p) => p.role === 'student'));
    } catch (err) {
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-slide-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary-800">Détails de l'utilisateur</h2>
                <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="flex items-center gap-4 mb-6 p-4 bg-neutral-50 rounded-2xl">
                <div className="w-16 h-16 rounded-2xl bg-primary-800 text-white flex items-center justify-center text-2xl font-bold">
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-primary-800">{selected.name}</h3>
                  <p className="text-sm text-neutral-500">{selected.email}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="badge badge-info">{selected.year || '—'}</span>
                    <span className="badge badge-neutral">{selected.department || '—'}</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-1">Rôle</label>
                <p className="text-sm text-neutral-700 capitalize">{selected.role}</p>
              </div>
              <div className="mt-4">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-1">Membre depuis</label>
                <p className="text-sm text-neutral-700">
                  {new Date(selected.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="flex gap-3 mt-6">
                <button className="btn-outline flex-1 flex items-center justify-center gap-2">
                  <Edit2 size={14} /> Modifier
                </button>
                <button onClick={() => setSelected(null)} className="btn-primary flex-1">Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title">Gestion des Étudiants</h1>
          <p className="text-neutral-500 mt-1 text-sm">{filtered.length} étudiant(s) inscrit(s)</p>
        </div>
      </div>

      <div className="card py-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            className="input pl-9"
            placeholder="Rechercher par nom, email ou département..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-neutral-100 bg-neutral-50">
              <tr>
                <th className="table-header text-left">Étudiant</th>
                <th className="table-header text-left">Niveau</th>
                <th className="table-header text-left">Département</th>
                <th className="table-header text-left">Membre depuis</th>
                <th className="table-header text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-sm font-bold shrink-0">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-neutral-800">{s.name}</div>
                        <div className="text-xs text-neutral-400">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-neutral">{s.year || '—'}</span>
                  </td>
                  <td className="table-cell text-sm text-neutral-600">{s.department || '—'}</td>
                  <td className="table-cell text-sm text-neutral-400">
                    {new Date(s.created_at).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelected(s)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-neutral-400 hover:text-blue-600 transition-colors"
                        title="Voir"
                      >
                        <Eye size={14} />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-amber-50 text-neutral-400 hover:text-amber-600 transition-colors" title="Modifier">
                        <Edit2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <GraduationCap size={40} className="text-neutral-200 mx-auto mb-3" />
              <p className="text-neutral-400 text-sm">
                {students.length === 0 ? 'Aucun étudiant inscrit pour le moment.' : 'Aucun étudiant correspond à votre recherche.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
