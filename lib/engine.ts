import { Step, steps, phases, getStep } from '../data/workflow';

export type HealthKey =
  | 'overall'
  | 'readiness'
  | 'hardware'
  | 'controllers'
  | 'identity'
  | 'network'
  | 'dns'
  | 'ntp'
  | 'pure1'
  | 'fusion'
  | 'file'
  | 'replication'
  | 'cloud';

export type HealthStatus = 'healthy' | 'warning' | 'critical' | 'pending' | 'initializing' | 'validating' | 'recovering';

export type FailureId =
  | 'dns-timeout'
  | 'ntp-drift'
  | 'ad-join-risk'
  | 'replication-lag'
  | 'fusion-sync-delay'
  | 'cloud-routing-warning';

export type ActiveFailure = {
  id: FailureId;
  title: string;
  detail: string;
  phaseHint: string;
  symptom: string;
  remediation: string;
  requiredStep?: string;
  resolved?: boolean;
};

export type ValidationRun = {
  id: string;
  title: string;
  status: 'passed' | 'warning' | 'failed' | 'running';
  details: string[];
};

export type DeploymentNote = {
  stepId: string;
  title: string;
  note: string;
  timestamp: string;
};

export type SimState = {
  completed: Record<string, boolean>;
  activeStepId: string;
  events: string[];
  commandHistory: string[];
  health: Record<HealthKey, HealthStatus>;
  score: number;
  mode: 'guided' | 'assisted' | 'challenge';
  failures: ActiveFailure[];
  validations: ValidationRun[];
  notes: DeploymentNote[];
  pressure: {
    maintenanceWindowMinutes: number;
    customerRequests: string[];
  };
};

export const initialHealth: Record<HealthKey, HealthStatus> = {
  overall: 'pending',
  readiness: 'pending',
  hardware: 'pending',
  controllers: 'pending',
  identity: 'pending',
  network: 'pending',
  dns: 'pending',
  ntp: 'pending',
  pure1: 'pending',
  fusion: 'pending',
  file: 'pending',
  replication: 'pending',
  cloud: 'pending'
};

export const initialState: SimState = {
  completed: {},
  activeStepId: 'site-survey',
  events: ['Lab initialized: ACME Healthcare FlashArray deployment opened.'],
  commandHistory: [],
  health: initialHealth,
  score: 0,
  mode: 'guided',
  failures: [],
  validations: [],
  notes: [],
  pressure: {
    maintenanceWindowMinutes: 180,
    customerRequests: []
  }
};

export function currentStep(state: SimState): Step {
  return getStep(state.activeStepId) || steps[0];
}

export function canComplete(step: Step, state: SimState): { ok: boolean; missing: string[] } {
  const missing = (step.dependsOn || []).filter(id => !state.completed[id]);
  return { ok: missing.length === 0, missing };
}

function timestamp() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function addEvent(state: SimState, event: string): string[] {
  return [`${timestamp()}  ${event}`, ...state.events].slice(0, 30);
}

function addValidation(state: SimState, step: Step, status: ValidationRun['status'], extra: string[] = []): ValidationRun[] {
  return [
    {
      id: `${step.id}-${Date.now()}`,
      title: step.title,
      status,
      details: [...step.validate, ...extra]
    },
    ...state.validations
  ].slice(0, 12);
}

function addNote(state: SimState, step: Step): DeploymentNote[] {
  return [
    {
      stepId: step.id,
      title: step.title,
      timestamp: timestamp(),
      note: `${step.title}: ${step.outcome} Validation completed: ${step.validate.join('; ')}.`
    },
    ...state.notes
  ].slice(0, 50);
}

