"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Maillage TONDE : une sphère en fil de fer (parallèles + méridiens), déformée
 * en continu. Des impulsions lumineuses descendent le long des lignes, comme
 * des tickets qui avancent dans une file.
 *
 * - Survol : les lignes s'écartent sous le curseur et sont entraînées dans le
 *   sens du mouvement.
 * - Clic : une goutte tombe à l'endroit exact du clic, creuse la surface puis
 *   propage des ondes concentriques.
 * - Chaque section déclare la position du maillage via data-orb="x,y,échelle,opacité,amplitude",
 *   et peut en donner une autre pour les écrans en portrait via data-orb-mobile.
 * - requestDrop(x, y) fait tomber une goutte depuis le code (coordonnées écran).
 *
 * WebGL 1 brut, sans dépendance. Image fixe si l'utilisateur limite les animations.
 */

const DROP_EVENT = "t2:drop";
/** Changement de page : le maillage relit les sections `data-orb` de la nouvelle page. */
const ROUTE_EVENT = "t2:route";

/** Fait tomber une goutte sur le maillage, au point (clientX, clientY) de l'écran. */
export function requestDrop(clientX: number, clientY: number) {
  window.dispatchEvent(new CustomEvent(DROP_EVENT, { detail: { x: clientX, y: clientY } }));
}

type Orb = { x: number; y: number; scale: number; alpha: number; amp: number };

const ORB_KEYS: (keyof Orb)[] = ["x", "y", "scale", "alpha", "amp"];
const HERO_ORB: Orb = { x: 0.42, y: 0.02, scale: 1.2, alpha: 0.6, amp: 0.6 };
const MAX_RIPPLES = 5;
const CAMERA_Z = 7;
const FOV = (45 * Math.PI) / 180;

const hex = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);

// Couleurs du logo TONDE : violet en haut, cyan en bas, indigo sur le côté.
const COLOR_VIOLET = hex("#6C47FF");
const COLOR_CYAN = hex("#00D4FF");
const COLOR_INDIGO = hex("#3B4FDE");

const MESH_VERTEX = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aData; // x: position le long de la ligne, y: aléa de la ligne, z: 0 parallèle / 1 méridien

uniform mat4 uProj;
uniform mat3 uRot;
uniform vec3 uOffset;
uniform float uRadius;
uniform float uTime;
uniform float uAmp;
uniform float uAspect;
uniform vec2 uMouse;
uniform vec2 uMouseVel;
uniform float uHover;
uniform vec4 uRipple[${MAX_RIPPLES}];

varying float vAlpha;
varying float vMix;
varying float vSide;
varying float vGlow;
varying float vU;
varying float vRnd;
varying float vType;

float lumps(vec3 n, float t) {
  float a = sin(n.x * 1.6 + t * 0.9) * sin(n.y * 2.2 - t * 0.7);
  float b = sin(n.y * 3.3 + t * 0.6) * sin(n.z * 2.4 + t * 0.8) * 0.55;
  float c = sin(n.z * 4.8 - t * 1.1) * sin(n.x * 3.6 + t * 0.5) * 0.3;
  float d = sin((n.x + n.z) * 6.2 + t * 1.6) * 0.05;
  return (a + b + c) * 0.36 + d;
}

