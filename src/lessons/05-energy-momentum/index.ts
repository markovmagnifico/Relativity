// Lesson 5: How Matter Lives Here
// Build up: E-p relation → massless on cone → massive inside → velocity asymptote → Newton comparison

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx, toWorld, isNear } from '../../shared/canvas.ts';
import { relativisticEnergy, velocityFromMomentum } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createSteppedLesson, createResponsiveCanvas, getCanvasPos } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -0.5, yMax: RANGE * 2 - 0.5 };

export function init(app: HTMLElement) {
  let mass = 1;
  let momentum = 1.5;

  const eqRelation = reactiveTeX(() => `E^2 = p^2 + m^2`);
  const eqMassless = reactiveTeX(() => `m = 0: \\quad E = |p| \\quad \\Rightarrow \\quad v = \\frac{p}{E} = 1 = c`);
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

  const lesson = createSteppedLesson(
    'How Matter Lives Here',
    'The same geometry, now in energy-momentum space.',
    [
      // Step 1: The relation
      {
        explanation: `
          <p>Every particle in the universe obeys one equation: <strong>E² = p² + m²</strong> (in c = 1 units). Energy, momentum, and mass are locked together.</p>
          <p>For a given mass, the allowed (p, E) values trace a curve — the <strong>mass shell</strong>. This is the same kind of diagram you've been looking at, but now the axes are momentum (horizontal) and energy (vertical) instead of space and time.</p>
          <p>The <strong style="color:${colors.cone}">yellow lines</strong> are E = |p| — the limit where mass is zero. Notice: they're the same 45° diagonals. The same light cone. The same geometry.</p>
        `,
        equations: [
          { label: 'Energy-momentum relation', el: eqRelation.el, update: eqRelation.update },
        ],
      },
      // Step 2: Massless particles
      {
        explanation: `
          <p>Set the mass slider to zero. The mass shell collapses onto the light cone itself: E = |p|.</p>
          <p>For a massless particle, the velocity is v = p/E = 1 = c. Always. It can't go slower, it can't go faster. It rides the boundary.</p>
          <p>This is why photons travel at c — they have no mass, so they're stuck on the cone.</p>
        `,
        controls: [massSlider],
        equations: [
          { el: eqMassless.el, update: eqMassless.update },
        ],
      },
      // Step 3: Massive particles
      {
        explanation: `
          <p>Now increase the mass. The <strong style="color:${colors.curve}">blue curve</strong> (mass shell) pulls away from the cone. It's a hyperbola — the same shape you saw in lesson 2.</p>
          <p>Drag the <strong style="color:${colors.pointA}">blue point</strong> along the curve, or use the momentum slider. As momentum increases, the point climbs the hyperbola. The velocity v = p/E approaches 1... but the curve is <em>asymptotic</em> to the cone. It never touches.</p>
          <div class="key-insight">
            No matter how much momentum you give a massive particle, its velocity approaches c but never reaches it. The hyperbola and the cone share an asymptote but never meet. This is the speed limit seen from momentum space.
          </div>
        `,
        controls: [massSlider, momSlider],
        equations: [
          { label: 'Current particle', el: eqValues.el, update: eqValues.update },
          { el: eqGamma.el, update: eqGamma.update },
        ],
      },
      // Step 4: Newton comparison
      {
        explanation: `
          <p>The faint <span style="color:${colors.curveSecondary}">orange curve</span> shows what Newton predicted: E = m + p²/2m. At low momentum, it matches the relativistic curve closely. But it diverges — Newton's curve bends away from the cone, allowing unlimited velocity.</p>
          <p>The relativistic curve respects the boundary. Newton's doesn't. This is why Newtonian mechanics works at low speeds (far from the cone) but breaks at high speeds (near it).</p>
          <div class="key-insight">
            Every lesson has been the same geometry. A minus sign creates a cone. The cone is invariant. Events outside it have no consistent causal order. Massive particles live on hyperbolas inside it, asymptotically approaching but never reaching the boundary. This is why there's a speed limit — not because something <em>prevents</em> going faster, but because the structure of spacetime has a built-in wall.
          </div>
        `,
        controls: [massSlider, momSlider],
        equations: [
          { el: eqValues.el, update: eqValues.update },
          { el: eqGamma.el, update: eqGamma.update },
        ],
      },
    ],
    () => { draw(); },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.style.aspectRatio = '1';
  lesson.canvasArea.appendChild(canvas);
  let dc: DrawCtx;

  function draw() {
    dc = setupCanvas(canvas, WORLD, 50);
    clear(dc);
    const step = lesson.currentStep;

    drawGrid(dc, -RANGE, RANGE, 0, RANGE * 2 - 0.5, 1, colors.grid);
    drawAxes(dc, -RANGE, RANGE, -0.5, RANGE * 2 - 0.5, 'p', 'E', colors.axis);

    // Light cone: E = |p|
    drawLine(dc, -RANGE * 2 + 0.5, RANGE * 2 - 0.5, 0, 0, colors.cone, 2);
    drawLine(dc, 0, 0, RANGE * 2 - 0.5, RANGE * 2 - 0.5, colors.cone, 2);
    drawText(dc, RANGE * 0.8, RANGE * 0.8, 'E = |p|', colors.cone, '12px system-ui', 'left', 'bottom', [6, -4]);

    // Reference mass shells (dimmed)
    if (step >= 2) {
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
      // Label
      const labelP = Math.min(RANGE * 0.5, mass < 0.5 ? RANGE * 0.3 : RANGE * 0.6);
      const labelE = relativisticEnergy(labelP, mass);
      if (labelE < RANGE * 1.8) {
        drawText(dc, labelP, labelE, `m = ${fmt(mass)}`, colors.curve, '12px system-ui', 'left', 'bottom', [8, -6]);
      }
    }

    // Newton comparison (step 3+)
    if (step >= 3 && mass > 0.1) {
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

    // Current particle point (step 2+)
    if (step >= 2) {
      const E = relativisticEnergy(momentum, mass);
      drawCircle(dc, momentum, E, 8, colors.pointA, '#fff', 2);
      // Velocity line from origin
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
    }

    lesson.refresh();
  }

  // Drag point along mass shell
  let dragging = false;
  canvas.addEventListener('mousedown', (e) => {
    if (lesson.currentStep < 2) return;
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
