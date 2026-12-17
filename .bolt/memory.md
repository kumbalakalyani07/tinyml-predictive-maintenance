# Project memory

## Product intent & audience

- Real-time dashboard showcasing a TinyML Edge AI system for industrial predictive maintenance: detects motor/fan faults (imbalance, obstruction) from vibration + temperature sensor data.
- App name (exact, user-mandated): "TinyML Predictive Maintenance Dashboard" — applied in page title, sidebar logo area, and dashboard page heading; keep all occurrences identical.
- Audience: technical evaluators/operators monitoring a fleet of industrial devices.
- Core screens: dashboard (KPIs, spectrum, anomaly history), devices list, raw sensor readings table, anomaly review (resolve/reopen).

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
- Backend: Supabase (client + seed: 6 devices, ~8k readings at 15-min intervals over 14 days, 48 anomalies, incl. critical imbalance on Compressor Unit A-12 and intermittent obstruction on Exhaust Fan F-07).
- Fault injection in seed data gives the spectrum chart state-dependent shapes (imbalance vs. obstruction).
- Anomaly events support resolve, reopen, and delete; tabs for open/resolved/all.
- Production typecheck and build pass; UI not visually verified in-environment.
- Note: request text once referenced a pnpm-workspace stack (Express 5, Drizzle, Orval, Postgres), but the implemented build uses Supabase — treat workspace conventions as unverified for this codebase.

## Open questions & assumptions

- OpenAPI/Orval codegen flow and pnpm workspace scripts may not apply to the current single-app implementation — confirm which stack is authoritative if referenced again.
- Anomaly detection thresholds/state logic are seeded/simulated; real edge-model integration not yet present.
- Auth: Supabase client is configured; treat any Supabase keys/URL as environment config (env vars only, never committed values). No user-facing auth flow exists yet.