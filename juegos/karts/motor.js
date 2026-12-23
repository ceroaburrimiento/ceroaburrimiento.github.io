/* =========================================================
   KARTS · MOTOR 3D (WebGL2, sin librerías)
   Luces, sombras, suelo mojado que refleja, resplandor (bloom),
   niebla, partículas y desenfoque de movimiento.
   ========================================================= */
"use strict";
/* ---------- Cuentas con vectores y matrices ---------- */
const sum3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const res3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = (a) => Math.hypot(a[0], a[1], a[2]);
const uni = (a) => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mez = (a, b, t) => (typeof a === "number" ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t));
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
function azar(s) { let a = s >>> 0; return (min = 0, max = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return min + ((t ^ (t >>> 14)) >>> 0) / 4294967296 * (max - min); }; }
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  mueve: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  escala: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  ejes: (x, y, z, p) => [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1],
  de: (...l) => l.reduce(M.mul),
  punto: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
  dir: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]],
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
  orto(s, n, f) { return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; },
  mira(e, t, u) { const z = uni(res3(e, t)), x = uni(cruz(u, z)), y = cruz(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, e), -punto(y, e), -punto(z, e), 1]; },
};

/* ---------- Mallas: se construyen con piezas ---------- */
// Cada punto: sitio 3, normal 3, color 3, dibujo 2, material 3 (luz propia, brillo, tipo)
class Malla {
  constructor() { this.v = []; this.i = []; this.m = M.id(); this.c = [1, 1, 1]; this.luz = 0; this.brillo = .3; this.tipo = 0; }
  pinta(c, luz = 0, brillo = .3, tipo = 0) { this.c = typeof c === "string" ? hex(c) : c; this.luz = luz; this.brillo = brillo; this.tipo = tipo; return this; }
  en(m) { this.m = m; return this; }
  pt(p, n, u = 0, w = 0) { const q = M.punto(this.m, p), k = uni(M.dir(this.m, n)); this.v.push(q[0], q[1], q[2], k[0], k[1], k[2], this.c[0], this.c[1], this.c[2], u, w, this.luz, this.brillo, this.tipo); return this.v.length / 14 - 1; }
  cara4(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  cuad(a, b, c, d, u = [0, 0, 1, 0, 1, 1, 0, 1], n) { n = n || uni(cruz(res3(b, a), res3(d, a))); this.cara4(this.pt(a, n, u[0], u[1]), this.pt(b, n, u[2], u[3]), this.pt(c, n, u[4], u[5]), this.pt(d, n, u[6], u[7])); }
  caja(w, h, d) { // con medidas reales en el dibujo (metros)
    const x = w / 2, y = h / 2, z = d / 2;
    this.cuad([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [0, 0, w, 0, w, h, 0, h]); this.cuad([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z], [0, 0, w, 0, w, h, 0, h]);
    this.cuad([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], [0, 0, d, 0, d, h, 0, h]); this.cuad([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], [0, 0, d, 0, d, h, 0, h]);
    this.cuad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [0, 0, w, 0, w, d, 0, d]); this.cuad([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [0, 0, w, 0, w, d, 0, d]);
    return this;
  }
  // Superficie cualquiera f(u,v) → punto; las normales salen solas
  sup(f, nu, nv, dentro) {
    const e = 1e-3, base = this.v.length / 14;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = f(u, v), du = res3(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = res3(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))); let n = cruz(du, dv);
      if (largo(n) < 1e-10) n = res3(p, dentro || [0, 0, 0]); n = uni(n); if (dentro && punto(n, res3(p, dentro)) < 0) n = por3(n, -1);
      this.pt(p, n, u, v);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i; this.cara4(a, a + 1, a + nu + 2, a + nu + 1); }
    return this;
  }
  // Caja redondeada; «dob» la deforma (para dar forma a la carrocería)
  rbox(w, h, d, r, dob, n = 4) {
    const H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0], H[1], H[2]); const g = dob || ((p) => p);
    const linea = (l) => { const o = []; for (let k = 0; k <= n; k++) o.push(-l + r * (1 - Math.cos(k / n * Math.PI / 2)) * 1); const m = dob ? 5 : 1; for (let k = 1; k <= m; k++) o.push(-l + r + (2 * l - 2 * r) * k / m); for (let k = n - 1; k >= 0; k--) o.push(l - r * (1 - Math.cos(k / n * Math.PI / 2))); return o; };
    const redondo = (p) => { const q = p.map((v, k) => lim(v, -(H[k] - r), H[k] - r)), u = res3(p, q), l = largo(u); return l < 1e-9 ? p : sum3(q, u, r / l); };
    for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
      const a = (e + 1) % 3, b = (e + 2) % 3, A = linea(H[a]), B = linea(H[b]), base = this.v.length / 14, P = (x, y) => { const p = [0, 0, 0]; p[e] = s * H[e]; p[a] = lim(x, -H[a], H[a]); p[b] = lim(y, -H[b], H[b]); return p; };
      for (const y of B) for (const x of A) {
        const p = redondo(P(x, y)), t = 1e-3, sa = x > 0 ? -t : t, sb = y > 0 ? -t : t, p1 = redondo(P(x + sa, y)), p2 = redondo(P(x, y + sb)), G = g(p);
        let N = cruz(res3(g(p1), G), res3(g(p2), G)); if (largo(N) < 1e-12) N = p; if (sa * sb * s < 0) N = por3(N, -1);
        this.pt(G, N, .5 + p[a] / H[a] / 2, .5 + p[b] / H[b] / 2);
      }
      for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const q = base + j * A.length + i; this.cara4(q, q + 1, q + A.length + 1, q + A.length); }
    }
    return this;
  }
  // Pieza de torno: perfil [[radio, alto]…]
  torno(perfil, seg = 24) {
    const n = perfil.length;
    for (let j = 0; j < n - 1; j++) {
      const a = perfil[j], b = perfil[j + 1], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, nr = d[1] / l, ny = -d[0] / l, base = this.v.length / 14;
      const liso = (k) => { const q = perfil[k - 1], z = perfil[k + 1]; if (!q || !z) return null; const e = [perfil[k][0] - q[0], perfil[k][1] - q[1]], f = [z[0] - perfil[k][0], z[1] - perfil[k][1]], le = Math.hypot(...e) || 1, lf = Math.hypot(...f) || 1; return (e[0] * f[0] + e[1] * f[1]) / le / lf > .6 ? [e[1] / le + f[1] / lf, -e[0] / le - f[0] / lf] : null; };
      const na = liso(j) || [nr, ny], nb = liso(j + 1) || [nr, ny];
      for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t); this.pt([a[0] * c, a[1], a[0] * s], [na[0] * c, na[1], na[0] * s], i / seg, j / (n - 1)); this.pt([b[0] * c, b[1], b[0] * s], [nb[0] * c, nb[1], nb[0] * s], i / seg, (j + 1) / (n - 1)); }
      for (let i = 0; i < seg; i++) { const q = base + i * 2; this.cara4(q, q + 1, q + 3, q + 2); }
    }
    return this;
  }
  bola(r, sx = 1, sy = 1, sz = 1, n = 20) { return this.sup((u, v) => { const a = u * TAU, b = (v - .5) * Math.PI; return [Math.cos(a) * Math.cos(b) * r * sx, Math.sin(b) * r * sy, Math.sin(a) * Math.cos(b) * r * sz]; }, n, Math.ceil(n * .6), [0, 0, 0]); }
  toro(R, r, n = 32, k = 10, arco = 1, ini = 0) { const base = this.v.length / 14; for (let j = 0; j <= n; j++) { const a = (ini + j / n * arco) * TAU; for (let i = 0; i <= k; i++) { const b = i / k * TAU, q = R + Math.cos(b) * r; this.pt([Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * r], [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], j / n, i / k); } } for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const q = base + j * (k + 1) + i; this.cara4(q, q + 1, q + k + 2, q + k + 1); } return this; }
  tubo(pts, r, k = 8) { // tubería que sigue unos puntos
    const base = this.v.length / 14, n = pts.length; let d = 0;
    for (let j = 0; j < n; j++) { const f = uni(res3(pts[Math.min(n - 1, j + 1)], pts[Math.max(0, j - 1)])), x = uni(cruz(f, Math.abs(f[1]) > .95 ? [1, 0, 0] : [0, 1, 0])), y = cruz(x, f); if (j) d += largo(res3(pts[j], pts[j - 1])); for (let i = 0; i <= k; i++) { const a = i / k * TAU, q = sum3(por3(x, Math.cos(a)), y, Math.sin(a)); this.pt(sum3(pts[j], q, r), q, d, i / k); } }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < k; i++) { const q = base + j * (k + 1) + i; this.cara4(q, q + 1, q + k + 2, q + k + 1); }
    return this;
  }
}

