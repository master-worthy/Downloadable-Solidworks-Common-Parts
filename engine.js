// Builds a part in the browser and returns it as a STEP file. It runs next to the page, so the page never freezes.
import { opencascade, setOC, makeLine, makeCircle, makeThreePointArc, assembleWire, makeFace, revolution, basicFaceExtrusion, makeBox,
  exportSTEP, measureVolume, Vector } from "./engine/cad.js";
import { nameOf, stepsOf } from "./parts.js";

const FAR = 500;
const PLACE = { front: (x, y) => [x, y, 0], top: (x, y) => [x, 0, -y], right: (x, y) => [0, y, -x] };      // how SolidWorks puts its planes
let loading;

/** Loads the CAD engine, once, and tells the page how far it is. It's 7 MB and the browser keeps it. */
function load() {
  return loading ??= (async () => {
    const answer = await fetch(new URL("./engine/cad.wasm.gz", import.meta.url));
    if (!answer.ok) throw new Error(`the CAD engine didn't load (${answer.status})`);
    const all = +answer.headers.get("content-length"), reader = answer.body.getReader(), pieces = [];
    for (let piece, got = 0; !(piece = await reader.read()).done;) {
      pieces.push(piece.value);
      got += piece.value.length;
      if (all) postMessage({ loaded: Math.min(got / all, 1) });
    }
    let bytes = await new Blob(pieces).arrayBuffer();
    const [first, second] = new Uint8Array(bytes, 0, 2);
    if (first === 0x1f && second === 0x8b)              // still packed
      bytes = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const place = URL.createObjectURL(new Blob([bytes], { type: "application/wasm" }));
    setOC(await opencascade({ locateFile: () => place }));
    URL.revokeObjectURL(place);
  })().catch(problem => { loading = null; throw problem; });
}

/** Closed outlines from loose lines and arcs. */
function faces({ lines, arcs, plane = "front" }) {
  const at = PLACE[plane], left = lines.map(([from, to]) => ({ from, to, edge: makeLine(at(...from), at(...to)) }));
  for (const [middle, from, to] of arcs) {              // all clockwise
    const radius = Math.hypot(from[0] - middle, from[1]), start = Math.atan2(from[1], from[0] - middle);
    let end = Math.atan2(to[1], to[0] - middle);
    if (end >= start) end -= 2 * Math.PI;
    const half = (start + end) / 2, through = [middle + radius * Math.cos(half), radius * Math.sin(half)];
    left.push({ from, to, edge: makeThreePointArc(at(...from), at(...through), at(...to)) });
  }
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, found = [];
  while (left.length) {
    const chain = [left.shift()];
    while (!near(chain.at(-1).to, chain[0].from)) {
      const next = left.findIndex(({ from }) => near(from, chain.at(-1).to));
      if (next < 0) throw new Error("an outline isn't closed");
      chain.push(...left.splice(next, 1));
    }
    found.push(makeFace(assembleWire(chain.map(({ edge }) => edge))));
  }
  return found;
}

const all = shapes => shapes.reduce((sum, shape) => sum.fuse(shape));

/** The section of a profile, with its hollows. Their edges have to go around the other way than the outline. */
function section({ lines, bows, circles }) {
  const at = PLACE.right, near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, loops = [];
  const left = [...lines.map(([from, to]) => ({ from, to })), ...bows.map(([[x, y], from, to]) => {
    const r = Math.hypot(from[0] - x, from[1] - y), [a, b] = [from[0] + to[0] - 2 * x, from[1] + to[1] - 2 * y], long = Math.hypot(a, b);
    return { from, to, through: [x + a / long * r, y + b / long * r] };
  })];
  while (left.length) {
    const chain = [left.shift()];
    while (!near(chain.at(-1).to, chain[0].from)) {
      const next = left.findIndex(({ from }) => near(from, chain.at(-1).to));
      if (next < 0) throw new Error("an outline isn't closed");
      chain.push(...left.splice(next, 1));
    }
    loops.push({ chain, area: chain.reduce((sum, { from: [a, b], to: [c, d] }) => sum + (a * d - c * b) / 2, 0) });
  }
  loops.sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
  const way = Math.sign(loops[0].area), wires = loops.map(({ chain, area }, n) => {
    const edges = (Math.sign(area) === way) === (n === 0) ? chain : chain.map(({ from, to, through }) => ({ from: to, to: from, through })).reverse();
    return assembleWire(edges.map(({ from, to, through }) =>
      through ? makeThreePointArc(at(...from), at(...through), at(...to)) : makeLine(at(...from), at(...to))));
  });
  const round = circles.map(([x, y, r]) => assembleWire([makeCircle(r, at(x, y), [-way, 0, 0])]));
  return makeFace(wires[0], [...wires.slice(1), ...round]);
}

