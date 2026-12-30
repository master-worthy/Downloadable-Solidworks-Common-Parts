// The 3D view. It shows one part in the light and turns it when you drag. No library, just WebGL.

const POINT = `#version 300 es
in vec3 place; in vec3 normal; uniform mat3 turn; uniform vec3 middle; uniform vec3 zoom;
out vec3 at; out vec3 way;
void main() { at = place; way = normal; vec3 p = turn * (place - middle) * zoom; gl_Position = vec4(p.xy, -p.z, 1.0); }`;

// The thread isn't cut into the shape, it's only drawn with light and shadow
const SURFACE = `#version 300 es
precision highp float;
in vec3 at; in vec3 way; uniform mat3 turn; uniform vec4 thread; out vec4 colour;
void main() {
  vec3 n = normalize(way);
  float shade = 1.0, pitch = thread.z;
  if (pitch > 0.0 && at.x > thread.x && at.x < thread.y && abs(length(at.yz) - thread.w) < 0.04 * thread.w && abs(n.x) < 0.3) {
    float t = fract(at.x / pitch - atan(at.z, at.y) / 6.2831853), height = abs(t - 0.5) * 2.0;
    float small = smoothstep(0.2, 0.6, length(vec2(dFdx(at.x), dFdy(at.x))) / pitch);
    vec3 flank = height > 0.86 || height < 0.12 ? n : normalize(vec3(t < 0.5 ? 0.8 : -0.8, n.yz * 0.6));
    n = normalize(mix(flank, n, small));
    shade = mix(mix(0.5, 1.0, height), 0.78, small);
  }
  n = normalize(turn * n);
  float key = max(dot(n, normalize(vec3(-0.45, 0.7, 0.6))), 0.0), fill = max(dot(n, normalize(vec3(0.7, -0.1, 0.5))), 0.0);
  float shine = pow(max(dot(n, normalize(vec3(-0.25, 0.4, 1.0))), 0.0), 38.0);
  colour = vec4(vec3(0.70, 0.745, 0.80) * shade * (0.5 + 0.48 * key + 0.2 * fill) + shine * 0.22 * shade, 1.0);
}`;

const LINE = `#version 300 es
in vec3 from; in vec3 to; uniform mat3 turn; uniform vec3 middle; uniform vec3 zoom; uniform vec3 size;
void main() {
  vec3 a = turn * (from - middle) * zoom, b = turn * (to - middle) * zoom, p = gl_VertexID < 2 ? a : b;
  vec2 along = (b.xy - a.xy) * size.xy, side = length(along) > 0.0 ? normalize(vec2(-along.y, along.x)) : vec2(0.0);
  gl_Position = vec4(p.xy + side * (gl_VertexID % 2 == 0 ? 1.0 : -1.0) * size.z / size.xy, -p.z - 0.004, 1.0);
}`;
const INK = `#version 300 es
precision highp float; out vec4 colour; void main() { colour = vec4(0.04, 0.05, 0.07, 1.0); }`;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => a.map(value => value / Math.hypot(...a));

/** The three directions of the screen (right, up, towards you), for somebody who looks from `eye`. */
function lookFrom(eye, up) {
  const towards = unit(eye), right = unit(cross(up, towards));
  return [right, cross(towards, right), towards];
}

