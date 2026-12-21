export const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

function isBlank(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function validateOptionalUrl(value) {
  if (isBlank(value)) return { valid: true, value: '' };
  if (typeof value !== 'string') return { valid: false };
  const trimmed = value.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false };
    }
    return { valid: true, value: trimmed };
  } catch {
    return { valid: false };
  }
}

function validateOptionalDate(value) {
  if (isBlank(value)) return { valid: true, value: null };
  if (typeof value !== 'string') return { valid: false };
  const trimmed = value.trim();
  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) return { valid: false };
  return { valid: true, value: new Date(timestamp).toISOString() };
}

/**
 * Validates and normalizes movie create or update payloads.
 */
export function validateMoviePayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { errors: ['Request body must be a JSON object'], data: null };
  }

  const errors = [];
  const data = {};
  const maxYear = new Date().getFullYear() + 5;

  // title
  if (!isUpdate || Object.hasOwn(payload, 'title')) {
    if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string');
    } else if (payload.title.trim().length > 200) {
      errors.push('Title must be 200 characters or fewer');
    } else {
      data.title = payload.title.trim();
    }
  }

  // releaseYear
  if (!isUpdate || Object.hasOwn(payload, 'releaseYear')) {
    if (isBlank(payload.releaseYear)) {
      data.releaseYear = null;
    } else {
      const year = Number(payload.releaseYear);
      if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
        errors.push(`Release year must be an integer between 1888 and ${maxYear}`);
      } else {
        data.releaseYear = year;
      }
    }
  }

  // genre
  if (!isUpdate || Object.hasOwn(payload, 'genre')) {
    if (isBlank(payload.genre)) {
      data.genre = '';
    } else if (typeof payload.genre !== 'string') {
      errors.push('Genre must be a string');
    } else {
      data.genre = payload.genre.trim();
    }
  }

  // duration (minutes, optional)
  if (!isUpdate || Object.hasOwn(payload, 'duration')) {
    if (isBlank(payload.duration)) {
      data.duration = null;
    } else {
      const duration = Number(payload.duration);
      if (!Number.isInteger(duration) || duration <= 0 || duration > 2000) {
        errors.push('Duration must be a positive integer (minutes, up to 2000)');
      } else {
        data.duration = duration;
      }
    }
  }

  // director (optional)
  if (!isUpdate || Object.hasOwn(payload, 'director')) {
    if (isBlank(payload.director)) {
      data.director = '';
    } else if (typeof payload.director !== 'string') {
      errors.push('Director must be a string');
    } else {
      data.director = payload.director.trim();
    }
  }

  // posterUrl (optional)
  if (!isUpdate || Object.hasOwn(payload, 'posterUrl')) {
    const urlCheck = validateOptionalUrl(payload.posterUrl);
    if (!urlCheck.valid) {
      errors.push('Poster URL must be a valid http:// or https:// URL');
    } else {
      data.posterUrl = urlCheck.value;
    }
  }

  // description (optional)
  if (!isUpdate || Object.hasOwn(payload, 'description')) {
    if (isBlank(payload.description)) {
      data.description = '';
    } else if (typeof payload.description !== 'string') {
      errors.push('Description must be a string');
    } else {
      data.description = payload.description.trim();
    }
  }

  // status
  if (!isUpdate || Object.hasOwn(payload, 'status')) {
    if (payload.status === undefined && !isUpdate) {
      data.status = 'PLANNED';
    } else if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
    } else {
      data.status = payload.status;
    }
  }

  // rating (optional, 1-10)
  if (!isUpdate || Object.hasOwn(payload, 'rating')) {
    if (isBlank(payload.rating)) {
      data.rating = null;
    } else {
      const rating = Number(payload.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
        errors.push('Rating must be an integer between 1 and 10');
      } else {
        data.rating = rating;
      }
    }
  }

  // review (optional)
  if (!isUpdate || Object.hasOwn(payload, 'review')) {
    if (isBlank(payload.review)) {
      data.review = '';
    } else if (typeof payload.review !== 'string') {
      errors.push('Review must be a string');
    } else {
      data.review = payload.review.trim();
    }
  }

  // isFavorite
  if (!isUpdate || Object.hasOwn(payload, 'isFavorite')) {
    if (payload.isFavorite === undefined && !isUpdate) {
      data.isFavorite = false;
    } else if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean');
    } else {
      data.isFavorite = payload.isFavorite;
    }
  }

  // watchedDate
  if (Object.hasOwn(payload, 'watchedDate')) {
    const dateCheck = validateOptionalDate(payload.watchedDate);
    if (!dateCheck.valid) {
      errors.push('watchedDate must be a valid date string or null');
    } else {
      data.watchedDate = dateCheck.value;
    }
  }

  return { errors, data };
}
