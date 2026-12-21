import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { Clock, CheckCircle2, Star, Heart, BarChart3 } from 'lucide-react';
import SummaryCard from '../components/common/SummaryCard';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import EmptyState from '../components/common/EmptyState';
import { formatDuration } from '../utils/formatters';

const TOOLTIP_STYLE = {
  backgroundColor: '#101827',
  border: '1px solid #334155',
  borderRadius: '0.75rem',
  color: '#F9FAFB',
  fontSize: '0.8rem',
};

export default function StatisticsPage({ stats, loading, error, onRetry, onOpenAddModal }) {
  if (loading && !stats) {
    return <LoadingState label="Calculating viewing statistics..." />;
  }

  const summary = stats?.summary || {
    totalMovies: 0,
    watchedCount: 0,
    favoritesCount: 0,
    averageRating: null,
    totalWatchTimeMinutes: 0,
    completionRate: 0,
  };

  const genreData = stats?.genreDistribution || [];
  const activityData = stats?.viewingActivity || [];
  const ratingData = stats?.ratingDistribution || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Viewing statistics</h1>
        <p className="mt-1 text-sm text-slate-400">
          Insights into your movie genres, watch activity, ratings, and total watch time.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={onRetry} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total watch time"
          value={summary.totalWatchTimeMinutes > 0 ? formatDuration(summary.totalWatchTimeMinutes) : '0m'}
          subtext={`${summary.totalWatchTimeMinutes} minutes watched`}
          icon={Clock}
          accentClass="text-sky-400"
        />
        <SummaryCard
          label="Completion rate"
          value={`${summary.completionRate}%`}
          subtext={`${summary.watchedCount} of ${summary.totalMovies} movies watched`}
          icon={CheckCircle2}
          accentClass="text-emerald-400"
        />
        <SummaryCard
          label="Average rating"
          value={summary.averageRating !== null ? `${summary.averageRating} / 10` : '—'}
          subtext={summary.ratedCount ? `From ${summary.ratedCount} rated titles` : 'Rate movies to see stats'}
          icon={Star}
          accentClass="text-[#FACC15]"
        />
        <SummaryCard
          label="Favorites"
          value={summary.favoritesCount}
          subtext="Marked as favorite"
          icon={Heart}
          accentClass="text-[#E50914]"
        />
      </div>

      {summary.totalMovies === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No statistics available yet"
          description="Add movies and mark titles as watched to unlock genre, activity, and rating charts."
          actionLabel="Add movie"
          onAction={onOpenAddModal}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
            <h2 className="mb-4 text-base font-semibold text-[#F9FAFB]">Genre distribution</h2>
            {genreData.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">No genre data recorded yet.</p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={genreData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="genre" stroke="#94A3B8" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
                    <Bar dataKey="count" name="Total" fill="#E50914" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="watchedCount" name="Watched" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
            <h2 className="mb-4 text-base font-semibold text-[#F9FAFB]">Viewing activity by month</h2>
            {activityData.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-center text-sm text-slate-400">
                Mark movies as Watched to visualize your monthly viewing timeline.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                    <defs>
                      <linearGradient id="watchActivityFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E50914" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#E50914" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Movies watched"
                      stroke="#E50914"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#watchActivityFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 xl:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-[#F9FAFB]">Rating distribution (1–10)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="Movies" fill="#FACC15" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
