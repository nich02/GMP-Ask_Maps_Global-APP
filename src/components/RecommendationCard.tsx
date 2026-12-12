import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { RecommendedPlace } from "../types/concierge";
import { PlaceDetailsCompactWidget } from "./PlaceDetailsCompactWidget";

interface RecommendationCardProps {
  rank: number;
  place: RecommendedPlace;
  isSelected: boolean;
  placesReady: boolean;
  onSelect: (place: RecommendedPlace) => void;
}

export function RecommendationCard({
  rank,
  place,
  isSelected,
  placesReady,
  onSelect,
}: RecommendationCardProps) {
  return (
    <article
      className={`rounded-xl border transition-colors ${
        isSelected
          ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
          : "border-slate-200 bg-white hover:border-emerald-400"
      }`}
    >
      <div
        onClick={() => onSelect(place)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(place);
          }
        }}
        className="cursor-pointer p-4 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-semibold ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : "bg-emerald-700 text-white"
              }`}
            >
              {rank}
            </span>
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {place.name}
            </h3>
          </div>

          <span className="shrink-0 font-mono-tabular text-xs font-semibold text-emerald-700">
            {place.matchScore}% match
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          {place.estimatedTravelTime && (
            <span className="font-mono-tabular font-medium text-slate-800">
              {place.estimatedTravelTime}
            </span>
          )}
          {place.estimatedTravelTime && place.conditionFit && (
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
          )}
          {place.conditionFit && (
            <span className="text-slate-700">{place.conditionFit}</span>
          )}
        </div>

        {place.vibeSummary && (
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {place.vibeSummary}
          </p>
        )}

        <div className="mt-3" onClick={(e) => e.stopPropagation()}>
          <PlaceDetailsCompactWidget
            placeId={place.placeId}
            placesReady={placesReady}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline">
            Show route &amp; full details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
          {place.mapsUri && (
            <a
              href={place.mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
            >
              Open in Maps
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
