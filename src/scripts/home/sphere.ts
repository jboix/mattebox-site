/** Draws the film on a surface that starts flat, closes into a sphere, then goes around you. */
import { clamp, ease, mix, progress } from './math.ts';
import { phoneWidth } from './page.ts';

/** Bends the flat picture into a sphere, turns it, and projects it. */
const vertexSource = `
attribute vec2 a;
uniform vec2 flat2, off;
uniform float m, yaw, pitch, dist, f, ar;
uniform mediump float kx;
varying vec2 uv, back;
varying vec3 nn;
const float PI = 3.14159265;
void main() {
  float e = clamp(m * 1.5 - abs(a.x - .5), 0., 1.);
  e = e * e * (3. - 2. * e);
  uv = .5 + vec2(a.x - .5, .5 - a.y) * mix(vec2(1.), vec2(kx, 1.5), e);
  back = vec2(a.x - .5, e);
  float l = (a.x - .5) * 2. * PI, b = (a.y - .5) * PI;
  vec3 s = vec3(sin(l) * cos(b), sin(b), cos(l) * cos(b));
  float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  s = vec3(cy * s.x + sy * s.z, s.y, -sy * s.x + cy * s.z);
  s = vec3(s.x, cp * s.y - sp * s.z, sp * s.y + cp * s.z);
  nn = s;
  vec3 p = mix(vec3((a - .5) * 2. * flat2, 0.), s * .74, e);
  float w = dist - p.z;
  gl_Position = vec4(p.x * f / ar + off.x * w, p.y * f + off.y * w, w * 1.002 - .02, w);
}`;

/** Repeats the picture as a mirror, so it has no seam, and shades the far side. */
const fragmentSource = `
precision mediump float;
uniform sampler2D t;
uniform float shade, kx;
varying vec2 uv, back;
varying vec3 nn;
vec3 film(vec2 p) { return texture2D(t, 1. - abs(mod(p, 2.) - 1.)).rgb; }
void main() {
  float seam = .5 * smoothstep(.4, .5, abs(back.x)) * back.y;
  vec3 c = mix(film(uv), film(uv - vec2(sign(back.x) * kx, 0.)), seam);
  gl_FragColor = vec4(c * mix(1., .32 + .68 * clamp(nn.z, 0., 1.), shade), 1.);
}`;

/**
 * How far the sphere turns before the reader is inside, in radians. Its seam is behind the reader
 * then: a smaller turn shows it at the side of a wide window.
 */
const turn = Math.PI * 0.62;

/** The columns and rows of the surface. */
const columns = 96;
const rows = 48;

/** The sphere, once its canvas has a WebGL context. */
export interface Sphere {
  /** The scroll position it draws. */
  at: number;
  /** Draws one frame. */
  draw: () => void;
}

/**
 * Compiles the program.
 *
 * @param gl - The context.
 * @returns The program.
 */
function programOf(gl: WebGLRenderingContext): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (shader === null) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  return program;
}

/**
 * Sends the surface to the graphics card.
 *
 * @param gl - The context.
 * @param program - The program.
 * @returns How many corners to draw.
 */
function sendSurface(gl: WebGLRenderingContext, program: WebGLProgram): number {
  const corners: number[] = [];
  const triangles: number[] = [];
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      corners.push(x / columns, y / rows);
      if (x === columns || y === rows) continue;
      const k = y * (columns + 1) + x;
      const under = k + columns + 1;
      triangles.push(k, k + 1, under, k + 1, under + 1, under);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
  const place = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  return triangles.length;
}

/**
 * Makes the sphere on a canvas.
 *
 * @param canvas - The canvas.
 * @param poster - The address of the picture it shows before the film.
 * @param video - The film's video element, once there is one.
 * @returns The sphere, or nothing in a browser without WebGL.
 */
export function createSphere(
  canvas: HTMLCanvasElement,
  poster: string,
  video: () => HTMLVideoElement | null,
): Sphere | undefined {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (gl === null) return undefined;
  const program = programOf(gl);
  const corners = sendSurface(gl, program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGB,
    1,
    1,
    0,
    gl.RGB,
    gl.UNSIGNED_BYTE,
    new Uint8Array([28, 29, 30]),
  );
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ] as const) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(28 / 255, 29 / 255, 30 / 255, 1);

  let shape = 1.95;
  let shown = -1;
  let yaw = 0;
  let pitch = 0;
  let drift = 0;
  let held = false;
  let from: readonly [number, number] | undefined;
  const places = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  const show = (source: TexImageSource, width: number, height: number) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    shape = width / height;
  };

  const sphere: Sphere = {
    at: 0,
    draw() {
      const { clientWidth: W, clientHeight: H } = canvas;
      if (H === 0) return;
      const { at: u } = sphere;
      const small = W < phoneWidth;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.round(W * scale);
      const height = Math.round(H * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      const film = video();
      if (
        film !== null &&
        film.readyState >= 2 &&
        film.videoWidth > 0 &&
        shown !== film.currentTime
      ) {
        shown = film.currentTime;
        show(film, film.videoWidth, film.videoHeight);
      }
      const ratio = W / H;
      const closed = ease(progress(u, 3.75, 4.5));
      const inside = ease(progress(u, 5.05, 5.85));
      const far = small ? 4.4 : 3;
      const focal = 1 / Math.tan(mix(0.7, small ? 1.85 : 1.5, inside) / 2);
      const half = far / focal;
      const outside = closed * (1 - inside);
      // One slow turn that ends before the reader goes inside, so the way in is straight.
      const spin =
        (0.15 * progress(u, 3.9, 4.5) ** 2 + 0.85 * (1 - (1 - progress(u, 4.5, 5.1)) ** 1.5)) *
        turn;
      if (!held) drift += 0.0035;
      if (u < 5) {
        held = false;
        yaw *= 0.9;
        pitch *= 0.9;
      }
      gl.uniform2f(
        uniform('flat2'),
        half * Math.max(ratio, shape),
        half * Math.max(1, ratio / shape),
      );
      gl.uniform2f(uniform('off'), small ? 0 : 0.4 * outside, small ? -0.24 * outside : 0);
      gl.uniform1f(uniform('m'), closed);
      gl.uniform1f(uniform('dist'), mix(far, 0, inside));
      gl.uniform1f(uniform('f'), focal);
      gl.uniform1f(uniform('ar'), ratio);
      gl.uniform1f(
        uniform('yaw'),
        Math.sin(drift * 1.6) * 0.45 * closed * (1 - inside * 0.8) + yaw + spin,
      );
      gl.uniform1f(uniform('pitch'), 0.16 * outside + pitch * inside);
      gl.uniform1f(uniform('kx'), 3 / shape);
      gl.uniform1f(uniform('shade'), outside);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, corners, gl.UNSIGNED_SHORT, 0);
    },
  };

  const picture = new Image();
  picture.addEventListener('load', () => {
    if (shown >= 0) return;
    show(picture, picture.width, picture.height);
    sphere.draw();
  });
  picture.src = poster;

  canvas.addEventListener('pointerdown', (event) => {
    from = [event.clientX, event.clientY];
    held = true;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (event) => {
    if (from === undefined) return;
    yaw += (event.clientX - from[0]) * 0.004;
    // A finger scrolls the page up and down, so only a mouse tilts the picture.
    if (event.pointerType === 'mouse') {
      pitch = clamp(pitch + (event.clientY - from[1]) * 0.004, -1, 1);
    }
    from = [event.clientX, event.clientY];
  });
  const release = () => {
    from = undefined;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  return sphere;
}
