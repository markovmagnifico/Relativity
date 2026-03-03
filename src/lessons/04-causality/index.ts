// Lesson 4: Causality & the Cone
// Build up: timelike pair → ordering preserved → spacelike pair → ordering flips → why it matters

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, type DrawCtx, toWorld, isNear } from '../../shared/canvas.ts';
import { lorentzBoostRapidity, intervalBetween, classifyInterval } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createSteppedLesson, createResponsiveCanvas, getCanvasPos } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';
import type { SpacetimeEvent } from '../../shared/math.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -RANGE, yMax: RANGE };

export function init(app: HTMLElement) {
  const eventA: SpacetimeEvent = { t: 0, x: 0 };
  let eventB: SpacetimeEvent = { t: 3, x: 0.8 };
  let eta = 0;

  const eqInterval = reactiveTeX(() => {
    const ds2 = intervalBetween(eventA, eventB);
    const cls = classifyInterval(ds2);
    const col = cls === 'timelike' ? '#4a9eff' : cls === 'spacelike' ? '#ff6b6b' : '#ffd93d';
    return `ds^2 = ${fmt(ds2)} \\quad \\color{${col}}{(\\text{${cls}})}`;
  });
  const eqTimes = reactiveTeX(() => {
    const bA = lorentzBoostRapidity(eventA, eta);
    const bB = lorentzBoostRapidity(eventB, eta);
    const dtOrig = eventB.t - eventA.t;
    const dtBoost = bB.t - bA.t;
    const flipped = (dtOrig > 0.01 && dtBoost < -0.01) || (dtOrig < -0.01 && dtBoost > 0.01);
    const flipStr = flipped ? '\\;\\color{#ff6b6b}{\\leftarrow \\text{FLIPPED}}' : '';
    return `\\Delta t = ${fmt(dtOrig)} \\;\\xrightarrow{\\text{boost}}\\; \\Delta t' = ${fmt(dtBoost)}${flipStr}`;
  });
  const eqOrder = reactiveTeX(() => {
    const bA = lorentzBoostRapidity(eventA, eta);
    const bB = lorentzBoostRapidity(eventB, eta);
    const dt = bB.t - bA.t;
    if (Math.abs(dt) < 0.02) return `\\text{A and B are simultaneous in this frame}`;
    return dt > 0
      ? `\\text{A happens first, then B}`
      : `\\text{B happens first, then A}`;
  });

  const boostSlider = createSlider({
    label: 'Boost rapidity η',
    min: -2,
    max: 2,
    step: 0.01,
    value: 0,
    formatValue: (v) => {
      const beta = Math.tanh(v);
      return `${v.toFixed(2)} (v = ${beta.toFixed(2)}c)`;
    },
    onChange: (v) => { eta = v; draw(); lesson.refresh(); },
  });

  const lesson = createSteppedLesson(
    'Causality & the Cone',
    'Why does the boundary matter?',
    [
      // Step 1: Two events, inside the cone
      {
        explanation: `
          <p>Place two events in spacetime: <strong style="color:${colors.pointA}">A</strong> at the origin, and <strong style="color:${colors.pointB}">B</strong> above it, inside the light cone.</p>
          <p>In our frame, A happens first (it's at t = 0) and B happens later. This seems like the kind of setup where A could <em>cause</em> B — a signal could travel from A to B at less than the speed of light.</p>
          <p>But what about other observers? Does <em>everyone</em> agree that A comes first?</p>
        `,
        equations: [
          { label: 'Interval', el: eqInterval.el, update: eqInterval.update },
        ],
      },
      // Step 2: Boost — timelike ordering preserved
      {
        explanation: `
          <p>Use the slider to boost. You're now looking at the same two events from a moving frame.</p>
          <p>The time gap changes — Δt' is different from Δt. But <strong>A always comes before B</strong>. No matter how hard you boost, you can't make B happen first. Try it.</p>
          <div class="key-insight">
            For events inside the cone (timelike separation), the temporal ordering is <strong>absolute</strong>. Every observer agrees on which came first. Cause and effect are well-defined.
          </div>
        `,
        controls: [boostSlider],
        equations: [
          { label: 'Temporal ordering', el: eqTimes.el, update: eqTimes.update },
          { el: eqOrder.el, update: eqOrder.update },
        ],
      },
      // Step 3: Move B outside — spacelike
      {
        explanation: `
          <p>Now drag <strong style="color:${colors.pointB}">B</strong> outside the light cone — into the "elsewhere" region. Place it to the right, outside the yellow diagonals.</p>
          <p>Reset the boost to zero. In our frame, maybe A still comes before B. But now boost...</p>
          <p><strong>The ordering flips.</strong> There exists a frame where B happens before A. And another where they're simultaneous. The equation shows "FLIPPED" in red when this happens.</p>
        `,
        controls: [boostSlider],
        equations: [
          { label: 'Interval & ordering', el: eqInterval.el, update: eqInterval.update },
          { el: eqTimes.el, update: eqTimes.update },
          { el: eqOrder.el, update: eqOrder.update },
        ],
      },
      // Step 4: Why this matters
      {
        explanation: `
          <p>This is the deep reason for the speed limit.</p>
          <p>Imagine A is "you send a message" and B is "the message arrives." If B is inside the cone, every observer agrees you sent it first. Cause and effect work.</p>
          <p>But if B is outside the cone — if the message traveled faster than light — then some observers see the message arrive <em>before you sent it</em>. And if they can also send FTL messages back, you get a reply before you asked the question. Events cause themselves. Paradoxes become physical.</p>
          <div class="key-insight">
            The speed limit is not a law imposed on particles. It's a <strong>consequence of consistent causal ordering</strong>. Inside the cone, cause precedes effect in all frames. Outside, it doesn't. The universe doesn't "forbid" FTL — the geometry makes it logically incoherent.
          </div>
        `,
        controls: [boostSlider],
        equations: [
          { el: eqInterval.el, update: eqInterval.update },
          { el: eqTimes.el, update: eqTimes.update },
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
    dc.ctx.fillStyle = 'rgba(74, 158, 255, 0.04)';
    dc.ctx.fill();
    dc.ctx.beginPath();
    dc.ctx.moveTo(ox, oy);
    dc.ctx.lineTo(ox + bigR, oy + bigR);
    dc.ctx.lineTo(ox - bigR, oy + bigR);
    dc.ctx.closePath();
    dc.ctx.fill();
    dc.ctx.restore();

    drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);
    drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

    // Light cone
    drawLine(dc, -RANGE, -RANGE, RANGE, RANGE, colors.cone, 2);
    drawLine(dc, -RANGE, RANGE, RANGE, -RANGE, colors.cone, 2);

    // Simultaneity line (from step 1)
    if (step >= 1 && Math.abs(eta) > 0.01) {
      const th = Math.tanh(eta);
      drawLine(dc, -RANGE, th * -RANGE, RANGE, th * RANGE, 'rgba(108, 138, 255, 0.35)', 1.5, [6, 4]);
      drawText(dc, RANGE * 0.8, th * RANGE * 0.8, "t' = 0", 'rgba(108, 138, 255, 0.5)', '11px system-ui', 'left', 'top', [4, 4]);
    }

    // Connection line
    const ds2 = intervalBetween(eventA, eventB);
    const cls = classifyInterval(ds2);
    const lineColor = cls === 'timelike' ? colors.timelike : cls === 'spacelike' ? colors.spacelike : colors.lightlike;
    drawLine(dc, eventA.x, eventA.t, eventB.x, eventB.t, lineColor, 2, [4, 4]);

    // Boosted time labels
    if (step >= 1 && Math.abs(eta) > 0.01) {
      const bA = lorentzBoostRapidity(eventA, eta);
      const bB = lorentzBoostRapidity(eventB, eta);
      drawText(dc, eventA.x, eventA.t, `t'=${fmt(bA.t, 1)}`, colors.accent, '11px system-ui', 'right', 'top', [-10, 6]);
      drawText(dc, eventB.x, eventB.t, `t'=${fmt(bB.t, 1)}`, colors.accent, '11px system-ui', 'right', 'top', [-10, 6]);
    }

    // Events
    drawCircle(dc, eventA.x, eventA.t, 7, colors.pointA, '#fff', 2);
    drawText(dc, eventA.x, eventA.t, 'A', colors.pointA, 'bold 14px system-ui', 'left', 'bottom', [10, -10]);
    drawCircle(dc, eventB.x, eventB.t, 8, colors.pointB, '#fff', 2);
    drawText(dc, eventB.x, eventB.t, 'B', colors.pointB, 'bold 14px system-ui', 'left', 'bottom', [10, -10]);

    // Classification label
    const midX = (eventA.x + eventB.x) / 2;
    const midT = (eventA.t + eventB.t) / 2;
    drawText(dc, midX, midT, cls.toUpperCase(), lineColor, 'bold 11px system-ui', 'center', 'bottom', [0, -8]);

    lesson.refresh();
  }

  // Drag event B (from step 2 onward)
  let dragging = false;
  canvas.addEventListener('mousedown', (e) => {
    if (lesson.currentStep < 2) return;
    const pos = getCanvasPos(canvas, e);
    if (dc && isNear(dc, eventB.x, eventB.t, pos.x, pos.y, 16)) dragging = true;
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!dragging || !dc) return;
    const pos = getCanvasPos(canvas, e);
    const [wx, wy] = toWorld(dc.cs, pos.x, pos.y);
    eventB = { x: Math.max(-RANGE + 0.3, Math.min(RANGE - 0.3, wx)), t: Math.max(-RANGE + 0.3, Math.min(RANGE - 0.3, wy)) };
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