/** A view on this canvas, or null if the browser can't do it. */
export function viewOn(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = (vertex, fragment) => {
    const made = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made));
    return made;
  };
  const surface = program(POINT, SURFACE), line = program(LINE, INK);
  const buffers = { place: gl.createBuffer(), normal: gl.createBuffer(), triangles: gl.createBuffer(), lines: gl.createBuffer() };
  let part = null, start = null, turn = null, waiting = 0;

  function feed(shader, name, buffer, step = 0, offset = 0, each = 0) {
    const place = gl.getAttribLocation(shader, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 3, gl.FLOAT, false, step, offset);
    gl.vertexAttribDivisor(place, each);
  }

  function paint() {
    waiting = 0;
    const dense = Math.min(devicePixelRatio || 1, 2.5), W = Math.round(canvas.clientWidth * dense), H = Math.round(canvas.clientHeight * dense);
    if (!part || !W || !H) return;
    if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
    const scale = Math.min(W, H) * 0.47 / part.radius, zoom = [scale * 2 / W, scale * 2 / H, 0.9 / part.radius];
    const matrix = [0, 1, 2].flatMap(column => turn.map(row => row[column]));
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    for (const shader of [surface, line]) {
      gl.useProgram(shader);
      gl.uniformMatrix3fv(gl.getUniformLocation(shader, "turn"), false, matrix);
      gl.uniform3fv(gl.getUniformLocation(shader, "middle"), part.middle);
      gl.uniform3fv(gl.getUniformLocation(shader, "zoom"), zoom);
    }
    gl.bindVertexArray(null);
    for (let place = 0; place < 4; place++) gl.disableVertexAttribArray(place);
    gl.useProgram(surface);
    gl.uniform4fv(gl.getUniformLocation(surface, "thread"), part.thread);
    feed(surface, "place", buffers.place);
    feed(surface, "normal", buffers.normal);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.triangles);
    gl.drawElements(gl.TRIANGLES, part.triangles, gl.UNSIGNED_INT, 0);
    gl.useProgram(line);
    gl.uniform3f(gl.getUniformLocation(line, "size"), W / 2, H / 2, 0.8 * dense);
    feed(line, "from", buffers.lines, 24, 0, 1);
    feed(line, "to", buffers.lines, 24, 12, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, part.lines);
  }
  const repaint = () => { waiting ||= requestAnimationFrame(paint); };

  /** Turns the part as it's seen: `right` and `down` in radians. */
  function roll(right, down) {
    const [x, y, z] = turn, [a, b, c, d] = [Math.cos(right), Math.sin(right), Math.cos(down), Math.sin(down)];
    const x2 = x.map((value, n) => value * a + z[n] * b), z2 = z.map((value, n) => value * a - x[n] * b);
    turn = [x2, y.map((value, n) => value * c - z2[n] * d), z2.map((value, n) => value * c + y[n] * d)];
    const front = unit(turn[2]), side = unit(turn[0].map((value, n) => value - front[n] * dot(turn[0], front)));      // stays square
    turn = [side, cross(front, side), front];
    repaint();
  }

  let held = null;
  canvas.addEventListener("pointerdown", event => { held = [event.clientX, event.clientY]; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener("pointermove", event => {
    if (!held || !turn) return;
    roll((event.clientX - held[0]) * 0.011, (event.clientY - held[1]) * 0.011);
    held = [event.clientX, event.clientY];
  });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { held = null; });
  canvas.addEventListener("dblclick", () => { if (start) { turn = start; repaint(); } });
  canvas.addEventListener("keydown", event => {
    const way = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[event.key];
    if (!way || !turn) return;
    event.preventDefault();
    roll(...way);
  });
  new ResizeObserver(repaint).observe(canvas);

  return {
    /** Shows a shape. `thread` is where it is: from x, to x, pitch and radius. `eye` and `up` say where you look from at first. */
    show({ vertices, normals, triangles, lines }, thread, eye, up) {
      const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
      vertices.forEach((value, n) => { low[n % 3] = Math.min(low[n % 3], value); high[n % 3] = Math.max(high[n % 3], value); });
      const middle = low.map((value, n) => (value + high[n]) / 2);
      let radius = 0;
      for (let n = 0; n < vertices.length; n += 3)
        radius = Math.max(radius, Math.hypot(vertices[n] - middle[0], vertices[n + 1] - middle[1], vertices[n + 2] - middle[2]));
      for (const [buffer, data, kind] of [[buffers.place, vertices, gl.ARRAY_BUFFER], [buffers.normal, normals, gl.ARRAY_BUFFER],
        [buffers.lines, lines, gl.ARRAY_BUFFER], [buffers.triangles, triangles, gl.ELEMENT_ARRAY_BUFFER]]) {
        gl.bindBuffer(kind, buffer);
        gl.bufferData(kind, data, gl.DYNAMIC_DRAW);
      }
      const first = lookFrom(eye, up);
      if (!turn || String(first) !== String(start)) turn = first;                               // keeps how you turned it, for the same kind of part
      start = first;
      part = { middle, radius, thread, triangles: triangles.length, lines: lines.length / 6 };
      repaint();
    }
  };
}
