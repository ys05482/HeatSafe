import type { RouteResponse } from "../types/geojson";
import { API_URL } from "../config/api";

export const fetchCoolRoute = async (
  origin: string,
  destination: string,
  hour: number
): Promise<RouteResponse | null> => {
  try {
    const response = await fetch(`${API_URL}/route`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        origin_name: origin,
        dest_name: destination,
        hour,
        include_geojson: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Route fetch failed:", error);
    return null;
  }
};