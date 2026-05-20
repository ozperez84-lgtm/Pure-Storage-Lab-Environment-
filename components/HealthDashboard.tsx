'use client';
import { progress, SimState } from '../lib/engine';

const labels: Record<string, string> = {
  overall: 'Overall', readiness: 'Readiness', hardware: 'Hardware', controllers: 'Controllers',
  identity: 'Identity', network: 'Network', dns: 'DNS', ntp: 'NTP', pure1: 'Pure1',
  fusion: 'Fusion', file: 'File', replication: 'Replication', cloud: 'Cloud'
};

export default function HealthDashboard({ state }: { state: SimState }) {
  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Health Center</p>
          <h2 className="mt-2 text-2xl font-black">System Readiness</h2>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-black/40 px-4 py-3 text-right">
          <p className="text-xs text-zinc-500">Complete</p>
          <p className="text-2xl font-black text-pure-orange">{progress(state)}%</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
        {Object.entries(state.health).map(([k, v]) => (
          <div key={k} className={`card-hover rounded-2xl border p-4 ${statusClass(v)}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-[.16em] opacity-70">{labels[k] || k}</p>
              <span className="h-2.5 w-2.5 rounded-full bg-current opacity-80" />
            </div>
            <p className="mt-2 font-black capitalize">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function statusClass(v: string) {
  if (v === 'healthy') return 'border-green-500/30 bg-green-500/10 text-green-300';
  if (['warning', 'validating', 'initializing', 'recovering'].includes(v)) return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300';
  if (v === 'critical') return 'border-red-500/30 bg-red-500/10 text-red-300';
  return 'border-zinc-800 bg-black/35 text-zinc-500';
}