function build(part) {
  let solid = null;
  for (const step of stepsOf(part)) {
    if (step.do === "turn" || step.do === "turncut") {
      const shape = all(faces(step).map(face => revolution(face, [0, 0, 0], [1, 0, 0], 360)));
      solid = step.do === "turncut" ? solid.cut(shape) : shape;
    } else if (step.do === "push" && step.circles) {
      solid = basicFaceExtrusion(section(step), new Vector([step.depth, 0, 0]));
    } else if (step.do === "push") {
      const shape = all(faces({ ...step, plane: "right" }).map(face => basicFaceExtrusion(face, new Vector([step.depth, 0, 0]))));
      solid = solid ? solid.fuse(shape) : shape;
    } else if (step.do === "cut") {                     // towards one side of its plane, or both if `toward` is 0
      const along = value => step.plane === "top" ? [0, value, 0] : [value, 0, 0], start = step.toward ? step.from : -FAR;
      const prism = all(faces(step).map(face => basicFaceExtrusion(face.translate(along(start)), new Vector(along(step.toward ? step.toward * FAR : 2 * FAR)))));
      solid = solid.cut(step.outside ? makeBox([step.from, -FAR, -FAR], [step.from + step.toward * FAR, FAR, FAR]).cut(prism) : prism);
    }
    if (step.goal && Math.abs(measureVolume(solid) / step.goal[0] - 1) > 0.002) throw new Error(`${step.name} came out with the wrong size`);
  }
  return solid;
}

/** The lines you'd see on a real part. Where a surface just goes on, like where a cylinder closes, there is none. */
function edges({ vertices, normals, triangles }, lines) {
  const three = (list, n) => [list[3 * n], list[3 * n + 1], list[3 * n + 2]], key = point => point.map(value => Math.round(value * 1e4)).join();
  const sides = new Map(), pair = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`;
  for (let n = 0; n < triangles.length; n++) {
    const a = triangles[n], b = triangles[n % 3 === 2 ? n - 2 : n + 1], from = key(three(vertices, a)), to = key(three(vertices, b)), name = pair(from, to);
    if (!sides.has(name)) sides.set(name, []);
    sides.get(name).push(from < to ? [three(normals, a), three(normals, b)] : [three(normals, b), three(normals, a)]);
  }
  const same = (a, b) => (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b) > 0.99, kept = [];
  for (let n = 0; n < lines.length; n += 6) {
    const found = sides.get(pair(key(lines.slice(n, n + 3)), key(lines.slice(n + 3, n + 6)))) ?? [];
    if (found.length < 2 || !same(found[0][0], found[1][0]) || !same(found[0][1], found[1][1])) kept.push(...lines.slice(n, n + 6));
  }
  return kept;
}

let last = { name: "", shape: null };                   // so the STEP of the part in the 3D view doesn't have to be built twice

/** Answers with a STEP file, or with the triangles and lines for the 3D view if `look` is set. */
onmessage = async ({ data: { id, part, look } }) => {
  try {
    await load();
    const plain = { ...part, thread: "plain" }, name = nameOf(plain);
    if (last.name !== name) last = { name, shape: build(plain) };
    if (look) {
      const fine = { tolerance: 0.02, angularTolerance: 0.12 }, mesh = last.shape.mesh(fine), { vertices, normals, triangles } = mesh;
      const shape = { vertices: Float32Array.from(vertices), normals: Float32Array.from(normals), triangles: Uint32Array.from(triangles),
        lines: Float32Array.from(edges(mesh, last.shape.meshEdges(fine).lines)) };
      return postMessage({ id, name, shape }, Object.values(shape).map(({ buffer }) => buffer));
    }
    const bytes = await (await exportSTEP([{ shape: last.shape, name }])).arrayBuffer();
    postMessage({ id, name, bytes }, [bytes]);
  } catch (problem) {
    postMessage({ id, problem: problem?.message ?? String(problem) });
  }
};
