import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Car, Crosshair, Disc, Flame, Footprints, ArrowUp } from 'lucide-react';
import { VehicleKind } from '../game/types';

export interface VirtualTouchPayload {
  joyX?: number;
  joyY?: number;
  pedalY?: number;
  sprint?: boolean;
  handbrake?: boolean;
  firing?: boolean;
}

interface MobileTouchControlsProps {
  inVehicle: boolean;
  vehicleKind: VehicleKind | null;
  nearVehicleName: string | null;
  onTouchInput: (input: VirtualTouchPayload) => void;
  onTriggerAction: (
    action: 'enterExit' | 'fire' | 'jump' | 'service' | 'special' | 'horn' | 'headlights',
  ) => void;
}

export function MobileTouchControls({
  inVehicle,
  vehicleKind,
  nearVehicleName,
  onTouchInput,
  onTriggerAction,
}: MobileTouchControlsProps) {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeButtons, setActiveButtons] = useState<Record<string, boolean>>({});

  const setBtnActive = (key: string, active: boolean) => {
    setActiveButtons((prev) => (prev[key] === active ? prev : { ...prev, [key]: active }));
  };

  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      const scale = maxRadius / dist;
      dx *= scale;
      dy *= scale;
    }

    setKnobOffset({ x: dx, y: dy });

    const normX = Math.max(-1, Math.min(1, dx / maxRadius));
    const normY = Math.max(-1, Math.min(1, -dy / maxRadius));
    const deadzone = 0.08;
    onTouchInput({
      joyX: Math.abs(normX) < deadzone ? 0 : normX,
      joyY: Math.abs(normY) < deadzone ? 0 : normY,
    });
  };

  const handleJoyPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoyPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoyPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    joyPointerIdRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    setKnobOffset({ x: 0, y: 0 });
    onTouchInput({ joyX: 0, joyY: 0 });
  };

  const bindHoldButton = (
    key: string,
    onStart: () => void,
    onEnd: () => void,
  ) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      setBtnActive(key, true);
      onStart();
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      setBtnActive(key, false);
      onEnd();
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setBtnActive(key, false);
      onEnd();
    },
  });

  const isHeli = vehicleKind === 'buzzard';
  const isPlane =
    vehicleKind === 'fighter_jet' || vehicleKind === 'airliner' || vehicleKind === 'private_jet';
  const isAircraft = isHeli || isPlane;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none touch-none">
      {/* Left Virtual Movement / Steering Joystick (positioned cleanly above Minimap) */}
      <div className="fixed bottom-[224px] left-5 pointer-events-auto touch-none">
        <div
          ref={joyBaseRef}
          onPointerDown={handleJoyPointerDown}
          onPointerMove={handleJoyPointerMove}
          onPointerUp={handleJoyPointerEnd}
          onPointerCancel={handleJoyPointerEnd}
          className="relative w-28 h-28 rounded-full bg-[#0c0e13]/40 border border-white/25 flex items-center justify-center touch-none select-none shadow-lg"
        >
          <div className="w-16 h-16 rounded-full border border-white/12 pointer-events-none" />
          <div
            className={`absolute w-11 h-11 rounded-full border pointer-events-none transition-colors ${
              joyPointerIdRef.current !== null
                ? 'bg-emerald-400/75 border-white shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                : 'bg-white/30 border-white/60'
            }`}
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          />
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-medium tracking-wider text-white/75 pointer-events-none whitespace-nowrap">
            {inVehicle ? 'STEER' : 'MOVE'}
          </span>
        </div>
      </div>

      {/* Right Multi-Touch Action Cluster */}
      <div
        className={`fixed right-5 pointer-events-auto touch-none flex flex-col items-end gap-2.5 ${
          inVehicle ? 'bottom-[142px]' : 'bottom-6'
        }`}
      >
        {/* Top Row: Enter/Exit Car & Shoot */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setBtnActive('car', true);
              onTriggerAction('enterExit');
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setBtnActive('car', false);
            }}
            onPointerCancel={() => setBtnActive('car', false)}
            className={`w-14 h-14 rounded-full border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
              activeButtons.car
                ? 'bg-white text-neutral-950 border-white'
                : inVehicle
                  ? 'bg-amber-500/75 border-amber-300 text-neutral-950 font-bold'
                  : nearVehicleName
                    ? 'bg-emerald-500/75 border-emerald-300 text-neutral-950 font-bold'
                    : 'bg-[#0c0e13]/45 border-white/25 text-white'
            }`}
            title="Enter / Exit Vehicle"
          >
            <Car className="w-4 h-4" />
            <span className="text-[9px] font-bold leading-none">
              {inVehicle ? 'EXIT' : 'CAR'}
            </span>
          </button>

          <button
            type="button"
            {...bindHoldButton(
              'shoot',
              () => onTouchInput({ firing: true }),
              () => onTouchInput({ firing: false }),
            )}
            className={`w-16 h-16 rounded-full border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
              activeButtons.shoot
                ? 'bg-red-500/90 border-white text-white shadow-[0_0_16px_rgba(239,68,68,0.65)]'
                : 'bg-red-600/45 border-red-300/45 text-white'
            }`}
            title="Shoot / Fire"
          >
            <Crosshair className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wider leading-none">
              {vehicleKind === 'rhino' || vehicleKind === 'fighter_jet'
                ? 'CANNON'
                : isHeli
                  ? 'ROCKET'
                  : 'SHOOT'}
            </span>
          </button>
        </div>

        {/* Bottom Row: On-Foot (Sprint / Jump) OR Driving Pedals (Brake / Drift / Gas) */}
        {inVehicle ? (
          <div className="flex items-end gap-2">
            {isAircraft && (
              <button
                type="button"
                {...bindHoldButton(
                  'descend',
                  () => onTouchInput({ sprint: true }),
                  () => onTouchInput({ sprint: false }),
                )}
                className={`w-12 h-14 rounded-lg border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
                  activeButtons.descend
                    ? 'bg-sky-400/85 border-white text-neutral-950'
                    : 'bg-[#0c0e13]/45 border-white/25 text-white'
                }`}
              >
                <span className="text-[9px] font-bold tracking-wider">DOWN</span>
              </button>
            )}

            <button
              type="button"
              {...bindHoldButton(
                'handbrake',
                () => onTouchInput({ handbrake: true }),
                () => onTouchInput({ handbrake: false }),
              )}
              className={`w-13 h-14 rounded-lg border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
                activeButtons.handbrake
                  ? 'bg-amber-400/85 border-white text-neutral-950'
                  : 'bg-[#0c0e13]/45 border-white/25 text-amber-300'
              }`}
            >
              <Disc className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-wider">
                {isAircraft ? 'UP' : 'DRIFT'}
              </span>
            </button>

            <button
              type="button"
              {...bindHoldButton(
                'brake',
                () => onTouchInput({ pedalY: -1 }),
                () => onTouchInput({ pedalY: 0 }),
              )}
              className={`w-14 h-16 rounded-lg border flex flex-col items-center justify-center gap-1 touch-none transition-colors ${
                activeButtons.brake
                  ? 'bg-red-500/85 border-white text-white'
                  : 'bg-[#0c0e13]/45 border-white/25 text-red-300'
              }`}
            >
              <span className="text-[10px] font-bold tracking-wider">BRAKE</span>
              <span className="text-[9px] text-white/65 leading-none">REV</span>
            </button>

            <button
              type="button"
              {...bindHoldButton(
                'gas',
                () => onTouchInput({ pedalY: 1 }),
                () => onTouchInput({ pedalY: 0 }),
              )}
              className={`w-16 h-20 rounded-lg border flex flex-col items-center justify-center gap-1 touch-none transition-colors ${
                activeButtons.gas
                  ? 'bg-emerald-400/90 border-white text-neutral-950 shadow-[0_0_14px_rgba(52,211,153,0.55)]'
                  : 'bg-emerald-600/45 border-emerald-300/50 text-white'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span className="text-[11px] font-bold tracking-wider">GAS</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              {...bindHoldButton(
                'sprint',
                () => onTouchInput({ sprint: true }),
                () => onTouchInput({ sprint: false }),
              )}
              className={`w-14 h-14 rounded-full border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
                activeButtons.sprint
                  ? 'bg-sky-400/85 border-white text-neutral-950'
                  : 'bg-[#0c0e13]/45 border-white/25 text-white'
              }`}
              title="Hold to Sprint"
            >
              <Footprints className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-wider">SPRINT</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setBtnActive('jump', true);
                onTriggerAction('jump');
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setBtnActive('jump', false);
              }}
              onPointerCancel={() => setBtnActive('jump', false)}
              className={`w-14 h-14 rounded-full border flex flex-col items-center justify-center gap-0.5 touch-none transition-colors ${
                activeButtons.jump
                  ? 'bg-emerald-400/85 border-white text-neutral-950'
                  : 'bg-[#0c0e13]/45 border-white/25 text-white'
              }`}
              title="Jump"
            >
              <ArrowUp className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-wider">JUMP</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
