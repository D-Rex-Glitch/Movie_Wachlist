import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.details && Array.isArray(error.response.data.details) && error.response.data.details.length > 0) {
    return error.response.data.details.join('. ');
  }
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Make sure the backend server is running.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the backend server. Please verify the API server is running.';
  }
  return error?.message || fallback;
}

export async function fetchMovies(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );
  const { data } = await apiClient.get('/movies', { params: cleanParams });
  return data;
}

export async function fetchMovieById(id) {
  const { data } = await apiClient.get(`/movies/${id}`);
  return data;
}

export async function createMovie(payload) {
  const { data } = await apiClient.post('/movies', payload);
  return data;
}

export async function updateMovie(id, payload) {
  const { data } = await apiClient.put(`/movies/${id}`, payload);
  return data;
}

export async function deleteMovie(id) {
  const { data } = await apiClient.delete(`/movies/${id}`);
  return data;
}

export async function fetchStatistics() {
  const { data } = await apiClient.get('/statistics');
  return data;
}
