import { useEffect, useMemo, useState } from 'react';
import { fetchMovies, extractErrorMessage } from '../api/moviesApi';
import FilterBar from '../components/movies/FilterBar';
import MovieGrid from '../components/movies/MovieGrid';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';

const INITIAL_FILTERS = {
  search: '',
  genre: '',
  year: '',
  status: '',
  minRating: '',
};

export default function AllMoviesPage({
  allMovies,
  refreshVersion,
  onOpenAddModal,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { genres, years } = useMemo(() => {
    const genreSet = new Set();
    const yearSet = new Set();
    for (const m of allMovies) {
      if (m.genre && m.genre.trim()) genreSet.add(m.genre.trim());
      if (m.releaseYear) yearSet.add(m.releaseYear);
    }
    return {
      genres: Array.from(genreSet).sort((a, b) => a.localeCompare(b)),
      years: Array.from(yearSet).sort((a, b) => b - a),
    };
  }, [allMovies]);

  const loadFiltered = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies(filters);
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFiltered();
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, refreshVersion]);

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">All movies</h1>
        <p className="mt-1 text-sm text-slate-400">
          Search and filter across your entire collection ({movies.length}{' '}
          {movies.length === 1 ? 'title' : 'titles'}).
        </p>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        genres={genres}
        years={years}
      />

      <ErrorBanner message={error} onRetry={loadFiltered} />

      {loading ? (
        <LoadingState label="Filtering movies..." />
      ) : movies.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No matching movies' : 'No movies in your collection'}
          description={
            hasFilters
              ? 'Try clearing or adjusting your search and filter options.'
              : 'Click "Add movie" to start building your personal movie database.'
          }
          actionLabel={hasFilters ? undefined : 'Add movie'}
          onAction={hasFilters ? undefined : onOpenAddModal}
        />
      ) : (
        <MovieGrid
          movies={movies}
          onToggleFavorite={onToggleFavorite}
          onQuickStatusChange={onQuickStatusChange}
        />
      )}
    </div>
  );
}
