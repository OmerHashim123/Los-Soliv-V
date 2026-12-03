import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Flag,
  Lightbulb,
  Map as MapIcon,
  Menu,
  Moon,
  Radio,
  Smartphone,
  Star,
  Sun,
  Sunset,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  GraphicsQuality,
  HudSnapshot,
  PROTAGONISTS,
  ProtagonistId,
  TimeOfDay,
  TouchControlsMode,
  VehicleKind,
  WEAPON_SPECS,
  WeaponKind,
} from '../game/types';
import { CharacterPortrait } from './CharacterPortrait';
import { CharacterSwitchWheel } from './CharacterSwitchWheel';
import { FreeMapModal } from './FreeMapModal';
import { IFruitPhone } from './IFruitPhone';
import { Minimap } from './Minimap';
import { MobileTouchControls, VirtualTouchPayload } from './MobileTouchControls';
import { PauseMenuModal } from './PauseMenuModal';
import { RadioWheelModal } from './RadioWheelModal';
import { WeaponWheelModal } from './WeaponWheelModal';

const TOUCH_MODE_STORAGE_KEY = 'los_solis_touch_mode';

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return coarse || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
}

interface GameHUDProps {
  hud: HudSnapshot;
  onStart: () => void;
  onSwitchProtagonist: (id: ProtagonistId) => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onSetGraphicsQuality: (q: GraphicsQuality) => void;
  onCycleCamera: () => void;
  onCycleRadio: () => void;
  onToggleRadioPower: () => void;
  onSelectRadio: (index: number) => void;
  onToggleMute: () => void;
  onSetWeapon: (w: WeaponKind) => void;
  onSpawnVehicle: (kind: VehicleKind) => void;
  onToggleSpecial: () => void;
  onStartRace: () => void;
  onExecuteCheat: (code: string) => { ok: boolean; message: string };
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onTeleport: (x: number, z: number) => void;
  onSetPaused: (paused: boolean) => void;
  onTouchInput: (input: VirtualTouchPayload) => void;
  onTriggerAction: (
    action: 'enterExit' | 'fire' | 'jump' | 'service' | 'special' | 'horn' | 'headlights',
  ) => void;
}

const WEAPON_ORDER: WeaponKind[] = [
  'fists',
  'pistol',
  'smg',
  'shotgun',
  'carbine',
  'sniper',
  'rpg',
  'grenade',
];

