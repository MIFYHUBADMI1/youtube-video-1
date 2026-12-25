export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeIn = (t) => t * t * t;

export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/** `THE BIGGEST *LIE* IN TECH` -> the starred run becomes an accent span. */
export function rich(parent, text, accentCls = 'accent') {
  for (const part of String(text).split(/(\*[^*]+\*)/g)) {
    if (!part) continue;
    if (part.startsWith('*') && part.endsWith('*')) {
      parent.appendChild(el('em', accentCls, part.slice(1, -1)));
    } else {
      parent.appendChild(document.createTextNode(part));
    }
  }
  return parent;
}

export const timecode = (s) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};

/** Scale the 1920x1080 stage to the window and centre it with explicit px. */
export function fitStage(stage, reserve = 0) {
  const vw = window.innerWidth;
  const vh = window.innerHeight - reserve;
  const s = Math.min(vw / 1920, vh / 1080);
  stage.style.position = 'absolute';
  stage.style.transformOrigin = '0 0';
  stage.style.transform = `scale(${s})`;
  stage.style.left = `${Math.round((vw - 1920 * s) / 2)}px`;
  stage.style.top = `${Math.round((vh - 1080 * s) / 2)}px`;
}
