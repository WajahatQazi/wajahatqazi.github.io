// Wajahat Qazi portfolio: all the motion on the page.
// The page works without this file. Every scene draws on a <canvas data-live="..."> placed over a still picture.
(() => {
'use strict';

const root = document.documentElement;

// ---------- Shaders for the planet and the lava ----------

const NOISE = `#version 300 es
precision highp float; uniform vec2 R; uniform float K; uniform float T; uniform sampler2D A; out vec4 o;
float h1(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hx(int c){vec3 v=vec3((c>>16)&255,(c>>8)&255,c&255)/255.;return pow(v,vec3(2.2));}
vec3 ramp(float t,vec3 c[7]){t=clamp(t,0.,.9999)*6.;int i=int(t);return mix(c[i],c[i+1],smoothstep(.15,.85,fract(t)));}
vec4 fin(vec3 c,float a,vec2 px){c=pow(max(c,0.),vec3(1./2.2));c+=(h2(px)-.5)*.04;return vec4(clamp(c,0.,1.)*a,a);}
const float PI=3.14159265;
`;
const PLANET = `
vec3 surf(float u,float v){return textureLod(A,vec2(u,clamp(v,.001,.999)/1.5),0.).rgb;}
vec3 ring(float a,float q,float k){return textureLod(A,vec2((fract(a)*511.+.5)/2048.+k,(1024.5+clamp(q,0.,1.)*511.)/1536.),0.).rgb;}
void main(){vec2 px=gl_FragCoord.xy*K;vec2 u=(px-R*.5)/760.;u*=rot(-.36);vec3 L=normalize(vec3(-.62,.55,.56));float r=length(u);vec3 col=vec3(0);float a=0.;
 vec2 e=vec2(u.x,u.y/.2);float er=length(e),ang=atan(e.y,e.x);float ra=ang/(2.*PI)+T*.012,rq=(er-1.25)/.76;
 float dens=(er>1.26&&er<2.)?ring(ra,rq,.25).g:0.;vec3 rc=pow(ring(ra,rq,0.),vec3(2.2));
 vec3 L2=normalize(vec3(-.62,.2,.7)),pr=vec3(u.x,0.,-e.y);float dl=dot(pr,L2),sh=length(pr-L2*dl);if(dl<0.)rc*=mix(.06,1.,smoothstep(.92,1.06,sh));
 if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(u,z);float lon=atan(n.x,n.z)/(2.*PI)-T*.0085,lat=asin(clamp(n.y,-1.,1.))/PI+.5;vec3 s=surf(lon,lat);
  vec3 c=pow(s,vec3(2.2));vec3 b=vec3(dot(s,vec3(.33))-.5,dot(surf(lon+.37,1.-lat),vec3(.33))-.5,0.)*.3;float d=dot(normalize(n+b),L);
  float st=h2(px)-.5;float li=smoothstep(-.22,.95,d+st*.1);c*=.02+1.35*li;c=mix(c,hx(0xB3122A)*.5,(1.-smoothstep(-.1,.42,d+st*.12))*.45*smoothstep(-.6,.1,d));
  vec3 hp=n+L*(-n.y/L.y);float hr=length(hp.xz);c*=1.-.72*smoothstep(1.28,1.33,hr)*smoothstep(1.98,1.93,hr)*step(n.y,0.)*(.35+.65*ring(.2,(hr-1.25)/.76,.25).g);
  float fr=pow(1.-z,2.6);c+=hx(0xFFB98A)*fr*1.1*smoothstep(-.15,.7,d);c+=hx(0x1A9A9A)*fr*.35;col=c;a=smoothstep(1.,.996,r);
  if(u.y<0.)col=mix(col,rc,dens*.96);
 }else{float g=exp(-(r-1.)*16.)*.55*smoothstep(-.4,.8,dot(normalize(u),L.xy));col=hx(0xFF8A5C);a=g*.7;float d2=dens*.96;col=(rc*d2+col*a*(1.-d2))/max(d2+a*(1.-d2),1e-4);a=d2+a*(1.-d2);}
 o=fin(col,a,px);}`;
const CORE = `
void main(){vec2 px=gl_FragCoord.xy*K;vec2 u=(px-vec2(R.x*.5,-620.))/1700.;float r=length(u);
 float e=K*2.5/1700.;vec4 G=vec4(0);if(r>1.-e){float g=exp(-max(r-1.,0.)*7.5);vec3 q=vec3(normalize(u)*5.,r*3.-T*.22);float w=n3(q)*.55+n3(q*2.1+4.)*.3+n3(q*4.3)*.15;g*=.7+.6*w+.07*sin(T*1.3);vec3 c=mix(hx(0xC2201F),hx(0xFFB04A),smoothstep(.35,1.,g));G=fin(c,clamp(g*.95,0.,1.)*smoothstep(1.24,1.1,r),px);if(r>=1.){o=G;return;}}
 vec3 n=vec3(u,sqrt(1.-r*r));vec2 m=vec2(fract(atan(n.z,n.y)/(2.*PI)+T*.0022),asin(clamp(n.x,-1.,1.))/PI+.5);m.y=clamp(m.y,.001,.999);float f=n3(n*40.)*.5+n3(n*85.)*.28+n3(n*170.)*.16;
 float k=textureLod(A,vec2((m.x*1023.+.5)/2048.,(2048.5+m.y*511.)/2560.),0.).g*.7+.15,v=textureLod(A,vec2(m.x,m.y*.4),0.).g*.7+.15+.032*sin(T*.55+k*26.),z=textureLod(A,vec2(m.x,.4+m.y*.4),0.).g*.7+.15+.045*sin(T*.8+k*38.);
 float a1=clamp(1.-abs(2.*v-1.)*2.6,0.,1.),a2=clamp(1.-abs(2.*z-1.)*3.2,0.,1.);float h=pow(a1,2.)*.85+pow(a2,3.)*.5;h*=1.+.12*sin(T*.9+k*14.);h+=.55*pow(1.-n.z,2.2);
 vec3 P[7]=vec3[7](hx(0x2A0712),hx(0x6B0F1E),hx(0xC2241C),hx(0xFF5A1F),hx(0xFF9A2E),hx(0xFFD36A),hx(0xFFF6D0));
 vec3 c=ramp(clamp(h*.95+.06,0.,1.),P);c*=.9+.5*h;c*=.75+.5*f;o=mix(fin(c,1.,px),G,smoothstep(1.-e,1.,r));}`;

// ---------- The page ----------

class Fall {
  constructor(el) {
    this.el = el;
    this.acts = [];            // everything that draws: { n: canvas, fps, f: draw, at: last time, on: in view }
    this.jobs = [];            // graphics programs still being prepared
    this.mouse = [0, 0, 0, 0]; // target x, y and smoothed x, y, from -1 to 1
    this.t = 0;                // seconds of motion so far
    this.vh = window.innerHeight;
    this.loop = this.loop.bind(this);

    this.move = () => {
      if (this.raf) return;
      this.raf = requestAnimationFrame(() => { this.raf = 0; this.parallax(); });
    };
    document.addEventListener('scroll', this.move, { passive: true });
    window.addEventListener('resize', this.move);

    this.pictures();

    this.start(root.classList.contains('wait'));
  }

  pictures() {
    // The first two pictures fade in whole, instead of filling in from the top on a slow connection.
    [...this.el.querySelectorAll('img')].slice(0, 2).forEach((n) => {
      if (n.complete) return;
      n.style.opacity = '0';
      const show = () => { n.style.opacity = ''; n.animate([{ opacity: 0 }, { opacity: 1 }], 700); };
      n.decode().then(show, show);
    });
    // Once the opening is in, fetch the rest one by one from top to bottom, so scrolling never outruns them.
    this.loaded(() => {
      const rest = [...this.el.querySelectorAll('img[loading="lazy"]')];
      // Unpack each one just before it scrolls into view, so scrolling stays smooth.
      rest.forEach((n) => this.near(n, () => { n.loading = 'eager'; n.decode().catch(() => {}); }));
      const next = () => {
        const n = rest.shift();
        if (!n) return;
        n.loading = 'eager';
        if (n.complete) { next(); return; }
        n.addEventListener('load', next, { once: true });
        n.addEventListener('error', next, { once: true });
      };
      next();
    });
  }

  // True once the still picture under a scene has arrived.
  shown(img) { return img.complete && img.naturalWidth > 0; }

  // headline: false when the words have already been on screen, so they don't vanish and fall again
  start(headline) {
    this.el.classList.add('live');
    try { this.entrances(headline); } catch (e) { this.showAll(); }
    root.classList.remove('wait');
    this.view = new IntersectionObserver((es) => es.forEach((e) => { this.acts.find((a) => a.n === e.target).on = e.isIntersecting; }), { rootMargin: '80px' });
    ['space', 'planet', 'shards', 'world', 'pole', 'ward', 'core', 'embers'].forEach((k) => {
      try { this[k](); } catch (e) { console.warn('motion skipped: ' + k, e); }
    });
    this.near(this.q('farm'), () => this.farm());
    this.el.addEventListener('pointermove', (e) => { this.mouse[0] = e.clientX / innerWidth * 2 - 1; this.mouse[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    this.move();
    this.last = performance.now();
    requestAnimationFrame(this.loop);
  }

  loop(now) {
    requestAnimationFrame(this.loop);
    this.t += Math.min(0.1, Math.max(0, now - this.last) / 1000);
    this.last = now;
    this.vh = window.innerHeight;
    this.work();
    const m = this.mouse;
    m[2] += (m[0] - m[2]) * 0.05;
    m[3] += (m[1] - m[3]) * 0.05;
    this.acts.forEach((a) => {
      if (!a.on || this.t - a.at < 1 / a.fps - 0.004) return;
      const d = Math.min(0.2, this.t - a.at);
      a.at = this.t;
      a.f(this.t, d);
    });
  }

  // ---------- Helpers for the scenes ----------

  q(k) { return this.el.querySelector('[data-live="' + k + '"]'); }
  pic(c) { return c.parentElement.querySelector('img'); }
  act(n, fps, f) { this.acts.push({ n, fps, f, at: -9, on: false }); this.view.observe(n); }

  // Runs f once, when n is about one screen away (or as far as margin says).
  near(n, f, margin) {
    const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margin || '100% 0px' });
    o.observe(n);
  }

  // Loads a picture and unpacks it away from the page's own thread, so nothing stutters.
  // Low priority: the still pictures matter more on a slow connection.
  unpack(src) { return fetch(src, { priority: 'low' }).then((r) => { if (!r.ok) throw Error(src); return r.blob(); }).then((b) => createImageBitmap(b)); }

  // Runs f once the page itself has finished loading.
  loaded(f) { if (document.readyState === 'complete') f(); else window.addEventListener('load', f, { once: true }); }

  // 0 when the element enters at the bottom of the screen, 1 when it leaves at the top, cut to the part from a to b
  prog(n, a, b) {
    const r = n.getBoundingClientRect(), p = ((this.vh - r.top) / (this.vh + r.height) - a) / (b - a);
    return Math.max(0, Math.min(1, p));
  }

  // Sizes a canvas to its box on the page, k canvas pixels to each page pixel.
  fit(c, k) {
    const w = Math.max(2, Math.round(c.offsetWidth * k)), h = Math.max(2, Math.round(c.offsetHeight * k));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return c.getContext('2d');
  }

  // ---------- Scrolling ----------

  parallax() {
    const vh = window.innerHeight;
    this.el.querySelectorAll('[data-p]').forEach((n) => {
      const base = n.classList.contains('clouds') ? '-50%' : '0px';
      const r = n.parentElement.getBoundingClientRect();
      const d = Math.max(-900, Math.min(900, r.top + r.height / 2 - vh / 2));
      n.style.translate = base + ' ' + (d * Number(n.dataset.p)).toFixed(1) + 'px';
    });
    this.el.querySelectorAll('.strip').forEach((n, i) => {
      const r = n.getBoundingClientRect();
      const d = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh * 1.6));
      n.style.transform = 'scaleX(1.16) translateX(' + (d * (i % 2 ? -6 : 6)).toFixed(2) + '%)';
    });
  }

  // ---------- Text and pictures arriving ----------

  entrances(headline) {
    if (headline) this.headline();
    this.hidden = new Set([...this.el.querySelectorAll('section:not(.hero) :is(h2, h3, p, dl > div, a.btn:not(.bob)), .contact a')].filter((n) => !n.closest('.hidden-text')));
    this.hidden.forEach((n) => { n.style.opacity = '0'; });
    let q = 0, last = 0;
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      const n = e.target;
      if (!e.isIntersecting || !this.hidden.has(n)) return;
      this.hidden.delete(n);
      seen.unobserve(n);
      n.style.opacity = '';
      // things that arrive together follow one another
      const now = performance.now();
      q = now - last < 60 ? Math.min(q + 1, 7) : 0;
      last = now;
      const title = n.tagName === 'H2', btn = n.classList.contains('btn');
      const from = n.closest('.layer') && n.tagName === 'H3' ? 'translateX(-120px)' : title ? 'translateY(-70px) rotate(-3deg)' : btn ? 'translateY(60px) scale(.86) rotate(3deg)' : 'translateY(34px)';
      n.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 850, delay: q * 80, easing: title || btn ? 'cubic-bezier(.2,1.5,.4,1)' : 'cubic-bezier(.16,.9,.25,1)', fill: 'backwards' });
    }), { threshold: 0.12 });
    this.hidden.forEach((n) => seen.observe(n));
  }

  // The headline words fall in and bounce, then the rest of the opening follows.
  headline() {
    const drop = [];
    const k = (y, r, offset, easing) => ({ transform: 'translateY(' + y + 'px) rotate(' + r + 'deg)', offset, easing: easing || 'ease-in-out' });
    this.el.querySelectorAll('.w').forEach((n, i) => {
      const s = i % 2 ? 1 : -1;
      drop.push(n.animate([k(-720, 14 * s, 0, 'cubic-bezier(.5,0,.9,.6)'), k(0, -3 * s, 0.5, 'ease-out'), k(-46, 2 * s, 0.66, 'ease-in'), k(0, 0, 0.8, 'ease-out'), k(-9, 0, 0.9, 'ease-in'), k(0, 0, 1)], { duration: 1250, delay: 50 + i * 110, fill: 'backwards' }));
    });
    this.el.querySelectorAll('.late').forEach((n, i) => drop.push(n.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 1050 + i * 140, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })));
    // Wait a moment for the font and the first two pictures, so nothing swaps or stutters mid-fall.
    drop.forEach((a) => a.pause());
    const fall = () => requestAnimationFrame(() => requestAnimationFrame(() => drop.forEach((a) => a.play())));
    const ready = [document.fonts.load('400 1em "Dela Gothic One"'), ...[...this.el.querySelectorAll('img')].slice(0, 2).map((n) => n.decode())];
    Promise.race([Promise.all(ready), new Promise((ok) => setTimeout(ok, 800))]).then(fall, fall);
  }

  showAll() {
    if (!this.hidden) return;
    this.hidden.forEach((n) => { n.style.opacity = ''; });
    this.hidden.clear();
  }

  // ---------- The planet and the lava, drawn on the graphics card ----------

  planet() {
    this.loaded(() => this.surface('planet', 2960, 1700, 1500, 30, PLANET, true));
  }

  core() { this.near(this.q('core'), () => this.surface('core', 2800, 1500, 1300, 24, CORE, false)); }

  // Fades a moving surface in over its still picture. If anything fails, the picture simply stays.
  surface(key, w, h, max, fps, shader, lean) {
    const c = this.q(key), img = this.pic(c), o = {};
    const s = Math.min(max, Math.max(500, c.offsetWidth * Math.min(window.devicePixelRatio || 1, 1.25))) / w;
    c.width = Math.round(w * s);
    c.height = Math.round(h * s);
    const back = () => { o.run = null; c.style.opacity = '0'; img.style.opacity = ''; };
    c.addEventListener('webglcontextlost', back);
    this.jobs.push({ g: this.prepare(c, w, h, shader, o), back });
    let t0 = 0;
    this.act(c, fps, (t) => {
      if (!o.run) return;
      if (!t0) t0 = t;
      if (!o.full) {
        const k = Math.min(1, (t - t0) / 0.9);
        c.style.opacity = String(k);
        if (k === 1) { o.full = true; img.style.opacity = '0'; }
      }
      o.run(t);
      if (lean) c.style.transform = 'translate(' + (-this.mouse[2] * 16).toFixed(1) + 'px,' + (-this.mouse[3] * 12).toFixed(1) + 'px)';
    });
  }

  // Works in small steps, one per frame, so the page never waits for it.
  * prepare(c, w, h, shader, out) {
    let pic = null, failed = false;
    this.unpack(c.dataset.src).then((b) => { pic = b; }, () => { failed = true; });
    while (!pic && !failed) yield;
    if (failed) return;
    const g = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!g) return;
    const par = g.getExtension('KHR_parallel_shader_compile');
    const p = g.createProgram();
    const add = (kind, src) => { const x = g.createShader(kind); g.shaderSource(x, src); g.compileShader(x); g.attachShader(p, x); return x; };
    add(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}');
    const frag = add(g.FRAGMENT_SHADER, NOISE + shader);
    g.linkProgram(p);
    while (par && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) yield;
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getShaderInfoLog(frag) || g.getProgramInfoLog(p) || 'shader');
    g.useProgram(p);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, pic);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    yield;
    const T = g.getUniformLocation(p, 'T');
    g.viewport(0, 0, c.width, c.height);
    g.uniform2f(g.getUniformLocation(p, 'R'), w, h);
    g.uniform1f(g.getUniformLocation(p, 'K'), w / c.width);
    const run = (t) => { g.uniform1f(T, t); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); };
    run(0);
    yield;
    out.run = run;
  }

  // Takes one step of the first waiting job per frame, once the headline has landed.
  work() {
    const j = this.jobs[0];
    if (!j || this.t < 2.2) return;
    try { if (j.g.next().done) this.jobs.shift(); } catch (e) { console.warn('motion skipped', e); j.back(); this.jobs.shift(); }
  }

  // ---------- Scenes ----------

  space() {
    const c = this.q('space');
    const R = Math.random;
    const tw = Array.from({ length: 64 }, () => [R(), R() * 0.8, R() * 6.3, 0.6 + R() * 1.8, R() < 0.3 ? '#8FE0DA' : R() < 0.5 ? '#FFC08A' : '#FFEFD6']);
    const sh = [];
    let next = 1.6;
    this.act(c, 30, (t, d) => {
      const k = 0.6, x = this.fit(c, k), W = c.width, H = c.height;
      x.clearRect(0, 0, W, H);
      tw.forEach(([a, b, p, s, col]) => {
        const g = Math.pow(0.5 + 0.5 * Math.sin(t * s + p), 6);
        if (g < 0.05) return;
        const X = a * W, Y = b * H, l = 1 + g * 4.5;
        x.globalAlpha = g * 0.8;
        x.fillStyle = col;
        x.fillRect(X - l, Y - 0.6, l * 2, 1.2);
        x.fillRect(X - 0.6, Y - l, 1.2, l * 2);
      });
      if (t > next) {
        next = t + 1.1 + R() * 2.2;
        const r = c.getBoundingClientRect(), y0 = Math.max(0, -r.top) * k, y1 = Math.min(H * 0.82, (this.vh - r.top) * k);
        if (y1 > y0) sh.push({ x: W * (0.25 + R() * 0.85), y: y0 + (y1 - y0) * R() * 0.7, v: 520 + R() * 420, l: 0, m: 0.7 + R() * 0.5 });
      }
      for (let i = sh.length - 1; i >= 0; i--) {
        const s = sh[i];
        s.l += d;
        if (s.l > s.m) { sh.splice(i, 1); continue; }
        const p = s.l / s.m, X = s.x - s.v * s.l * 0.83, Y = s.y + s.v * s.l * 0.56, L = 110 * Math.sin(p * Math.PI);
        const g = x.createLinearGradient(X, Y, X + L * 0.83, Y - L * 0.56);
        g.addColorStop(0, '#FFF6DC');
        g.addColorStop(0.2, '#FFC64A');
        g.addColorStop(1, 'rgba(255,90,43,0)');
        x.globalAlpha = Math.sin(p * Math.PI);
        x.strokeStyle = g;
        x.lineWidth = 2.2;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(X, Y);
        x.lineTo(X + L * 0.83, Y - L * 0.56);
        x.stroke();
      }
      x.globalAlpha = 1;
    });
  }

  shards() {
    const c = this.q('shards'), poster = this.pic(c), R = Math.random;
    const cols = ['#2FE0B8', '#19B7C9', '#7C5CFF', '#B79CFF', '#2F6BFF'];
    const s = Array.from({ length: 26 }, (_, i) => ({ x: R(), y: R(), z: 0.4 + R(), r: R() * 6, v: (R() - 0.5) * 1.6, c: cols[i % 5] }));
    this.act(c, 30, (t, d) => {
      const x = this.fit(c, 1), W = c.width, H = c.height;
      x.clearRect(0, 0, W, H);
      s.forEach((p) => {
        p.y -= d * 0.028 * p.z;
        p.r += d * p.v;
        if (p.y < -0.05) { p.y = 1.05; p.x = R(); }
        const e = Math.abs(p.x - 0.5) * 2, q = 5 + 9 * p.z, w = q * Math.abs(Math.cos(p.r * 1.3)) + 1.5;
        x.save();
        x.globalAlpha = Math.min(1, 0.15 + e * 0.9) * Math.min(1, Math.sin(Math.max(0, Math.min(1, p.y)) * Math.PI) * 2.4);
        x.translate(p.x * W + Math.sin(t * 0.7 + p.r) * 14 + this.mouse[2] * 26 * p.z, p.y * H + this.mouse[3] * 18 * p.z);
        x.rotate(p.r);
        x.fillStyle = p.c;
        x.beginPath();
        x.moveTo(-w, -q * 0.5);
        x.lineTo(w * 0.7, -q);
        x.lineTo(w, q * 0.6);
        x.lineTo(-w * 0.6, q);
        x.fill();
        x.restore();
      });
      poster.style.transform = 'translate(' + (this.mouse[2] * 9).toFixed(1) + 'px,' + (this.mouse[3] * 7 + Math.sin(t * 0.8) * 7).toFixed(1) + 'px)';
    });
  }

  world() {
    const c = this.q('world'), img = this.pic(c), x = c.getContext('2d');
    let f = 0, sheet = null;
    // the biggest file on the page, so it waits until the visitor starts scrolling towards it
    this.loaded(() => this.near(c, () => this.unpack(matchMedia('(max-width: 760px)').matches ? c.dataset.srcSmall : c.dataset.src).then((b) => { sheet = b; }, () => {}), '40% 0px'));
    const R = Math.random;
    const rk = Array.from({ length: 34 }, () => ({ a: -0.9 + R() * 1.7, r: 0.25 + R() * 0.6, s: 1.5 + R() * 6, v: 0.4 + R(), p: R() * 6.3, k: R() < 0.45 ? '#FFB24A' : R() < 0.5 ? '#0E7A78' : '#FFE7C4' }));
    this.act(c, 30, (t) => {
      if (!sheet) return;
      const S = 720, C = sheet.width / 4, p = this.prog(c, 0.16, 0.56);
      f += (Math.round(p * 15) - f) * 0.16; // rests on a whole frame, so no double image
      const n = Math.round(f), g = Math.max(0, Math.min(15, Math.abs(f - n) < 0.04 ? n : f)), i = Math.floor(g), m = g - i;
      const put = (n, a) => { x.globalAlpha = a; x.drawImage(sheet, (n % 4) * C, Math.floor(n / 4) * C, C, C, 0, 0, S, S); };
      c.style.transform = 'translateY(' + (Math.sin(t * 0.9) * 9 * p).toFixed(1) + 'px) rotate(' + (Math.sin(t * 0.5) * 1.2).toFixed(2) + 'deg)';
      x.clearRect(0, 0, S, S);
      put(i, 1);
      if (m > 0.04 && i < 15) put(i + 1, m);
      const e = g / 15;
      rk.forEach((k) => {
        const d = (k.r * 1.15 * e + 0.04 * Math.sin(t * k.v + k.p) * e) * S * 0.62;
        x.globalAlpha = Math.min(1, e * 1.6);
        x.fillStyle = k.k;
        const X = S * 0.42 + Math.cos(k.a - 0.35) * d, Y = S * 0.6 + Math.sin(k.a - 0.35) * d;
        x.save();
        x.translate(X, Y);
        x.rotate(t * k.v * 0.6 + k.p);
        x.fillRect(-k.s / 2, -k.s / 2, k.s, k.s * 0.8);
        x.restore();
      });
      x.globalAlpha = 1;
      c.style.opacity = '1';
      img.style.opacity = '0';
    });
  }

  pole() {
    const c = this.q('pole'), img = this.pic(c), x = c.getContext('2d'), R = Math.random;
    const P = (X, Y, Z) => { let k = Math.cos(-0.1), s = Math.sin(-0.1); [Y, Z] = [k * Y - s * Z, s * Y + k * Z]; k = Math.cos(-0.52); s = Math.sin(-0.52); X = k * X - s * Z; return [650 + 165 * X, 360 - 165 * Y]; };
    const pins = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const w = k ? 0.95 : 1.25; pins.push(P((i - 1.5) * w * 0.62 + (i === 1 ? -0.06 : i === 2 ? 0.06 : 0), (k ? 0.55 : 1.35) + 0.4, 0.19)); }
    const wire = ([a, b], dx) => { const q = Math.abs(dx) / 165; return [a + dx, b + ((dx > 0 ? 0.16 : 0.34) * q - 0.045 * q * q) * 165]; };
    const sp = [];
    let next = 0.4, cy = 0;
    const limb = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); };
    this.act(c, 40, (t, d) => {
      if (!this.shown(img)) return;
      x.clearRect(0, 0, 1300, 1000);
      // the climber follows the scroll, hand over hand
      const p = this.prog(c, 0.2, 0.6);
      cy += (p - cy) * 0.09;
      const y = -2.15 + 1.3 * cy, u = 165, ph = y * 19;
      // each hand and foot holds still on the pole while the other one reaches up
      const step = (o) => { const n = (ph + o) / Math.PI, i = Math.floor(n), k = n - i; return (i + k * k * (3 - 2 * k) - n) * 0.13; };
      const A = step(0), B2 = step(Math.PI / 2);
      const lean = P(0, y, 0)[0] - P(0, y + 1, 0)[0], [bx, by] = P(0, y, 0);
      x.save();
      x.translate(bx, by);
      x.rotate(Math.atan2(-lean, u));
      const q = (a, b) => [a * u, -b * u];
      const two = (a, m, z) => { const g = x.createLinearGradient(-0.2 * u, 0, 0.22 * u, 0); g.addColorStop(0, a); g.addColorStop(0.6, m); g.addColorStop(1, z); return g; };
      const navy = two('#151a44', '#27407a', '#5a6fae'), org = two('#8e2438', '#e4502e', '#ffb27a'), boot = '#1d1236', skin = '#c9805a';
      // legs, knees out, boots on the pole
      limb([q(-0.06, 0.4), q(-0.2, 0.27 + A), q(-0.1, 0.05 + A)], 19, navy);
      limb([q(0.06, 0.4), q(0.2, 0.25 + B2), q(0.1, 0.02 + B2)], 19, navy);
      limb([q(-0.13, 0.035 + A), q(-0.05, 0.05 + A)], 16, boot);
      limb([q(0.13, 0.005 + B2), q(0.05, 0.02 + B2)], 16, boot);
      // belt strap around the pole
      x.strokeStyle = '#0e5f63'; x.lineWidth = 8; x.beginPath(); x.ellipse(0, -0.46 * u, 0.2 * u, 12, 0, 0, Math.PI); x.stroke();
      x.strokeStyle = '#35c9b8'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, -0.468 * u, 0.2 * u, 12, 0, 0, Math.PI); x.stroke();
      // arms hug the pole
      limb([q(-0.11, 0.76), q(-0.2, 0.86 + B2), q(-0.09, 1.0 + B2)], 15, org);
      limb([q(0.11, 0.76), q(0.2, 0.9 + A), q(0.09, 1.05 + A)], 15, org);
      limb([q(-0.09, 1.0 + B2), q(-0.05, 1.02 + B2)], 14, skin);
      limb([q(0.09, 1.05 + A), q(0.05, 1.07 + A)], 14, skin);
      // jacket with reflective straps
      x.fillStyle = org; x.beginPath(); x.moveTo(-0.12 * u, -0.8 * u); x.quadraticCurveTo(0, -0.86 * u, 0.12 * u, -0.8 * u); x.quadraticCurveTo(0.155 * u, -0.6 * u, 0.115 * u, -0.38 * u); x.lineTo(-0.115 * u, -0.38 * u); x.quadraticCurveTo(-0.155 * u, -0.6 * u, -0.12 * u, -0.8 * u); x.fill();
      limb([q(-0.07, 0.81), q(-0.02, 0.6), q(-0.08, 0.44)], 5, '#ffe28a');
      limb([q(0.07, 0.81), q(0.02, 0.6), q(0.08, 0.44)], 5, '#ffe28a');
      x.fillStyle = '#1d1236'; x.fillRect(-0.125 * u, -0.45 * u, 0.25 * u, 9);
      x.fillStyle = '#35c9b8'; x.fillRect(-0.03 * u, -0.455 * u, 10, 11);
      x.fillStyle = '#5a2c30'; x.fillRect(0.085 * u, -0.43 * u, 11, 17); x.fillRect(-0.145 * u, -0.43 * u, 11, 17);
      // head from behind, hard hat
      x.fillStyle = skin; x.fillRect(-0.035 * u, -0.86 * u, 0.07 * u, 10);
      x.fillStyle = '#2a1426'; x.beginPath(); x.arc(0, -0.9 * u, 0.072 * u, 0, 7); x.fill();
      x.fillStyle = two('#b9721f', '#ffc64a', '#fff0b8'); x.beginPath(); x.arc(0, -0.925 * u, 0.1 * u, Math.PI, 0); x.quadraticCurveTo(0, -0.9 * u, -0.1 * u, -0.925 * u); x.fill();
      x.strokeStyle = '#b9721f'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -1.02 * u); x.lineTo(0, -0.92 * u); x.stroke();
      x.restore();
      // current running along the wires
      if (t > next) { next = t + 0.35 + R() * 0.9; sp.push({ w: pins[Math.floor(R() * 8)], x: 660, v: 420 + R() * 260 }); }
      x.globalCompositeOperation = 'lighter';
      for (let i = sp.length - 1; i >= 0; i--) {
        const s = sp[i];
        s.x -= s.v * d;
        if (s.x < -560) { sp.splice(i, 1); continue; }
        for (let k = 0; k < 16; k++) { const [X, Y] = wire(s.w, s.x + k * 7); x.fillStyle = k < 2 ? '#FFFBE8' : '#FFC64A'; x.globalAlpha = (1 - k / 16) * 0.9; x.beginPath(); x.arc(X, Y, 3.4 - k * 0.16, 0, 7); x.fill(); }
        const n = Math.max(0, 1 - Math.abs(s.x) / 60);
        if (n > 0) { const g = x.createRadialGradient(s.w[0], s.w[1], 0, s.w[0], s.w[1], 46); g.addColorStop(0, 'rgba(190,255,240,.95)'); g.addColorStop(1, 'rgba(40,220,200,0)'); x.globalAlpha = n; x.fillStyle = g; x.fillRect(s.w[0] - 46, s.w[1] - 46, 92, 92); }
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    });
  }

  ward() {
    const c = this.q('ward'), img = this.pic(c), x = c.getContext('2d'), R = Math.random;
    const P = (X, Y, Z) => { Y -= 2.05; let k = Math.cos(-0.4), s = Math.sin(-0.4); [X, Z] = [k * X - s * Z, s * X + k * Z]; k = Math.cos(0.36); s = Math.sin(0.36); return [600 + 116 * X, 425 - 116 * (k * Y - s * Z)]; };
    const rooms = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
      if (j === 2 && i === 3) continue;
      const a = (i - 2) * 2.2 + 0.05, b = a + 2.1, e = j * 1.5 + 0.06, f = e + 1.38;
      rooms.push({ q: [P(a, e, 1.05), P(b, e, 1.05), P(b, f, 1.05), P(a, f, 1.05)], th: 0.05 + R() * 0.85, l: 0, on: false, fx: 0 });
    }
    const pad = P(3.3, 3.1, 0);
    let next = 4;
    this.act(c, 24, (t, d) => {
      if (!this.shown(img)) return;
      const p = this.prog(c, 0.12, 0.5);
      x.clearRect(0, 0, 1200, 850);
      if (t > next) { next = t + 1.5 + R() * 3; const r = rooms[Math.floor(R() * rooms.length)]; if (r.on) r.fx = R() < 0.5 ? 0.5 : 1.6; }
      rooms.forEach((r) => {
        const on = p > r.th;
        if (on && !r.on) r.fx = 0.45;
        r.on = on;
        r.fx = Math.max(0, r.fx - d);
        const target = !on ? 0 : r.fx > 0.6 ? 0.1 : r.fx > 0 ? (R() < 0.5 ? 0.25 : 1) : 1;
        r.l += (target - r.l) * 0.6;
        if (r.l > 0.985) return;
        x.fillStyle = 'rgba(26,12,52,' + (0.8 * (1 - r.l)).toFixed(3) + ')';
        x.beginPath();
        r.q.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])));
        x.fill();
      });
      const g = Math.pow(0.5 + 0.5 * Math.sin(t * 3), 3), h = x.createRadialGradient(0, 0, 0, 0, 0, 100);
      h.addColorStop(0, 'rgba(255,240,190,.95)');
      h.addColorStop(0.35, 'rgba(255,110,60,.5)');
      h.addColorStop(1, 'rgba(255,60,40,0)');
      x.save(); x.translate(pad[0], pad[1]); x.scale(1, 0.42); x.globalAlpha = g; x.fillStyle = h; x.fillRect(-100, -100, 200, 200); x.restore();
      x.globalAlpha = 1;
    });
  }

  farm() {
    const c = this.q('farm'), img = this.pic(c), W = 640, H = 300, G = 172, B = 292;
    const base = document.createElement('canvas');
    base.width = W; base.height = H;
    let x = base.getContext('2d'), sd = 7;
    const r = () => { sd = sd * 16807 % 2147483647; return sd / 2147483647; };
    const b = (X, Y, w, h, k) => { x.fillStyle = k; x.fillRect(X | 0, Y | 0, w, h); };
    const spr = (X, Y, rows, pal, flip) => rows.forEach((s, j) => [...s].forEach((q, i) => { if (pal[q]) b(X + (flip ? s.length - 1 - i : i), Y + j, 1, 1, pal[q]); }));
    [[62, '#F08A6C', '#FFB083', 0.011, 26, 3], [92, '#B4547A', '#D8707E', 0.017, 22, 9], [120, '#1C7C7C', '#35A08C', 0.023, 18, 21]].forEach(([y0, k, hl, f, a, s]) => { for (let i = 0; i < W; i += 2) { const h = y0 + Math.sin(i * f + s) * a + Math.sin(i * f * 2.7 + s) * a * 0.4, y = (h / 2 | 0) * 2; b(i, y, 2, G - y, k); b(i, y, 2, 2, hl); for (let j = 2; j < 18; j += 2) if ((i / 2 + j / 2) % 2 === 0 && r() > j / 18) b(i, y + j, 2, 2, hl); } });
    const pine = (X, Y, s, k, hl) => { for (let j = 0; j < s * 4; j++) { const w = (j % 6 + Math.floor(j / 6) * 2 + 1) | 0; b(X - w, Y - s * 4 + j, w * 2 + 1, 1, k); b(X - w, Y - s * 4 + j, Math.max(1, w * 0.5 | 0), 1, hl); } b(X - 1, Y, 3, 3, '#5A2230'); };
    for (let i = 0; i < 46; i++) { const X = r() * W, s = 5 + r() * 4 | 0; if (X > 250 && X < 420) continue; pine(X, G - 12 + r() * 10, s, '#0B4B50', '#17736E'); }
    b(0, G, W, 8, '#4DB57A');
    for (let i = 0; i < W; i += 2) { b(i, G - (r() * 3 | 0), 1, 3, r() > 0.5 ? '#8FE08E' : '#2E8F6C'); b(i, G + 6 + (r() * 4 | 0), 2, 3, '#2E8F6C'); }
    const wheat = [];
    for (let i = 20; i < 236; i += 5) wheat.push([i, 14 + (r() * 5 | 0)]);
    for (let i = 432; i < 612; i += 12) { b(i, G - 6, 1, 6, '#1F6E4E'); b(i - 3, G - 9, 3, 3, '#2FA36B'); b(i + 1, G - 10, 3, 4, '#2FA36B'); b(i - 1, G - 13, 3, 4, '#8FE08E'); b(i - 2, G - 3, 5, 3, '#E4502E'); b(i - 2, G - 3, 2, 1, '#FF9A7A'); }
    b(B, G - 46, 70, 46, '#D8402A'); for (let i = 0; i < 70; i += 7) b(B + i, G - 46, 1, 46, '#A82A24');
    for (let j = 0; j < 26; j++) b(B - 6 + j * 1.55 | 0, G - 46 - j, 82 - (j * 1.55 | 0) * 2, 1, j % 5 === 0 ? '#3A1240' : '#5B1D52');
    b(B - 6, G - 47, 82, 2, '#FFE9C9'); b(B + 24, G - 30, 22, 30, '#FFE9C9'); b(B + 26, G - 28, 18, 28, '#7A1F2B');
    for (let j = 0; j < 18; j++) { b(B + 26 + j, G - 28 + j * 1.5 | 0, 1, 2, '#FFE9C9'); b(B + 43 - j, G - 28 + j * 1.5 | 0, 1, 2, '#FFE9C9'); }
    b(B + 29, G - 62, 12, 10, '#FFE9C9'); b(B + 31, G - 60, 8, 6, '#FFC64A');
    [6, 54].forEach((q) => { b(B + q, G - 34, 10, 10, '#FFE9C9'); b(B + q + 1, G - 33, 8, 8, '#FFC64A'); b(B + q + 4, G - 33, 1, 8, '#FFE9C9'); });
    b(B + 78, G - 64, 20, 64, '#D9C3B8'); b(B + 78, G - 64, 6, 64, '#FFF0DC'); for (let j = 6; j < 64; j += 9) b(B + 78, G - 64 + j, 20, 1, '#A98A92');
    for (let j = 0; j < 9; j++) { const w = 20 - ((9 - j) * 0.9 | 0) * 2; b(B + 78 + (9 - j) * 0.9 | 0, G - 64 - j, w > 0 ? w : 2, 1, '#1C7C7C'); }
    const M = 258;
    for (let j = 0; j < 74; j++) { const w = j * 0.12 | 0; b(M - w, G - 74 + j, 1, 1, '#3A1240'); b(M + w + 1, G - 74 + j, 1, 1, '#3A1240'); if (j % 10 === 0) b(M - w, G - 74 + j, w * 2 + 2, 1, '#3A1240'); }
    for (let i = 400; i < 640; i += 14) { b(i, G - 12, 2, 12, '#FFE9C9'); b(i, G - 9, 14, 2, '#E9C9A8'); b(i, G - 4, 14, 2, '#E9C9A8'); }
    const soil = ['#7A3032', '#64262E', '#4F1D2A', '#3D1724', '#2A0F1B'];
    for (let j = 0; j < H - G - 8; j++) for (let i = 0; i < W; i += 2) { const d = j / (H - G - 8) * 4.6 + Math.sin(i * 0.03 + j * 0.02) * 0.25 + (r() - 0.5) * 0.55; b(i, G + 8 + j, 2, 1, soil[Math.max(0, Math.min(4, d | 0))]); }
    b(0, H - 14, W, 14, '#2A0F1B'); for (let i = 0; i < W; i += 2) b(i, H - 14 - (r() * 6 | 0), 2, 6, '#2A0F1B');
    for (let i = 0; i < 90; i++) { const X = r() * W | 0, Y = G + 18 + r() * 78 | 0, w = 3 + r() * 7 | 0; b(X, Y, w, 3, '#8C4A44'); b(X + 1, Y - 1, w - 2, 1, '#B87060'); b(X, Y + 3, w, 1, '#3D1724'); }
    const gems = [[60, 226, '#2FB8A8', '#B8FFF0', '#0E6A6C'], [190, 246, '#FF6A3C', '#FFD9A8', '#A8281F'], [330, 232, '#FFC64A', '#FFF6D0', '#C9782A'], [470, 250, '#2FB8A8', '#B8FFF0', '#0E6A6C'], [590, 224, '#FF6A3C', '#FFD9A8', '#A8281F'], [402, 268, '#7DA2FF', '#E0E9FF', '#2C4AA0'], [116, 266, '#FFC64A', '#FFF6D0', '#C9782A']];
    gems.forEach(([X, Y, k, h, d]) => [[0, 0], [6, 4]].forEach(([i, j]) => spr(X + i, Y + j, ['..hkk..', '.hhkkd.', 'hhkkkdd', '.hkkdd.', '..kkd..', '...k...'], { k, h, d })));
    spr(250, 238, ['.wwwww..', 'wwwwwww.', 'wkwwkww.', 'wwwwwww.', '.wwkww..', '.w.w.w..'], { w: '#FFE9C9', k: '#2A0F1B' }); for (let i = 0; i < 7; i++) { b(262 + i * 4, 240, 3, 2, '#FFE9C9'); b(263 + i * 4, 242, 1, 5 - (i >> 1), '#E9C9A8'); }
    spr(540, 262, ['nnnnnnnnnnnn', 'nyyyyyyyyyyn', 'nyooooooooyn', 'yyyyykkyyyyy', 'nooookkoooon', 'noooooooooon', 'nyyyyyyyyyyn'], { n: '#3A1240', y: '#FFC64A', o: '#C9782A', k: '#200812' });
    x = c.getContext('2d');
    const top = ['...yyyy...', '..yyyyyy..', 'yyyyyyyyyy', '..ssssss..', '..skssks..', '..ssssss..', '...ssss...', '..bbbbbb..', '.sbbwwbbs.', '.sbbbbbbs.', '..bbbbbb..', '..bbbbbb..'];
    const legs = [['..bb..bb..', '..bb..bb..', '..nn..nn..'], ['..bbb.bb..', '.bb....bb.', '.nn....nn.']];
    const man = { y: '#FFC64A', s: '#D9966C', k: '#200812', b: '#2C4AA0', w: '#FFE9C9', n: '#3A1240' }, hen = { r: '#E4502E', w: '#FFF6E0', o: '#FF9A2E' };
    const up = ['..r.....', '.ww....w', 'oww..www', '.wwwwwww', '..wwwww.', '...wwww.', '...o.o..'], peck = ['........', '.......w', '.....www', '..wwwwww', '.wwwwww.', 'owwwwww.', 'r..o.o..'];
    const tri = (v, p) => { const q = ((v % (2 * p)) + 2 * p) % (2 * p); return q < p ? [q, false] : [2 * p - q, true]; };
    this.act(c, 10, (t) => {
      x.clearRect(0, 0, W, H);
      x.drawImage(base, 0, 0);
      wheat.forEach(([i, h]) => { const s = Math.round(Math.sin(t * 1.9 - i * 0.045) * 1.6 + Math.sin(t * 3.1 + i) * 0.4), m = s / 2 | 0; b(i, G - h / 2, 1, h / 2 + 1, '#C9782A'); b(i + m, G - h, 1, h / 2 + 1, '#C9782A'); b(i - 1 + s, G - h - 5, 3, 7, '#FFC64A'); b(i - 1 + s, G - h - 5, 1, 7, '#FFE9A8'); b(i + 2 + m, G - h + 4, 1, 3, '#E89A35'); });
      for (let a = 0; a < 8; a++) for (let q = 4; q < 20; q++) { const A = a * Math.PI / 4 + t * 0.9; b(M + Math.cos(A) * q, G - 76 + Math.sin(A) * q, q > 8 ? 3 : 1, q > 8 ? 3 : 1, q % 3 ? '#FFE9C9' : '#E4502E'); }
      b(M - 1, G - 78, 4, 4, '#3A1240');
      const [fx, fl] = tri(t * 11, 190), walk = legs[(t * 5 | 0) % 2];
      spr(394 + fx, G - 20 - ((t * 5 | 0) % 2), top, man, fl); spr(394 + fx, G - 8, walk, man, fl);
      const [cx, cf] = tri(t * 5 + 20, 60), pk = Math.sin(t * 1.4) > 0.3 && (t * 4 | 0) % 2;
      spr(414 + cx, G - 9, pk ? peck : up, hen, !cf);
      gems.forEach(([X, Y], i) => { const s = (t * 0.7 + i * 0.37) % 2; if (s < 0.35) { const n = s < 0.12 || s > 0.24 ? 1 : 3; b(X + 3 - n, Y + 1, n * 2 + 1, 1, '#FFFFFF'); b(X + 3, Y + 1 - n, 1, n * 2 + 1, '#FFFFFF'); } });
      for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; if (q < 0.8) b(543 + i * 2 + Math.sin(q * 7 + i) * 3, 260 - q * 22, 2, 2, q < 0.3 ? '#FFF6D0' : '#FFC64A'); }
      if (Math.sin(t * 0.8) > 0.2) [6, 54].forEach((q) => { b(B + q + 1, G - 33, 3, 8, '#FFF0B8'); b(B + q + 5, G - 33, 4, 8, '#FFF0B8'); });
      for (let i = 0; i < 4; i++) { const X = (t * 17 + i * 13) % 760 - 60, Y = 44 + i % 2 * 6 + Math.sin(t + i) * 3 | 0, w = (t * 5 + i | 0) % 2; b(X, Y, 1, 1, '#5B1D52'); b(X - 2, Y - (w ? 1 : -1), 2, 1, '#5B1D52'); b(X + 1, Y - (w ? 1 : -1), 2, 1, '#5B1D52'); }
      x.globalCompositeOperation = 'destination-over';
      for (let i = 0; i < 4; i++) { const X = (t * (3 + i) + i * 190) % 780 - 90, Y = 34 + i * 11 % 26; b(X + 14, Y - 6, 26, 6, '#FFF8E6'); b(X + 4, Y, 56, 6, '#FFF8E6'); b(X, Y + 6, 68, 4, '#FFDDA6'); }
      x.globalCompositeOperation = 'source-over';
      if (c.style.opacity !== '1') { c.style.opacity = '1'; img.style.opacity = '0'; }
    });
  }

  embers() {
    const c = this.q('embers'), R = Math.random, e = Array.from({ length: 80 }, () => ({ x: R(), y: R() * 1.1, v: 0.05 + R() * 0.12, s: 1 + R() * 2.6, p: R() * 6.3 }));
    this.act(c, 30, (t, d) => {
      const x = this.fit(c, 0.75), W = c.width, H = c.height;
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighter';
      e.forEach((q) => {
        q.y -= q.v * d;
        if (q.y < 0.08) { q.y = 0.85 + R() * 0.2; q.x = R(); }
        const a = Math.min(1, (q.y - 0.08) * 2.4) * (0.55 + 0.45 * Math.sin(t * 5 + q.p)), X = (q.x + Math.sin(t * 0.8 + q.p) * 0.018) * W, Y = q.y * H;
        x.fillStyle = q.y > 0.6 ? '#FFE28A' : q.y > 0.35 ? '#FF9A2E' : '#FF5A2B';
        x.globalAlpha = Math.max(0, a) * 0.22; x.beginPath(); x.arc(X, Y, q.s * 3.4, 0, 7); x.fill();
        x.globalAlpha = Math.max(0, a); x.beginPath(); x.arc(X, Y, q.s, 0, 7); x.fill();
      });
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    });
  }
}

new Fall(document.querySelector('.page'));
})();
