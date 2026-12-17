import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Activity, Cpu, LayoutDashboard, ListTree, ShieldAlert } from 'lucide-react';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Devices from '@/pages/Devices';
import Readings from '@/pages/Readings';
import Anomalies from '@/pages/Anomalies';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchInterval: 60_000, retry: 1 },
  },
});

const mobileNav = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/readings', label: 'Readings', icon: ListTree },
  { to: '/anomalies', label: 'Anomalies', icon: ShieldAlert },
];

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/devices" element={<Devices />} />
            <Route path="/readings" element={<Readings />} />
            <Route path="/anomalies" element={<Anomalies />} />
          </Routes>
        </Layout>
        <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-800 bg-[#0d1219]/95 backdrop-blur lg:hidden">
          {mobileNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 py-2.5 font-mono text-[9px] uppercase tracking-wider transition ${
                  isActive ? 'text-emerald-400' : 'text-slate-500'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
