/* "Inside", the home cover. A grid is ruled over a printed sky, two pens taking every other line; the middle
   of the grid falls away into a deep tunnel while a paper card slides up in front of it, and the card comes
   to rest a little way back, at the end of a short recess, with the wordmark and "Summer Programme" on it.
   The lines are inked in black and bitten by a fine dot screen, as printed lines are, and are drawn twenty
   times a second, held between, like a hand-made film. The panel moves with the page: as it is scrolled up,
   the space at its sides closes until it runs edge to edge. With reduced motion the finished picture is
   drawn at once. (The idea follows the box anthropic.com showed for its podcast in December 2026; the
   code, sky, type and card are this site's own.) */
(function () {
  var sec = document.querySelector('.ib');
  if (!sec) return;
  var stage = sec.querySelector('.ib-stage'), panel = sec.querySelector('.ib-panel'),
      cv = sec.querySelector('.ib-lines'), well = sec.querySelector('.ib-well'), card = sec.querySelector('.ib-card');
  var motion = document.documentElement.classList.contains('motion');
  var ctx = cv.getContext('2d');
  var inkLayer = document.createElement('canvas'), pen = inkLayer.getContext('2d');
  var INK = 'rgb(' + (sec.dataset.ink || '20,20,19') + ')';
  var LIGHT = sec.dataset.light || '255,255,255';

  // The recess: at rest the card is this share of the opening it sits at the back of.
  var REST = 0.85, FOCAL = REST / (1 - REST), NEAR = FOCAL * 0.12;
  // How the walls are lit (top, right, bottom, left), and how far back the tunnel's lines fade.
  var WALL = [0.10, 0.34, 0.42, 0.20], WALL_K = +(sec.dataset.wall || 0.85), FAR = 34, MIST = 13;
  // The film, in seconds: ruling the grid, then the fall, during which the card slides up.
  var RULE = 2.6, FALL = 1.75, SLIDE_AT = 0.72, SLIDE = 1.7, DEPTH = 22, RING = 0.81, FPS = 20;
  var LANDED = SLIDE_AT + SLIDE;

  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // eases in up to `knee`, then out; `pow` sets how hard
  var glide = function (x, knee, pow) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    return x < knee ? knee * Math.pow(x / knee, pow) : 1 - (1 - knee) * Math.pow((1 - x) / (1 - knee), pow);
  };

  var G = null, W = 0, H = 0, dpr = 1, screen = null;

  // Whole cells to every edge of the full-width panel, round a landscape window of whole cells.
  var measure = function () {
    var r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var phone = W < 735, tablet = !phone && W < 1024;
    var minC = phone ? 7 : tablet ? 12 : 16, minR = phone ? 9 : 11,
        winC = phone ? 5 : tablet ? 6 : 8, winR = phone ? 3 : tablet ? 4 : 5;
    var cell = Math.min(W / minC, H / minR);
    var fit = function (size, inner) { return inner + 2 * Math.max(1, Math.round((size / cell - inner) / 2)); };
    var cols = fit(W, winC), rows = fit(H, winR), cx = W / cols, cy = H / rows;
    var pic = FOCAL / (FOCAL + 1.07);
    var cw = winC * cell * pic, ch = winR * cell * pic;
    G = { cols: cols, rows: rows, cx: cx, cy: cy, cell: cell, hx: winC / 2, hy: winR / 2,
          runX: (winC * cx - cw) / 2 / (1 - REST), runY: (winR * cy - ch) / 2 / (1 - REST),
          line: Math.min(3.6, Math.max(1.8, cell * 0.0345)),
          card: { l: (W - cw) / 2, t: (H - ch) / 2, w: cw, h: ch } };
    [cv, inkLayer].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    screen = pen.createPattern(dots(), 'repeat');
    well.style.left = G.card.l + 'px'; well.style.top = G.card.t + 'px';
    well.style.width = G.card.w + 'px'; well.style.height = G.card.h + 'px';
    sec.style.setProperty('--cw', G.card.w + 'px');
  };

  // The dot screen that bites into the ink: two dots to a tile, on a 45-degree lattice.
  var dots = function () {
    var n = Math.max(3, Math.round(2.9 * dpr)), t = document.createElement('canvas');
    t.width = t.height = n;
    var c = t.getContext('2d');
    // gentle, so a line's edges stay unbroken and it reads as straight; a little firmer on sharp screens
    c.fillStyle = dpr >= 2 ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.26)';
    [n / 4, 3 * n / 4].forEach(function (p) { c.beginPath(); c.arc(p, p, n * 0.16, 0, 6.2832); c.fill(); });
    return t;
  };

  // Depth: a point `z` back is drawn at scale s. Near the mouth the walls keep the recess's own depth on
  // screen; farther back they close on the vanishing point, so the tunnel runs out of sight.
  var scale = function (z) { return FOCAL / Math.max(NEAR, z + FOCAL); };
  var keep = function (s, half, run) {
    var share = mix(1, run / half, smooth(0, REST, Math.min(s, REST)));
    return 1 - (1 - s) * share;
  };
  var at = function (x, y, z) {
    var s = scale(z);
    return [W / 2 + x * G.cx * keep(s, G.hx * G.cx, G.runX), H / 2 + y * G.cy * keep(s, G.hy * G.cy, G.runY), s];
  };
  var weight = function (s) { return s < REST ? Math.max(0.6, G.line * Math.pow(s / REST, 0.75)) : G.line; };

  // A line in space, as a filled stroke with square ends, thinner as it goes back.
  var seg = function (a, b) {
    var p = at(a[0], a[1], a[2]), q = at(b[0], b[1], b[2]);
    var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    if (len < 0.01) return;
    dx /= len; dy /= len;
    var hp = weight(p[2]) / 2, hq = weight(q[2]) / 2;
    // a level or upright line at full size sits on whole screen pixels, so both its edges are sharp
    if (hp === hq && (Math.abs(dx) < 1e-6 || Math.abs(dy) < 1e-6)) {
      var wpx = Math.max(1, Math.round(hp * 2 * dpr)), hw = wpx / 2 / dpr;
      var snap = function (v) { return (Math.round(v * dpr - wpx / 2) + wpx / 2) / dpr; };
      if (Math.abs(dx) < 1e-6) { p[0] = q[0] = snap(p[0]); } else { p[1] = q[1] = snap(p[1]); }
      hp = hq = hw;
    }
    var x0 = p[0] - dx * hp, y0 = p[1] - dy * hp, x1 = q[0] + dx * hq, y1 = q[1] + dy * hq;
    pen.moveTo(x0 - dy * hp, y0 + dx * hp); pen.lineTo(x1 - dy * hq, y1 + dx * hq);
    pen.lineTo(x1 + dy * hq, y1 - dx * hq); pen.lineTo(x0 + dy * hp, y0 - dx * hp); pen.closePath();
  };
  var ink = function (draw, alpha) {
    pen.globalAlpha = alpha == null ? 1 : alpha; pen.fillStyle = INK;
    pen.beginPath(); draw(); pen.fill(); pen.globalAlpha = 1;
  };
  var box = function (z) {
    var x = G.hx, y = G.hy;
    seg([-x, -y, z], [x, -y, z]); seg([x, -y, z], [x, y, z]); seg([x, y, z], [-x, y, z]); seg([-x, y, z], [-x, -y, z]);
  };

  var begin = function () {
    [ctx, pen].forEach(function (c) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  };
  var end = function () {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = 'destination-out'; pen.fillStyle = screen;
    pen.fillRect(0, 0, inkLayer.width, inkLayer.height);
    pen.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(inkLayer, 0, 0);
  };

  // How far line n of a family is ruled at t (0 to 1). Two pens take every other line, the second a
  // little behind the first; each pen's first line starts slowly and its last one settles.
  var ruled = function (n, count, t) {
    var p = n % 2, mine = Math.ceil((count - p) / 2), k = (n - p) / 2, ends = 1.8;
    var units = mine > 1 ? 2 * ends + (mine - 2) : ends;
    var x = clamp((t - p * 0.1) / 0.9) * units;
    if (k === 0) return 1 - Math.cos(clamp(x / ends) * Math.PI / 2);
    var since = x - ends - (k - 1);
    return k === mine - 1 ? Math.sin(clamp(since / ends) * Math.PI / 2) : clamp(since);
  };
  var rule = function (t) {
    var ex = G.cols / 2, ey = G.rows / 2;
    ink(function () {
      for (var n = 1; n < G.cols; n++) { var g = ruled(n - 1, G.cols - 1, t); if (g > 0) seg([n - ex, -ey, 0], [n - ex, mix(-ey, ey, g), 0]); }
      for (n = 1; n < G.rows; n++) { var h = ruled(n - 1, G.rows - 1, t); if (h > 0) seg([-ex, n - ey, 0], [mix(-ex, ex, h), n - ey, 0]); }
    });
  };

  // The flat grid round the mouth of the recess.
  var outer = function () {
    var ex = G.cols / 2, ey = G.rows / 2;
    ink(function () {
      for (var x = 1 - ex; x < ex; x++) {
        if (Math.abs(x) >= G.hx) seg([x, -ey, 0], [x, ey, 0]);
        else { seg([x, -ey, 0], [x, -G.hy, 0]); seg([x, G.hy, 0], [x, ey, 0]); }
      }
      for (var y = 1 - ey; y < ey; y++) {
        if (Math.abs(y) >= G.hy) seg([-ex, y, 0], [ex, y, 0]);
        else { seg([-ex, y, 0], [-G.hx, y, 0]); seg([G.hx, y, 0], [ex, y, 0]); }
      }
    });
  };

  // The recess's walls, lit a little, with their lines running back to `depth` and rings fading into mist.
  var walls = function (depth) {
    if (depth < 0.002) return;
    var hx = G.hx, hy = G.hy, far = Math.min(depth, FAR), lit = WALL_K * clamp(depth / 0.6);
    var corner = [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]];
    corner.forEach(function (c0, side) {
      var c1 = corner[(side + 1) % 4];
      var face = [at(c0[0], c0[1], 0), at(c1[0], c1[1], 0), at(c1[0], c1[1], far), at(c0[0], c0[1], far)];
      ctx.fillStyle = 'rgba(' + LIGHT + ',' + (WALL[side] * lit).toFixed(3) + ')';
      ctx.beginPath(); face.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.closePath(); ctx.fill();
    });
    var mist = function (z) { var m = 1 - clamp((z - MIST) / (FAR - MIST)); return m * m; };
    var along = function (z0, z1) {
      for (var x = -hx; x <= hx; x++) { seg([x, -hy, z0], [x, -hy, z1]); seg([x, hy, z0], [x, hy, z1]); }
      for (var y = -hy + 1; y < hy; y++) { seg([-hx, y, z0], [-hx, y, z1]); seg([hx, y, z0], [hx, y, z1]); }
    };
    var run = function (z) { ink(function () { along(z, Math.min(z + 1, far)); }, 0.3 + 0.7 * mist(z)); };
    for (var z = 0; z < far; z++) run(z);
    var ring = function (z) { ink(function () { box(z); }, mist(z) * clamp((depth - z) * 4)); };
    for (var s = REST; FOCAL / s - FOCAL < far; s *= RING) ring(FOCAL / s - FOCAL);
  };

  // The window's own grid, falling away over open sky until the card covers it.
  var falling = function (z) {
    ink(function () {
      if (scale(z) > 0.03) {
        for (var x = -G.hx + 1; x < G.hx; x++) seg([x, -G.hy, z], [x, G.hy, z]);
        for (var y = -G.hy + 1; y < G.hy; y++) seg([-G.hx, y, z], [G.hx, y, z]);
      }
      box(z);
    });
  };

  // The card at `z`, slid `up` of the way into place. The paper card is the element underneath, so the
  // canvas is cleared where it shows, and its edges are inked like every other line.
  var cardAt = function (z, up) {
    var a = at(-G.hx, -G.hy, z), b = at(G.hx, G.hy, z), w = b[0] - a[0], h = b[1] - a[1], below = h * (1 - up);
    card.style.transform = 'translateY(' + (below / h * 100).toFixed(2) + '%)';
    if (up <= 0) return;
    [ctx, pen].forEach(function (c) { c.clearRect(a[0] - 1, a[1] + below, w + 2, h * up + 1); });
    ink(function () {
      box(z);
      if (up < 1) { var y = G.hy - 2 * G.hy * up; seg([-G.hx, y, z], [G.hx, y, z]); }
    });
  };

  // One drawing, `clock` seconds into the film. Returns whether there is more to come.
  var draw = function (clock) {
    if (!G) return false;
    begin();
    if (clock < RULE) { rule(clock / RULE); card.style.transform = 'translateY(101%)'; end(); return true; }
    var t = clock - RULE, landed = t >= LANDED, depth = 1, up = 1;
    if (!landed) {
      var f = glide(t / FALL, 0.35, 1.8);
      depth = FOCAL / mix(1, FOCAL / (FOCAL + DEPTH), f) - FOCAL;
      up = glide(clamp((t - SLIDE_AT) / SLIDE), 0.16, 2);
    }
    walls(depth);
    if (!landed) falling(depth);
    cardAt(Math.min(1, depth), up);
    outer();
    end();
    return !landed;
  };

  // The panel and the page: the sides close as the cover is scrolled up, drawing it out to the edges.
  var side = function () { return W < 735 ? 14 : Math.max(20, Math.min(W * 0.056, 80)); };
  var open = 0, goal = 0;
  var target = function () { var r = sec.getBoundingClientRect(); return clamp(-r.top / (H * 0.42)); };
  var place = function () {
    var e = 1 - Math.pow(1 - open, 1.4), s = side() * (1 - e);
    panel.style.clipPath = 'inset(0 ' + s.toFixed(2) + 'px 0 ' + s.toFixed(2) + 'px round ' + (4 * (1 - e)).toFixed(2) + 'px)';
  };

  measure();
  if (!motion) {
    place(); draw(1e9);
    window.addEventListener('resize', function () { measure(); place(); draw(1e9); });
    return;
  }

  var clock = 0, last = null, held = 0, filming = true, raf = 0, shown = true;
  var tick = function (now) {
    raf = 0;
    var dt = last === null ? 0 : Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (filming) {
      clock += dt; held += dt;
      if (held >= 1 / FPS - 0.002) { held = Math.max(0, held - 1 / FPS); filming = draw(clock); }
    }
    open += (goal - open) * 0.22;
    if (Math.abs(goal - open) < 0.0004) open = goal;
    place();
    if ((filming || open !== goal) && shown) raf = requestAnimationFrame(tick); else last = null;
  };
  var wake = function () { if (!raf && shown) raf = requestAnimationFrame(tick); };

  goal = open = target(); place();
  window.addEventListener('scroll', function () { goal = target(); wake(); }, { passive: true });
  window.addEventListener('resize', function () { measure(); goal = target(); if (!filming) draw(1e9); wake(); });
  new IntersectionObserver(function (e) {
    shown = e[e.length - 1].isIntersecting;
    if (shown) wake(); else { cancelAnimationFrame(raf); raf = 0; last = null; }
  }).observe(sec);
  draw(0);
  wake();
})();
