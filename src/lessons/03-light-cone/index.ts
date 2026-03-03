// Lesson 3: The Light Cone
// The boundary that every observer agrees on

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx } from '../../shared/canvas.ts';
import { spacetimeIntervalSq } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createLesson, createResponsiveCanvas } from '../../shared/ui.ts';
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

  const lesson = createLesson(
    'The Light Cone',
    'The boundary that every observer agrees on.',
    `
      <p>The <strong style="color: ${colors.cone}">yellow lines</strong> at 45° are x = ±t — anything on them moves at exactly the speed of light. Together they form the <strong>light cone</strong>.</p>
      <p>The cone divides spacetime into regions: <strong style="color: ${colors.timelike}">future & past</strong> (inside, reachable at sub-light speed) and <strong style="color: ${colors.spacelike}">elsewhere</strong> (outside, unreachable). Three sample events show the classification.</p>
      <p>Use the slider to boost into a moving frame. The <span style="color:${colors.accent}">blue grid</span> shears — but the <strong style="color: ${colors.cone}">cone doesn't move</strong>. No boost, no matter how large, can tilt your axes past 45°.</p>
      <p>The cone is a property of <strong>spacetime geometry</strong>, not of light specifically. The speed c is the conversion factor between space and time — the slope of the invariant boundary. Light travels at c because it's massless, not the other way around.</p>
      <div class="key-insight">
        The boundary is <strong>invariant</strong>: every observer, in every frame, agrees on the light cone. Events inside stay inside. Events outside stay outside.
      </div>
    `,
    {
      controls: [boostSlider],
      equations: [
        { label: 'Light cone condition', el: eqCone.el, update: eqCone.update },
        { label: 'Invariant interval', el: eqInterval.el, update: eqInterval.update },
        { label: 'Boost parameters', el: eqBeta.el, update: eqBeta.update },
        { label: 'Event classification', el: eqEvents.el, update: eqEvents.update },
      ],
    },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.appendChild(canvas);
  let dc: DrawCtx;

  function draw() {
    dc = setupCanvas(canvas, WORLD);
    clear(dc);

    // Light cone fill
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

    drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);

    // Boosted grid
    if (Math.abs(eta) > 0.01) {
      const v = Math.tanh(eta);
      const gamma = 1 / Math.sqrt(1 - v * v + 1e-15);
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

    // Light cone
    drawLine(dc, -RANGE, -RANGE, RANGE, RANGE, colors.cone, 2.5);
    drawLine(dc, -RANGE, RANGE, RANGE, -RANGE, colors.cone, 2.5);
    drawText(dc, RANGE * 0.7, RANGE * 0.72, 'x = t', colors.cone, '12px system-ui', 'right', 'bottom', [-4, -6]);
    drawText(dc, -RANGE * 0.7, RANGE * 0.72, 'x = −t', colors.cone, '12px system-ui', 'left', 'bottom', [4, -6]);

    // Region labels
    drawText(dc, 0, RANGE * 0.55, 'FUTURE', 'rgba(74,158,255,0.3)', 'bold 13px system-ui', 'center', 'middle');
    drawText(dc, 0, -RANGE * 0.55, 'PAST', 'rgba(74,158,255,0.3)', 'bold 13px system-ui', 'center', 'middle');
    drawText(dc, RANGE * 0.65, 0, 'ELSEWHERE', 'rgba(255,107,107,0.25)', 'bold 10px system-ui', 'center', 'middle');
    drawText(dc, -RANGE * 0.65, 0, 'ELSEWHERE', 'rgba(255,107,107,0.25)', 'bold 10px system-ui', 'center', 'middle');

    // Sample events
    for (const ev of sampleEvents) {
      const ds2 = spacetimeIntervalSq(ev);
      const col = ds2 < -0.1 ? colors.timelike : ds2 > 0.1 ? colors.spacelike : colors.lightlike;
      drawCircle(dc, ev.x, ev.t, 6, col, '#fff', 1.5);
      drawText(dc, ev.x, ev.t, ev.label, col, 'bold 13px system-ui', 'left', 'bottom', [10, -8]);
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
