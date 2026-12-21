import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import MovieGrid from '../components/movies/MovieGrid';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';

export default function FavoritesPage({
  movies,
  loading,
  error,
  onRetry,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const favoriteMovies = useMemo(() => movies.filter((m) => m.isFavorite), [movies]);

  if (loading && movies.length === 0) {
    return <LoadingState label="Loading favorites..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Favorites</h1>
        <p className="mt-1 text-sm text-slate-400">
          Movies you have marked as all-time favorites ({favoriteMovies.length}).
        </p>
      </div>

      <ErrorBanner message={error} onRetry={onRetry} />

      {favoriteMovies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or details page to pin your favorites here."
        />
      ) : (
        <MovieGrid
          movies={favoriteMovies}
          onToggleFavorite={onToggleFavorite}
          onQuickStatusChange={onQuickStatusChange}
          showWatchedDate
        />
      )}
    </div>
  );
}
