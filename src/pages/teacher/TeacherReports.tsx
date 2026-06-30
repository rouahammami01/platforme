import { useState, useEffect } from 'react';
import { FileText, CheckCircle, XCircle, MessageSquare, Star, X, Loader2 } from 'lucide-react';
import { getReports, evaluateReport } from '../../lib/db';
import type { Database } from '../../lib/supabase';

type Report = Database['public']['Tables']['reports']['Row'];

const statusBadge: Record<Report['status'], React.ReactNode> = {
  pending: <span className="badge badge-warning">En attente</span>,
  reviewed: <span className="badge badge-info">Évalué</span>,
  accepted: <span className="badge badge-success">Accepté</span>,
  rejected: <span className="badge badge-error">Rejeté</span>,
};

const typeLabel: Record<Report['type'], string> = {
  preliminary: 'Rapport préliminaire',
  midterm: 'Rapport mi-parcours',
  final: 'Rapport final',
};

export default function TeacherReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState<Report | null>(null);
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await getReports();
      setReports(data);
    } catch (err) {
      console.error('Error loading reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluating || !note) return;
    setSaving(true);
    try {
      const updated = await evaluateReport(evaluating.id, parseFloat(note), comment, 'accepted');
      if (updated) {
        setReports((prev) => prev.map((r) => (r.id === evaluating.id ? { ...r, note: updated.note, comment: updated.comment, status: updated.status } : r)));
      }
      setEvaluating(null);
      setNote('');
      setComment('');
    } catch (err) {
      console.error('Error evaluating report:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!evaluating) return;
    setSaving(true);
    try {
      const updated = await evaluateReport(evaluating.id, 0, comment, 'rejected');
      if (updated) {
        setReports((prev) => prev.map((r) => (r.id === evaluating.id ? { ...r, status: updated.status } : r)));
      }
      setEvaluating(null);
    } catch (err) {
      console.error('Error rejecting report:', err);
    } finally {
      setSaving(false);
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
    <div className="flex-1 p-6 lg:p-8 space-y-6 animate-fade-in">
      {evaluating && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-slide-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary-800">Évaluer le rapport</h2>
                <button onClick={() => setEvaluating(null)} className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="mb-5 p-4 bg-neutral-50 rounded-xl">
                <div className="text-sm font-semibold text-primary-800">{evaluating.student_name || 'Étudiant'}</div>
                <div className="text-xs text-neutral-500 mt-0.5">{typeLabel[evaluating.type]}</div>
              </div>
              <form onSubmit={handleEvaluate} className="flex flex-col gap-4">
                <div>
                  <label className="label">Note (/20)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    className="input"
                    placeholder="Ex: 15.5"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label">Commentaires</label>
                  <textarea
                    className="input resize-none"
                    rows={4}
                    placeholder="Vos remarques et suggestions..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors text-sm font-medium disabled:opacity-50"
                  >
                    <XCircle size={16} /> Retourner
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    Valider
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="section-title">Rapports</h1>
        <p className="text-neutral-500 mt-1 text-sm">
          {reports.filter((r) => r.status === 'pending').length} rapport(s) en attente d'évaluation
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="card text-center py-16">
          <FileText size={48} className="text-neutral-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-500 mb-2">Aucun rapport soumis</h3>
          <p className="text-sm text-neutral-400">Les rapports des étudiants apparaîtront ici.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-800 flex items-center justify-center shrink-0">
                    <FileText size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-primary-800">{r.student_name || 'Étudiant'}</h3>
                      {statusBadge[r.status]}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-neutral-400 flex-wrap">
                      <span>{typeLabel[r.type]}</span>
                      <span>•</span>
                      <span>{r.filename}</span>
                      <span>•</span>
                      <span>{new Date(r.submitted_at).toLocaleDateString('fr-FR')}</span>
                      {r.note !== null && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-amber-600 font-medium">
                            <Star size={12} className="fill-amber-400 text-amber-400" />
                            {r.note}/20
                          </span>
                        </>
                      )}
                    </div>
                    {r.comment && (
                      <p className="text-xs text-neutral-500 mt-2 italic">"{r.comment}"</p>
                    )}
                  </div>
                </div>
                {r.status === 'pending' && (
                  <button
                    onClick={() => setEvaluating(r)}
                    className="flex items-center gap-1.5 bg-primary-50 text-primary-800 px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-100 transition-colors shrink-0"
                  >
                    <MessageSquare size={14} />
                    Évaluer
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
