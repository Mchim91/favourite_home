/* Motion graphics for the TRGC landing page and the five company sites. Loaded after site.js. */
(function () {
  'use strict';
  var main = document.querySelector('main');
  if (!main) return;
  var track = document.getElementById('road-track');      /* only on the landing page */
  var company = !track;
  var mq = window.matchMedia('(max-width: 760px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var ICONS = [
    'M3 11l9-8 9 8v9h-6v-6H9v6H3z',
    'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 8c0-4 4-6 8-6s8 2 8 6z',
    'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
    'M4 4h16v4H4zm0 6h10v4H4zm0 6h16v4H4z',
    'M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z',
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'
  ];
  if (company) document.body.classList.add('mo');

  var brandMark = document.querySelector('.brand-mark');
  var monogram = brandMark ? brandMark.textContent.trim() : '';

  /* ---------------- scroll reveals ---------------- */
  function reveals() {
    if (still || !('IntersectionObserver' in window)) return;
    var sel = company
      ? '.hero-line,.hero-inner > div > *,.hero-aside,.section-head,.about-text,.who,.card,.why li,.gallery figure,.info-item,.form,.program-note,.coming-soon'
      : (mq.matches ? '.hero-inner > *,#about .section-head,.about-text,.mv article,.choose' : '');
    if (!sel) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    [].slice.call(document.querySelectorAll(sel)).forEach(function (el) {
      var sibs = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add('rv');
      if (company && el.matches('.card,.why li,.gallery figure')) el.classList.add('pop');
      if (el.matches('.hero-aside,.form,.mv article:nth-child(even)')) el.classList.add('from-right');
      if (el.matches('.who,.mv article:nth-child(odd)')) el.classList.add('from-left');
      if (el.matches('.hero-line')) el.classList.remove('rv');
      el.style.transitionDelay = Math.min(sibs, 6) * 0.09 + 's';
      io.observe(el);
    });
    /* header bars + hero line use their own "in" class without the fade */
    [].forEach.call(document.querySelectorAll('.hero-line'), function (el) {
      if (el.classList.contains('rv')) return;
      io.observe(el);
    });
  }

  /* ---------------- company sites: the road bar under the menu ---------------- */
  function flowBar() {
    var nav = document.querySelector('.nav');
    if (!company || !nav) return;
    var bar = document.createElement('div');
    bar.className = 'flow'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="flow-track"></span><span class="flow-fill"></span><span class="flow-car">' + monogram + '</span>';
    nav.appendChild(bar);
    var fill = bar.querySelector('.flow-fill'), carEl = bar.querySelector('.flow-car');
    var q = false;
    function upd() {
      q = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      fill.style.transform = 'scaleX(' + p + ')';
      carEl.style.left = (p * 100) + '%';
    }
    window.addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ---------------- phone: winding road carrying the logo through every section ---------------- */
  var J = null, path, lit, car, L = 0, y0 = 0, y1 = 0, stations = [], queued = false;
  function top(el) { return el.getBoundingClientRect().top - main.getBoundingClientRect().top; }
  function mid(el) { return top(el) + el.offsetHeight / 2; }
  function wob(y) { return 30 + 11 * Math.sin(y / 58) + 4 * Math.sin(y / 21 + 1); }

  function targets() {
    if (!company) {
      return [document.querySelector('.hero h1'), document.querySelector('#about .section-head h2'), document.querySelector('.sign')];
    }
    return [].slice.call(main.querySelectorAll('section')).map(function (s) {
      return s.querySelector('h1,h2') || s;
    });
  }

  function build() {
    if (J) { J.remove(); J = null; }
    stations = [];
    if (!mq.matches) return;
    var tg = targets();
    y0 = Math.max(20, mid(tg[0]) - 60);
    y1 = company ? main.offsetHeight - 30 : top(track) + track.offsetHeight;
    var d = '', pts = [], cum = [0], i = 0, y, x, px, py;
    for (y = y0; y <= y1; y += 8, i++) {
      x = wob(y);
      pts.push([x, y]);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      if (i) cum.push(cum[i - 1] + Math.hypot(x - px, y - py));
      px = x; py = y;
    }
    J = document.createElement('div');
    J.className = 'journey';
    J.style.height = main.offsetHeight + 'px';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    ['j-edge2', 'j-edge', 'j-bed', 'j-mid', 'j-lit'].forEach(function (c) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('class', c); p.setAttribute('d', d); svg.appendChild(p);
    });
    J.appendChild(svg);
    path = svg.querySelector('.j-bed'); lit = svg.querySelector('.j-lit');
    L = path.getTotalLength();
    lit.style.strokeDasharray = L; lit.style.strokeDashoffset = L;

    function at(yy) {
      var k = Math.max(0, Math.min(pts.length - 1, Math.round((yy - y0) / 8)));
      return { x: pts[k][0], y: pts[k][1], f: cum[k] / (cum[cum.length - 1] || 1) };
    }
    tg.forEach(function (el, n) {
      var a = at(mid(el)), s = document.createElement('span');
      s.className = 'j-station';
      s.style.left = (a.x - 17) + 'px'; s.style.top = (a.y - 17) + 'px';
      s.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="' + ICONS[n % ICONS.length] + '"/></svg>';
      J.appendChild(s); stations.push({ el: s, f: a.f });
    });
    if (!company) {
      [].forEach.call(track.querySelectorAll('.dest'), function (dest) {
        var stop = dest.querySelector('.stop');
        var a = at(mid(dest));
        stop.style.setProperty('--reach', Math.max(10, stop.getBoundingClientRect().left - a.x + 2) + 'px');
      });
      car = track.querySelector('.car').cloneNode(true);
      car.removeAttribute('style');
    } else {
      car = document.createElement('span');
      car.className = 'car';
      car.innerHTML = '<i class="car-ring"></i><b class="car-mark">' + monogram + '</b>';
    }
    J.appendChild(car);
    main.appendChild(J);
    tick();
  }

  function tick() {
    queued = false;
    if (!J) return;
    var t = J.getBoundingClientRect().top;
    var p = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - t - y0) / (y1 - y0)));
    lit.style.strokeDashoffset = L * (1 - p);
    var pt = path.getPointAtLength(p * L);
    car.style.left = pt.x + 'px'; car.style.top = pt.y + 'px';
    stations.forEach(function (s) { s.el.classList.toggle('on', p >= s.f - 0.004); });
  }

  var timer;
  function later() { clearTimeout(timer); timer = setTimeout(build, 150); }

  reveals();
  flowBar();
  build();
  window.addEventListener('load', build);
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(tick); } }, { passive: true });
  window.addEventListener('resize', later);
  if ('ResizeObserver' in window) new ResizeObserver(later).observe(main);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
})();
