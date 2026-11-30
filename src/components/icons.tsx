import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, children, ...props }: IconProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: decorative icons are aria-hidden; titled ones render <title>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** Santa in his sleigh, pulled by a red-nosed reindeer, flying left (west). */
export function SleighIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 170 84" {...props}>
      {/* sparkle trail */}
      <g fill="#ffe28a">
        <circle cx="164" cy="40" r="2.5" />
        <circle cx="158" cy="52" r="1.8" />
        <circle cx="166" cy="60" r="1.4" />
      </g>
      {/* harness */}
      <path
        d="M40 46 C55 54 62 52 72 50"
        stroke="#ffcf4a"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {/* reindeer */}
      <g>
        <path
          d="M14 14 l-4 -9 M14 14 l-9 -3 M14 14 l2 -10 M22 14 l3 -9 M22 14 l9 -3 M22 14 l-1 -10"
          stroke="#8a5a2b"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="36" cy="44" rx="19" ry="11" fill="#b9773f" />
        <path
          d="M22 52 l-4 12 M30 54 l-1 12 M42 54 l2 12 M50 50 l6 10"
          stroke="#8a5a2b"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M22 40 C18 32 16 28 18 24"
          stroke="#b9773f"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="18" cy="22" r="10" fill="#c98a4f" />
        <ellipse
          cx="22"
          cy="13"
          rx="4"
          ry="2.5"
          fill="#c98a4f"
          transform="rotate(30 22 13)"
        />
        <circle cx="16" cy="20" r="2" fill="#2b1a10" />
        <circle cx="16.7" cy="19.3" r="0.7" fill="#fff" />
        <ellipse
          cx="22"
          cy="25"
          rx="2.4"
          ry="1.4"
          fill="#ff9aa8"
          opacity="0.8"
        />
        <circle cx="8.5" cy="25" r="5.5" fill="#ff3355" opacity="0.35" />
        <circle cx="8.5" cy="25" r="3.8" fill="#ff3355" />
        <circle cx="7.4" cy="23.8" r="1.1" fill="#fff" opacity="0.9" />
        <path
          d="M56 40 l5 -4"
          stroke="#fff3e0"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M26 38 h22"
          stroke="#e23d4f"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="34" cy="41" r="2.4" fill="#ffcf4a" />
      </g>
      {/* gift sack */}
      <circle cx="138" cy="36" r="15" fill="#9c6b3c" />
      <path
        d="M128 24 q10 -8 20 0"
        stroke="#7a4f27"
        strokeWidth="3"
        fill="none"
      />
      <rect x="128" y="14" width="13" height="12" rx="2" fill="#3cc9a3" />
      <rect x="133" y="14" width="3" height="12" fill="#fff6d6" />
      <rect x="140" y="18" width="11" height="10" rx="2" fill="#e8313f" />
      <rect x="144.5" y="18" width="2.5" height="10" fill="#ffe28a" />
      {/* santa */}
      <g>
        <circle cx="108" cy="38" r="15" fill="#e8313f" />
        <path
          d="M95 44 h26"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="104" cy="22" r="10" fill="#ffd6b8" />
        <path
          d="M93 24 q0 16 11 17 q11 -1 11 -17 q-5 6 -11 6 q-6 0 -11 -6z"
          fill="#fff"
        />
        <ellipse cx="104" cy="26" rx="5" ry="2.4" fill="#fff" />
        <circle cx="104" cy="23.5" r="2" fill="#ff9e8f" />
        <path
          d="M100 19.5 q1 -1.5 2 0 M106 19.5 q1 -1.5 2 0"
          stroke="#2b1a10"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="98.5" cy="23" r="1.8" fill="#ffb3b3" opacity="0.8" />
        <path d="M93 16 q6 -16 22 -8 l-3 8z" fill="#e8313f" />
        <path
          d="M115 8 q8 2 7 10"
          stroke="#e8313f"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="122" cy="19" r="3.8" fill="#fff" />
        <path
          d="M92 16 q12 -4 24 0"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="94" cy="40" r="4.5" fill="#fff" />
      </g>
      {/* sleigh */}
      <path
        d="M78 48 q-12 -2 -10 -14 q2 -8 10 -4 q4 2 2 6 h70 q6 0 6 7 v6 q0 13 -13 13 h-52 q-11 0 -13 -14z"
        fill="#d9223a"
      />
      <path
        d="M82 50 h72"
        stroke="#ffcf4a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M80 58 q4 8 14 8 h48"
        stroke="#ff4e64"
        strokeWidth="2"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M70 76 h80 q10 0 10 -9"
        stroke="#ffcf4a"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M92 66 v10 M136 66 v10"
        stroke="#ffcf4a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M70 76 q-6 0 -6 -6"
        stroke="#ffcf4a"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="117" cy="58" r="4" fill="#ffcf4a" />
    </Svg>
  );
}

