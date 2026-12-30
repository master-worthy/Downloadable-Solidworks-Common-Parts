// Aluminium profiles from the Crystal Technology catalogue 2023-24. All numbers are in mm, the weight is in kg per metre.
// The size, slot, lip, hole and weight are printed there. It doesn't say how wide and deep a slot is inside, so those are the usual ones for
// slots of 6, 8 and 10 mm. The walls are set so that the weight comes out right. Small grooves and roundings inside are left out.
// Has yours something else? Measure it and change the number here.

// slot: opening. lip: thickness of the edge at the opening. inside: width behind the lip. deep: from the outside to the bottom of the slot.
// web: the slanted walls. wall: outside walls of hollow parts. side: walls next to a slot. hole: through the middle. round: outside corners.
const SIX = { cell: 20, slot: 6, lip: 1.5, inside: 13.5, deep: 5.5, web: 2, wall: 1.5, side: 3, hole: 4.5, screw: "M6", round: 1.5 };
const V = { ...SIX, lip: 1.8, open: 9.6, inside: 11, web: 1.8, wall: 1.8, side: 1.8 };
const EIGHT = { cell: 30, slot: 8, lip: 2, inside: 16.5, deep: 9, web: 1.6, wall: 2, side: 1.5, hole: 6.9, screw: "M8", round: 1 };
const TEN = { cell: 40, slot: 10, lip: 6, inside: 20.1, deep: 12.5, ring: true, web: 1.6, wall: 1.5, side: 1.5, hole: 9.5, round: 4, corner: "hook" };
const LIGHT = { ...TEN, lip: 5, deep: 13, web: 1.2, side: 1.2 };
const HOOKED = { cell: 40, slot: 8.2, lip: 4.2, hook: 1.8, top: 1.5, inside: 20, deep: 12.25, web: 1.3, wall: 1.5, side: 1.2, hole: 6.8, round: 4,
  corner: "box" };
const SOLID = { ...TEN, ring: false, deep: 11, cut: 5.75, hole: 12, corner: "" };

