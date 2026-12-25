/** Dois cordões de seda, um de cada um, que dão o nó. Desenhado em WebGL2, sem biblioteca.
 *  `p` vai de 0 (frouxo) a 1 (apertado). */
const CURVE = `
uniform float uR,uW,uK,uRad,uTime,uSide; uniform vec3 uPush; uniform vec2 uPull;
vec3 curve(float t){
  // cada cordão é uma alça inclinada: o arco passa por cima das pernas do outro, e no meio um cruza por fora
  float a=abs(t), x=uR-.42*t*t, m=exp(-x*x*3.2), y=uW*2.*t/(1.+t*t)*mix(1.,1.12,smoothstep(2.,4.2,a));
  float z=.34*cos(3.14159*min(a,uK)/uK);
  vec3 c=vec3(x*uSide,y+uSide*uRad*1.06*m,z);
  c.y+=.035*sin(uTime*1.1+t*1.3+uSide)*smoothstep(1.2,3.,a);
  vec2 d=c.xy-uPush.xy; c.xy+=normalize(d+1e-4)*uPush.z*exp(-dot(d,d)*5.); c.xy+=uPull*exp(-dot(d,d)*1.6);
  return c;
}`;
const VS = `#version 300 es
precision highp float; in vec3 a; uniform vec2 uScale; uniform float uRot,uShadow; uniform vec2 uAt; ${CURVE}
out vec3 vN,vE,vT; out float vPsi,vU;
void main(){
  vec3 c=curve(a.x), T=normalize(curve(a.x+.01)-curve(a.x-.01)), N=normalize(cross(T,vec3(0,0,1))), B=cross(N,T);
  float psi=a.y+a.z*9., r=uRad*(.84+.2*abs(sin(1.5*psi)));
  vec3 n=cos(a.y)*N+sin(a.y)*B; vec3 p=c+n*r;
  vN=n; vE=-sin(a.y)*N+cos(a.y)*B; vT=T; vPsi=psi; vU=a.z;
  float k=cos(uRot),s=sin(uRot); p.xy=mat2(k,s,-s,k)*p.xy;
  vN.xy=mat2(k,s,-s,k)*vN.xy; vE.xy=mat2(k,s,-s,k)*vE.xy; vT.xy=mat2(k,s,-s,k)*vT.xy;
  if(uShadow>.5) p=vec3(p.xy+vec2(.05,-.13)-p.z*vec2(-.04,.1),-1.5);
  float w=1.-p.z*.16; gl_Position=vec4(p.xy*uScale+uAt*w,-p.z*.3*w,w);
}`;
const FS = `#version 300 es
precision highp float; in vec3 vN,vE,vT; in float vPsi,vU; uniform vec3 uDark,uMid,uLight; uniform float uShadow,uShade; out vec4 o;
void main(){
  if(uShadow>.5){o=vec4(.13,.03,.06,1.)*uShade;return;}
  float q=1.5*vPsi, h=abs(sin(q)), g=cos(q)*sign(sin(q));
  vec3 n=normalize(normalize(vN)-vE*g*.62-vT*g*.42);
  float fib=.5+.5*sin(vPsi*31.-vU*60.); fib=mix(fib,.5+.5*sin(vPsi*53.+vU*23.),.4);
  vec3 L=normalize(vec3(-.45,.8,.62)), H=normalize(L+vec3(0,0,1)), S=normalize(vT+vE*.55);
  float dif=max(dot(n,L),0.), rim=pow(1.-max(n.z,0.),2.5), th=dot(S,H), sheen=pow(max(1.-th*th,0.),22.)*smoothstep(.0,.7,dot(n,H));
  float ao=mix(.32,1.,smoothstep(0.,.6,h));
  vec3 c=mix(uDark,uMid,smoothstep(0.,.75,dif*ao+.1)); c=mix(c,uLight,clamp(dif*dif*.55*ao+sheen*(.35+.45*fib),0.,1.)); c+=uLight*rim*.08*ao; c*=.93+.1*fib;
  o=vec4(c,1.);
}`;
type V3 = [number, number, number];
const hex = (h: string): V3 => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as V3;
export const CORDS = [["#8f7355", "#e6d3b9", "#fffaf0"], ["#4a1022", "#b23a57", "#ffb9c0"]].map(c => c.map(hex));
export type KnotOptions = { p: number; from?: number; still?: boolean; rotate?: number; zoom?: number; radius?: number; at?: [number, number]; shade?: number };
const T_MAX = 4.2, NS = 420, NR = 22;

