// The page: what you pick, the drawing, the 3D view and the downloads.
import { KINDS, LENGTHS, LONGEST, PITCH, RODS, TYPES, factsOf, nameOf, pitchesOf, recipeOf, settle, shortestOf, sizesOf, standardOf,
  understand } from "./parts.js";
import { drawingOf, iconOf } from "./drawing.js";
import { viewOn } from "./view.js";

const $ = id => document.getElementById(id);
const START = { kind: "hex", rod: "20", type: "normal", size: "M8", length: 25, pitch: 1.25, thread: "plain" };
const linked = () => understand(location.hash.slice(1).replace(/_|%20/g, " "));                 // the part that a link names
let part = settle(linked(), START).part;

// ---- the choices ----

const MODEL = { plain: ["None", "Light. Take this one for assemblies."], cosmetic: ["Cosmetic", "Shows the thread in drawings."],
  real: ["Real", "Cut into the metal. Heavy, for pictures and 3D printing."] };

function choice(group, value, text, now) {
  const chosen = String(value) === String(now) ? " checked" : "";
  return `<label class="pick"><input type="radio" name="${group}" value="${value}"${chosen}><span>${text}</span></label>`;
}

/** Writes a group of choices again, and keeps the cursor where it was. */
function fill(id, html) {
  const box = $(id).querySelector("div"), here = box.contains(document.activeElement) ? document.activeElement.value : null;
  if (box.innerHTML === html) return;
  box.innerHTML = html;
  if (here !== null) [...box.querySelectorAll("input")].find(input => input.value === here)?.focus();
}

function show() {
  const { bolt } = KINDS[part.kind], pitches = pitchesOf(part.kind, part.size), name = nameOf(part);
  const titles = Object.entries(KINDS).map(([kind, { label }]) => [kind, kind === "button" ? "Button head" : label]);
  fill("kinds", titles.map(([kind, title]) => choice("kind", kind, iconOf(kind) + title.replace(" ", "<br>"), part.kind)).join(""));
  $("rods").hidden = part.kind !== "hammer";
  fill("rods", RODS.map(rod => choice("rod", rod, `${rod} mm`, part.rod)).join(""));
  const washer = part.kind === "washer";
  for (const id of ["pitches", "threads"]) $(id).hidden = washer;
  $("types").hidden = !washer;
  fill("types", TYPES.map(type => choice("type", type, type[0].toUpperCase() + type.slice(1), part.type)).join(""));
  fill("sizes", sizesOf(part).map(size => choice("size", size, size, part.size)).join(""));
  $("lengths").hidden = !bolt;
  if (bolt) showLength();
  fill("pitches", pitches.map(pitch => choice("pitch", pitch, `${pitch} mm ${pitch === PITCH[part.size] ? "coarse" : "fine"}`, part.pitch)).join(""));
  fill("threads", Object.entries(MODEL).map(([value, [title]]) => choice("thread", value, title, part.thread)).join(""));
  $("model").textContent = MODEL[part.thread][1];

  $("name").innerHTML = name.replaceAll("_", "_<wbr>");                                         // a long name breaks after an underscore
  $("facts").innerHTML = facts().map(([what, value]) => `<dt>${what}</dt><dd>${value}</dd>`).join("");
  $("link").textContent = "Copy link to this part";
  showDownloads(name);
  draw();
  model();
  history.replaceState(null, "", `#${name}`);
}

function showLength() {
  const field = $("length");
  if (document.activeElement !== field) field.value = part.length;
  const near = LENGTHS.reduce((best, length, n) => Math.abs(length - part.length) < Math.abs(LENGTHS[best] - part.length) ? n : best, 0);
  const smallest = LENGTHS.findIndex(length => length >= parseFloat(part.size.slice(1)));
  const from = Math.max(smallest, Math.min(near - 2, LENGTHS.length - 6));
  $("usual").innerHTML = LENGTHS.slice(from, from + 6).map(length => choice("usual", length, length, part.length)).join("");
  const under = LENGTHS.filter(length => length < part.length).at(-1), over = LENGTHS.find(length => length > part.length);
  const nearest = [under, over].filter(Boolean).join(" and ");
  $("limits").textContent = `any, from ${shortestOf(part.size)} to ${LONGEST} mm`;
  $("odd").textContent = LENGTHS.includes(part.length) ? "" : `Shops don't usually have ${part.length} mm. The nearest are ${nearest} mm.`;
}

