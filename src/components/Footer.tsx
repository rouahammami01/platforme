import { MapPin, Mail, Phone, ExternalLink } from 'lucide-react';

const quickLinks = ['Accueil', 'À propos', 'Fonctionnalités', 'Départements', 'Contact'];
const socialLinks = [
  { name: 'Facebook', href: '#' },
  { name: 'LinkedIn', href: '#' },
  { name: 'YouTube', href: '#' },
];

export default function Footer() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id.toLowerCase().replace(' ', '-'));
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-primary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="col-span-1 lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <img
                src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
                alt="ISI Kef Logo"
                className="h-12 w-12 object-contain rounded-xl bg-white p-1"
              />
              <div>
                <div className="text-lg font-bold">ISI Kef</div>
                <div className="text-sm text-secondary-300">Institut Supérieur d'Informatique du Kef</div>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed max-w-sm">
              L'Institut Supérieur d'Informatique du Kef est un établissement universitaire tunisien
              dédié à la formation d'ingénieurs et de techniciens supérieurs en informatique.
            </p>
            <div className="flex gap-3 mt-6">
              {socialLinks.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-white/70 text-sm hover:bg-white/20 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  {s.name}
                  <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-secondary-300 uppercase tracking-wider mb-4">Liens rapides</h3>
            <ul className="flex flex-col gap-2">
              {quickLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() => scrollTo(link)}
                    className="text-sm text-white/70 hover:text-white transition-colors text-left"
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-secondary-300 uppercase tracking-wider mb-4">Contact</h3>
            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3 text-sm text-white/70">
                <MapPin size={16} className="text-secondary-300 mt-0.5 shrink-0" />
                <span>Route de Dahmani, 7100 Le Kef, Tunisie</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Mail size={16} className="text-secondary-300 shrink-0" />
                <a href="mailto:contact@isi.rnu.tn" className="hover:text-white transition-colors">
                  contact@isi.rnu.tn
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Phone size={16} className="text-secondary-300 shrink-0" />
                <a href="tel:+21678200000" className="hover:text-white transition-colors">
                  +216 78 200 000
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-white/50">
            &copy; {new Date().getFullYear()} Institut Supérieur d'Informatique du Kef. Tous droits réservés.
          </p>
          <p className="text-sm text-white/50">
            Plateforme de Gestion des PFE/PFA — v2.0
          </p>
        </div>
      </div>
    </footer>
  );
}
