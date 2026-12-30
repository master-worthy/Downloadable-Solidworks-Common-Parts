// The big 3D view: one part in studio light, with its measurements on it. No library, just WebGL.
// The part lies on the ground (`base` says how), and you walk around it: `side` is the angle around it, `up` how far above you are.

const BODY = `#version 300 es
in vec3 place; in vec3 normal; uniform mat3 turn; uniform vec3 middle; uniform vec3 zoom; uniform vec2 shift;
out vec3 at; out vec3 way; out vec2 screen;
void main() {
  vec3 p = turn * (place - middle);
  at = place; way = normal; screen = p.xy * zoom.xy;
  gl_Position = vec4(screen + shift, -p.z * zoom.z, 1.0);
}`;

// Metal is mostly what it reflects, so this is a small photo studio: a big soft light above, a strip on the right, a white wall on the left
// and a dark card at the horizon.
// The thread isn't cut into the shape, it's only drawn with light and shadow.
const SURFACE = `#version 300 es
precision highp float;
in vec3 at; in vec3 way; in vec2 screen; uniform mat3 turn; uniform vec4 thread; uniform vec4 metal; uniform float rough; out vec4 colour;
float studio(vec3 r) {
  float soft = 0.12 + rough;
  float light = 0.56 + 0.18 * smoothstep(-0.2, 1.0, r.y) - 0.10 * smoothstep(-0.5, -1.0, r.y);
  vec2 above = r.xz / max(r.y, 0.04) - vec2(-0.45, 0.55);
  light += 0.62 * step(0.0, r.y) * smoothstep(1.15 + soft, 0.85 - soft, abs(above.x)) * smoothstep(0.80 + soft, 0.50 - soft, abs(above.y));
  vec2 right = r.yz / max(r.x, 0.04) - vec2(0.2, 0.5);
  light += 0.34 * step(0.0, r.x) * smoothstep(0.95 + soft, 0.65 - soft, abs(right.x)) * smoothstep(0.42 + soft, 0.22 - soft, abs(right.y));
  light += 0.26 * smoothstep(0.15, 0.95, -r.x) * smoothstep(-0.75, 0.55, r.y);
  return light - 0.34 * exp(-pow((r.y + 0.12) / (0.11 + 0.35 * rough), 2.0));
}
void main() {
  vec3 n = normalize(way);
  float shade = 1.0, pitch = thread.z;
  if (pitch > 0.0 && at.x > thread.x && at.x < thread.y && abs(length(at.yz) - thread.w) < 0.04 * thread.w && abs(n.x) < 0.3) {
    float t = fract(at.x / pitch - atan(at.z, at.y) / 6.2831853), height = abs(t - 0.5) * 2.0;               // 0 in the groove, 1 on the crest
    float pixel = length(vec2(dFdx(at.x), dFdy(at.x))) / pitch, small = smoothstep(0.2, 0.6, pixel), soft = 1.5 * pixel;
    float slope = smoothstep(0.10 - soft, 0.14 + soft, height) * (1.0 - smoothstep(0.84 - soft, 0.88 + soft, height)) * (1.0 - small);
    n = normalize(mix(n, vec3(t < 0.5 ? 0.8 : -0.8, n.yz * 0.6), slope));
    shade = mix(mix(0.45, 1.0, height), 0.75, small);
  }
  n = normalize(turn * n);
  vec3 eye = normalize(vec3(-screen * 0.55, 1.0));                                     // a little perspective, so flat faces aren't one flat colour
  float edge = pow(1.0 - max(dot(n, eye), 0.0), 4.0), light = studio(reflect(-eye, n));
  float plain = 0.62 + 0.38 * max(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0);
  vec3 seen = metal.rgb * plain * (1.0 - metal.a) + mix(metal.rgb, vec3(1.0), 0.6 * edge) * light * 1.18 * metal.a + (1.0 - metal.a) * 0.16 * light;
  colour = vec4(seen * shade, 1.0);
}`;

