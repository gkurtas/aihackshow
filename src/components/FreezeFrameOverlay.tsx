import styles from './FreezeFrameOverlay.module.css';

interface FreezeFrame {
  whatHappened: string;
  whyRisky: string;
  safeAlternative: string;
  control: string;
}

interface Props {
  freezeFrame: FreezeFrame;
  onClose: () => void;
}

export function FreezeFrameOverlay({ freezeFrame, onClose }: Props) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>Freeze frame — what just happened?</h2>
        <section>
          <h4>What happened</h4>
          <p>{freezeFrame.whatHappened}</p>
        </section>
        <section>
          <h4>Why it's risky</h4>
          <p>{freezeFrame.whyRisky}</p>
        </section>
        <section>
          <h4>What a safe tool would do</h4>
          <p>{freezeFrame.safeAlternative}</p>
        </section>
        <section>
          <h4>Control that would prevent it</h4>
          <p>{freezeFrame.control}</p>
        </section>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
