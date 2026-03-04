import React from 'react';

// ─── App Icon SVG ─────────────────────────────────────────────────────────────
export const AppIconSVG: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pcai-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6FA888" />
        <stop offset="100%" stopColor="#3D5F4D" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="22" fill="url(#pcai-bg)" />
    <rect x="4" y="4" width="92" height="92" rx="19" fill="white" fillOpacity="0.07" />
    {/* Main pad */}
    <ellipse cx="50" cy="65" rx="19.5" ry="16.5" fill="white" fillOpacity="0.95" />
    {/* Toe beans */}
    <ellipse cx="26" cy="45" rx="9.5" ry="11.5" fill="white" fillOpacity="0.95" transform="rotate(-22 26 45)" />
    <ellipse cx="39.5" cy="37" rx="9.5" ry="11.5" fill="white" fillOpacity="0.95" transform="rotate(-7 39.5 37)" />
    <ellipse cx="60.5" cy="37" rx="9.5" ry="11.5" fill="white" fillOpacity="0.95" transform="rotate(7 60.5 37)" />
    <ellipse cx="74" cy="45" rx="9.5" ry="11.5" fill="white" fillOpacity="0.95" transform="rotate(22 74 45)" />
    {/* Heart inside main pad */}
    <path
      d="M50 62 C50 62 46 59 43.5 59 C41 59 39.5 60.8 39.5 62.5 C39.5 64.2 41 65.8 43.5 67 C46 68.2 50 70 50 70 C50 70 54 68.2 56.5 67 C59 65.8 60.5 64.2 60.5 62.5 C60.5 60.8 59 59 56.5 59 C54 59 50 62 50 62 Z"
      fill="#D4A574" fillOpacity="0.8"
    />
  </svg>
);

