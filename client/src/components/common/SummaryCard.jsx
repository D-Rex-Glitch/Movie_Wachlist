export default function SummaryCard({ label, value, subtext, icon: Icon, accentClass = 'text-slate-300' }) {
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 shadow-sm transition hover:border-slate-600">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#F9FAFB]">{value}</p>
          {subtext && <p className="mt-1 text-xs text-slate-400">{subtext}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl bg-[#101827]/70 p-2.5 ${accentClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
