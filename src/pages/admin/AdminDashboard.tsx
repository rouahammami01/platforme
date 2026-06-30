import { useState, useEffect } from 'react';
import { Users, GraduationCap, BookOpen, Calendar, TrendingUp, BarChart3, CheckCircle, AlertCircle, Plus, Search, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Page, User } from '../../types';

interface Props {
  user: User;
  onNavigate: (page: Page) => void;
}

interface Stats {
  students: number;
  teachers: number;
  subjects: number;
  soutenances: number;
  availableSubjects: number;
}

function DonutChart({ segments }: { segments: { color: string; value: number; label: string }[] }) {
  const total = segments.reduce((a, b) => a + b.value, 0);
  if (total === 0) return <div className="text-neutral-300 text-sm text-center py-4">Aucune donnée</div>;
  let offset = 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="14" />
        {segments.map((seg, i) => {
          const dash = (seg.value / total) * circumference;
          const gap = circumference - dash;
          const circle = (
            <circle key={i} cx="50" cy="50" r={radius} fill="none" stroke={seg.color} strokeWidth="14"
              strokeDasharray={`${dash} ${gap}`} strokeDashoffset={-offset} className="transition-all duration-700" />
          );
          offset += dash;
          return circle;
        })}
      </svg>
      <div className="flex flex-col gap-2">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
            <span className="text-neutral-600">{seg.label}</span>
            <span className="font-semibold text-primary-800 ml-1">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data }: { data: { label: string; value: number; color?: string }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full rounded-t-lg transition-all duration-700"
            style={{ height: `${(d.value / max) * 100}%`, backgroundColor: d.color || '#163A5F', opacity: 0.85 }} />
          <span className="text-xs text-neutral-400 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard({ user, onNavigate }: Props) {
  const [stats, setStats] = useState<Stats>({ students: 0, teachers: 0, subjects: 0, soutenances: 0, availableSubjects: 0 });
  const [recentProfiles, setRecentProfiles] = useState<{ id: string; name: string; email: string; role: string; department: string; year: string; created_at: string }[]>([]);
  const [subjectDist, setSubjectDist] = useState({ available: 0, taken: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [profilesRes, subjectsRes, soutenancesRes] = await Promise.all([
        supabase.from('profiles').select('id, name, email, role, department, year, created_at').order('created_at', { ascending: false }),
        supabase.from('subjects').select('id, status'),
        supabase.from('soutenance_sessions').select('id, status').eq('status', 'scheduled'),
      ]);

      const profiles = profilesRes.data ?? [];
      const subjects = subjectsRes.data ?? [];
      const soutenances = soutenancesRes.data ?? [];

      const students = profiles.filter((p) => p.role === 'student').length;
      const teachers = profiles.filter((p) => p.role === 'teacher').length;
      const available = subjects.filter((s) => s.status === 'available').length;
      const taken = subjects.filter((s) => s.status === 'taken').length;
      const pending = subjects.filter((s) => s.status === 'pending').length;
      const completed = subjects.filter((s) => s.status === 'completed').length;

      setStats({
        students,
        teachers,
        subjects: subjects.length,
        soutenances: soutenances.length,
        availableSubjects: available,
      });
      setSubjectDist({ available, taken, pending, completed });
      setRecentProfiles(profiles.slice(0, 6));
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 size={32} className="text-primary-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-8 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-primary-800">Tableau de bord administrateur</h1>
          <p className="text-neutral-500 mt-1">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => onNavigate('admin-students')} className="btn-outline flex items-center gap-2 text-sm">
            <Users size={16} /> Étudiants
          </button>
          <button onClick={() => onNavigate('admin-subjects')} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Nouveau sujet
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Étudiants inscrits', value: stats.students.toString(), icon: <GraduationCap size={22} />, color: 'bg-blue-600', sub: 'Sur la plateforme' },
          { label: 'Enseignants', value: stats.teachers.toString(), icon: <Users size={22} />, color: 'bg-emerald-600', sub: 'Corps enseignant' },
          { label: 'Sujets actifs', value: stats.subjects.toString(), icon: <BookOpen size={22} />, color: 'bg-amber-500', sub: `${stats.availableSubjects} disponibles` },
          { label: 'Soutenances', value: stats.soutenances.toString(), icon: <Calendar size={22} />, color: 'bg-purple-600', sub: 'Planifiées' },
        ].map((kpi) => (
          <div key={kpi.label} className="card overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-20 h-20 ${kpi.color} opacity-5 rounded-full translate-x-6 -translate-y-6`} />
            <div className={`w-11 h-11 rounded-xl ${kpi.color} flex items-center justify-center text-white mb-3`}>
              {kpi.icon}
            </div>
            <div className="text-2xl font-bold text-primary-800">{kpi.value}</div>
            <div className="text-sm font-medium text-neutral-700 mt-0.5">{kpi.label}</div>
            <div className="text-xs text-neutral-400 mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-5">Répartition des sujets</h2>
          <DonutChart
            segments={[
              { label: 'Disponibles', value: subjectDist.available, color: '#163A5F' },
              { label: 'Pris', value: subjectDist.taken, color: '#D8CFB8' },
              { label: 'Complétés', value: subjectDist.completed, color: '#10b981' },
              { label: 'En attente', value: subjectDist.pending, color: '#f59e0b' },
            ]}
          />
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-1">Soutenances — 2024</h2>
          <p className="text-xs text-neutral-400 mb-4">Prévisions mensuelles</p>
          <BarChart
            data={[
              { label: 'Jan', value: 8, color: '#163A5F' },
              { label: 'Fév', value: 12, color: '#163A5F' },
              { label: 'Mar', value: 15, color: '#163A5F' },
              { label: 'Avr', value: 20, color: '#163A5F' },
              { label: 'Mai', value: 18, color: '#D8CFB8' },
              { label: 'Juin', value: stats.soutenances + 40, color: '#D8CFB8' },
            ]}
          />
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-4">Accès rapide</h2>
          <div className="space-y-2">
            {[
              { label: 'Gérer les étudiants', page: 'admin-students' as Page, icon: <GraduationCap size={16} /> },
              { label: 'Gérer les enseignants', page: 'admin-teachers' as Page, icon: <Users size={16} /> },
              { label: 'Planifier soutenances', page: 'admin-soutenance' as Page, icon: <Calendar size={16} /> },
              { label: 'Voir statistiques', page: 'admin-stats' as Page, icon: <BarChart3 size={16} /> },
            ].map((item) => (
              <button key={item.label} onClick={() => onNavigate(item.page)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-50 hover:text-primary-800 transition-colors text-left">
                <span className="text-primary-800">{item.icon}</span>
                {item.label}
                <TrendingUp size={14} className="ml-auto text-neutral-300" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-primary-800">Utilisateurs récents</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input className="input pl-8 py-1.5 text-xs w-44" placeholder="Rechercher..." />
          </div>
        </div>
        {recentProfiles.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle size={32} className="text-neutral-200 mx-auto mb-2" />
            <p className="text-sm text-neutral-400">Aucun utilisateur inscrit pour le moment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="table-header text-left">Utilisateur</th>
                  <th className="table-header text-left">Rôle</th>
                  <th className="table-header text-left">Département</th>
                  <th className="table-header text-left">Inscrit le</th>
                  <th className="table-header text-left">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {recentProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">
                          {p.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-neutral-800">{p.name}</div>
                          <div className="text-xs text-neutral-400">{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${p.role === 'student' ? 'badge-info' : p.role === 'teacher' ? 'badge-success' : 'badge-warning'}`}>
                        {p.role === 'student' ? 'Étudiant' : p.role === 'teacher' ? 'Enseignant' : 'Admin'}
                      </span>
                    </td>
                    <td className="table-cell text-sm text-neutral-600">{p.department || '—'}</td>
                    <td className="table-cell text-sm text-neutral-400">
                      {new Date(p.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                        <CheckCircle size={13} /> Actif
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
