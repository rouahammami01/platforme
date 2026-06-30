import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Shield, Users, FileText, Calendar, BarChart3,
  Bell, CheckCircle, BookOpen, Award, GraduationCap, Cpu,
  Database, Code2, Globe, Layers, ChevronDown, Mail, Phone, MapPin, Send
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import type { Page } from '../types';

interface LandingProps {
  onNavigate: (page: Page) => void;
}

const features = [
  {
    icon: <BookOpen size={24} />,
    title: 'Gestion des Sujets',
    desc: 'Proposez, consultez et postulez aux sujets PFE/PFA avec un système de filtrage avancé par domaine et technologie.',
  },
  {
    icon: <Users size={24} />,
    title: 'Suivi Étudiant',
    desc: "Visualisez l'avancement de chaque étudiant avec des tableaux de bord interactifs et des indicateurs de progression en temps réel.",
  },
  {
    icon: <FileText size={24} />,
    title: 'Dépôt de Rapports',
    desc: 'Interface de dépôt sécurisée avec validation automatique du format et horodatage certifié des soumissions.',
  },
  {
    icon: <Calendar size={24} />,
    title: 'Planning Soutenances',
    desc: 'Planification intelligente des soutenances avec gestion des salles, des jurys et des notifications automatiques.',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Statistiques Avancées',
    desc: 'Tableaux de bord analytiques pour les administrateurs avec exportation des données et rapports détaillés.',
  },
  {
    icon: <Bell size={24} />,
    title: 'Notifications',
    desc: "Système d'alertes en temps réel pour les validations, les commentaires, les dates importantes et les modifications de statut.",
  },
  {
    icon: <Shield size={24} />,
    title: 'Sécurité & Accès',
    desc: 'Authentification sécurisée avec gestion des rôles différenciée pour étudiants, enseignants et administrateurs.',
  },
  {
    icon: <Award size={24} />,
    title: 'Évaluation & Notes',
    desc: 'Module complet de notation avec grille de critères, commentaires détaillés et calcul automatique des moyennes.',
  },
];

