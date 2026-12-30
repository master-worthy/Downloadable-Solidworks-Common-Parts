// The page: what you pick, the 3D stage, the ruler and the downloads.
import { KINDS, PITCH, RODS, TYPES, factsOf, lengthsOf, matesOf, nameOf, pitchesOf, recipeOf, settle, sizesOf, standardOf, titleOf, understand,
  versionsOf } from "./parts.js";
import { sceneOf } from "./marks.js";
import { nextLength, rulerOn } from "./ruler.js";
import { lineup } from "./shapes.js";
import { viewOn } from "./view.js";

const $ = id => document.getElementById(id);
const START = { kind: "hex", rod: "20", type: "normal", section: "20x20", version: "T-slot", size: "M8", length: 25, lengthOf: "bolt", other: 500,
  pitch: 1.25, thread: "plain" };
const linked = () => understand(location.hash.slice(1).replace(/_|%20/g, " "));                 // the part that a link names
let part = settle(linked(), START).part;

// ---- the panel ----

const MODEL = { plain: "None", cosmetic: "Cosmetic", real: "Real" };
const upper = text => text[0].toUpperCase() + text.slice(1);

function choice(group, value, text, now) {
  const chosen = String(value) === String(now) ? " checked" : "";
  return `<label class="pick"><input type="radio" name="${group}" value="${value}"${chosen}><span>${text}</span></label>`;
}

/** Writes a group of choices again, and keeps the cursor where it was. */
function fill(id, html) {
  const box = $(id).querySelector("div") ?? $(id), here = box.contains(document.activeElement) ? document.activeElement.value : null;
  if (box.innerHTML === html) return;
  box.innerHTML = html;
  if (here !== null) [...box.querySelectorAll("input")].find(input => input.value === here)?.focus();
}

function show() {
  const { kind } = part, { bolt } = KINDS[kind], washer = kind === "washer", profile = kind === "profile", pitches = pitchesOf(kind, part.size);
  if (document.activeElement !== $("say")) write();
  $("facts").textContent = facts();
  $("rods").hidden = kind !== "hammer";
  fill("rods", RODS.map(({ rod, slot }) => choice("rod", rod, `${rod.slice(0, 2)}<small>slot ${slot}</small>`, part.rod)).join(""));
  $("types").hidden = !washer;
  fill("types", TYPES.map(type => choice("type", type, upper(type), part.type)).join(""));
  showSizes(profile);
  $("lengths").hidden = !lengthsOf(part);
  if (lengthsOf(part)) showLength();
  $("pitches").hidden = pitches.length < 2 || washer || profile;
  fill("pitches", pitches.map(pitch => choice("pitch", pitch, `${pitch} ${pitch === PITCH[part.size] ? "coarse" : "fine"}`, part.pitch)).join(""));
  $("threads").hidden = washer || profile;
  fill("threads", Object.entries(MODEL).map(([value, title]) => choice("thread", value, title, part.thread)).join(""));
  for (const input of $("kinds").querySelectorAll("input")) input.checked = input.value === kind;
  const halves = profile ? part.section.split("x") : bolt ? [part.size, part.length] : ["M", part.size.slice(1)];
  [...$("big").children].forEach((half, n) => { half.textContent = halves[n]; });
  fitBig();
  $("looks").lastElementChild.textContent = bolt || profile ? "End" : "Top";
  showDownloads();
  showMates();
  model();
  clearTimeout(naming);
  naming = setTimeout(() => history.replaceState(null, "", `#${nameOf(part)}`), 120);
}
let naming = 0;

/** Puts the name of the part into the box, as big as it fits. */
function write() {
  const box = $("say");
  box.value = titleOf(part);
  box.style.fontSize = "";
  for (let size = 28; size > 18 && box.scrollWidth > box.clientWidth; size--) box.style.fontSize = `${size}px`;
}

/** The sizes, drawn next to each other to scale. Profiles have too many, so there it's the versions of the chosen size that are drawn. */
function showSizes(profile) {
  const sizes = sizesOf(part), versions = profile ? versionsOf(part.section) : [], row = $("sizes").querySelector("div");
  row.classList.toggle("table", profile);
  row.classList.toggle("few", !profile && sizes.length < 6);
  if (profile) fill("sizes", sizes.map(size => choice("section", size, size.replace("x", "\u00d7"), part.section)).join(""));
  else {
    const pictures = lineup(sizes.map(size => ({ ...part, size, pitch: PITCH[size] })), part.kind === "hammer" ? 40 : Math.min(row.clientWidth / 8.8, 54));
    fill("sizes", sizes.map((size, n) => choice("size", size, pictures[n] + size, part.size)).join(""));
  }
  $("versions").hidden = versions.length < 2;
  if (versions.length < 2) return;
  const pictures = lineup(versions.map(version => ({ ...part, version })), 36);
  $("versions").querySelector("div").classList.toggle("few", versions.length < 6);
  fill("versions", versions.map((version, n) => choice("version", version, pictures[n] + version, part.version)).join(""));
}

