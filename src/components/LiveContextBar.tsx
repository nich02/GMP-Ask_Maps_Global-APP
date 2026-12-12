import { Car, Clock, CloudRain, Footprints, Sun } from "lucide-react";
import type { LiveWeather, TravelMode } from "../types/concierge";

interface LiveContextBarProps {
  localTime: string;
  weather: LiveWeather | null;
  travelMode: TravelMode;
  onTravelModeChange: (mode: TravelMode) => void;
}

export function LiveContextBar({
  localTime,
  weather,
  travelMode,
  onTravelModeChange,
}: LiveContextBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-200 py-2 text-xs text-slate-600">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-700">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          {localTime}
        </span>

        {weather && (
          <>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              {weather.isRainy ? (
                <CloudRain className="h-3.5 w-3.5 text-sky-600" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-600" />
              )}
              <span className="font-mono-tabular">{weather.temperatureC}°C</span>
              <span>{weather.conditionLabel}</span>
            </span>
          </>
        )}
      </div>

      <div
        role="group"
        aria-label="Travel mode"
        className="inline-flex rounded-lg border border-blue-100 bg-blue-50/60 p-0.5"
      >
        <button
          type="button"
          onClick={() => onTravelModeChange("DRIVING")}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            travelMode === "DRIVING"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-blue-700"
          }`}
        >
          <Car className="h-3 w-3" />
          Drive
        </button>
        <button
          type="button"
          onClick={() => onTravelModeChange("WALKING")}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            travelMode === "WALKING"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-emerald-700"
          }`}
        >
          <Footprints className="h-3 w-3" />
          Walk
        </button>
      </div>
    </div>
  );
}
