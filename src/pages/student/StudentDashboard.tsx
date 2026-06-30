import { useState, useEffect } from 'react';
import { BookOpen, FileText, Calendar, Star, ArrowRight, Clock, CheckCircle, AlertCircle, TrendingUp, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Page, User } from '../../types';

interface Props {
  user: User;
  onNavigate: (page: Page) => void;
}

interface StudentData {
  subjectTitle: string | null;
  supervisorName: string | null;
  technologies: string[];
  progress: number;
  reportCount: number;
  soutenance: { date: string; time: string; room: string } | null;
  latestNote: number | null;
}

const progressSteps = [
  { label: 'Choix du sujet', key: 'subject' },
  { label: 'Rapport préliminaire', key: 'preliminary' },
  { label: 'Rapport mi-parcours', key: 'midterm' },
  { label: 'Rapport final', key: 'final' },
  { label: 'Soutenance', key: 'soutenance' },
];

export default function StudentDashboard({ user, onNavigate }: Props) {
  const [data, setData] = useState<StudentData>({
    subjectTitle: null,
    supervisorName: null,
    technologies: [],
    progress: 0,
    reportCount: 0,
    soutenance: null,
    latestNote: null,
  });
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: authData }) => {
      if (authData.user) {
        setUserId(authData.user.id);
        loadStudentData(authData.user.id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  const loadStudentData = async (uid: string) => {
    try {
      const [assignmentRes, reportsRes, soutenanceRes, gradesRes] = await Promise.all([
        supabase.from('student_subjects').select('subjects(title, supervisor_name, technologies)').eq('student_id', uid).eq('status', 'accepted').maybeSingle(),
        supabase.from('reports').select('id, type').eq('student_id', uid),
        supabase.from('soutenance_sessions').select('date, time, room').eq('student_id', uid).maybeSingle(),
        supabase.from('grades').select('note').eq('student_id', uid).order('created_at', { ascending: false }).limit(1),
      ]);

      const assignment = assignmentRes.data as { subjects: { title: string; supervisor_name: string; technologies: string[] } | null } | null;
      const reports = reportsRes.data ?? [];
      const soutenance = soutenanceRes.data;
      const grades = gradesRes.data ?? [];

      const submittedTypes = new Set(reports.map((r) => r.type));
      let progress = 0;
      if (assignment) progress = 20;
      if (submittedTypes.has('preliminary')) progress = 40;
      if (submittedTypes.has('midterm')) progress = 65;
      if (submittedTypes.has('final')) progress = 85;
      if (soutenance) progress = 100;

      setData({
        subjectTitle: assignment?.subjects?.title ?? null,
        supervisorName: assignment?.subjects?.supervisor_name ?? null,
        technologies: assignment?.subjects?.technologies ?? [],
        progress,
        reportCount: reports.length,
        soutenance: soutenance ? {
          date: soutenance.date,
          time: String(soutenance.time).slice(0, 5),
          room: soutenance.room,
        } : null,
        latestNote: grades[0]?.note ?? null,
      });
    } catch (err) {
      console.error('Error loading student data:', err);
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

  const completedSteps = new Set<string>();
  if (data.subjectTitle) completedSteps.add('subject');
  if (data.reportCount >= 1) completedSteps.add('preliminary');
  if (data.reportCount >= 2) completedSteps.add('midterm');
  if (data.reportCount >= 3) completedSteps.add('final');
  if (data.soutenance) completedSteps.add('soutenance');

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-primary-800">
          Bonjour, {user.name.split(' ')[0]} !
        </h1>
        <p className="text-neutral-500 mt-1">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avancement', value: `${data.progress}%`, sub: data.subjectTitle ? 'Projet en cours' : 'Sans sujet', icon: <TrendingUp size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Rapports soumis', value: data.reportCount.toString(), sub: 'Soumissions totales', icon: <FileText size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Soutenance', value: data.soutenance ? new Date(data.soutenance.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—', sub: data.soutenance ? data.soutenance.room : 'Non planifiée', icon: <Calendar size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Dernière note', value: data.latestNote !== null ? `${data.latestNote}/20` : '—', sub: data.latestNote !== null ? 'Note reçue' : 'En attente', icon: <Star size={20} />, color: 'text-purple-600 bg-purple-50' },
        ].map((stat) => (
          <div key={stat.label} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <div className="text-2xl font-bold text-primary-800">{stat.value}</div>
            <div className="text-sm font-medium text-neutral-700 mt-0.5">{stat.label}</div>
            <div className="text-xs text-neutral-400 mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-primary-800">Mon Projet</h2>
            {data.subjectTitle ? (
              <span className="badge badge-success">En cours</span>
            ) : (
              <span className="badge badge-warning">Sans sujet</span>
            )}
          </div>

          {data.subjectTitle ? (
            <>
              <div className="flex items-start gap-4 mb-6 p-4 bg-neutral-50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-primary-800 flex items-center justify-center text-white shrink-0">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-primary-800 mb-1">{data.subjectTitle}</h3>
                  {data.supervisorName && (
                    <p className="text-sm text-neutral-500 mb-2">
                      Encadrant : <span className="font-medium text-primary-800">{data.supervisorName}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {data.technologies.map((tech) => (
                      <span key={tech} className="badge badge-info">{tech}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-700">Progression globale</span>
                <span className="text-sm font-bold text-primary-800">{data.progress}%</span>
              </div>
              <div className="h-3 bg-neutral-100 rounded-full overflow-hidden mb-6">
                <div className="h-full bg-gradient-to-r from-primary-600 to-primary-800 rounded-full transition-all duration-1000" style={{ width: `${data.progress}%` }} />
              </div>
            </>
          ) : (
            <div className="text-center py-8 mb-4">
              <BookOpen size={40} className="text-neutral-200 mx-auto mb-3" />
              <p className="text-neutral-500 font-medium mb-2">Vous n'avez pas encore de sujet</p>
              <p className="text-sm text-neutral-400 mb-4">Parcourez les sujets disponibles et postulez.</p>
              <button onClick={() => onNavigate('student-subjects')} className="btn-primary text-sm py-2.5 px-5">
                Parcourir les sujets
              </button>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-neutral-700 mb-4">Étapes du projet</h3>
            <div className="relative">
              <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-neutral-100" />
              <div className="space-y-3">
                {progressSteps.map((step, i) => {
                  const done = completedSteps.has(step.key);
                  return (
                    <div key={i} className="flex items-center gap-3 relative">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${done ? 'bg-emerald-500 text-white' : 'bg-neutral-200 text-neutral-400'}`}>
                        {done ? <CheckCircle size={14} /> : <Clock size={14} />}
                      </div>
                      <span className={`text-sm ${done ? 'text-neutral-800 font-medium' : 'text-neutral-400'}`}>{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {data.soutenance && (
            <div className="card bg-emerald-50 border border-emerald-100">
              <div className="flex items-center gap-2 mb-3">
                <Calendar size={18} className="text-emerald-600" />
                <h2 className="text-sm font-semibold text-emerald-700">Ma Soutenance</h2>
              </div>
              <div className="text-lg font-bold text-primary-800 mb-1">
                {new Date(data.soutenance.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
              <div className="text-sm text-neutral-600">
                {data.soutenance.time} — {data.soutenance.room}
              </div>
            </div>
          )}

          <div className="card">
            <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Accès rapide</h2>
            <div className="space-y-2">
              {[
                { label: 'Parcourir les sujets', page: 'student-subjects' as Page, icon: <BookOpen size={16} /> },
                { label: 'Déposer un rapport', page: 'student-report' as Page, icon: <FileText size={16} />, urgent: true },
                { label: 'Ma soutenance', page: 'student-soutenance' as Page, icon: <Calendar size={16} /> },
                { label: 'Mes notes', page: 'student-notes' as Page, icon: <Star size={16} /> },
              ].map((item) => (
                <button key={item.label} onClick={() => onNavigate(item.page)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-sm font-medium text-left ${
                    item.urgent ? 'bg-amber-50 text-amber-800 hover:bg-amber-100' : 'text-neutral-700 hover:bg-neutral-50 hover:text-primary-800'
                  }`}>
                  {item.icon}
                  {item.label}
                  <ArrowRight size={14} className="ml-auto" />
                </button>
              ))}
            </div>
          </div>

          {!data.subjectTitle && (
            <div className="card bg-gradient-to-r from-primary-800 to-primary-700 text-white">
              <AlertCircle size={20} className="text-secondary-300 mb-2" />
              <h3 className="font-semibold mb-1">Action requise</h3>
              <p className="text-white/70 text-sm mb-3">Choisissez un sujet PFE/PFA pour commencer votre projet.</p>
              <button onClick={() => onNavigate('student-subjects')}
                className="flex items-center gap-2 bg-secondary-300 text-primary-900 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-secondary-400 transition-colors">
                Voir les sujets <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
