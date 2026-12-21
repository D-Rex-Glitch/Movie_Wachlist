import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import MovieFormModal from './components/movies/MovieFormModal';
import DashboardPage from './pages/DashboardPage';
import AllMoviesPage from './pages/AllMoviesPage';
import WatchlistPage from './pages/WatchlistPage';
import WatchedPage from './pages/WatchedPage';
import FavoritesPage from './pages/FavoritesPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import StatisticsPage from './pages/StatisticsPage';
import {
  fetchMovies,
  fetchStatistics,
  createMovie,
  updateMovie,
  extractErrorMessage,
} from './api/moviesApi';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [movies, setMovies] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);

  const loadAppData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [moviesData, statsData] = await Promise.all([
        fetchMovies(),
        fetchStatistics(),
      ]);
      setMovies(moviesData);
      setStats(statsData);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppData();
  }, [loadAppData, refreshVersion]);

  const bumpRefresh = () => setRefreshVersion((prev) => prev + 1);

  const handleOpenAddModal = () => {
    setEditingMovie(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (movie) => {
    setEditingMovie(movie);
    setModalOpen(true);
  };

  const handleSaveMovie = async (payload, movieId) => {
    if (movieId) {
      await updateMovie(movieId, payload);
    } else {
      await createMovie(payload);
    }
    bumpRefresh();
  };

  const handleToggleFavorite = async (movie) => {
    try {
      setError('');
      await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      bumpRefresh();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleQuickStatusChange = async (movie, nextStatus) => {
    try {
      setError('');
      await updateMovie(movie.id, { status: nextStatus });
      bumpRefresh();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#101827] text-[#F9FAFB]">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            onOpenSidebar={() => setSidebarOpen(true)}
            onOpenAddModal={handleOpenAddModal}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    movies={movies}
                    stats={stats}
                    loading={loading}
                    error={error}
                    onRetry={loadAppData}
                    onOpenAddModal={handleOpenAddModal}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                }
              />
              <Route
                path="/movies"
                element={
                  <AllMoviesPage
                    allMovies={movies}
                    refreshVersion={refreshVersion}
                    onOpenAddModal={handleOpenAddModal}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                }
              />
              <Route
                path="/watchlist"
                element={
                  <WatchlistPage
                    movies={movies}
                    loading={loading}
                    error={error}
                    onRetry={loadAppData}
                    onOpenAddModal={handleOpenAddModal}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                }
              />
              <Route
                path="/watched"
                element={
                  <WatchedPage
                    movies={movies}
                    loading={loading}
                    error={error}
                    onRetry={loadAppData}
                    onOpenAddModal={handleOpenAddModal}
                    onToggleFavorite={handleToggleFavorite}
                  />
                }
              />
              <Route
                path="/favorites"
                element={
                  <FavoritesPage
                    movies={movies}
                    loading={loading}
                    error={error}
                    onRetry={loadAppData}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                }
              />
              <Route
                path="/movies/:id"
                element={
                  <MovieDetailsPage
                    onOpenEditModal={handleOpenEditModal}
                    onDataChanged={bumpRefresh}
                    refreshVersion={refreshVersion}
                  />
                }
              />
              <Route
                path="/statistics"
                element={
                  <StatisticsPage
                    stats={stats}
                    loading={loading}
                    error={error}
                    onRetry={loadAppData}
                    onOpenAddModal={handleOpenAddModal}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        <MovieFormModal
          isOpen={modalOpen}
          initialMovie={editingMovie}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveMovie}
        />
      </div>
    </BrowserRouter>
  );
}
