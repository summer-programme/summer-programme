/* The home cover: Dungkar Dzong small among its woods, the Pangbisa valley and its mountains behind, at the end of the day,
   painted in the manner of a fine woodblock print and drawn live in the browser (WebGL) behind the lines of assets/frame.js.
   The land is true, from two of the programme's drone photographs laid together (tools/dzong/scene.py), its tones quietened into
   broad graded colour with no line drawn round anything (tools/dzong/paint.py): media/c-vale.webp, and c-vale-air.webp, which
   tells what stands near and how thick the mist lies. A small pale sun comes up from behind the ridge as the page opens. Real clouds (tools/dzong/clouds.py ->
   media/c-clouds.webp) sail behind the mountains and their shadows pass over the woods. The mist is the photograph's own: it
   gathers, thins and drifts where it lies in the picture, and nowhere else (cloud laid over it from another picture looked false). The ink takes in an uneven grain; never a regular screen of dots, which showed as
   squares. Up to thirty times a second, only while on screen; one still frame with reduced motion.
   With data-name on the canvas (the home page) there are no lines and no card: the programme's name is painted into the
   sky itself, standing behind the mountains. It comes up from behind the ridge as the page opens, the sun after it, a little mist
   lies about its feet, and it goes down behind the ridge again as the page is scrolled. The real heading stays in the page. */
