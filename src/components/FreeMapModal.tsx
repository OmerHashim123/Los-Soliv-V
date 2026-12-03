import { useEffect, useRef, type MouseEvent } from 'react';
import { MapPin, Navigation, X } from 'lucide-react';
import { LandmarkInfo } from '../game/types';
import {
  AIRPORT_RUNWAYS,
  BEACH_END_Z,
  COAST_Z,
  MOUNTAIN_ROAD_SEGMENTS,
  NORTH_LIMIT,
  ROAD_AXES,
  VILLAGE_ROAD_SEGMENTS,
  VINEWOOD_ROAD_SEGMENTS,
  WATER_EDGE_Z,
} from '../game/world';

interface FreeMapModalProps {
  playerX: number;
  playerZ: number;
  waypoint: { x: number; z: number } | null;
  landmarks: LandmarkInfo[];
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onTeleport: (x: number, z: number) => void;
  onClose: () => void;
}

export function FreeMapModal({
  playerX,
  playerZ,
  waypoint,
  landmarks,
  onSetWaypoint,
  onClearWaypoint,
  onTeleport,
  onClose,
}: FreeMapModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const worldMinX = -1320;
  const worldMaxX = 1320;
  const worldMinZ = -1140;
  const worldMaxZ = 860;
  const spanX = worldMaxX - worldMinX;
  const spanZ = worldMaxZ - worldMinZ;
  const centerZ = (worldMinZ + worldMaxZ) / 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w / spanX, h / spanZ);
    const toPx = (wx: number) => w / 2 + wx * scale;
    const toPy = (wz: number) => h / 2 + (wz - centerZ) * scale;

    // Background terrain
    ctx.fillStyle = '#252c22';
    ctx.fillRect(0, 0, w, h);

    // Elevated Vinewood Hills ridge band (west of x=330)
    ctx.fillStyle = '#2c3926';
    ctx.fillRect(0, 0, toPx(330), toPy(-218));
    ctx.fillStyle = '#36442c';
    ctx.fillRect(0, 0, toPx(330), toPy(-410));

    // Harmony Countryside Village Valley (East Side)
    ctx.fillStyle = '#605239';
    ctx.fillRect(toPx(290), 0, w - toPx(290), toPy(COAST_Z));

    // Expanded Vespucci Beach & Pacific Ocean
    ctx.fillStyle = '#a38f67';
    ctx.fillRect(0, toPy(COAST_Z), w, (BEACH_END_Z - COAST_Z) * scale);
    ctx.fillStyle = '#0e4a69';
    ctx.fillRect(0, toPy(WATER_EDGE_Z), w, h - toPy(WATER_EDGE_Z));

    // Pier
    ctx.fillStyle = '#705238';
    ctx.fillRect(toPx(-8), toPy(COAST_Z), 16 * scale, 128 * scale);

    // Massive SW LSIA International Airport Peninsula (drawn over ocean)
    ctx.fillStyle = '#2e333c';
    ctx.fillRect(toPx(-990), toPy(200), 694 * scale, 544 * scale);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(toPx(-990), toPy(200), 694 * scale, 544 * scale);

    // LSIA Runways
    for (const rw of AIRPORT_RUNWAYS) {
      ctx.save();
      ctx.translate(toPx(rw.x), toPy(rw.z));
      ctx.rotate(-rw.rotY);
      ctx.fillStyle = '#181c24';
      ctx.fillRect((-rw.length / 2) * scale, (-rw.width / 2) * scale, rw.length * scale, rw.width * scale);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo((-rw.length / 2 + 10) * scale, 0);
      ctx.lineTo((rw.length / 2 - 10) * scale, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Urban footprint
    ctx.fillStyle = '#242933';
    ctx.fillRect(toPx(-220), toPy(-218), 440 * scale, (COAST_Z + 218) * scale);

    // City Blocks
    ctx.fillStyle = '#333b48';
    for (let i = 0; i < ROAD_AXES.length - 1; i++) {
      for (let j = 0; j < ROAD_AXES.length - 1; j++) {
        ctx.fillRect(
          toPx(ROAD_AXES[i] + 8),
          toPy(ROAD_AXES[j] + 8),
          54 * scale,
          54 * scale,
        );
      }
    }

    // Legion Square Park
    ctx.fillStyle = '#2d5438';
    ctx.fillRect(toPx(8), toPy(8), 54 * scale, 54 * scale);

    // City Roads
    ctx.fillStyle = '#525c6b';
    for (const ax of ROAD_AXES) {
      ctx.fillRect(toPx(ax - 8), toPy(-218), 16 * scale, 436 * scale);
      ctx.fillRect(toPx(-218), toPy(ax - 8), 436 * scale, 16 * scale);
    }

    // Vinewood Hills, Harmony Village & All Mountain Highways
    ctx.strokeStyle = '#5e6878';
    ctx.lineCap = 'round';
    for (const seg of [...VINEWOOD_ROAD_SEGMENTS, ...VILLAGE_ROAD_SEGMENTS, ...MOUNTAIN_ROAD_SEGMENTS]) {
      ctx.lineWidth = Math.max(2, seg.width * scale);
      ctx.beginPath();
      ctx.moveTo(toPx(seg.x1), toPy(seg.z1));
      ctx.lineTo(toPx(seg.x2), toPy(seg.z2));
      ctx.stroke();
    }

    // LSIA Connector Boulevard (West end of Z=210 into LSIA)
    ctx.fillStyle = '#525c6b';
    ctx.fillRect(toPx(-420), toPy(202), 210 * scale, 16 * scale);

    // Region Labels
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.font = 'bold 11px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOUNT CHILIAD', toPx(140), toPy(-960));
    ctx.fillText('VINEWOOD HILLS', toPx(0), toPy(-480));
    ctx.fillText('MOUNT JOSIAH', toPx(-760), toPy(-380));
    ctx.fillText('TATAVIAM MTNS', toPx(1140), toPy(-280));
    ctx.fillText('DOWNTOWN LS', toPx(0), toPy(-20));
    ctx.fillText('HARMONY VILLAGE', toPx(630), toPy(-220));
    ctx.fillText('LSIA AIRPORT', toPx(-640), toPy(410));
    ctx.fillText('VESPUCCI BEACH', toPx(60), toPy(COAST_Z + 48));
    ctx.fillText('PACIFIC OCEAN', toPx(220), toPy(WATER_EDGE_Z + 170));

    // GPS Route Line
    if (waypoint) {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(toPx(playerX), toPy(playerZ));
      ctx.lineTo(toPx(waypoint.x), toPy(waypoint.z));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(toPx(waypoint.x), toPy(waypoint.z), 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Landmarks & Homes
    for (const lm of landmarks) {
      const lx = toPx(lm.x);
      const ly = toPy(lm.z);
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#090b0f';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 9.5px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lm.name, lx, ly - 8);
    }

    // Player Marker
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(toPx(playerX), toPy(playerZ), 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }, [playerX, playerZ, waypoint, landmarks, spanX, spanZ, centerZ]);

  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const scale = Math.min(canvas.width / spanX, canvas.height / spanZ);
    const wx = (px - canvas.width / 2) / scale;
    const wz = centerZ + (py - canvas.height / 2) / scale;
    onSetWaypoint(Math.round(wx), Math.round(wz));
  };

  return (
    <div className="fixed inset-0 z-30 bg-[#090b0f]/94 flex items-center justify-center p-4 md:p-8 pointer-events-auto">
      <div className="w-full max-w-5xl bg-[#10131a] border border-white/15 shadow-2xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Interactive Map Canvas */}
        <div className="lg:col-span-8 p-4 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                LOS SANTOS FREE MAP
              </h2>
              <p className="text-xs text-neutral-400">
                Click anywhere on the map to set a GPS Waypoint
              </p>
            </div>
            {waypoint && (
              <button
                type="button"
                onClick={onClearWaypoint}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-200 cursor-pointer whitespace-nowrap"
              >
                Clear Waypoint
              </button>
            )}
          </div>

          <canvas
            ref={canvasRef}
            width={620}
            height={540}
            onClick={handleCanvasClick}
            className="w-full h-auto max-h-[68vh] object-contain border border-white/15 cursor-crosshair bg-[#171b22]"
          />
        </div>

        {/* Right: Landmarks, Homes & Fast Travel */}
        <div className="lg:col-span-4 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3 overflow-y-auto max-h-[64vh]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-neutral-200">
                Homes &amp; Landmarks
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {landmarks.map((lm) => (
                <div
                  key={lm.id}
                  className="p-3 bg-[#161a24] border border-white/10 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 inline-block shrink-0"
                        style={{ backgroundColor: lm.color }}
                      />
                      <span className="text-sm font-semibold text-white">{lm.name}</span>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-400">{lm.description}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSetWaypoint(lm.x, lm.z)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-200 cursor-pointer whitespace-nowrap"
                    >
                      <MapPin className="w-3 h-3 text-purple-400" />
                      <span>Set GPS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const offsetZ = lm.category === 'home' ? lm.z + 19 : lm.z + 14;
                        const maxZ = lm.x <= -290 ? 730 : BEACH_END_Z - 12;
                        onTeleport(
                          lm.x,
                          Math.min(maxZ, Math.max(NORTH_LIMIT + 10, offsetZ)),
                        );
                        onClose();
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-xs text-emerald-300 cursor-pointer whitespace-nowrap"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Fast Travel</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-white text-neutral-950 font-display text-base font-bold tracking-wide hover:bg-neutral-200 cursor-pointer"
          >
            Return to Street (M)
          </button>
        </div>
      </div>
    </div>
  );
}
