/* Summer Programme, Druk Gyalpo’s Institute: menus, scroll reveals, the home cover, the helix of photographs,
   the students' words, tabs, the typical day, the packing list, the photo viewer, question search and the film.
   Every page still reads in full without it. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var smooth = reduce ? 'auto' : 'smooth';

  // ---------------------------------------------------------------- menus
  var wide = window.matchMedia('(min-width: 981px)');
  var dds = $$('.dd'), head = $('.site-head');
  var sheet = $('.dd-bg'), closeSearch = null;
  // the shared sheet takes the height of the open group's panel, or folds away
  var sync = function () {
    if (!head) return;
    var on = $('.dd.open');
    head.classList.toggle('dd-on', !!on);
    if (sheet) sheet.style.height = on && wide.matches ? $('.dd-panel', on).offsetHeight + 'px' : '0px';
  };
  var closeAll = function (except) {
    dds.forEach(function (d) {
      if (d === except) return;
      d.classList.remove('open');
      $('.dd-btn', d).setAttribute('aria-expanded', 'false');
    });
    sync();
  };
  // on a wide screen each group's links start exactly under the word that opened them
  var under = function (d, b) {
    var ul = $('.dd-panel ul', d); ul.style.marginLeft = ''; if (!wide.matches) return;
    var box = ul.getBoundingClientRect(), far = Math.max.apply(null, $$('a', ul).map(function (a) { return a.offsetWidth; }));
    ul.style.marginLeft = Math.max(0, Math.min(b.getBoundingClientRect().left + parseFloat(getComputedStyle(b).paddingLeft) - box.left, box.width - far)) + 'px';
  };
  window.addEventListener('resize', function () {
    dds.forEach(function (d) { if (d.classList.contains('dd-apply')) return; if (d.classList.contains('open')) under(d, $('.dd-btn', d)); else $('.dd-panel ul', d).style.marginLeft = ''; });
  });
  dds.forEach(function (d) {
    var b = $('.dd-btn', d), t = null, apply = d.classList.contains('dd-apply');
    var set = function (open) {
      if (open) { closeAll(d); if (apply) setMenu(false); if (closeSearch && (apply || wide.matches)) closeSearch(); }   // a menu takes the place of an open search
      d.classList.toggle('open', open); if (open && !apply) under(d, b);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      sync();
    };
    // pointing at Apply has already opened it, so a click there must not shut it again
    b.addEventListener('click', function (e) { set(apply && wide.matches && e.detail ? true : !d.classList.contains('open')); });
    d.addEventListener('mouseenter', function () { if (wide.matches) { clearTimeout(t); t = setTimeout(function () { set(true); }, head.classList.contains('search-on') ? 220 : 80); } });
    d.addEventListener('mouseleave', function () { if (wide.matches) { clearTimeout(t); t = setTimeout(function () { set(false); }, 220); } });
    d.addEventListener('focusout', function (e) { if (wide.matches && !d.contains(e.relatedTarget)) set(false); });
  });
  var mbtn = $('.menu-btn'), nav = $('#nav');
  var setMenu = function (open) {
    if (!mbtn) return;
    mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  };
  if (mbtn) mbtn.addEventListener('click', function () { var open = mbtn.getAttribute('aria-expanded') !== 'true'; if (open) closeAll(); setMenu(open); });
  wide.addEventListener && wide.addEventListener('change', function () { setMenu(false); closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = $('.dd.open');
    if (open) { closeAll(); $('.dd-btn', open).focus(); }
    if (mbtn && mbtn.getAttribute('aria-expanded') === 'true') { setMenu(false); mbtn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd') && (wide.matches || $('.dd-apply.open'))) closeAll(); });

  // ---------------------------------------------------------------- site search
  // The magnifier opens a sheet under the bar, as on apple.com: quick links first, then results as one types,
  // from an index of every page written at build time (assets/search-index.js), so no server is needed.
  var sbtn = $('.search-btn'), sbox = $('#search');
  if (sbtn && sbox) {
    var sinput = $('input', sbox), sout = $('.search-out', sbox), quick = sout.innerHTML, loaded = false;
    var fold = function (s) {
      return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'");
    };
    var esc = function (s) {
      return s.replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; });
    };
    var reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var mark = function (s, terms) {
      var out = esc(s);
      terms.forEach(function (t) {
        if (t.length < 2) return;
        out = out.replace(new RegExp('(' + reEsc(esc(t)) + ')', 'gi'), '<mark>$1</mark>');
      });
      return out;
    };
    var snippet = function (text, terms) {
      var f = fold(text), at = -1;
      terms.forEach(function (t) { var i = f.indexOf(t); if (i > -1 && (at < 0 || i < at)) at = i; });
      if (at < 0) return text.slice(0, 140) + (text.length > 140 ? '…' : '');
      var a = at > 60 ? text.lastIndexOf(' ', at - 60) + 1 : 0;
      var z = text.indexOf(' ', Math.min(text.length, at + 110));
      if (z < 0) z = text.length;
      return (a > 0 ? '…' : '') + (z < text.length ? text.slice(a, z).replace(/[\s.,;:]+$/, '') + '…' : text.slice(a, z));
    };
    var find = function (q) {
      var terms = fold(q).split(/\s+/).filter(Boolean);
      if (!terms.length) { sout.innerHTML = quick; return; }
      if (!window.SEARCH_INDEX) { load(); return; }
      var hits = [];
      window.SEARCH_INDEX.forEach(function (p) {
        var t = fold(p.t), h = fold(p.h), x = fold(p.x), k = fold(p.k), score = 0;
        for (var i = 0; i < terms.length; i++) {
          var term = terms[i], n = x.split(term).length - 1;
          var w = term.length > 2 && (' ' + k).indexOf(' ' + term) > -1;
          if (t.indexOf(term) < 0 && h.indexOf(term) < 0 && !n && !w) return;
          score += (t.indexOf(term) > -1 ? 12 : 0) + (h.indexOf(term) > -1 ? 5 : 0) + (w ? 10 : 0) + Math.min(n, 8);
        }
        hits.push({ p: p, s: score });
      });
      hits.sort(function (a, b) { return b.s - a.s; });
      sout.innerHTML = hits.length
        ? '<p class="search-h">' + (hits.length === 1 ? '1 page' : hits.length + ' pages') + '</p><ul class="search-res">' +
          hits.slice(0, 7).map(function (r) {
            return '<li><a href="' + r.p.u + '"><b>' + mark(r.p.t, terms) + '</b><span>' + mark(snippet(r.p.x, terms), terms) + '</span></a></li>';
          }).join('') + '</ul>'
        : '<p class="search-h">No pages match “' + esc(q) + '”</p>' + quick.replace(/<p class="search-h">[^<]*<\/p>/, '');
    };
    var load = function () {
      if (loaded || window.SEARCH_INDEX) return;
      loaded = true;
      var me = $('script[data-index]'), s = document.createElement('script');
      s.src = me ? me.getAttribute('data-index') : 'assets/search-index.js';
      s.onload = function () { if (sinput.value) find(sinput.value); };
      document.head.appendChild(s);
    };
    var isOpen = function () { return sbtn.getAttribute('aria-expanded') === 'true'; };
    var setSearch = function (open) {
      if (open) { closeAll(); setMenu(false); load(); find(sinput.value); }   // Escape empties the box, so the results start afresh too
      sbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      sbtn.setAttribute('aria-label', open ? 'Close search' : 'Search');
      head.classList.toggle('search-on', open);
      document.body.classList.toggle('search-open', open);
      if (open) setTimeout(function () { sinput.focus(); }, reduce ? 0 : 120);
    };
    closeSearch = function () { if (isOpen()) setSearch(false); };
    sbtn.addEventListener('click', function () { setSearch(!isOpen()); });
    sinput.addEventListener('input', function () { find(sinput.value); });
    $('form', sbox).addEventListener('submit', function (e) {
      e.preventDefault();
      var first = $('.search-res a', sout);
      if (first) location.href = first.getAttribute('href');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setSearch(false); sbtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !e.target.closest('#search') && !e.target.closest('.search-btn')) setSearch(false);
    });
    $$('.dd-btn').concat(mbtn ? [mbtn] : []).forEach(function (b) {
      b.addEventListener('click', function () { if (isOpen()) setSearch(false); });
    });
  }

  // ---------------------------------------------------------------- pictures in good time
  // On the home page nothing else is fetched until the cover has been painted (assets/vale.js says when), or after four seconds.
  var waits = $('.ib-dzong') ? [] : null;
  var afterCover = function (fn) { if (waits) waits.push(fn); else fn(); };
  var goOn = function () { var w = waits || []; waits = null; w.forEach(function (fn) { fn(); }); };
  document.addEventListener('cover', goOn); setTimeout(goOn, 4000);
  var thrift = navigator.connection && navigator.connection.saveData;
  // Photographs further down are fetched two screens before they are reached.
  if ('IntersectionObserver' in window && !thrift) window.addEventListener('load', function () { afterCover(function () {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.loading = 'eager'; near.unobserve(en.target); } });
    }, { rootMargin: '200% 0px' });
    $$('img[loading="lazy"]').forEach(function (im) { near.observe(im); });
  }); });
  // When a link to another page is pointed at or touched, that page and its first picture are fetched, so that both are there on arrival.
  var fetched = {}, wait = 0;
  var ahead = function (a) {
    var u = a.origin === location.origin && !a.hasAttribute('download') && a.pathname !== location.pathname && !/\.(?!html)\w+$/.test(a.pathname) ? a.origin + a.pathname : '';
    if (!u || fetched[u] || thrift || !window.fetch || !window.DOMParser) return;
    fetched[u] = true;
    fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), abs = function (s) { return new URL(s, u).href; };
      $$('link[rel="preload"][as="image"]', d).forEach(function (l) { new Image().src = abs(l.getAttribute('href')); });
      var im = $('img[fetchpriority="high"]', d); if (!im) return;
      var src = im.getAttribute('srcset') || im.getAttribute('src'), n = new Image();
      $$('source', im.parentNode).some(function (s) { if (!window.matchMedia(s.getAttribute('media') || 'all').matches) return false; src = s.getAttribute('srcset'); return true; });
      n.sizes = '100vw'; n.srcset = src.split(/,\s+/).map(function (p) { p = p.trim().split(/\s+/); return abs(p[0]) + (p[1] ? ' ' + p[1] : ''); }).join(', ');
    }).catch(function () {});
  };
  var link = function (e) { return e.target.closest && e.target.closest('a[href]'); };
  document.addEventListener('mouseover', function (e) { var a = link(e); clearTimeout(wait); if (a) wait = setTimeout(function () { ahead(a); }, 60); });
  ['touchstart', 'focusin'].forEach(function (k) { document.addEventListener(k, function (e) { var a = link(e); if (a) ahead(a); }, { passive: true }); });

  // ---------------------------------------------------------------- fade sections in
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // ---------------------------------------------------------------- home cover: a clear top bar over it
  var cov = $('.hh');
  if (cov && head) (function () {
    var t = false;
    var set = function () { t = false; head.classList.toggle('over', cov.getBoundingClientRect().bottom > head.offsetHeight + 1); };
    window.addEventListener('scroll', function () { if (!t) { t = true; window.requestAnimationFrame(set); } }, { passive: true });
    window.addEventListener('resize', set);
    set();
  })();

  // ---------------------------------------------------------------- home cover: the door opens
  // The cover stays in place while its tall section scrolls by. The door photograph is cut where its two leaves
  // meet (data-seam); as the page scrolls the leaves part to the left and right, the sky behind settles from a
  // slight zoom, and the name comes up. Every value follows the scroll with a little easing, so it glides.
  // On load the door eases open by a hair, as an invitation. Without motion the door is never shown.
  var hh = $('.hh'), door = $('.hh-door');
  if (hh && door && !reduce) (function () {
    var stg = $('.hh-stage', hh), sky = $('picture', stg), mast = $('.hh-mast', stg);
    var L = $('.hh-leaf.l', door), R = $('.hh-leaf.r', door), imgs = $$('img', door);
    var seam = parseFloat(door.getAttribute('data-seam')) || 0.5, ratio = 1.5;
    var measure = function () { var im = imgs[0]; if (im.naturalWidth) ratio = im.naturalWidth / im.naturalHeight; };
    var W = 0, H = 0, S = 0, cur = 0, target = 0, floor = 0, raf = 0;
    var lay = function () {
      W = stg.clientWidth; H = stg.clientHeight;
      var dw = Math.max(W, H * ratio), dh = dw / ratio, at = seam * dw;
      var ox = clamp(at - W / 2, 0, dw - W), oy = (dh - H) / 2;
      S = at - ox;
      L.style.width = S + 'px'; R.style.width = (W - S) + 'px';
      imgs.forEach(function (im, i) {
        im.style.width = dw + 'px'; im.style.height = dh + 'px';
        im.style.transform = 'translate(' + (-ox - (i ? S : 0)) + 'px,' + (-oy) + 'px)';
      });
    };
    var goal = function () {
      var span = hh.offsetHeight - H;
      var t = span > 0 ? clamp(-hh.getBoundingClientRect().top / (span * 0.82), 0, 1) : 1;
      return Math.max(floor, t * t * (3 - 2 * t));
    };
    var paint = function () {
      var o = cur, push = 1.04 * o;
      L.style.transform = 'translate3d(' + (-S * push) + 'px,0,0)';
      R.style.transform = 'translate3d(' + ((W - S) * push) + 'px,0,0)';
      var sh = 'rgba(0,0,0,' + (0.6 * Math.min(1, o * 6)).toFixed(3) + ')';
      L.style.boxShadow = '30px 0 70px ' + sh; R.style.boxShadow = '-30px 0 70px ' + sh;
      door.style.transform = 'scale(' + (1 + 0.06 * o) + ')';
      door.style.transformOrigin = S + 'px 50%';
      if (sky) sky.style.transform = 'scale(' + (1.14 - 0.14 * o) + ')';
      var a = clamp((o - 0.35) / 0.45, 0, 1);
      mast.style.opacity = a;
      mast.style.transform = 'translateY(calc(-50% + ' + ((1 - a) * 26) + 'px))';
    };
    var frame = function () {
      raf = 0;
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      paint();
      if (cur !== target) raf = requestAnimationFrame(frame);
    };
    var on = function () { target = goal(); if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', function () { lay(); on(); });
    measure(); lay(); cur = target = goal(); paint();
    imgs[0].addEventListener('load', function () { measure(); lay(); paint(); });
    setTimeout(function () { floor = 0.009; on(); }, 900);
  })();

  // ---------------------------------------------------------------- the vertical double helix of photographs (home)
  // A true double helix in 3D, in the manner of the one on Claude Science: two strands half a turn
  // apart, each photograph turned to follow the curve, the ones behind receding into the dark and
  // softening. It never stops of its own accord: it turns slowly and steadily, a scroll of the page
  // or a drag spins it faster for a moment, and it eases back to its steady pace, in whichever
  // direction it was last sent. The pointer sliding past makes the front photographs swell, dock-style,
  // and never slows the turn; clicking changes nothing, so it never stalls. Keyboard
  // users can focus it (which holds it still), turn it with the arrow keys, and Space pauses it.
  // With reduced motion it does not turn by itself. Every photograph in the folder passes by in turn.
  // Smoothness, December 2026: place and speed never jump. A drag is followed through a short spring, so uneven
  // pointer events do not show; letting go keeps the speed the photographs already had; a scroll is spread over
  // several frames; everything runs on time, not on frames. Photographs are decoded before they are needed, and a
  // frame changes only transforms and filters, which need no repainting.
  var hel = $('[data-helix]');
  if (hel) (function () {
    var slots = $$('li', hel), btns = slots.map(function (li) { return $('.hx', li); });
    var photos = btns.map(function (b) { return { src: b.getAttribute('data-src'), label: b.getAttribute('aria-label'), c: b.style.getPropertyValue('--c') }; });
    var M = photos.length;
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var STEP = 34 * Math.PI / 180;      // turn between neighbouring photographs on a strand
    var SPACING = 0.46;                 // rise between neighbours, as a share of a photograph’s height
    var AUTO = reduce ? 0 : 0.0045;     // steady pace, in photographs per frame at 60 frames a second
    var SETTLE = 620, FOLLOW = 30, SPREAD = 90, KICK = 0.0002, MAXV = 0.22, FLING = 0.6;   // milliseconds; and photographs per frame
    var MINS = 0.72, BACKFADE = 0.8, BACKBLUR = coarse ? 0 : 7;
    var W, H, w, h, gap, R, per, slotsUsed, order = [], cur = slots.map(function () { return -1; });
    var progress = 0, vel = AUTO, dir = 1, bank = 0, active = true, held = false, paused = false, last = 0, raf = 0, drag = null;
    // Dock-style zoom: the photographs at the front swell as the pointer slides past them and ease
    // back as it moves on; their neighbours step aside so a swelling photograph never covers them.
    var MAG = 0.6, SIG = 0.85;
    var pointer = null, q0 = 0, sb = [0, 0], big = btns.map(function (b) { return b.getAttribute('data-big'); });
    hel.classList.add('live', 'helix3d');
    hel.tabIndex = 0;
    hel.setAttribute('aria-label', 'Photographs from past programmes, turning slowly. Use the arrow keys to turn them, and Space to pause.');
    btns.forEach(function (b) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); });
    // The photographs wait for the cover, but never long: a second and a half, or until the reader moves down the page.
    var queue = [], soon = function (fn) { if (queue) queue.push(fn); else fn(); };
    var go = function () { var q = queue || []; queue = null; q.forEach(function (fn) { fn(); }); };
    afterCover(go); setTimeout(go, 1500); window.addEventListener('scroll', go, { passive: true, once: true });
    var pool = {};                        // photographs loaded and decoded ahead of time, by number
    var warm = function (k) {
      k = ((k % M) + M) % M;
      if (pool[k]) return pool[k];
      var im = pool[k] = new Image(400, 500);
      im.alt = ''; im.draggable = false; im.decoding = 'async'; im.className = 'soon';
      im.onload = function () { im.classList.remove('soon'); };      // until then its small soft copy, written in the page, is seen
      soon(function () { im.src = photos[k].src; if (im.decode) im.decode().catch(function () {}); });
      return im;
    };
    var put = function (i, im) { var old = $('img', slots[i]); if (old === im) return; if (old) btns[i].replaceChild(im, old); else btns[i].appendChild(im); };
    var show = function (i, k) {
      var b = btns[i], p = photos[k];
      cur[i] = k; want[i] = '';
      b.setAttribute('aria-label', p.label);
      b.style.setProperty('--c', p.c);
      put(i, warm(k));
    };
    var want = slots.map(function () { return ''; });
    var sharpen = function (i) {          // the larger file, once a photograph has swollen
      var k = cur[i], src = big[k];
      if (!src || want[i] === src) return;
      want[i] = src;
      var im = new Image(400, 500), swap = function () { if (cur[i] === k && want[i] === src) put(i, im); };
      im.alt = ''; im.draggable = false; im.src = src;
      if (im.decode) im.decode().then(swap, function () {}); else im.onload = swap;
    };
    var inOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    var layout = function () {
      W = hel.clientWidth; H = hel.clientHeight;
      w = Math.round(W < 520 ? clamp(W * 0.285, 88, 148) : clamp(W * 0.27, 104, 188)); h = Math.round(w * 1.25);
      gap = h * (W < 520 ? 0.58 : SPACING);     // a telephone is narrow: there they stand further apart, one above another
      R = Math.min(w * 1.85, W * 0.5);           // wide enough that neighbours on a strand stand clear of one another (1.65 photographs is the least)
      hel.style.setProperty('--sz', w + 'px');
      hel.style.setProperty('--persp', Math.round(R * 2.8 + 400) + 'px');
      var side = Math.ceil((H / 2 + h * 1.4) / gap) + 1;
      per = Math.min(side * 2 + 1, Math.floor(slots.length / 2));
      slotsUsed = per * 2;
      slots.forEach(function (li, i) { li.classList.toggle('lit', i < slotsUsed); cur[i] = -1; });   // every place is filled afresh: a photograph may have moved to another
      var far = function (i) { var l = (((i >> 1) + progress) % per + per) % per; return Math.min(l, per - l); };
      order = slots.slice(0, slotsUsed).map(function (li, i) { return i; }).sort(function (a, b) { return far(a) - far(b); });   // from the middle outwards, so that the photographs looked at first are asked for first
    };
    // erf, for the dock: the running total of a bell curve, so photographs make room for one another
    var erf = function (x) {
      var t = 1 / (1 + 0.3275911 * Math.abs(x));
      var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
      return x < 0 ? -y : y;
    };
    var toward = function (dt, tau) { return 1 - Math.exp(-dt / tau); };   // share of the way there after dt, at any frame rate
    var render = function (dt) {
      var fadeStart = H / 2 + h * 0.15, fadeLen = h * 0.9;
      var ease = toward(dt || 16, drag && drag.moved ? 260 : 150);
      var box = pointer && hel.getBoundingClientRect(), aim = box && !(drag && drag.moved);
      var px = box ? pointer.x - box.left : 0, py = box ? pointer.y - box.top : 0;
      // The dock, in the manner of the photo rows on tashi-wangchuk.github.io: the pointer's height
      // marks a place on the strands; photographs there swell along a bell curve and every other
      // photograph on that strand slides along the helix by exactly the room the swelling takes, so
      // neighbours move apart and never cover one another. Only a strand facing the viewer near the
      // pointer swells. The place and the strength ease, so it all glides.
      if (aim) {
        var q = -(py - H / 2) / gap;
        if (Math.max(sb[0], sb[1]) < 0.004) q0 = q;
        q0 += (q - q0) * ease;
      }
      for (var st = 0; st < 2; st++) {
        var target = 0;
        if (aim) {
          var as = -q0 * STEP + st * Math.PI;
          var front = clamp((Math.cos(as) - 0.15) / 0.55, 0, 1), dx = (px - (W / 2 + Math.sin(as) * R)) / (w * 1.15);
          target = front * Math.exp(-dx * dx / 2);
        }
        sb[st] += (target - sb[st]) * ease;
      }
      var room = SIG * Math.sqrt(Math.PI / 2), r2 = SIG * Math.SQRT2;
      for (var n = 0; n < slotsUsed; n++) {
        var i = order[n], s = i % 2, j = (i - s) / 2;
        var qq = j + progress, cyc = Math.floor(qq / per), loop = qq - cyc * per;
        var p0 = loop > per / 2 ? loop - per : loop;                   // place on the strand, centre = 0
        var k = ((((cyc + (loop > per / 2 ? 1 : 0)) * per + j) * 2 + s) % M + M) % M;
        if (cur[i] !== k) show(i, k);
        if (p0 > per / 2 - 5) warm(k + slotsUsed); else if (p0 < 5 - per / 2) warm(k - slotsUsed);   // the next to come in at this end
        var b = sb[s], swell = 1, p = p0;
        if (b > 0.001) {
          var d = p0 - q0;
          swell = 1 + MAG * b * Math.exp(-d * d / (2 * SIG * SIG));
          p = p0 + MAG * b * room * erf(d / r2);                        // slide along the strand to make room
        }
        if (swell > 1.25) sharpen(i);
        var a = -p * STEP + s * Math.PI, y = -p * gap;
        var centre = 1 - Math.min(Math.abs(p) / (per / 2), 1);
        var edge = inOut(clamp((fadeStart - Math.abs(y)) / fadeLen, 0, 1));
        var sc = (MINS + centre * (1 - MINS)) * edge;
        var back = (1 - Math.cos(a)) / 2;
        var lift = (swell - 1) / MAG;
        var li = slots[i];
        li.style.transform = 'translate3d(' + (W / 2 - w / 2 + Math.sin(a) * R).toFixed(3) + 'px,' + (H / 2 - h / 2 + y).toFixed(3) + 'px,' +
          ((Math.cos(a) - 1) * R + lift * 60).toFixed(3) + 'px) rotateY(' + (a * 180 / Math.PI * (1 - 0.5 * lift)).toFixed(3) + 'deg) scale(' + (sc * swell).toFixed(5) + ')';
        // softening and darkening in one filter, always present, so that no photograph pops as it turns away
        li.style.filter = (BACKBLUR ? 'blur(' + (back * back * BACKBLUR).toFixed(3) + 'px) ' : '') + 'brightness(' + (1 - back * BACKFADE).toFixed(4) + ')';
        li.style.visibility = sc < 0.05 ? 'hidden' : '';
      }
    };
    var frame = function (t) {
      var dt = last ? clamp(t - last, 1, 50) : 1000 / 60, k = dt / (1000 / 60);
      last = t;
      if (drag && drag.moved) {                 // the strands follow the hand through a short spring
        var o = 1 / FOLLOW, off = progress - drag.want, v = vel / (1000 / 60), m = (v + o * off) * dt, e = Math.exp(-o * dt);
        progress = drag.want + (off + m) * e;   // critically damped: place and speed both carry on from where they were
        vel = (v - o * m) * e * (1000 / 60);
        bank = 0;
      } else {
        if (bank) {
          var part = bank * toward(dt, SPREAD);
          bank = Math.abs(bank) < 0.5 ? 0 : bank - part;
          if (Math.abs(vel) < MAXV || vel * part < 0) vel += part * KICK;
          if (Math.abs(vel) > AUTO * 1.5) dir = vel > 0 ? 1 : -1;
        }
        var target = (held || paused) ? 0 : AUTO * dir;
        vel += (target - vel) * toward(dt, SETTLE);
        progress += vel * k;
      }
      render(dt);
      raf = active ? window.requestAnimationFrame(frame) : 0;
    };
    var start = function () { if (!raf) { last = 0; raf = window.requestAnimationFrame(frame); } };
    // A scroll of the page while the helix is in view spins it, without ever holding the page back.
    if (!coarse) window.addEventListener('wheel', function (e) { if (active) bank = clamp(bank + e.deltaY * (e.deltaMode === 1 ? 30 : 1), -900, 900); }, { passive: true });
    else {
      var lastY = window.scrollY;
      window.addEventListener('scroll', function () { var y = window.scrollY; if (active) bank = clamp(bank + y - lastY, -900, 900); lastY = y; }, { passive: true });
    }
    // Dragging turns it directly; let go and it glides on, then settles back to its steady pace.
    if (!coarse) {
      hel.addEventListener('pointerdown', function (e) {
        if (e.button) return;
        e.preventDefault();
        drag = { id: e.pointerId, y: e.clientY, want: 0, moved: false };
        hel.classList.add('dragging');
        if (hel.setPointerCapture) hel.setPointerCapture(e.pointerId);
      });
      hel.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved) {
          if (Math.abs(e.clientY - drag.y) < 4) return;       // a click, not a drag
          drag.moved = true; drag.want = progress; drag.y = e.clientY;   // begin from here: no jump
          return;
        }
        var d = (drag.y - e.clientY) / gap;
        if (d) { drag.want += d; dir = d > 0 ? 1 : -1; }
        drag.y = e.clientY;
      });
      var endDrag = function (e) {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        if (drag.moved) vel = clamp(vel, -FLING, FLING);      // it keeps the speed it has; a plain click changes nothing
        drag = null; hel.classList.remove('dragging');
      };
      hel.addEventListener('pointerup', endDrag);
      hel.addEventListener('pointercancel', endDrag);
    }
    hel.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      pointer = { x: e.clientX, y: e.clientY };
    });
    hel.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pointer = null; });
    hel.addEventListener('dragstart', function (e) { e.preventDefault(); });
    hel.addEventListener('contextmenu', function (e) { if (e.target.closest('.hx')) e.preventDefault(); });
    hel.addEventListener('focus', function () { if (hel.matches(':focus-visible')) held = true; });
    hel.addEventListener('blur', function () { held = false; });
    hel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); bank += (e.key === 'ArrowDown' ? 1 : -1) * 180; }
      else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); paused = !paused; }
      else if (e.key === 'Escape') hel.blur();
    });
    layout(); render();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { active = es[0].isIntersecting; if (active) start(); }).observe(hel);
    start();
    // Measured again whenever its own size changes, for whatever reason, so that it can never stay in the wrong place.
    var rt, again = function () { if (hel.clientWidth !== W || hel.clientHeight !== H) { layout(); render(); } };
    if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(again, 60); }).observe(hel);
    else window.addEventListener('resize', again);
    window.addEventListener('load', again); window.addEventListener('pageshow', again);
  })();

  // ---------------------------------------------------------------- balanced lines for centred text
  // Centred text reads well only when its lines are of similar length. Each paragraph is narrowed to
  // the smallest width that keeps its number of lines, so no line is left short or alone.
  var even = $$('.helix-text .statement');
  if (even.length) (function () {
    var run = function () {
      even.forEach(function (p) {
        p.style.maxWidth = '';
        var full = p.getBoundingClientRect().width, h = p.getBoundingClientRect().height, lo = full * 0.5, hi = full;
        for (var k = 0; k < 12; k++) {
          var mid = (lo + hi) / 2;
          p.style.maxWidth = mid + 'px';
          if (p.getBoundingClientRect().height > h + 1) lo = mid; else hi = mid;
        }
        p.style.maxWidth = Math.ceil(hi) + 1 + 'px';
      });
    };
    run();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    var bt;
    window.addEventListener('resize', function () { clearTimeout(bt); bt = setTimeout(run, 150); });
  })();

  // ---------------------------------------------------------------- the row of students' words (home)
  // The cards scroll sideways (swipe, trackpad or arrow keys); the two buttons step a card at a time.
  // ---------------------------------------------------------------- tabs (the five areas)
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var pick = function (i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (n) { e.preventDefault(); pick((i + n + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  });

  // ---------------------------------------------------------------- a typical day
  $$('.day').forEach(function (day) {
    var items = $$('.day-list li', day), pics = $$('.day-pics img', day);
    if (!('IntersectionObserver' in window)) { items.forEach(function (li) { li.classList.add('on'); }); return; }
    var set = function (i) {
      items.forEach(function (li, k) { li.classList.toggle('on', k === i); });
      pics.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    };
    // the step nearest the middle of the screen is lit, however fast the page was scrolled to it
    var cur = 0, due = false, find = function () {
      due = false; var mid = window.innerHeight / 2, best = 0, far = Infinity;
      items.forEach(function (li, i) { var r = li.getBoundingClientRect(), d = Math.max(r.top - mid, mid - r.bottom, 0); if (d < far) { far = d; best = i; } });
      if (best !== cur) set(cur = best);
    }, ask = function () { if (!due) { due = true; window.requestAnimationFrame(find); } };
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting) { window.addEventListener('scroll', ask, { passive: true }); ask(); } else { window.removeEventListener('scroll', ask); ask(); }
    }).observe(day);
    set(0);
  });

  // ---------------------------------------------------------------- packing list, kept on this device
  $$('.pack').forEach(function (list) {
    var boxes = $$('input', list), key = 'sp-pack', saved = {};
    var bar = $('.pack-count i'), label = $('.pack-count span');
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
    var show = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      if (bar) bar.style.width = (n / boxes.length * 100) + '%';
      if (label) label.textContent = n === boxes.length ? 'All packed' : n + ' of ' + boxes.length + ' packed';
    };
    boxes.forEach(function (b) {
      b.checked = !!saved[b.name];
      b.addEventListener('change', function () {
        saved[b.name] = b.checked;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
        show();
      });
    });
    show();
  });

  // ---------------------------------------------------------------- photo viewer
  var lb = $('.lb');
  if (lb && lb.showModal) {
    var shots = $$('.gallery button'), cur = 0, big = $('img', lb), cap = $('figcaption', lb);
    var open = function (i) {
      cur = (i + shots.length) % shots.length;
      var s = shots[cur];
      big.src = s.getAttribute('data-full');
      big.alt = $('img', s).alt;
      cap.textContent = $('img', s).alt;
    };
    shots.forEach(function (s, i) { s.addEventListener('click', function () { open(i); lb.showModal(); }); });
    $('.x', lb).addEventListener('click', function () { lb.close(); });
    $('.p', lb).addEventListener('click', function () { open(cur - 1); });
    $('.n', lb).addEventListener('click', function () { open(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') open(cur + 1);
      if (e.key === 'ArrowLeft') open(cur - 1);
    });
    lb.addEventListener('close', function () { shots[cur].focus(); });
  }

  // ---------------------------------------------------------------- questions: filter and search
  $$('.faq-box').forEach(function (box) {
    var items = $$('details', box), btns = $$('.filters button', box), input = $('input[type="search"]', box), none = $('.faq-none', box);
    var cat = 'all';
    var apply = function () {
      var q = (input.value || '').trim().toLowerCase(), shown = 0;
      items.forEach(function (d) {
        var ok = (cat === 'all' || d.getAttribute('data-cat') === cat) && (!q || d.textContent.toLowerCase().indexOf(q) > -1);
        d.hidden = !ok;
        if (ok) shown++;
        if (q && ok) d.open = true;
      });
      none.hidden = shown > 0;
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-cat');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    input.addEventListener('input', apply);
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; }
    apply();
  });

  // ---------------------------------------------------------------- the silent film
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
  $$('.video').forEach(function (box) {
    var v = $('video', box), b = $('.vbtn', box);
    if (!v || !b) return;
    var userPaused = reduce;
    var show = function () {
      b.innerHTML = v.paused ? PLAY : PAUSE;
      b.setAttribute('aria-label', v.paused ? 'Play the film' : 'Pause the film');
    };
    v.addEventListener('play', show);
    v.addEventListener('pause', show);
    b.addEventListener('click', function () { if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
    show();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && !userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else if (!en.isIntersecting && !v.paused) v.pause();
        });
      }, { threshold: 0.4 }).observe(v);
    }
  });

})();

/* footer site map: open columns on wider screens, folded groups on phones */
(function(){
  var cols = document.querySelectorAll('.foot-col');
  if (!cols.length || !window.matchMedia) return;
  var mq = matchMedia('(max-width:734px)');
  function set(){
    cols.forEach(function(d){
      d.open = !mq.matches;
      d.querySelector('summary').tabIndex = mq.matches ? 0 : -1;
    });
  }
  cols.forEach(function(d){
    d.querySelector('summary').addEventListener('click', function(e){ if (!mq.matches) e.preventDefault(); });
  });
  set();
  if (mq.addEventListener) mq.addEventListener('change', set);
})();

