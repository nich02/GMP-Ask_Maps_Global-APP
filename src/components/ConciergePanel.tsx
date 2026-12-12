import { useState, type FormEvent, type RefObject } from "react";
import { Loader2, RefreshCw, Send } from "lucide-react";
import type {
  AnchorLocation,
  ConciergeResponse,
  LiveWeather,
  RecommendedPlace,
  TravelMode,
} from "../types/concierge";
import { AnchorPicker } from "./AnchorPicker";
import { LiveContextBar } from "./LiveContextBar";
import { RecommendationCard } from "./RecommendationCard";

const EXAMPLE_PROMPTS = [
  "Quiet café within 15 mins drive, open now, good Wi-Fi, covered seating for rain",
  "Lively dinner spot open late with vegan options and parking",
  "Scenic outdoor spot good for today's weather",
];

const REFINEMENT_CHIPS = [
  "Closer to me",
  "More budget-friendly",
  "Indoor seating only",
  "Open later",
];

interface ConciergePanelProps {
  placesReady: boolean;
  anchor: AnchorLocation;
  onAnchorChange: (anchor: AnchorLocation) => void;
  localTime: string;
  weather: LiveWeather | null;
  travelMode: TravelMode;
  onTravelModeChange: (mode: TravelMode) => void;
  loading: boolean;
  error: string | null;
  lastQuery: string | null;
  response: ConciergeResponse | null;
  places: RecommendedPlace[];
  selectedPlace: RecommendedPlace | null;
  onSelectPlace: (place: RecommendedPlace) => void;
  onSubmitQuery: (query: string, isFollowUp: boolean) => void;
  promptInputRef?: RefObject<HTMLInputElement | null>;
  anchorSectionRef?: RefObject<HTMLDivElement | null>;
}

export function ConciergePanel({
  placesReady,
  anchor,
  onAnchorChange,
  localTime,
  weather,
  travelMode,
  onTravelModeChange,
  loading,
  error,
  lastQuery,
  response,
  places,
  selectedPlace,
  onSelectPlace,
  onSubmitQuery,
  promptInputRef,
  anchorSectionRef,
}: ConciergePanelProps) {
  const [promptInput, setPromptInput] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");

  const handlePrimarySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || loading) return;
    onSubmitQuery(promptInput.trim(), false);
  };

  const handleFollowUpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!followUpInput.trim() || loading) return;
    const text = followUpInput.trim();
    setFollowUpInput("");
    onSubmitQuery(text, true);
  };

  return (
    <aside className="flex h-full w-full flex-col border-t border-slate-200 bg-white lg:border-t-0 lg:border-r">
      {/* Top Controls & Prompt Bar */}
      <div
        ref={anchorSectionRef}
        className="space-y-3 border-b border-blue-100 bg-gradient-to-b from-blue-50/40 to-white px-4 py-3.5"
      >
        <AnchorPicker anchor={anchor} onAnchorChange={onAnchorChange} />

        <LiveContextBar
          localTime={localTime}
          weather={weather}
          travelMode={travelMode}
          onTravelModeChange={onTravelModeChange}
        />

        <form onSubmit={handlePrimarySubmit} className="flex gap-2">
          <input
            ref={promptInputRef}
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            aria-label="Ask AskMaps_Global"
            placeholder="Describe vibe, hours, amenities, weather fit..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
          <button
            type="submit"
            disabled={loading || !promptInput.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Ask
          </button>
        </form>
      </div>

      {/* Scrollable Recommendations & Grounding Feed */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {error && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
          >
            <p>{error}</p>
            {lastQuery && (
              <div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onSubmitQuery(lastQuery, false)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry query
                </button>
              </div>
            )}
          </div>
        )}

        {!response && !loading && (
          <div className="space-y-3 pt-1">
            <h2 className="text-xs font-semibold text-blue-900">
              Try a natural-language search
            </h2>
            <div className="flex flex-col gap-2">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setPromptInput(example);
                    onSubmitQuery(example, false);
                  }}
                  className="rounded-lg border border-blue-100 bg-gradient-to-r from-blue-50/50 to-emerald-50/40 px-3.5 py-2.5 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-emerald-400 hover:from-blue-50 hover:to-emerald-50"
                >
                  “{example}”
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs font-medium text-blue-900">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-600" />
              Synthesizing live hours, weather fit, travel time, and reviews...
            </div>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        )}

        {response && !loading && (
          <>
            <section className="space-y-1.5 rounded-lg border border-emerald-200 bg-gradient-to-r from-blue-50/50 to-emerald-50/60 p-3.5">
              <h2 className="text-xs font-semibold text-blue-900">
                Concierge Synthesis
              </h2>
              <p className="text-xs leading-relaxed text-slate-700">
                {response.executiveSummary}
              </p>
            </section>

            <div className="space-y-3">
              {places.length === 0 ? (
                <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                  No matching places were returned. Try broadening your radius
                  or relaxing a constraint.
                </p>
              ) : (
                places.map((place, index) => (
                  <RecommendationCard
                    key={`${place.placeId || place.name}-${index}`}
                    rank={index + 1}
                    place={place}
                    isSelected={
                      Boolean(selectedPlace) &&
                      (selectedPlace?.placeId
                        ? selectedPlace.placeId === place.placeId
                        : selectedPlace?.name === place.name)
                    }
                    placesReady={placesReady}
                    onSelect={onSelectPlace}
                  />
                ))
              )}
            </div>

            {response.groundingSources.length > 0 && (
              <section className="space-y-2 border-t border-slate-200 pt-3">
                <h2 className="text-xs font-semibold text-slate-500">
                  Google Maps Grounding Sources
                </h2>
                <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
                  {response.groundingSources.map((src, i) => (
                    <li key={`${src.placeId || src.title}-${i}`}>
                      <a
                        href={src.uri || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-700 underline decoration-blue-200 underline-offset-2 hover:text-emerald-700 hover:decoration-emerald-500"
                      >
                        {src.title || "Google Maps"}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>

      {/* Conversational Follow-Up Bar */}
      {response && (
        <div className="space-y-2 border-t border-blue-100 bg-blue-50/30 p-3">
          <div className="flex flex-wrap gap-1.5">
            {REFINEMENT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => onSubmitQuery(chip, true)}
                className="rounded-md border border-blue-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-800 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleFollowUpSubmit} className="flex gap-2">
            <input
              type="text"
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              aria-label="Follow-up refinement"
              placeholder="Refine results (e.g. must have power outlets)..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !followUpInput.trim()}
              aria-label="Send follow-up refinement"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
