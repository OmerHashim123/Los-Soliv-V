import { useState } from 'react';
import {
  Camera,
  Gauge,
  MapPin,
  Navigation,
  Radio,
  Settings,
  Shield,
  Sliders,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CameraMode,
  GraphicsQuality,
  HudSnapshot,
  PROTAGONISTS,
  ProtagonistId,
  TimeOfDay,
  TouchControlsMode,
  WEAPON_SPECS,
} from '../game/types';
import { BEACH_END_Z, NORTH_LIMIT } from '../game/world';
import { CharacterPortrait } from './CharacterPortrait';

type PauseTab = 'map' | 'stats' | 'brief' | 'settings';

interface PauseMenuModalProps {
  hud: HudSnapshot;
  touchMode: TouchControlsMode;
  onSetTouchMode: (m: TouchControlsMode) => void;
  onSetGraphicsQuality: (q: GraphicsQuality) => void;
  onToggleRadioPower: () => void;
  onCycleRadio: () => void;
  onOpenFullMap: () => void;
  onSwitchProtagonist: (id: ProtagonistId) => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onCycleCamera: () => void;
  onToggleMute: () => void;
  onSetWaypoint: (x: number, z: number) => void;
  onTeleport: (x: number, z: number) => void;
  onClose: () => void;
}

const STAT_LABELS: Array<{ key: keyof typeof PROTAGONISTS.franklin.stats; label: string }> = [
  { key: 'driving', label: 'Driving' },
  { key: 'shooting', label: 'Shooting' },
  { key: 'stamina', label: 'Stamina' },
  { key: 'strength', label: 'Strength' },
  { key: 'stealth', label: 'Stealth' },
  { key: 'flying', label: 'Flying' },
];

