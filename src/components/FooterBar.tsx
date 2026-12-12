export function FooterBar() {
  return (
    <footer className="flex h-9 shrink-0 items-center justify-between border-t border-blue-200 bg-gradient-to-r from-blue-50 via-white to-emerald-50 px-4 text-xs text-slate-600 sm:px-6">
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-semibold text-blue-800 whitespace-nowrap">
          AskMaps_Global
        </span>
        <span aria-hidden="true" className="text-emerald-600">
          ·
        </span>
        <span className="truncate text-slate-600">
          Geospatial Concierge
        </span>
      </div>

      <p className="font-medium text-emerald-800 whitespace-nowrap shrink-0">
        Build By Nicholas Musau
      </p>
    </footer>
  );
}
