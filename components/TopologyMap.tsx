'use client';
import { SimState } from '../lib/engine';

export default function TopologyMap({ state }: { state: SimState }) {
  const done = state.completed;
  return (
    <div className="rounded-3xl border border-zinc-800 glass p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[.28em] text-pure-orange">Deployment Map</p>
          <h2 className="mt-2 text-2xl font-black">Live Topology</h2>
        </div>
        <span className="rounded-full border border-zinc-800 bg-black/40 px-3 py-1 text-xs text-zinc-400">
          Chicago → Dallas → Cloud
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_140px_1fr_1fr]">
        <Node title="Chicago DC1" subtitle="FA-X50R4-CHI01" status={done['ct1-network'] ? 'healthy' : done['power-on'] ? 'booting' : 'pending'} />
        <Link active={done.activecluster || done.activedr || done['async-replication']} label="Replication" />
        <Node title="Dallas DR" subtitle="FA-DR01" status={done.activecluster || done.activedr ? 'healthy' : 'pending'} />
        <div className="grid gap-3">
          <Node title="AWS" subtitle="us-east-1 CBS" status={done['cbs-aws'] ? 'healthy' : 'pending'} compact />
          <Node title="Azure" subtitle="eastus CBS" status={done['cbs-azure'] ? 'healthy' : 'pending'} compact />
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Mini title="Fusion Fleet" active={done['fusion-register']} complete={done['fusion-provision']} />
        <Mini title="SMB / NFS File" active={done['file-enable']} complete={done['file-smb'] && done['file-nfs']} />
        <Mini title="Pure1 Support" active={done.support} complete={done.support} />
      </div>
    </div>
  );
}

function Node({ title, subtitle, status, compact }: { title: string; subtitle: string; status: string; compact?: boolean }) {
  const cls = status === 'healthy' ? 'border-green-500/40 bg-green-500/10' : status === 'booting' ? 'border-yellow-500/40 bg-yellow-500/10' : 'border-zinc-800 bg-black/35';
  return (
    <div className={`card-hover rounded-3xl border ${compact ? 'p-4' : 'p-5'} ${cls}`}>
      <p className="text-lg font-black">{title}</p>
      <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
      <p className="mt-3 inline-flex rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs capitalize text-zinc-300">{status}</p>
    </div>
  );
}

function Link({ active, label }: { active?: boolean; label: string }) {
  return (
    <div className="flex items-center justify-center">
      <div className={`h-2 w-full rounded-full ${active ? 'bg-pure-orange shadow-glow' : 'bg-zinc-800'}`} />
      <span className="absolute rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">{label}</span>
    </div>
  );
}

function Mini({ title, active, complete }: { title: string; active?: boolean; complete?: boolean }) {
  return (
    <div className={`card-hover rounded-2xl border p-4 ${complete ? 'border-green-500/30 bg-green-500/10' : active ? 'border-yellow-500/30 bg-yellow-500/10' : 'border-zinc-800 bg-black/35'}`}>
      <p className="font-black">{title}</p>
      <p className="mt-1 text-xs text-zinc-400">{complete ? 'Validated' : active ? 'In progress' : 'Pending'}</p>
    </div>
  );
}
