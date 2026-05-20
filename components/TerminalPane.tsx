'use client';
import { useMemo, useRef, useState } from 'react';
import { autocomplete, runCommand, SimState } from '../lib/engine';

type Line = { kind: 'sys' | 'in' | 'out' | 'err'; text: string };

export default function TerminalPane({ state, setState }: { state: SimState; setState: (s: SimState) => void }) {
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([
    { kind: 'sys', text: 'Connected to simulated Purity installation console. Follow the Install Coach for the current command.' },
    { kind: 'sys', text: 'Tip: press Tab to autocomplete. Run diagnostic commands like purearray monitor --health anytime.' }
  ]);
  const ref = useRef<HTMLInputElement>(null);
  const prompt = useMemo(() => 'pureuser@FA-X50R4-CHI01>', []);

  function submit() {
    const cmd = input.trim();
    if (!cmd) return;
    const result = runCommand(cmd, state);
    setState(result.state);
    setLines(prev => [...prev, { kind: 'in', text: `${prompt} ${cmd}` }, { kind: result.ok ? 'out' : 'err', text: result.output }]);
    setInput('');
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-black shadow-glow">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-2">
        <div className="flex gap-2"><span className="h-3 w-3 rounded-full bg-red-500"/><span className="h-3 w-3 rounded-full bg-yellow-500"/><span className="h-3 w-3 rounded-full bg-green-500"/></div>
        <span className="text-xs text-zinc-500">PuTTY / Purity-Inspired Console</span>
      </div>
      <div onClick={() => ref.current?.focus()} className="terminal-scroll scanline h-[560px] overflow-y-auto p-4 font-mono text-sm">
        {lines.map((l, i) => <pre key={i} className={`whitespace-pre-wrap ${l.kind === 'in' ? 'text-pure-green' : l.kind === 'err' ? 'text-pure-red' : l.kind === 'sys' ? 'text-pure-amber' : 'text-zinc-200'}`}>{l.text}</pre>)}
        <div className="flex text-pure-green">
          <span>{prompt}&nbsp;</span>
          <input ref={ref} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Tab') { e.preventDefault(); setInput(autocomplete(input, state)); }}}
            className="flex-1 bg-transparent outline-none" autoFocus />
        </div>
      </div>
    </div>
  );
}
