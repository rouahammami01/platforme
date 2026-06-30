import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, ChevronLeft, ChevronRight, CheckCircle, X, Plus, Loader2 } from 'lucide-react';
import { getSoutenances, createSoutenance } from '../lib/db';
import type { Database } from '../lib/supabase';
import type { Role } from '../types';

type SoutenanceSession = Database['public']['Tables']['soutenance_sessions']['Row'];

interface Props {
  role: Role;
}

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

export default function Soutenance({ role }: Props) {
  const [sessions, setSessions] = useState<SoutenanceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(2024);
  const [month, setMonth] = useState(5);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    studentName: '',
    subjectTitle: '',
    supervisorName: '',
    date: '',
    time: '',
    room: '',
    juryNames: '',
  });

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await getSoutenances();
      setSessions(data);
    } catch (err) {
      console.error('Error loading soutenances:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const jury = form.juryNames.split(',').map((j) => j.trim()).filter(Boolean);
      const newSession = await createSoutenance({
        student_id: null,
        subject_id: null,
        supervisor_id: null,
        student_name: form.studentName,
        subject_title: form.subjectTitle,
        supervisor_name: form.supervisorName,
        date: form.date,
        time: form.time as unknown as string,
        room: form.room,
        jury_names: jury,
        status: 'scheduled',
      });
      if (newSession) setSessions((prev) => [...prev, newSession as SoutenanceSession]);
      setShowModal(false);
      setForm({ studentName: '', subjectTitle: '', supervisorName: '', date: '', time: '', room: '', juryNames: '' });
    } catch (err) {
      console.error('Error creating soutenance:', err);
    } finally {
      setSaving(false);
    }
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const soutenancesByDay: Record<number, SoutenanceSession[]> = {};
  sessions.forEach((s) => {
    const d = new Date(s.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!soutenancesByDay[day]) soutenancesByDay[day] = [];
      soutenancesByDay[day].push(s);
    }
  });

  const selectedSessions = selectedDate
    ? sessions.filter((s) => s.date === selectedDate)
    : [];

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 size={32} className="text-primary-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 animate-fade-in">
      {selectedDate && selectedSessions.length > 0 && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-primary-800">
                  Soutenances — {new Date(selectedDate + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </h2>
                <button onClick={() => setSelectedDate(null)} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                {selectedSessions.map((s) => (
                  <div key={s.id} className="border border-neutral-100 rounded-2xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-primary-800">{s.student_name}</h3>
                      <span className="badge badge-success">Planifiée</span>
                    </div>
                    <p className="text-sm text-neutral-500 mb-4 leading-relaxed">{s.subject_title}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <Clock size={14} className="text-primary-800 shrink-0" />
                        {String(s.time).slice(0, 5)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <MapPin size={14} className="text-primary-800 shrink-0" />
                        {s.room}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-600 col-span-2">
                        <Users size={14} className="text-primary-800 shrink-0" />
                        Jury: {s.jury_names.join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title">Planning des Soutenances</h1>
          <p className="text-neutral-500 mt-1 text-sm">{sessions.length} soutenance(s) planifiée(s)</p>
        </div>
        {role === 'admin' && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} />
            Planifier une soutenance
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-primary-800">{MONTHS[month]} {year}</h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-600 hover:text-primary-800 transition-colors">
                <ChevronLeft size={18} />
              </button>
              <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-600 hover:text-primary-800 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map((d) => <div key={d} className="text-center text-xs font-semibold text-neutral-400 py-2">{d}</div>)}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasSoutenance = !!soutenancesByDay[day];
              const isSelected = selectedDate === dateStr;
              const today = new Date();
              const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

              return (
                <button
                  key={day}
                  onClick={() => hasSoutenance ? setSelectedDate(isSelected ? null : dateStr) : undefined}
                  className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm transition-all ${
                    isSelected ? 'bg-primary-800 text-white' :
                    isToday ? 'bg-secondary-200 text-primary-800 font-bold' :
                    hasSoutenance ? 'bg-primary-50 text-primary-800 hover:bg-primary-100 cursor-pointer' :
                    'text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <span className="font-medium">{day}</span>
                  {hasSoutenance && <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-primary-800'}`} />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-neutral-100 text-xs text-neutral-400">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-primary-50 border border-primary-200" />Soutenance planifiée</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-secondary-200" />Aujourd'hui</div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <h2 className="text-base font-semibold text-primary-800 mb-4">Toutes les soutenances</h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-thin pr-1">
            {sessions.map((s) => (
              <div key={s.id}
                className="p-4 rounded-xl border border-neutral-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all cursor-pointer"
                onClick={() => setSelectedDate(s.date)}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm font-semibold text-primary-800 leading-tight">{s.student_name}</span>
                  <span className="badge badge-success shrink-0 ml-2">Planifiée</span>
                </div>
                <p className="text-xs text-neutral-500 mb-3 leading-relaxed line-clamp-1">{s.subject_title}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                    <Calendar size={11} className="text-primary-800" />
                    {new Date(s.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                    <Clock size={11} className="text-primary-800" />
                    {String(s.time).slice(0, 5)}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500 col-span-2">
                    <MapPin size={11} className="text-primary-800" />
                    {s.room}
                  </div>
                </div>
              </div>
            ))}
            {sessions.length === 0 && (
              <div className="text-center py-8 text-neutral-400 text-sm">Aucune soutenance planifiée</div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl animate-slide-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary-800">Planifier une soutenance</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="flex flex-col gap-4">
                <div>
                  <label className="label">Étudiant *</label>
                  <input className="input" required placeholder="Nom complet de l'étudiant"
                    value={form.studentName} onChange={(e) => setForm((f) => ({ ...f, studentName: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Sujet du projet</label>
                  <input className="input" placeholder="Titre du projet"
                    value={form.subjectTitle} onChange={(e) => setForm((f) => ({ ...f, subjectTitle: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Encadrant</label>
                  <input className="input" placeholder="Nom de l'encadrant"
                    value={form.supervisorName} onChange={(e) => setForm((f) => ({ ...f, supervisorName: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Date *</label>
                    <input type="date" className="input" required
                      value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div>
                    <label className="label">Heure *</label>
                    <input type="time" className="input" required
                      value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="label">Salle *</label>
                  <input className="input" required placeholder="Ex: Salle B12, Amphi A..."
                    value={form.room} onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Membres du jury (séparés par des virgules)</label>
                  <input className="input" placeholder="Dr. Nom1, Dr. Nom2..."
                    value={form.juryNames} onChange={(e) => setForm((f) => ({ ...f, juryNames: e.target.value }))} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Annuler</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    Confirmer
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
