import { AlertTriangle, CheckCircle2, KeyRound, X } from "lucide-react";

interface SetupModalProps {
  open: boolean;
  hasEnvMapsKey: boolean;
  hasEnvGeminiKey: boolean;
  onClose: () => void;
}

export function SetupModal({
  open,
  hasEnvMapsKey,
  hasEnvGeminiKey,
  onClose,
}: SetupModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Environment Configuration"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                API Configuration Needed
              </h2>
              <p className="text-xs text-slate-500">
                Verify your environment secrets to run live Maps &amp; AI
                queries.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup instructions"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            {hasEnvGeminiKey ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>
              <code className="font-mono-tabular">GEMINI_API_KEY</code>:{" "}
              {hasEnvGeminiKey ? "Configured" : "Not detected in Secrets"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {hasEnvMapsKey ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>
              <code className="font-mono-tabular">
                VITE_GOOGLE_MAPS_API_KEY
              </code>
              : {hasEnvMapsKey ? "Configured" : "Not detected in Secrets"}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-slate-600">
          <p>
            Configure <code className="font-mono-tabular">GEMINI_API_KEY</code>{" "}
            and{" "}
            <code className="font-mono-tabular">VITE_GOOGLE_MAPS_API_KEY</code>{" "}
            in the <strong>Settings &gt; Secrets</strong> panel (or{" "}
            <code className="font-mono-tabular">.env</code> for local runs).
          </p>
          <p>
            For <code className="font-mono-tabular">VITE_GOOGLE_MAPS_API_KEY</code>
            , ensure <strong>Maps JavaScript API</strong>,{" "}
            <strong>Places API (New)</strong>, <strong>Places UI Kit</strong>,
            and <strong>Routes API</strong> are enabled on your Google Cloud
            project.
          </p>
        </div>

        <div className="flex justify-end border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
