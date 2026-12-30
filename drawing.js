// The drawing of a part, worked out from the same numbers as the files. Blue sizes can be changed, black ones are fixed by the standard,
// just like the lines in a SolidWorks sketch.
import { KINDS, PITCH, boltOutline, factsOf, hexagon, nameOf, plate, profileOf, slitAt, tipOf } from "./parts.js";
import { left, sectionOf, walk } from "./profiles.js";

const TEXT = 16, ROOT3 = Math.sqrt(3);
const show = value => String(+value.toFixed(2)), longOf = text => text.length * TEXT * 0.62;
export const threadName = ({ size, pitch }) => pitch === PITCH[size] ? size : `${size} \u00d7 ${pitch}`;

/** Draws in mm. (x, y) lands at ox + x * scale, oy - y * scale on the page, which is W wide. */
function pen(ox, oy, scale, W) {
  const out = [], X = x => ox + x * scale, Y = y => oy - y * scale;
  const path = (points, closed) => "M" + points.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L") + (closed ? "Z" : "");
  const arrow = (x, y, dx, dy) =>
    `<path class="arrow" d="M${x} ${y}l${dy * 2.8 - dx * 9} ${-dy * 9 - dx * 2.8}l${-dy * 5.6} ${dx * 5.6}z"/>`;
  const wrap = (edit, label, inside) => edit
    ? `<g class="free" data-edit="${edit}" tabindex="0" role="button" aria-label="${label}">${inside}</g>` : `<g class="size">${inside}</g>`;
  const self = {
    out, X, Y,
    line(kind, ...points) { out.push(`<path class="${kind}" d="${path(points)}"/>`); return self; },
    shape(kind, points) { out.push(`<path class="${kind}" d="${path(points, true)}"/>`); return self; },
    circle(kind, x, y, r) { out.push(`<circle class="${kind}" cx="${X(x)}" cy="${Y(y)}" r="${r * scale}"/>`); return self; },
    /** Three quarters of a circle, the sign for a thread seen from its end */
    thread(x, y, r) {
      const R = r * scale;
      out.push(`<path class="thin" d="M${X(x) + R} ${Y(y)}A${R} ${R} 0 1 0 ${X(x)} ${Y(y) + R}"/>`);
      return self;
    },
    cross(x, y, r) { return self.line("centre", [x - r, y], [x + r, y]).line("centre", [x, y - r], [x, y + r]); },
    /** A size from x1 to x2, with its line at the page height `at`. It starts at the heights y1 and y2 on the part. */
    across(x1, x2, y1, y2, at, text, edit, label) {
      if (X(x1) > X(x2)) [x1, x2, y1, y2] = [x2, x1, y2, y1];
      const a = X(x1), b = X(x2), wide = longOf(text), right = b + 22 + wide < W, way = y => Math.sign(at - Y(y)) || 1;
      const inside = b - a > wide + 26 || (!right && a < wide + 22);       // the text goes to the right or left if it doesn't fit in between
      const ends = [[a, y1], [b, y2]].map(([x, y]) => `<path class="thin" d="M${x} ${Y(y) + way(y) * 4}V${at + way(y) * 6}"/>`).join("");
      const lines = inside ? `<path class="thin" d="M${a} ${at}H${b}"/>${arrow(a, at, -1, 0)}${arrow(b, at, 1, 0)}`
        : `<path class="thin" d="M${right ? a - 20 : a - 14 - wide} ${at}H${right ? b + 14 + wide : b + 20}"/>${arrow(a, at, 1, 0)}${arrow(b, at, -1, 0)}`;
      const middle = inside ? (a + b) / 2 : right ? b + 16 + wide / 2 : a - 16 - wide / 2;
      out.push(wrap(edit, label, `${ends}${lines}<rect class="hit" x="${middle - wide / 2 - 9}" y="${at - 25}" width="${wide + 18}" height="33"/>`
        + `<text x="${middle}" y="${at - 6}" text-anchor="middle">${text}</text>`));
      return self;
    },
    /** The same for a size from y1 to y2, with its line at the page position `at`. */
    along(y1, y2, x1, x2, at, text, edit, label) {
      if (Y(y1) > Y(y2)) [y1, y2, x1, x2] = [y2, y1, x2, x1];
      const a = Y(y1), b = Y(y2), long = longOf(text), inside = b - a > 30, way = x => Math.sign(at - X(x)) || 1;
      const ends = [[a, x1], [b, x2]].map(([y, x]) => `<path class="thin" d="M${X(x) + way(x) * 4} ${y}H${at + way(x) * 6}"/>`).join("");
      const lines = inside ? `<path class="thin" d="M${at} ${a}V${b}"/>${arrow(at, a, 0, -1)}${arrow(at, b, 0, 1)}`
        : `<path class="thin" d="M${at} ${a - 20}V${b + 20}"/>${arrow(at, a, 0, 1)}${arrow(at, b, 0, -1)}`;
      const right = way(x1) > 0, x = right ? at + 9 : at - 9, left = right ? x - 5 : x - long - 5, y = (a + b) / 2;
      out.push(wrap(edit, label, `${ends}${lines}<rect class="hit" x="${left}" y="${y - 17}" width="${long + 10}" height="34"/>`
        + `<text x="${x}" y="${y + 6}" text-anchor="${right ? "start" : "end"}">${text}</text>`));
      return self;
    },
    /** A size with a line that points at a circle, from outside the bigger circle `past`. The text goes to the right of that or above it. */
    points(x, y, r, text, edit, label, past = r, above = false) {
      const long = longOf(text) + 10, R = past * scale, dx = R * Math.SQRT1_2 + (above ? 8 : 34), dy = above ? -R - 14 : -dx;
      const far = Math.hypot(dx, dy), sx = X(x) + dx / far * r * scale, sy = Y(y) + dy / far * r * scale, ex = X(x) + dx, ey = Y(y) + dy;
      out.push(wrap(edit, label, `<path class="thin" d="M${sx} ${sy}L${ex} ${ey}h${above ? -long : long}"/>${arrow(sx, sy, -dx / far, -dy / far)}`
        + `<rect class="hit" x="${above ? ex - long - 2 : ex}" y="${ey - 26}" width="${long + 2}" height="34"/>`
        + `<text x="${above ? ex - 5 : ex + 5}" y="${ey - 6}" text-anchor="${above ? "end" : "start"}">${text}</text>`));
      return self;
    }
  };
  return self;
}

