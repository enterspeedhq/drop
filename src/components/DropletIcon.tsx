export function DropletIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Arrow pointing down into container */}
      <path d="M12 3v13m0 0l-4-4m4 4l4-4" />
      {/* Container/tray at bottom */}
      <path d="M3 19h18v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2z" />
      <path d="M5 19V9a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v10" />
    </svg>
  );
}
