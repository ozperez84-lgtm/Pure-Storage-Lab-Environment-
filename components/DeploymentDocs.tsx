'use client';
import { SimState } from '../lib/engine';

export default function DeploymentDocs({ state }: { state: SimState }) {
  const notes = state.notes || [];
  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Install Documentation</p>
      <p className="mt-2 text-sm text-zinc-400">Auto-generated handoff notes based on completed validation gates.</p>
      <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
        {notes.length === 0 ? (
          <p className="text-sm text-zinc-500">No notes yet. Complete install steps to build the handoff summary.</p>
        ) : notes.map((n, idx) => (
          <div key={`${n.stepId}-${idx}`} className="rounded-xl border border-zinc-800 bg-black/40 p-3">
            <p className="text-xs text-zinc-500">{n.timestamp}</p>
            <p className="mt-1 text-sm text-zinc-300">{n.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
