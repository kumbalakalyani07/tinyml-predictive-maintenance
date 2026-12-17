import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Filter, ListTree } from 'lucide-react';
import { useReadings } from '@/lib/api';
import { Badge, stateMeta } from '@/components/badges';
import { useDevicesWithStats } from '@/lib/api';
import type { ReadingState } from '@/lib/types';

const stateFilter: (ReadingState | 'all')[] = ['all', 'normal', 'imbalance', 'obstruction'];

export default function Readings() {
  const { data: devices } = useDevicesWithStats();
  const [deviceId, setDeviceId] = useState<string>('all');
  const [hours, setHours] = useState(6);
  const [state, setState] = useState<ReadingState | 'all'>('all');
  const { data: readings, isLoading, isError } = useReadings(deviceId, hours);

  const filtered = useMemo(() => (readings ?? []).filter((r) => state === 'all' || r.state === state), [readings, state]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white">Sensor Readings</h1>
        <p className="mt-1 font-mono text-xs text-slate-500">
          Raw accelerometer, temperature, and RMS vibration telemetry
        </p>
      </header>

      <div className="card mb-6 flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-2">
          <ListTree className="h-4 w-4 text-slate-500" />
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-emerald-500/50"
          >
            <option value="all">All devices</option>
            {devices?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <select
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-emerald-500/50"
        >
          <option value={1}>Last 1h</option>
          <option value={6}>Last 6h</option>
          <option value={24}>Last 24h</option>
          <option value={72}>Last 3d</option>
        </select>

        <div className="flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          {stateFilter.map((s) => (
            <button
              key={s}
              onClick={() => setState(s)}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ring-1 transition ${
                state === s
                  ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
                  : 'text-slate-400 ring-slate-700 hover:text-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <span className="ml-auto font-mono text-[10px] text-slate-500">
          {filtered.length} samples (max 1000)
        </span>
      </div>

      {isLoading ? (
        <div className="flex h-[40vh] items-center justify-center font-mono text-xs text-slate-500">Loading readings…</div>
      ) : isError ? (
        <div className="flex h-[40vh] items-center justify-center font-mono text-xs text-red-400">Failed to load readings</div>
      ) : filtered.length === 0 ? (
        <div className="card flex h-[40vh] flex-col items-center justify-center gap-2">
          <AlertTriangle className="h-8 w-8 text-slate-600" />
          <p className="font-mono text-xs text-slate-500">No readings match the current filters</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Device</th>
                <th className="px-5 py-3">Accel X</th>
                <th className="px-5 py-3">Accel Y</th>
                <th className="px-5 py-3">Accel Z</th>
                <th className="px-5 py-3">Temp</th>
                <th className="px-5 py-3">RMS</th>
                <th className="px-5 py-3">State</th>
                <th className="px-5 py-3">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.slice(0, 200).map((r) => {
                const device = devices?.find((d) => d.id === r.device_id);
                const flagged = r.state !== 'normal';
                return (
                  <tr key={r.id} className={`transition hover:bg-slate-800/30 ${flagged ? 'bg-red-500/[0.03]' : ''}`}>
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-400">
                      {new Date(r.recorded_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-2.5 text-slate-200">{device?.name ?? '—'}</td>
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-300">{r.accel_x.toFixed(3)} g</td>
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-300">{r.accel_y.toFixed(3)} g</td>
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-300">{r.accel_z.toFixed(3)} g</td>
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-300">{r.temperature.toFixed(1)} °C</td>
                    <td className={`px-5 py-2.5 font-mono text-xs ${r.rms_vibration > 4 ? 'text-red-400' : 'text-slate-300'}`}>
                      {r.rms_vibration.toFixed(2)} mm/s
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge cls={stateMeta[r.state].cls}>{stateMeta[r.state].label}</Badge>
                    </td>
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${r.anomaly_score > 0.7 ? 'bg-red-500' : r.anomaly_score > 0.4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(100, r.anomaly_score * 100)}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">{r.anomaly_score.toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
