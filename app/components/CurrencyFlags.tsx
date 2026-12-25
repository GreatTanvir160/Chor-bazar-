import React from "react";

export function FlagBD({ className = "w-4 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 14"
      className={`inline-block rounded-[2px] overflow-hidden shadow-xs shrink-0 ring-1 ring-white/15 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Bangladesh Flag"
    >
      <rect width="20" height="14" fill="#006A4E" />
      <circle cx="9" cy="7" r="4.2" fill="#F42A41" />
    </svg>
  );
}

export function FlagUS({ className = "w-4 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 14"
      className={`inline-block rounded-[2px] overflow-hidden shadow-xs shrink-0 ring-1 ring-white/15 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="United States Flag"
    >
      {/* Red background */}
      <rect width="20" height="14" fill="#B22234" />
      {/* 6 White stripes */}
      <rect y="1.077" width="20" height="1.077" fill="#FFFFFF" />
      <rect y="3.231" width="20" height="1.077" fill="#FFFFFF" />
      <rect y="5.385" width="20" height="1.077" fill="#FFFFFF" />
      <rect y="7.538" width="20" height="1.077" fill="#FFFFFF" />
      <rect y="9.692" width="20" height="1.077" fill="#FFFFFF" />
      <rect y="11.846" width="20" height="1.077" fill="#FFFFFF" />
      {/* Blue canton */}
      <rect width="8.5" height="7.538" fill="#3C3B6E" />
      {/* Constellation dots */}
      <circle cx="2.1" cy="1.6" r="0.45" fill="#FFFFFF" />
      <circle cx="4.25" cy="1.6" r="0.45" fill="#FFFFFF" />
      <circle cx="6.4" cy="1.6" r="0.45" fill="#FFFFFF" />
      <circle cx="3.15" cy="2.9" r="0.45" fill="#FFFFFF" />
      <circle cx="5.3" cy="2.9" r="0.45" fill="#FFFFFF" />
      <circle cx="2.1" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="4.25" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="6.4" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="3.15" cy="5.5" r="0.45" fill="#FFFFFF" />
      <circle cx="5.3" cy="5.5" r="0.45" fill="#FFFFFF" />
      <circle cx="2.1" cy="6.8" r="0.4" fill="#FFFFFF" />
      <circle cx="4.25" cy="6.8" r="0.4" fill="#FFFFFF" />
      <circle cx="6.4" cy="6.8" r="0.4" fill="#FFFFFF" />
    </svg>
  );
}

