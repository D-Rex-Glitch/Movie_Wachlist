import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Heart,
  Play,
  Star,
  Trash2,
  User,
  Check,
} from 'lucide-react';
import {
  fetchMovieById,
  updateMovie,
  deleteMovie,
  extractErrorMessage,
} from '../api/moviesApi';
import StatusBadge from '../components/movies/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  STATUS_OPTIONS,
  formatDate,
  formatDuration,
  getPosterGradient,
  toDateInputValue,
} from '../utils/formatters';

export default function MovieDetailsPage({ onOpenEditModal, onDataChanged, refreshVersion }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const [ratingInput, setRatingInput] = useState('');
  const [reviewInput, setReviewInput] = useState('');
  const [watchedDateInput, setWatchedDateInput] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadMovie = async () => {
    try {
      setLoading(true);
      setError('');
      setImgError(false);
      const data = await fetchMovieById(id);
      setMovie(data);
      setRatingInput(data.rating ?? '');
      setReviewInput(data.review || '');
      setWatchedDateInput(toDateInputValue(data.watchedDate));
    } catch (err) {
      setError(extractErrorMessage(err));
      setMovie(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovie();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, refreshVersion]);

  const handleStatusChange = async (nextStatus) => {
    if (!movie || movie.status === nextStatus) return;
    try {
      setError('');
      const updated = await updateMovie(movie.id, { status: nextStatus });
      setMovie(updated);
      setWatchedDateInput(toDateInputValue(updated.watchedDate));
      onDataChanged();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleToggleFavorite = async () => {
    if (!movie) return;
    try {
      setError('');
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovie(updated);
      onDataChanged();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleSaveRatingAndReview = async (e) => {
    e.preventDefault();
    if (!movie) return;
    try {
      setSavingReview(true);
      setError('');
      setSaveNotice('');

      const payload = {
        rating: ratingInput === '' ? null : Number(ratingInput),
        review: reviewInput.trim(),
      };
      if (movie.status === 'WATCHED' && watchedDateInput) {
        payload.watchedDate = new Date(`${watchedDateInput}T12:00:00.000Z`).toISOString();
      }

      const updated = await updateMovie(movie.id, payload);
      setMovie(updated);
      setSaveNotice('Saved rating & review');
      onDataChanged();
      setTimeout(() => setSaveNotice(''), 2500);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingReview(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!movie) return;
    try {
      setDeleting(true);
      await deleteMovie(movie.id);
      onDataChanged();
      navigate('/movies');
    } catch (err) {
      setError(extractErrorMessage(err));
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading movie details..." />;
  }

  if (!movie) {
    return (
      <div className="space-y-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all movies
        </Link>
        <ErrorBanner message={error || 'Movie record not found.'} onRetry={loadMovie} />
      </div>
    );
  }

  const showImage = Boolean(movie.posterUrl) && !imgError;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to collection
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenEditModal(movie)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-[#243044] px-3.5 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
          >
            <Edit3 className="h-4 w-4" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-sm font-medium text-red-300 transition hover:bg-red-900/50 hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadMovie} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#243044] shadow-md">
          <div className="aspect-[3/4] w-full bg-slate-900">
            {showImage ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${getPosterGradient(
                  movie.title
                )} p-6 text-center`}
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white">
                  <Play className="ml-1 h-7 w-7" />
                </div>
                <p className="text-lg font-bold text-white">{movie.title}</p>
                {movie.genre && <p className="mt-1 text-sm text-slate-300">{movie.genre}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={movie.status} />
                  {movie.genre && (
                    <span className="rounded-full border border-slate-600 bg-[#101827]/70 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                      {movie.genre}
                    </span>
                  )}
                </div>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl">
                  {movie.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                  movie.isFavorite
                    ? 'border-[#E50914] bg-[#E50914]/15 text-[#E50914]'
                    : 'border-slate-600 bg-[#101827]/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`} />
                {movie.isFavorite ? 'Favorited' : 'Favorite'}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-300">
              {movie.releaseYear && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {movie.releaseYear}
                </span>
              )}
              {movie.duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {formatDuration(movie.duration)} ({movie.duration} min)
                </span>
              )}
              {movie.director && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4 text-slate-400" />
                  Directed by {movie.director}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {movie.description || 'No synopsis added yet.'}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-700/80 pt-4 text-xs text-slate-400 sm:grid-cols-2">
              <div>
                Added to collection:{' '}
                <span className="font-medium text-slate-200">{formatDate(movie.addedDate)}</span>
              </div>
              <div>
                Watched date:{' '}
                <span className="font-medium text-slate-200">{formatDate(movie.watchedDate)}</span>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-700/80 pt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Watch Status
              </p>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleStatusChange(opt.value)}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                      movie.status === opt.value
                        ? 'bg-[#E50914] text-white shadow-sm'
                        : 'border border-slate-600 bg-[#101827] text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveRatingAndReview}
            className="rounded-2xl border border-slate-700/60 bg-[#243044] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#F9FAFB]">Rating &amp; Personal Review</h2>
              {saveNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <Check className="h-4 w-4" />
                  {saveNotice}
                </span>
              )}
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                Personal Rating (1–10)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const selected = Number(ratingInput) === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRatingInput(selected ? '' : num)}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold transition ${
                        selected
                          ? 'border-[#FACC15] bg-[#FACC15] text-[#101827]'
                          : 'border-slate-600 bg-[#101827] text-slate-300 hover:border-[#FACC15]/60 hover:text-[#FACC15]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
                {ratingInput !== '' && (
                  <button
                    type="button"
                    onClick={() => setRatingInput('')}
                    className="ml-2 text-xs text-slate-400 underline hover:text-slate-200"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {movie.status === 'WATCHED' && (
              <div className="mt-4 max-w-xs">
                <label
                  htmlFor="details-watched-date"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
                >
                  Completion Date
                </label>
                <input
                  id="details-watched-date"
                  type="date"
                  value={watchedDateInput}
                  onChange={(e) => setWatchedDateInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
                />
              </div>
            )}

            <div className="mt-4">
              <label
                htmlFor="details-review"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                Your Review
              </label>
              <textarea
                id="details-review"
                rows={4}
                value={reviewInput}
                onChange={(e) => setReviewInput(e.target.value)}
                placeholder="Write what you loved, standout performances, or memorable scenes..."
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm text-slate-300">
                <Star className="h-4 w-4 fill-[#FACC15] text-[#FACC15]" />
                <span>{ratingInput ? `${ratingInput} / 10` : 'Unrated'}</span>
              </div>
              <button
                type="submit"
                disabled={savingReview}
                className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {savingReview ? 'Saving...' : 'Save rating & review'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete movie"
        message={`Are you sure you want to remove "${movie.title}" from your collection? This action cannot be undone.`}
        confirmLabel="Delete movie"
        isBusy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