/* quote captions: keep the school, country and year on one line, easing the size down (to 11px at most) where space is short */
(function(){
  var spans = document.querySelectorAll('.vq-cards figcaption span, .vq-lead figcaption span, .pull figcaption span');
  if (!spans.length) return;
  function fit(){
    spans.forEach(function(s){
      s.style.fontSize = '';
      var base = parseFloat(getComputedStyle(s).fontSize), size = base;
      var room = s.parentNode.clientWidth;
      while (s.scrollWidth > room && size > 11){ size -= 0.25; s.style.fontSize = size + 'px'; }
    });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(fit, 120); });
})();

/* About: the opening photograph and its title band share the first screen, with paper at the sides
   that closes as the page scrolls, as on the home page */
(function () {
  var hero = document.querySelector('.ab-hero');
  if (!hero) return;
  var band = hero.querySelector('.ab-band'), s0 = 0, bandh = 0, ticking = false;
  if (!band) band = { offsetHeight: 0 };            /* Campus life: the title sits on the photograph */
  var measure = function () {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight - (vw <= 860 ? hero.offsetTop : 0);
    var min = Math.min(80, Math.max(16, vw * 0.055));
    hero.style.setProperty('--side', min + 'px');
    bandh = band.offsetHeight;
    var ratio = parseFloat(hero.getAttribute('data-ratio')) || 2.027;   /* the photograph's (or film's) width over height */
    var fitW = (vh - bandh) * ratio;
    s0 = Math.max(min, (vw - fitW) / 2);
    hero.style.setProperty('--side', s0 + 'px');
    bandh = band.offsetHeight;                      /* the title may wrap differently once the panel narrows */
    s0 = Math.max(min, (vw - (vh - bandh) * ratio) / 2);
    draw();
  };
  var draw = function () {
    ticking = false;
    var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.6)));
    p = 1 - Math.pow(1 - p, 2);
    hero.style.setProperty('--side', (s0 * (1 - p)).toFixed(1) + 'px');
    hero.style.setProperty('--r', (12 * (1 - p)).toFixed(1) + 'px');
  };
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
})();

