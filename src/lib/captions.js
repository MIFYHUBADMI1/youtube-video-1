import { el } from './util.js';

const MAX_CHARS = 30;
const MAX_WORDS = 7;

/** Split word-timed segments into caption pages that fit one or two lines. */
function paginate(segments) {
  const pages = [];
  for (const seg of segments) {
    let cur = [];
    let chars = 0;
    for (const w of seg.words || []) {
      const text = w.w.trim();
      if (!text) continue;
      cur.push({ text, s: w.s, e: w.e });
      chars += text.length + 1;
      if (chars > MAX_CHARS || cur.length >= MAX_WORDS) {
        pages.push(cur);
        cur = [];
        chars = 0;
      }
    }
    if (cur.length) pages.push(cur);
  }

  return pages.map((words, i) => {
    const next = pages[i + 1];
    return {
      words,
      start: words[0].s,
      end: Math.min(words[words.length - 1].e + 0.45, next ? next[0].s : Infinity),
    };
  });
}

export function captions(segments, root) {
  const pages = paginate(segments);
  let index = -1;
  let spans = [];
  let enabled = true;

  function mount(page) {
    root.textContent = '';
    spans = page.words.map((w) => {
      const s = el('span', 'w', w.text);
      root.appendChild(s);
      root.appendChild(document.createTextNode(' '));
      return s;
    });
  }

  function pageAt(t) {
    let lo = 0;
    let hi = pages.length - 1;
    let hit = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (pages[mid].start <= t) {
        hit = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return hit;
  }

  return {
    update(t) {
      root.parentElement.classList.toggle('off', !enabled);
      if (!enabled) return;

      const i = pageAt(t);
      if (i < 0) {
        root.textContent = '';
        spans = [];
        index = -1;
        return;
      }
      if (i !== index) {
        index = i;
        mount(pages[i]);
      }

      const words = pages[i].words;
      let active = -1;
      for (let k = 0; k < words.length; k++) {
        if (words[k].s <= t) active = k;
      }
      for (let k = 0; k < spans.length; k++) {
        const on = k === active;
        const cls = spans[k].classList;
        if (on !== cls.contains('on')) cls.toggle('on', on);
      }
    },
    setEnabled(v) {
      enabled = v;
    },
  };
}
