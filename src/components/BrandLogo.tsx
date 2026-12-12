export function BrandLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="askmapsGlobalGrad"
          x1="4"
          y1="4"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="9"
        fill="url(#askmapsGlobalGrad)"
      />
      {/* Global latitude/longitude arcs */}
      <circle
        cx="18"
        cy="18"
        r="10"
        stroke="white"
        strokeOpacity="0.9"
        strokeWidth="1.6"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="4.6"
        ry="10"
        stroke="white"
        strokeOpacity="0.75"
        strokeWidth="1.35"
      />
      <path
        d="M8.5 18H27.5"
        stroke="white"
        strokeOpacity="0.75"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Pin / Compass Center */}
      <circle cx="18" cy="18" r="2.75" fill="#10B981" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
