import { useState, useEffect } from 'react';
import { Star, TrendingUp, Award, FileText, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getGrades } from '../../lib/db';
import type { Database } from '../../lib/supabase';

type Grade = Database['public']['Tables']['grades']['Row'];

const phaseLabels: Record<Grade['phase'], string> = {
  preliminary: 'Rapport préliminaire',
  midterm: 'Rapport mi-parcours',
  final: 'Rapport final',
  defense: 'Soutenance',
};

function Stars({ value, max = 20 }: { value: number; max?: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={16}
          className={i < Math.round((value / max) * 5) ? 'text-amber-400 fill-amber-400' : 'text-neutral-200 fill-neutral-200'}
        />
      ))}
    </div>
  );
}

export default function StudentNotes() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        getGrades(data.user.id)
          .then(setGrades)
          .catch((err) => console.error('Error loading grades:', err))
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 size={32} className="text-primary-800 animate-spin" />
      </div>
    );
  }

  const average = grades.length > 0 ? grades.reduce((a, g) => a + g.note, 0) / grades.length : 0;

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="section-title">Mes Notes</h1>
        <p className="text-neutral-500 mt-1 text-sm">Résultats et évaluations de votre projet PFE/PFA</p>
      </div>

      {grades.length === 0 ? (
        <div className="card text-center py-16">
          <Award size={48} className="text-neutral-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-500 mb-2">Aucune note disponible</h3>
          <p className="text-sm text-neutral-400">Vos notes apparaîtront ici après évaluation de vos rapports.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card bg-gradient-to-br from-primary-800 to-primary-700 text-white">
              <div className="flex items-center gap-3 mb-3">
                <Award size={20} className="text-secondary-300" />
                <span className="text-sm font-medium text-white/70">Moyenne générale</span>
              </div>
              <div className="text-4xl font-bold mb-1">{average.toFixed(1)}</div>
              <div className="text-white/60 text-sm mb-2">/ 20</div>
              <Stars value={average} />
            </div>
            <div className="card">
              <div className="flex items-center gap-3 mb-3">
                <FileText size={20} className="text-blue-600" />
                <span className="text-sm font-medium text-neutral-500">Évaluations</span>
              </div>
              <div className="text-4xl font-bold text-primary-800 mb-1">{grades.length}</div>
              <div className="text-neutral-400 text-sm">note(s) reçue(s)</div>
            </div>
            <div className="card">
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp size={20} className="text-emerald-600" />
                <span className="text-sm font-medium text-neutral-500">Meilleure note</span>
              </div>
              <div className="text-4xl font-bold text-primary-800 mb-1">
                {Math.max(...grades.map((g) => g.note)).toFixed(1)}
              </div>
              <div className="text-neutral-400 text-sm">/ 20</div>
            </div>
          </div>

          <div className="space-y-4">
            {grades.map((grade, i) => (
              <div key={grade.id || i} className="card">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-lg font-semibold text-primary-800">{phaseLabels[grade.phase]}</h2>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-sm text-neutral-400">
                        {new Date(grade.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      {grade.evaluator_name && (
                        <>
                          <span className="text-neutral-300">•</span>
                          <span className="text-sm text-neutral-500">Évalué par {grade.evaluator_name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-3xl font-bold text-primary-800">
                      {grade.note}
                      <span className="text-base text-neutral-400 font-normal">/{grade.max_note}</span>
                    </div>
                    <Stars value={grade.note} max={grade.max_note} />
                  </div>
                </div>

                <div className="h-3 bg-neutral-100 rounded-full overflow-hidden mb-5">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      grade.note >= 14 ? 'bg-emerald-500' : grade.note >= 10 ? 'bg-amber-400' : 'bg-red-400'
                    }`}
                    style={{ width: `${(grade.note / grade.max_note) * 100}%` }}
                  />
                </div>

                {grade.comments && grade.comments.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Commentaires</p>
                    <ul className="space-y-2">
                      {grade.comments.map((c, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-neutral-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-800 mt-2 shrink-0" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