void main() {
  vec3 n = aPos;
  float t = uTime * 0.18;
  vec3 p = n * (1.0 + lumps(n, t) * uAmp);
  p.y *= 1.1;

  vec3 v = uRot * (p * uRadius) + uOffset;
  vec3 nv = normalize(uRot * n);
  vec4 clip = uProj * vec4(v, 1.0);
  vec2 ndc = clip.xy / clip.w;
  vec2 q = vec2(ndc.x * uAspect, ndc.y);

  // Curseur : effet de lentille + sillage dans le sens du mouvement
  vec2 dm = q - vec2(uMouse.x * uAspect, uMouse.y);
  float md = length(dm);
  float fall = exp(-md * md * 7.5) * uHover;
  vec2 off = (dm / (md + 0.0001)) * fall * 0.06;
  off += vec2(uMouseVel.x * uAspect, uMouseVel.y) * fall * 0.075;
  float glow = fall * 0.55;

  // Gouttes : cratère puis ondes concentriques depuis le point cliqué
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipple[i];
    float age = uTime - r.z;
    if (r.w > 0.0 && age > 0.0 && age < 3.4) {
      vec2 dr = q - vec2(r.x * uAspect, r.y);
      float d = length(dr);
      vec2 dir = dr / (d + 0.0001);
      float x = d - age * 0.78;
      float env = exp(-x * x * 34.0) * exp(-age * 1.1) * r.w;
      float wave = sin(x * 34.0) * env;
      off += dir * wave * 0.042;
      off -= dir * exp(-d * d * 55.0) * exp(-age * 5.5) * 0.045 * r.w;
      glow += env * 1.25 + exp(-d * d * 140.0) * exp(-age * 4.5) * 1.6 * r.w;
    }
  }

  ndc += vec2(off.x / uAspect, off.y);
  gl_Position = vec4(ndc * clip.w, clip.z, clip.w);

  float rim = 1.0 - abs(nv.z);
  vAlpha = mix(0.3, 1.0, pow(rim, 1.35)) * (nv.z < 0.0 ? 0.5 : 1.0);
  vMix = clamp(0.5 - p.y * 0.45, 0.0, 1.0);
  vSide = clamp(0.5 + nv.x * 0.5, 0.0, 1.0);
  vGlow = glow;
  vU = aData.x;
  vRnd = aData.y;
  vType = aData.z;
}
`;

const MESH_FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uAlpha;
uniform float uFlowRing;
uniform float uFlowMeridian;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

varying float vAlpha;
varying float vMix;
varying float vSide;
varying float vGlow;
varying float vU;
varying float vRnd;
varying float vType;

void main() {
  vec3 col = mix(uColA, uColB, smoothstep(0.32, 1.0, vMix));
  col = mix(col, uColC, smoothstep(0.55, 1.0, vSide) * 0.5 * (1.0 - vMix));

  // Impulsions : une ligne sur trois transporte des « tickets » lumineux
  bool meridian = vType > 0.5;
  float flow = meridian ? uFlowMeridian : uFlowRing;
  float f = fract(vU * (meridian ? 2.0 : 3.0) - flow - vRnd * 7.0);
  float carrier = step(0.64, fract(vRnd * 13.7));
  float pulse = pow(smoothstep(0.82, 1.0, f), 3.0) * carrier;

  float a = uAlpha * vAlpha * 0.42 + pulse * 0.6 * uAlpha + vGlow * 0.55;
  // #E0E7FF (reflet du logo)
  col += vec3(0.878, 0.906, 1.0) * (pulse * 0.55 + vGlow * 0.5);
  gl_FragColor = vec4(col * a, a);
}
`;

const STAR_VERTEX = /* glsl */ `
attribute vec3 aStar;
uniform float uTime;
uniform float uScroll;
uniform float uDpr;
varying float vA;
void main() {
  float y = mod(aStar.y + 1.0 + uScroll * (0.4 + aStar.z * 0.6), 2.0) - 1.0;
  gl_Position = vec4(aStar.x, y, 0.0, 1.0);
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aStar.z * 1.8) + aStar.z * 40.0);
  vA = (0.18 + aStar.z * 0.5) * twinkle;
  gl_PointSize = (aStar.z > 0.93 ? 2.2 : 1.3) * uDpr;
}
`;

const STAR_FRAGMENT = /* glsl */ `
precision mediump float;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vA;
  // #C7E8FF (reflet du logo)
  gl_FragColor = vec4(vec3(0.78, 0.91, 1.0) * a, a);
}
`;

// Ondes d'une goutte : anneaux dessinés au point du clic, visibles même hors du maillage.
const RING_SEGMENTS = 96;
const RING_VERTICES = (RING_SEGMENTS + 1) * 2;
const RING_TRAIN = [
  { offset: 0, width: 0.016, alpha: 0.5 },
  { offset: 0.085, width: 0.012, alpha: 0.3 },
  { offset: 0.17, width: 0.009, alpha: 0.15 },
];

const RING_VERTEX = /* glsl */ `
attribute vec2 aRing; // x: angle (0..1), y: bord intérieur (0) ou extérieur (1)
uniform vec2 uCenter;
uniform float uRadius;
uniform float uWidth;
uniform float uAspect;
varying float vEdge;
void main() {
  float a = aRing.x * 6.2831853;
  float r = max(uRadius + (aRing.y - 0.5) * uWidth, 0.0);
  vec2 q = vec2(cos(a), sin(a)) * r;
  gl_Position = vec4(uCenter.x + q.x / uAspect, uCenter.y + q.y, 0.0, 1.0);
  vEdge = aRing.y;
}
`;

