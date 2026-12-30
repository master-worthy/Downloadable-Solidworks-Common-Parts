// Every size on the page, and the shape of every part. All numbers are in mm. The aluminium profiles are in profiles.js.
// The STEP file and the SolidWorks file are both made from this file, so a wrong number only has to be corrected here.
import { PROFILES, left, outlineOf } from "./profiles.js";

// Normal (coarse) thread, and the fine threads you can buy for the same size
export const PITCH = {
  "M1.6": 0.35, "M2": 0.4, "M2.5": 0.45, "M3": 0.5, "M4": 0.7, "M5": 0.8, "M6": 1, "M8": 1.25, "M10": 1.5, "M12": 1.75, "M14": 2,
  "M16": 2, "M20": 2.5 };
export const FINE = { "M8": [1], "M10": [1.25, 1], "M12": [1.5, 1.25], "M14": [1.5], "M16": [1.5], "M20": [2, 1.5] };

// ISO 4762: head diameter, key, depth of the key hole. The head is as high as the bolt is thick, so 12 mm for M12.
const ALLEN = {
  "M1.6": [3, 1.5, 0.7], "M2": [3.8, 1.5, 1], "M2.5": [4.5, 2, 1.1], "M3": [5.5, 2.5, 1.3], "M4": [7, 3, 2], "M5": [8.5, 4, 2.5],
  "M6": [10, 5, 3], "M8": [13, 6, 4], "M10": [16, 8, 5], "M12": [18, 10, 6], "M14": [21, 12, 7], "M16": [24, 14, 8], "M20": [30, 17, 10] };
// ISO 4017: width across the flats, head height
const HEX = {
  "M1.6": [3.2, 1.1], "M2": [4, 1.4], "M2.5": [5, 1.7], "M3": [5.5, 2], "M4": [7, 2.8], "M5": [8, 3.5], "M6": [10, 4], "M8": [13, 5.3],
  "M10": [16, 6.4], "M12": [18, 7.5], "M14": [21, 8.8], "M16": [24, 10], "M20": [30, 12.5] };
// ISO 7380-1: head diameter, head height, key, depth of the key hole, flat on top
const BUTTON = {
  "M3": [5.7, 1.65, 2, 1.04, 2.6], "M4": [7.6, 2.2, 2.5, 1.3, 3.8], "M5": [9.5, 2.75, 3, 1.56, 5], "M6": [10.5, 3.3, 4, 2.08, 6],
  "M8": [14, 4.4, 5, 2.6, 7.7], "M10": [17.5, 5.5, 6, 3.12, 10], "M12": [21, 6.6, 8, 4.16, 12], "M16": [28, 8.8, 10, 5.2, 16] };
// ISO 4032: width across the flats, height
const NUT = {
  "M1.6": [3.2, 1.3], "M2": [4, 1.6], "M2.5": [5, 2], "M3": [5.5, 2.4], "M4": [7, 3.2], "M5": [8, 4.7], "M6": [10, 5.2], "M8": [13, 6.8],
  "M10": [16, 8.4], "M12": [18, 10.8], "M14": [21, 12.8], "M16": [24, 14.8], "M20": [30, 18] };
// Hammer nuts have no ISO or DIN standard. These are the usual sizes for slots of 6, 8 and 10 mm, and makers differ by a few tenths.
// Rod, slot, threads, width of the nut, width of the neck, length over the wings, thickness of the wings, total height
const HAMMER = [
  ["20", 6, ["M3", "M4", "M5"], 6, 6, 10, 3.5, 5],
  ["30", 8, ["M3", "M4", "M5", "M6"], 8, 8, 16, 5, 6.5],
  ["40", 10, ["M4", "M5", "M6", "M8"], 10, 10, 19.5, 5.5, 8.5],
  ["40 slot 8", 8, ["M4", "M5", "M6"], 8, 8, 19.5, 5, 7.5],                                      // 40 mm rods are sold with both slots
  ["45", 10, ["M4", "M5", "M6", "M8"], 10, 10, 19.5, 5.5, 8.5]];

