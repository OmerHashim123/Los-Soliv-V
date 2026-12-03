import { useState, type FormEvent } from 'react';
import {
  Car,
  Flag,
  Map as MapIcon,
  Phone,
  Smartphone,
  Sun,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import {
  PROTAGONISTS,
  ProtagonistId,
  REAL_CAR_KINDS,
  TimeOfDay,
  VEHICLE_SPECS,
  VehicleKind,
} from '../game/types';
import { CharacterPortrait } from './CharacterPortrait';

interface IFruitPhoneProps {
  protagonist: ProtagonistId;
  timeOfDay: TimeOfDay;
  unlockedVehicles: VehicleKind[];
  onSpawnVehicle: (kind: VehicleKind) => void;
  onExecuteCheat: (code: string) => { ok: boolean; message: string };
  onSwitchProtagonist: (id: ProtagonistId) => void;
  onOpenMap: () => void;
  onStartRace: () => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onClose: () => void;
}

type PhoneTab = 'home' | 'mechanic' | 'cheats' | 'contacts';
type GarageFilter =
  | 'all'
  | 'super'
  | 'classics'
  | 'jdm_muscle'
  | 'historic_4x4'
  | 'air_sea'
  | 'gta';

const GTA_VEHICLES: VehicleKind[] = [
  'adder',
  'zentorno',
  'turismo',
  'buffalo',
  'tailgater',
  'bodhi',
  'suv',
  'police',
  'bati',
  'buzzard',
  'rhino',
  'fighter_jet',
  'airliner',
  'private_jet',
  'speedboat',
  'jetski',
];

const VEHICLE_ORDER: VehicleKind[] = [...REAL_CAR_KINDS, ...GTA_VEHICLES];

const GARAGE_FILTERS: Array<{ id: GarageFilter; label: string }> = [
  { id: 'all', label: 'All (46)' },
  { id: 'super', label: 'Hyper/Super' },
  { id: 'classics', label: 'Classics' },
  { id: 'jdm_muscle', label: 'JDM & Muscle' },
  { id: 'historic_4x4', label: 'Historic & 4x4' },
  { id: 'air_sea', label: 'Air & Sea' },
  { id: 'gta', label: 'GTA' },
];

function matchesGarageFilter(vk: VehicleKind, filter: GarageFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'gta') return GTA_VEHICLES.includes(vk);
  const cls = VEHICLE_SPECS[vk].vehicleClass;
  if (filter === 'super') {
    return cls === 'Hypercars' || cls === 'Supercars' || cls === 'Classic Super';
  }
  if (filter === 'classics') {
    return (
      cls === 'Classics' ||
      cls === 'Classic Le Mans' ||
      cls === 'Touring Classics' ||
      cls === 'Sports'
    );
  }
  if (filter === 'jdm_muscle') {
    return (
      cls === 'JDM Legends' ||
      cls === 'Muscle' ||
      cls === 'Muscle & Track' ||
      cls === 'Roadsters' ||
      cls === 'Rally Legends'
    );
  }
  if (filter === 'historic_4x4') {
    return (
      cls === 'Historic (1886)' ||
      cls === 'Historic (1920s)' ||
      cls === 'Compacts' ||
      cls === '4x4 & Off-Road'
    );
  }
  if (filter === 'air_sea') {
    return (
      cls === 'Fighter Planes' ||
      cls === 'Commercial Planes' ||
      cls === 'Private Jets' ||
      cls === 'Helicopters' ||
      cls === 'Boats' ||
      cls === 'Water Bike'
    );
  }
  return true;
}