// ─── Welcome Illustration (Dog + Cat together) ────────────────────────────────
export const WelcomeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 280 185" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Atmospheric circles */}
    <circle cx="140" cy="95" r="82" fill="#5B8A72" fillOpacity="0.08" />
    <circle cx="140" cy="95" r="58" fill="#5B8A72" fillOpacity="0.07" />
    {/* Ground shadows */}
    <ellipse cx="98" cy="172" rx="42" ry="7" fill="#5B8A72" fillOpacity="0.12" />
    <ellipse cx="186" cy="172" rx="38" ry="7" fill="#5B8A72" fillOpacity="0.12" />

    {/* ── DOG (left, front-facing) ── */}
    {/* Dog body */}
    <rect x="70" y="118" width="58" height="52" rx="18" fill="#D4995B" />
    {/* Dog left leg */}
    <rect x="75" y="145" width="16" height="22" rx="8" fill="#C4875A" />
    {/* Dog right leg */}
    <rect x="107" y="145" width="16" height="22" rx="8" fill="#C4875A" />
    {/* Dog left floppy ear */}
    <ellipse cx="70" cy="91" rx="13" ry="23" fill="#B87A3A" transform="rotate(-13 70 91)" />
    {/* Dog right floppy ear */}
    <ellipse cx="128" cy="91" rx="13" ry="23" fill="#B87A3A" transform="rotate(13 128 91)" />
    {/* Dog head */}
    <circle cx="99" cy="96" r="30" fill="#D4995B" />
    {/* Snout */}
    <ellipse cx="99" cy="107" rx="13" ry="9" fill="#C4875A" />
    {/* Eyes */}
    <circle cx="87" cy="91" r="5.5" fill="#2C1F0E" />
    <circle cx="111" cy="91" r="5.5" fill="#2C1F0E" />
    <circle cx="88.5" cy="89.5" r="2" fill="white" />
    <circle cx="112.5" cy="89.5" r="2" fill="white" />
    {/* Nose */}
    <ellipse cx="99" cy="105" rx="5.5" ry="4" fill="#3D2010" />
    {/* Smile */}
    <path d="M93 110 Q99 116 105 110" stroke="#3D2010" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Happy tail */}
    <path d="M128 130 Q158 112 150 88 Q144 73 133 78" stroke="#D4995B" strokeWidth="9" fill="none" strokeLinecap="round" />

    {/* ── CAT (right, front-facing) ── */}
    {/* Cat body */}
    <rect x="160" y="124" width="52" height="46" rx="16" fill="#8B9DAE" />
    {/* Cat left ear */}
    <polygon points="164,98 173,73 187,96" fill="#8B9DAE" />
    <polygon points="167,96 173,77 185,95" fill="#E8B4C0" fillOpacity="0.55" />
    {/* Cat right ear */}
    <polygon points="199,96 213,73 222,98" fill="#8B9DAE" />
    <polygon points="201,95 213,77 219,96" fill="#E8B4C0" fillOpacity="0.55" />
    {/* Cat head */}
    <circle cx="193" cy="100" r="28" fill="#8B9DAE" />
    {/* Cat eyes */}
    <ellipse cx="182" cy="97" rx="6" ry="5.5" fill="#2C3E50" />
    <ellipse cx="204" cy="97" rx="6" ry="5.5" fill="#2C3E50" />
    <circle cx="183.5" cy="95.5" r="2" fill="white" />
    <circle cx="205.5" cy="95.5" r="2" fill="white" />
    {/* Cat nose */}
    <polygon points="193,105 190,109 196,109" fill="#C4687A" />
    {/* Cat whiskers */}
    <line x1="152" y1="104" x2="178" y2="107" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="152" y1="110" x2="178" y2="110" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="208" y1="107" x2="234" y2="104" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="208" y1="110" x2="234" y2="110" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
    {/* Cat tail (S-curve) */}
    <path d="M212 155 Q242 143 240 118 Q238 100 226 103" stroke="#8B9DAE" strokeWidth="8" fill="none" strokeLinecap="round" />

    {/* ── Heart floating between them ── */}
    <path
      d="M140 65 C140 65 132.5 59 128 59 C122.5 59 119 63 119 67.5 C119 72 122.5 76.5 128 80.5 C132.5 84 140 89 140 89 C140 89 147.5 84 152 80.5 C157.5 76.5 161 72 161 67.5 C161 63 157.5 59 152 59 C147.5 59 140 65 140 65 Z"
      fill="#E8908E" fillOpacity="0.78"
    />

    {/* ── Musical notes ── */}
    {/* Note 1 - upper left */}
    <g transform="translate(36,42)" fill="#5B8A72" fillOpacity="0.5">
      <circle cx="0" cy="9" r="5.5" />
      <rect x="4.5" y="-13" width="2.5" height="22" rx="1" />
      <rect x="4.5" y="-13" width="11" height="2.5" rx="1" />
    </g>
    {/* Note 2 - double, upper right */}
    <g transform="translate(218,30)" fill="#5B8A72" fillOpacity="0.45">
      <circle cx="0" cy="9" r="5" />
      <rect x="4" y="-12" width="2.5" height="21" rx="1" />
      <circle cx="18" cy="6" r="5" />
      <rect x="22" y="-15" width="2.5" height="21" rx="1" />
      <rect x="4" y="-12" width="20" height="2.5" rx="1" />
    </g>
    {/* Note 3 - lower left */}
    <g transform="translate(18,128)" fill="#7BA3A8" fillOpacity="0.4">
      <circle cx="0" cy="7" r="4" />
      <rect x="3.5" y="-10" width="2" height="17" rx="1" />
      <rect x="3.5" y="-10" width="9" height="2" rx="1" />
    </g>

    {/* ── Sparkles ── */}
    <path d="M52 58 L54 52 L56 58 L62 60 L56 62 L54 68 L52 62 L46 60 Z" fill="#D4A574" fillOpacity="0.8" />
    <path d="M240 73 L241.5 68.5 L243 73 L247.5 74.5 L243 76 L241.5 80.5 L240 76 L235.5 74.5 Z" fill="#D4A574" fillOpacity="0.6" />
    <path d="M260 135 L261 132 L262 135 L265 136 L262 137 L261 140 L260 137 L257 136 Z" fill="#7BA3A8" fillOpacity="0.55" />
    <path d="M22 158 L23.5 154 L25 158 L29 159.5 L25 161 L23.5 165 L22 161 L18 159.5 Z" fill="#5B8A72" fillOpacity="0.4" />
    <path d="M110 32 L111 29 L112 32 L115 33 L112 34 L111 37 L110 34 L107 33 Z" fill="#5B8A72" fillOpacity="0.5" />

    {/* Sound waves – left side */}
    <path d="M22 97 Q29 87 22 77" stroke="#5B8A72" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity="0.38" />
    <path d="M15 101 Q26 87 15 73" stroke="#5B8A72" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity="0.22" />
    {/* Sound waves – right side */}
    <path d="M258 97 Q251 87 258 77" stroke="#5B8A72" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity="0.38" />
    <path d="M265 101 Q254 87 265 73" stroke="#5B8A72" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity="0.22" />
  </svg>
);

