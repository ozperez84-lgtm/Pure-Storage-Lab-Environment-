'use client';
import { currentStep, completeStep, SimState } from '../lib/engine';

export default function InstallCoach({ state, setState }: { state: SimState; setState: (s: SimState) => void }) {
  const step = currentStep(state);
  const completeFieldAction = () => setState(completeStep(state, step.id));

  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Install Coach</p>
          <h2 className="mt-2 text-2xl font-black leading-tight">{step.title}</h2>
        </div>
        <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-200">
          Active
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-zinc-300">{step.outcome}</p>

      <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
        <p className="text-xs uppercase tracking-[.18em] text-blue-200">What you do now</p>
        <p className="mt-2 text-sm text-white">{step.fieldAction}</p>
      </div>

      {step.command && (
        <div className="mt-4 rounded-2xl border border-green-500/25 bg-black/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[.18em] text-green-300">Guided command</p>
            <span className="text-xs text-zinc-500">Run in Terminal tab</span>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-black p-3 text-xs text-pure-green">{step.command}</pre>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <Info title="Why this matters" body={step.why} />
        <Info title="Watch out for" body={step.commonFailure} />
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-800 bg-black/35 p-4">
        <p className="text-xs uppercase tracking-[.18em] text-zinc-500">Validation checklist</p>
        <div className="mt-3 space-y-2">
          {step.validate.map(v => (
            <div key={v} className="flex gap-2 text-sm text-zinc-300">
              <span className="text-pure-green">✓</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {!step.command && (
        <button onClick={completeFieldAction} className="mt-5 w-full rounded-2xl bg-pure-orange px-4 py-4 font-black text-black hover:opacity-90">
          Complete Field Action
        </button>
      )}
    </div>
  );
}

function Info({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-black/30 p-4">
      <p className="text-xs uppercase tracking-[.18em] text-zinc-500">{title}</p>
      <p className="mt-2 text-sm leading-6 text-zinc-300">{body}</p>
    </div>
  );
}