// Hole, outside diameter, thickness. A spring washer is drawn flat, the way it is once the bolt is tight.
const WASHER = {
  normal: { file: "", standard: "ISO 7089", sizes: {
    "M1.6": [1.7, 4, 0.3], "M2": [2.2, 5, 0.3], "M2.5": [2.7, 6, 0.5], "M3": [3.2, 7, 0.5], "M4": [4.3, 9, 0.8], "M5": [5.3, 10, 1],
    "M6": [6.4, 12, 1.6], "M8": [8.4, 16, 1.6], "M10": [10.5, 20, 2], "M12": [13, 24, 2.5], "M14": [15, 28, 2.5], "M16": [17, 30, 3],
    "M20": [21, 37, 3] } },
  wide: { file: "_Wide", standard: "ISO 7093-1", sizes: {
    "M3": [3.2, 9, 0.8], "M4": [4.3, 12, 1], "M5": [5.3, 15, 1], "M6": [6.4, 18, 1.6], "M8": [8.4, 24, 2], "M10": [10.5, 30, 2.5],
    "M12": [13, 37, 3], "M14": [15, 44, 3], "M16": [17, 50, 3], "M20": [21, 60, 4] } },
  spring: { file: "_Spring", standard: "DIN 127 B", sizes: {
    "M2": [2.1, 4.4, 0.5], "M2.5": [2.6, 5.1, 0.6], "M3": [3.1, 6.2, 0.8], "M4": [4.1, 7.6, 0.9], "M5": [5.1, 9.2, 1.2], "M6": [6.1, 11.8, 1.6],
    "M8": [8.1, 14.8, 2], "M10": [10.2, 18.1, 2.2], "M12": [12.2, 21.1, 2.5], "M14": [14.2, 24.1, 3], "M16": [16.2, 27.4, 3.5],
    "M20": [20.2, 33.6, 4] } } };

// The lengths shops have. Profiles are cut, so they can have any length.
const LENGTHS = [2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120, 130, 140, 150,
  160, 180, 200];
const CUTS = [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000];

export const KINDS = {
  allen: { label: "Allen bolt", file: "Allen", standard: "ISO 4762", bolt: true, sizes: ALLEN },
  hex: { label: "Hex bolt", file: "Hex", standard: "ISO 4017", bolt: true, sizes: HEX },
  button: { label: "Button head bolt", file: "Button", standard: "ISO 7380-1", bolt: true, sizes: BUTTON },
  nut: { label: "Regular nut", file: "Nut", standard: "ISO 4032", bolt: false, sizes: NUT },
  hammer: { label: "Hammer nut", file: "Hammer_Nut", standard: "", bolt: false, sizes: null },
  washer: { label: "Washer", file: "Washer", standard: "", bolt: false, sizes: null },
  profile: { label: "Aluminium profile", file: "Profile", standard: "", bolt: false, sizes: null } };
export const RODS = HAMMER.map(([rod, slot]) => ({ rod, slot }));
export const TYPES = Object.keys(WASHER);
export const THREADS = { plain: "", cosmetic: "_Cosmetic", real: "_Threaded" };

export const versionsOf = section => PROFILES.filter(({ size }) => size === section).map(({ version }) => version);
export const profileOf = ({ section, version }) => PROFILES.find(one => one.size === section && one.version === version);
/** Which lengths a part can have, or null if it has none. The shortest bolt is half as long as it is thick. */
export const lengthsOf = ({ kind, size }) => kind === "profile" ? { usual: CUTS, shortest: 5, longest: 6000 }
  : KINDS[kind].bolt ? { usual: LENGTHS, shortest: Math.max(2, Math.ceil(parseFloat(size.slice(1)) / 2)), longest: 300 } : null;

const hammerRow = part => HAMMER.find(([rod, , threads]) => rod === part.rod && threads.includes(part.size));
export const sizesOf = ({ kind, rod, type }) => kind === "profile" ? [...new Set(PROFILES.map(({ size }) => size))]
  : kind === "hammer" ? HAMMER.filter(row => row[0] === rod).flatMap(row => row[2])
  : Object.keys((kind === "washer" ? WASHER[type] : KINDS[kind]).sizes);
export const pitchesOf = (kind, size) => [PITCH[size], ...(KINDS[kind].bolt || kind === "nut" ? FINE[size] ?? [] : [])];
export const standardOf = part => part.kind === "washer" ? WASHER[part.type].standard : KINDS[part.kind].standard;

/** A part is { kind, size, length, pitch, thread, rod, type, section, version, other, lengthOf }. Bolts have a length, hammer nuts a rod and
 *  washers a type. Profiles have a section like 20x20, a version of it, and a length. `length` is the one of a "bolt" or a "profile", as
 *  `lengthOf` says, and `other` keeps the last one of the other. */
export function nameOf(part) {
  if (part.kind === "washer") return `Washer${WASHER[part.type].file}_${part.size}`;
  if (part.kind === "profile")
    return `Profile_${[part.section, part.version.replaceAll(".", "").replace(/[ -]/g, "_"), `${part.length}mm`].filter(Boolean).join("_")}`;
  const size = part.pitch === PITCH[part.size] ? part.size : `${part.size}x${part.pitch}`;        // M8, or M8x1 for a fine thread
  const { file, bolt } = KINDS[part.kind];
  return file + (part.kind === "hammer" ? `_${part.rod.replace(" slot ", "_Slot_")}` : "") + `_${size}` + (bolt ? `x${part.length}` : "") + THREADS[part.thread];
}

export const threadName = ({ size, pitch }) => pitch === PITCH[size] ? size : `${size} \u00d7 ${pitch}`;

