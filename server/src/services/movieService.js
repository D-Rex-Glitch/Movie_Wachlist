import crypto from 'node:crypto';
import { VALID_STATUSES } from '../validators/movieValidator.js';

export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/**
 * Business logic for movie CRUD, filtering, and watch-status lifecycle.
 */
export function createMovieService(store) {
  return {
    async listMovies(query = {}) {
      const movies = await store.readAll();
      const { search, genre, year, status, rating, minRating, isFavorite } = query;

      const normalizedSearch = typeof search === 'string' ? search.trim().toLowerCase() : '';
      const normalizedGenre = typeof genre === 'string' ? genre.trim().toLowerCase() : '';

      if (status && !VALID_STATUSES.includes(status)) {
        throw new HttpError(400, `Invalid status filter. Expected one of: ${VALID_STATUSES.join(', ')}`);
      }

      const parsedYear = year !== undefined && year !== '' ? Number(year) : null;
      if (parsedYear !== null && !Number.isInteger(parsedYear)) {
        throw new HttpError(400, 'Invalid year filter');
      }

      const parsedRating = rating !== undefined && rating !== '' ? Number(rating) : null;
      if (parsedRating !== null && (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 10)) {
        throw new HttpError(400, 'Invalid rating filter (must be 1-10)');
      }

      const parsedMinRating = minRating !== undefined && minRating !== '' ? Number(minRating) : null;
      if (parsedMinRating !== null && (!Number.isInteger(parsedMinRating) || parsedMinRating < 1 || parsedMinRating > 10)) {
        throw new HttpError(400, 'Invalid minRating filter (must be 1-10)');
      }

      const filtered = movies.filter((movie) => {
        if (normalizedSearch && !movie.title.toLowerCase().includes(normalizedSearch)) {
          return false;
        }
        if (normalizedGenre && (movie.genre || '').toLowerCase() !== normalizedGenre) {
          return false;
        }
        if (parsedYear !== null && movie.releaseYear !== parsedYear) {
          return false;
        }
        if (status && movie.status !== status) {
          return false;
        }
        if (parsedRating !== null && movie.rating !== parsedRating) {
          return false;
        }
        if (parsedMinRating !== null && (movie.rating === null || movie.rating < parsedMinRating)) {
          return false;
        }
        if (isFavorite === 'true' && !movie.isFavorite) {
          return false;
        }
        if (isFavorite === 'false' && movie.isFavorite) {
          return false;
        }
        return true;
      });

      // Default newest added first
      return filtered.sort((a, b) => Date.parse(b.addedDate) - Date.parse(a.addedDate));
    },

    async getMovieById(id) {
      const movies = await store.readAll();
      const movie = movies.find((item) => item.id === id);
      if (!movie) {
        throw new HttpError(404, `Movie with id "${id}" not found`);
      }
      return movie;
    },

    async createMovie(validatedData) {
      const nowIso = new Date().toISOString();
      const status = validatedData.status || 'PLANNED';
      const watchedDate =
        status === 'WATCHED'
          ? validatedData.watchedDate || nowIso
          : null;

      const newMovie = {
        id: crypto.randomUUID(),
        title: validatedData.title,
        releaseYear: validatedData.releaseYear ?? null,
        genre: validatedData.genre ?? '',
        duration: validatedData.duration ?? null,
        director: validatedData.director ?? '',
        posterUrl: validatedData.posterUrl ?? '',
        description: validatedData.description ?? '',
        status,
        rating: validatedData.rating ?? null,
        review: validatedData.review ?? '',
        isFavorite: Boolean(validatedData.isFavorite),
        addedDate: nowIso,
        watchedDate,
      };

      return store.mutate((movies) => ({
        movies: [newMovie, ...movies],
        result: newMovie,
      }));
    },

    async updateMovie(id, validatedPatch) {
      return store.mutate((movies) => {
        const index = movies.findIndex((item) => item.id === id);
        if (index === -1) {
          throw new HttpError(404, `Movie with id "${id}" not found`);
        }

        const existing = movies[index];
        const nextStatus = validatedPatch.status ?? existing.status;

        let nextWatchedDate = existing.watchedDate;
        if (Object.hasOwn(validatedPatch, 'watchedDate')) {
          nextWatchedDate = validatedPatch.watchedDate;
        } else if (nextStatus === 'WATCHED' && existing.status !== 'WATCHED' && !existing.watchedDate) {
          nextWatchedDate = new Date().toISOString();
        } else if (nextStatus !== 'WATCHED' && existing.status === 'WATCHED') {
          nextWatchedDate = null;
        }

        const updated = {
          ...existing,
          ...validatedPatch,
          status: nextStatus,
          watchedDate: nextWatchedDate,
        };

        const nextMovies = [...movies];
        nextMovies[index] = updated;
        return { movies: nextMovies, result: updated };
      });
    },

    async deleteMovie(id) {
      return store.mutate((movies) => {
        const index = movies.findIndex((item) => item.id === id);
        if (index === -1) {
          throw new HttpError(404, `Movie with id "${id}" not found`);
        }
        const removed = movies[index];
        const nextMovies = movies.filter((item) => item.id !== id);
        return { movies: nextMovies, result: removed };
      });
    },
  };
}
