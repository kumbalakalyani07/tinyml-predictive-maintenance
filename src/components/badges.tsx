import type { DeviceStatus, ReadingState, Severity } from '@/lib/types';

export const statusMeta: Record<DeviceStatus, { label: string; cls: string; dot: string }> = {
  healthy: { label: 'Healthy', cls: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30', dot: 'bg-emerald-500' },
  warning: { label: 'Warning', cls: 'bg-amber-500/10 text-amber-400 ring-amber-500/30', dot: 'bg-amber-500' },
  critical: { label: 'Critical', cls: 'bg-red-500/10 text-red-400 ring-red-500/30', dot: 'bg-red-500' },
  offline: { label: 'Offline', cls: 'bg-slate-500/10 text-slate-400 ring-slate-500/30', dot: 'bg-slate-500' },
};

export const stateMeta: Record<ReadingState, { label: string; cls: string }> = {
  normal: { label: 'Normal', cls: 'bg-slate-500/10 text-slate-300 ring-slate-600/50' },
  imbalance: { label: 'Imbalance', cls: 'bg-red-500/10 text-red-400 ring-red-500/30' },
  obstruction: { label: 'Obstruction', cls: 'bg-amber-500/10 text-amber-400 ring-amber-500/30' },
};

export const severityMeta: Record<Severity, { cls: string }> = {
  low: { cls: 'bg-slate-500/10 text-slate-300 ring-slate-600/50' },
  medium: { cls: 'bg-amber-500/10 text-amber-400 ring-amber-500/30' },
  high: { cls: 'bg-red-500/10 text-red-400 ring-red-500/30' },
};

export function Badge({ children, cls }: { children: React.ReactNode; cls: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ring-1 ${cls}`}
    >
      {children}
    </span>
  );
}
