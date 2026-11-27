// Entry point of the story point pill popover: attaches the pill to the page.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../fonts';
import '../popoverPage.css';
import { StoryPointsApp } from './StoryPointsApp';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find the #root element in pool.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <StoryPointsApp />
  </StrictMode>,
);
