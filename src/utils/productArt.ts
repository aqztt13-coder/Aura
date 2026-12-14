function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export type StudioArtVariant =
  | 'gentle-floral-cleanser'
  | 'natural-mascara-wand'
  | 'morning-glow-box'
  | 'swatch-velvet-tint'
  | 'notes-calm-card'
  | 'packaging-stone';

const BACKDROP_DEFS = `
  <defs>
    <linearGradient id="bgMarble" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FAF6F2"/>
      <stop offset="55%" stop-color="#F6EAEB"/>
      <stop offset="100%" stop-color="#F5EEE6"/>
    </linearGradient>
    <radialGradient id="softGlow" cx="50%" cy="62%" r="48%">
      <stop offset="0%" stop-color="#FFFDFB" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#E9DFD6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="stoneGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EFE5D4"/>
      <stop offset="55%" stop-color="#D9C19A"/>
      <stop offset="100%" stop-color="#C6A472"/>
    </linearGradient>
    <linearGradient id="auraBurgundyGrad" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#7B2B42"/>
      <stop offset="55%" stop-color="#5B1B2E"/>
      <stop offset="100%" stop-color="#2A1219"/>
    </linearGradient>
    <linearGradient id="frostedGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFDFB" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#F6EAEB" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#EFE5D4" stop-opacity="0.88"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bgMarble)"/>
  <ellipse cx="400" cy="488" rx="235" ry="34" fill="#2A1219" fill-opacity="0.06"/>
  <rect x="135" y="458" width="530" height="26" rx="13" fill="#FAF6F2" stroke="#E9DFD6" stroke-width="2"/>
  <ellipse cx="400" cy="350" rx="225" ry="175" fill="url(#softGlow)"/>
`;

