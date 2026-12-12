import { useEffect, useRef } from "react";
import {
  AdvancedMarker,
  CollisionBehavior,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import type {
  AnchorLocation,
  RecommendedPlace,
  RouteMetrics,
  TravelMode,
} from "../types/concierge";
import { checkQuotaError } from "../lib/placeResolver";

interface MapCanvasProps {
  anchor: AnchorLocation;
  places: RecommendedPlace[];
  selectedPlace: RecommendedPlace | null;
  travelMode: TravelMode;
  onSelectPlace: (place: RecommendedPlace) => void;
  onRouteMetrics: (metrics: RouteMetrics | null) => void;
  onRouteError: (error: string | null) => void;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function RouteOverlay({
  anchorLat,
  anchorLng,
  destinationLat,
  destinationLng,
  travelMode,
  onRouteMetrics,
  onRouteError,
}: {
  anchorLat: number;
  anchorLng: number;
  destinationLat: number | null;
  destinationLng: number | null;
  travelMode: TravelMode;
  onRouteMetrics: (metrics: RouteMetrics | null) => void;
  onRouteError: (error: string | null) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);
  const onRouteMetricsRef = useRef(onRouteMetrics);
  const onRouteErrorRef = useRef(onRouteError);

  useEffect(() => {
    onRouteMetricsRef.current = onRouteMetrics;
    onRouteErrorRef.current = onRouteError;
  });

  const originKey = `${anchorLat},${anchorLng}`;
  const destinationKey =
    destinationLat !== null && destinationLng !== null
      ? `${destinationLat},${destinationLng}`
      : "";

  useEffect(() => {
    const clearPolylines = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    if (!destinationKey) {
      clearPolylines();
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onRouteMetricsRef.current(null);
      onRouteErrorRef.current(null);
      return;
    }

    if (!routesLib || !map) {
      clearPolylines();
      return;
    }

    const requestKey = `${originKey}->${destinationKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      clearPolylines();
      lastFetchedKeyRef.current = null;
      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: anchorLat, lng: anchorLng },
        destination: { lat: destinationLat!, lng: destinationLng! },
        travelMode,
        fields: ["path", "distanceMeters", "durationMillis", "viewport"],
      };
      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onRouteErrorRef.current(null);

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onRouteMetricsRef.current(null);
          onRouteErrorRef.current("No route available for this travel mode.");
          return;
        }

        const newPolylines = primaryRoute.createPolylines({
          polylineOptions: {
            strokeColor: "#2563eb",
            strokeWeight: 5,
            strokeOpacity: 0.9,
            zIndex: 10,
          },
        });
        newPolylines.forEach((p) => p.setMap(map));
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 64,
            bottom: 64,
            left: 64,
            right: 420,
          });
        }

        const mins = primaryRoute.durationMillis
          ? Math.max(1, Math.round(primaryRoute.durationMillis / 60000))
          : null;
        const meters = primaryRoute.distanceMeters ?? null;

        const distanceText =
          meters !== null
            ? meters >= 1000
              ? `${(meters / 1000).toFixed(1)} km`
              : `${Math.round(meters)} m`
            : "—";
        const durationText = mins !== null ? `${mins} min` : "—";

        onRouteMetricsRef.current({ durationText, distanceText });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        checkQuotaError(err);
        onRouteMetricsRef.current(null);
        onRouteErrorRef.current(
          "Unable to load route data. Please check your network or API settings."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [
    routesLib,
    map,
    originKey,
    destinationKey,
    anchorLat,
    anchorLng,
    destinationLat,
    destinationLng,
    travelMode,
  ]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function BoundsController({
  anchorLat,
  anchorLng,
  places,
  hasSelection,
}: {
  anchorLat: number;
  anchorLng: number;
  places: RecommendedPlace[];
  hasSelection: boolean;
}) {
  const map = useMap();
  const coreLib = useMapsLibrary("core");

  const placesKey = places
    .map((p) =>
      p.location ? `${p.placeId || p.name}:${p.location.lat},${p.location.lng}` : ""
    )
    .filter(Boolean)
    .join("|");

  useEffect(() => {
    if (!map || !coreLib) return;

    if (places.length === 0) {
      map.panTo({ lat: anchorLat, lng: anchorLng });
      map.setZoom(13);
      return;
    }

    if (hasSelection) return;

    const bounds = new coreLib.LatLngBounds();
    bounds.extend({ lat: anchorLat, lng: anchorLng });
    for (const p of places) {
      if (p.location) {
        bounds.extend(p.location);
      }
    }

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, 72);
    }
  }, [map, coreLib, anchorLat, anchorLng, placesKey, places, hasSelection]);

  return null;
}

export function MapCanvas({
  anchor,
  places,
  selectedPlace,
  travelMode,
  onSelectPlace,
  onRouteMetrics,
  onRouteError,
}: MapCanvasProps) {
  return (
    <div className="relative h-full w-full bg-slate-200">
      <GoogleMap
        defaultCenter={{ lat: anchor.lat, lng: anchor.lng }}
        defaultZoom={13}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl
        internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
        style={{ width: "100%", height: "100%" }}
      >
        <BoundsController
          anchorLat={anchor.lat}
          anchorLng={anchor.lng}
          places={places}
          hasSelection={Boolean(selectedPlace)}
        />

        <RouteOverlay
          anchorLat={anchor.lat}
          anchorLng={anchor.lng}
          destinationLat={selectedPlace?.location?.lat ?? null}
          destinationLng={selectedPlace?.location?.lng ?? null}
          travelMode={travelMode}
          onRouteMetrics={onRouteMetrics}
          onRouteError={onRouteError}
        />

        {/* User Anchor Pin */}
        <AdvancedMarker
          position={{ lat: anchor.lat, lng: anchor.lng }}
          title={anchor.label}
          zIndex={5}
        >
          <div
            aria-label={`Anchor: ${anchor.label}`}
            className="h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow-md ring-4 ring-blue-600/25"
          />
        </AdvancedMarker>

        {/* Ranked AI Recommendation Pins */}
        {places.map((place, idx) => {
          if (!place.location) return null;
          const isActive =
            Boolean(selectedPlace) &&
            (selectedPlace?.placeId
              ? selectedPlace.placeId === place.placeId
              : selectedPlace?.name === place.name);

          return (
            <AdvancedMarker
              key={`${place.placeId || place.name}-${idx}`}
              position={place.location}
              title={place.name}
              collisionBehavior={CollisionBehavior.REQUIRED_AND_HIDES_OPTIONAL}
              zIndex={isActive ? 50 : 20}
              onClick={() => onSelectPlace(place)}
            >
              <button
                type="button"
                aria-label={`Select #${idx + 1} ${place.name}`}
                className={`flex items-center justify-center rounded-full border-2 border-white font-mono-tabular font-bold text-white shadow-lg transition-transform ${
                  isActive
                    ? "h-9 w-9 scale-110 bg-blue-600 text-sm"
                    : "h-7 w-7 bg-emerald-700 text-xs hover:scale-105 hover:bg-emerald-600"
                }`}
              >
                {idx + 1}
              </button>
            </AdvancedMarker>
          );
        })}
      </GoogleMap>
    </div>
  );
}
