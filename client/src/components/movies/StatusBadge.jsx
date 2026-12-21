const STATUS_STYLES = {
  PLANNED: {
    label: 'Planned',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  WATCHING: {
    label: 'Watching',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  WATCHED: {
    label: 'Watched',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.PLANNED;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
