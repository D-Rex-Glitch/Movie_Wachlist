import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  Bookmark,
  CheckCircle2,
  Heart,
  BarChart3,
  Clapperboard,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0d1421] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 text-sm font-extrabold tracking-wider text-[#F9FAFB]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] text-white shadow-sm">
              <Clapperboard className="h-4 w-4" />
            </span>
            <span>MOVIE WATCHLIST</span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#E50914]/15 text-[#E50914] ring-1 ring-[#E50914]/30'
                    : 'text-slate-300 hover:bg-[#243044]/60 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/80 p-4 text-xs text-slate-500">
          Personal Collection &amp; Reviews
        </div>
      </aside>
    </>
  );
}