const ruler = rulerOn($("ruler"), length => wish({ length }));
function showLength() {
  const { usual } = lengthsOf(part), { bolt } = KINDS[part.kind];
  if (document.activeElement !== $("length")) $("length").value = part.length;
  $("length-title").textContent = bolt ? "Length under the head" : "Length";
  const near = [usual.filter(length => length < part.length).at(-1), usual.find(length => length > part.length)].filter(Boolean);
  $("odd").textContent = !bolt || usual.includes(part.length) ? ""
    : `Shops don't usually have ${part.length} mm. The nearest ${near.length > 1 ? "are" : "is"} ${near.join(" and ")} mm.`;
  ruler.show(part);
}

/** The parts that go with this one, with pictures if there's room for them. Without any room it's left out. */
function showMates() {
  const box = $("mates"), panel = $("panel"), full = () => panel.scrollHeight > panel.clientHeight;
  const named = wish => titleOf(settle(wish, part).part, false).replaceAll(" \u00d7 ", "\u00a0\u00d7\u00a0");               // so it doesn't break there
  box.innerHTML = `<b>Goes with it</b>` + matesOf(part).map((wish, n) =>
    `<button type="button" value="${n}"><img src="look/${wish.kind}.webp" alt=""><span>${named(wish)}</span></button>`).join("");
  box.className = "";
  box.hidden = !matesOf(part).length;
  if (full()) box.className = "flat";
  if (full()) box.hidden = true;
}
$("mates").addEventListener("click", ({ target }) => { const mate = target.closest("button"); if (mate) wish(matesOf(part)[mate.value]); });

/** One line about the part with what you can't read off the 3D view. */
function facts() {
  const { kind, length, pitch, size, type } = part, f = factsOf(part);
  if (kind === "profile") {
    const holes = f.circles.filter(([, , r]) => 2 * r === f.hole).length;
    const hole = f.square ? `Square hole, ${f.square} mm. ` : !f.hole ? ""
      : `${holes > 1 ? `${holes} holes` : "Hole"} \u00d8${f.hole}${f.screw ? ` for ${f.screw}` : ""}. `;
    return `${f.weight} kg per metre, so this one weighs ${+(f.weight * length / 1000).toPrecision(2)} kg. ${hole}Page ${f.page} in the catalogue.`;
  }
  if (kind === "hammer") return `The usual size for ${f.slot} mm slots, pitch ${pitch} mm. Makers differ by a few tenths.`;
  if (kind === "washer") return `${standardOf(part)}, for ${size} bolts${type === "spring" ? ". Drawn flat, the way it is when it's tight." : ""}`;
  return `${standardOf(part)}, pitch ${pitch} mm, for a ${f.key ? `${f.key} mm Allen key` : `${f.wide} mm spanner`}`;
}

/** Takes a wish over and says what had to change. */
function wish(wishes) {
  const { part: settled, notes } = settle(wishes, part);
  part = settled;
  $("note").textContent = notes.join(" ");
  if (!$("next").hidden) explain("");
  show();
}

function picked({ target: { name, value } }) {
  if (["kind", "rod", "type", "section", "version"].includes(name)) wish({ [name]: value });
  if (name === "size") wish({ size: value, fine: part.pitch !== PITCH[part.size] && pitchesOf(part.kind, value).length > 1 });
  if (name === "pitch") wish({ pitch: +value });
  if (name === "thread") wish({ thread: value });
}
$("panel").addEventListener("submit", event => event.preventDefault());
$("panel").addEventListener("change", picked);
$("kinds").addEventListener("change", picked);
$("kinds").innerHTML = Object.entries(KINDS).map(([kind, { label }]) => `<label class="kind"><input type="radio" name="kind" value="${kind}"><span>`
  + `<img src="look/${kind}.webp" alt="" width="72" height="48">${{ button: "Button head", profile: "Alu profile" }[kind] ?? label}</span></label>`).join("");

