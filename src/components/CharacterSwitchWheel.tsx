import { useState } from 'react';
import { X } from 'lucide-react';
import { PROTAGONISTS, ProtagonistId } from '../game/types';
import { CharacterPortrait } from './CharacterPortrait';

interface CharacterSwitchWheelProps {
  activeId: ProtagonistId;
  onSelect: (id: ProtagonistId) => void;
  onClose: () => void;
}

const SLOTS: Array<{ id: ProtagonistId; angleDeg: number }> = [
  { id: 'michael', angleDeg: -140 },
  { id: 'franklin', angleDeg: -40 },
  { id: 'trevor', angleDeg: 90 },
];

export function CharacterSwitchWheel({
  activeId,
  onSelect,
  onClose,
}: CharacterSwitchWheelProps) {
  const [hovered, setHovered] = useState<ProtagonistId>(activeId);
  const prof = PROTAGONISTS[hovered];

  return (
    <div
      className="fixed inset-0 z-30 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="fixed bottom-8 right-8 w-[264px] h-[264px] select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Outer circular GTA V ring */}
        <div className="relative w-full h-full rounded-full bg-[#090b0f]/92 border-2 border-white/20 shadow-2xl">
          {/* Center readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center pointer-events-none">
            <div
              className="font-display text-lg font-bold leading-none tracking-wide"
              style={{ color: prof.accentColor }}
            >
              {prof.name.toUpperCase()}
            </div>
            <div className="text-[10px] text-neutral-300 mt-1 leading-tight">
              {prof.homeDistrict}
            </div>
            <div className="text-[10px] text-neutral-400 mt-0.5 leading-tight">
              {prof.specialName}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close character wheel"
            className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#0c0e13] border border-white/20 text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {SLOTS.map(({ id, angleDeg }) => {
            const p = PROTAGONISTS[id];
            const rad = (angleDeg * Math.PI) / 180;
            const r = 82;
            const x = 132 + Math.cos(rad) * r;
            const y = 132 + Math.sin(rad) * r;
            const isSelected = id === activeId;
            const isHover = id === hovered;

            return (
              <button
                key={id}
                type="button"
                onMouseEnter={() => setHovered(id)}
                onClick={() => {
                  onSelect(id);
                  onClose();
                }}
                style={{
                  left: x,
                  top: y,
                  borderColor: isHover || isSelected ? p.accentColor : 'rgba(255,255,255,0.18)',
                  boxShadow: isHover ? `0 0 18px ${p.accentColor}55` : undefined,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center p-1.5 bg-[#12161f] border-2 transition-transform hover:scale-105 cursor-pointer"
              >
                <CharacterPortrait id={id} size={46} />
                <span
                  className="font-display text-[11px] font-bold tracking-wide mt-0.5 leading-none"
                  style={{ color: isHover || isSelected ? p.accentColor : '#e5e7eb' }}
                >
                  {p.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
