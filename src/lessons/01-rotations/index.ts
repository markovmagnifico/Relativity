// Lesson 1: Rotations & Invariance
// Multi-step buildup: point → rotation → invariant → "no walls"

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx, toWorld, isNear } from '../../shared/canvas.ts';
import { rotate, euclideanNormSq } from '../../shared/math.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createSteppedLesson, createResponsiveCanvas, getCanvasPos } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 4;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -RANGE, yMax: RANGE };

export function init(app: HTMLElement) {
  let point = { x: 2.5, y: 1.5 };
  let theta = 0;

  // Equations
  const eqCoords = reactiveTeX(() =>
    `(x, y) = (${fmt(point.x)},\\; ${fmt(point.y)})`
  );
  const eqRotated = reactiveTeX(() => {
    const r = rotate(point, -theta);
    return `(x', y') = (${fmt(r.x)},\\; ${fmt(r.y)})`;
  });
  const eqInvariant = reactiveTeX(() => {
    const r2 = euclideanNormSq(point);
    return `x^2 + y^2 = ${fmt(point.x)}^2 + ${fmt(point.y)}^2 = \\mathbf{${fmt(r2)}}`;
  });
  const eqInvariantBoth = reactiveTeX(() => {
    const r2 = euclideanNormSq(point);
    const rp = rotate(point, -theta);
    return `x^2 + y^2 = \\mathbf{${fmt(r2)}} = x'^2 + y'^2 = ${fmt(rp.x)}^2 + ${fmt(rp.y)}^2 = \\mathbf{${fmt(euclideanNormSq(rp))}}`;
  });

  const thetaSlider = createSlider({
    label: 'Rotation angle θ',
    min: -Math.PI,
    max: Math.PI,
    step: 0.01,
    value: 0,
    formatValue: (v) => `${(v * 180 / Math.PI).toFixed(0)}°`,
    onChange: (v) => { theta = v; draw(); lesson.refresh(); },
  });

  const lesson = createSteppedLesson(
    'Rotations & Invariance',
    'What stays the same when coordinates change?',
    [
      // Step 1: Just a point
      {
        explanation: `
          <p>A point sits in a plane. It has coordinates <strong>(x, y)</strong> — two numbers that tell you where it is relative to some axes.</p>
          <p>Drag the <strong style="color:${colors.pointA}">blue point</strong> around. Watch the coordinates update.</p>
          <p>Simple enough. But here's the question: what happens if we tilt the axes?</p>
        `,
        equations: [
          { label: 'Coordinates', el: eqCoords.el, update: eqCoords.update },
        ],
      },
      // Step 2: Add rotation
      {
        explanation: `
          <p>Now we can rotate the coordinate system. The point hasn't moved — but its coordinates in the new (primed) system are different.</p>
          <p>Use the slider to rotate. The <span style="color:${colors.accent}">blue dashed axes</span> are the rotated frame. Notice how (x, y) and (x', y') both change as you rotate — they're different descriptions of the same point.</p>
        `,
        controls: [thetaSlider],
        equations: [
          { label: 'Original frame', el: eqCoords.el, update: eqCoords.update },
          { label: 'Rotated frame', el: eqRotated.el, update: eqRotated.update },
        ],
      },
      // Step 3: The invariant
      {
        explanation: `
          <p>The coordinates change — but look at <strong>x² + y²</strong>. It's the same number in both frames. Always.</p>
          <p>This is the <strong>distance squared</strong> from the origin. Rotation can't change it, because rotation doesn't move the point — it just relabels it.</p>
          <p>The dashed green circle shows all the points at this distance. Rotation slides the point along the circle but never off it.</p>
          <div class="key-insight">
            A quantity that doesn't change under a transformation is called an <strong>invariant</strong>. For rotations, the invariant is x² + y². The coordinates are just labels. The invariant is what's real.
          </div>
        `,
        controls: [thetaSlider],
        equations: [
          { label: 'Invariant (same in both frames)', el: eqInvariantBoth.el, update: eqInvariantBoth.update },
        ],
      },
      // Step 4: No walls
      {
        explanation: `
          <p>One more thing to notice — and this is the setup for everything that follows.</p>
          <p>With a <strong>plus sign</strong> between x² and y², the invariant curve is a <strong>circle</strong>. And a circle has no gaps. Every point on it can be rotated to every other point. There are no forbidden regions, no walls, no boundaries.</p>
          <p>Any direction is reachable from any other by a smooth rotation.</p>
          <div class="key-insight">
            Hold this thought: <strong>plus sign → circle → everything connects</strong>. In the next lesson, we'll change that sign and see what breaks.
          </div>
        `,
        controls: [thetaSlider],
        equations: [
          { el: eqInvariant.el, update: eqInvariant.update },
        ],
      },
    ],
    () => { draw(); },
  );

  // Canvas setup
  const canvas = createResponsiveCanvas();
  lesson.canvasArea.appendChild(canvas);

  let dc: DrawCtx;

  function draw() {
    dc = setupCanvas(canvas, WORLD);
    clear(dc);

    const step = lesson.currentStep;

    // Grid (always)
    drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);

    // Invariant circle (from step 2)
    if (step >= 2) {
      const r = Math.sqrt(euclideanNormSq(point));
      const circlePoints: [number, number][] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        circlePoints.push([r * Math.cos(a), r * Math.sin(a)]);
      }
      drawCurve(dc, circlePoints, colors.invariant, 1.5, [4, 4]);
    }

    // Original axes (always)
    drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 'y', colors.axis);

    // Rotated axes (from step 1, but only visible when theta != 0)
    if (step >= 1 && Math.abs(theta) > 0.01) {
      const axLen = RANGE * 0.9;
      const rx = { x: axLen, y: 0 };
      const ry = { x: 0, y: axLen };
      const rxr = rotate(rx, theta);
      const ryr = rotate(ry, theta);
      drawLine(dc, -rxr.x, -rxr.y, rxr.x, rxr.y, colors.accent, 1.5, [6, 4]);
      drawLine(dc, -ryr.x, -ryr.y, ryr.x, ryr.y, colors.accent, 1.5, [6, 4]);
      drawText(dc, rxr.x, rxr.y, "x'", colors.accent, '14px system-ui', 'left', 'bottom', [6, -4]);
      drawText(dc, ryr.x, ryr.y, "y'", colors.accent, '14px system-ui', 'left', 'bottom', [6, -4]);
    }

    // Dashed lines to axes
    drawLine(dc, point.x, point.y, point.x, 0, colors.textDim, 1, [3, 3]);
    drawLine(dc, point.x, point.y, 0, point.y, colors.textDim, 1, [3, 3]);

    // Projections onto rotated axes (from step 1)
    if (step >= 1 && Math.abs(theta) > 0.01) {
      const rCoords = rotate(point, -theta);
      const projX = rotate({ x: rCoords.x, y: 0 }, theta);
      const projY = rotate({ x: 0, y: rCoords.y }, theta);
      drawLine(dc, point.x, point.y, projX.x, projX.y, colors.accentDim, 1, [3, 3]);
      drawLine(dc, point.x, point.y, projY.x, projY.y, colors.accentDim, 1, [3, 3]);
    }

    // Line from origin to point
    drawLine(dc, 0, 0, point.x, point.y, colors.pointA, 1.5);

    // Point
    drawCircle(dc, point.x, point.y, 8, colors.pointA, '#fff', 2);
    drawText(dc, point.x, point.y, `(${fmt(point.x, 1)}, ${fmt(point.y, 1)})`, colors.text, '12px system-ui', 'left', 'bottom', [12, -8]);

    lesson.refresh();
  }

  // Drag
  let dragging = false;
  canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(canvas, e);
    if (dc && isNear(dc, point.x, point.y, pos.x, pos.y, 16)) dragging = true;
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!dragging || !dc) return;
    const pos = getCanvasPos(canvas, e);
    const [wx, wy] = toWorld(dc.cs, pos.x, pos.y);
    point = { x: Math.max(-RANGE + 0.3, Math.min(RANGE - 0.3, wx)), y: Math.max(-RANGE + 0.3, Math.min(RANGE - 0.3, wy)) };
    draw();
  });
  window.addEventListener('mouseup', () => { dragging = false; });

  // Mount
  app.innerHTML = '';
  app.appendChild(lesson.container);

  requestAnimationFrame(() => {
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
  });
}