$("say").addEventListener("focus", () => $("say").select());
$("say").addEventListener("input", () => {
  const wishes = understand($("say").value);
  if (Object.keys(wishes).length) wish(wishes);
  else $("note").textContent = $("say").value.trim() ? "Try something like: allen M6x16, washer M8 or profile 20x40 500" : "";
});
$("say").addEventListener("keydown", event => { if (event.key === "Enter") $("say").blur(); });
$("say").addEventListener("blur", write);
$("link").addEventListener("click", async () => {
  const url = `${location.href.split("#")[0]}#${nameOf(part)}`;
  try { await navigator.clipboard.writeText(url); $("link").textContent = "Link copied"; } catch { prompt("Copy this link", url); }
  setTimeout(() => { $("link").textContent = "Copy link"; }, 2000);
});
window.addEventListener("hashchange", () => wish(linked()));

/** Takes a typed length over as soon as it's possible, and never writes into the box while somebody types in it. */
function typed(box) {
  const text = box.value.trim().replace(",", "."), length = Number(text), { shortest, longest } = lengthsOf(part);
  if (text && length >= shortest && length <= longest) wish({ length });
  else $("odd").textContent = `The length has to be between ${shortest} and ${longest} mm.`;
}
$("length").addEventListener("focus", () => $("length").select());
$("length").addEventListener("input", () => typed($("length")));
$("length").addEventListener("blur", () => { $("length").value = part.length; showLength(); });
$("length").addEventListener("keydown", event => { if (event.key === "Enter") $("length").blur(); });
for (const id of ["length", "ruler"]) $(id).addEventListener("keydown", event => {                                // the arrow keys go to the next usual length
  const way = { ArrowUp: 1, ArrowDown: -1, ArrowRight: id === "ruler" && 1, ArrowLeft: id === "ruler" && -1 }[event.key];
  if (!way) return;
  event.preventDefault();
  wish({ length: nextLength(part, way) });
  $("length").value = part.length;
});

// ---- the stage ----

/** The size in big letters behind the part, half on the left and half on the right of it. */
function fitBig() {
  const big = $("big"), { clientWidth: W, clientHeight: H } = $("stage");
  big.style.fontSize = "200px";
  const wide = [...big.children].reduce((sum, half) => sum + half.offsetWidth, 12);
  big.style.fontSize = `${Math.min(200 * (W - 72) / wide, H * 0.74)}px`;
}
new ResizeObserver(() => { fitBig(); showSizes(part.kind === "profile"); showMates(); }).observe($("stage"));
document.fonts?.ready.then(() => { fitBig(); write(); });