// Size, version, weight, page in the catalogue, shape
const LIST = [
  ["15x120", "", 2.11, 4, { flat: true, slot: 8, lip: 2.2, inside: 19, deep: 10.6, end: 6, wall: 1.5 }],
  ["20x20", "T-slot", 0.5, 4, SIX],
  ["20x20", "V-slot", 0.5, 4, V],
  ["20x40", "T-slot", 0.91, 5, { ...SIX, across: 2 }],
  ["20x40", "V-slot", 0.91, 5, { ...V, across: 2 }],
  ["20x60", "T-slot", 1.168, 6, { ...SIX, web: 1.2, across: 3 }],
  ["20x80", "T-slot", 1.784, 6, { ...SIX, web: 2.2, across: 4 }],
  ["30x30", "M", 0.9, 7, { ...EIGHT, corner: "box" }],
  ["30x30", "C.R.", 0.91, 7, { ...EIGHT, web: 1.8, round: 2.5, hole: 8, screw: "", corner: "hole", small: 3.3 }],
  ["30x30", "R", 0.74, 7, { ...EIGHT, quarter: 15, deep: 8.4, web: 1.5, wall: 1.6, hole: 10, screw: "" }],
  ["30x30", "2C", 0.99, 8, { ...EIGHT, web: 2, corner: "box", shut: 2 }],
  ["30x30", "Sq.", 0.8, 8, { ...EIGHT, web: 1.5, hole: 9.3, screw: "M10", corner: "hole", small: 4 }],
  ["40x40", "L", 1.12, 8, { ...LIGHT, inside: 18, hole: 9.3 }],
  ["40x40", "M", 1.29, 9, { ...TEN, slot: 10.2, inside: 20, hole: 9.3 }],
  ["40x40", "M Sq.", 1.29, 9, { ...HOOKED, slot: 10.2, hole: 12, screw: "M12", round: 2, web: 1.7, side: 1.6 }],
  ["40x40", "R", 1.09, 9, { ...TEN, quarter: 10, hole: 9.3 }],
  ["40x40", "1-slot", 1.44, 10, { ...TEN, closed: ["top", "bottom", "left"] }],
  ["40x40", "2-slot", 1.39, 10, { ...TEN, closed: ["left", "bottom"] }],
  ["40x40", "3-slot", 1.21, 10, { ...LIGHT, closed: ["top"] }],
  ["40x40", "Slot 8", 1.35, 11, HOOKED],
  ["40x40", "H Sq.", 1.795, 11, { ...HOOKED, slot: 8, square: 12.8, deep: 11, wall: 2, top: 2.4, hook: 2.2, lip: 4.8, web: 2.2, round: 1, corner: "hole", small: 5 }],
  ["40x80", "M", 2.36, 12, { ...TEN, across: 2 }],
  ["40x80", "M Sq.", 2.285, 12, { ...HOOKED, slot: 10, hole: 12, screw: "M12", round: 1.5, web: 2, wall: 1.7, side: 1.8, across: 2 }],
  ["40x80", "Slot 8", 2.36, 11, { ...HOOKED, across: 2 }],
  ["40x80", "H Extra", 3.3, 12, { extra: true, slot: 10.2, lip: 7.2, hook: 1.9, top: 4.2, inside: 17.3, deep: 11.5, wall: 2, round: 2.5,
    small: 6 }],
  ["40x120", "", 3.44, 13, { ...TEN, across: 3 }],
  ["40x160", "", 4.9, 13, { ...TEN, web: 2.4, side: 2.2, across: 4 }],
  ["45x45", "M", 1.51, 13, { ...TEN, cell: 45, slot: 10.2, lip: 5.2, deep: 14.5, web: 1.3, wall: 2, side: 1.2, hole: 9.4 }],
  ["45x45", "R", 1.3, 14, { ...TEN, cell: 45, deep: 14.5, quarter: 10.5, hole: 9.4 }],
  ["45x90", "", 2.76, 14, { ...TEN, cell: 45, deep: 14.5, hole: 9.3, across: 2 }],
  ["50x50", "", 2.35, 14, { framed: true, cell: 50, slot: 10, lip: 6.4, inside: 20, deep: 13.5, web: 2.2, wall: 2.1, side: 2, round: 4 }],
  ["60x60", "4-slot", 2.56, 15, { framed: true, cell: 60, slot: 10, lip: 6, inside: 20.1, deep: 13, web: 1.8, wall: 1.8, side: 1.8, round: 1.5,
    hole: 9.3, screw: "M10" }],
  ["60x60", "8-slot", 2.45, 15, { ...EIGHT, web: 1.5, wall: 1.8, across: 2, down: 2, corner: "box" }],
  ["80x80", "", 3.97, 15, { ...TEN, web: 2.2, side: 2, across: 2, down: 2 }],
  ["80x120", "", 6.07, 16, { ...SOLID, lip: 5, deep: 11.5, web: 1.5, wall: 1.5, side: 1.5, rib: 1.8, across: 3, down: 2 }],
  ["80x160", "", 10, 16, { ...SOLID, web: 2.8, wall: 3.2, side: 2.8, rib: 3, across: 4, down: 2 }],
  ["90x90", "", 4.93, 16, { ...TEN, cell: 45, deep: 14.5, web: 2.6, side: 2.4, wall: 1.9, across: 2, down: 2 }]];

export const PROFILES = LIST.map(([size, version, weight, page, shape]) => ({ size, version, weight, page, shape }));

// ---- from the numbers to the outline ----
// An outline is a closed row of points [x, y]. { c } between two points means that they are joined by an arc around c, the short way.

const K = Math.SQRT1_2, move = (path, to) => path.map(step => step.c ? { c: to(step.c) } : to(step));
const back = path => [...path].reverse(), acrossX = ([x, y]) => [-x, y], acrossY = ([x, y]) => [x, -y], swap = ([x, y]) => [-y, -x];
const spread = (many, cell) => [...Array(many).keys()].map(n => (n - (many - 1) / 2) * cell);
const slantOf = ({ slant, web }) => slant ?? web * K;

/** Where the slanted line y = x + k meets a circle around the middle. */
function onRing(radius, k) {
  const root = Math.sqrt(2 * radius ** 2 - k ** 2);
  return [(root - k) / 2, (root + k) / 2];
}

/** One slot as [along the side, how deep], from the left edge of the opening down and up again. If it's closed there is a wall over it. */
function slotOf(p, closed) {
  const { cell, slot, open = slot, lip, hook = 0, top = lip, inside, deep, ring, wall } = p, half = cell / 2, k = slantOf(p), core = half - deep;
  const [x, y] = ring ? onRing(core, k) : [core - k, core];
  const right = [closed ? [slot / 2, wall] : [open / 2, 0], [slot / 2, lip], ...(hook ? [[slot / 2 + hook, lip], [slot / 2 + hook, top]] : []),
    [inside / 2, top], [inside / 2, half - inside / 2 - k], [x, half - y]];
  return [...move(right, acrossX), ...(ring ? [{ c: [0, half] }] : []), ...back(right)];
}

