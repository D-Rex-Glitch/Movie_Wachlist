import { useEffect, useState } from 'react';
import { X, Star, Heart } from 'lucide-react';
import { COMMON_GENRES, STATUS_OPTIONS, toDateInputValue } from '../../utils/formatters';
import { extractErrorMessage } from '../../api/moviesApi';

const EMPTY_FORM = {
  title: '',
  releaseYear: '',
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
  watchedDate: '',
};

export default function MovieFormModal({ isOpen, initialMovie = null, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialMovie);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialMovie) {
      setForm({
        title: initialMovie.title || '',
        releaseYear: initialMovie.releaseYear ?? '',
        genre: initialMovie.genre || '',
        duration: initialMovie.duration ?? '',
        director: initialMovie.director || '',
        posterUrl: initialMovie.posterUrl || '',
        description: initialMovie.description || '',
        status: initialMovie.status || 'PLANNED',
        rating: initialMovie.rating ?? '',
        review: initialMovie.review || '',
        isFavorite: Boolean(initialMovie.isFavorite),
        watchedDate: toDateInputValue(initialMovie.watchedDate),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, initialMovie]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Movie title is required.');
      return;
    }

    if (form.rating !== '' && (Number(form.rating) < 1 || Number(form.rating) > 10)) {
      setError('Rating must be between 1 and 10.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear === '' ? null : Number(form.releaseYear),
      genre: form.genre.trim(),
      duration: form.duration === '' ? null : Number(form.duration),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: form.isFavorite,
    };

    if (form.status === 'WATCHED' && form.watchedDate) {
      payload.watchedDate = new Date(`${form.watchedDate}T12:00:00.000Z`).toISOString();
    } else if (form.status !== 'WATCHED') {
      payload.watchedDate = null;
    }

    try {
      setSubmitting(true);
      await onSave(payload, initialMovie?.id);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#243044] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
          <h2 id="movie-modal-title" className="text-xl font-bold text-[#F9FAFB]">
            {isEditing ? 'Edit movie' : 'Add new movie'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-700 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-950/50 px-4 py-2.5 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="movie-title" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Title <span className="text-[#E50914]">*</span>
              </label>
              <input
                id="movie-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Inception"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label htmlFor="movie-genre" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Genre
              </label>
              <input
                id="movie-genre"
                list="genre-suggestions"
                type="text"
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                placeholder="e.g. Sci-Fi"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
              <datalist id="genre-suggestions">
                {COMMON_GENRES.map((genre) => (
                  <option key={genre} value={genre} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="movie-year" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Release Year
              </label>
              <input
                id="movie-year"
                type="number"
                min="1888"
                max={new Date().getFullYear() + 5}
                value={form.releaseYear}
                onChange={(e) => setForm({ ...form, releaseYear: e.target.value })}
                placeholder="e.g. 2024"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label htmlFor="movie-duration" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Duration (minutes)
              </label>
              <input
                id="movie-duration"
                type="number"
                min="1"
                max="2000"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 148"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label htmlFor="movie-director" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Director
              </label>
              <input
                id="movie-director"
                type="text"
                value={form.director}
                onChange={(e) => setForm({ ...form, director: e.target.value })}
                placeholder="e.g. Christopher Nolan"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="movie-poster" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Poster URL (optional)
              </label>
              <input
                id="movie-poster"
                type="url"
                value={form.posterUrl}
                onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                placeholder="https://example.com/poster.jpg"
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label htmlFor="movie-status" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Watch Status
              </label>
              <select
                id="movie-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="movie-rating" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Personal Rating (1–10)
              </label>
              <div className="relative">
                <Star className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FACC15]" />
                <select
                  id="movie-rating"
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                  className="w-full rounded-xl border border-slate-600 bg-[#101827] py-2.5 pl-9 pr-3 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                >
                  <option value="">Not rated</option>
                  {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((score) => (
                    <option key={score} value={score}>
                      {score} / 10
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {form.status === 'WATCHED' && (
              <div className="sm:col-span-2">
                <label htmlFor="movie-watched-date" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                  Date Watched (defaults to today if left blank)
                </label>
                <input
                  id="movie-watched-date"
                  type="date"
                  value={form.watchedDate}
                  onChange={(e) => setForm({ ...form, watchedDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="movie-description" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Description / Summary
              </label>
              <textarea
                id="movie-description"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief synopsis of the movie..."
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="movie-review" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-300">
                Personal Review
              </label>
              <textarea
                id="movie-review"
                rows={3}
                value={form.review}
                onChange={(e) => setForm({ ...form, review: e.target.value })}
                placeholder="Write your thoughts and review..."
                className="w-full rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700 bg-[#101827]/70 px-3.5 py-2.5 text-sm text-slate-200 transition hover:border-slate-500">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-500 bg-slate-800 text-[#E50914] focus:ring-[#E50914]"
                />
                <Heart className={`h-4 w-4 ${form.isFavorite ? 'fill-[#E50914] text-[#E50914]' : 'text-slate-400'}`} />
                <span>Mark as favorite movie</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-700/80 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700/60 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