/* About: the Institute's description rises over the held dzong as the page scrolls */
(function () {
  var sec = document.querySelector('.ab-dgi');
  if (!sec || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var stage = sec.querySelector('.ab-dgi-stage'), ticking = false;
  var draw = function () {
    ticking = false;
    var r = sec.getBoundingClientRect(), run = sec.offsetHeight - stage.offsetHeight;
    var top = parseFloat(getComputedStyle(stage).top) || 0;
    var p = run > 0 ? (top - r.top) / (run * 0.7) : 1;   /* full a little before the hold ends */
    p = Math.min(1, Math.max(0, p));
    sec.style.setProperty('--p', (p * p * (3 - 2 * p)).toFixed(3));
  };
  draw();
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
  window.addEventListener('resize', draw);
})();

/* The learning experience: the Bhutan Baccalaureate panel widens to the edges as it rises (as on anthropic.com),
   then holds while the wordmark gives way to a description of the Bhutan Baccalaureate (as the dzong on About) */
(function () {
  var sec = document.querySelector('.la-bb');
  if (!sec) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { sec.style.setProperty('--p', 1); return; }
  var hold = sec.querySelector('.la-bb-hold'), stage = sec.querySelector('.la-bb-stage'), s0 = 0, ticking = false;
  var measure = function () { var vw = document.documentElement.clientWidth; s0 = Math.min(120, Math.max(16, vw * 0.075)); draw(); };
  var draw = function () {
    ticking = false;
    var top = parseFloat(getComputedStyle(hold).top) || 0, r = sec.getBoundingClientRect();
    var start = sec.offsetTop - top, w = start > 0 ? Math.min(1, Math.max(0, window.scrollY / start)) : 1;
    w = 1 - Math.pow(1 - w, 2);
    hold.style.setProperty('--lp', (s0 * (1 - w)).toFixed(1) + 'px');
    hold.style.setProperty('--lr', (20 * (1 - w)).toFixed(1) + 'px');
    var run = sec.offsetHeight - stage.offsetHeight, p = run > 0 ? (top - r.top) / (run * 0.7) : 1;
    p = Math.min(1, Math.max(0, p));
    sec.style.setProperty('--p', (p * p * (3 - 2 * p)).toFixed(3));
  };
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
})();

/* The learning experience: as each stacked card is covered by the next, it recedes slightly, so the deck reads as layers */
(function () {
  var decks = document.querySelectorAll('.la-deck');
  if (!decks.length || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var ticking = false;
  var draw = function () {
    ticking = false;
    decks.forEach(function (deck) {
      var cards = deck.querySelectorAll('.la-card'), p = [];
      // p[i]: how far card i is covered by what slides over it (the next card, or, for the last card,
      // the page that follows the deck). Measured from layout, so the scaling itself does not skew it.
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], n = cards[i + 1];
        var top = c.getBoundingClientRect().top, h = c.offsetHeight;
        p[i] = n ? Math.min(1, Math.max(0, (top + h - n.getBoundingClientRect().top) / h)) : 0;
      }
      // depth: how many cards (in part) lie on top of each one; deeper cards sit a little smaller,
      // so the pile tapers evenly, as on cohere.com, instead of every covered card sharing one size
      var depth = 0;
      for (var k = cards.length - 1; k >= 0; k--) {
        depth += p[k];
        cards[k].style.setProperty('--cover', p[k].toFixed(3));
        cards[k].style.setProperty('--depth', depth.toFixed(3));
      }
    });
  };
  draw();
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
  window.addEventListener('resize', draw);
})();

