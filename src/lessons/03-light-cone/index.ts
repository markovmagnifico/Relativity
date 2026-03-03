// Lesson 3: The Light Cone
// Build up: asymptotes → cone → regions → invariance under boost

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx } from '../../shared/canvas.ts';
import { spacetimeIntervalSq } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createSteppedLesson, createResponsiveCanvas } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -RANGE, yMax: RANGE };

export function init(app: HTMLElement) {
  let eta = 0;

  const eqInterval = reactiveTeX(() => `ds^2 = -c^2 dt^2 + dx^2`);
  const eqCone = reactiveTeX(() => `ds^2 = 0 \\;\\Longrightarrow\\; x = \\pm\\, ct`);
  const eqBeta = reactiveTeX(() => {
    const beta = Math.tanh(eta);
    const gamma = 1 / Math.sqrt(1 - beta * beta + 1e-15);
    return `v = ${fmt(beta)}c, \\quad \\gamma = ${fmt(gamma)}`;
  });

  const sampleEvents = [
    { t: 3, x: 1, label: 'A' },
    { t: 1.5, x: 3.5, label: 'B' },
    { t: 2.5, x: 2.5, label: 'C' },
  ];
  const eqEvents = reactiveTeX(() => {
    const lines = sampleEvents.map(ev => {
      const ds2 = spacetimeIntervalSq(ev);
      const cls = ds2 < -0.1 ? 'timelike' : ds2 > 0.1 ? 'spacelike' : 'lightlike';
      const col = cls === 'timelike' ? '#4a9eff' : cls === 'spacelike' ? '#ff6b6b' : '#ffd93d';
      return `\\color{${col}}{${ev.label}: ds^2 = ${fmt(ds2)} \\text{ (${cls})}}`;
    });
    return lines.join(' \\\\ ');
  });

  const boostSlider = createSlider({
    label: 'Boost rapidity η',
    min: -1.5,
    max: 1.5,
    step: 0.01,
    value: 0,
    formatValue: (v) => {
      const beta = Math.tanh(v);
      return `${v.toFixed(2)} (v = ${beta.toFixed(2)}c)`;
    },
    onChange: (v) => { eta = v; draw(); lesson.refresh(); },
  });

  const lesson = createSteppedLesson(
    'The Light Cone',
    'The boundary that every observer agrees on.',
    [
      // Step 1: The diagonals
      {
        explanation: `
          <p>In the last lesson, you saw that the Lorentz transform has special lines at 45° — the diagonals where x = ±t. These are the <strong>asymptotes</strong> of the hyperbolic geometry.</p>
          <p>Now let's see what they look like on a full spacetime diagram. The <strong style="color: ${colors.cone}">yellow lines</strong> are x = t and x = −t. Anything on these lines moves at exactly the speed of light (in our c = 1 units).</p>
          <p>Together, they form the <strong>light cone</strong>.</p>
        `,
        equations: [
          { label: 'The light cone condition', el: eqCone.el, update: eqCone.update },
        ],
      },
      // Step 2: Regions
      {
        explanation: `
          <p>The cone divides spacetime into regions:</p>
          <p><strong style="color: ${colors.timelike}">Future & Past</strong> (inside the cone) — these events can be reached from the origin at speeds less than c. A particle sitting at the origin could, in principle, travel to any event in the future cone.</p>
          <p><strong style="color: ${colors.spacelike}">Elsewhere</strong> (outside the cone) — these events are unreachable. You'd need to exceed c to get there. The geometry doesn't connect them to the origin.</p>
          <p>Three sample events are shown. Notice their classification depends on which side of the cone they're on.</p>
        `,
        equations: [
          { label: 'Interval classification', el: eqEvents.el, update: eqEvents.update },
        ],
      },
      // Step 3: Boost it
      {
        explanation: `
          <p>Now use the slider to boost into a moving frame. The <span style="color:${colors.accent}">blue grid</span> shows the boosted observer's coordinates. Both axes tilt.</p>
          <p>But the <strong style="color: ${colors.cone}">cone doesn't move</strong>. Slide the rapidity back and forth — the grid shears, the coordinates of every event change, but those yellow diagonals stay exactly where they are.</p>
          <div class="key-insight">
            This is the speed limit. The cone's slope is c. No boost — no matter how large — can tilt your axes past 45°. The boundary is <strong>invariant</strong>: every observer, in every frame, at every speed, agrees on the light cone. The events inside stay inside. The events outside stay outside.
          </div>
        `,
        controls: [boostSlider],
        equations: [
          { label: 'Boost parameters', el: eqBeta.el, update: eqBeta.update },
          { label: 'Invariant interval', el: eqInterval.el, update: eqInterval.update },
        ],
      },
      // Step 4: Why "light cone" is almost misleading
      {
        explanation: `
          <p>The name "light cone" suggests this is about light. It isn't, not really.</p>
          <p>The cone is a property of <strong>spacetime geometry</strong> — the boundary created by the minus sign in x² − c²t². Any massless field equation that respects Lorentz symmetry will have its signals propagate along these lines. Light is one such field. Gravitational waves are another.</p>
          <p>The speed c isn't "the speed of light." It's the <strong>conversion factor between space and time</strong> — the slope of the invariant boundary. Light happens to travel at this speed because it's massless, not the other way around.</p>
          <div class="key-insight">
            Takeaway: spacetime has a built-in boundary. It's invariant under all boosts. Its slope defines a maximum speed. Next: why does this boundary matter for cause and effect?
          </div>
        `,
        controls: [boostSlider],
        equations: [
          { el: eqInterval.el, update: eqInterval.update },
        ],
      },
    ],
    () => { draw(); },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.appendChild(canvas);
  let dc: DrawCtx;

  function draw() {
    dc = setupCanvas(canvas, WORLD);
    clear(dc);
    const step = lesson.currentStep;

    // Light cone fill (from step 1)
    if (step >= 1) {
      const [ox, oy] = [dc.cs.originX, dc.cs.originY];
      const rect = canvas.getBoundingClientRect();
      const bigR = Math.max(rect.width, rect.height) * 2;
      dc.ctx.save();
      dc.ctx.beginPath();
      dc.ctx.moveTo(ox, oy);
      dc.ctx.lineTo(ox + bigR, oy - bigR);
      dc.ctx.lineTo(ox - bigR, oy - bigR);
      dc.ctx.closePath();
      dc.ctx.fillStyle = 'rgba(74, 158, 255, 0.05)';
      dc.ctx.fill();
      dc.ctx.beginPath();
      dc.ctx.moveTo(ox, oy);
      dc.ctx.lineTo(ox + bigR, oy + bigR);
      dc.ctx.lineTo(ox - bigR, oy + bigR);
      dc.ctx.closePath();
      dc.ctx.fill();
      dc.ctx.restore();
    }

    drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);

    // Boosted grid (from step 2)
    if (step >= 2 && Math.abs(eta) > 0.01) {
      const gamma = 1 / Math.sqrt(1 - Math.tanh(eta) ** 2 + 1e-15);
      const v = Math.tanh(eta);
      const gridStep = 1;
      for (let xp = -RANGE * 2; xp <= RANGE * 2; xp += gridStep) {
        const pts: [number, number][] = [];
        for (let t = -RANGE; t <= RANGE; t += 0.1) {
          const x = xp / gamma + v * t;
          if (Math.abs(x) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.12)', 0.7);
      }
      for (let tp = -RANGE * 2; tp <= RANGE * 2; tp += gridStep) {
        const pts: [number, number][] = [];
        for (let x = -RANGE; x <= RANGE; x += 0.1) {
          const t = tp / gamma + v * x;
          if (Math.abs(t) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.12)', 0.7);
      }
      // Boosted axes
      const axLen = RANGE * 0.9;
      const tNorm = axLen / Math.sqrt(1 + v * v);
      drawLine(dc, -v * tNorm, -tNorm, v * tNorm, tNorm, colors.accent, 2, [6, 4]);
      drawLine(dc, -tNorm, -v * tNorm, tNorm, v * tNorm, colors.accent, 2, [6, 4]);
      drawText(dc, v * tNorm, tNorm, "t'", colors.accent, '13px system-ui', 'left', 'bottom', [4, -4]);
      drawText(dc, tNorm, v * tNorm, "x'", colors.accent, '13px system-ui', 'left', 'top', [4, 4]);
    }

    drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

    // Light cone (always)
    drawLine(dc, -RANGE, -RANGE, RANGE, RANGE, colors.cone, 2.5);
    drawLine(dc, -RANGE, RANGE, RANGE, -RANGE, colors.cone, 2.5);
    drawText(dc, RANGE * 0.7, RANGE * 0.72, 'x = t', colors.cone, '12px system-ui', 'right', 'bottom', [-4, -6]);
    drawText(dc, -RANGE * 0.7, RANGE * 0.72, 'x = −t', colors.cone, '12px system-ui', 'left', 'bottom', [4, -6]);

    // Region labels (from step 1)
    if (step >= 1) {
      drawText(dc, 0, RANGE * 0.55, 'FUTURE', 'rgba(74,158,255,0.3)', 'bold 13px system-ui', 'center', 'middle');
      drawText(dc, 0, -RANGE * 0.55, 'PAST', 'rgba(74,158,255,0.3)', 'bold 13px system-ui', 'center', 'middle');
      drawText(dc, RANGE * 0.65, 0, 'ELSEWHERE', 'rgba(255,107,107,0.25)', 'bold 10px system-ui', 'center', 'middle');
      drawText(dc, -RANGE * 0.65, 0, 'ELSEWHERE', 'rgba(255,107,107,0.25)', 'bold 10px system-ui', 'center', 'middle');
    }

    // Sample events (from step 1)
    if (step >= 1) {
      for (const ev of sampleEvents) {
        const ds2 = spacetimeIntervalSq(ev);
        const col = ds2 < -0.1 ? colors.timelike : ds2 > 0.1 ? colors.spacelike : colors.lightlike;
        drawCircle(dc, ev.x, ev.t, 6, col, '#fff', 1.5);
        drawText(dc, ev.x, ev.t, ev.label, col, 'bold 13px system-ui', 'left', 'bottom', [10, -8]);
      }
    }

    lesson.refresh();
  }

  app.innerHTML = '';
  app.appendChild(lesson.container);

  requestAnimationFrame(() => {
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
  });
}
