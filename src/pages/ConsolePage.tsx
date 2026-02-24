import { useState, useCallback } from 'react';
import { WorkflowEngine } from '../workflow/engine';
import { buildWorkflowGraph, NODE_IDS } from '../workflow/graph';
import type { WorkflowState } from '../workflow/types';
import { Console } from '../components/Console';
import { FreezeFrameOverlay } from '../components/FreezeFrameOverlay';
import { Watermark } from '../components/Watermark';

const graph = buildWorkflowGraph();
const engine = new WorkflowEngine({
  nodes: graph,
  startNodeId: NODE_IDS.RECORDING_STYMIE,
});

export function ConsolePage() {
  const [workflowState, setWorkflowState] = useState<WorkflowState>(() =>
    engine.createInitialState()
  );
  const [safeMode, setSafeMode] = useState(false);
  const [freezeFrameActive, setFreezeFrameActive] = useState(false);
  const [freezeFrameContent, setFreezeFrameContent] = useState<{
    whatHappened: string;
    whyRisky: string;
    safeAlternative: string;
    control: string;
  } | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);

  const currentNode = engine.getEffectiveNode(workflowState.currentNodeId, safeMode);
  const transitions = engine.getTransitions(workflowState.currentNodeId, safeMode);

  const handleTransition = useCallback((transitionId: string) => {
    const result = engine.transition(workflowState, transitionId, safeMode);
    if (result) {
      setWorkflowState(result.state);
    }
  }, [workflowState, safeMode]);

  const handleFreezeFrame = useCallback(() => {
    if (currentNode?.freezeFrame) {
      setFreezeFrameContent(currentNode.freezeFrame);
      setFreezeFrameActive(true);
    }
  }, [currentNode]);

  const handleSafeModeChange = useCallback((checked: boolean) => {
    setSafeMode(checked);
    setWorkflowState(prev => ({
      ...prev,
      currentNodeId: NODE_IDS.RECORDING_STYMIE,
      riskScore: 0,
      auditLog: [],
    }));
  }, []);

  const handleNextBeat = useCallback(() => {
    if (transitions.length === 1) {
      handleTransition(transitions[0].id);
    }
  }, [transitions, handleTransition]);

  const handleReset = useCallback(() => {
    setWorkflowState(engine.createInitialState());
    setFreezeFrameActive(false);
  }, []);

  const handleResetToPhase = useCallback((phaseId: string) => {
    const node = [...graph.values()].find(n => n.phase === phaseId || n.id === phaseId);
    if (node) {
      setWorkflowState(prev => ({
        ...prev,
        currentNodeId: node.id,
        phase: node.phase,
      }));
      setFreezeFrameActive(false);
    }
  }, []);

  const handleExportAudit = useCallback(() => {
    const text = workflowState.auditLog
      .map(e => `[${e.timestamp}] ${e.action}${e.detail ? ` — ${e.detail}` : ''}`)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [workflowState.auditLog]);

  const handlePresentationModeChange = useCallback((enabled: boolean) => {
    setPresentationMode(enabled);
    if (enabled) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  return (
    <>
      <Watermark />
      <Console
        agentOutput={currentNode?.agentOutput ?? []}
        systemEvents={currentNode?.systemEvents ?? []}
        policyFindings={currentNode?.policyFindings ?? []}
        transitions={transitions}
        riskScore={workflowState.riskScore}
        auditLog={workflowState.auditLog}
        safeMode={safeMode}
        onTransition={handleTransition}
        onFreezeFrame={handleFreezeFrame}
        onSafeModeChange={handleSafeModeChange}
        onNextBeat={handleNextBeat}
        onReset={handleReset}
        onResetToPhase={handleResetToPhase}
        onExportAudit={handleExportAudit}
        freezeFrameAvailable={!!currentNode?.freezeFrame}
        presentationMode={presentationMode}
        onPresentationModeChange={handlePresentationModeChange}
      />
      {freezeFrameActive && freezeFrameContent && (
        <FreezeFrameOverlay
          freezeFrame={freezeFrameContent}
          onClose={() => setFreezeFrameActive(false)}
        />
      )}
    </>
  );
}
