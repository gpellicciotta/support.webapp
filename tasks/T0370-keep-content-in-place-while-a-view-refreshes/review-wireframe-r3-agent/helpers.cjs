// Shared in-page checks for the wireframe reviews.
exports.inPage = `
window.__rev = {
  visible(el) { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; },
  wordBreaks(root) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p || !__rev.visible(p) || p.closest('script,style,[hidden],.visually-hidden')) continue;
      const text = node.textContent;
      const re = /\\S+/g; let m;
      while ((m = re.exec(text))) {
        if (m[0].length < 2) continue;
        const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
        const rects = [...r.getClientRects()].filter(x => x.width > 0.5);
        const tops = [...new Set(rects.map(x => Math.round(x.top)))];
        if (tops.length > 1) {
          // Where did it break? find split offset
          let split = '';
          let prevTop = null;
          for (let i = 0; i < m[0].length; i++) { const rr = document.createRange(); rr.setStart(node, m.index + i); rr.setEnd(node, m.index + i + 1); const b = rr.getClientRects()[0]; if (!b) continue; const t = Math.round(b.top); if (prevTop !== null && Math.abs(t - prevTop) > 3) { split = m[0].slice(0, i) + '/' + m[0].slice(i); break; } prevTop = t; }
          out.push({ word: split || m[0], atHyphen: /[-_.]\\//.test(split), in: p.tagName.toLowerCase() + (p.className ? '.' + String(p.className).split(' ')[0] : '') });
        }
      }
    }
    return out;
  },
  controls(root) { return [...root.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"]), summary')].filter(e => __rev.visible(e) && !e.closest('[popover]:not(:popover-open)')); },
  smallTargets(root) {
    return __rev.controls(root).map(e => { const r = e.getBoundingClientRect(); return { e, w: r.width, h: r.height }; })
      .filter(x => x.w < 43.5 || x.h < 43.5)
      .map(x => ({ el: __rev.name(x.e), w: Math.round(x.w), h: Math.round(x.h) }));
  },
  name(e) { return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '') + ' "' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().slice(0, 30) + '"'; },
  overlaps(root, extra = '') {
    const sel = 'button, a[href], input, select, .badge, label, h2, h3, h4, p, time, .menu__hint, legend' + extra;
    const els = [...root.querySelectorAll(sel)].filter(e => __rev.visible(e) && !e.closest('[popover]') && !e.closest('.visually-hidden'));
    const out = [];
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = els[i], b = els[j];
      if (a.contains(b) || b.contains(a)) continue;
      // Skip a label and its own control
      if ((a.tagName === 'LABEL' && a.control === b) || (b.tagName === 'LABEL' && b.control === a)) continue;
      const r = a.getBoundingClientRect(), s = b.getBoundingClientRect();
      const ix = Math.min(r.right, s.right) - Math.max(r.left, s.left);
      const iy = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
      if (ix > 1 && iy > 1) out.push({ a: __rev.name(a), b: __rev.name(b), ix: Math.round(ix), iy: Math.round(iy) });
    }
    return out;
  },
  outside(root) {
    const vw = document.documentElement.clientWidth;
    return [...root.querySelectorAll('*')].filter(e => __rev.visible(e) && !e.closest('[popover]:not(:popover-open)')).filter(e => { const r = e.getBoundingClientRect(); return r.right > vw + 0.5 || r.left < -0.5; }).slice(0, 8).map(e => { const r = e.getBoundingClientRect(); return __rev.name(e) + ' ' + Math.round(r.left) + '-' + Math.round(r.right); });
  },
  clipped(root) {
    return [...root.querySelectorAll('*')].filter(e => __rev.visible(e) && e.children.length === 0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1) && e.clientWidth > 0 && ['hidden','clip'].includes(getComputedStyle(e).overflowX)).map(e => __rev.name(e)).slice(0, 8);
  },
  rgb(c) { const m = c.match(/[\\d.]+/g).map(Number); return m; },
  lum([r, g, b]) { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); },
  bg(e) { while (e) { const c = getComputedStyle(e).backgroundColor; const v = __rev.rgb(c); if (v.length < 4 || v[3] > 0.5) { if (!(v.length === 4 && v[3] === 0)) return v.slice(0,3); } e = e.parentElement; } return [255,255,255]; },
  contrast(e, prop = 'color') { const fg = __rev.rgb(getComputedStyle(e)[prop]).slice(0,3); const bg = __rev.bg(e); const a = __rev.lum(fg), b = __rev.lum(bg); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; },
  rect(e) { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; }
};
`;
exports.spacingCss = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }`;
exports.text200 = page => page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
