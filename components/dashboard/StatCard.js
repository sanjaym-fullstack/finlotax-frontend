import { cn } from '@/utils/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-blue-700',
  emerald: 'bg-emerald-50 text-emerald-700',
};

export default function StatCard({ label, value, tone = 'brand', icon, hint }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg text-lg',
            TONES[tone]
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
