import { useEffect, useRef } from "react";
import { Navigation, X } from "lucide-react";
import type {
  RecommendedPlace,
  RouteMetrics,
  TravelMode,
} from "../types/concierge";
import { checkQuotaError } from "../lib/placeResolver";

interface PlaceDetailsDrawerProps {
  place: RecommendedPlace | null;
  routeMetrics: RouteMetrics | null;
  routeError: string | null;
  travelMode: TravelMode;
  placesReady: boolean;
  onClose: () => void;
}

export function PlaceDetailsDrawer({
  place,
  routeMetrics,
  routeError,
  travelMode,
  placesReady,
  onClose,
}: PlaceDetailsDrawerProps) {
  const requestRef = useRef<HTMLElement & { place?: string }>(null);
  const detailsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (requestRef.current && place?.placeId) {
      requestRef.current.place = place.placeId;
    }
  }, [place?.placeId, placesReady]);

  useEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    const onError = (event: Event) => {
      checkQuotaError((event as CustomEvent)?.detail ?? event);
    };
    el.addEventListener("gmp-error", onError);
    return () => el.removeEventListener("gmp-error", onError);
  }, [place?.placeId]);

  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [place, onClose]);

  if (!place) return null;

  return (
    <div
      role="dialog"
      aria-label={`Details for ${place.name}`}
      className="absolute right-3 top-3 bottom-3 z-20 flex w-[calc(100%-1.5rem)] max-w-md flex-col overflow-hidden rounded-xl border border-blue-200 bg-white shadow-xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-blue-100 bg-gradient-to-r from-blue-50/70 to-emerald-50/60 px-4 py-3.5">
        <div className="min-w-0 space-y-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900">
              {place.name}
            </h3>
            <span className="shrink-0 font-mono-tabular text-xs font-semibold text-emerald-700">
              {place.matchScore}% match
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {routeMetrics ? (
              <span className="inline-flex items-center gap-1 font-mono-tabular font-medium text-blue-700">
                <Navigation className="h-3.5 w-3.5 text-emerald-600" />
                {routeMetrics.durationText} · {routeMetrics.distanceText} (
                {travelMode === "WALKING" ? "walk" : "drive"})
              </span>
            ) : routeError ? (
              <span className="text-amber-700">{routeError}</span>
            ) : (
              <span className="font-mono-tabular">
                {place.estimatedTravelTime}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details drawer"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="space-y-1.5 border-b border-slate-100 pb-3.5 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">Concierge Assessment</p>
          <p>{place.vibeSummary}</p>
          {place.conditionFit && (
            <p className="font-medium text-slate-800">{place.conditionFit}</p>
          )}
        </div>

        {placesReady && place.placeId ? (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <gmp-place-details ref={detailsRef}>
              <gmp-place-details-place-request
                ref={requestRef}
                place={place.placeId}
              />
              <gmp-place-all-content />
            </gmp-place-details>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Full Google Maps details require a resolved Place ID.
          </p>
        )}
      </div>
    </div>
  );
}