const LINE = `#version 300 es
in vec3 from; in vec3 to; uniform mat3 turn; uniform vec3 middle; uniform vec3 zoom; uniform vec2 shift; uniform vec3 size;
void main() {
  vec3 a = turn * (from - middle) * zoom, b = turn * (to - middle) * zoom, p = gl_VertexID < 2 ? a : b;
  vec2 along = (b.xy - a.xy) * size.xy, side = length(along) > 0.0 ? normalize(vec2(-along.y, along.x)) : vec2(0.0);
  gl_Position = vec4(p.xy + shift + side * (gl_VertexID % 2 == 0 ? 1.0 : -1.0) * size.z / size.xy, -p.z - 0.004, 1.0);
}`;
const INK = `#version 300 es
precision highp float; uniform vec4 ink; out vec4 colour; void main() { colour = vec4(ink.rgb * ink.a, ink.a); }`;

// The shadow: the part seen from above, then blurred twice, then laid on the ground
const ABOVE = `#version 300 es
in vec3 place; uniform mat3 base; uniform vec3 middle; uniform vec4 field; out float height;
void main() { vec3 p = base * (place - middle); height = (p.y - field.z) / field.w; gl_Position = vec4(p.x / field.x, p.z / field.y, height * 1.8 - 0.9, 1.0); }`;
const NEAR = `#version 300 es
precision highp float; in float height; out vec4 colour; void main() { colour = vec4(vec3(exp(-1.6 * max(height, 0.0))), 1.0); }`;
const SHEET = `#version 300 es
out vec2 spot; void main() { spot = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(spot * 2.0 - 1.0, 0.0, 1.0); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 spot; uniform sampler2D picture; uniform vec2 step; out vec4 colour;
void main() {
  float sum = 0.0, all = 0.0;
  for (int n = -14; n <= 14; n++) { float w = exp(-float(n * n) / 72.0); sum += w * texture(picture, spot + step * float(n)).r; all += w; }
  colour = vec4(vec3(sum / all), 1.0);
}`;
const FLOOR = `#version 300 es
uniform mat3 view; uniform vec3 zoom; uniform vec2 shift; uniform vec4 field; out vec2 spot;
void main() {
  spot = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec3 p = view * vec3((spot.x * 2.0 - 1.0) * field.x, field.z, (spot.y * 2.0 - 1.0) * field.y) * zoom;
  gl_Position = vec4(p.xy + shift, 0.98, 1.0);
}`;
const SHADE = `#version 300 es
precision highp float; in vec2 spot; uniform sampler2D picture; uniform float dark; out vec4 colour;
void main() {
  float edge = smoothstep(0.0, 0.12, min(min(spot.x, 1.0 - spot.x), min(spot.y, 1.0 - spot.y)));
  colour = vec4(0.0, 0.0, 0.0, texture(picture, spot).r * dark * edge);
}`;

const times = (m, v) => m.map(row => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
const product = (a, b) => a.map(row => [0, 1, 2].map(k => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k]));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const columns = m => [0, 1, 2].flatMap(k => m.map(row => row[k]));
const lookFrom = (side, up) => {
  const [a, b, c, d] = [Math.cos(side), Math.sin(side), Math.cos(up), Math.sin(up)];
  return [[a, 0, b], [b * d, c, -a * d], [-b * c, d, a * c]];
};
const smooth = (from, to, x) => { const t = Math.min(Math.max((x - from) / (to - from), 0), 1); return t * t * (3 - 2 * t); };

const plus = ([x, y], [u, v], much) => [x + u * much, y + v * much];
const line = (...points) => `M${points.map(point => point.map(value => value.toFixed(1)).join(" ")).join("L")}`;