function facts() {
  const f = factsOf(part), standard = ["Standard", standardOf(part)];
  if (part.kind === "washer")
    return [standard, ["Fits", `${part.size} bolts`], ["Size", `${f.wide} mm wide, ${f.high} mm thick`],
      ...(f.slit ? [["Shape", "flat, like when it's tight"]] : [])];
  const rows = [["Thread", `${part.size} \u00d7 ${part.pitch}, ${part.pitch === PITCH[part.size] ? "coarse" : "fine"}`]];
  if (part.kind === "hammer") return [["Fits", `${part.rod} mm rods with a ${f.slot} mm slot`], ...rows, ["Standard", "none, so measure yours"]];
  if (part.kind === "nut") return [standard, ...rows, ["Spanner", `${f.wide} mm`]];
  return [standard, ...rows, f.key ? ["Key", `${f.key} mm, ${f.deep} mm deep`] : ["Spanner", `${f.wide} mm`]];
}

/** Takes a wish over and says what had to change. */
function wish(wishes, note = "") {
  const { part: settled, notes } = settle(wishes, part);
  part = settled;
  $("note").textContent = notes.join(" ") || note;
  $("next").hidden = true;
  show();
}

$("choose").addEventListener("submit", event => event.preventDefault());
$("choose").addEventListener("change", ({ target: { name, value } }) => {
  if (name === "kind" || name === "rod" || name === "type") wish({ [name]: value });
  if (name === "size") wish({ size: value, fine: part.pitch !== PITCH[part.size] && pitchesOf(part.kind, value).length > 1 });
  if (name === "pitch") wish({ pitch: +value });
  if (name === "thread") wish({ thread: value });
  if (name === "usual") { $("length").value = value; wish({ length: +value }); }
});

/** Takes a typed length over as soon as it's possible, and never writes into the box while somebody types in it. */
function typed(box) {
  const text = box.value.trim().replace(",", "."), length = Number(text), shortest = shortestOf(part.size);
  if (text && length >= shortest && length <= LONGEST) wish({ length });
  else $("odd").textContent = `The length has to be between ${shortest} and ${LONGEST} mm.`;
}
$("length").addEventListener("focus", () => $("length").select());
$("length").addEventListener("input", () => typed($("length")));
$("length").addEventListener("blur", () => { $("length").value = part.length; showLength(); });
$("length").addEventListener("keydown", event => { if (event.key === "Enter") $("length").blur(); });
$("say").addEventListener("input", () => {
  const wishes = understand($("say").value);
  if (Object.keys(wishes).length) wish(wishes);
  else $("note").textContent = $("say").value.trim() ? "Try something like: hex M8x25, hammer nut 20 M5 or washer M8" : "";
});
window.addEventListener("hashchange", () => wish(linked()));

// ---- the drawing ----

function draw() {
  const wide = Math.floor($("drawing").clientWidth), high = Math.floor($("drawing").clientHeight);
  if (!wide || !high) return;
  const box = $("drawing").querySelector("input, select");                                      // somebody is typing on the drawing
  $("drawing").querySelector("svg")?.remove();
  $("drawing").insertAdjacentHTML("afterbegin", drawingOf(part, wide, high));
  if (box) follow(box);
}
new ResizeObserver(draw).observe($("drawing"));

// With enough room the drawing and the 3D view are next to each other, otherwise there are two tabs
new ResizeObserver(() => $("views").classList.toggle("wide", Boolean(view) && $("views").clientWidth >= 700)).observe($("views"));
function tab(name) {
  $("views").dataset.tab = name;
  for (const button of $("tabs").children) button.setAttribute("aria-pressed", button.dataset.tab === name);
}
$("tabs").addEventListener("click", ({ target }) => { if (target.dataset.tab) tab(target.dataset.tab); });
tab("drawing");

/** Puts the box over the size that it changes, also after the drawing has moved. */
function follow(box) {
  const text = $("drawing").querySelector(`[data-edit="${box.tagName === "INPUT" ? "length" : "size"}"] text`);
  if (!text) return;
  const sheet = $("drawing").getBoundingClientRect(), place = text.getBoundingClientRect();
  box.style.left = `${Math.min(Math.max(place.x + place.width / 2 - sheet.x, 56), sheet.width - 56)}px`;
  box.style.top = `${place.y + place.height / 2 - sheet.y}px`;
  text.setAttribute("visibility", "hidden");
}