export function GameHUD({
  hud,
  onStart,
  onSwitchProtagonist,
  onSetTimeOfDay,
  onSetGraphicsQuality,
  onCycleCamera,
  onCycleRadio,
  onToggleRadioPower,
  onSelectRadio,
  onToggleMute,
  onSetWeapon,
  onSpawnVehicle,
  onToggleSpecial,
  onStartRace,
  onExecuteCheat,
  onSetWaypoint,
  onClearWaypoint,
  onTeleport,
  onSetPaused,
  onTouchInput,
  onTriggerAction,
}: GameHUDProps) {
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchDevice());
  const [touchMode, setTouchMode] = useState<TouchControlsMode>(() => {
    try {
      const saved = window.localStorage.getItem(TOUCH_MODE_STORAGE_KEY);
      if (saved === 'auto' || saved === 'on' || saved === 'off') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'auto';
  });
  const [mapOpen, setMapOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [radioOpen, setRadioOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);

  const handleSetTouchMode = (mode: TouchControlsMode) => {
    setTouchMode(mode);
    try {
      window.localStorage.setItem(TOUCH_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const refresh = () => setIsTouchDevice(detectTouchDevice());
    window.addEventListener('touchstart', refresh, { passive: true, once: true });
    return () => window.removeEventListener('touchstart', refresh);
  }, []);

  const touchActive = touchMode === 'on' || (touchMode === 'auto' && isTouchDevice);

  // GTA V bottom-right District / Vehicle announcement card
  const [toast, setToast] = useState<{ top: string; bottom: string } | null>(null);
  const prevDistrictRef = useRef(hud.district);
  const prevVehicleRef = useRef(hud.vehicleName);
  const toastTimerRef = useRef<number | null>(null);

  // GTA V top-right Cash Delta popup (+$150 / -$250)
  const [cashDelta, setCashDelta] = useState<number | null>(null);
  const prevCashRef = useRef(hud.cash);
  const cashTimerRef = useRef<number | null>(null);

  // Wanted star flash cadence when evading or alternating red/blue police glow when active
  const [starFlashOn, setStarFlashOn] = useState(true);
  useEffect(() => {
    if (hud.wantedLevel <= 0) {
      setStarFlashOn(true);
      return;
    }
    const id = window.setInterval(() => setStarFlashOn((prev) => !prev), 260);
    return () => window.clearInterval(id);
  }, [hud.wantedLevel]);

  const showToast = (top: string, bottom: string) => {
    setToast({ top, bottom });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!hud.started) {
      prevCashRef.current = hud.cash;
      return;
    }
    const delta = hud.cash - prevCashRef.current;
    if (delta !== 0) {
      setCashDelta(delta);
      if (cashTimerRef.current) window.clearTimeout(cashTimerRef.current);
      cashTimerRef.current = window.setTimeout(() => setCashDelta(null), 2400);
      prevCashRef.current = hud.cash;
    }
  }, [hud.started, hud.cash]);

  useEffect(() => {
    if (!hud.started) return;
    if (hud.inVehicle && hud.vehicleName && hud.vehicleName !== prevVehicleRef.current) {
      showToast(hud.vehicleName, hud.vehicleClass);
    }
    prevVehicleRef.current = hud.vehicleName;
  }, [hud.started, hud.inVehicle, hud.vehicleName, hud.vehicleClass]);

  useEffect(() => {
    if (!hud.started) return;
    if (hud.district !== prevDistrictRef.current) {
      showToast(hud.district, hud.streetName);
      prevDistrictRef.current = hud.district;
    }
  }, [hud.started, hud.district, hud.streetName]);

  useEffect(() => {
    onSetPaused(mapOpen || phoneOpen || wheelOpen || switchOpen || radioOpen || pauseOpen);
  }, [mapOpen, phoneOpen, wheelOpen, switchOpen, radioOpen, pauseOpen, onSetPaused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!hud.started) return;
      if (e.code === 'KeyH' && !phoneOpen && !mapOpen && !wheelOpen && !pauseOpen) {
        setControlsCollapsed((prev) => !prev);
      } else if (e.code === 'KeyM' && !phoneOpen && !wheelOpen) {
        setPauseOpen(false);
        setMapOpen((prev) => !prev);
      } else if (e.code === 'Backquote' || e.code === 'KeyP') {
        e.preventDefault();
        setWheelOpen(false);
        setMapOpen(false);
        setPauseOpen(false);
        setSwitchOpen(false);
        setRadioOpen(false);
        setPhoneOpen((prev) => !prev);
      } else if (e.code === 'Tab' || e.code === 'KeyQ') {
        e.preventDefault();
        setPhoneOpen(false);
        setMapOpen(false);
        setPauseOpen(false);
        setSwitchOpen(false);
        setRadioOpen(false);
        setWheelOpen((prev) => !prev);
      } else if (e.code === 'AltLeft' || e.code === 'AltRight') {
        e.preventDefault();
        setPhoneOpen(false);
        setMapOpen(false);
        setWheelOpen(false);
        setPauseOpen(false);
        setRadioOpen(false);
        setSwitchOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        if (mapOpen || phoneOpen || wheelOpen || switchOpen || radioOpen) {
          setMapOpen(false);
          setPhoneOpen(false);
          setWheelOpen(false);
          setSwitchOpen(false);
          setRadioOpen(false);
        } else {
          setPauseOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.started, phoneOpen, mapOpen, wheelOpen, switchOpen, radioOpen, pauseOpen]);

  if (!hud.started) {
    return (
      <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f]/95 via-[#090b0f]/35 to-[#090b0f]/65 pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="font-display text-2xl tracking-wider text-white">
              GRAND THEFT AUTO
            </div>
            <div className="px-2.5 py-0.5 bg-emerald-500 text-neutral-950 font-display text-xl font-bold tracking-tight">
              V
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="pointer-events-auto flex items-center gap-2 px-3 py-2 bg-[#0c0e13]/88 border border-white/15 text-xs font-medium text-neutral-200 hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {hud.audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{hud.audioMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>

        <div className="relative z-10 max-w-3xl space-y-6 pointer-events-auto">
          <div className="space-y-2.5">
            <p className="text-sm font-medium text-amber-400 tracking-wide">
              Michael De Santa · Franklin Clinton · Trevor Philips
            </p>
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-white leading-[0.95]">
              Welcome to Los Santos
            </h1>
            <p className="text-base text-neutral-300 max-w-2xl leading-relaxed">
              Roam Vinewood Hills, Downtown Los Santos, Harmony Village, LSIA International Airport,
              Maze Bank Tower, and the Pacific Ocean. Sky-zoom between Michael, Franklin, and Trevor,
              walk into mansions, garages, clothes &amp; barber shops, and pilot 46+ vehicles including
              30 real cars, 30 parked airport airplanes, speedboats, water bikes, Buzzards, and the Rhino Tank.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['michael', 'franklin', 'trevor'] as ProtagonistId[]).map((pid) => {
              const prof = PROTAGONISTS[pid];
              const active = hud.protagonist === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSwitchProtagonist(pid)}
                  className={`flex items-center gap-3 text-left p-3 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#151a24] border-white text-white'
                      : 'bg-[#0c0e13]/85 border-white/15 text-neutral-300 hover:border-white/40'
                  }`}
                  style={active ? { borderColor: prof.accentColor } : undefined}
                >
                  <CharacterPortrait id={pid} size={52} />
                  <div className="min-w-0">
                    <div className="font-display text-xl font-bold leading-tight">{prof.name}</div>
                    <div className="text-xs text-neutral-400 mt-0.5 truncate">{prof.homeName}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-display text-xl font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Play as {PROTAGONISTS[hud.protagonist].name}
            </button>

            <div className="flex items-center gap-1 p-1 bg-[#0c0e13]/90 border border-white/15">
              {(['day', 'sunset', 'night'] as TimeOfDay[]).map((tod) => (
                <button
                  key={tod}
                  type="button"
                  onClick={() => onSetTimeOfDay(tod)}
                  className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.timeOfDay === tod
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {tod}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const specialColor =
    hud.protagonist === 'michael'
      ? 'rgba(56, 189, 248, 0.16)'
      : hud.protagonist === 'franklin'
        ? 'rgba(34, 197, 94, 0.16)'
        : 'rgba(249, 115, 22, 0.2)';

  const isSniperScoped =
    hud.isAiming &&
    hud.weapon === 'sniper' &&
    !hud.inVehicle &&
    !hud.wasted &&
    !hud.busted &&
    !mapOpen &&
    !phoneOpen &&
    !wheelOpen &&
    !pauseOpen;

  const anyModalOpen = mapOpen || phoneOpen || wheelOpen || switchOpen || radioOpen || pauseOpen;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Subtle Special Ability Atmospheric Tint */}
      {hud.specialActive && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity"
          style={{
            background: `radial-gradient(circle at center, transparent 48%, ${specialColor} 100%)`,
          }}
        />
      )}

      {/* GTA V Character Sky-Zoom Transition Flash Vignette */}
      {hud.switchTransition && (
        <div
          className="fixed inset-0 pointer-events-none border-4"
          style={{
            borderColor: PROTAGONISTS[hud.protagonist].accentColor,
            background:
              'radial-gradient(circle at center, transparent 58%, rgba(9, 11, 15, 0.55) 100%)',
          }}
        />
      )}

      {/* Heavy Sniper Scope Overlay */}
      {isSniperScoped ? (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[360px] h-[360px] rounded-full border-2 border-neutral-200/75 shadow-[0_0_0_200vmax_rgba(5,7,10,0.88)] relative flex items-center justify-center">
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-neutral-300/70" />
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-neutral-300/70" />
            <div className="w-2 h-2 rounded-full bg-red-500" />
          </div>
        </div>
      ) : (
        /* Dynamic On-Foot Over-the-Shoulder Crosshair */
        !hud.inVehicle &&
        !hud.wasted &&
        !hud.busted &&
        !anyModalOpen && (() => {
          const spreadPx = Math.round((hud.isAiming ? 2 : 5) + hud.crosshairSpread * 11);
          const armSize = hud.isAiming ? 7 : 6;
          return (
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
              <div
                className="relative transition-all duration-75"
                style={{ width: spreadPx * 2 + armSize * 2, height: spreadPx * 2 + armSize * 2 }}
              >
                <span
                  className={`absolute left-1/2 top-0 -translate-x-1/2 w-[1.5px] ${
                    hud.isAiming ? 'bg-amber-300' : 'bg-white/85'
                  }`}
                  style={{ height: armSize }}
                />
                <span
                  className={`absolute left-1/2 bottom-0 -translate-x-1/2 w-[1.5px] ${
                    hud.isAiming ? 'bg-amber-300' : 'bg-white/85'
                  }`}
                  style={{ height: armSize }}
                />
                <span
                  className={`absolute top-1/2 left-0 -translate-y-1/2 h-[1.5px] ${
                    hud.isAiming ? 'bg-amber-300' : 'bg-white/85'
                  }`}
                  style={{ width: armSize }}
                />
                <span
                  className={`absolute top-1/2 right-0 -translate-y-1/2 h-[1.5px] ${
                    hud.isAiming ? 'bg-amber-300' : 'bg-white/85'
                  }`}
                  style={{ width: armSize }}
                />
                <span
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                    hud.isAiming ? 'w-1.5 h-1.5 bg-red-500' : 'w-1 h-1 bg-white'
                  }`}
                />
              </div>
            </div>
          );
        })()
      )}

      {/* Top-Right: Wanted Stars, Cash + Delta, Weapon/Ammo, and Compact GTA Toolbar */}
      <div className="fixed top-4 right-5 flex flex-col items-end gap-1.5 pointer-events-auto">
        <div className="flex items-center gap-2">
          {hud.godMode && (
            <span className="text-[11px] font-semibold text-amber-400 bg-[#0c0e13]/92 border border-amber-400/40 px-2 py-0.5">
              INVINCIBLE
            </span>
          )}
          {hud.specialActive && (
            <span className="text-[11px] font-semibold text-amber-300 bg-[#0c0e13]/92 border border-amber-300/50 px-2 py-0.5">
              {PROTAGONISTS[hud.protagonist].specialName.toUpperCase()}
            </span>
          )}
          {hud.slowMo && (
            <span className="text-[11px] font-semibold text-sky-400 bg-[#0c0e13]/92 border border-sky-400/40 px-2 py-0.5">
              SLOW-MO
            </span>
          )}
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5 min-h-[28px]">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= hud.wantedLevel;
                const evadeDim = hud.wantedEvading && !starFlashOn;
                return (
                  <Star
                    key={star}
                    className={`w-6 h-6 transition-opacity duration-100 ${
                      active
                        ? evadeDim
                          ? 'text-white/25 fill-white/10'
                          : hud.wantedEvading
                            ? 'text-white fill-white drop-shadow-[0_2px_6px_rgba(255,255,255,0.6)]'
                            : starFlashOn
                              ? 'text-white fill-white drop-shadow-[0_2px_8px_rgba(239,68,68,0.95)]'
                              : 'text-white fill-white drop-shadow-[0_2px_8px_rgba(59,130,246,0.95)]'
                        : 'text-white/18 fill-transparent'
                    }`}
                  />
                );
              })}
            </div>
            {hud.wantedLevel > 0 && hud.wantedEvading && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold tracking-wider text-neutral-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  EVADING LSPD
                </span>
                <div className="w-24 h-1 bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-150"
                    style={{ width: `${Math.round(hud.wantedCooldownProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}
            {hud.arrestProgress > 0.05 && !hud.busted && !hud.wasted && (
              <div className="flex items-center gap-2 bg-[#0c0e13]/92 border border-red-500/50 px-2 py-0.5">
                <span className="text-[10px] font-bold tracking-wider text-red-400">
                  ARRESTING
                </span>
                <div className="w-20 h-1.5 bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all duration-75"
                    style={{ width: `${Math.min(100, Math.round(hud.arrestProgress * 100))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* GTA V Cash + Floating Cash Delta */}
        <div className="flex flex-col items-end leading-none">
          <div className="font-display text-3xl font-bold text-emerald-400 tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] font-mono-num">
            ${hud.cash.toLocaleString()}
          </div>
          {cashDelta !== null && (
            <div
              className={`font-display text-base font-bold font-mono-num drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${
                cashDelta > 0 ? 'text-emerald-300' : 'text-red-400'
              }`}
            >
              {cashDelta > 0 ? `+$${cashDelta.toLocaleString()}` : `-$${Math.abs(cashDelta).toLocaleString()}`}
            </div>
          )}
        </div>

        {/* GTA V Weapon & Ammo Readout */}
        {!hud.inVehicle && (
          <div className="flex items-center gap-2 text-xs text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
            <span className="font-display tracking-wide text-sm text-neutral-100">
              {WEAPON_SPECS[hud.weapon].label}
            </span>
            {hud.weapon !== 'fists' && (
              <span className="font-mono-num font-bold text-neutral-300">{hud.ammo}</span>
            )}
          </div>
        )}

        {/* Quick 8-Slot Weapon Bar (when on foot) */}
        {!hud.inVehicle && (
          <div className="flex flex-wrap justify-end items-center gap-1 max-w-[460px] bg-[#0c0e13]/92 border border-white/15 p-1 text-[11px]">
            {WEAPON_ORDER.map((w, idx) => {
              const unlocked = hud.unlockedWeapons.includes(w);
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => unlocked && onSetWeapon(w)}
                  title={unlocked ? WEAPON_SPECS[w].label : `${WEAPON_SPECS[w].label} (Buy at Ammu-Nation)`}
                  className={`px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    !unlocked
                      ? 'text-neutral-500 opacity-45 cursor-not-allowed'
                      : hud.weapon === w
                        ? 'bg-white text-neutral-950 cursor-pointer'
                        : 'text-neutral-300 hover:text-white cursor-pointer'
                  }`}
                >
                  {idx + 1}·{WEAPON_SPECS[w].label.split(' ').pop()}
                </button>
              );
            })}
          </div>
        )}

        {/* Compact GTA V Utility Strip */}
        <div className="flex flex-wrap justify-end items-center gap-1.5 bg-[#0c0e13]/92 border border-white/15 p-1">
          <button
            type="button"
            onClick={() => setSwitchOpen((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Users className="w-3.5 h-3.5" style={{ color: PROTAGONISTS[hud.protagonist].accentColor }} />
            <span>{PROTAGONISTS[hud.protagonist].name} (Alt)</span>
          </button>
          <button
            type="button"
            onClick={() => setWheelOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Crosshair className="w-3.5 h-3.5 text-sky-400" />
            <span>Weapons (Tab/Q)</span>
          </button>
          <button
            type="button"
            onClick={() => setPhoneOpen((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>iFruit (~)</span>
          </button>
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <MapIcon className="w-3.5 h-3.5 text-purple-400" />
            <span>Map (M)</span>
          </button>
          <button
            type="button"
            onClick={() => setPauseOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Menu className="w-3.5 h-3.5 text-neutral-300" />
            <span>Pause (Esc)</span>
          </button>
          <button
            type="button"
            onClick={onToggleSpecial}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              hud.specialActive
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-800 hover:bg-neutral-700 text-amber-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Special (X)</span>
          </button>
          {!hud.missionActive && (
            <button
              type="button"
              onClick={onStartRace}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Race</span>
            </button>
          )}
          <span className="w-px h-4 bg-white/15 mx-0.5" />
          <button
            type="button"
            title="Daylight"
            onClick={() => onSetTimeOfDay('day')}
            className={`p-1.5 cursor-pointer ${
              hud.timeOfDay === 'day' ? 'bg-amber-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Golden Hour"
            onClick={() => onSetTimeOfDay('sunset')}
            className={`p-1.5 cursor-pointer ${
              hud.timeOfDay === 'sunset' ? 'bg-amber-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
            }`}
          >
            <Sunset className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Night"
            onClick={() => onSetTimeOfDay('night')}
            className={`p-1.5 cursor-pointer ${
              hud.timeOfDay === 'night' ? 'bg-amber-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Toggle Audio"
            onClick={onToggleMute}
            className="p-1.5 text-neutral-300 hover:text-white cursor-pointer"
          >
            {hud.audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Top-Left Mission Timer, Stunt Jumps & Contextual Prompts */}
      <div className="fixed top-4 left-5 flex flex-col gap-2 pointer-events-auto">
        {hud.missionActive && (
          <div className="bg-[#0c0e13]/92 border border-amber-400/50 px-4 py-2.5 space-y-0.5">
            <div className="text-xs font-semibold text-amber-400">{hud.missionTitle}</div>
            {hud.missionObjective && (
              <div className="text-xs text-neutral-200">{hud.missionObjective}</div>
            )}
            <div className="flex items-baseline gap-4 pt-0.5">
              {hud.missionKind !== 'getaway' && (
                <span className="font-mono-num text-xl font-bold text-white">
                  {Math.floor(hud.missionTimer / 60)}:
                  {String(hud.missionTimer % 60).padStart(2, '0')}
                </span>
              )}
              <span className="text-xs text-neutral-300 font-mono-num">
                {hud.missionKind === 'race'
                  ? `Checkpoint ${hud.missionCheckpointIndex} / ${hud.missionCheckpointTotal}`
                  : hud.missionKind === 'taxi'
                    ? `Step ${hud.missionCheckpointIndex} / ${hud.missionCheckpointTotal}`
                    : 'Evade 3-Star LSPD'}
              </span>
            </div>
          </div>
        )}
        {hud.stuntJumpsCompleted > 0 && !hud.missionActive && (
          <div className="bg-[#0c0e13]/90 border border-white/15 px-3 py-1 text-[11px] font-medium text-amber-300 font-mono-num w-fit">
            Stunt Jumps: {hud.stuntJumpsCompleted} / {hud.stuntJumpsTotal}
          </div>
        )}

        {hud.nearPrompt && (
          <button
            type="button"
            onClick={() =>
              onTriggerAction(hud.nearPrompt?.includes('[G]') ? 'service' : 'enterExit')
            }
            className="bg-[#0c0e13]/92 border border-white/25 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 text-left cursor-pointer"
          >
            {hud.nearPrompt}
          </button>
        )}
      </div>

      {/* Center WASTED / BUSTED & Story/Cheat Banners */}
      {hud.wasted && (
        <div className="fixed inset-0 bg-[#1a0505]/55 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-full py-7 bg-[#090b0f]/90 border-y border-red-500/45 text-center shadow-2xl">
            <h2 className="font-display text-6xl md:text-8xl font-bold tracking-widest text-red-500">
              {hud.wastedReason ? 'MAULED · WASTED' : 'WASTED'}
            </h2>
            <p className="text-sm text-neutral-300 mt-1.5">
              {hud.wastedReason
                ? `${hud.wastedReason} · Respawning at ${PROTAGONISTS[hud.protagonist].homeName}`
                : `Discharged at Pillbox Hill Medical Center · Respawning at ${PROTAGONISTS[hud.protagonist].homeName}`}
            </p>
          </div>
        </div>
      )}

      {!hud.wasted && hud.busted && (
        <div className="fixed inset-0 bg-[#050d1a]/55 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-full py-7 bg-[#090b0f]/92 border-y border-sky-400/50 text-center shadow-2xl">
            <h2 className="font-display text-6xl md:text-8xl font-bold tracking-widest text-sky-400">
              BUSTED
            </h2>
            <p className="text-sm text-neutral-300 mt-1.5">
              Detained by LSPD · Released on Bail (-$350) at {PROTAGONISTS[hud.protagonist].homeName}
            </p>
          </div>
        </div>
      )}

      {!hud.wasted && !hud.busted && hud.bannerText && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <div className="bg-[#0c0e13]/92 border border-amber-400/40 px-6 py-3 shadow-xl">
            <div className="font-display text-2xl font-bold tracking-wide text-amber-400">
              {hud.bannerText}
            </div>
            {hud.bannerSubtext && (
              <div className="text-xs text-neutral-200 mt-0.5">{hud.bannerSubtext}</div>
            )}
          </div>
        </div>
      )}

      {/* Bottom-Left Minimap & Street Location */}
      <div className="fixed bottom-4 left-5 flex flex-col gap-1.5 pointer-events-none">
        <Minimap
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerHeading={hud.playerHeading}
          blips={hud.blips}
          waypoint={hud.waypoint}
          wantedLevel={hud.wantedLevel}
          wantedEvading={hud.wantedEvading}
          health={hud.health}
          armor={hud.armor}
          stamina={hud.stamina}
          specialCharge={hud.specialCharge}
          specialActive={hud.specialActive}
        />
        <div className="text-xs text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] flex items-center gap-2">
          <span className="font-semibold">{hud.streetName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-neutral-300">{hud.district}</span>
        </div>
      </div>

      {/* Bottom-Right Vehicle / District Announcement + Speedometer & Radio */}
      <div className="fixed bottom-4 right-5 flex flex-col items-end gap-2 pointer-events-auto">
        {toast && !phoneOpen && !switchOpen && (
          <div className="text-right pointer-events-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            <div className="font-display text-2xl font-bold text-white tracking-wide leading-tight">
              {toast.top}
            </div>
            <div className="font-display text-base font-medium text-neutral-300 tracking-wide">
              {toast.bottom}
            </div>
          </div>
        )}

        {hud.inVehicle && !phoneOpen && !switchOpen && (
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRadioOpen(true)}
                className="flex items-center gap-2 bg-[#0c0e13]/92 border border-white/15 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800 cursor-pointer whitespace-nowrap shrink-0"
                title="Open Radio Wheel (or press R to cycle)"
              >
                <Radio
                  className={`w-3.5 h-3.5 ${hud.radioEnabled ? 'text-amber-400' : 'text-neutral-500'}`}
                />
                <span>{hud.radioEnabled ? hud.radioStation.name : 'Radio Off'}</span>
                <span className="text-neutral-400">·</span>
                <span className="text-neutral-400">
                  {hud.radioEnabled ? hud.radioStation.genre : 'Ambient'}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleRadioPower}
                className={`border border-white/15 px-2 py-1.5 text-[11px] font-semibold cursor-pointer ${
                  hud.radioEnabled
                    ? 'bg-amber-400 text-neutral-950'
                    : 'bg-[#0c0e13]/92 text-neutral-400 hover:text-white'
                }`}
                title="Toggle Car Radio On / Off"
              >
                {hud.radioEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={onCycleRadio}
                className="bg-[#0c0e13]/92 border border-white/15 px-2 py-1.5 text-[11px] text-neutral-300 hover:text-white cursor-pointer"
                title="Next Station (R)"
              >
                R
              </button>
            </div>

            <div className="bg-[#0c0e13]/92 border border-white/15 px-4 py-2.5 flex items-baseline gap-4">
              <div className="text-right">
                <div className="text-[11px] text-neutral-400">
                  {hud.vehicleName} · {hud.vehicleClass}
                </div>
                <div className="flex items-baseline gap-1.5 justify-end">
                  <span className="font-display text-4xl font-bold text-white font-mono-num leading-none">
                    {hud.speedMph}
                  </span>
                  <span className="text-xs font-medium text-neutral-400">
                    {hud.isFlyingPlane || hud.isBoating ? 'KTS' : 'MPH'}
                  </span>
                </div>
                {hud.vehicleHealth < 100 && (
                  <div className="w-28 h-1 bg-neutral-800 ml-auto mt-1 overflow-hidden">
                    <div
                      className={`h-full ${hud.vehicleHealth < 40 ? 'bg-red-500' : 'bg-amber-400'}`}
                      style={{ width: `${Math.max(0, hud.vehicleHealth)}%` }}
                    />
                  </div>
                )}
              </div>
              <div className="pl-3 border-l border-white/15 text-center">
                {hud.vehicleKind === 'buzzard' || hud.isFlyingPlane ? (
                  <>
                    <div className="text-[10px] text-neutral-400">ALT</div>
                    <div className="font-mono-num text-lg font-bold text-sky-400">
                      {hud.altitudeM}m
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-[10px] text-neutral-400">GEAR</div>
                    <div className="font-mono-num text-lg font-bold text-amber-400">
                      {hud.gear === 0 ? 'R' : hud.gear}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Collapsible Bottom-Center Controls Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTriggerAction('enterExit')}
            className={`flex items-center gap-1.5 px-3 py-1 border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              hud.inVehicle
                ? 'bg-amber-500/95 hover:bg-amber-400 border-amber-300/60 text-neutral-950'
                : hud.nearVehicleName
                  ? 'bg-emerald-500/95 hover:bg-emerald-400 border-emerald-300/60 text-neutral-950'
                  : 'bg-[#0c0e13]/92 hover:bg-neutral-800 border-white/15 text-white'
            }`}
            title="Enter or exit nearby vehicle (E)"
          >
            <Car className="w-3.5 h-3.5" />
            <span>
              {hud.inVehicle
                ? 'Exit Car (E)'
                : hud.nearVehicleName
                  ? 'Enter Car (E)'
                  : 'Car (E)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setControlsCollapsed((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#0c0e13]/92 border border-white/15 text-[11px] font-medium text-neutral-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            {controlsCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls (H)</span>
              </>
            )}
          </button>
        </div>

        {!controlsCollapsed && (
          <div className="mt-1.5 flex items-center gap-2 bg-[#0c0e13]/92 border border-white/15 px-3.5 py-2 text-xs text-neutral-300">
            <button
              type="button"
              onClick={onCycleCamera}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="capitalize">{hud.cameraMode} (C)</span>
            </button>
            {hud.inVehicle && hud.vehicleKind !== 'buzzard' && !hud.isFlyingPlane && (
              <>
                <button
                  type="button"
                  onClick={() => onTriggerAction('headlights')}
                  className={`flex items-center gap-1 px-2.5 py-1 font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.headlightsOn
                      ? 'bg-amber-400 text-neutral-950'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                  }`}
                  title="Toggle Headlights (L)"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Lights (L)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerAction('horn')}
                  className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-medium cursor-pointer whitespace-nowrap shrink-0"
                  title="Car Horn (B)"
                >
                  Horn (B)
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleSetTouchMode(touchActive ? 'off' : 'on')}
              className={`px-2.5 py-1 font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                touchActive
                  ? 'bg-sky-400 text-neutral-950'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
              }`}
              title="Toggle Mobile Touch Controls"
            >
              {touchActive ? 'Touch: On' : 'Touch: Off'}
            </button>
            <span className="hidden lg:inline text-neutral-400 pl-1 whitespace-nowrap">
              {hud.vehicleKind === 'rhino'
                ? 'WASD Drive · Mouse Aim Turret · Click 120mm Cannon'
                : hud.vehicleKind === 'buzzard'
                  ? 'WASD Fly · Space Ascend · Shift Descend · Click Rockets'
                  : hud.isFlyingPlane
                    ? hud.vehicleKind === 'fighter_jet'
                      ? 'W Throttle · A/D Bank · Space Climb · Shift Dive · Click Cannon'
                      : 'W Throttle · A/D Bank · Space Climb · Shift Dive · E Exit'
                    : hud.isBoating
                      ? 'WASD Pilot Watercraft · E Exit · R Radio'
                      : hud.inVehicle
                        ? 'WASD Drive · Space Drift · E Exit · L Lights · B Horn · R Radio'
                        : hud.isSwimming
                          ? 'WASD Swim · Shift Fast Swim · E Board Boat / Water Bike'
                          : 'WASD Move · E Enter · Right-Click Aim · Tab Weapons · Alt Switch'}
            </span>
          </div>
        )}
      </div>

      {/* Multi-Touch Mobile & Touchscreen Controls */}
      {touchActive && !anyModalOpen && !hud.wasted && !hud.busted && (
        <MobileTouchControls
          inVehicle={hud.inVehicle}
          vehicleKind={hud.vehicleKind}
          nearVehicleName={hud.nearVehicleName}
          onTouchInput={onTouchInput}
          onTriggerAction={onTriggerAction}
        />
      )}

      {/* Radial Weapon Wheel (Tab) */}
      {wheelOpen && (
        <WeaponWheelModal
          protagonist={hud.protagonist}
          activeWeapon={hud.weapon}
          unlockedWeapons={hud.unlockedWeapons}
          ammo={hud.ammo}
          onSelectWeapon={onSetWeapon}
          onClose={() => setWheelOpen(false)}
        />
      )}

      {/* Character Switch Wheel (Alt) */}
      {switchOpen && (
        <CharacterSwitchWheel
          activeId={hud.protagonist}
          onSelect={onSwitchProtagonist}
          onClose={() => setSwitchOpen(false)}
        />
      )}

      {/* Radio Station Wheel */}
      {radioOpen && (
        <RadioWheelModal
          activeStation={hud.radioStation}
          onSelectStation={onSelectRadio}
          onClose={() => setRadioOpen(false)}
        />
      )}

      {/* GTA V Pause Menu (Esc) */}
      {pauseOpen && (
        <PauseMenuModal
          hud={hud}
          touchMode={touchMode}
          onSetTouchMode={handleSetTouchMode}
          onSetGraphicsQuality={onSetGraphicsQuality}
          onToggleRadioPower={onToggleRadioPower}
          onCycleRadio={onCycleRadio}
          onOpenFullMap={() => setMapOpen(true)}
          onSwitchProtagonist={onSwitchProtagonist}
          onSetTimeOfDay={onSetTimeOfDay}
          onCycleCamera={onCycleCamera}
          onToggleMute={onToggleMute}
          onSetWaypoint={onSetWaypoint}
          onTeleport={onTeleport}
          onClose={() => setPauseOpen(false)}
        />
      )}

      {/* iFruit Phone (~ / P) */}
      {phoneOpen && (
        <IFruitPhone
          protagonist={hud.protagonist}
          timeOfDay={hud.timeOfDay}
          unlockedVehicles={hud.unlockedVehicles}
          onSpawnVehicle={onSpawnVehicle}
          onExecuteCheat={onExecuteCheat}
          onSwitchProtagonist={onSwitchProtagonist}
          onOpenMap={() => setMapOpen(true)}
          onStartRace={onStartRace}
          onSetTimeOfDay={onSetTimeOfDay}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Free Map Overlay (M) */}
      {mapOpen && (
        <FreeMapModal
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          waypoint={hud.waypoint}
          landmarks={hud.landmarks}
          onSetWaypoint={onSetWaypoint}
          onClearWaypoint={onClearWaypoint}
          onTeleport={onTeleport}
          onClose={() => setMapOpen(false)}
        />
      )}
    </div>
  );
}