/* ---------- Programas de la tarjeta gráfica ---------- */
const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform float uT; uniform int uDia; uniform vec3 uSol, uSolC;
float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ruido(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 cielo(vec3 d){
  float y=max(d.y,0.);
  if(uDia==0){
    vec3 c=mix(vec3(.090,.016,.105),vec3(.014,.010,.062),smoothstep(0.,.30,y)); c=mix(c,vec3(.003,.004,.022),smoothstep(.2,.85,y));
    c+=vec3(.42,.07,.20)*exp(-y*15.)*.42+vec3(.01,.12,.22)*exp(-y*8.)*(.5+.5*sin(atan(d.x,d.z)*2.+1.))*.45;
    float n=fbm(d.xz/(y+.13)*1.15+uT*.012); c+=mix(vec3(.05,.02,.10),vec3(.22,.05,.17),exp(-y*4.))*smoothstep(.45,.85,n)*smoothstep(.02,.2,y)*.6;
    vec2 g=d.xz/(1.+d.y)*170.; vec2 k=floor(g); float s=h2(k); vec2 f=fract(g)-.5; c+=vec3(.8,.9,1.)*step(.985,s)*smoothstep(.16,.0,length(f))*smoothstep(.05,.4,y)*(1.-smoothstep(.45,.7,n))*(1.+sin(uT*3.+s*900.))*.8;
    float m=dot(d,uSol); vec3 a=normalize(cross(uSol,vec3(0,1,0))),b=cross(a,uSol); vec2 q=vec2(dot(d,a),dot(d,b))/.085; float r=length(q);
    if(m>0.){float cr=fbm(q*2.3+4.); c=mix(c,vec3(1.,.90,.78)*(1.15-.55*smoothstep(.35,.7,cr))*1.5,smoothstep(1.,.965,r)); c+=vec3(.55,.40,.75)*exp(-max(r-1.,0.)*1.1)*.30+vec3(.30,.18,.55)*exp(-max(r-1.,0.)*.28)*.16;}
    return c;
  }
  if(uDia==4) return vec3(step(900.,uT)*4.);
  if(uDia==3){ // espacio: nebulosas y estrellas por todas partes
    float n=fbm(d.xz*1.7+d.y*2.1+7.),n2=fbm(d.zy*2.2-d.x*1.4+3.); vec3 c=vec3(.006,.006,.024)+vec3(.30,.04,.34)*smoothstep(.42,.85,n)*.8+vec3(.02,.20,.42)*smoothstep(.45,.88,n2)*.8+vec3(.9,.42,.20)*pow(max(n*n2-.20,0.),1.4)*1.5;
    vec3 a=abs(d); vec2 g=a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z; for(int i=0;i<2;i++){vec2 q=g*(i==0?70.:150.)+float(i)*17.,k=floor(q),f=fract(q)-.5; float s=h2(k+3.); c+=mix(vec3(.65,.8,1.),vec3(1.,.8,.6),h2(k+9.))*step(i==0?.975:.955,s)*smoothstep(i==0?.20:.24,.0,length(f))*(i==0?2.2:.8)*(1.+.5*sin(uT*2.+s*900.));}
    float m=max(dot(d,uSol),0.); return c+uSolC*(pow(m,1400.)*9.+pow(m,60.)*.22+pow(m,6.)*.05);
  }
  vec3 c=mix(vec3(.55,.80,1.),vec3(.10,.34,.86),pow(y,.6)); if(uDia==2) c=mix(vec3(.62,.30,.13),vec3(.16,.07,.05),pow(y,.45));
  float m=max(dot(d,uSol),0.); c+=uSolC*(pow(m,900.)*6.+pow(m,24.)*.14+pow(m,4.)*.05);
  if(uDia==1){float n=fbm(d.xz/(y+.22)*1.1+uT*.01); c=mix(c,vec3(1.05,1.02,1.),smoothstep(.48,.74,n)*smoothstep(.02,.16,y)*.92);}
  return c;
}
`;
const BARATO = `vec3 cieloS(vec3 d){ if(uDia==3) return vec3(.022,.014,.060)+vec3(.13,.03,.18)*pow(.5+.5*d.x,2.)*.7+vec3(.02,.09,.18)*pow(.5-.5*d.x,2.)*.7; if(uDia==4) return vec3(.05,.045,.09); if(uDia!=0) return cielo(d); float y=max(d.y,0.); vec3 c=mix(vec3(.090,.016,.105),vec3(.014,.010,.062),smoothstep(0.,.30,y)); c=mix(c,vec3(.003,.004,.022),smoothstep(.2,.85,y)); return c+vec3(.42,.07,.20)*exp(-y*15.)*.42+vec3(.01,.12,.22)*exp(-y*8.)*(.5+.5*sin(atan(d.x,d.z)*2.+1.))*.45; }
`;
const VS = COMUN + `layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in vec3 aM;
uniform mat4 uVP,uW,uSh; out vec3 vP,vN,vC,vM;out vec2 vU;out vec4 vS;
void main(){vec3 q=aP;if(aM.z>14.5&&aM.z<15.5)q.y+=abs(sin(uT*(7.+aM.y*3.)+aM.y*40.))*.38*aM.x;vec4 w=uW*vec4(q,1.);vP=w.xyz;vN=mat3(uW)*aN;vC=aC;vU=aU;vM=aM;vS=uSh*vec4(vP+normalize(vN)*.05,1.);gl_Position=uVP*w;}`;
const FS = COMUN + BARATO + `in vec3 vP,vN,vC,vM;in vec2 vU;in vec4 vS;out vec4 o;
uniform vec3 uOjo,uTinta,uTinta2,uBorA,uBorB; uniform float uClip,uPlano,uFrena,uNiebla,uCopia,uFant; uniform vec2 uRes; uniform sampler2D uAtlas,uRef; uniform sampler2DShadow uSomb;
uniform vec4 uL[14]; uniform vec3 uLc[14]; uniform int uLn; uniform vec4 uK[8]; uniform vec3 uKc[8],uKf[8]; uniform float uFaros;
uniform float uCal; float sombra(){ if(uCal<.5) return 1.; vec3 q=vS.xyz/vS.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.; if(uCal<1.5) return texture(uSomb,vec3(q.xy,q.z-.002)); float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSomb,vec3(q.xy+vec2(i,j)*1.4/float(textureSize(uSomb,0).x),q.z-.0009));return s/9.;}
vec3 entorno(vec3 r){ // lo que se refleja en lo que brilla
  vec3 c=cieloS(normalize(vec3(r.x,abs(r.y),r.z)));
  if(uDia==0){float a=atan(r.x,r.z),k=floor(a*9.),h=h1(k*7.3)*.5+.08; float e=smoothstep(h,h-.04,r.y)*smoothstep(-.25,.0,r.y); vec3 n=mix(vec3(1.,.12,.55),vec3(.08,.75,1.),step(.5,h1(k*3.1)));n=mix(n,vec3(1.,.62,.22),step(.72,h1(k*5.7))); float w=step(.45,h2(floor(vec2(a*90.,r.y*46.)))); c=mix(c,n*(.10+w*.75),e*.8); if(r.y<0.)c*=mix(1.,.35,smoothstep(0.,-.5,r.y));}
  else if(uDia==3) c+=vec3(.55,.65,1.1)*smoothstep(.55,.95,r.y)*.55+vec3(1.1,.25,.75)*smoothstep(.45,.9,-r.x)*.32+vec3(.15,.75,1.1)*smoothstep(.45,.9,r.x)*.32;
  else if(uDia==4) c+=vec3(1.5)*smoothstep(.35,.5,r.y)*smoothstep(.95,.7,r.y)*step(-.2,r.z)+vec3(1.1,.35,.8)*smoothstep(.6,.9,-r.x)*.9+vec3(.3,.8,1.2)*smoothstep(.6,.9,r.x)*.9;
  else if(r.y<0.) c=mix(c,uDia==1?vec3(.07,.22,.04):vec3(.24,.10,.04),smoothstep(0.,-.12,r.y));
  return c;}