/** One measurement as SVG. It lies in a plane, and disappears when you look along that plane. marks.js says what the numbers mean. */
function drawn({ a, b, out, lift = 0, round = 0, px = 28, skip = [0, 0], text, edit, label, cut }, { put, turn, scale, font, W }) {
  const flat = times(turn, cross(b.map((value, n) => value - a[n]), out)), seen = times(turn, out), long = Math.hypot(seen[0], seen[1]);
  const strong = smooth(0.24, 0.42, Math.abs(flat[2]) / Math.hypot(...flat));
  if (strong < 0.05 || long < 0.05) return "";
  const away = [seen[0] / long, -seen[1] / long], ends = [put(a), put(b)];
  const far = (lift * long + round * Math.sqrt(Math.max(1 - long * long, 0))) * scale + px * font / 16;
  const [P, Q] = ends.map(end => plus(end, away, far)), length = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1;
  const along = [(Q[0] - P[0]) / length, (Q[1] - P[1]) / length], across = [-along[1], along[0]];
  // If there's no room between the arrows, they point inwards from outside, and the number moves out
  const wide = text.length * font * 0.51 + (edit ? 22 : 8), taken = Math.abs(along[0]) * wide + Math.abs(along[1]) * font * 1.4;
  const inside = length > taken + 22, middle = plus(P, along, length / 2), [x, y] = inside ? middle : plus(middle, away, 15 + Math.abs(away[0]) * wide / 2);
  const at = [Math.min(Math.max(x, wide / 2 + 6), W - wide / 2 - 6), y];
  const thin = ends.map((end, n) => line(plus(end, away, Math.min(skip[n] * scale * long + 5, far)), plus(end, away, far + 6))).join("")
    + (inside ? line(P, Q) : line(plus(P, along, -16), plus(Q, along, 16)));
  const tip = (point, way) => `${line(point, plus(plus(point, along, way * 9), across, 2.7), plus(plus(point, along, way * 9), across, -2.7))}Z`;
  const broken = cut && inside ? [-1, 1].map(way => {                                             // it's longer than it looks
    const spot = plus(middle, along, way * (taken / 2 + 9));
    return line(plus(plus(spot, across, 7), along, -3), plus(plus(spot, across, -7), along, 3));
  }).join("") : "";
  return `<g${edit ? ` class="free" data-edit="${edit}" tabindex="0" role="button" aria-label="${label}"` : ""} opacity="${strong.toFixed(2)}">`
    + `<path class="halo" d="${thin}"/><path class="thin" d="${thin}${broken}"/><path class="tip" d="${tip(P, inside ? 1 : -1)}${tip(Q, inside ? -1 : 1)}"/>`
    + (edit ? `<rect x="${at[0] - wide / 2}" y="${at[1] - font * 0.94}" width="${wide}" height="${font * 1.88}" rx="2"/>` : "")
    + `<text x="${at[0]}" y="${at[1]}" dy=".35em">${text}</text></g>`;
}

/** A view on this canvas, or null if the browser can't do it. `marks` is an SVG on top of it for the measurements. `room` says how many
 *  pixels stay free around the part: `top` and `bottom` for other things on the page, `across` and `along` for the measurements. If
 *  `bottom` changes, call `refresh`. */