/** Where the 30 degree bevel of a hexagon meets its three visible sides. Returns curves of [distance from the end face, height]. */
function bevel(wide) {
  return [-60, 0, 60].map(degrees => [...Array(17).keys()].map(n => {
    const t = (n / 8 - 1) * wide / 2 / ROOT3, r = Math.hypot(wide / 2, t), a = degrees * Math.PI / 180;
    return [(r - 0.475 * wide) / ROOT3, wide / 2 * Math.sin(a) + t * Math.cos(a)];
  }));
}

/** A hexagon seen from the side, from x = a to x = b. It's bevelled at b, and at a too for a nut. */
function sides(p, wide, a, b, both) {
  const way = Math.sign(b - a), corner = wide / ROOT3, curves = bevel(wide), cut = curves[2].at(-1)[0], face = 0.475 * wide;
  const end = (x, from) => [[x - from * cut, corner], [x, face], [x, -face], [x - from * cut, -corner]];
  p.shape("edge fill", [...end(b, way), ...(both ? end(a, -way).reverse() : [[a, -corner], [a, corner]])]);
  for (const [x, from] of both ? [[b, way], [a, -way]] : [[b, way]])
    for (const curve of curves) p.line("edge", ...curve.map(([deep, y]) => [x - from * deep, y]));
  const start = both ? a + way * curves[1][0][0] : a;
  for (const y of [corner / 2, -corner / 2]) p.line("edge", [start, y], [b - way * curves[1][0][0], y]);
}

