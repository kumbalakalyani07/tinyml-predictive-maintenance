import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import type { Anomaly, Device, DeviceWithStats, SensorReading } from './types';

export const READING_WINDOW_MS = 6 * 60 * 60 * 1000;

export function useDevices() {
  return useQuery({
    queryKey: ['devices'],
    queryFn: async (): Promise<Device[]> => {
      const { data, error } = await supabase
        .from('devices')
        .select('*')
        .order('name');
      if (error) throw error;
      return data;
    },
  });
}

export function useDevicesWithStats() {
  return useQuery({
    queryKey: ['devices-with-stats'],
    queryFn: async (): Promise<DeviceWithStats[]> => {
      const since = new Date(Date.now() - READING_WINDOW_MS).toISOString();
      const [devicesRes, readingsRes, anomaliesRes] = await Promise.all([
        supabase.from('devices').select('*').order('name'),
        supabase
          .from('sensor_readings')
          .select('*')
          .gte('recorded_at', since)
          .order('recorded_at', { ascending: false }),
        supabase.from('anomalies').select('*').eq('resolved', false),
      ]);
      if (devicesRes.error) throw devicesRes.error;
      if (readingsRes.error) throw readingsRes.error;
      if (anomaliesRes.error) throw anomaliesRes.error;

      const devices = devicesRes.data as Device[];
      const readings = readingsRes.data as SensorReading[];
      const anomalies = anomaliesRes.data as Anomaly[];

      return devices.map((d) => ({
        ...d,
        latestReading: readings.find((r) => r.device_id === d.id),
        openAnomalies: anomalies.filter((a) => a.device_id === d.id).length,
      }));
    },
  });
}

export function useReadings(deviceId: string | null, hours: number) {
  return useQuery({
    queryKey: ['readings', deviceId, hours],
    enabled: !!deviceId,
    queryFn: async (): Promise<SensorReading[]> => {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
      let query = supabase
        .from('sensor_readings')
        .select('*')
        .gte('recorded_at', since)
        .order('recorded_at', { ascending: false })
        .limit(1000);
      if (deviceId !== 'all') query = query.eq('device_id', deviceId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useLatestReading(deviceId: string | null) {
  return useQuery({
    queryKey: ['latest-reading', deviceId],
    enabled: !!deviceId && deviceId !== 'all',
    queryFn: async (): Promise<SensorReading | null> => {
      const { data, error } = await supabase
        .from('sensor_readings')
        .select('*')
        .eq('device_id', deviceId!)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useAnomalies(resolved: boolean | 'all' = 'all') {
  return useQuery({
    queryKey: ['anomalies', resolved],
    queryFn: async (): Promise<Anomaly[]> => {
      let query = supabase
        .from('anomalies')
        .select('*')
        .order('detected_at', { ascending: false })
        .limit(500);
      if (resolved !== 'all') query = query.eq('resolved', resolved);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useResolveAnomaly() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, resolved }: { id: string; resolved: boolean }) => {
      const { error } = await supabase
        .from('anomalies')
        .update({ resolved, resolved_at: resolved ? new Date().toISOString() : null })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anomalies'] });
      queryClient.invalidateQueries({ queryKey: ['devices-with-stats'] });
    },
  });
}

export function useDismissAnomaly() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('anomalies').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anomalies'] });
      queryClient.invalidateQueries({ queryKey: ['devices-with-stats'] });
    },
  });
}
