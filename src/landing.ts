// Landing page with lesson cards
import { colors } from './shared/colors.ts';

interface LessonInfo {
  number: number;
  title: string;
  description: string;
  route: string;
  drawPreview: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const lessons: LessonInfo[] = [
  {
    number: 1,
    title: 'Rotations & Invariance',
    description: 'Rotations change coordinates but preserve distance. This is the foundational idea — start here.',
    route: 'rotations',
    drawPreview: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.32;
      // Circle
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = colors.invariant;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Point and rotated point
      const angle1 = -0.4;
      const angle2 = 0.8;
      ctx.beginPath();
      ctx.arc(cx + r * Math.cos(angle1), cy + r * Math.sin(angle1), 4, 0, Math.PI * 2);
      ctx.fillStyle = colors.pointA;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + r * Math.cos(angle2), cy + r * Math.sin(angle2), 4, 0, Math.PI * 2);
      ctx.fillStyle = colors.pointB;
      ctx.fill();
      // Arc arrow
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.7, angle1, angle2);
      ctx.strokeStyle = colors.textDim;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    },
  },
  {
    number: 2,
    title: 'Two Observers',
    description: 'How do moving observers relate? Two options: Galilean (no speed limit) or Lorentz (built-in boundary). One sign makes all the difference.',
    route: 'hyperbolic',
    drawPreview: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.35;
      // Hyperbola branches
      ctx.strokeStyle = colors.invariant;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = -20; i <= 20; i++) {
        const t = i / 20 * 1.5;
        const x = cx + s * Math.sinh(t) * 0.6;
        const y = cy - s * Math.cosh(t) * 0.6;
        if (i === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let i = -20; i <= 20; i++) {
        const t = i / 20 * 1.5;
        const x = cx + s * Math.sinh(t) * 0.6;
        const y = cy + s * Math.cosh(t) * 0.6;
        if (i === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Light cone lines
      ctx.strokeStyle = colors.cone;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s); ctx.stroke();
      ctx.setLineDash([]);
    },
  },
  {
    number: 3,
    title: 'The Light Cone',
    description: 'The asymptotes from lesson 2 become the light cone — the boundary every observer agrees on, no matter how fast they move.',
    route: 'light-cone',
    drawPreview: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.4;
      // Cone fill
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx - s, cy - s); ctx.lineTo(cx + s, cy - s);
      ctx.closePath();
      ctx.fillStyle = colors.coneFill;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx - s, cy + s); ctx.lineTo(cx + s, cy + s);
      ctx.closePath();
      ctx.fill();
      // Cone lines
      ctx.strokeStyle = colors.cone;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - s, cy + s); ctx.lineTo(cx, cy); ctx.lineTo(cx + s, cy + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx, cy); ctx.lineTo(cx + s, cy - s); ctx.stroke();
    },
  },
  {
    number: 4,
    title: 'Causality & the Cone',
    description: 'Why does the boundary matter? Because outside it, the order of cause and effect depends on who\'s watching.',
    route: 'causality',
    drawPreview: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.35;
      // Cone lines
      ctx.strokeStyle = colors.cone;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(cx - s, cy + s); ctx.lineTo(cx, cy); ctx.lineTo(cx + s, cy + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx, cy); ctx.lineTo(cx + s, cy - s); ctx.stroke();
      ctx.setLineDash([]);
      // Timelike event (inside)
      ctx.beginPath();
      ctx.arc(cx + s * 0.15, cy - s * 0.5, 5, 0, Math.PI * 2);
      ctx.fillStyle = colors.timelike;
      ctx.fill();
      // Spacelike event (outside)
      ctx.beginPath();
      ctx.arc(cx + s * 0.7, cy + s * 0.1, 5, 0, Math.PI * 2);
      ctx.fillStyle = colors.spacelike;
      ctx.fill();
      // Origin
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = colors.text;
      ctx.fill();
    },
  },
  {
    number: 5,
    title: 'How Matter Lives Here',
    description: 'The same hyperbolas, now in energy-momentum space. Why massive particles can approach c but never reach it.',
    route: 'energy-momentum',
    drawPreview: (ctx, w, h) => {
      const cx = w / 2, cy = h * 0.65, s = Math.min(w, h) * 0.3;
      // Light cone (E = |p|)
      ctx.strokeStyle = colors.cone;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(cx - s, cy); ctx.lineTo(cx, cy - s); ctx.lineTo(cx + s, cy); ctx.stroke();
      ctx.setLineDash([]);
      // Hyperbola (mass shell)
      ctx.strokeStyle = colors.curve;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = -30; i <= 30; i++) {
        const p = (i / 30) * s * 0.9;
        const E = Math.sqrt(p * p + (s * 0.35) ** 2);
        const px = cx + p;
        const py = cy - E;
        if (i === -30) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Point on curve
      const pp = s * 0.4;
      const pe = Math.sqrt(pp * pp + (s * 0.35) ** 2);
      ctx.beginPath();
      ctx.arc(cx + pp, cy - pe, 4, 0, Math.PI * 2);
      ctx.fillStyle = colors.pointA;
      ctx.fill();
    },
  },
];

export function renderLanding(app: HTMLElement) {
  const landing = document.createElement('div');
  landing.className = 'landing';

  const header = document.createElement('div');
  header.className = 'landing-header';
  header.innerHTML = `
    <h1>Why Is There a Speed Limit?</h1>
    <p>An interactive exploration of how a single symmetry creates the speed of light,
    the light cone, and the causal structure of the universe. Five steps, each building on the last.</p>
  `;

  const grid = document.createElement('div');
  grid.className = 'lesson-grid';

  for (const lesson of lessons) {
    const card = document.createElement('a');
    card.className = 'lesson-card';
    card.href = `#${lesson.route}`;

    const num = document.createElement('div');
    num.className = 'card-number';
    num.textContent = String(lesson.number);

    const preview = document.createElement('div');
    preview.className = 'card-preview';
    const canvas = document.createElement('canvas');
    preview.appendChild(canvas);

    const body = document.createElement('div');
    body.className = 'card-body';
    const h2 = document.createElement('h2');
    h2.textContent = lesson.title;
    const p = document.createElement('p');
    p.textContent = lesson.description;
    body.append(h2, p);

    card.append(num, preview, body);
    grid.appendChild(card);

    // Draw preview after append so canvas has dimensions
    requestAnimationFrame(() => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(dpr, dpr);
      lesson.drawPreview(ctx, rect.width, rect.height);
    });
  }

  landing.append(header, grid);
  app.innerHTML = '';
  app.appendChild(landing);
}
