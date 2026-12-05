import {
  BookOpen,
  Compass,
  Cpu,
  Database,
  Gamepad2,
  Home,
  Settings,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/uav';

interface SidebarNavProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  completedCourseCount: number;
  totalCourses: number;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Baş sahypa', icon: Home },
  { id: 'simulator', label: 'Uçuş Simulyatory', icon: Gamepad2 },
  { id: 'academy', label: 'UUA Akademiýasy', icon: BookOpen },
  { id: 'database', label: 'Harby UUA Bazasy', icon: Database },
  { id: 'technology', label: 'Tehnologiýa Kitaphanasy', icon: Cpu },
  { id: 'missions', label: 'Okuw Missiýalary', icon: Compass },
  { id: 'admin', label: 'Admin we Supabase', icon: Settings },
];

export function SidebarNav({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  completedCourseCount,
  totalCourses,
}: SidebarNavProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <span className="font-display font-bold text-base tracking-tight text-slate-900">
          AeroUUA Turkmen
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menýuny ýap"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Esasy nawigasiýa" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                active
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <div className="text-xs font-medium text-slate-600">Okuw ösüşi</div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-slate-900 tabular-nums">
            {completedCourseCount} / {totalCourses} kurs
          </span>
          <span className="text-xs text-teal-700 font-medium tabular-nums">
            {Math.round((completedCourseCount / Math.max(1, totalCourses)) * 100)}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-600 transition-all duration-300"
            style={{ width: `${Math.round((completedCourseCount / Math.max(1, totalCourses)) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