const CHEAT_LIST = [
  { code: 'HESOYAM', desc: '+$250,000, Max Health & Armor' },
  { code: 'TOOLUP', desc: 'Unlock All 8 Weapons & Max Ammo' },
  { code: 'PAINKILLER', desc: 'Toggle Invincibility' },
  { code: 'TURTLE', desc: 'Max Health & Repair Vehicle' },
  { code: 'LAWYERUP', desc: 'Lower Wanted Level (-1 Star)' },
  { code: 'FUGITIVE', desc: 'Raise Wanted Level (+1 Star)' },
  { code: 'F1', desc: 'Spawn McLaren F1' },
  { code: 'F40', desc: 'Spawn Ferrari F40' },
  { code: 'VEYRON', desc: 'Spawn Bugatti Veyron' },
  { code: 'COUNTACH', desc: 'Spawn Lamborghini Countach' },
  { code: 'ZONDA', desc: 'Spawn Pagani Zonda' },
  { code: 'SKYLINE', desc: 'Spawn Nissan Skyline GT-R R34' },
  { code: 'SUPRA', desc: 'Spawn Toyota Supra Mk4' },
  { code: 'GT40', desc: 'Spawn Ford GT40' },
  { code: 'COBRA', desc: 'Spawn Shelby Cobra 427' },
  { code: 'DB5', desc: 'Spawn Aston Martin DB5' },
  { code: 'MOTORWAGEN', desc: 'Spawn 1886 Benz Patent-Motorwagen' },
  { code: 'DEFENDER', desc: 'Spawn Land Rover Defender' },
  { code: 'RHINO', desc: 'Spawn Rhino Battle Tank' },
  { code: 'BUZZOFF', desc: 'Spawn Nagasaki Buzzard Heli' },
  { code: 'LAZER', desc: 'Spawn P-996 Lazer Fighter Jet' },
  { code: 'LUXOR', desc: 'Spawn Buckingham Luxor Private Jet' },
  { code: 'AIRLINER', desc: 'Spawn FlyUS 747 Commercial Jetliner' },
  { code: 'SPEEDER', desc: 'Spawn Shitzu Jetmax Speedboat' },
  { code: 'SEASHARK', desc: 'Spawn Speedophile Seashark Water Bike' },
  { code: 'INCENDIARY', desc: 'Explosive Bullets & Punches' },
  { code: 'SKYFALL', desc: 'Skyfall Drop Above Los Santos' },
  { code: 'SLOWMO', desc: 'Cinematic Slow Motion' },
  { code: 'MAKEITRAIN', desc: 'Cycle Day / Sunset / Night' },
];

