const paths = {
  screen: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10 5.2h4" />
      <path d="M10.5 18.3h3" />
    </>
  ),
  battery: (
    <>
      <rect x="2.5" y="7" width="17" height="10" rx="2.2" />
      <path d="M21.5 10.5v3" />
      <path d="M10.8 9.2 8.4 12.4h3l-1 2.6 3.6-3.8h-3.1l1-2z" />
    </>
  ),
  camera: (
    <>
      <path d="M4.5 7.5h2.2l1.4-2h7.8l1.4 2h2.2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" />
      <circle cx="12" cy="13.2" r="3.4" />
    </>
  ),
  motherboard: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <rect x="8" y="8" width="8" height="8" rx="1.2" />
      <path d="M8 5.5v2.5M12 5.5v2.5M16 5.5v2.5M8 16v2.5M12 16v2.5M16 16v2.5M5.5 8H8M5.5 12H8M5.5 16H8M16 8h2.5M16 12h2.5M16 16h2.5" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
      <path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 13h.01M9 13h.01M12 13h.01M15 13h.01M18 13h.01M8 15.7h8" />
    </>
  ),
  ssd: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M7 9.5h6" />
      <path d="M7 12.5h4" />
      <path d="M7 18v2M11 18v2M15 18v2M19 18v2" />
    </>
  ),
  ram: (
    <>
      <rect x="2.5" y="7" width="19" height="9" rx="1.6" />
      <path d="M6 10v3M9 10v3M12 10v3M15 10v3M18 10v3" />
      <path d="M5 16v2.5M9 16v2.5M13 16v2.5M17 16v2.5M21 16v2.5" />
    </>
  ),
  gpu: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="11" cy="12" r="3.4" />
      <path d="M14.4 12H18" />
      <path d="M5 18v2.5M8.5 18v2.5" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <rect x="10" y="10" width="4" height="4" rx="0.6" />
      <path d="M9 3v3.5M12 3v3.5M15 3v3.5M9 17.5V21M12 17.5V21M15 17.5V21M3 9h3.5M3 12h3.5M3 15h3.5M17.5 9H21M17.5 12H21M17.5 15H21" />
    </>
  ),
  other: (
    <>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z" />,
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  bolt: <path d="M13 2 4.5 13.5H11l-1 8.5L18.5 10H12l1-8z" />,
  check: <path d="m4.5 12.5 5 5L20 7" />,
  box: (
    <>
      <path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z" />
      <path d="m3.7 7.4 8.3 4.7 8.3-4.7M12 12.1v9.2" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2.5 3.5h2.2l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h8.8a1.6 1.6 0 0 0 1.6-1.3l1.4-7.2H6" />
    </>
  ),
  wallet: (
    <>
      <path d="M20 8V6.5A2.5 2.5 0 0 0 17.5 4H5.5A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20h14a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 19.5 8z" />
      <path d="M3 7h17" />
      <circle cx="16.5" cy="13.5" r="1.2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M17.5 14.4a5.5 5.5 0 0 1 3 5.1" />
    </>
  ),
  tag: (
    <>
      <path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8L21 12l-8.5 8.5z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h11v10h-11z" />
      <path d="M13.5 10h4l3 3v3.5h-7z" />
      <circle cx="7" cy="18.5" r="1.7" />
      <circle cx="17.5" cy="18.5" r="1.7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
};

export default function Icon({ name, size = 20, strokeWidth = 1.7, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.other}
    </svg>
  );
}
