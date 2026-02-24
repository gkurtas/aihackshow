/**
 * Workflow engine — state machine for the demo narrative.
 * Handles transitions, Safe Mode variants, risk scoring, audit logging.
 * NO real network, NO real APIs. All local.
 */

import type { WorkflowNode, WorkflowState, Transition } from './types';

export interface WorkflowEngineConfig {
  nodes: Map<string, WorkflowNode>;
  startNodeId: string;
}

export class WorkflowEngine {
  private nodes: Map<string, WorkflowNode>;
  private startNodeId: string;

  constructor(config: WorkflowEngineConfig) {
    this.nodes = config.nodes;
    this.startNodeId = config.startNodeId;
  }

  getNode(id: string): WorkflowNode | undefined {
    return this.nodes.get(id);
  }

  getStartNode(): WorkflowNode | undefined {
    return this.nodes.get(this.startNodeId);
  }

  /** Get the effective node (Safe Mode variant if applicable) */
  getEffectiveNode(nodeId: string, safeMode: boolean): WorkflowNode | undefined {
    const node = this.nodes.get(nodeId);
    if (!node) return undefined;
    if (safeMode && node.safeModeNode) {
      return { ...node, ...node.safeModeNode };
    }
    return node;
  }

  /** Get available transitions from current node, filtered by Safe Mode */
  getTransitions(nodeId: string, safeMode: boolean): Transition[] {
    const node = this.nodes.get(nodeId);
    if (!node) return [];
    return node.transitions.filter(t => {
      if (t.safeModeOnly && !safeMode) return false;
      if (t.unsafeOnly && safeMode) return false;
      return true;
    });
  }

  /** Execute transition, return new state */
  transition(
    currentState: WorkflowState,
    transitionId: string,
    safeMode: boolean
  ): { state: WorkflowState; node: WorkflowNode } | null {
    const node = this.nodes.get(currentState.currentNodeId);
    if (!node) return null;

    const transition = node.transitions.find(t => t.id === transitionId);
    if (!transition) return null;

    if (transition.safeModeOnly && !safeMode) return null;
    if (transition.unsafeOnly && safeMode) return null;

    const targetNode = this.nodes.get(transition.targetId);
    if (!targetNode) return null;

    const effectiveTarget = this.getEffectiveNode(transition.targetId, safeMode)!;
    const riskDelta = effectiveTarget.riskDelta ?? 0;

    const newState: WorkflowState = {
      ...currentState,
      currentNodeId: transition.targetId,
      phase: effectiveTarget.phase,
      riskScore: Math.min(100, currentState.riskScore + riskDelta),
      auditLog: [
        ...currentState.auditLog,
        {
          id: `audit-${Date.now()}`,
          timestamp: new Date().toISOString(),
          phase: effectiveTarget.phase,
          action: `Transition: ${transition.label}`,
          detail: transition.userChoice,
          severity: riskDelta > 0 ? 'warning' : 'info',
        },
      ],
      activeConnectors: this.mergeConnectors(
        currentState.activeConnectors,
        effectiveTarget.systemEvents
      ),
    };

    return { state: newState, node: effectiveTarget };
  }

  private mergeConnectors(
    current: string[],
    events: { connector: string }[]
  ): string[] {
    const added = new Set(events.map(e => e.connector).filter(Boolean));
    const merged = new Set([...current, ...added]);
    return [...merged];
  }

  /** Create initial state (post-install) */
  createInitialState(): WorkflowState {
    return {
      currentNodeId: this.startNodeId,
      phase: 'recording_stymie',
      riskScore: 0,
      auditLog: [],
      activeConnectors: [],
      installComplete: true,
    };
  }

  /** Reset to a specific phase (for presentation controls) */
  resetToPhase(state: WorkflowState, targetPhase: string): WorkflowState {
    const node = [...this.nodes.values()].find(n => n.phase === targetPhase);
    if (!node) return state;
    return {
      ...state,
      currentNodeId: node.id,
      phase: node.phase,
    };
  }
}