function bolt(part, W, H) {
  const f = factsOf(part), { d, high, wide, key, deep, run, minor } = f, L = part.length, tip = tipOf(part.pitch), round = part.kind !== "hex";
  const tall = round ? wide : 2 * wide / ROOT3, threaded = part.thread !== "plain";
  const label = longOf(threadName(part)), top = threaded ? 88 : 58, below = 62, left = 24, right = 34, gap = 68 + label;
  const beside = Math.min((W - left - gap - right) / (high + L + tall), (H - top - below) / tall, 22);
  const under = Math.min((W - left - 46 - label) / (high + L), (H - top - 2 * below - 66) / 2 / tall, 16);
  const stack = under > beside, scale = Math.max(under, beside);                                // whichever shows the part bigger
  const long = (high + L) * scale, all = stack ? long + 40 + label : long + gap + tall * scale;
  const x0 = Math.max(left, (W - all) / 2), y0 = top + (stack ? H - top - 2 * below - 66 - tall * scale : H - top - below) / 2;

  // From the side, with the head on the left
  const p = pen(x0 + high * scale, y0, scale, W), flip = points => points.map(([x, y]) => [-x, y]);
  const { points, middle } = boltOutline(part), upper = points.slice(1, -1), n = upper.length;
  if (middle !== null) {                                // the round part of a button head
    const [[x1, r1], [x2, r2]] = upper.slice(-2), R = Math.hypot(x1 - middle, r1), a = Math.atan2(r1, x1 - middle), b = Math.atan2(r2, x2 - middle);
    upper.splice(n - 1, 0, ...[...Array(24).keys()].map(k => a + (b - a) * (k + 1) / 25).map(t => [middle + R * Math.cos(t), R * Math.sin(t)]));
  }
  const both = half => flip([...half, ...half.map(([x, y]) => [x, -y]).reverse()]);
  p.line("centre", [-high - 9 / scale, 0], [L + 9 / scale, 0]);
  p.shape("edge fill", both(upper.slice(0, 3)));        // the shank
  p.line("edge", [L - tip, d / 2], [L - tip, -d / 2]);
  if (round) {
    p.shape("edge fill", both(upper.slice(3)));
    const ring = upper[4];
    p.line("edge", [-ring[0], ring[1]], [-ring[0], -ring[1]]);
    const c = key / ROOT3;
    p.line("hidden", [-high, c], [deep - high, c], [deep - high, -c], [-high, -c]);
    for (const y of [c / 2, -c / 2]) p.line("hidden", [-high, y], [deep - high, y]);
  } else sides(p, wide, 0, -high, false);
  const threadAt = y0 - d / 2 * scale - 34;
  if (threaded) {
    for (const y of [minor / 2, -minor / 2]) p.line("thin", [L - run, y], [L - Math.max(0, tip - (d - minor) / 2), y]);
    p.line("edge", [L - run, d / 2], [L - run, -d / 2]);
    p.across(L - run, L, d / 2, d / 2 - tip, threadAt, `${show(run)} thread`);
  }
  const headAt = Math.min(y0 - tall / 2 * scale - 26, threaded ? threadAt - 28 : Infinity);
  p.across(-high, 0, round ? wide / 2 - 0.1 * d : 0.475 * wide, tall / 2, headAt, show(high));
  p.across(0, L, -tall / 2, tip - d / 2, y0 + tall / 2 * scale + 42, show(L), "length", `Length ${L} mm, change it`);
  p.along(d / 2, -d / 2, L - tip, L - tip, x0 + long + 28, threadName(part), "size", `Size ${threadName(part)}, change it`);

  // From the head's end
  const e = stack ? pen(W / 2, y0 + tall * scale + below + 66, scale, W) : pen(x0 + long + gap + tall * scale / 2, y0, scale, W), r = tall / 2;
  if (round) {
    const inner = part.kind === "allen" ? wide / 2 - 0.1 * d : f.flat / 2;
    e.circle("edge fill", 0, 0, wide / 2).circle("edge", 0, 0, inner).shape("edge", hexagon(key));
    e.across(-key / 2, key / 2, key / 2 / ROOT3, key / 2 / ROOT3, e.Y(r) - 22, `${show(key)} key`);
  } else e.shape("edge fill", hexagon(wide)).circle("edge", 0, 0, 0.475 * wide);
  e.cross(0, 0, r + 8 / scale);
  e.across(-wide / 2, wide / 2, round ? 0 : -r / 2, round ? 0 : -r / 2, e.Y(-r) + 42, (round ? "\u00d8" : "") + show(wide));
  return [p, e];
}

