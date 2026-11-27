// Entry point of the story point settings popover: attaches the settings window to the page.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CrashMessage } from '../ui/CrashMessage';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import '../fonts';
import '../popoverPage.css';
import { StoryPointsSettingsApp } from './StoryPointsSettingsApp';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find the #root element in pool-settings.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashMessage />}>
      <StoryPointsSettingsApp />
    </ErrorBoundary>
  </StrictMode>,
);
