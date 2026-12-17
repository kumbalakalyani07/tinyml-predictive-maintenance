/*
# TinyML Predictive Maintenance — core schema

1. New Tables
- `devices`: monitored industrial equipment
  - `id` (uuid, primary key)
  - `name` (text, not null) — human-readable device name
  - `location` (text, not null) — plant / line location
  - `status` (text, not null, default 'healthy') — healthy | warning | critical | offline
  - `model` (text, not null, default 'TinyML v2.4') — deployed edge model version
  - `created_at` (timestamptz, default now())

- `sensor_readings`: raw time-series telemetry from each device
  - `id` (uuid, primary key)
  - `device_id` (uuid, not null, FK -> devices on delete cascade)
  - `accel_x`, `accel_y`, `accel_z` (real, not null) — accelerometer axes in g
  - `temperature` (real, not null) — degrees Celsius
  - `rms_vibration` (real, not null) — RMS vibration in mm/s
  - `state` (text, not null, default 'normal') — normal | imbalance | obstruction
  - `anomaly_score` (real, not null, default 0) — 0..1 TinyML model output
  - `recorded_at` (timestamptz, not null, default now())

- `anomalies`: detected fault events
  - `id` (uuid, primary key)
  - `device_id` (uuid, not null, FK -> devices on delete cascade)
  - `reading_id` (uuid, nullable, FK -> sensor_readings on delete set null)
  - `type` (text, not null) — imbalance | obstruction
  - `severity` (text, not null, default 'low') — low | medium | high
  - `score` (real, not null) — anomaly score at detection time
  - `resolved` (boolean, not null, default false)
  - `detected_at` (timestamptz, not null, default now())
  - `resolved_at` (timestamptz, nullable)

2. Security
- Enable RLS on all three tables.
- Single-tenant, no sign-in: policies target `anon, authenticated` — data is intentionally shared/public.
- Grants: SELECT on all tables to anon + authenticated; INSERT on sensor_readings; UPDATE on devices + anomalies; DELETE on anomalies.
*/
CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  status text NOT NULL DEFAULT 'healthy',
  model text NOT NULL DEFAULT 'TinyML v2.4',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  accel_x real NOT NULL,
  accel_y real NOT NULL,
  accel_z real NOT NULL,
  temperature real NOT NULL,
  rms_vibration real NOT NULL,
  state text NOT NULL DEFAULT 'normal',
  anomaly_score real NOT NULL DEFAULT 0,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS anomalies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  reading_id uuid REFERENCES sensor_readings(id) ON DELETE SET NULL,
  type text NOT NULL,
  severity text NOT NULL DEFAULT 'low',
  score real NOT NULL DEFAULT 0,
  resolved boolean NOT NULL DEFAULT false,
  detected_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_readings_device_recorded ON sensor_readings (device_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_readings_recorded ON sensor_readings (recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_anomalies_device_detected ON anomalies (device_id, detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_anomalies_detected ON anomalies (detected_at DESC);

ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "devices_select" ON devices;
CREATE POLICY "devices_select" ON devices FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "devices_update" ON devices;
CREATE POLICY "devices_update" ON devices FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "readings_select" ON sensor_readings;
CREATE POLICY "readings_select" ON sensor_readings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "readings_insert" ON sensor_readings;
CREATE POLICY "readings_insert" ON sensor_readings FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anomalies_select" ON anomalies;
CREATE POLICY "anomalies_select" ON anomalies FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anomalies_update" ON anomalies;
CREATE POLICY "anomalies_update" ON anomalies FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anomalies_delete" ON anomalies;
CREATE POLICY "anomalies_delete" ON anomalies FOR DELETE TO anon, authenticated USING (true);

GRANT SELECT ON devices, sensor_readings, anomalies TO anon, authenticated;
GRANT UPDATE (status, name, location, model) ON devices TO anon, authenticated;
GRANT INSERT (device_id, accel_x, accel_y, accel_z, temperature, rms_vibration, state, anomaly_score, recorded_at) ON sensor_readings TO anon, authenticated;
GRANT UPDATE (resolved, resolved_at) ON anomalies TO anon, authenticated;
GRANT DELETE ON anomalies TO anon, authenticated;