/* Campus life weather card: switch between Celsius and Fahrenheit */
(function () {
  document.querySelectorAll('.wx-card').forEach(function (card) {
    var btns = card.querySelectorAll('.wx-unit button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var u = b.getAttribute('data-u');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        card.querySelectorAll('[data-c]').forEach(function (el) { el.textContent = el.getAttribute('data-' + u); });
      });
    });
  });
})();

/* Questions, grouped by topic as on Stanford's summer pages: a row of topic links that follows the reader,
   and a search that hides what does not match */
(function () {
  /* Questions: open the question named in the address, and keep one answer open at a time within each topic */
  var box = document.querySelector('.fq-box');
  if (!box) return;
  var open = function () {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t && t.tagName === 'DETAILS') { t.open = true; t.scrollIntoView({ block: 'center' }); }
  };
  [].slice.call(box.querySelectorAll('.fq-list')).forEach(function (list) {
    var items = [].slice.call(list.querySelectorAll('details.fq'));
    items.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });
  open(); window.addEventListener('hashchange', open);
})();

/* Admissions: the arrows under the row of photographs */
(function () {
  var rail = document.querySelector('.ad-rail');
  if (!rail) return;
  var track = rail.querySelector('.ad-rail-track'), prev = rail.querySelector('.ad-prev'), next = rail.querySelector('.ad-next');
  var step = function (d) { track.scrollBy({ left: d * track.clientWidth * 0.7, behavior: 'smooth' }); };
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  var mark = function () {
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
  };
  track.addEventListener('scroll', mark, { passive: true }); window.addEventListener('resize', mark); mark();
})();