export function PauseMenuModal({
  hud,
  touchMode,
  onSetTouchMode,
  onSetGraphicsQuality,
  onToggleRadioPower,
  onCycleRadio,
  onOpenFullMap,
  onSwitchProtagonist,
  onSetTimeOfDay,
  onCycleCamera,
  onToggleMute,
  onSetWaypoint,
  onTeleport,
  onClose,
}: PauseMenuModalProps) {
  const [tab, setTab] = useState<PauseTab>('stats');
  const prof = PROTAGONISTS[hud.protagonist];

  const cameraLabel: Record<CameraMode, string> = {
    chase: 'Close Chase',
    far: 'Far Cinematic',
    hood: 'First-Person / Hood',
  };

  return (
    <div
      className="fixed inset-0 z-30 bg-[#07090d]/95 flex flex-col p-4 md:p-8 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col bg-[#0f131b] border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* GTA V Top Pause Header */}
        <div
          className="px-6 py-4 bg-[#0b0e14] border-b border-white/10 flex flex-wrap items-center justify-between gap-4"
          style={{ borderTop: `3px solid ${prof.accentColor}` }}
        >
          <div>
            <div className="font-display text-2xl font-bold tracking-wider text-white">
              GRAND THEFT AUTO V · PAUSE MENU
            </div>
            <div className="text-xs text-neutral-400">
              {prof.fullName} · {hud.district} · {hud.streetName}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-display text-xl font-bold text-emerald-400 font-mono-num">
                ${hud.cash.toLocaleString()}
              </div>
              <div className="text-[11px] text-neutral-400">{prof.homeName}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* GTA V Classic Horizontal Tab Strip */}
        <div className="grid grid-cols-4 bg-[#141924] border-b border-white/10">
          {(
            [
              { id: 'map', label: 'MAP' },
              { id: 'stats', label: 'STATS' },
              { id: 'brief', label: 'CONTROLS & BRIEF' },
              { id: 'settings', label: 'SETTINGS' },
            ] as Array<{ id: PauseTab; label: string }>
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                style={active ? { backgroundColor: prof.accentColor } : undefined}
                className={`py-2.5 text-xs font-display font-bold tracking-widest cursor-pointer transition-colors ${
                  active ? 'text-neutral-950' : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'stats' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Protagonist Switch & Bio */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 bg-[#151a24] border border-white/10 flex items-start gap-4">
                  <CharacterPortrait id={hud.protagonist} size={74} />
                  <div className="min-w-0">
                    <div className="font-display text-2xl font-bold text-white leading-tight">
                      {prof.fullName}
                    </div>
                    <div className="text-xs font-medium mt-0.5" style={{ color: prof.accentColor }}>
                      {prof.specialName}
                    </div>
                    <p className="text-xs text-neutral-300 mt-2 leading-relaxed">{prof.bio}</p>
                  </div>
                </div>

                <div className="p-4 bg-[#151a24] border border-white/10 space-y-2">
                  <div className="text-xs font-semibold text-neutral-400">SWITCH CHARACTER</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['michael', 'franklin', 'trevor'] as ProtagonistId[]).map((pid) => {
                      const p = PROTAGONISTS[pid];
                      const active = pid === hud.protagonist;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            onSwitchProtagonist(pid);
                            onClose();
                          }}
                          style={active ? { borderColor: p.accentColor } : undefined}
                          className={`p-2 bg-[#0e1219] border text-left cursor-pointer hover:border-white/40 ${
                            active ? 'border-2' : 'border-white/10'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-white">{p.name}</div>
                          <div className="text-[10px] text-neutral-400 truncate">
                            {p.homeDistrict}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* GTA V Segmented Skill Bars */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 bg-[#151a24] border border-white/10 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-white tracking-wide">
                      CHARACTER SKILLS
                    </span>
                    <span className="text-xs text-neutral-400">
                      Equipped: {WEAPON_SPECS[hud.weapon].label}
                    </span>
                  </div>

                  {STAT_LABELS.map(({ key, label }) => {
                    const val = prof.stats[key];
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-neutral-200">{label}</span>
                          <span className="font-mono-num text-neutral-400">{val} / 100</span>
                        </div>
                        <div className="grid grid-cols-5 gap-1 h-2">
                          {[0, 1, 2, 3, 4].map((seg) => {
                            const segStart = seg * 20;
                            const fill = Math.max(0, Math.min(100, ((val - segStart) / 20) * 100));
                            return (
                              <div key={seg} className="bg-neutral-800 overflow-hidden">
                                <div
                                  className="h-full"
                                  style={{
                                    width: `${fill}%`,
                                    backgroundColor: prof.accentColor,
                                  }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-[#151a24] border border-white/10">
                    <div className="text-[11px] text-neutral-400">Health</div>
                    <div className="font-display text-xl font-bold text-emerald-400 font-mono-num">
                      {hud.health}%
                    </div>
                  </div>
                  <div className="p-3 bg-[#151a24] border border-white/10">
                    <div className="text-[11px] text-neutral-400">Body Armor</div>
                    <div className="font-display text-xl font-bold text-sky-400 font-mono-num">
                      {hud.armor}%
                    </div>
                  </div>
                  <div className="p-3 bg-[#151a24] border border-white/10">
                    <div className="text-[11px] text-neutral-400">Special Bar</div>
                    <div className="font-display text-xl font-bold text-amber-400 font-mono-num">
                      {hud.specialCharge}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[#151a24] border border-white/10">
                    <div className="text-[11px] text-neutral-400">Unlocked Arsenal</div>
                    <div className="font-display text-lg font-bold text-white font-mono-num">
                      {hud.unlockedWeapons.length} / 8 Weapons
                    </div>
                  </div>
                  <div className="p-3 bg-[#151a24] border border-white/10">
                    <div className="text-[11px] text-neutral-400">Garage Collection</div>
                    <div className="font-display text-lg font-bold text-white font-mono-num">
                      {hud.unlockedVehicles.length} / 46 Vehicles
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    LOS SANTOS &amp; SANDY RIDGE GPS
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Open the interactive Free Map to drop GPS waypoints or fast travel anywhere.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullMap();
                  }}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Open Full Interactive Map (M)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {hud.landmarks.map((lm) => (
                  <div
                    key={lm.id}
                    className="p-3.5 bg-[#151a24] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 inline-block shrink-0"
                          style={{ backgroundColor: lm.color }}
                        />
                        <span className="text-sm font-semibold text-white truncate">{lm.name}</span>
                      </div>
                      <div className="text-xs text-neutral-400 truncate mt-0.5">
                        {lm.description}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSetWaypoint(lm.x, lm.z)}
                        className="p-2 bg-neutral-800 hover:bg-neutral-700 text-purple-400 cursor-pointer"
                        title="Set GPS Waypoint"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const offsetZ = lm.category === 'home' ? lm.z + 19 : lm.z + 14;
                          const maxZ = lm.x <= -290 ? 730 : BEACH_END_Z - 12;
                          onTeleport(lm.x, Math.min(maxZ, Math.max(NORTH_LIMIT + 10, offsetZ)));
                          onClose();
                        }}
                        className="p-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 cursor-pointer"
                        title="Fast Travel"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'brief' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-[#151a24] border border-white/10 space-y-2.5">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-sky-400" />
                  <span>ON-FOOT &amp; COMBAT CONTROLS</span>
                </div>
                <div className="space-y-1.5 text-neutral-300">
                  <div className="flex justify-between"><span>Move / Sprint</span><span className="font-mono-num text-white">WASD · Shift</span></div>
                  <div className="flex justify-between"><span>Aim / Shoot</span><span className="font-mono-num text-white">Right Click · Left Click</span></div>
                  <div className="flex justify-between"><span>Weapon Wheel / Quick Swap</span><span className="font-mono-num text-white">Tab · Keys 1-8</span></div>
                  <div className="flex justify-between"><span>Character Switch Wheel</span><span className="font-mono-num text-white">Alt · F1 / F2 / F3</span></div>
                  <div className="flex justify-between"><span>Special Ability</span><span className="font-mono-num text-white">X / CapsLock</span></div>
                  <div className="flex justify-between"><span>LSPD Response</span><span className="font-mono-num text-amber-400">Dispatched at 10 shots</span></div>
                </div>
              </div>

              <div className="p-4 bg-[#151a24] border border-white/10 space-y-2.5">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span>VEHICLES &amp; SANDBOX TOOLS</span>
                </div>
                <div className="space-y-1.5 text-neutral-300">
                  <div className="flex justify-between"><span>Enter / Exit Vehicle</span><span className="font-mono-num text-white">E (or Car button)</span></div>
                  <div className="flex justify-between"><span>Drive / Handbrake Drift</span><span className="font-mono-num text-white">WASD · Space</span></div>
                  <div className="flex justify-between"><span>Headlights / Car Horn</span><span className="font-mono-num text-white">L · B</span></div>
                  <div className="flex justify-between"><span>Airplanes &amp; Buzzard Climb / Dive</span><span className="font-mono-num text-white">Space · Shift</span></div>
                  <div className="flex justify-between"><span>Ocean Swim / Boats &amp; Water Bike</span><span className="font-mono-num text-white">WASD · E Board</span></div>
                  <div className="flex justify-between"><span>Radio Station / Camera</span><span className="font-mono-num text-white">R · C</span></div>
                  <div className="flex justify-between"><span>Shops, Barber &amp; Maze Bank Lift</span><span className="font-mono-num text-white">G</span></div>
                  <div className="flex justify-between"><span>iFruit Mechanic &amp; Cheats</span><span className="font-mono-num text-white">~ or P</span></div>
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-[#151a24] border border-white/10 space-y-3">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-emerald-400" />
                  <span>GRAPHICS QUALITY</span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Optimize frame rate for Chromebooks, phones, or desktop GPUs.
                </p>
                <div className="flex flex-col gap-1.5">
                  {(
                    [
                      { id: 'low', label: 'Low · Fastest (No Shadows)' },
                      { id: 'medium', label: 'Medium · 60 FPS Chromebook/Mobile' },
                      { id: 'high', label: 'High · 2K Shadows + Bloom' },
                    ] as Array<{ id: GraphicsQuality; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetGraphicsQuality(opt.id)}
                      className={`px-3 py-2 text-xs font-medium text-left cursor-pointer ${
                        hud.graphicsQuality === opt.id
                          ? 'bg-emerald-400 text-neutral-950 font-bold'
                          : 'bg-[#0e1219] text-neutral-200 hover:bg-neutral-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#151a24] border border-white/10 space-y-3">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>MOBILE TOUCH CONTROLS</span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Multi-touch joystick, sprint, jump, shoot, and driving pedals.
                </p>
                <div className="flex flex-col gap-1.5">
                  {(
                    [
                      { id: 'auto', label: 'Auto (Detect Touchscreen)' },
                      { id: 'on', label: 'Always On' },
                      { id: 'off', label: 'Off' },
                    ] as Array<{ id: TouchControlsMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetTouchMode(opt.id)}
                      className={`px-3 py-2 text-xs font-medium text-left cursor-pointer ${
                        touchMode === opt.id
                          ? 'bg-sky-400 text-neutral-950 font-bold'
                          : 'bg-[#0e1219] text-neutral-200 hover:bg-neutral-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#151a24] border border-white/10 space-y-3">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  {hud.audioMuted ? (
                    <VolumeX className="w-4 h-4 text-red-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>AUDIO &amp; CAR RADIO</span>
                </div>
                <p className="text-xs text-neutral-400">
                  Station:{' '}
                  <span className="text-white">
                    {hud.radioEnabled ? hud.radioStation.name : 'Radio Off'}
                  </span>
                </p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleRadioPower}
                    className={`w-full py-2 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 ${
                      hud.radioEnabled
                        ? 'bg-amber-400 text-neutral-950'
                        : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>{hud.radioEnabled ? 'Turn Car Radio OFF' : 'Turn Car Radio ON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCycleRadio}
                    className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    Next Station (R) · Synthwave / Hip-Hop
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    {hud.audioMuted ? 'Unmute All Audio' : 'Mute All Audio'}
                  </button>
                </div>
              </div>

              <div className="p-4 bg-[#151a24] border border-white/10 space-y-3">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Settings className="w-4 h-4 text-amber-400" />
                  <span>TIME OF DAY</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {(['day', 'sunset', 'night'] as TimeOfDay[]).map((tod) => (
                    <button
                      key={tod}
                      type="button"
                      onClick={() => onSetTimeOfDay(tod)}
                      className={`px-3 py-2 text-xs font-medium capitalize text-left cursor-pointer ${
                        hud.timeOfDay === tod
                          ? 'bg-amber-400 text-neutral-950 font-bold'
                          : 'bg-[#0e1219] text-neutral-200 hover:bg-neutral-800'
                      }`}
                    >
                      {tod === 'sunset' ? 'Golden Hour Sunset' : tod === 'day' ? 'Los Santos Noon' : 'Midnight City'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#151a24] border border-white/10 space-y-3">
                <div className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Camera className="w-4 h-4 text-sky-400" />
                  <span>CAMERA VIEW</span>
                </div>
                <p className="text-xs text-neutral-400">
                  Current: <span className="text-white">{cameraLabel[hud.cameraMode]}</span>
                </p>
                <button
                  type="button"
                  onClick={onCycleCamera}
                  className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white cursor-pointer"
                >
                  Cycle Camera Mode (C)
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-[#0b0e14] border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-neutral-400">Press Esc to resume Los Santos</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-white text-neutral-950 font-display text-sm font-bold tracking-wider hover:bg-neutral-200 cursor-pointer"
          >
            RESUME GAME
          </button>
        </div>
      </div>
    </div>
  );
}
