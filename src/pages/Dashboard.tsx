import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  ServerCrash,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAnomalies, useDevicesWithStats, useLatestReading, useReadings, useResolveAnomaly } from '@/lib/api';
import { Badge, severityMeta, stateMeta, statusMeta } from '@/components/badges';
import { READING_WINDOW_MS } from '@/lib/api';
import type { SensorReading } from '@/lib/types';

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function SpectrumTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 font-mono text-xs shadow-xl">
      <p className="text-slate-400">{label} Hz</p>
      <p className="text-emerald-400">{payload[0].value.toFixed(1)} mm/s</p>
    </div>
  );
}

function HistoryTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 font-mono text-xs shadow-xl">
      <p className="text-slate-400">{label}</p>
      <p className="text-red-400">{payload[0].value} events</p>
    </div>
  );
}

// Synthetic frequency spectrum simulating the edge FFT output for a reading's state.
function buildSpectrum(reading: SensorReading | undefined) {
  const bins = [5, 10, 15, 25, 35, 50, 75, 100];
  const base = [0.4, 0.7, 0.5, 0.3, 0.2, 0.1, 0.05, 0.02];
  const state = reading?.state ?? 'normal';
  const rms = reading?.rms_vibration ?? 1.2;
  const boost = state === 'imbalance' ? [2, 6, 3, 1, 0.4, 0.2, 0.1, 0.05] : state === 'obstruction' ? [1, 1, 4, 5, 2.5, 0.8, 0.3, 0.1] : [0, 0, 0, 0, 0, 0, 0, 0];
  return bins.map((hz, i) => ({
    hz,
    amp: Math.round((base[i] * rms * 0.8 + boost[i] * (rms / 8)) * 100) / 100,
  }));
}

