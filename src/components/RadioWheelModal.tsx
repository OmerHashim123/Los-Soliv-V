import { useState } from 'react';
import { Radio, X } from 'lucide-react';
import { RADIO_STATIONS, RadioStation } from '../game/types';

interface RadioWheelModalProps {
  activeStation: RadioStation;
  onSelectStation: (index: number) => void;
  onClose: () => void;
}

export function RadioWheelModal({
  activeStation,
  onSelectStation,
  onClose,
}: RadioWheelModalProps) {
  const initialIdx = Math.max(
    0,
    RADIO_STATIONS.findIndex((s) => s.id === activeStation.id),
  );
  const [hoveredIdx, setHoveredIdx] = useState(initialIdx);
  const hovered = RADIO_STATIONS[hoveredIdx] || RADIO_STATIONS[0];

  const cx = 190;
  const cy = 190;
  const radius = 132;

  return (
    <div
      className="fixed inset-0 z-30 bg-[#090b0f]/70 flex items-center justify-center p-4 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center select-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-3 bg-[#0c0e13]/95 border border-white/15 px-4 py-1.5">
          <Radio className="w-4 h-4 text-amber-400" />
          <span className="font-display text-sm tracking-wider text-white">
            LOS SANTOS RADIO WHEEL
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-[380px] h-[380px] rounded-full bg-[#0b0e14]/94 border-2 border-white/15 shadow-2xl">
          {/* Center readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-20 text-center pointer-events-none">
            <Radio className="w-6 h-6 text-amber-400 mb-1" />
            <div className="font-display text-lg font-bold text-white leading-tight">
              {hovered.name}
            </div>
            <div className="text-xs text-neutral-400 mt-0.5">{hovered.genre}</div>
            {hovered.bpm > 0 && (
              <div className="text-[11px] font-mono-num text-amber-400 mt-1">
                {hovered.bpm} BPM
              </div>
            )}
          </div>

          {RADIO_STATIONS.map((station, idx) => {
            const angle = (idx / RADIO_STATIONS.length) * Math.PI * 2 - Math.PI / 2;
            const lx = cx + Math.cos(angle) * radius;
            const ly = cy + Math.sin(angle) * radius;
            const isSelected = station.id === activeStation.id;
            const isHover = idx === hoveredIdx;

            return (
              <button
                key={station.id}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => {
                  onSelectStation(idx);
                  onClose();
                }}
                style={{ left: lx, top: ly }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[104px] px-2 py-2 border text-center cursor-pointer transition-colors ${
                  isHover
                    ? 'bg-amber-400 text-neutral-950 border-amber-300'
                    : isSelected
                      ? 'bg-[#1a2230] text-white border-white'
                      : 'bg-[#121620] text-neutral-200 border-white/15 hover:border-white/40'
                }`}
              >
                <div className="font-display text-xs font-bold leading-tight truncate">
                  {station.name}
                </div>
                <div
                  className={`text-[10px] truncate mt-0.5 ${
                    isHover ? 'text-neutral-900' : 'text-neutral-400'
                  }`}
                >
                  {station.genre}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
