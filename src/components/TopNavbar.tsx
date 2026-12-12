import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export type NavSection = "concierge" | "map" | "examples" | "context";

interface TopNavbarProps {
  activeNav: NavSection;
  onNavigate: (section: NavSection) => void;
  onResetSearch: () => void;
  hasResults: boolean;
  hasMissingKey: boolean;
  onOpenSetup: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: "concierge", label: "Concierge" },
  { id: "map", label: "Map View" },
  { id: "examples", label: "Prompts" },
  { id: "context", label: "Anchor" },
];

export function TopNavbar({
  activeNav,
  onNavigate,
  onResetSearch,
  hasResults,
  hasMissingKey,
  onOpenSetup,
}: TopNavbarProps) {
  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-blue-900/20 bg-gradient-to-r from-blue-800 via-blue-700 to-emerald-700 px-4 text-white shadow-xs sm:px-6">
      {/* Zone 1: Logo + Brand Wordmark */}
      <button
        type="button"
        onClick={() => onNavigate("concierge")}
        className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap shrink-0"
      >
        <BrandLogo className="h-8 w-8 shrink-0" />
        <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold tracking-tight text-white sm:text-lg">
          AskMaps_Global
        </span>
      </button>

      {/* Zone 2: Clean Single-Line Navigation Links */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:flex items-center gap-6 text-sm font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? "border-emerald-300 text-white"
                  : "border-transparent text-blue-100 hover:border-emerald-200/70 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center gap-2 shrink-0">
        {hasMissingKey ? (
          <button
            type="button"
            onClick={onOpenSetup}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Setup Keys
          </button>
        ) : (
          <button
            type="button"
            onClick={onResetSearch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {hasResults ? "New Search" : "Ask Concierge"}
          </button>
        )}
      </div>
    </header>
  );
}
