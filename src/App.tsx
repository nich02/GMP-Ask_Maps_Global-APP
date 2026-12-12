import { useCallback, useEffect, useRef, useState } from "react";
import { APIProvider, useMapsLibrary } from "@vis.gl/react-google-maps";
import type {
  AnchorLocation,
  ChatTurn,
  ConciergeResponse,
  LiveWeather,
  RecommendedPlace,
  RouteMetrics,
  TravelMode,
} from "./types/concierge";
import { hydrateRecommendedPlaces } from "./lib/placeResolver";
import { fetchLiveWeather } from "./lib/weather";
import { askConcierge } from "./lib/conciergeClient";
import { ConciergePanel } from "./components/ConciergePanel";
import { MapCanvas } from "./components/MapCanvas";
import { PlaceDetailsDrawer } from "./components/PlaceDetailsDrawer";
import { SetupModal } from "./components/SetupModal";
import { TopNavbar, type NavSection } from "./components/TopNavbar";
import { FooterBar } from "./components/FooterBar";

const DEFAULT_ANCHOR: AnchorLocation = {
  lat: 37.7749,
  lng: -122.4194,
  label: "San Francisco, CA",
};

function formatLocalTime(): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

function AskMapsWorkspace({
  hasMapsKey,
  hasGeminiKey,
  onOpenSetup,
}: {
  hasMapsKey: boolean;
  hasGeminiKey: boolean;
  onOpenSetup: () => void;
}) {
  const placesLib = useMapsLibrary("places");

  const promptInputRef = useRef<HTMLInputElement>(null);
  const anchorSectionRef = useRef<HTMLDivElement>(null);

  const [activeNav, setActiveNav] = useState<NavSection>("concierge");
  const [anchor, setAnchor] = useState<AnchorLocation>(DEFAULT_ANCHOR);
  const [localTime, setLocalTime] = useState<string>(formatLocalTime);
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>("DRIVING");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [response, setResponse] = useState<ConciergeResponse | null>(null);
  const [places, setPlaces] = useState<RecommendedPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<RecommendedPlace | null>(
    null
  );
  const [routeMetrics, setRouteMetrics] = useState<RouteMetrics | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatTurn[]>([]);

  useEffect(() => {
    const id = setInterval(() => setLocalTime(formatLocalTime()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    fetchLiveWeather(anchor.lat, anchor.lng).then((w) => {
      if (active) setWeather(w);
    });
    return () => {
      active = false;
    };
  }, [anchor.lat, anchor.lng]);

  const handleSubmitQuery = useCallback(
    async (query: string, isFollowUp: boolean) => {
      if (!hasGeminiKey) {
        onOpenSetup();
        return;
      }

      setLoading(true);
      setError(null);
      setLastQuery(query);
      setSelectedPlace(null);
      setRouteMetrics(null);
      setRouteError(null);

      const weatherSummary = weather
        ? `${weather.temperatureC}°C, ${weather.conditionLabel}, wind ${weather.windKmh} km/h`
        : "Weather unavailable";

      const priorHistory = isFollowUp ? history : [];

      try {
        const result = await askConcierge({
          query,
          anchor,
          localTime: formatLocalTime(),
          weatherSummary,
          travelMode,
          history: priorHistory,
        });

        const hydratedPlaces = placesLib
          ? await hydrateRecommendedPlaces(
              result.recommendations,
              anchor,
              placesLib
            )
          : result.recommendations;

        setResponse(result);
        setPlaces(hydratedPlaces);
        setHistory([
          ...priorHistory,
          { role: "user", text: query },
          { role: "model", text: result.rawModelText },
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch recommendations."
        );
      } finally {
        setLoading(false);
      }
    },
    [anchor, hasGeminiKey, history, onOpenSetup, placesLib, travelMode, weather]
  );

  const handleResetConversation = useCallback(() => {
    setResponse(null);
    setPlaces([]);
    setSelectedPlace(null);
    setRouteMetrics(null);
    setRouteError(null);
    setHistory([]);
    setError(null);
    setLastQuery(null);
    promptInputRef.current?.focus();
  }, []);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      setActiveNav(section);
      if (section === "concierge") {
        promptInputRef.current?.focus();
      } else if (section === "map") {
        setSelectedPlace(null);
      } else if (section === "examples") {
        handleResetConversation();
      } else if (section === "context") {
        anchorSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [handleResetConversation]
  );

  return (
    <div className="flex flex-1 min-h-0 w-full flex-col overflow-hidden">
      <TopNavbar
        activeNav={activeNav}
        onNavigate={handleNavigate}
        onResetSearch={handleResetConversation}
        hasResults={Boolean(response)}
        hasMissingKey={!hasMapsKey || !hasGeminiKey}
        onOpenSetup={onOpenSetup}
      />

      <div className="flex flex-1 min-h-0 w-full flex-col-reverse overflow-hidden lg:flex-row">
        <div className="h-[54%] w-full min-h-0 lg:h-full lg:w-[460px] lg:shrink-0">
          <ConciergePanel
            placesReady={Boolean(placesLib)}
            anchor={anchor}
            onAnchorChange={setAnchor}
            localTime={localTime}
            weather={weather}
            travelMode={travelMode}
            onTravelModeChange={setTravelMode}
            loading={loading}
            error={error}
            lastQuery={lastQuery}
            response={response}
            places={places}
            selectedPlace={selectedPlace}
            onSelectPlace={(p) => {
              setSelectedPlace(p);
              setActiveNav("map");
            }}
            onSubmitQuery={handleSubmitQuery}
            promptInputRef={promptInputRef}
            anchorSectionRef={anchorSectionRef}
          />
        </div>

        <main className="relative h-[46%] flex-1 min-h-0 lg:h-full">
          {hasMapsKey ? (
            <MapCanvas
              anchor={anchor}
              places={places}
              selectedPlace={selectedPlace}
              travelMode={travelMode}
              onSelectPlace={(p) => {
                setSelectedPlace(p);
                setActiveNav("map");
              }}
              onRouteMetrics={setRouteMetrics}
              onRouteError={setRouteError}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Google Maps API key not detected
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-600">
                Enable Google Maps in Secrets to load the interactive map,
                Places UI Kit cards, and route polylines.
              </p>
              <button
                type="button"
                onClick={onOpenSetup}
                className="mt-3 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                View Setup Details
              </button>
            </div>
          )}

          <PlaceDetailsDrawer
            place={selectedPlace}
            routeMetrics={routeMetrics}
            routeError={routeError}
            travelMode={travelMode}
            placesReady={Boolean(placesLib)}
            onClose={() => setSelectedPlace(null)}
          />
        </main>
      </div>

      <FooterBar />
    </div>
  );
}

export default function App() {
  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
  const [hasServerGeminiKey, setHasServerGeminiKey] = useState<boolean>(true);
  const [showSetupModal, setShowSetupModal] = useState<boolean>(!mapsApiKey);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () =>
      window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        const hasKey = Boolean(d?.hasGeminiKey);
        setHasServerGeminiKey(hasKey);
        if (!hasKey || !mapsApiKey) {
          setShowSetupModal(true);
        }
      })
      .catch(() => {
        setHasServerGeminiKey(false);
      });
  }, [mapsApiKey]);

  const workspace = (
    <AskMapsWorkspace
      hasMapsKey={Boolean(mapsApiKey)}
      hasGeminiKey={hasServerGeminiKey}
      onOpenSetup={() => setShowSetupModal(true)}
    />
  );

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      {mapsApiKey ? (
        <APIProvider apiKey={mapsApiKey} version="beta">
          {workspace}
        </APIProvider>
      ) : (
        workspace
      )}

      <SetupModal
        open={showSetupModal}
        hasEnvMapsKey={Boolean(mapsApiKey)}
        hasEnvGeminiKey={hasServerGeminiKey}
        onClose={() => setShowSetupModal(false)}
      />
    </div>
  );
}
