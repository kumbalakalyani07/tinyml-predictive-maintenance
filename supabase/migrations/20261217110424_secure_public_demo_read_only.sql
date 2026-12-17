/*
# Make the TinyML dashboard read-only for public portfolio use

1. Purpose
- Keep the existing demonstration records and public charts available.
- Prevent anonymous and authenticated browser clients from inserting, updating, or deleting any dashboard data.
- Treat the existing devices, sensor readings, and anomaly records as intentionally public, non-sensitive portfolio data.

2. Modified Tables
- `devices`: retains public SELECT access only.
- `sensor_readings`: retains public SELECT access only.
- `anomalies`: retains public SELECT access only.

3. Security Changes
- Keep Row Level Security enabled on all three tables.
- Remove all public INSERT, UPDATE, and DELETE table privileges from `anon` and `authenticated`.
- Revoke inherited public write privileges as an additional least-privilege safeguard.
- Remove all public write policies.
- Recreate one explicit public SELECT policy per table using `USING (true)` because this is a deliberately shared portfolio demonstration with no sign-in flow.
- No records are deleted, reset, overwritten, or modified by this migration.
- No service-role key, database password, or secret credential is exposed or added to frontend code.
*/

ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE ON devices, sensor_readings, anomalies FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE ON devices, sensor_readings, anomalies FROM anon, authenticated;
GRANT SELECT ON devices, sensor_readings, anomalies TO anon, authenticated;

DROP POLICY IF EXISTS "devices_update" ON devices;
DROP POLICY IF EXISTS "readings_insert" ON sensor_readings;
DROP POLICY IF EXISTS "anomalies_update" ON anomalies;
DROP POLICY IF EXISTS "anomalies_delete" ON anomalies;

DROP POLICY IF EXISTS "devices_select" ON devices;
CREATE POLICY "devices_select" ON devices FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "readings_select" ON sensor_readings;
CREATE POLICY "readings_select" ON sensor_readings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anomalies_select" ON anomalies;
CREATE POLICY "anomalies_select" ON anomalies FOR SELECT TO anon, authenticated USING (true);