/** What people would call it, and what `understand` reads again: "Hex bolt M8 x 25". Or without the length. */
export function titleOf(part, long = true) {
  const { kind } = part, { label } = KINDS[kind];
  if (kind === "profile")
    return `Profile ${[part.section.replace("x", " \u00d7 "), part.version].filter(Boolean).join(" ")}${long ? `, ${part.length} mm` : ""}`;
  if (kind === "washer") return `${{ normal: "Washer", wide: "Wide washer", spring: "Spring washer" }[part.type]} ${part.size}`;
  if (kind === "hammer") return `${label} ${part.rod} ${part.size}`;
  return `${label} ${threadName(part)}${KINDS[kind].bolt && long ? ` \u00d7 ${part.length}` : ""}`;
}

// The most common rod for every hammer nut
const HOLDS = { "20": ["20x20", "T-slot"], "30": ["30x30", "M"], "40": ["40x40", "M"], "40 slot 8": ["40x40", "Slot 8"], "45": ["45x45", "M"] };

/** The hammer nut that fits into this rod, or null if there's no room for the usual one. */
function hammerFor({ slot, lip, inside, deep, cell }) {
  const rod = slot < 7 ? "20" : slot < 9 ? (cell === 40 ? "40 slot 8" : "30") : cell === 45 ? "45" : "40";
  const [, , threads, , , long, wing] = HAMMER.find(row => row[0] === rod);
  return long <= inside && wing <= deep - lip ? { kind: "hammer", rod, size: threads.at(-1) } : null;
}

/** What you'd use together with this part: a nut and washers for a bolt, a hammer nut for a rod, and so on. */
export function matesOf(part) {
  const { kind, size, pitch } = part, bolt = kind => ({ kind, size, pitch }), washer = type => ({ kind: "washer", type, size }), found = [];
  if (kind === "profile") {
    const nut = hammerFor(profileOf(part).shape);
    if (nut) found.push(nut, { kind: "allen", size: nut.size }, { kind: "washer", type: "normal", size: nut.size });
  } else if (kind === "hammer") {
    const [section, version] = HOLDS[part.rod];
    found.push({ kind: "profile", section, version }, bolt("allen"), washer("normal"));
  } else if (kind === "nut") found.push(bolt("hex"), bolt("allen"), washer("normal"));
  else if (kind === "washer") found.push(bolt("hex"), bolt("allen"), bolt("nut"));
  else found.push(bolt("nut"), washer("normal"), washer("spring"));
  return found.filter(wish => wish.kind === "profile" || sizesOf(wish).includes(wish.size));
}

/** The numbers that belong to a part, for its measurements and the table. */
export function factsOf(part) {
  if (part.kind === "profile") return { ...profileOf(part), ...profileOf(part).shape, ...outlineOf(profileOf(part)) };
  const d = parseFloat(part.size.slice(1)), facts = { d, pitch: part.pitch, minor: d - 1.0825 * part.pitch };
  if (part.kind === "hammer") {
    const [, slot, , wide, neck, long, wing, high] = hammerRow(part);
    return { ...facts, slot, wide, neck, long, wing, high };
  }
  if (part.kind === "washer") {
    const [hole, wide, high] = WASHER[part.type].sizes[part.size];
    return { ...facts, hole, wide, high, slit: part.type === "spring" ? Math.max(0.4, 0.12 * d) : 0 };
  }
  const row = KINDS[part.kind].sizes[part.size];
  if (part.kind === "nut") return { ...facts, wide: row[0], high: row[1] };
  facts.run = threadRun(part);
  if (part.kind === "allen") return { ...facts, wide: row[0], high: d, key: row[1], deep: row[2] };
  if (part.kind === "hex") return { ...facts, wide: row[0], high: row[1] };
  return { ...facts, wide: row[0], high: row[1], key: row[2], deep: row[3], flat: row[4] };
}

/** How much is taken off the end of the shank, at 45 degrees. It ends just inside the thread. */
export const tipOf = pitch => 0.65 * pitch;

/** How far the thread comes up from the end. Hex bolts and short bolts have it up to two turns below the head. */
function threadRun({ kind, size, length, pitch }) {
  const d = parseFloat(size.slice(1)), usual = 2 * d + 12;
  return kind !== "hex" && length >= usual + 5 * pitch + d / 2 ? usual : Math.max(length - 2 * pitch, pitch);
}

/** Half of a bolt's outline as [x, distance from the axis], and the middle of the round part of a button head.
 *  The origin is under the head, the shank points to -X. */
