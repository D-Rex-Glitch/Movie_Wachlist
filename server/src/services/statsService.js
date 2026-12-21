const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Calculates collection summary metrics, genre distribution,
 * viewing activity timeline, rating breakdown, and watch time.
 */
export function calculateStatistics(movies) {
  const totalMovies = movies.length;
  let plannedCount = 0;
  let watchingCount = 0;
  let watchedCount = 0;
  let favoritesCount = 0;
  let totalWatchTimeMinutes = 0;

  let ratingSum = 0;
  let ratedCount = 0;

  const genreMap = new Map();
  const activityMap = new Map();
  const ratingCounts = Array.from({ length: 10 }, (_, idx) => ({
    rating: idx + 1,
    label: `${idx + 1}`,
    count: 0,
  }));

  for (const movie of movies) {
    if (movie.status === 'PLANNED') plannedCount += 1;
    else if (movie.status === 'WATCHING') watchingCount += 1;
    else if (movie.status === 'WATCHED') watchedCount += 1;

    if (movie.isFavorite) favoritesCount += 1;

    if (movie.status === 'WATCHED' && typeof movie.duration === 'number') {
      totalWatchTimeMinutes += movie.duration;
    }

    if (typeof movie.rating === 'number' && movie.rating >= 1 && movie.rating <= 10) {
      ratingSum += movie.rating;
      ratedCount += 1;
      const bucket = ratingCounts[Math.round(movie.rating) - 1];
      if (bucket) bucket.count += 1;
    }

    const genreKey = movie.genre && movie.genre.trim() ? movie.genre.trim() : 'Uncategorized';
    const currentGenre = genreMap.get(genreKey) || { genre: genreKey, count: 0, watchedCount: 0 };
    currentGenre.count += 1;
    if (movie.status === 'WATCHED') currentGenre.watchedCount += 1;
    genreMap.set(genreKey, currentGenre);

    if (movie.status === 'WATCHED' && movie.watchedDate) {
      const parsed = new Date(movie.watchedDate);
      if (!Number.isNaN(parsed.getTime())) {
        const year = parsed.getUTCFullYear();
        const monthIndex = parsed.getUTCMonth();
        const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
        const label = `${MONTH_NAMES[monthIndex]} ${year}`;
        const currentMonth = activityMap.get(key) || {
          month: key,
          label,
          count: 0,
          watchTimeMinutes: 0,
        };
        currentMonth.count += 1;
        currentMonth.watchTimeMinutes += typeof movie.duration === 'number' ? movie.duration : 0;
        activityMap.set(key, currentMonth);
      }
    }
  }

  const watchlistCount = plannedCount + watchingCount;
  const averageRating = ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : null;
  const completionRate = totalMovies > 0 ? Math.round((watchedCount / totalMovies) * 100) : 0;

  const genreDistribution = Array.from(genreMap.values()).sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre));
  const viewingActivity = Array.from(activityMap.values()).sort((a, b) => a.month.localeCompare(b.month));

  return {
    summary: {
      totalMovies,
      plannedCount,
      watchingCount,
      watchedCount,
      watchlistCount,
      favoritesCount,
      ratedCount,
      averageRating,
      totalWatchTimeMinutes,
      completionRate,
    },
    statusDistribution: [
      { status: 'PLANNED', label: 'Planned', count: plannedCount },
      { status: 'WATCHING', label: 'Watching', count: watchingCount },
      { status: 'WATCHED', label: 'Watched', count: watchedCount },
    ],
    genreDistribution,
    viewingActivity,
    ratingDistribution: ratingCounts,
  };
}
