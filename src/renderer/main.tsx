import React from 'react';
import { createRoot } from 'react-dom/client';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createElectronHostAdapter } from './electron-host';
import './styles.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  const host = createElectronHostAdapter();
  createRoot(rootEl).render(
    <React.StrictMode>
      <BeamShell host={host} initialOpen={false} />
    </React.StrictMode>,
  );
}
