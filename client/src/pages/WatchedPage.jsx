import { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import MovieGrid from '../components/movies/MovieGrid';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';

export default function WatchedPage({
  movies,
  loading,
  error,
  onRetry,
  onOpenAddModal,
  onToggleFavorite,
}) {
  const watchedMovies = useMemo(
    () =>
      movies
        .filter((m) => m.status === 'WATCHED')
        .sort((a, b) => Date.parse(b.watchedDate || b.addedDate) - Date.parse(a.watchedDate || a.addedDate)),
    [movies]
  );

  if (loading && movies.length === 0) {
    return <LoadingState label="Loading watched history..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Watched history</h1>
        <p className="mt-1 text-sm text-slate-400">
          Completed films, completion dates, and your personal ratings ({watchedMovies.length}).
        </p>
      </div>

      <ErrorBanner message={error} onRetry={onRetry} />

      {watchedMovies.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Mark a movie as Watched to record its completion date, rating, and personal review."
          actionLabel="Add movie"
          onAction={onOpenAddModal}
        />
      ) : (
        <MovieGrid
          movies={watchedMovies}
          onToggleFavorite={onToggleFavorite}
          showWatchedDate
        />
      )}
    </div>
  );
}
