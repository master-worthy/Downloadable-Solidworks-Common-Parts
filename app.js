// The page: what you pick, the drawing, and the two downloads.
import { KINDS, LENGTHS, LONGEST, PITCH, RODS, factsOf, nameOf, pitchesOf, recipeOf, settle, shortestOf, sizesOf, understand } from "./parts.js";
import { drawingOf, iconOf, threadName } from "./drawing.js";

const $ = id => document.getElementById(id);
const START = { kind: "hex", rod: "20", size: "M8", length: 25, pitch: 1.25, thread: "plain" };
let part = settle(understand(decodeURIComponent(location.hash.slice(1)).replaceAll("_", " ")), START).part;

// ---- the choices ----

const MODEL = [["plain", "None", "Light. Take this one for assemblies."], ["cosmetic", "Cosmetic", "Shows the thread in drawings."],
  ["real", "Real", "Cut into the metal. Heavy, for pictures and 3D printing."]];

function choice(group, value, text, now, style = "chip") {
  const chosen = String(value) === String(now) ? " checked" : "";
  return `<label class="pick ${style}"><input type="radio" name="${group}" value="${value}"${chosen}><span>${text}</span></label>`;
}

/** Writes a group of choices again, and keeps the cursor where it was. */
function fill(id, html) {
  const box = $(id).querySelector("div"), here = box.contains(document.activeElement) ? document.activeElement.value : null;
  if (box.innerHTML === html) return;
  box.innerHTML = html;
  if (here !== null) [...box.querySelectorAll("input")].find(input => input.value === here)?.focus();
}

function show() {
  const { bolt } = KINDS[part.kind], hammer = part.kind === "hammer";
  fill("kinds", Object.entries(KINDS).map(([kind, { label }]) => choice("kind", kind, `${iconOf(kind)}<span>${label}</span>`, part.kind, "line")).join(""));
  $("rods").hidden = !hammer;
  fill("rods", RODS.map(rod => choice("rod", rod, `${rod} mm`, part.rod)).join(""));
  fill("sizes", sizesOf(part.kind, part.rod).map(size => choice("size", size, size, part.size)).join(""));
  $("lengths").hidden = !bolt;
  if (bolt) showLength();
  const pitches = pitchesOf(part.kind, part.size);
  fill("pitches", pitches.map(pitch => choice("pitch", pitch, `${part.size} \u00d7 ${pitch} ${pitch === PITCH[part.size] ? "<small>coarse, the normal one</small>"
    : "<small>fine</small>"}`, part.pitch, "line plain")).join(""));
  fill("threads", MODEL.map(([value, name, text]) => choice("thread", value, `${name} <small>${text}</small>`, part.thread, "line plain")).join(""));

  const name = nameOf(part);
  $("name").textContent = name;
  $("facts").innerHTML = facts().map(([what, value]) => `<dt>${what}</dt><dd>${value}</dd>`).join("");
  showDownloads(name);
  draw();
  history.replaceState(null, "", `#${name}`);
}

function showLength() {
  const field = $("length");
  if (document.activeElement !== field) field.value = part.length;
  const near = LENGTHS.reduce((best, length, n) => Math.abs(length - part.length) < Math.abs(LENGTHS[best] - part.length) ? n : best, 0);
  const smallest = LENGTHS.findIndex(length => length >= parseFloat(part.size.slice(1)));
  const from = Math.max(smallest, Math.min(near - 2, LENGTHS.length - 5));
  $("usual").innerHTML = LENGTHS.slice(from, from + 5).map(length => choice("usual", length, length, part.length)).join("");
  const under = LENGTHS.filter(length => length < part.length).at(-1), over = LENGTHS.find(length => length > part.length);
  const nearest = [under, over].filter(Boolean).join(" and ");
  $("odd").textContent = LENGTHS.includes(part.length) ? `Type any length from ${shortestOf(part.size)} to ${LONGEST} mm.`
    : `Fine, but shops don't usually have ${part.length} mm. The nearest are ${nearest} mm.`;
}

