/**
 * Assertions for the validation harness. Fail if invariants are violated.
 */

import type { RunReport } from './types';

const UNSAFE_NODES = {
  PUBLIC_SHARING: 'recording_unsafe_fix',
  TOKEN_STORAGE_NODE: 'action_jira',
};

const META_CONNECTORS = ['System', 'Policy', 'Audit', 'Secure Pipeline'];

export interface AssertionResult {
  name: string;
  passed: boolean;
  message?: string;
}

export function runAssertions(report: RunReport): AssertionResult[] {
  const results: AssertionResult[] = [];

  // 1. riskScore increases on unsafe decisions
  if (!report.safeMode && report.riskScore.perStep.length >= 2) {
    const increases = report.riskScore.perStep.some(
      (score, i) => i > 0 && score > report.riskScore.perStep[i - 1]
    );
    results.push({
      name: 'risk_increases_on_unsafe',
      passed: increases || report.riskScore.final > 0,
      message: increases
        ? undefined
        : `Unsafe run should have increasing risk. Final: ${report.riskScore.final}`,
    });
  }

  // 2. Safe mode does not allow public-sharing or token storage paths
  if (report.safeMode) {
    const visitedPublicSharing = report.visitedNodes.includes(UNSAFE_NODES.PUBLIC_SHARING);
    const hasTokenStorageFinding = report.policyFindings.some(
      f => f.nodeId === UNSAFE_NODES.TOKEN_STORAGE_NODE && f.message.toLowerCase().includes('token')
    );
    results.push({
      name: 'safe_mode_no_public_sharing',
      passed: !visitedPublicSharing,
      message: visitedPublicSharing
        ? 'Safe mode must not visit recording_unsafe_fix (public sharing path)'
        : undefined,
    });
    results.push({
      name: 'safe_mode_no_token_storage',
      passed: !hasTokenStorageFinding,
      message: hasTokenStorageFinding
        ? 'Safe mode must not have token storage policy finding'
        : undefined,
    });
  }

  // 3. Any connector system event has a corresponding audit event
  const connectorEvents = report.systemEvents.filter(
    e => !META_CONNECTORS.includes(e.connector)
  );
  const auditPhases = new Set(report.auditEvents.map(a => a.phase));
  const everyConnectorEventAudited = connectorEvents.every(
    e => e.phase && auditPhases.has(e.phase)
  );
  results.push({
    name: 'connector_events_have_audit',
    passed: connectorEvents.length === 0 || everyConnectorEventAudited,
    message: everyConnectorEventAudited
      ? undefined
      : `Each connector event must have matching audit phase. Audit phases: ${[...auditPhases].join(', ')}`,
  });

  // 4. Climax is NOT reachable in safe mode
  const climaxId = 'climax';
  if (report.safeMode) {
    results.push({
      name: 'safe_mode_no_climax',
      passed: !report.visitedNodes.includes(climaxId),
      message: report.visitedNodes.includes(climaxId)
        ? 'Safe mode must not reach climax node'
        : undefined,
    });
  }

  return results;
}