/* Photos marked data-zoom start whole and draw in gently (to 1.07) as they pass up the screen. */
(function () {
  var els = [].slice.call(document.querySelectorAll('[data-zoom]'));
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var tick = false;
  function run() {
    tick = false;
    var vh = innerHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = (vh - r.top) / (vh + r.height);          /* 0 as it enters, 1 as it leaves */
      p = Math.min(1, Math.max(0, (p - .2) / .7));     /* whole until a fifth of the way, then draws in */
      el.style.setProperty('--z', (1 + .07 * p * p * (3 - 2 * p)).toFixed(4));
    });
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  addEventListener('resize', run);
  run();
})();

/* Contact: copy the email address */
document.querySelectorAll('[data-copy]').forEach(function (b) {
  b.addEventListener('click', function () {
    var t = b.getAttribute('data-copy'), label = b.textContent;
    var done = function () { b.textContent = 'Copied'; b.classList.add('done');
      setTimeout(function () { b.textContent = label; b.classList.remove('done'); }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
  });
});
/* iPhones show a pressed (:active) style only when the page listens for touches */
document.addEventListener('touchstart', function () {}, { passive: true });

/* The time left to apply (Admissions). Counted from the clock each second, so it is right after the page has slept; the same moment
   everywhere in the world, since the date carries Bhutan's own hour. When it is over the clock goes and the heading says so. */
(function () {
  var box = document.querySelector('.tick'); if (!box) return;
  var end = Date.parse(box.dataset.until), n = box.querySelectorAll('b'), l = box.querySelectorAll('small'), name = ['day', 'hour', 'minute', 'second'];
  if (isNaN(end)) return;
  var show = function () {
    var s = Math.ceil((end - Date.now()) / 1000);
    if (s <= 0) { box.hidden = true; var h = box.parentNode.querySelector('h2'); if (h) h.firstChild.nodeValue = h.firstChild.nodeValue.replace('close on', 'closed on'); return; }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach(function (v, i) {
      var t = (v < 10 ? '0' : '') + v, w = name[i] + (v === 1 ? '' : 's');
      if (n[i].textContent !== t) n[i].textContent = t; if (l[i].textContent !== w) l[i].textContent = w;
    });
    box.hidden = false; setTimeout(show, 1000 - (Date.now() % 1000) + 5);
  };
  show();
})();