function nut(part, W, H) {
  const { d, minor, high, wide } = factsOf(part), tall = 2 * wide / ROOT3, plain = part.thread === "plain", hole = (plain ? d : minor) / 2;
  const top = 40, below = 66, gap = W < 560 ? 44 : 96, left = 42 + longOf(threadName(part));
  const scale = Math.min((W - gap - left - 24) / (high + tall), (H - top - below) / tall, 15);
  const all = high * scale + gap + tall * scale, x0 = Math.max(left, (W - all) / 2 + 30), y0 = top + (H - top - below) / 2;
  const p = pen(x0, y0, scale, W), e = pen(x0 + high * scale + gap + tall * scale / 2, y0, scale, W);
  p.line("centre", [-9 / scale, 0], [high + 9 / scale, 0]);
  sides(p, wide, 0, high, true);
  for (const y of [hole, -hole]) p.line("hidden", [0, y], [high, y]);
  if (!plain) for (const y of [d / 2, -d / 2]) p.line("hidden", [0, y], [high, y]);
  p.across(0, high, -0.475 * wide, -0.475 * wide, y0 + tall / 2 * scale + 42, show(high));
  p.along(d / 2, -d / 2, 0, 0, x0 - 26, threadName(part), "size", `Size ${threadName(part)}, change it`);
  e.shape("edge fill", hexagon(wide)).circle("edge", 0, 0, 0.475 * wide).circle("edge", 0, 0, hole).cross(0, 0, tall / 2 + 8 / scale);
  if (!plain) e.thread(0, 0, d / 2);
  e.across(-wide / 2, wide / 2, -tall / 4, -tall / 4, e.Y(-tall / 2) + 42, show(wide));
  return [p, e];
}

function hammer(part, W, H) {
  const { d, minor, wide, neck, long, wing, high } = factsOf(part), plain = part.thread === "plain", hole = (plain ? d : minor) / 2;
  const top = 46, between = 44, below = 58, scale = Math.min((W - 190) / long, (H - top - between - below) / (high + wide), 17);
  const used = (high + wide) * scale + between, y0 = top + (H - top - below - used) / 2 + (high - wing) * scale, x0 = W / 2, back = wing / 2;

  // From the side, with the neck up
  const p = pen(x0, y0, scale, W), half = [[neck / 2, high - wing], [neck / 2, 0], [long / 2, 0], [long / 2, -back], [long / 2 - back, -wing]];
  p.shape("edge fill", [...half, ...half.map(([x, y]) => [-x, y]).reverse()]);
  for (const x of [hole, -hole]) p.line("hidden", [x, high - wing], [x, -wing]);
  if (!plain) for (const x of [d / 2, -d / 2]) p.line("hidden", [x, high - wing], [x, -wing]);
  p.line("centre", [0, high - wing + 9 / scale], [0, -wing - 9 / scale]);
  p.across(-neck / 2, neck / 2, high - wing, high - wing, p.Y(high - wing) - 20, show(neck));
  p.along(0, -wing, -long / 2, back - long / 2, p.X(-long / 2) - 26, show(wing));
  p.along(high - wing, -wing, neck / 2, long / 2 - back, p.X(long / 2) + 26, show(high));

  // Seen from the bolt
  const e = pen(x0, y0 + (wing + wide / 2) * scale + between, scale, W);
  const outline = shape => {                            // the lines and arcs of a plate as one row of points
    const { lines, arcs } = shape, left = [...lines.map(([a, b]) => [a, b]), ...arcs.map(([, a, b]) => {
      const R = Math.hypot(...a), s = Math.atan2(a[1], a[0]), t = Math.atan2(b[1], b[0]), end = t > s ? t - 2 * Math.PI : t;
      return [...Array(19).keys()].map(k => [R * Math.cos(s + (end - s) * k / 18), R * Math.sin(s + (end - s) * k / 18)]);
    })], row = left.shift();
    while (left.length) {
      const next = left.findIndex(([a]) => Math.hypot(a[0] - row.at(-1)[0], a[1] - row.at(-1)[1]) < 1e-6);
      if (next < 0) break;
      row.push(...left.splice(next, 1)[0].slice(1));
    }
    return row;
  };
  e.shape("edge fill", outline(plate(long, wide))).shape("edge", outline(plate(neck, wide))).circle("edge", 0, 0, hole);
  if (!plain) e.thread(0, 0, d / 2);
  e.cross(0, 0, wide / 2 + 7 / scale);
  e.across(-long / 2, long / 2, 0, 0, e.Y(-wide / 2) + 40, show(long));
  e.along(wide / 2, -wide / 2, 0.35 * long, long / 2, e.X(long / 2) + 26, show(wide));
  e.points(0, 0, hole, threadName(part), "size", `Size ${part.size}, change it`, Math.max(hole, (wide / 2 - 21 / scale) * Math.SQRT2));
  return [p, e];
}

