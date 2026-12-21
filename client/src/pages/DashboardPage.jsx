import { Link } from 'react-router-dom';
import { Film, CheckCircle2, Bookmark, Star, ArrowRight } from 'lucide-react';
import SummaryCard from '../components/common/SummaryCard';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';
import MovieGrid from '../components/movies/MovieGrid';

export default function DashboardPage({
  movies,
  stats,
  loading,
  error,
  onRetry,
  onOpenAddModal,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  if (loading && movies.length === 0) {
    return <LoadingState label="Loading your dashboard..." />;
  }

  const summary = stats?.summary || {
    totalMovies: movies.length,
    watchedCount: movies.filter((m) => m.status === 'WATCHED').length,
    watchlistCount: movies.filter((m) => m.status !== 'WATCHED').length,
    averageRating: null,
  };

  const recentMovies = movies.slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl">
            Your movie collection
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track upcoming films, log watch dates, and capture your personal reviews.
          </p>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={onRetry} />

      <section aria-label="Collection summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total movies"
          value={summary.totalMovies}
          subtext="In your personal library"
          icon={Film}
          accentClass="text-slate-200"
        />
        <SummaryCard
          label="Watched"
          value={summary.watchedCount}
          subtext={`${summary.completionRate ?? 0}% of collection`}
          icon={CheckCircle2}
          accentClass="text-emerald-400"
        />
        <SummaryCard
          label="Watchlist"
          value={summary.watchlistCount}
          subtext="Planned & currently watching"
          icon={Bookmark}
          accentClass="text-sky-400"
        />
        <SummaryCard
          label="Average rating"
          value={summary.averageRating !== null ? `${summary.averageRating} / 10` : '—'}
          subtext={summary.ratedCount ? `Across ${summary.ratedCount} rated films` : 'No ratings yet'}
          icon={Star}
          accentClass="text-[#FACC15]"
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F9FAFB]">Recently added</h2>
          {movies.length > 0 && (
            <Link
              to="/movies"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-[#E50914]"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {recentMovies.length === 0 ? (
          <EmptyState
            title="Your watchlist is empty"
            description="Add movies you want to watch, track what you're currently watching, and rate your favorites."
            actionLabel="Add your first movie"
            onAction={onOpenAddModal}
          />
        ) : (
          <MovieGrid
            movies={recentMovies}
            onToggleFavorite={onToggleFavorite}
            onQuickStatusChange={onQuickStatusChange}
          />
        )}
      </section>
    </div>
  );
}
