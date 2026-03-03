// Color palette for the whole app

export const colors = {
  // Background
  bg: '#0a0a0f',
  bgCard: '#12121a',
  bgCardHover: '#1a1a28',

  // Text
  text: '#e0e0e8',
  textMuted: '#8888a0',
  textDim: '#555568',

  // Accent
  accent: '#6c8aff',
  accentDim: 'rgba(108, 138, 255, 0.3)',

  // Physics: interval classification
  timelike: '#4a9eff',
  spacelike: '#ff6b6b',
  lightlike: '#ffd93d',

  // Diagram elements
  axis: 'rgba(255, 255, 255, 0.4)',
  grid: 'rgba(255, 255, 255, 0.06)',
  gridBoosted: 'rgba(108, 138, 255, 0.12)',
  cone: '#ffd93d',
  coneFill: 'rgba(255, 217, 61, 0.06)',

  // Points / events
  pointA: '#4a9eff',
  pointB: '#ff6b6b',
  pointC: '#50d890',

  // Curves
  curve: '#6c8aff',
  curveDim: 'rgba(108, 138, 255, 0.4)',
  curveSecondary: '#ff9f43',

  // Invariant circle/hyperbola
  invariant: 'rgba(80, 216, 144, 0.5)',
  invariantFill: 'rgba(80, 216, 144, 0.08)',
} as const;
