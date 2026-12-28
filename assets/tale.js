/* The Pangbisa story (pangbisa.html) and the way into it at the foot of Campus life. Real photographs of Pangbisa and Paro
   (tools/pangbisa/film), given back their weather: cloud flows along the valley while every ridge and tree stays still, stars tremble, rain falls, a night lake mirrors the
   Milky Way and draws back as the page is scrolled, light passes over a bronze cymbal. One drawing surface serves every scene, up to
   thirty times a second and only while on screen. Without WebGL, or with reduced motion, the still picture beneath each canvas shows. */
(function () {
  var stages = [].slice.call(document.querySelectorAll('.tl-stage')), root = document.documentElement;
  if (!stages.length) return;
  var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var ease = function (a, b, v) { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  var items = stages.map(function (el) {
    var cv = el.querySelector('canvas');
    return { el: el, sec: el.closest('.tl-scene') || el, cv: cv, words: el.closest('.tl-scene') ? el.querySelector('.tl-say') : null, name: cv.dataset.scene, seat: +(el.dataset.seat || 0.5), p: 0, W: 0, H: 0, sheets: null, near: false, seen: false };
  });
  var fit = function (s) {                                                                                 // how the picture covers its frame: scale and corner, in CSS pixels
    s.tall = s.W / s.H < 0.95; var iw = s.tall ? 1200 : 2400, ih = s.tall ? 2000 : 1350, k = Math.max(s.W / iw, s.H / ih); s.k = k; s.iw = iw; s.ih = ih; s.x = (s.W - iw * k) * 0.5; s.y = (s.H - ih * k) * s.seat;
  };
  var place = function () {
    var vh = window.innerHeight;
    items.forEach(function (s) {
      var r = s.sec.getBoundingClientRect(); s.W = s.el.clientWidth; s.H = s.el.clientHeight; if (!s.W) return; fit(s);
      var run = r.height - s.H; s.p = run > 40 ? clamp(-r.top / run) : clamp((vh - r.top) / (vh + r.height));
      if (s.words && run > 40 && motion) { var a = ease(0.62, 0.10, r.top / vh); s.words.style.opacity = a.toFixed(3); s.words.style.transform = 'translate3d(0,' + ((1 - a) * 22).toFixed(1) + 'px,0)'; }
    });
  };
  var due = false, later = function () { if (!due) { due = true; requestAnimationFrame(function () { due = false; place(); }); } };
  window.addEventListener('scroll', later, { passive: true }); window.addEventListener('resize', later); place(); root.classList.add('tl-on');
  document.querySelectorAll('.tl-r').forEach(function (b) {
    if (!motion || !('IntersectionObserver' in window)) { b.classList.add('in'); return; }
    new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { b.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' }).observe(b);
  });
  if (!motion || !('IntersectionObserver' in window)) return;

  /* ---- light and weather. Every scene has its own small program over the same beginnings */
  var desk = document.createElement('canvas'), gl = desk.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return;
  var HEAD = [
    'precision highp float;uniform vec2 R;uniform float T,K,P,L,Q;uniform vec4 B;uniform sampler2D A,M,C,E,D,N,Z,J;',               // P: how far the page has been scrolled through the scene; L: 1 on a tall screen; B: the picture's corner and size in CSS pixels
    '#define st smoothstep\n',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}',
    'vec3 pic(vec2 u){return texture2D(A,clamp(u,.001,.999)).rgb;}float Y(vec3 c){return dot(c,vec3(.3,.55,.15));}',
    'vec3 sat(vec3 c,float k){return mix(vec3(Y(c)),c,k);}',
    // cloud that flows: the photograph is carried along the wind, and handed from one copy to the next before it can stretch
    'vec3 flow(vec2 u,vec2 d,float s,float m){float a=fract(T*s),b=fract(a+.5);d*=1.+.8*(fbm(u*vec2(5.,9.))-.5);vec2 p=u-d*(a-.5)*m,q=u-d*(b-.5)*m;vec3 o=pic(u),x=mix(o,pic(p),st(.2,.8,max(texture2D(M,p).r,texture2D(M,p).g))),y=mix(o,pic(q),st(.2,.8,max(texture2D(M,q).r,texture2D(M,q).g)));return mix(x,y,abs(1.-2.*a));}',
    'vec4 man(vec2 u,vec2 at,float h){vec2 s=(u-at)*vec2(B.z/B.w,1.)/h;s=vec2(s.x+.5,s.y+.95);vec4 c=texture2D(C,clamp(s,.012,.988));return s.x<.01||s.x>.99||s.y<.01||s.y>.99?vec4(0.):c;}',    // h: the height of two metres
    'void end(vec3 c,vec2 q){vec2 v=q*K/R-.5;c*=1.-.62*dot(v,v);c+=(h21(q*K+fract(T)*61.)-.5)*(.012+.014*(1.-Y(c)));gl_FragColor=vec4(clamp(c,0.,1.),1.);}'
  ].join('\n');
  var MAIN = 'void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,u=(q-B.xy)/B.zw,s=vec2(B.z/B.w,1.);', FILM = {
    /* sunrise. He stands above a valley filled to the brim with cloud. Only the cloud and the high sky move, and less and less toward every ridge */
    dawn: ['vec3 m=texture2D(M,u).rgb;vec2 sun=L>.5?vec2(.499,.385):vec2(.490,.411);float d=length((u-sun)*s);',
      'vec3 o=pic(u),c=mix(o,flow(u,vec2(.030,.004),.034,1.),m.r);c=mix(c,flow(u,vec2(.016,-.002),.018,1.),m.g*(1.-m.r));',
      'float veil=fbm(vec2(u.x*4.-T*.026,u.y*19.+T*.005)*vec2(L>.5?.5:1.,L>.5?1.5:1.));c*=1.+m.r*.42*(veil-.5);',
      'c=pow(c,vec3(1.62,1.66,1.52));float up=st(sun.y+.06,-.02,u.y)*(1.-m.b);c*=mix(vec3(.98,.92,.94),vec3(.25,.30,.50),pow(up,.72));c*=1.-.30*m.b*(1.-exp(-d*3.));c=sat(c,1.10);',
      'c+=vec3(1.,.56,.24)*(.20*exp(-d*4.6)+.34*exp(-d*22.))*(.92+.08*sin(T*.5))*(1.-.8*m.b);c*=1.-.50*st(.86,1.02,u.y);end(c,q);}'],
    /* the lake at night. At first a true mirror of the sky, he quiet beside it, the gold only a gleam far down. As the page is scrolled he raises his head and opens his mouth; then the water comes to him, and sinks
       down its own shores (every point of the bed knows how low it lies, so the edge of the water falls exactly where it would), and uncovers the pillar from its top to its foot. When the lake is gone he closes
       his mouth on it; only then do the men walk in over the dry bed. The pillar is whole until they reach it; they cut from both sides, deeper and deeper, and when they have gone too far his hand goes up */
    lake: ['float CU=0.;vec4 ft(vec2 q,float i){return i<.5?texture2D(N,vec2(q.x/3.,q.y)):texture2D(N,vec2((q.x+1.+floor((i-1.)/3.+.01))/3.,(q.y*1024.-717.+340.*mod(i-1.,3.))/1024.));}',      // the pillar whole, and its foot as the axes go deeper
      'vec4 pil(vec2 u,vec2 b,float ph){vec2 a=vec2((u.x-b.x)*B.z/B.w/(ph*.26596)+.5,(u.y-b.y)/(ph*1.0638)+.97);a.y=clamp(a.y,-1.,2.);vec2 q=clamp(a,.008,.996);float k=CU*6.,i=min(floor(k),5.),b1=st(.35,.65,k-i);vec4 c=ft(q,0.);if(CU>0.&&q.y>.704){vec4 m=ft(q,i),n=ft(q,i+1.);float al=mix(m.a,n.a,b1);c=vec4((m.rgb*m.a*(1.-b1)+n.rgb*n.a*b1)/max(al,.001),al);}return c*st(.0,.03,a.x)*st(1.,.97,a.x)*step(.004,a.y)*step(a.y,.985);}',
      'vec3 bed(vec2 u,float k){return texture2D(D,vec2(clamp(u.x,.001,.999),clamp((u.y-.5),.0008,.4992)+k*.5)).rgb;}',
      'vec4 lx(vec2 p){vec4 c=texture2D(C,p/vec2(2560.,3472.));return vec4(c.rgb*c.a,c.a);}',
      'vec4 lam(vec2 z,float i,float g){float X=clamp((z.x-.2591)*440.,1.,319.),y=(z.y-.05)*880.;return lx(y<556.?vec2(X+320.*i,max(y,1.)+(g>1.5?2560.:560.*g)):vec2(X+320.*(g+1.),min(y-552.,247.)+2560.))*step(.262,z.x)*step(z.x,.984)*step(.052,z.y)*step(z.y,.9585);}',
      'vec4 robe(vec2 z,float i){vec2 p=vec2((z.x-.2591)*440.-80.,(z.y-.2)*880.);return lx(vec2(clamp(p.x,1.,141.)+142.*mod(i,18.),clamp(p.y,1.,359.)+1120.+360.*floor(i/18.+.01)));}',      // the strip of his robe that moves as the arm goes up
      'vec4 arm(vec2 z,float i,float a){vec2 v=vec2(z.x-.5496,(z.y-.39)*2.);float k=cos(a),n=sin(a),m=-1.3+.10217*i;v=vec2(v.x*k-v.y*n,v.y*k+v.x*n);vec2 o=floor(vec2(.5496*440.+110.*cos(m),.39*880.-110.*sin(m))+.5),p=vec2(.5496,.39)*vec2(440.,880.)+v*440.-o+88.;return lx(clamp(p,1.,175.)+vec2(176.*mod(i,14.),3120.+176.*floor(i/14.+.01)))*step(1.,min(min(p.x,p.y),min(176.-p.x,176.-p.y)));}',      // the bare arm alone, turned by a about the elbow
      'vec2 arc(vec2 a,vec2 b,vec2 c,vec2 d,float t){float s=1.-t;return s*s*s*a+3.*s*s*t*b+3.*s*t*t*c+t*t*t*d;}',
      MAIN, 'bool tl=L>.5;float f=tl?.62:1.,hi=tl?.47:.455,hz=tl?.505:.50,zp=tl?32.:40.,ph=tl?.199:.2585;vec2 pb=tl?vec2(.68,.7533):vec2(.64,.8205),at=tl?vec2(.270,.7785):vec2(.225,.905);float h=tl?.380:.555;',
      'float dr=st(.15,.59,P),lv=4.15+10.56*mix(dr,clamp((P-.15)/.44,0.,1.),.45),pull=st(.10,.15,P)*st(.64,.58,P),yw=hi+f*lv/zp,ex=clamp((yw-pb.y+ph)/ph,0.,1.),go=pow(ex,.6);vec3 gold=vec3(1.,.62,.20),c;',
      'float zs=zp*.90;vec2 S=vec2(tl?.50:.455,hi+f*lv/zs),Mo=at+vec2(.0540*h/s.x,-.813*h);CU=clamp((P-.835)/.150,0.,1.);',      // where the stream leaves the water; his mouth
      'c=pic(vec2(u.x,min(u.y,hz-.002)));c*=1.+texture2D(M,u).b*1.2*(vn(q*.19+vec2(T*.8,-T*.6))-.40)*st(hz,hz-.05,u.y);float dryland=0.;',
      'if(u.y>hz-.002){vec2 tv=vec2(clamp(u.x,.001,.999),clamp((u.y-.5)*2.,.002,.998));float e=texture2D(Z,tv).r,low=4.+11.2*e,near=u.y-hi;dryland=st(.02,.006,e)*st(hz+.03,hz+.06,u.y);',
      // the ground, wet where the water has just left it
      '  float a=bed(u,0.).r,b=bed(u,1.).r;float wet=exp(-max(0.,lv-low)/1.1)*(1.-dryland);vec3 g=a*a*vec3(.275,.375,.560)*(1.-.45*wet)*mix(1.,.62,dryland)+b*b/(1.+.55*b*b)*gold*1.75*go*(1.+.5*wet);',
      // the water, a level sheet in metres: small slow waves, and rings drawn in toward the stream
      '  float zw=f*lv/max(near,.004);vec2 w=vec2((u.x-.5)*s.x/f*zw,zw),ws=vec2((S.x-.5)*s.x/f*zs,zs);float ds=length((w-ws)*vec2(1.,.8)),fa=st(95.,14.,zw);',
      '  vec2 rp=(vec2(vn(w*vec2(.55,.8)+vec2(T*.10,T*.32)),vn(w*vec2(.5,.9)+vec2(9.-T*.09,T*.26)))-.5)+.45*(vec2(vn(w*vec2(1.7,2.3)+T*.5),vn(w*vec2(1.7,2.3)-T*.42+7.))-.5);float ring=sin(ds*2.1+T*4.6+2.*vn(w*.5))*exp(-ds*.13)*pull;rp*=(.45+.9*pull*exp(-ds*.05))*fa;rp.y+=.42*ring*fa;rp*=vec2(.0016,.0105);',
      '  float yr=2.*hi-u.y+2.*(hz-hi)*exp(-(u.y-hz)*11.);vec2 r=vec2(u.x+rp.x,abs(yr+rp.y)+.003);vec3 m0=pic(r),m1=pic(r+vec2(0.,.0019)),m2=pic(r-vec2(0.,.0019)),m3=pic(r+vec2(0.,.0040)),m4=pic(r-vec2(0.,.0040));vec3 ref=mix((m0+m1+m2+m3+m4)*.2,max(m0,max(m1,m2)*.66),.62)*vec3(.88,.95,1.04)*mix(1.,.80,st(hz,1.,u.y));',      // every star of the sky, each drawn out a little by the water
      '  float deep=max(0.,low-lv);vec3 wa=ref*mix(.98,.80,st(.03,.5,near))+g*exp(-deep*1.1)*.55*st(0.,.4,near);',
      '  float dn=clamp((u.y-yw)/max(pb.y-yw,.01),0.,1.)*(14.62-lv);vec4 sk=pil(u+rp*vec2(3.6,1.4),pb,ph);wa+=sk.rgb*vec3(1.,.80,.50)*sk.a*exp(-dn*.42)*.62*st(-.002,.012,u.y-yw)*(1.-.6*ex);',      // the gold, seen down through the water
      '  float ab=max(0.,u.y-yw);vec4 k0=pil(vec2(u.x+rp.x*6.,2.*yw-u.y+rp.y*1.6),pb,ph),k1=pil(vec2(u.x-rp.x*4.5,2.*yw-u.y+rp.y*1.6+.008),pb,ph);wa=mix(wa,(k0.rgb*k0.a+k1.rgb*k1.a)/max(.001,k0.a+k1.a)*.82,.42*(k0.a+k1.a)*st(-.002,.002,u.y-yw)*st(.0,.05,ex));wa+=gold*go*.34*exp(-pow((u.x+rp.x*9.-pb.x)*s.x/(.040+ab*.22),2.))*exp(-ab*4.5)*(.7+.6*vn(w*vec2(1.2,2.6)+T*.6))*st(-.02,.01,u.y-yw);',
      '  wa+=vec3(.34,.46,.64)*.20*max(0.,ring)*exp(-ds*.16)*fa;',
      '  float ed=low-lv+.10*(vn(w*vec2(2.2,3.))-.5),wt=st(-.03,.05,ed)*(1.-dryland);vec3 fo=pic(vec2(u.x,hz-.006));c=mix(c,mix(mix(fo*.8,g,st(hz,hz+.034+.020*vn(vec2(u.x*34.,1.)),u.y)),wa,wt),st(hz-.001,hz+.004,u.y));c+=vec3(.42,.55,.74)*.085*exp(-pow((ed-.03)/.075,2.))*(1.-dryland)*st(hz+.004,hz+.03,u.y)*(.35+.65*pull);}',
      'float mi=fbm(vec2(u.x*4.*(tl?.6:1.)-T*.024,(u.y-hz)*24.-T*.02)+fbm(vec2(u.x*3.+T*.016,(u.y-hz)*9.)));c+=vec3(.30,.41,.58)*.20*st(.44,.82,mi)*exp(-pow((u.y-hz-.012)/.030,2.))*(1.-.6*dr);',
      // the pillar above the water, and its light on the air
      'vec4 pc=pil(u,pb,ph);float ov=st(yw+.0030,yw-.0005,u.y)*st(pb.y+.003,pb.y-.006,u.y+.004*vn(q*.3));c=mix(c,pc.rgb*mix(.92,1.10,vn(u*vec2(30.,22.)+T*.25)),pc.a*ov*(1.-dryland)*st(.0,.03,ex));',
      'vec2 e=(u-pb)*vec2(s.x,1.);float pm=1.-.30*pc.a*ov;float dg=length(vec2(e.x,max(0.,max(u.y-min(yw,pb.y),pb.y-ph-u.y))));c+=gold*go*pm*(.26*exp(-dg*17.)+.085*exp(-dg*4.2))*(.95+.05*sin(T*1.3))*(1.-.7*dryland);',
      // the men, once there is ground to stand on: two on either side, taking turns, each where the blade of his axe meets the cut; they step in as it deepens
      'if(P>.66){for(int i=0;i<4;i++){float fi=float(i),k=mod(fi,2.),sd=i<2?-1.:1.,mt=f/zp,sz=1.+.04*sin(fi*5.),mh=mt*2.05*sz,to=sd*mt*(mix(1.16,.74,CU)+1.02*sz+(k>.5?-.06:.30)),oy=k>.5?.0045:-.0035,wk=clamp((P-.665-.013*(i<2?fi:4.-k))/.125,0.,1.),go2=(tl?.34:.76)*(1.-wk);',
      '  float ox=to+go2,wl=step(.0001,go2),fs=wl>.5?-1.:-sd,near=exp(-abs(ox)*5.);vec2 d=e-vec2(ox,oy);float sq=length(d*vec2(1.,4.5))/mh;c*=1.-.50*exp(-sq*sq*16.);float sx=sign(ox)*d.x;c*=1.-.50*near*go*st(-.004,.012,sx)*exp(-max(0.,sx)*11.)*exp(-pow((d.y-.10*max(0.,sx))/(.0035+.05*max(0.,sx)),2.));',      // each with his shadow, thrown away from the gold
      '  vec2 b=vec2(d.x*fs/mh+.45,d.y/mh+.94);float hit=fract(T*.62+k*.5+(i<2?0.:.27)),po=wl>.5?floor(mod(go2/(mh*.170)+fi*1.3,4.)):hit<.40?4.:hit<.47?5.:hit<.74?6.:7.;vec3 m=texture2D(E,vec2((clamp(b.x,.01,.99)+po)/8.,clamp(b.y,.01,.99))).rgb;m.r*=step(.01,b.x)*step(b.x,.99)*step(.01,b.y)*step(b.y,.99);vec3 cl=mix(vec3(1.,.72,.55),vec3(.74,.80,1.),fract(fi*.37));c=mix(c,m.g*m.g*vec3(.17,.21,.31)*cl+m.b*m.b*gold*cl*(.42+.85*near)*(ox*-fs>0.?1.:.30),m.r);}',
      '  float me=st(.83,.86,P);for(int i=0;i<12;i++){float fi=float(i),tt=T*.42+h21(vec2(fi,3.)),t=fract(tt),v=h21(vec2(fi,floor(tt)));vec2 b=vec2((v-.5)*.13*t+(v>.5?1.:-1.)*mix(.105,.060,CU)*ph,-ph*(.095+.02*fract(v*7.))-.045*t*(1.-1.9*t));c+=gold*1.5*me*(1.-t)*exp(-pow(length(e-b)/.0011,2.));}}',
      // the lake on its way to his mouth: a rope of water, broad where it leaves the lake, narrow at his lips
      'float up=st(.11,.18,P)*1.04,off=st(.575,.645,P)*1.06;if(up>0.&&off<1.05){vec2 a=S*vec2(s.x,1.),d=Mo*vec2(s.x,1.),b=a+vec2(.012+.02*sin(T*.5),-(a.y-d.y)*.62-.085),k=d+vec2(tl?.085:.150,tl?-.030:-.052),x=u*vec2(s.x,1.);float bd=9.,bt=0.,sg=0.;vec2 o=a;for(int i=1;i<=22;i++){float t1=float(i)/22.;t1=t1*t1*(1.6-.6*t1);vec2 n=arc(a,b,k,d,t1),ba=n-o,pa=x-o;float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.),dd=length(pa-ba*hh);if(dd<bd){bd=dd;float t0=float(i-1)/22.;t0=t0*t0*(1.6-.6*t0);bt=mix(t0,t1,hh);sg=sign(ba.x*pa.y-ba.y*pa.x);}o=n;}',
      '  float sc=tl?.62:1.,wd=sc*(mix(.0370,.0048,pow(bt,.50))+.030*exp(-bt*11.));float n1=fbm(vec2(bt*13.-T*2.6,sg*bd/wd*.9+3.)),n2=vn(vec2(bt*34.-T*5.2,sg*bd/wd*1.6));wd*=.74+.62*n1;float v=sg*bd/wd,av=abs(v),on=st(up,up-.05,bt)*st(off-.06,off,bt)*(1.-dryland*st(.30,.10,bt))*st(.012,.115,bt+.05*(n2-.5));',
      '  float th=st(1.06,.80,av),tw=v*2.4+3.2*n1+sin(bt*16.-T*3.4)*1.3,sr=pow(.5+.5*sin(tw*2.6),3.),rm=st(.45,.98,av)*st(1.1,.98,av);vec3 bk=pic(clamp(vec2(u.x+v*.018+(n1-.5)*.03,min(u.y,hz)-.10*(1.-av)-.05),.003,.997));vec3 wc=bk*1.05+vec3(.40,.55,.78)*(.050+.36*sr*n2+.24*rm+.20*pow(n2,4.))+gold*go*(.10+.50*sr*n1+.30*rm)*st(1.2,-.6,v)*(.35+.65*exp(-abs(u.x-pb.x)*s.x*1.6));',
      '  c+=vec3(.36,.50,.72)*.075*on*exp(-max(0.,av-.7)*1.05)*(.5+n1);c=mix(c,wc,th*on*.90);',
      '  vec2 y=(x-a)*vec2(1.,3.6)/(sc*.074);float yl=length(y),yn=fbm(vec2(atan(y.y,y.x)*2.2,yl*3.2-T*-2.4))*fbm(y*3.+T*.4),yo=st(.10,.35,up)*st(.10,.0,off)*(1.-dryland);c+=(vec3(.42,.56,.78)*1.5+gold*go*.35)*yo*yn*exp(-yl*yl*1.25)*(.55+.9*st(1.,.2,yl));',
      '  for(int i=0;i<9;i++){float fi=float(i),tt=T*(.30+.2*h21(vec2(fi,1.)))+h21(vec2(fi,8.)),t=fract(tt),vv=h21(vec2(fi,floor(tt)));if(t<up&&t>off){vec2 n=arc(a,b,k,d,t)+vec2(vv-.5,h21(vec2(vv*9.,fi))-.5)*sc*.085*(1.-t);c+=vec3(.62,.76,.96)*.75*exp(-pow(length(x-n)/(.0013*sc+.0004),2.))*st(0.,.1,t);}}}',
      // he stands on the ledge, the wind of it in his robe
      'float hw=h*.5/s.x;vec2 z=vec2((u.x-at.x)/hw+.5,(u.y-at.y)/h+.95);c*=1.-.70*exp(-pow(length((u-at-vec2(.004,.004))*s*vec2(1.,5.5))/(h*.17),2.));z.x+=.010*sin(T*1.5+z.y*9.)*st(.45,.80,z.y)*st(.955,.86,z.y);float fr=4.*st(.02,.105,P)+2.*clamp((P-.18)/.38,0.,1.)+st(.635,.68,P)+23.*st(.89,.975,P);fr-=(.5-.5*cos(T*2.4))*3.4*st(.97,.995,P);float i0=floor(clamp(fr,0.,29.999)),bl=clamp(fr-i0,0.,1.);if(fr<7.){bl=st(.2,.8,bl);vec4 n=mix(lam(z,i0,0.),lam(z,i0+1.,0.),bl),y=mix(lam(z,i0,1.),lam(z,i0+1.,1.),bl);c=c*(1.-n.a)+n.rgb*vec3(.60,.66,.80)+y.rgb*y.rgb*go*.80;}else{float j=i0-7.,k=clamp((fr-7.)*3.,0.,69.),q=floor(k),w=st(.2,.216,z.y)*st(.609,.590,z.y)*st(.446,.476,z.x)*step(z.x,.762);vec4 n=lam(z,0.,2.);if(w>0.)n=mix(n,mix(robe(z,q),robe(z,min(q+1.,69.)),k-q),w);c=c*(1.-n.a)+n.rgb;n=mix(arm(z,j,.10217*bl),arm(z,j+1.,-.10217*(1.-bl)),st(.2,.8,bl));c=c*(1.-n.a)+n.rgb;}',
      'end(c,q);}'],
    /* the high country from the air, by the moon: where each treasure falls a lake opens in its shape, one after another as the page is scrolled, and two birds pass over */
    flight: ['vec4 fly(vec2 q,vec2 at,float an,float sz,float side,float beat){vec2 d=(q-at)/sz;float c=cos(an),s=sin(an);d=vec2(d.x*c+d.y*s,-d.x*s+d.y*c);d.y/=beat;d+=.5;vec4 b=texture2D(C,vec2((clamp(d.x,.012,.988)+side)*.5,clamp(d.y,.012,.988)));return d.x<.01||d.x>.99||d.y<.01||d.y>.99?vec4(0.):b;}',
      'vec2 way(float t,float tl){return mix(vec2(.02+.92*t,.70-.36*t+.10*sin(t*3.1)),vec2(.04+.90*t,.56-.20*t+.05*sin(t*3.1)),tl);}',
      'void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,u=(q-B.xy)/B.zw,s=vec2(B.z/B.w,1.);bool t=L>.5;vec2 moon=t?vec2(.66,.108):vec2(.690,.090);float hz=t?.125:.150;',
      'vec3 m=texture2D(M,u).rgb,c=pic(u);c=pow(c,vec3(1.34,1.26,1.17))*vec3(.86,.96,1.08)*1.06;float d=length((u-moon)*s),sky=st(.35,.8,m.b);',
      'vec3 sk=mix(vec3(.014,.026,.062),vec3(.150,.215,.340),st(0.,hz*1.5,u.y));vec2 sg=floor(q/3.4),sp=(sg+vec2(h21(sg),h21(sg+9.)))*3.4;sk+=vec3(.80,.88,1.)*step(.985,h21(sg+3.))*exp(-pow(length(q-sp)/.8,2.))*.85*st(hz*1.2,0.,u.y)*(.6+.4*sin(T*1.2+h21(sg)*40.));',
      'float disc=st(.0215,.0190,d);vec2 mp=(u-moon)*s/.0203;float mz=sqrt(max(0.,1.-dot(mp,mp)));sk=mix(sk,vec3(1.,.97,.89)*(.62+.40*mz)*(1.-.20*st(.36,.72,fbm(mp*1.3+vec2(3.4,1.2)))),disc);c=mix(c,sk,sky);c+=vec3(.55,.68,.90)*(.34*exp(-d*9.)+.16*exp(-d*2.6))*(1.-disc);',
      // the lakes: water rises from the deepest place out to its shore, and holds the sky
      'float id=floor(m.g*255./40.+.5),go=st(.02+.135*(id-1.),.24+.135*(id-1.),P),lv=1.-go,ed=m.r-lv*1.02;if(m.r>.012&&id>.5&&id<5.5&&u.y>hz){float w=st(0.,.030,ed)*step(.001,go);float dp=u.y-hz,z=1./(dp+.05);vec2 rp=vec2((u.x-.5)*s.x*z*46.,z*64.);vec2 rip=vec2(vn(rp*vec2(1.,2.)+vec2(T*.5,T*.9)),vn(rp*vec2(1.3,2.2)-vec2(T*.6,T*.7)+7.))-.5;',
      '  float fr=st(.95,.0,dp);vec3 wt=mix(vec3(.150,.230,.360),vec3(.440,.580,.760),fr*.9+.06);wt*=.84+.30*fbm(vec2(u.x*5.,u.y*13.)+rip*.35-T*.010);float gx=(u.x-moon.x)*s.x+rip.x*.05;float gs=st(-.12,.42,rip.y+.5*rip.x);wt+=vec3(.95,.97,.92)*(.62*exp(-pow(gx/(.060+.16*dp),2.))*(.25+1.05*gs*gs));wt+=vec3(.75,.86,1.)*.20*exp(-abs(gx)*1.6)*(.7+.6*gs);wt*=.80+.20*st(0.,.35,m.r);',
      '  c=mix(c,wt,w);c+=vec3(.70,.84,1.)*.55*exp(-pow((ed-.020)/.022,2.))*step(.001,go)*(.35+.65*st(1.,.6,go));}',
      // cloud: a real bank among the far peaks, and thin veils beneath the birds, with their shadow on the snow
      'vec2 k=vec2((u.x*s.x-T*.0022)/(t?1.5:2.4),(u.y-hz+.012)/(t?.052:.085));if(k.y>0.&&k.y<1.){vec3 b=texture2D(E,vec2(fract(k.x),k.y)).rgb;float g=st(.40,.66,fbm(vec2(u.x*s.x*3.2-T*.006,3.)));c=mix(c,mix(vec3(.10,.15,.24),vec3(.52,.63,.80),b.r)*(.75+.7*exp(-d*3.)),b.g*g*.80*st(1.,.45,k.y));}',
      'for(int i=0;i<2;i++){float f=float(i);vec2 v=vec2(u.x*s.x*(1.5-.4*f)-T*(.010+.006*f)+f*5.,u.y*(4.2-1.2*f)+f*3.);float a=st(.54,.86,fbm(v+1.1*fbm(v*1.7+T*.006)))*st(hz+.06,hz+.24,u.y)*(.34+.16*f);c*=1.-.35*a;c=mix(c,vec3(.36,.46,.62),a*.62);}',
      // the birds. Their way is one curve in time as well as in scroll, so they never stop or start
      'float bp=P*.34+.020*sin(T*.42),hp=P*.47+.026*sin(T*.37+1.);vec2 sz=vec2(R.x,R.y)/K;for(int i=0;i<2;i++){bool hk=i==0;float a=hk?.13+hp:.52+bp;vec2 p0=way(a,L),p1=way(a+.012,L),at=p0*sz+vec2(0.,(hk?5.:7.)*sin(T*(hk?.9:1.5)+float(i)));float an=atan((p1.y-p0.y)*sz.y,(p1.x-p0.x)*sz.x)+(hk?.10:.17)+.045*sin(T*(hk?.7:1.3)+2.);',
      '  float w=hk?clamp(sz.x*.112,100.,188.):clamp(sz.x*.046,42.,74.),beat=hk?1.-.07*(.5+.5*sin(T*2.1))*st(-.2,.8,sin(T*.45)):1.-.20*(.5+.5*sin(T*8.2))*st(-.5,.3,sin(T*.8));vec4 b=fly(q,at,an,w*1.06,hk?0.:1.,beat);c=mix(c,b.rgb*vec3(.80,.92,1.1)*1.5,b.a);}',
      'end(c,q);}'],
    /* the crossing: Jomolhari by moonlight, snow blowing off the crests and falling near and far, and a boy in a heavy cloak */
    crossing: ['bool t=L>.5;vec3 m=texture2D(M,u).rgb;vec2 moon=t?vec2(.790,.270):vec2(.905,.165);float d=length((u-moon)*s);vec3 c=pic(u);c=pow(c,vec3(1.34,1.26,1.17))*1.22;',
      'vec2 sg=floor(q/3.2),sp=(sg+vec2(h21(sg),h21(sg+9.)))*3.2;float sk=m.r*(1.-m.b);c+=vec3(.80,.88,1.)*step(.988,h21(sg+3.))*exp(-pow(length(q-sp)/.8,2.))*.8*sk*st(.52,.10,u.y)*(.6+.4*sin(T*1.1+h21(sg)*40.));',
      'float cl=fbm(vec2(u.x*s.x*1.5-T*.006,u.y*5.)+1.2*fbm(vec2(u.x*2.4+T*.004,u.y*4.)));cl=st(.46,.86,cl)*sk;c=mix(c,vec3(.105,.145,.225)+vec3(.42,.50,.62)*exp(-d*3.4),cl*.72);',
      'float disc=st(.0300,.0268,d);vec2 mp=(u-moon)*s/.0285;float mz=sqrt(max(0.,1.-dot(mp,mp)));c=mix(c,vec3(1.,.97,.89)*(.62+.40*mz)*(1.-.20*st(.36,.72,fbm(mp*1.3+vec2(3.4,1.2)))),disc*(1.-.40*cl));c+=vec3(.55,.68,.90)*(.30*exp(-d*9.)+.13*exp(-d*2.6))*(1.-disc);',
      // snow carried off the ridges, and mist in the valley below them
      'float sp2=fbm(vec2(u.x*s.x*7.-T*.22,u.y*16.+T*.05)+.8*fbm(vec2(u.x*12.-T*.3,u.y*20.)));c+=vec3(.42,.52,.70)*m.g*st(.40,.80,sp2)*.55;',
      'float ln=(t?.800:.745)-.050*(u.x-.5)*(t?.7:1.),ab=ln-u.y,mi=fbm(vec2(u.x*s.x*2.6-T*.020,u.y*11.)+.9*fbm(vec2(u.x*4.+T*.010,u.y*8.)));c=mix(c,vec3(.20,.27,.40),(1.-m.b)*.80*st(.36,.76,mi)*exp(-pow((ab-.05)/.085,2.)));',
      // him, his shadow, and the snow that runs along the ground past his boots
      'vec2 at=t?vec2(.575,.880):vec2(.610,.870);float h=t?.152:.235;vec2 e=(u-at)*s;float sh=exp(-pow((e.x*.55+e.y*1.6+.012)/(h*.13),2.)-pow(max(0.,-e.x+e.y)/(h*.75),2.))*st(-.006,.010,e.y+.006);c*=1.-.50*sh*m.b;c*=1.-.55*exp(-pow(length((e-vec2(-.004,.0))*vec2(1.,4.))/(h*.17),2.))*m.b;vec4 g=man(u,at,h);c=mix(c,g.rgb*vec3(.80,.90,1.04)*.92,g.a);',
      'float dr=fbm(vec2(u.x*s.x*5.-T*.55,(u.y-ln)*34.)+.7*fbm(vec2(u.x*9.-T*.7,u.y*30.)));c=mix(c,vec3(.34,.43,.58),m.b*st(.50,.82,dr)*.42*(.4+.6*st(ln,ln+.10,u.y)));',
      // falling snow: far flakes small and slow, near ones large, soft and quick
      'for(int i=0;i<6;i++){float f=float(i),cs=11.+f*f*5.2+f*6.;vec2 v=q+vec2(T*(16.+f*13.)+10.*sin(T*.5+f*2.+q.y*.006),-T*(24.+f*21.));vec2 id=floor(v/cs),o=vec2(h21(id+f*17.),h21(id+f*31.+5.));float r=(.62+.44*f)*(.6+.7*h21(id+f*7.)),l=length(v-(id+.22+.56*o)*cs);float a=st(r*1.25,r*.25,l)*step(.46+.045*f,h21(id+f*3.+11.));c=mix(c,vec3(.80,.88,1.),a*(.50-.030*f));}',
      'end(c,q);}'],
    /* five cairns on the pass: rain on Haa's side, clearing on ours */
    cairns: ['vec3 m=texture2D(M,u).rgb;vec3 c=flow(u,vec2(.030,-.002),.034,clamp(m.r+m.g,0.,1.)*(1.-m.b));float hz=L>.5?.735:.80,air=(1.-st(hz-.02,hz+.05,u.y));',
      'float side=st(.72,.18,u.x+.10*(fbm(vec2(u.y*3.+T*.05,T*.03))-.5));c=pow(c,vec3(1.50,1.46,1.38))*mix(vec3(.70,.74,.82),vec3(.90,.86,.82),1.-side);c*=mix(.62,1.,st(0.,.55,u.y));c+=vec3(.95,.72,.46)*.11*exp(-length((u-vec2(1.,hz-.10))*s*vec2(.8,1.6))*2.2)*air*(1.-m.b*.6);',
      'float mi=fbm(vec2(u.x*4.-T*.045,(u.y-hz)*15.)+fbm(vec2(u.x*3.+T*.02,u.y*6.)));c=mix(c,vec3(.42,.47,.56),.50*st(.40,.78,mi)*exp(-pow((u.y-hz+.015)/.075,2.))*(1.-.45*m.b));',
      'float ra=0.;for(int i=0;i<4;i++){float f=float(i),z=1.+f*.55;vec2 r=vec2((q.x+q.y*.14)*z/7.+f*17.,q.y*z/260.-T*(3.4-f*.45));float k=floor(r.x),h=h21(vec2(k,f));r.y+=h*13.;float a=h21(vec2(k,floor(r.y))),y=fract(r.y),x=abs(fract(r.x)-.5);ra+=step(.66,a)*st(.11,.02,x)*st(0.,.7,y)*st(1.,.72,y)*(.17-.028*f);}c=mix(c,vec3(.74,.80,.90),ra*side);c=mix(c,vec3(.40,.45,.54),.20*side*air*fbm(vec2(u.x*7.+u.y*1.4,T*.10)));end(c,q);}'],
    /* bronze, worked on a lathe and by hand, with the light going over it */
    cymbal: ['float ra=min(R.x/K*(L>.5?.41:.235),R.y/K*.355);vec2 o=(q-vec2(R.x/K*.5,R.y/K*(L>.5?.45:.435)))/ra;float up=1.;float tl=.62+.05*sin(T*.13),ct=cos(tl),sn=sin(tl);',
      // the disc lies tilted away from us; the dome is the cap of a sphere upon it
      'vec3 rd=vec3(0.,-ct,-sn);vec3 ro=vec3(o.x,0.,0.)+vec3(0.,sn,-ct)*(-o.y)-rd*4.;float da=.425,dh=.335,rr=(da*da+dh*dh)/(2.*dh);vec3 ce=vec3(0.,dh-rr,0.);vec3 oc=ro-ce;float b=dot(oc,rd),h=b*b-dot(oc,oc)+rr*rr;vec3 p=ro+rd*(-ro.y/rd.y);float dome=0.;if(h>0.){vec3 g=ro+rd*(-b-sqrt(h));if(g.y>0.){p=g;dome=1.;}}',
      'float r=length(p.xz);vec2 e=p.xz/max(r,1e-4);float px=1.6/(ra*K);float al=st(1.+px,1.-px,r);vec3 n;if(dome>.5)n=normalize(p-ce);else{float sl=-.035-.55*exp(-(r-da)/.030)*step(da,r)+.55*st(.965,1.,r);n=normalize(vec3(-sl*e.x*-1.,1.,-sl*e.y*-1.));}',
      'float ring=(vn(vec2(r*210.,1.))-.5)*.6+(vn(vec2(r*640.,5.))-.5)*.4;vec2 hm=vec2(vn(p.xz*13.),vn(p.xz*13.+31.))-.5;vec2 hs=vec2(vn(p.xz*34.),vn(p.xz*34.+17.))-.5;n=normalize(n+vec3(e.x,0.,e.y)*ring*(dome>.5?.035:.085)+vec3(hm.x,0.,hm.y)*(dome>.5?.030:.014)+vec3(hs.x,0.,hs.y)*(dome>.5?.012:.007));',
      'vec3 v=-rd,t=normalize(cross(vec3(0.,1.,0.),vec3(e.x,0.,e.y))+1e-5);t=normalize(t-n*dot(t,n));vec3 bi=cross(n,t);float pat=fbm(p.xz*2.2+2.),fine=fbm(p.xz*vec2(38.,38.))*.6+.4*fbm(vec2(r*30.,atan(e.y,e.x)*3.));vec3 f0=mix(vec3(.36,.225,.115),vec3(.70,.475,.215),dome>.5?.85:.26+.16*pat);f0*=.80+.34*fine;float ax=dome>.5?.115:.066,ay=dome>.5?.15:.36;',
      'float sw=T*.17+P*2.6;vec3 c=vec3(0.);for(int i=0;i<5;i++){vec3 l,k;if(i==0){l=normalize(vec3(cos(sw)*1.1,1.05,sin(sw)*.6-.75));k=vec3(1.,.90,.74)*1.75;}else if(i==1){l=normalize(vec3(-.95,.62,-.95));k=vec3(1.,.72,.44)*1.05;}else if(i==2){l=normalize(vec3(1.35,.42,-.35));k=vec3(.52,.68,1.)*.72;}else if(i==3){l=normalize(vec3(.12,1.30,.62));k=vec3(1.,.86,.66)*.55;}else{l=normalize(vec3(-.3,.45,1.5));k=vec3(1.,.70,.42)*.40;}',
      '  vec3 hv=normalize(l+v);float nh=max(dot(n,hv),.001),ht=dot(hv,t)/ax,hb=dot(hv,bi)/ay,nl=max(dot(n,l),0.),sp=exp(-(ht*ht+hb*hb)/(nh*nh));vec3 fr=f0+(1.-f0)*pow(1.-max(dot(hv,v),0.),5.);c+=k*fr*nl*(sp*(dome>.5?.9:1.75)+.030);if(dome>.5)c+=k*fr*nl*1.1*pow(nh,420.);}',
      // the crown is polished: it mirrors the room, a tall window to one side and a soft light above
      'if(dome>.5){vec3 f=reflect(-v,n);float hr=st(-.35,.75,f.y);vec3 en=mix(vec3(.05,.035,.025),vec3(.34,.27,.20),hr);vec2 wn=vec2(atan(f.x,-f.z+.35)+.92-.5*sin(sw*.6),f.y-.34);en+=vec3(1.,.93,.80)*2.5*st(.30,.20,abs(wn.x))*st(.36,.24,abs(wn.y))*(1.-.75*st(.028,.012,abs(wn.x-.02)));vec2 wr=vec2(atan(f.x,-f.z+.35)-1.12,f.y-.18);en+=vec3(.55,.70,1.)*.85*st(.20,.08,abs(wr.x))*st(.50,.25,abs(wr.y));en+=vec3(1.,.78,.5)*.8*st(.55,.95,f.y);c+=en*(f0+(1.-f0)*pow(1.-max(dot(n,v),0.),5.))*(.86+.14*vn(p.xz*60.));}',
      'float ao=dome>.5?st(-.02,.12,p.y)*.55+.45:st(da-.01,da+.20,r)*.72+.28;c*=ao;c*=mix(1.,.72+.28*st(.985,.96,r),1.-dome);float edge=st(.9975,.985,r);c+=vec3(1.,.84,.58)*.34*(1.-edge)*(1.-dome)*st(-.9,.4,p.z);',
      // the strap, tied through the crown, and its shadow on the metal
      'float hy=dh*ct*-1.;vec2 su=vec2(o.x+.035,o.y+dh*ct-.075)/2.8+.5;vec4 g=vec4(0.);float sd=0.;if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.){g=texture2D(C,su);sd=texture2D(E,su).r;}c*=1.-.86*sd;',
      'c=c/(1.+c*.55)*1.18;vec3 bg=vec3(.010,.009,.010)+vec3(.085,.052,.026)*exp(-length(o*vec2(.7,1.))*1.35);float fl=st(.80,1.5,o.y);bg*=1.-.5*fl;float shd=exp(-pow(length((o-vec2(.02,1.02))*vec2(.78,3.6)),2.)*1.1);bg*=1.-.7*shd;c=pow(max(c,0.),vec3(1./1.9));bg=pow(bg,vec3(1./1.35));vec3 z=mix(bg,c,al);float light=.78+.22*sin(sw);z=mix(z,g.rgb*vec3(.98,.94,.90)*light,g.a);end(z,q);}'],
    /* inside Ugyen Guru Lhakhang, where the lama tells it */
    telling: ['vec3 m=texture2D(M,u).rgb;vec3 c=pic(u);vec2 w=L>.5?vec2(.585,.535):vec2(.362,.560),w2=L>.5?vec2(.03,.50):vec2(.055,.50);float d=length((u-w)*s),d2=length((u-w2)*s*vec2(1.,.8));',
      'c=pow(c,vec3(1.55,1.60,1.66));float lit=.34+.95*exp(-d*2.5)+.45*exp(-d2*3.2);c*=lit*vec3(1.12,.98,.86);vec2 v=(u-w)*s;float an=atan(v.y,v.x);float ray=vn(vec2(an*7.,T*.06))*.6+.4*vn(vec2(an*17.+3.,T*.09));float dn=st(-.2,.5,v.y/max(d,.001));c+=vec3(1.,.84,.62)*.20*ray*dn*exp(-d*3.2)*st(.03,.12,d);c+=vec3(1.,.88,.70)*(.16*exp(-d*11.));',
      'for(int i=0;i<3;i++){float f=float(i),z=46.+f*34.;vec2 g=q/z+vec2(T*.030*(f+1.)+.3*sin(T*.1+f),-T*.018+f*5.);vec2 k=floor(g),o=vec2(h21(k),h21(k+7.))*.7+.15;float b=.5+.5*sin(T*.8+h21(k+3.)*6.3);c+=vec3(1.,.86,.62)*.42*step(.55,h21(k+9.))*b*exp(-pow(length(fract(g)-o)*z/(1.1+f*.5),2.))*exp(-d*2.6);}c*=mix(1.,.45,st(.62,1.02,u.y))*mix(.55,1.,st(0.,.22,u.y));end(c,q);}'],
    /* the foot of Campus life: Ugyen Guru Lhakhang, the village and Jomolhari in one wide view, held still; only the cloud moves. The land is one photograph, laid flat and
       never bent (tools/pangbisa/film/journey.py). w is the place in that photograph's own pixels; G is where the camera looks, and how closely */
    home: ['void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,u=(q-B.xy)/B.zw;bool t=L>.5;vec2 W=t?vec2(1200.,2000.):vec2(2400.,1350.),X=u*W;',
      'float f0=t?T*mix(.092,.080,Q)+mix(.95,4.7124,Q):T*mix(.115,.090,Q)+4.7124*Q,sn=sin(f0),c2=cos(2.*f0);float vw=R.x/K/B.z;vec3 G=t?vec3(2560.,-660.,2.92):vec3(2850.,850.,1.72);G.z/=vw;vec2 G0=t?vec2(2600.,375.):vec2(2620.,800.);',
      'vec2 w=G.xy+(X-W*.5)*G.z,wf=w-(vec2(2650.,800.)-G0)*.06,wh=vec2(2900.,900.)+(w+(vec2(2650.,800.)-G0)*.07-vec2(2900.,900.))/1.3,so=vec2(0.);vec3 sk=t?vec3(543.,910.,0.9):vec3(755.,675.,1.12);vec2 XB=vec2(sk.x+(X.x-W.x*.5)/vw*sk.z,sk.y+(X.y-W.y*.5)/vw*sk.z);',
      'vec2 b0=t?vec2(-420.,0.):vec2(-620.,0.),bs=t?vec2(2100.,1500.):vec2(3080.,960.),B1=clamp((XB-b0)/bs,.002,.998),V=t?vec2((XB.x+4.8)/.56,(XB.y-1290.)/.68+640.):XB;',
      // the sky: high cloud carried slowly, never near an edge
      'float a=fract(T*.017),b=fract(a+.5),g=texture2D(M,B1).g;vec2 d=vec2(.022,-.002)*g;vec3 c=mix(texture2D(A,B1-d*(a-.5)).rgb,texture2D(A,B1-d*(b-.5)).rgb,abs(1.-2.*a));',
      'vec2 qs=q+so*B.z/W.x,sg=floor(qs/3.),sp=(sg+vec2(h21(sg),h21(sg+9.)))*3.;c+=vec3(.80,.86,1.)*step(.9965,h21(sg+3.))*exp(-pow(length(qs-sp)/.75,2.))*.62*st(t?.42:.30,.02,u.y+so.y/W.y)*(.55+.45*sin(T*1.1+h21(sg)*40.));',
      'vec2 k=vec2((V.x+T*4.)/1700.,(V.y-600.)/150.);if(k.y>0.&&k.y<1.){vec3 m=texture2D(D,vec2(fract(k.x),k.y)).rgb;float gp=st(.34,.62,fbm(vec2(V.x*.0050-T*.006,7.)));c=mix(c,mix(vec3(.46,.36,.50),vec3(1.,.76,.66),st(.15,.95,m.r)),m.g*gp*.80*st(1.,.5,k.y));}',
      'float sf=fbm(vec2(V.x*.0065-T*.016,V.y*.030)+.9*fbm(vec2(V.x*.0060+T*.010,V.y*.022)));c=mix(c,vec3(.96,.74,.70),.55*st(.50,.82,sf)*exp(-pow((V.y-604.)/20.,2.))*st(1500.,1750.,V.x));',
      // Jomolhari and the mountains about it, twice as fine, over their own place in the sky
      'c=mix(c,dot(c,vec3(.30,.55,.15))*vec3(.90,.93,1.14),.40);if(Q>.5){vec2 j=(XB-b0-(t?vec2(613.5,1107.):vec2(1457.5,351.5)))/(t?vec2(1290.5,393.):vec2(1622.5,608.5));vec4 m=texture2D(J,clamp(j,.002,.998));float my=dot(m.rgb,vec3(.30,.55,.15));m.rgb=mix(m.rgb,my*vec3(.95,.96,1.09),.52);m.rgb*=mix(.92,1.06,st(.30,.75,my));c=mix(c,m.rgb,m.a*step(0.,j.x)*step(j.x,1.)*step(0.,j.y)*step(j.y,1.));',
      // light cloud that gathers about Jomolhari in the last light, and leaves its snow clear
      'float ms=t?1.02:1.5;vec2 mv=(XB-(t?vec2(780.,1216.):vec2(1700.,512.)))/ms;if(mv.x>-560.&&mv.y>-40.&&mv.y<300.){float s=T*2.2;vec2 n0=vec2(mv.x-s,mv.y*2.3);float e=fbm(n0*.011+vec2(3.,T*.004)),f=fbm(n0*.034-vec2(T*.010,0.)+e*2.4),b1=1.-length((mv-vec2(70.+30.*sin(T*.021),92.+10.*(e-.5)))/vec2(230.,24.)),b2=1.-length((mv-vec2(400.+30.*sin(T*.017+2.),106.+.04*mv.x))/vec2(330.,30.));',
      'float a=max(b1*st(-.1,.5,b1),b2*st(-.1,.5,b2));a=st(.10,1.05,a*.95+(e-.42)*1.7+(f-.5)*.75)*st(0.,.30,max(b1,b2));float l=clamp(.42+(f-.42)*1.2+(e-.45)*.9-(mv.y-105.)*.010,0.,1.);c=mix(c,mix(vec3(.42,.34,.50),vec3(.95,.74,.70),l),a*.80);}}',
      // the far slope, and mist lying along it
      'vec2 F=(wf-vec2(0.,100.))/vec2(5600.,1800.);float fa=0.;F.x=abs(F.x-.012)+.012;if(F.y>0.){vec4 l=texture2D(C,clamp(F,.001,.997),-.5);l=mix(l,vec4(.12,.14,.23,1.),st(.95,1.,F.y));fa=l.a*st(.004,.016,F.y);fa*=st(4110.,4040.,wf.x);c=mix(c,l.rgb,fa);}',
      'float hi=0.,fl=360.*pow(max(0.,wf.x-2950.)/1000.,1.4);for(int i=0;i<2;i++){float f=float(i);vec2 z=vec2(wf.x*(.0032+.0010*f)-T*(.014+.006*f)+f*7.,(wf.y-fl)*.0150);float v=fbm(z+.9*fbm(z*1.6+vec2(T*.012,-T*.007))),yy=575.+fl+f*105.+50.*(vn(vec2(wf.x*.004+f*5.,2.))-.5);hi=1.-(1.-hi)*(1.-.30*st(.46,.80,v)*exp(-pow((wf.y-yy)/34.,2.)));}c=mix(c,mix(vec3(.60,.52,.58),vec3(.48,.50,.63),st(1500.,4200.,wf.x)),hi*fa);',
      // Ugyen Guru Lhakhang on its spur, its windows lit
      'vec2 tz=vec2(176.,144.),o=(wf-vec2(1110.,446.)+tz*vec2(.57,.54))/tz;if(o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.){vec2 at=(vec2(2696.,4.)+o*vec2(500.,409.))/vec2(3200.,1200.),h=vec2(.8)*G.z/K/B.z*W.x*(500./176.)/vec2(3200.,1200.)*.5;vec4 l=.25*(texture2D(N,at+h)+texture2D(N,at-h)+texture2D(N,at+h*vec2(1.,-1.))+texture2D(N,at+h*vec2(-1.,1.)));l.rgb=mix(l.rgb,c,.55*st(.70,.98,o.y));c=mix(c,l.rgb*1.24,l.a*st(.0,.06,o.x)*st(1.,.94,o.x)*st(0.,.06,o.y));}',
      'c+=vec3(1.,.60,.26)*.13*exp(-pow(length((wf-vec2(1112.,436.))/vec2(60.,34.)),2.))*(.9+.1*sin(T*1.3))*fa;',
      // cloud in the fold behind the village, and a deep level bank where the valley opens to the north
      'float dx=wh.x-2850.,cr=800.+(dx>0.?.00020:.00016)*dx*dx;for(int i=0;i<3;i++){float f=float(i),v2=st(.5,1.5,f);vec2 r=vec2(wh.x,wh.y-mix(cr-26.,975.+80.*(f-1.),v2));float wv=44.*(fbm(vec2(r.x*.0030+f*9.,f*3.+T*.006))-.47);vec2 e=vec2((r.x-T*(3.+2.*f)+900.*f)/(1250.+300.*f),(r.y+wv)/mix(120.,185.,v2)+.5);if(e.y>0.&&e.y<1.){vec3 m=texture2D(D,vec2(fract(e.x),e.y*.86)).rgb;float tear=fbm(vec2(r.x*.0050-T*.006+f*5.,r.y*.014+f)+.8*fbm(vec2(r.x*.012,r.y*.024-T*.008)));float al=m.g*st(.44-.14*v2,.76-.12*v2,tear)*st(1.,.45,e.y)*st(0.,.30,e.y)*mix(.85*st(1700.,2100.,wh.x),st(3560.,3900.,wh.x),v2);c=mix(c,mix(vec3(.25,.26,.38),vec3(.76,.62,.68),st(.1,.95,m.r)*(.55+.45*tear)+.08),al*.82);}}',
      // the village: read outside the test, or the sheet's smaller copies leave a flickering hairline along its cut corner
      'vec2 H=(wh-vec2(1500.,700.))/vec2(3200.,1200.);vec4 hl=texture2D(N,clamp(H,.001,.998),-.5);if(H.x>0.&&H.x<1.&&H.y>0.&&!(H.x>.835&&H.y<.352)){vec4 l=hl;float ly=dot(l.rgb,vec3(.30,.55,.15));l.rgb=mix(l.rgb,ly*vec3(.90,.97,1.04),.42);l.rgb*=1.-.34*st(.22,.62,ly);c=mix(c,l.rgb,l.a*st(.999,.93,H.x)*st(.004,.016,H.y));}',
      'vec2 z=vec2(wh.x*.0040-T*.020,wh.y*.0190);float v=fbm(z+.8*fbm(z*1.7-T*.009));c=mix(c,vec3(.30,.35,.47),.42*st(.46,.80,v)*exp(-pow((wh.y-1215.-.05*(wh.x-3000.))/46.,2.))*st(1500.,1900.,wh.x));',
      // the campus, below the temple and to its left, where the preview carries it
      'if(Q>.5){vec2 y=(w+(vec2(2650.,800.)-G0)*.03-vec2(190.,444.))/vec2(2060.,1164.);vec4 l=texture2D(Z,clamp(y,.002,.998),-.5);float in_=step(0.,y.x)*step(y.x,1.)*step(0.,y.y)*step(y.y,1.);float mi=st(.42,.80,fbm(vec2(w.x*.0050-T*.017,w.y*.016)+.8*fbm(vec2(w.x*.009+T*.008,w.y*.02))));l.rgb=mix(l.rgb,dot(l.rgb,vec3(.30,.55,.15))*vec3(.93,.98,1.05),.34);l.rgb=mix(l.rgb,vec3(.34,.38,.50),.30*mi*st(.45,1.,y.y));c=mix(c,l.rgb,l.a*in_);}',
      'float en=t?1700.:mix(1606.,1900.,st(1350.,2100.,w.x));c=mix(c,vec3(.030,.036,.050),st(en-(t?370.:mix(110.,330.,st(1350.,2100.,w.x))),en,w.y));c=mix(c,c*1.16+.004,st(.22,.40,u.y));',
      // cloud close to us, passed on the way
      'vec2 y=vec2(X.x*.0016+(G.x-G0.x)*.0010,X.y*.0040+0.);float nr=fbm(y+.8*fbm(y*1.5+T*.01));c=mix(c,vec3(.44,.42,.54),.26*st(.50,.90,nr)*st(.35,.7,u.y));',
      // the pines nearest to us, passing quickest of all
      'vec2 p0=t?vec2(-160.,1500.):vec2(-60.,900.),ps=t?vec2(1560.,760.):vec2(2660.,640.);float px=(X.x-p0.x+(G.x-G0.x)*1.15)/ps.x;px=abs(fract(px*.5+(t?0.:0.))*2.);px=px>1.?2.-px:px;float py=(X.y-p0.y-(t?60.:44.*Q))/ps.y;if(py>0.)c=mix(c,vec3(.016,.022,.036),texture2D(E,vec2(clamp(px,.004,.996),min(py,.998))).r);',
      'c*=1.-.45*st(.90,1.03,u.y);if(Q>.5&&t)c*=1.-.92*st(.84,.97,u.y);end(c,q);}']
  };
  // The drawing program is asked for early and prepared by the browser in the background, so that scrolling never waits for it. `now`: wait for it.
  var keen = gl.getExtension('EXT_texture_filter_anisotropic'), par = gl.getExtension('KHR_parallel_shader_compile');
  var build = function (name, now) {
    var f = FILM[name]; if (f.U !== undefined) return f; var prog = f.prog;
    if (!prog) {
      prog = f.prog = gl.createProgram();
      f.sh = [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, HEAD + (/void main/.test(f.join('')) ? '' : MAIN) + f.join('\n')]].map(function (d) { var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s); gl.attachShader(prog, s); return s; });
      gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
    }
    if (!now && par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return f;
    f.U = null; if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(name + ': ' + f.sh.map(function (s) { return gl.getShaderInfoLog(s); }).join(' ')); return f; } gl.useProgram(prog);
    f.U = {}; ['R', 'T', 'K', 'P', 'L', 'B', 'Q', 'A', 'M', 'C', 'E', 'D', 'N', 'Z', 'J'].forEach(function (n) { f.U[n] = gl.getUniformLocation(prog, n); }); ['A', 'M', 'C', 'E', 'D', 'N', 'Z', 'J'].forEach(function (n, i) { gl.uniform1i(f.U[n], i); }); return f;
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var draw = function (s, t) {
    var x = s.sheets; if (!x || !x.ready || !s.W) return; var f = build(s.name, s.still); if (!f.U) return;
    var home = s.name === 'home', k = Math.min(Math.min(home ? 3 : 2, window.devicePixelRatio || 1), Math.max(1, Math.sqrt((home ? 4.6e6 : 3e6) / (s.W * s.H)))) * (s.slow || 1), w = Math.round(s.W * k), h = Math.round(s.H * k), U = f.U;
    if (desk.width < w || desk.height < h) { desk.width = Math.max(w, desk.width); desk.height = Math.max(h, desk.height); }
    if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; }
    gl.useProgram(f.prog); gl.viewport(0, 0, w, h); x.tex.forEach(function (e, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, e); });
    s.q = s.q === undefined ? s.p : s.q + (s.p - s.q) * (1 - Math.exp(-Math.min(0.1, Math.max(0, t - (s.t || 0))) * 5.2)); s.t = t;                 // the scene follows the scroll by the clock, not by the frame, so it glides on any screen
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, t); gl.uniform1f(U.K, k); gl.uniform1f(U.P, s.q); gl.uniform1f(U.L, s.tall ? 1 : 0); gl.uniform1f(U.Q, x.tex.length > 6 ? 1 : 0); gl.uniform4f(U.B, s.x, s.y, s.iw * s.k, s.ih * s.k);
    var due0 = (s.took = s.took || []).length < 6, t0 = due0 && performance.now(); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (due0) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); s.took.push(performance.now() - t0); if (s.took.length === 6 && s.took.slice().sort(function (a, b) { return a - b; })[2] > 26 && (s.slow || 1) > 0.5) { s.slow = (s.slow || 1) * 0.72; s.took = []; } }       // a slow device is given fewer, larger dots
    s.cv.getContext('2d').drawImage(desk, 0, desk.height - h, w, h, 0, 0, w, h); s.cv.classList.add('on');
  };
  // A picture is unpacked by the browser in the background where it can do that, and as an ordinary image where it cannot.
  var bitmaps = (function () { var ok = false; try { if (window.fetch && window.createImageBitmap) createImageBitmap(new Blob([]), { get premultiplyAlpha() { ok = true; return 'none'; }, colorSpaceConversion: 'none' }).catch(function () {}); } catch (e) { ok = false; } return ok; })();
  var sheet = function (u, then) {
    var plain = function () { var im = new Image(); im.onload = function () { then(im, im.naturalWidth, im.naturalHeight); }; im.src = u; };
    if (!bitmaps) { plain(); return; }
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }).then(function (m) { then(m, m.width, m.height); }, plain);
  };
  var jobs = [], busy = 0, work = function () { if (!busy && jobs.length) busy = requestAnimationFrame(function () { busy = 0; jobs.shift()(); work(); }); };       // one piece of work in a frame
  var bring = function (s) {                                                                               // a scene's sheets are fetched when it is a screen or so away
    var way = s.tall ? 'tall' : 'wide'; if (s.sheets && s.sheets.way === way) return;
    var x = { way: way, tex: [], ready: false }, src = s.cv.dataset[way].split(' '), left = src.length; s.old = s.sheets && s.sheets.ready ? s.sheets : s.old; s.sheets = x; build(s.name);
    var first = function () { if (s.sheets !== x) return; if (build(s.name, s.still).U === undefined) { jobs.push(first); work(); return; } draw(s, 20); };
    src.forEach(function (u, i) { sheet(u, function (im, iw, ih) { jobs.push(function () {
      if (s.sheets !== x) { x.tex.forEach(function (e) { gl.deleteTexture(e); }); x.tex = []; return; }                                                                  // the screen was turned meanwhile
      var t = gl.createTexture(), two = !(iw & (iw - 1)) && !(ih & (ih - 1)), kind = i === 2 || i > 4 ? gl.RGBA : gl.RGB; two = two && kind === gl.RGBA; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, im); if (two) { gl.generateMipmap(gl.TEXTURE_2D); if (keen) gl.texParameteri(gl.TEXTURE_2D, keen.TEXTURE_MAX_ANISOTROPY_EXT, 4); } if (im.close) im.close(); x.tex[i] = t;
      if (!--left) { x.ready = true; if (s.old) { s.old.tex.forEach(function (e) { gl.deleteTexture(e); }); s.old = null; } jobs.push(first); } }); work(); }); });
  };
  var raf = 0, last = 0, start = performance.now();
  var tick = function (now) { raf = 0; var any = false, full = now - last > 31; if (full) last = now; items.forEach(function (s) { if (s.seen && !s.still && (full || ((s.name === 'flight' || s.name === 'home') && !s.slow && now - (s.at || 0) > 15))) { s.at = now; if (s.name === 'home' && !s.from) s.from = now; draw(s, s.from ? (now - s.from) / 1000 : 20 + (now - start) / 1000); } });          // the birds are given every frame the screen has
    items.forEach(function (s) { any = any || s.seen; }); if (any) raf = requestAnimationFrame(tick); };
  items.forEach(function (s) {
    new IntersectionObserver(function (e) { s.near = e[e.length - 1].isIntersecting; if (s.near) { place(); bring(s); } }, { rootMargin: '120% 0px' }).observe(s.el);
    new IntersectionObserver(function (e) { s.seen = e[e.length - 1].isIntersecting; if (s.seen && !raf) raf = requestAnimationFrame(tick); }).observe(s.el);
  });
  window.addEventListener('resize', function () { place(); items.forEach(function (s) { if (s.near) bring(s); }); });
  window.__tale = function (name, p, t) { var s = items.filter(function (i) { return i.name === name; })[0]; s.still = 1; s.p = s.q = p; place(); s.p = s.q = p; bring(s); return function () { s.p = s.q = p; draw(s, name === 'home' ? p * 100 : t || 30); return s.cv; }; };       // for tools/pangbisa/film/stills.py
})();