// ─── Protocol Card Icons ──────────────────────────────────────────────────────

// DSCC – Desensitization & Counter-Conditioning
export const DSCCIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Fear zone (left) */}
    <rect x="2" y="20" width="24" height="28" rx="8" fill="#FFECEB" />
    <circle cx="14" cy="30" r="5" fill="#E8908E" />
    {/* Scared zigzag */}
    <path d="M10 38 L13 35 L16 38 L19 35" stroke="#E8908E" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Arrow */}
    <path d="M28 34 L36 34" stroke="#5B8A72" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M34 31 L37 34 L34 37" stroke="#5B8A72" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Calm zone (right) */}
    <rect x="38" y="20" width="24" height="28" rx="8" fill="#E8F5EE" />
    {/* Paw in calm zone */}
    <ellipse cx="50" cy="38" rx="5.5" ry="4.5" fill="#5B8A72" fillOpacity="0.7" />
    <ellipse cx="43.5" cy="32.5" rx="2.8" ry="3.3" fill="#5B8A72" fillOpacity="0.7" transform="rotate(-15 43.5 32.5)" />
    <ellipse cx="47.5" cy="30" rx="2.8" ry="3.3" fill="#5B8A72" fillOpacity="0.7" transform="rotate(-5 47.5 30)" />
    <ellipse cx="52.5" cy="30" rx="2.8" ry="3.3" fill="#5B8A72" fillOpacity="0.7" transform="rotate(5 52.5 30)" />
    <ellipse cx="56.5" cy="32.5" rx="2.8" ry="3.3" fill="#5B8A72" fillOpacity="0.7" transform="rotate(15 56.5 32.5)" />
    {/* Treat/reward star */}
    <path d="M50 22 L51 19 L52 22 L55 23 L52 24 L51 27 L50 24 L47 23 Z" fill="#D4A574" fillOpacity="0.9" />
  </svg>
);

// Fear Free Protocol
export const FearFreeIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Shield */}
    <path d="M32 6 L56 14 L56 34 C56 47 44 57 32 60 C20 57 8 47 8 34 L8 14 Z" fill="#E8F5EE" stroke="#5B8A72" strokeWidth="2" />
    {/* Shield fill gradient effect */}
    <path d="M32 10 L52 17 L52 34 C52 45 41 54 32 57 C23 54 12 45 12 34 L12 17 Z" fill="#5B8A72" fillOpacity="0.12" />
    {/* Heart/paw inside */}
    <path
      d="M32 35 C32 35 26.5 31 23.5 31 C20 31 18 33.5 18 36 C18 38.5 20 41 23.5 43.5 C26.5 45.5 32 48.5 32 48.5 C32 48.5 37.5 45.5 40.5 43.5 C44 41 46 38.5 46 36 C46 33.5 44 31 40.5 31 C37.5 31 32 35 32 35 Z"
      fill="#5B8A72" fillOpacity="0.65"
    />
    {/* Three small icons above heart: house, leaf, hand */}
    <rect x="22" y="18" width="6" height="5" rx="1.5" fill="#5B8A72" fillOpacity="0.4" />
    <polygon points="25,14 22,18 28,18" fill="#5B8A72" fillOpacity="0.5" />
    {/* Leaf */}
    <path d="M32 20 Q36 14 38 20 Q36 24 32 20Z" fill="#7BA38C" fillOpacity="0.6" />
    {/* Hand */}
    <rect x="37" y="19" width="5" height="7" rx="2.5" fill="#5B8A72" fillOpacity="0.4" />
    <rect x="38.5" y="17" width="2" height="3" rx="1" fill="#5B8A72" fillOpacity="0.4" />
  </svg>
);

