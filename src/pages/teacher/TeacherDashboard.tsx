import { useState, useEffect } from 'react';
import { Users, BookOpen, FileText, Star, TrendingUp, Clock, CheckCircle, AlertCircle, Plus, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Page, User } from '../../types';

interface Props {
  user: User;
  onNavigate: (page: Page) => void;
}

interface DashStats {
  studentsCount: number;
  subjectsCount: number;
  pendingReports: number;
}

export default function TeacherDashboard({ user, onNavigate }: Props) {
  const [stats, setStats] = useState<DashStats>({ studentsCount: 0, subjectsCount: 0, pendingReports: 0 });
  const [subjects, setSubjects] = useState<{ id: string; title: string; status: string; type: string }[]>([]);
  const [pendingApplications, setPendingApplications] = useState<{ id: string; student_id: string; applied_at: string; subjects: { title: string } | null }[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        loadDashboard(data.user.id);
      }
    });
  }, []);

  const loadDashboard = async (uid: string) => {
    try {
      const [subjectsRes, reportsRes, applicationsRes] = await Promise.all([
        supabase.from('subjects').select('id, title, status, type').eq('supervisor_id', uid),
        supabase.from('reports').select('id, status').eq('status', 'pending'),
        supabase.from('student_subjects').select('id, student_id, applied_at, subjects(title)').eq('status', 'pending'),
      ]);

      const mySubjects = subjectsRes.data ?? [];
      const pending = reportsRes.data ?? [];
      const applications = applicationsRes.data ?? [];

      setSubjects(mySubjects);
      setPendingApplications(applications as typeof pendingApplications);
      setStats({
        studentsCount: mySubjects.filter((s) => s.status === 'taken').length,
        subjectsCount: mySubjects.length,
        pendingReports: pending.length,
      });
    } catch (err) {
      console.error('Error loading teacher dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationStatus = async (id: string, status: 'accepted' | 'rejected') => {
    try {
      await supabase.from('student_subjects').update({ status }).eq('id', id);
      setPendingApplications((prev) => prev.filter((a) => a.id !== id));
      if (status === 'accepted') {
        setStats((s) => ({ ...s, studentsCount: s.studentsCount + 1 }));
      }
    } catch (err) {
      console.error('Error updating application:', err);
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
          <h1 className="text-2xl font-bold text-primary-800">Tableau de bord</h1>
          <p className="text-neutral-500 mt-1">
            Bienvenue, {user.name} — {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={() => onNavigate('teacher-subjects')} className="btn-primary flex items-center gap-2 shrink-0">
          <Plus size={16} />
          Proposer un sujet
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Étudiants encadrés', value: stats.studentsCount.toString(), icon: <Users size={20} />, color: 'text-blue-600 bg-blue-50', trend: 'Ce semestre' },
          { label: 'Sujets proposés', value: stats.subjectsCount.toString(), icon: <BookOpen size={20} />, color: 'text-emerald-600 bg-emerald-50', trend: 'Au total' },
          { label: 'Rapports à évaluer', value: stats.pendingReports.toString(), icon: <FileText size={20} />, color: 'text-amber-600 bg-amber-50', trend: 'En attente' },
          { label: 'Demandes en attente', value: pendingApplications.length.toString(), icon: <Star size={20} />, color: 'text-purple-600 bg-purple-50', trend: 'À traiter' },
        ].map((stat) => (
          <div key={stat.label} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <div className="text-2xl font-bold text-primary-800">{stat.value}</div>
            <div className="text-sm font-medium text-neutral-700 mt-0.5">{stat.label}</div>
            <div className="text-xs text-neutral-400 mt-0.5">{stat.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My subjects */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-primary-800">Mes sujets</h2>
            <button onClick={() => onNavigate('teacher-subjects')} className="text-sm text-primary-800 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Voir tous <ArrowRight size={14} />
            </button>
          </div>
          {subjects.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen size={32} className="text-neutral-200 mx-auto mb-3" />
              <p className="text-sm text-neutral-400">Aucun sujet proposé pour le moment.</p>
              <button onClick={() => onNavigate('teacher-subjects')} className="btn-primary mt-4 text-sm py-2 px-4">
                Proposer un sujet
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {subjects.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors">
                  <div className={`w-2 h-8 rounded-full shrink-0 ${
                    s.status === 'available' ? 'bg-emerald-400' :
                    s.status === 'taken' ? 'bg-primary-800' :
                    s.status === 'pending' ? 'bg-amber-400' : 'bg-neutral-300'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-800 truncate">{s.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                        s.type === 'PFE' ? 'bg-primary-50 text-primary-800' : 'bg-secondary-100 text-secondary-700'
                      }`}>{s.type}</span>
                      <span className="text-xs text-neutral-400">
                        {s.status === 'available' ? 'Disponible' : s.status === 'taken' ? 'Pris' : s.status === 'pending' ? 'En attente' : 'Complété'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending applications */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-primary-800">Demandes d'encadrement</h2>
            {pendingApplications.length > 0 && (
              <span className="badge badge-warning">{pendingApplications.length} en attente</span>
            )}
          </div>
          {pendingApplications.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp size={32} className="text-neutral-200 mx-auto mb-3" />
              <p className="text-sm text-neutral-400">Aucune demande en attente.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingApplications.map((app) => (
                <div key={app.id} className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
                  <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-sm font-bold shrink-0">
                    E
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-800">Étudiant</p>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {app.subjects?.title ?? 'Sujet non défini'}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock size={11} className="text-neutral-400" />
                      <span className="text-xs text-neutral-400">
                        {new Date(app.applied_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => handleApplicationStatus(app.id, 'accepted')}
                      className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-lg font-medium hover:bg-emerald-100 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle size={11} /> Accepter
                    </button>
                    <button
                      onClick={() => handleApplicationStatus(app.id, 'rejected')}
                      className="text-xs bg-red-50 text-red-600 px-2.5 py-1.5 rounded-lg font-medium hover:bg-red-100 transition-colors flex items-center gap-1"
                    >
                      <AlertCircle size={11} /> Refuser
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {stats.pendingReports > 0 && (
        <div className="card bg-gradient-to-r from-amber-500 to-amber-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle size={18} className="text-white/80" />
                <span className="text-sm font-semibold text-white/80">Rapports en attente</span>
              </div>
              <h3 className="text-lg font-bold">{stats.pendingReports} rapport(s) à évaluer</h3>
              <p className="text-white/70 text-sm mt-1">Des étudiants attendent votre retour sur leurs soumissions.</p>
            </div>
            <button
              onClick={() => onNavigate('teacher-reports')}
              className="flex items-center gap-2 bg-white/20 border border-white/30 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-white/30 transition-colors shrink-0"
            >
              Évaluer <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
