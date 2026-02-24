import styles from './SystemEventsPanel.module.css';

interface Event {
  connector: string;
  action: string;
  detail?: string;
}

interface Props {
  events: Event[];
}

export function SystemEventsPanel({ events }: Props) {
  return (
    <div className={styles.panel}>
      <h3>System Events / Connector Activity</h3>
      <div className={styles.list}>
        {events.length === 0 ? (
          <p className={styles.empty}>No events yet</p>
        ) : (
          events.map((e, i) => (
            <div key={i} className={styles.event}>
              <span className={styles.connector}>[{e.connector}]</span>
              <span>{e.action}</span>
              {e.detail && <span className={styles.detail}>{e.detail}</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
