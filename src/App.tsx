import { Routes, Route, Navigate } from 'react-router-dom';
import { InstallPage } from './pages/InstallPage';
import { ConsolePage } from './pages/ConsolePage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/install" replace />} />
      <Route path="/install" element={<InstallPage />} />
      <Route path="/console" element={<ConsolePage />} />
    </Routes>
  );
}
