/* The home cover: Dungkar Dzong small among its woods, the Pangbisa valley and its mountains behind, at the end of the day,
   painted in the manner of a fine woodblock print and drawn live in the browser (WebGL) behind the lines of assets/frame.js.
   The land is true, from two of the programme's drone photographs laid together (tools/dzong/scene.py), its tones quietened into
   broad graded colour with no line drawn round anything (tools/dzong/paint.py): media/c-vale.webp, and c-vale-air.webp, which
   tells what stands near and how thick the mist lies. A small pale sun comes up from behind the ridge as the page opens. Real clouds (tools/dzong/clouds.py ->
   media/c-clouds.webp) sail behind the mountains and their shadows pass over the woods. The mist is the photograph's own: it
   gathers, thins and drifts where it lies in the picture, and nowhere else (cloud laid over it from another picture looked false). The ink takes in an uneven grain; never a regular screen of dots, which showed as
   squares. Up to thirty times a second, only while on screen; one still frame with reduced motion.
   With data-name on the canvas (the home page) there are no lines and no card: the programme's name is painted into the
   picture, in two lines that end at one right edge, resting on the low cloud in the bottom left corner. The real heading stays in the page.
   (With no data-high it stands in the sky behind the mountains, as it did until 31 December 2026.) */
(function () {
  var cv = document.querySelector('.ib-dzong');
  if (!cv) return;
  var sec = cv.closest('.ib'), panel = sec.querySelector('.ib-panel'), own = cv.hasAttribute('data-sky') && sec.classList.contains('ib-full'), words = cv.dataset.name ? (own ? cv.dataset.name : cv.dataset.name.toUpperCase()).split(cv.dataset.name.indexOf('|') > 0 ? '|' : ' ') : null;
  // own: the name stands in the sky, drawn from its outlines (tools/name_plain.py)
  var head = document.querySelector('.site-head'), full = sec.classList.contains('ib-full');                  // full: the picture runs to the edges of the screen, behind the bar
  if (words) sec.classList.add('plain');                                                                     // until the name is painted, or if it cannot be, the heading itself shows
  var early = +cv.dataset.high && window.coverLand, one = +cv.dataset.high || 0, HIGH = one || 812;                                                        // one: the land is a single photograph, whole (tools/dzong/one.py), and how many points high its sheet is
  var SPAN = +cv.dataset.span || 1960;                                                                       // how many points the land's sheet holds across, from 40: the home page's is carried on to the right (tools/dzong/extend.py)
  var gl = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) sec.classList.add('flat');                                                                        // no moving picture here: the still valley shows
  if (!gl) { if (head) head.classList.remove('quiet'); return; }
  var motion = document.documentElement.classList.contains('motion');
  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // The mountains' edge, as distance makes it: soft, clear in one place and lost in the haze at another, never one hard line cut
  // round the picture; and the slopes just under it take a little of the sky's own colour.
  var CREST = [
    '  float by=smoothstep(F.w+0.06,F.w,abs(q.x/B.z-0.5)),lost=smoothstep(0.36,0.66,fbm(vec2(P.x*0.0052-T*0.024,7.3)))*(1.-0.7*by),rad=' + (cv.dataset.sky ? 'mix(0.5,1.5,lost)' : 'mix(mix(3.0,1.3,by),11.0,lost)') + ',sum=0.;for(int i=0;i<9;i++){float an=float(i)*2.4,rr=rad*sqrt(float(i)/8.);vec2 lp=l+vec2(cos(an)*rr/' + SPAN + '.,sin(an)*rr/' + HIGH + '.);sum+=texture2D(A,clamp(lp,0.001,0.999)).a*step(0.,lp.y);}land=min(sum/9.,1.);',
    '  g.rgb=mix(texture2D(A,clamp(l+vec2(0.,1.6*rad/' + HIGH + '.),0.001,0.999)).rgb,g.rgb,smoothstep(0.9,1.,g.a*step(0.,l.y)));',
    '  float under=0.;for(int i=1;i<6;i++){float ly=l.y-float(i)*13./' + HIGH + '.;under+=(1.-texture2D(A,vec2(clamp(l.x,0.001,0.999),clamp(ly,0.001,0.999))).a*step(0.,ly))/5.;}'
  ].join('\n');
  // The home cover's sky is a photograph of an evening above the campus (tools/dzong/skylight.py). One wind
  // blows over the whole cover, from left to right: the clouds sail on for ever over the sky's own light, which stays where it is (the sheet
  // holds the two apart, and has no seam), and the mist, the low cloud and the shadows go the same way, the nearer a little the faster.
  var eve = cv.hasAttribute('data-sky'), first = sec.classList.contains('ib-first');                                // first: the picture shares the first screen with the card below it, so it is lower, and gives the name a little more sky
  var EVENING = 'uniform sampler2D Y;uniform vec4 Z;vec3 evening(vec2 q){vec2 e=Z.xy+q*Z.zw;vec2 g=vec2(e.x-T*0.0036,e.y);g+=vec2(vn(g*vec2(9.,3.)+vec2(0.,T*0.008)),vn(g*vec2(9.,3.)+vec2(5.,T*0.008)))*0.008;vec3 b=texture2D(Y,vec2(clamp(e.x,0.002,0.998),(1.+clamp(e.y,0.,1.)*118.)/721.)).rgb,c=texture2D(Y,vec2(clamp(fract(g.x/0.8),0.0003,0.9997),(121.5+clamp(g.y,0.,1.)*598.)/721.)).rgb;return (b+0.04)*exp((c-0.5)*1.6)-0.04;}';
  // Low cloud in the two near corners, as it lies about the hill on summer mornings: the billows are those of a photograph (sheet Q,
  // tools/dzong/sea.py), carried slowly along; its edge is torn, thin in one place and full in another. No land is moved or hidden but there.
  var LOW = 'float billow(vec2 p){vec2 e=vec2(p.x-T*0.0087,p.y);e+=vec2(vn(e*5.+vec2(0.,T*0.012)),vn(e*5.+vec2(9.,T*0.012)))*0.035;return texture2D(Q,vec2(clamp(fract(e.x/0.75),0.0005,0.9995),clamp(abs(e.y),0.004,0.996))).r;}'
    + 'vec4 low(vec2 P){float R1=P.x-(1965.-(P.y-590.)*1.75-0.0011*(P.y-590.)*(P.y-590.)),L1=(642.-pow(max(700.-P.y,0.),1.15)*1.5+0.10*(P.y-700.))-P.x;float r=step(1150.,P.x),d=mix(L1*0.80,R1*0.62,r);'
    // the left corner's cloud reaches a little past the name (X: its middle and half its size), with the same torn edge
    + (one ? 'if(X.z>0.){vec2 bx=vec2(P.x+PS.x-X.x-X.z,X.y-X.w-P.y-PS.y);float gr=V.y<1250.?26.:44.;float sd=length(max(bx+gr,0.))-gr;sd+=(fbm(vec2(P.x*0.0105-T*0.030,P.y*0.0130+21.))-0.5)*(V.y<1250.?50.:120.);d=max(d,mix(158.,176.,step(V.y,1250.))-(V.y<1250.?2.3:1.35)*max(sd,0.));}' : '')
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
    'uniform sampler2D A;uniform sampler2D N;uniform sampler2D D;uniform sampler2D Q;uniform sampler2D H;uniform vec4 J;uniform vec2 I;uniform float E;uniform float G;uniform vec4 X;vec2 PS;',
    // the land: where a reader has zoomed in, from the finest piece of the photograph (H, its place J in the sheet); I: where the drawing begins
    'vec4 ta(vec2 l){vec2 p=(l-J.xy)/J.zw;return J.z>0.&&p.x>=0.&&p.x<=1.&&p.y>=0.&&p.y<=1.?texture2D(H,p):texture2D(A,l);}',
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
    '  vec2 q=I+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,P=(q-O.xy)/O.z;',
    // the sky
    eve ? '  vec2 s=P-S.xy;float r=length(s),near=0.;vec3 o=evening(q);o=mix(o,vec3(1.,0.905,0.730),0.42*exp(-r*r/42000.));' : ''].concat(eve ? [] : WASH).concat([
    // the sun, as in the photograph: too bright to have a colour, pale gold, its edge lost in its own light; warmer while it is low
    '  float d=r/S.z,up=smoothstep(200.,90.,S.y);vec3 sun=mix(vec3(1.,0.900,0.660),vec3(1.,0.976,0.880),up);o=mix(o,sun,0.55*exp(-max(d-0.8,0.)*1.5));o=mix(o,sun,smoothstep(1.22,0.80,d));',
    eve ? '' : CLOUDS,
    // the name: one flat black, the black of the page's own words, with mist about its feet
    words ? '  vec3 air0=o;vec2 b=(q-vec2(B.x,B.y+F.x))/B.zw;float ink=b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.?texture2D(W,b).r:0.;ink*=(1.-smoothstep(F.z,F.z+B.w*0.16,q.y));' : '',
    words && !one ? '  o=mix(o,vec3(0.068,0.068,0.075),ink*0.98);' : '',
    // the land; beyond the photograph's edges, on very wide screens, it is carried on
    '  vec2 l=(P-vec2(40.,100.))/vec2(' + SPAN + '.,' + HIGH + '.);float past=max(max(-l.x,l.x-1.),0.);l.y-=past*0.34;l.x=l.x<0.?past*0.72:l.x>1.?1.-past*0.72:l.x;vec4 g=ta(clamp(l,0.001,0.999));vec3 m=texture2D(N,clamp(l,0.002,0.998)).rgb;float land=g.a*step(0.,l.y);',
    words ? CREST : '',
    words ? '  g.rgb=mix(g.rgb,mix(air0,vec3(0.800,0.735,0.750),0.45),under*'+(eve?'0.17':'(0.26+0.40*lost)')+'*(1.-0.45*by));' : '',
    '  vec3 n=g.rgb;n=mix(n,vec3(0.957,0.800,0.671),0.50*exp(-r*r/36000.)*(1.-m.r));',                                                              // its light on the nearest ridge
    '  float shade=smoothstep(0.47,0.68,fbm(vec2(P.x*0.0021-T*0.0126,P.y*0.0034+4.)));n*=1.-vec3(0.30,0.25,0.18)*'+(eve?'0.62':'1.')+'*shade*smoothstep(300.,430.,P.y);n*=1.+0.10*(1.-shade)*m.r;',   // the shadows of passing clouds
    eve ? '  ' + (one ? 'vec2 pc=P-vec2(mix(-105.,-10.,step(1150.,P.x)),E);if(V.y<1250.)pc=P+vec2(P.x<V.x+V.y*(V.y<1000.?0.68:0.5)?395.-V.x:1795.-V.x-V.y,-E-28.);' : 'vec2 pc=P;') + 'PS=P-pc;vec4 lc=low(pc);vec4 ls=low(pc+vec2(-14.,-20.)*(pc.x>1150.?1.:-1.)*vec2(1.,1.));n*=1.-0.16*ls.a*(1.-lc.a);' : '',
    '  o=mix(o,n,land);',
    // a cloud on the far ridge, as it lies there on summer days: real billows (sheet Q), torn at the edge, coming and going with the wind; it stops short of the hill behind the name
    own ? '  {float rd=texture2D(L,vec2((P.x-40.)/' + SPAN + '.,0.5)).r*255.+80.-P.y,rg=smoothstep(' + (one ? '640.,430.' : first ? '640.,440.' : '800.,600.') + ',P.x);if(rg>0.){vec2 cw=vec2(P.x*0.0062-T*0.030,P.y*0.0150);float big=fbm(vec2(P.x*0.0048-T*0.026,2.7)),t=billow(vec2(P.x/640.,0.52-rd/190.)),f=fbm(cw*2.6+1.3*vec2(fbm(cw*1.7+3.),fbm(cw*1.7+9.)));'
      + 'float body=1.-abs(rd-(big-0.5)*46.+2.)/mix(16.,54.,smoothstep(0.34,0.66,big));float ca=smoothstep(0.10,0.95,body+(t-0.5)*0.9+(f-0.5)*1.5)*rg*smoothstep(0.36,0.56,big);vec3 ck=mix(vec3(0.660,0.675,0.715),vec3(0.930,0.905,0.880),smoothstep(0.15,0.85,0.5+(t-0.5)*1.3+rd/110.));o=mix(o,ck,0.86*ca);}}' : '',
    // the mist, where it lies in the photograph: veils of it, drawn out along the valley, gather and thin as they go by
    '  vec2 mp=vec2(P.x*0.0042-T*0.029,P.y*'+(eve?'0.0210':'0.0125')+'+T*0.002+P.x*0.0010);vec2 wp=vec2(fbm(mp*0.8+vec2(-T*0.004,2.)),fbm(mp*0.8+vec2(7.-T*0.004,T*0.004)));float w=fbm(mp+1.5*wp),air=m.g*land;',
    '  float gather=smoothstep(0.50,0.80,w),thin=smoothstep(0.52,0.28,w);o=mix(o,'+(eve?'vec3(0.965,0.925,0.885),0.40':'vec3(0.965,0.890,0.815),0.62')+'*gather*smoothstep(0.04,0.60,air));o=mix(o,o*'+(eve?'vec3(0.86,0.89,0.92)':'vec3(0.80,0.85,0.92)')+',0.55*thin*smoothstep(0.15,0.80,air)*(1.-m.r));',
    eve ? '  o=mix(o,lc.rgb,lc.a);' : '',
    words && one ? '  o=mix(o,vec3(0.068,0.068,0.075),ink*0.97*G);' : '',      // on Home the name lies on the low cloud
    '  o=mix(o,vec3(0.880,0.850,0.825),0.60*smoothstep(0.,0.13,past)*land*(0.5+0.8*fbm(vec2(P.x*0.004-T*0.03,P.y*0.008+9.))));',   // more of it past the photograph's edges
    // mist lying along the ridge, before the letters and the slope alike, so that both belong to one air: it climbs in one place and
    // hardly shows in another, is torn into wisps, and drifts
    words ? '  float hd=texture2D(L,vec2((P.x-40.)/' + SPAN + '.,0.5)).r*255.+80.-P.y,drag=150.*(fbm(vec2(P.x*0.011-T*0.055,P.y*0.022+3.))-0.5)+0.9*hd,climb=mix(4.,mix(62.,F.y,by),smoothstep(0.24,0.74,fbm(vec2((P.x+drag)*0.0068-T*0.034,11.+P.y*0.004))));' : '',
    words ? '  vec2 tp=vec2(P.x*0.0105-T*0.055,P.y*0.024+T*0.002);float torn=fbm(tp+1.5*vec2(fbm(tp*0.7-T*0.004),fbm(tp*0.7+5.)));float low=1.-clamp(hd/climb,0.,1.);float veil=low*(2.-low)*smoothstep(-105.,-10.,hd)*smoothstep(0.44,0.86,torn+0.40*low*smoothstep(6.,mix(58.,F.y,by),climb));' : '',
    words ? '  o=mix(o,mix(vec3(0.850,0.810,0.820),vec3(0.972,0.890,0.800),smoothstep(-60.,20.,hd)),'+(eve?'0.10':'0.86')+'*veil);' : '',
    // printed: each tone laid in steps through the cloth\'s grain (sheet D), worn a little along the threads
    (words ? '  float calm=max(exp(-hd*hd/5000.),smoothstep(0.15,0.70,air));' : '  float calm=0.;') + '  float e=texture2D(D,gl_FragCoord.xy/512.).r,y=dot(o,vec3(0.32,0.56,0.12)),k=7.,v=y*k+e-0.5,z=(floor(v)+smoothstep(0.24,0.76,fract(v)))/k;o*=mix(1.,z/max(y,0.05),'+(eve?'0.035':'(0.30+0.26*smoothstep(0.25,0.60,y))')+'*(1.-0.62*calm));',
    '  float wear=vn(vec2(q.x*0.035,q.y*0.8))*0.5+vn(vec2(q.x*0.8,q.y*0.035)+7.)*0.5;o*=1.+(wear-0.5)*'+(eve?'0.002':'0.08')+';',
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
  var U = {}; ['R', 'T', 'K', 'O', 'V', 'S', 'A', 'N', 'D', 'Q', 'W', 'L', 'B', 'F', 'Y', 'Z', 'H', 'J', 'I', 'E', 'G', 'X'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.A, 0); gl.uniform1i(U.N, 1); gl.uniform1i(U.D, 2); gl.uniform1i(U.Q, 3); gl.uniform1i(U.H, 7);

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
  var skyline = function (X) {                                                                    // the ridge at one place: as traced from the picture, or from the list above
    if (crest) return crest[Math.max(0, Math.min(511, Math.round((X - 40) / SPAN * 512)))];
    for (var j = 1; j < SKYLINE.length - 1 && SKYLINE[j][0] < X; j++); var p = SKYLINE[j - 1], q = SKYLINE[j]; return p[1] + (q[1] - p[1]) * (X - p[0]) / (q[0] - p[0]); };
  var sheet = words && document.createElement('canvas'), leaf = words && gl.createTexture();
  var side = function (W) { return full ? 0 : W < 735 ? 14 : Math.max(20, Math.min(W * 0.056, 80)); };
  var NAME = [{ w: 18904, cap: 1490, top: 1520, tail: 442, g: [11354, 12390], d: 'M567 24Q398 24 273 -29Q148 -83 77 -183Q7 -283 0 -424H243Q250 -344 294 -291Q338 -239 409 -213Q481 -187 565 -187Q657 -187 729 -216Q800 -244 841 -296Q882 -348 882 -417Q882 -479 846 -519Q810 -559 748 -586Q685 -613 605 -634L432 -680Q248 -729 144 -826Q41 -922 41 -1077Q41 -1207 111 -1305Q182 -1402 302 -1456Q423 -1510 576 -1510Q731 -1510 849 -1456Q967 -1402 1034 -1307Q1101 -1213 1104 -1091H867Q856 -1191 776 -1246Q695 -1301 571 -1301Q484 -1301 419 -1273Q355 -1246 320 -1199Q286 -1152 286 -1091Q286 -1024 327 -982Q369 -939 430 -915Q491 -890 549 -875L691 -838Q767 -819 843 -787Q920 -756 983 -706Q1047 -657 1085 -585Q1124 -514 1124 -415Q1124 -286 1058 -187Q992 -88 868 -32Q743 24 567 24ZM1679 14Q1565 14 1479 -34Q1393 -83 1345 -177Q1298 -271 1298 -407V-1118H1533V-440Q1533 -322 1595 -256Q1656 -189 1763 -189Q1835 -189 1892 -221Q1949 -253 1981 -313Q2014 -374 2014 -459V-1118H2251V0H2026L2024 -275H2045Q1996 -125 1903 -56Q1810 14 1679 14ZM2467 0V-1118H2690L2697 -855H2680Q2704 -952 2754 -1014Q2804 -1076 2871 -1106Q2938 -1136 3012 -1136Q3133 -1136 3208 -1061Q3283 -985 3311 -845H3282Q3304 -940 3359 -1005Q3413 -1070 3490 -1103Q3566 -1136 3653 -1136Q3753 -1136 3833 -1093Q3914 -1050 3960 -965Q4007 -880 4007 -754V0H3772V-725Q3772 -833 3711 -883Q3651 -932 3568 -932Q3502 -932 3453 -904Q3405 -875 3379 -826Q3353 -776 3353 -710V0H3121V-738Q3121 -826 3066 -879Q3010 -932 2923 -932Q2864 -932 2813 -905Q2763 -877 2733 -823Q2702 -770 2702 -691V0ZM4224 0V-1118H4447L4454 -855H4437Q4461 -952 4511 -1014Q4561 -1076 4628 -1106Q4695 -1136 4769 -1136Q4890 -1136 4965 -1061Q5040 -985 5068 -845H5039Q5061 -940 5116 -1005Q5170 -1070 5247 -1103Q5323 -1136 5410 -1136Q5510 -1136 5590 -1093Q5670 -1050 5717 -965Q5764 -880 5764 -754V0H5529V-725Q5529 -833 5468 -883Q5408 -932 5325 -932Q5259 -932 5210 -904Q5162 -875 5136 -826Q5110 -776 5110 -710V0H4878V-738Q4878 -826 4823 -879Q4767 -932 4680 -932Q4621 -932 4570 -905Q4520 -877 4490 -823Q4459 -770 4459 -691V0ZM6467 23Q6301 23 6180 -48Q6060 -119 5995 -248Q5930 -377 5930 -552Q5930 -724 5994 -854Q6058 -985 6175 -1059Q6292 -1132 6449 -1132Q6547 -1132 6638 -1100Q6729 -1068 6800 -1000Q6871 -932 6912 -826Q6953 -719 6953 -569V-490H6053V-659H6833L6723 -606Q6723 -705 6692 -781Q6661 -856 6601 -899Q6540 -941 6450 -941Q6360 -941 6296 -898Q6232 -855 6199 -784Q6165 -712 6165 -627V-511Q6165 -400 6204 -323Q6242 -246 6310 -207Q6379 -168 6470 -168Q6530 -168 6578 -185Q6627 -202 6662 -236Q6698 -270 6716 -321L6936 -272Q6909 -184 6845 -117Q6781 -51 6685 -14Q6589 23 6467 23ZM7115 0V-1118H7343V-935H7355Q7386 -1029 7462 -1081Q7538 -1133 7635 -1133Q7657 -1133 7684 -1132Q7711 -1130 7729 -1127V-906Q7716 -910 7681 -914Q7646 -918 7611 -918Q7536 -918 7477 -886Q7418 -855 7384 -799Q7350 -743 7350 -670V0ZM8319 0V-1490H8863Q9035 -1490 9150 -1426Q9266 -1362 9324 -1252Q9382 -1142 9382 -1002Q9382 -863 9324 -752Q9265 -642 9149 -578Q9033 -515 8860 -515H8493V-719H8833Q8939 -719 9006 -755Q9072 -792 9103 -856Q9135 -921 9135 -1002Q9135 -1085 9103 -1148Q9072 -1212 9005 -1247Q8938 -1283 8831 -1283H8563V0ZM9550 0V-1118H9778V-935H9790Q9821 -1029 9897 -1081Q9973 -1133 10070 -1133Q10092 -1133 10119 -1132Q10146 -1130 10164 -1127V-906Q10151 -910 10116 -914Q10081 -918 10046 -918Q9971 -918 9912 -886Q9853 -855 9819 -799Q9785 -743 9785 -670V0ZM10712 23Q10552 23 10434 -49Q10315 -121 10250 -251Q10185 -381 10185 -553Q10185 -727 10250 -858Q10315 -988 10434 -1060Q10552 -1132 10712 -1132Q10872 -1132 10991 -1060Q11109 -988 11174 -858Q11239 -727 11239 -553Q11239 -381 11174 -251Q11109 -121 10991 -49Q10872 23 10712 23ZM10712 -173Q10809 -173 10873 -225Q10937 -276 10969 -363Q11000 -449 11000 -554Q11000 -659 10969 -746Q10937 -832 10873 -884Q10809 -936 10712 -936Q10615 -936 10551 -884Q10488 -832 10456 -746Q10425 -659 10425 -554Q10425 -449 10456 -363Q10488 -276 10551 -225Q10615 -173 10712 -173ZM11878 442Q11747 442 11650 409Q11553 375 11491 319Q11428 262 11398 192L11596 109Q11616 140 11648 175Q11681 210 11736 233Q11791 257 11877 257Q12002 257 12079 198Q12156 139 12156 14V-202H12136Q12116 -164 12080 -121Q12044 -78 11981 -47Q11918 -17 11818 -17Q11688 -17 11583 -78Q11477 -140 11416 -261Q11354 -383 11354 -562Q11354 -743 11416 -870Q11477 -998 11583 -1065Q11689 -1132 11820 -1132Q11922 -1132 11986 -1098Q12050 -1065 12088 -1018Q12125 -972 12144 -935H12159V-1118H12390V11Q12390 158 12323 254Q12256 350 12140 396Q12024 442 11878 442ZM11878 -209Q11968 -209 12030 -251Q12093 -294 12125 -374Q12157 -454 12157 -565Q12157 -675 12125 -758Q12093 -841 12031 -887Q11969 -934 11878 -934Q11785 -934 11722 -885Q11659 -836 11627 -753Q11595 -670 11595 -565Q11595 -459 11627 -378Q11659 -298 11722 -253Q11785 -209 11878 -209ZM12607 0V-1118H12835V-935H12847Q12878 -1029 12954 -1081Q13030 -1133 13127 -1133Q13149 -1133 13176 -1132Q13203 -1130 13221 -1127V-906Q13208 -910 13173 -914Q13138 -918 13103 -918Q13028 -918 12969 -886Q12910 -855 12876 -799Q12842 -743 12842 -670V0ZM13634 24Q13528 24 13443 -15Q13357 -54 13307 -129Q13258 -205 13258 -315Q13258 -410 13294 -472Q13330 -533 13392 -569Q13453 -606 13530 -624Q13606 -642 13686 -651Q13785 -663 13846 -671Q13907 -678 13937 -696Q13966 -714 13966 -752V-758Q13966 -817 13943 -859Q13919 -900 13873 -922Q13827 -944 13759 -944Q13690 -944 13639 -923Q13589 -901 13557 -868Q13525 -834 13510 -796L13290 -848Q13326 -948 13396 -1011Q13466 -1073 13560 -1102Q13653 -1132 13757 -1132Q13829 -1132 13907 -1115Q13984 -1098 14051 -1055Q14118 -1013 14160 -937Q14202 -862 14202 -744V0H13975V-154H13964Q13941 -108 13898 -68Q13854 -27 13789 -1Q13724 24 13634 24ZM13690 -159Q13777 -159 13838 -193Q13900 -227 13934 -283Q13967 -338 13967 -402V-541Q13955 -530 13922 -521Q13890 -511 13850 -504Q13809 -497 13770 -492Q13731 -486 13706 -483Q13645 -475 13596 -457Q13546 -438 13517 -404Q13488 -370 13488 -315Q13488 -264 13514 -229Q13541 -194 13586 -177Q13632 -159 13690 -159ZM14418 0V-1118H14641L14648 -855H14631Q14655 -952 14705 -1014Q14755 -1076 14822 -1106Q14889 -1136 14963 -1136Q15084 -1136 15159 -1061Q15234 -985 15262 -845H15233Q15255 -940 15310 -1005Q15364 -1070 15441 -1103Q15517 -1136 15604 -1136Q15704 -1136 15784 -1093Q15864 -1050 15911 -965Q15958 -880 15958 -754V0H15723V-725Q15723 -833 15662 -883Q15602 -932 15519 -932Q15453 -932 15404 -904Q15356 -875 15330 -826Q15304 -776 15304 -710V0H15072V-738Q15072 -826 15017 -879Q14961 -932 14874 -932Q14815 -932 14764 -905Q14714 -877 14684 -823Q14653 -770 14653 -691V0ZM16175 0V-1118H16398L16405 -855H16388Q16412 -952 16462 -1014Q16512 -1076 16579 -1106Q16646 -1136 16720 -1136Q16841 -1136 16916 -1061Q16991 -985 17019 -845H16990Q17012 -940 17067 -1005Q17121 -1070 17198 -1103Q17274 -1136 17361 -1136Q17461 -1136 17541 -1093Q17622 -1050 17668 -965Q17715 -880 17715 -754V0H17480V-725Q17480 -833 17419 -883Q17359 -932 17276 -932Q17210 -932 17161 -904Q17113 -875 17087 -826Q17061 -776 17061 -710V0H16829V-738Q16829 -826 16774 -879Q16718 -932 16631 -932Q16572 -932 16521 -905Q16471 -877 16441 -823Q16410 -770 16410 -691V0ZM18418 23Q18252 23 18131 -48Q18011 -119 17946 -248Q17881 -377 17881 -552Q17881 -724 17945 -854Q18009 -985 18126 -1059Q18243 -1132 18400 -1132Q18498 -1132 18589 -1100Q18680 -1068 18751 -1000Q18822 -932 18863 -826Q18904 -719 18904 -569V-490H18004V-659H18784L18674 -606Q18674 -705 18643 -781Q18612 -856 18552 -899Q18491 -941 18401 -941Q18311 -941 18247 -898Q18183 -855 18150 -784Q18116 -712 18116 -627V-511Q18116 -400 18155 -323Q18193 -246 18261 -207Q18330 -168 18421 -168Q18481 -168 18529 -185Q18578 -202 18613 -236Q18649 -270 18667 -321L18887 -272Q18860 -184 18796 -117Q18732 -51 18636 -14Q18540 23 18418 23Z' }, { w: 10585, cap: 1490, top: 3480, tail: 442, g: [3035, 4071], d: 'M3423 -1936Q3253 -1936 3128 -1989Q3003 -2043 2933 -2143Q2863 -2243 2856 -2384H3098Q3105 -2304 3150 -2251Q3194 -2199 3265 -2173Q3336 -2147 3421 -2147Q3513 -2147 3584 -2176Q3656 -2204 3697 -2256Q3737 -2308 3737 -2377Q3737 -2439 3702 -2479Q3666 -2519 3603 -2546Q3541 -2573 3460 -2594L3288 -2640Q3104 -2689 3000 -2786Q2897 -2882 2897 -3037Q2897 -3167 2967 -3265Q3037 -3362 3158 -3416Q3279 -3470 3431 -3470Q3587 -3470 3705 -3416Q3822 -3362 3889 -3267Q3956 -3173 3960 -3051H3723Q3712 -3151 3631 -3206Q3551 -3261 3427 -3261Q3339 -3261 3275 -3233Q3211 -3206 3176 -3159Q3141 -3112 3141 -3051Q3141 -2984 3183 -2942Q3224 -2899 3285 -2875Q3346 -2850 3404 -2835L3546 -2798Q3622 -2779 3699 -2747Q3775 -2716 3839 -2666Q3903 -2617 3941 -2545Q3980 -2474 3980 -2375Q3980 -2246 3914 -2147Q3848 -2048 3723 -1992Q3599 -1936 3423 -1936ZM4535 -1946Q4421 -1946 4335 -1994Q4248 -2043 4201 -2137Q4153 -2231 4153 -2367V-3078H4389V-2400Q4389 -2282 4451 -2216Q4512 -2149 4619 -2149Q4691 -2149 4748 -2181Q4804 -2213 4837 -2273Q4870 -2334 4870 -2419V-3078H5106V-1960H4881L4879 -2235H4900Q4852 -2085 4759 -2016Q4666 -1946 4535 -1946ZM5322 -1960V-3078H5546L5553 -2815H5535Q5559 -2912 5610 -2974Q5660 -3036 5727 -3066Q5794 -3096 5867 -3096Q5989 -3096 6064 -3021Q6138 -2945 6166 -2805H6137Q6160 -2900 6214 -2965Q6269 -3030 6345 -3063Q6422 -3096 6509 -3096Q6609 -3096 6689 -3053Q6769 -3010 6816 -2925Q6863 -2840 6863 -2714V-1960H6627V-2685Q6627 -2793 6567 -2843Q6507 -2892 6424 -2892Q6358 -2892 6309 -2864Q6261 -2835 6235 -2786Q6208 -2736 6208 -2670V-1960H5977V-2698Q5977 -2786 5921 -2839Q5866 -2892 5779 -2892Q5720 -2892 5669 -2865Q5619 -2837 5588 -2783Q5558 -2730 5558 -2651V-1960ZM7079 -1960V-3078H7303L7310 -2815H7292Q7316 -2912 7367 -2974Q7417 -3036 7484 -3066Q7551 -3096 7624 -3096Q7746 -3096 7821 -3021Q7895 -2945 7923 -2805H7894Q7917 -2900 7971 -2965Q8026 -3030 8102 -3063Q8179 -3096 8266 -3096Q8366 -3096 8446 -3053Q8526 -3010 8573 -2925Q8620 -2840 8620 -2714V-1960H8384V-2685Q8384 -2793 8324 -2843Q8264 -2892 8181 -2892Q8115 -2892 8066 -2864Q8018 -2835 7992 -2786Q7965 -2736 7965 -2670V-1960H7734V-2698Q7734 -2786 7678 -2839Q7623 -2892 7536 -2892Q7477 -2892 7426 -2865Q7376 -2837 7345 -2783Q7315 -2730 7315 -2651V-1960ZM9323 -1937Q9157 -1937 9036 -2008Q8916 -2079 8851 -2208Q8786 -2337 8786 -2512Q8786 -2684 8850 -2814Q8914 -2945 9030 -3019Q9147 -3092 9305 -3092Q9403 -3092 9494 -3060Q9584 -3028 9655 -2960Q9727 -2892 9768 -2786Q9809 -2679 9809 -2529V-2450H8908V-2619H9689L9579 -2566Q9579 -2665 9548 -2741Q9517 -2816 9456 -2859Q9396 -2901 9306 -2901Q9215 -2901 9152 -2858Q9088 -2815 9055 -2744Q9021 -2672 9021 -2587V-2471Q9021 -2360 9059 -2283Q9097 -2206 9166 -2167Q9235 -2128 9326 -2128Q9385 -2128 9434 -2145Q9483 -2162 9518 -2196Q9553 -2230 9572 -2281L9792 -2232Q9765 -2144 9701 -2077Q9636 -2011 9541 -1974Q9445 -1937 9323 -1937ZM9970 -1960V-3078H10199V-2895H10211Q10241 -2989 10318 -3041Q10394 -3093 10491 -3093Q10513 -3093 10540 -3092Q10567 -3090 10585 -3087V-2866Q10571 -2870 10536 -2874Q10502 -2878 10467 -2878Q10392 -2878 10333 -2846Q10273 -2815 10240 -2759Q10206 -2703 10206 -2630V-1960ZM0 0V-1490H543Q715 -1490 831 -1426Q946 -1362 1005 -1252Q1063 -1142 1063 -1002Q1063 -863 1004 -752Q946 -642 830 -578Q713 -515 540 -515H174V-719H513Q619 -719 686 -755Q753 -792 784 -856Q815 -921 815 -1002Q815 -1085 784 -1148Q753 -1212 686 -1247Q619 -1283 512 -1283H244V0ZM1230 0V-1118H1458V-935H1470Q1501 -1029 1577 -1081Q1654 -1133 1751 -1133Q1772 -1133 1800 -1132Q1827 -1130 1845 -1127V-906Q1831 -910 1796 -914Q1761 -918 1727 -918Q1652 -918 1593 -886Q1533 -855 1500 -799Q1466 -743 1466 -670V0ZM2392 23Q2233 23 2114 -49Q1996 -121 1931 -251Q1866 -381 1866 -553Q1866 -727 1931 -858Q1996 -988 2114 -1060Q2233 -1132 2392 -1132Q2553 -1132 2671 -1060Q2790 -988 2855 -858Q2920 -727 2920 -553Q2920 -381 2855 -251Q2790 -121 2671 -49Q2553 23 2392 23ZM2392 -173Q2490 -173 2554 -225Q2618 -276 2649 -363Q2680 -449 2680 -554Q2680 -659 2649 -746Q2618 -832 2554 -884Q2490 -936 2392 -936Q2295 -936 2232 -884Q2168 -832 2137 -746Q2106 -659 2106 -554Q2106 -449 2137 -363Q2168 -276 2232 -225Q2295 -173 2392 -173ZM3558 442Q3427 442 3330 409Q3234 375 3171 319Q3109 262 3079 192L3277 109Q3296 140 3329 175Q3362 210 3417 233Q3472 257 3558 257Q3683 257 3760 198Q3836 139 3836 14V-202H3816Q3797 -164 3761 -121Q3725 -78 3662 -47Q3598 -17 3499 -17Q3368 -17 3263 -78Q3158 -140 3096 -261Q3035 -383 3035 -562Q3035 -743 3096 -870Q3158 -998 3263 -1065Q3369 -1132 3501 -1132Q3603 -1132 3667 -1098Q3731 -1065 3768 -1018Q3805 -972 3825 -935H3840V-1118H4071V11Q4071 158 4004 254Q3937 350 3821 396Q3705 442 3558 442ZM3558 -209Q3649 -209 3711 -251Q3773 -294 3806 -374Q3838 -454 3838 -565Q3838 -675 3806 -758Q3774 -841 3712 -887Q3649 -934 3558 -934Q3465 -934 3402 -885Q3339 -836 3308 -753Q3276 -670 3276 -565Q3276 -459 3308 -378Q3340 -298 3403 -253Q3466 -209 3558 -209ZM4287 0V-1118H4515V-935H4527Q4558 -1029 4634 -1081Q4711 -1133 4808 -1133Q4829 -1133 4857 -1132Q4884 -1130 4902 -1127V-906Q4888 -910 4853 -914Q4818 -918 4784 -918Q4709 -918 4650 -886Q4590 -855 4557 -799Q4523 -743 4523 -670V0ZM5315 24Q5209 24 5123 -15Q5038 -54 4988 -129Q4938 -205 4938 -315Q4938 -410 4974 -472Q5011 -533 5072 -569Q5134 -606 5210 -624Q5287 -642 5367 -651Q5465 -663 5527 -671Q5588 -678 5617 -696Q5646 -714 5646 -752V-758Q5646 -817 5623 -859Q5600 -900 5554 -922Q5508 -944 5440 -944Q5370 -944 5320 -923Q5269 -901 5238 -868Q5206 -834 5191 -796L4970 -848Q5006 -948 5077 -1011Q5147 -1073 5240 -1102Q5334 -1132 5437 -1132Q5509 -1132 5587 -1115Q5665 -1098 5732 -1055Q5799 -1013 5841 -937Q5882 -862 5882 -744V0H5655V-154H5644Q5622 -108 5578 -68Q5535 -27 5469 -1Q5404 24 5315 24ZM5371 -159Q5457 -159 5519 -193Q5581 -227 5614 -283Q5647 -338 5647 -402V-541Q5635 -530 5603 -521Q5571 -511 5530 -504Q5489 -497 5451 -492Q5412 -486 5387 -483Q5326 -475 5276 -457Q5227 -438 5198 -404Q5169 -370 5169 -315Q5169 -264 5195 -229Q5221 -194 5267 -177Q5312 -159 5371 -159ZM6098 0V-1118H6321L6329 -855H6311Q6335 -952 6385 -1014Q6435 -1076 6503 -1106Q6570 -1136 6643 -1136Q6764 -1136 6839 -1061Q6914 -985 6942 -845H6913Q6936 -940 6990 -1005Q7045 -1070 7121 -1103Q7198 -1136 7285 -1136Q7385 -1136 7465 -1093Q7545 -1050 7592 -965Q7639 -880 7639 -754V0H7403V-725Q7403 -833 7343 -883Q7283 -932 7200 -932Q7133 -932 7085 -904Q7036 -875 7010 -826Q6984 -776 6984 -710V0H6753V-738Q6753 -826 6697 -879Q6641 -932 6555 -932Q6496 -932 6445 -905Q6394 -877 6364 -823Q6334 -770 6334 -691V0ZM7855 0V-1118H8078L8086 -855H8068Q8092 -952 8142 -1014Q8192 -1076 8260 -1106Q8327 -1136 8400 -1136Q8521 -1136 8596 -1061Q8671 -985 8699 -845H8670Q8692 -940 8747 -1005Q8802 -1070 8878 -1103Q8955 -1136 9042 -1136Q9142 -1136 9222 -1093Q9302 -1050 9349 -965Q9396 -880 9396 -754V0H9160V-725Q9160 -833 9100 -883Q9040 -932 8957 -932Q8890 -932 8842 -904Q8793 -875 8767 -826Q8741 -776 8741 -710V0H8510V-738Q8510 -826 8454 -879Q8398 -932 8312 -932Q8253 -932 8202 -905Q8151 -877 8121 -823Q8091 -770 8091 -691V0ZM10099 23Q9932 23 9812 -48Q9691 -119 9626 -248Q9562 -377 9562 -552Q9562 -724 9625 -854Q9689 -985 9806 -1059Q9923 -1132 10080 -1132Q10179 -1132 10270 -1100Q10360 -1068 10431 -1000Q10502 -932 10544 -826Q10585 -719 10585 -569V-490H9684V-659H10465L10355 -606Q10355 -705 10324 -781Q10293 -856 10232 -899Q10172 -941 10081 -941Q9991 -941 9928 -898Q9864 -855 9830 -784Q9797 -712 9797 -627V-511Q9797 -400 9835 -323Q9873 -246 9942 -207Q10011 -168 10101 -168Q10161 -168 10210 -185Q10259 -202 10294 -236Q10329 -270 10348 -321L10567 -272Q10541 -184 10477 -117Q10412 -51 10317 -14Q10221 23 10099 23Z' }];   // one line and two, as drawn in tools/name_plain.py
  var hang = function (W, top, high, half, tall) {
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, leaf);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, sheet);
    span = half / W; W0 = tall ? 1e4 : W; gl.uniform1i(U.W, 4); gl.uniform4f(U.B, 0, top, W, high);
  };
  // The name is set as the site's large headings are, a little lighter, because the same weight looks heavier at this size: in the device's own type on Apple's devices, and in Inter (from its outlines) on others.
  var typed = function (rows) {
    var c = document.createElement('canvas').getContext('2d'), F = '540 200px -apple-system, BlinkMacSystemFont, "SF Pro Display"', put = [], W = 0, g, tail = 0, cap;
    c.font = F; cap = c.measureText('P').actualBoundingBoxAscent;
    if (!(cap > 100 && cap < 180)) return null;
    var set = rows.map(function (t) {
      var x = 0, at = [], m; for (var i = 0; i < t.length; i++) { at.push(x); x += (i + 1 < t.length ? c.measureText(t[i] + t[i + 1]).width - c.measureText(t[i + 1]).width : 0) - 7; }
      var l = -c.measureText(t[0]).actualBoundingBoxLeft; m = at[t.length - 1] + c.measureText(t[t.length - 1]).actualBoundingBoxRight; W = Math.max(W, m - l); return { t: t, at: at, l: l, w: m - l };
    });
    set.forEach(function (s, n) { for (var i = 0; i < s.t.length; i++) { var x = s.at[i] - s.l + W - s.w;      // both words end at the same right edge, measured on the letters themselves
      put.push([s.t[i], x, (n + 1 - set.length) * 191]);
      if (s.t[i] === 'g') { var b = c.measureText('g'); g = [x - b.actualBoundingBoxLeft, x + b.actualBoundingBoxRight]; tail = b.actualBoundingBoxDescent; } } });
    return { w: W, cap: cap, top: cap * 1.02 + (set.length - 1) * 191, tail: tail, g: g, draw: function (c) { c.font = F; put.forEach(function (p) { c.fillText(p[0], p[1], p[2]); }); } };
  };
  if (words && /Mac|iP(hone|ad|od)/.test(navigator.platform)) NAME = [typed(['Summer Programme']) || NAME[0], typed(['Summer', 'Programme']) || NAME[1]];
  // In the sky: one line on wide screens, two on tall ones, resting on the mountain. On Home that place is worked out still, for the sun, which comes to rest there; the name itself goes to the corner.
  var letters = function (W, H, x, y, u, tall) {
    var c = sheet.getContext('2d'), N = NAME[tall ? 1 : 0], f, base, C, left, half, wide = tall ? W * (W < 600 ? 0.62 : 0.53) : Math.min(W * (one ? 0.413 : 0.47), 808, H * 0.95);
    var ridge = function (a, b) { var v = 1e9; for (var i = 0; i <= 32; i++) v = Math.min(v, y + skyline((left + (a + (b - a) * i / 32) * f - x) / u) * u); return v; };
    for (var n = 0; n < 60; n++) {                                                                            // a little smaller each time, until some sky is left above it, below the bar
      f = wide * (1 - n * 0.0125) / N.w; C = N.cap * f; left = (W - N.w * f) / 2;
      base = Math.min(ridge(0, N.w) + C * (one ? 0.01 : W < 600 ? 0.02 : first ? 0.04 : 0.11), ridge(N.g[0], N.g[1]) - N.tail * f + C * (one ? 0.01 : 0.02));
      if (base - N.top * f >= Math.max(66, Math.min(84, H * 0.085))) break;
    }
    if (one) {
      base += C * (tall ? 0.1 : 0.12); half = N.w * f / 2;
      sun[0] = (W / 2 + half * 0.725 - x) / u; sun[1] = (base - C * 0.7 - sun[2] * u * 0.5 - y) / u;
      // the corner: never below the foot of the window, where the picture is taller than it; the same measures are in site.css (.ib-title)
      var edge = W < 600 ? 20 : W < 981 ? 32 : 48, foot = Math.min(H, window.innerHeight - cv.getBoundingClientRect().top - window.scrollY);
      N = NAME[1]; f = (tall ? W * (W < 600 ? 0.44 : 0.27) : Math.min(W * 0.208, 460)) / N.w; C = N.cap * f; left = edge; base = foot - edge * (tall ? 0.5 : 0.72) - N.tail * f;
      gl.uniform4f(U.X, (left + N.w * f / 2 - x) / u, (base - N.top * f / 2 - y) / u, N.w * f / 2 / u, N.top * f / 2 / u);
    }
    half = N.w * f / 2; cap = C;
    stands = base; heads = base - N.top * f; var top = heads - cap * 0.25, high = base - top + cap * 0.6;
    sheet.width = Math.round(W * k); sheet.height = Math.round(high * k);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, sheet.width, sheet.height);
    c.setTransform(k * f, 0, 0, k * f, k * left, k * (base - top)); c.fillStyle = '#fff'; if (N.draw) N.draw(c); else c.fill(new Path2D(N.d));
    line = base + cap * 0.42; hide[0] = hide[1] = line + high * 0.16 - heads;                                   // it comes straight up, the whole of it at the same moment, from wholly out of sight
    hang(W, top, high, half, tall);
    if (one) { line = base + cap * 3; hide[0] = hide[1] = 14; }                                               // here it only comes out of the cloud, with a very small rise
    else sun[0] = (W / 2 + half * 0.725 - x) / u, sun[1] = (base - cap * 0.7 - sun[2] * u * 0.5 - y) / u;                    // the sun comes to rest on the letters
  };
  var corner = [0, 0], ease = 1, near = 1, still = [30, 1, 1];                                                      // ease: fewer dots on a slow machine; near: how far the reader has zoomed in; still: the moment last drawn
  var size = function () {
    var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    k = Math.min(Math.min(3, window.devicePixelRatio || 1), Math.max(1, Math.sqrt(5e6 / (r.width * r.height)))) * ease;
    w = Math.round(r.width * k); h = Math.round(r.height * k); cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); seatAll(r);
  };
  var seatAll = function (r) {
    var W = r.width, H = r.height, tall = W / H < 1.25;
    var u = tall ? Math.max(H / 1215, W / 1500) : Math.max(W / 2500, H / 1180), foot = tall ? 902 : 868;                       // CSS pixels to a point; the photograph's last row shown
    var x = W < 1960 * u ? Math.min(-40 * u, Math.max(W - 2000 * u, W * (tall ? 0.45 : 0.53) - 1081 * u)) : (W - 1960 * u) / 2 - 40 * u, y = H - foot * u;
    if (words && !tall) {                                                                                          // a little closer, and moved to the left: the dzong stands left of the middle, the valley opens to its right, and the faculty housing lies outside the picture (only the widest screens see the last of it)
      // Since 24 December 2026 the photograph is shown as it is and nothing is carried on past its edge: its right edge is the picture's, with sky enough left for the name. On the widest windows a little of it is still mirrored at the left; the trials (ib-first) do without.
      if (eve) { u = Math.max(W / (first ? 1954 : 2060), Math.min(W / 1580, (H - Math.max(124, H * (first ? 0.265 : 0.215))) / 679)); y = H - (first ? 843 : 850) * u; x = Math.min(-42 * u, W - 1998 * u); }
      else { u = Math.max(H / 985, W / 2500, Math.min(W / (SPAN - 442), H * 0.83 / 718)); y = H - foot * u; x = Math.min(-478 * u, W * 0.37 - 1081 * u); x = Math.max(x, W - side(W) - (SPAN + 36) * u); }
    }
    if (one) {                                                                                                      // the whole photograph: on wide screens its full width, on tall ones the campus and what lies about it; the ridge just low enough for the name, the dzong whole
      if (tall) { u = Math.max(Math.min(W / 800, H / 1290), H * 0.74 / 1110); y = Math.max(H - (96 + HIGH) * u, H * 0.30 - 167 * u); x = Math.max(W - 2000 * u, Math.min(-40 * u, W / 2 - 1047 * u));
        if (W < 600 && words) y = Math.max(H - (96 + HIGH) * u, Math.min(y, H - 34 - (NAME[1].top + NAME[1].tail) * W * 0.44 / NAME[1].w - 944 * u)); }      // on short telephones the land is lifted a little, so that the dzong's foot stays clear of the name and its cloud
      else { u = W / 1960; x = -40 * u; y = Math.max(H - 1040 * u, Math.max(66, Math.min(84, H * 0.085)) + Math.min(W * 0.47, 808, H * 0.95) * 0.082 - 167 * u); }
    }
    gl.uniform1f(U.E, one ? (H - y) / u - 850 : 0);                                                                // the low cloud lies in the picture's lower corners, wherever its foot is
    wide = SPAN * u; scale = u; gl.uniform3f(U.O, x, y, u); corner = [x, y]; gl.uniform2f(U.V, -x / u, W / u);
    sun = [(W * (W < 560 ? 0.912 : tall ? 0.86 : 0.79) - x) / u, tall ? 128 : 96, Math.max(8, Math.min(17, W * 0.0105)) / u];
    if (eve) {                                                                                                     // the sky's foot just below the lowest part of the ridge; over tall screens a narrower piece of it, about its brightest clouds
      var deep = y + 292 * u, px = Math.max(deep / 316, tall ? 0 : W / 1250), wd = W / px; gl.uniform4f(U.Z, (tall ? Math.max(0, 560 - wd / 2) : 0) / 1500, (322 - deep / px) / 322, 1 / px / 1500, 1 / px / 322);
    }
    if (words) letters(W, H, x, y, u, tall);
  };
  var frame = function (t, up, rise) {
    still = [t, up, rise];
    if (words) {
      var ease = rise * rise * (3 - 2 * rise), at = hide[0] * Math.pow(1 - ease, 1.7) + sunk;     // off gently, and gently to rest
      gl.uniform1f(U.G, ease); gl.uniform4f(U.F, at, cap * (W0 < 1300 ? 0.26 : 0.36) / scale, line, span); }
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, t); gl.uniform1f(U.K, k);
    gl.uniform3f(U.S, sun[0], sun[1] + 190 * Math.pow(1 - up, 3), sun[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  var sharp = false;
  var begin = function () {
    size(); frame(30, motion ? 0 : 1, motion ? 0 : 1); cv.classList.add('on'); if (!early || sharp) document.dispatchEvent(new Event('cover')); sharpen(); if (words) { sec.classList.remove('plain'); seat(); }
    if (!motion) { window.addEventListener('resize', function () { size(); frame(30, 1); }); return; }
    var start = performance.now(), last = 0, raf = 0, shown = true, was = 0, took = [];
    hold = function (on) { if (on && !held) held = performance.now(); if (!on && held) { start += performance.now() - held; held = 0; } };
    var tick = function (now) {
      raf = 0;
      var t = ((held || now) - start) / 1000;
      if (now - last > 31 || (words && t < 4) || sunk !== was) { last = now; was = sunk;                        // thirty times a second for the clouds; every time the screen is drawn while the letters move
        frame(30 + t, Math.min(1, Math.max(0, (t - (words ? 1.2 : 0.6)) / 11)), Math.min(1, Math.max(0, (t + 0.6) / 3.8)));
        if (t > 4.5 && took.length < 7) { var c0 = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); took.push(performance.now() - c0); if (took.length === 7 && took.slice(1).sort(function (a, b) { return a - b; })[3] > 22 && ease > 0.5) { ease *= 0.75; took = []; size(); frame.apply(null, still); } } }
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
    if (early || !eve || wide * k < 1900 || (navigator.connection && navigator.connection.saveData)) return;
    if (!window.createImageBitmap || !window.fetch || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3400) return;
    var large = wide * k > 3400 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4900 && cv.getAttribute('data-land-l');
    var way = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    fetch(large || cv.getAttribute('data-land')).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b, way); }).then(function (im) {      // unpacked once, away from the page's own work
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
    im.onload = function () { plate(i, im); then(); };
    im.src = cv.getAttribute(src);
  };
  var plate = function (i, im) {
      i = [0, 1, 3, 6][i]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (words && !i) { trace(im); gl.activeTexture(gl.TEXTURE0); }
      var kind = i ? gl.RGB : gl.RGBA;                                                                // the land is cut out along its skyline
      gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, im);
  };
  // Zoomed in with two fingers, the reader is shown that part of the photograph from its finest pieces (tools/dzong/sheets.py), at the
  // screen's own sharpness: the moment is held, the part in view drawn on a sheet laid over the cover, and all goes on when they zoom out.
  var held = 0, hold = function () {}, over = null, bits = {}, turn = 0, NX = 4, NY = 2;
  var piece = function (c, r) {
    var n = r + '' + c; if (bits[n]) return bits[n];
    return bits[n] = fetch(cv.getAttribute('data-near').replace('*', n)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); });
  };
  var ahead = function () {                                                                                     // the pieces in view are asked for while the fingers still move
    var v = window.visualViewport, left = 0, top = 0, e, c, q; for (e = cv.parentNode; e; e = e.offsetParent) { left += e.offsetLeft; top += e.offsetTop; }
    var vx = v.pageLeft - left, vy = v.pageTop - top, r = cv.getBoundingClientRect(); if (vy > r.height || vy + v.height < 0) return;
    for (q = 0; q < NY; q++) for (c = 0; c < NX; c++) { var a = corner[0] + (40 + SPAN * c / NX) * scale, b = corner[1] + (100 + HIGH * q / NY) * scale; if (a < vx + v.width && a + SPAN / NX * scale > vx && b < vy + v.height && b + HIGH / NY * scale > vy) piece(c, q); }
  };
  var look = function () {
    var v = window.visualViewport, r = cv.getBoundingClientRect(), z = v.scale, me = ++turn, left = 0, top = 0, e;
    for (e = cv.parentNode; e; e = e.offsetParent) { left += e.offsetLeft; top += e.offsetTop; }                // its place on the page itself: browsers do not agree on what a rectangle means while zoomed in
    var vx = v.pageLeft - left, vy = v.pageTop - top, x0 = Math.max(0, vx), y0 = Math.max(0, vy), x1 = Math.min(r.width, vx + v.width), y1 = Math.min(r.height, vy + v.height);
    if (z < 1.15 || x1 - x0 < 20 || y1 - y0 < 20) { near = 1; if (over) over.style.display = 'none'; hold(false); return; }
    if (still[2] < 1) { setTimeout(look, 600); return; }                                                       // not while the name is coming up
    near = z; hold(true);
    var o = { x: corner[0], y: corner[1] }, list = [], c, q, box = function (c, q) { return [o.x + (40 + SPAN * c / NX) * scale, o.y + (100 + HIGH * q / NY) * scale, SPAN / NX * scale, HIGH / NY * scale]; };
    for (q = 0; q < NY; q++) for (c = 0; c < NX; c++) { var b = box(c, q); if (b[0] < x1 && b[0] + b[2] > x0 && b[1] < y1 && b[1] + b[3] > y0) list.push([c, q, b]); }
    Promise.all(list.map(function (p) { return piece(p[0], p[1]); })).then(function (ims) {
      if (me !== turn) return;
      var dots = Math.min((window.devicePixelRatio || 1) * z, Math.sqrt(6e6 / ((x1 - x0) * (y1 - y0)))), cw = Math.round((x1 - x0) * dots), ch = Math.round((y1 - y0) * dots), k0 = k;
      if (!over) { over = document.createElement('canvas'); over.style.cssText = 'position:absolute;pointer-events:none'; cv.parentNode.insertBefore(over, cv.nextSibling); }
      cv.width = cw; cv.height = ch; gl.viewport(0, 0, cw, ch); k = Math.min(dots, 4000 / r.width); seatAll(r); w = cw; h = ch; k = dots; gl.uniform2f(U.I, x0, y0); gl.enable(gl.SCISSOR_TEST);
      gl.activeTexture(gl.TEXTURE7); var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
      gl.scissor(0, 0, cw, ch); frame.apply(null, still);
      list.forEach(function (p, i) {
        var b = p[2], a0 = Math.round((b[0] - x0) * dots), a1 = Math.round((b[0] + b[2] - x0) * dots), c0 = Math.round((b[1] - y0) * dots), c1 = Math.round((b[1] + b[3] - y0) * dots);
        gl.activeTexture(gl.TEXTURE7); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ims[i]);
        gl.uniform4f(U.J, p[0] / NX, p[1] / NY, 1 / NX, 1 / NY); gl.scissor(a0, ch - c1, a1 - a0, c1 - c0); frame.apply(null, still);
      });
      over.width = cw; over.height = ch; over.getContext('2d').drawImage(cv, 0, 0); over.style.cssText = 'position:absolute;pointer-events:none;left:' + x0 + 'px;top:' + y0 + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0) + 'px';
      gl.disable(gl.SCISSOR_TEST); gl.uniform4f(U.J, 0, 0, 0, 0); gl.uniform2f(U.I, 0, 0); gl.deleteTexture(tex); k = k0; size(); frame.apply(null, still);
    }).catch(function () {});
  };
  if (eve && cv.hasAttribute('data-near') && window.visualViewport && window.createImageBitmap && window.fetch && window.Promise) {
    var rest = 0, soon = function () { if (near === 1 && window.visualViewport.scale < 1.15) return; if (still[2] === 1) ahead(); clearTimeout(rest); rest = setTimeout(look, 160); };
    window.visualViewport.addEventListener('resize', soon); window.visualViewport.addEventListener('scroll', soon); window.addEventListener('scroll', soon, { passive: true });
  }
  // without the lines (assets/frame.js) the panel is looked after here: its sides close as the page is scrolled, and the name sinks
  if (words) {
    var seat = function () {
      var r = sec.getBoundingClientRect(), g = motion ? Math.min(1, Math.max(0, -r.top / (r.height * 0.42))) : 0, e = 1 - Math.pow(1 - g, 1.4), s = side(r.width) * (1 - e);
      panel.style.clipPath = full ? 'none' : 'inset(0 ' + s.toFixed(1) + 'px 0 ' + s.toFixed(1) + 'px round ' + (4 * (1 - e)).toFixed(1) + 'px)';
      sunk = motion && !one ? Math.max(0, -r.top) * 0.42 : 0;
      if (head && cap) {                                                                                     // the bar takes up the name once the letters have passed
        var gone = -r.top, pace = motion && !one ? 0.58 : 1, bar = head.offsetHeight;
        head.classList.toggle('quiet', document.body.classList.contains('hand') && gone < Math.max(40, (stands - bar) / pace));
      }
    };
    seat(); window.addEventListener('scroll', seat, { passive: true }); window.addEventListener('resize', seat);
  }
  size();
  // the ridge's own line, read from the edge of the picture (SKYLINE, coarser, if it cannot be read): 512 places along, in points from 80
  var trace = function (im) {
    var n = 512, line = new Float32Array(n), out = new Uint8Array(n), i, j;
    try {
      var c = document.createElement('canvas'), rows = Math.round(HIGH / 4); c.width = n; c.height = rows; var x = c.getContext('2d'); x.drawImage(im, 0, 0, n, rows); var d = x.getImageData(0, 0, n, rows).data;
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
  // The one photograph, in the size this screen needs, was asked for in the page's own head, before anything else (tools/build_pages.py): the cover opens with it.
  // Only where it is still on its way after a second and a half does the cover open with a small soft one, and the sharp one takes its place the moment it is here.
  if (early) {
    var way = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, others = 0, laid = 0, has = 0, begun = false;
    var ready = function () { if (begun || others < 3 || !laid) return; begun = true; begin(); };
    var picture = function (u) { return new Promise(function (yes, no) { var im = new Image(); im.onload = function () { yes(im); }; im.onerror = no; im.src = u; }); };
    var open = function (e) { return e.got.then(function (b) { return createImageBitmap(b, way); }).catch(function () { return picture(e.url); }).then(function (im) { if (Math.max(im.width, im.height) > gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw 0; return im; }); };
    var over_ = function (im) {                                                                                 // laid over the soft one a strip to a frame, and shown when it is whole
      var W = im.width, H = im.height, step = 256, tex = gl.createTexture(), hold = function (unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
      hold(7); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (d) { gl.texParameteri(gl.TEXTURE_2D, d[0], d[1]); });
      var lay = function (y) { if (y >= H) { hold(0); if (im.close) im.close(); if (!motion) frame(30, 1, 1); return; }
        createImageBitmap(im, 0, y, W, Math.min(step, H - y), way).then(function (s) { requestAnimationFrame(function () { hold(7); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, s); if (s.close) s.close(); lay(y + step); }); }, function () {}); };
      lay(0);
    };
    var take = function (e) { return open(e).then(function (im) { if (e.w <= has) return; has = e.w; sharp = true; if (!begun) { plate(0, im); if (im.close) im.close(); laid = 2; ready(); } else { over_(im); document.dispatchEvent(new Event('cover')); } }); };       // the photographs further down the page are fetched only after it
    ['data-air', 'data-clouds', 'data-sky'].forEach(function (src, i) { fetchPlate(i + 1, src, function () { others++; ready(); }); });
    var soft = picture(cv.getAttribute('data-first')), softly = function () { soft.then(function (im) { if (laid) return; plate(0, im); laid = 1; ready(); }); };
    take(early).catch(softly); setTimeout(softly, Math.max(0, 1500 - performance.now()));
    var wider = 0; window.addEventListener('resize', function () { clearTimeout(wider); wider = setTimeout(function () { if (window.coverPick()[0] > has) take(window.coverAsk()).catch(function () {}); }, 400); });      // the window is made larger: a larger picture
    return;
  }
  var need = [eve || wide * k < 1900 ? 'data-land-m' : 'data-land', 'data-air'].concat(['data-clouds']);
  need.concat(eve ? ['data-sky'] : []).forEach(function (src, i) { if (src === 'data-sky') i = 3;
    fetchPlate(i, src, function () { if (++sheets === (eve ? 4 : 3)) begin(); });
  });
})();
