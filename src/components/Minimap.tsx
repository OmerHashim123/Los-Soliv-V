import { useEffect, useRef } from 'react';
import { MinimapBlip } from '../game/types';
import {
  AIRPORT_RUNWAYS,
  BEACH_END_Z,
  COAST_Z,
  MOUNTAIN_ROAD_SEGMENTS,
  ROAD_AXES,
  VILLAGE_ROAD_SEGMENTS,
  VINEWOOD_ROAD_SEGMENTS,
  WATER_EDGE_Z,
} from '../game/world';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerHeading: number;
  blips: MinimapBlip[];
  waypoint: { x: number; z: number } | null;
  wantedLevel: number;
  wantedEvading: boolean;
  health: number;
  armor: number;
  stamina: number;
  specialCharge: number;
  specialActive: boolean;
}

export function Minimap({
  playerX,
  playerZ,
  playerHeading,
  blips,
  waypoint,
  wantedLevel,
  wantedEvading,
  health,
  armor,
  stamina,
  specialCharge,
  specialActive,
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const scale = 0.48;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(0, 0, w, h);

    const toMapX = (wx: number) => w / 2 + (wx - playerX) * scale;
    const toMapY = (wz: number) => h / 2 + (wz - playerZ) * scale;

    // Vinewood Hills foothills north of -218 (west of Harmony Village)
    const vinewoodBottomY = toMapY(-218);
    if (vinewoodBottomY > 0) {
      ctx.fillStyle = '#253122';
      ctx.fillRect(0, 0, toMapX(330), vinewoodBottomY);
    }

    // Harmony Countryside Village Valley (East Side)
    const villageLeftX = toMapX(290);
    const coastPxY = toMapY(COAST_Z);
    if (villageLeftX < w && coastPxY > 0) {
      ctx.fillStyle = '#4c412d';
      ctx.fillRect(Math.max(0, villageLeftX), 0, w - Math.max(0, villageLeftX), coastPxY);
    }

    // Expanded Vespucci Beach & Pacific Ocean
    const beachY = toMapY(COAST_Z);
    const waterY = toMapY(WATER_EDGE_Z);
    if (beachY < h) {
      ctx.fillStyle = '#7e6e4d';
      ctx.fillRect(0, beachY, w, (BEACH_END_Z - COAST_Z) * scale);
      ctx.fillStyle = '#104966';
      ctx.fillRect(0, waterY, w, Math.max(0, h - waterY));
    }

    const pierX = toMapX(-8);
    ctx.fillStyle = '#594432';
    ctx.fillRect(pierX, beachY, 16 * scale, 122 * scale);

    // Massive SW LSIA International Airport Peninsula (drawn above ocean)
    ctx.fillStyle = '#2a3039';
    ctx.fillRect(toMapX(-990), toMapY(200), 694 * scale, 544 * scale);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(toMapX(-990), toMapY(200), 694 * scale, 544 * scale);

    for (const rw of AIRPORT_RUNWAYS) {
      ctx.save();
      ctx.translate(toMapX(rw.x), toMapY(rw.z));
      ctx.rotate(-rw.rotY);
      ctx.fillStyle = '#14181f';
      ctx.fillRect((-rw.length / 2) * scale, (-rw.width / 2) * scale, rw.length * scale, rw.width * scale);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo((-rw.length / 2 + 8) * scale, 0);
      ctx.lineTo((rw.length / 2 - 8) * scale, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.fillStyle = '#29303b';
    for (let i = 0; i < ROAD_AXES.length - 1; i++) {
      for (let j = 0; j < ROAD_AXES.length - 1; j++) {
        const x1 = toMapX(ROAD_AXES[i] + 8);
        const y1 = toMapY(ROAD_AXES[j] + 8);
        ctx.fillRect(x1, y1, 54 * scale, 54 * scale);
      }
    }

    ctx.fillStyle = '#294833';
    ctx.fillRect(toMapX(8), toMapY(8), 54 * scale, 54 * scale);

    ctx.fillStyle = '#685940';
    ctx.fillRect(toMapX(148), toMapY(-202), 54 * scale, 54 * scale);

    ctx.fillStyle = '#404854';
    for (const ax of ROAD_AXES) {
      const rx = toMapX(ax - 8);
      const ry = toMapY(ax - 8);
      ctx.fillRect(rx, toMapY(-218), 16 * scale, 436 * scale);
      ctx.fillRect(toMapX(-218), ry, 436 * scale, 16 * scale);
    }

    // LSIA Connector Boulevard
    ctx.fillStyle = '#404854';
    ctx.fillRect(toMapX(-420), toMapY(202), 210 * scale, 16 * scale);

    // Vinewood Hills, Harmony Village & Mountain Paved Roads
    ctx.strokeStyle = '#4a5362';
    ctx.lineCap = 'round';
    for (const seg of [...VINEWOOD_ROAD_SEGMENTS, ...VILLAGE_ROAD_SEGMENTS, ...MOUNTAIN_ROAD_SEGMENTS]) {
      ctx.lineWidth = seg.width * scale;
      ctx.beginPath();
      ctx.moveTo(toMapX(seg.x1), toMapY(seg.z1));
      ctx.lineTo(toMapX(seg.x2), toMapY(seg.z2));
      ctx.stroke();
    }

    if (waypoint) {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(toMapX(waypoint.x), toMapY(waypoint.z));
      ctx.stroke();
    }

    if (wantedLevel > 0) {
      const flashBlue = Math.floor(Date.now() / 220) % 2 === 0;
      ctx.fillStyle = wantedEvading
        ? 'rgba(255, 255, 255, 0.05)'
        : flashBlue
          ? 'rgba(37, 99, 235, 0.14)'
          : 'rgba(220, 38, 38, 0.14)';
      ctx.fillRect(0, 0, w, h);
    }

    for (const b of blips) {
      let dx = toMapX(b.x) - w / 2;
      let dy = toMapY(b.z) - h / 2;
      const dist = Math.hypot(dx, dy);
      const maxR = w / 2 - 9;
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      const bx = w / 2 + dx;
      const by = h / 2 + dy;

      if (b.type === 'waypoint') {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090b0f';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (b.type === 'home' || b.type === 'shop') {
        ctx.fillStyle = b.color || '#38bdf8';
        ctx.fillRect(bx - 3.6, by - 3.6, 7.2, 7.2);
        ctx.strokeStyle = '#090b0f';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(bx - 3.6, by - 3.6, 7.2, 7.2);
      } else if (b.type === 'mission') {
        ctx.fillStyle = b.color || '#facc15';
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090b0f';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (b.type === 'police') {
        const flashBlue = Math.floor(Date.now() / 160) % 2 === 0;
        if (typeof b.heading === 'number' && !wantedEvading) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(Math.PI - b.heading);
          ctx.fillStyle = flashBlue
            ? 'rgba(59, 130, 246, 0.28)'
            : 'rgba(239, 68, 68, 0.28)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-10, -24);
          ctx.lineTo(10, -24);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = flashBlue ? '#3b82f6' : '#ef4444';
        ctx.beginPath();
        ctx.arc(bx, by, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090b0f';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (b.type === 'vehicle') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(bx - 2.3, by - 2.3, 4.6, 4.6);
      } else if (b.type === 'pickup') {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(Math.PI - playerHeading);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090b0f';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5.6, 5.8);
    ctx.lineTo(0, 2.6);
    ctx.lineTo(-5.6, 5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [playerX, playerZ, playerHeading, blips, waypoint, wantedLevel, wantedEvading]);

  const wantedBorder =
    wantedLevel > 0
      ? wantedEvading
        ? 'border-white/70'
        : 'border-red-500/80'
      : 'border-white/25';

  return (
    <div className="w-[184px] flex flex-col items-center gap-1.5">
      <div
        className={`w-[172px] h-[172px] rounded-full bg-[#0c0e13]/95 border-[3px] ${wantedBorder} shadow-2xl overflow-hidden relative`}
      >
        <canvas
          ref={canvasRef}
          width={172}
          height={172}
          className="block w-full h-full rounded-full"
        />
        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold tracking-widest text-white/65 pointer-events-none">
          N
        </span>
      </div>
      <div className="w-full grid grid-cols-12 gap-1 h-2 bg-[#0c0e13]/92 border border-white/15 p-0.5">
        <div className="col-span-5 bg-neutral-800 overflow-hidden" title="Health">
          <div
            className="h-full bg-emerald-500 transition-all duration-150"
            style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
          />
        </div>
        <div className="col-span-3 bg-neutral-800 overflow-hidden" title="Armor">
          <div
            className="h-full bg-sky-400 transition-all duration-150"
            style={{ width: `${Math.max(0, Math.min(100, armor))}%` }}
          />
        </div>
        <div className="col-span-2 bg-neutral-800 overflow-hidden" title="Stamina">
          <div
            className="h-full bg-slate-300 transition-all duration-150"
            style={{ width: `${Math.max(0, Math.min(100, stamina))}%` }}
          />
        </div>
        <div className="col-span-2 bg-neutral-800 overflow-hidden" title="Special Ability">
          <div
            className={`h-full transition-all duration-150 ${
              specialActive ? 'bg-amber-300' : 'bg-amber-500'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, specialCharge))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
