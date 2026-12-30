// Small pictures of the parts: from the end for the row of sizes, and from the side for the ruler. All are drawn to scale.
import { KINDS, factsOf, hexagon, profileOf } from "./parts.js";
import { left, sectionOf, walk } from "./profiles.js";

/** An outline with its holes as the "d" of an SVG path. */
function pathOf({ loops, circles }, scale) {
  const at = ([x, y]) => `${(x * scale).toFixed(2)} ${(-y * scale).toFixed(2)}`;
  const line = path => walk(path).map(({ from, to, c }, n) => {
    const r = c && (Math.hypot(from[0] - c[0], from[1] - c[1]) * scale).toFixed(2);
    return (n ? "" : `M${at(from)}`) + (c ? `A${r} ${r} 0 0 ${left({ from, to, c }) ? 0 : 1} ${at(to)}` : `L${at(to)}`);
  }).join("") + "Z";
  const hole = ([x, y, r]) => `M${at([x - r, y])}${[2, -2].map(way => `a${r * scale} ${r * scale} 0 1 0 ${way * r * scale} 0`).join("")}Z`;
  return loops.map(line).join("") + circles.map(hole).join("");
}

/** The part from its end, in mm. */
function endOf(part) {
  const f = factsOf(part), { kind } = part;
  if (kind === "profile") return sectionOf(profileOf(part));
  if (kind === "hex") return { W: f.wide, H: 2 * f.wide / Math.sqrt(3), loops: [hexagon(f.wide)], circles: [] };
  if (kind === "nut") return { W: f.wide, H: 2 * f.wide / Math.sqrt(3), loops: [hexagon(f.wide)], circles: [[0, 0, f.d / 2]] };
  if (kind === "washer") {
    const [a, b, s] = [f.hole / 2, f.wide / 2, f.slit / 2];
    return { W: f.wide, H: f.wide, loops: s ? [[[-s, a], [-s, b], [s, b], [s, a]]] : [], circles: [[0, 0, b], [0, 0, a]] };
  }
  if (kind === "hammer") {
    const [x, y] = [f.long / 2, f.wide / 2], bend = Math.sqrt(Math.max(x * x - y * y, 0));
    const wings = [[-bend, y], [x, y], [x, 0], { c: [0, 0] }, [bend, -y], [-x, -y], [-x, 0], { c: [0, 0] }];
    return { W: f.long, H: f.wide, loops: [wings], circles: [[0, 0, f.d / 2]] };
  }
  return { W: f.wide, H: f.wide, loops: [hexagon(f.key)], circles: [[0, 0, f.wide / 2]] };
}

/** Pictures of these parts at one scale, so that none is higher or wider than `most` pixels. */
export function lineup(parts, most) {
  const ends = parts.map(endOf), scale = most / Math.max(...ends.flatMap(({ W, H }) => [W, H]));
  return ends.map(end => {
    const [w, h] = [end.W * scale + 1, end.H * scale + 1];
    return `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true">`
      + `<path d="${pathOf(end, scale)}"/></svg>`;
  });
}

/** A bolt or a profile from the side, lying on the ruler with this scale. The middle is at y0. */
export function lying(part, { zero, at, each }, y0) {
  const f = factsOf(part);
  if (part.kind === "profile") {                          // too thin to be drawn to scale, so only thicker ones are thicker
    const { shape: { down = 1, cell = 0, slot, end = slot }, H } = f, high = 9 + 0.18 * H, long = (at(part.length) - zero).toFixed(2);
    const bar = (y, thick, name) => `<rect class="${name}" x="${zero}" y="${(y - thick / 2).toFixed(2)}" width="${long}" height="${thick.toFixed(2)}"/>`;
    const rows = [...Array(down).keys()].map(n => y0 + (n - (down - 1) / 2) * cell / H * high);
    return bar(y0, high, "bar") + rows.map(y => bar(y, Math.max(end / H * high, 1.4), "slot")).join("");
  }
  const { d, wide, high, flat } = f, { length } = part, [a, b] = [wide / 2, d / 2], [edge, tip] = [0.08 * wide, 0.12 * d];
  const p = (x, y) => `${(zero + x * each).toFixed(2)} ${(y0 - y * each).toFixed(2)}`;
  const head = part.kind === "button"
    ? `M${p(0, a)}L${p(-0.1 * high, a)}Q${p(-high, a * 0.86)} ${p(-high, flat / 2)}L${p(-high, -flat / 2)}Q${p(-high, -a * 0.86)} ${p(-0.1 * high, -a)}L${p(0, -a)}Z`
    : `M${p(0, a)}L${p(edge - high, a)}L${p(-high, a - edge)}L${p(-high, edge - a)}L${p(edge - high, -a)}L${p(0, -a)}Z`;
  return `<path d="${head}M${p(0, b)}L${p(length - tip, b)}L${p(length, b - tip)}L${p(length, tip - b)}L${p(length - tip, -b)}L${p(0, -b)}Z"/>`;
}
