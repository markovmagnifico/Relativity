// UI components: sliders, controls, layout helpers

export interface SliderOpts {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  units?: string;
  formatValue?: (v: number) => string;
  onChange: (v: number) => void;
}

export function createSlider(opts: SliderOpts): HTMLDivElement {
  const wrap = document.createElement('div');
  wrap.className = 'slider-control';

  const labelRow = document.createElement('div');
  labelRow.className = 'slider-label-row';

  const label = document.createElement('label');
  label.textContent = opts.label;

  const valueDisplay = document.createElement('span');
  valueDisplay.className = 'slider-value';
  const displayVal = opts.formatValue ?? ((v: number) => v.toFixed(2));
  valueDisplay.textContent = displayVal(opts.value) + (opts.units ? ` ${opts.units}` : '');

  labelRow.append(label, valueDisplay);

  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(opts.min);
  input.max = String(opts.max);
  input.step = String(opts.step);
  input.value = String(opts.value);

  input.addEventListener('input', () => {
    const v = parseFloat(input.value);
    valueDisplay.textContent = displayVal(v) + (opts.units ? ` ${opts.units}` : '');
    opts.onChange(v);
  });

  wrap.append(labelRow, input);
  return wrap;
}

export function createButton(text: string, onClick: () => void, className?: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.textContent = text;
  if (className) btn.className = className;
  btn.addEventListener('click', onClick);
  return btn;
}

// --- Lesson layout ---

export interface EquationBinding {
  label?: string;
  el: HTMLElement;
  update: () => void;
}

export interface LessonContext {
  container: HTMLDivElement;
  canvasArea: HTMLDivElement;
  /** Call to re-render all equation bindings */
  refresh: () => void;
}

export function createLesson(
  title: string,
  subtitle: string,
  explanationHTML: string,
  opts?: {
    controls?: HTMLElement[];
    equations?: EquationBinding[];
  },
): LessonContext {
  const container = document.createElement('div');
  container.className = 'lesson-container';

  // Back link
  const backLink = document.createElement('a');
  backLink.href = '#';
  backLink.className = 'back-link';
  backLink.textContent = '\u2190 Back';
  backLink.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.hash = '';
  });

  // Header (back link + centered title in one row)
  const header = document.createElement('div');
  header.className = 'lesson-header';
  const headerText = document.createElement('div');
  headerText.className = 'lesson-header-text';
  const h1 = document.createElement('h1');
  h1.textContent = title;
  const sub = document.createElement('p');
  sub.className = 'lesson-subtitle';
  sub.textContent = subtitle;
  headerText.append(h1, sub);
  header.append(backLink, headerText);

  // Content grid
  const content = document.createElement('div');
  content.className = 'lesson-content';

  // Left column
  const leftCol = document.createElement('div');
  leftCol.className = 'lesson-left';

  // Explanation
  const explanationEl = document.createElement('div');
  explanationEl.className = 'lesson-explanation';
  explanationEl.innerHTML = explanationHTML;
  leftCol.appendChild(explanationEl);

  // Equations
  const equations = opts?.equations ?? [];
  if (equations.length > 0) {
    const equationArea = document.createElement('div');
    equationArea.className = 'equation-area';
    for (const eq of equations) {
      if (eq.label) {
        const lbl = document.createElement('div');
        lbl.className = 'equation-label';
        lbl.textContent = eq.label;
        equationArea.appendChild(lbl);
      }
      equationArea.appendChild(eq.el);
    }
    leftCol.appendChild(equationArea);
  }

  // Controls
  const controls = opts?.controls ?? [];
  if (controls.length > 0) {
    const controlsArea = document.createElement('div');
    controlsArea.className = 'controls-area';
    for (const ctrl of controls) {
      controlsArea.appendChild(ctrl);
    }
    leftCol.appendChild(controlsArea);
  }

  // Scroll-driven fade: remove bottom fade when scrolled to end
  function updateScrollFade() {
    const atTop = leftCol.scrollTop < 4;
    const atBottom = leftCol.scrollHeight - leftCol.scrollTop - leftCol.clientHeight < 4;

    let mask: string;
    if (atTop && atBottom) {
      mask = 'none';
    } else if (atTop) {
      mask = 'linear-gradient(to bottom, black 0%, black 92%, transparent 100%)';
    } else if (atBottom) {
      mask = 'linear-gradient(to bottom, transparent 0%, black 8%, black 100%)';
    } else {
      mask = 'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)';
    }
    leftCol.style.maskImage = mask;
    leftCol.style.webkitMaskImage = mask;
  }
  leftCol.addEventListener('scroll', updateScrollFade, { passive: true });
  // Run once after layout
  requestAnimationFrame(updateScrollFade);

  // Canvas area
  const canvasArea = document.createElement('div');
  canvasArea.className = 'canvas-area';

  content.append(leftCol, canvasArea);
  container.append(header, content);

  function refresh() {
    for (const eq of equations) {
      eq.update();
    }
  }

  return { container, canvasArea, refresh };
}

/** Create a canvas element sized to fill its container */
export function createResponsiveCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'lesson-canvas';
  return canvas;
}

/** Get CSS pixel coordinates from a mouse/touch event relative to canvas */
export function getCanvasPos(canvas: HTMLCanvasElement, e: MouseEvent | Touch): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  };
}