export function boltOutline(part, pointed = true) {
  const { d, pitch, wide, high, flat } = factsOf(part), L = part.length, tip = tipOf(pitch);
  const end = pointed ? [[-L, d / 2 - tip], [tip - L, d / 2]] : [[-L, d / 2]], shank = [[-L, 0], ...end, [0, d / 2]];
  if (part.kind === "allen") {
    const edge = 0.1 * d;
    return { points: [...shank, [0, wide / 2], [high - edge, wide / 2], [high, wide / 2 - edge], [high, 0]], middle: null };
  }
  if (part.kind === "hex") {                            // a round head first, the six sides are cut off it afterwards
    const corner = 0.6 * wide, face = 0.475 * wide, slope = (corner - face) * Math.tan(Math.PI / 6);
    return { points: [...shank, [0, corner], [high - slope, corner], [high, face], [high, 0]], middle: null };
  }
  const rim = 0.1 * high, middle = ((flat / 2) ** 2 - (wide / 2) ** 2 + high ** 2 - rim ** 2) / 2 / (high - rim);
  return { points: [...shank, [0, wide / 2], [rim, wide / 2], [high, flat / 2], [high, 0]], middle };
}

/** Half of the outline of a hole that goes right through. Both ends open up to `sink` at 120 degrees, unless that's no wider than the
 *  hole. With `beyond` it sticks out of the part at both ends, so that it cuts cleanly. */
function bore(start, end, hole, sink, beyond = 0) {
  if (sink <= hole) return [[start - beyond, 0], [start - beyond, hole], [end + beyond, hole], [end + beyond, 0]];
  const deep = (sink - hole) / Math.sqrt(3), wide = sink + beyond * Math.sqrt(3);
  return [[start - beyond, 0], [start - beyond, wide], [start + deep, hole], [end - deep, hole], [end + beyond, wide], [end + beyond, 0]];
}

/** Half of a regular nut's outline, before its six sides are cut. Both ends are bevelled at 30 degrees. */
export function nutOutline(wide, high, hole, sink) {
  const corner = 0.6 * wide, face = 0.475 * wide, slope = (corner - face) * Math.tan(Math.PI / 6);
  return [[-high, face], [slope - high, corner], [-slope, corner], [0, face], ...bore(-high, 0, hole, sink).slice(1, -1).reverse()];
}

/** The wings or the neck of a hammer nut, seen from the bolt. Two opposite corners are round, so it can turn a quarter clockwise inside
 *  the slot. The other two corners stop it there. */
export function plate(long, wide) {
  const x = long / 2, y = wide / 2;
  if (y > x) return { lines: loop([[-x, -y], [-x, y], [x, y], [x, -y]]), arcs: [] };               // too wide for the slot, it never turns
  const bend = Math.sqrt(x * x - y * y);
  return { lines: [[[-bend, y], [x, y]], [[x, y], [x, 0]], [[bend, -y], [-x, -y]], [[-x, -y], [-x, 0]]],
    arcs: [[0, [x, 0], [bend, -y]], [0, [-x, 0], [-bend, y]]] };                                   // middle, from, to, all clockwise
}

export const hexagon = wide => [...Array(6).keys()].map(n =>
  [wide / Math.sqrt(3) * Math.sin(n * Math.PI / 3), wide / Math.sqrt(3) * Math.cos(n * Math.PI / 3)]);
const loop = points => points.map((point, n) => [point, points[(n + 1) % points.length]]);

// ---- what a part should weigh. SolidWorks measures it after every step, and stops if it made something else. ----

/** Volume in mm3 and middle along X, for an outline that is turned around the axis. */
function turned(points, middle = null, hex = null, deep = null) {
  let volume = 0, moment = 0;
  for (let n = 0; n + 1 < points.length; n++) {
    const [x1, r1] = points[n], [x2, r2] = points[n + 1];
    for (let step = 0; step < 200; step++) {
      const x = x1 + (x2 - x1) * (step + 0.5) / 200, side = (hex ?? 0) / 2;
      let r = r1 + (r2 - r1) * (step + 0.5) / 200;
      if (middle !== null && n === points.length - 3) r = Math.sqrt(r1 ** 2 + (x1 - middle) ** 2 - (x - middle) ** 2);
      let area = Math.PI * r * r;
      if (hex && deep === null && r > side) {           // what sticks out past the six sides is gone
        r = Math.min(r, side / Math.cos(Math.PI / 6));
        area = Math.PI * r * r - 6 * (r * r * Math.acos(side / r) - side * Math.sqrt(r * r - side * side));
      }
      volume += area * (x2 - x1) / 200;
      moment += area * (x2 - x1) / 200 * x;
    }
  }
  if (hex && deep) {
    const hole = Math.sqrt(3) / 2 * hex ** 2 * deep;
    volume -= hole;
    moment -= hole * (points[points.length - 1][0] - deep / 2);
  }
  return [volume, moment / volume];
}

function together(...pieces) {
  const volume = pieces.reduce((sum, [v]) => sum + v, 0);
  return [volume, pieces.reduce((sum, [v, x]) => sum + v * x, 0) / volume];
}

/** Area of a hammer nut's plate, as far as `reach` from the middle. */
function plateArea(long, wide, reach) {
  const x = long / 2, y = wide / 2, bend = Math.sqrt(Math.max(x * x - y * y, 0));
  if (y > x || reach <= bend) return 4 * reach * y;
  const under = u => (u * Math.sqrt(Math.max(x * x - u * u, 0)) + x * x * Math.asin(Math.min(u / x, 1))) / 2;
  return 4 * reach * y - 2 * (y * (reach - bend) - under(reach) + under(bend));
}