(function () {
  var cv = document.querySelector('.ib-dzong');
  if (!cv) return;
  var sec = cv.closest('.ib'), panel = sec.querySelector('.ib-panel'), own = cv.hasAttribute('data-sky') && sec.classList.contains('ib-full'), words = cv.dataset.name ? (own ? cv.dataset.name : cv.dataset.name.toUpperCase()).split(cv.dataset.name.indexOf('|') > 0 ? '|' : ' ') : null;
  // own: the name is set in our own letters, those of the bar (tools/bar_letters.py), in capitals and small letters
  var head = document.querySelector('.site-head'), full = sec.classList.contains('ib-full');                  // full: the picture runs to the edges of the screen, behind the bar
  if (words) sec.classList.add('plain');                                                                     // until the name is painted, or if it cannot be, the heading itself shows
  var SPAN = +cv.dataset.span || 1960;                                                                       // how many points the land's sheet holds across, from 40: the home page's is carried on to the right (tools/dzong/extend.py)
  var gl = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) sec.classList.add('flat');                                                                        // no moving picture here: the still valley shows
  if (!gl) { if (head) head.classList.remove('quiet', 'glass'); return; }
  var motion = document.documentElement.classList.contains('motion');
  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // The mountains' edge, as distance makes it: soft, clear in one place and lost in the haze at another, never one hard line cut
  // round the picture; and the slopes just under it take a little of the sky's own colour.
  var CREST = [
    '  float by=smoothstep(F.w+0.06,F.w,abs(q.x/B.z-0.5)),lost=smoothstep(0.36,0.66,fbm(vec2(P.x*0.0052-T*0.024,7.3)))*(1.-0.7*by),rad=' + (cv.dataset.sky ? 'mix(0.5,1.5,lost)' : 'mix(mix(3.0,1.3,by),11.0,lost)') + ',sum=0.;for(int i=0;i<9;i++){float an=float(i)*2.4,rr=rad*sqrt(float(i)/8.);vec2 lp=l+vec2(cos(an)*rr/' + SPAN + '.,sin(an)*rr/812.);sum+=texture2D(A,clamp(lp,0.001,0.999)).a*step(0.,lp.y);}land=min(sum/9.,1.);',
    '  g.rgb=mix(texture2D(A,clamp(l+vec2(0.,1.6*rad/812.),0.001,0.999)).rgb,g.rgb,smoothstep(0.9,1.,g.a*step(0.,l.y)));',
    '  float under=0.;for(int i=1;i<6;i++){float ly=l.y-float(i)*13./812.;under+=(1.-texture2D(A,vec2(clamp(l.x,0.001,0.999),clamp(ly,0.001,0.999))).a*step(0.,ly))/5.;}'
  ].join('\n');
  // The home cover's sky is a photograph of an evening above the campus (tools/dzong/skylight.py). One wind
  // blows over the whole cover, from left to right: the clouds sail on for ever over the sky's own light, which stays where it is (the sheet
  // holds the two apart, and has no seam), and the mist, the low cloud and the shadows go the same way, the nearer a little the faster.
  var eve = cv.hasAttribute('data-sky');
  var EVENING = 'uniform sampler2D Y;uniform vec4 Z;vec3 evening(vec2 q){vec2 e=Z.xy+q*Z.zw;vec2 g=vec2(e.x-T*0.0036,e.y);g+=vec2(vn(g*vec2(9.,3.)+vec2(0.,T*0.008)),vn(g*vec2(9.,3.)+vec2(5.,T*0.008)))*0.008;vec3 b=texture2D(Y,vec2(clamp(e.x,0.002,0.998),(1.+clamp(e.y,0.,1.)*118.)/721.)).rgb,c=texture2D(Y,vec2(clamp(fract(g.x/0.8),0.0003,0.9997),(121.5+clamp(g.y,0.,1.)*598.)/721.)).rgb;return (b+0.04)*exp((c-0.5)*1.6)-0.04;}';
  // Low cloud in the two near corners, as it lies about the hill on summer mornings: the billows are those of a photograph (sheet Q,
  // tools/dzong/sea.py), carried slowly along; its edge is torn, thin in one place and full in another. No land is moved or hidden but there.
  var LOW = 'float billow(vec2 p){vec2 e=vec2(p.x-T*0.0087,p.y);e+=vec2(vn(e*5.+vec2(0.,T*0.012)),vn(e*5.+vec2(9.,T*0.012)))*0.035;return texture2D(Q,vec2(clamp(fract(e.x/0.75),0.0005,0.9995),clamp(e.y,0.004,0.996))).r;}'
    + 'vec4 low(vec2 P){float R1=P.x-(1965.-(P.y-590.)*1.75-0.0011*(P.y-590.)*(P.y-590.)),L1=(642.-pow(max(700.-P.y,0.),1.15)*1.5+0.10*(P.y-700.))-P.x;float r=step(1150.,P.x),d=mix(L1*0.80,R1*0.62,r);'
    + 'vec2 c=mix(vec2((P.x+360.)/860.,(P.y-560.)/400.),vec2((P.x-1240.)/860.,(P.y-560.)/400.),r);float t=billow(c),w=fbm(vec2(P.x*0.0085-T*0.064,P.y*0.0150+T*0.004)),f=fbm(vec2(P.x*0.030-T*0.225,P.y*0.050)+t);'
    + 'float a=smoothstep(-22.,165.,d+(w-0.5)*215.+(t-0.5)*85.+(f-0.5)*46.);float s=clamp(0.20+0.92*(t-0.5)*1.25+0.42*a+0.16*(w-0.5),0.,1.);'
    + 'vec3 k=mix(vec3(0.640,0.645,0.690),vec3(0.860,0.840,0.835),smoothstep(0.,0.5,s));k=mix(k,vec3(0.985,0.928,0.858),smoothstep(0.45,1.,s));return vec4(k,a*(0.62+0.36*a));}';
  // the older cover, with the lines: one wash, dusk blue above to gold at the ridge, laid a little unevenly as by hand, and cut clouds
  var WASH = [
    '  float t=P.y+26.*(fbm(vec2(P.x*0.0016,P.y*0.006)+3.)-0.5);vec2 s=P-S.xy;float r=length(s);',
    '  vec3 o=mix(vec3(0.478,0.565,0.655),vec3(0.733,0.690,0.722),smoothstep(-330.,-150.,t));o=mix(o,vec3(0.925,0.745,0.655),smoothstep(-190.,20.,t));o=mix(o,vec3(0.973,0.843,0.655),smoothstep(-10.,200.,t));',
    '  o=mix(o,vec3(0.980,0.800,0.560),0.80*exp(-r*r/60000.));o=mix(o,vec3(0.996,0.868,0.622),0.80*exp(-r*r/(S.z*S.z*26.)));'];
  var CLOUDS = '  vec3 hi=vec3(0.992,0.925,0.835),lo=vec3(0.690,0.612,0.678);vec2 c;float near=exp(-r*r/90000.);'
    + '  c=sail(P,vec2(0.40,-60.),520.,0.52,21.,vec4(0.04,0.03,0.36,0.40),0.);o=mix(o,mix(lo,hi,0.45+0.55*c.y),0.9*c.x);'
    + '  c=sail(P,vec2(-0.12,-150.),430.,0.52,26.,vec4(0.04,0.03,0.36,0.40),1.);o=mix(o,mix(lo,hi,0.45+0.55*c.y),0.8*c.x);'
    + '  c=sail(P,vec2(0.66,212.),560.,0.274,12.,vec4(0.022,0.446,0.806,0.550),1.);o=mix(o,mix(mix(lo,vec3(0.930,0.760,0.690),0.45),hi,c.y),0.80*c.x);'
    + '  c=sail(P,vec2(-0.06,196.),900.,0.274,17.,vec4(0.022,0.446,0.806,0.550),0.);o=mix(o,mix(lo,hi,c.y),c.x);';
  var fs = [
    'precision highp float;',
    // canvas size, time, canvas pixels to a CSS pixel; O: where the photograph's corner lies and the size of one of its points, in CSS
    // pixels; V: the points in view, left edge and width; S: the sun, its place and size in points
    'uniform vec2 R;uniform float T;uniform float K;uniform vec3 O;uniform vec2 V;uniform vec3 S;',
    'uniform sampler2D A;uniform sampler2D N;uniform sampler2D D;uniform sampler2D Q;',
    words ? 'uniform sampler2D W;uniform sampler2D L;uniform vec4 B;uniform vec4 F;' : '',                                       // the name's sheet, its box in CSS pixels, and how far it is down behind the ridge (left end, right end) and how high the mist may climb over it: about a third of a letter, so that the name can always be read
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'const mat2 M=mat2(1.6,1.2,-1.2,1.6);',
    'float fbm(vec2 p){float s=0.,a=0.5;for(int i=0;i<5;i++){s+=a*vn(p);p=M*p+3.7;a*=0.5;}return s;}',
    // a cloud cut from sheet Q (box b: x, y, w, h), its left foot at `at`, w points wide and w*r high; sailing at v points a second and coming round again
    'vec2 sail(vec2 P,vec2 at,float w,float r,float v,vec4 b,float flip){float span=V.y+w+160.;float x=mod(at.x*V.y+w+T*v,span)-w+V.x;vec2 c=(P-vec2(x,at.y-w*r))/vec2(w,w*r);',
    '  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return vec2(0.);if(flip>0.5)c.x=1.-c.x;return texture2D(Q,b.xy+c*b.zw).rg;}',
    eve ? EVENING : '', eve ? LOW : '',
    'void main(){',
    '  vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,P=(q-O.xy)/O.z;',
    // the sky
    eve ? '  vec2 s=P-S.xy;float r=length(s),near=0.;vec3 o=evening(q);o=mix(o,vec3(1.,0.905,0.730),0.42*exp(-r*r/42000.));' : ''].concat(eve ? [] : WASH).concat([
    // the sun, as in the photograph: too bright to have a colour, pale gold, its edge lost in its own light; warmer while it is low
    '  float d=r/S.z,up=smoothstep(200.,90.,S.y);vec3 sun=mix(vec3(1.,0.900,0.660),vec3(1.,0.976,0.880),up);o=mix(o,sun,0.55*exp(-max(d-0.8,0.)*1.5));o=mix(o,sun,smoothstep(1.22,0.80,d));',
    eve ? '' : CLOUDS,
    // the name: one flat ink, as dark as the mountains at dusk, warmed where the sun is behind it, with mist about its feet
    words ? '  vec3 air0=o;vec2 b=(q-vec2(B.x,B.y+F.x))/B.zw;float ink=b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.?texture2D(W,b).r:0.;ink*=(1.-smoothstep(F.z,F.z+B.w*0.16,q.y));' : '',
    words ? '  float ny=b.y;vec3 letter=mix(vec3(0.140,0.182,0.300),vec3(0.262,0.272,0.400),smoothstep(0.25,0.95,ny));letter+=vec3(0.36,0.17,0.02)*exp(-r*r/(S.z*S.z*9.));o=mix(o,letter,ink*0.95);' : '',
    // the land; beyond the photograph's edges, on very wide screens, it is carried on
    '  vec2 l=(P-vec2(40.,100.))/vec2(' + SPAN + '.,812.);float past=max(max(-l.x,l.x-1.),0.);l.y-=past*0.34;l.x=l.x<0.?past*0.72:l.x>1.?1.-past*0.72:l.x;vec4 g=texture2D(A,clamp(l,0.001,0.999));vec3 m=texture2D(N,clamp(l,0.002,0.998)).rgb;float land=g.a*step(0.,l.y);',
    words ? CREST : '',
    words ? '  g.rgb=mix(g.rgb,mix(air0,vec3(0.800,0.735,0.750),0.45),under*'+(eve?'0.17':'(0.26+0.40*lost)')+'*(1.-0.45*by));' : '',
    '  vec3 n=g.rgb;n=mix(n,vec3(0.957,0.800,0.671),0.50*exp(-r*r/36000.)*(1.-m.r));',                                                              // its light on the nearest ridge
    '  float shade=smoothstep(0.47,0.68,fbm(vec2(P.x*0.0021-T*0.0126,P.y*0.0034+4.)));n*=1.-vec3(0.30,0.25,0.18)*'+(eve?'0.62':'1.')+'*shade*smoothstep(300.,430.,P.y);n*=1.+0.10*(1.-shade)*m.r;',   // the shadows of passing clouds
    eve ? '  vec4 lc=low(P);vec4 ls=low(P+vec2(-14.,-20.)*(P.x>1150.?1.:-1.)*vec2(1.,1.));n*=1.-0.16*ls.a*(1.-lc.a);' : '',
    '  o=mix(o,n,land);',
    // a cloud on the far ridge, as it lies there on summer days: real billows (sheet Q), torn at the edge, coming and going with the wind; it stops short of the hill behind the name
    own ? '  {float rd=texture2D(L,vec2((P.x-40.)/' + SPAN + '.,0.5)).r*255.+80.-P.y,rg=smoothstep(800.,600.,P.x);if(rg>0.){vec2 cw=vec2(P.x*0.0062-T*0.030,P.y*0.0150);float big=fbm(vec2(P.x*0.0048-T*0.026,2.7)),t=billow(vec2(P.x/640.,0.52-rd/190.)),f=fbm(cw*2.6+1.3*vec2(fbm(cw*1.7+3.),fbm(cw*1.7+9.)));'
      + 'float body=1.-abs(rd-(big-0.5)*46.+2.)/mix(16.,54.,smoothstep(0.34,0.66,big));float ca=smoothstep(0.10,0.95,body+(t-0.5)*0.9+(f-0.5)*1.5)*rg*smoothstep(0.36,0.56,big);vec3 ck=mix(vec3(0.660,0.675,0.715),vec3(0.930,0.905,0.880),smoothstep(0.15,0.85,0.5+(t-0.5)*1.3+rd/110.));o=mix(o,ck,0.86*ca);}}' : '',
    // the mist, where it lies in the photograph: veils of it, drawn out along the valley, gather and thin as they go by
    '  vec2 mp=vec2(P.x*0.0042-T*0.029,P.y*'+(eve?'0.0210':'0.0125')+'+T*0.002+P.x*0.0010);vec2 wp=vec2(fbm(mp*0.8+vec2(-T*0.004,2.)),fbm(mp*0.8+vec2(7.-T*0.004,T*0.004)));float w=fbm(mp+1.5*wp),air=m.g*land;',
    '  float gather=smoothstep(0.50,0.80,w),thin=smoothstep(0.52,0.28,w);o=mix(o,'+(eve?'vec3(0.965,0.925,0.885),0.40':'vec3(0.965,0.890,0.815),0.62')+'*gather*smoothstep(0.04,0.60,air));o=mix(o,o*'+(eve?'vec3(0.86,0.89,0.92)':'vec3(0.80,0.85,0.92)')+',0.55*thin*smoothstep(0.15,0.80,air)*(1.-m.r));',
    eve ? '  o=mix(o,lc.rgb,lc.a);' : '',
    '  o=mix(o,vec3(0.880,0.850,0.825),0.60*smoothstep(0.,0.13,past)*land*(0.5+0.8*fbm(vec2(P.x*0.004-T*0.03,P.y*0.008+9.))));',   // more of it past the photograph's edges
    // mist lying along the ridge, before the letters and the slope alike, so that both belong to one air: it climbs in one place and
    // hardly shows in another, is torn into wisps, and drifts
    words ? '  float hd=texture2D(L,vec2((P.x-40.)/' + SPAN + '.,0.5)).r*255.+80.-P.y,drag=150.*(fbm(vec2(P.x*0.011-T*0.055,P.y*0.022+3.))-0.5)+0.9*hd,climb=mix(4.,mix(62.,F.y,by),smoothstep(0.24,0.74,fbm(vec2((P.x+drag)*0.0068-T*0.034,11.+P.y*0.004))));' : '',
    words ? '  vec2 tp=vec2(P.x*0.0105-T*0.055,P.y*0.024+T*0.002);float torn=fbm(tp+1.5*vec2(fbm(tp*0.7-T*0.004),fbm(tp*0.7+5.)));float low=1.-clamp(hd/climb,0.,1.);float veil=low*(2.-low)*smoothstep(-105.,-10.,hd)*smoothstep(0.44,0.86,torn+0.40*low*smoothstep(6.,mix(58.,F.y,by),climb));' : '',
    words ? '  o=mix(o,mix(vec3(0.850,0.810,0.820),vec3(0.972,0.890,0.800),smoothstep(-60.,20.,hd)),'+(eve?'0.10':'0.86')+'*veil);' : '',
    // printed: each tone laid in steps through the cloth\'s grain (sheet D), worn a little along the threads
    (words ? '  float calm=max(exp(-hd*hd/5000.),smoothstep(0.15,0.70,air));' : '  float calm=0.;') + '  float e=texture2D(D,gl_FragCoord.xy/512.).r,y=dot(o,vec3(0.32,0.56,0.12)),k=7.,v=y*k+e-0.5,z=(floor(v)+smoothstep(0.24,0.76,fract(v)))/k;o*=mix(1.,z/max(y,0.05),'+(eve?'0.035':'(0.30+0.26*smoothstep(0.25,0.60,y))')+'*(1.-0.62*calm));',
    '  float wear=vn(vec2(q.x*0.035,q.y*0.8))*0.5+vn(vec2(q.x*0.8,q.y*0.035)+7.)*0.5;o*=1.+(wear-0.5)*'+(eve?'0.012':'0.08')+';',
    '  gl_FragColor=vec4(clamp(o,0.,1.),1.);',
    '}'
  ]).join('\n');
  var prog = gl.createProgram();
  var ok = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].every(function (d) {
    var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false; }
    gl.attachShader(prog, s); return true;
  });
  if (!ok) return;
  gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['R', 'T', 'K', 'O', 'V', 'S', 'A', 'N', 'D', 'Q', 'W', 'L', 'B', 'F', 'Y', 'Z'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.A, 0); gl.uniform1i(U.N, 1); gl.uniform1i(U.D, 2); gl.uniform1i(U.Q, 3);

  // The cloth's grain: chance, not a screen. A regular screen of dots beats against the pixels of the display and shows as
  // little squares; here fine noise and short threads, evened out so that every tone prints true, tile without a seam.
  (function () {
    var n = 512, N = n * n, m = n - 1, seed = 9, i;
    var rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };
    var blur = function (a, r, step) {                                                                       // a running mean along the rows (step 1) or the columns (step n)
      var o = new Float32Array(N), line, k, sum, at = function (l, x) { x &= m; return step === 1 ? l * n + x : x * n + l; };
      for (line = 0; line < n; line++) { for (sum = 0, k = -r; k <= r; k++) sum += a[at(line, k)]; for (k = 0; k < n; k++) { o[at(line, k)] = sum / (2 * r + 1); sum += a[at(line, k + r + 1)] - a[at(line, k - r)]; } }
      return o; };
    var white = function () { var a = new Float32Array(N); for (var j = 0; j < N; j++) a[j] = rnd(); return a; };
    var f = white(), fine = blur(blur(f, 1, 1), 1, n), wide = blur(blur(f, 2, 1), 2, n), warp = blur(white(), 5, n), weft = blur(white(), 5, 1);
    var v = new Float32Array(N), order = new Uint32Array(N), out = new Uint8Array(N);
    for (i = 0; i < N; i++) v[i] = 1.3 * (fine[i] - wide[i]) + 0.16 * f[i] + 0.55 * (warp[i] + weft[i]);
    var lo = 1e9, hi = -1e9; for (i = 0; i < N; i++) { lo = Math.min(lo, v[i]); hi = Math.max(hi, v[i]); }
    var bins = new Uint32Array(4097); for (i = 0; i < N; i++) { order[i] = Math.floor((v[i] - lo) / (hi - lo) * 4095); bins[order[i] + 1]++; }
    for (i = 1; i < 4097; i++) bins[i] += bins[i - 1];
    for (i = 0; i < N; i++) out[i] = bins[order[i]] / N * 255;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, n, n, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, out);
  })();

  // The photograph is measured in 2000 points across; the land's sheet holds 40 to 2000 by 100 to 912. The dzong stands about 1081,
  // its lowest corner at 837. Nothing is squeezed or stretched; very wide screens see a little past the photograph's sides.
  var w = 0, h = 0, k = 1, wide = 0, scale = 1, sun = [0, 0, 0], cap = 0, crest = null, sunk = 0, hide = [0, 0], line = 0, stands = 0, heads = 0, span = 0, W0 = 0;
  // The name's own sheet. One line on wide screens, two on tall ones, as large as the sky allows; its foot goes a little way behind
  // the highest part of the ridge it stands on (SKYLINE, in points of the photograph).
  var SKYLINE = [[40, 100], [80, 100], [120, 100], [160, 111], [200, 114], [240, 124], [280, 128], [320, 133], [360, 138], [400, 134], [440, 134], [480, 139], [520, 144], [560, 141], [600, 148], [640, 153], [680, 168], [720, 183], [760, 195], [800, 200], [840, 175], [880, 169], [920, 184], [960, 194], [1000, 200], [1040, 212], [1080, 202], [1120, 194], [1160, 192], [1200, 201], [1240, 189], [1280, 192], [1320, 182], [1360, 193], [1400, 191], [1440, 189], [1480, 190], [1520, 202], [1560, 215], [1600, 226], [1640, 237], [1680, 246], [1720, 248], [1760, 245], [1800, 249], [1840, 254], [1880, 259], [1920, 264], [1960, 267], [2000, 272], [2125, 279], [2240, 288], [2392, 286]];
  var DIP = 0.03, skyline = function (X) {                                                                    // the ridge at one place: as traced from the picture, or from the list above
    if (crest) return crest[Math.max(0, Math.min(511, Math.round((X - 40) / SPAN * 512)))];
    for (var j = 1; j < SKYLINE.length - 1 && SKYLINE[j][0] < X; j++); var p = SKYLINE[j - 1], q = SKYLINE[j]; return p[1] + (q[1] - p[1]) * (X - p[0]) / (q[0] - p[0]); };
  var sheet = words && document.createElement('canvas'), leaf = words && gl.createTexture();
  var side = function (W) { return full ? 0 : W < 735 ? 14 : Math.max(20, Math.min(W * 0.056, 80)); };
  var letters = function (W, H, x, y, u, tall) {
    // Both our letters and the Inter capitals stand a little way behind the ridge.
    var c = sheet.getContext('2d'), face = (own ? '"Bar Letters",' : '') + 'Inter,"Helvetica Neue",Arial,sans-serif', lines = tall ? words : [words.join(' ')], track = own ? 0 : eve ? -0.040 : -0.052, gap = 0, CAP = own ? 0.8 : 0.715;
    var set = function (f) { c.font = (own ? '500 ' : '800 ') + f + 'px ' + face; };
    var run = function (s, f) { set(f); return c.measureText(s).width + (s.length - 1) * track * f + (s.indexOf(' ') > 0 ? gap * f : 0); };
    var room = (W - 2 * (full ? Math.min(W * 0.03, 60) : side(W))) * (tall ? (own ? 0.62 : 0.76) : full ? (own ? 0.47 : 0.66) : 0.71), f = room / Math.max.apply(null, lines.map(function (s) { return run(s, 100); })) * 100;
    if (own && !tall) f = Math.min(f, 808 / run(lines[0], 100) * 100);                                             // no wider than this on large monitors
    if (!tall) f = Math.min(f, H * (own ? 0.103 : 0.18));
    var foot = own ? 0.15 : tall ? 0.12 : 0.12 - 0.10 * Math.max(0, Math.min(1, (1360 - W) / 300)), ridge, half;       // how much of the letters stands behind the highest part of the ridge under them
    for (var n = 0; n < 5; n++) {                                                                             // a smaller name stands on a shorter piece of the ridge: a few rounds settle it
      half = run(lines[lines.length - 1], f) / 2; ridge = 1e9; SKYLINE.forEach(function (p) { var X = x + p[0] * u; if (X > W / 2 - half && X < W / 2 + half) ridge = Math.min(ridge, y + p[1] * u); });
      if (!tall) f = Math.min(f, own ? Math.max(30, ridge - Math.max(66, H * 0.085)) / (1 - foot) / CAP : Math.max(30, ridge - Math.max(64, H * 0.092)) / 0.88 / CAP);          // with some sky left above it, below the bar
    }
    half = run(lines[lines.length - 1], f) / 2;
    cap = f * CAP; var base = ridge + cap * foot;
    if (own) {                                                                                                // every letter stands behind the mountain, the g with its tail too: the name stands just high enough for the tail to be seen over the trees there, its lowest edge among them
      var last = lines[lines.length - 1], a = last.indexOf('g'), from = (W - run(last, f)) / 2 + c.measureText(last.slice(0, a)).width, g = c.measureText('g'), sum = 0, m = 0;
      for (var X = from; X < from + g.width; X += 2) { sum += y + skyline((X - x) / u) * u; m++; }
      base = Math.min(base, sum / m - g.actualBoundingBoxDescent + cap * DIP);
    }
    stands = base; var lead = f * 0.94, top = base - lead * (lines.length - 1) - cap * 1.25; heads = top + cap * 0.25; var high = base - top + cap * (own ? 0.6 : 0.4);
    sheet.width = Math.round(W * k); sheet.height = Math.round(high * k);
    c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, high); c.fillStyle = '#fff'; set(f); c.textBaseline = 'alphabetic';
    // it comes straight up, every letter at the same moment: below its foot it is lost in the mist along one level line, for the ridge
    // itself lies lower on the right and would show those letters first. How far down it must begin to be wholly out of sight:
    var head = base - lead * (lines.length - 1) - cap * 1.06, rest = 0;
    line = base + cap * (own ? 0.42 : 0.03); rest = line + high * 0.16 - head; hide = [rest, rest];
    lines.forEach(function (s, n) {                                                                           // letter by letter, for the close setting; the font's own kerning is kept
      var X = (W - run(s, f)) / 2, Y = base - top - lead * (lines.length - 1 - n);
      for (var i = 0; i < s.length; i++) {
        var at = X + c.measureText(s.slice(0, i + 1)).width - c.measureText(s[i]).width + i * track * f + (i > s.indexOf(' ') && s.indexOf(' ') > 0 ? gap * f : 0); c.fillText(s[i], at, Y);
      }
    });
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, leaf);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, sheet);
    span = half / W; W0 = tall ? 1e4 : W; gl.uniform1i(U.W, 4); gl.uniform4f(U.B, 0, top, W, high);
    sun[0] = (W / 2 + half * 0.725 - x) / u; sun[1] = (base - cap * (own ? 0.7 : 1) - sun[2] * u * 0.5 - y) / u;       // the sun comes to rest on the letters
  };
  var size = function () {
    var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    k = Math.min(Math.min(2, window.devicePixelRatio || 1), Math.max(1, Math.sqrt(5e6 / (r.width * r.height))));
    w = Math.round(r.width * k); h = Math.round(r.height * k); cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
    var W = r.width, H = r.height, tall = W / H < 1.25;
    var u = tall ? Math.max(H / 1215, W / 1500) : Math.max(W / 2500, H / 1180), foot = tall ? 902 : 868;                       // CSS pixels to a point; the photograph's last row shown
    var x = W < 1960 * u ? Math.min(-40 * u, Math.max(W - 2000 * u, W * (tall ? 0.45 : 0.53) - 1081 * u)) : (W - 1960 * u) / 2 - 40 * u, y = H - foot * u;
    if (words && !tall) {                                                                                          // a little closer, and moved to the left: the dzong stands left of the middle, the valley opens to its right, and the faculty housing lies outside the picture (only the widest screens see the last of it)
      // Since 24 December 2026 the photograph is shown as it is and nothing is carried on past its edge: its right edge is the picture's, with sky enough left for the name.
      if (eve) { u = Math.max(W / 2060, Math.min(W / 1580, (H - Math.max(124, H * 0.215)) / 679)); y = H - 850 * u; x = Math.min(-42 * u, W - 1998 * u); }
      else { u = Math.max(H / 985, W / 2500, Math.min(W / (SPAN - 442), H * 0.83 / 718)); y = H - foot * u; x = Math.min(-478 * u, W * 0.37 - 1081 * u); x = Math.max(x, W - side(W) - (SPAN + 36) * u); }
    }
    wide = SPAN * u; scale = u; gl.uniform3f(U.O, x, y, u); gl.uniform2f(U.V, -x / u, W / u);
    sun = [(W * (W < 560 ? 0.912 : tall ? 0.86 : 0.79) - x) / u, tall ? 128 : 96, Math.max(8, Math.min(17, W * 0.0105)) / u];
    if (eve) {                                                                                                     // the sky's foot just below the lowest part of the ridge; over tall screens a narrower piece of it, about its brightest clouds
      var deep = y + 292 * u, px = Math.max(deep / 316, tall ? 0 : W / 1250), wd = W / px; gl.uniform4f(U.Z, (tall ? Math.max(0, 560 - wd / 2) : 0) / 1500, (322 - deep / px) / 322, 1 / px / 1500, 1 / px / 322);
    }
    if (words) letters(W, H, x, y, u, tall);
  };
  var frame = function (t, up, rise) {
    if (words) {
      var ease = rise * rise * (3 - 2 * rise), at = hide[0] * Math.pow(1 - ease, 1.7) + sunk;     // off gently, and gently to rest
      gl.uniform4f(U.F, at, cap * (W0 < 1300 ? 0.26 : 0.36) / scale, line, span); }
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, t); gl.uniform1f(U.K, k);
    gl.uniform3f(U.S, sun[0], sun[1] + 190 * Math.pow(1 - up, 3), sun[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  var begin = function () {
    size(); frame(30, motion ? 0 : 1, motion ? 0 : 1); cv.classList.add('on'); document.dispatchEvent(new Event('cover')); sharpen(); if (words) { sec.classList.remove('plain'); seat(); }
    if (!motion) { window.addEventListener('resize', function () { size(); frame(30, 1); }); return; }
    var start = performance.now(), last = 0, raf = 0, shown = true, was = 0;
    var tick = function (now) {
      raf = 0;
      var t = (now - start) / 1000;
      if (now - last > 31 || (words && t < 4) || sunk !== was) { last = now; was = sunk;                        // thirty times a second for the clouds; every time the screen is drawn while the letters move
        frame(30 + t, Math.min(1, Math.max(0, (t - (words ? 1.2 : 0.6)) / 11)), Math.min(1, Math.max(0, (t + 0.6) / 3.8))); }
      if (shown) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('resize', function () { requestAnimationFrame(size); });
    new IntersectionObserver(function (e) {
      shown = e[e.length - 1].isIntersecting;
      if (shown && !raf) raf = requestAnimationFrame(tick);
      if (!shown && raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(cv);
    raf = requestAnimationFrame(tick);
  };
  // The cover opens with the land at half size, which comes three times sooner, and takes the full sheet when it is here: laid in a strip
  // at a time, one to a frame, so that nothing on the screen waits for it.
  var sharpen = function () {
    var born = performance.now();
    if (!eve || wide * k < 1900 || (navigator.connection && navigator.connection.saveData)) return;
    if (!window.createImageBitmap || !window.fetch || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3400) return;
    var way = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    fetch(cv.getAttribute('data-land')).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b, way); }).then(function (im) {      // unpacked once, away from the page's own work
      var W = im.width, H = im.height, step = 115, tex = gl.createTexture();
      var hold = function (unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
      hold(7); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
      var lay = function (y) {
        if (y >= H) { hold(0); if (im.close) im.close(); if (!motion) frame(30, 1, 1); return; }
        createImageBitmap(im, 0, y, W, Math.min(step, H - y), way).then(function (s) {
          requestAnimationFrame(function () { hold(7); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, s); if (s.close) s.close(); lay(y + step); });
        }, function () {});
      };
      setTimeout(function () { lay(0); }, motion ? Math.max(0, 4000 - (performance.now() - born)) : 0);                                     // not while the letters are coming up
    }).catch(function () {});                                                                                  // the half-size land stays
  };
  var fetchPlate = function (i, src, then) {
    var im = new Image();
    im.onload = function () {
      i = [0, 1, 3, 6][i]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (words && !i) { trace(im); gl.activeTexture(gl.TEXTURE0); }
      var kind = i ? gl.RGB : gl.RGBA;                                                                // the land is cut out along its skyline
      gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, im);
      then();
    };
    im.src = cv.getAttribute(src);
  };
  // without the lines (assets/frame.js) the panel is looked after here: its sides close as the page is scrolled, and the name sinks
  if (words) {
    var seat = function () {
      var r = sec.getBoundingClientRect(), g = motion ? Math.min(1, Math.max(0, -r.top / (r.height * 0.42))) : 0, e = 1 - Math.pow(1 - g, 1.4), s = side(r.width) * (1 - e);
      panel.style.clipPath = full ? 'none' : 'inset(0 ' + s.toFixed(1) + 'px 0 ' + s.toFixed(1) + 'px round ' + (4 * (1 - e)).toFixed(1) + 'px)';
      sunk = motion ? Math.max(0, -r.top) * 0.42 : 0;
      if (head && cap) {                                                                                     // the bar turns solid as the letters reach it, and takes up the name once they have passed
        var gone = -r.top, pace = motion ? 0.58 : 1, bar = head.offsetHeight;
        head.classList.toggle('glass', full && gone < Math.max(24, (heads - bar - 6) / pace)); head.classList.toggle('quiet', document.body.classList.contains('hand') && gone < Math.max(40, (stands - bar) / pace));
      }
    };
    seat(); window.addEventListener('scroll', seat, { passive: true }); window.addEventListener('resize', seat);
    if (document.fonts && document.fonts.load) document.fonts.load(own ? '500 80px "Bar Letters"' : (cv.dataset.sky ? '600' : '800') + ' 80px Inter', cv.dataset.name).then(function () { if (cv.classList.contains('on')) { size(); if (!motion) frame(30, 1, 1); } });
  }
  size();
  // the ridge's own line, read from the edge of the picture (SKYLINE, coarser, if it cannot be read): 512 places along, in points from 80
  var trace = function (im) {
    var n = 512, line = new Float32Array(n), out = new Uint8Array(n), i, j;
    try {
      var c = document.createElement('canvas'), rows = 203; c.width = n; c.height = rows; var x = c.getContext('2d'); x.drawImage(im, 0, 0, n, rows); var d = x.getImageData(0, 0, n, rows).data;
      for (i = 0; i < n; i++) { for (j = 0; j < rows - 1 && d[(j * n + i) * 4 + 3] < 128; j++); line[i] = 100 + j * 4; }
    } catch (e) { for (i = 0; i < n; i++) { var X = 40 + i / n * SPAN; for (j = 1; j < SKYLINE.length - 1 && SKYLINE[j][0] < X; j++); var p = SKYLINE[j - 1], q = SKYLINE[j]; line[i] = p[1] + (q[1] - p[1]) * (X - p[0]) / (q[0] - p[0]); } }
    crest = line;
    for (i = 0; i < n; i++) { var sum = 0, m = 0; for (j = -4; j <= 4; j++) if (i + j >= 0 && i + j < n) { sum += line[i + j]; m++; } out[i] = Math.max(0, Math.min(255, sum / m - 80)); }
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, n, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, out); gl.uniform1i(U.L, 5);
  };
  var sheets = 0;
  if (eve) gl.uniform1i(U.Y, 6);
  var need = [eve || wide * k < 1900 ? 'data-land-m' : 'data-land', 'data-air'].concat(['data-clouds']);
  need.concat(eve ? ['data-sky'] : []).forEach(function (src, i) { if (src === 'data-sky') i = 3;
    fetchPlate(i, src, function () { if (++sheets === (eve ? 4 : 3)) begin(); });
  });
})();
