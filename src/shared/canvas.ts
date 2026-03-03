// Canvas drawing utilities with coordinate system support

export interface CoordSystem {
  // Maps world coordinates to canvas pixels
  originX: number; // canvas pixel of world origin
  originY: number;
  scaleX: number; // pixels per world unit (positive = right)
  scaleY: number; // pixels per world unit (positive = up, we flip internally)
}

export function createCoordSystem(
  canvas: HTMLCanvasElement,
  worldRange: { xMin: number; xMax: number; yMin: number; yMax: number },
  padding: number = 40
): CoordSystem {
  const w = canvas.width - 2 * padding;
  const h = canvas.height - 2 * padding;
  const worldW = worldRange.xMax - worldRange.xMin;
  const worldH = worldRange.yMax - worldRange.yMin;
  const scaleX = w / worldW;
  const scaleY = h / worldH;
  return {
    originX: padding - worldRange.xMin * scaleX,
    originY: padding + worldRange.yMax * scaleY, // flip Y
    scaleX,
    scaleY,
  };
}

export function toCanvas(cs: CoordSystem, wx: number, wy: number): [number, number] {
  return [cs.originX + wx * cs.scaleX, cs.originY - wy * cs.scaleY];
}

export function toWorld(cs: CoordSystem, cx: number, cy: number): [number, number] {
  return [(cx - cs.originX) / cs.scaleX, (cs.originY - cy) / cs.scaleY];
}

export interface DrawCtx {
  ctx: CanvasRenderingContext2D;
  cs: CoordSystem;
  canvas: HTMLCanvasElement;
}

export function setupCanvas(canvas: HTMLCanvasElement, worldRange: { xMin: number; xMax: number; yMin: number; yMax: number }, padding?: number): DrawCtx {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  // Reset canvas dimensions for drawing in CSS pixels
  const cs = createCoordSystem(
    { width: rect.width, height: rect.height } as HTMLCanvasElement,
    worldRange,
    padding
  );
  return { ctx, cs, canvas };
}

export function clear(d: DrawCtx) {
  const rect = d.canvas.getBoundingClientRect();
  d.ctx.clearRect(0, 0, rect.width, rect.height);
}

// --- Drawing primitives in world coordinates ---

export function drawLine(d: DrawCtx, x1: number, y1: number, x2: number, y2: number, style: string, width: number = 1, dash: number[] = []) {
  const [cx1, cy1] = toCanvas(d.cs, x1, y1);
  const [cx2, cy2] = toCanvas(d.cs, x2, y2);
  d.ctx.beginPath();
  d.ctx.strokeStyle = style;
  d.ctx.lineWidth = width;
  d.ctx.setLineDash(dash);
  d.ctx.moveTo(cx1, cy1);
  d.ctx.lineTo(cx2, cy2);
  d.ctx.stroke();
  d.ctx.setLineDash([]);
}

export function drawCircle(d: DrawCtx, x: number, y: number, radiusPx: number, fill: string, stroke?: string, strokeWidth?: number) {
  const [cx, cy] = toCanvas(d.cs, x, y);
  d.ctx.beginPath();
  d.ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
  d.ctx.fillStyle = fill;
  d.ctx.fill();
  if (stroke) {
    d.ctx.strokeStyle = stroke;
    d.ctx.lineWidth = strokeWidth ?? 1;
    d.ctx.stroke();
  }
}

export function drawText(d: DrawCtx, x: number, y: number, text: string, style: string, font: string = '13px system-ui', align: CanvasTextAlign = 'left', baseline: CanvasTextBaseline = 'middle', offsetPx: [number, number] = [0, 0]) {
  const [cx, cy] = toCanvas(d.cs, x, y);
  d.ctx.fillStyle = style;
  d.ctx.font = font;
  d.ctx.textAlign = align;
  d.ctx.textBaseline = baseline;
  d.ctx.fillText(text, cx + offsetPx[0], cy + offsetPx[1]);
}

export function drawArrow(d: DrawCtx, x1: number, y1: number, x2: number, y2: number, style: string, width: number = 1.5, headSize: number = 8) {
  const [cx1, cy1] = toCanvas(d.cs, x1, y1);
  const [cx2, cy2] = toCanvas(d.cs, x2, y2);
  const angle = Math.atan2(cy2 - cy1, cx2 - cx1);

  d.ctx.beginPath();
  d.ctx.strokeStyle = style;
  d.ctx.lineWidth = width;
  d.ctx.moveTo(cx1, cy1);
  d.ctx.lineTo(cx2, cy2);
  d.ctx.stroke();

  // Arrowhead
  d.ctx.beginPath();
  d.ctx.fillStyle = style;
  d.ctx.moveTo(cx2, cy2);
  d.ctx.lineTo(cx2 - headSize * Math.cos(angle - 0.4), cy2 - headSize * Math.sin(angle - 0.4));
  d.ctx.lineTo(cx2 - headSize * Math.cos(angle + 0.4), cy2 - headSize * Math.sin(angle + 0.4));
  d.ctx.closePath();
  d.ctx.fill();
}

export function drawGrid(d: DrawCtx, xMin: number, xMax: number, yMin: number, yMax: number, step: number, style: string = 'rgba(255,255,255,0.08)', width: number = 0.5) {
  for (let x = Math.ceil(xMin / step) * step; x <= xMax; x += step) {
    drawLine(d, x, yMin, x, yMax, style, width);
  }
  for (let y = Math.ceil(yMin / step) * step; y <= yMax; y += step) {
    drawLine(d, xMin, y, xMax, y, style, width);
  }
}

export function drawAxes(d: DrawCtx, xMin: number, xMax: number, yMin: number, yMax: number, xLabel: string, yLabel: string, style: string = 'rgba(255,255,255,0.5)') {
  drawArrow(d, xMin, 0, xMax, 0, style, 1.5);
  drawArrow(d, 0, yMin, 0, yMax, style, 1.5);
  drawText(d, xMax, 0, xLabel, style, '14px system-ui', 'right', 'top', [-4, 8]);
  drawText(d, 0, yMax, yLabel, style, '14px system-ui', 'left', 'bottom', [10, 8]);
}

/** Draw a curve from an array of world-coordinate points */
export function drawCurve(d: DrawCtx, points: [number, number][], style: string, width: number = 1.5, dash: number[] = []) {
  if (points.length < 2) return;
  d.ctx.beginPath();
  d.ctx.strokeStyle = style;
  d.ctx.lineWidth = width;
  d.ctx.setLineDash(dash);
  const [sx, sy] = toCanvas(d.cs, points[0][0], points[0][1]);
  d.ctx.moveTo(sx, sy);
  for (let i = 1; i < points.length; i++) {
    const [px, py] = toCanvas(d.cs, points[i][0], points[i][1]);
    d.ctx.lineTo(px, py);
  }
  d.ctx.stroke();
  d.ctx.setLineDash([]);
}

/** Check if canvas pixel is near a world point */
export function isNear(d: DrawCtx, worldX: number, worldY: number, canvasX: number, canvasY: number, radiusPx: number = 12): boolean {
  const [cx, cy] = toCanvas(d.cs, worldX, worldY);
  const dx = cx - canvasX;
  const dy = cy - canvasY;
  return dx * dx + dy * dy < radiusPx * radiusPx;
}