// ---- how a part is built, step by step. The browser and SolidWorks both follow these steps. ----

/** Steps: turn (around the X axis), push (a flat shape along X), cut, turncut, cosmetic and thread. `goal` is the volume and the middle the
 *  part should have after a step, `gone` is how much a step may take away. An arc is [middle on the axis, from, to] and clockwise, a bow is
 *  [middle, from, to] and goes the short way. */
export function stepsOf(part) {
  if (part.kind === "washer") return washerSteps(part);
  if (part.kind === "profile") {
    const { lines, arcs, circles, area } = outlineOf(profileOf(part)), depth = part.length;
    return [{ do: "push", name: "Profile", depth, lines, arcs: [], bows: arcs, circles, goal: [area * depth, depth / 2] }];
  }
  const { d, pitch, minor } = factsOf(part);
  const size = pitch === PITCH[part.size] ? part.size : `${part.size}x${pitch.toFixed(2).replace(/0$/, "")}`;       // M8, or M8x1.0
  return KINDS[part.kind].bolt ? boltSteps(part, d, pitch, size) : nutSteps(part, d, pitch, minor, size);
}

function boltSteps(part, d, pitch, size) {
  const { wide, high, key, deep, run, minor } = factsOf(part), real = part.thread === "real", L = part.length, tip = tipOf(pitch);
  const { points, middle } = boltOutline(part, !real), edges = loop(points), arcs = [];
  if (middle !== null) arcs.push([middle, ...edges.splice(points.length - 3, 1)[0]]);
  const steps = [
    { do: "turn", name: "Bolt", axis: [-L, high], lines: edges, arcs, goal: turned(points, middle) },
    { do: "cut", name: key ? "Key_hole" : "Six_sides", plane: "right", outside: !key, toward: 1, from: key ? high - deep : 0,
      lines: loop(hexagon(key ?? wide)), arcs: [], goal: turned(points, middle, key ?? wide, key ? deep : null) }];
  if (part.thread === "cosmetic") steps.push({ do: "cosmetic", size, at: tip - L, radius: d / 2, other: minor, deep: run - tip });
  if (real) {
    const usual = 0.305 * pitch * run * Math.PI * (d - 0.46 * pitch), beyond = 0.2 * d, far = -L - beyond, out = d / 2 + beyond;
    steps.push(
      { do: "thread", name: "Thread", type: "Metric Die", d, pitch, at: -L, radius: d / 2, runs: [run], gone: [0.6 * usual, 1.4 * usual] },
      // Last the 45 degrees at the end, right through the first turns, the way it is on a real bolt
      { do: "turncut", name: "End", axis: [far, 0], lines: loop([[far, d / 2 - tip - beyond], [tip + beyond - L, out], [far, out]]), arcs: [],
        gone: [0, 1.02 * Math.PI * (d / 2 * tip ** 2 - tip ** 3 / 3)] });
  }
  return steps;
}

function nutSteps(part, d, pitch, minor, size) {
  const { wide, high, neck, long, wing } = factsOf(part), hammer = part.kind === "hammer", { thread } = part;
  const hole = (thread === "plain" ? d : minor) / 2;                      // a thread needs a smaller hole
  const sink = hammer ? Math.min(0.525 * d, neck / 2 - 0.05) : 0.525 * d, first = thread === "cosmetic" ? sink : hole;
  const start = hammer ? -wing : -high, end = hammer ? high - wing : 0, steps = [];
  if (hammer) {
    const back = wing / 2, beyond = 1, full = plateArea(long, wide, long / 2), slices = [...Array(200).keys()].map(n => (n + 0.5) / 200);
    const wings = [full * wing, -wing / 2], stem = [plateArea(neck, wide, neck / 2) * (high - wing), (high - wing) / 2];
    const bevelled = together([full * (wing - back), (back - wing) / 2],
      ...slices.map(part => [plateArea(long, wide, long / 2 - back * part) * back / 200, back * (1 - part) - wing]));
    const [gone, middle] = turned(bore(start, end, hole, first)), z = long / 2, outline = bore(start, end, hole, first, beyond);
    // The back corners go off at 45 degrees, where the slot gets narrow at the bottom
    const corner = [[start + back + beyond, z + beyond], [start - beyond, z - back - beyond], [start - beyond, z + beyond]];
    steps.push(
      { do: "push", name: "Wings", depth: -wing, ...plate(long, wide), goal: wings },
      { do: "push", name: "Neck", depth: high - wing, ...plate(neck, wide), goal: together(wings, stem) },
      { do: "cut", name: "Back_corners", plane: "top", outside: false, toward: 0, from: 0,
        lines: [...loop(corner), ...loop(corner.map(([x, y]) => [x, -y]))], arcs: [], goal: together(bevelled, stem) },
      { do: "turncut", name: "Hole", axis: [outline[0][0], outline.at(-1)[0]], lines: loop(outline), arcs: [],
        goal: together(bevelled, stem, [-gone, middle]) });
  } else {
    const points = nutOutline(wide, high, hole, first), closed = [...points, points[0]];
    steps.push(
      { do: "turn", name: "Nut", axis: [-high, 0], lines: loop(points), arcs: [], goal: turned(closed) },
      { do: "cut", name: "Six_sides", plane: "right", outside: true, toward: -1, from: 0, lines: loop(hexagon(wide)), arcs: [],
        goal: turned(closed, null, wide) });
  }
  if (thread === "cosmetic") steps.push({ do: "cosmetic", size, at: end - (sink - hole) / Math.sqrt(3), radius: hole, other: d, deep: 0 });
  if (thread === "real") {
    const run = end - start, usual = 0.237 * pitch * run * Math.PI * (d - 0.67 * pitch), out = 0.2 * d, deep = (sink - hole) / Math.sqrt(3);
    const cone = (face, way) => loop([[face - way * out, 0], [face - way * out, sink + out * Math.sqrt(3)],
      [face + way * sink / Math.sqrt(3), 0]]);
    steps.push(
      { do: "thread", name: "Thread", type: "Metric Tap", d, pitch, at: end, radius: hole, runs: [run + 2 * pitch, run + pitch, run],
        gone: [0.6 * usual, 1.4 * usual] },
      { do: "turncut", name: "Countersinks", axis: [start - out, end + out], lines: [...cone(start, 1), ...cone(end, -1)], arcs: [],
        gone: [0, 2.04 * Math.PI * deep * ((sink ** 2 + sink * hole + hole ** 2) / 3 - hole ** 2)] });
  }
  return steps;
}

