import type {
  AnchorLocation,
  ChatTurn,
  ConciergeResponse,
  TravelMode,
} from "../types/concierge";

export async function askConcierge(params: {
  query: string;
  anchor: AnchorLocation;
  localTime: string;
  weatherSummary: string;
  travelMode: TravelMode;
  history: ChatTurn[];
}): Promise<ConciergeResponse> {
  const res = await fetch("/api/concierge", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: params.query,
      anchor: params.anchor,
      localTime: params.localTime,
      weatherSummary: params.weatherSummary,
      travelMode: params.travelMode,
      history: params.history,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Concierge request failed (${res.status})`);
  }

  return data as ConciergeResponse;
}