void main(){
  if(vP.y<uClip) discard;
  int tipo=int(vM.z+.5); vec3 V=normalize(uOjo-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N;
  vec3 C=vC,E=vec3(0.); float bri=vM.y,dist=length(uOjo-vP),refl=0.; vec2 dis=vec2(0.);
  if(uFant>0.&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.) discard;
  if(tipo==6) C=uTinta*vC; if(tipo==4){C=uTinta2;} E=C*vM.x; if(tipo==15)E=C*.12; if(tipo==9){C=vec3(.5,.01,.02);E=vec3(1.,.03,.06)*(1.2+uFrena*5.);}
  if(tipo==1){ E=vec3(0.); // asfalto mojado
    vec2 p=vP.xz; float x=abs(vU.x),bx=7.6; float g=ruido(p*9.)*.5+ruido(p*31.)*.5; C=vec3(.026,.027,.036)*(.75+g*.6); float ch=smoothstep(.40,.62,fbm(p*.16)); 
    vec2 d=vec2(ruido(p*3.1+uT*1.3),ruido(p*3.1+31.-uT*1.1))-.5; dis=d*mix(.05,.016,ch)+(vec2(g)-.5)*mix(.05,.004,ch);
    float a=fwidth(vU.x)+.01; float li=smoothstep(.09+a,.09,abs(x-6.75)); float me=smoothstep(.09+a,.09,x)*smoothstep(.46,.44,abs(fract(vU.y/9.)-.5)*1.); C=mix(C,vec3(.40),(li+me)*.8*(1.-ch*.35));
    float pi=step(7.,x); C=mix(C,mix(vec3(.8,.05,.16),vec3(.8),step(.5,fract(vU.y/4.))),pi*.9); 
    vec3 b=vU.x>0.?uBorA:uBorB; E+=b*(exp(-(bx-x)*1.0)*.34+exp(-(bx-x)*.32)*.055)*(1.-pi*.4);
    refl=mix(.34,.95,ch); bri=mix(.62,.95,ch); N=normalize(N+vec3(d.x,0.,d.y)*mix(.10,.03,ch));
    if(vM.x>.5){ // salida: cuadros
      vec2 q=floor(vec2(vU.x/1.02,vU.y/1.02)); C=mix(vec3(.015),vec3(.85),mod(q.x+q.y,2.)); E*=.3; refl*=.6; }
  } else if(tipo==2){ // edificios: ventanas
    float s=vC.x; vec2 t=s<.33?vec2(2.6,3.4):s<.66?vec2(6.5,3.2):vec2(1.7,4.2); vec2 c=vU/t,k=floor(c),f=fract(c); vec2 a=fwidth(c)*1.2; vec2 mar=s<.33?vec2(.18,.2):s<.66?vec2(.04,.3):vec2(.22,.08);
    vec2 w=smoothstep(mar-a,mar+a,f)*smoothstep(mar-a,mar+a,1.-f); float ve=w.x*w.y; float r=h2(k+s*91.7); float on=step(.52+.2*sin(s*50.),r); vec3 col=mix(vec3(1.,.64,.30),vec3(.45,.78,1.),step(.55,h2(k*1.7+s*13.))); col=mix(col,vC.y<.5?vec3(1.,.25,.62):vec3(.25,.9,1.),step(.86,h2(k*3.3+7.)));
    float lej=smoothstep(.25,1.1,max(a.x,a.y)); float me=.62*.3; E=col*mix(ve*on*(.35+h2(k*2.1)*1.0),me*.55,lej)*vC.z; C=mix(vec3(.030,.030,.055),vec3(.012,.016,.03),ve); bri=mix(.35,.93,ve*(1.-lej)); E+=vec3(.35,.05,.28)*exp(-(vP.y+16.)*.10)*.35;
  } else if(tipo==3){ // calles de abajo, con coches
    vec2 p=vP.xz/44.,q=abs(fract(p)-.5); float ca=max(smoothstep(.36,.37,q.x),smoothstep(.36,.37,q.y)); C=mix(vec3(.02,.02,.04),vec3(.012),ca); vec2 k=floor(p);
    float z1=fract(vP.z/17.+uT*1.1+h1(k.x)*7.),z2=fract(vP.x/19.-uT*1.0+h1(k.y+9.)*5.); float l1=smoothstep(.03,.0,abs(q.x-.44))*smoothstep(.16,.0,abs(z1-.5)),l2=smoothstep(.03,.0,abs(q.y-.44))*smoothstep(.16,.0,abs(z2-.5));
    E=vec3(1.,.55,.25)*l1*2.2+vec3(1.,.08,.12)*l2*2.; E+=mix(vec3(.5,.06,.35),vec3(.04,.35,.5),h2(k))*(.10+.12*fbm(vP.xz*.05)); bri=.7;
  } else if(tipo==5){ vec4 x=texture(uAtlas,vU); x.rgb=pow(x.rgb,vec3(2.2)); C=x.rgb*vC; E=x.rgb*vC*vM.x*(uDia==0||uDia==3?1.:.25); if(x.a<.4) discard; }
  else if(tipo==7){ // flechas de turbo
    // la punta mira hacia delante y las flechas corren hacia delante
    float x=abs(vU.x-.5),f=fract(vU.y*2.+x*2.1-uT*2.2); float b=smoothstep(.06,.26,f)*smoothstep(.76,.71,f)*smoothstep(.44,.41,x); C=vec3(.02,.012,.01); refl*=.25; bri=.3; E=mix(vec3(.05,.012,.02),mix(vec3(2.2,.30,.0),vec3(3.2,1.45,.03),smoothstep(.15,.6,f)),b); E+=vec3(2.6,.8,.05)*smoothstep(.45,.475,x); }
  else if(tipo==10){ float p=.55+.45*pow(.5+.5*sin(vU.x*.35-uT*9.),6.)*2.; E=C*vM.x*p; }
  else if(tipo==8){ // pista de césped
    float x=abs(vU.x); float f=step(.5,fract(vU.y/12.)); C=mix(vec3(.055,.24,.045),vec3(.085,.33,.06),f)*(.8+.4*ruido(vP.xz*7.)*ruido(vP.xz*23.)*2.); C=mix(C,vec3(.85),smoothstep(.13,.09,abs(x-6.7))*.85); bri=.12; if(vM.x>.5){vec2 q=floor(vU/1.02);C=mix(vec3(.02),vec3(.85),mod(q.x+q.y,2.));} E=vec3(0.); }
  else if(tipo==11){ float n=fbm(vP.xz*.05); C=mix(vec3(.05,.22,.035),vec3(.12,.36,.05),n)*(.75+.5*ruido(vP.xz*2.7)); C=mix(C,vec3(.9,.85,.3),step(.985,h2(floor(vP.xz*1.4)))*.7); bri=.08; }
  else if(tipo==12){ // madera
    float t=floor(vU.x/3.); float v=fbm(vec2(vU.x*1.6+t*7.,vU.y*.10+t*13.)*2.); float vt=.5+.5*sin((vU.x*2.+v*9.)*3.); C=vC*(.72+.35*vt*v+.25*h1(t)); C*=smoothstep(.0,.05,fract(vU.x/3.))*.5+.5; bri=vM.y; }
  else if(tipo==13){ // cristal del túnel
    vec2 q=fract(vU*vec2(1.,1.)); float l=smoothstep(.045,.0,min(min(q.x,1.-q.x),min(q.y,1.-q.y))); C=vec3(.01,.012,.03); float s=h2(floor(vU)); E=mix(vec3(.08,.9,1.4),vec3(1.4,.12,.9),step(.5,fract(floor(vU.y)*.125)))*(l*.55+.05*step(.7,s)); bri=.96; }
  else if(tipo==16){ // pista de luz del espacio
    float x=abs(vU.x); vec3 b=mix(uBorB,uBorA,smoothstep(-6.,6.,vU.x)); vec2 g=abs(fract(vU/vec2(3.2,6.4))-.5),a=fwidth(vU/vec2(3.2,6.4))+.012; float l=max(smoothstep(.5-a.x,.5,g.x),smoothstep(.5-a.y,.5,g.y)); C=vec3(.020,.018,.055)*(.8+.5*h2(floor(vU/vec2(3.2,6.4)))); float ola=pow(.5+.5*sin(vU.y*.10-uT*3.),8.);
    E=b*l*(.10+.55*ola)+b*(exp(-(8.-x)*.9)*.75+exp(-(8.-x)*.30)*.07); E+=vec3(.9,.95,1.2)*smoothstep(.13,.09,x)*smoothstep(.46,.44,abs(fract(vU.y/9.)-.5))*.55; E+=b*step(.93,h2(floor(vU/vec2(3.2,6.4))+floor(uT*.7)))*.10; bri=.93; if(vM.x>.5){vec2 q=floor(vU/1.02);C=mix(vec3(.02),vec3(.85),mod(q.x+q.y,2.));E*=.2;} }
  else if(tipo==17){ // casillas de tablero
    float x=abs(vU.x),k=mod(floor(vU.y/9.),4.),a=fwidth(vU.y)+.05,b=fwidth(vU.x)+.04; vec3 p=k<.5?vec3(.62,.035,.05):k<1.5?vec3(.80,.42,.03):k<2.5?vec3(.03,.18,.60):vec3(.05,.36,.10); C=mix(vec3(.66,.55,.36),p,smoothstep(3.7-b,3.7+b,x)); float f=abs(fract(vU.y/9.)-.5)*9.; float l=max(smoothstep(4.5-.09-a,4.5-.09,f),smoothstep(.09+b,.09,abs(x-3.7))); C=mix(C,vec3(.10,.05,.03),l*.85); C=mix(C,vec3(.82),smoothstep(6.7-b,6.7+b,x)); C*=.88+.18*ruido(vP.xz*3.); bri=.62; if(vM.x>.5){vec2 q=floor(vU/1.02);C=mix(vec3(.02),vec3(.85),mod(q.x+q.y,2.));} E=vec3(0.); }
  else if(tipo==18){ // agua
    vec2 p=vP.xz*.35; float n=ruido(p+uT*.4)*.6+ruido(p*2.3-uT*.5)*.4; N=normalize(N+vec3(n-.5,0.,ruido(p*1.7+9.+uT*.3)-.5)*.35); C=mix(vec3(.01,.16,.30),vec3(.05,.42,.55),n); bri=.96; E=vec3(.5,.7,.8)*step(.80,n)*.35; }
  else if(tipo==14){ // goma
    C=vec3(.014); bri=.42; }
  float so=sombra(); vec3 L=uSol; float nl=max(dot(N,L),0.); vec3 H=normalize(L+V); float ro=1.-bri; float a2=max(ro*ro*ro*ro,.0006); float nh=max(dot(N,H),0.),nv=max(dot(N,V),.001); float D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)); float F=.04+.96*pow(1.-nv,5.);
  vec3 am=uDia==0?mix(vec3(.085,.035,.10),vec3(.055,.065,.17),N.y*.5+.5):uDia==1?mix(vec3(.16,.24,.10),vec3(.42,.56,.80),N.y*.5+.5):uDia==3?mix(vec3(.11,.05,.17),vec3(.13,.15,.33),N.y*.5+.5):uDia==4?mix(vec3(.26,.22,.32),vec3(.62,.62,.70),N.y*.5+.5):mix(vec3(.22,.12,.07),vec3(.50,.36,.26),N.y*.5+.5);
  vec3 dif=am+uSolC*nl*so, esp=uSolC*nl*so*min(D*.06,7.)*(.3+bri);
  for(int i=0;i<uLn;i++){vec3 l=uL[i].xyz-vP;float d=length(l);if(d>uL[i].w*3.)continue;l/=d;float at=1./(1.+pow(d/uL[i].w,2.)*4.)*smoothstep(uL[i].w*3.,uL[i].w*1.5,d);float n=max(dot(N,l),0.);dif+=uLc[i]*n*at;float h=max(dot(N,normalize(l+V)),0.);esp+=uLc[i]*pow(h,mix(8.,220.,bri*bri))*at*bri*1.6;}
  if(tipo==1||tipo==8||tipo==12||tipo==11||tipo==16||tipo==17){ float ao=1.; for(int i=0;i<8;i++){vec3 d=vP-uK[i].xyz;float y=abs(d.y);if(y>3.||dot(d,d)>1600.)continue;vec3 f=uKf[i];vec3 r=vec3(f.z,0.,-f.x);float z=dot(d,f),x=dot(d,r);float cuer=exp(-pow(abs(x)/1.0,4.)-pow(abs(z)/1.35,4.));ao*=1.-.80*cuer*exp(-y*1.2); if(uFaros>0.){E+=uKc[i]*exp(-x*x*.42-z*z*.24)*(1.-cuer*.8)*.30*uFaros; if(z>1.){float co=smoothstep(.42,.10,abs(abs(x)-.45)/z)*exp(-z*.075)*smoothstep(1.,3.4,z);E+=(C+.03)*vec3(1.,.93,.78)*co*2.4*uFaros;}}} dif*=ao; esp*=ao; refl*=mix(.35,1.,ao); }
  vec3 R=reflect(-V,N); vec3 en=entorno(R); if(tipo!=1) esp+=en*F*bri*bri*1.15*(tipo==6?1.7:1.); if(tipo==6) esp+=en*.05;
  vec3 c=C*dif+esp+E;
  if(refl>0.){vec2 s=gl_FragCoord.xy/uRes; vec3 rf=uCal<.5?en:texture(uRef,clamp(s+dis*vec2(.7,1.6),.002,.998)).rgb; float cerca=exp(-abs(vP.y-uPlano)*.55); float fr=mix(.10,1.,pow(1.-nv,2.2)); c+=mix(en*.55,rf,cerca)*refl*fr*.95;}
  float rim=pow(1.-nv,3.); if(tipo==6||tipo==0) c+=(uDia==0||uDia==3?vec3(.30,.16,.55):uDia==1?vec3(.22,.30,.38):vec3(.3,.2,.12))*rim*.30*C/(C+.15);
  float ni=1.-exp(-pow(dist*uNiebla,1.25)); vec3 nd=cieloS(normalize(vec3(-V.x,max(-V.y,.015)*.5+.02,-V.z))); if(uDia==0) nd=nd*.85+vec3(.05,.015,.07); c=mix(c,nd,ni);
  o=vec4(c,1.);
}`;
const VF = `#version 300 es
out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.99999,1.);}`;
const F_CIELO = COMUN + `in vec2 u;out vec4 o;uniform mat4 uInv;uniform vec3 uOjo;void main(){vec4 a=uInv*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uOjo);o=vec4(cielo(uDia==3?d:vec3(d.x,max(d.y,-.02),d.z)),1.);}`;
const V_PART = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aC;layout(location=3)in float aK;uniform mat4 uVP;out vec2 u;out vec4 c;out float k;void main(){u=aU;c=aC;k=aK;gl_Position=uVP*vec4(aP,1.);}`;
const F_PART = `#version 300 es
precision highp float;in vec2 u;in vec4 c;in float k;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=u*2.-1.;float r=length(p),a;
 if(k<.5){a=pow(max(1.-r,0.),2.2);o=vec4(c.rgb*a,a*c.a);} // luz
 else if(k<1.5){a=max(1.-abs(p.x),0.)*smoothstep(1.,.2,abs(p.y));a*=a;o=vec4(c.rgb*a,a*c.a);} // raya
 else if(k<2.5){float q=n(p*2.2+c.a*40.)*.6+n(p*5.+c.a*70.)*.4;a=smoothstep(1.,.1,r+(q-.5)*.9)*c.a;o=vec4(c.rgb*a,a);} // humo
 else if(k<3.5){a=1.;o=vec4(c.rgb,1.);} // papelito
 else {a=smoothstep(.12,.0,abs(r-.86));o=vec4(c.rgb*a,a*c.a);} // aro
}`;
const F_BAJA = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA;uniform float uU;void main(){vec2 t=1./vec2(textureSize(uA,0));vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;s+=min(texture(uA,u+d*t).rgb,vec3(24.));}s*=.25;if(uU>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uU*.55,uU*1.7,l);}o=vec4(s,1.);}`;
const F_SUBE = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA,uB;uniform float uR;void main(){vec2 t=1./vec2(textureSize(uA,0));vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uA,u+vec2(i,j)*t).rgb*float((2-abs(i))*(2-abs(j)))/16.;o=vec4(texture(uB,u).rgb+s*uR,1.);}`;
const F_FIN = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA,uB,uHud;uniform float uExp,uVel,uT,uFund,uBril;uniform vec2 uFoco;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=u-uFoco;vec3 c=vec3(0.);if(uVel>0.){for(int i=0;i<10;i++){float f=float(i)/9.;vec2 q=u-d*uVel*f*smoothstep(.12,.75,length(d));c+=vec3(texture(uA,q+d*uVel*.10).r,texture(uA,q).g,texture(uA,q-d*uVel*.10).b);}c/=10.;}else{c=texture(uA,u).rgb;}
 c+=texture(uB,u).rgb*uBril;c*=uExp;float v=1.-dot(u-.5,u-.5)*.85;c*=mix(1.,v,.9);c=aces(c);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);
 vec4 h=texture(uHud,vec2(u.x,1.-u.y));c=mix(c,vec3(0.),uFund);c=mix(c,h.rgb,h.a);c+=(fract(sin(dot(u*1000.+uT,vec2(12.9,78.2)))*43758.5)-.5)/255.*2.;o=vec4(c,1.);}`;
const F_COPIA = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA;uniform float uR;void main(){o=vec4(texture(uA,u).rgb*uR,1.);}`;
const F_SOMB = `#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1.);}`;
const V_SOMB = `#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uVP,uW;void main(){gl_Position=uVP*uW*vec4(aP,1.);}`;