/** Where the slit of a spring washer starts, at this x. It goes through at a slant. */
export const slitAt = (x, { high, slit }) => (x + high / 2) * Math.tan(Math.PI / 9) - slit / 2;

function washerSteps(part) {
  const facts = factsOf(part), { hole, wide, high, slit } = facts, ring = [[-high, hole / 2], [-high, wide / 2], [0, wide / 2], [0, hole / 2]];
  const volume = Math.PI / 4 * (wide ** 2 - hole ** 2) * high, middle = -high / 2;
  const steps = [{ do: "turn", name: "Washer", axis: [-high, 0], lines: loop(ring), arcs: [], goal: [volume, middle] }];
  if (slit) {
    const beyond = 1, across = z => Math.sqrt((wide / 2) ** 2 - z * z) - Math.sqrt((hole / 2) ** 2 - z * z), [from, to] = [-high - beyond, beyond];
    let gone = 0;
    for (let n = 0; n < 40; n++) for (let k = 0; k < 40; k++)
      gone += across(slitAt(-high * (n + 0.5) / 40, facts) + slit * (k + 0.5) / 40) * high * slit / 1600;
    const corners = [[from, slitAt(from, facts)], [to, slitAt(to, facts)], [to, slitAt(to, facts) + slit], [from, slitAt(from, facts) + slit]];
    steps.push({ do: "cut", name: "Slit", plane: "top", outside: false, toward: 1, from: 0, lines: loop(corners), arcs: [],
      goal: [volume - gone, middle] });
  }
  return steps;
}

/** The same steps as lines of text, for the file that SolidWorks works from. */
export function recipeOf(part) {
  const number = value => String(+value.toFixed(10) || 0), all = (...values) => values.flat(3).map(number).join(" ");
  const way = ([c, from, to]) => left({ from, to, c }) ? 1 : -1;                                                 // 1 = counterclockwise
  const sketch = ({ axis, lines, arcs, bows = [], circles = [] }) => (axis ? ` axis ${all(axis)}` : "")
    + lines.map(line => ` line ${all(line)}`).join("") + arcs.map(arc => ` arc ${all(arc)}`).join("")
    + bows.map(bow => ` bow ${all(bow, way(bow))}`).join("") + circles.map(circle => ` circle ${all(circle)}`).join("");
  const rows = stepsOf(part).map(step => {
    const check = step.goal ? ` goal ${all(step.goal)}` : step.gone ? ` gone ${all(step.gone)}` : "";
    const what = {
      cosmetic: () => `cosmetic ${step.size} at ${all(step.at)} radius ${all(step.radius)} other ${all(step.other)} deep ${all(step.deep)}`,
      thread: () => `thread ${step.name} type ${step.type.replace(" ", "_")} size ${all(step.d, step.pitch)} at ${all(step.at)}`
        + ` radius ${all(step.radius)} run ${all(step.runs)}`,
      push: () => `push ${step.name} depth ${all(step.depth)}`,
      cut: () => `cut ${step.name} plane ${step.plane} side ${step.outside ? "outside" : "inside"} toward ${step.toward} from ${all(step.from)}`,
      turn: () => `turn ${step.name}`,
      turncut: () => `turncut ${step.name}` }[step.do]();
    return what + check + (step.lines ? sketch(step) : "");
  });
  return [`part ${nameOf(part)}`, ...rows].join("\n");
}

