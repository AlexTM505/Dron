import { Menu } from 'lucide-react';
import type { NavSection } from '../types/uav';

interface TopBarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({ activeSection, onSelect, onOpenMobileMenu }: TopBarProps) {
  const quickLinks: { id: NavSection; label: string }[] = [
    { id: 'home', label: 'Baş sahypa' },
    { id: 'academy', label: 'Akademiýa' },
    { id: 'database', label: 'UUA Bazasy' },
    { id: 'technology', label: 'Tehnologiýa' },
    { id: 'missions', label: 'Missiýalar' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Nawigasiýany aç"
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onSelect('home')}
          className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 whitespace-nowrap truncate"
        >
          <span className="sm:hidden">AeroUUA</span>
          <span className="hidden sm:inline">UUA Tehnologiýa Platformasy</span>
        </button>
      </div>

      <nav aria-label="Ýokarky çalt baglanyşyklar" className="hidden md:flex items-center gap-6">
        {quickLinks.map((link) => {
          const active = activeSection === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onSelect(link.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                active
                  ? 'text-emerald-700 border-emerald-700'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0">
        <button
          type="button"
          onClick={() => onSelect('simulator')}
          className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <span className="sm:hidden">Simulyator</span>
          <span className="hidden sm:inline">Simulyatory Başlat</span>
        </button>
      </div>
    </header>
  );
}
