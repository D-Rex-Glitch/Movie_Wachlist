import { Search, RotateCcw } from 'lucide-react';
import { STATUS_OPTIONS } from '../../utils/formatters';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  genres = [],
  years = [],
  hideStatus = false,
}) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.genre) ||
    Boolean(filters.year) ||
    Boolean(filters.status) ||
    Boolean(filters.minRating);

  return (
    <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <label htmlFor="movie-search" className="sr-only">
            Search movies by title
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="movie-search"
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by title..."
            className="w-full rounded-xl border border-slate-600/80 bg-[#101827] py-2 pl-9 pr-3 text-sm text-[#F9FAFB] placeholder-slate-400 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          />
        </div>

        <div>
          <label htmlFor="filter-genre" className="sr-only">
            Filter by genre
          </label>
          <select
            id="filter-genre"
            value={filters.genre}
            onChange={(e) => onChange({ ...filters, genre: e.target.value })}
            className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="sr-only">
            Filter by release year
          </label>
          <select
            id="filter-year"
            value={filters.year}
            onChange={(e) => onChange({ ...filters, year: e.target.value })}
            className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            <option value="">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {!hideStatus && (
          <div>
            <label htmlFor="filter-status" className="sr-only">
              Filter by watch status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => onChange({ ...filters, status: e.target.value })}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor="filter-rating" className="sr-only">
              Filter by minimum rating
            </label>
            <select
              id="filter-rating"
              value={filters.minRating}
              onChange={(e) => onChange({ ...filters, minRating: e.target.value })}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
            >
              <option value="">Any rating</option>
              {[10, 9, 8, 7, 6, 5].map((num) => (
                <option key={num} value={num}>
                  {num === 10 ? '10 / 10' : `${num}+ Stars`}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset filters"
              className="inline-flex items-center justify-center rounded-xl border border-slate-600 bg-[#101827] px-3 py-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
