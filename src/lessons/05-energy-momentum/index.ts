// Lesson 5: How Matter Lives Here
// E-p relation, mass shell, velocity asymptote, Newton comparison

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx, toWorld, isNear } from '../../shared/canvas.ts';
import { relativisticEnergy, velocityFromMomentum } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createLesson, createResponsiveCanvas, getCanvasPos } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -0.5, yMax: RANGE * 2 - 0.5 };

export function init(app: HTMLElement) {
  let mass = 1;
  let momentum = 1.5;

  const eqRelation = reactiveTeX(() => `E^2 = p^2 + m^2`);
  const eqValues = reactiveTeX(() => {
    const E = relativisticEnergy(momentum, mass);
    const v = velocityFromMomentum(momentum, mass);
    return `p = ${fmt(momentum)},\\; E = ${fmt(E)},\\; v = ${fmt(v)}c`;
  });
  const eqGamma = reactiveTeX(() => {
    const v = velocityFromMomentum(momentum, mass);
    if (mass < 0.01) return `m = 0 \\;\\Rightarrow\\; v = c \\text{ always}`;
    const gamma = 1 / Math.sqrt(1 - v * v + 1e-15);
    return `\\gamma = ${fmt(gamma)},\\quad v = ${fmt(v)}c \\;(${(v * 100).toFixed(1)}\\%)`;
  });

  const massSlider = createSlider({
    label: 'Mass m',
    min: 0,
    max: 3,
    step: 0.01,
    value: mass,
    formatValue: (v) => v < 0.01 ? '0 (massless)' : v.toFixed(2),
    onChange: (v) => { mass = v; draw(); lesson.refresh(); },
  });
  const momSlider = createSlider({
    label: 'Momentum p',
    min: -4,
    max: 4,
    step: 0.01,
    value: momentum,
    formatValue: (v) => v.toFixed(2),
    onChange: (v) => { momentum = v; draw(); lesson.refresh(); },
  });

  const lesson = createLesson(
    'How Matter Lives Here',
    'The same geometry, now in energy-momentum space.',
    `
      <p>Every particle obeys <strong>E² = p² + m²</strong>. For a given mass, the allowed (p, E) values trace a <strong style="color:${colors.curve}">mass shell</strong> — a hyperbola. The <strong style="color:${colors.cone}">yellow lines</strong> are E = |p|, the same 45° cone.</p>
      <p>Set mass to zero: the curve collapses onto the cone. v = p/E = 1 = c, always. Massless particles ride the boundary.</p>
      <p>Increase mass: the hyperbola pulls away from the cone. Drag the <strong style="color:${colors.pointA}">blue point</strong> or use the momentum slider. As momentum grows, velocity approaches c — but the curve is <em>asymptotic</em> to the cone. It never touches.</p>
      <p>The faint <span style="color:${colors.curveSecondary}">orange curve</span> shows Newton's prediction: E = m + p²/2m. It matches at low momentum but diverges — Newton allows unlimited velocity.</p>
      <div class="key-insight">
        Every lesson has been the same geometry. A minus sign creates a cone. The cone is invariant. Massive particles live on hyperbolas inside it, asymptotically approaching but never reaching the boundary. The speed limit isn't imposed — it's built into the shape of spacetime.
      </div>
    `,
    {
      controls: [massSlider, momSlider],
      equations: [
        { label: 'Energy-momentum relation', el: eqRelation.el, update: eqRelation.update },
        { label: 'Current particle', el: eqValues.el, update: eqValues.update },
        { el: eqGamma.el, update: eqGamma.update },
      ],
    },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.style.aspectRatio = '1';
  lesson.canvasArea.appendChild(canvas);
  let dc: DrawCtx;

  function draw() {
    dc = setupCanvas(canvas, WORLD, 50);
    clear(dc);

    drawGrid(dc, -RANGE, RANGE, 0, RANGE * 2 - 0.5, 1, colors.grid);
    drawAxes(dc, -RANGE, RANGE, -0.5, RANGE * 2 - 0.5, 'p', 'E', colors.axis);

    // Light cone: E = |p|
    drawLine(dc, -RANGE * 2 + 0.5, RANGE * 2 - 0.5, 0, 0, colors.cone, 2);
    drawLine(dc, 0, 0, RANGE * 2 - 0.5, RANGE * 2 - 0.5, colors.cone, 2);
    drawText(dc, RANGE * 0.8, RANGE * 0.8, 'E = |p|', colors.cone, '12px system-ui', 'left', 'bottom', [6, -4]);

    // Reference mass shells (dimmed)
    const refMasses = [0.5, 1, 2, 3].filter(m => Math.abs(m - mass) > 0.15);
    for (const rm of refMasses) {
      const pts: [number, number][] = [];
      for (let i = -200; i <= 200; i++) {
        const p = (i / 200) * RANGE * 1.5;
        const E = relativisticEnergy(p, rm);
        if (E <= RANGE * 2) pts.push([p, E]);
      }
      drawCurve(dc, pts, colors.curveDim, 0.7, [4, 4]);
    }

    // Current mass shell
    if (mass > 0.01) {
      const pts: [number, number][] = [];
      for (let i = -200; i <= 200; i++) {
        const p = (i / 200) * RANGE * 1.5;
        const E = relativisticEnergy(p, mass);
        if (E <= RANGE * 2) pts.push([p, E]);
      }
      drawCurve(dc, pts, colors.curve, 2.5);
      const labelP = Math.min(RANGE * 0.5, mass < 0.5 ? RANGE * 0.3 : RANGE * 0.6);
      const labelE = relativisticEnergy(labelP, mass);
      if (labelE < RANGE * 1.8) {
        drawText(dc, labelP, labelE, `m = ${fmt(mass)}`, colors.curve, '12px system-ui', 'left', 'bottom', [8, -6]);
      }
    }

    // Newton comparison
    if (mass > 0.1) {
      const nPts: [number, number][] = [];
      for (let i = -100; i <= 100; i++) {
        const p = (i / 100) * RANGE * 0.9;
        const Ec = mass + (p * p) / (2 * mass);
        if (Ec <= RANGE * 2) nPts.push([p, Ec]);
      }
      drawCurve(dc, nPts, 'rgba(255, 159, 67, 0.4)', 1.5, [4, 4]);
      const nlP = RANGE * 0.45;
      const nlE = mass + (nlP * nlP) / (2 * mass);
      if (nlE < RANGE * 1.5) {
        drawText(dc, nlP, nlE, 'Newton', 'rgba(255, 159, 67, 0.5)', '11px system-ui', 'left', 'bottom', [6, -4]);
      }
    }

    // Current particle point
    const E = relativisticEnergy(momentum, mass);
    drawCircle(dc, momentum, E, 8, colors.pointA, '#fff', 2);
    if (Math.abs(momentum) > 0.1) {
      drawLine(dc, 0, 0, momentum, E, colors.pointA, 1, [3, 3]);
    }

    // Velocity bar at bottom
    const v = velocityFromMomentum(momentum, mass);
    const barY = -0.15;
    const barLen = RANGE * 0.8;
    drawLine(dc, -barLen, barY, barLen, barY, colors.textDim, 1);
    drawLine(dc, barLen, barY - 0.04, barLen, barY + 0.04, colors.textDim, 1);
    drawLine(dc, -barLen, barY - 0.04, -barLen, barY + 0.04, colors.textDim, 1);
    drawText(dc, barLen, barY, 'c', colors.textDim, '10px system-ui', 'center', 'top', [0, 6]);
    drawText(dc, -barLen, barY, '-c', colors.textDim, '10px system-ui', 'center', 'top', [0, 6]);
    drawText(dc, 0, barY, '0', colors.textDim, '10px system-ui', 'center', 'top', [0, 6]);
    const vPos = v * barLen;
    drawCircle(dc, vPos, barY, 5, colors.curveSecondary);
    drawText(dc, vPos, barY, `v=${fmt(v, 2)}c`, colors.curveSecondary, '11px system-ui', 'center', 'bottom', [0, -10]);

    lesson.refresh();
  }

  // Drag point along mass shell
  let dragging = false;
  canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(canvas, e);
    const E = relativisticEnergy(momentum, mass);
    if (dc && isNear(dc, momentum, E, pos.x, pos.y, 16)) dragging = true;
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!dragging || !dc) return;
    const pos = getCanvasPos(canvas, e);
    const [wp] = toWorld(dc.cs, pos.x, pos.y);
    momentum = Math.max(-RANGE + 0.3, Math.min(RANGE - 0.3, wp));
    // Sync slider
    const sliders = lesson.container.querySelectorAll('input[type="range"]');
    if (sliders[1]) (sliders[1] as HTMLInputElement).value = String(momentum);
    const valueDisplays = lesson.container.querySelectorAll('.slider-value');
    if (valueDisplays[1]) valueDisplays[1].textContent = momentum.toFixed(2);
    draw();
  });
  window.addEventListener('mouseup', () => { dragging = false; });

  app.innerHTML = '';
  app.appendChild(lesson.container);

  requestAnimationFrame(() => {
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
  });
}
