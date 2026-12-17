import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, MapPin, ShieldAlert, Waves } from 'lucide-react';
import { useDevicesWithStats } from '@/lib/api';
import { Badge, statusMeta } from '@/components/badges';
import type { DeviceStatus } from '@/lib/types';

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Devices() {
  const { data: devices, isLoading, isError } = useDevicesWithStats();

  if (isLoading)
    return <div className="flex h-[50vh] items-center justify-center font-mono text-xs text-slate-500">Loading devices…</div>;
  if (isError)
    return <div className="flex h-[50vh] items-center justify-center font-mono text-xs text-red-400">Failed to load devices</div>;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-bold text-white">Monitored Devices</h1>
        <p className="mt-1 font-mono text-xs text-slate-500">
          {devices?.length ?? 0} endpoints reporting · TinyML v2.4 firmware
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {devices?.map((d, i) => {
          const meta = statusMeta[d.status as DeviceStatus] ?? statusMeta.offline;
          return (
            <div key={d.id} className="card animate-fade-up p-5 transition hover:border-slate-700" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800/80 ring-1 ring-slate-700">
                    <Cpu className="h-5 w-5 text-slate-300" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-white">{d.name}</p>
                    <p className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                      <MapPin className="h-3 w-3" /> {d.location}
                    </p>
                  </div>
                </div>
                <Badge cls={meta.cls}>{meta.label}</Badge>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="rounded-lg bg-slate-800/50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">RMS</p>
                  <p className="mt-0.5 text-white">
                    {d.latestReading ? `${d.latestReading.rms_vibration.toFixed(2)} mm/s` : '—'}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-800/50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Temp</p>
                  <p className="mt-0.5 text-white">{d.latestReading ? `${d.latestReading.temperature.toFixed(1)} °C` : '—'}</p>
                </div>
                <div className="rounded-lg bg-slate-800/50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Last sample</p>
                  <p className="mt-0.5 text-white">{d.latestReading ? timeAgo(d.latestReading.recorded_at) : '—'}</p>
                </div>
                <div className="rounded-lg bg-slate-800/50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Open alerts</p>
                  <p className={`mt-0.5 flex items-center gap-1 ${d.openAnomalies > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {d.openAnomalies > 0 && <ShieldAlert className="h-3 w-3" />}
                    {d.openAnomalies}
                  </p>
                </div>
              </div>

              <Link
                to={`/readings?device=${d.id}`}
                className="mt-5 flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2 font-mono text-xs text-slate-400 transition hover:border-emerald-500/40 hover:text-emerald-400"
              >
                Inspect readings <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