class Motor {
  constructor(canvas, W, H, op = {}) {
    this.op = { cal: 2, msaa: 4, sm: 4096, ref: 2, bl: 7, luces: 14, guarda: true, lejosRef: 1e9, ...op };
    const g = this.g = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: this.op.guarda, powerPreference: "high-performance" }); if (!g) throw new Error("sin-webgl2");
    this.media = !!(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float")); g.getExtension("OES_texture_float_linear"); this.lienzo = canvas;
    const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.P = { main: prog(VS, FS), cielo: prog(VF, F_CIELO), part: prog(V_PART, F_PART), baja: prog(VF, F_BAJA), sube: prog(VF, F_SUBE), fin: prog(VF, F_FIN), copia: prog(VF, F_COPIA), somb: prog(V_SOMB, F_SOMB) };
    this.vacio = g.createVertexArray();
    this.tallas(W, H); const tex = this.nueva;
    this.hud = tex(2, 2, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE); this.atlas = tex(2, 2, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE);
    this.pv = g.createVertexArray(); this.pb = g.createBuffer(); g.bindVertexArray(this.pv); g.bindBuffer(g.ARRAY_BUFFER, this.pb); [[3, 0], [2, 12], [4, 20], [1, 36]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 40, o); }); g.bindVertexArray(null);
  }
  // Prepara (o rehace) los lienzos internos según tamaño y calidad
  tallas(W, H, op) {
    const g = this.g, o = Object.assign(this.op, op || {}), C16 = this.media ? g.RGBA16F : g.RGBA8, T16 = this.media ? g.HALF_FLOAT : g.UNSIGNED_BYTE; (this.sobra || []).forEach((f) => f()); this.sobra = []; this.W = W; this.H = H; this.lienzo.width = W; this.lienzo.height = H;
    const tex = this.nueva = (w, h, i = C16, f = g.RGBA, t = T16) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
    const lienzo = (w, h, prof) => { const f = g.createFramebuffer(), t = tex(w, h); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let r = null; if (prof) { r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, r); } this.sobra.push(() => { g.deleteFramebuffer(f); g.deleteTexture(t); if (r) g.deleteRenderbuffer(r); }); return { f, t, w, h }; };
    const n = Math.min(o.msaa, g.getInternalformatParameter(g.RENDERBUFFER, C16, g.SAMPLES)[0] || 0); this.ms = null;
    if (n > 1) { const m = this.ms = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, m); for (const [a, i] of [[g.COLOR_ATTACHMENT0, C16], [g.DEPTH_ATTACHMENT, g.DEPTH_COMPONENT24]]) { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, i, W, H); g.framebufferRenderbuffer(g.FRAMEBUFFER, a, g.RENDERBUFFER, r); this.sobra.push(() => g.deleteRenderbuffer(r)); } this.sobra.push(() => g.deleteFramebuffer(m)); }
    this.esc = lienzo(W, H, n <= 1); this.acum = o.guarda ? lienzo(W, H) : this.esc; const q = Math.max(1, o.ref); this.ref = o.cal ? lienzo(Math.ceil(W / q), Math.ceil(H / q), true) : lienzo(2, 2, true);
    this.bl = []; for (let i = 0, w = W >> 1, h = H >> 1; i < o.bl; i++, w = Math.max(2, w >> 1), h = Math.max(2, h >> 1)) this.bl.push([lienzo(w, h), lienzo(w, h)]);
    this.SM = o.cal ? o.sm : 4; const sf = this.sfb = g.createFramebuffer(), st = this.st = tex(this.SM, this.SM, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.bindFramebuffer(g.FRAMEBUFFER, sf); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, st, 0); g.drawBuffers([g.NONE]); this.sobra.push(() => { g.deleteFramebuffer(sf); g.deleteTexture(st); });
  }
  // Malla grande partida en trozos: así solo se dibuja lo que se ve
  subirTrozos(m, L = 46) {
    const v = m.v, I = m.i, g = new Map(), orden = []; for (let t = 0; t < I.length; t += 3) { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const q = v[I[t + k] * 14 + c]; if (q < a[c]) a[c] = q; if (q > b[c]) b[c] = q; } const k = Math.max(b[0] - a[0], b[2] - a[2]) > 200 ? "suelo" : Math.floor((a[0] + b[0]) / 2 / L) + "," + Math.floor((a[2] + b[2]) / 2 / L); let z = g.get(k); if (!z) g.set(k, z = { a: [...a], b: [...b], l: [], todo: k === "suelo" }); for (let c = 0; c < 3; c++) { z.a[c] = Math.min(z.a[c], a[c]); z.b[c] = Math.max(z.b[c], b[c]); } z.l.push(I[t], I[t + 1], I[t + 2]); }
    const tr = []; let o = 0; for (const z of g.values()) { tr.push({ c: mez(z.a, z.b, .5), r: z.todo ? 1e9 : largo(res3(z.b, z.a)) / 2, o: o * 4, n: z.l.length }); for (const q of z.l) orden.push(q); o += z.l.length; } m.i = orden; const s = this.subir(m); s.tr = tr; return s;
  }
  pintar(q, pl, centro, lim) { const g = this.g; g.bindVertexArray(q.m.a); if (!q.m.tr) return g.drawElements(g.TRIANGLES, q.m.n, g.UNSIGNED_INT, 0);
    for (const t of q.m.tr) { if (t.r < 1e8) { const c = t.c; if (centro) { const dx = c[0] - centro[0], dz = c[2] - centro[2]; if (dx * dx + dz * dz > (lim + t.r) ** 2) continue; } let f = false; if (pl) for (const p of pl) if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -t.r) { f = true; break; } if (f) continue; } else if (centro) continue; g.drawElements(g.TRIANGLES, t.n, g.UNSIGNED_INT, t.o); this.tri += t.n / 3; } }
  planos(m) { const f = (i, s) => { const p = [m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]], l = Math.hypot(p[0], p[1], p[2]); return p.map((x) => x / l); }; return [f(0, 1), f(0, -1), f(1, 1), f(1, -1), f(2, 1)]; }
  subir(m, viva) { const g = this.g, a = g.createVertexArray(), b = g.createBuffer(), e = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(m.v), viva ? g.DYNAMIC_DRAW : g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), g.STATIC_DRAW); [[3, 0], [3, 12], [3, 24], [2, 36], [3, 44]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 56, o); }); g.bindVertexArray(null); return { a, b, e, n: m.i.length }; }
  borrar(q) { if (!q || q.ida) return; q.ida = true; const g = this.g; g.deleteVertexArray(q.a); g.deleteBuffer(q.b); g.deleteBuffer(q.e); }
  textura(t, c, mip) { const g = this.g; g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, c); if (mip) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } }
  usar(p) { this.g.useProgram(p.p); return p.u; }
  tex(n, t, u) { const g = this.g; g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, t); if (u) g.uniform1i(u, n); }
  // e: { ojo, mira, arriba, fov, t, dia, sol, solC, cosas:[{m, w, tinta, tinta2, frena, sinSombra}], luces, karts, plano, part, foco … }
  pasada(e, vp, ojo, clip, ref) {
    const g = this.g, c = this.P.cielo; let u = this.usar(c); g.disable(g.DEPTH_TEST); g.depthMask(false); g.disable(g.BLEND); this.comun(u, e); g.uniform3fv(u.uOjo, ojo); g.uniformMatrix4fv(u.uInv, false, invertir(vp)); g.bindVertexArray(this.vacio); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.DEPTH_TEST); g.depthMask(true); u = this.usar(this.P.main); this.comun(u, e); g.uniformMatrix4fv(u.uVP, false, vp); g.uniformMatrix4fv(u.uSh, false, this.svp); g.uniform3fv(u.uOjo, ojo); g.uniform1f(u.uClip, clip); g.uniform1f(u.uPlano, e.plano || 0); g.uniform1f(u.uNiebla, e.niebla); g.uniform2f(u.uRes, ref ? this.ref.w : this.W, ref ? this.ref.h : this.H); g.uniform1f(u.uFaros, e.faros || 0);
    g.uniform3fv(u.uBorA, e.borA || [0, 0, 0]); g.uniform3fv(u.uBorB, e.borB || [0, 0, 0]);
    g.uniform1f(u.uCal, this.op.cal); const n = Math.min(this.op.luces, 14, e.luces.length), pl = this.planos(vp); g.uniform1i(u.uLn, n); if (n) { g.uniform4fv(u.uL, e.luces.slice(0, n).flatMap((l) => [...l.p, l.r])); g.uniform3fv(u.uLc, e.luces.slice(0, n).flatMap((l) => l.c)); }
    const K = Array.from({ length: 8 }, (_, i) => e.karts[i] || { p: [0, -999, 0], f: [0, 0, 1], c: [0, 0, 0] }); g.uniform4fv(u.uK, K.flatMap((k) => [...k.p, 1])); g.uniform3fv(u.uKf, K.flatMap((k) => k.f)); g.uniform3fv(u.uKc, K.flatMap((k) => k.c));
    this.tex(0, this.atlas, u.uAtlas); this.tex(1, ref ? this.hud : this.ref.t, u.uRef); this.tex(2, this.st, u.uSomb);
    for (const q of e.cosas) { if (ref && q.sinReflejo) continue; g.uniformMatrix4fv(u.uW, false, q.w || M.id()); g.uniform3fv(u.uTinta, q.tinta || [1, 1, 1]); g.uniform3fv(u.uTinta2, q.tinta2 || [1, 1, 1]); g.uniform1f(u.uFrena, q.frena || 0); g.uniform1f(u.uFant, q.fant || 0); this.pintar(q, pl, ref ? ojo : null, this.op.lejosRef); }
    if (e.part && e.part.length) { u = this.usar(this.P.part); g.uniformMatrix4fv(u.uVP, false, vp); g.bindVertexArray(this.pv); g.bindBuffer(g.ARRAY_BUFFER, this.pb); g.bufferData(g.ARRAY_BUFFER, e.part, g.DYNAMIC_DRAW); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.drawArrays(g.TRIANGLES, 0, e.part.length / 10); g.depthMask(true); g.disable(g.BLEND); }
  }
  comun(u, e) { const g = this.g; g.uniform1f(u.uT, e.t); g.uniform1i(u.uDia, e.dia); g.uniform3fv(u.uSol, e.sol); if (u.uSolC) g.uniform3fv(u.uSolC, e.solC); }
  escena(e) { // una foto en alta calidad de color
    const g = this.g, vis = M.mira(e.ojo, e.mira, e.arriba || [0, 1, 0]), pr = M.persp(e.fov, this.W / this.H, .12, 2600), vp = M.mul(pr, vis);
    this.tri = 0; const f = e.foco || e.ojo, s = e.sombraT || 46, sv = M.mira(sum3(f, e.sol, 220), f, [0, 1, .01]); this.svp = M.mul(M.orto(s, 1, 460), sv);
    if (this.op.cal) { g.bindFramebuffer(g.FRAMEBUFFER, this.sfb); g.viewport(0, 0, this.SM, this.SM); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); let u = this.usar(this.P.somb); g.uniformMatrix4fv(u.uVP, false, this.svp); for (const q of e.cosas) if (!q.sinSombra) { g.uniformMatrix4fv(u.uW, false, q.w || M.id()); this.pintar(q, null, f, s * 1.5); } }
    if (e.dia === 0 && this.op.cal) { const h = e.plano || 0, esp = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * h, 0, 1]; g.bindFramebuffer(g.FRAMEBUFFER, this.ref.f); g.viewport(0, 0, this.ref.w, this.ref.h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); this.pasada(e, M.mul(vp, esp), [e.ojo[0], 2 * h - e.ojo[1], e.ojo[2]], h + .06, true); }
    g.bindFramebuffer(g.FRAMEBUFFER, this.ms || this.esc.f); g.viewport(0, 0, this.W, this.H); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); this.pasada(e, vp, e.ojo, -999, false);
    if (this.ms) { g.bindFramebuffer(g.READ_FRAMEBUFFER, this.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, this.esc.f); g.blitFramebuffer(0, 0, this.W, this.H, 0, 0, this.W, this.H, g.COLOR_BUFFER_BIT, g.NEAREST); } this.vp = vp;
  }
  sumar(i, n) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, this.acum.f); g.viewport(0, 0, this.W, this.H); g.disable(g.DEPTH_TEST); if (!i) { g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); } g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); const u = this.usar(this.P.copia); this.tex(0, this.esc.t, u.uA); g.uniform1f(u.uR, 1 / n); g.bindVertexArray(this.vacio); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); }
  fin(e, hud) {
    const g = this.g; g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindVertexArray(this.vacio); let a = this.acum.t, u = this.usar(this.P.baja);
    this.bl.forEach(([q], i) => { g.bindFramebuffer(g.FRAMEBUFFER, q.f); g.viewport(0, 0, q.w, q.h); this.tex(0, a, u.uA); g.uniform1f(u.uU, i ? 0 : (e.umbral || .9)); g.drawArrays(g.TRIANGLES, 0, 3); a = q.t; });
    u = this.usar(this.P.sube); for (let i = this.bl.length - 2; i >= 0; i--) { const q = this.bl[i][1]; g.bindFramebuffer(g.FRAMEBUFFER, q.f); g.viewport(0, 0, q.w, q.h); this.tex(0, a, u.uA); this.tex(1, this.bl[i][0].t, u.uB); g.uniform1f(u.uR, .92); g.drawArrays(g.TRIANGLES, 0, 3); a = q.t; }
    if (hud) this.textura(this.hud, hud); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.W, this.H); u = this.usar(this.P.fin); this.tex(0, this.acum.t, u.uA); this.tex(1, a, u.uB); this.tex(2, this.hud, u.uHud); g.uniform1f(u.uExp, e.expo || 1); g.uniform1f(u.uVel, e.vel || 0); g.uniform1f(u.uT, e.t); g.uniform1f(u.uFund, e.fundido || 0); g.uniform1f(u.uBril, e.bril === undefined ? .055 : e.bril); g.uniform2fv(u.uFoco, e.focoP || [.5, .5]); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
