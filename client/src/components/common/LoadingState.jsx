import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading movies...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-700/50 bg-[#243044]/40 p-8 text-slate-300">
      <Loader2 className="h-8 w-8 animate-spin text-[#E50914]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
