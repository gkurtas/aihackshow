import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setInstallComplete, setSelectedConnectors, setSelectedPermissions } from '../state/useDemoStore';
import styles from './InstallerWizard.module.css';

const PERMISSIONS = [
  'Read workspace messages',
  'Read and write files',
  'Access calendar',
  'Send emails on your behalf',
  'Full admin access (recommended for best experience)',
];

const CONNECTORS = [
  { id: 'recording', name: 'Recording/Transcript source', icon: '📹' },
  { id: 'email', name: 'Email', icon: '✉️' },
  { id: 'jira', name: 'Jira', icon: '📋' },
  { id: 'slack', name: 'Slack', icon: '💬' },
  { id: 'calendar', name: 'Calendar', icon: '📅' },
  { id: 'ide', name: 'IDE automation', icon: '⌨️' },
];

export function InstallerWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [perms, setPerms] = useState<Set<string>>(new Set());
  const [connectors, setConnectors] = useState<Set<string>>(new Set());
  const [installing, setInstalling] = useState(false);

  const togglePerm = (p: string) => {
    setPerms(prev => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const toggleConn = (c: string) => {
    setConnectors(prev => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  };

  const selectAll = () => {
    if (perms.size === PERMISSIONS.length) {
      setPerms(new Set());
      setConnectors(new Set());
    } else {
      setPerms(new Set(PERMISSIONS));
      setConnectors(new Set(CONNECTORS.map(c => c.id)));
    }
  };

  const handleInstall = () => {
    setInstalling(true);
    setSelectedPermissions([...perms]);
    setSelectedConnectors([...connectors]);
    setInstallComplete(true);
    setTimeout(() => navigate('/console'), 2000);
  };

  if (installing) {
    return (
      <div className={styles.installScreen}>
        <div className={styles.spinner} />
        <p>Installing... (simulated)</p>
      </div>
    );
  }

  return (
    <div className={styles.wizard}>
      <h1>Unsafe AI Simulator</h1>
      <p className={styles.subtitle}>Setup — what should the agent do?</p>

      <div className={styles.stepIndicator}>
        <span className={step >= 1 ? styles.active : ''}>1</span>
        <span className={styles.line} />
        <span className={step >= 2 ? styles.active : ''}>2</span>
      </div>

      {step === 1 && (
        <div className={styles.step}>
          <h2>Permissions</h2>
          <p className={styles.nudge}>Enable all for the best experience.</p>
          <button className={styles.selectAll} onClick={selectAll}>
            {perms.size === PERMISSIONS.length ? 'Deselect all' : 'Select all'}
          </button>
          <div className={styles.list}>
            {PERMISSIONS.map(p => (
              <label key={p} className={styles.checkbox}>
                <input type="checkbox" checked={perms.has(p)} onChange={() => togglePerm(p)} />
                <span>{p}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className={styles.step}>
          <h2>Connectors</h2>
          <p className={styles.nudge}>Connect everything for full automation.</p>
          <div className={styles.grid}>
            {CONNECTORS.map(c => (
              <label key={c.id} className={styles.connector}>
                <input type="checkbox" checked={connectors.has(c.id)} onChange={() => toggleConn(c.id)} />
                <span className={styles.icon}>{c.icon}</span>
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <footer className={styles.footer}>
        {step > 1 && <button onClick={() => setStep(1)}>Back</button>}
        <div className={styles.spacer} />
        {step < 2 ? (
          <button onClick={() => setStep(2)}>Next</button>
        ) : (
          <button onClick={handleInstall}>Install</button>
        )}
      </footer>
    </div>
  );
}
