# Project memory

## Product intent & audience

- Real-time dashboard showcasing a TinyML Edge AI system for industrial predictive maintenance: detects motor/fan faults (imbalance, obstruction) from vibration + temperature sensor data.
- App name (exact, user-mandated): "TinyML Predictive Maintenance Dashboard" — applied in page title, sidebar logo area, and dashboard page heading; keep all occurrences identical.
- Dual audience: technical evaluators/operators plus public portfolio visitors.
- Core screens: dashboard (KPIs, spectrum, anomaly history), devices list, raw sensor readings table, anomaly review (now read-only; resolve/reopen/delete controls removed for public demo).

## Brand personality & voice

- "Mission control" industrial monitoring aesthetic — precise, technical, data-dense.
- Numbers-forward copy; fault names and states treated as first-class domain vocabulary.

## Visual design & UX direction

- Dark-only theme; `dark` class forced on `<html>` at mount (no light-mode toggle). Avoid `@apply dark` — class already present.
- Fonts: Space Grotesk (display/body) + Space Mono (data/monospace values).
- Sidebar nav layout with live fleet-health counters; mobile top bar + bottom nav for responsive behavior.
- Charts via Recharts: frequency-spectrum bars need `Cell` per bar for individual coloring; 24h RMS line; 14-day anomaly history.
- Anomaly scores rendered as bars; states shown as badges; severity labels on events.
- Data-viz per-bar/per-point color emphasis preferred; keep KPI cards compact.

## Decisions, constraints & rationale

- Built on the Vite React template (JSX, Tailwind, lucide-react, `@/` alias per `.bolt/prompt`); no extra UI/icon packages added beyond charting/data libs.
- Backend: Supabase (client + seed: 6 devices, 8,064 readings at 15-min intervals over 14 days, 48 anomalies, incl. critical imbalance on Compressor Unit A-12 and intermittent obstruction on Exhaust Fan F-07). Seed data must not be reset/overwritten.
- Fault injection in seed data gives the spectrum chart state-dependent shapes (imbalance vs. obstruction).
- **Security lockdown (applied for public portfolio use):** RLS enabled on all public tables; anonymous/signed-in users have SELECT only — INSERT/UPDATE/DELETE grants and policies removed. UI mutation actions (resolve, reopen, delete anomaly) removed from the interface. Public read access limited to non-sensitive demonstration data. Never place service-role keys, database passwords, or secret credentials in frontend code; all Supabase config stays in env vars only.
- Anomaly review tabs (open/resolved/all) and other read-only functionality remain intact.
- Production typecheck and build pass; UI not visually verified in-environment.
- Note: request text once referenced a pnpm-workspace stack (Express 5, Drizzle, Orval, Postgres), but the implemented build uses Supabase — treat workspace conventions as unverified for this codebase.

## Open questions & assumptions

- OpenAPI/Orval codegen flow and pnpm workspace scripts may not apply to the current single-app implementation — confirm which stack is authoritative if referenced again.
- Anomaly detection thresholds/state logic are seeded/simulated; real edge-model integration not yet present.
- Admin/authenticated write path: no user-facing auth flow exists; if future maintenance write access is needed, introduce a scoped authenticated role/service flow (secrets via env only) rather than re-granting anonymous writes.
- UI change (mutation controls removed) not visually verified in-environment; verify no orphaned handlers or broken tabs remain.