// Entry point of the roll log popover: attaches the log to the page.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CrashMessage } from '../ui/CrashMessage';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import '../fonts';
import { LogApp } from './LogApp';
import '../popoverPage.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find the #root element in log.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashMessage />}>
      <LogApp />
    </ErrorBoundary>
  </StrictMode>,
);