export function IFruitPhone({
  protagonist,
  timeOfDay,
  unlockedVehicles,
  onSpawnVehicle,
  onExecuteCheat,
  onSwitchProtagonist,
  onOpenMap,
  onStartRace,
  onSetTimeOfDay,
  onClose,
}: IFruitPhoneProps) {
  const [tab, setTab] = useState<PhoneTab>('home');
  const [garageFilter, setGarageFilter] = useState<GarageFilter>('all');
  const [garageQuery, setGarageQuery] = useState('');
  const [cheatInput, setCheatInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const accent = PROTAGONISTS[protagonist].accentColor;

  const handleCheatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cheatInput.trim()) return;
    const res = onExecuteCheat(cheatInput);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCheatInput('');
  };

  return (
    <div className="fixed bottom-16 right-5 z-30 w-[300px] bg-[#0b0e14] border-2 border-neutral-700 shadow-2xl pointer-events-auto flex flex-col overflow-hidden">
      {/* iFruit Status Bar */}
      <div
        className="px-3 py-2 flex items-center justify-between border-b border-white/10"
        style={{ backgroundColor: '#111622' }}
      >
        <div className="flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5" style={{ color: accent }} />
          <span className="font-display text-xs tracking-wider text-white">
            iFRUIT · {PROTAGONISTS[protagonist].name.toUpperCase()}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* App Body */}
      <div className="p-3 h-[370px] overflow-y-auto space-y-3 bg-[#0e121a]">
        {tab === 'home' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTab('mechanic')}
                className="p-3 bg-[#151c28] hover:bg-[#1c2636] border border-white/10 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Car className="w-6 h-6 text-emerald-400" />
                <span className="text-xs font-semibold text-white">Mechanic</span>
                <span className="text-[10px] text-neutral-400">
                  {unlockedVehicles.length} / 46 Saved
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('cheats')}
                className="p-3 bg-[#151c28] hover:bg-[#1c2636] border border-white/10 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Terminal className="w-6 h-6 text-amber-400" />
                <span className="text-xs font-semibold text-white">Cheats</span>
                <span className="text-[10px] text-neutral-400">Dial Codes</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('contacts')}
                className="p-3 bg-[#151c28] hover:bg-[#1c2636] border border-white/10 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-6 h-6 text-sky-400" />
                <span className="text-xs font-semibold text-white">Contacts</span>
                <span className="text-[10px] text-neutral-400">Switch Crew</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMap();
                }}
                className="p-3 bg-[#151c28] hover:bg-[#1c2636] border border-white/10 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <MapIcon className="w-6 h-6 text-purple-400" />
                <span className="text-xs font-semibold text-white">Los Santos GPS</span>
                <span className="text-[10px] text-neutral-400">Free Map</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onStartRace();
                onClose();
              }}
              className="w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Quick Job: Street Circuit Race</span>
            </button>

            <div className="bg-[#151c28] border border-white/10 p-2.5 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-300">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Time of Day</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(['day', 'sunset', 'night'] as TimeOfDay[]).map((tod) => (
                  <button
                    key={tod}
                    type="button"
                    onClick={() => onSetTimeOfDay(tod)}
                    className={`py-1.5 text-[11px] font-semibold capitalize cursor-pointer ${
                      timeOfDay === tod
                        ? 'bg-white text-neutral-950'
                        : 'bg-[#0b0e14] text-neutral-300 hover:text-white'
                    }`}
                  >
                    {tod}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'mechanic' && (
          <div className="space-y-2">
            <input
              type="text"
              value={garageQuery}
              onChange={(e) => setGarageQuery(e.target.value)}
              placeholder="Search car (e.g. F40, Skyline, Beetle)..."
              className="w-full bg-[#090b0f] border border-white/20 px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-400"
            />
            <div className="flex flex-wrap gap-1">
              {GARAGE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGarageFilter(f.id)}
                  className={`px-1.5 py-1 text-[10px] font-semibold cursor-pointer border ${
                    garageFilter === f.id
                      ? 'bg-emerald-400 text-neutral-950 border-emerald-400'
                      : 'bg-[#151c28] text-neutral-300 border-white/10 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              {VEHICLE_ORDER.filter((vk) => {
                if (!matchesGarageFilter(vk, garageFilter)) return false;
                if (!garageQuery.trim()) return true;
                const q = garageQuery.trim().toLowerCase();
                const spec = VEHICLE_SPECS[vk];
                return (
                  spec.label.toLowerCase().includes(q) ||
                  spec.vehicleClass.toLowerCase().includes(q)
                );
              }).map((vk) => {
                const spec = VEHICLE_SPECS[vk];
                const isUnlocked = unlockedVehicles.includes(vk);
                return (
                  <button
                    key={vk}
                    type="button"
                    onClick={() => {
                      onSpawnVehicle(vk);
                      onClose();
                    }}
                    className="w-full text-left px-2.5 py-2 bg-[#151c28] hover:bg-[#1e2838] border border-white/10 flex items-center justify-between cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold text-white truncate">{spec.label}</div>
                      <div className="text-[10px] text-neutral-400">{spec.vehicleClass}</div>
                    </div>
                    <span
                      className={`text-[10px] font-mono-num shrink-0 ${
                        isUnlocked ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {isUnlocked ? 'OWNED' : 'DELIVER'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'cheats' && (
          <div className="space-y-2.5">
            <form onSubmit={handleCheatSubmit} className="flex gap-1.5">
              <input
                type="text"
                value={cheatInput}
                onChange={(e) => setCheatInput(e.target.value.toUpperCase())}
                placeholder="Enter cheat (e.g. RHINO)..."
                className="flex-1 bg-[#090b0f] border border-white/20 px-2.5 py-1.5 text-xs font-mono-num text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold cursor-pointer"
              >
                Dial
              </button>
            </form>

            {feedback && (
              <div
                className={`px-2.5 py-1.5 text-[11px] border ${
                  feedback.ok
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-500/15 border-red-500/40 text-red-300'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="space-y-1.5">
              {CHEAT_LIST.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    const res = onExecuteCheat(c.code);
                    setFeedback({ ok: res.ok, text: res.message });
                  }}
                  className="w-full text-left p-2 bg-[#151c28] hover:bg-[#1e2838] border border-white/10 cursor-pointer"
                >
                  <div className="font-mono-num text-[11px] font-bold text-amber-400">{c.code}</div>
                  <div className="text-[11px] text-neutral-300">{c.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'contacts' && (
          <div className="space-y-2">
            {(['michael', 'franklin', 'trevor'] as ProtagonistId[]).map((pid) => {
              const prof = PROTAGONISTS[pid];
              const isCurrent = pid === protagonist;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    onSwitchProtagonist(pid);
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 border flex items-center gap-2.5 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#1a2333] border-white/40'
                      : 'bg-[#151c28] hover:bg-[#1e2838] border-white/10'
                  }`}
                >
                  <CharacterPortrait id={pid} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white">{prof.fullName}</div>
                    <div className="text-[10px] text-neutral-400 truncate">{prof.homeName}</div>
                  </div>
                  <Phone className="w-3.5 h-3.5" style={{ color: prof.accentColor }} />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="grid grid-cols-4 border-t border-white/10 bg-[#0b0e14] text-[10px] font-semibold">
        {(
          [
            ['home', 'Home'],
            ['mechanic', 'Mechanic'],
            ['cheats', 'Cheats'],
            ['contacts', 'Crew'],
          ] as Array<[PhoneTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2 cursor-pointer transition-colors ${
              tab === id ? 'bg-white text-neutral-950' : 'text-neutral-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