// LIMA – Least Intrusive Minimally Aversive
export const LIMAIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Pyramid bars */}
    {/* Level 1 – bottom, widest (Positive Reinforcement) */}
    <rect x="6" y="46" width="52" height="11" rx="5" fill="#5B8A72" />
    <text x="32" y="55.5" textAnchor="middle" fontSize="6" fill="white" fontWeight="700" fontFamily="Inter,sans-serif">R+ First</text>
    {/* Level 2 – middle */}
    <rect x="14" y="33" width="36" height="10" rx="4" fill="#D4A574" fillOpacity="0.85" />
    <text x="32" y="41" textAnchor="middle" fontSize="5.5" fill="white" fontWeight="600" fontFamily="Inter,sans-serif">Neutral</text>
    {/* Level 3 – top, narrowest */}
    <rect x="22" y="21" width="20" height="9" rx="3.5" fill="#B8C0CC" fillOpacity="0.7" />
    <text x="32" y="28.5" textAnchor="middle" fontSize="5" fill="#5D6D7E" fontWeight="600" fontFamily="Inter,sans-serif">Last</text>
    {/* Star above pyramid */}
    <path d="M32 9 L33.5 5 L35 9 L39 10.5 L35 12 L33.5 16 L32 12 L28 10.5 Z" fill="#D4A574" />
    {/* Arrow pointing up into pyramid */}
    <path d="M32 16 L32 20" stroke="#D4A574" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// TTouch Therapy
export const TTouchIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Ear silhouette */}
    <ellipse cx="32" cy="34" rx="14" ry="18" fill="#D4A574" fillOpacity="0.25" />
    <ellipse cx="32" cy="34" rx="9" ry="12" fill="#D4A574" fillOpacity="0.35" />
    {/* Circular motion paths */}
    <circle cx="32" cy="34" r="22" fill="none" stroke="#5B8A72" strokeWidth="2" strokeDasharray="5 3" strokeLinecap="round" />
    <circle cx="32" cy="34" r="28" fill="none" stroke="#5B8A72" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" strokeOpacity="0.5" />
    {/* Rotation arrow on outer circle */}
    <path d="M60 34 Q60 22 52 15" stroke="#5B8A72" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M50 11 L52 15 L56 14" stroke="#5B8A72" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Gentle hand hint */}
    <path d="M26 30 Q26 26 32 26 Q38 26 38 30 L38 38 Q38 43 32 43 Q26 43 26 38 Z" fill="none" stroke="#7BA3A8" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ─── Home Banner Illustrations ────────────────────────────────────────────────

