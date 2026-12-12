import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_PROMPT = `You are AskMaps AI, an expert conversational geospatial concierge.
You have access to Google Maps Grounding to look up real places, live opening hours, ratings, contributor reviews, and distances around the user's anchor coordinates.

Your job:
1. Evaluate candidate places against ALL constraints in the user's request and conversation history:
   - Estimated travel time and distance from the user's anchor coordinates (factoring in requested travel mode).
   - Live opening hours against the user's current local time (explicitly flag if a place is closed now or closing within 60 minutes!).
   - Specific requested amenities (e.g., Wi-Fi, covered or indoor seating, parking, vegan options, quiet atmosphere).
   - Review-derived "vibe" synthesized from contributor reviews.
   - Real-world weather/conditions provided in the context (e.g., prioritize covered/indoor spots if raining or hot/cold).
2. Recommend the top 3 to 5 best-matching real places from Google Maps, ranked from best match to lowest.

CRITICAL OUTPUT FORMAT:
Return ONLY a valid JSON object inside a \`\`\`json ... \`\`\` code block with NO trailing commentary outside the fence:
\`\`\`json
{
  "executiveSummary": "2-3 concise, concrete sentences explaining why the top picks fit the constraints, weather, hours, and travel time.",
  "recommendations": [
    {
      "name": "Exact Place Name",
      "placeId": "Place ID from Google Maps grounding if available, otherwise empty string",
      "matchScore": 95,
      "vibeSummary": "1-2 sentence synthesis of contributor review vibe and atmosphere.",
      "conditionFit": "Concise note on weather/hours/logistics fit (e.g., Open until 10 PM · Covered patio · Quiet Wi-Fi; or Closing in 40 mins)",
      "estimatedTravelTime": "e.g., 9 min drive"
    }
  ]
}
\`\`\``;

interface ConciergeRequestBody {
  query?: string;
  anchor?: { lat: number; lng: number; label: string };
  localTime?: string;
  weatherSummary?: string;
  travelMode?: "DRIVING" | "WALKING";
  history?: Array<{ role: "user" | "model"; text: string }>;
}

interface RawGroundingChunk {
  maps?: {
    title?: string;
    uri?: string;
    placeId?: string;
    placeAnswerSources?: {
      reviewSnippets?: Array<{
        authorAttribution?: { displayName?: string };
        relativePublishTimeDescription?: string;
        uri?: string;
      }>;
    };
  };
}

function extractJsonBlock(text: string): {
  executiveSummary?: string;
  recommendations?: Array<Record<string, unknown>>;
} | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

function normalizePlaceId(id?: string | null): string {
  if (!id) return "";
  return id.replace(/^places\//, "").trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post("/api/concierge", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured in Secrets. Please set GEMINI_API_KEY in the Secrets panel.",
      });
      return;
    }

    const body = (req.body || {}) as ConciergeRequestBody;
    const query = typeof body.query === "string" ? body.query.trim() : "";
    const anchor = body.anchor;

    if (
      !query ||
      !anchor ||
      typeof anchor.lat !== "number" ||
      typeof anchor.lng !== "number"
    ) {
      res.status(400).json({
        error: "Missing required query or anchor coordinates.",
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const contextualPrompt = [
        `Anchor Location: ${anchor.label || "Selected Point"} (${anchor.lat.toFixed(5)}, ${anchor.lng.toFixed(5)})`,
        `Current Local Time: ${body.localTime || new Date().toLocaleString()}`,
        `Live Weather Conditions: ${body.weatherSummary || "Unavailable"}`,
        `Preferred Travel Mode: ${body.travelMode === "WALKING" ? "WALKING" : "DRIVING"}`,
        `User Request: ${query}`,
      ].join("\n");

      const safeHistory = Array.isArray(body.history)
        ? body.history
            .filter(
              (turn) =>
                (turn.role === "user" || turn.role === "model") &&
                typeof turn.text === "string" &&
                turn.text.trim().length > 0
            )
            .slice(-8)
        : [];

      const contents = [
        ...safeHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: "user" as const,
          parts: [{ text: contextualPrompt }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: anchor.lat,
                longitude: anchor.lng,
              },
              languageCode: "en_US",
            },
          },
        },
      });

      const rawText = response.text || "";
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
      const rawChunks: RawGroundingChunk[] = Array.isArray(
        groundingMetadata?.groundingChunks
      )
        ? (groundingMetadata.groundingChunks as RawGroundingChunk[])
        : [];

      const groundingSources = rawChunks
        .filter((c) => Boolean(c?.maps))
        .map((c) => ({
          title: c.maps?.title || "",
          uri: c.maps?.uri || "",
          placeId: normalizePlaceId(c.maps?.placeId),
          reviewUris: (c.maps?.placeAnswerSources?.reviewSnippets || [])
            .map((r) => r.uri || "")
            .filter(Boolean),
        }))
        .filter((s) => Boolean(s.title || s.placeId || s.uri));

      const parsed = extractJsonBlock(rawText);
      let recommendations = Array.isArray(parsed?.recommendations)
        ? parsed.recommendations
            .map((rec) => {
              const name = String(rec.name || "").trim();
              if (!name) return null;

              let placeId = normalizePlaceId(
                typeof rec.placeId === "string" ? rec.placeId : ""
              );

              if (!placeId) {
                const lower = name.toLowerCase();
                const matched = groundingSources.find(
                  (src) =>
                    src.title.toLowerCase().includes(lower) ||
                    lower.includes(src.title.toLowerCase())
                );
                if (matched?.placeId) {
                  placeId = matched.placeId;
                }
              }

              const sourceMatch = groundingSources.find(
                (src) =>
                  (placeId && src.placeId === placeId) ||
                  src.title.toLowerCase() === name.toLowerCase()
              );

              return {
                name,
                placeId,
                matchScore: Math.min(
                  100,
                  Math.max(1, Number(rec.matchScore) || 85)
                ),
                vibeSummary: String(rec.vibeSummary || ""),
                conditionFit: String(rec.conditionFit || ""),
                estimatedTravelTime: String(rec.estimatedTravelTime || ""),
                mapsUri: sourceMatch?.uri || "",
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
        : [];

      if (recommendations.length === 0 && groundingSources.length > 0) {
        recommendations = groundingSources.slice(0, 5).map((src, idx) => ({
          name: src.title || `Recommended Place #${idx + 1}`,
          placeId: src.placeId,
          matchScore: 90 - idx * 4,
          vibeSummary: "Grounded Google Maps match for your request.",
          conditionFit: "Verified via Google Maps",
          estimatedTravelTime: "Nearby",
          mapsUri: src.uri,
        }));
      }

      res.json({
        executiveSummary:
          parsed?.executiveSummary ||
          rawText.replace(/```json[\s\S]*?```/gi, "").trim() ||
          "Here are the top Google Maps matches based on your criteria.",
        recommendations,
        groundingSources,
        rawModelText: rawText,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      let status =
        typeof errorObj?.status === "number" && errorObj.status >= 400
          ? errorObj.status
          : 500;
      let message =
        errorObj?.message || "Failed to query Gemini Google Maps grounding.";

      try {
        const parsedErr = JSON.parse(message);
        if (parsedErr?.error?.message) {
          message = String(parsedErr.error.message);
        }
        if (typeof parsedErr?.error?.code === "number") {
          status = parsedErr.error.code;
        }
      } catch {
        // Keep original message if not JSON-encoded
      }

      if (status === 429) {
        message =
          "Gemini API quota exceeded for the current key. You can check or select a billing-enabled API key in Settings > Secrets.";
      }

      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("/{*splat}", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AskMaps AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