/** The four sides of a rectangle, clockwise from the top: how long it is, and where [along, deep] is on it. */
const sidesOf = (W, H) => [[W, ([u, v]) => [u, H / 2 - v]], [H, ([u, v]) => [W / 2 - v, -u]], [W, ([u, v]) => [-u, v - H / 2]],
  [H, ([u, v]) => [v - W / 2, u]]];
const CORNERS = [[-1, 1], [1, 1], [1, -1], [-1, -1]], SIDES = ["top", "right", "bottom", "left"];

/** The outline with its round corners. `cuts` has the slots of every side, as paths of [along, deep]. */
function outside(W, H, round, cuts) {
  return sidesOf(W, H).flatMap(([long, at], n) => [...(round ? [{ c: at([round - long / 2, round]) }] : []), at([round - long / 2, 0]),
    ...cuts[n].flatMap(cut => move(cut, at)), at([long / 2 - round, 0])]);
}

/** What a corner has inside: a square chamber, one that reaches behind the edges of the slots, a round hole, or nothing. */
function cornerOf(p, [right, up], W, H) {
  const { cell, slot, inside, wall, side, lip, round, corner, small } = p, half = cell / 2, end = half - inside / 2 - side;
  const at = ([x, y]) => [right * (W / 2 - x), up * (H / 2 - y)], bend = Math.max(round - wall, 0), far = wall + bend;
  if (corner === "hole") return { circles: [[...at([(half - inside / 2) / 2, (half - inside / 2) / 2]), small / 2]] };
  if (corner !== "box" && corner !== "hook") return {};
  const start = bend ? [[wall, far], { c: [far, far] }, [far, wall]] : [[wall, wall]], thick = lip - side, reach = half - slot / 2 - 2.3;
  const rest = corner === "box" ? [[end, wall], [end, end], [wall, end]]
    : [[reach, wall], [reach, thick], [end, thick], [end, end], [thick, end], [thick, reach], [wall, reach]];
  return { loops: [move([...start, ...rest], at)] };
}

/** The edge of the hollow between two cells, from the outside wall along the slot to the middle part. [x, y] from the middle of the cell. */
function flankOf(p) {
  const { cell, inside, side, deep, wall, ring } = p, half = cell / 2, k = slantOf(p), core = half - deep, x = inside / 2 + side, roof = half - wall;
  const start = x - k < roof ? [[x, roof], [x, x - k]] : [[roof + k, roof]];
  return [...start, ring ? back(onRing(core, k)) : [core, core - k]];
}

/** The hollows between the cells of a profile that has more than one. */
function hollows(p) {
  const { cell, across = 1, down = 1, deep, ring, cut = 0, rib = 3 } = p, core = cell / 2 - deep, flank = flankOf(p), loops = [];
  const columns = spread(across, cell), round = ring ? [{ c: [0, 0] }] : [];
  const under = ring ? [{ c: [0, 0] }, [core * K, -core * K], { c: [0, 0] }] : cut ? [[core, cut - core], [core - cut, -core]] : [[core, -core]];
  for (let n = 0; n + 1 < across; n++) {
    const edge = last => {                                // the left edge from the top to the bottom, or the same for the right one
      if (down === 1) return [...flank, ...round, ...back(move(flank, acrossY))];
      const upper = move(last ? [...flank, ...under, ...back(move(flank, swap))] : [...flank, ...under, [rib / 2, -core]], ([x, y]) => [x, y + cell / 2]);
      return [...upper, ...back(move(upper, acrossY))];
    };
    loops.push([...move(edge(n === 0), ([x, y]) => [x + columns[n], y]), ...back(move(edge(n + 2 === across), ([x, y]) => [columns[n + 1] - x, y]))]);
  }
  return loops;
}

/** Cells in rows and columns, every one with a slot on its outside. */
function gridOf(p) {
  const { cell, across = 1, down = 1, round, closed = [], hole, square, shut } = p, W = cell * across, H = cell * down, half = cell / 2;
  const loops = [], circles = [];
  const open = SIDES.map(name => !closed.includes(name) && !(shut && (name === "top" || name === "left")));
  const cuts = sidesOf(W, H).map(([long, at], n) => spread(Math.round(long / cell), cell).map(u => move(slotOf(p, !open[n]), ([x, v]) => [x + u, v])));
  loops.push(outside(W, H, round, cuts.map((paths, n) => open[n] ? paths : [])));
  if (!shut) sidesOf(W, H).forEach(([, at], n) => { if (!open[n]) loops.push(...cuts[n].map(path => move(path, at))); });
  CORNERS.forEach((corner, n) => {
    if (shut && n === 0) return;
    const found = cornerOf(p, corner, W, H);
    loops.push(...found.loops ?? []);
    circles.push(...found.circles ?? []);
  });
  for (const x of spread(across, cell)) for (const y of spread(down, cell)) {
    if (square) loops.push([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [x + a * square / 2, y + b * square / 2]));
    else circles.push([x, y, hole / 2]);
  }
  if (shut) {                                             // one hollow goes around the corner
    const { inside, deep } = p, k = slantOf(p), core = half - deep, out = half - shut, x = inside / 2;
    loops.push([[-out, out], [x, out], [x, x + k], [core - k, core], [-core, core], [-core, k - core], [-x - k, -x], [-out, -x]]);
  }
  loops.push(...hollows(p));
  return { W, H, loops, circles };
}

