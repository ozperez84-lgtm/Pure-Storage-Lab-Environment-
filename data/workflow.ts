export type PhaseId =
  | 'preinstall'
  | 'rack'
  | 'power'
  | 'bringup'
  | 'network'
  | 'core'
  | 'fusion'
  | 'file'
  | 'replication'
  | 'final';

export type Step = {
  id: string;
  phase: PhaseId;
  title: string;
  outcome: string;
  fieldAction: string;
  command?: string;
  why: string;
  validate: string[];
  commonFailure: string;
  successEvent: string;
  unlocks: string[];
  dependsOn?: string[];
  healthEffects?: Record<string, 'healthy' | 'warning' | 'critical' | 'pending'>;
};

export const phases: { id: PhaseId; label: string; description: string }[] = [
  { id: 'preinstall', label: 'Pre-Install', description: 'Collect requirements, confirm prerequisites, and understand the customer topology.' },
  { id: 'rack', label: 'Rack & Cable', description: 'Physically place the array and connect redundant management and data paths.' },
  { id: 'power', label: 'Power-On', description: 'Boot controllers, observe LED/status behavior, and confirm service readiness.' },
  { id: 'bringup', label: 'Controller Bring-Up', description: 'Name the array and establish the basic identity of the platform.' },
  { id: 'network', label: 'Management Network', description: 'Configure controller management interfaces and validate reachability.' },
  { id: 'core', label: 'Core Services', description: 'Configure DNS, NTP, support connectivity, and Pure1 readiness.' },
  { id: 'fusion', label: 'Fusion Onboarding', description: 'Register the array into fleet management and assign placement context.' },
  { id: 'file', label: 'File Services', description: 'Enable NAS services, identity, SMB/NFS, and file validation.' },
  { id: 'replication', label: 'Replication', description: 'Build protection with ActiveCluster, ActiveDR, Async, and cloud targets.' },
  { id: 'final', label: 'Final Validation', description: 'Run health checks, review install quality, and close out the deployment.' }
];

