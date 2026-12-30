// How every part lies in the 3D view, what it's made of, and which measurements are on it.
import { KINDS, factsOf, threadName } from "./parts.js";

const show = value => String(+value.toFixed(2)), ROOT3 = Math.sqrt(3), turn = degrees => degrees * Math.PI / 180;

// Bolts and profiles lie down with their head or end on the left, everything else lies flat
const LYING = { base: [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], poses: { "3d": [turn(40), turn(24)], side: [0, 0], end: [turn(90), 0] } };
const FLAT = { base: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], poses: { "3d": [turn(-28), turn(36)], side: [0, 0], end: [0, turn(90)] } };

// Colour and how much of a mirror it is, how rough it is, and its edges
const ZINC = { metal: [0.80, 0.815, 0.835, 0.82], rough: 0.22, ink: [0, 0, 0, 0.62] };
const BLACK = { metal: [0.115, 0.12, 0.13, 0.42], rough: 0.30, ink: [0.52, 0.54, 0.57, 0.6] };
const ALUMINIUM = { metal: [0.85, 0.86, 0.87, 0.55], rough: 0.55, ink: [0, 0, 0, 0.55] };

/** Everything the 3D view needs to know about a part. A profile is shown shorter than it is, `shown` says how long. */
export function sceneOf(part, shown = part.length) {
  const { kind } = part, { bolt } = KINDS[kind], f = factsOf(part), plain = part.thread === "plain", start = bolt ? -part.length : -(f.wing ?? f.high);
  return { kind, ...(bolt || kind === "profile" ? LYING : FLAT), look: kind === "profile" ? ALUMINIUM : kind === "allen" || kind === "button" ? BLACK : ZINC,
    thread: plain || kind === "profile" ? [0, 0, 0, 1] : [start, start + (bolt ? f.run : f.high), f.pitch, f.d / 2],
    marks: { nut, hammer, washer, profile }[kind]?.(part, f, shown) ?? boltMarks(part, f) };
}

// A measurement goes from `a` to `b` and is moved `out`: `lift` mm to clear the part, `round` mm more where a round end sticks out when it's
// seen at an angle, and then some pixels. The thin lines at both ends start `skip` mm further out. `only` one view can have it.
function boltMarks(part, { d, wide, high, key }) {
  const L = part.length, r = d / 2, hex = part.kind === "hex", corner = hex ? wide / ROOT3 : wide / 2, skip = hex ? corner / 2 : corner;
  return [
    { a: [0, -r, 0], b: [-L, -r, 0], out: [0, -1, 0], lift: corner - r, skip: [corner - r, 0], px: 34, text: show(L), edit: "length",
      label: `Length ${L} mm, change it` },
    { a: [-L, r, 0], b: [-L, -r, 0], out: [-1, 0, 0], round: r, px: 34, text: threadName(part) },
    { a: [0, corner, 0], b: [high, corner, 0], out: [0, 1, 0], px: 26, text: show(high) },
    { a: [high, 0, wide / 2], b: [high, 0, -wide / 2], out: [0, -1, 0], lift: corner, skip: [skip, skip], px: 30, text: (hex ? "" : "\u00d8") + show(wide) },
    ...(key ? [{ a: [high, 0, key / 2], b: [high, 0, -key / 2], out: [0, 1, 0], lift: corner, px: 28, text: `${show(key)} key`, only: "end" },
      { a: [high, corner, 0], b: [high, -corner, 0], out: [1, 0, 0], px: 30, text: `\u00d8${show(wide)}`, only: "side" }] : [])];
}

function nut(part, { d, wide, high }) {
  const corner = wide / ROOT3;
  return [
    { a: [-high, corner / 2, wide / 2], b: [-high, corner / 2, -wide / 2], out: [0, 1, 0], lift: corner / 2, px: 32, text: show(wide) },
    { a: [0, -corner / 2, wide / 2], b: [-high, -corner / 2, wide / 2], out: [0, 0, 1], px: 30, text: show(high) },
    { a: [0, 0, d / 2], b: [0, 0, -d / 2], out: [0, -1, 0], lift: corner, px: 30, text: threadName(part) },
    { a: [-high, 0, wide / 2], b: [-high, 0, -wide / 2], out: [-1, 0, 0], px: 34, text: show(wide), only: "side" }];
}

function hammer(part, { d, wide, long, wing, high, neck }) {
  const top = high - wing;
  return [
    { a: [-wing, wide / 2, long / 2], b: [-wing, wide / 2, -long / 2], out: [0, 1, 0], px: 34, text: show(long) },
    { a: [top, -wide / 2, neck / 2], b: [top, -wide / 2, -neck / 2], out: [0, -1, 0], px: 47, text: show(neck) },
    { a: [0, wide / 2, -long / 2], b: [0, -wide / 2, -long / 2], out: [0, 0, -1], px: 32, text: show(wide) },
    { a: [top, -wide / 2, neck / 2], b: [-wing, -wide / 2, neck / 2], out: [0, 0, 1], lift: (long - neck) / 2, px: 30, text: show(high) },
    { a: [top, 0, d / 2], b: [top, 0, -d / 2], out: [0, -1, 0], lift: wide / 2, px: 22, text: threadName(part) },
    { a: [-wing, 0, long / 2], b: [-wing, 0, -long / 2], out: [-1, 0, 0], px: 34, text: show(long), only: "side" },
    { a: [top, 0, neck / 2], b: [top, 0, -neck / 2], out: [1, 0, 0], px: 34, text: show(neck), only: "side" }];
}

function washer(part, { hole, wide, high }) {
  return [
    { a: [-high, 0, wide / 2], b: [-high, 0, -wide / 2], out: [0, 1, 0], lift: wide / 2, skip: [wide / 2, wide / 2], px: 32,
      text: `\u00d8${show(wide)}` },
    { a: [0, 0, wide / 2], b: [-high, 0, wide / 2], out: [0, 0, 1], round: wide / 14, px: 30, text: show(high) },
    { a: [0, 0, hole / 2], b: [0, 0, -hole / 2], out: [0, -1, 0], lift: wide / 2, px: 30, text: `\u00d8${show(hole)}` },
    { a: [-high, 0, wide / 2], b: [-high, 0, -wide / 2], out: [-1, 0, 0], px: 34, text: `\u00d8${show(wide)}`, only: "side" }];
}

function profile(part, { W, H, slot, shape }, shown) {
  const { quarter, shut, closed, cell, across = 1, flat, extra } = shape, top = !quarter && !shut && !closed?.includes("top");
  const at = flat ? 28 : extra ? 20 : (across - 1) / 2 * cell, end = shown;
  return [
    { a: [end, -H / 2, -W / 2], b: [0, -H / 2, -W / 2], out: [0, -1, 0], px: 40, text: show(part.length), edit: "length",
      label: `Length ${part.length} mm, change it`, cut: shown < part.length },
    { a: [end, -H / 2, W / 2], b: [end, -H / 2, -W / 2], out: [0, -1, 0], px: 40, text: show(W) },
    { a: [end, H / 2, W / 2], b: [end, -H / 2, W / 2], out: [0, 0, 1], px: 34, text: show(H) },
    { a: [end, H / 2, 0], b: [end, -H / 2, 0], out: [1, 0, 0], px: 34, text: show(H), only: "side" },
    ...(top ? [{ a: [end, H / 2, at + slot / 2], b: [end, H / 2, at - slot / 2], out: [0, 1, 0], px: 28, text: show(slot) }] : [])];
}