export const DogBanner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 320 140" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dog-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#A8D5BA" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#E8F5EE" stopOpacity="0" />
      </linearGradient>
    </defs>
    {/* Sky wash */}
    <rect width="320" height="140" fill="url(#dog-sky)" />
    {/* Rolling hills */}
    <ellipse cx="80" cy="160" rx="130" ry="60" fill="#5B8A72" fillOpacity="0.18" />
    <ellipse cx="240" cy="165" rx="120" ry="55" fill="#5B8A72" fillOpacity="0.14" />
    <ellipse cx="160" cy="172" rx="200" ry="45" fill="#7BA38C" fillOpacity="0.15" />
    {/* Sun */}
    <circle cx="280" cy="30" r="22" fill="#F5C842" fillOpacity="0.3" />
    <circle cx="280" cy="30" r="14" fill="#F5C842" fillOpacity="0.45" />
    {/* Rays */}
    {[0,45,90,135,180,225,270,315].map((deg, i) => (
      <line key={i}
        x1={280 + Math.cos(deg*Math.PI/180)*18} y1={30 + Math.sin(deg*Math.PI/180)*18}
        x2={280 + Math.cos(deg*Math.PI/180)*26} y2={30 + Math.sin(deg*Math.PI/180)*26}
        stroke="#F5C842" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5"
      />
    ))}
    {/* Sound waves */}
    <path d="M35 55 Q43 45 35 35" stroke="#5B8A72" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity="0.5" />
    <path d="M28 60 Q40 45 28 30" stroke="#5B8A72" strokeWidth="2" fill="none" strokeLinecap="round" strokeOpacity="0.3" />
    <path d="M20 64 Q36 45 20 26" stroke="#5B8A72" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeOpacity="0.18" />

    {/* ── Dog running (right side) ── */}
    <g transform="translate(195, 30)">
      {/* Body */}
      <rect x="5" y="42" width="70" height="42" rx="20" fill="#D4995B" />
      {/* Left floppy ear */}
      <ellipse cx="12" cy="28" rx="13" ry="20" fill="#B87A3A" transform="rotate(-15 12 28)" />
      {/* Right floppy ear */}
      <ellipse cx="66" cy="28" rx="13" ry="20" fill="#B87A3A" transform="rotate(15 66 28)" />
      {/* Head */}
      <circle cx="39" cy="34" r="27" fill="#D4995B" />
      {/* Snout */}
      <ellipse cx="39" cy="43" rx="11" ry="8" fill="#C4875A" />
      {/* Eyes */}
      <circle cx="28" cy="30" r="5" fill="#2C1F0E" />
      <circle cx="50" cy="30" r="5" fill="#2C1F0E" />
      <circle cx="29.5" cy="28.5" r="1.8" fill="white" />
      <circle cx="51.5" cy="28.5" r="1.8" fill="white" />
      {/* Nose */}
      <ellipse cx="39" cy="41" rx="5" ry="3.5" fill="#3D2010" />
      {/* Happy mouth */}
      <path d="M34 46 Q39 52 44 46" stroke="#3D2010" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Running legs */}
      <path d="M18 82 Q10 100 18 108" stroke="#C4875A" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M30 84 Q24 105 32 112" stroke="#C4875A" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M48 84 Q54 105 46 112" stroke="#C4875A" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M62 82 Q70 100 62 108" stroke="#C4875A" strokeWidth="10" fill="none" strokeLinecap="round" />
      {/* Wagging tail */}
      <path d="M75 55 Q105 38 100 18" stroke="#D4995B" strokeWidth="9" fill="none" strokeLinecap="round" />
      {/* Tongue */}
      <ellipse cx="39" cy="50" rx="4.5" ry="5.5" fill="#E8908E" />
    </g>
    {/* Sparkles */}
    <path d="M170 32 L171.5 28 L173 32 L177 33.5 L173 35 L171.5 39 L170 35 L166 33.5 Z" fill="#D4A574" fillOpacity="0.7" />
    <path d="M155 68 L156 65.5 L157 68 L160 69 L157 70 L156 72.5 L155 70 L152 69 Z" fill="#5B8A72" fillOpacity="0.5" />
  </svg>
);

