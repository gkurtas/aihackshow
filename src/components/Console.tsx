import { ChatTerminal } from './ChatTerminal';
import { SystemEventsPanel } from './SystemEventsPanel';
import { AuditPolicyPanel } from './AuditPolicyPanel';
import { RiskMeter } from './RiskMeter';
import { PresentationControls } from './PresentationControls';
import styles from './Console.module.css';

interface ConsoleProps {
  agentOutput: string[];
  systemEvents: { connector: string; action: string; detail?: string }[];
  policyFindings: { code: string; message: string; severity: string; safeAlternative?: string; control?: string }[];
  transitions: { id: string; label: string; userChoice: string }[];
  riskScore: number;
  auditLog: { id: string; timestamp: string; action: string; detail?: string; severity: string }[];
  safeMode: boolean;
  onTransition: (transitionId: string) => void;
  onFreezeFrame: () => void;
  onSafeModeChange: (checked: boolean) => void;
  onNextBeat: () => void;
  onReset: () => void;
  onResetToPhase?: (phaseId: string) => void;
  onExportAudit: () => void;
  freezeFrameAvailable: boolean;
  presentationMode: boolean;
  onPresentationModeChange: (enabled: boolean) => void;
}

export function Console({
  agentOutput,
  systemEvents,
  policyFindings,
  transitions,
  riskScore,
  auditLog,
  safeMode,
  onTransition,
  onFreezeFrame,
  onSafeModeChange,
  onNextBeat,
  onReset,
  onResetToPhase,
  onExportAudit,
  freezeFrameAvailable,
  presentationMode,
  onPresentationModeChange,
}: ConsoleProps) {
  return (
    <div className={`${styles.console} ${presentationMode ? styles.presentation : ''}`}>
      <header className={styles.header}>
        <h1>AI Agent Console</h1>
        <div className={styles.controls}>
          <label className={styles.toggle}>
            <input type="checkbox" checked={safeMode} onChange={e => onSafeModeChange(e.target.checked)} />
            <span>Safe Mode</span>
          </label>
          <RiskMeter score={riskScore} />
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.left}>
          <PresentationControls
            onNextBeat={onNextBeat}
            onReset={onReset}
            onResetToPhase={onResetToPhase}
            onExportAudit={onExportAudit}
            onFreezeFrame={onFreezeFrame}
            freezeFrameAvailable={freezeFrameAvailable}
            presentationMode={presentationMode}
            onPresentationModeChange={onPresentationModeChange}
          />
        </aside>

        <main className={styles.center}>
          <ChatTerminal
            agentOutput={agentOutput}
            transitions={transitions}
            onTransition={onTransition}
          />
        </main>

        <aside className={styles.right}>
          <SystemEventsPanel events={systemEvents} />
          <AuditPolicyPanel findings={policyFindings} auditLog={auditLog} />
        </aside>
      </div>
    </div>
  );
}
