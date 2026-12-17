export type DeviceStatus = 'healthy' | 'warning' | 'critical' | 'offline';
export type ReadingState = 'normal' | 'imbalance' | 'obstruction';
export type AnomalyType = 'imbalance' | 'obstruction';
export type Severity = 'low' | 'medium' | 'high';

export interface Device {
  id: string;
  name: string;
  location: string;
  status: DeviceStatus;
  model: string;
  created_at: string;
}

export interface SensorReading {
  id: string;
  device_id: string;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  temperature: number;
  rms_vibration: number;
  state: ReadingState;
  anomaly_score: number;
  recorded_at: string;
}

export interface Anomaly {
  id: string;
  device_id: string;
  reading_id: string | null;
  type: AnomalyType;
  severity: Severity;
  score: number;
  resolved: boolean;
  detected_at: string;
  resolved_at: string | null;
}

export interface DeviceWithStats extends Device {
  latestReading?: SensorReading;
  openAnomalies: number;
}