function maybeInjectFailure(state: SimState, step: Step): ActiveFailure[] {
  const existing = state.failures || [];
  const has = (id: FailureId) => existing.some(f => f.id === id && !f.resolved);

  const add = (failure: ActiveFailure) => has(failure.id) ? existing : [failure, ...existing];

  if (step.id === 'dns' && !has('dns-timeout')) {
    return add({
      id: 'dns-timeout',
      title: 'Secondary DNS Timeout',
      detail: '10.21.1.11 is intermittently timing out. Forward lookup still works, but Fusion and file identity validation may show warnings.',
      phaseHint: 'Core Services',
      symptom: 'puredns list shows one healthy resolver and one timeout.',
      remediation: 'Validate DNS redundancy and confirm both name servers are reachable.',
      requiredStep: 'ntp'
    });
  }

  if (step.id === 'ntp' && !has('ntp-drift')) {
    return add({
      id: 'ntp-drift',
      title: 'NTP Offset Warning',
      detail: 'The first time sync pass detected a small offset. It should settle after validation.',
      phaseHint: 'Core Services',
      symptom: 'puredatetime list reports synchronizing before it reports healthy.',
      remediation: 'Re-run health validation after NTP stabilizes.',
      requiredStep: 'support'
    });
  }

  if (step.id === 'file-ad' && !has('ad-join-risk')) {
    return add({
      id: 'ad-join-risk',
      title: 'AD Join Precheck Warning',
      detail: 'Reverse DNS has not been documented. SMB may work, but troubleshooting identity issues will be harder.',
      phaseHint: 'File Services',
      symptom: 'AD join succeeds with warning. Kerberos checks pass.',
      remediation: 'Document reverse lookup requirement in handoff notes.',
      requiredStep: 'file-smb'
    });
  }

  if (step.id === 'activecluster' && !has('replication-lag')) {
    return add({
      id: 'replication-lag',
      title: 'Replication Baseline Running',
      detail: 'Initial baseline transfer is still running. Protection is configured but not fully settled.',
      phaseHint: 'Replication',
      symptom: 'Replication health shows validating before healthy.',
      remediation: 'Monitor replica-link status until lag normalizes.',
      requiredStep: 'async-replication'
    });
  }

  if (step.id === 'fusion-register' && !has('fusion-sync-delay')) {
    return add({
      id: 'fusion-sync-delay',
      title: 'Fusion Fleet Sync Delay',
      detail: 'Array registration completed, but fleet inventory is still synchronizing.',
      phaseHint: 'Fusion',
      symptom: 'Fusion status shows validating before healthy.',
      remediation: 'Wait for policy sync and validate provisioning.',
      requiredStep: 'fusion-storage-class'
    });
  }

  if (step.id === 'cbs-aws' && !has('cloud-routing-warning')) {
    return add({
      id: 'cloud-routing-warning',
      title: 'Cloud Route Validation Warning',
      detail: 'AWS target is connected, but route validation recommends checking firewall rules before production DR testing.',
      phaseHint: 'Cloud Block Store',
      symptom: 'Cloud target list shows connected with warning.',
      remediation: 'Document routing validation and continue Azure target check.',
      requiredStep: 'cbs-azure'
    });
  }

  return existing;
}

function resolveFailures(state: SimState, completedStepId: string): ActiveFailure[] {
  return (state.failures || []).map(f => {
    if (f.requiredStep === completedStepId) {
      return { ...f, resolved: true };
    }
    return f;
  });
}

function updateDerivedHealth(state: SimState): Record<HealthKey, HealthStatus> {
  const h = { ...state.health };
  const activeFailures = (state.failures || []).filter(f => !f.resolved);

  if (activeFailures.some(f => f.id === 'dns-timeout')) h.dns = 'warning';
  if (activeFailures.some(f => f.id === 'ntp-drift')) h.ntp = 'validating';
  if (activeFailures.some(f => f.id === 'fusion-sync-delay')) h.fusion = 'validating';
  if (activeFailures.some(f => f.id === 'ad-join-risk')) h.file = 'warning';
  if (activeFailures.some(f => f.id === 'replication-lag')) h.replication = 'validating';
  if (activeFailures.some(f => f.id === 'cloud-routing-warning')) h.cloud = 'warning';

  if (activeFailures.length > 0 && h.overall !== 'critical') h.overall = 'warning';

  const allDone = steps.every(s => state.completed[s.id]);
  if (allDone && activeFailures.length === 0) h.overall = 'healthy';

  return h;
}

function customerRequestForStep(step: Step, state: SimState): string[] {
  const existing = state.pressure?.customerRequests || [];
  const addUnique = (r: string) => existing.includes(r) ? existing : [r, ...existing];

  if (step.id === 'file-smb') {
    return addUnique('Customer asks: Can Finance get snapshot protection and a test restore before handoff?');
  }
  if (step.id === 'activedr') {
    return addUnique('Customer asks: Can we confirm what failover would look like during a DR event?');
  }
  if (step.id === 'fusion-provision') {
    return addUnique('Operations asks: Can future provisioning use policy instead of manual array selection?');
  }
  return existing;
}

