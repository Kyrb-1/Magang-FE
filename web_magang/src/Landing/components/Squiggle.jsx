export default function Squiggle() {
  return (
    <svg
      viewBox="0 0 300 18"
      className="absolute -bottom-1 left-0 h-3 w-full"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M3 12.5c38-8 78-8.5 115-2 34 6 68 6.5 104-2 24-5.6 48-5 72 1"
        stroke="url(#headline-squiggle)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient
          id="headline-squiggle"
          x1="0"
          y1="0"
          x2="300"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#16a34a" />
          <stop offset="0.55" stopColor="#65a30d" />
          <stop offset="1" stopColor="#a3e635" />
        </linearGradient>
      </defs>
    </svg>
  );
}
