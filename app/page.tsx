'use client';

import { useEffect, useState } from 'react';
import WorkflowRail from '../components/WorkflowRail';
import InstallCoach from '../components/InstallCoach';
import TerminalPane from '../components/TerminalPane';
import HealthDashboard from '../components/HealthDashboard';
import TopologyMap from '../components/TopologyMap';
import EventFeed from '../components/EventFeed';
import RackView from '../components/RackView';
import IncidentPanel from '../components/IncidentPanel';
import DeploymentDocs from '../components/DeploymentDocs';
import { initialState, progress, SimState, currentStep } from '../lib/engine';
import { steps } from '../data/workflow';

const STORAGE = 'fa-true-install-environment-v3-polished';

export default function Home() {
  const [state, setState] = useState<SimState>(initialState);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'terminal' | 'health' | 'docs'>('overview');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE);
      if (saved) setState(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE, JSON.stringify(state));
  }, [state, loaded]);

  function reset() {
    setState(initialState);
    localStorage.removeItem(STORAGE);
  }

  function jump(id: string) {
    const step = steps.find(s => s.id === id);
    if (step) setState({ ...state, activeStepId: id, events: [`Navigation: opened ${step.title}.`, ...state.events].slice(0, 20) });
  }

  const step = currentStep(state);
  const pct = progress(state);

  return (
    <main className="min-h-screen p-4 text-white md:p-6">
      <div className="mx-auto max-w-[1800px] space-y-5">
        <header className="overflow-hidden rounded-[2rem] border border-zinc-800 glass shadow-glow">
          <div className="grid gap-0 lg:grid-cols-[1fr_420px]">
            <div className="p-6 md:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[.2em] text-orange-200">
                <span className="h-2 w-2 rounded-full bg-pure-orange shadow-glow" />
                Guided Install Lab
              </div>
              <h1 className="mt-4 text-4xl font-black tracking-tight md:text-6xl">
                FlashArray Installation Simulator
              </h1>
              <p className="mt-3 max-w-4xl text-base leading-7 text-zinc-300">
                A friendly, workflow-driven lab that walks partner SEs from pre-install planning through cabling,
                controller bring-up, core services, Fusion, File Services, Replication, CBS targets, and final validation.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <HeroStat label="Customer" value="ACME Healthcare" />
                <HeroStat label="Current Step" value={step.title} />
                <HeroStat label="Mode" value={state.mode} />
              </div>
            </div>

            <div className="border-t border-zinc-800 bg-black/30 p-6 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Deployment Progress</p>
                  <p className="text-5xl font-black text-pure-orange">{pct}%</p>
                </div>
                <button onClick={reset} className="rounded-2xl border border-orange-500/40 px-5 py-3 text-sm font-bold text-orange-200 hover:bg-orange-500/10">
                  Reset Lab
                </button>
              </div>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-pure-orange transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <MiniMetric label="Score" value={state.score} />
                <MiniMetric label="Window" value={`${state.pressure?.maintenanceWindowMinutes ?? 0}m`} />
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-5 xl:grid-cols-[340px_1fr]">
          <div className="space-y-5">
            <WorkflowRail state={state} jump={jump} />
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl border border-zinc-800 glass p-2">
              <div className="grid grid-cols-4 gap-2 text-sm">
                <Tab active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Overview" />
                <Tab active={activeTab === 'terminal'} onClick={() => setActiveTab('terminal')} label="Terminal" />
                <Tab active={activeTab === 'health'} onClick={() => setActiveTab('health')} label="Health" />
                <Tab active={activeTab === 'docs'} onClick={() => setActiveTab('docs')} label="Docs" />
              </div>
            </div>

            {activeTab === 'overview' && (
              <div className="grid gap-5 2xl:grid-cols-[1fr_430px]">
                <div className="space-y-5">
                  <TopologyMap state={state} />
                  <div className="grid gap-5 2xl:grid-cols-2">
                    <RackView state={state} />
                    <EventFeed state={state} />
                  </div>
                </div>
                <div className="space-y-5">
                  <InstallCoach state={state} setState={setState} />
                  <IncidentPanel state={state} />
                </div>
              </div>
            )}

            {activeTab === 'terminal' && (
              <div className="grid gap-5 2xl:grid-cols-[1fr_430px]">
                <TerminalPane state={state} setState={setState} />
                <InstallCoach state={state} setState={setState} />
              </div>
            )}

            {activeTab === 'health' && (
              <div className="grid gap-5 2xl:grid-cols-[1fr_430px]">
                <div className="space-y-5">
                  <HealthDashboard state={state} />
                  <TopologyMap state={state} />
                </div>
                <IncidentPanel state={state} />
              </div>
            )}

            {activeTab === 'docs' && (
              <div className="grid gap-5 2xl:grid-cols-[1fr_430px]">
                <DeploymentDocs state={state} />
                <EventFeed state={state} />
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-black/35 p-4">
      <p className="text-xs uppercase tracking-[.2em] text-zinc-500">{label}</p>
      <p className="mt-2 truncate text-lg font-bold capitalize text-white">{value}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
      <p className="text-xs uppercase tracking-[.2em] text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function Tab({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl px-4 py-3 font-bold transition ${active ? 'bg-pure-orange text-black' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}
    >
      {label}
    </button>
  );
}
