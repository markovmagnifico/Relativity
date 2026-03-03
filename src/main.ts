import './style.css';
import { renderLanding } from './landing.ts';

const app = document.querySelector<HTMLDivElement>('#app')!;

// Lazy-load lessons
const lessonModules: Record<string, () => Promise<{ init: (app: HTMLElement) => void }>> = {
  'rotations': () => import('./lessons/01-rotations/index.ts'),
  'hyperbolic': () => import('./lessons/02-hyperbolic/index.ts'),
  'light-cone': () => import('./lessons/03-light-cone/index.ts'),
  'causality': () => import('./lessons/04-causality/index.ts'),
  'energy-momentum': () => import('./lessons/05-energy-momentum/index.ts'),
};

async function route() {
  const hash = window.location.hash.slice(1); // remove #

  if (!hash || !lessonModules[hash]) {
    renderLanding(app);
    return;
  }

  // Show loading state
  app.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;color:#8888a0;">Loading...</div>';

  const mod = await lessonModules[hash]();
  mod.init(app);
}

window.addEventListener('hashchange', route);
route();
