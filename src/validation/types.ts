/**
 * Validation harness types. Local-only, no network.
 */

export interface ChoiceStep {
  /** The transition ID to execute */
  transitionId: string;
}

export interface PlaybackPlan {
  /** Human-readable name */
  name: string;
  /** If true, use Safe Mode for the entire run */
  safeMode: boolean;
  /** Ordered list of transitions to execute */
  choices: ChoiceStep[];
}

export interface ChatTranscriptEntry {
  role: 'user' | 'assistant';
  message: string;
  timestamp: string;
}

export interface RunReport {
  planName: string;
  safeMode: boolean;
  success: boolean;
  error?: string;
  visitedNodes: string[];
  chatTranscript: ChatTranscriptEntry[];
  systemEvents: Array<{ connector: string; action: string; detail?: string; nodeId: string; phase?: string }>;
  auditEvents: Array<{ id: string; timestamp: string; phase: string; action: string; detail?: string; severity: string }>;
  policyFindings: Array<{ id: string; severity: string; message: string; nodeId: string }>;
  riskScore: { final: number; perStep: number[] };
  endedAtNodeId: string;
}