const RING_FRAGMENT = /* glsl */ `
precision mediump float;
uniform vec4 uColor;
varying float vEdge;
void main() {
  float a = uColor.a * pow(1.0 - abs(vEdge * 2.0 - 1.0), 1.6);
  gl_FragColor = vec4(uColor.rgb * a, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("[mesh] shader:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const v = compile(gl, gl.VERTEX_SHADER, vs);
  const f = compile(gl, gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, v);
  gl.attachShader(program, f);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[mesh] program:", gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/** Parallèles et méridiens d'une sphère unité, en segments GL_LINES. */
function buildSphere(rings: number, ringSegments: number, meridians: number, meridianSegments: number) {
  const total = (rings * ringSegments + meridians * meridianSegments) * 2;
  const data = new Float32Array(total * 6);
  let o = 0;
  const push = (theta: number, phi: number, u: number, rnd: number, type: number) => {
    const s = Math.sin(theta);
    data[o++] = s * Math.cos(phi);
    data[o++] = Math.cos(theta);
    data[o++] = s * Math.sin(phi);
    data[o++] = u;
    data[o++] = rnd;
    data[o++] = type;
  };
  for (let i = 0; i < rings; i++) {
    const theta = (Math.PI * (i + 1)) / (rings + 1);
    const rnd = Math.random();
    for (let j = 0; j < ringSegments; j++) {
      push(theta, (j / ringSegments) * Math.PI * 2, j / ringSegments, rnd, 0);
      push(theta, ((j + 1) / ringSegments) * Math.PI * 2, (j + 1) / ringSegments, rnd, 0);
    }
  }
  for (let k = 0; k < meridians; k++) {
    const phi = (k / meridians) * Math.PI * 2;
    const rnd = Math.random();
    for (let j = 0; j < meridianSegments; j++) {
      push((j / meridianSegments) * Math.PI, phi, j / meridianSegments, rnd, 1);
      push(((j + 1) / meridianSegments) * Math.PI, phi, (j + 1) / meridianSegments, rnd, 1);
    }
  }
  return { data, count: total };
}

function perspective(aspect: number) {
  const f = 1 / Math.tan(FOV / 2);
  const near = 0.1;
  const far = 50;
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

/** Rotation Ry · Rx, en colonnes. */
function rotation(rx: number, ry: number) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  return new Float32Array([cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx]);
}

function parseOrb(value: string | undefined): Orb | null {
  if (!value) return null;
  const parts = value.split(",").map((part) => Number(part.trim()));
  if (parts.length < 5 || parts.some((part) => Number.isNaN(part))) return null;
  const [x, y, scale, alpha, amp] = parts;
  return { x, y, scale, alpha, amp };
}

export function MeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    const meshProgram = link(gl, MESH_VERTEX, MESH_FRAGMENT);
    const starProgram = link(gl, STAR_VERTEX, STAR_FRAGMENT);
    const ringProgram = link(gl, RING_VERTEX, RING_FRAGMENT);
    if (!meshProgram || !starProgram || !ringProgram) {
      canvas.style.display = "none";
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 900;

    // Géométrie
    const sphere = small ? buildSphere(30, 120, 56, 70) : buildSphere(44, 180, 84, 100);
    const meshBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, sphere.data, gl.STATIC_DRAW);

    const starCount = small ? 140 : 260;
    const stars = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      stars[i * 3] = Math.random() * 2 - 1;
      stars[i * 3 + 1] = Math.random() * 2 - 1;
      stars[i * 3 + 2] = Math.random();
    }
    const starBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, starBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);

    const ringData = new Float32Array(RING_VERTICES * 2);
    for (let i = 0; i <= RING_SEGMENTS; i++) {
      ringData.set([i / RING_SEGMENTS, 0, i / RING_SEGMENTS, 1], i * 4);
    }
    const ringBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ringBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, ringData, gl.STATIC_DRAW);

    const meshAttr = {
      pos: gl.getAttribLocation(meshProgram, "aPos"),
      data: gl.getAttribLocation(meshProgram, "aData"),
    };
    const ringAttr = gl.getAttribLocation(ringProgram, "aRing");
    const ring = {
      center: gl.getUniformLocation(ringProgram, "uCenter"),
      radius: gl.getUniformLocation(ringProgram, "uRadius"),
      width: gl.getUniformLocation(ringProgram, "uWidth"),
      aspect: gl.getUniformLocation(ringProgram, "uAspect"),
      color: gl.getUniformLocation(ringProgram, "uColor"),
    };
    const starAttr = gl.getAttribLocation(starProgram, "aStar");
    const u = (name: string) => gl.getUniformLocation(meshProgram, name);
    const mesh = {
      proj: u("uProj"),
      rot: u("uRot"),
      offset: u("uOffset"),
      radius: u("uRadius"),
      time: u("uTime"),
      amp: u("uAmp"),
      aspect: u("uAspect"),
      mouse: u("uMouse"),
      mouseVel: u("uMouseVel"),
      hover: u("uHover"),
      ripple: u("uRipple[0]") ?? u("uRipple"),
      alpha: u("uAlpha"),
      flowRing: u("uFlowRing"),
      flowMeridian: u("uFlowMeridian"),
      colA: u("uColA"),
      colB: u("uColB"),
      colC: u("uColC"),
    };
    const star = {
      time: gl.getUniformLocation(starProgram, "uTime"),
      scroll: gl.getUniformLocation(starProgram, "uScroll"),
      dpr: gl.getUniformLocation(starProgram, "uDpr"),
    };

    gl.useProgram(meshProgram);
    gl.uniform3fv(mesh.colA, COLOR_VIOLET);
    gl.uniform3fv(mesh.colB, COLOR_CYAN);
    gl.uniform3fv(mesh.colC, COLOR_INDIGO);

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    // État
    let width = 0;
    let height = 0;
    let dpr = 1;
    let aspect = 1;
    let proj = perspective(1);
    const current: Orb = { ...HERO_ORB };
    const target: Orb = { ...HERO_ORB };
    const mouse = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0, presence: 0, lastMove: 0, inside: false };
    const ripples = new Float32Array(MAX_RIPPLES * 4);
    let rippleIndex = 0;
    let time = 0;
    let last = performance.now();
    let raf = 0;
    let sections: HTMLElement[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      aspect = width / Math.max(height, 1);
      proj = perspective(aspect);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const collectSections = () => {
      sections = Array.from(document.querySelectorAll<HTMLElement>("[data-orb]"));
    };

    const pickTarget = () => {
      const center = window.innerHeight * 0.5;
      // Écran en portrait : une section peut placer la sphère autrement (data-orb-mobile).
      const portrait = window.innerWidth / Math.max(window.innerHeight, 1) < 0.8;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= center && rect.bottom >= center) {
          const orb = parseOrb((portrait && section.dataset.orbMobile) || section.dataset.orb);
          if (orb) Object.assign(target, orb);
          return;
        }
      }
    };

    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const halfH = CAMERA_Z * Math.tan(FOV / 2);
      const halfW = halfH * aspect;
      const portrait = aspect < 0.8;
      const radius = current.scale * Math.min(halfH * 0.62, halfW * 0.95);
      const scrollY = window.scrollY;

      // Étoiles
      gl.useProgram(starProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, starBuffer);
      gl.enableVertexAttribArray(starAttr);
      gl.vertexAttribPointer(starAttr, 3, gl.FLOAT, false, 12, 0);
      gl.uniform1f(star.time, time);
      gl.uniform1f(star.scroll, (scrollY / Math.max(height, 1)) * 0.06);
      gl.uniform1f(star.dpr, dpr);
      gl.drawArrays(gl.POINTS, 0, starCount);
      gl.disableVertexAttribArray(starAttr);

      // Maillage
      gl.useProgram(meshProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer);
      gl.enableVertexAttribArray(meshAttr.pos);
      gl.enableVertexAttribArray(meshAttr.data);
      gl.vertexAttribPointer(meshAttr.pos, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(meshAttr.data, 3, gl.FLOAT, false, 24, 12);

      const rotY = time * 0.045 + scrollY * 0.00032 + mouse.sx * 0.2;
      const rotX = -0.2 + mouse.sy * 0.12 + Math.sin(time * 0.2) * 0.05;

      gl.uniformMatrix4fv(mesh.proj, false, proj);
      gl.uniformMatrix3fv(mesh.rot, false, rotation(rotX, rotY));
      gl.uniform3f(mesh.offset, current.x * halfW * (portrait ? 0.55 : 1), current.y * halfH, -CAMERA_Z);
      gl.uniform1f(mesh.radius, radius);
      gl.uniform1f(mesh.time, time);
      gl.uniform1f(mesh.amp, current.amp);
      gl.uniform1f(mesh.aspect, aspect);
      gl.uniform2f(mesh.mouse, mouse.sx, mouse.sy);
      gl.uniform2f(mesh.mouseVel, mouse.vx, mouse.vy);
      gl.uniform1f(mesh.hover, mouse.presence);
      gl.uniform4fv(mesh.ripple, ripples);
      gl.uniform1f(mesh.alpha, current.alpha);
      gl.uniform1f(mesh.flowRing, (time * 0.035) % 1);
      gl.uniform1f(mesh.flowMeridian, (time * 0.06) % 1);
      gl.drawArrays(gl.LINES, 0, sphere.count);
      gl.disableVertexAttribArray(meshAttr.pos);
      gl.disableVertexAttribArray(meshAttr.data);

      // Gouttes : le front d'onde avance à la même vitesse que l'onde du maillage (0.78 / s).
      let ringsReady = false;
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const strength = ripples[i * 4 + 3];
        const age = time - ripples[i * 4 + 2];
        if (strength <= 0 || age < 0 || age > 3.4) continue;
        if (!ringsReady) {
          gl.useProgram(ringProgram);
          gl.bindBuffer(gl.ARRAY_BUFFER, ringBuffer);
          gl.enableVertexAttribArray(ringAttr);
          gl.vertexAttribPointer(ringAttr, 2, gl.FLOAT, false, 8, 0);
          gl.uniform1f(ring.aspect, aspect);
          ringsReady = true;
        }
        gl.uniform2f(ring.center, ripples[i * 4], ripples[i * 4 + 1]);
        const fade = Math.exp(-age * 1.25) * Math.min(1, age / 0.06) * strength;
        // Blanc bleuté à l'impact, puis violet, puis cyan en s'éloignant.
        const tint = Math.min(1, age / 1.8);
        const white = (1 - tint) * 0.35;
        const r = COLOR_VIOLET[0] + (COLOR_CYAN[0] - COLOR_VIOLET[0]) * tint * 0.7 + white;
        const g = COLOR_VIOLET[1] + (COLOR_CYAN[1] - COLOR_VIOLET[1]) * tint * 0.7 + white;
        const b = COLOR_VIOLET[2] + (COLOR_CYAN[2] - COLOR_VIOLET[2]) * tint * 0.7 + white;
        for (const wave of RING_TRAIN) {
          const radius = age * 0.78 - wave.offset;
          if (radius <= 0) continue;
          gl.uniform1f(ring.radius, radius);
          gl.uniform1f(ring.width, wave.width);
          gl.uniform4f(ring.color, Math.min(r, 1), Math.min(g, 1), Math.min(b, 1), fade * wave.alpha);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, RING_VERTICES);
        }
        // Éclat de l'impact
        const flash = Math.exp(-age * 7) * strength;
        if (flash > 0.02) {
          gl.uniform1f(ring.radius, 0.014 + age * 0.12);
          gl.uniform1f(ring.width, 0.028);
          // #E0E7FF (reflet du logo)
          gl.uniform4f(ring.color, 0.878, 0.906, 1, flash * 0.7);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, RING_VERTICES);
        }
      }
      if (ringsReady) gl.disableVertexAttribArray(ringAttr);
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      const k = 1 - Math.exp(-dt * 2.2);
      for (const key of ORB_KEYS) current[key] += (target[key] - current[key]) * k;

      const km = 1 - Math.exp(-dt * 7);
      const px = mouse.sx;
      const py = mouse.sy;
      mouse.sx += (mouse.x - mouse.sx) * km;
      mouse.sy += (mouse.y - mouse.sy) * km;
      const kv = 1 - Math.exp(-dt * 9);
      const ivx = Math.max(-3, Math.min(3, (mouse.sx - px) / Math.max(dt, 0.001)));
      const ivy = Math.max(-3, Math.min(3, (mouse.sy - py) / Math.max(dt, 0.001)));
      mouse.vx += (ivx - mouse.vx) * kv;
      mouse.vy += (ivy - mouse.vy) * kv;
      const idle = now - mouse.lastMove > 1400;
      const presence = mouse.inside ? (idle ? 0.45 : 1) : 0;
      mouse.presence += (presence - mouse.presence) * (1 - Math.exp(-dt * 3));

      for (let i = 0; i < MAX_RIPPLES; i++) {
        if (ripples[i * 4 + 3] > 0 && time - ripples[i * 4 + 2] > 3.4) ripples[i * 4 + 3] = 0;
      }

      draw();
      raf = requestAnimationFrame(frame);
    };

    // Entrées
    const toNdc = (clientX: number, clientY: number) => ({
      x: (clientX / Math.max(width, 1)) * 2 - 1,
      y: 1 - (clientY / Math.max(height, 1)) * 2,
    });

    const drop = (clientX: number, clientY: number) => {
      const p = toNdc(clientX, clientY);
      const i = rippleIndex % MAX_RIPPLES;
      ripples[i * 4] = p.x;
      ripples[i * 4 + 1] = p.y;
      ripples[i * 4 + 2] = time;
      ripples[i * 4 + 3] = 1;
      rippleIndex++;
    };

    const ignoreTarget = (eventTarget: EventTarget | null) =>
      eventTarget instanceof Element && Boolean(eventTarget.closest("input, textarea, select, [role='dialog']"));

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const p = toNdc(event.clientX, event.clientY);
      mouse.x = p.x;
      mouse.y = p.y;
      mouse.inside = true;
      mouse.lastMove = performance.now();
    };

    let touchStart: { x: number; y: number; t: number } | null = null;

    const onPointerDown = (event: PointerEvent) => {
      if (ignoreTarget(event.target)) return;
      if (event.pointerType === "touch") {
        // timeStamp : heure du geste, pas du traitement. Un tap reste un tap si la page rame.
        touchStart = { x: event.clientX, y: event.clientY, t: event.timeStamp };
        return;
      }
      if (event.button !== 0) return;
      drop(event.clientX, event.clientY);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !touchStart) return;
      const moved = Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y);
      if (moved < 12 && event.timeStamp - touchStart.t < 450) drop(event.clientX, event.clientY);
      touchStart = null;
    };

    const onLeave = () => {
      mouse.inside = false;
    };

    // Goutte demandée par la page (ex. le ticket A-042 appelé dans le hero).
    const onDropRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number }>).detail;
      if (detail && Number.isFinite(detail.x) && Number.isFinite(detail.y)) drop(detail.x, detail.y);
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };

    const onScroll = () => {
      pickTarget();
      if (reduceMotion) {
        Object.assign(current, target);
        draw();
      }
    };

    // Le maillage vit dans le layout : après un changement de page, ses sections ne sont plus dans le DOM.
    let routeTimer = 0;
    const onRoute = () => {
      window.clearTimeout(routeTimer);
      routeTimer = window.setTimeout(() => {
        collectSections();
        pickTarget();
      }, 120);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(raf);
      canvas.style.display = "none";
    };

    resize();
    collectSections();
    pickTarget();
    Object.assign(current, target);

    // Les sections sont montées en même temps que le canvas : on relit la liste après coup.
    const recollect = window.setTimeout(() => {
      collectSections();
      pickTarget();
    }, 600);

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(ROUTE_EVENT, onRoute);
    canvas.addEventListener("webglcontextlost", onContextLost);

    if (reduceMotion) {
      time = 4;
      draw();
    } else {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener(DROP_EVENT, onDropRequest);
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(recollect);
      window.clearTimeout(routeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(ROUTE_EVENT, onRoute);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener(DROP_EVENT, onDropRequest);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(meshBuffer);
      gl.deleteBuffer(starBuffer);
      gl.deleteBuffer(ringBuffer);
      gl.deleteProgram(meshProgram);
      gl.deleteProgram(starProgram);
      gl.deleteProgram(ringProgram);
    };
  }, []);

  // Déclaré après l'effet principal : l'écouteur existe déjà quand l'événement part.
  useEffect(() => {
    window.dispatchEvent(new Event(ROUTE_EVENT));
  }, [pathname]);

  return (
    <>
      <canvas ref={canvasRef} className="t2-gl" aria-hidden="true" />
      <div className="t2-vignette" aria-hidden="true" />
    </>
  );
}