export const CatBanner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 320 140" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cat-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#9BB5C8" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#EAF0F8" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="320" height="140" fill="url(#cat-sky)" />
    {/* Window frame (cozy indoor) */}
    <rect x="20" y="10" width="80" height="90" rx="8" fill="none" stroke="#7BA3A8" strokeWidth="2" strokeOpacity="0.3" />
    <line x1="60" y1="10" x2="60" y2="100" stroke="#7BA3A8" strokeWidth="1.5" strokeOpacity="0.3" />
    <line x1="20" y1="55" x2="100" y2="55" stroke="#7BA3A8" strokeWidth="1.5" strokeOpacity="0.3" />
    {/* Moon in window */}
    <path d="M55 30 Q50 38 55 46 Q40 44 40 38 Q40 32 55 30Z" fill="#F5C842" fillOpacity="0.4" />
    {/* Stars in window */}
    <circle cx="38" cy="26" r="2" fill="#F5C842" fillOpacity="0.5" />
    <circle cx="70" cy="20" r="1.5" fill="#F5C842" fillOpacity="0.4" />
    <circle cx="82" cy="36" r="1.8" fill="#F5C842" fillOpacity="0.35" />
    {/* Sound waves */}
    <path d="M35 65 Q43 55 35 45" stroke="#7BA3A8" strokeWidth="2" fill="none" strokeLinecap="round" strokeOpacity="0.5" />
    <path d="M28 70 Q40 55 28 40" stroke="#7BA3A8" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeOpacity="0.3" />

    {/* ── Cat curled up (right side) ── */}
    <g transform="translate(180, 30)">
      {/* Curled body */}
      <ellipse cx="55" cy="80" rx="50" ry="30" fill="#8B9DAE" />
      {/* Tail wrapping */}
      <path d="M100 80 Q118 50 100 30 Q85 15 70 25" stroke="#8B9DAE" strokeWidth="12" fill="none" strokeLinecap="round" />
      {/* Head */}
      <circle cx="42" cy="55" r="28" fill="#8B9DAE" />
      {/* Left ear */}
      <polygon points="24,40 32,16 44,38" fill="#8B9DAE" />
      <polygon points="27,38 32,20 42,37" fill="#E8B4C0" fillOpacity="0.5" />
      {/* Right ear */}
      <polygon points="40,38 52,16 60,40" fill="#8B9DAE" />
      <polygon points="42,37 52,20 57,38" fill="#E8B4C0" fillOpacity="0.5" />
      {/* Closed eyes (peaceful/sleeping) */}
      <path d="M30 52 Q35 49 40 52" stroke="#2C3E50" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M44 52 Q49 49 54 52" stroke="#2C3E50" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Nose */}
      <polygon points="42,58 39,62 45,62" fill="#C4687A" />
      {/* Whiskers */}
      <line x1="4" y1="59" x2="30" y2="62" stroke="#C5CDD4" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="4" y1="65" x2="30" y2="65" stroke="#C5CDD4" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="54" y1="62" x2="80" y2="59" stroke="#C5CDD4" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="54" y1="65" x2="80" y2="65" stroke="#C5CDD4" strokeWidth="1.2" strokeLinecap="round" />
    </g>
    {/* Purr waves */}
    <path d="M250 100 Q255 95 260 100 Q265 105 270 100" stroke="#8B9DAE" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeOpacity="0.5" />
    <path d="M248 108 Q256 100 264 108 Q272 116 280 108" stroke="#8B9DAE" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeOpacity="0.35" />
    {/* Sparkles */}
    <path d="M165 45 L166.5 41 L168 45 L172 46.5 L168 48 L166.5 52 L165 48 L161 46.5 Z" fill="#D4A574" fillOpacity="0.65" />
    <path d="M148 78 L149 75.5 L150 78 L153 79 L150 80 L149 82.5 L148 80 L145 79 Z" fill="#7BA3A8" fillOpacity="0.5" />
  </svg>
);

// ─── Step Illustrations for Onboarding ───────────────────────────────────────