export function knot(canvas: HTMLCanvasElement, o: KnotOptions) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.still }); if (!gl) return null;
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const u = (n: string) => gl.getUniformLocation(pr, n), U = Object.fromEntries(["uR", "uW", "uK", "uTime", "uSide", "uPush", "uPull", "uScale", "uRot", "uShadow", "uRad", "uAt", "uDark", "uMid", "uLight", "uShade"].map(n => [n, u(n)]));
  // malha: posição ao longo do cordão, ângulo em volta e comprimento percorrido (para a torção ficar regular)
  const v = new Float32Array((NS + 1) * (NR + 1) * 3), ix = new Uint16Array(NS * NR * 6); let len = 0, px = 0, py = 0;
  for (let i = 0, k = 0; i <= NS; i++) { const t = -T_MAX + (2 * T_MAX * i) / NS, x = -0.42 * t * t, y = (1.24 * t) / (1 + t * t); if (i) len += Math.hypot(x - px, y - py); px = x; py = y; for (let j = 0; j <= NR; j++) { v[k++] = t; v[k++] = (j / NR) * Math.PI * 2; v[k++] = len; } }
  for (let i = 0, k = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; ix.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0); gl.enable(gl.DEPTH_TEST);
  let p = o.from ?? o.p, vp = 0, goal = o.p, raf = 0, last = 0, t0 = 0, busyUntil = 0, seen = true, dead = false;
  const push = { x: 9, y: 9, z: 0, vz: 0, to: 0 }, pull = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }, rot = o.rotate ?? -0.2;
  // em tela estreita o nó encolhe para caber
  const zoom = (w: number, h: number) => (o.zoom ?? 1) * Math.min(1, (w / h) * 1.02);
  const draw = (time: number) => {
    const w = canvas.width, h = canvas.height, z = zoom(w, h); if (!w || !h) return;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(U.uScale, (z * h) / w, z); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uRot, rot); const R = 1.02 - 0.6 * p; gl.uniform1f(U.uR, R); gl.uniform1f(U.uW, 0.66 - 0.2 * p); gl.uniform1f(U.uK, 2 * Math.sqrt(R / 0.42)); gl.uniform1f(U.uRad, o.radius ?? 0.15); gl.uniform1f(U.uShade, o.shade ?? 0.38);
    gl.uniform2f(U.uAt, ...(o.at ?? [0, 0])); gl.uniform3f(U.uPush, push.x, push.y, push.z); gl.uniform2f(U.uPull, pull.x, pull.y);
    for (const s of [1, 0]) for (const k of [0, 1]) { gl.uniform1f(U.uShadow, s); gl.uniform1f(U.uSide, k ? -1 : 1); const c = CORDS[k]; gl.uniform3f(U.uDark, ...(c[0] as V3)); gl.uniform3f(U.uMid, ...(c[1] as V3)); gl.uniform3f(U.uLight, ...(c[2] as V3)); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); }
  };
  const frame = (now: number) => {
    raf = 0; if (dead) return; if (!t0) t0 = now; const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now;
    // molas: apertar o nó, empurrão do dedo e puxão
    vp += ((goal - p) * 16 - vp * 5.2) * dt; p += vp * dt;
    push.vz += ((push.to - push.z) * 160 - push.vz * 11) * dt; push.z += push.vz * dt;
    pull.vx += ((pull.tx - pull.x) * 130 - pull.vx * 7) * dt; pull.vy += ((pull.ty - pull.y) * 130 - pull.vy * 7) * dt; pull.x += pull.vx * dt; pull.y += pull.vy * dt;
    draw((now - t0) / 1000);
    const moving = Math.abs(goal - p) + Math.abs(vp) + Math.abs(push.z) + Math.abs(push.vz) + Math.abs(pull.x) + Math.abs(pull.y) + Math.abs(pull.vx) > 0.004;
    if (seen && (moving || now < busyUntil)) raf = requestAnimationFrame(frame); else last = 0;
  };
  // só gasta bateria enquanto algo se mexe
  const wake = (ms = 2500) => { busyUntil = Math.max(busyUntil, performance.now() + ms); if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const size = () => { const d = o.still ? 1 : Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (w && h && (w !== canvas.width || h !== canvas.height)) { canvas.width = w; canvas.height = h; } if (o.still) { p = goal; draw(0); } else wake(); };
  const local = (e: PointerEvent): [number, number] => { const r = canvas.getBoundingClientRect(), z = zoom(r.width, r.height), x = ((((e.clientX - r.left) / r.width) * 2 - 1 - (o.at?.[0] ?? 0)) * r.width) / r.height / z, y = (1 - ((e.clientY - r.top) / r.height) * 2 - (o.at?.[1] ?? 0)) / z, k = Math.cos(-rot), s = Math.sin(-rot); return [x * k - y * s, x * s + y * k]; };
  let grab: [number, number] | null = null;
  return {
    size,
    set: (n: number) => { goal = n; if (o.still) { p = n; draw(0); } else wake(3500); },
    show: (s: boolean) => { seen = s; if (s && !o.still) wake(600); },
    down: (e: PointerEvent) => { grab = local(e); push.x = grab[0]; push.y = grab[1]; push.to = 0.12; wake(); },
    move: (e: PointerEvent) => { const [x, y] = local(e); if (grab) { const c = (n: number) => Math.max(-0.45, Math.min(0.45, n)); pull.tx = c(x - grab[0]); pull.ty = c(y - grab[1]); } else { push.x = x; push.y = y; push.to = 0.07; } wake(); },
    up: () => { grab = null; push.to = 0; pull.tx = pull.ty = 0; wake(); },
    end: () => { dead = true; cancelAnimationFrame(raf); setTimeout(() => { if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); }); },
  };
}
