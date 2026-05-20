'use client';
import { SimState } from '../lib/engine';

export default function EventFeed({ state }: { state: SimState }) {
  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Install Event Feed</p>
      <div className="mt-4 space-y-2">
        {state.events.map((e, i) => (
          <div key={i} className="rounded-xl border border-zinc-800 bg-black/40 p-3 text-sm text-zinc-300">
            <span className="mr-2 text-pure-orange">●</span>{e}
          </div>
        ))}
      </div>
    </div>
  );
}
