import React from 'react';
import { createRoot } from 'react-dom/client';
import { BeamShell } from './components/beam-shell/BeamShell';
import './styles.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <BeamShell layout="hero" frameless initialOpen={false} />
    </React.StrictMode>,
  );
}