export default function Dashboard() {
  const { data: devices, isLoading: devicesLoading } = useDevicesWithStats();
  const { data: latest } = useLatestReading(devices?.[0]?.id ?? null);
  const focusDeviceId = devices?.[0]?.id ?? null;
  const { data: focusHistory } = useReadings(focusDeviceId, 24);
  const { data: recentAnomalies, isLoading: anomaliesLoading } = useAnomalies(false);
  const { data: allAnomalies } = useAnomalies('all');
  const resolveAnomaly = useResolveAnomaly();

  const spectrum = useMemo(() => buildSpectrum(latest ?? undefined), [latest]);

  const history14d = useMemo(() => {
    if (!allAnomalies) return [];
    const days: { day: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      days.push({
        day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: allAnomalies.filter(
          (a) => new Date(a.detected_at) >= d && new Date(a.detected_at) < next,
        ).length,
      });
    }
    return days;
  }, [allAnomalies]);

  const avgRms =
    devices?.length && devices[0].latestReading
      ? devices.reduce((s, d) => s + (d.latestReading?.rms_vibration ?? 0), 0) / devices.length
      : 0;
  const avgTemp =
    devices?.length && devices[0].latestReading
      ? devices.reduce((s, d) => s + (d.latestReading?.temperature ?? 0), 0) / devices.length
      : 0;

  const kpis = [
    { label: 'Active Devices', value: devices?.length ?? '—', icon: Cpu, sub: `${devices?.filter((d) => d.status === 'healthy').length ?? 0} healthy` },
    { label: 'Open Anomalies', value: recentAnomalies?.length ?? '—', icon: AlertTriangle, sub: 'unresolved events' },
    { label: 'Avg Vibration', value: `${avgRms.toFixed(2)}`, unit: 'mm/s', icon: Waves, sub: 'fleet RMS (6h)' },
    { label: 'Avg Temperature', value: `${avgTemp.toFixed(1)}`, unit: '°C', icon: Thermometer, sub: 'fleet mean (6h)' },
  ];

  const focusName = devices?.find((d) => d.id === focusDeviceId)?.name ?? 'Device';

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">TinyML Predictive Maintenance Dashboard</h1>
          <p className="mt-1 font-mono text-xs text-slate-500">
            Mission control · fleet overview · live edge telemetry
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 ring-1 ring-emerald-500/30">
          <span className="pulse-dot rounded-full bg-emerald-500" />
          <span className="font-mono text-xs text-emerald-400">EDGE LINK ACTIVE</span>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, sub }, i) => (
          <div key={label} className="card animate-fade-up p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">{label}</p>
              <Icon className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-white">{value}</p>
            <p className="mt-1 font-mono text-[10px] text-slate-500">{sub}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="card animate-fade-up p-6 xl:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Vibration Frequency Spectrum</h2>
              <p className="font-mono text-[10px] text-slate-500">
                {focusName} · latest reading · synthetic edge FFT
              </p>
            </div>
            <Gauge className="h-4 w-4 text-emerald-400" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={spectrum} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="hz" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} unit="" />
              <YAxis tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<SpectrumTooltip />} cursor={{ fill: 'rgba(16,185,129,0.06)' }} />
              <Bar dataKey="amp" radius={[4, 4, 0, 0]}>
                {spectrum.map((entry, i) => (
                  <Cell key={i} fill={i < 3 ? '#34d399' : i < 6 ? '#10b981' : '#047857'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card animate-fade-up p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">Anomaly History · 14 Days</h2>
            <ServerCrash className="h-4 w-4 text-slate-500" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={history14d} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<HistoryTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} dot={{ r: 3, fill: '#ef4444' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="card animate-fade-up p-6 xl:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">Recent Anomalies</h2>
            <Link to="/anomalies" className="flex items-center gap-1 font-mono text-xs text-emerald-400 hover:text-emerald-300">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {anomaliesLoading ? (
            <p className="py-8 text-center font-mono text-xs text-slate-500">Loading events…</p>
          ) : (recentAnomalies?.length ?? 0) === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="font-mono text-xs text-slate-500">No open anomalies — all clear</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/80">
              {recentAnomalies!.slice(0, 6).map((a) => {
                const device = devices?.find((d) => d.id === a.device_id);
                return (
                  <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                    <AlertTriangle className={`h-4 w-4 shrink-0 ${a.severity === 'high' ? 'text-red-400' : 'text-amber-400'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-white">
                        {stateMeta[a.type].label} · <span className="text-slate-400">{device?.name ?? 'Unknown device'}</span>
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">
                        score {a.score.toFixed(2)} · {timeAgo(a.detected_at)}
                      </p>
                    </div>
                    <Badge cls={severityMeta[a.severity].cls}>{a.severity}</Badge>
                    <button
                      onClick={() => resolveAnomaly.mutate({ id: a.id, resolved: true })}
                      disabled={resolveAnomaly.isPending}
                      className="rounded-md bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/20 disabled:opacity-50"
                    >
                      RESOLVE
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card animate-fade-up p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">Device Status</h2>
            <Link to="/devices" className="flex items-center gap-1 font-mono text-xs text-emerald-400 hover:text-emerald-300">
              All devices <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-3">
            {devices?.map((d) => {
              const meta = statusMeta[d.status];
              return (
                <li key={d.id} className="flex items-center gap-3">
                  <span className={`pulse-dot rounded-full ${meta.dot}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{d.name}</p>
                    <p className="font-mono text-[10px] text-slate-500">{d.location}</p>
                  </div>
                  {d.latestReading && (
                    <span className="font-mono text-[10px] text-slate-400">
                      {d.latestReading.rms_vibration.toFixed(1)} mm/s
                    </span>
                  )}
                  <Badge cls={meta.cls}>{meta.label}</Badge>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {focusHistory && focusHistory.length > 1 && (
        <section className="card animate-fade-up mt-6 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Live Telemetry · {focusName}</h2>
              <p className="font-mono text-[10px] text-slate-500">RMS vibration over the last 24h (most recent 1000 samples)</p>
            </div>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={[...focusHistory].reverse().map((r) => ({
                t: new Date(r.recorded_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                rms: r.rms_vibration,
              }))}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="t" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} interval={80} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 12 }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Line type="monotone" dataKey="rms" stroke="#34d399" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
    </div>
  );
}
