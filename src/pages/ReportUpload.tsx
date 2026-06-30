import { useState, useRef, useEffect } from 'react';
import { Upload, FileText, CheckCircle, X, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getReports, submitReport } from '../lib/db';
import type { Database } from '../lib/supabase';

type Report = Database['public']['Tables']['reports']['Row'];

const typeLabels: Record<Report['type'], { label: string; desc: string }> = {
  preliminary: { label: 'Rapport préliminaire', desc: 'Présentation initiale du projet' },
  midterm: { label: 'Rapport mi-parcours', desc: 'Avancement et résultats intermédiaires' },
  final: { label: 'Rapport final', desc: 'Version complète et définitive' },
};

export default function ReportUpload() {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [reportType, setReportType] = useState<Report['type']>('final');
  const [comment, setComment] = useState('');
  const [previousReports, setPreviousReports] = useState<Report[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        supabase.from('profiles').select('name').eq('id', data.user.id).maybeSingle()
          .then(({ data: p }) => { if (p) setUserName(p.name); });
        getReports(data.user.id).then((r) => {
          setPreviousReports(r);
          setLoadingHistory(false);
        }).catch(() => setLoadingHistory(false));
      }
    });
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type === 'application/pdf') setFile(f);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleUpload = async () => {
    if (!file || !userId) return;
    setUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 85) { clearInterval(interval); return p; }
        return p + 10;
      });
    }, 100);

    try {
      await submitReport({
        student_id: userId,
        subject_id: null,
        student_name: userName,
        type: reportType,
        filename: file.name,
        size_bytes: file.size,
        status: 'pending',
        note: null,
        comment: '',
      });

      clearInterval(interval);
      setUploadProgress(100);
      await new Promise((r) => setTimeout(r, 400));
      setUploaded(true);

      // Refresh history
      const updated = await getReports(userId);
      setPreviousReports(updated);
    } catch (err) {
      console.error('Error submitting report:', err);
      clearInterval(interval);
    } finally {
      setUploading(false);
    }
  };

  const submittedTypes = new Set(previousReports.map((r) => r.type));

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-8 animate-fade-in max-w-4xl">
      <div>
        <h1 className="section-title">Déposer un rapport</h1>
        <p className="text-neutral-500 mt-1 text-sm">Soumettez votre rapport de projet au format PDF uniquement.</p>
      </div>

      <div className="card">
        <h2 className="text-base font-semibold text-primary-800 mb-4">Type de rapport</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.entries(typeLabels) as [Report['type'], { label: string; desc: string }][]).map(([type, cfg]) => {
            const done = submittedTypes.has(type);
            return (
              <button
                key={type}
                onClick={() => !done && setReportType(type)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  reportType === type && !done ? 'border-primary-800 bg-primary-50' : 'border-neutral-200 hover:border-primary-300'
                } ${done ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-semibold ${reportType === type && !done ? 'text-primary-800' : 'text-neutral-700'}`}>
                    {cfg.label}
                  </span>
                  {done && <CheckCircle size={16} className="text-emerald-500 shrink-0" />}
                </div>
                <p className="text-xs text-neutral-400">{cfg.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {!uploaded ? (
        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-4">Fichier PDF</h2>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
              dragOver ? 'border-primary-800 bg-primary-50' :
              file ? 'border-emerald-400 bg-emerald-50' :
              'border-neutral-200 hover:border-primary-400 hover:bg-neutral-50'
            }`}
          >
            <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
            {file ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FileText size={32} />
                </div>
                <div>
                  <p className="font-semibold text-neutral-800">{file.name}</p>
                  <p className="text-sm text-neutral-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 transition-colors"
                >
                  <X size={14} /> Supprimer
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${dragOver ? 'bg-primary-800 text-white' : 'bg-neutral-100 text-neutral-400'}`}>
                  <Upload size={28} />
                </div>
                <div>
                  <p className="font-semibold text-neutral-700">
                    {dragOver ? 'Relâchez le fichier ici' : 'Glissez-déposez votre PDF ici'}
                  </p>
                  <p className="text-sm text-neutral-400 mt-1">ou cliquez pour parcourir vos fichiers</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <AlertCircle size={12} />
                  Format PDF uniquement — Taille maximale 10 MB
                </div>
              </div>
            )}
          </div>

          {uploading && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-neutral-600 font-medium">Envoi en cours...</span>
                <span className="text-primary-800 font-bold">{uploadProgress}%</span>
              </div>
              <div className="h-3 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-600 to-primary-800 rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          {file && !uploading && (
            <div className="mt-4 flex flex-col gap-3">
              <div>
                <label className="label">Commentaire (optionnel)</label>
                <textarea className="input resize-none" rows={3} placeholder="Ajoutez une note à votre soumission..."
                  value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
              <button onClick={handleUpload} className="btn-primary flex items-center justify-center gap-2">
                <Upload size={16} />
                Soumettre le rapport
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} />
          </div>
          <h3 className="text-xl font-bold text-primary-800 mb-2">Rapport soumis avec succès !</h3>
          <p className="text-neutral-500 mb-6">Votre rapport a été déposé. Votre encadrant recevra une notification.</p>
          <div className="inline-flex items-center gap-2 bg-neutral-50 rounded-xl px-4 py-2 text-sm text-neutral-600">
            <Clock size={14} />
            Soumis le {new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="mt-6">
            <button
              onClick={() => { setUploaded(false); setFile(null); setUploadProgress(0); setComment(''); }}
              className="btn-outline"
            >
              Soumettre un autre rapport
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="text-base font-semibold text-primary-800 mb-4">Historique des soumissions</h2>
        {loadingHistory ? (
          <div className="flex justify-center py-8">
            <Loader2 size={24} className="text-primary-800 animate-spin" />
          </div>
        ) : previousReports.length === 0 ? (
          <p className="text-sm text-neutral-400 text-center py-6">Aucun rapport soumis pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {previousReports.map((r) => (
              <div key={r.id} className="flex items-center gap-4 p-4 bg-neutral-50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-800 flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-neutral-800 truncate">{r.filename}</div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-neutral-400">{typeLabels[r.type].label}</span>
                    <span className="text-xs text-neutral-400">{new Date(r.submitted_at).toLocaleDateString('fr-FR')}</span>
                    {r.note !== null && <span className="badge badge-success text-xs">Note: {r.note}/20</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {r.status === 'accepted' ? (
                    <CheckCircle size={16} className="text-emerald-500" />
                  ) : r.status === 'pending' ? (
                    <Clock size={16} className="text-amber-500" />
                  ) : null}
                  <span className={`badge ${
                    r.status === 'accepted' ? 'badge-success' :
                    r.status === 'pending' ? 'badge-warning' :
                    r.status === 'rejected' ? 'badge-error' : 'badge-info'
                  } text-xs`}>
                    {r.status === 'pending' ? 'En attente' : r.status === 'accepted' ? 'Accepté' : r.status === 'rejected' ? 'Retourné' : 'Évalué'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