export function completeStep(state: SimState, stepId?: string): SimState {
  const step = getStep(stepId || state.activeStepId);
  if (!step) return state;

  const check = canComplete(step, state);
  if (!check.ok) {
    return {
      ...state,
      events: addEvent(state, `Blocked: ${step.title}. Missing prerequisites: ${check.missing.join(', ')}`)
    };
  }

  let working: SimState = {
    ...state,
    health: { ...state.health, ...(step.healthEffects || {}) },
    completed: { ...state.completed, [step.id]: true },
    score: state.completed[step.id] ? state.score : state.score + 10,
    pressure: {
      ...state.pressure,
      maintenanceWindowMinutes: Math.max(0, (state.pressure?.maintenanceWindowMinutes ?? 180) - 7),
      customerRequests: customerRequestForStep(step, state)
    }
  };

  working.failures = maybeInjectFailure(working, step);
  working.failures = resolveFailures(working, step.id);
  working.health = updateDerivedHealth(working);
  working.validations = addValidation(working, step, working.failures.some(f => !f.resolved && f.requiredStep === step.id) ? 'warning' : 'passed');
  working.notes = addNote(working, step);

  const next = steps.find(s => !working.completed[s.id] && canComplete(s, working).ok);
  working.activeStepId = next?.id || step.id;
  working.events = addEvent(working, step.successEvent);

  const resolved = (state.failures || []).filter(f => !f.resolved && f.requiredStep === step.id);
  resolved.forEach(f => {
    working.events = addEvent(working, `Recovered: ${f.title}. ${f.remediation}`);
  });

  return working;
}

