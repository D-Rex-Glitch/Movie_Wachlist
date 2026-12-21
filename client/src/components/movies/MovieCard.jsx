import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Star, Clock, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatDuration, getPosterGradient } from '../../utils/formatters';

export default function MovieCard({
  movie,
  onToggleFavorite,
  onQuickStatusChange,
  showWatchedDate = false,
}) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(movie.posterUrl) && !imgError;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-[#243044] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-500/80 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
        <Link to={`/movies/${movie.id}`} className="block h-full w-full">
          {showImage ? (
            <img
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${getPosterGradient(
                movie.title
              )} p-4 text-center`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition group-hover:scale-110">
                <Play className="ml-0.5 h-5 w-5" />
              </div>
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#243044] via-[#243044]/40 to-transparent" />

        <div className="absolute left-3 top-3">
          <StatusBadge status={movie.status} />
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(movie);
            }}
            aria-label={movie.isFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
            className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur-md transition ${
              movie.isFavorite
                ? 'bg-[#E50914] text-white shadow-md'
                : 'bg-black/50 text-slate-200 hover:bg-black/75 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/movies/${movie.id}`}
            className="line-clamp-1 text-base font-semibold text-[#F9FAFB] transition hover:text-[#E50914]"
          >
            {movie.title}
          </Link>

          {movie.rating !== null && movie.rating !== undefined && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#101827]/80 px-2 py-0.5 text-xs font-semibold text-[#FACC15]">
              <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" />
              {movie.rating}/10
            </span>
          )}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
          {movie.genre && <span className="font-medium text-slate-300">{movie.genre}</span>}
          {movie.releaseYear && <span>{movie.releaseYear}</span>}
          {movie.duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDuration(movie.duration)}
            </span>
          )}
        </div>

        {showWatchedDate && movie.watchedDate && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
            <Calendar className="h-3.5 w-3.5" />
            <span>Watched {formatDate(movie.watchedDate)}</span>
          </div>
        )}

        {movie.review && showWatchedDate && (
          <p className="mt-2 line-clamp-2 text-xs italic text-slate-300">
            &ldquo;{movie.review}&rdquo;
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <Link
            to={`/movies/${movie.id}`}
            className="text-xs font-medium text-slate-300 underline-offset-4 transition hover:text-white hover:underline"
          >
            View details
          </Link>

          {onQuickStatusChange && movie.status !== 'WATCHED' && (
            <button
              type="button"
              onClick={() =>
                onQuickStatusChange(
                  movie,
                  movie.status === 'PLANNED' ? 'WATCHING' : 'WATCHED'
                )
              }
              className="rounded-lg border border-slate-600 bg-[#101827]/70 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-[#E50914] hover:bg-[#E50914]/15 hover:text-white"
            >
              {movie.status === 'PLANNED' ? 'Start watching' : 'Mark watched'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
