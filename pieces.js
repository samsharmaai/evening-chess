/**
 * Clean, flat 2D chunky rounded SVG chess pieces.
 * Designed with uniform lighting and no 3D perspective tilt or directional drop shadows
 * so pieces look crisp and balanced from both sides of the board (including Face-to-Face mode).
 *
 * White: flat icy-white (#e4eef5) with even slate-blue outline (#96b0c0) and cutouts (#4e6a7b).
 * Black: flat slate-teal (#3e5865) with uniform bright rim (#7899a7) and cutouts (#131f24).
 */

const CHESS_PIECE_SVGS = {
  w: {
    p: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M23.5 29 C21 35, 17 41.5, 17 48 C17 52.5, 22.5 55, 32 55 C41.5 55, 47 52.5, 47 48 C47 41.5, 43 35, 40.5 29 Z" fill="#e4eef5"/>
        <circle cx="32" cy="20.5" r="10.2" fill="#e4eef5"/>
      </g>
      <path d="M24 29.5 C26.5 31.8, 37.5 31.8, 40 29.5" fill="none" stroke="#92acbd" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    r: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M16 12 C16 10.5, 17.2 9.5, 18.8 9.5 L23 9.5 C24.3 9.5, 25.2 10.4, 25.2 11.7 L25.2 16 L28.8 16 L28.8 11.7 C28.8 10.4, 29.7 9.5, 31 9.5 L33 9.5 C34.3 9.5, 35.2 10.4, 35.2 11.7 L35.2 16 L38.8 16 L38.8 11.7 C38.8 10.4, 39.7 9.5, 41 9.5 L45.2 9.5 C46.8 9.5, 48 10.5, 48 12 L48 24 C48 26.8, 46 28.8, 43.2 29.5 L44.5 46 L46.5 46 C48.2 46, 49.5 47.3, 49.5 49 L49.5 51.5 C49.5 53.5, 48 55, 46 55 L18 55 C16 55, 14.5 53.5, 14.5 51.5 L14.5 49 C14.5 47.3, 15.8 46, 17.5 46 L19.5 46 L20.8 29.5 C18 28.8, 16 26.8, 16 24 Z" fill="#e4eef5" stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="21.5" y1="29.5" x2="42.5" y2="29.5" stroke="#92acbd" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="20" y1="46" x2="44" y2="46" stroke="#92acbd" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    n: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M21.5 49 C19.5 44, 21.5 38.5, 26 35.5 C24 35, 20.5 36.5, 18 36.5 C14 36.5, 11.5 33.5, 11.5 29.5 C11.5 26.5, 13.5 24, 16 21.5 L22 15.5 L21.5 10 C21.5 8.4, 23.4 7.8, 24.8 8.8 L29.8 12 C34 10.8, 40.5 11.4, 44.5 15.5 C49 20, 50 27.5, 50 37 L50 47.5 C50 52, 44.5 55, 35.5 55 C26.5 55, 21.5 52.8, 21.5 49 Z" fill="#e4eef5" stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M26 35.5 C29 35.5, 32 36.8, 33.8 38.8" fill="none" stroke="#92acbd" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="25.5" y="20.5" width="3.8" height="5.4" rx="1.9" fill="#4e6a7b"/>
    </svg>`,

    b: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <rect x="19" y="47.5" width="26" height="7.5" rx="3.75" fill="#e4eef5"/>
        <path d="M32 16.5 C23.5 20, 15.5 29.5, 15.5 38.5 C15.5 45, 21 48.5, 32 48.5 C43 48.5, 48.5 45, 48.5 38.5 C48.5 34.8, 47.3 31.2, 45.2 28.4 C44.2 27.1, 42.4 27.1, 41.2 28.3 L36.4 33.1 C35.2 34.3, 33.4 32.9, 34.2 31.3 L38.6 23.2 C39.3 21.9, 38.7 20.3, 37.5 19.4 C35.6 18.1, 33.8 17.2, 32 16.5 Z" fill="#e4eef5"/>
        <circle cx="32" cy="11.5" r="4.6" fill="#e4eef5"/>
      </g>
    </svg>`,

    q: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M18.5 46 L11.5 23.5 C10.9 21.6, 12.6 20, 14.4 20.8 L22 24.5 L21.2 14.8 C21 12.8, 23.4 11.8, 24.8 13.2 L30.2 19.5 L31.2 11.5 C31.5 9.8, 32.5 9.8, 32.8 11.5 L33.8 19.5 L39.2 13.2 C40.6 11.8, 43 12.8, 42.8 14.8 L42 24.5 L49.6 20.8 C51.4 20, 53.1 21.6, 52.5 23.5 L45.5 46 Z" fill="#e4eef5"/>
        <rect x="17.5" y="46.5" width="29" height="8.5" rx="4.25" fill="#e4eef5"/>
      </g>
      <circle cx="32" cy="36.5" r="3.6" fill="#4e6a7b"/>
    </svg>`,

    k: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#92acbd" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M29 8 L35 8 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#e4eef5"/>
        <path d="M32 24 C29 20, 22 19.2, 17 22 C11.8 25, 11 32.5, 14.8 38.5 C17.5 42.8, 19.5 45, 20.5 47.5 L43.5 47.5 C44.5 45, 46.5 42.8, 49.2 38.5 C53 32.5, 52.2 25, 47 22 C42 19.2, 35 20, 32 24 Z" fill="#e4eef5"/>
        <rect x="18.5" y="47" width="27" height="8" rx="4" fill="#e4eef5"/>
      </g>
      <path d="M30.2 10.5 L33.8 10.5 L33.8 13.7 L37 13.7 L37 17.3 L33.8 17.3 L33.8 20.5 L30.2 20.5 L30.2 17.3 L27 17.3 L27 13.7 L30.2 13.7 Z" fill="#4e6a7b"/>
    </svg>`
  },

  b: {
    p: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M23.5 29 C21 35, 17 41.5, 17 48 C17 52.5, 22.5 55, 32 55 C41.5 55, 47 52.5, 47 48 C47 41.5, 43 35, 40.5 29 Z" fill="#3e5865"/>
        <circle cx="32" cy="20.5" r="10.2" fill="#3e5865"/>
      </g>
      <path d="M23.5 29 C21 35, 17 41.5, 17 48 C17 52.5, 22.5 55, 32 55 C41.5 55, 47 52.5, 47 48 C47 41.5, 43 35, 40.5 29 Z" fill="#3e5865"/>
      <circle cx="32" cy="20.5" r="10.2" fill="#3e5865"/>
      <path d="M24 29.8 C26.8 32, 37.2 32, 40 29.8" fill="none" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    r: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M16 12 C16 10.5, 17.2 9.5, 18.8 9.5 L23 9.5 C24.3 9.5, 25.2 10.4, 25.2 11.7 L25.2 16 L28.8 16 L28.8 11.7 C28.8 10.4, 29.7 9.5, 31 9.5 L33 9.5 C34.3 9.5, 35.2 10.4, 35.2 11.7 L35.2 16 L38.8 16 L38.8 11.7 C38.8 10.4, 39.7 9.5, 41 9.5 L45.2 9.5 C46.8 9.5, 48 10.5, 48 12 L48 24 C48 26.8, 46 28.8, 43.2 29.5 L44.5 46 L46.5 46 C48.2 46, 49.5 47.3, 49.5 49 L49.5 51.5 C49.5 53.5, 48 55, 46 55 L18 55 C16 55, 14.5 53.5, 14.5 51.5 L14.5 49 C14.5 47.3, 15.8 46, 17.5 46 L19.5 46 L20.8 29.5 C18 28.8, 16 26.8, 16 24 Z" fill="#3e5865" stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="21.5" y1="29.5" x2="42.5" y2="29.5" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="20" y1="46" x2="44" y2="46" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    n: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M21.5 49 C19.5 44, 21.5 38.5, 26 35.5 C24 35, 20.5 36.5, 18 36.5 C14 36.5, 11.5 33.5, 11.5 29.5 C11.5 26.5, 13.5 24, 16 21.5 L22 15.5 L21.5 10 C21.5 8.4, 23.4 7.8, 24.8 8.8 L29.8 12 C34 10.8, 40.5 11.4, 44.5 15.5 C49 20, 50 27.5, 50 37 L50 47.5 C50 52, 44.5 55, 35.5 55 C26.5 55, 21.5 52.8, 21.5 49 Z" fill="#3e5865" stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M26 35.5 C29 35.5, 32 36.8, 33.8 38.8" fill="none" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="25.5" y="20.5" width="3.8" height="5.4" rx="1.9" fill="#131f24"/>
    </svg>`,

    b: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="19" y="47.5" width="26" height="7.5" rx="3.75" fill="#3e5865"/>
        <path d="M32 16.5 C23.5 20, 15.5 29.5, 15.5 38.5 C15.5 45, 21 48.5, 32 48.5 C43 48.5, 48.5 45, 48.5 38.5 C48.5 34.8, 47.3 31.2, 45.2 28.4 C44.2 27.1, 42.4 27.1, 41.2 28.3 L36.4 33.1 C35.2 34.3, 33.4 32.9, 34.2 31.3 L38.6 23.2 C39.3 21.9, 38.7 20.3, 37.5 19.4 C35.6 18.1, 33.8 17.2, 32 16.5 Z" fill="#3e5865"/>
        <circle cx="32" cy="11.5" r="4.6" fill="#3e5865"/>
      </g>
      <rect x="19" y="47.5" width="26" height="7.5" rx="3.75" fill="#3e5865"/>
      <path d="M32 16.5 C23.5 20, 15.5 29.5, 15.5 38.5 C15.5 45, 21 48.5, 32 48.5 C43 48.5, 48.5 45, 48.5 38.5 C48.5 34.8, 47.3 31.2, 45.2 28.4 C44.2 27.1, 42.4 27.1, 41.2 28.3 L36.4 33.1 C35.2 34.3, 33.4 32.9, 34.2 31.3 L38.6 23.2 C39.3 21.9, 38.7 20.3, 37.5 19.4 C35.6 18.1, 33.8 17.2, 32 16.5 Z" fill="#3e5865"/>
      <circle cx="32" cy="11.5" r="4.6" fill="#3e5865"/>
      <line x1="22" y1="47.5" x2="42" y2="47.5" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    q: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M18.5 46 L11.5 23.5 C10.9 21.6, 12.6 20, 14.4 20.8 L22 24.5 L21.2 14.8 C21 12.8, 23.4 11.8, 24.8 13.2 L30.2 19.5 L31.2 11.5 C31.5 9.8, 32.5 9.8, 32.8 11.5 L33.8 19.5 L39.2 13.2 C40.6 11.8, 43 12.8, 42.8 14.8 L42 24.5 L49.6 20.8 C51.4 20, 53.1 21.6, 52.5 23.5 L45.5 46 Z" fill="#3e5865"/>
        <rect x="17.5" y="46.5" width="29" height="8.5" rx="4.25" fill="#3e5865"/>
      </g>
      <path d="M18.5 46 L11.5 23.5 C10.9 21.6, 12.6 20, 14.4 20.8 L22 24.5 L21.2 14.8 C21 12.8, 23.4 11.8, 24.8 13.2 L30.2 19.5 L31.2 11.5 C31.5 9.8, 32.5 9.8, 32.8 11.5 L33.8 19.5 L39.2 13.2 C40.6 11.8, 43 12.8, 42.8 14.8 L42 24.5 L49.6 20.8 C51.4 20, 53.1 21.6, 52.5 23.5 L45.5 46 Z" fill="#3e5865"/>
      <rect x="17.5" y="46.5" width="29" height="8.5" rx="4.25" fill="#3e5865"/>
      <line x1="20.5" y1="46.5" x2="43.5" y2="46.5" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="32" cy="36.5" r="3.6" fill="#131f24"/>
    </svg>`,

    k: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#7899a7" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M29 8 L35 8 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#3e5865"/>
        <path d="M32 24 C29 20, 22 19.2, 17 22 C11.8 25, 11 32.5, 14.8 38.5 C17.5 42.8, 19.5 45, 20.5 47.5 L43.5 47.5 C44.5 45, 46.5 42.8, 49.2 38.5 C53 32.5, 52.2 25, 47 22 C42 19.2, 35 20, 32 24 Z" fill="#3e5865"/>
        <rect x="18.5" y="47" width="27" height="8" rx="4" fill="#3e5865"/>
      </g>
      <path d="M29 8 L35 8 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#3e5865"/>
      <path d="M32 24 C29 20, 22 19.2, 17 22 C11.8 25, 11 32.5, 14.8 38.5 C17.5 42.8, 19.5 45, 20.5 47.5 L43.5 47.5 C44.5 45, 46.5 42.8, 49.2 38.5 C53 32.5, 52.2 25, 47 22 C42 19.2, 35 20, 32 24 Z" fill="#3e5865"/>
      <rect x="18.5" y="47" width="27" height="8" rx="4" fill="#3e5865"/>
      <line x1="21.5" y1="47" x2="42.5" y2="47" stroke="#131f24" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M30.2 10.5 L33.8 10.5 L33.8 13.7 L37 13.7 L37 17.3 L33.8 17.3 L33.8 20.5 L30.2 20.5 L30.2 17.3 L27 17.3 L27 13.7 L30.2 13.7 Z" fill="#131f24"/>
    </svg>`
  }
};

function getPieceSvg(color, type) {
  return CHESS_PIECE_SVGS[color]?.[type] || '';
}
