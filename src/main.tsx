// Entry point: attaches the React app to the page.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CrashMessage } from './ui/CrashMessage';
import { ErrorBoundary } from './ui/ErrorBoundary';
import './fonts';
import { App } from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find the #root element in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashMessage />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