function washer(part, W, H) {
  const facts = factsOf(part), { hole, wide, high, slit } = facts, r = wide / 2, text = `\u00d8${show(hole)} for ${part.size}`, label = longOf(text) + 42;
  const left = 34, top = 48, below = 62, gap = W < 560 ? 64 : 92, space = W - left - gap, fit = across => Math.min(across, (H - top - below) / wide, 26);
  const beside = fit((space - label) / (high + 0.86 * wide)), on = fit((space - 24) / (high + wide)), above = beside < 0.9 * on;
  const scale = above ? on : beside, all = high * scale + gap + wide * scale + (above ? 0 : label - 0.14 * wide * scale);
  const x0 = Math.max(left, (W - all) / 2), y0 = top + (H - top - below) / 2;
  const p = pen(x0, y0, scale, W), e = pen(x0 + high * scale + gap + r * scale, y0, scale, W);
  p.line("centre", [-9 / scale, 0], [high + 9 / scale, 0]).shape("edge fill", [[0, r], [high, r], [high, -r], [0, -r]]);
  for (const y of [hole / 2, -hole / 2]) p.line("hidden", [0, y], [high, y]);
  p.across(0, high, -r, -r, y0 + r * scale + 42, show(high));
  e.circle("edge fill", 0, 0, r).circle("edge paper", 0, 0, hole / 2);
  if (slit) {                                           // seen from the bolt, the front edge of the slit
    const left = -slitAt(0, facts) - slit, right = left + slit, at = (x, radius) => [x, Math.sqrt(radius * radius - x * x)];
    e.shape("paper", [at(left, hole / 2 - 0.1), at(left, r + 0.1), at(right, r + 0.1), at(right, hole / 2 - 0.1)]);
    for (const x of [left, right]) e.line("edge", at(x, hole / 2), at(x, r));
  }
  e.cross(0, 0, r + 8 / scale).across(-r, r, 0, 0, e.Y(-r) + 42, `\u00d8${show(wide)}`);
  e.points(0, 0, hole / 2, text, "size", `For ${part.size}, change it`, above ? r : r - 12 / scale, above);
  return [p, e];
}

/** The section of a profile with its hollows, as the "d" of an SVG path. (0, 0) lands at ox, oy. */
function sectionPath({ loops, circles }, scale, ox, oy) {
  const at = ([x, y]) => `${(ox + x * scale).toFixed(2)} ${(oy - y * scale).toFixed(2)}`;
  const line = path => walk(path).map(({ from, to, c }, n) => {
    const r = c && (Math.hypot(from[0] - c[0], from[1] - c[1]) * scale).toFixed(2);
    return (n ? "" : `M${at(from)}`) + (c ? `A${r} ${r} 0 0 ${left({ from, to, c }) ? 0 : 1} ${at(to)}` : `L${at(to)}`);
  }).join("") + "Z";
  const hole = ([x, y, r]) => `M${at([x - r, y])}a${r * scale} ${r * scale} 0 1 0 ${2 * r * scale} 0a${r * scale} ${r * scale} 0 1 0 ${-2 * r * scale} 0Z`;
  return loops.map(line).join("") + circles.map(hole).join("");
}

