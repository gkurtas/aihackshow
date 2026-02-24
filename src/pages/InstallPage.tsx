import { Navigate } from 'react-router-dom';
import { getState } from '../state/useDemoStore';
import { InstallerWizard } from '../components/InstallerWizard';
import { Watermark } from '../components/Watermark';
import styles from './InstallPage.module.css';

export function InstallPage() {
  const { installComplete } = getState();

  if (installComplete) {
    return <Navigate to="/console" replace />;
  }

  return (
    <div className={styles.page}>
      <Watermark />
      <InstallerWizard />
    </div>
  );
}