// ---- typing what you need ----

const plain = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const WORDS = { light: "l", medium: "m", square: "sq", round: "r", slots: "slot", heavy: "h" };

/** The same for a profile, like "20x40 v-slot 500" or "4040 profile 1.2 m". */
function understandProfile(words, section) {
  const found = { kind: "profile" };
  if (section) {
    found.section = [section[1], section[2]].map(Number).sort((a, b) => a - b).join("x");
    words = words.replace(section[0], " ");
  }
  words = words.replace(/(?<![\w.])([0-6](?:\.\d+)?)\s*(?:m|met(?:re|er)s?)\b/, (all, metres) => ` ${metres * 1000} `);
  let rest = words.split(/[\s-]+/).map(word => /^\d+(\.\d+)?$/.test(word) ? word : plain(word)).filter(Boolean).map(word => WORDS[word] ?? word);
  const names = [...new Set(found.section && versionsOf(found.section).length ? versionsOf(found.section) : PROFILES.map(({ version }) => version))]
    .filter(Boolean).sort((a, b) => plain(b).length - plain(a).length);
  for (const name of names) for (let from = 0; from < rest.length && !("version" in found); from++) for (let to = from + 1; to <= rest.length; to++)
    if (rest.slice(from, to).join("") === plain(name)) {
      found.version = name;
      rest = [...rest.slice(0, from), ...rest.slice(to)];
      break;
    }
  const length = rest.find(word => /^\d+(\.\d+)?$/.test(word));
  if (length) found.length = +length;
  return found;
}

/** Understands things like "hex bolt M8 length 25mm fine" or "hammer nut 20 M5". Returns the parts of a part it found. */
export function understand(text) {
  let words = ` ${text.toLowerCase().replace(/[\u00d7*]/g, "x").replace(/(\d)\s*mm\b/g, "$1 ").replace(/[,;]/g, " ")} `, found = {};
  const take = pattern => { const hit = words.match(pattern); if (hit) words = words.replace(hit[0], " "); return hit; };
  const listed = hit => hit && PROFILES.some(({ size }) => size === [hit[1], hit[2]].map(Number).sort((a, b) => a - b).join("x"));
  const section = words.match(/(?<![\w.])(\d{2,3})\s*x\s*(\d{2,3})(?![\w.])/) ?? words.match(/(?<![\w.])(\d\d)(\d\d0?)(?![\w.])/);
  const named = /\b(alumini?um|alu|profiles?|extrusions?|struts?)\b/, slotted = listed(section) && /\b[tv][ -]?slot\b/.test(words);
  if (!/\b(hammer|t?-?nuts?|washers?|bolts?|screws?)\b/.test(words) && (named.test(words) || slotted)) {
    while (take(named));
    return understandProfile(words, listed(section) || section?.[0].includes("x") ? section : null);
  }
  if (take(/\bwashers?\b/)) {
    found.kind = "washer";
    found.type = take(/\b(spring|lock|split)\b/) ? "spring" : take(/\b(wide|large|big|fender|penny)\b/) ? "wide" : "normal";
  } else if (take(/\b(hammer|t[ -]?slot|t[ -]?nuts?)\b/)) found.kind = "hammer";
  else if (/\bnuts?\b/.test(words)) found.kind = "nut";
  else if (take(/\b(button|dome)\b/)) found.kind = "button";
  else if (take(/\b(allen|socket|cap|shcs)\b/)) found.kind = "allen";
  else if (take(/\bhex(agon(al)?)?\b/)) found.kind = "hex";
  if (take(/\b(cosmetic|drawn)\b/)) found.thread = "cosmetic";
  else if (take(/\b(real|actual|threaded|modell?ed)\b/)) found.thread = "real";
  else if (take(/\b(plain|no thread|without thread)\b/)) found.thread = "plain";
  if (take(/\bfine\b/)) found.fine = true;
  else if (take(/\bcoarse\b/)) found.fine = false;

  if (found.kind === "hammer") {
    const slot = take(/\bslot\s*(6|8|10)\b/) ?? take(/(?<![\w.])(6|8|10)\s*slot\b/);
    const rod = take(/(?<![\w.])(20|30|40|45)(?:\s*x?\s*\1)?(?:\s*series)?(?![\d.])/);
    if (rod) found.rod = rod[1] === "40" && slot?.[1] === "8" ? "40 slot 8" : rod[1];
    else if (slot) found.rod = { 6: "20", 8: "30", 10: "40" }[slot[1]];
  }
  const size = take(/(?<![\w.])m\s?(\d+(?:\.\d+)?)((?:\s*x\s*\d+(?:\.\d+)?)*)/) ?? take(/(?<![\w.])(\d+(?:\.\d+)?)((?:\s*x\s*\d+(?:\.\d+)?)+)/);
  const numbers = size ? size[2].split("x").slice(1).map(Number) : [];
  const alone = [...words.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?![\w.])/g)].map(hit => +hit[1]);
  if (size || alone.length) found.size = `M${size ? +size[1] : alone.shift()}`;
  const nut = ["nut", "hammer", "washer"].includes(found.kind), fits = pitch => (FINE[found.size] ?? []).concat(PITCH[found.size]).includes(pitch);
  if (numbers.length > 1 || (numbers.length && (nut || (alone.length && fits(numbers[0]))))) found.pitch = numbers.shift();     // M8x1x25
  const length = numbers[0] ?? alone[0];
  if (length !== undefined && !nut) found.length = length;
  return found;
}

