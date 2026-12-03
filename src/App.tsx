import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { LosSolisEngine } from './game/engine';
import { HudSnapshot, RADIO_STATIONS } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  started: false,
  protagonist: 'franklin',
  health: 100,
  maxHealth: 100,
  armor: 50,
  stamina: 100,
  specialCharge: 100,
  specialActive: false,
  cash: 8500,
  wantedLevel: 0,
  wantedCooldownProgress: 0,
  wantedEvading: false,
  inVehicle: false,
  vehicleKind: null,
  vehicleName: '',
  vehicleClass: '',
  vehicleHealth: 100,
  headlightsOn: true,
  nearVehicleName: null,
  speedMph: 0,
  gear: 1,
  altitudeM: 0,
  weapon: 'smg',
  ammo: 180,
  isAiming: false,
  switchTransition: false,
  district: 'Vinewood Hills',
  streetName: 'Eclipse Blvd',
  timeOfDay: 'sunset',
  cameraMode: 'chase',
  graphicsQuality: 'high',
  radioStation: RADIO_STATIONS[1],
  radioEnabled: true,
  unlockedWeapons: ['fists', 'pistol', 'smg', 'carbine'],
  unlockedVehicles: ['tailgater', 'buffalo', 'bati', 'bodhi'],
  wasted: false,
  busted: false,
  arrestProgress: 0,
  crosshairSpread: 0,
  godMode: false,
  slowMo: false,
  explosiveBullets: false,
  missionActive: false,
  missionKind: 'none',
  missionTitle: 'Los Santos Street Circuit',
  missionObjective: '',
  missionTimer: 0,
  missionCheckpointIndex: 1,
  missionCheckpointTotal: 5,
  stuntJumpsCompleted: 0,
  stuntJumpsTotal: 5,
  bannerText: '',
  bannerSubtext: '',
  nearPrompt: null,
  playerX: 95,
  playerY: 16.5,
  playerZ: -350,
  playerHeading: 0,
  isSwimming: false,
  isBoating: false,
  isFlyingPlane: false,
  waypoint: null,
  landmarks: [],
  blips: [],
  audioMuted: false,
  pointerLocked: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LosSolisEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new LosSolisEngine(container, (snapshot) => {
        setHud(snapshot);
      });
      engineRef.current = engine;
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.',
      );
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSetPaused = useCallback((paused: boolean) => {
    engineRef.current?.setPaused(paused);
  }, []);

  const handleExecuteCheat = useCallback((code: string) => {
    return engineRef.current
      ? engineRef.current.executeCheat(code)
      : { ok: false, message: 'Engine loading...' };
  }, []);

  if (webglError) {
    return (
      <div className="w-screen h-screen bg-[#090b0f] text-white flex items-center justify-center p-6">
        <div className="max-w-md bg-[#11151d] border border-white/15 p-6 space-y-3">
          <h1 className="font-display text-2xl font-bold text-amber-400">
            Los Solis V — Graphics Unavailable
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#090b0f]">
      <div ref={mountRef} className="w-full h-full" />

      <GameHUD
        hud={hud}
        onStart={() => engineRef.current?.startGame()}
        onSwitchProtagonist={(id) => engineRef.current?.switchProtagonist(id)}
        onSetTimeOfDay={(tod) => engineRef.current?.setTimeOfDay(tod)}
        onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
        onCycleCamera={() => engineRef.current?.cycleCamera()}
        onCycleRadio={() => engineRef.current?.cycleRadio()}
        onToggleRadioPower={() => engineRef.current?.toggleRadioEnabled()}
        onSelectRadio={(idx) => engineRef.current?.setRadioStation(idx)}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onSetWeapon={(w) => engineRef.current?.setWeapon(w)}
        onSpawnVehicle={(kind) => engineRef.current?.spawnPlayerVehicle(kind)}
        onToggleSpecial={() => engineRef.current?.toggleSpecialAbility()}
        onStartRace={() => engineRef.current?.startStreetRace()}
        onExecuteCheat={handleExecuteCheat}
        onSetWaypoint={(x, z) => engineRef.current?.setWaypoint(x, z)}
        onClearWaypoint={() => engineRef.current?.clearWaypoint()}
        onTeleport={(x, z) => engineRef.current?.teleportTo(x, z)}
        onSetPaused={handleSetPaused}
        onTouchInput={(input) => engineRef.current?.setVirtualInput(input)}
        onTriggerAction={(action) => engineRef.current?.triggerAction(action)}
      />
    </main>
  );
}
