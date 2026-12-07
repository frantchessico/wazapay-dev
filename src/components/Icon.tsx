const paths = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  send: <><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" /></>,
  bolt: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  card: <><rect x="2" y="5" width="20" height="14" /><path d="M2 10h20" /></>,
  home: <><path d="M3 21h18" /><path d="M5 21V10l7-6 7 6v11" /><path d="M10 21v-6h4v6" /></>,
  request: <><path d="M12 21V9" /><path d="M7 14l5-5 5 5" /><path d="M5 3h14" /></>,
  check: <path d="M5 12l5 5L20 7" />,
  download: <><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" /></>,
  lock: <><rect x="4" y="11" width="16" height="10" /><path d="M8 11V7a4 4 0 018 0v4" /></>,
  bars: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  bell: <><path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 01-3.4 0" /></>,
  shield: <><circle cx="12" cy="12" r="9" /><path d="M9 12l2 2 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  phone: <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z" />,
  mail: <><rect x="2" y="4" width="20" height="16" /><path d="M22 6l-10 7L2 6" /></>,
  chat: <path d="M21 11.5a8.4 8.4 0 01-9 8.4 8.6 8.6 0 01-3.9-.9L3 21l1.9-5.1A8.4 8.4 0 1121 11.5z" />,
  pin: <><path d="M12 22s7-6.3 7-12a7 7 0 10-14 0c0 5.7 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
  store: <><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9h18" /><path d="M9 20v-6h6v6" /></>,
  terminal: <><rect x="5" y="2" width="14" height="20" /><path d="M9 6h6M9 18h6" /><path d="M9 10h6v4H9z" /></>,
  link: <><path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1" /><path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" /></>,
  code: <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />,
  copy: <><rect x="9" y="9" width="13" height="13" /><path d="M5 15H3V3h12v2" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  // Redes sociais, no mesmo traço recto dos outros ícones.
  instagram: <><rect x="3" y="3" width="18" height="18" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  facebook: <path d="M15 3h-3a4 4 0 00-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7.5a1 1 0 011-1h3z" />,
  linkedin: <><path d="M3 9h4v12H3z" /><path d="M5 3.5h.01" /><path d="M10 9h4v1.8A4.5 4.5 0 0121 14v7h-4v-6a2 2 0 00-4 0v6h-3z" /></>,
  x: <><path d="M4 4h4.5L20 20h-4.5z" /><path d="M19.5 4l-6.4 7.2M4.5 20l6.4-7.2" /></>,
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 11-3.5-3.5M14 3c.6 2.6 2.6 4.4 5 4.6" />,
  youtube: <><rect x="2" y="5" width="20" height="14" /><path d="M10 9l5 3-5 3z" /></>,
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 22, stroke = 2, className }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
