import { useState, useEffect } from 'react';
import { Search, Edit2, Eye, X, BookOpen, GraduationCap, Loader2 } from 'lucide-react';
import { getAllProfiles } from '../../lib/db';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../lib/supabase';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface TeacherWithStats extends Profile {
  subjectsCount: number;
}

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<TeacherWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TeacherWithStats | null>(null);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      const profiles = await getAllProfiles('teacher');
      const enriched: TeacherWithStats[] = await Promise.all(
        profiles.map(async (t) => {
          const { count } = await supabase
            .from('subjects')
            .select('id', { count: 'exact', head: true })
            .eq('supervisor_id', t.id);
          return { ...t, subjectsCount: count ?? 0 };
        })
      );
      setTeachers(enriched);
    } catch (err) {
      console.error('Error loading teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.email.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase())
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
                <h2 className="text-xl font-bold text-primary-800">Profil enseignant</h2>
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
                  <span className="badge badge-info mt-1">{selected.department || '—'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="p-4 bg-blue-50 rounded-xl text-center">
                  <div className="text-2xl font-bold text-primary-800">{selected.subjectsCount}</div>
                  <div className="text-xs text-neutral-500 mt-1">Sujets proposés</div>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl text-center">
                  <div className="text-2xl font-bold text-primary-800">
                    {new Date(selected.created_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">Membre depuis</div>
                </div>
              </div>
              <div className="flex gap-3">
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
          <h1 className="section-title">Gestion des Enseignants</h1>
          <p className="text-neutral-500 mt-1 text-sm">{filtered.length} enseignant(s) inscrit(s)</p>
        </div>
      </div>

      <div className="card py-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input className="input pl-9" placeholder="Rechercher par nom, email ou département..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <GraduationCap size={40} className="text-neutral-200 mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">
            {teachers.length === 0 ? 'Aucun enseignant inscrit pour le moment.' : 'Aucun enseignant correspond à votre recherche.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((t) => (
            <div key={t.id} className="card-hover">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-primary-800 text-white flex items-center justify-center text-lg font-bold shrink-0">
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-primary-800 truncate">{t.name}</h3>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">{t.email}</p>
                  <span className="badge badge-info mt-1.5">{t.department || '—'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="flex items-center gap-2 p-3 bg-neutral-50 rounded-xl">
                  <BookOpen size={16} className="text-primary-800" />
                  <div>
                    <div className="text-sm font-bold text-primary-800">{t.subjectsCount}</div>
                    <div className="text-xs text-neutral-400">Sujets</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 bg-neutral-50 rounded-xl">
                  <GraduationCap size={16} className="text-primary-800" />
                  <div>
                    <div className="text-sm font-bold text-primary-800">
                      {new Date(t.created_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                    </div>
                    <div className="text-xs text-neutral-400">Inscrit</div>
                  </div>
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-4 flex items-center gap-2">
                <button onClick={() => setSelected(t)} className="flex items-center gap-1.5 text-sm text-primary-800 font-medium hover:underline">
                  <Eye size={14} /> Voir profil
                </button>
                <button className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary-800 transition-colors ml-3">
                  <Edit2 size={14} /> Modifier
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
