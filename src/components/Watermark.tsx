import styles from './Watermark.module.css';

export function Watermark() {
  return (
    <div className={styles.watermark} aria-hidden>
      SIMULATION — NO LIVE SYSTEMS
    </div>
  );
}
