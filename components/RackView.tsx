'use client';
import { SimState } from '../lib/engine';

export default function RackView({ state }: { state: SimState }) {
  const cabled = state.completed['mgmt-cabling'];
  const powered = state.completed['power-on'];
  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Rack / Cabling View</p>
      <div className="mt-4 space-y-2 font-mono text-xs">
        <RackItem label="U18 Top-of-Rack Switch A" ok={cabled} />
        <RackItem label="U17 Top-of-Rack Switch B" ok={cabled} />
        <RackItem label="U14 FA-X50R4 Controller 0" ok={powered} warn={cabled && !powered} />
        <RackItem label="U13 FA-X50R4 Controller 1" ok={powered} />
        <RackItem label="U12 Dual PSU / Power Verified" ok={powered} />
      </div>
    </div>
  );
}

function RackItem({ label, ok, warn }: { label: string; ok?: boolean; warn?: boolean }) {
  return <div className={`rounded-lg border px-3 py-2 ${ok ? 'border-green-500/40 bg-green-500/10 text-green-300' : warn ? 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300' : 'border-zinc-800 bg-black text-zinc-500'}`}>{label}</div>
}
