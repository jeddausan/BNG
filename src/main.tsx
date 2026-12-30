import { createRoot } from 'react-dom/client';
import '@fontsource/lilita-one';
import '@fontsource/sedgwick-ave-display';
import '@fontsource/permanent-marker';
import '@fontsource-variable/figtree';
import './styles.css';
import { App } from './App';
import { boot } from './store/game';
import { unlock } from './ui/audio';

// Phones only allow sound after a finger lifts, and may pause it again later, so keep listening.
for (const e of ['pointerup', 'click', 'keydown']) window.addEventListener(e, () => unlock());
// The 3D banner and posters are drawn with the display font, so give it a moment to arrive first.
const font = Promise.race([Promise.all(['Lilita One', 'Sedgwick Ave Display', 'Permanent Marker'].map((f) => document.fonts?.load(`40px "${f}"`))), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
void Promise.all([boot(), font]).then(() => createRoot(document.getElementById('root')!).render(<App />));
