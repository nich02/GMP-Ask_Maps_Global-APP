import { useEffect, useRef, useState } from "react";
import { checkQuotaError } from "../lib/placeResolver";

interface PlaceDetailsCompactWidgetProps {
  placeId: string;
  placesReady: boolean;
}

export function PlaceDetailsCompactWidget({
  placeId,
  placesReady,
}: PlaceDetailsCompactWidgetProps) {
  const requestRef = useRef<HTMLElement & { place?: string }>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    if (requestRef.current && placeId) {
      requestRef.current.place = placeId;
    }
  }, [placeId, placesReady]);

  useEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    const onError = (event: Event) => {
      checkQuotaError((event as CustomEvent)?.detail ?? event);
      setHasError(true);
    };
    el.addEventListener("gmp-error", onError);
    return () => el.removeEventListener("gmp-error", onError);
  }, []);

  if (!placesReady || !placeId) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
        Place ID unavailable for inline Google Maps card.
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Unable to load Place Details card. Verify Places UI Kit is enabled on
        your Google Maps API key.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <gmp-place-details-compact
        ref={detailsRef}
        orientation="horizontal"
        truncation-preferred=""
      >
        <gmp-place-details-place-request ref={requestRef} place={placeId} />
        <gmp-place-content-config>
          <gmp-place-media lightbox-preferred="" preferred-size="SMALL" />
          <gmp-place-rating />
          <gmp-place-type />
          <gmp-place-price />
          <gmp-place-open-now-status />
          <gmp-place-address />
        </gmp-place-content-config>
      </gmp-place-details-compact>
    </div>
  );
}
