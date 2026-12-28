/* The drizzle over the picture at the end of Campus life. Most drops are far away, small and faint; a few are nearer, a little longer and faster.
   Slow waves pass through it, so it thickens and thins. It is drawn only while the picture is on the screen, and not at all where less motion is asked for. */
(function () {
  var box = document.querySelector('.nt picture'), calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!box || !window.IntersectionObserver) return;
  var cv = document.createElement('canvas'), g = cv.getContext('2d'), W = 0, H = 0, R = 1, drops = [], kinds = [], seen = false, raf = 0, last = 0, LEAN = 0.085;
  cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);

  /* one soft stroke, drawn once for each kind: thin, clear in the middle, gone at both ends */
  function stroke(len, wide, soft) {
    var c = document.createElement('canvas'), pad = Math.ceil((wide + soft) * 2 + 2), dx = len * LEAN;
    c.width = Math.ceil((dx + pad * 2) * R); c.height = Math.ceil((len + pad * 2) * R);
    var k = c.getContext('2d'); k.scale(R, R); k.lineCap = 'round';
    for (var i = 3; i >= 0; i--) {
      var f = k.createLinearGradient(0, pad, 0, pad + len), a = [0.62, 0.26, 0.12, 0.06][i];
      f.addColorStop(0, 'rgba(222,229,236,0)'); f.addColorStop(0.45, 'rgba(222,229,236,' + a + ')'); f.addColorStop(0.85, 'rgba(230,236,242,' + a + ')'); f.addColorStop(1, 'rgba(230,236,242,0)');
      k.strokeStyle = f; k.lineWidth = wide + soft * i; k.beginPath(); k.moveTo(pad + dx, pad); k.lineTo(pad, pad + len); k.stroke();
    }
    return { c: c, w: c.width / R, h: c.height / R };
  }
  function put(d, anywhere) {
    d.x = Math.random() * (W + H * LEAN + 40) - 20; d.y = anywhere ? Math.random() * (H + 160) - 160 : -d.k.s.h - Math.random() * 90;
    d.v = d.k.v * (0.86 + Math.random() * 0.28); d.a = d.k.a * (0.55 + Math.random() * 0.45); return d;
  }
  function size() {
    var w = box.clientWidth, h = box.clientHeight; if (!w || (w === W && h === H)) return;
    W = w; H = h; R = Math.min(window.devicePixelRatio || 1, W > 1600 ? 1.5 : 2); cv.width = Math.round(W * R); cv.height = Math.round(H * R);
    var u = Math.max(0.72, Math.min(1.15, W / 1200)), area = W * H / 1e6 * (W < 700 ? 1.4 : 1);
    kinds = [{ n: 620, len: 8, w: 0.46, f: 0.22, v: 320, a: 0.36 }, { n: 210, len: 13, w: 0.52, f: 0.28, v: 480, a: 0.33 }, { n: 40, len: 21, w: 0.6, f: 0.4, v: 720, a: 0.25 }];
    drops = [];
    kinds.forEach(function (k) { k.s = stroke(k.len * u, k.w, k.f); k.v *= u; for (var i = 0, n = Math.min(1900, Math.round(k.n * area)); i < n; i++) drops.push(put({ k: k }, true)); });
  }
  function draw(t) {
    raf = 0; if (!seen) return; var dt = Math.min(0.05, (t - last) / 1000 || 0.016), s = t / 1000; last = t;
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H);
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i], k = d.k.s; d.y += d.v * dt; d.x -= d.v * dt * LEAN; if (d.y > H) put(d);
      var wave = 0.66 + 0.24 * Math.sin(d.x * 0.0052 + s * 0.55 + d.y * 0.0011) + 0.16 * Math.sin(d.x * 0.0127 - s * 0.83);
      g.globalAlpha = d.a * Math.max(0.2, wave); g.drawImage(k.c, d.x, d.y, k.w, k.h);
    }
    raf = requestAnimationFrame(draw);
  }
  function go() { if (seen && !calm.matches && !raf) { size(); last = performance.now(); raf = requestAnimationFrame(draw); } if (calm.matches) { seen = false; g.clearRect(0, 0, cv.width, cv.height); } }
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }, { rootMargin: '80px' }).observe(box);
  window.addEventListener('resize', function () { if (seen) size(); });
}());
