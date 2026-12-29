{
  // Light fibres: gas (gold) rises, water (blue) sinks. Scrolling plays the story; WebGL2, no libraries.
  const root = document.documentElement,
    sec = document.getElementById('story'),
    cv = document.getElementById('fib'),
    stage = cv.parentElement,
    card = document.getElementById('pcard');
  const tx = [...document.querySelectorAll('#story .tx')],
    bar = document.getElementById('sbar'),
    rm = matchMedia('(prefers-reduced-motion:reduce)');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (gl) {
    const COMMON = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec4 a;layout(location=1) in vec4 b;
uniform vec2 uH;uniform float uT,uGrow,uDolly,uYaw,uRoll,uPx,uWid,uFoc,uDim;
uniform vec4 uF,uG,uHg,uTb,uIr;uniform vec3 uK;uniform vec2 uW;
const float PI=3.14159265;
float ease(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
float kk(float k,float r){return ease(k*1.35-r*.35);}
float ang0(){float t=a.x*2.-1.;float s=sign(t);t=abs(t);t=pow(t,.8);if(a.y<.55)t=(floor(t*7.)+.5+(a.z-.5)*.35)/7.;return s*t;}
vec3 fan(float q,float wall,out float hit){
 float L=uF.z*uH.x*(.62+.55*a.w),t=ang0(),th=t*uF.w*.5,ds=L*q/18.,s=0.;hit=0.;
 float az=(a.y-.5)*1.4,ca=cos(az);vec2 o=vec2((uF.x-.5)*2.*uH.x,(.5-uF.y)*2.*uH.y),p=o;
 for(int i=0;i<18;i++){
  s+=ds;float e=max(s-uG.x*uH.x,0.),r=e/(.3+.35*b.x);
  float hd=th*mix(1.-exp(-r),1.-exp(-r*r),b.y);
  hd+=uG.y*(.35+b.z)*sin(e*(1.6+2.*b.w)+a.w*6.283-uT*(.5+a.z)*1.4)*smoothstep(0.,L*.35,e);
  hd+=(t<0.?-1.:.55)*uG.z*e*e*.12+uG.w*th*.55*b.z*e;
  hd=clamp(hd,-1.6,1.6);
  p+=ds*vec2(-cos(hd)*ca,sin(hd));
  if(wall>-5.&&p.x<wall){hit=1.;break;}
 }
 return vec3(p,(o.x-p.x)*sin(az)*.5);
}
vec3 glass(float q){
 float g=(floor(a.x*84.)+.5)/84.*2.*PI+uT*.16,r=uHg.x*(.94+.1*b.x),h=uHg.y;
 vec3 p=mix(vec3(r*cos(g),h,r*sin(g)),vec3(r*cos(g+uHg.z),-h,r*sin(g+uHg.z)),q);
 float c=cos(.3),s=sin(.3);p.yz=mat2(c,s,-s,c)*p.yz;p.y+=uHg.w;return p;}
vec3 path(float q){
 float w=smoothstep(.2,.8,q),R=uH.y*.5,x=(q*2.-1.)*(uH.x*.75+1.6);
 return vec3(-x-sin(2.*PI*w)*R*1.3,(1.-cos(2.*PI*w))*R-.45*uH.y+.18*sin(q*5.),(q-.5)*1.5);}
vec3 tube(float q){
 vec3 c=path(q),t=normalize(path(q+.004)-path(q-.004)),n=normalize(cross(t,vec3(.1,.05,1.))),m=cross(t,n);
 float f=a.x*2.*PI+q*15.+uT*.5,r=uTb.x*(.75+.35*b.x);
 vec3 p=c+r*(cos(f)*n+sin(f)*m);return p*uTb.y+vec3(uTb.zw,0.);}
vec3 iris(float q){
 float g=a.x*2.*PI+uT*.06,r=mix(uIr.x,uIr.y*(.8+.3*b.x),q);
 return vec3(r*cos(g),r*sin(g)*cos(uIr.z)+uIr.w,r*sin(g)*sin(uIr.z)+.25*q);}
vec3 at(float q){
 float h;vec3 p=vec3(0);float k1=kk(uK.x,b.w),k2=kk(uK.y,b.x),k3=kk(uK.z,b.z);
 if(k1<1.)p=fan(q,-9.,h);
 if(k1>0.&&k2<1.)p=mix(p,glass(q),k1);
 if(k2>0.&&k3<1.)p=mix(p,tube(q),k2);
 if(k3>0.)p=mix(p,iris(q),k3);
 return p;}
vec3 cam(vec3 p){
 float c=cos(uRoll),s=sin(uRoll);p.xy=mat2(c,s,-s,c)*p.xy;
 c=cos(uYaw);s=sin(uYaw);p.xz=mat2(c,s,-s,c)*p.xz;
 float w=6.-(p.z+uDolly);return vec3(p.xy*6./(max(w,.2)*uH),w);}
`;
    const VS =
      COMMON +
      `
uniform int uSeg;out vec2 v;out vec3 vc;out float va;
void main(){
 float q=float(gl_VertexID/2)/float(uSeg),sd=float(gl_VertexID&1)*2.-1.,e=1./float(uSeg);
 vec3 p=cam(at(q)),p0=cam(at(max(q-e,0.))),p1=cam(at(min(q+e,1.)));
 vec2 d=(p1.xy-p0.xy)*uH;d=length(d)>1e-6?normalize(d):vec2(1,0);vec2 n=vec2(-d.y,d.x);
 float w=max(p.z,.2),wd=uWid*(6./w)*(.55+.9*b.z),bl=min(abs(w-uFoc)*1.5,26.),full=min(wd+bl,34.);
 gl_Position=vec4(p.xy+n*sd*full*uPx/uH,0.,1.);
 v=vec2(sd,q);
 float al=(.35+1.1*b.y*b.y+.25*a.z)*wd/full;
 al*=smoothstep(uGrow+.001,uGrow-.08,q)*smoothstep(.25,.9,w);
 al*=1.-smoothstep(.9,1.,q)*(1.-uK.x);
 float ra=(a.w-.5)*.05,fx=p.x*.5+.5;
 al*=mix(1.,mix(.13,1.,smoothstep(uW.x-.012,uW.x+.012,fx+ra)),uW.y);
 float rim=cos(a.x*2.*PI+q*15.+uT*.5);al*=mix(1.,.02+.2*pow(.5+.5*rim,2.),min(1.,uK.y*3.)*(1.-kk(uK.z,b.z)));
 al*=mix(1.,mix(.3,1.,smoothstep(0.,.35,abs(q-.5))),kk(uK.x,b.w)*(1.-kk(uK.y,b.x))*smoothstep(1.2,2.6,uHg.z));
 al*=mix(1.,(1.2-q*.9),uK.z);
 al*=mix(mix(.06,1.,smoothstep(0.,.22+uG.x*.45,q)),1.,kk(uK.x,b.w));
 va=al*uDim;
 float fl=.55+.45*sin(q*(8.+b.x*8.)-uT*(1.2+a.z*1.6)+a.w*6.283);
 vec3 gA=vec3(.82,.36,.02),gB=vec3(1.,.70,.24),wA=vec3(.035,.26,.95),wB=vec3(.5,.85,1.);
 bool wt=a.x<.5;vc=mix(wt?wA:gA,wt?wB:gB,fl*.55*(1.-q*.5));
}`;
    const FS = `#version 300 es
precision highp float;in vec2 v;in vec3 vc;in float va;out vec4 o;
void main(){float x=v.x*v.x;float g=exp(-x*4.)-.018,c=exp(-x*16.);o=vec4((vc*g+mix(vc,vec3(1.,.95,.85)*vc.g,.45)*c*.6)*va,1.);}`;
    const VP =
      COMMON +
      `
out vec2 v;out vec3 vc;out float va;
void main(){
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;v=c;float h;bool wall=a.z<.68;float tw=.6+.4*sin(uT*(1.+2.*b.x)+a.w*20.);
 float wx=((uW.x-(a.w-.5)*.05)*2.-1.)*uH.x;
 vec3 p;float al;
 if(wall&&uW.y>.01){p=fan(1.,wx,h);al=h*uW.y*(.5+1.1*b.x);}
 else{float q=fract(b.y+uT*(.02+.05*b.x));p=at(q);al=.8*tw*smoothstep(uGrow,uGrow-.1,q)*smoothstep(0.,.1,q)*smoothstep(1.,.85,q);}
 p=cam(p);float w=max(p.z,.2),big=step(.93,b.w),sz=min((2.6+b.z*b.z*8.)*(6./w),15.);
 if(big>.5){sz=min(sz*7.,90.);al*=.12;}
 gl_Position=vec4(p.xy+c*sz*uPx/uH,0.,1.);va=al*uDim*smoothstep(.3,1.,w);
 vc=a.x<.5?vec3(.25,.62,1.):vec3(1.,.72,.3);
}`;
    const FP = `#version 300 es
precision highp float;in vec2 v;in vec3 vc;in float va;out vec4 o;void main(){float r=dot(v,v);if(r>1.)discard;o=vec4((vc*exp(-r*3.5)+vec3(1.)*exp(-r*18.)*.8)*(1.-r)*va,1.);}`;
    const VQ = `#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
    const FB = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D s;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(s,v).rgb*.204;c+=(texture(s,v+d*1.41).rgb+texture(s,v-d*1.41).rgb)*.304;c+=(texture(s,v+d*3.29).rgb+texture(s,v-d*3.29).rgb)*.094;o=vec4(c,1.);}`;
    const FC = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D s,m,l;uniform float gx;out vec4 o;void main(){vec3 c=texture(s,v).rgb+texture(m,v).rgb*.45+texture(l,v).rgb*.6;c=1.-exp(-c*1.05);c=pow(c,vec3(.72));
vec3 bg=mix(vec3(.023,.051,.129),vec3(.046,.098,.235),smoothstep(1.1,0.,distance(v,vec2(gx,.6))));float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)/255.;o=vec4(bg*(1.-max(c.r,max(c.g,c.b))*.7)+c+n,1.);}`;
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const pg = (a, b) => {
      const p = gl.createProgram(),
        x = sh(gl.VERTEX_SHADER, a),
        y = sh(gl.FRAGMENT_SHADER, b);
      gl.attachShader(p, x);
      gl.attachShader(p, y);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        console.error(gl.getShaderInfoLog(x), gl.getShaderInfoLog(y), gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
        const k = gl.getActiveUniform(p, i).name;
        u[k] = gl.getUniformLocation(p, k);
      }
      return { p, u };
    };
    let S,
      B,
      Q,
      C,
      vao,
      none,
      hf,
      fb = [],
      W = 0,
      H = 0,
      NS = 440,
      lost = false;
    const setup = () => {
      hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      S = pg(VS, FS);
      B = pg(VP, FP);
      Q = pg(VQ, FB);
      C = pg(VQ, FC);
      let z = 7;
      const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647,
        N = 520,
        d = new Float32Array(N * 8).map(rnd);
      none = gl.createVertexArray();
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      for (const i of [0, 1]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      fb = [];
      W = 0;
    };
    const tgt = (w, h) => {
      const t = gl.createTexture(),
        f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        hf ? gl.RGBA16F : gl.RGBA8,
        w,
        h,
        0,
        gl.RGBA,
        hf ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        null,
      );
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, w, h };
    };
    let q = 1;
    const size = () => {
      const r = stage.getBoundingClientRect(),
        d = Math.min(devicePixelRatio || 1, 1.6) * q,
        w = Math.round(r.width * d),
        h = Math.round(r.height * d);
      if (!w || !h) return false;
      if (w === W && h === H) return true;
      W = cv.width = w;
      H = cv.height = h;
      fb.forEach(f => {
        gl.deleteTexture(f.t);
        gl.deleteFramebuffer(f.f);
      });
      const a = [w >> 2 || 1, h >> 2 || 1],
        b = [w >> 3 || 1, h >> 3 || 1];
      fb = [tgt(w, h), tgt(...a), tgt(...a), tgt(...b), tgt(...b)];
      return true;
    };
    // Monotone keyframe tracks: [position, value, position, value, ...]
    const tr = (k, x) => {
      const n = k.length / 2;
      if (x <= k[0]) return k[1];
      if (x >= k[2 * n - 2]) return k[2 * n - 1];
      let i = 0;
      while (x > k[2 * i + 2]) i++;
      const X = j => k[2 * j],
        Y = j => k[2 * j + 1],
        D = j => (Y(j + 1) - Y(j)) / (X(j + 1) - X(j)),
        M = j => {
          if (j <= 0 || j >= n - 1) return 0;
          const a = D(j - 1),
            b = D(j);
          return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
        };
      const h = X(i + 1) - X(i),
        t = (x - X(i)) / h,
        t2 = t * t,
        t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * Y(i) +
        (t3 - 2 * t2 + t) * h * M(i) +
        (3 * t2 - 2 * t3) * Y(i + 1) +
        (t3 - t2) * h * M(i + 1)
      );
    };
    const U = (P, n, ...v) => {
      const l = P.u[n];
      if (l) gl['uniform' + v.length + 'f'](l, ...v);
    };
    const draw = (p, T, grow) => {
      if (!size()) return;
      const asp = W / H,
        HH = 6 * Math.tan(Math.PI / 12),
        HW = HH * asp,
        por = asp < 0.95,
        dpr = W / stage.clientWidth;
      const set = P => {
        gl.useProgram(P.p);
        U(P, 'uH', HW, HH);
        U(P, 'uT', T);
        U(P, 'uGrow', grow * 1.08);
        U(P, 'uPx', (HW / W) * 2);
        U(P, 'uWid', tr([0, 1.15, 0.2, 1.5, 0.34, 1.3, 0.5, 1.5, 0.66, 1.5, 0.85, 1.3], p) * dpr);
        const dl = tr(
          [
            0, 0, 0.05, 0.35, 0.13, 2.5, 0.2, 2.7, 0.33, 0.5, 0.45, 0, 0.7, 0, 0.77, 0.6, 0.85, 2.3, 0.9, 0.9,
            0.96, 0,
          ],
          p,
        );
        U(P, 'uDolly', dl);
        U(P, 'uFoc', 6 - dl * 0.9);
        U(P, 'uYaw', tr([0, 0, 0.15, 0.2, 0.32, 0.08, 0.42, 0], p));
        U(P, 'uRoll', tr([0.3, 0, 0.4, -0.45, 0.52, 0], p));
        U(
          P,
          'uDim',
          tr([0, 1, 0.13, 0.8, 0.3, 0.9, 0.5, 0.85, 0.8, 1, 0.92, 1, 1, 0.7], p) * (por ? 0.8 : 1),
        );
        U(
          P,
          'uF',
          por ? 1.06 : tr([0, 1.02, 0.3, 1.05], p),
          tr([0, por ? 0.27 : 0.52, 0.14, por ? 0.36 : 0.7, 0.32, por ? 0.3 : 0.46], p),
          (por ? 3.4 : 2.1) * tr([0.14, 1, 0.32, 0.86], p),
          (por ? 1.6 : 2.05) * tr([0.14, 1, 0.32, 1.12], p),
        );
        U(
          P,
          'uG',
          tr([0.13, 0, 0.3, por ? 0.5 : 0.42], p),
          tr([0, 0.1, 0.14, 0.24, 0.34, 0.13], p),
          tr([0.12, 0, 0.3, 1.3], p),
          tr([0, 0, 0.14, 0.35], p),
        );
        U(P, 'uK', tr([0.38, 0, 0.52, 1], p), tr([0.65, 0, 0.75, 1], p), tr([0.81, 0, 0.9, 1], p));
        const m = por ? 0.62 : 1;
        U(
          P,
          'uHg',
          m * tr([0.4, 1.05, 0.6, 1.3, 0.68, 0.08], p),
          HH * (por ? 0.44 : 0.5),
          tr([0.4, 0.6, 0.62, 2.8], p),
          HH * (por ? 0.36 : 0.33),
        );
        U(
          P,
          'uTb',
          por ? 0.11 : 0.15,
          (por ? 0.72 : 0.9) * tr([0.68, 0.8, 0.8, 1, 0.88, 1.25], p),
          0,
          (por ? 0.25 : 0.15) * HH,
        );
        U(
          P,
          'uIr',
          m * tr([0.82, 0.05, 0.91, 0.2, 1, 0.5], p),
          m * tr([0.82, 0.12, 0.91, 1.05, 1, 2.1], p),
          tr([0.88, 0.9, 1, 0.55], p),
          HH * (por ? 0.3 : 0.22),
        );
        U(
          P,
          'uW',
          por ? tr([0, -0.02, 0.14, 0.1], p) : tr([0, 0.46, 0.14, 0.53], p),
          tr([0, 1, 0.18, 0.9, 0.3, 0], p) * Math.min(1, Math.max(0, (grow - 0.75) * 4)),
        );
      };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0].f);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const seg = por ? 72 : 88,
        n = Math.round((por ? 0.62 : 1) * NS);
      set(S);
      gl.uniform1i(S.u.uSeg, seg);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (seg + 1) * 2, n);
      set(B);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(n, 300));
      gl.disable(gl.BLEND);
      gl.bindVertexArray(none);
      gl.useProgram(Q.p);
      gl.activeTexture(gl.TEXTURE0);
      const blur = (s, d, x, y) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, d.f);
        gl.viewport(0, 0, d.w, d.h);
        gl.bindTexture(gl.TEXTURE_2D, s.t);
        gl.uniform2f(Q.u.d, x / d.w, y / d.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const [A, m1, m2, l1, l2] = fb;
      blur(A, m2, 1, 0);
      blur(m2, m1, 0, 1);
      blur(m1, l2, 1, 0);
      blur(l2, l1, 0, 1);
      blur(l1, l2, 2, 0);
      blur(l2, l1, 0, 2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.useProgram(C.p);
      [A, m1, l1].forEach((f, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, f.t);
        gl.uniform1i(C.u['sml'[i]], i);
      });
      gl.uniform1f(C.u.gx, p < 0.4 ? 0.8 : 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const SH = [
      [-1, -0.5, 0.07, 0.13],
      [0.19, 0.25, 0.34, 0.39],
      [0.47, 0.53, 0.62, 0.67],
    ];
    const copy = (p, live) => {
      tx.forEach((e, i) => {
        if (!live) {
          e.style.cssText = '';
          return;
        }
        const [a, b, c, d] = SH[i],
          o = Math.min(1, Math.max(0, (p - a) / (b - a))) * (1 - Math.min(1, Math.max(0, (p - c) / (d - c)))),
          y = (1 - Math.min(1, Math.max(0, (p - a) / (b - a)))) * 40 - Math.max(0, (p - c) / (d - c)) * 90;
        e.style.opacity = o;
        e.style.transform = `translateY(${Math.max(-140, y)}px)`;
        e.style.pointerEvents = o > 0.5 ? '' : 'none';
      });
      bar.style.opacity = live && p < 0.03 ? 1 : 0;
      if (!live) card.style.transform = '';
      else {
        const r = (innerHeight - card.parentElement.getBoundingClientRect().top) / innerHeight,
          k = 1 - Math.min(1, Math.max(0, r / 0.85)),
          e = k * k * (3 - 2 * k);
        card.style.transform = e > 0.001 ? `perspective(1400px) rotateX(${e * 38}deg)` : '';
      }
    };
    let live = false,
      sm = null,
      last = 0,
      t0 = 0,
      raf = 0,
      slow = 0,
      cnt = 0;
    const where = () => {
      const r = sec.getBoundingClientRect(),
        run = card.parentElement.offsetTop - stage.offsetHeight * 0.25;
      return Math.min(1, Math.max(0, (stage.getBoundingClientRect().top - r.top) / Math.max(1, run)));
    };
    const vis = () => {
      const r = stage.getBoundingClientRect();
      return r.height > 0 && r.bottom > 0 && r.top < innerHeight && !document.hidden && !lost;
    };
    const frame = t => {
      raf = 0;
      if (!live) return;
      if (!vis()) {
        last = 0;
        return;
      }
      const dt = last ? t - last : 16;
      last = t;
      t0 = t0 || t;
      const p = where();
      sm = sm === null ? p : p + (sm - p) * Math.exp(-Math.min(dt, 100) / 140);
      const g = Math.min(1, (t - t0) / 2100);
      draw(sm, (t - t0) / 1000 + 3, 1 - Math.pow(1 - g, 2.4));
      copy(sm, true);
      if (t - t0 > 2500) {
        slow += dt;
        if (++cnt === 40) {
          const f = slow / 40;
          slow = cnt = 0;
          if (f > 26 && q > 0.5) {
            q = Math.max(0.5, q * 0.8);
            NS = Math.max(200, Math.round(NS * 0.85));
          }
        }
      }
      kick();
    };
    const kick = () => {
      if (!raf && live) raf = requestAnimationFrame(frame);
    };
    const still = () => {
      const go = () => {
        if (!live && !lost && !window.__film && stage.offsetHeight) {
          draw(0, 6, 1);
          copy(0, false);
        }
      };
      go();
      requestAnimationFrame(go);
    };
    const mode = () => {
      live = !rm.matches;
      root.classList.toggle('live', live);
      last = 0;
      live ? kick() : still();
    };
    setup();
    mode();
    rm.addEventListener('change', mode);
    addEventListener('scroll', kick, { passive: true });
    document.addEventListener('visibilitychange', kick);
    addEventListener('hashchange', () => {
      sm = null;
      live ? kick() : still();
    });
    new ResizeObserver(() => (live ? kick() : still())).observe(stage);
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
    });
    cv.addEventListener('webglcontextrestored', () => {
      lost = false;
      setup();
      live ? kick() : still();
    });
    tx[0].addEventListener('focusin', () => {
      if (live && +tx[0].style.opacity < 0.5) scrollTo({ top: 0, behavior: 'instant' });
    });
    if (/[?&]film/.test(location.search))
      window.__film = (p, T, g = 1) => {
        live = false;
        root.classList.add('live');
        draw(p, T, g);
        copy(p, true);
      };
  }
}
