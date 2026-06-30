import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { Page } from '../types';

interface NavbarProps {
  onNavigate: (page: Page) => void;
}

const navLinks = [
  { label: 'Accueil', id: 'hero' },
  { label: 'À propos', id: 'about' },
  { label: 'Fonctionnalités', id: 'features' },
  { label: 'Départements', id: 'departments' },
  { label: 'Contact', id: 'contact' },
];

export default function Navbar({ onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-card border-b border-neutral-100' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <button
          onClick={() => scrollTo('hero')}
          className="flex items-center gap-3 focus:outline-none"
        >
          <img
            src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
            alt="ISI Kef Logo"
            className="h-10 w-10 object-contain rounded-lg"
          />
          <div className="hidden sm:block">
            <div className={`text-sm font-bold leading-tight transition-colors ${scrolled ? 'text-primary-800' : 'text-white'}`}>
              ISI Kef
            </div>
            <div className={`text-xs leading-tight transition-colors ${scrolled ? 'text-neutral-500' : 'text-white/80'}`}>
              Institut Supérieur d'Informatique
            </div>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                scrolled
                  ? 'text-neutral-600 hover:text-primary-800 hover:bg-neutral-50'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('login')}
            className={`hidden md:inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              scrolled
                ? 'bg-primary-800 text-white hover:bg-primary-900 shadow-sm hover:shadow-card'
                : 'bg-white text-primary-800 hover:bg-secondary-100 shadow-sm'
            }`}
          >
            Connexion
          </button>
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${
              scrolled ? 'text-primary-800 hover:bg-neutral-100' : 'text-white hover:bg-white/10'
            }`}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-neutral-100 shadow-card-hover animate-fade-in">
          <div className="px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="text-left px-4 py-3 rounded-xl text-sm font-medium text-neutral-700 hover:text-primary-800 hover:bg-neutral-50 transition-colors"
              >
                {link.label}
              </button>
            ))}
            <div className="border-t border-neutral-100 mt-2 pt-2">
              <button
                onClick={() => { setMenuOpen(false); onNavigate('login'); }}
                className="w-full btn-primary text-center"
              >
                Connexion
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