const departments = [
  { name: 'Génie Logiciel', code: 'GL', icon: <Code2 size={28} />, count: 45, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { name: 'Systèmes d\'Information', code: 'SI', icon: <Database size={28} />, count: 38, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { name: 'Réseaux & Télécoms', code: 'RT', icon: <Globe size={28} />, count: 32, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  { name: 'Intelligence Artificielle', code: 'IA', icon: <Cpu size={28} />, count: 41, color: 'bg-rose-50 text-rose-600 border-rose-100' },
  { name: 'Sécurité Informatique', code: 'SEC', icon: <Shield size={28} />, count: 27, color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { name: 'Architecture Systèmes', code: 'AS', icon: <Layers size={28} />, count: 23, color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
];

const stats = [
  { label: 'Étudiants inscrits', value: '1 240', sub: 'Année 2023-2024' },
  { label: 'Enseignants', value: '86', sub: 'Corps professoral' },
  { label: 'Sujets PFE/PFA', value: '312', sub: 'Propositions actives' },
  { label: 'Taux de réussite', value: '94%', sub: 'Soutenances validées' },
];

function AnimatedCounter({ target, duration = 1500 }: { target: string; duration?: number }) {
  const [display, setDisplay] = useState('0');
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const num = parseInt(target.replace(/\D/g, ''), 10);
          if (isNaN(num)) { setDisplay(target); return; }
          const start = Date.now();
          const tick = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const cur = Math.round(eased * num);
            const formatted = target.includes(' ')
              ? cur.toLocaleString('fr-FR')
              : target.includes('%')
              ? cur + '%'
              : cur.toString();
            setDisplay(formatted);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return <div ref={ref}>{display}</div>;
}

export default function Landing({ onNavigate }: LandingProps) {
  return (
    <div className="min-h-screen bg-white">
      <Navbar onNavigate={onNavigate} />

      {/* Hero */}
      <section id="hero" className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-secondary-300/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-white/80 text-sm mb-8">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Plateforme officielle — ISI Kef
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Plateforme de Gestion des{' '}
              <span className="text-secondary-300">PFE / PFA</span>
            </h1>
            <p className="text-lg text-white/75 leading-relaxed mb-10 max-w-xl">
              Plateforme officielle de l'Institut Supérieur d'Informatique du Kef
              permettant la gestion complète des projets de fin d'études et des
              projets de fin d'année.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate('login')}
                className="flex items-center gap-2 bg-secondary-300 text-primary-900 px-8 py-3.5 rounded-xl font-semibold hover:bg-secondary-400 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Commencer
                <ArrowRight size={18} />
              </button>
              <button
                onClick={() => onNavigate('login')}
                className="flex items-center gap-2 bg-white/10 border border-white/30 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-white/20 transition-all duration-200"
              >
                Se connecter
              </button>
            </div>

            <div className="mt-12 flex flex-wrap gap-8">
              {stats.map((s) => (
                <div key={s.label} className="text-white">
                  <div className="text-3xl font-bold text-secondary-300">
                    <AnimatedCounter target={s.value} />
                  </div>
                  <div className="text-sm text-white/60 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex justify-center animate-fade-in">
            <div className="relative">
              <div className="w-80 h-80 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                <img
                  src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
                  alt="ISI Kef"
                  className="w-56 h-56 object-contain"
                />
              </div>
              {[
                { icon: <GraduationCap size={16} />, label: '1 240 étudiants', pos: '-top-6 -left-6', bg: 'bg-white' },
                { icon: <FileText size={16} />, label: '312 sujets actifs', pos: '-bottom-6 -right-6', bg: 'bg-secondary-300' },
                { icon: <CheckCircle size={16} />, label: '94% de réussite', pos: 'top-1/2 -right-16', bg: 'bg-emerald-400' },
              ].map((badge) => (
                <div
                  key={badge.label}
                  className={`absolute ${badge.pos} ${badge.bg} rounded-xl px-3 py-2 shadow-lg flex items-center gap-2 text-primary-800 text-xs font-semibold whitespace-nowrap`}
                >
                  {badge.icon}
                  {badge.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors animate-bounce"
        >
          <ChevronDown size={32} />
        </button>
      </section>

      {/* About */}
      <section id="about" className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                À propos de la plateforme
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-primary-800 mb-6">
                Une solution digitale pour l'excellence académique
              </h2>
              <p className="text-neutral-600 leading-relaxed mb-6">
                La Plateforme de Gestion des PFE/PFA de l'ISI Kef centralise l'ensemble du
                processus de gestion des projets de fin d'études. De la proposition des sujets
                jusqu'à la soutenance finale, chaque étape est gérée de manière fluide et transparente.
              </p>
              <p className="text-neutral-600 leading-relaxed mb-8">
                Conçue pour répondre aux besoins spécifiques de l'enseignement supérieur tunisien,
                elle offre une interface intuitive adaptée à chaque profil utilisateur : étudiant,
                enseignant et administrateur.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Gestion centralisée', desc: 'Tous les processus en un seul endroit' },
                  { label: 'Interface intuitive', desc: 'Prise en main rapide et sans formation' },
                  { label: 'Accès sécurisé', desc: 'Données protégées et confidentielles' },
                  { label: 'Temps réel', desc: 'Mises à jour et notifications instantanées' },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-emerald-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-primary-800">{item.label}</div>
                      <div className="text-xs text-neutral-500 mt-0.5">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="card text-center py-8">
                  <div className="text-4xl font-bold text-primary-800 mb-2">
                    <AnimatedCounter target={s.value} />
                  </div>
                  <div className="text-sm font-semibold text-neutral-700">{s.label}</div>
                  <div className="text-xs text-neutral-400 mt-1">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              Fonctionnalités
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-800 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-neutral-500">
              Une suite complète d'outils pour gérer efficacement les projets de fin d'études
              de la proposition jusqu'à la validation finale.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="card-hover group p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-800 flex items-center justify-center mb-4 group-hover:bg-primary-800 group-hover:text-white transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-primary-800 mb-2">{f.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              Départements
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-800 mb-4">
              Nos filières d'excellence
            </h2>
            <p className="text-neutral-500">
              L'ISI Kef propose des formations de pointe dans les domaines clés de l'informatique
              et des technologies de l'information.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <div
                key={dept.code}
                className="card-hover p-6 flex items-start gap-4"
              >
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${dept.color}`}>
                  {dept.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{dept.code}</span>
                    <span className="badge badge-info">{dept.count} sujets</span>
                  </div>
                  <h3 className="font-semibold text-primary-800">{dept.name}</h3>
                  <div className="mt-3 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-800 rounded-full transition-all duration-1000"
                      style={{ width: `${(dept.count / 50) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-primary-800 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Prêt à commencer votre projet ?
          </h2>
          <p className="text-lg text-white/70 mb-10">
            Accédez à la plateforme avec vos identifiants universitaires et débutez
            votre parcours PFE/PFA dès aujourd'hui.
          </p>
          <button
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-2 bg-secondary-300 text-primary-900 px-10 py-4 rounded-xl font-semibold text-lg hover:bg-secondary-400 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Accéder à la plateforme
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              Contact
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-800 mb-4">
              Contactez-nous
            </h2>
            <p className="text-neutral-500">
              Une question ? Une difficulté d'accès ? Notre équipe est disponible
              pour vous aider.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="flex flex-col gap-6">
              {[
                { icon: <MapPin size={20} />, label: 'Adresse', value: 'Route de Dahmani, 7100 Le Kef, Tunisie' },
                { icon: <Mail size={20} />, label: 'Email', value: 'contact@isi.rnu.tn' },
                { icon: <Phone size={20} />, label: 'Téléphone', value: '+216 78 200 000' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-800 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-neutral-500 mb-1">{item.label}</div>
                    <div className="text-neutral-800 font-medium">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <form className="card flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Nom complet</label>
                  <input className="input" placeholder="Votre nom" />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" placeholder="votre@email.com" type="email" />
                </div>
              </div>
              <div>
                <label className="label">Sujet</label>
                <input className="input" placeholder="Objet de votre message" />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea className="input resize-none" rows={4} placeholder="Votre message..." />
              </div>
              <button
                type="submit"
                className="btn-primary flex items-center justify-center gap-2"
              >
                <Send size={16} />
                Envoyer le message
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
