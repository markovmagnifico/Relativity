// Lesson 2: Two Observers
// Galilean shear vs Lorentz boost — where the minus sign comes from

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx, toCanvas } from '../../shared/canvas.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createSteppedLesson, createResponsiveCanvas } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -RANGE, yMax: RANGE };

export function init(app: HTMLElement) {
  let velocity = 0; // v/c for Lorentz, v for Galilean (same slider)
  let showMode: 'galilean' | 'lorentz' | 'both' = 'galilean';

  // Equations
  const eqGalilean = reactiveTeX(() =>
    `x' = x - vt, \\quad t' = t`
  );
  const eqGalileanValues = reactiveTeX(() =>
    `v = ${fmt(velocity)}c`
  );
  const eqLorentz = reactiveTeX(() =>
    `x' = \\gamma(x - vt), \\quad t' = \\gamma(t - vx/c^2)`
  );
  const eqLorentzGamma = reactiveTeX(() => {
    const gamma = 1 / Math.sqrt(1 - velocity * velocity + 1e-15);
    return `v = ${fmt(velocity)}c, \\quad \\gamma = ${fmt(gamma)}`;
  });
  const eqInvariantST = reactiveTeX(() =>
    `x^2 - c^2 t^2 = x'^2 - c^2 t'^2`
  );

  const velSlider = createSlider({
    label: 'Observer velocity v',
    min: -0.9,
    max: 0.9,
    step: 0.01,
    value: 0,
    formatValue: (v) => `${v.toFixed(2)}c`,
    onChange: (v) => { velocity = v; draw(); lesson.refresh(); },
  });

  const lesson = createSteppedLesson(
    'Two Observers',
    'How do moving observers relate?',
    [
      // Step 1: The physical setup
      {
        explanation: `
          <p>You're standing on a platform. A train passes at velocity v. You both witness the same event — a flash of light, a firecracker, whatever.</p>
          <p>You agree that it happened. But you disagree on <em>where</em> and <em>when</em>. You each have your own coordinate system, and they give different numbers for the same event.</p>
          <p>What transformation relates your coordinates to theirs? This is the question that determines the structure of spacetime.</p>
        `,
      },
      // Step 2: Galilean — the obvious guess
      {
        explanation: `
          <p>The obvious answer: the train moves at velocity v, so positions shift by vt. Time is the same for everyone. This is the <strong>Galilean transform</strong>:</p>
          <p style="text-align:center; color: var(--text); margin: 4px 0;">x' = x − vt, &nbsp; t' = t</p>
          <p>Use the slider. The <span style="color: ${colors.curveSecondary}">orange grid</span> shows the moving observer's coordinates. Notice: the <strong>horizontal lines don't tilt</strong>. That means t' = t — time is absolute. Everyone agrees on "when."</p>
          <p>And there's <strong>no speed limit</strong>. Crank the velocity up. The grid shears further and further. Nothing stops you. Velocities just add up: if I throw a ball at 10 m/s on a train going 20 m/s, you see it at 30 m/s. Simple, unlimited.</p>
        `,
        controls: [velSlider],
        equations: [
          { label: 'Galilean transform', el: eqGalilean.el, update: eqGalilean.update },
          { el: eqGalileanValues.el, update: eqGalileanValues.update },
        ],
      },
      // Step 3: What if there's an invariant speed?
      {
        explanation: `
          <p>But what if velocities <em>don't</em> just add up? What if there's some speed that every observer measures to be the same, regardless of how fast they're moving?</p>
          <p>This sounds strange, but suppose it's true. A light beam passes both you and the train. You both measure its speed. You both get the same number: c.</p>
          <p>The Galilean transform can't handle this. If you plug in x = ct (something moving at speed c) and transform to the train frame, you get x' = ct − vt = (c−v)t. The speed changed. The Galilean transform says moving observers must disagree about the speed of light.</p>
          <div class="key-insight">
            So if there <em>is</em> an invariant speed, Galileo's transform is wrong. We need a different one. What does it look like?
          </div>
        `,
      },
      // Step 4: The Lorentz transform
      {
        explanation: `
          <p>It turns out that if you demand the same symmetries as before — linearity, isotropy, the group property — but also demand that one particular speed is invariant, you're forced into the <strong>Lorentz transform</strong>.</p>
          <p>Use the slider now. The <span style="color:${colors.accent}">blue grid</span> is the Lorentz-boosted observer. Notice the critical difference: <strong>both</strong> sets of grid lines tilt. Time is no longer absolute — the moving observer's "now" is different from yours.</p>
          <p>And watch the <strong style="color: ${colors.cone}">yellow diagonals</strong>. Those are the lines where x = ±t (something moving at speed c). They <strong>don't move</strong>. Every observer agrees on them. That's the invariant speed, built into the geometry.</p>
        `,
        controls: [velSlider],
        equations: [
          { label: 'Lorentz transform', el: eqLorentz.el, update: eqLorentz.update },
          { el: eqLorentzGamma.el, update: eqLorentzGamma.update },
        ],
      },
      // Step 5: Side-by-side — the structural difference
      {
        explanation: `
          <p>Now see them side by side. Same velocity, applied both ways.</p>
          <p><strong>Left (Galilean):</strong> The x-axis tilts, the t-axis stays vertical. Time is absolute. No structure, no boundary, no limit. The grid shears freely.</p>
          <p><strong>Right (Lorentz):</strong> Both axes tilt <em>toward</em> the 45° diagonal — but neither can ever reach it. The diagonal is a wall. The geometry has an invariant: <strong>x² − c²t²</strong>. The minus sign creates hyperbolas instead of circles, and those hyperbolas have asymptotes at the 45° lines.</p>
          <div class="key-insight">
            These are the only two options consistent with basic symmetry requirements. Either time is absolute and there's no speed limit (Galilean), or space and time mix with a minus sign, and there's a built-in boundary that no boost can cross (Lorentz). Our universe is the second one.
          </div>
        `,
        controls: [velSlider],
        equations: [
          { label: 'The Lorentz invariant', el: eqInvariantST.el, update: eqInvariantST.update },
        ],
      },
    ],
    (step) => {
      if (step <= 1) showMode = 'galilean';
      else if (step <= 3) showMode = 'lorentz';
      else showMode = 'both';
      draw();
    },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.appendChild(canvas);

  let dc: DrawCtx;

  function drawGalilean(dc: DrawCtx) {
    // Galilean boosted grid: x' = x - vt, t' = t
    // Lines of constant x': x = x' + vt, parametrize by t
    // Lines of constant t': t = t' (horizontal)
    if (Math.abs(velocity) > 0.01) {
      const step = 1;
      for (let xp = -RANGE * 2; xp <= RANGE * 2; xp += step) {
        const pts: [number, number][] = [];
        for (let t = -RANGE; t <= RANGE; t += 0.1) {
          const x = xp + velocity * t;
          if (Math.abs(x) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(255, 159, 67, 0.2)', 0.7);
      }
      // Horizontal lines (t = const, unchanged)
      for (let tp = -RANGE; tp <= RANGE; tp += step) {
        drawLine(dc, -RANGE, tp, RANGE, tp, 'rgba(255, 159, 67, 0.2)', 0.7);
      }
      // Boosted x' axis: t = 0 → just the x axis (no tilt)
      // Boosted t' axis: x' = 0 → x = vt
      const tLen = RANGE * 0.9;
      drawLine(dc, -velocity * tLen, -tLen, velocity * tLen, tLen,
        colors.curveSecondary, 2, [6, 4]);
      // x' axis is just the x axis (since t' = t, at t'=0, t=0)
      drawLine(dc, -RANGE * 0.9, 0, RANGE * 0.9, 0,
        colors.curveSecondary, 2, [6, 4]);
      drawText(dc, velocity * tLen, tLen, "t'", colors.curveSecondary, '13px system-ui', 'left', 'bottom', [4, -4]);
    }
  }

  function drawLorentz(dc: DrawCtx) {
    if (Math.abs(velocity) > 0.01) {
      const gamma = 1 / Math.sqrt(1 - velocity * velocity + 1e-15);
      const step = 1;
      // Lines of constant x': γ(x - vt) = xp → x = xp/γ + vt
      for (let xp = -RANGE * 2; xp <= RANGE * 2; xp += step) {
        const pts: [number, number][] = [];
        for (let t = -RANGE; t <= RANGE; t += 0.1) {
          const x = xp / gamma + velocity * t;
          if (Math.abs(x) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.15)', 0.7);
      }
      // Lines of constant t': γ(t - vx/c²) = tp → t = tp/γ + vx
      for (let tp = -RANGE * 2; tp <= RANGE * 2; tp += step) {
        const pts: [number, number][] = [];
        for (let x = -RANGE; x <= RANGE; x += 0.1) {
          const t = tp / gamma + velocity * x;
          if (Math.abs(t) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.15)', 0.7);
      }
      // Boosted axes
      const axLen = RANGE * 0.9;
      // t' axis: x' = 0 → x = vt. Direction: (v, 1) normalized
      const tNorm = axLen / Math.sqrt(1 + velocity * velocity);
      drawLine(dc, -velocity * tNorm, -tNorm, velocity * tNorm, tNorm,
        colors.accent, 2, [6, 4]);
      // x' axis: t' = 0 → t = vx. Direction: (1, v) normalized
      drawLine(dc, -tNorm, -velocity * tNorm, tNorm, velocity * tNorm,
        colors.accent, 2, [6, 4]);
      drawText(dc, velocity * tNorm, tNorm, "t'", colors.accent, '13px system-ui', 'left', 'bottom', [4, -4]);
      drawText(dc, tNorm, velocity * tNorm, "x'", colors.accent, '13px system-ui', 'left', 'top', [4, 4]);
    }

    // Light cone diagonals (always for Lorentz mode)
    drawLine(dc, -RANGE, -RANGE, RANGE, RANGE, colors.cone, 2);
    drawLine(dc, -RANGE, RANGE, RANGE, -RANGE, colors.cone, 2);
  }

  function draw() {
    dc = setupCanvas(canvas, WORLD);
    clear(dc);
    const step = lesson.currentStep;

    if (showMode === 'both') {
      // Side by side: Galilean left, Lorentz right
      // Draw a dividing line
      const [midCx] = toCanvas(dc.cs, 0, 0);
      const rect = canvas.getBoundingClientRect();

      // We'll draw both in the same coordinate space but label them
      // Left half background tint
      dc.ctx.save();
      dc.ctx.fillStyle = 'rgba(255, 159, 67, 0.02)';
      dc.ctx.fillRect(0, 0, midCx, rect.height);
      dc.ctx.fillStyle = 'rgba(108, 138, 255, 0.02)';
      dc.ctx.fillRect(midCx, 0, rect.width - midCx, rect.height);
      dc.ctx.restore();

      drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);
      drawGalilean(dc);
      drawLorentz(dc);
      drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

      // Divider
      dc.ctx.save();
      dc.ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      dc.ctx.lineWidth = 1;
      dc.ctx.setLineDash([4, 4]);
      dc.ctx.beginPath();
      dc.ctx.moveTo(midCx, 0);
      dc.ctx.lineTo(midCx, rect.height);
      dc.ctx.stroke();
      dc.ctx.restore();

      drawText(dc, -RANGE * 0.5, RANGE * 0.9, 'Galilean', colors.curveSecondary, 'bold 13px system-ui', 'center', 'middle');
      drawText(dc, RANGE * 0.5, RANGE * 0.9, 'Lorentz', colors.accent, 'bold 13px system-ui', 'center', 'middle');

    } else if (showMode === 'galilean') {
      drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);
      drawGalilean(dc);
      drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

      if (step === 0) {
        // Just show two events for the setup
        drawCircle(dc, 1, 2, 6, colors.pointA, '#fff', 1.5);
        drawText(dc, 1, 2, 'event', colors.textMuted, '12px system-ui', 'left', 'middle', [12, 0]);
        // Two observer worldlines
        drawLine(dc, 0, -RANGE, 0, RANGE, colors.textMuted, 1.5);
        drawLine(dc, -RANGE * 0.4, -RANGE, RANGE * 0.6, RANGE, colors.curveSecondary, 1.5, [4, 4]);
        drawText(dc, 0, -RANGE * 0.8, 'you', colors.textMuted, '11px system-ui', 'right', 'middle', [-6, 0]);
        drawText(dc, RANGE * 0.3, -RANGE * 0.3, 'train', colors.curveSecondary, '11px system-ui', 'left', 'middle', [6, 0]);
      }
    } else {
      // Lorentz only
      drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);
      drawLorentz(dc);
      drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

      // Show a sample event and its coordinates in both frames
      if (Math.abs(velocity) > 0.01) {
        const ev = { x: 2, t: 3 };
        drawCircle(dc, ev.x, ev.t, 5, colors.pointA, '#fff', 1.5);
      }
    }

    lesson.refresh();
  }

  // Mount
  app.innerHTML = '';
  app.appendChild(lesson.container);

  requestAnimationFrame(() => {
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
  });
}
