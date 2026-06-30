import { useState } from 'react';
import { Eye, EyeOff, LogIn, ArrowLeft, GraduationCap, BookOpen, Shield } from 'lucide-react';
import { signIn, signUp, getProfile } from '../lib/db';
import type { Page, Role } from '../types';

interface LoginProps {
  onNavigate: (page: Page) => void;
}

const roleConfig = {
  student: {
    label: 'Étudiant',
    icon: <GraduationCap size={20} />,
    color: 'border-blue-200 bg-blue-50 text-blue-700',
    activeColor: 'border-primary-800 bg-primary-800 text-white',
    demo: { email: 'etudiant.demo@isi.rnu.tn', password: 'Demo@ISIKef2024', name: 'Mohamed Ben Ali', department: 'Génie Logiciel', year: '3L' },
  },
  teacher: {
    label: 'Enseignant',
    icon: <BookOpen size={20} />,
    color: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    activeColor: 'border-primary-800 bg-primary-800 text-white',
    demo: { email: 'enseignant.demo@isi.rnu.tn', password: 'Demo@ISIKef2024', name: 'Dr. Sonia Trabelsi', department: 'Génie Logiciel', year: '' },
  },
  admin: {
    label: 'Administrateur',
    icon: <Shield size={20} />,
    color: 'border-purple-200 bg-purple-50 text-purple-700',
    activeColor: 'border-primary-800 bg-primary-800 text-white',
    demo: { email: 'admin.demo@isi.rnu.tn', password: 'Demo@ISIKef2024', name: 'Admin ISI Kef', department: 'Administration', year: '' },
  },
};

export default function Login({ onNavigate }: LoginProps) {
  const [role, setRole] = useState<Role>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur de connexion';
      if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
        setError('Email ou mot de passe incorrect.');
      } else if (msg.includes('Email not confirmed')) {
        setError('Email non confirmé. Vérifiez votre boîte mail.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    const cfg = roleConfig[role];
    setLoading(true);
    try {
      // Try sign in first; if user doesn't exist, create it
      try {
        await signIn(cfg.demo.email, cfg.demo.password);
      } catch {
        // Account doesn't exist yet — create it
        await signUp(cfg.demo.email, cfg.demo.password, {
          name: cfg.demo.name,
          email: cfg.demo.email,
          role,
          department: cfg.demo.department,
          year: cfg.demo.year,
          avatar_url: '',
        });
        await signIn(cfg.demo.email, cfg.demo.password);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur de connexion';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-secondary-300/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 text-white/70 hover:text-white mb-8 text-sm transition-colors"
        >
          <ArrowLeft size={16} />
          Retour à l'accueil
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
          <div className="bg-gradient-to-r from-primary-800 to-primary-700 px-8 py-8 text-center">
            <img
              src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
              alt="ISI Kef"
              className="h-16 w-16 object-contain mx-auto mb-4 rounded-xl bg-white/10 p-1"
            />
            <h1 className="text-xl font-bold text-white">Plateforme PFE/PFA</h1>
            <p className="text-white/70 text-sm mt-1">Institut Supérieur d'Informatique du Kef</p>
          </div>

          <div className="px-8 py-8">
            <div className="mb-7">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                Sélectionner votre rôle
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.entries(roleConfig) as [Role, typeof roleConfig.student][]).map(([r, cfg]) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border-2 transition-all duration-150 text-xs font-semibold ${
                      role === r ? cfg.activeColor : cfg.color
                    }`}
                  >
                    {cfg.icon}
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              <div>
                <label className="label">Adresse email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="votre@isi.rnu.tn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div>
                <label className="label">Mot de passe</label>
                <div className="relative">
                  <input
                    className="input pr-12"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-neutral-300 text-primary-800 focus:ring-primary-800"
                  />
                  <span className="text-sm text-neutral-600">Se souvenir de moi</span>
                </label>
                <button type="button" className="text-sm text-primary-800 hover:text-primary-900 font-medium">
                  Mot de passe oublié ?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center justify-center gap-2 py-3.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn size={18} />
                    Se connecter
                  </>
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-xs text-neutral-400">
                  <span className="bg-white px-3">ou</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="w-full py-3 rounded-xl border-2 border-dashed border-secondary-300 text-sm font-medium text-primary-800 hover:bg-secondary-50 transition-colors disabled:opacity-50"
              >
                Accès démo — {roleConfig[role].label}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">
          &copy; {new Date().getFullYear()} ISI Kef — Tous droits réservés
        </p>
      </div>
    </div>
  );
}