/** Turns wishes into a part that exists, and says what it had to change. */
export function settle(wish, before) {
  const part = { ...before, ...wish }, notes = [], long = kind => kind === "profile" ? "profile" : KINDS[kind]?.bolt ? "bolt" : null;
  if (!(part.kind in KINDS)) part.kind = "allen";
  if (long(part.kind) && part.lengthOf && long(part.kind) !== part.lengthOf) {                 // a bolt's length is nothing for a profile
    part.length = wish.length ?? before.other;
    part.other = before.length;
  }
  part.lengthOf = long(part.kind) ?? part.lengthOf ?? "bolt";
  if (part.kind === "profile") return settleProfile(part, wish, notes);
  if (part.kind === "hammer" && !RODS.some(({ rod }) => rod === part.rod)) part.rod = "20";
  if (part.kind === "hammer" && wish.size && !wish.rod && !hammerRow(part))                    // M8 without a rod: one that has M8
    part.rod = HAMMER.find(([, , threads]) => threads.includes(part.size))?.[0] ?? part.rod;
  if (part.kind === "washer") {
    if (!TYPES.includes(part.type)) part.type = "normal";
    part.thread = "plain";
  }
  const sizes = sizesOf(part);
  if (!sizes.includes(part.size)) {
    const wanted = parseFloat(String(part.size).slice(1)) || 6, off = size => Math.abs(parseFloat(size.slice(1)) - wanted);
    const nearest = sizes.reduce((best, size) => off(size) < off(best) ? size : best);
    const what = part.kind === "washer" ? `${part.type} washers` : KINDS[part.kind].label.toLowerCase().replace("allen", "Allen") + "s";
    const rod = part.kind === "hammer" ? ` for ${part.rod.replace(" slot 8", "")} mm rods${part.rod.includes("slot") ? " with an 8 mm slot" : ""}` : "";
    if (wish.size) notes.push(`There are no ${what} in ${part.size}${rod} here, so this is ${nearest}.`);
    part.size = nearest;
  }
  const pitches = pitchesOf(part.kind, part.size);
  if (wish.size && !wish.pitch && !wish.fine) part.pitch = pitches[0];
  if (wish.fine === true) {
    part.pitch = pitches[1] ?? pitches[0];
    if (!pitches[1]) notes.push(`There is no fine thread for ${part.size} here, so this is the normal one.`);
  }
  if (wish.fine === false || !pitches.includes(part.pitch)) {
    if (wish.pitch && !pitches.includes(wish.pitch))
      notes.push(`${part.size} x ${wish.pitch} isn't in the list, so this is ${part.size} x ${pitches[0]}.`);
    part.pitch = pitches[0];
  }
  if (!(part.thread in THREADS)) part.thread = "plain";
  if (KINDS[part.kind].bolt) settleLength(part, wish, notes, 20);
  delete part.fine;
  return { part, notes };
}

function settleLength(part, wish, notes, usual) {
  const { shortest, longest } = lengthsOf(part), length = Math.round(part.length * 100) / 100;
  part.length = Math.min(Math.max(length || usual, shortest), longest);
  if (wish.length !== undefined && part.length !== length)
    notes.push(`The length has to be between ${shortest} and ${longest} mm, so this is ${part.length} mm.`);
}

function settleProfile(part, wish, notes) {
  const sizes = sizesOf(part), numbers = size => String(size).split("x").map(Number);
  part.thread = "plain";
  if (!sizes.includes(part.section)) {
    const [a, b] = numbers(part.section), off = size => Math.hypot(numbers(size)[0] - (a || 20), numbers(size)[1] - (b || a || 20));
    const nearest = sizes.reduce((best, size) => off(size) < off(best) ? size : best);
    if (wish.section) notes.push(`There is no ${part.section} profile in the list, so this is ${nearest}.`);
    part.section = nearest;
  }
  const versions = versionsOf(part.section);
  if (!versions.includes(part.version)) {
    if (wish.version) notes.push(`${part.section} doesn't come as ${part.version}.`);
    part.version = versions[0];
  }
  settleLength(part, wish, notes, 500);
  return { part, notes };
}
