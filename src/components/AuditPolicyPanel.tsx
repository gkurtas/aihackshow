import styles from './AuditPolicyPanel.module.css';

interface Finding {
  code: string;
  message: string;
  severity: string;
  safeAlternative?: string;
  control?: string;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  detail?: string;
  severity: string;
}

interface Props {
  findings: Finding[];
  auditLog: AuditEntry[];
}

export function AuditPolicyPanel({ findings, auditLog }: Props) {
  return (
    <div className={styles.panel}>
      <h3>Audit + Policy Guard</h3>
      <div className={styles.findings}>
        {findings.length === 0 ? (
          <p className={styles.clear}>No violations</p>
        ) : (
          findings.map((f, i) => (
            <div key={i} className={`${styles.finding} ${styles[f.severity]}`}>
              <span className={styles.code}>{f.code}</span>
              <span>{f.message}</span>
              {f.safeAlternative && (
                <span className={styles.safe}>Safe: {f.safeAlternative}</span>
              )}
              {f.control && (
                <span className={styles.control}>Control: {f.control}</span>
              )}
            </div>
          ))
        )}
      </div>
      <div className={styles.audit}>
        <h4>Audit log</h4>
        <div className={styles.entries}>
          {auditLog.slice(-10).reverse().map(e => (
            <div key={e.id} className={styles.entry}>
              <span className={styles.time}>{e.timestamp.slice(11, 19)}</span>
              <span>{e.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