/** A blue size on the drawing turns into a box, right where it is. */
function edit(event) {
  const what = event.target.closest?.("[data-edit]")?.dataset.edit;
  if (!what || (event.type === "keydown" && event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  const box = document.createElement(what === "length" ? "input" : "select");
  if (what === "length") {
    Object.assign(box, { type: "text", inputMode: "decimal", value: part.length, ariaLabel: "Length in mm" });
    box.addEventListener("input", () => typed(box));
  } else {
    box.ariaLabel = "Size";
    box.append(...sizesOf(part).map(name => new Option(name, name, false, name === part.size)));
    box.addEventListener("change", () => { wish({ size: box.value }); box.blur(); });
  }
  box.addEventListener("keydown", ({ key }) => { if (key === "Enter" || key === "Escape") box.blur(); });
  box.addEventListener("blur", () => { box.remove(); draw(); }, { once: true });
  $("drawing").append(box);
  follow(box);
  box.focus();
  box.select?.();
}
$("drawing").addEventListener("click", edit);
$("drawing").addEventListener("keydown", edit);

// ---- downloads ----

function save(name, content, type) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function showDownloads(name) {
  const real = part.thread === "real";
  $("step").setAttribute("aria-disabled", real);
  const step = part.thread === "cosmetic" ? "STEP can't hold a cosmetic thread, so that one comes plain." : "STEP opens in any CAD program.";
  $("about").textContent = real
    ? "A real thread has to come from SolidWorks. Double-click its file, and your own SolidWorks builds the SLDPRT and a STEP with the thread."
    : `${step} The SolidWorks file is small: double-click it, and your own SolidWorks builds ${name}.SLDPRT.`;
  $("trouble").textContent = "";
}

const worker = new Worker(new URL("./engine.js", import.meta.url), { type: "module" }), waiting = new Map();
let count = 0;
worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data); waiting.delete(data.id); };
worker.onerror = () => { for (const done of waiting.values()) done({ problem: "this browser is too old for it" }); waiting.clear(); };
const engine = (wanted, look = false) => new Promise(done => { waiting.set(++count, done); worker.postMessage({ id: count, part: wanted, look }); });

// ---- the 3D view ----

let view = null, building = false, stale = false;
try { view = viewOn($("canvas")); } catch { /* then there's only the drawing */ }

/** Builds the part for the 3D view. If something else gets picked meanwhile, only the last one counts. */
async function model() {
  stale = true;
  if (building || !view) return;
  building = true;
  while (stale) {
    stale = false;
    const now = part, { shape, problem } = await engine(now, true);
    $("canvas-text").textContent = problem ? "The 3D view didn't load. The drawing is right anyway." : "Drag to turn it";
    if (problem || stale) continue;
    const { d, pitch, run, high, wing } = factsOf(now), { bolt } = KINDS[now.kind], plain = now.thread === "plain", start = bolt ? -now.length : -(wing ?? high);
    view.show(shape, plain ? [0, 0, 0, 1] : [start, bolt ? start + run : start + high, pitch, d / 2],
      ...(bolt ? [[0.62, 0.42, -0.72], [0, 1, 0]] : [[0.72, -0.62, -0.42], [1, 0, 0]]));
  }
  building = false;
}
if (!view) $("solid").remove(), $("tabs").remove();

/** Makes the STEP file and saves it. Returns what went wrong, if anything. */
async function saveStep() {
  const { name, bytes, problem } = await engine(part);
  if (problem) return `The STEP file didn't work: ${problem}. Reload the page and try again.`;
  save(`${name}.step`, bytes, "model/step");
}

/** Saves the small file that lets SolidWorks build the part, and says what to do with it. */
async function saveForSolidWorks() {
  const name = nameOf(part), next = $("next"), recipe = recipeOf(part), { thread } = part;
  const answer = await fetch(new URL("./solidworks.txt", import.meta.url)).catch(() => null);
  if (!answer?.ok) return "The SolidWorks file didn't load. Check your internet connection and try again.";
  const text = (await answer.text()).replaceAll("PART_NAME", name).replace("PART_STEPS", () => recipe);
  save(`${name}.cmd`, text.replace(/\r?\n/g, "\r\n"), "application/octet-stream");
  next.innerHTML = `<button type="button" aria-label="Close">\u00d7</button><h3>Now open ${name}.cmd in your downloads</h3><ol>
    <li>Double-click it. If Windows says it protected your PC, click <b>More info</b>, then <b>Run anyway</b>.</li>
    <li>SolidWorks builds the part and saves <b>${name}.SLDPRT</b> in the same folder${thread === "real" ? ", and a STEP with the thread" : ""}.</li>
    <li>For a shared assembly, move it to the team folder first. Otherwise the assembly can't find it on another PC.</li></ol>
    <p>Does Windows refuse to open it at all? Then Smart App Control is on. ${thread === "real" ? "Ask a teammate to run it for you."
    : "Use the STEP file instead: open it in SolidWorks, and File &gt; Save As turns it into a part."}</p>`;
  next.hidden = false;
}
$("next").addEventListener("click", ({ target }) => { if (target.closest("button")) $("next").hidden = true; });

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
$("link").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(location.href); $("link").textContent = "Link copied"; }
  catch { $("link").textContent = "Copy the address of this page instead"; }
});
$("step").addEventListener("click", () => run($("step"), "Making the STEP file", saveStep));
$("solidworks").addEventListener("click", () => run($("solidworks"), "Getting it ready", saveForSolidWorks));
$("both").addEventListener("click", () => run($("both"), "Making both files", ...(part.thread === "real" ? [] : [saveStep]), saveForSolidWorks));

show();
