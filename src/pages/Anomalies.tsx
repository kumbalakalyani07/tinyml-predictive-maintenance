import { useState } from 'react';
import { Check, RotateCcw, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { useAnomalies, useDevicesWithStats, useDismissAnomaly, useResolveAnomaly } from '@/lib/api';
import { Badge, severityMeta, stateMeta } from '@/components/badges';

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Anomalies() {
  const [tab, setTab] = useState<'open' | 'resolved' | 'all'>('open');
  const { data: devices } = useDevicesWithStats();
  const { data: anomalies, isLoading, isError } = useAnomalies(tab === 'open' ? false : tab === 'resolved' ? true : 'all');
  const resolveAnomaly = useResolveAnomaly();
  const dismissAnomaly = useDismissAnomaly();

  const tabs = [
    { key: 'open' as const, label: 'Open', icon: ShieldAlert },
    { key: 'resolved' as const, label: 'Resolved', icon: ShieldCheck },
    { key: 'all' as const, label: 'All', icon: null },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Anomaly Events</h1>
          <p className="mt-1 font-mono text-xs text-slate-500">Fault detections from the TinyML edge classifier</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs transition ${
                tab === key ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {label}
            </button>
          ))}
        </div>
      </header>

      {isLoading ? (
        <div className="flex h-[40vh] items-center justify-center font-mono text-xs text-slate-500">Loading events…</div>
      ) : isError ? (
        <div className="flex h-[40vh] items-center justify-center font-mono text-xs text-red-400">Failed to load anomaly events</div>
      ) : (anomalies?.length ?? 0) === 0 ? (
        <div className="card flex h-[40vh] flex-col items-center justify-center gap-3">
          {tab === 'open' ? (
            <>
              <ShieldCheck className="h-10 w-10 text-emerald-500" />
              <p className="font-mono text-xs text-slate-400">All anomalies resolved — fleet nominal</p>
            </>
          ) : (
            <>
              <ShieldAlert className="h-10 w-10 text-slate-600" />
              <p className="font-mono text-xs text-slate-500">No events in this view</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {anomalies!.map((a, i) => {
            const device = devices?.find((d) => d.id === a.device_id);
            return (
              <div
                key={a.id}
                className={`card animate-fade-up flex flex-wrap items-center gap-4 p-4 ${a.resolved ? 'opacity-60' : ''}`}
                style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${
                    a.severity === 'high'
                      ? 'bg-red-500/10 ring-red-500/30'
                      : 'bg-amber-500/10 ring-amber-500/30'
                  }`}
                >
                  <ShieldAlert className={`h-5 w-5 ${a.severity === 'high' ? 'text-red-400' : 'text-amber-400'}`} />
                </div>

                <div className="min-w-[180px] flex-1">
                  <p className="text-sm font-medium text-white">
                    {stateMeta[a.type].label} detected · {device?.name ?? 'Unknown device'}
                  </p>
                  <p className="font-mono text-[10px] text-slate-500">
                    {new Date(a.detected_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {' · '}
                    {timeAgo(a.detected_at)}
                    {a.resolved_at && ` · resolved ${timeAgo(a.resolved_at)}`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge cls={severityMeta[a.severity].cls}>{a.severity}</Badge>
                  <div className="hidden sm:block">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Score</p>
                    <p className="font-mono text-xs text-slate-200">{a.score.toFixed(2)}</p>
                  </div>
                  {a.resolved ? (
                    <button
                      onClick={() => resolveAnomaly.mutate({ id: a.id, resolved: false })}
                      disabled={resolveAnomaly.isPending}
                      title="Reopen"
                      className="flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 font-mono text-[10px] text-slate-400 transition hover:border-slate-500 hover:text-slate-200 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3 w-3" /> REOPEN
                    </button>
                  ) : (
                    <button
                      onClick={() => resolveAnomaly.mutate({ id: a.id, resolved: true })}
                      disabled={resolveAnomaly.isPending}
                      className="flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2.5 py-1.5 font-mono text-[10px] text-emerald-300 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500/25 disabled:opacity-50"
                    >
                      <Check className="h-3 w-3" /> RESOLVE
                    </button>
                  )}
                  <button
                    onClick={() => dismissAnomaly.mutate(a.id)}
                    disabled={dismissAnomaly.isPending}
                    title="Delete event"
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
