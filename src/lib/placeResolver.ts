import type { AnchorLocation, RecommendedPlace } from "../types/concierge";

export function normalizePlaceId(id?: string | null): string {
  if (!id) return "";
  return id.replace(/^places\//, "").trim();
}

export function checkQuotaError(err: unknown): boolean {
  const msg = String(
    err instanceof Error ? err.message : err ?? ""
  ).toUpperCase();
  if (
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("QUOTA") ||
    msg.includes("429")
  ) {
    window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
    return true;
  }
  return false;
}

/**
 * Ensures every AI-recommended place has a valid Place ID and coordinates:
 * 1. If placeId exists from groundingChunks, fetches location via Place.fetchFields.
 * 2. If placeId is missing or stale, falls back to Place.searchByText around the anchor.
 */
export async function hydrateRecommendedPlaces(
  recommendations: RecommendedPlace[],
  anchor: AnchorLocation,
  placesLib: google.maps.PlacesLibrary
): Promise<RecommendedPlace[]> {
  const { Place } = placesLib;
  let quotaHit = false;

  const hydrated = await Promise.all(
    recommendations.map(async (rec) => {
      if (quotaHit) return rec;

      let placeId = normalizePlaceId(rec.placeId);
      let location = rec.location;

      if (placeId) {
        try {
          const place = new Place({ id: placeId });
          await place.fetchFields({
            fields: ["location", "displayName"],
          });
          if (place.location) {
            location = {
              lat: place.location.lat(),
              lng: place.location.lng(),
            };
          }
        } catch (err) {
          if (checkQuotaError(err)) {
            quotaHit = true;
            return rec;
          }
          placeId = "";
        }
      }

      if (!placeId && !quotaHit) {
        try {
          const { places } = await Place.searchByText({
            textQuery: `${rec.name} near ${anchor.label}`,
            fields: ["id", "displayName", "location"],
            locationBias: {
              center: { lat: anchor.lat, lng: anchor.lng },
              radius: 10000,
            },
            maxResultCount: 1,
          });
          if (places && places.length > 0) {
            const match = places[0];
            placeId = normalizePlaceId(match.id);
            if (match.location) {
              location = {
                lat: match.location.lat(),
                lng: match.location.lng(),
              };
            }
          }
        } catch (err) {
          if (checkQuotaError(err)) {
            quotaHit = true;
          } else {
            console.warn("Fallback searchByText failed for:", rec.name, err);
          }
        }
      }

      return {
        ...rec,
        placeId,
        location,
      };
    })
  );

  return hydrated;
}
