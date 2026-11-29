// Entry point of the "clear the log?" dialog: attaches it to the page.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CrashMessage } from '../ui/CrashMessage';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import '../fonts';
import '../popoverPage.css';
import { ClearConfirmApp } from './ClearConfirmApp';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find the #root element in clear-confirm.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashMessage />}>
      <ClearConfirmApp />
    </ErrorBoundary>
  </StrictMode>,
);
