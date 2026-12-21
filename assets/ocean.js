/* The home cover's ocean, painted: open sea at sunset in the manner of an acrylic painting, drawn live in the
   browser (WebGL) behind the lines of assets/frame.js. The sky is laid in soft bands, cream above, coral, and
   a muted rose at the horizon, round a small white sun in an orange glow. The sea is a few long swells whose
   lights and darks are set down in broad tones and broken by horizontal brush strokes, deep teal near, blue
   in the middle distance and pale at the horizon; the sun's path is a column of crisp white dabs. A faint
   the whole is printed as on cloth: two inks, sea blue and coral, in hard dots on one 45-degree screen over a woven ground,
   as in the printed sky of anthropic.com. The swells move slowly. Drawn at reduced size, up to thirty times a
   second and only while the cover is on screen; with reduced motion one still frame is drawn. Without WebGL
   the canvas stays empty and the panel's own colours show (assets/site.css, .ib-sky.ocean). */
(function () {
  var cv = document.querySelector('.ib-ocean');
  if (!cv) return;
  var gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return;
  var motion = document.documentElement.classList.contains('motion');

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision highp float;',
    'uniform vec2 R;uniform float T;uniform vec2 S;uniform float K;',   // K: canvas pixels to a CSS pixel   // size, time, sun (share across, height)
    'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=0.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,7.7);a*=0.5;}return s;}',
    // a few long swells, their crests running across the view, each pulling the next along its slope
    'vec3 sea(vec2 p,float t){',
    '  float h=0.,w=0.,a=1.,f=0.22;vec2 g=vec2(0.);',
    '  for(int i=0;i<9;i++){',
    '    float k=float(i),ang=-1.5708+sin(k*7.31)*0.38;',
    '    vec2 d=vec2(cos(ang),sin(ang));',
    '    float x=dot(d,p)*f+t*sqrt(f*9.8)*0.5+k*2.1;',
    '    float e=exp(sin(x)-1.);',
    '    h+=a*e;g+=a*f*e*cos(x)*d;w+=a;',
    '    p-=d*e*cos(x)*a*0.45;',
    '    f*=1.32;a*=0.7;',
    '  }',
    '  return vec3(h/w,g);',
    '}',
    // one ink's dots on a screen turned by a, a CSS pixels apart: the share of paper they cover
    'float screen(vec2 q,float ink,float a,float pitch){',
    '  vec2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*q/pitch;',
    '  float d=length(fract(r)-0.5);',
    '  float rad=0.74*sqrt(clamp(ink,0.,1.));',
    '  float aa=0.35/(pitch*K);',
    '  return smoothstep(rad+aa,rad-aa,d);',
    '}',
    'vec3 sky(vec3 d,vec3 sd){',
    '  float y=max(d.y,0.);',
    '  vec3 c=mix(vec3(0.84,0.56,0.55),vec3(0.97,0.60,0.46),smoothstep(0.,0.035,y));',
    '  c=mix(c,vec3(0.96,0.90,0.83),smoothstep(0.03,0.21,y));',
    '  float g=max(dot(d,sd),0.);',
    '  c=mix(c,vec3(1.,0.60,0.30),pow(g,90.)*0.85);',
    '  c=mix(c,vec3(1.,0.84,0.45),pow(g,700.)*0.9);',
    '  c=mix(c,vec3(1.,0.98,0.90),smoothstep(0.99988,0.99993,g));',
    '  return c;',
    '}',
    'void main(){',
    '  vec2 uv=(gl_FragCoord.xy-0.5*R)/R.y;',
    '  vec2 px=gl_FragCoord.xy*(900./R.y);',                 // about a CSS pixel on a laptop screen
    '  float asp=R.x/R.y;',
    '  vec3 d=normalize(vec3(uv.x,uv.y-0.20,1.25));',
    '  vec3 sd=normalize(vec3((S.x-0.5)*asp,S.y,1.25));',
    '  float stroke=fbm(vec2(uv.x*2.2,uv.y*60.));',            // long horizontal brush strokes
    '  vec3 col;',
    '  if(d.y>=0.){',
    '    col=sky(d,sd)*(1.+(fbm(vec2(uv.x*1.5,uv.y*38.))-0.5)*0.07);',
    '  }else{',
    '    float dist=2.0/-d.y;',
    '    vec3 s=sea(d.xz*dist*0.6,T);',
    '    float calm=1.-smoothstep(10.,60.,dist);',
    '    vec3 n=normalize(vec3(-s.y*1.4*calm,1.,-s.z*1.4*calm));',
    // faces tipped toward us catch the sky and are light; the backs of the swells are dark
    '    float l=clamp(0.5+dot(n,normalize(vec3(0.,0.35,-1.)))*2.2,0.,1.);',
    '    float tt=max(0.2-uv.y,0.),ps=1./(0.12+tt*2.6);',
    '    float br=vn(vec2(uv.x*5.*ps+T*0.04,uv.y*120.*ps))*0.6+vn(vec2(uv.x*13.*ps-T*0.05,uv.y*260.*ps))*0.4;',
    '    l=mix(l,floor(l*4.+0.5)/4.,0.4)+(stroke-0.5)*0.22+(br-0.5)*0.5;',
    '    vec3 base=mix(vec3(0.13,0.37,0.50),vec3(0.27,0.56,0.67),smoothstep(2.,18.,dist));',
    '    base=mix(base,vec3(0.46,0.62,0.70),smoothstep(14.,90.,dist));',
    '    col=base*(0.70+0.55*l);',
    '    col=mix(col,vec3(0.93,0.62,0.55),0.38*smoothstep(12.,120.,dist));',   // the sunset in the far water
    '    vec3 r=reflect(d,n);',
    '    float gs=max(dot(r,sd),0.);',
    '    col+=vec3(0.9,0.6,0.42)*pow(gs,25.)*0.22;',
    // the sun's path: a column below the sun, widening toward us, of short horizontal dabs that shimmer
    '    float t=max(0.2-uv.y,0.),sxs=(S.x-0.5)*asp,wd=0.02+0.30*t;',
    '    float colm=exp(-pow((uv.x-sxs)/wd,2.));',
    '    float sc=1./(0.12+t*2.6);',
    '    float ns=vn(vec2(uv.x*22.*sc+T*0.15,uv.y*330.*sc))*0.65+vn(vec2(uv.x*60.*sc-T*0.2,uv.y*700.*sc))*0.35;',
    '    float dab=smoothstep(0.62,0.74,ns*(0.35+0.75*colm)+pow(gs,30.)*0.25)*smoothstep(0.05,0.35,colm);',
    '    col=mix(col,vec3(1.,0.97,0.90),dab);',
    '  }',
    // printed on cloth in two inks, sea blue and coral, each in hard dots on its own screen, with bare cloth
    // for the sun and the glitter; the dots' edges are ragged and stray specks lie in the light parts
    '  vec2 q=gl_FragCoord.xy/K;',
    '  vec3 paper=vec3(0.925,0.905,0.86);',
    '  float lum=dot(col,vec3(0.3,0.55,0.15));',
    '  float warm=clamp((col.r-col.b)*1.5,0.,1.);',
    '  float bI=clamp((1.-lum/0.86)*1.7-0.12,0.,1.)*(1.-smoothstep(0.25,0.6,warm));',
    '  float cI=clamp((0.93-lum)*2.3,0.,0.9)*smoothstep(0.04,0.3,warm)+clamp((0.30-lum)*1.4,0.,0.35);',
    '  float rag=(vn(q*0.45)-0.5)*0.16;',
    // both inks on the same 45-degree screen, the coral half a dot over: a screen at any other angle makes the
    // straight lines above it seem to lean
    '  float b=screen(q,bI+rag,0.7854,3.0),c=screen(q+vec2(1.06,0.),cI+rag,0.7854,3.0);',
    '  float sp=step(0.992,h21(floor(q/1.4)))*step(0.08,bI)*(1.-step(0.7,bI))*(1.-step(0.2,cI));',
    '  b=max(b,sp);',
    '  vec3 blue=vec3(0.16,0.47,0.70),coral=vec3(0.95,0.50,0.36);',
    '  vec3 o=paper*mix(vec3(1.),blue/0.93,b)*mix(vec3(1.),coral/0.93,c);',
    '  float weave=sin(q.x*2.42)*sin(q.y*2.42);',
    '  float slub=vn(vec2(q.x*0.05,q.y*0.9))*0.6+vn(vec2(q.x*0.9,q.y*0.045))*0.4;',
    '  o*=0.965+weave*0.018+slub*0.045;',
    '  o+=(h21(q)-0.5)*0.025;',
    '  col=o;',
    '  gl_FragColor=vec4(clamp(col,0.,1.),1.);',
    '}'
  ].join('\n');

  var shader = function (type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  var v = shader(gl.VERTEX_SHADER, vs), f = shader(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return;
  var prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, 'R'), uT = gl.getUniformLocation(prog, 'T'), uS = gl.getUniformLocation(prog, 'S'), uK = gl.getUniformLocation(prog, 'K');

  var w = 0, h = 0, kk = 1, sun = [0.8, 0.05];
  var size = function () {
    var r = cv.getBoundingClientRect();
    // one canvas pixel to a CSS pixel at least, so the print's dots stay crisp; more on small sharp screens
    var k = Math.min(Math.min(2, window.devicePixelRatio || 1), Math.max(1, Math.sqrt(2.5e6 / Math.max(1, r.width * r.height))));
    kk = k; w = Math.max(2, Math.round(r.width * k)); h = Math.max(2, Math.round(r.height * k));
    cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
    // the sun to the right of the card on wide screens, above it (clear of the grid's middle line) on tall ones
    sun = r.width / r.height > 1 ? [0.80, 0.05] : [0.555, 0.13];
  };
  var frame = function (t) {
    gl.uniform2f(uR, w, h); gl.uniform1f(uT, t); gl.uniform2f(uS, sun[0], sun[1]); gl.uniform1f(uK, kk);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  size();
  var start = performance.now(), last = 0, raf = 0, shown = true, SLOW = 0.4;
  if (!motion) {
    frame(20);
    window.addEventListener('resize', function () { size(); frame(20); });
    return;
  }
  var tick = function (now) {
    raf = 0;
    if (now - last > 31) { last = now; frame(20 + (now - start) / 1000 * SLOW); }
    if (shown) raf = requestAnimationFrame(tick);
  };
  window.addEventListener('resize', function () { size(); });
  new IntersectionObserver(function (e) {
    shown = e[e.length - 1].isIntersecting;
    if (shown && !raf) raf = requestAnimationFrame(tick);
    if (!shown && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(cv);
  raf = requestAnimationFrame(tick);
})();
