import type { JSX } from "react"

export type ArtName = "critic" | "opal" | "planet" | "brain" | "chess" | "island"

/** One small drawing for each project, on a 120 x 120 square. */
export const ART: Record<ArtName, JSX.Element> = {
  // A page with two numbered pins on it
  critic: (
    <>
      <rect x="16" y="24" width="88" height="72" rx="8" fill="#3b2f52" />
      <path d="M16 32a8 8 0 0 1 8-8h72a8 8 0 0 1 8 8v6H16Z" fill="#6a5594" />
      <g fill="#d9cdf2">
        <circle cx="25" cy="31" r="2.4" />
        <circle cx="33" cy="31" r="2.4" />
        <circle cx="41" cy="31" r="2.4" />
      </g>
      <rect x="25" y="47" width="36" height="7" rx="3.5" fill="#d9cdf2" />
      <rect x="25" y="60" width="26" height="5" rx="2.5" fill="#8d79b8" />
      <rect x="25" y="70" width="30" height="5" rx="2.5" fill="#8d79b8" />
      <rect x="68" y="47" width="28" height="38" rx="5" fill="#8d79b8" />
      <g fontSize="13" fontWeight="800" textAnchor="middle">
        <circle cx="62" cy="50" r="10" fill="#ffbd59" />
        <text x="62" y="54.6" fill="#2a1a05">1</text>
        <circle cx="93" cy="82" r="10" fill="#ffbd59" />
        <text x="93" y="86.6" fill="#2a1a05">2</text>
      </g>
    </>
  ),
  // A cut opal: every facet its own colour
  opal: (
    <>
      <path d="M38 26H82L104 52L60 102L16 52Z" fill="#7fd6cf" />
      <path d="M38 26L46 52H16Z" fill="#f7b9d3" />
      <path d="M38 26H60L46 52Z" fill="#fbe3b5" />
      <path d="M60 26L74 52H46Z" fill="#b9ecdf" />
      <path d="M60 26H82L74 52Z" fill="#a8c8fb" />
      <path d="M82 26L104 52H74Z" fill="#cfb4f5" />
      <path d="M16 52H46L60 102Z" fill="#e58fb6" />
      <path d="M46 52H74L60 102Z" fill="#7fd6cf" />
      <path d="M74 52H104L60 102Z" fill="#8f9bee" />
      <path d="M96 14Q97.500 21.500 105 23Q97.500 24.500 96 32Q94.500 24.500 87 23Q94.500 21.500 96 14Z" fill="#fff6df" />
    </>
  ),
  // A ringed planet: the back of the ring, the planet, then the front of the ring
  planet: (
    <>
      <g fill="#fff6df">
        <circle cx="18" cy="26" r="1.8" />
        <circle cx="98" cy="20" r="2.2" />
        <circle cx="104" cy="92" r="1.6" />
        <circle cx="28" cy="100" r="2" />
        <circle cx="58" cy="12" r="1.4" />
      </g>
      <g transform="rotate(-20 60 60)">
        <path d="M10 60A50 14 0 0 1 110 60" fill="none" stroke="#f0c98a" strokeWidth="6" />
        <circle cx="60" cy="60" r="29" fill="#5d7fe0" />
        <path d="M33.500 48Q60 57 86.500 48A29 29 0 0 0 78 37.300Q60 43 42 37.300A29 29 0 0 0 33.500 48Z" fill="#88a5f5" />
        <path d="M34 72.800Q60 82 86 72.800A29 29 0 0 1 34 72.800Z" fill="#3d58b0" />
        <path d="M10 60A50 14 0 0 0 110 60" fill="none" stroke="#ffbd59" strokeWidth="6" />
      </g>
    </>
  ),
  // Files as lights, joined by lines, around one centre
  brain: (
    <>
      <circle cx="60" cy="60" r="44" fill="none" stroke="#b5623a" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      <g stroke="#b5623a" strokeWidth="2.500">
        <path d="M60 60L30 36M60 60L88 32M60 60L98 68M60 60L72 96M60 60L30 86M60 60L50 20M30 36L50 20M88 32L98 68M72 96L30 86M88 32L50 20" />
      </g>
      <circle cx="60" cy="60" r="14" fill="#ff9a5c" />
      <circle cx="60" cy="60" r="6" fill="#fff0dc" />
      <g fill="#ffbd59">
        <circle cx="30" cy="36" r="7" />
        <circle cx="88" cy="32" r="8" />
        <circle cx="98" cy="68" r="6" />
        <circle cx="72" cy="96" r="7" />
        <circle cx="30" cy="86" r="8" />
        <circle cx="50" cy="20" r="5" />
      </g>
    </>
  ),
  // A pawn, and the move the model expects next
  chess: (
    <>
      <path d="M12 104L30 78H66L60 104Z" fill="#d8c3a0" />
      <path d="M60 104L66 78H92L108 104Z" fill="#7a5a3a" />
      <path d="M30 78L42 60H70L66 78Z" fill="#7a5a3a" />
      <path d="M66 78L70 60H82L92 78Z" fill="#d8c3a0" />
      <g fill="none" stroke="#ffbd59" strokeWidth="2.500" strokeDasharray="4 4" strokeLinejoin="round">
        <circle cx="82" cy="24" r="8" />
        <path d="M74 60C78 52 79 44 77 34H87C85 44 86 52 90 60Z" />
      </g>
      <path d="M22 97C30 85 32 74 29 60H51C48 74 50 85 58 97Z" fill="#f6ead2" />
      <rect x="25" y="55" width="30" height="7" rx="3.500" fill="#fffaf0" />
      <circle cx="40" cy="43" r="13" fill="#f6ead2" />
      <rect x="18" y="94" width="44" height="9" rx="4.500" fill="#fffaf0" />
    </>
  ),
  // A low-poly island in the sea
  island: (
    <>
      <circle cx="92" cy="28" r="10" fill="#ffd98a" />
      <ellipse cx="60" cy="90" rx="52" ry="15" fill="#2f7f95" />
      <ellipse cx="60" cy="86" rx="42" ry="11" fill="#e6cf9c" />
      <path d="M24 84L50 30L62 84Z" fill="#4f9a68" />
      <path d="M50 30L62 84L82 80Z" fill="#2f6b4a" />
      <path d="M42 46.600L50 30L60.200 46.200L52 52L47 45Z" fill="#fffaf0" />
      <path d="M62 84L82 52L88 85Z" fill="#6bb37e" />
      <path d="M82 52L88 85L98 82Z" fill="#3f8159" />
      <path d="M30 84L36 73L42 84Z" fill="#c4574a" />
      <rect x="32" y="82" width="8" height="7" fill="#fbe8c6" />
    </>
  ),
}
