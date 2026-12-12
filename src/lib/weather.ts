import type { LiveWeather } from "../types/concierge";

const WMO_WEATHER_LABELS: Record<number, { label: string; rainy: boolean }> = {
  0: { label: "Clear sky", rainy: false },
  1: { label: "Mainly clear", rainy: false },
  2: { label: "Partly cloudy", rainy: false },
  3: { label: "Overcast", rainy: false },
  45: { label: "Foggy", rainy: false },
  48: { label: "Rime fog", rainy: false },
  51: { label: "Light drizzle", rainy: true },
  53: { label: "Moderate drizzle", rainy: true },
  55: { label: "Dense drizzle", rainy: true },
  61: { label: "Light rain", rainy: true },
  63: { label: "Moderate rain", rainy: true },
  65: { label: "Heavy rain", rainy: true },
  71: { label: "Light snow", rainy: false },
  73: { label: "Moderate snow", rainy: false },
  75: { label: "Heavy snow", rainy: false },
  80: { label: "Rain showers", rainy: true },
  81: { label: "Moderate showers", rainy: true },
  82: { label: "Violent showers", rainy: true },
  95: { label: "Thunderstorm", rainy: true },
};

export async function fetchLiveWeather(
  lat: number,
  lng: number
): Promise<LiveWeather> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(
      lng
    )}&current=temperature_2m,weather_code,wind_speed_10m`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const code = Number(data?.current?.weather_code ?? 0);
    const meta = WMO_WEATHER_LABELS[code] || {
      label: "Mild conditions",
      rainy: false,
    };

    return {
      temperatureC: Math.round(Number(data?.current?.temperature_2m ?? 22)),
      conditionLabel: meta.label,
      isRainy: meta.rainy,
      windKmh: Math.round(Number(data?.current?.wind_speed_10m ?? 8)),
    };
  } catch {
    return {
      temperatureC: 22,
      conditionLabel: "Clear conditions",
      isRainy: false,
      windKmh: 10,
    };
  }
}
