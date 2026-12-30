// The ruler for the length. The part lies on it, and you pull its end. Black ticks are the lengths that shops have.
import { KINDS, factsOf, lengthsOf } from "./parts.js";
import { lying } from "./shapes.js";

const HIGH = 46, BASE = 58;                               // the room for the part, and where the ruler's line is
const ROOTS = [100, 500, 1000, 2000, 3000, 4000, 6000];

/** A ruler in this box. `pull` gets every new length. */
export function rulerOn(box, pull) {
  let part = null, held = false, reach = 100, scale = null;

  /** The scale for a bolt: like a real ruler. It goes to a round number that's a bit longer than the bolt, so that the bolt fits. */
  function straight(wide) {
    const { longest } = lengthsOf(part), f = factsOf(part), steps = [20, 40, 60, 80, 120, 160, 200, 300];
    const enough = one => one >= Math.min(part.length * 1.3, longest) && (wide - 44) / one * f.wide <= HIGH;
    if (!held || part.length > reach) reach = steps.find(enough) ?? longest;
    const zero = Math.min(f.high * (wide - 44) / reach, 40) + 4, each = (wide - zero - 12) / reach, fits = (list, px) => list.find(one => one * each >= px);
    const small = fits([1, 2, 5, 10], 4.2), named = fits([10, 20, 50, 100], 34);
    const marks = [...Array(Math.floor(reach / small) + 1).keys()].map(n => n * small);
    return { zero, reach, each, at: mm => zero + mm * each, back: x => (x - zero) / each, marks, big: marks.filter(mm => mm % named === 0) };
  }

  /** The scale for a profile: like a slide rule, so that 50 mm and 6000 mm fit on the same one. */
  function rooted(wide) {
    const { longest } = lengthsOf(part), zero = 4, all = wide - zero - 12;
    const marks = [...Array(20).keys()].map(n => (n + 1) * 100).concat([...Array(20).keys()].map(n => 2200 + n * 200));
    return { zero, reach: longest, at: mm => zero + all * Math.sqrt(mm / longest), back: x => Math.max((x - zero) / all, 0) ** 2 * longest,
      marks, big: [0, ...ROOTS] };
  }

  function show(next = part) {
    part = next;
    const wide = box.clientWidth, { usual, shortest, longest } = lengthsOf(part);
    if (!wide) return;
    scale = KINDS[part.kind].bolt ? straight(wide) : rooted(wide);
    const { zero, at, marks, big } = scale, end = at(part.length), middle = BASE - 6 - HIGH / 2, X = mm => at(mm).toFixed(1);
    const ticks = marks.map(mm => `<path class="tick" d="M${X(mm)} ${BASE}v5"/>`).concat(
      big.map(mm => `<path class="tick" d="M${X(mm)} ${BASE}v9"/><text x="${Math.min(at(mm), wide - 11).toFixed(1)}" y="${BASE + 23}">${mm}</text>`),
      usual.filter(mm => mm >= shortest && mm <= scale.reach).map(mm => `<path class="shop" d="M${X(mm)} ${BASE}v9"/>`));
    box.innerHTML = `<svg width="${wide}" height="86" aria-hidden="true"><g class="lying">${lying(part, scale, middle)}</g>`
      + `<path class="base" d="M${zero} ${BASE}H${wide - 11}"/>${ticks.join("")}<path class="pull" d="M${end} ${BASE - HIGH - 8}V${BASE + 9}"/>`
      + `<circle class="grip" cx="${end}" cy="${middle}" r="8"/>`
      + `<path class="arrows" d="M${end - 2.2} ${middle - 3}l-3 3l3 3M${end + 2.2} ${middle - 3}l3 3l-3 3"/></svg>`;
    const said = { valuenow: part.length, valuemin: shortest, valuemax: longest, valuetext: `${part.length} mm` };
    for (const [name, value] of Object.entries(said)) box.setAttribute(`aria-${name}`, value);
  }

  /** The length at this place, on a usual one if that's near. */
  function lengthAt(x) {
    const { usual, shortest, longest } = lengthsOf(part), { at, back, reach: most } = scale, mm = Math.min(Math.max(back(x), shortest), most, longest);
    const near = usual.reduce((best, one) => Math.abs(one - mm) < Math.abs(best - mm) ? one : best), round = part.kind === "profile" ? 10 : 1;
    return Math.abs(at(near) - at(mm)) < 7 ? near : Math.max(Math.round(mm / round) * round, shortest);
  }
  const move = event => { const length = lengthAt(event.clientX - box.getBoundingClientRect().left); if (length !== part.length) pull(length); };
  box.addEventListener("pointerdown", event => { held = true; box.setPointerCapture(event.pointerId); move(event); });
  box.addEventListener("pointermove", event => { if (held) move(event); });
  for (const end of ["pointerup", "pointercancel"]) box.addEventListener(end, () => { held = false; show(); });
  new ResizeObserver(() => { if (part) show(); }).observe(box);
  return { show };
}

/** The next longer (1) or shorter (-1) length that shops have. */
export function nextLength(part, way) {
  const { usual, shortest, longest } = lengthsOf(part), list = usual.filter(one => one >= shortest && one <= longest);
  return way > 0 ? list.find(one => one > part.length) ?? part.length : list.filter(one => one < part.length).at(-1) ?? part.length;
}
