/**
 * Chunky, friendly, rounded 3D-styled inline SVG chess pieces
 * Inspired by modern dark-mode tactile chess aesthetics.
 * White: icy silver-white (#f3faff / #c5d6e2 / #83a1b4) with soft molded shading.
 * Black: slate-teal (#3e5865 / #577989 / #263841) with crisp bright slate rim (#7494a1)
 * for high legibility on dark charcoal-teal squares.
 */

const CHESS_PIECE_SVGS = {
  w: {
    p: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56" rx="14.5" ry="4" fill="#0b1316" opacity="0.35"/>
      <!-- Lower pear body -->
      <path d="M23.5 28.5 C21.5 34, 16.5 41.5, 16.5 47.5 C16.5 53.5, 23 56.5, 32 56.5 C41 56.5, 47.5 53.5, 47.5 47.5 C47.5 41.5, 42.5 34, 40.5 28.5 Z" fill="#c8d8e4"/>
      <!-- Subtle bottom shading lip -->
      <path d="M17.2 48.2 C18.5 53.5, 24.5 56.5, 32 56.5 C39.5 56.5, 45.5 53.5, 46.8 48.2 C44.5 51.8, 39 53.8, 32 53.8 C25 53.8, 19.5 51.8, 17.2 48.2 Z" fill="#9fb5c5"/>
      <!-- Neck collar shadow under head -->
      <path d="M23.5 29 C26 32.5, 38 32.5, 40.5 29 C38.5 34.5, 25.5 34.5, 23.5 29 Z" fill="#829fb2"/>
      <!-- Soft left highlight on body -->
      <path d="M24 34 C21.5 38.5, 19.5 43, 19.8 47.5 C21.2 44.5, 23.5 39, 26.2 35 Z" fill="#e6f1f8" opacity="0.7"/>
      <!-- Round plump head -->
      <circle cx="32" cy="20.5" r="10.8" fill="#d7e5ef"/>
      <path d="M22.5 23.5 A10.8 10.8 0 0 0 41.5 23.5 A10.8 10.8 0 0 1 22.5 23.5 Z" fill="#b4c8d7"/>
      <!-- Bright top-left specular highlight -->
      <ellipse cx="28.8" cy="16.2" rx="4.4" ry="3.4" transform="rotate(-24 28.8 16.2)" fill="#f6fbff"/>
    </svg>`,

    r: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="15" ry="4" fill="#0b1316" opacity="0.35"/>
      <!-- Lower cylinder tower -->
      <path d="M18.5 34 L45.5 34 L45.5 48.5 C45.5 53.5, 39.5 56.5, 32 56.5 C24.5 56.5, 18.5 53.5, 18.5 48.5 Z" fill="#c5d6e2"/>
      <!-- Bottom shade -->
      <path d="M18.5 48 C19.5 53, 25 56.5, 32 56.5 C39 56.5, 44.5 53, 45.5 48 C43.5 51.5, 38.5 53.5, 32 53.5 C25.5 53.5, 20.5 51.5, 18.5 48 Z" fill="#99b1c2"/>
      <!-- Shadow under turret overhang -->
      <path d="M18.5 36 C22 41, 42 41, 45.5 36 L45.5 40.5 C41.5 44, 22.5 44, 18.5 40.5 Z" fill="#829fb2"/>
      <!-- Turret outer cup -->
      <path d="M13 21.5 C13 15.5, 17 11.5, 22 11.5 L24 11.5 L24 15.5 L27 15.5 L27 10.5 L37 10.5 L37 15.5 L40 15.5 L40 11.5 L42 11.5 C47 11.5, 51 15.5, 51 21.5 L51 28.5 C51 35.5, 43 39.5, 32 39.5 C21 39.5, 13 35.5, 13 28.5 Z" fill="#d8e6f0"/>
      <!-- Bright top battlements rim -->
      <path d="M14.5 21 C14.5 16.5, 17.5 13, 22 13 L23 13 L23 17 L28 17 L28 12 L36 12 L36 17 L41 17 L41 13 L42 13 C46.5 13, 49.5 16.5, 49.5 21 C49.5 26.5, 42 30.5, 32 30.5 C22 30.5, 14.5 26.5, 14.5 21 Z" fill="#f4faff"/>
      <!-- Dark recessed inner well -->
      <ellipse cx="32" cy="23.5" rx="11.5" ry="6.2" fill="#6f8b9e"/>
      <path d="M21.2 25 C23.5 28.2, 40.5 28.2, 42.8 25 C40.5 29.8, 23.5 29.8, 21.2 25 Z" fill="#c5d6e2"/>
      <!-- Front curved lip highlight -->
      <path d="M15.5 29.5 C19.5 34, 25.5 35.8, 32 35.8 C38.5 35.8, 44.5 34, 48.5 29.5 C46 35, 39.5 38.2, 32 38.2 C24.5 38.2, 18 35, 15.5 29.5 Z" fill="#b0c5d4"/>
    </svg>`,

    n: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="34" cy="56.5" rx="15" ry="4" fill="#0b1316" opacity="0.35"/>
      <!-- Main chunky horse silhouette -->
      <path d="M22 50 C20 45, 22 39.5, 26.5 36.5 C24.5 36, 21 37.5, 18.5 37.5 C14.5 37.5, 12 34.5, 12 30.5 C12 27.5, 14 25, 16.5 22.5 L22.5 16.5 L22 10.5 C22 8.8, 24 8.2, 25.5 9.2 L30.5 12.5 C34.5 11.2, 41 11.8, 45 16 C49.5 20.5, 50.5 28, 50.5 37.5 L50.5 48 C50.5 53.5, 44 56.5, 35.5 56.5 C27 56.5, 22 54, 22 50 Z" fill="#ccdbe6"/>
      <!-- Bright white top highlight along ear, brow, snout, and crest -->
      <path d="M13.8 29.8 C13.8 27.8, 15.5 25.8, 18 23.2 L24.2 17 L23.8 11.8 L29.8 15 C34 13.5, 40.5 14, 44.2 17.8 C40 15.8, 33.5 15.8, 29.5 17.5 L25.5 20.5 L19 26.8 C17 28.8, 15.8 30.8, 16 33 C14.5 32.5, 13.8 31.2, 13.8 29.8 Z" fill="#f5fbff"/>
      <!-- Soft chin & lower base shadow -->
      <path d="M22 50 C23.5 54, 29 56.5, 35.5 56.5 C43.5 56.5, 49.5 53.8, 50.3 48.5 C48.2 51.8, 42.5 53.6, 35.5 53.6 C29 53.6, 24.5 52, 22 50 Z" fill="#96afc0"/>
      <path d="M25.5 36.2 C28.5 36, 32 37.5, 34 40 C30.5 39, 27.5 39.2, 24.5 41.2 C24.5 39, 25 37.5, 25.5 36.2 Z" fill="#84a1b4"/>
      <!-- Cute rounded eye -->
      <rect x="25.5" y="21" width="3.6" height="5.4" rx="1.8" fill="#5e7b8e"/>
    </svg>`,

    b: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="14.5" ry="4" fill="#0b1316" opacity="0.35"/>
      <!-- Pedestal foot -->
      <ellipse cx="32" cy="52" rx="12.5" ry="4.8" fill="#8ca6b8"/>
      <!-- Plump bishop mitre body with iconic diagonal right notch -->
      <path d="M32 16 C23.5 19.5, 14.5 29.5, 14.5 39.5 C14.5 48.5, 22 53.5, 32 53.5 C42 53.5, 49.5 48.5, 49.5 39.5 C49.5 35.5, 48.2 31.5, 46 28.5 C45 27.2, 43.2 27.2, 42 28.4 L36.8 33.6 C35.6 34.8, 33.8 33.4, 34.6 31.8 L39.2 23.2 C39.9 21.8, 39.3 20.1, 38 19.2 C36 17.8, 34 16.8, 32 16 Z" fill="#cedde8"/>
      <!-- Bottom shade on mitre -->
      <path d="M16.5 44 C19 50.5, 25 53.5, 32 53.5 C39 53.5, 45 50.5, 47.5 44 C44.5 48.5, 38.8 50.8, 32 50.8 C25.2 50.8, 19.5 48.5, 16.5 44 Z" fill="#a2b8c8"/>
      <!-- Upper-left highlight sweep -->
      <path d="M29.5 19.5 C23 23.5, 18.2 30.5, 18.2 38 C20.2 33.5, 24.8 27, 31 22.8 Z" fill="#f5fbff"/>
      <!-- Notch inner accent -->
      <path d="M44.5 29.5 L37.2 36.2 C35 38, 32.8 36, 33.8 33.8 L37.8 26.2" fill="none" stroke="#85a1b4" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Top finial ball -->
      <circle cx="32" cy="11.8" r="5" fill="#dce8f1"/>
      <circle cx="30.5" cy="10.2" r="2.1" fill="#f7fcff"/>
    </svg>`,

    q: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="13" ry="3.8" fill="#0b1316" opacity="0.35"/>
      <!-- Back crown spikes (white tips) -->
      <path d="M18 28 L19.5 14.5 C19.8 12.5, 22 12, 23.2 13.5 L27.5 19 L30.8 11 C31.4 9.5, 32.6 9.5, 33.2 11 L36.5 19 L40.8 13.5 C42 12, 44.2 12.5, 44.5 14.5 L46 28 Z" fill="#f4faff"/>
      <!-- Dark recessed center arch -->
      <path d="M18.5 28 C21.5 21.5, 42.5 21.5, 45.5 28 L42 36 L22 36 Z" fill="#6f8b9e"/>
      <!-- Sweeping tulip front bowl & side wings -->
      <path d="M9.5 23.5 C8.5 22, 9.6 20.2, 11.4 20.5 L18.5 22.5 C21 27, 25.5 31.5, 32 31.5 C38.5 31.5, 43 27, 45.5 22.5 L52.6 20.5 C54.4 20.2, 55.5 22, 54.5 23.5 C49.5 31.5, 44 41.5, 42.5 49.5 C42 54, 37.5 56.5, 32 56.5 C26.5 56.5, 22 54, 21.5 49.5 C20 41.5, 14.5 31.5, 9.5 23.5 Z" fill="#c8d8e4"/>
      <!-- Highlight along front wings -->
      <path d="M11 22 L17.5 24 C20.5 29.2, 25.2 33.2, 32 33.2 C38.8 33.2, 43.5 29.2, 46.5 24 L53 22 C49.5 27.5, 45.2 33, 42.5 39 C40 35.5, 36.2 34.5, 32 34.5 C27.8 34.5, 24 35.5, 21.5 39 C18.8 33, 14.5 27.5, 11 22 Z" fill="#e6f1f8"/>
      <!-- Bottom lip shadow -->
      <path d="M21.8 50.5 C22.5 54.2, 26.8 56.5, 32 56.5 C37.2 56.5, 41.5 54.2, 42.2 50.5 C40 53, 36.4 54.2, 32 54.2 C27.6 54.2, 24 53, 21.8 50.5 Z" fill="#8ea7b9"/>
      <!-- Front bright jewel dot -->
      <ellipse cx="32" cy="44.5" rx="3.8" ry="4.5" fill="#f6fbff"/>
    </svg>`,

    k: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="13" ry="3.8" fill="#0b1316" opacity="0.35"/>
      <!-- Pedestal bottom -->
      <ellipse cx="32" cy="52" rx="11.5" ry="4.8" fill="#8ca6b8"/>
      <!-- Wide plump royal crown body -->
      <path d="M32 22 C29 18, 22 17, 17 20 C11.5 23.5, 10.5 31.5, 14.5 38 C17.5 42.8, 21 47, 22 50.5 C23 53.5, 27 55, 32 55 C37 55, 41 53.5, 42 50.5 C43 47, 46.5 42.8, 49.5 38 C53.5 31.5, 52.5 23.5, 47 20 C42 17, 35 18, 32 22 Z" fill="#cbdbe6"/>
      <!-- Bright wavy lower collar band -->
      <path d="M20.5 44 C23 41, 27 42.5, 29.5 44 C31 44.8, 33 44.8, 34.5 44 C37 42.5, 41 41, 43.5 44 L42 50.5 C40.5 53, 36.8 54.2, 32 54.2 C27.2 54.2, 23.5 53, 22 50.5 Z" fill="#f5fbff"/>
      <!-- Soft lobe highlights -->
      <ellipse cx="20.5" cy="25" rx="5.5" ry="3.4" transform="rotate(-22 20.5 25)" fill="#eef7fc"/>
      <ellipse cx="43.5" cy="25" rx="5.5" ry="3.4" transform="rotate(22 43.5 25)" fill="#e3eff7"/>
      <!-- Chunky top cross with bright outer halo -->
      <path d="M29 7.5 L35 7.5 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#7390a3" stroke="#f4faff" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`
  },

  b: {
    p: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="14.5" ry="4" fill="#091013" opacity="0.45"/>
      <!-- Unified bright slate rim silhouette -->
      <g stroke="#7899a7" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M23.5 28.5 C21.5 34, 16.5 41.5, 16.5 47.5 C16.5 53.5, 23 56.5, 32 56.5 C41 56.5, 47.5 53.5, 47.5 47.5 C47.5 41.5, 42.5 34, 40.5 28.5 Z" fill="#3f5a67"/>
        <circle cx="32" cy="20.5" r="10.4" fill="#466371"/>
      </g>
      <!-- Clean inner fills over rim -->
      <path d="M23.5 28.5 C21.5 34, 16.5 41.5, 16.5 47.5 C16.5 53.5, 23 56.5, 32 56.5 C41 56.5, 47.5 53.5, 47.5 47.5 C47.5 41.5, 42.5 34, 40.5 28.5 Z" fill="#3f5a67"/>
      <path d="M23.5 29 C26 32.5, 38 32.5, 40.5 29 C38.5 34.8, 25.5 34.8, 23.5 29 Z" fill="#1e2f37"/>
      <circle cx="32" cy="20.5" r="10.4" fill="#476473"/>
      <ellipse cx="29" cy="16.4" rx="3.8" ry="2.9" transform="rotate(-24 29 16.4)" fill="#628494"/>
    </svg>`,

    r: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="15" ry="4" fill="#091013" opacity="0.45"/>
      <!-- Outer rim silhouette -->
      <g stroke="#7899a7" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M18.5 34 L45.5 34 L45.5 48.5 C45.5 53.5, 39.5 56.5, 32 56.5 C24.5 56.5, 18.5 53.5, 18.5 48.5 Z" fill="#3b5461"/>
        <path d="M13 21.5 C13 15.5, 17 11.5, 22 11.5 L24 11.5 L24 15.5 L27 15.5 L27 10.5 L37 10.5 L37 15.5 L40 15.5 L40 11.5 L42 11.5 C47 11.5, 51 15.5, 51 21.5 L51 28.5 C51 35.5, 43 39.5, 32 39.5 C21 39.5, 13 35.5, 13 28.5 Z" fill="#44606e"/>
      </g>
      <!-- Inner clean fills -->
      <path d="M18.5 34 L45.5 34 L45.5 48.5 C45.5 53.5, 39.5 56.5, 32 56.5 C24.5 56.5, 18.5 53.5, 18.5 48.5 Z" fill="#3c5562"/>
      <path d="M18.5 36.5 C22 41, 42 41, 45.5 36.5 L45.5 41.2 C41.5 44.5, 22.5 44.5, 18.5 41.2 Z" fill="#1e2f37"/>
      <path d="M13 21.5 C13 15.5, 17 11.5, 22 11.5 L24 11.5 L24 15.5 L27 15.5 L27 10.5 L37 10.5 L37 15.5 L40 15.5 L40 11.5 L42 11.5 C47 11.5, 51 15.5, 51 21.5 L51 28.5 C51 35.5, 43 39.5, 32 39.5 C21 39.5, 13 35.5, 13 28.5 Z" fill="#466371"/>
      <!-- Top rim highlight -->
      <path d="M15.5 21.5 C15.5 17.5, 18.5 14, 22 14 L23 14 L23 17.5 L28 17.5 L28 13 L36 13 L36 17.5 L41 17.5 L41 14 L42 14 C45.5 14, 48.5 17.5, 48.5 21.5 C48.5 26.5, 41.5 30, 32 30 C22.5 30, 15.5 26.5, 15.5 21.5 Z" fill="#597b8b"/>
      <!-- Deep dark turret well -->
      <ellipse cx="32" cy="23.5" rx="11.2" ry="6" fill="#131f24"/>
      <path d="M21.5 25.5 C24 28.5, 40 28.5, 42.5 25.5 C40 30, 24 30, 21.5 25.5 Z" fill="#466371"/>
    </svg>`,

    n: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="34" cy="56.5" rx="15" ry="4" fill="#091013" opacity="0.45"/>
      <path d="M22 50 C20 45, 22 39.5, 26.5 36.5 C24.5 36, 21 37.5, 18.5 37.5 C14.5 37.5, 12 34.5, 12 30.5 C12 27.5, 14 25, 16.5 22.5 L22.5 16.5 L22 10.5 C22 8.8, 24 8.2, 25.5 9.2 L30.5 12.5 C34.5 11.2, 41 11.8, 45 16 C49.5 20.5, 50.5 28, 50.5 37.5 L50.5 48 C50.5 53.5, 44 56.5, 35.5 56.5 C27 56.5, 22 54, 22 50 Z" fill="#425d6b" stroke="#7899a7" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Subtle top crest & snout highlight -->
      <path d="M15.5 29 C16 26.8, 18 24.8, 21 22 L25 18 L24.5 13 L29.5 16 C33.5 14.5, 39.5 15, 43 18.2 C39 16.8, 33 17, 29.5 18.5 L25 22 L19 27.8 C17.5 29.5, 16.5 31, 16.8 32.5 C15.8 31.8, 15.3 30.5, 15.5 29 Z" fill="#5b7d8d"/>
      <path d="M25.5 36.2 C28.5 36, 32 37.5, 34 40 C30.5 39, 27.5 39.2, 24.5 41.2 C24.5 39, 25 37.5, 25.5 36.2 Z" fill="#1e2f37"/>
      <!-- Dark eye -->
      <rect x="25.5" y="21" width="3.6" height="5.4" rx="1.8" fill="#131f24"/>
    </svg>`,

    b: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="14.5" ry="4" fill="#091013" opacity="0.45"/>
      <!-- Rim outline -->
      <g stroke="#7899a7" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="32" cy="52" rx="11.5" ry="4.4" fill="#23353d"/>
        <path d="M32 16 C23.5 19.5, 14.5 29.5, 14.5 39.5 C14.5 48.5, 22 53.5, 32 53.5 C42 53.5, 49.5 48.5, 49.5 39.5 C49.5 35.5, 48.2 31.5, 46 28.5 C45 27.2, 43.2 27.2, 42 28.4 L36.8 33.6 C35.6 34.8, 33.8 33.4, 34.6 31.8 L39.2 23.2 C39.9 21.8, 39.3 20.1, 38 19.2 C36 17.8, 34 16.8, 32 16 Z" fill="#425d6b"/>
        <circle cx="32" cy="11.8" r="4.6" fill="#4a6877"/>
      </g>
      <!-- Clean inner fills -->
      <ellipse cx="32" cy="52" rx="11.5" ry="4.4" fill="#1f3139"/>
      <path d="M32 16 C23.5 19.5, 14.5 29.5, 14.5 39.5 C14.5 48.5, 22 53.5, 32 53.5 C42 53.5, 49.5 48.5, 49.5 39.5 C49.5 35.5, 48.2 31.5, 46 28.5 C45 27.2, 43.2 27.2, 42 28.4 L36.8 33.6 C35.6 34.8, 33.8 33.4, 34.6 31.8 L39.2 23.2 C39.9 21.8, 39.3 20.1, 38 19.2 C36 17.8, 34 16.8, 32 16 Z" fill="#425d6b"/>
      <path d="M29.5 20.2 C23.5 24, 19 30.5, 19 37.5 C21 33.2, 25.2 27, 31 23 Z" fill="#5a7c8c"/>
      <circle cx="32" cy="11.8" r="4.6" fill="#4d6c7b"/>
    </svg>`,

    q: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="13" ry="3.8" fill="#091013" opacity="0.45"/>
      <!-- Rim silhouette -->
      <g stroke="#7899a7" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round">
        <path d="M18 28 L19.5 14.5 C19.8 12.5, 22 12, 23.2 13.5 L27.5 19 L30.8 11 C31.4 9.5, 32.6 9.5, 33.2 11 L36.5 19 L40.8 13.5 C42 12, 44.2 12.5, 44.5 14.5 L46 28 Z" fill="#597b8b"/>
        <path d="M9.5 23.5 C8.5 22, 9.6 20.2, 11.4 20.5 L18.5 22.5 C21 27, 25.5 31.5, 32 31.5 C38.5 31.5, 43 27, 45.5 22.5 L52.6 20.5 C54.4 20.2, 55.5 22, 54.5 23.5 C49.5 31.5, 44 41.5, 42.5 49.5 C42 54, 37.5 56.5, 32 56.5 C26.5 56.5, 22 54, 21.5 49.5 C20 41.5, 14.5 31.5, 9.5 23.5 Z" fill="#405b69"/>
      </g>
      <!-- Clean inner fills -->
      <path d="M18 28 L19.5 14.5 C19.8 12.5, 22 12, 23.2 13.5 L27.5 19 L30.8 11 C31.4 9.5, 32.6 9.5, 33.2 11 L36.5 19 L40.8 13.5 C42 12, 44.2 12.5, 44.5 14.5 L46 28 Z" fill="#5a7d8d"/>
      <!-- Deep dark inner crown arch -->
      <path d="M18.5 28 C21.5 21.2, 42.5 21.2, 45.5 28 L42 36 L22 36 Z" fill="#131f24"/>
      <path d="M9.5 23.5 C8.5 22, 9.6 20.2, 11.4 20.5 L18.5 22.5 C21 27, 25.5 31.5, 32 31.5 C38.5 31.5, 43 27, 45.5 22.5 L52.6 20.5 C54.4 20.2, 55.5 22, 54.5 23.5 C49.5 31.5, 44 41.5, 42.5 49.5 C42 54, 37.5 56.5, 32 56.5 C26.5 56.5, 22 54, 21.5 49.5 C20 41.5, 14.5 31.5, 9.5 23.5 Z" fill="#405b69"/>
      <!-- Subtle front jewel dot -->
      <ellipse cx="32" cy="44.5" rx="3.8" ry="4.5" fill="#678999"/>
    </svg>`,

    k: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56.5" rx="13" ry="3.8" fill="#091013" opacity="0.45"/>
      <!-- Rim silhouette -->
      <g stroke="#7899a7" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="32" cy="52" rx="11" ry="4.4" fill="#1f3139"/>
        <path d="M32 22 C29 18, 22 17, 17 20 C11.5 23.5, 10.5 31.5, 14.5 38 C17.5 42.8, 21 47, 22 50.5 C23 53.5, 27 55, 32 55 C37 55, 41 53.5, 42 50.5 C43 47, 46.5 42.8, 49.5 38 C53.5 31.5, 52.5 23.5, 47 20 C42 17, 35 18, 32 22 Z" fill="#405b69"/>
        <path d="M29 7.5 L35 7.5 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#131f24"/>
      </g>
      <!-- Clean inner fills -->
      <ellipse cx="32" cy="52" rx="11" ry="4.4" fill="#1b2b33"/>
      <path d="M32 22 C29 18, 22 17, 17 20 C11.5 23.5, 10.5 31.5, 14.5 38 C17.5 42.8, 21 47, 22 50.5 C23 53.5, 27 55, 32 55 C37 55, 41 53.5, 42 50.5 C43 47, 46.5 42.8, 49.5 38 C53.5 31.5, 52.5 23.5, 47 20 C42 17, 35 18, 32 22 Z" fill="#405b69"/>
      <!-- Wavy lighter collar band -->
      <path d="M21 44.5 C23.5 41.8, 27 43, 29.5 44.5 C31 45.2, 33 45.2, 34.5 44.5 C37 43, 40.5 41.8, 43 44.5 L41.5 50.2 C40 52.5, 36.5 53.8, 32 53.8 C27.5 53.8, 24 52.5, 22.5 50.2 Z" fill="#597b8b"/>
      <!-- Bold dark cross on top -->
      <path d="M29 7.5 L35 7.5 L35 12.5 L39.5 12.5 L39.5 18.5 L35 18.5 L35 23.5 L29 23.5 L29 18.5 L24.5 18.5 L24.5 12.5 L29 12.5 Z" fill="#131f24"/>
    </svg>`
  }
};

function getPieceSvg(color, type) {
  return CHESS_PIECE_SVGS[color]?.[type] || '';
}