/** The number on the part turns into a box, right where it is. */
function edit(event) {
  if (!event.target.closest?.("[data-edit]") || (event.type === "keydown" && event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  const box = Object.assign(document.createElement("input"), { type: "text", inputMode: "decimal", value: part.length, ariaLabel: "Length in mm" });
  const follow = () => {
    const spot = view.spot("length");
    if (spot) Object.assign(box.style, { left: `${spot[0]}px`, top: `${spot[1]}px` });
    if (box.isConnected) requestAnimationFrame(follow);
  };
  box.addEventListener("input", () => typed(box));
  box.addEventListener("keydown", ({ key }) => { if (key === "Enter" || key === "Escape") box.blur(); });
  box.addEventListener("blur", () => { box.remove(); showLength(); }, { once: true });
  $("stage").append(box);
  follow();
  box.focus();
  box.select();
}
$("marks").addEventListener("pointerdown", edit);
$("marks").addEventListener("keydown", edit);

const worker = new Worker(new URL("./engine.js", import.meta.url), { type: "module" }), waiting = new Map();
let count = 0;
worker.onmessage = ({ data }) => {
  if (data.loaded) $("wait").querySelector("progress")?.setAttribute("value", data.loaded);
  waiting.get(data.id)?.(data);
  waiting.delete(data.id);
};
worker.onerror = () => { for (const done of waiting.values()) done({ problem: "this browser is too old for it" }); waiting.clear(); };
const engine = (wanted, look = false) => new Promise(done => { waiting.set(++count, done); worker.postMessage({ id: count, part: wanted, look }); });

const room = { top: 96, bottom: 46, across: 86, along: 62 };
let view = null, building = false, stale = false;
try { view = viewOn($("canvas"), $("marks"), room); } catch { /* then there's no 3D */ }
if (view) view.onpose = pose => { for (const button of $("looks").children) button.setAttribute("aria-pressed", button.dataset.look === pose); };
else $("wait").textContent = "This browser can't show 3D. The downloads work anyway.";
$("looks").addEventListener("click", ({ target }) => { if (target.dataset.look) view.look(target.dataset.look); });

/** Builds the part for the stage. If something else gets picked meanwhile, only the last one counts. */
async function model() {
  stale = true;
  if (building || !view) return;
  building = true;
  while (stale) {
    stale = false;
    const now = part, { W, H } = factsOf(now), shown = now.kind === "profile" ? Math.min(now.length, Math.ceil(2.1 * Math.max(W, H))) : now.length;
    const { shape, problem } = await engine({ ...now, length: shown }, true);
    if (stale) continue;
    $("wait").textContent = problem ? "The CAD engine didn't load. Check your internet connection and reload the page." : "";
    if (problem) continue;
    $("tip").textContent = shown < now.length ? "Drag to turn it. It's shown shorter than it is." : "Drag to turn it";
    view.show(shape, sceneOf(now, shown));
    $("looks").hidden = false;
  }
  building = false;
}

// ---- downloads ----

function save(name, content, type) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function showDownloads() {
  const real = part.thread === "real";
  $("step").setAttribute("aria-disabled", real);
  $("about").textContent = real ? "Only SolidWorks can cut a real thread. Double-click the file, and you get the SLDPRT and a STEP."
    : `Double-click the SolidWorks file to build the SLDPRT.${part.thread === "cosmetic" ? " The STEP comes without a thread." : ""}`;
  $("trouble").textContent = "";
}

/** Makes the STEP file and saves it. Returns what went wrong, if anything. */
async function saveStep() {
  const { name, bytes, problem } = await engine(part);
  if (problem) return `The STEP file didn't work: ${problem}. Reload the page and try again.`;
  save(`${name}.step`, bytes, "model/step");
}

/** Saves the small file that lets SolidWorks build the part, and says what to do with it. */
async function saveForSolidWorks() {
  const name = nameOf(part), recipe = recipeOf(part), { thread } = part;
  const answer = await fetch(new URL("./solidworks.txt", import.meta.url)).catch(() => null);
  if (!answer?.ok) return "The SolidWorks file didn't load. Check your internet connection and try again.";
  const text = (await answer.text()).replaceAll("PART_NAME", name).replace("PART_STEPS", () => recipe);
  save(`${name}.cmd`, text.replace(/\r?\n/g, "\r\n"), "application/octet-stream");
  explain(`<button type="button" aria-label="Close">\u00d7</button><h3>Now open ${name}.cmd in your downloads</h3><ol>
    <li>Double-click it. If Windows says it protected your PC, click <b>More info</b>, then <b>Run anyway</b>.</li>
    <li>SolidWorks builds the part and saves <b>${name}.SLDPRT</b> in the same folder${thread === "real" ? ", and a STEP with the thread" : ""}.</li>
    <li>For a shared assembly, move it to the team folder first. Otherwise the assembly can't find it on another PC.</li></ol>
    <p>Does Windows refuse to open it at all? Then Smart App Control is on. ${thread === "real" ? "Ask a teammate to run it for you."
    : "Use the STEP file instead: open it in SolidWorks, and File &gt; Save As turns it into a part."}</p>`);
}

/** Shows this over the bottom of the stage, and the part moves up. With nothing to say it closes again. */
function explain(html) {
  $("next").innerHTML = html;
  $("next").hidden = !html;
  room.bottom = html ? $("next").offsetHeight : 46;
  view?.refresh();
}
$("next").addEventListener("click", ({ target }) => { if (target.closest("button")) explain(""); });

/** Runs a download and shows on its button that it's busy. */
async function run(button, what, ...jobs) {
  if (button.getAttribute("aria-disabled") === "true" || button.classList.contains("busy")) return;
  const text = button.textContent;
  button.classList.add("busy");
  button.textContent = what;
  const problems = [];
  for (const job of jobs) problems.push(await job());
  button.classList.remove("busy");
  button.textContent = text;
  $("trouble").textContent = problems.filter(Boolean).join(" ");
}
$("step").addEventListener("click", () => run($("step"), "Making it", saveStep));
$("solidworks").addEventListener("click", () => run($("solidworks"), "Getting it ready", saveForSolidWorks));
$("both").addEventListener("click", () => run($("both"), "Making them", ...(part.thread === "real" ? [] : [saveStep]), saveForSolidWorks));

show();
