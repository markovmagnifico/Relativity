// Vector and Lorentz transform utilities

export interface Vec2 {
  x: number;
  y: number;
}

export interface SpacetimeEvent {
  t: number; // time coordinate
  x: number; // space coordinate
}

// --- 2D Euclidean ---

export function rotate(p: Vec2, theta: number): Vec2 {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return {
    x: p.x * c - p.y * s,
    y: p.x * s + p.y * c,
  };
}

export function euclideanNormSq(p: Vec2): number {
  return p.x * p.x + p.y * p.y;
}

// --- Lorentz transforms ---

/** Lorentz boost in 1+1D using velocity v/c (beta) */
export function lorentzBoost(e: SpacetimeEvent, beta: number): SpacetimeEvent {
  const gamma = lorentzGamma(beta);
  return {
    t: gamma * (e.t - beta * e.x),
    x: gamma * (e.x - beta * e.t),
  };
}

/** Lorentz boost using rapidity eta */
export function lorentzBoostRapidity(e: SpacetimeEvent, eta: number): SpacetimeEvent {
  const ch = Math.cosh(eta);
  const sh = Math.sinh(eta);
  return {
    t: ch * e.t - sh * e.x,
    x: -sh * e.t + ch * e.x,
  };
}

/** Lorentz gamma factor from beta = v/c */
export function lorentzGamma(beta: number): number {
  return 1 / Math.sqrt(1 - beta * beta);
}

/** Rapidity from beta */
export function betaToRapidity(beta: number): number {
  return Math.atanh(beta);
}

/** Beta from rapidity */
export function rapidityToBeta(eta: number): number {
  return Math.tanh(eta);
}

/** Spacetime interval ds² = -dt² + dx² (c=1 units) */
export function spacetimeIntervalSq(e: SpacetimeEvent): number {
  return -e.t * e.t + e.x * e.x;
}

/** Interval between two events */
export function intervalBetween(a: SpacetimeEvent, b: SpacetimeEvent): number {
  const dt = b.t - a.t;
  const dx = b.x - a.x;
  return -dt * dt + dx * dx;
}

/** Classify interval: 'timelike' | 'spacelike' | 'lightlike' */
export function classifyInterval(ds2: number): 'timelike' | 'spacelike' | 'lightlike' {
  const eps = 1e-6;
  if (ds2 < -eps) return 'timelike';
  if (ds2 > eps) return 'spacelike';
  return 'lightlike';
}

// --- Energy-momentum ---

/** Relativistic energy from momentum p and mass m (c=1 units) */
export function relativisticEnergy(p: number, m: number): number {
  return Math.sqrt(p * p + m * m);
}

/** Velocity from momentum and mass: v = p/E (c=1) */
export function velocityFromMomentum(p: number, m: number): number {
  const E = relativisticEnergy(p, m);
  return E === 0 ? 0 : p / E;
}

// --- Utility ---

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