export function getStudioArtDataUri(variant: StudioArtVariant): string {
  switch (variant) {
    case 'gentle-floral-cleanser':
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 298)">
          <rect x="-26" y="-196" width="52" height="20" rx="8" fill="#E9DFD6" stroke="#C6A472" stroke-width="1.5"/>
          <rect x="-12" y="-176" width="24" height="34" fill="#D9C19A"/>
          <rect x="-34" y="-142" width="68" height="24" rx="6" fill="url(#stoneGrad)"/>
          <rect x="-86" y="-118" width="172" height="274" rx="44" fill="url(#frostedGlass)" stroke="#FFFDFB" stroke-width="3"/>
          <rect x="-72" y="-100" width="38" height="236" rx="18" fill="#FFFDFB" fill-opacity="0.45"/>
          <rect x="-56" y="-36" width="112" height="118" rx="14" fill="#FFFDFB" stroke="#E9DFD6" stroke-width="1.5"/>
          <path d="M0 -10 C12 4 14 16 0 22 C-14 16 -12 4 0 -10 Z" fill="#5B1B2E" fill-opacity="0.82"/>
          <rect x="-36" y="34" width="72" height="5" rx="2.5" fill="#26171C" fill-opacity="0.78"/>
          <rect x="-24" y="48" width="48" height="4" rx="2" fill="#C6A472" fill-opacity="0.75"/>
        </g>
      </svg>`);

    case 'natural-mascara-wand':
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 296)">
          <g transform="rotate(-14)">
            <rect x="-32" y="-175" width="64" height="112" rx="14" fill="#2A1219"/>
            <rect x="-32" y="-68" width="64" height="14" fill="url(#stoneGrad)"/>
            <rect x="-32" y="-54" width="64" height="218" rx="16" fill="url(#auraBurgundyGrad)" stroke="#FFFDFB" stroke-width="2.5"/>
            <rect x="-22" y="-42" width="14" height="194" rx="7" fill="#FFFDFB" fill-opacity="0.22"/>
            <rect x="-14" y="22" width="28" height="68" rx="6" fill="#FAF6F2" fill-opacity="0.92"/>
            <circle cx="0" cy="48" r="6" fill="#5B1B2E"/>
            <rect x="-8" y="64" width="16" height="4" rx="2" fill="#C6A472" fill-opacity="0.85"/>
          </g>
          <g transform="translate(96 28) rotate(16)">
            <rect x="-10" y="-128" width="20" height="72" rx="8" fill="#E9DFD6"/>
            <rect x="-3" y="-56" width="6" height="128" fill="#2A1219"/>
            <ellipse cx="0" cy="96" rx="14" ry="34" fill="#2A1219"/>
          </g>
        </g>
      </svg>`);

    case 'morning-glow-box':
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 294)">
          <rect x="-185" y="-110" width="370" height="250" rx="24" fill="#FAF6F2" stroke="#E9DFD6" stroke-width="3"/>
          <rect x="-165" y="-90" width="330" height="210" rx="16" fill="#F6EAEB"/>
          <rect x="-126" y="-58" width="84" height="146" rx="20" fill="#FFFDFB" stroke="#E9DFD6" stroke-width="2"/>
          <rect x="-104" y="-82" width="40" height="24" rx="6" fill="url(#stoneGrad)"/>
          <circle cx="-84" cy="14" r="14" fill="#5B1B2E" fill-opacity="0.25"/>
          <rect x="-12" y="-20" width="136" height="108" rx="22" fill="#FFFDFB" stroke="#E9DFD6" stroke-width="2"/>
          <rect x="-12" y="-42" width="136" height="28" rx="12" fill="url(#stoneGrad)"/>
          <circle cx="56" cy="34" r="16" fill="#5B1B2E" fill-opacity="0.82"/>
          <path d="M-185 8 H185" stroke="#5B1B2E" stroke-width="10" stroke-opacity="0.26"/>
          <path d="M0 -110 V140" stroke="#5B1B2E" stroke-width="10" stroke-opacity="0.26"/>
        </g>
      </svg>`);

    case 'swatch-velvet-tint':
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 286)">
          <circle cx="-138" cy="0" r="62" fill="#C97C86" stroke="#FAF6F2" stroke-width="7"/>
          <circle cx="-46" cy="0" r="62" fill="#B56576" stroke="#FAF6F2" stroke-width="7"/>
          <circle cx="46" cy="0" r="62" fill="#D89A8E" stroke="#FAF6F2" stroke-width="7"/>
          <circle cx="138" cy="0" r="62" fill="#7A2E44" stroke="#FAF6F2" stroke-width="7"/>
        </g>
      </svg>`);

    case 'notes-calm-card':
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 286)">
          <rect x="-208" y="-150" width="416" height="292" rx="28" fill="#FFFDFB" stroke="#E9DFD6" stroke-width="2.5"/>
          <circle cx="0" cy="-32" r="64" fill="#F6EAEB"/>
          <path d="M0 -72 C20 -46 42 -32 42 -12 C42 12 20 26 0 26 C-20 26 -42 12 -42 -12 C-42 -32 -20 -46 0 -72 Z" fill="#5B1B2E" fill-opacity="0.82"/>
          <circle cx="0" cy="-18" r="11" fill="#FAF6F2"/>
          <rect x="-88" y="56" width="176" height="8" rx="4" fill="#26171C" fill-opacity="0.78"/>
          <rect x="-54" y="78" width="108" height="5" rx="2.5" fill="#C6A472" fill-opacity="0.8"/>
        </g>
      </svg>`);

    case 'packaging-stone':
    default:
      return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        ${BACKDROP_DEFS}
        <g transform="translate(400 288)">
          <rect x="-152" y="-138" width="304" height="270" rx="24" fill="#FFFDFB" stroke="#E9DFD6" stroke-width="2.5"/>
          <rect x="-152" y="-138" width="304" height="58" rx="22" fill="url(#stoneGrad)"/>
          <rect x="-74" y="-14" width="148" height="92" rx="16" fill="#F6EAEB"/>
          <circle cx="0" cy="22" r="14" fill="#5B1B2E"/>
          <rect x="-48" y="48" width="96" height="5" rx="2.5" fill="#26171C" fill-opacity="0.72"/>
        </g>
      </svg>`);
  }
}
