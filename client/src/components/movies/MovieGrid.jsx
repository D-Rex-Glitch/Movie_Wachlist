import MovieCard from './MovieCard';

export default function MovieGrid({
  movies,
  onToggleFavorite,
  onQuickStatusChange,
  showWatchedDate = false,
}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onToggleFavorite={onToggleFavorite}
          onQuickStatusChange={onQuickStatusChange}
          showWatchedDate={showWatchedDate}
        />
      ))}
    </div>
  );
}