/** A cozy, snowy house with a glowing window and a wreath. */
export function HouseIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 100 100" {...props}>
      <g fill="#fff" opacity="0.9">
        <circle cx="72" cy="12" r="4" />
        <circle cx="78" cy="6" r="3" />
        <circle cx="84" cy="2" r="2" />
      </g>
      <rect x="64" y="20" width="12" height="20" rx="2" fill="#b4564a" />
      <rect x="62" y="17" width="16" height="6" rx="3" fill="#fff" />
      <rect x="18" y="46" width="64" height="44" rx="6" fill="#ffb38a" />
      <rect
        x="18"
        y="46"
        width="64"
        height="44"
        rx="6"
        fill="url(#wallShade)"
      />
      <defs>
        <linearGradient id="wallShade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#7a2b1c" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <path
        d="M8 50 L50 16 L92 50 q2 4 -3 5 H11 q-5 -1 -3 -5z"
        fill="#e8313f"
      />
      <path
        d="M10 50 L50 18 L90 50 q-6 6 -11 1 q-5 7 -11 1 q-6 7 -12 0 q-6 7 -12 0 q-6 7 -12 0 q-6 7 -11 0 q-5 6 -11 -2z"
        fill="#fff"
      />
      <rect x="27" y="58" width="18" height="16" rx="4" fill="#ffe28a" />
      <path d="M36 58 v16 M27 66 h18" stroke="#ffb347" strokeWidth="2" />
      <rect
        x="27"
        y="58"
        width="18"
        height="16"
        rx="4"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
      />
      <rect x="54" y="62" width="16" height="28" rx="8" fill="#1f9e7a" />
      <circle
        cx="62"
        cy="72"
        r="5.5"
        fill="none"
        stroke="#2fd08f"
        strokeWidth="3.4"
      />
      <circle cx="62" cy="77.5" r="1.8" fill="#e8313f" />
      <circle cx="66" cy="79" r="1.2" fill="#ffcf4a" />
      <path
        d="M2 92 q12 -6 24 0 q12 -6 24 0 q12 -6 24 0 q12 -6 24 0 v8 H2z"
        fill="#fff"
      />
      <g fill="#ff6b8b">
        <circle cx="22" cy="49" r="1.6" />
        <circle cx="34" cy="49" r="1.6" fill="#3cc9a3" />
        <circle cx="46" cy="49" r="1.6" fill="#ffcf4a" />
        <circle cx="58" cy="49" r="1.6" />
        <circle cx="70" cy="49" r="1.6" fill="#3cc9a3" />
        <circle cx="80" cy="49" r="1.6" fill="#ffcf4a" />
      </g>
    </Svg>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" {...props}>
      <rect x="8" y="26" width="48" height="32" rx="6" fill="#e8313f" />
      <rect x="4" y="18" width="56" height="12" rx="5" fill="#ff4d5e" />
      <rect x="28" y="18" width="8" height="40" fill="#ffe28a" />
      <path
        d="M32 18 C20 4 8 12 18 18z M32 18 C44 4 56 12 46 18z"
        fill="#ffcf4a"
      />
    </Svg>
  );
}

export function CookieIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" {...props}>
      <circle cx="32" cy="32" r="26" fill="#e0a15e" />
      <circle cx="32" cy="32" r="22" fill="#f0b878" />
      <g fill="#6b3b1c">
        <circle cx="22" cy="24" r="4" />
        <circle cx="40" cy="20" r="3" />
        <circle cx="42" cy="38" r="4.5" />
        <circle cx="26" cy="42" r="3.5" />
        <circle cx="33" cy="31" r="2.5" />
      </g>
      <path d="M50 14 a10 10 0 0 0 4 10 a26 26 0 0 0 -4 -10z" fill="#1d1640" />
    </Svg>
  );
}

export function ReindeerIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" {...props}>
      <path
        d="M20 22 l-6 -14 M20 22 l-12 -4 M20 22 l1 -15 M44 22 l6 -14 M44 22 l12 -4 M44 22 l-1 -15"
        stroke="#8a5a2b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse
        cx="14"
        cy="28"
        rx="6"
        ry="4"
        fill="#c98a4f"
        transform="rotate(-25 14 28)"
      />
      <ellipse
        cx="50"
        cy="28"
        rx="6"
        ry="4"
        fill="#c98a4f"
        transform="rotate(25 50 28)"
      />
      <ellipse cx="32" cy="36" rx="16" ry="18" fill="#c98a4f" />
      <circle cx="25" cy="32" r="2.8" fill="#2b1a10" />
      <circle cx="39" cy="32" r="2.8" fill="#2b1a10" />
      <circle cx="26" cy="31" r="0.9" fill="#fff" />
      <circle cx="40" cy="31" r="0.9" fill="#fff" />
      <ellipse cx="21" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity="0.7" />
      <ellipse cx="43" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity="0.7" />
      <circle cx="32" cy="46" r="7" fill="#ff3355" opacity="0.35" />
      <circle cx="32" cy="46" r="5" fill="#ff3355" />
      <circle cx="30.5" cy="44.5" r="1.4" fill="#fff" />
    </Svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" {...props}>
      <path
        d="M12 2 l2.9 6.3 6.9 .8 -5.1 4.7 1.4 6.8 -6.1 -3.5 -6.1 3.5 1.4 -6.8 -5.1 -4.7 6.9 -.8z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