export function runCommand(input: string, state: SimState): { state: SimState; output: string; ok: boolean } {
  const command = input.trim();
  const step = currentStep(state);
  const history = [...state.commandHistory, command].slice(-100);

  if (!command) return { state, output: '', ok: true };

  if (command === 'help') {
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: 'Commands: help, history, current step, topology show, validation report, deployment summary, puresystem status, purearray monitor --health, puredns list, puredatetime list, purefusion list, purefile status, purepod replica-link monitor, purecloud target list, or the guided command shown in the Install Coach.'
    };
  }

  if (command === 'history') {
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: state.commandHistory.map((h, i) => `${i + 1}  ${h}`).join('\n') || 'No history yet.'
    };
  }

  if (command === 'current step') {
    return { state: { ...state, commandHistory: history }, ok: true, output: `${step.title}\n${step.outcome}` };
  }

  if (command === 'topology show') {
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: 'Topology: ACME Chicago DC1 FA-X50R4-CHI01 -> Dallas DR FA-DR01 -> AWS us-east-1 / Azure eastus\nFusion fleet: central / chicago-dc1\nFile namespace: acme-files\nProtection: ActiveCluster + ActiveDR + Async + CBS targets'
    };
  }

  if (command === 'validation report') {
    const rows = (state.validations || []).map(v => `${v.status.toUpperCase()}  ${v.title}\n${v.details.map(d => `  - ${d}`).join('\n')}`).join('\n\n');
    return { state: { ...state, commandHistory: history }, ok: true, output: rows || 'No validations have run yet.' };
  }

  if (command === 'deployment summary') {
    const rows = (state.notes || []).slice().reverse().map(n => `${n.timestamp}  ${n.note}`).join('\n');
    return { state: { ...state, commandHistory: history }, ok: true, output: rows || 'No deployment notes yet.' };
  }

  if (command === 'puredns list') {
    const dnsFailure = state.failures?.find(f => f.id === 'dns-timeout' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: dnsFailure
        ? 'DNS Status: WARNING\n10.21.1.10 reachable\n10.21.1.11 timeout\nFusion endpoint: resolves with retry\nRecommendation: validate secondary resolver reachability.'
        : `DNS Status: ${state.health.dns}\n10.21.1.10 reachable\n10.21.1.11 reachable\nDomain: acme.local`
    };
  }

  if (command === 'puredatetime list') {
    const ntpFailure = state.failures?.find(f => f.id === 'ntp-drift' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: ntpFailure
        ? 'NTP Status: VALIDATING\nOffset: settling\nWarning: first sync pass detected clock correction\nRecommendation: confirm stable sync before replication validation.'
        : `NTP Status: ${state.health.ntp}\nTimezone: America/Chicago\nOffset: 0.003s`
    };
  }

  if (command === 'purefusion list') {
    const fusionFailure = state.failures?.find(f => f.id === 'fusion-sync-delay' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: fusionFailure
        ? 'Fusion Fleet Status: VALIDATING\nArray registered: yes\nInventory sync: in progress\nStorage classes: pending'
        : `Fusion Fleet Status: ${state.health.fusion}\nRegion: central\nAZ: chicago-dc1`
    };
  }

  if (command === 'purefile status') {
    const fileFailure = state.failures?.find(f => f.id === 'ad-join-risk' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: fileFailure
        ? 'FlashArray File: WARNING\nNamespace: acme-files\nSMB: healthy with reverse DNS note\nNFS: healthy\nRecommendation: document reverse DNS requirement.'
        : `FlashArray File: ${state.health.file}\nNamespace: acme-files\nSMB/NFS: ready`
    };
  }

  if (command === 'purepod replica-link monitor') {
    const replFailure = state.failures?.find(f => f.id === 'replication-lag' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: replFailure
        ? 'Replica Link: VALIDATING\nBaseline transfer: running\nLag: 00:04:21 and decreasing\nRecommendation: monitor until settled.'
        : `Replica Link: ${state.health.replication}\nLag: 00:00:04\nLast transfer: successful`
    };
  }

  if (command === 'purecloud target list') {
    const cloudFailure = state.failures?.find(f => f.id === 'cloud-routing-warning' && !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: cloudFailure
        ? 'Cloud Targets:\nAWS us-east-1: connected with route validation warning\nAzure eastus: pending\nRecommendation: validate firewall/routing before DR test.'
        : `Cloud Targets:\nAWS us-east-1: ${state.completed['cbs-aws'] ? 'connected' : 'pending'}\nAzure eastus: ${state.completed['cbs-azure'] ? 'connected' : 'pending'}`
    };
  }

  if (command === 'puresystem status' || command === 'purearray monitor --health') {
    const lines = Object.entries(state.health).map(([k, v]) => `${k.padEnd(12)} ${v}`);
    const failures = (state.failures || []).filter(f => !f.resolved);
    return {
      state: { ...state, commandHistory: history },
      ok: true,
      output: [
        'Purity Health Summary',
        '---------------------',
        ...lines,
        '',
        failures.length ? 'Active Advisories:' : 'Active Advisories: none',
        ...failures.map(f => `- ${f.title}: ${f.symptom}`)
      ].join('\n')
    };
  }

  if (step.command && normalize(command) === normalize(step.command)) {
    const newState = completeStep({ ...state, commandHistory: history }, step.id);
    const activeFailures = (newState.failures || []).filter(f => !f.resolved);
    return {
      state: newState,
      ok: true,
      output: [
        `Executing: ${step.command}`,
        '',
        'Validation:',
        ...step.validate.map(v => `✓ ${v}`),
        '',
        step.successEvent,
        activeFailures.length ? '\nAdvisory:' : '',
        ...activeFailures.slice(0, 2).map(f => `⚠ ${f.title}: ${f.detail}`)
      ].filter(Boolean).join('\n')
    };
  }

  return {
    state: {
      ...state,
      commandHistory: history,
      events: addEvent(state, `Command did not match current workflow step: ${command}`),
      score: Math.max(0, state.score - 2)
    },
    ok: false,
    output: `Command accepted by shell, but it does not complete the active install step.\nActive step: ${step.title}\nExpected: ${step.command || 'Complete the field action from the Install Coach.'}`
  };
}

export function normalize(s: string) {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function autocomplete(input: string, state: SimState) {
  const step = currentStep(state);
  const catalog = [
    'help',
    'history',
    'current step',
    'topology show',
    'validation report',
    'deployment summary',
    'puresystem status',
    'purearray monitor --health',
    'puredns list',
    'puredatetime list',
    'purefusion list',
    'purefile status',
    'purepod replica-link monitor',
    'purecloud target list',
    ...(step.command ? [step.command] : [])
  ];
  const matches = catalog.filter(c => normalize(c).startsWith(normalize(input)));
  return matches.length === 1 ? matches[0] : input;
}

export function progress(state: SimState) {
  return Math.round((steps.filter(s => state.completed[s.id]).length / steps.length) * 100);
}

export function activePhaseIndex(state: SimState) {
  const step = currentStep(state);
  return phases.findIndex(p => p.id === step.phase);
}
