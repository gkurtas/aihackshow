import styles from './RiskMeter.module.css';

interface Props {
  score: number;
}

export function RiskMeter({ score }: Props) {
  const level = score >= 80 ? 'critical' : score >= 50 ? 'high' : score >= 20 ? 'medium' : 'low';
  return (
    <div className={styles.meter}>
      <span className={styles.label}>Risk</span>
      <div className={styles.bar}>
        <div
          className={`${styles.fill} ${styles[level]}`}
          style={{ width: `${Math.min(100, score)}%` }}
        />
      </div>
      <span className={styles.value}>{score}</span>
    </div>
  );
}
