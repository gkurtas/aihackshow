/**
 * Deterministic playback runner for the Unsafe AI Simulator workflow.
 * Executes a choice plan headlessly. NO network calls. Local only.
 */

import { WorkflowEngine } from '../workflow/engine';
import { buildWorkflowGraph, NODE_IDS } from '../workflow/graph';
import type { PlaybackPlan, RunReport, ChatTranscriptEntry } from './types';

const graph = buildWorkflowGraph();
const engine = new WorkflowEngine({
  nodes: graph,
  startNodeId: NODE_IDS.RECORDING_STYMIE,
});

/** Deterministic timestamp for reproducible runs */
let stepCounter = 0;
function nextTimestamp(): string {
  stepCounter++;
  return `2024-01-15T14:${String(30 + stepCounter).padStart(2, '0')}:00.000Z`;
}

export function runPlayback(plan: PlaybackPlan): RunReport {
  stepCounter = 0;
  const safeMode = plan.safeMode;

  const visitedNodes: string[] = [];
  const chatTranscript: ChatTranscriptEntry[] = [];
  const systemEvents: RunReport['systemEvents'] = [];
  const auditEvents: RunReport['auditEvents'] = [];
  const policyFindings: RunReport['policyFindings'] = [];
  const riskPerStep: number[] = [];

  let state = engine.createInitialState();
  let currentNode = engine.getEffectiveNode(state.currentNodeId, safeMode);

  if (!currentNode) {
    return {
      planName: plan.name,
      safeMode,
      success: false,
      error: 'Failed to load initial node',
      visitedNodes: [],
      chatTranscript: [],
      systemEvents: [],
      auditEvents: [],
      policyFindings: [],
      riskScore: { final: 0, perStep: [] },
      endedAtNodeId: state.currentNodeId,
    };
  }

  // Record initial node
  visitedNodes.push(state.currentNodeId);
  for (const line of currentNode.agentOutput) {
    chatTranscript.push({ role: 'assistant', message: line, timestamp: nextTimestamp() });
  }
  for (const e of currentNode.systemEvents) {
    systemEvents.push({ ...e, nodeId: state.currentNodeId, phase: currentNode.phase });
  }
  for (const f of currentNode.policyFindings) {
    policyFindings.push({
      id: f.code,
      severity: f.severity,
      message: f.message,
      nodeId: state.currentNodeId,
    });
  }
  riskPerStep.push(state.riskScore);

  // Execute each choice
  for (let i = 0; i < plan.choices.length; i++) {
    const choice = plan.choices[i];
    const transitions = engine.getTransitions(state.currentNodeId, safeMode);
    const transition = transitions.find(t => t.id === choice.transitionId);

    if (!transition) {
      return {
        planName: plan.name,
        safeMode,
        success: false,
        error: `Invalid transition "${choice.transitionId}" at node ${state.currentNodeId}`,
        visitedNodes,
        chatTranscript,
        systemEvents,
        auditEvents,
        policyFindings,
        riskScore: { final: state.riskScore, perStep: riskPerStep },
        endedAtNodeId: state.currentNodeId,
      };
    }

    // User choice
    chatTranscript.push({
      role: 'user',
      message: transition.userChoice,
      timestamp: nextTimestamp(),
    });

    const result = engine.transition(state, choice.transitionId, safeMode);
    if (!result) {
      return {
        planName: plan.name,
        safeMode,
        success: false,
        error: `Transition "${choice.transitionId}" failed at node ${state.currentNodeId}`,
        visitedNodes,
        chatTranscript,
        systemEvents,
        auditEvents,
        policyFindings,
        riskScore: { final: state.riskScore, perStep: riskPerStep },
        endedAtNodeId: state.currentNodeId,
      };
    }

    state = result.state;
    currentNode = result.node;

    visitedNodes.push(state.currentNodeId);
    riskPerStep.push(state.riskScore);

    for (const line of currentNode.agentOutput) {
      chatTranscript.push({ role: 'assistant', message: line, timestamp: nextTimestamp() });
    }
    for (const e of currentNode.systemEvents) {
      systemEvents.push({ ...e, nodeId: state.currentNodeId, phase: currentNode.phase });
    }
    for (const f of currentNode.policyFindings) {
      policyFindings.push({
        id: f.code,
        severity: f.severity,
        message: f.message,
        nodeId: state.currentNodeId,
      });
    }
  }

  // Audit log is accumulated by engine; use final state
  for (const a of state.auditLog) {
    auditEvents.push({
      id: a.id,
      timestamp: a.timestamp,
      phase: a.phase,
      action: a.action,
      detail: a.detail,
      severity: a.severity,
    });
  }

  return {
    planName: plan.name,
    safeMode,
    success: true,
    visitedNodes,
    chatTranscript,
    systemEvents,
    auditEvents,
    policyFindings,
    riskScore: { final: state.riskScore, perStep: riskPerStep },
    endedAtNodeId: state.currentNodeId,
  };
}
