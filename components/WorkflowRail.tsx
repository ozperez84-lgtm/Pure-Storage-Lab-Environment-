'use client';
import { phases, steps } from '../data/workflow';
import { activePhaseIndex, SimState } from '../lib/engine';

export default function WorkflowRail({ state, jump }: { state: SimState; jump: (id: string) => void }) {
  const activeIdx = activePhaseIndex(state);
  return (
    <div className="sticky top-5 rounded-3xl border border-zinc-800 glass p-4">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Your Install Path</p>
        <h2 className="mt-2 text-2xl font-black">Start to Finish</h2>
        <p className="mt-1 text-sm text-zinc-400">Follow the phases like a real field deployment.</p>
      </div>

      <div className="space-y-2">
        {phases.map((phase, idx) => {
          const phaseSteps = steps.filter(s => s.phase === phase.id);
          const completeCount = phaseSteps.filter(s => state.completed[s.id]).length;
          const done = phaseSteps.every(s => state.completed[s.id]);
          const active = idx === activeIdx;
          const unlocked = idx <= activeIdx || done;
          return (
            <button
              key={phase.id}
              onClick={() => unlocked && jump(phaseSteps[0]?.id)}
              className={`card-hover w-full rounded-2xl border p-3 text-left ${active ? 'border-orange-500 bg-orange-500/12' : done ? 'border-green-500/30 bg-green-500/8' : 'border-zinc-800 bg-black/25'} ${!unlocked ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${done ? 'bg-green-500 text-black' : active ? 'bg-pure-orange text-black' : 'bg-zinc-800 text-zinc-400'}`}>
                  {done ? '✓' : idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-bold">{phase.label}</p>
                    <span className={done ? 'text-xs text-pure-green' : active ? 'text-xs text-pure-orange' : 'text-xs text-zinc-500'}>
                      {completeCount}/{phaseSteps.length}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{phase.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