export const steps: Step[] = [
  {
    id: 'site-survey',
    phase: 'preinstall',
    title: 'Review Customer Install Packet',
    outcome: 'Confirm customer requirements, IP plan, VLANs, DNS/NTP, rack units, power, and replication goals.',
    fieldAction: 'Open the install packet and mark the prerequisites as reviewed.',
    why: 'A real install succeeds or fails before anyone touches a cable. Missing IPs, VLANs, DNS, NTP, or latency details create ugly day-one surprises.',
    validate: ['Customer name identified', 'Management IPs assigned', 'DNS/NTP documented', 'Replication target known', 'File identity requirements captured'],
    commonFailure: 'The team starts cabling before validating the network plan, then discovers missing VLANs or firewall rules.',
    successEvent: 'Install packet reviewed. Deployment plan is ready.',
    unlocks: ['rack-array'],
    healthEffects: { readiness: 'healthy' }
  },
  {
    id: 'rack-array',
    phase: 'rack',
    title: 'Rack the FlashArray',
    outcome: 'Array is mounted in the correct rack position with airflow and service clearance validated.',
    fieldAction: 'Use the Rack View panel and click Complete Field Action.',
    why: 'Physical placement matters for supportability, cooling, cable routing, and future controller or shelf service.',
    validate: ['Rack units available', 'Rails secured', 'Front/rear clearance checked', 'Airflow direction confirmed'],
    commonFailure: 'Array gets placed where cable runs are strained or service clearance is blocked.',
    successEvent: 'Array racked in Chicago DC1 rack A12.',
    unlocks: ['mgmt-cabling'],
    dependsOn: ['site-survey'],
    healthEffects: { hardware: 'warning' }
  },
  {
    id: 'mgmt-cabling',
    phase: 'rack',
    title: 'Cable Management and Data Paths',
    outcome: 'Both controllers have redundant management and data connectivity.',
    fieldAction: 'Connect ct0.eth0, ct1.eth0, replication, and host-facing paths.',
    why: 'Redundant cabling prevents a single switch, cable, or controller path from becoming an outage.',
    validate: ['ct0 management connected', 'ct1 management connected', 'Data paths connected', 'Replication path connected'],
    commonFailure: 'Only one controller gets management connectivity, causing painful failover troubleshooting later.',
    successEvent: 'Management and data cabling completed.',
    unlocks: ['power-on'],
    dependsOn: ['rack-array'],
    healthEffects: { hardware: 'healthy', controllers: 'warning' }
  },
  {
    id: 'power-on',
    phase: 'power',
    title: 'Power On and Observe Boot',
    outcome: 'Controllers boot and the system reaches initial service mode.',
    fieldAction: 'Power on both PSUs and watch the event feed.',
    why: 'Boot observation catches hardware, controller, and cabling problems before logical configuration begins.',
    validate: ['Power supplies online', 'ct0 booted', 'ct1 booted', 'No critical hardware alerts'],
    commonFailure: 'Installers skip boot validation and later chase software symptoms caused by hardware readiness.',
    successEvent: 'Controllers online. Array ready for initial configuration.',
    unlocks: ['name-array'],
    dependsOn: ['mgmt-cabling'],
    healthEffects: { controllers: 'healthy' }
  },
  {
    id: 'name-array',
    phase: 'bringup',
    title: 'Set Array Identity',
    outcome: 'Array has a meaningful name tied to the customer/location.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purearray setattr --name FA-X50R4-CHI01',
    why: 'A meaningful name helps operations, Pure1, Fusion, replication, support bundles, and humans avoid mistakes.',
    validate: ['Array name set', 'Customer/location naming pattern followed'],
    commonFailure: 'Generic names cause confusion when multiple arrays appear in Pure1, Fusion, or replication views.',
    successEvent: 'Array renamed to FA-X50R4-CHI01.',
    unlocks: ['ct0-network'],
    dependsOn: ['power-on'],
    healthEffects: { identity: 'healthy' }
  },
  {
    id: 'ct0-network',
    phase: 'network',
    title: 'Configure Controller 0 Management',
    outcome: 'ct0 management interface is reachable.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purenetwork setattr --address 10.21.40.51 --gateway 10.21.40.1 --mtu 1500 ct0.eth0',
    why: 'Controller management networking is the front door for administration, support, Pure1, Fusion, DNS, NTP, and validation.',
    validate: ['ct0 IP assigned', 'Gateway reachable', 'MTU set', 'Link up'],
    commonFailure: 'Wrong gateway isolates the controller from everything outside the subnet.',
    successEvent: 'ct0.eth0 management connectivity validated.',
    unlocks: ['ct1-network'],
    dependsOn: ['name-array'],
    healthEffects: { network: 'warning' }
  },
  {
    id: 'ct1-network',
    phase: 'network',
    title: 'Configure Controller 1 Management',
    outcome: 'ct1 management interface is reachable.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purenetwork setattr --address 10.21.40.52 --gateway 10.21.40.1 --mtu 1500 ct1.eth0',
    why: 'Both controllers need management connectivity so controller failover does not become an access problem.',
    validate: ['ct1 IP assigned', 'Gateway reachable', 'MTU set', 'Link up'],
    commonFailure: 'Only ct0 works, then failover testing appears broken because ct1 was never reachable.',
    successEvent: 'ct1.eth0 management connectivity validated.',
    unlocks: ['dns'],
    dependsOn: ['ct0-network'],
    healthEffects: { network: 'healthy' }
  },
  {
    id: 'dns',
    phase: 'core',
    title: 'Configure DNS',
    outcome: 'Array can resolve internal and external names.',
    fieldAction: 'Run the guided terminal command.',
    command: 'puredns setattr --nameserver 10.21.1.10,10.21.1.11 --domain acme.local',
    why: 'DNS is required for Fusion, Pure1, file identity, replication targets by hostname, cloud endpoints, and sane operations.',
    validate: ['DNS servers reachable', 'Domain set', 'Forward lookup passes', 'Fusion endpoint resolves'],
    commonFailure: 'DNS is skipped because IPs work, then File Services and Fusion fail later.',
    successEvent: 'DNS configured and name resolution passed.',
    unlocks: ['ntp'],
    dependsOn: ['ct1-network'],
    healthEffects: { dns: 'healthy' }
  },
  {
    id: 'ntp',
    phase: 'core',
    title: 'Configure NTP',
    outcome: 'Array time is synchronized.',
    fieldAction: 'Run the guided terminal command.',
    command: 'puredatetime setattr --ntpserver 10.21.1.20,10.21.1.21 --timezone America/Chicago',
    why: 'Time sync is critical for certificates, logs, replication, ActiveCluster, AD/SMB authentication, and support troubleshooting.',
    validate: ['NTP servers reachable', 'Offset acceptable', 'Timezone set'],
    commonFailure: 'Clock drift creates weird authentication and replication issues that look unrelated.',
    successEvent: 'NTP synchronized. Time services healthy.',
    unlocks: ['support'],
    dependsOn: ['dns'],
    healthEffects: { ntp: 'healthy' }
  },
  {
    id: 'support',
    phase: 'core',
    title: 'Enable Support and Pure1 Connectivity',
    outcome: 'Array telemetry/support connectivity is healthy.',
    fieldAction: 'Run the guided terminal command.',
    command: 'puresupport setattr --phonehome-enabled true',
    why: 'Support connectivity enables proactive monitoring, Pure1 insight, easier support engagement, and better operational visibility.',
    validate: ['Outbound connectivity passes', 'Phonehome enabled', 'Pure1 check passes'],
    commonFailure: 'Firewall rules block support connectivity, leaving the customer blind to proactive value.',
    successEvent: 'Pure1/support connectivity validated.',
    unlocks: ['fusion-register', 'file-enable', 'replication-design'],
    dependsOn: ['ntp'],
    healthEffects: { pure1: 'healthy' }
  },
  {
    id: 'fusion-register',
    phase: 'fusion',
    title: 'Register Array with Fusion',
    outcome: 'Array appears in the Fusion fleet.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefusion array register --region central --availability-zone chicago-dc1',
    why: 'Fusion allows fleet-scale management, placement logic, storage classes, and consistent operations across multiple arrays.',
    validate: ['Array registered', 'Region assigned', 'Availability zone assigned', 'Fleet status healthy'],
    commonFailure: 'Core services are unhealthy, so the array cannot register or maintain fleet connectivity.',
    successEvent: 'Fusion registration complete. Array visible in fleet.',
    unlocks: ['fusion-storage-class'],
    dependsOn: ['support'],
    healthEffects: { fusion: 'warning' }
  },
  {
    id: 'fusion-storage-class',
    phase: 'fusion',
    title: 'Create Fusion Storage Class',
    outcome: 'A storage class exists for production workloads.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefusion storage-class create gold-prod --performance high --resilience site-protected',
    why: 'Storage classes let teams consume storage based on policy instead of manually picking arrays and volumes.',
    validate: ['Storage class created', 'Placement policy assigned', 'Resilience policy reviewed'],
    commonFailure: 'Storage classes are created without tying them to operational intent.',
    successEvent: 'Fusion storage class gold-prod created.',
    unlocks: ['fusion-provision'],
    dependsOn: ['fusion-register'],
    healthEffects: { fusion: 'healthy' }
  },
  {
    id: 'fusion-provision',
    phase: 'fusion',
    title: 'Provision from Fusion',
    outcome: 'A test volume is provisioned using fleet policy.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefusion volume create sql-test-01 --size 1T --storage-class gold-prod',
    why: 'Provisioning validates that Fusion is not just connected, but actually usable for operations.',
    validate: ['Policy placement selected', 'Volume created', 'Array assignment visible'],
    commonFailure: 'Teams stop after registration and never validate day-two operational workflows.',
    successEvent: 'Fusion policy-based provisioning validated.',
    unlocks: ['file-namespace'],
    dependsOn: ['fusion-storage-class'],
    healthEffects: { fusion: 'healthy' }
  },
  {
    id: 'file-enable',
    phase: 'file',
    title: 'Enable FlashArray File Services',
    outcome: 'File Services are enabled for SMB and NFS.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefile enable --protocols smb,nfs',
    why: 'This turns the array into a multi-protocol platform that can serve file workloads in addition to block.',
    validate: ['File services enabled', 'Protocols selected', 'Namespace service ready'],
    commonFailure: 'File is enabled before DNS/NTP and identity readiness are validated.',
    successEvent: 'FlashArray File Services enabled.',
    unlocks: ['file-namespace'],
    dependsOn: ['support'],
    healthEffects: { file: 'warning' }
  },
  {
    id: 'file-namespace',
    phase: 'file',
    title: 'Create File Namespace',
    outcome: 'A production file namespace exists.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefile namespace create acme-files --protocols smb,nfs',
    why: 'Namespaces organize file services and give administrators a logical boundary for shares, exports, policies, and snapshots.',
    validate: ['Namespace created', 'SMB/NFS enabled', 'Path reviewed'],
    commonFailure: 'No naming standard is used, so shares become hard to manage later.',
    successEvent: 'Namespace acme-files created.',
    unlocks: ['file-ad'],
    dependsOn: ['file-enable'],
    healthEffects: { file: 'warning' }
  },
  {
    id: 'file-ad',
    phase: 'file',
    title: 'Join Active Directory',
    outcome: 'SMB identity integration is configured.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefile directory join --domain acme.local --computer-name FA-X50R4-CHI01',
    why: 'SMB access depends on clean identity integration, which depends heavily on DNS and NTP.',
    validate: ['Domain reachable', 'Time sync acceptable', 'Computer object created', 'Kerberos check passes'],
    commonFailure: 'DNS or time drift breaks AD join, making the file issue look like a permissions problem.',
    successEvent: 'AD join successful. SMB identity healthy.',
    unlocks: ['file-smb'],
    dependsOn: ['file-namespace', 'dns', 'ntp'],
    healthEffects: { identity: 'healthy', file: 'warning' }
  },
  {
    id: 'file-smb',
    phase: 'file',
    title: 'Create SMB Share',
    outcome: 'SMB share is available for user access.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefile smb share create finance --namespace acme-files --path /finance',
    why: 'SMB shares deliver Windows-style file access and must be validated with identity and permission checks.',
    validate: ['Share path created', 'SMB share visible', 'Access test passed'],
    commonFailure: 'Share exists, but permissions or identity are not validated with a client test.',
    successEvent: 'SMB share finance created and validated.',
    unlocks: ['file-nfs'],
    dependsOn: ['file-ad'],
    healthEffects: { file: 'healthy' }
  },
  {
    id: 'file-nfs',
    phase: 'file',
    title: 'Create NFS Export',
    outcome: 'NFS export is available for Linux/Unix clients.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purefile nfs export create analytics --namespace acme-files --path /analytics --client 10.21.60.0/24',
    why: 'NFS exports require careful client access rules so access is useful without being dangerously broad.',
    validate: ['Export path created', 'Client rule configured', 'Mount test passed'],
    commonFailure: 'Export rules are too broad or too narrow, causing either risk or access failures.',
    successEvent: 'NFS export analytics created and validated.',
    unlocks: ['replication-design'],
    dependsOn: ['file-namespace'],
    healthEffects: { file: 'healthy' }
  },
  {
    id: 'replication-design',
    phase: 'replication',
    title: 'Select Protection Strategy',
    outcome: 'Choose the right replication approach for the customer goal.',
    fieldAction: 'Complete the replication design review.',
    why: 'ActiveCluster, ActiveDR, Async, and cloud targets solve different business problems. Choosing the wrong one creates false expectations.',
    validate: ['RPO/RTO reviewed', 'Latency reviewed', 'Target site reviewed', 'Cloud option reviewed'],
    commonFailure: 'Customers ask for zero RPO across impossible latency or distance without design discussion.',
    successEvent: 'Protection strategy reviewed: ActiveCluster + ActiveDR + Async + CBS options.',
    unlocks: ['activecluster'],
    dependsOn: ['support'],
    healthEffects: { replication: 'warning' }
  },
  {
    id: 'activecluster',
    phase: 'replication',
    title: 'Configure ActiveCluster',
    outcome: 'Synchronous active-active pod is configured to Dallas.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purepod create acme-prod-pod && purepod stretch acme-prod-pod --array FA-DR01',
    why: 'ActiveCluster supports active-active access and zero-RPO style designs when latency and architecture requirements are met.',
    validate: ['Pod created', 'Target array reachable', 'Mediator reachable', 'Active-active healthy'],
    commonFailure: 'Latency or mediator access is ignored until validation fails.',
    successEvent: 'ActiveCluster pod healthy between Chicago and Dallas.',
    unlocks: ['activedr'],
    dependsOn: ['replication-design', 'ntp'],
    healthEffects: { replication: 'warning' }
  },
  {
    id: 'activedr',
    phase: 'replication',
    title: 'Configure ActiveDR',
    outcome: 'Application pod has DR-oriented replication.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purepod replica-link create acme-app-pod --target FA-DR01 --mode activedr',
    why: 'ActiveDR helps customers recover application environments with continuous replication and DR workflows.',
    validate: ['Replica link created', 'Lag acceptable', 'Failover plan reviewed'],
    commonFailure: 'Replication is configured but no recovery test is performed.',
    successEvent: 'ActiveDR replica link healthy.',
    unlocks: ['async-replication'],
    dependsOn: ['replication-design', 'dns', 'ntp'],
    healthEffects: { replication: 'warning' }
  },
  {
    id: 'async-replication',
    phase: 'replication',
    title: 'Configure Async Replication',
    outcome: 'Snapshot-based async replication schedule is active.',
    fieldAction: 'Run the guided terminal command.',
    command: 'puresnap schedule create acme-sql-15min --interval 15m --replicate-to FA-DR01',
    why: 'Async replication provides flexible protection when synchronous replication is not required or practical.',
    validate: ['Schedule created', 'Retention reviewed', 'Target assigned', 'First transfer completed'],
    commonFailure: 'RPO is assumed without checking schedule, transfer duration, and bandwidth.',
    successEvent: 'Async replication schedule enabled.',
    unlocks: ['cbs-aws'],
    dependsOn: ['replication-design', 'dns'],
    healthEffects: { replication: 'healthy' }
  },
  {
    id: 'cbs-aws',
    phase: 'replication',
    title: 'Add Cloud Block Store for AWS Target',
    outcome: 'AWS target is available for cloud DR/mobility.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purecloud target create aws-us-east-1 --provider aws --region us-east-1',
    why: 'Cloud Block Store can extend protection and mobility workflows into AWS.',
    validate: ['Region selected', 'Connectivity validated', 'Target visible'],
    commonFailure: 'Cloud target is added without validating network path and recovery assumptions.',
    successEvent: 'AWS Cloud Block Store target connected.',
    unlocks: ['cbs-azure'],
    dependsOn: ['dns'],
    healthEffects: { cloud: 'warning' }
  },
  {
    id: 'cbs-azure',
    phase: 'replication',
    title: 'Add Cloud Block Store for Azure Target',
    outcome: 'Azure target is available for cloud DR/mobility.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purecloud target create azure-eastus --provider azure --region eastus',
    why: 'Cloud Block Store for Azure supports hybrid cloud patterns and recovery designs in Azure.',
    validate: ['Region selected', 'Connectivity validated', 'Target visible'],
    commonFailure: 'Azure target is treated like a checkbox instead of a validated recovery path.',
    successEvent: 'Azure Cloud Block Store target connected.',
    unlocks: ['final-health'],
    dependsOn: ['dns'],
    healthEffects: { cloud: 'healthy' }
  },
  {
    id: 'final-health',
    phase: 'final',
    title: 'Run Final Health and Handoff Validation',
    outcome: 'Install is validated and ready for handoff.',
    fieldAction: 'Run the guided terminal command.',
    command: 'purearray monitor --health',
    why: 'The install is not done when commands finish. It is done when the environment is validated and the customer can operate it.',
    validate: ['No critical alerts', 'Controllers healthy', 'Core services healthy', 'Fusion healthy', 'File healthy', 'Replication healthy', 'Handoff notes complete'],
    commonFailure: 'The engineer leaves after configuration and skips final customer-facing validation.',
    successEvent: 'Final validation passed. Install ready for customer handoff.',
    unlocks: [],
    dependsOn: ['fusion-provision', 'file-smb', 'activecluster', 'activedr', 'async-replication'],
    healthEffects: { overall: 'healthy' }
  }
];

export function getStep(id: string) {
  return steps.find(s => s.id === id);
}

export function getPhaseForStep(stepId: string) {
  const step = getStep(stepId);
  return step?.phase ?? 'preinstall';
}
