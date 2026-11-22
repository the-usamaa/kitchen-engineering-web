/* ==========================================================================
   Kitchen Engineering · web motion kit             ke-motion.js  (v1.0)
   No dependencies. Load with:  <script src="ke-motion.js" defer></script>
   It finds the ke- pieces on the page and switches them on. For content added
   later (AJAX, filters, page builders) call  KE.init(container).
   KE.replay(element) plays a scroll-in piece again.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('ke-js');
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };
  var once = function (el, key) { if (el['_ke' + key]) return false; el['_ke' + key] = 1; return true; };
  var add = function (parent, tag, cls) { var n = doc.createElement(tag); if (cls) n.className = cls; parent.appendChild(n); return n; };

  /* ---- things that play when they scroll into view: [data-ke-in] gets class ke-in ---- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { enter(e.target); io.unobserve(e.target); } });
  }, { threshold: .35 }) : null;
  function enter(el) {
    el.classList.add('ke-in');
    $$('[data-ke-count]', el).concat(el.matches('[data-ke-count]') ? [el] : []).forEach(count);
    if (el.classList.contains('ke-type')) type(el);
  }
  function count(el) {
    var to = parseFloat(el.dataset.keCount), suf = el.dataset.keSuffix || '', t0 = performance.now(), d = 1300;
    if (still) { el.textContent = to + suf; return; }
    (function tick(t) { var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(tick); })(t0);
  }
  function type(el) {
    var full = el.dataset.keText || (el.dataset.keText = el.textContent.trim()), i = 0;
    el.setAttribute('aria-label', full);
    if (still) { el.textContent = full; return; }
    el.textContent = ''; el.classList.add('ke-typing-on');
    (function next() { el.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(next, 34 + (full[i - 1] === ' ' ? 40 : 0)); else setTimeout(function () { el.classList.remove('ke-typing-on'); }, 500); })();
  }

  /* ---- heat grid: plus marks warm up near the cursor, a slow band of heat passes on its own ---- */
  function grid(c) {
    var x = c.getContext('2d'), W, H, mx = -999, my = -999, dpr = Math.min(2, devicePixelRatio || 1), on = true;
    var light = c.dataset.keTheme === 'light', step = +c.dataset.keStep || 56, host = c.parentElement;
    var size = function () { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    host.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { mx = my = -999; });
    if (io) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(draw); }).observe(c);
    var base = light ? [205, 205, 205] : [38, 38, 38], red = [227, 28, 57], amb = [255, 176, 46];
    var col = function (k) { var u = k < .55 ? k / .55 : (k - .55) / .45, p = k < .55 ? base : red, q = k < .55 ? red : amb; return 'rgb(' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * u); }).join(',') + ')'; };
    function draw(t) {
      if (!on) return;
      x.clearRect(0, 0, W, H);
      var per = W + H * .6 + 800, front = (t / 9000 % 1) * per;
      for (var y = step / 2; y < H; y += step) for (var X = step / 2; X < W; X += step) {
        var d = ((X + y * .6 - front) % per + per) % per; if (d > per / 2) d -= per;
        var k = still ? 0 : Math.max(0, 1 - Math.abs(d) / 380) * .55;
        k = Math.max(k, Math.max(0, 1 - Math.hypot(X - mx, y - my) / 220)); k = k * k * (3 - 2 * k);
        var r = 4 + k * 6; x.strokeStyle = col(k); x.lineWidth = 1.2 + k * 1.4;
        x.beginPath(); x.moveTo(X - r, y); x.lineTo(X + r, y); x.moveTo(X, y - r); x.lineTo(X, y + r); x.stroke();
      }
      if (!still) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---- before / after ---- */
  function compare(el) {
    var imgs = $$(':scope > img', el); if (imgs.length < 2) return;
    add(el, 'div', 'ke-compare__bar');
    var l = add(el, 'em', 'l'), r = add(el, 'em', 'r');
    l.textContent = el.dataset.keBefore || 'Before'; r.textContent = el.dataset.keAfter || 'After';
    var range = add(el, 'input'); range.type = 'range'; range.min = 0; range.max = 100; range.value = 50;
    range.setAttribute('aria-label', 'Compare before and after');
    range.addEventListener('input', function () { el.classList.add('ke-touched'); el.style.setProperty('--ke-x', range.value + '%'); });
  }

  /* ---- picture viewer ---- */
  function viewer(el) {
    var im = $$(':scope > img', el); if (im.length < 2) return;
    var ui = add(el, 'div', 'ke-viewer__ui'), cap = add(ui, 'div', 'ke-viewer__cap'), nav = add(ui, 'div', 'ke-viewer__nav'), i = 0, timer;
    var show = function (j) {
      if (j === i) return;
      im.forEach(function (x) { x.classList.remove('ke-prev'); });
      im[i].classList.remove('ke-cur'); im[i].classList.add('ke-prev'); im[j].classList.add('ke-cur'); i = j; paint();
    };
    var paint = function () { cap.textContent = im[i].alt || ''; cap.hidden = !im[i].alt; btns.forEach(function (b, n) { b.setAttribute('aria-current', n === i); }); };
    var btns = im.map(function (x, n) { var b = add(nav, 'button'); b.type = 'button'; b.setAttribute('aria-label', x.alt || 'Slide ' + (n + 1)); b.addEventListener('click', function () { clearInterval(timer); show(n); }); return b; });
    im[0].classList.add('ke-cur'); paint();
    var auto = +el.dataset.keAuto;
    if (auto && !still) { var seen = false; if (io) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .5 }).observe(el); timer = setInterval(function () { if (seen) show((i + 1) % im.length); }, auto); }
  }

  /* ---- tabs ---- */
  function tabs(el) {
    var btns = $$('[data-ke-tab]', el), bar = add(el, 'i', 'ke-tabs__bar');
    var pick = function (b) {
      btns.forEach(function (x) { var onx = x === b; x.setAttribute('aria-selected', onx); var p = doc.querySelector('[data-ke-panel="' + x.dataset.keTab + '"]'); if (p) p.hidden = !onx; });
      el.style.setProperty('--ke-l', b.offsetLeft + 'px'); el.style.setProperty('--ke-w', b.offsetWidth + 'px');
    };
    el.setAttribute('role', 'tablist');
    btns.forEach(function (b) { b.setAttribute('role', 'tab'); b.addEventListener('click', function () { pick(b); }); });
    var first = btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0] || btns[0];
    if (first) { pick(first); addEventListener('resize', function () { pick(btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0]); }); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { pick(first); }); }
  }

  /* ---- process steps: fill the line with scroll ---- */
  var stepsEls = [];
  function stepsTick() {
    var mid = innerHeight * .62;
    stepsEls.forEach(function (el) {
      var r = el.getBoundingClientRect(); el.style.setProperty('--ke-p', Math.max(0, Math.min(1, (mid - r.top) / r.height)));
      $$(':scope > li', el).forEach(function (li) { li.classList.toggle('ke-on', li.getBoundingClientRect().top < mid); });
    });
  }

  /* ---- decorate: add the little parts so the page markup stays short ---- */
  function init(scope) {
    scope = scope || doc;
    $$('.ke-logo', scope).forEach(function (s) { if (!once(s, 'logo')) return; $$('.t', s).forEach(function (p, i) { p.style.setProperty('--i', i); }); $$('path', s).forEach(function (p) { p.setAttribute('pathLength', '1'); }); });
    $$('.ke-words', scope).forEach(function (h) {
      if (!once(h, 'words')) return; var n = 0;
      (function walk(node) { Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) { var f = doc.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { f.appendChild(doc.createTextNode(w)); return; } var s = doc.createElement('span'); s.className = 'ke-w'; s.style.setProperty('--i', n++); s.textContent = w; f.appendChild(s); }); node.replaceChild(f, c); }
        else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      }); })(h);
      h.style.setProperty('--n', n);
    });
    $$('.ke-framed', scope).forEach(function (f) { if (!once(f, 'fr')) return; ['l t', 'l b', 'l s', 'l e', 'sq a', 'sq z'].forEach(function (c) { add(f, 'i', c); }); var d = add(f, 'span', 'dots'); add(d, 'i'); add(d, 'i'); add(d, 'i'); });
    $$('.ke-card', scope).forEach(function (c) { if (!once(c, 'card')) return; add(c, 'i', 'c a'); add(c, 'i', 'c z'); var g = add(c, 'span', 'go'); add(g, 'i'); add(g, 'i'); add(g, 'i'); });
    $$('.ke-photo', scope).forEach(function (p) { if (!once(p, 'ph')) return; for (var i = 0; i < 4; i++) add(p, 'i', 'c'); });
    $$('.ke-stat', scope).forEach(function (s) { if (!once(s, 'st')) return; var d = doc.createElement('span'); d.className = 'dots'; add(d, 'i'); add(d, 'i'); add(d, 'i'); s.insertBefore(d, s.firstChild); });
    $$('.ke-marquee', scope).forEach(function (m) { if (!once(m, 'mq') || m.children.length !== 1) return; var c = m.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); m.appendChild(c); });
    $$('canvas.ke-grid', scope).forEach(function (c) { if (once(c, 'grid')) grid(c); });
    $$('.ke-compare', scope).forEach(function (c) { if (once(c, 'cmp')) compare(c); });
    $$('.ke-viewer', scope).forEach(function (v) { if (once(v, 'vw')) viewer(v); });
    $$('.ke-tabs', scope).forEach(function (t) { if (once(t, 'tabs')) tabs(t); });
    $$('.ke-steps,[data-ke-steps]', scope).forEach(function (s) { if (once(s, 'steps')) stepsEls.push(s); });
    $$('[data-ke-in]', scope).forEach(function (el) { if (!once(el, 'in')) return; if (io && !/[?&]ke-still/.test(location.search)) io.observe(el); else enter(el); });
    $$('video[data-ke-video]', scope).forEach(function (v) { if (!once(v, 'vid') || !io) return; v.muted = true; new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: .4 }).observe(v); });
    stepsTick();
  }
  function replay(el) { el.classList.remove('ke-in'); void el.getBoundingClientRect(); enter(el); }

  /* ---- page-wide pieces ---- */
  function page() {
    var prog = doc.querySelector('.ke-progress');
    addEventListener('scroll', function () { if (prog) prog.style.setProperty('--ke-p', root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight)); stepsTick(); }, { passive: true });
    addEventListener('resize', stepsTick);

    // (kit preloader removed: the site has its own)

    // (page wipe removed: full reloads break Next client navigation)
    // (init is called by <KeMotion /> once React has hydrated; see ke-motion.tsx)
  }
  window.KE = { init: init, replay: replay };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', page); else page();
})();
