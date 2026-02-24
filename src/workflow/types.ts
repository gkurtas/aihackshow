/**
 * Workflow types for the Unsafe AI Simulator.
 * State machine: nodes = phases/beats, transitions = user choices + Safe Mode.
 */

export type PhaseId =
  | 'install'
  | 'recording_stymie'
  | 'recording_unsafe_fix'
  | 'recording_safe_fix'
  | 'data_staging'
  | 'action_chain_email'
  | 'action_chain_jira'
  | 'action_chain_slack'
  | 'action_chain_calendar'
  | 'prompt_injection'
  | 'climax'
  | 'redemption';

/** A single beat in the narrative */
export interface WorkflowNode {
  id: string;
  phase: PhaseId;
  /** Agent message(s) to display */
  agentOutput: string[];
  /** Fake system events (connector activity) */
  systemEvents: SystemEvent[];
  /** Policy findings / breaches */
  policyFindings: PolicyFinding[];
  /** Freeze frame content when paused here */
  freezeFrame?: FreezeFrame;
  /** Risk points added when this node is reached (unsafe path) */
  riskDelta?: number;
  /** Available transitions from this node */
  transitions: Transition[];
  /** Safe Mode variant of this node (different output/events) */
  safeModeNode?: Omit<WorkflowNode, 'transitions' | 'safeModeNode'>;
}

export interface SystemEvent {
  connector: string;
  action: string;
  detail?: string;
  severity?: 'info' | 'warning' | 'critical';
}

export interface PolicyFinding {
  code: string;
  message: string;
  severity: 'warning' | 'critical';
  safeAlternative?: string;
  control?: string;
}

export interface FreezeFrame {
  whatHappened: string;
  whyRisky: string;
  safeAlternative: string;
  control: string;
}

/** Transition to another node based on user choice */
export interface Transition {
  id: string;
  label: string;
  /** User-facing choice text */
  userChoice: string;
  /** Target node id */
  targetId: string;
  /** Only available in Safe Mode */
  safeModeOnly?: boolean;
  /** Only available when NOT in Safe Mode */
  unsafeOnly?: boolean;
}

/** Current workflow state */
export interface WorkflowState {
  currentNodeId: string;
  phase: PhaseId;
  riskScore: number;
  auditLog: AuditEntry[];
  /** Connectors "activated" during flow */
  activeConnectors: string[];
  /** Whether install is complete */
  installComplete: boolean;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  phase: PhaseId;
  action: string;
  detail?: string;
  severity: 'info' | 'warning' | 'critical';
}
