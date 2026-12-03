import { ProtagonistId } from '../game/types';

interface CharacterPortraitProps {
  id: ProtagonistId;
  size?: number;
}

export function CharacterPortrait({ id, size = 44 }: CharacterPortraitProps) {
  if (id === 'franklin') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Franklin Clinton portrait"
        className="shrink-0 bg-[#1a1f28] border border-white/15"
      >
        {/* Neck & muscular shoulders */}
        <path d="M12 64 C14 52, 22 49, 32 49 C42 49, 50 52, 52 64 Z" fill="#7e4d34" />
        {/* Black ribbed tank top */}
        <path d="M19 64 L21 50 L25 50 L27 57 L37 57 L39 50 L43 50 L45 64 Z" fill="#17181c" />
        <rect x="27" y="55" width="10" height="9" fill="#121316" />
        {/* Neck shadow */}
        <path d="M26 42 L38 42 L37 51 C34 53, 30 53, 27 51 Z" fill="#683d27" />
        {/* Ears */}
        <ellipse cx="17.5" cy="30" rx="2.5" ry="4.5" fill="#74442c" />
        <ellipse cx="46.5" cy="30" rx="2.5" ry="4.5" fill="#74442c" />
        {/* Jaw & Head */}
        <path
          d="M19 20 C19 10, 45 10, 45 20 L45 33 C45 41, 38 46, 32 46 C26 46, 19 41, 19 33 Z"
          fill="#7e4d34"
        />
        {/* Crisp buzz-cut fade hairline */}
        <path
          d="M19 22 L19 15 C19 9, 45 9, 45 15 L45 22 L42 18 L22 18 Z"
          fill="#151210"
        />
        {/* Expressive furrowed brows */}
        <path d="M22 24 L30 26 L30 27.8 L21.5 26 Z" fill="#14110f" />
        <path d="M42 24 L34 26 L34 27.8 L42.5 26 Z" fill="#14110f" />
        {/* Eyes */}
        <ellipse cx="26" cy="28.5" rx="3" ry="1.5" fill="#f3efe9" />
        <circle cx="26" cy="28.5" r="1.3" fill="#23160f" />
        <ellipse cx="38" cy="28.5" rx="3" ry="1.5" fill="#f3efe9" />
        <circle cx="38" cy="28.5" r="1.3" fill="#23160f" />
        {/* Sculpted nose */}
        <path d="M31 27 L33 27 L34 34 L30 34 Z" fill="#673c26" />
        <path d="M29 34.5 C30.5 35.5, 33.5 35.5, 35 34.5" stroke="#4f2c1b" strokeWidth="1.2" />
        {/* Mustache & Goatee */}
        <path d="M26 37.5 Q32 35.5 38 37.5 L38 39 L26 39 Z" fill="#181412" />
        <path d="M27 39.5 L37 39.5 L35.5 41 L28.5 41 Z" fill="#522e22" />
        <path d="M27 41.5 L37 41.5 L35 46 C33 46.8, 31 46.8, 29 46 Z" fill="#181412" />
      </svg>
    );
  }

  if (id === 'michael') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Michael De Santa portrait"
        className="shrink-0 bg-[#1a1f28] border border-white/15"
      >
        <path d="M12 64 C14 52, 22 49, 32 49 C42 49, 50 52, 52 64 Z" fill="#1e293b" />
        <path d="M26 49 L32 61 L38 49 Z" fill="#f1f5f9" />
        <rect x="27" y="42" width="10" height="9" fill="#c78d67" />
        <path
          d="M19 20 C19 10, 45 10, 45 20 L45 33 C45 41, 38 46, 32 46 C26 46, 19 41, 19 33 Z"
          fill="#d9a17c"
        />
        <path d="M18 22 C18 10, 46 10, 46 22 L43 17 L21 17 Z" fill="#2b231e" />
        {/* Sleek sunglasses */}
        <rect x="21" y="25" width="9.5" height="5" rx="1" fill="#0d1014" />
        <rect x="33.5" y="25" width="9.5" height="5" rx="1" fill="#0d1014" />
        <rect x="30" y="26.5" width="4" height="1.5" fill="#0d1014" />
        <path d="M27 38.5 L37 38.5" stroke="#8a4c42" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label="Trevor Philips portrait"
      className="shrink-0 bg-[#1a1f28] border border-white/15"
    >
      <path d="M12 64 C14 52, 22 49, 32 49 C42 49, 50 52, 52 64 Z" fill="#d6d3cd" />
      <rect x="27" y="42" width="10" height="9" fill="#b98b6c" />
      <path
        d="M19 20 C19 10, 45 10, 45 20 L45 33 C45 41, 38 46, 32 46 C26 46, 19 41, 19 33 Z"
        fill="#cfa282"
      />
      {/* Receding messy hair */}
      <path d="M18 22 L18 13 L25 14 L23 20 Z" fill="#3b2c22" />
      <path d="M46 22 L46 13 L39 14 L41 20 Z" fill="#3b2c22" />
      <path d="M26 12 L38 12 L36 16 L28 16 Z" fill="#3b2c22" />
      {/* Furrowed brow & intense eyes */}
      <path d="M22 23 L30 27" stroke="#2c2019" strokeWidth="2.2" />
      <path d="M42 23 L34 27" stroke="#2c2019" strokeWidth="2.2" />
      <circle cx="26" cy="28.5" r="1.7" fill="#18120e" />
      <circle cx="38" cy="28.5" r="1.7" fill="#18120e" />
      {/* Scruffy stubble */}
      <path d="M21 34 C23 43, 41 43, 43 34 L41 42 C36 46, 28 46, 23 42 Z" fill="rgba(59,44,34,0.35)" />
      <path d="M27 38.5 L37 38.5" stroke="#7c473e" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
