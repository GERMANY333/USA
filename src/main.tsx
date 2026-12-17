// Guard performance.measure against DataCloneError when profilers or extensions pass heavy unclonable state
if (typeof window !== 'undefined' && window.performance && typeof window.performance.measure === 'function') {
  const origMeasure = window.performance.measure.bind(window.performance);
  window.performance.measure = function (measureName?: string, startOrOptions?: any, endMark?: string) {
    try {
      return origMeasure(measureName, startOrOptions, endMark);
    } catch {
      try {
        if (typeof startOrOptions === 'object' && startOrOptions !== null) {
          const { detail, ...cleanOptions } = startOrOptions;
          return origMeasure(measureName, cleanOptions, endMark);
        }
        return origMeasure(measureName);
      } catch {
        // Silently ignore if browser performance measuring memory is exhausted
      }
    }
  };
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { FirebaseProvider } from './firebase/FirebaseContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FirebaseProvider>
      <App />
    </FirebaseProvider>
  </StrictMode>,
);
