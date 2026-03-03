// Lesson 2: Two Observers
// Galilean shear vs Lorentz boost — where the minus sign comes from

import { setupCanvas, clear, drawLine, drawCircle, drawText, drawGrid, drawAxes, drawCurve, type DrawCtx, toCanvas } from '../../shared/canvas.ts';
import { colors } from '../../shared/colors.ts';
import { createSlider, createLesson, createResponsiveCanvas } from '../../shared/ui.ts';
import { reactiveTeX, fmt } from '../../shared/katex-bind.ts';

const RANGE = 5;
const WORLD = { xMin: -RANGE, xMax: RANGE, yMin: -RANGE, yMax: RANGE };

export function init(app: HTMLElement) {
  let velocity = 0;
  let showMode: 'galilean' | 'lorentz' | 'both' = 'both';

  const eqGalilean = reactiveTeX(() =>
    `x' = x - vt, \\quad t' = t`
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

  const modeGalilean = document.createElement('button');
  modeGalilean.textContent = 'Galilean';
  modeGalilean.className = 'mode-btn';
  const modeLorentz = document.createElement('button');
  modeLorentz.textContent = 'Lorentz';
  modeLorentz.className = 'mode-btn';
  const modeBoth = document.createElement('button');
  modeBoth.textContent = 'Both';
  modeBoth.className = 'mode-btn active';

  const modeRow = document.createElement('div');
  modeRow.className = 'mode-row';
  modeRow.append(modeGalilean, modeLorentz, modeBoth);

  function setMode(m: typeof showMode) {
    showMode = m;
    modeGalilean.classList.toggle('active', m === 'galilean');
    modeLorentz.classList.toggle('active', m === 'lorentz');
    modeBoth.classList.toggle('active', m === 'both');
    draw();
  }
  modeGalilean.addEventListener('click', () => setMode('galilean'));
  modeLorentz.addEventListener('click', () => setMode('lorentz'));
  modeBoth.addEventListener('click', () => setMode('both'));

  const lesson = createLesson(
    'Two Observers',
    'How do moving observers relate?',
    `
      <p>You're standing on a platform. A train passes at velocity v. You both witness the same event. You agree it happened — but you disagree on <em>where</em> and <em>when</em>.</p>
      <p>The <strong>Galilean transform</strong> is the obvious guess: positions shift by vt, time stays the same. The <span style="color: ${colors.curveSecondary}">orange grid</span> shows this — horizontal lines don't tilt, meaning t' = t. Time is absolute. And there's no speed limit.</p>
      <p>But what if there's a speed that every observer measures to be the same? The Galilean transform can't handle this — it changes all speeds. The <strong>Lorentz transform</strong> is the only other option consistent with the same symmetries. The <span style="color:${colors.accent}">blue grid</span> shows it: <strong>both</strong> sets of lines tilt. Time is no longer absolute.</p>
      <p>The <strong style="color: ${colors.cone}">yellow diagonals</strong> (x = ±t) don't move under the Lorentz transform. That's the invariant speed, built into the geometry.</p>
      <div class="key-insight">
        These are the only two options consistent with basic symmetry. Either time is absolute and there's no speed limit (Galilean), or space and time mix with a minus sign, creating a boundary no boost can cross (Lorentz). Our universe is the second one.
      </div>
    `,
    {
      controls: [velSlider, modeRow],
      equations: [
        { label: 'Galilean', el: eqGalilean.el, update: eqGalilean.update },
        { label: 'Lorentz', el: eqLorentz.el, update: eqLorentz.update },
        { el: eqLorentzGamma.el, update: eqLorentzGamma.update },
        { label: 'Lorentz invariant', el: eqInvariantST.el, update: eqInvariantST.update },
      ],
    },
  );

  const canvas = createResponsiveCanvas();
  lesson.canvasArea.appendChild(canvas);

  let dc: DrawCtx;

  function drawGalilean(dc: DrawCtx) {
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
      for (let tp = -RANGE; tp <= RANGE; tp += step) {
        drawLine(dc, -RANGE, tp, RANGE, tp, 'rgba(255, 159, 67, 0.2)', 0.7);
      }
      const tLen = RANGE * 0.9;
      drawLine(dc, -velocity * tLen, -tLen, velocity * tLen, tLen,
        colors.curveSecondary, 2, [6, 4]);
      drawLine(dc, -RANGE * 0.9, 0, RANGE * 0.9, 0,
        colors.curveSecondary, 2, [6, 4]);
      drawText(dc, velocity * tLen, tLen, "t'", colors.curveSecondary, '13px system-ui', 'left', 'bottom', [4, -4]);
    }
  }

  function drawLorentz(dc: DrawCtx) {
    if (Math.abs(velocity) > 0.01) {
      const gamma = 1 / Math.sqrt(1 - velocity * velocity + 1e-15);
      const step = 1;
      for (let xp = -RANGE * 2; xp <= RANGE * 2; xp += step) {
        const pts: [number, number][] = [];
        for (let t = -RANGE; t <= RANGE; t += 0.1) {
          const x = xp / gamma + velocity * t;
          if (Math.abs(x) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.15)', 0.7);
      }
      for (let tp = -RANGE * 2; tp <= RANGE * 2; tp += step) {
        const pts: [number, number][] = [];
        for (let x = -RANGE; x <= RANGE; x += 0.1) {
          const t = tp / gamma + velocity * x;
          if (Math.abs(t) <= RANGE) pts.push([x, t]);
        }
        drawCurve(dc, pts, 'rgba(108, 138, 255, 0.15)', 0.7);
      }
      const axLen = RANGE * 0.9;
      const tNorm = axLen / Math.sqrt(1 + velocity * velocity);
      drawLine(dc, -velocity * tNorm, -tNorm, velocity * tNorm, tNorm,
        colors.accent, 2, [6, 4]);
      drawLine(dc, -tNorm, -velocity * tNorm, tNorm, velocity * tNorm,
        colors.accent, 2, [6, 4]);
      drawText(dc, velocity * tNorm, tNorm, "t'", colors.accent, '13px system-ui', 'left', 'bottom', [4, -4]);
      drawText(dc, tNorm, velocity * tNorm, "x'", colors.accent, '13px system-ui', 'left', 'top', [4, 4]);
    }

    // Light cone diagonals
    drawLine(dc, -RANGE, -RANGE, RANGE, RANGE, colors.cone, 2);
    drawLine(dc, -RANGE, RANGE, RANGE, -RANGE, colors.cone, 2);
  }

  function draw() {
    dc = setupCanvas(canvas, WORLD);
    clear(dc);

    if (showMode === 'both') {
      const [midCx] = toCanvas(dc.cs, 0, 0);
      const rect = canvas.getBoundingClientRect();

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

    } else {
      drawGrid(dc, -RANGE, RANGE, -RANGE, RANGE, 1, colors.grid);
      drawLorentz(dc);
      drawAxes(dc, -RANGE, RANGE, -RANGE, RANGE, 'x', 't', colors.axis);

      if (Math.abs(velocity) > 0.01) {
        const ev = { x: 2, t: 3 };
        drawCircle(dc, ev.x, ev.t, 5, colors.pointA, '#fff', 1.5);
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
