import { useState } from 'react';
import { Crosshair, X } from 'lucide-react';
import { PROTAGONISTS, ProtagonistId, WEAPON_SPECS, WeaponKind } from '../game/types';

interface WeaponWheelModalProps {
  protagonist: ProtagonistId;
  activeWeapon: WeaponKind;
  unlockedWeapons: WeaponKind[];
  ammo: number;
  onSelectWeapon: (w: WeaponKind) => void;
  onClose: () => void;
}

const WHEEL_SLOTS: WeaponKind[] = [
  'carbine',
  'sniper',
  'rpg',
  'grenade',
  'fists',
  'pistol',
  'smg',
  'shotgun',
];

export function WeaponWheelModal({
  protagonist,
  activeWeapon,
  unlockedWeapons,
  ammo,
  onSelectWeapon,
  onClose,
}: WeaponWheelModalProps) {
  const [hovered, setHovered] = useState<WeaponKind>(activeWeapon);
  const accent = PROTAGONISTS[protagonist].accentColor;
  const spec = WEAPON_SPECS[hovered];
  const hoveredUnlocked = unlockedWeapons.includes(hovered);

  const cx = 210;
  const cy = 210;
  const outerR = 188;
  const innerR = 72;

  const sectorPath = (idx: number, total: number) => {
    const gap = 0.04;
    const step = (Math.PI * 2) / total;
    const start = idx * step - Math.PI / 2 - step / 2 + gap;
    const end = idx * step - Math.PI / 2 + step / 2 - gap;
    const x1 = cx + Math.cos(start) * outerR;
    const y1 = cy + Math.sin(start) * outerR;
    const x2 = cx + Math.cos(end) * outerR;
    const y2 = cy + Math.sin(end) * outerR;
    const x3 = cx + Math.cos(end) * innerR;
    const y3 = cy + Math.sin(end) * innerR;
    const x4 = cx + Math.cos(start) * innerR;
    const y4 = cy + Math.sin(start) * innerR;
    return `M ${x1} ${y1} A ${outerR} ${outerR} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 0 0 ${x4} ${y4} Z`;
  };

  return (
    <div
      className="fixed inset-0 z-30 bg-[#090b0f]/75 flex items-center justify-center p-4 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center select-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-3 bg-[#0c0e13]/95 border border-white/15 px-4 py-1.5">
          <Crosshair className="w-4 h-4 text-amber-400" />
          <span className="font-display text-sm tracking-wider text-white">
            WEAPON WHEEL (TAB / Q) · CLICK TO EQUIP
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-[420px] h-[420px]">
          <svg viewBox="0 0 420 420" className="w-full h-full">
            {WHEEL_SLOTS.map((w, idx) => {
              const isUnlocked = unlockedWeapons.includes(w);
              const isSelected = w === activeWeapon;
              const isHover = w === hovered;
              return (
                <path
                  key={w}
                  d={sectorPath(idx, WHEEL_SLOTS.length)}
                  fill={
                    !isUnlocked
                      ? 'rgba(10, 12, 18, 0.55)'
                      : isHover || isSelected
                        ? 'rgba(20, 26, 36, 0.96)'
                        : 'rgba(10, 12, 18, 0.88)'
                  }
                  stroke={
                    isHover
                      ? isUnlocked
                        ? accent
                        : '#64748b'
                      : isSelected
                        ? '#ffffff'
                        : 'rgba(255,255,255,0.18)'
                  }
                  strokeWidth={isHover ? 3 : isSelected ? 2.2 : 1.2}
                  className={isUnlocked ? 'cursor-pointer transition-colors' : 'cursor-not-allowed'}
                  onMouseEnter={() => setHovered(w)}
                  onClick={() => {
                    if (!isUnlocked) return;
                    onSelectWeapon(w);
                    onClose();
                  }}
                />
              );
            })}
            <circle
              cx={cx}
              cy={cy}
              r={innerR - 6}
              fill="rgba(10, 12, 18, 0.96)"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={1.5}
            />
          </svg>

          {/* Slot Labels */}
          {WHEEL_SLOTS.map((w, idx) => {
            const step = (Math.PI * 2) / WHEEL_SLOTS.length;
            const angle = idx * step - Math.PI / 2;
            const labelR = 132;
            const lx = cx + Math.cos(angle) * labelR;
            const ly = cy + Math.sin(angle) * labelR;
            const isUnlocked = unlockedWeapons.includes(w);
            const active = w === activeWeapon || w === hovered;
            return (
              <button
                key={w}
                type="button"
                onMouseEnter={() => setHovered(w)}
                onClick={() => {
                  if (!isUnlocked) return;
                  onSelectWeapon(w);
                  onClose();
                }}
                style={{ left: lx, top: ly }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 text-center pointer-events-auto px-1 ${
                  isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-45'
                }`}
              >
                <div
                  className={`font-display text-xs tracking-wide leading-tight ${
                    active ? 'text-white' : 'text-neutral-300'
                  }`}
                >
                  {WEAPON_SPECS[w].label}
                </div>
                <div className="text-[10px] font-mono-num text-neutral-400">
                  {!isUnlocked ? 'LOCKED' : w === 'fists' ? 'MELEE' : `${ammo}`}
                </div>
              </button>
            );
          })}

          {/* Center Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-24 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
              {spec.category}
            </div>
            <div className="font-display text-lg font-bold text-white leading-tight mt-0.5">
              {spec.label}
            </div>
            <div
              className={`font-mono-num text-xs mt-1 ${
                hoveredUnlocked ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {!hoveredUnlocked
                ? 'AMMU-NATION'
                : hovered === 'fists'
                  ? 'UNLIMITED'
                  : `${ammo} RDS`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
