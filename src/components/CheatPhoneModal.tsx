import { useState, type FormEvent } from 'react';
import { Terminal, X } from 'lucide-react';

interface CheatPhoneModalProps {
  onExecuteCheat: (code: string) => { ok: boolean; message: string };
  onClose: () => void;
}

const CHEAT_LIST = [
  { code: 'HESOYAM', desc: '+$250,000 Cash, Full Health & Armor' },
  { code: 'TOOLUP', desc: 'Unlock All 8 Weapons & Max Ammo' },
  { code: 'PAINKILLER', desc: 'Toggle Invincibility (God Mode)' },
  { code: 'TURTLE', desc: 'Max Health, Armor & Vehicle Repair' },
  { code: 'LAWYERUP', desc: 'Lower Wanted Level (-1 Star)' },
  { code: 'FUGITIVE', desc: 'Raise Wanted Level (+1 Star)' },
  { code: 'RAPIDGT', desc: 'Spawn Truffade Adder Supercar' },
  { code: 'COMET', desc: 'Spawn Pegassi Zentorno Supercar' },
  { code: 'BUZZOFF', desc: 'Spawn Nagasaki Buzzard Helicopter' },
  { code: 'BANDIT', desc: 'Spawn Pegassi Bati 801 Sportbike' },
  { code: 'INCENDIARY', desc: 'Toggle Explosive Bullets & Punches' },
  { code: 'SKYFALL', desc: 'Skyfall Drop Above Los Santos' },
  { code: 'SLOWMO', desc: 'Toggle Cinematic Slow Motion' },
  { code: 'MAKEITRAIN', desc: 'Cycle Day / Sunset / Night Sky' },
];

export function CheatPhoneModal({ onExecuteCheat, onClose }: CheatPhoneModalProps) {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const res = onExecuteCheat(input);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setInput('');
  };

  const handleQuickClick = (code: string) => {
    const res = onExecuteCheat(code);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="fixed inset-0 z-30 bg-[#090b0f]/82 flex items-center justify-center p-4 pointer-events-auto">
      <div className="w-full max-w-xl bg-[#10131a] border border-white/15 shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              CHEAT CODES CONSOLE
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Type code (e.g. HESOYAM, BUZZOFF, TOOLUP)..."
            autoFocus
            className="flex-1 bg-[#090b0f] border border-white/20 px-3.5 py-2.5 text-sm font-mono-num text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-display text-base font-bold tracking-wide cursor-pointer whitespace-nowrap"
          >
            Activate
          </button>
        </form>

        {feedback && (
          <div
            className={`px-3 py-2 text-xs font-medium border ${
              feedback.ok
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-red-500/15 border-red-500/40 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto pr-1">
          {CHEAT_LIST.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => handleQuickClick(c.code)}
              className="text-left p-2.5 bg-[#161a24] hover:bg-[#1e2432] border border-white/10 transition-colors cursor-pointer"
            >
              <div className="font-mono-num text-xs font-bold text-amber-400">{c.code}</div>
              <div className="text-xs text-neutral-300 mt-0.5">{c.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
