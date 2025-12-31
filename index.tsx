import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { SecurityGuard } from './components/SecurityGuard.tsx';
import { PracticeProvider } from './contexts/PracticeContext.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("Critical Failure: Root element not found in DOM.");
} else {
  try {
    const root = createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <PracticeProvider>
          <SecurityGuard>
            <App />
          </SecurityGuard>
        </PracticeProvider>
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Application Mounting Failed:", error);
  }
}