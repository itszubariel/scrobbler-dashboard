import type { ReactNode, SVGProps } from "react";

function Svg(props: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  const { children, ...rest } = props;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

const PATHS: Record<string, ReactNode> = {
  overview: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  recent: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  charts: <path d="M5 20V11M12 20V4M19 20v-6" />,
  taste: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 12V3M12 12l7.8 4.5" />
    </>
  ),
  streaks: <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />,
  insights: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  discover: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  wrapped: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M10 9l5 3-5 3z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
};

export function Icon({ name, ...rest }: { name: string } & SVGProps<SVGSVGElement>) {
  return <Svg {...rest}>{PATHS[name]}</Svg>;
}

export function ThemeIcons() {
  return (
    <>
      <Svg className="icon-moon" width="16" height="16">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </Svg>
      <Svg className="icon-sun" width="16" height="16">
        <circle cx="12" cy="12" r="5" />
        <path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
      </Svg>
    </>
  );
}

export function Vinyl({ logo = true }: { logo?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <circle className="v-disc" cx="100" cy="100" r="98" />
      {[84, 74, 64, 54].map((r) => (
        <circle key={r} className="v-groove" cx="100" cy="100" r={r} />
      ))}
      <circle className="v-label" cx="100" cy="100" r="34" />
      {logo ? (
        <image href="/logo.png" x="72" y="72" width="56" height="56" />
      ) : (
        <circle cx="100" cy="100" r="5" fill="#1a1a1a" />
      )}
    </svg>
  );
}

export function Mascot({ className = "" }: { className?: string }) {
  return (
    <div className={`mascot ${className}`} aria-hidden="true">
      <svg viewBox="0 0 220 220">
        <g className="mascot-spin">
          <circle className="v-disc" cx="110" cy="110" r="100" />
          {[88, 78, 68].map((r) => (
            <circle key={r} className="v-groove" cx="110" cy="110" r={r} />
          ))}
        </g>
        <circle className="v-label" cx="110" cy="110" r="52" />
        <g className="mascot-face">
          <g className="mascot-eyes">
            <ellipse cx="91" cy="104" rx="7" ry="9" fill="#1a1a1a" />
            <ellipse cx="129" cy="104" rx="7" ry="9" fill="#1a1a1a" />
            <circle cx="93.5" cy="100" r="2.4" fill="#fff" />
            <circle cx="131.5" cy="100" r="2.4" fill="#fff" />
          </g>
          <circle cx="78" cy="121" r="7" fill="#ee8dbb" />
          <circle cx="142" cy="121" r="7" fill="#ee8dbb" />
          <path d="M99 120q11 12 22 0" fill="none" stroke="#1a1a1a" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <path className="mascot-star s1" d="M26 36l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" />
        <path className="mascot-star s2" d="M192 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
        <path className="mascot-star s3" d="M186 176l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      </svg>
    </div>
  );
}

const NOTE_PATHS = [
  "M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
  "M8 18V4l10 2v12M8 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
];

export function FloatNotes() {
  return (
    <div className="float-notes" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="float-note"
          style={{ "--i": i } as React.CSSProperties}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={NOTE_PATHS[i % 2]} />
        </svg>
      ))}
    </div>
  );
}