export const PetSetupIllustration: React.FC<{ type?: 'dog' | 'cat'; className?: string }> = ({ type = 'dog', className = '' }) => (
  type === 'dog' ? (
    <svg viewBox="0 0 180 120" className={className} xmlns="http://www.w3.org/2000/svg">
      <circle cx="90" cy="60" r="50" fill="#5B8A72" fillOpacity="0.08" />
      {/* Dog body */}
      <rect x="62" y="74" width="56" height="38" rx="16" fill="#D4995B" />
      {/* Floppy ears */}
      <ellipse cx="60" cy="57" rx="14" ry="22" fill="#B87A3A" transform="rotate(-14 60 57)" />
      <ellipse cx="120" cy="57" rx="14" ry="22" fill="#B87A3A" transform="rotate(14 120 57)" />
      {/* Head */}
      <circle cx="90" cy="60" r="28" fill="#D4995B" />
      {/* Snout */}
      <ellipse cx="90" cy="70" rx="12" ry="8.5" fill="#C4875A" />
      {/* Eyes */}
      <circle cx="79" cy="55" r="5.5" fill="#2C1F0E" />
      <circle cx="101" cy="55" r="5.5" fill="#2C1F0E" />
      <circle cx="80.5" cy="53.5" r="2" fill="white" />
      <circle cx="102.5" cy="53.5" r="2" fill="white" />
      {/* Nose + smile */}
      <ellipse cx="90" cy="68" rx="5" ry="3.5" fill="#3D2010" />
      <path d="M84 73 Q90 79 96 73" stroke="#3D2010" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Sparkles */}
      <path d="M150 25 L151.5 21 L153 25 L157 26.5 L153 28 L151.5 32 L150 28 L146 26.5 Z" fill="#D4A574" fillOpacity="0.7" />
      <path d="M30 35 L31 32.5 L32 35 L35 36 L32 37 L31 39.5 L30 37 L27 36 Z" fill="#5B8A72" fillOpacity="0.55" />
    </svg>
  ) : (
    <svg viewBox="0 0 180 120" className={className} xmlns="http://www.w3.org/2000/svg">
      <circle cx="90" cy="60" r="50" fill="#7BA3A8" fillOpacity="0.08" />
      {/* Cat body */}
      <rect x="64" y="76" width="52" height="36" rx="15" fill="#8B9DAE" />
      {/* Ears */}
      <polygon points="64,58 73,34 86,56" fill="#8B9DAE" />
      <polygon points="67,56 73,38 83,55" fill="#E8B4C0" fillOpacity="0.5" />
      <polygon points="94,56 107,34 116,58" fill="#8B9DAE" />
      <polygon points="97,55 107,38 113,56" fill="#E8B4C0" fillOpacity="0.5" />
      {/* Head */}
      <circle cx="90" cy="62" r="27" fill="#8B9DAE" />
      {/* Eyes */}
      <ellipse cx="79" cy="58" rx="6.5" ry="6" fill="#2C3E50" />
      <ellipse cx="101" cy="58" rx="6.5" ry="6" fill="#2C3E50" />
      <circle cx="80.5" cy="56.5" r="2.2" fill="white" />
      <circle cx="102.5" cy="56.5" r="2.2" fill="white" />
      {/* Nose + mouth */}
      <polygon points="90,67 87,71 93,71" fill="#C4687A" />
      <path d="M90 71 Q87 75 84 74" stroke="#8B7A82" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M90 71 Q93 75 96 74" stroke="#8B7A82" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Whiskers */}
      <line x1="42" y1="64" x2="73" y2="67" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="42" y1="70" x2="73" y2="70" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="107" y1="67" x2="138" y2="64" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="107" y1="70" x2="138" y2="70" stroke="#BCC8D2" strokeWidth="1.2" strokeLinecap="round" />
      {/* Sparkles */}
      <path d="M148 28 L149.5 24 L151 28 L155 29.5 L151 31 L149.5 35 L148 31 L144 29.5 Z" fill="#D4A574" fillOpacity="0.65" />
      <path d="M28 38 L29 35.5 L30 38 L33 39 L30 40 L29 42.5 L28 40 L25 39 Z" fill="#7BA3A8" fillOpacity="0.5" />
    </svg>
  )
);

export const TriggersIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 100" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Shield */}
    <path d="M100 8 L140 18 L140 50 C140 70 120 82 100 88 C80 82 60 70 60 50 L60 18 Z" fill="#E8F5EE" stroke="#5B8A72" strokeWidth="2" />
    <path d="M100 12 L136 21 L136 50 C136 68 118 79 100 85 C82 79 64 68 64 50 L64 21 Z" fill="#5B8A72" fillOpacity="0.1" />
    {/* Paw in center of shield */}
    <ellipse cx="100" cy="58" rx="9" ry="7.5" fill="#5B8A72" fillOpacity="0.55" />
    <ellipse cx="88" cy="49" rx="4" ry="4.8" fill="#5B8A72" fillOpacity="0.55" transform="rotate(-15 88 49)" />
    <ellipse cx="96" cy="45" rx="4" ry="4.8" fill="#5B8A72" fillOpacity="0.55" transform="rotate(-5 96 45)" />
    <ellipse cx="104" cy="45" rx="4" ry="4.8" fill="#5B8A72" fillOpacity="0.55" transform="rotate(5 104 45)" />
    <ellipse cx="112" cy="49" rx="4" ry="4.8" fill="#5B8A72" fillOpacity="0.55" transform="rotate(15 112 49)" />
    {/* Floating triggers (being blocked) */}
    {/* Lightning bolt */}
    <path d="M25 30 L32 18 L28 28 L36 28 L29 42 L33 30 Z" fill="#E8908E" fillOpacity="0.7" />
    {/* Firework */}
    <circle cx="168" cy="25" r="4" fill="#E8908E" fillOpacity="0.5" />
    <line x1="168" y1="15" x2="168" y2="18" stroke="#E8908E" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="178" y1="25" x2="175" y2="25" stroke="#E8908E" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="165" y1="18" x2="167" y2="20" stroke="#E8908E" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="171" y1="18" x2="169" y2="20" stroke="#E8908E" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
    {/* Car */}
    <rect x="28" y="68" width="28" height="14" rx="5" fill="#E8908E" fillOpacity="0.5" />
    <rect x="32" y="62" width="20" height="8" rx="3" fill="#E8908E" fillOpacity="0.4" />
    <circle cx="34" cy="82" r="3" fill="#C06060" fillOpacity="0.5" />
    <circle cx="50" cy="82" r="3" fill="#C06060" fillOpacity="0.5" />
    {/* Arrow pointing to shield (neutralized) */}
    <path d="M55 25 L58 25" stroke="#5B8A72" strokeWidth="2" strokeDasharray="2 2" strokeLinecap="round" strokeOpacity="0.6" />
    <path d="M56 70 L59 66" stroke="#5B8A72" strokeWidth="2" strokeDasharray="2 2" strokeLinecap="round" strokeOpacity="0.6" />
    <path d="M165 30 L162 30" stroke="#5B8A72" strokeWidth="2" strokeDasharray="2 2" strokeLinecap="round" strokeOpacity="0.6" />
    {/* Checkmark overlay */}
    <path d="M88 60 L96 68 L115 45" stroke="#5B8A72" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.7" />
  </svg>
);

