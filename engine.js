// Builds a part in the browser and returns it as a STEP file. It runs next to the page, so the page never freezes.
import { opencascade, setOC, makeLine, makeThreePointArc, assembleWire, makeFace, revolution, basicFaceExtrusion, makeBox, exportSTEP,
  measureVolume, Vector } from "./engine/cad.js";
import { nameOf, stepsOf } from "./parts.js";

const FAR = 500;
const PLACE = { front: (x, y) => [x, y, 0], top: (x, y) => [x, 0, -y], right: (x, y) => [0, y, -x] };      // how SolidWorks puts its planes
let loading;

/** Loads the CAD engine, once. It's 7 MB and the browser keeps it. */
function load() {
  return loading ??= (async () => {
    const answer = await fetch(new URL("./engine/cad.wasm.gz", import.meta.url));
    if (!answer.ok) throw new Error(`the CAD engine didn't load (${answer.status})`);
    let bytes = await answer.arrayBuffer();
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

function build(part) {
  let solid = null;
  for (const step of stepsOf(part)) {
    if (step.do === "turn" || step.do === "turncut") {
      const shape = all(faces(step).map(face => revolution(face, [0, 0, 0], [1, 0, 0], 360)));
      solid = step.do === "turncut" ? solid.cut(shape) : shape;
    } else if (step.do === "push") {
      const shape = all(faces({ ...step, plane: "right" }).map(face => basicFaceExtrusion(face, new Vector([step.depth, 0, 0]))));
      solid = solid ? solid.fuse(shape) : shape;
    } else if (step.do === "cut" && step.plane === "top") {
      solid = solid.cut(all(faces(step).map(face => basicFaceExtrusion(face.translate([0, -FAR, 0]), new Vector([0, 2 * FAR, 0])))));
    } else if (step.do === "cut") {
      const prism = all(faces(step).map(face => basicFaceExtrusion(face.translate([step.from, 0, 0]), new Vector([step.toward * FAR, 0, 0]))));
      solid = solid.cut(step.outside ? makeBox([step.from, -FAR, -FAR], [step.from + step.toward * FAR, FAR, FAR]).cut(prism) : prism);
    }
    if (step.goal && Math.abs(measureVolume(solid) / step.goal[0] - 1) > 0.002) throw new Error(`${step.name} came out with the wrong size`);
  }
  return solid;
}

onmessage = async ({ data: { id, part } }) => {
  try {
    await load();
    if (!part) return postMessage({ id });
    const plain = { ...part, thread: "plain" }, file = await exportSTEP([{ shape: build(plain), name: nameOf(plain) }]);
    const bytes = await file.arrayBuffer();
    postMessage({ id, name: nameOf(plain), bytes }, [bytes]);
  } catch (problem) {
    postMessage({ id, problem: problem?.message ?? String(problem) });
  }
};
