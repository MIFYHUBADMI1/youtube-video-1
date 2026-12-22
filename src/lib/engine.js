export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a || 1e-6));

export const smoothstep = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t), 5);
export const easeOutBack = (t, s = 1.70158) => {
  t = clamp(t) - 1;
  return 1 + (s + 1) * t * t * t + s * t * t;
};
export const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;

/** Deterministic hash-based noise so every render of a frame is identical. */
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function noise(n) {
  const i = Math.floor(n);
  return lerp(hash(i), hash(i + 1), smoothstep(n - i));
}

/** Critically-ish damped spring, stepped with a fixed dt. */
export class Spring {
  constructor(value = 0, stiffness = 180, damping = 18) {
    this.value = value;
    this.target = value;
    this.vel = 0;
    this.k = stiffness;
    this.d = damping;
  }
  step(dt) {
    this.vel += ((this.target - this.value) * this.k - this.vel * this.d) * dt;
    this.value += this.vel * dt;
    return this.value;
  }
}

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.roll = 0;
    this.fov = 980;
    this.cx = 0;
    this.cy = 0;
  }
  /** Perspective-project a world point. z is depth (larger = farther). */
  project(x, y, z) {
    const d = Math.max(60, z - this.z);
    const s = this.fov / d;
    return { x: this.cx + (x - this.x) * s, y: this.cy + (y - this.y) * s, s, d };
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Wrap text to a max pixel width, returning lines. */
export function wrap(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function setFont(ctx, weight, size, family = 'Inter') {
  ctx.font = `${weight} ${size}px '${family}', sans-serif`;
}
