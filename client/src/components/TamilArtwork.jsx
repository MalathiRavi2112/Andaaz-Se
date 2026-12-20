/* Handcrafted authentic Tamil cultural SVG illustrations:
   Pulli & Sikku Kolam, Continuous Kolam Divider, Kuthuvilakku (Brass Lamp),
   and Clay Pot (Manpanai) with gentle rising steam */

export function ClayPotLogo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Gentle steam wisps */}
      <path
        d="M19 12C17.5 9.5 20.5 7.5 19 5"
        stroke="#D9A21B"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="steam-animate-1"
      />
      <path
        d="M27 11C25.5 8.5 28.5 6.5 27 4"
        stroke="#D9A21B"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="steam-animate-2"
      />
      {/* Manpanai clay pot rim & body */}
      <ellipse cx="24" cy="17" rx="9" ry="2.6" fill="#B85C38" stroke="#702B35" strokeWidth="1.5" />
      <path
        d="M16 18.2C11.5 22 10.5 29.5 13.5 34.8C16 39.2 32 39.2 34.5 34.8C37.5 29.5 36.5 22 32 18.2"
        fill="#B85C38"
        stroke="#702B35"
        strokeWidth="1.6"
      />
      {/* Subtle pulli kolam dots etched on clay pot */}
      <circle cx="19" cy="27" r="1.2" fill="#FBF7F0" />
      <circle cx="24" cy="27" r="1.2" fill="#FBF7F0" />
      <circle cx="29" cy="27" r="1.2" fill="#FBF7F0" />
      <path
        d="M16.5 30.5C19.5 33 28.5 33 31.5 30.5"
        stroke="#F5E6CC"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EntranceSikkuKolam({ className = 'w-44 h-44', strokeColor = '#FBF7F0' }) {
  return (
    <svg viewBox="0 0 180 180" fill="none" className={className} aria-hidden="true">
      {/* 5x5 Pulli (dots) grid in authentic rice-flour style */}
      {[36, 63, 90, 117, 144].map((x) =>
        [36, 63, 90, 117, 144].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={strokeColor} opacity="0.9" />
        ))
      )}
      {/* Hand-drawn Sikku Kolam continuous loop with natural subtle curve */}
      <path
        d="M90 20 C106 20, 111 33, 127 36 C143 39, 159 46, 158 63 C157 79, 144 83, 144 90 C144 97, 157 102, 158 117 C159 134, 142 142, 127 144 C112 146, 106 160, 90 160 C74 160, 68 146, 53 144 C38 142, 21 134, 22 117 C23 102, 36 97, 36 90 C36 83, 23 79, 22 63 C21 46, 37 39, 53 36 C69 33, 74 20, 90 20 Z"
        stroke={strokeColor}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="kolam-stroke-animate"
      />
      {/* Inner woven Sikku figure-8 petals */}
      <path
        d="M90 42 C108 55, 124 72, 138 90 C124 108, 108 125, 90 138 C72 125, 56 108, 42 90 C56 72, 72 55, 90 42 Z"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="kolam-stroke-animate"
      />
      <path
        d="M63 50 C81 64, 99 64, 117 50 C104 72, 104 108, 117 130 C99 116, 81 116, 63 130 C76 108, 76 72, 63 50 Z"
        stroke={strokeColor}
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.92"
        className="kolam-stroke-animate"
      />
      {/* Kaavi (red-brick) traditional accent dots at cardinal points */}
      <circle cx="90" cy="14" r="3" fill="#B85C38" stroke={strokeColor} strokeWidth="1.2" />
      <circle cx="90" cy="166" r="3" fill="#B85C38" stroke={strokeColor} strokeWidth="1.2" />
      <circle cx="14" cy="90" r="3" fill="#B85C38" stroke={strokeColor} strokeWidth="1.2" />
      <circle cx="166" cy="90" r="3" fill="#B85C38" stroke={strokeColor} strokeWidth="1.2" />
    </svg>
  );
}

export function KuthuvilakkuLamp({ className = 'w-16 h-28' }) {
  return (
    <svg viewBox="0 0 80 136" fill="none" className={className} aria-hidden="true">
      {/* Warm oil lamp flame */}
      <path
        d="M40 7 C44.5 15, 47 21, 40 27 C33 21, 35.5 15, 40 7 Z"
        fill="#D9A21B"
        stroke="#FBF7F0"
        strokeWidth="0.9"
      />
      <path d="M40 13 C42.2 17, 43 21, 40 25 C37 21, 37.8 17, 40 13 Z" fill="#FBF7F0" />
      {/* Brass finial */}
      <path d="M40 26 L44 35 L36 35 Z" fill="#D9A21B" stroke="#7A5612" strokeWidth="1" />
      {/* Oil bowl (Agal) */}
      <path
        d="M20 42 C24 36, 56 36, 60 42 C57 50, 23 50, 20 42 Z"
        fill="#D9A21B"
        stroke="#7A5612"
        strokeWidth="1.2"
      />
      <ellipse cx="40" cy="40" rx="18" ry="3.2" fill="#B98412" />
      {/* Stem with traditional rings */}
      <rect x="37" y="49" width="6" height="58" rx="2" fill="#D9A21B" stroke="#7A5612" strokeWidth="1" />
      <ellipse cx="40" cy="63" rx="7" ry="2.5" fill="#E6B93D" stroke="#7A5612" strokeWidth="0.9" />
      <ellipse cx="40" cy="82" rx="8" ry="2.8" fill="#E6B93D" stroke="#7A5612" strokeWidth="0.9" />
      {/* Tiered brass base */}
      <path d="M24 114 C27 106, 53 106, 56 114 Z" fill="#D9A21B" stroke="#7A5612" strokeWidth="1.1" />
      <rect x="18" y="114" width="44" height="6" rx="2" fill="#C68E17" stroke="#7A5612" strokeWidth="1.1" />
    </svg>
  );
}

export function ContinuousKolamDivider({
  className = 'w-full h-7',
  color = '#702B35',
  dotColor = '#B85C38',
}) {
  return (
    <svg
      viewBox="0 0 800 32"
      preserveAspectRatio="none"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 16 Q25 4 50 16 T100 16 T150 16 T200 16 T250 16 T300 16 T350 16 T400 16 T450 16 T500 16 T550 16 T600 16 T650 16 T700 16 T750 16 T800 16"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.7"
      />
      <path
        d="M0 16 Q25 28 50 16 T100 16 T150 16 T200 16 T250 16 T300 16 T350 16 T400 16 T450 16 T500 16 T550 16 T600 16 T650 16 T700 16 T750 16 T800 16"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.7"
      />
      {Array.from({ length: 16 }).map((_, idx) => {
        const cx = 25 + idx * 50;
        return <circle key={cx} cx={cx} cy="16" r="2.2" fill={dotColor} opacity="0.85" />;
      })}
    </svg>
  );
}

export function KolamCornerMotif({ className = 'w-8 h-8', color = '#702B35' }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="1.6" fill={color} />
      <circle cx="18" cy="8" r="1.6" fill={color} />
      <circle cx="8" cy="18" r="1.6" fill={color} />
      <path
        d="M4 24 C4 12, 12 4, 24 4 C18 10, 10 18, 4 24 Z"
        stroke={color}
        strokeWidth="1.3"
        opacity="0.75"
      />
      <path d="M12 12 C18 12, 22 8, 28 8" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