/** A quarter round: slots on the right and at the bottom, and a round outside opposite them. */
function quarterOf(p) {
  const { cell, slot, lip, inside, side, deep, wall, round, hole, quarter: m, corner } = p, half = cell / 2, k = slantOf(p), core = half - deep;
  const [[, top], [, right], [, bottom]] = sidesOf(cell, cell), small = m < half ? round : 0, slotPath = slotOf(p), O = [m, -m], outer = half + m;
  const turn = r => r ? at => [at([half - r, 0]), { c: at([half - r, r]) }, at([half, r])] : at => [at([half, 0])];
  const loop = [...(small ? turn(small)(top) : [[half, half]]), ...move(slotPath, right), ...turn(round)(right), ...move(slotPath, bottom),
    ...(small ? turn(small)(bottom) : [[-half, -half]]), ...(small ? [[-half, -m]] : []), { c: O }, ...(small ? [[m, half]] : [])];
  if (!small) loop.push(loop.shift());                    // the arc ends in the corner

  const inner = outer - wall, y0 = inside / 2 + side, [x1, y1] = onRing(core, k), z = (k - Math.sqrt(2 * inner ** 2 - k ** 2)) / 2;
  const out = half - wall, bend = Math.max(small - wall, 0), arm = half - lip + side, reach = slot / 2 + 2.3;
  const end = small ? [[m, out], [out - bend, out], ...(bend ? [{ c: [out - bend, out - bend] }, [out, out - bend]] : [])]
    : [[out, Math.sqrt(inner ** 2 - (out - m) ** 2) - m]];
  const hollow = [[m + z, k - m - z], { c: O }, ...end, ...(corner === "hook" ? [[out, reach], [arm, reach], [arm, y0]] : [[out, y0]]), [y0 - k, y0],
    [x1, y1], { c: [0, 0] }, [-x1, y1]];
  const below = cornerOf(p, [1, -1], cell, cell);
  return { W: cell, H: cell, loops: [loop, hollow, move(hollow, swap), ...below.loops ?? []], circles: [[0, 0, hole / 2]] };
}

/** A frame in the middle that carries four corners with big chambers. With a hole it has a ring on four spokes, without one four ribs. */
function framedOf(p) {
  const { cell, slot, lip, inside, side, deep, web, wall, round, hole } = p, half = cell / 2, slant = hole ? 9.9 : 3.6, shape = { ...p, slant };
  const x = inside / 2 + side, n = slant - side / K, sum = hole ? 2 * x + n : 19.5, out = half - wall, thick = half - lip + side, reach = slot / 2 + 2.3;
  const bend = Math.max(round - wall, 0), loops = [outside(cell, cell, round, SIDES.map(() => [slotOf(shape)]))];
  const chamber = [[reach, out], [out - bend, out], ...(bend ? [{ c: [out - bend, out - bend] }, [out, out - bend]] : []), [out, reach],
    [thick, reach], [thick, x], [x + n, x], [(sum + n) / 2, (sum - n) / 2], [(sum - n) / 2, (sum + n) / 2], [x, x + n], [x, thick], [reach, thick]];
  const F = half - deep - web, end = sum - web / K, cut = Math.min(end - F, F - n);
  const tip = end - F < F - n ? [] : [[(end - n) / 2, (end + n) / 2], [(end + n) / 2, (end - n) / 2]];
  const rib = 0.9, ringed = hole ? hole / 2 + 2 : 0, foot = Math.sqrt(ringed ** 2 - rib ** 2);
  for (const [a, b] of CORNERS) loops.push(move(chamber, ([u, v]) => [a * u, b * v]));
  if (hole) for (const [a, b] of CORNERS)
    loops.push(move([[rib, foot], [rib, F], [cut, F], ...tip, [F, cut], [F, rib], [foot, rib], { c: [0, 0] }], ([u, v]) => [a * u, b * v]));
  else {
    const ribs = [[-cut, F], [-2.4, F], [-2.4, 8.2], [-3.5, 8.2], [-2.7, 4.9], [2.7, 4.9], [3.5, 8.2], [2.4, 8.2], [2.4, F], [cut, F]];
    loops.push(sidesOf(0, 0).flatMap(([, at]) => move(ribs, ([u, v]) => at([u, -v]))));
  }
  return { W: cell, H: cell, loops, circles: hole ? [[0, 0, hole / 2]] : [] };
}

