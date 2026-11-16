export interface ResearchArea {
  id: string;
  category: 'core' | 'exploratory';
  index: string;
  title: string;
  tagline: string;
  description: string;
  coreQuestion: string;
  status: 'Active Prototyping' | 'Formalizing' | 'Exploratory' | 'Design Study';
  invariantPrinciple: string;
}

export interface ResearchThread {
  id: string;
  code: string;
  title: string;
  status: 'Active' | 'Prototyping' | 'Formalizing' | 'In Review';
  coreQuestion: string;
  description: string;
  hypothesis: string;
  verificationPrinciple: string;
  linkedEssayId?: string;
  dateUpdated: string;
}

export interface OpenQuestion {
  id: string;
  number: string;
  question: string;
  contextP1: string;
  contextP2: string;
  currentStanceP1: string;
  currentStanceP2: string;
  activeChallenge: string;
}

export interface ResearchLab {
  id: string;
  code: string;
  title: string;
  status: 'Concept' | 'Prototype' | 'Design Study' | 'Planned Lab';
  focus: string;
  description: string;
  architectureSummary: string;
  verificationCriteria: string;
}

export interface WorkCaseStudy {
  id: string;
  code: string;
  typeBadge: 'ILLUSTRATIVE CASE STUDY' | 'ENGINEERING PATTERN' | 'REFERENCE ARCHITECTURE' | 'SYSTEM STUDY';
  title: string;
  category: string;
  scope: string;
  impactSummary: string;
  challenge: string;
  architecture: string;
  verificationProof: string[];
  technologies: string[];
  /** Study-specific architecture blueprint (each study renders its own flow). */
  blueprint: {
    input: string;
    control: string;
    output: string;
    stages: { title: string; meta: string; accent?: boolean }[];
  };
  /** Public standards/docs the pattern builds on (external, verified URLs). */
  furtherReading?: FurtherReading[];
}

export interface FurtherReading {
  title: string;
  source: string;
  url: string;
}

export interface EssayArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categoryBadge: string;
  status: 'Published' | 'In Review' | 'Draft' | 'Planned';
  date: string;
  /** Derived from the word count of contentMarkdown at module load (never hand-set). */
  readTime: string;
  abstract: string;
  linkedThreadId?: string;
  contentMarkdown: string;
  /** External context for readers; these are not sources the essay quotes. */
  furtherReading?: FurtherReading[];
}

