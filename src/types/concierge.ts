export type TravelMode = "DRIVING" | "WALKING";

export interface AnchorLocation {
  lat: number;
  lng: number;
  label: string;
}

export interface LiveWeather {
  temperatureC: number;
  conditionLabel: string;
  isRainy: boolean;
  windKmh: number;
}

export interface RecommendedPlace {
  name: string;
  placeId: string;
  matchScore: number;
  vibeSummary: string;
  conditionFit: string;
  estimatedTravelTime: string;
  mapsUri?: string;
  location?: { lat: number; lng: number };
}

export interface GroundingSource {
  title: string;
  uri: string;
  placeId: string;
  reviewUris?: string[];
}

export interface ConciergeResponse {
  executiveSummary: string;
  recommendations: RecommendedPlace[];
  groundingSources: GroundingSource[];
  rawModelText: string;
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface RouteMetrics {
  durationText: string;
  distanceText: string;
}