export function viewOn(canvas, marks, room) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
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
  const surface = program(BODY, SURFACE), edges = program(LINE, INK), above = program(ABOVE, NEAR), blur = program(SHEET, BLUR);
  const floor = program(FLOOR, SHADE);
  const buffers = { place: gl.createBuffer(), normal: gl.createBuffer(), triangles: gl.createBuffer(), lines: gl.createBuffer() };
  const MAP = 320, maps = [0, 1].map(() => {              // two small pictures for the shadow
    const picture = gl.createTexture(), frame = gl.createFramebuffer(), depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MAP, MAP, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, MAP, MAP);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    return { picture, frame };
  });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let part = null, now = null, goal = null, waiting = 0, last = 0, pose = "3d", held = null;

  const uniform = (shader, name) => gl.getUniformLocation(shader, name);
  function feed(shader, name, buffer, step = 0, offset = 0, each = 0) {
    const place = gl.getAttribLocation(shader, name);
    if (place < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 3, gl.FLOAT, false, step, offset);
    gl.vertexAttribDivisor(place, each);
  }
  const clear = () => { for (let n = 0; n < 4; n++) gl.disableVertexAttribArray(n); };

  /** The measurements are a bit bigger on a big screen. */
  const growth = () => Math.min(Math.max(canvas.clientWidth / 1056, 1), 1.25);

  /** How many pixels a mm can have, so that the part fits from this direction with some room for the measurements. */
  function fit({ side, up, bottom }) {
    const view = product(lookFrom(side, up), part.base), W = canvas.clientWidth, H = canvas.clientHeight - room.top - bottom, more = growth();
    let wide = 0, high = 0;
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const seen = times(view, [x * part.half[0], y * part.half[1], z * part.half[2]]);
      wide = Math.max(wide, Math.abs(seen[0]));
      high = Math.max(high, Math.abs(seen[1]));
    }
    return Math.max(Math.min((W * 0.5 - room.across * more) / wide, (H * 0.5 - room.along * more) / high, 46 * more), 0.01);
  }

  function shadow() {
    gl.viewport(0, 0, MAP, MAP);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, maps[0].frame);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    clear();
    gl.useProgram(above);
    gl.uniformMatrix3fv(uniform(above, "base"), false, columns(part.base));
    gl.uniform3fv(uniform(above, "middle"), part.middle);
    gl.uniform4fv(uniform(above, "field"), part.field);
    feed(above, "place", buffers.place);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.triangles);
    gl.drawElements(gl.TRIANGLES, part.triangles, gl.UNSIGNED_INT, 0);
    gl.disable(gl.DEPTH_TEST);
    clear();
    gl.useProgram(blur);
    for (const [from, to, step] of [[0, 1, [1.15 / MAP, 0]], [1, 0, [0, 1.15 / MAP]]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, maps[to].frame);
      gl.bindTexture(gl.TEXTURE_2D, maps[from].picture);
      gl.uniform2fv(uniform(blur, "step"), step);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function paint(time) {
    waiting = 0;
    const dense = Math.min(devicePixelRatio || 1, 2.5), W = Math.round(canvas.clientWidth * dense), H = Math.round(canvas.clientHeight * dense);
    if (!part || !W || !H) return;
    if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
    // Glides to where it should be
    goal.bottom = room.bottom;
    goal.scale = held ? Math.min(goal.scale, fit(goal)) : fit(goal);
    const pull = !now || calm.matches ? 1 : 1 - Math.exp(-Math.min(time - last, 60) / (held ? 28 : 95));
    now ??= { ...goal };
    for (const key of Object.keys(goal)) now[key] += (goal[key] - now[key]) * pull;
    const moving = Math.abs(goal.side - now.side) + Math.abs(goal.up - now.up) + Math.abs(goal.scale / now.scale - 1)
      + Math.abs(goal.bottom - now.bottom) / 400 > 0.0008;
    if (!moving) Object.assign(now, goal);
    last = time;
    if (part.fresh) { shadow(); part.fresh = false; }

    const view = lookFrom(now.side, now.up), turn = product(view, part.base), scale = Math.min(now.scale, fit(now) * 1.02);
    const zoom = [scale * dense * 2 / W, scale * dense * 2 / H, 0.9 / part.radius], shift = [0, (now.bottom - room.top) * dense / H];
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    clear();
    gl.useProgram(floor);
    gl.uniformMatrix3fv(uniform(floor, "view"), false, columns(view));
    gl.uniform3fv(uniform(floor, "zoom"), zoom);
    gl.uniform2fv(uniform(floor, "shift"), shift);
    gl.uniform4fv(uniform(floor, "field"), part.field);
    gl.uniform1f(uniform(floor, "dark"), 0.42 * smooth(0.02, 0.3, Math.sin(now.up)));
    gl.bindTexture(gl.TEXTURE_2D, maps[0].picture);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    for (const shader of [surface, edges]) {
      gl.useProgram(shader);
      gl.uniformMatrix3fv(uniform(shader, "turn"), false, columns(turn));
      gl.uniform3fv(uniform(shader, "middle"), part.middle);
      gl.uniform3fv(uniform(shader, "zoom"), zoom);
      gl.uniform2fv(uniform(shader, "shift"), shift);
    }
    gl.useProgram(surface);
    gl.uniform4fv(uniform(surface, "thread"), part.thread);
    gl.uniform4fv(uniform(surface, "metal"), part.look.metal);
    gl.uniform1f(uniform(surface, "rough"), part.look.rough);
    feed(surface, "place", buffers.place);
    feed(surface, "normal", buffers.normal);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.triangles);
    gl.drawElements(gl.TRIANGLES, part.triangles, gl.UNSIGNED_INT, 0);
    gl.useProgram(edges);
    gl.uniform3f(uniform(edges, "size"), W / 2, H / 2, 0.55 * dense);
    gl.uniform4fv(uniform(edges, "ink"), part.look.ink);
    feed(edges, "from", buffers.lines, 24, 0, 1);
    feed(edges, "to", buffers.lines, 24, 12, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, part.lines);
    if (marks) measure(turn, scale);
    if (moving) repaint();
  }
  const repaint = () => { waiting ||= requestAnimationFrame(paint); };

  /** Draws the measurements over the part. */
  function measure(turn, scale) {
    const W = canvas.clientWidth, cx = W / 2, cy = (room.top + canvas.clientHeight - now.bottom) / 2, font = 16 * growth();
    const put = point => {
      const [x, y] = times(turn, point.map((value, n) => value - part.middle[n]));
      return [cx + x * scale, cy - y * scale];
    };
    marks.style.fontSize = `${font}px`;
    const wanted = part.marks({ right: turn[0], toward: turn[2] }).filter(({ only }) => !only || only === pose);
    marks.innerHTML = wanted.map(mark => drawn(mark, { put, turn, scale, font, W })).join("");
  }

  canvas.addEventListener("pointerdown", event => { held = [event.clientX, event.clientY]; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener("pointermove", event => {
    if (!held || !goal) return;
    walk((event.clientX - held[0]) * 0.0095, (event.clientY - held[1]) * 0.0095);
    held = [event.clientX, event.clientY];
  });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { held = null; repaint(); });
  canvas.addEventListener("keydown", event => {
    const way = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[event.key];
    if (!way || !goal) return;
    event.preventDefault();
    walk(...way);
  });
  /** Walks around the part. `right` and `down` in radians. */
  function walk(right, down) {
    goal.side += right;
    goal.up = Math.min(Math.max(goal.up + down, -0.35), Math.PI / 2);
    if (pose !== "free") { pose = "free"; self.onpose?.(pose); }
    repaint();
  }
  new ResizeObserver(repaint).observe(canvas);

  const self = {
    onpose: null,
    /** Shows a part. If somebody has turned the last one, another kind of part starts from the 3D direction again. */
    show({ vertices, normals, triangles, lines }, { kind, base, poses, look, thread, marks: list }) {
      const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
      vertices.forEach((value, n) => { low[n % 3] = Math.min(low[n % 3], value); high[n % 3] = Math.max(high[n % 3], value); });
      const middle = low.map((value, n) => (value + high[n]) / 2), half = low.map((value, n) => (high[n] - value) / 2), radius = Math.hypot(...half);
      for (const [buffer, data, kind] of [[buffers.place, vertices, gl.ARRAY_BUFFER], [buffers.normal, normals, gl.ARRAY_BUFFER],
        [buffers.lines, lines, gl.ARRAY_BUFFER], [buffers.triangles, triangles, gl.ELEMENT_ARRAY_BUFFER]]) {
        gl.bindBuffer(kind, buffer);
        gl.bufferData(kind, data, gl.DYNAMIC_DRAW);
      }
      const size = base.map(row => row.reduce((sum, value, n) => sum + Math.abs(value) * half[n], 0)), gap = 0.10 * radius;
      const spread = 0.55 * Math.min(...size) + 0.28 * radius;
      const jump = !part || String(part.base) !== String(base);                                                 // it lies in another way now
      if (part?.kind !== kind && pose === "free") pose = "3d";
      // The field of the shadow: half its size in x and z, how low the ground is, and how high the part is
      part = { kind, base, poses, look, thread, middle, half, radius, marks: list, fresh: true, triangles: triangles.length, lines: lines.length / 6,
        field: [size[0] + spread, size[2] + spread, -size[1] - gap, 2 * size[1] + gap] };
      if (pose !== "free") this.look(pose, jump);
      repaint();
    },
    /** Goes to "3d", "side" or "end". */
    look(name, jump = false) {
      pose = name;
      const [side, up] = part.poses[name], from = goal?.side ?? side, turns = Math.round((from - side) / 2 / Math.PI) * 2 * Math.PI;
      goal = { side: side + turns, up, scale: 0, bottom: room.bottom };
      goal.scale = fit(goal);
      if (jump) now = { ...goal, scale: goal.scale * 0.86, side: goal.side - 0.25 };
      self.onpose?.(pose);
      repaint();
    },
    refresh: repaint,
    /** Where the number with this name is, in pixels on the canvas. */
    spot(name) {
      const text = marks.querySelector(`[data-edit="${name}"] text`);
      return text ? [+text.getAttribute("x"), +text.getAttribute("y")] : null;
    }
  };
  return self;
}
