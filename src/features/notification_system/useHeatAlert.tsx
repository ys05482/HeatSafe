// src/features/notification_system/useHeatAlert.ts
import { useState, useEffect, useCallback } from "react";

// ─── Updated Type ─────────────────────────────────────────────────────────────
export interface HeatAlert {
  id: string;
  message: string;
  wbt: number;
  temperature: number;
  humidity: number;
  tier: "moderate" | "high" | "extreme" | "lethal" | "wbt_danger" | null;
  tierLabel: string;
  severity: number;
  color: string;
  precautions: string[];
  timestamp: Date;
  read: boolean;
}

// ─── Updated Hook ─────────────────────────────────────────────────────────────
export function useHeatAlert(lat: number, lon: number) {
  const [alerts, setAlerts] = useState<HeatAlert[]>([]);

  const checkAlert = useCallback(async () => {
    try {
      const response = await fetch(
        `http://localhost:8002/check-alert?lat=${lat}&lon=${lon}`,
      );
      const data = await response.json();

      if (data.alert_active) {
        // Prevent duplicate consecutive alerts of the same tier within 5 minutes
        setAlerts((prev) => {
          const latest = prev[0];
          if (
            latest &&
            latest.tier === data.tier &&
            Date.now() - latest.timestamp.getTime() < 300_000
          ) {
            return prev;
          }

          return [
            {
              id: Date.now().toString(),
              message: data.message,
              wbt: data.wbt,
              temperature: data.temperature, // New
              humidity: data.humidity, // New
              tier: data.tier, // New
              tierLabel: data.tier_label, // Maps from Python's tier_label
              severity: data.severity, // New
              color: data.color, // New
              precautions: data.precautions, // New
              timestamp: new Date(),
              read: false,
            },
            ...prev.slice(0, 19), // keep last 20 alerts
          ];
        });
      }
    } catch (error) {
      console.error("Failed to check heat alert", error);
    }
  }, [lat, lon]);

  useEffect(() => {
    checkAlert();
    const interval = setInterval(checkAlert, 600_000); // 10 minutes
    return () => clearInterval(interval);
  }, [checkAlert]);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return { alerts, unreadCount, markAllRead, dismissAlert };
}