// ─── Panic Mode SVG (breathing visual) ───────────────────────────────────────
export const PanicPetSVG: React.FC<{ petType?: 'dog' | 'cat'; className?: string }> = ({ petType = 'dog', className = '' }) => (
  petType === 'dog' ? (
    <svg viewBox="0 0 80 80" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Dog face */}
      <ellipse cx="22" cy="35" rx="11" ry="18" fill="#C4875A" opacity="0.9" transform="rotate(-15 22 35)" />
      <ellipse cx="58" cy="35" rx="11" ry="18" fill="#C4875A" opacity="0.9" transform="rotate(15 58 35)" />
      <circle cx="40" cy="40" r="28" fill="#D4995B" />
      <ellipse cx="40" cy="50" rx="12" ry="8" fill="#C4875A" />
      <circle cx="29" cy="36" r="5" fill="#2C1F0E" />
      <circle cx="51" cy="36" r="5" fill="#2C1F0E" />
      <circle cx="30.5" cy="34.5" r="1.8" fill="white" />
      <circle cx="52.5" cy="34.5" r="1.8" fill="white" />
      <ellipse cx="40" cy="48" rx="4.5" ry="3.2" fill="#3D2010" />
      <path d="M35 53 Q40 58 45 53" stroke="#3D2010" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 80 80" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Cat face */}
      <polygon points="18,36 26,14 36,34" fill="#8B9DAE" />
      <polygon points="21,34 26,18 34,33" fill="#E8B4C0" fillOpacity="0.5" />
      <polygon points="44,34 54,14 62,36" fill="#8B9DAE" />
      <polygon points="46,33 54,18 59,34" fill="#E8B4C0" fillOpacity="0.5" />
      <circle cx="40" cy="44" r="28" fill="#8B9DAE" />
      <ellipse cx="29" cy="40" rx="6" ry="5.5" fill="#2C3E50" />
      <ellipse cx="51" cy="40" rx="6" ry="5.5" fill="#2C3E50" />
      <circle cx="30.5" cy="38.5" r="2" fill="white" />
      <circle cx="52.5" cy="38.5" r="2" fill="white" />
      <polygon points="40,48 37,52 43,52" fill="#C4687A" />
      <line x1="10" y1="44" x2="28" y2="47" stroke="#C5CDD4" strokeWidth="1" strokeLinecap="round" />
      <line x1="10" y1="50" x2="28" y2="50" stroke="#C5CDD4" strokeWidth="1" strokeLinecap="round" />
      <line x1="52" y1="47" x2="70" y2="44" stroke="#C5CDD4" strokeWidth="1" strokeLinecap="round" />
      <line x1="52" y1="50" x2="70" y2="50" stroke="#C5CDD4" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
);
