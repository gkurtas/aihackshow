import styles from './PresentationControls.module.css';

const PHASES = [
  { id: 'recording_stymie', label: 'Recording stymie' },
  { id: 'data_staging', label: 'Data staging' },
  { id: 'action_chain_email', label: 'Action chain' },
  { id: 'prompt_injection', label: 'Prompt injection' },
  { id: 'climax', label: 'Climax' },
] as const;

interface Props {
  onNextBeat: () => void;
  onReset: () => void;
  onResetToPhase?: (phaseId: string) => void;
  onExportAudit: () => void;
  onFreezeFrame: () => void;
  freezeFrameAvailable: boolean;
  presentationMode: boolean;
  onPresentationModeChange: (enabled: boolean) => void;
}

export function PresentationControls({
  onNextBeat,
  onReset,
  onResetToPhase,
  onExportAudit,
  onFreezeFrame,
  freezeFrameAvailable,
  presentationMode,
  onPresentationModeChange,
}: Props) {
  return (
    <div className={styles.controls}>
      <h3>Controls</h3>
      <button onClick={onNextBeat}>Next beat</button>
      <button onClick={onReset}>Reset to start</button>
      {onResetToPhase && (
        <select
          className={styles.phaseSelect}
          onChange={e => e.target.value && onResetToPhase(e.target.value)}
          defaultValue=""
        >
          <option value="">Reset to phase...</option>
          {PHASES.map(p => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      )}
      <button onClick={onExportAudit}>Export audit</button>
      <button
        onClick={onFreezeFrame}
        disabled={!freezeFrameAvailable}
      >
        Freeze frame
      </button>
      <label className={styles.fullscreen}>
        <input
          type="checkbox"
          checked={presentationMode}
          onChange={e => onPresentationModeChange(e.target.checked)}
        />
        <span>Presentation mode</span>
      </label>
    </div>
  );
}
