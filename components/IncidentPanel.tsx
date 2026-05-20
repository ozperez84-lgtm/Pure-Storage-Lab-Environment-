'use client';
import { SimState } from '../lib/engine';

export default function IncidentPanel({ state }: { state: SimState }) {
  const active = (state.failures || []).filter(f => !f.resolved);
  const resolved = (state.failures || []).filter(f => f.resolved);

  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Operational Pressure</p>
        <span className="rounded-full border border-zinc-800 bg-black px-3 py-1 text-xs text-zinc-300">
          {state.pressure?.maintenanceWindowMinutes ?? 0} min window
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {active.length === 0 ? (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
            No active advisories. The install goblin is calm for now.
          </div>
        ) : active.map(f => (
          <div key={f.id} className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3">
            <p className="font-bold text-yellow-200">{f.title}</p>
            <p className="mt-1 text-sm text-zinc-300">{f.detail}</p>
            <p className="mt-2 text-xs text-zinc-400">Symptom: {f.symptom}</p>
            <p className="mt-1 text-xs text-zinc-400">Remediation: {f.remediation}</p>
          </div>
        ))}

        {(state.pressure?.customerRequests || []).map((r, idx) => (
          <div key={idx} className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-200">
            {r}
          </div>
        ))}

        {resolved.length > 0 && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-3 text-xs text-green-300">
            Resolved advisories: {resolved.map(r => r.title).join(', ')}
          </div>
        )}
      </div>
    </div>
  );
}
