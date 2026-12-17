import { NavLink, useLocation } from 'react-router-dom';
import { Activity, Cpu, LayoutDashboard, ListTree, ShieldAlert } from 'lucide-react';
import { useDevicesWithStats } from '@/lib/api';
import type { DeviceStatus } from '@/lib/types';

export const statusColor: Record<DeviceStatus, string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
  offline: 'bg-slate-500',
};

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/readings', label: 'Sensor Readings', icon: ListTree },
  { to: '/anomalies', label: 'Anomalies', icon: ShieldAlert },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { data: devices } = useDevicesWithStats();
  const location = useLocation();
  const critical = devices?.filter((d) => d.status === 'critical').length ?? 0;
  const warning = devices?.filter((d) => d.status === 'warning').length ?? 0;
  const openAnomalies = devices?.reduce((sum, d) => sum + d.openAnomalies, 0) ?? 0;

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-20 flex w-60 flex-col border-r border-slate-800/80 bg-[#0d1219] max-lg:hidden">
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <Activity className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="font-display text-xs font-bold leading-tight tracking-wide text-white">TinyML Predictive Maintenance Dashboard</p>
            <p className="font-mono text-[10px] text-slate-500">Edge AI · v2.4</p>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? 'bg-emerald-500/10 font-medium text-emerald-300 ring-1 ring-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                {to === '/anomalies' && openAnomalies > 0 && (
                  <span className="ml-auto rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] text-red-400">
                    {openAnomalies}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">Fleet health</p>
          <div className="space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="pulse-dot rounded-full bg-red-500" />
                Critical
              </span>
              <span className="text-red-400">{critical}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="pulse-dot rounded-full bg-amber-500" />
                Warning
              </span>
              <span className="text-amber-400">{warning}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="pulse-dot rounded-full bg-emerald-500" />
                Healthy
              </span>
              <span className="text-emerald-400">{(devices?.length ?? 0) - critical - warning}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="ml-0 min-h-screen flex-1 lg:ml-60">{children}</main>
    </div>
  );
}
