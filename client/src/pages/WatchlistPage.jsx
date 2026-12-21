import { useMemo, useState } from 'react';
import { Bookmark } from 'lucide-react';
import MovieGrid from '../components/movies/MovieGrid';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';

const TABS = [
  { key: 'ALL', label: 'All Watchlist' },
  { key: 'PLANNED', label: 'Planned' },
  { key: 'WATCHING', label: 'Currently Watching' },
];

export default function WatchlistPage({
  movies,
  loading,
  error,
  onRetry,
  onOpenAddModal,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [activeTab, setActiveTab] = useState('ALL');

  const watchlistMovies = useMemo(
    () => movies.filter((m) => m.status === 'PLANNED' || m.status === 'WATCHING'),
    [movies]
  );

  const visibleMovies = useMemo(() => {
    if (activeTab === 'ALL') return watchlistMovies;
    return watchlistMovies.filter((m) => m.status === activeTab);
  }, [watchlistMovies, activeTab]);

  if (loading && movies.length === 0) {
    return <LoadingState label="Loading your watchlist..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Watchlist</h1>
          <p className="mt-1 text-sm text-slate-400">
            Movies you plan to watch or are currently watching.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-700 bg-[#243044] p-1">
          {TABS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? watchlistMovies.length
                : watchlistMovies.filter((m) => m.status === tab.key).length;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                  activeTab === tab.key
                    ? 'bg-[#E50914] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={onRetry} />

      {visibleMovies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={activeTab === 'WATCHING' ? 'Nothing currently in progress' : 'Your watchlist is clear'}
          description="Add a movie with status Planned or Watching to track what is up next."
          actionLabel="Add movie"
          onAction={onOpenAddModal}
        />
      ) : (
        <MovieGrid
          movies={visibleMovies}
          onToggleFavorite={onToggleFavorite}
          onQuickStatusChange={onQuickStatusChange}
        />
      )}
    </div>
  );
}
