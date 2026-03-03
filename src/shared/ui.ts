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

// --- Stepped lesson system ---

export interface LessonStep {
  /** HTML for this step's explanation */
  explanation: string;
  /** Controls (sliders, buttons) to show for this step */
  controls?: HTMLElement[];
  /** Equation elements to show */
  equations?: { label?: string; el: HTMLElement; update: () => void }[];
}

export interface SteppedLessonContext {
  container: HTMLDivElement;
  canvasArea: HTMLDivElement;
  /** Current step index */
  currentStep: number;
  /** Advance to next step */
  advance: () => void;
  /** Get the step count */
  stepCount: number;
  /** Re-render current state (call after canvas changes) */
  refresh: () => void;
}

export function createSteppedLesson(
  title: string,
  subtitle: string,
  steps: LessonStep[],
  onStepChange?: (step: number) => void,
): SteppedLessonContext {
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

  // Header
  const header = document.createElement('div');
  header.className = 'lesson-header';
  const h1 = document.createElement('h1');
  h1.textContent = title;
  const sub = document.createElement('p');
  sub.className = 'lesson-subtitle';
  sub.textContent = subtitle;
  header.append(h1, sub);

  // Content grid
  const content = document.createElement('div');
  content.className = 'lesson-content';

  // Left column
  const leftCol = document.createElement('div');
  leftCol.className = 'lesson-left';

  // Steps container — holds all revealed steps
  const stepsContainer = document.createElement('div');
  stepsContainer.className = 'steps-container';

  // Equation area (shared, updates per step)
  const equationArea = document.createElement('div');
  equationArea.className = 'equation-area';

  // Controls area (shared, updates per step)
  const controlsArea = document.createElement('div');
  controlsArea.className = 'controls-area';

  // Continue button
  const continueBtn = document.createElement('button');
  continueBtn.className = 'continue-btn';
  continueBtn.textContent = 'Continue \u2192';

  // Step indicator
  const stepIndicator = document.createElement('div');
  stepIndicator.className = 'step-indicator';

  leftCol.append(stepsContainer, equationArea, controlsArea, continueBtn, stepIndicator);

  // Canvas area
  const canvasArea = document.createElement('div');
  canvasArea.className = 'canvas-area';

  content.append(leftCol, canvasArea);
  container.append(backLink, header, content);

  let currentStep = 0;
  const stepElements: HTMLDivElement[] = [];

  function renderStep(index: number) {
    // Create step element if not yet created
    if (!stepElements[index]) {
      const step = steps[index];
      const stepEl = document.createElement('div');
      stepEl.className = 'step-block';
      stepEl.innerHTML = step.explanation;
      stepElements[index] = stepEl;
      stepsContainer.appendChild(stepEl);
      // Trigger animation
      requestAnimationFrame(() => stepEl.classList.add('visible'));
    }

    // Dim previous steps
    stepElements.forEach((el, i) => {
      el.classList.toggle('dimmed', i < index);
    });

    // Update equations
    equationArea.innerHTML = '';
    const step = steps[index];
    if (step.equations && step.equations.length > 0) {
      equationArea.style.display = '';
      for (const eq of step.equations) {
        if (eq.label) {
          const lbl = document.createElement('div');
          lbl.className = 'equation-label';
          lbl.textContent = eq.label;
          equationArea.appendChild(lbl);
        }
        equationArea.appendChild(eq.el);
      }
    } else {
      equationArea.style.display = 'none';
    }

    // Update controls
    controlsArea.innerHTML = '';
    if (step.controls && step.controls.length > 0) {
      controlsArea.style.display = '';
      for (const ctrl of step.controls) {
        controlsArea.appendChild(ctrl);
      }
    } else {
      controlsArea.style.display = 'none';
    }

    // Update continue button
    if (index >= steps.length - 1) {
      continueBtn.style.display = 'none';
    } else {
      continueBtn.style.display = '';
    }

    // Update step indicator
    stepIndicator.textContent = `${index + 1} / ${steps.length}`;

    // Scroll the new step into view within the left column
    const lastStep = stepElements[index];
    if (lastStep) {
      setTimeout(() => {
        lastStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    }
  }

  function advance() {
    if (currentStep < steps.length - 1) {
      currentStep++;
      renderStep(currentStep);
      onStepChange?.(currentStep);
    }
  }

  function refresh() {
    const step = steps[currentStep];
    if (step.equations) {
      for (const eq of step.equations) {
        eq.update();
      }
    }
  }

  continueBtn.addEventListener('click', advance);

  // Initial render (defer onStepChange so caller can finish setup)
  renderStep(0);
  requestAnimationFrame(() => onStepChange?.(0));

  return {
    container,
    canvasArea,
    get currentStep() { return currentStep; },
    advance,
    stepCount: steps.length,
    refresh,
  };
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