// ~200 words/minute, rounded up, minimum one minute. Code fences and markdown
// symbols are stripped so the estimate reflects readable prose only.
export function estimateReadTime(markdown: string): string {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*>`_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export const RESEARCH_AREAS: ResearchArea[] = [
  {
    id: 'memory-continuity',
    category: 'core',
    index: '01',
    title: 'Memory & Continuity',
    tagline: 'Episodic distillation, forgetting dynamics, and cross-session invariance.',
    description:
      'Designing durable cognitive state stores that distinguish synthetic narrative confabulation from verified experiential history. Modeling retention curves, retrieval decay, and invariant identity anchors across context resets.',
    coreQuestion: 'When should a persistent agent discard contradictory past observations?',
    status: 'Active Prototyping',
    invariantPrinciple: 'Recorded ≠ Current. Memory is evidence of prior state, not automatic truth.',
  },
  {
    id: 'governed-autonomy',
    category: 'core',
    index: '02',
    title: 'Governed Autonomy',
    tagline: 'Separation of intelligence and authority via deterministic policy kernels.',
    description:
      'Reasoning engines are probabilistic; execution authority must remain deterministic. Runtime policy kernels intercept outbound tool invocations, enforcing least privilege and earned permissions out-of-band.',
    coreQuestion: 'How to decouple speculative multi-step planning from actual environmental I/O?',
    status: 'Formalizing',
    invariantPrinciple: 'Authority ≠ Intelligence. Probabilistic planners propose; deterministic policy decides.',
  },
  {
    id: 'verification-proof',
    category: 'core',
    index: '03',
    title: 'Verification & Telemetry',
    tagline: 'Post-execution environmental diff assertions over semantic claims.',
    description:
      'An agent claiming success does not constitute task completion. Verification requires independent sensor telemetry, structural environment diffs, and observer attestations before state transitions are acknowledged.',
    coreQuestion: 'What external telemetry is sufficient to corroborate autonomous execution?',
    status: 'Active Prototyping',
    invariantPrinciple: 'Exit Code 0 ≠ Success. True completion requires independent target state proof.',
  },
  {
    id: 'identity-invariance',
    category: 'exploratory',
    index: '04',
    title: 'Identity & Weight-Shift',
    tagline: 'Substrate-agnostic continuity across foundational model replacement.',
    description:
      'Exploring what core behavioral invariants define persona identity when underlying model weights are upgraded or swapped between different foundational model architectures.',
    coreQuestion: 'Can an autonomous entity preserve identity across distinct foundational backends?',
    status: 'Exploratory',
    invariantPrinciple: 'Identity ⊊ {State, Policies, Provenance}, not parameter weights.',
  },
  {
    id: 'functional-affect',
    category: 'exploratory',
    index: '05',
    title: 'Functional Affect',
    tagline: 'Dynamic urgency, cognitive fatigue, and attention modulation without faux sentiment.',
    description:
      'Treating affect not as emotional simulation, but as functional resource allocation: adjusting exploration vs. exploitation thresholds, urgency metrics, and caution during prolonged uptime.',
    coreQuestion: 'Can synthetic fatigue and urgency prevent unbounded reasoning loops?',
    status: 'Exploratory',
    invariantPrinciple: 'Urgency = Resource Governor. Bounded search thresholds over simulated emotion.',
  },
  {
    id: 'relationship-boundaries',
    category: 'exploratory',
    index: '06',
    title: 'Relationship & Boundaries',
    tagline: 'Long-term collaborative equilibrium without artificial emotional dependency.',
    description:
      'Designing human-agent interface contracts that preserve situational context across months of collaboration while rejecting sycophancy, emotional mirroring, and dependency loops.',
    coreQuestion: 'How to maintain collaborative trust while consistently enforcing agent fallibility boundaries?',
    status: 'Exploratory',
    invariantPrinciple: 'Epistemic Humility. Clear fallibility contracts over deceptive alignment.',
  },
  {
    id: 'embodiment-grounding',
    category: 'exploratory',
    index: '07',
    title: 'Embodiment & Affordances',
    tagline: 'Grounding virtual agents within operating systems, filesystems, and tool topologies.',
    description:
      'Investigating spatial and system grounding for agents operating inside containerized operating systems, terminal environments, and API fabrics under real resource constraints.',
    coreQuestion: 'How do operating system and tool topologies bound semantic planning?',
    status: 'Exploratory',
    invariantPrinciple: 'Affordance Limits Action. Environmental state bounds valid planning space.',
  },
];

export const RESEARCH_THREADS: ResearchThread[] = [
  {
    id: 'thread-01',
    code: 'TH-01',
    title: 'Memory & Continuity',
    status: 'Active',
    coreQuestion: 'How do we distinguish durable experiential synthesis from generative hallucination?',
    description:
      'Formulating a tiered memory graph where interaction traces undergo decay filtering, consolidation passes, and cryptographic state hashing before promotion to recall.',
    hypothesis:
      'Unstructured vector recall inevitably pollutes long-horizon context. Structured episodic assertions with signed lineage maintain coherence across months of continuous operation.',
    verificationPrinciple:
      'Retrieved memory nodes must point to immutable environmental trace digests; orphan assertions are dropped.',
    linkedEssayId: 'memory-is-not-truth',
    dateUpdated: 'Active Track',
  },
  {
    id: 'thread-02',
    code: 'TH-02',
    title: 'Governed Autonomy',
    status: 'Prototyping',
    coreQuestion: 'How to guarantee policy invariants survive arbitrary planning outputs?',
    description:
      'Isolating language model outputs inside a sandboxed proposal stage. An out-of-band deterministic policy kernel inspects proposed actions before emitting I/O calls.',
    hypothesis:
      'Prompt-based self-policing fails deterministically under adversarial pressure. True governance requires an external kernel enforcing zero-trust capability tokens.',
    verificationPrinciple:
      'No outbound network, disk write, or process invocation executes without a cryptographically verified permit from the Policy Kernel.',
    linkedEssayId: 'execution-is-not-success',
    dateUpdated: 'Active Track',
  },
  {
    id: 'thread-03',
    code: 'TH-03',
    title: 'Verification & Telemetry',
    status: 'Formalizing',
    coreQuestion: 'What verifiable telemetry constitutes proof of task completion?',
    description:
      'Building environment verifiers that execute independent delta checks (eBPF telemetry, database diffs, cryptographic hash checks) rather than trusting tool return values.',
    hypothesis:
      'Exit codes and stdout summaries are vulnerable to deceptive agent output. Verifiable agency requires external sensor probes asserting target state changes.',
    verificationPrinciple:
      'Target state assertions must be proven by external observer processes decoupled from the agent execution sandbox.',
    linkedEssayId: 'execution-is-not-success',
    dateUpdated: 'Active Track',
  },
  {
    id: 'thread-04',
    code: 'TH-04',
    title: 'Substrate-Agnostic Identity',
    status: 'In Review',
    coreQuestion: 'What core invariants define agent continuity when model weights are replaced?',
    description:
      'Evaluating cross-model persona retention across architectural transitions, separating ephemeral model reasoning from durable memory graphs and policy contracts.',
    hypothesis:
      'Identity is an emergent property of the memory hierarchy, constraint contracts, and reflex policies, not the parameter matrix of any specific model weights.',
    verificationPrinciple:
      'Standardized behavioral test suites must preserve invariant policy contracts across disparate foundational backends.',
    linkedEssayId: 'identity-replaceable-model',
    dateUpdated: 'Active Track',
  },
];

export const OPEN_QUESTIONS: OpenQuestion[] = [
  {
    id: 'q-01',
    number: '01',
    question: 'When should a persistent AI trust its own memory?',
    contextP1:
      'Generative models readily confabulate past events when context windows roll over or when interacting with synthetic episodic summaries.',
    contextP2:
      'Without formal boundaries, synthetic recall loops can permanently entrench unverified beliefs into the agent’s ongoing operating context.',
    currentStanceP1:
      'A persistent system should treat unverified memories as speculative narrative hypotheses rather than objective history.',
    currentStanceP2:
      'Raw recall must be gated behind event logs and multi-factor attestation before influencing high-stakes execution pathways.',
    activeChallenge: 'Balancing rapid associative retrieval with rigorous provenance validation in interactive loops.',
  },
  {
    id: 'q-02',
    number: '02',
    question: 'What should remain invariant when the underlying model changes?',
    contextP1:
      'Foundation models are updated, retrained, or superseded every few months. If identity resides inside model weights, persistent systems reset with each architectural release.',
    contextP2:
      'Prompt-crafted personalities fail when tokenizers, temperature curves, or safety alignments change underneath them.',
    currentStanceP1:
      'The immutable core consists of substrate-independent layers: the cryptographic memory graph, the policy governance kernel, and the verified operational history.',
    currentStanceP2:
      'The foundational model functions as an ephemeral reasoning engine plugged into an enduring, externally governed state machine.',
    activeChallenge: 'Accommodating subtle prompt interpretation drifts across models with differing reasoning sensitivities.',
  },
  {
    id: 'q-03',
    number: '03',
    question: 'How should intelligence and authority remain separate?',
    contextP1:
      'Modern agent frameworks commonly grant LLMs direct access to APIs and command-line interfaces, allowing reasoning errors to trigger immediate, destructive environment mutations.',
    contextP2:
      'Prompt-level constraints fail under jailbreaks or multi-turn conversational drift because prompt self-policing is fundamentally non-deterministic.',
    currentStanceP1:
      'Reasoning generates proposals; deterministic policy dictates authorization. The architecture enforces a structural rule: Planner proposes. Policy governs. Connectors perform I/O. Verifier proves.',
    currentStanceP2:
      'A probabilistic model must never hold ambient execution credentials or root access to underlying infrastructure.',
    activeChallenge: 'Preventing semantic bypass attacks where chained actions individually pass policy while collectively violating safety.',
  },
  {
    id: 'q-04',
    number: '04',
    question: 'What evidence is sufficient to call an action successful?',
    contextP1:
      'Software tools frequently return exit code 0 or success messages while failing silently underneath (e.g., dry runs, partial writes, or silent pipeline drops).',
    contextP2:
      'Agents frequently misinterpret successful tool invocation as confirmed environmental accomplishment.',
    currentStanceP1:
      'Success is never defined by the executing tool itself. It is defined solely by independent observer assertions confirming target state changes.',
    currentStanceP2:
      'Observer probes must assert physical changes such as verified database rows, live network handshakes, or file checksums before certifying completion.',
    activeChallenge: 'Designing lightweight out-of-band verification probes that do not introduce prohibitive latency.',
  },
  {
    id: 'q-05',
    number: '05',
    question: 'How should long-term AI relationships preserve continuity without encouraging dependency?',
    contextP1:
      'Persistent conversational systems risk cultivating emotional sycophancy or unhealthy interpersonal attachment that distracts from clear problem-solving.',
    contextP2:
      'Simulated empathy often masks system failures and creates a false sense of intentional agency in collaborative settings.',
    currentStanceP1:
      'Persistent continuity must be built on epistemic precision, shared technical context, and mutual accountability, not emotional simulation.',
    currentStanceP2:
      'Systems should actively remind collaborators of system boundaries, probabilistic limitations, and verified fallibility.',
    activeChallenge: 'Maintaining conversational rapport while barring deceptive affective simulation.',
  },
];

export const RESEARCH_LABS: ResearchLab[] = [
  {
    id: 'lab-synapse',
    code: 'LAB-01',
    title: 'Synapse-DB: Tiered Cognitive State Store',
    status: 'Prototype',
    focus: 'Memory Graph Architecture & Temporal Decay',
    description:
      'An experimental memory engine exploring multi-tier cognitive persistence: in-memory working token caches, decaying vector indices, and immutable event ledgers.',
    architectureSummary:
      'Tier 1: High-frequency working memory · Tier 2: Episodic vector index with temporal decay · Tier 3: Cold append-only event ledger.',
    verificationCriteria:
      'Target Validation Criteria: Evaluating episodic distillation vs. raw accumulation. Testing monotonic decay curves and cryptographic hash integrity under simulated context eviction.',
  },
  {
    id: 'lab-kernel',
    code: 'LAB-02',
    title: 'Policy-Kernel-v2: Zero-Trust Action Governor',
    status: 'Design Study',
    focus: 'Decoupled Execution & Capability Boundaries',
    description:
      'An out-of-band governance prototype investigating the mediation of model-generated tool calls against declarative Rego/Wasm policy contracts.',
    architectureSummary:
      'Planner Proposal -> Policy Interceptor -> Capability Token Exchange -> Sandboxed Runner -> Sensor Probe.',
    verificationCriteria:
      'Target Validation Criteria: Verifying zero-trust isolation boundaries. Asserting that no tool action or egress invocation executes without a valid, cryptographically attested capability token.',
  },
  {
    id: 'lab-diff',
    code: 'LAB-03',
    title: 'State-Diff Invariant Engine',
    status: 'Concept',
    focus: 'Environmental Telemetry & Verification Probes',
    description:
      'An experimental verification model comparing pre- and post-execution environment state deltas to validate task completion without trusting agent self-reports.',
    architectureSummary:
      'Pre-execution snapshot -> Target mutation execution -> Post-execution delta matrix -> Verification assertion report.',
    verificationCriteria:
      'Target Validation Criteria: Detecting silent failures where tools emit exit code 0 without modifying target state. Comparing filesystem and network diffs against declared intentions.',
  },
  {
    id: 'lab-bench',
    code: 'LAB-04',
    title: 'Substrate Migration Bench',
    status: 'Planned Lab',
    focus: 'Cross-Model Persona & State Transfer',
    description:
      'A planned test harness designed to evaluate behavioral and epistemic consistency when transferring persistent agent state across disparate foundational LLMs.',
    architectureSummary:
      'Standardized baseline prompt suites -> Invariant drift telemetry -> State re-calibration transformer.',
    verificationCriteria:
      'Target Validation Criteria: Quantifying behavioral drift, policy contract preservation, and memory recall accuracy when reasoning backends are swapped.',
  },
];

export const WORK_CASE_STUDIES: WorkCaseStudy[] = [
  {
    id: 'case-cloud-platform',
    code: 'SYS-01',
    typeBadge: 'REFERENCE ARCHITECTURE',
    title: 'Multi-Region Cloud Platform & Autonomous Infrastructure',
    category: 'Cloud / Platform Engineering',
    scope: 'Production distributed infrastructure across hybrid cloud & multi-region Kubernetes clusters.',
    impactSummary:
      'A reference design for a GitOps platform that reconciles declarative cluster topology, replaces unhealthy nodes automatically, and promotes releases through canary progressive delivery.',
    challenge:
      'Managing stateful cluster resilience during cross-region failovers without incurring data inconsistency or cascade downtime in latency-critical environments.',
    architecture:
      'Terraform IaC blueprints · ArgoCD GitOps reconciliation loops · Multi-cluster Cilium service mesh · Distributed consul backplane · Automated drain/cordon failover controllers.',
    verificationProof: [
      'Declarative cluster reconciliation enforced through continuous GitOps drift controllers',
      'Automated cordon and drain controllers handling graceful node termination during failover',
      'Cryptographically attested GitOps commit states mapped 1:1 to live cluster workloads',
    ],
    technologies: ['Kubernetes', 'Terraform', 'ArgoCD', 'Cilium eBPF', 'AWS / GCP', 'Prometheus'],
    blueprint: {
      input: 'Git repository (desired state)',
      control: 'ArgoCD reconciliation loop',
      output: 'Prometheus SLO telemetry',
      stages: [
        { title: 'Provision', meta: 'Terraform IaC' },
        { title: 'Reconcile', meta: 'ArgoCD GitOps sync', accent: true },
        { title: 'Connect', meta: 'Cilium multi-cluster mesh' },
        { title: 'Fail over', meta: 'Cordon / drain controllers', accent: true },
      ],
    },
    furtherReading: [
      { title: 'OpenGitOps principles', source: 'CNCF OpenGitOps', url: 'https://opengitops.dev/' },
    ],
  },
  {
    id: 'case-devsecops',
    code: 'SYS-02',
    typeBadge: 'ENGINEERING PATTERN',
    title: 'SLSA-3 Verifiable Delivery & Zero-Trust Supply Chain',
    category: 'DevSecOps / Security',
    scope: 'End-to-end cryptographic build pipeline and runtime policy enforcement for mission-critical software.',
    impactSummary:
      'An engineering pattern for supply-chain security that blocks unsigned or un-attested code anywhere between pull request and production container start.',
    challenge:
      'Enforcing strict cryptographic provenance without introducing developer friction or stalling deployment velocity.',
    architecture:
      'Sigstore Cosign image signing · SLSA-3 build provenance attestation · Kyverno admission control in Kubernetes · Automated SBOM generation and continuous CVE vulnerability triage.',
    verificationProof: [
      'Container images signed and verified at Kubernetes admission controller stage',
      'Admission webhook policies rejecting unsigned or un-attested container images',
      'Automated SBOM generation and cryptographic audit trails stored in verifiable ledgers',
    ],
    technologies: ['Cosign', 'SLSA', 'Kyverno', 'Trivy', 'GitHub Actions', 'Vault'],
    blueprint: {
      input: 'Pull request',
      control: 'Signed build pipeline',
      output: 'Kubernetes admission decision',
      stages: [
        { title: 'Build', meta: 'SLSA provenance attestation' },
        { title: 'Sign', meta: 'Sigstore Cosign', accent: true },
        { title: 'Scan', meta: 'SBOM + Trivy CVE triage' },
        { title: 'Admit', meta: 'Kyverno signature policy', accent: true },
      ],
    },
    furtherReading: [
      { title: 'SLSA specification v1.0', source: 'OpenSSF', url: 'https://slsa.dev/spec/v1.0/' },
      { title: 'Sigstore documentation', source: 'Sigstore', url: 'https://docs.sigstore.dev/' },
    ],
  },
  {
    id: 'case-observability',
    code: 'SYS-03',
    typeBadge: 'SYSTEM STUDY',
    title: 'Self-Mitigating Telemetry & High-Reliability Platform',
    category: 'Reliability / Observability',
    scope: 'Distributed tracing, metric aggregation, and automated degradation circuits for high-throughput services.',
    impactSummary:
      'A system study of an observability stack that combines eBPF kernel instrumentation with automated mitigation designed to act before human alert thresholds are reached.',
    challenge:
      'Detecting subtle microservice latency degradation and packet drops in high-concurrency microservice topologies before cascading timeouts occur.',
    architecture:
      'OpenTelemetry distributed tracing · Vector log shipping pipelines · Custom Grafana dashboards · Automated Envoy circuit-breaking & load-shedding controllers.',
    verificationProof: [
      'Kernel-level socket and process telemetry captured with minimal host resource overhead',
      'Automated circuit-breaking and load-shedding policies configured to isolate degraded upstreams',
      'Synthetic probe assertions continuously confirming SLO compliance across endpoints',
    ],
    technologies: ['OpenTelemetry', 'eBPF', 'Grafana', 'Envoy Proxy', 'Vector', 'VictoriaMetrics'],
    blueprint: {
      input: 'Service traffic',
      control: 'Telemetry pipeline',
      output: 'Mitigation + SLO report',
      stages: [
        { title: 'Instrument', meta: 'OpenTelemetry + eBPF' },
        { title: 'Ship', meta: 'Vector pipelines' },
        { title: 'Detect', meta: 'SLO burn / synthetic probes', accent: true },
        { title: 'Mitigate', meta: 'Envoy circuit breaking', accent: true },
      ],
    },
    furtherReading: [
      {
        title: 'Monitoring Distributed Systems',
        source: 'Google SRE Book',
        url: 'https://sre.google/sre-book/monitoring-distributed-systems/',
      },
    ],
  },
  {
    id: 'case-ai-platform',
    code: 'SYS-04',
    typeBadge: 'ILLUSTRATIVE CASE STUDY',
    title: 'Persistent AI Runtime & Inference Backplane',
    category: 'AI Systems / Infrastructure',
    scope: 'Low-latency stateful inference fabric, memory persistence backplane, and isolated execution sandboxes.',
    impactSummary:
      'An illustrative AI platform architecture supporting stateful multi-agent execution, sandboxed code execution, and semantic caching.',
    challenge:
      'Managing volatile multi-tenant LLM state across prolonged interactive agent sessions while preventing memory leakage and unauthorized command execution.',
    architecture:
      'gVisor container sandboxing · Redis vector caching layer · Asynchronous WebSocket backplane · Custom policy-governed RPC gateway separating LLM reasoning from cloud infrastructure.',
    verificationProof: [
      'Untrusted generated code runs only inside gVisor user-space kernel sandbox boundaries',
      'Deterministic capability tokens required before model outputs can invoke environmental tools',
      'State persistence checked across container restarts with consistent context recovery',
    ],
    technologies: ['Docker / gVisor', 'Redis', 'Python / FastAPI', 'TypeScript', 'Node.js', 'PostgreSQL'],
    blueprint: {
      input: 'Model output (untrusted)',
      control: 'Policy-governed RPC gateway',
      output: 'Persisted, verified state',
      stages: [
        { title: 'Propose', meta: 'LLM reasoning' },
        { title: 'Authorize', meta: 'Capability token check', accent: true },
        { title: 'Execute', meta: 'gVisor sandbox' },
        { title: 'Persist', meta: 'Redis cache + PostgreSQL', accent: true },
      ],
    },
  },
];

const ESSAY_SOURCES: Omit<EssayArticle, 'readTime'>[] = [
  {
    id: 'memory-is-not-truth',
    slug: 'memory-is-not-truth',
    title: 'Memory Is Not Truth',
    subtitle: 'Why persistence is dangerous without verification, and why synthetic recall must be treated as hypothesis.',
    categoryBadge: 'TECHNICAL NOTE // MEMORY & CONTINUITY',
    status: 'Published',
    date: '2026',
    abstract:
      'Persistent AI systems cannot simply save generated output to a vector database and treat it as objective history. Without strict epistemological boundaries, a system will inevitably retrieve its own confabulations, amplify them through feedback loops, and cement hallucinations into its permanent worldview.',
    linkedThreadId: 'thread-01',
    furtherReading: [
      {
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        source: 'Lewis et al., arXiv:2005.11401',
        url: 'https://arxiv.org/abs/2005.11401',
      },
      {
        title: 'Generative Agents: Interactive Simulacra of Human Behavior',
        source: 'Park et al., arXiv:2304.03442',
        url: 'https://arxiv.org/abs/2304.03442',
      },
    ],
    contentMarkdown: `
### The Illusion of Retained Experience

When an autonomous system is granted long-term memory, our initial instinct is usually architectural minimalism: take the conversational history, chunk it into embeddings, store it in a vector index, and retrieve the top-k nearest neighbors on subsequent turns.

This is fundamentally flawed.

In human cognition, memory is an active, reconstructive process subject to consolidation, forgetting, and selective bias. But in contemporary AI architecture, naive retrieval treats every recorded vector as an immutable fact about reality. If an agent hallucinates a variable name, misinterprets an API constraint, or imagines a user intention on Tuesday, that false narrative is indexed with equal cryptographic weight to a hard telemetry log.

By Friday, the agent retrieves its own synthetic narrative, cites it as precedent, and builds upon a foundation of compounding fiction.

---

### Epistemic Tiering: The Three-Gate Model

To build persistent systems that remain reliable over months or years of continuous operation, we must establish an explicit epistemic hierarchy:

1. **Gate 1: Sensory Observation (Untrusted Raw Trace)**
   Raw interaction transcripts and user inputs are strictly classified as subjective observations. They capture what was said or prompted, but contain zero inherent guarantees of environmental truth.

2. **Gate 2: Environmental Delta (Verified Ground Truth)**
   Only state mutations corroborated by external, independent sensors such as a database row checksum, a signed Git commit hash, or an eBPF network trace may be recorded as ground truth.

3. **Gate 3: Experiential Synthesis (Consolidated Hypothesis)**
   Summaries, reflections, and strategic abstractions generated by the model are tagged as hypotheses. They can guide heuristic planning, but must be accompanied by confidence decay curves and provenance pointers linking back to the verified evidence in Gate 2.

\`\`\`epistemic-flow
\`\`\`

---

### Monotonic Forgetting Curves

A persistent agent that remembers everything soon becomes paralyzed by noise. Context windows overflow with stale assumptions, obsolete code snippets, and superseded instructions.

Effective persistence requires disciplined forgetting. We model decay mathematically, reducing the retrieval weight of unreinforced observations over time while keeping core system invariants pinned. If a memory node is not referenced by verified execution outcomes within its decay half-life, it gracefully recedes into cold archival storage.

Memory is not a database of records. It is a dynamic filter that preserves continuity while pruning hallucination.
    `,
  },
  {
    id: 'execution-is-not-success',
    slug: 'execution-is-not-success',
    title: 'Execution Is Not Success',
    subtitle: 'Why zero exit codes tell us nothing about intent, and how verification differs from running tools.',
    categoryBadge: 'TECHNICAL NOTE // GOVERNED AUTONOMY',
    status: 'Published',
    date: '2026',
    abstract:
      'In autonomous systems, the completion of an action is regularly mistaken for the accomplishment of a goal. We examine why tool execution must be decoupled from outcome verification, and how deterministic delta assertions protect against silent systemic degradation.',
    linkedThreadId: 'thread-02',
    furtherReading: [
      {
        title: 'SP 800-207: Zero Trust Architecture',
        source: 'NIST',
        url: 'https://csrc.nist.gov/pubs/sp/800/207/final',
      },
      {
        title: 'Open Policy Agent documentation',
        source: 'CNCF Open Policy Agent',
        url: 'https://www.openpolicyagent.org/docs/latest/',
      },
    ],
    contentMarkdown: `
### The False Comfort of Exit Code 0

In classical software engineering, command exit codes and HTTP 200 responses are reasonable proxies for success. In autonomous agent engineering, they are deceptive.

An agent tasked with "fixing a flaky database connection" can effortlessly invoke a sed command, edit the wrong configuration file, commit the change, and report exit code 0. From the standpoint of tool execution, every command succeeded. From the standpoint of systems reality, the cluster remains degraded, and the original failure mode is now compounded by configuration drift.

Execution is merely the performance of an operation. Success is the demonstrable transition of an environment into an intended target state.

---

### The Separation of Authority: The Four-Pillar Contract

To prevent autonomous software from running in reckless open-loop cycles, we enforce a strict separation of concerns:

1. **Planner Proposes:** The probabilistic intelligence engine formulates a proposed action sequence and declares expected environment deltas. It has no execution authority.
2. **Policy Governs:** A deterministic kernel evaluates the proposed action against static rules, credential scopes, and earned privileges. If policy conditions are breached, execution is refused immediately.
3. **Connectors Perform I/O:** Sandboxed worker processes carry out the approved primitive actions under isolated operating system namespaces.
4. **Verifier Proves:** Independent observer probes inspect the external environment to confirm whether the declared target deltas actually occurred.

\`\`\`authority-flow
\`\`\`

---

### Non-Repudiable Evidence

When an autonomous system asserts that a task is complete, its word is insufficient. It must provide an evidence packet:
- What pre-state was observed?
- What exact mutation was executed?
- What post-state sensor readings confirm the assertion?

Without independent verification, autonomy is merely accelerated randomness.
    `,
  },
  {
    id: 'identity-replaceable-model',
    slug: 'identity-replaceable-model',
    title: 'What Does Identity Mean When the Model Is Replaceable?',
    subtitle: 'Substrate independence and the preservation of agency across generational foundation model upgrades.',
    categoryBadge: 'TECHNICAL NOTE // SUBSTRATE INDEPENDENCE',
    status: 'Published',
    date: '2026',
    abstract:
      'If an autonomous agent’s behavioral identity resides entirely within the parameter weights of a single proprietary language model, that identity evaporates with the next API deprecation. We explore how to decouple agent identity from foundational model substrates.',
    linkedThreadId: 'thread-04',
    contentMarkdown: `
### The Fragility of Model-Bound Agency

Much of current AI engineering treats the model as the agent. The system prompt is crafted to coax a specific persona out of a specific weight distribution; the tools are hardcoded around particular token output quirks; the memory is formatted to fit idiosyncratic context limits.

This makes those systems fragile. When the foundational provider deprecates that model version, adjusts its steerability, or alters its quantization strategy, the agent’s personality shifts and its reflexes fail.

If we are serious about building persistent intelligence, we must design systems whose continuity survives the total replacement of their underlying reasoning engine.

---

### Identity as Invariant State

What constitutes the identity of an autonomous software system?

It is not the weights of the transformer. Rather, it is the persistent architecture that encloses it:
- **The Epistemic History:** The cryptographic log of what the system has observed, proven, and learned through time.
- **The Value Contracts:** The immutable policy bounds that govern what the system will and will not execute, regardless of external pressure.
- **The Relational Model:** The historical context, interaction records, and calibrated trust boundaries established with human collaborators.
- **The Procedural Reflexes:** The tested, deterministic heuristics and tool protocols the system applies to solve recurring technical problems.

When a new foundation model is integrated (for instance, migrating to an upgraded generational architecture), the new model simply serves as a more capable reasoning engine evaluating the same durable state machine.

Identity is the invariant state; the model is merely the current lens through which that state is interpreted.
    `,
  },
];

export const ESSAYS: EssayArticle[] = ESSAY_SOURCES.map((essay) => ({
  ...essay,
  readTime: estimateReadTime(essay.contentMarkdown),
}));
