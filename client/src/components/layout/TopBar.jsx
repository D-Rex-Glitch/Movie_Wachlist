import { Menu, Plus } from 'lucide-react';

export default function TopBar({ onOpenSidebar, onOpenAddModal }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/90 bg-[#101827]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-700 bg-[#243044] p-2 text-slate-200 transition hover:bg-slate-700 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-semibold tracking-wide text-slate-300 lg:hidden">
          MOVIE WATCHLIST
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-[#E50914] focus:ring-offset-2 focus:ring-offset-[#101827]"
      >
        <Plus className="h-4 w-4" />
        <span>Add movie</span>
      </button>
    </header>
  );
}
