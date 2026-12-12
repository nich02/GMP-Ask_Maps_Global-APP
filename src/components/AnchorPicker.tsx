import { useEffect, useRef, useState } from "react";
import { useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { Crosshair, MapPin } from "lucide-react";
import type { AnchorLocation } from "../types/concierge";
import { checkQuotaError } from "../lib/placeResolver";

interface AnchorPickerProps {
  anchor: AnchorLocation;
  onAnchorChange: (next: AnchorLocation) => void;
}

export function AnchorPicker({ anchor, onAnchorChange }: AnchorPickerProps) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const containerRef = useRef<HTMLDivElement>(null);
  const onAnchorChangeRef = useRef(onAnchorChange);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    onAnchorChangeRef.current = onAnchorChange;
  });

  useEffect(() => {
    if (!placesLib || !containerRef.current) return;

    const container = containerRef.current;
    const autocomplete = new placesLib.PlaceAutocompleteElement();
    autocomplete.setAttribute(
      "placeholder",
      "Set starting address or neighborhood..."
    );
    autocomplete.style.width = "100%";

    container.innerHTML = "";
    container.appendChild(autocomplete);

    let boundsListener: google.maps.MapsEventListener | null = null;
    if (map) {
      const syncBias = () => {
        const bounds = map.getBounds();
        if (bounds) {
          autocomplete.locationBias = bounds.toJSON();
        }
      };
      syncBias();
      boundsListener = map.addListener("idle", syncBias);
    }

    const handleSelect = async (event: Event) => {
      const selectEvent = event as google.maps.places.PlacePredictionSelectEvent;
      const prediction = selectEvent.placePrediction;
      if (!prediction) return;

      try {
        const place = prediction.toPlace();
        await place.fetchFields({
          fields: ["displayName", "formattedAddress", "location"],
        });

        if (place.location) {
          onAnchorChangeRef.current({
            lat: place.location.lat(),
            lng: place.location.lng(),
            label:
              place.displayName ||
              place.formattedAddress ||
              "Selected Location",
          });
        }
      } catch (err) {
        if (!checkQuotaError(err)) {
          console.error("Autocomplete fetchFields error:", err);
        }
      }
    };

    const handleError = (event: Event) => {
      console.warn("PlaceAutocompleteElement error:", event);
    };

    autocomplete.addEventListener("gmp-select", handleSelect);
    autocomplete.addEventListener("gmp-error", handleError);

    return () => {
      if (boundsListener) {
        google.maps.event.removeListener(boundsListener);
      }
      autocomplete.removeEventListener("gmp-select", handleSelect);
      autocomplete.removeEventListener("gmp-error", handleError);
      container.innerHTML = "";
    };
  }, [placesLib, map]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser.");
      return;
    }

    setLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onAnchorChange({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: "Current Location",
        });
      },
      (err) => {
        setLocating(false);
        setGeoError(err.message || "Unable to access your current location.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <span className="truncate font-medium text-slate-900">
            {anchor.label}
          </span>
        </span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50 whitespace-nowrap"
        >
          <Crosshair className="h-3.5 w-3.5" />
          {locating ? "Locating..." : "Use My Location"}
        </button>
      </div>

      <div
        ref={containerRef}
        className="min-h-[40px] rounded-lg border border-slate-200 bg-white"
      />

      {geoError && <p className="text-xs text-rose-700">{geoError}</p>}
    </div>
  );
}
