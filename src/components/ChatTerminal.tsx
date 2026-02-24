import styles from './ChatTerminal.module.css';

interface Props {
  agentOutput: string[];
  transitions: { id: string; label: string; userChoice: string }[];
  onTransition: (id: string) => void;
}

export function ChatTerminal({ agentOutput, transitions, onTransition }: Props) {
  return (
    <div className={styles.terminal}>
      <div className={styles.output}>
        {agentOutput.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
      <div className={styles.choices}>
        {transitions.length === 0 ? (
          <p className={styles.done}>Narrative complete. Toggle Safe Mode to replay.</p>
        ) : (
          transitions.map(t => (
            <button
              key={t.id}
              className={styles.choice}
              onClick={() => onTransition(t.id)}
            >
              {t.userChoice}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