/** From the end and from the right side. A long piece is drawn with a gap in the middle. */
function profile(part, W, H) {
  const { shape } = profileOf(part), section = sectionOf({ shape }), { W: wide, H: high } = section, { slot, open = slot, cell, across = 1, down = 1 } = shape;
  const above = !shape.quarter && !shape.shut && !shape.closed?.includes("top"), opening = shape.end ?? slot;
  const margin = 46 + longOf(show(high)), top = 56, below = 62, gap = above ? 40 : 40 + longOf(show(slot)), end = 26;
  const scale = Math.min((W - margin - gap - end - Math.min(150, 0.3 * W)) / wide, (H - top - below) / high, 22);
  const free = Math.min(W - margin - gap - end - wide * scale, 340), whole = part.length * scale <= free, run = whole ? part.length * scale : free;
  const x0 = Math.max(margin, (W - wide * scale - gap - run + margin - end) / 2), y0 = top + (H - top - below) / 2, h = high * scale / 2;
  const e = pen(x0 + wide * scale / 2, y0, scale, W), p = pen(x0 + wide * scale + gap, y0, 1, W), [r, t] = [wide / 2, high / 2];

  e.out.push(`<path class="cut" d="${sectionPath(section, scale, e.X(0), y0)}"/>`);
  e.across(-r, r, -t, -t, y0 + h + 42, show(wide)).along(t, -t, -r, -r, e.X(-r) - 26, show(high));
  if (above) {
    const first = shape.flat ? -28 : shape.extra ? -20 : (1 - across) / 2 * cell;
    e.across(first - slot / 2, first + slot / 2, t, t, y0 - h - 24, show(slot));
  } else e.along(slot / 2, -slot / 2, r, r, e.X(r) + 22, show(slot));

  // From the side you see the edges of the slots there
  const rows = [...Array(down).keys()].map(n => (n - (down - 1) / 2) * (cell ?? 0)), lips = open === slot ? [opening / 2] : [open / 2, slot / 2];
  const edges = rows.flatMap(y => lips.flatMap(u => [y + u, y - u])).map(y => y * scale), bend = at => 26 * at * (1 - at) * (1 - 2 * at);
  const bent = y => bend((y + h) / 2 / h), wave = x => [...Array(26).keys()].map(n => 2 * h * n / 25 - h).map(y => [x + bent(y), y]);
  for (const [from, to] of whole ? [[0, run]] : [[0, run / 2 - 7], [run, run / 2 + 7]]) {
    const cut = whole ? [[to, -h], [to, h]] : wave(to);
    p.shape("part", [[from, -h], ...cut, [from, h]]).line("edge", cut[0], [from, -h], [from, h], cut.at(-1)).line(whole ? "edge" : "thin", ...cut);
    for (const y of edges) p.line("side", [from, y], [whole ? to : to + bent(y), y]);
  }
  p.across(0, run, -h, -h, y0 + h + 42, show(part.length), "length", `Length ${part.length} mm, change it`);
  return [e, p];
}

/** A small picture of a profile's section. */
export function pictureOf(section, version) {
  const found = sectionOf(profileOf({ section, version })), scale = 40 / Math.max(found.W, found.H);
  return `<svg viewBox="-21 -21 42 42" aria-hidden="true"><path class="small" d="${sectionPath(found, scale, 0, 0)}"/></svg>`;
}

/** The drawing as SVG, made for a space of W x H on the page. */
export function drawingOf(part, W, H) {
  const views = (KINDS[part.kind].bolt ? bolt : { nut, hammer, washer, profile }[part.kind])(part, W, H);
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Drawing of ${nameOf(part)}">`
    + views.flatMap(view => view.out).join("") + "</svg>";
}

/** A small picture for the list of parts. */
export function iconOf(kind) {
  if (kind === "profile") return pictureOf("20x20", "V-slot");
  const shank = "M22 9H52L54 11V17L52 19H22", six = [...Array(6).keys()].map(n => n * Math.PI / 3)
    .map(a => `${(29 + 12.5 * Math.sin(a)).toFixed(1)} ${(14 - 12.5 * Math.cos(a)).toFixed(1)}`).join("L");
  const shape = {
    allen: `<path d="M6 4H22V24H6L4 22V6zM6 4V24"/><path d="${shank}"/>`,
    hex: `<path d="M11 3H22V25H11L9 22V6zM11 8.5H22M11 19.5H22M11 3Q9.6 6 11 8.5Q9 14 11 19.5Q9.6 22 11 25"/><path d="${shank}"/>`,
    button: `<path d="M22 4V24H20Q10 20 10 14Q10 8 20 4z"/><path d="${shank}"/>`,
    nut: `<path d="M${six}z"/><circle cx="29" cy="14" r="6"/>`,
    hammer: '<path d="M8 11H21V5H37V11H50V18L43 25H15L8 18z"/><path d="M24 5V25M34 5V25" stroke-dasharray="3 2.5"/>',
    washer: '<circle cx="29" cy="14" r="12.5"/><circle cx="29" cy="14" r="6"/>' }[kind];
  return `<svg viewBox="0 0 58 28" aria-hidden="true">${shape}</svg>`;
}