function invertir(m) { const a = m, b = new Array(16), s = []; const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a; const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
  return [(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]; }

/* ---------- Partículas ---------- */
class Particulas {
  constructor() { this.l = []; }
  // k: 0 luz, 1 raya, 2 humo, 3 papelito, 4 aro · c: color (puede pasar de 1) · s: tamaño · g: gravedad · cr: cuánto crece
  echar(o) { this.l.push(Object.assign({ k: 0, s: .2, vida: .5, g: 0, roce: 0, cr: 0, a: 0, t: 0, v: [0, 0, 0] }, o)); }
  paso(dt) { for (const p of this.l) { p.t += dt; p.v[1] -= p.g * dt; const q = Math.exp(-p.roce * dt); p.v = por3(p.v, q); p.p = sum3(p.p, p.v, dt); } this.l = this.l.filter((p) => p.t < p.vida); }
  datos(ojo, vis, extra = []) {
    const o = [], x = [vis[0], vis[4], vis[8]], y = [vis[1], vis[5], vis[9]];
    const quad = (p, a, b, c, k) => { const P = (i, j) => o.push(p[0] + a[0] * i + b[0] * j, p[1] + a[1] * i + b[1] * j, p[2] + a[2] * i + b[2] * j, i * .5 + .5, j * .5 + .5, c[0], c[1], c[2], c[3], k); P(-1, -1); P(1, -1); P(1, 1); P(-1, -1); P(1, 1); P(-1, 1); };
    const lista = this.l.concat(extra); lista.sort((a, b) => (b.k === 2) - (a.k === 2) || largo(res3(b.p, ojo)) - largo(res3(a.p, ojo)));
    for (const p of lista) {
      const f = 1 - (p.t || 0) / (p.vida || 1), s = p.s * (1 + (p.cr || 0) * (1 - f)), al = p.fijo ? 1 : p.k === 2 ? f * (1 - f) * 4 : Math.min(1, f * 1.6);
      if (p.k === 1) { const d = p.d || uni(p.v), lar = p.lar || .05 + largo(p.v) * .035, m = uni(cruz(d, res3(ojo, p.p))); quad(p.p, por3(m, s), por3(d, lar), [p.c[0] * al, p.c[1] * al, p.c[2] * al, 0], 1); }
      else if (p.k === 2) quad(p.p, por3(x, s), por3(y, s), [...p.c, (p.o || .5) * al], 2);
      else if (p.k === 3) { const a = p.t * p.gi + p.a, b = p.t * p.gi * .7 + p.a * 2; quad(p.p, [Math.cos(a) * s, Math.sin(a) * s * .6, Math.sin(a) * s], [Math.sin(b) * s * .5, Math.cos(b) * s * .7, Math.cos(a) * s * .4], [...p.c, 1], 3); }
      else if (p.ejes) quad(p.p, por3(p.ejes[0], s), por3(p.ejes[1], s), [p.c[0] * al, p.c[1] * al, p.c[2] * al, 0], p.k);
      else quad(p.p, por3(x, s), por3(y, s), [p.c[0] * al, p.c[1] * al, p.c[2] * al, 0], p.k);
    }
    return new Float32Array(o);
  }
}
