export const STATUS_OPTIONS = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'WATCHING', label: 'Watching' },
  { value: 'WATCHED', label: 'Watched' },
];

export const COMMON_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

export function formatDuration(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return '—';
  const total = Number(minutes);
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function toDateInputValue(isoString) {
  if (!isoString) return '';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}

const POSTER_PALETTES = [
  'from-slate-800 via-blue-950 to-slate-900',
  'from-rose-950 via-slate-900 to-zinc-900',
  'from-emerald-950 via-slate-900 to-teal-950',
  'from-indigo-950 via-slate-900 to-purple-950',
  'from-amber-950 via-slate-900 to-stone-900',
];

export function getPosterGradient(seedText = '') {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return POSTER_PALETTES[hash % POSTER_PALETTES.length];
}
