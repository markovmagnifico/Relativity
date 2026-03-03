// Reactive KaTeX equation rendering
import katex from 'katex';

/** Render a KaTeX expression into an element */
export function renderTeX(el: HTMLElement, tex: string, displayMode: boolean = false) {
  katex.render(tex, el, {
    displayMode,
    throwOnError: false,
    trust: true,
  });
}

/** Create an inline KaTeX span */
export function texSpan(tex: string, displayMode: boolean = false): HTMLSpanElement {
  const span = document.createElement('span');
  renderTeX(span, tex, displayMode);
  return span;
}

/**
 * Create a reactive equation element that updates when values change.
 * templateFn takes current values and returns a TeX string.
 */
export function reactiveTeX(
  templateFn: () => string,
  displayMode: boolean = true
): { el: HTMLDivElement; update: () => void } {
  const el = document.createElement('div');
  el.className = 'reactive-tex';
  const update = () => {
    try {
      renderTeX(el, templateFn(), displayMode);
    } catch {
      // Silently handle KaTeX errors during rapid updates
    }
  };
  update();
  return { el, update };
}

/**
 * Format a number nicely for display in equations.
 */
export function fmt(n: number, decimals: number = 3): string {
  if (Math.abs(n) < 1e-10) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-10) return Math.round(n).toString();
  return n.toFixed(decimals).replace(/\.?0+$/, '');
}