/** The 15 x 120: slots at the top and between them at the bottom, and a small one at both ends. */
function flatOf(p) {
  const { slot, lip, inside, deep, end, wall } = p, W = 120, H = 15, floor = 2.3;
  const wide = [[slot / 2, 0], [slot / 2, lip], [inside / 2, lip], [inside / 2, deep - (inside / 2 - floor)], [floor, deep]];
  const cut = u => move([...move(wide, acrossX), ...back(wide)], ([x, v]) => [x + u, v]);
  const small = [[end / 2, 0], [end / 2, wall], [H / 2 - wall, wall], [H / 2 - wall, 3.7], [2.6, 7.4]], ends = [...move(small, acrossX), ...back(small)];
  return { W, H, loops: [outside(W, H, 1.7, [[-28, 0, 28].map(cut), [ends], [-42, -14, 14, 42].map(cut), [ends]])], circles: [] };
}

/** The 40 x 80 H Extra: three slots at the top and at the bottom, 20 mm apart, and three square tubes in the middle. */
function extraOf(p) {
  const { slot, lip, hook, top, inside, deep, wall, round, small } = p, W = 80, H = 40, x = inside / 2, t = 1.7, y = H / 2 - deep - wall;
  const right = [[slot / 2, 0], [slot / 2, lip], [slot / 2 + hook, lip], [slot / 2 + hook, top], [x, top], [x, deep - t], [x - t, deep]];
  const one = [...move(right, acrossX), ...back(right)], three = [-20, 0, 20].map(u => move(one, ([a, v]) => [a + u, v]));
  const tube = W / 2 - deep - wall, stem = 11.3, loops = [outside(W, H, round, [three, [one], three, [one]])];
  for (const [from, to] of [[-tube, -stem - wall], [-stem, stem], [stem + wall, tube]]) loops.push([[from, y], [to, y], [to, -y], [from, -y]]);
  return { W, H, loops, circles: CORNERS.map(([a, b]) => [a * (W / 2 - 5.9), b * (H / 2 - 5.9), small / 2]) };
}

/** The lines and arcs of an outline, one after the other: { from, to } and for an arc its middle { c }. */
export function walk(path) {
  const points = path.map((step, n) => step.c ? null : { to: step, c: path.at(n - 1).c }).filter(Boolean);
  return points.map(({ to, c }, n) => ({ from: points.at(n - 1).to, to, c })).filter(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]) > 1e-9);
}

/** Is this arc counterclockwise? It always goes the short way. */
export const left = ({ from, to, c: [x, y] }) => (from[0] - x) * (to[1] - y) > (to[0] - x) * (from[1] - y);

/** The section of a profile: how wide and high it is, its outline and hollows as paths, and its round holes [x, y, radius]. */
export function sectionOf({ shape }) {
  return shape.flat ? flatOf(shape) : shape.extra ? extraOf(shape) : shape.framed ? framedOf(shape) : shape.quarter ? quarterOf(shape) : gridOf(shape);
}

/** The same as lines, arcs and circles, and its area. */
export function outlineOf(profile) {
  const { W, H, loops, circles } = sectionOf(profile), parts = loops.map(walk), all = parts.flat();
  const areas = parts.map(part => Math.abs(part.reduce((sum, { from: [a, b], to: [c, d], c: middle }) => {
    if (!middle) return sum + (a * d - c * b) / 2;
    const [x, y] = middle, angle = Math.atan2((a - x) * (d - y) - (c - x) * (b - y), (a - x) * (c - x) + (b - y) * (d - y));
    return sum + (angle * Math.hypot(a - x, b - y) ** 2 + x * (d - b) - y * (c - a)) / 2;
  }, 0)));
  const area = areas[0] - areas.slice(1).reduce((sum, one) => sum + one, 0) - circles.reduce((sum, [, , r]) => sum + Math.PI * r * r, 0);
  return { W, H, circles, area, lines: all.filter(({ c }) => !c).map(({ from, to }) => [from, to]),
    arcs: all.filter(({ c }) => c).map(({ from, to, c }) => [c, from, to]) };
}
