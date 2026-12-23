type GlyphProps = { size?: number };

const Glyph = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const LockGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <rect x="5" y="11" width="14" height="9" rx="2.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Glyph>
);

export const UnlockGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <rect x="5" y="11" width="14" height="9" rx="2.5" />
    <path d="M8 11V8a4 4 0 0 1 7.4-2.1" />
  </Glyph>
);

export const SearchGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.2-4.2" />
  </Glyph>
);

export const MicGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
    <path d="M12 18v3M9 21h6" />
  </Glyph>
);

export const ArrowGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Glyph>
);

export const TrashGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
    <path d="M9 7V4h6v3" />
  </Glyph>
);

export const Check = ({ size = 12 }: GlyphProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M2.5 7.5l3 3 6-7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PlusGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M12 5v14M5 12h14" />
  </Glyph>
);

export const ClockGlyph = ({ size }: GlyphProps) => (
  <Glyph size={size}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Glyph>
);