function facts() {
  const f = factsOf(part), rows = [["Thread", `${part.size} \u00d7 ${part.pitch}, ${part.pitch === PITCH[part.size] ? "coarse" : "fine"}`]];
  if (part.kind === "hammer") return [["Fits", `${part.rod} mm rods with a ${f.slot} mm slot`], ...rows, ["Standard", "none, so measure yours"]];
  if (part.kind === "nut") return [["Standard", KINDS.nut.standard], ...rows, ["Spanner", `${f.wide} mm`]];
  return [["Standard", KINDS[part.kind].standard], ...rows, f.key ? ["Key", `${f.key} mm, ${f.deep} mm deep`] : ["Spanner", `${f.wide} mm`]];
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
  if (name === "kind" || name === "rod") wish({ [name]: value });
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
  else $("note").textContent = $("say").value.trim() ? "Try something like: hex M8x25, or hammer nut 20 M5" : "";
});
window.addEventListener("hashchange", () => wish(understand(decodeURIComponent(location.hash.slice(1)).replaceAll("_", " "))));

// ---- the drawing ----

function draw() {
  const wide = Math.floor($("drawing").clientWidth);
  if (!wide) return;
  const box = $("drawing").querySelector("input, select");                                      // somebody is typing on the drawing
  $("drawing").querySelector("svg")?.remove();
  $("drawing").insertAdjacentHTML("afterbegin", drawingOf(part, wide, wide < 560 ? 470 : Math.round(Math.min(430, Math.max(330, wide * 0.5)))));
  if (box) follow(box);
}
new ResizeObserver(draw).observe($("drawing"));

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
    box.append(...sizesOf(part.kind, part.rod).map(name => new Option(name, name, false, name === part.size)));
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
  $("step-text").textContent = real ? "The browser can't cut a real thread. The SolidWorks file also saves a STEP with the thread in it."
    : part.thread === "cosmetic" ? "Opens in any CAD program. STEP has no cosmetic threads, so this one comes plain."
      : "Made right here in your browser. Opens in any CAD program.";
  $("solidworks-text").textContent = `A small file. Double-click it, and your own SolidWorks builds ${name}.SLDPRT next to it.`;
  $("trouble").textContent = "";
}

const worker = new Worker(new URL("./engine.js", import.meta.url), { type: "module" }), waiting = new Map();
let count = 0;
worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data); waiting.delete(data.id); };
worker.onerror = () => { for (const done of waiting.values()) done({ problem: "this browser is too old for it" }); waiting.clear(); };
const engine = wanted => new Promise(done => { waiting.set(++count, done); worker.postMessage({ id: count, part: wanted }); });
addEventListener("load", () => setTimeout(() => engine(null), 300));                          // loads ahead, so the first download is quick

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
  next.innerHTML = `<h3>Now open ${name}.cmd in your downloads</h3><ol>
    <li>Double-click it. If Windows says it protected your PC, click <b>More info</b>, then <b>Run anyway</b>.</li>
    <li>SolidWorks builds the part and saves <b>${name}.SLDPRT</b> in the same folder${thread === "real" ? ", and a STEP with the thread" : ""}.</li></ol>
    <p>Does Windows refuse to open it at all? Then Smart App Control is on. ${thread === "real" ? "Ask a teammate to run it for you."
    : "Use the STEP file instead: open it in SolidWorks, and File &gt; Save As turns it into a part."}</p>`;
  next.hidden = false;
  next.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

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
$("step").addEventListener("click", () => run($("step"), "Making the STEP file", saveStep));
$("solidworks").addEventListener("click", () => run($("solidworks"), "Getting it ready", saveForSolidWorks));
$("both").addEventListener("click", () => run($("both"), "Making both files", ...(part.thread === "real" ? [] : [saveStep]), saveForSolidWorks));

show();
