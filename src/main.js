import Lenis from "lenis";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const body = document.body;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outCubic = t => 1 - Math.pow(1 - t, 3);
const expoInOut = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const narrow = () => innerWidth < 760;
/* every trip, trips-row and concierge photo has WebP sizes in media/v (scripts/trip-variants.py): t, 160, 700, 1400 */
const vsrc = (src, size) => "media/v/" + src.replace(/^media\//, "").replace(/\.(jpg|mp4)$/, "") + "-" + size + ".webp";
const isVid = src => src.endsWith(".mp4");

/* ---------- layout (Hero B, Nav C, chosen 12 Dec) ---------- */
const H1 = "A Luxury Lifestyle Community for Founders, Entrepreneurs, and Creators";
/* vsl: "off" hides the VSL section and its menu link; "early" puts it back after the hero */
let V = { hero: "C", intro: "A", edge: "R", vsl: "off", nav: "D" };
const VI = () => V.intro;
const VN = () => V.nav;
const sashOn = () => V.hero === "D" && V.edge !== "N";
const applyV = () => {
  Object.assign(root.dataset, { hero: V.hero, intro: VI(), nav: VN(), sash: sashOn() ? "E" : "0", edge: V.edge });
  const h = document.querySelector(".h1"); if (h) h.textContent = H1;
};
applyV();

/* ---------- smooth scroll ---------- */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (!location.hash) scrollTo(0, 0);
const lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: !reduce });

/* ---------- morse (brand sash code: inline, flat dots) ---------- */
const MZ = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
function morseSVG(text, W, H, o = {}) {
  const L = [...text.toUpperCase()].map(c => MZ[c]).filter(Boolean);
  const total = L.reduce((a, m) => a + [...m].reduce((b, x) => b + (x === "-" ? 3 : 1), 0) + m.length - 1, 0) + 3 * (L.length - 1);
  const u = W / total, sw = Math.max(1, H * .155), cy = H / 2, parts = []; let x = 0, i = 0;
  L.forEach((m, li) => {
    [...m].forEach((c, k) => {
      if (c === "-") parts.push(`<rect style="--i:${i++}" x="${x.toFixed(2)}" y="${(cy - sw / 2).toFixed(2)}" width="${(3 * u).toFixed(2)}" height="${sw.toFixed(2)}"/>`);
      else parts.push(`<rect style="--i:${i++}" x="${(x + u / 2 - sw * .8).toFixed(2)}" y="${(cy - sw / 2).toFixed(2)}" width="${(sw * 1.6).toFixed(2)}" height="${sw.toFixed(2)}"/>`);
      x += (c === "-" ? 3 : 1) * u + (k < m.length - 1 ? u : 0);
    });
    if (li < L.length - 1) x += 3 * u;
  });
  return `<svg class="mc${o.on ? " on" : ""}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="currentColor" aria-hidden="true">${parts.join("")}</svg>`;
}
/* the mark's code: each letter's Morse as an upright column at its letter, dashes as stems, dots as short ticks */
const MZW = { B: "-...", e: ".", y: "-.--", o: "---", n: "-.", d: "-..", ".": "." };
const colUnits = m => [...m].reduce((a, s) => a + (s === "-" ? 3 : 1), 0) + m.length - 1;
function columnSVG(ch, fs, i0 = 0) {
  const sw = .099 * fs, unit = .9 * fs / 13, W = sw * 3, H = fs * 1.2, cx = W / 2, mid = H * .62;
  if (ch === ".") return { W, H, mid, svg: `<rect style="--i:${i0}" x="${cx - sw / 2}" y="${mid - sw / 2}" width="${sw}" height="${sw}"/>` };
  const m = MZW[ch], len = colUnits(m) * unit; let y = mid - len / 2; const parts = []; let i = i0;
  [...m].forEach(c => {
    if (c === "-") { parts.push(`<rect style="--i:${i++}" x="${cx - sw / 2}" y="${y}" width="${sw}" height="${3 * unit}"/>`); y += 4 * unit; }
    else { parts.push(`<rect style="--i:${i++}" x="${cx - sw / 2}" y="${y + unit * .1}" width="${sw}" height="${unit * .8}"/>`); y += 2 * unit; }
  });
  return { W, H, mid, svg: parts.join("") };
}
const type = (el, step = 22) => { const s = el.querySelector("svg.mc"); if (!s) return; s.style.setProperty("--step", step + "ms"); s.classList.remove("on"); void s.getBoundingClientRect(); requestAnimationFrame(() => s.classList.add("on")); };
function drawCd(el, typing) {
  const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
  el.innerHTML = morseSVG(el.dataset.l, W, H, { sw: 1, tick: 6, on: !typing });
  if (typing) type(el, 30);
}
const cdRO = new ResizeObserver(es => es.forEach(e => drawCd(e.target)));
const watchCodes = (scope = document) => $$(".cd", scope).forEach(el => { if (!el.dataset.w) { el.dataset.w = 1; cdRO.observe(el); } drawCd(el); });

/* ---------- sash ---------- */
const sashHTML = ({ place, line, local }) =>
  `<span class="w">Beyond.</span><span class="cd" data-l="BEY"></span>` +
  (place ? `<span class="two swap"><span>${esc(place)}</span><span>${esc(line)}</span></span><span class="cd" data-l="OND"></span>` : "") +
  (local ? `<span class="w l swap">${esc(local)}</span>` : "");
const CLUB = { place: "Members club", line: "Est. 2025", local: "Beyond." };
const L_FR = "Beyond.", L_ZA = "Beyond.", L_ES = "Beyond.";
const CUTS = [
  { t: 0, place: "Cannes", line: "2026", local: L_FR },
  { t: 3.92, place: "Croatia", line: "2026", local: "" },
  { t: 5.68, place: "Monaco", line: "2026", local: L_FR },
  { t: 10.2, place: "French Alps", line: "2026", local: L_FR },
  { t: 14.04, place: "Kenya", line: "2026", local: "" },
  { t: 16.8, place: "Ibiza", line: "2026", local: L_ES },
  { t: 19.6, place: "Kruger", line: "2026", local: L_ZA },
  { t: 22.16, place: "Croatia", line: "2026", local: "" },
  { t: 22.8, place: "Iceland", line: "2026", local: "" },
  { t: 23.88, place: "Egypt", line: "2026", local: "" },
  { t: 25, place: "Ibiza", line: "2026", local: L_ES },
  { t: 29.12, place: "Kruger", line: "2026", local: L_ZA },
  { t: 32.84, place: "Morocco", line: "2026", local: "" },
  { t: 35.84, place: "Courchevel", line: "2026", local: L_FR },
  { t: 43.64, place: "Cannes", line: "2026", local: L_FR },
  { t: 45.56, place: "Saint-Tropez", line: "2026", local: L_FR },
  { t: 49.84, place: "South Africa", line: "2026", local: "" },
  { t: 57.48, place: "Maldives", line: "2026", local: "" }
];
const hs = $(".hs");
let cutIdx = -1;
function fillSash(el, d) {
  const two = $(".two", el), loc = $(".l", el);
  two.children[0].textContent = d.place; two.children[1].textContent = d.line; loc.textContent = d.local || "Beyond.";
}
function slotSash(el, list) {
  el.innerHTML = `<span class="w">Beyond.</span><span class="cd" data-l="BEY"></span><span class="two swap"><span></span><span></span></span><span class="cd" data-l="OND"></span><span class="w l swap"></span>`;
  const two = $(".two", el), loc = $(".l", el); let a = 0, b = 0;
  list.forEach(d => { fillSash(el, d); a = Math.max(a, two.offsetWidth); b = Math.max(b, loc.offsetWidth); });
  if (a) two.style.minWidth = two.style.width = Math.ceil(a + 4) + "px";
  if (b) loc.style.minWidth = loc.style.width = Math.ceil(b + 4) + "px";
  fillSash(el, list[0]); watchCodes(el);
}
function buildHeroSash() {
  cutIdx = -1;
  if (sashOn()) { slotSash(hs, CUTS); cutIdx = 0; }
  else hs.innerHTML = "";
  watchCodes(hs);
  buildDest();
}
const GLY = "·-·—·.-·–", UP = "ABCDEFGHIKLMNOPRSTUVWY", LO = "abcdeghiklmnoprstuy";
function typeIn(node, text, ms = 620, delay = 0) {
  cancelAnimationFrame(node._sr); clearTimeout(node._st);
  if (reduce) { node.textContent = text; return; }
  node._st = setTimeout(() => {
    const t0 = performance.now(), n = text.length; let last = -1e9;
    const f = now => {
      const k = (now - t0) / ms;
      if (now - last > 55 || k >= 1) {
        last = now;
        node.textContent = k >= 1 ? text : [...text].map((c, i) => {
          if (c === " " || k >= .3 + .7 * (i + 1) / n) return c;
          const r = Math.random();
          return r < .5 ? GLY[r * 2 * GLY.length | 0] : (c === c.toLowerCase() && c !== c.toUpperCase() ? LO : UP)[Math.random() * 19 | 0];
        }).join("");
      }
      if (k < 1) node._sr = requestAnimationFrame(f);
    };
    node._sr = requestAnimationFrame(f);
  }, delay);
}
function swapSash(el, d) {
  const two = $(".two", el), loc = $(".l", el);
  typeIn(two.children[0], d.place, 640); typeIn(two.children[1], d.line, 640, 90); typeIn(loc, d.local || "Beyond.", 640, 180);
}
let destIdx = -1;
function syncCaption() {
  if (!video.duration) return;
  const t = video.currentTime; let i = 0;
  CUTS.forEach((c, k) => { if (t >= c.t) i = k; });
  if (V.hero === "C" && i !== destIdx) { destIdx = i; typeIn(destW, CUTS[i].place, 700); }
  if (!sashOn() || i === cutIdx) return;
  cutIdx = i; swapSash(hs, CUTS[i]);
}

/* ---------- hero C: Beyond. + the place on screen ---------- */
const DEST = [...new Set(CUTS.map(c => c.place))].map(n => ({ n }));
const destW = $(".dest-w");
function buildDest() {
  destIdx = -1;
  if (V.hero !== "C") destW.textContent = "";
  else syncCaption();
}

/* ---------- nav ---------- */
const LINKS = [["Trips", "#trips"], ["Who it's for", "#who"], ["2027", "#schedule"], ["Concierge", "#concierge"], ["FAQ", "#faq"]];
const MENU = [["The film", "#film"], ["Trips and events", "#trips"], ["Who it's for", "#who"], ["Where we have been", "#past"], ["Members", "#network"], ["2027", "#schedule"], ["Concierge", "#concierge"], ["The app", "#app"], ["Questions", "#faq"]];
const linkHTML = LINKS.map(([t, h]) => `<a class="nl" href="${h}">${esc(t)}</a>`).join("");
$(".nav-links").innerHTML = linkHTML;
$(".nav-sash-links").innerHTML = linkHTML;
$(".menu-list").innerHTML = MENU.filter(([, h]) => h !== "#film" || V.vsl !== "off").map(([t, h], i) => `<li><a href="${h}" style="--d:${120 + i * 45}ms">${esc(t)}</a></li>`).join("");
$(".menu-sash").innerHTML = sashHTML(CLUB);
$(".menu-ico").innerHTML = `<svg class="ico-m" width="22" height="10" viewBox="0 0 22 10" fill="currentColor"><rect x="0" y="4.3" width="12" height="1.4"/><rect x="15" y="4.3" width="2.4" height="1.4"/><rect x="20" y="4.3" width="2" height="1.4"/></svg><svg class="ico-x" width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 1l12 12M17 1L5 13"/></svg>`;
const go = hash => { const t = $(hash); lenis.scrollTo(t || "#who", { offset: 0, duration: 1.4 }); };
$$(".nav a.nl").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(a.getAttribute("href")); }));
const menu = $(".menu"), menuBtn = $(".menu-btn");
function openMenu() {
  menu.hidden = false; body.classList.add("menu-open"); menuBtn.setAttribute("aria-expanded", "true"); menuBtn.lastChild.textContent = "Close";
  requestAnimationFrame(() => menu.classList.add("open")); lenis.stop(); watchCodes(menu);
  setTimeout(() => $(".menu-list a").focus(), 50);
}
function closeMenu(then) {
  menu.classList.remove("open"); body.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.lastChild.textContent = "Menu";
  setTimeout(() => { menu.hidden = true; lenis.start(); then && then(); }, 450);
}
menuBtn.addEventListener("click", () => (menu.hidden ? openMenu() : closeMenu()));
$$(".menu-list a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); closeMenu(() => go(a.getAttribute("href"))); }));
addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { closeMenu(); menuBtn.focus(); } });

/* a big background video that is well off screen stops downloading, so it does not hold up the photos and videos being looked at */
const parked = new Map();
const park = v => {
  const src = v.getAttribute("src"); if (!src) return;
  const b = v.buffered; if (v.duration && b.length && b.end(b.length - 1) >= v.duration - .1) return;
  parked.set(v, { src, t: v.currentTime }); v.pause(); v.removeAttribute("src"); v.load();
};
/* a video starts loading only once the page has held still for a moment, so a fast scroll past it leaves the bandwidth to the photos */
let lastScroll = 0;
addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
const whenSettled = (ok, fn) => { const t = () => { if (!ok()) return; performance.now() - lastScroll > 450 ? fn() : setTimeout(t, 200); }; t(); };
const unpark = v => {
  const o = parked.get(v); if (!o) return; parked.delete(v);
  v.addEventListener("loadedmetadata", () => { v.currentTime = o.t; }, { once: true }); v.src = o.src;
  if (!reduce && ((v === video && heroIn) || (v === whoImg && whoVis))) v.play().catch(() => {});
};

/* ---------- hero video ---------- */
const video = $(".hero-video");
/* connections the browser rates as 3G or slower, or data saver, get the lighter film cuts so photos aren't starved */
const conn = navigator.connection || {}, slowNet = conn.saveData || /2g|3g/.test(conn.effectiveType || "");
const sources = innerWidth < 1100 || slowNet ? ["media/hero-loop-960.mp4", "media/hero-loop.mp4"] : ["media/hero-loop.mp4", "media/hero-loop-960.mp4"];
let si = 0;
const tryVideo = () => {
  if (si >= sources.length) { video.removeAttribute("src"); video.style.backgroundImage = "url(media/hero-fallback.jpg)"; video.removeAttribute("poster"); return; }
  video.src = sources[si++];
  if (!reduce) video.play().catch(() => {});
};
video.addEventListener("error", tryVideo);
video.addEventListener("timeupdate", syncCaption);
tryVideo();
let heroIn = true;
new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; if (heroIn && !reduce && !root.classList.contains("tv-lock")) video.play().catch(() => {}); else if (!heroIn) video.pause(); }).observe(video);
let heroNear = true;
new IntersectionObserver(([e]) => { heroNear = e.isIntersecting; heroNear ? unpark(video) : park(video); }, { rootMargin: "60% 0px" }).observe(video);

/* ---------- the mark: center, corner, nav ---------- */
/* the word mark is one piece of text, so no browser or phone can open a gap inside it */
const markEl = $(".mark"), bey = $(".m-word");
let G = null;
function measure() {
  const W = innerWidth, H = innerHeight, nw = narrow();
  const F = nw ? Math.min(W * .3, H * .17) : Math.min(W * .165, H * .29);
  bey.style.fontSize = F + "px";
  const wb = bey.offsetWidth, wo = 0, hb = bey.offsetHeight;
  const probe = document.createElement("i"); probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
  bey.appendChild(probe); const base = probe.offsetTop; probe.remove();
  const cx2 = document.createElement("canvas").getContext("2d"); cx2.font = `500 ${F}px Reckless`;
  const desc = cx2.measureText("Bey").actualBoundingBoxDescent, asc = cx2.measureText("ond.").actualBoundingBoxAscent;
  const pad = parseFloat(getComputedStyle(root).getPropertyValue("--pad")) || 24;
  const navH = nw ? 60 : 68, navF = nw ? 24 : 28, s = navF / F;
  const c = (nw ? W * .62 : W * .3) / (wb + wo);
  const x0 = (W - (wb + wo) * c) / 2, y0 = (H - hb * c) / 2;
  const topB = nw || VN() === "C" || VN() === "D" ? navH + 4 : pad;
  cx2.font = `500 ${F}px Reckless`;
  const dmax = Math.max(...DEST.map(d => cx2.measureText(d.n).width));
  const dF = Math.min(F * .62, (nw ? .88 : .5) * W * F / dmax), k = dF / F;
  root.style.setProperty("--dest-f", dF.toFixed(1) + "px");
  const nav = { b: [pad, (navH - hb * s) / 2, s], o: [pad + wb * s, (navH - hb * s) / 2, s] };
  const topC = nw || VN() === "B" ? topB : Math.max(8, navH / 2 - (base - asc * .72) * k);
  const corner = V.hero === "C" ? { b: [pad - F * k * .04, topC, k], o: [pad - F * k * .04 + wb * k, topC, k] }
    : V.hero === "D" ? nav
    : { b: [pad - F * .04, !nw && VN() === "D" ? Math.max(8, navH / 2 - (base - asc * .72)) : topB, 1], o: [W - pad - wo, H - pad - hb, 1] };
  G = { W, H, wb, wo, hb, F, c, x0, y0, navH, s, base, desc, asc, center: { b: [x0, y0, c], o: [x0 + wb * c, y0, c] }, corner, nav };
  $(".nav-home").style.width = (nw ? (wb + wo) * s : V.hero === "C" ? (wb + wo) * k : V.hero === "A" && VN() === "D" ? wb - F * .04 : (wb + wo) * s) + "px";
}
const mix = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t), Math.exp(lerp(Math.log(A[2]), Math.log(B[2]), t))];
const put = (el, [x, y, k]) => { el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`; };
let q = 1, pop = 0, rise = 0, sep = 0, msy = 0;
function render() {
  if (!G) return;
  const sy = lenis.animatedScroll ?? scrollY, nw = narrow();
  msy = nw && !reduce && Math.abs(sy - msy) > .5 ? msy + (sy - msy) * .32 : sy;
  const p = clamp(msy / (G.H * (nw ? .42 : .72))), e = inOut(p), eq = expoInOut(q);
  const b = mix(mix(G.center.b, G.corner.b, eq), G.nav.b, e);
  if (pop) b[2] *= 1 + .05 * pop;
  b[1] += rise;
  sections(sy);
  put(bey, b);
  body.classList.toggle("navmark", p > .96);
  ground();
}
const grounds = $$("[data-ground]").filter(el => el !== body);
let lastGround = "";
function ground() {
  const y = (G ? G.navH : 68) / 2;
  let g = "black";
  for (const el of grounds) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { g = el.dataset.ground; break; } }
  if (g !== lastGround) { body.dataset.ground = g; lastGround = g; }
}
/* ---------- 02 who, 03 trips ---------- */
$$(".acc-h").forEach(btn => btn.addEventListener("click", () => {
  const item = btn.parentElement, was = item.classList.contains("open");
  $$(".acc-i", item.parentElement).forEach(i => { i.classList.remove("open"); $(".acc-h", i).setAttribute("aria-expanded", "false"); });
  if (!was) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
  const fs = item.closest(".faq") && $(".faq-sash .two", item.closest(".faq"));
  if (fs && !was) typeIn(fs.children[1], item.dataset.s, 520);
}));
/* img[data-src] in the schedule strip and the app phone load once their section is a screen and a half away */
const deferIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; $$("img[data-src]", e.target).forEach(i => { i.loading = "eager"; i.src = i.dataset.src; i.removeAttribute("data-src"); }); deferIO.unobserve(e.target); }), { rootMargin: "150% 0px" });
[...new Set($$("img[data-src]").map(i => i.closest("section")))].forEach(sec => deferIO.observe(sec));
/* photos within a screen and a half of the view load first, at high priority; once the page is idle the rest follow in page order, four at a time at low priority (not on data-saver or 2G) */
const warmImg = (i, pr) => { if (!i.offsetParent || i.dataset.warm) return false; i.dataset.warm = "1"; i.fetchPriority = pr; if (i.dataset.src) { i.src = i.dataset.src; i.removeAttribute("data-src"); } i.loading = "eager"; return true; };
const nearIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; warmImg(e.target, "high"); nearIO.unobserve(e.target); }), { rootMargin: "150% 0px" });
addEventListener("DOMContentLoaded", () => $$("img").forEach(i => nearIO.observe(i)));
addEventListener("load", () => {
  if (conn.saveData || /2g/.test(conn.effectiveType || "")) return;
  setTimeout(() => {
    const q = $$("img").filter(i => i.offsetParent && !i.dataset.warm && (i.dataset.src || !i.complete));
    const next = () => { let i; while ((i = q.shift()) && (i.dataset.warm || (i.complete && !i.dataset.src))); if (!i) return; i.addEventListener("load", next, { once: true }); i.addEventListener("error", next, { once: true }); warmImg(i, "low"); };
    for (let k = 0; k < 4; k++) next();
  }, 800);
});
const whoEl = $(".who"), whoCopy = $(".who-copy"), whoImg = $(".who-reel");
/* the reel loads once it is in view and the scroll has settled, and unloads a screen past; phones and slower connections get the 480px cut */
let whoVis = false;
const whoSet = () => { if (whoImg.src) return; whoImg.preload = "auto"; whoImg.src = narrow() || slowNet ? "media/who-reel-480.mp4" : "media/who-reel.mp4"; };
new IntersectionObserver(([e]) => { if (!e.isIntersecting) park(whoImg); }, { rootMargin: "120% 0px" }).observe(whoImg);
new IntersectionObserver(([e]) => { whoVis = e.isIntersecting; if (whoVis && !reduce) whenSettled(() => whoVis, () => { if (parked.has(whoImg)) unpark(whoImg); else { whoSet(); whoImg.play().catch(() => {}); } }); else whoImg.pause(); }, { threshold: .2 }).observe(whoImg);
const tripsEl = $(".trips"), trips = $$(".trip"), ts = $(".ts"), tPhoto = $(".trips-photo");
const TSETS = trips.map(r => JSON.parse(r.dataset.set));
const tripImgs = TSETS.map(set => set.map(d => { const im = document.createElement("img"); im.src = vsrc(d.img, 1400); im.alt = ""; im.loading = "lazy"; tPhoto.insertBefore(im, ts); return im; }));
let tripOn = -1, tripSub = 0, tripT = 0;
/* phones: each row's own photo cycles through its set while it is on screen */
trips.forEach((r, i) => {
  const fig = $(".trip-m", r), ims = [$("img", fig)];
  if (TSETS[i].length < 2 || reduce) return;
  TSETS[i].slice(1).forEach(d => { const im = document.createElement("img"); im.src = vsrc(d.img, 700); im.alt = ""; im.loading = "lazy"; fig.appendChild(im); ims.push(im); });
  ims[0].classList.add("on");
  let k = 0, iv = 0;
  new IntersectionObserver(([e]) => { clearInterval(iv); if (e.isIntersecting && narrow()) iv = setInterval(() => { ims[k].classList.remove("on"); k = (k + 1) % ims.length; ims[k].classList.add("on"); }, 2600); }, { threshold: .4 }).observe(fig);
});
function tripShow(i, j) {
  tripImgs.flat().forEach(im => im.classList.remove("on"));
  tripImgs[i][j].classList.add("on");
  const d = TSETS[i][j], data = { place: d.place, line: d.line, local: d.local };
  if (!ts.firstChild) { slotSash(ts, TSETS.flat()); fillSash(ts, data); } else swapSash(ts, data);
  clearTimeout(tripT);
  if (TSETS[i].length > 1 && !reduce) tripT = setTimeout(() => { if (tripOn === i) tripShow(i, (tripSub = (j + 1) % TSETS[i].length)); }, 2600);
}
function setTrip(i) {
  if (i === tripOn) return;
  tripOn = i; tripSub = 0;
  trips.forEach((r, k) => r.classList.toggle("on", k === i));
  tripShow(i, 0);
}
/* the keywords of the trip in focus light up one by one as its paragraph moves from 82% to 40% of the screen */
const kwRows = trips.map(r => ({ r, p: $("p", r), kws: $$(".kw", r) }));
function kwPaint(H) {
  kwRows.forEach(({ r, p, kws }) => {
    const pr = clamp((H * .9 - p.getBoundingClientRect().top) / (H * .28)), live = narrow() || r.classList.contains("on");
    kws.forEach((k, i) => k.classList.toggle("lit", live && pr >= (i + 1) / (kws.length + 1)));
  });
}
function sections() {
  const H = innerHeight;
  let r = whoEl.getBoundingClientRect();
  if (r.top < H && r.bottom > 0 && !reduce) {
    if (!narrow()) whoCopy.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - H / 2) * .12).toFixed(1)}px, 0)`;
    whoImg.style.setProperty("--s", (1 + .12 * (1 - outCubic(clamp((H - r.top) / H)))).toFixed(4));
  }
  r = tripsEl.getBoundingClientRect();
  if (r.top < H && r.bottom > 0 && !narrow()) {
    let best = 0, bd = Infinity;
    trips.forEach((t, k) => { const b = t.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H / 2); if (d < bd) { bd = d; best = k; } });
    setTrip(best);
  }
  if (r.top < H && r.bottom > 0) kwPaint(H);
  r = concEl.getBoundingClientRect();
  if (r.top < H && r.bottom > 0 && !narrow()) {
    let best = 0, bd = Infinity;
    concRows.forEach((t, k) => { const b = t.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * .55); if (d < bd) { bd = d; best = k; } });
    if (best !== concScroll) { concScroll = best; setConc(best); }
  }
  filmScroll(H);
  network(H);
  appScroll(H);
  r = closeEl.getBoundingClientRect();
  if (r.top < H && r.bottom > 0 && !reduce) closeImg.style.transform = `scale(${(1 + .1 * clamp(1 - (H - r.top) / (H + r.height))).toFixed(4)})`;
}
const closeEl = $(".close"), closeImg = $(".close-img");
if (reduce) whoImg.style.setProperty("--s", "1");
const netEl = $(".net"), netCloud = $(".net-cloud"), SPEED = { 1: 1.15, 2: .66, 3: .32 };
/* 72 photos in a loose album: three depths, small to tiny; phones get a light grid of 12 */
const NETN = 72, NETW = { 1: [9.5, 12.5], 2: [7, 9.2], 3: [5, 6.6] };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
netCloud.innerHTML = Array.from({ length: NETN }, (_, i) => {
  const d = [1, 2, 3][i % 3], col = i % 12, row = (i / 12) | 0, [w0, w1] = NETW[d];
  const x = col * 8.4 + rnd(i, 1) * 5 - 1, y = 7 + (row + rnd(i, 2) * .7 + (col % 2) * .3) / 6 * (100 + SPEED[d] * 100), w = w0 + rnd(i, 3) * (w1 - w0);
  const r = ((rnd(i, 4) - .5) * 5).toFixed(1);
  return `<figure class="net-p frame" data-d="${d}" data-cx="${(x + w / 2).toFixed(1)}" data-cy="${(y + 10).toFixed(1)}" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--w:${w.toFixed(1)}vw;--r:${r}deg"><img src="media/net2/${String(i + 1).padStart(2, "0")}.webp?2" alt="" loading="lazy" decoding="async"></figure>`;
}).join("");
const netPs = $$(".net-p"), netRows = [];
/* phones: three rows of 16 photos drift past on their own, the middle row the other way, so the section never holds the scroll */
function netLayout() {
  if (narrow() === netRows.length > 0) return;
  if (narrow()) {
    for (let k = 0; k < 3; k++) {
      const row = document.createElement("div"); row.className = "net-row"; const fs = netPs.filter((_, i) => i % 3 === k && i < 48);
      fs.forEach(f => row.appendChild(f)); fs.forEach(f => { const c = f.cloneNode(true); c.setAttribute("aria-hidden", "true"); row.appendChild(c); });
      netCloud.appendChild(row); netRows.push(row);
    }
    netPs.slice(48).forEach(f => (f.hidden = true));
  } else {
    netPs.forEach(f => { f.hidden = false; netCloud.appendChild(f); }); netRows.splice(0).forEach(r => r.remove());
  }
}
netLayout();
const NET_V = [.026, .02, .032];
let netOn = false, netT = 0, netLast = 0;
const netDrift = now => {
  if (!netOn || !netRows.length) { netLast = 0; return; }
  netT += netLast ? Math.min(64, now - netLast) : 0; netLast = now;
  netRows.forEach((row, k) => {
    const n = row.children.length / 2, p = row._p || (row._p = row.children[n].offsetLeft - row.children[0].offsetLeft);
    if (!p) return;
    const d = (netT * NET_V[k]) % p;
    row.style.transform = `translate3d(${(k === 1 ? d - p : -d).toFixed(1)}px, 0, 0)`;
  });
  requestAnimationFrame(netDrift);
};
new IntersectionObserver(([e]) => { const on = e.isIntersecting && !reduce && netRows.length > 0; if (on && !netOn) { netOn = true; requestAnimationFrame(netDrift); } else if (!on) netOn = false; }).observe(netEl);
addEventListener("resize", () => netRows.forEach(r => (r._p = 0)));
let pmx = 0, pmy = 0, smx = 0, smy = 0;
addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; pmx = e.clientX / innerWidth - .5; pmy = e.clientY / innerHeight - .5; }, { passive: true });
function network(H) {
  const r = netEl.getBoundingClientRect();
  if (netRows.length) {
    if (r.top > 2 * H || r.bottom < 0) return;
    if (!netRows.eager) { netRows.eager = 1; $$("img", netCloud).forEach(im => (im.loading = "eager")); }
    return;
  }
  if (r.top > H || r.bottom < 0 || narrow() || reduce) return;
  const q = clamp(-r.top / (r.height - H)), p = q - .5, e = 1 - clamp(r.top / H), s = 1 - e * e * (3 - 2 * e);
  smx += (pmx - smx) * .06; smy += (pmy - smy) * .06;
  netPs.forEach(f => {
    const d = +f.dataset.d, z = -(d - 1) * 380 - s * 600 + q * 1000, x = (+f.dataset.cx - 50) / 100 * innerWidth, y = (+f.dataset.cy - 50) / 100 * H;
    f.style.transform = `translate3d(${(smx * 40 / d + x * s * .9).toFixed(1)}px, ${(-q * H * SPEED[d] + y * s * .6).toFixed(1)}px, ${z.toFixed(0)}px)`;
    f.style.opacity = ((d === 3 ? .7 : 1) * clamp(1 - s * 1.4) * clamp((1050 - z) / 450)).toFixed(3);
  });
  netCloud.style.transform = `rotateY(${(smx * 9).toFixed(2)}deg) rotateX(${(-smy * 6).toFixed(2)}deg)`;
}

/* the film: pinned; as you scroll it opens to fill the screen under the nav, holds, then settles back */
const filmPin = $(".film-pin"), filmFrame = $(".film-frame"), filmHead = $(".film-head"), filmMedia = $(".film-media"), filmVsl = $(".film-vsl");
const VSL_AT = 300;
let FR = null, filmHold = false, vslLive = false, vslT = 0;
function vslPreview(on) {
  if (on === vslLive || reduce) return;
  vslLive = on; clearTimeout(vslT);
  if (on) whenSettled(() => vslLive, () => {
    if (!filmVsl.getAttribute("src")) filmVsl.src = "media/vsl.mp4#t=" + VSL_AT;
    filmVsl.play().then(() => { if (vslLive) filmVsl.classList.add("live"); }).catch(() => {});
  });
  else {
    filmVsl.classList.remove("live");
    vslT = setTimeout(() => { filmVsl.pause(); filmVsl.removeAttribute("src"); filmVsl.load(); }, 1100);
  }
}
function measureFilm() {
  const W = innerWidth, H = filmPin.offsetHeight || innerHeight, nw = narrow(), pad = parseFloat(getComputedStyle(root).getPropertyValue("--pad")) || 24, navH = G ? G.navH : 68;
  const top = filmHead.offsetTop + filmHead.offsetHeight + (nw ? 28 : H * .05), bot = nw ? pad + 40 : pad + H * .03;
  let h = H - top - bot, w = Math.min(W - 2 * pad, h * (nw ? .8 : 16 / 9));
  if (nw) h = Math.min(h, w * 1.25);
  FR = { t: top - navH, b: H - top - h, l: pad, r: W - pad - w };
}
function filmScroll(H) {
  if (filmPin.parentElement.hidden) return;
  if (!FR) measureFilm();
  const r = filmPin.parentElement.getBoundingClientRect();
  if (r.top > H || r.bottom < 0) { vslPreview(false); return; }
  const p = clamp(-r.top / (r.height - H));
  const soft = x => (1 - Math.cos(Math.PI * x)) / 2;
  const k = reduce ? 0 : soft(clamp((p - .05) / .33)) * (1 - soft(clamp((p - .66) / .3)));
  const hold = k > .985;
  if (hold !== filmHold) { filmHold = hold; lenis.options.wheelMultiplier = hold ? .5 : .9; lenis.options.touchMultiplier = hold ? .6 : 1; }
  const e = 1 - k;
  filmFrame.style.clipPath = `inset(${(FR.t * e).toFixed(1)}px ${(FR.r * e).toFixed(1)}px ${(FR.b * e).toFixed(1)}px ${(FR.l * e).toFixed(1)}px round ${(4 * e).toFixed(1)}px)`;
  filmFrame.style.setProperty("--fl", (FR.l * e).toFixed(1) + "px");
  filmFrame.style.setProperty("--fb", (FR.b * e).toFixed(1) + "px");
  filmMedia.style.inset = `${(FR.t * e).toFixed(1)}px ${(FR.r * e).toFixed(1)}px ${(FR.b * e).toFixed(1)}px ${(FR.l * e).toFixed(1)}px`;
  filmMedia.style.setProperty("--fs", (1.04 - .04 * k).toFixed(4));
  vslPreview(k > .9);
  filmHead.style.opacity = String(clamp(1 - k * 1.6).toFixed(3));
  filmHead.style.transform = `translate3d(0, ${(-24 * k).toFixed(1)}px, 0)`;
}
addEventListener("resize", () => { FR = null; });
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cp = $(".cursor-play"), cpT = $(".cp-t", cp); let cx = -200, cy = -200, tx = -200, ty = -200, cRaf = 0;
  const step = () => {
    cx += (tx - cx) * .2; cy += (ty - cy) * .2;
    cp.style.setProperty("--cx", cx.toFixed(1) + "px"); cp.style.setProperty("--cy", cy.toFixed(1) + "px");
    cRaf = Math.abs(tx - cx) + Math.abs(ty - cy) > .3 ? requestAnimationFrame(step) : 0;
  };
  const show = on => {
    cp.classList.toggle("on", on);
    if (on) typeIn(cpT, "Play", 520, 120);
  };
  const move = e => { tx = e.clientX; ty = e.clientY; if (!cRaf) cRaf = requestAnimationFrame(step); };
  filmFrame.addEventListener("pointerenter", e => { cx = tx = e.clientX; cy = ty = e.clientY; step(); show(true); });
  filmFrame.addEventListener("pointermove", move);
  filmFrame.addEventListener("pointerleave", () => show(false));
  filmFrame.addEventListener("click", () => show(false));
}

function loop(t) { lenis.raf(t); render(); requestAnimationFrame(loop); }

/* ---------- intros ---------- */
const intro = $(".intro"), media = $(".hero-media"), hero = $(".hero");
let introOn = false, tok = 0;
const alive = t => t === tok && introOn;
const tween = (ms, fn, t) => new Promise(res => { const t0 = performance.now(); const f = now => { if (!alive(t)) return res(false); const k = ms ? clamp((now - t0) / ms) : 1; fn(k); if (k < 1) requestAnimationFrame(f); else res(true); }; requestAnimationFrame(f); });
const wait = (ms, t) => new Promise(res => setTimeout(() => res(alive(t)), ms));
const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; intro.appendChild(d); return d; };
const openFilm = (k, cy = G.H / 2) => { const e = 1 - expoInOut(k); media.style.clipPath = `inset(${(cy * e).toFixed(1)}px 0 ${((G.H - cy) * e).toFixed(1)}px 0)`; };

function show() {
  root.classList.add("shown");
  setTimeout(() => hero.classList.add("drawn"), reduce ? 0 : 650);
}
function endIntro() {
  if (!introOn) return;
  introOn = false; tok++;
  q = 1; pop = 0; rise = 0; sep = 0;
  markEl.style.opacity = ""; markEl.style.clipPath = ""; media.style.clipPath = "";
  intro.style.transition = "opacity .4s"; intro.style.opacity = "0";
  setTimeout(() => { if (!introOn) { intro.innerHTML = ""; intro.style.opacity = ""; intro.style.transition = ""; } }, 450);
  show(); lenis.start();
  try { sessionStorage.setItem("beyond-intro", "1"); } catch (e) {}
}
const skip = () => { if (introOn) endIntro(); };
["pointerdown", "keydown", "wheel", "touchstart"].forEach(ev => addEventListener(ev, skip, { passive: true }));

function startIntro() {
  tok++; const t = tok; introOn = true;
  root.classList.remove("no-intro", "shown"); hero.classList.remove("drawn");
  intro.innerHTML = ""; intro.style.opacity = "";
  lenis.scrollTo(0, { immediate: true, force: true }); lenis.stop();
  q = 0; pop = 0; rise = 0; sep = 0; media.style.clipPath = "inset(50% 0 50% 0)"; markEl.style.opacity = "0";
  ({ A: introA, B: introB, C: introC })[VI()](t).then(ok => { if (ok !== false && alive(t)) endIntro(); });
}

/* A: itinerary sashes fold into one line, the word rises out of it, the line opens */
const ROWS = [
  ["Hokkaido", "10 to 16 Jan", "Beyond."], ["Cape Town", "17 to 23 Jan", "Beyond."], ["Rio de Janeiro", "5 to 12 Feb", "Beyond."],
  ["Paris", "4 to 10 Mar", "Beyond."], ["Maldives", "20 to 26 Mar", "Beyond."], ["Cannes", "16 to 23 May", "Beyond."], ["Ibiza", "8 to 14 Jul", "Beyond."]
];
async function introA(t) {
  const { W, H } = G, rw = narrow() ? W * .9 : Math.min(W * .44, 640), seamY = G.y0 + G.base * G.c;
  const rows = ROWS.map(([place, line, local], i) => {
    const r = el("row");
    r.innerHTML = `<div class="sx" style="width:${rw}px"><span class="w fade">Beyond.</span><span class="cd" data-l="BEY"></span><span class="two fade"><span>${esc(place)}</span><span>${esc(line)}</span></span><span class="cd" data-l="OND"></span>${local ? `<span class="w fade">${esc(local)}</span>` : ""}</div><span class="tr"></span>`;
    /* spread over the whole screen: rows from top to bottom, staggered either side of center */
    const sp = (W - rw) / 2 - W * .05;
    return { r, tr: r.querySelector(".tr"), y: H * (.1 + i * (.8 / (ROWS.length - 1))), x1: narrow() ? (W - rw) / 2 : (W - rw) / 2 + sp * ((((i * 3) % 7) / 6) * 2 - 1), start: i * 60 };
  });
  watchCodes(intro);
  const c0 = $(".cd", rows[0].r), off = c0.getBoundingClientRect().top + c0.offsetHeight / 2 - rows[0].r.getBoundingClientRect().top;
  const t0 = performance.now();
  await tween(60 * 6 + 650, () => {
    const now = performance.now() - t0;
    rows.forEach(o => {
      const pr = clamp((now - o.start) / 650), e = outCubic(pr);
      const x = W + (o.x1 - W) * e, n = pr > 0 ? Math.round((1 - e) * 22) : 0;
      o.tr.textContent = "B".repeat(n);
      o.r.style.transform = `translate3d(${x}px, ${o.y - off}px, 0)`;
    });
  }, t);
  if (!(await wait(60, t))) return false;
  $$(".fade", intro).forEach(f => (f.style.opacity = "0"));
  if (!(await wait(200, t))) return false;
  const cx = (W - rw) / 2, fs = G.F * G.c, lineY = seamY + G.desc * G.c + Math.max(6, fs * .06);
  const segs = rows.map(o => {
    const dx = cx - o.x1, list = [];
    $$(".cd svg", o.r).forEach(svg => {
      svg.style.overflow = "visible"; const sl = svg.getBoundingClientRect().left + dx;
      $$("rect", svg).forEach(r => { const x = +r.getAttribute("x"), w = +r.getAttribute("width"); list.push({ r, sl, x, w, a: sl + x, b: sl + x + w }); });
    });
    return list.sort((p, q) => p.a - q.a);
  });
  let L = Infinity, R = -Infinity;
  segs.flat().forEach(g => { L = Math.min(L, g.a); R = Math.max(R, g.b); });
  const sh = W / 2 - (L + R) / 2; L += sh; R += sh;
  segs.flat().forEach(g => { g.a += sh; g.b += sh; g.sl += sh; });
  segs.forEach(list => list.forEach((g, j) => {
    g.ta = j ? (list[j - 1].b + g.a) / 2 : L;
    g.tb = j < list.length - 1 ? (g.b + list[j + 1].a) / 2 : R;
  }));
  await tween(560, k => {
    const e = inOut(k), m = inOut(clamp((k - .4) / .6));
    rows.forEach(o => { o.r.style.transform = `translate3d(${lerp(o.x1, cx + sh, e)}px, ${lerp(o.y, lineY, e) - off}px, 0)`; });
    segs.forEach(list => list.forEach(g => { const a = lerp(g.a, g.ta, m), bb = lerp(g.b, g.tb, m); g.r.setAttribute("x", (a - g.sl).toFixed(2)); g.r.setAttribute("width", (bb - a).toFixed(2)); }));
  }, t);
  const rb = segs[0][0].r.getBoundingClientRect(), top = rb.top, hs = Math.max(1.5, rb.height / 2), cy = top + rb.height / 2;
  const slit = (l, r) => { media.style.clipPath = `inset(${(cy - hs).toFixed(1)}px ${(W - r).toFixed(1)}px ${(H - cy - hs).toFixed(1)}px ${l.toFixed(1)}px)`; };
  slit(L, R);
  rows.forEach(o => { o.r.style.transition = "opacity .35s"; o.r.style.opacity = "0"; });
  if (!(await wait(200, t))) return false;
  rise = G.hb * G.c * 1.1; markEl.style.clipPath = `inset(0 0 ${H - top}px 0)`;
  render(); markEl.style.opacity = "1";
  await tween(760, k => { rise = (1 - outCubic(k)) * G.hb * G.c * 1.1; }, t);
  if (!(await wait(220, t))) return false;
  tween(420, k => { markEl.style.clipPath = k < 1 ? `inset(0 0 ${H - top - fs * .35 * outCubic(k)}px 0)` : ""; }, t);
  await tween(480, k => { const e = inOut(k); slit(L * (1 - e), R + (W - R) * e); }, t);
  return split(t, null, cy, hs);
}
const openSlit = (k, cy, hs) => { const e = 1 - expoInOut(k), H = G.H; media.style.clipPath = `inset(${Math.min(cy * e, cy - hs).toFixed(1)}px 0 ${Math.min((H - cy) * e, H - cy - hs).toFixed(1)}px 0)`; };
async function split(t, seam, seamY, hs = 0) {
  return tween(1250, k => {
    q = k; if (hs) openSlit(k, seamY, hs); else openFilm(k, seamY);
    if (seam) { const w = lerp(seam.offsetWidth, G.W, expoInOut(k)); seam.style.width = w + "px"; seam.style.transform = `translate3d(${(G.W - w) / 2}px, ${seamY - (seam._dy || 0)}px, 0)`; seam.style.opacity = String(1 - k); }
  }, t);
}

/* B: Beyond. spelled in the mark's Morse, one upright column per letter, each decoding to its letter */
async function introB(t) {
  const { W, x0, y0, c, F } = G, fs = F * c, baseY = y0 + G.base * c, ww = (G.wb + G.wo) * c;
  const word = el("tele", [..."Beyond."].map(ch => `<span style="display:inline-block;transform:translateY(150%)">${ch}</span>`).join(""));
  Object.assign(word.style, { font: `500 ${fs}px/.74 var(--serif)`, letterSpacing: "-.02em", paddingTop: ".06em", transform: `translate3d(${x0}px, ${y0}px, 0)`, clipPath: `inset(-60% -20% ${(G.hb - G.base) * c - fs * .3}px -20%)`, whiteSpace: "pre" });
  const letters = [...word.children];
  const cols = letters.map(sp => {
    const r = sp.getBoundingClientRect(), g = columnSVG(sp.textContent, fs);
    const d = el("tele", `<svg class="mc" width="${g.W}" height="${g.H}" viewBox="0 0 ${g.W} ${g.H}" fill="currentColor" aria-hidden="true">${g.svg}</svg>`);
    d.style.transform = `translate3d(${r.left + r.width / 2 - g.W / 2}px, ${baseY - .334 * fs - g.mid}px, 0)`;
    return d;
  });
  for (const d of cols) { type(d, 70); if (!(await wait(150, t))) return false; }
  if (!(await wait(650, t))) return false;
  for (let i = 0; i < letters.length; i++) {
    cols[i].style.transition = "opacity .35s, transform .55s cubic-bezier(.22,1,.36,1)"; cols[i].style.opacity = "0";
    cols[i].style.transform += " translateY(-12px)";
    letters[i].style.transition = "transform .7s cubic-bezier(.22,1,.36,1)"; letters[i].style.transform = "none";
    if (!(await wait(85, t))) return false;
  }
  if (!(await wait(800, t))) return false;
  markEl.style.opacity = "1"; word.style.opacity = "0";
  return split(t, null, baseY);
}

/* C: the font shuffle lands on Reckless, a line cuts through and rises into the nav */
const FORMS = [
  ["Pinyon Script", 400, "normal"], ["Syncopate", 700, "normal"], ["Bodoni Moda", 900, "italic"], ["Inter Tight", 200, "normal"],
  ["UnifrakturMaguntia", 400, "normal"], ["Big Shoulders Display", 800, "normal"], ["Italiana", 400, "normal"], ["Instrument Serif", 400, "italic"]
];
async function introC(t) {
  const { W, x0, y0, hb, c, F } = G, fs = F * c, ww = (G.wb + G.wo) * c, baseY = y0 + G.base * c, gapY = baseY + (G.desc - G.asc) * c / 2, part = ((G.desc + G.asc) * c) / 2 + fs * .07;
  await Promise.race([Promise.all(FORMS.map(([f, w, s]) => document.fonts.load(`${s} ${w} 64px "${f}"`).catch(() => {}))), new Promise(r => setTimeout(r, 1200))]);
  if (!alive(t)) return false;
  const sh = el("shuf", "Beyond.", "span");
  const size = ([f, w, s]) => { sh.style.font = `${s} ${w} 100px "${f}"`; return 100 * ww / sh.offsetWidth; };
  const sizes = FORMS.map(size);
  const seq = [...FORMS.keys(), ...FORMS.keys(), ...FORMS.keys()];
  const durs = seq.map((_, i) => (i < seq.length - 3 ? 72 : [150, 230, 330][i - (seq.length - 3)]));
  for (let i = 0; i < seq.length; i++) {
    const [f, w, s] = FORMS[seq[i]];
    sh.style.transition = "none"; sh.style.font = `${s} ${w} ${sizes[seq[i]]}px/1 "${f}"`; sh.style.transform = "translate(-50%, -50%) scale(1.05)";
    void sh.offsetWidth;
    sh.style.transition = `transform ${durs[i]}ms cubic-bezier(.22,1,.36,1)`; sh.style.transform = "translate(-50%, -50%) scale(1)";
    if (!(await wait(durs[i], t))) return false;
  }
  sh.remove(); markEl.style.opacity = "1"; pop = 1;
  await tween(420, k => { pop = 1 - outCubic(k); }, t);
  await tween(650, k => { sep = part * inOut(k); }, t);
  const H = G.H, hs = 1.5;
  const slit = (w, top, bot) => { const x = ((W - w) / 2).toFixed(1); media.style.clipPath = `inset(${top.toFixed(1)}px ${x}px ${(H - bot).toFixed(1)}px ${x}px)`; };
  await tween(480, k => slit(W * inOut(k), gapY - hs, gapY + hs), t);
  if (!(await wait(120, t))) return false;
  return tween(1300, k => {
    q = k; sep = part * (1 - inOut(k));
    const r = 1 - expoInOut(k);
    slit(W, Math.min(gapY * r, gapY - hs), Math.max(gapY + (H - gapY) * (1 - r), gapY + hs));
  }, t);
}

/* ---------- 04 where we have been: compact tiles, an immersive viewer ---------- */
const im = (k, n, dir = "trips") => Array.from({ length: n }, (_, i) => `media/${dir === "past" ? `past-${k}` : `trips/${k}`}-${i + 1}.jpg`);
const TRIPS = [
  { k: "egypt", t: "Egypt", w: "October 2026", tags: ["Red Sea yacht", "Luxor", "Villa facing the pyramids"], p: "A yacht on the Red Sea, the temple at Luxor with no one else in it, then a villa facing the pyramids of Giza.", imgs: ["media/trips/egypt-D01.jpg", "media/trips/egypt-D02.jpg", "media/trips/egypt-D03.jpg", "media/trips/egypt-D04.mp4", "media/trips/egypt-D05.jpg", "media/trips/egypt-D06.jpg", "media/trips/egypt-D07.mp4", "media/trips/egypt-D08.jpg", "media/trips/egypt-D09.mp4", "media/trips/egypt-D10.jpg", "media/trips/egypt-L05.jpg"] },
  { k: "cannes", t: "Cannes Film Festival", w: "May 2026", tags: ["24 people", "7 nights", "Villa with three pools", "500+ at our party"], p: "A week in a villa above the bay during the festival, a yacht on the water, and our first party in Cannes for more than 500 people.", imgs: ["media/trips/cannes-D01.mp4", "media/trips/cannes-D02.jpg", "media/trips/cannes-D03.jpg", "media/trips/cannes-D04.jpg", "media/trips/cannes-D05.jpg", "media/trips/cannes-D06.jpg", "media/trips/cannes-D07.jpg", "media/trips/cannes-D08.jpg", "media/trips/cannes-D09.jpg", "media/trips/cannes-L11.jpg"] },
  { k: "croatia", t: "Croatia", w: "September 2026", tags: ["20 members", "12-bedroom superyacht", "Vis"], p: "Twenty members on a 12-bedroom superyacht, island to island down the coast to Vis.", imgs: ["media/trips/croatia-0.jpg", "media/trips/croatia-1.jpg", "media/trips/croatia-D01.jpg", "media/trips/croatia-D02.jpg", "media/trips/croatia-D03.jpg", "media/trips/croatia-D04.jpg", "media/trips/croatia-D05.jpg", "media/trips/croatia-D06.jpg", "media/trips/croatia-D07.jpg"] },
  { k: "botswana", t: "Safari week", w: "September 2026", tags: ["South Africa", "Botswana", "Helicopter paintball"], p: "A refuge with lions in South Africa, paintball from helicopters, then across the border for a safari in Botswana.", imgs: ["media/trips/botswana-D01.jpg", "media/trips/botswana-D02.jpg", "media/trips/botswana-D03.jpg", "media/trips/botswana-D04.mp4", "media/trips/botswana-D05.jpg", "media/trips/botswana-D06.mp4", "media/trips/botswana-D07.jpg", "media/trips/botswana-D08.mp4", "media/trips/botswana-D09.jpg", "media/trips/botswana-D10.mp4", "media/trips/botswana-D11.jpg", "media/trips/botswana-D12.mp4"] },
  { k: "ibiza", t: "Ibiza", w: "August 2026", tags: ["A month on the island", "Two villas", "Jet to Saint-Tropez"], p: "Two villas side by side for a month, boat days, then the jet to Saint-Tropez.", imgs: ["media/trips/ibiza-D01.jpg", "media/trips/ibiza-D02.jpg", "media/trips/ibiza-D03.jpg", "media/trips/ibiza-D04.mp4", "media/trips/ibiza-D05.jpg", "media/trips/ibiza-D06.jpg", "media/trips/ibiza-D07.jpg", "media/trips/ibiza-D08.mp4", "media/trips/ibiza-D09.jpg", "media/trips/ibiza-D10.jpg", "media/trips/ibiza-D11.jpg", "media/trips/ibiza-D12.mp4", "media/trips/ibiza-D13.jpg"] },
  { k: "sttropez", t: "Saint-Tropez", w: "Summer 2026", tags: ["Villa", "Yacht", "Beach clubs"], p: "Straight from Ibiza by jet. Days on the water, nights in the old port.", imgs: ["media/trips/sttropez-D01.jpg", "media/trips/sttropez-D02.jpg", "media/trips/sttropez-D03.jpg", "media/trips/sttropez-D04.jpg", "media/trips/sttropez-D05.jpg", "media/trips/sttropez-D06.mp4", "media/trips/sttropez-D07.jpg", "media/trips/sttropez-D08.jpg", "media/trips/sttropez-D09.jpg", "media/trips/sttropez-D10.jpg"] },
  { k: "monaco", t: "Monaco Grand Prix", w: "June 2026", tags: ["28 people", "Villa on Cap Martin", "72 m yacht", "1,100 at our party"], p: "A villa on Cap Martin and a 72 m yacht for the race. One day the circuit was ours, in F3 cars. 1,100 people came to our party.", imgs: ["media/trips/monaco-D01.jpg", "media/trips/monaco-D02.jpg", "media/trips/monaco-D03.jpg", "media/trips/monaco-D04.jpg", "media/trips/monaco-D05.jpg", "media/trips/monaco-D06.jpg", "media/trips/monaco-D07.jpg", "media/trips/monaco-D08.mp4", "media/trips/monaco-D09.jpg", "media/trips/monaco-D10.jpg", "media/trips/monaco-D11.jpg", "media/trips/monaco-D12.jpg", "media/trips/monaco-D13.jpg"] },
  { k: "morocco", t: "Morocco", w: "May 2026", tags: ["16 members", "A private palace", "4 days, 5 parties"], p: "Sixteen members in a palace we had to ourselves. Four days, five parties and a DJ set from a hot air balloon.", imgs: ["media/trips/morocco-D01.jpg", "media/trips/morocco-D06.mp4", "media/trips/morocco-D03.jpg", "media/trips/morocco-D04.mp4", "media/trips/morocco-D05.mp4", "media/trips/morocco-D07.jpg", "media/trips/morocco-D08.mp4", "media/trips/morocco-D09.mp4"] },
  { k: "iceland", t: "Iceland", w: "October 2026", tags: ["Helicopter", "Snowmobiles on the glacier", "Land Rover Defenders"], p: "Defenders through the rivers, snowmobiles on the glacier and a helicopter into the highlands.", imgs: ["media/trips/iceland-D06.mp4", "media/trips/iceland-D01.jpg", "media/trips/iceland-D03.jpg", "media/trips/iceland-D04.mp4", "media/trips/iceland-D05.jpg", "media/trips/iceland-D02.mp4", "media/trips/iceland-D07.jpg", "media/trips/iceland-D08.mp4", "media/trips/iceland-D09.jpg", "media/trips/iceland-D10.mp4"] },
  { k: "raja", t: "Raja Ampat", w: "2026", tags: ["Indonesia", "Private sailing boat", "7 days"], p: "A week on a private sailing boat between the islands, swimming off the deck every morning.", imgs: ["media/trips/raja-D06.mp4", "media/trips/raja-D02.mp4", "media/trips/raja-D03.jpg", "media/trips/raja-D04.jpg", "media/trips/raja-D05.jpg", "media/trips/raja-D07.jpg", "media/trips/raja-L16.jpg"] },
  { k: "coachella", t: "Coachella", w: "April 2026", tags: ["31 members", "Villa in the valley", "Private jet", "Tour bus through LA"], p: "Thirty-one members in a villa in the Coachella Valley. In by private jet, then a tour bus through LA.", imgs: ["media/trips/coachella-D01.jpg", "media/trips/coachella-D02.jpg", "media/trips/coachella-D03.jpg", "media/trips/coachella-D04.jpg", "media/trips/coachella-D05.jpg", "media/trips/coachella-D06.mp4", "media/trips/coachella-D07.jpg", "media/trips/coachella-D08.jpg", "media/trips/coachella-D09.mp4", "media/trips/coachella-D10.jpg"] },
  { k: "alps26", t: "Courchevel", w: "March 2026", tags: ["19 members", "Chalet", "Skiing from 3,400 m", "Jet to Paris"], p: "Nineteen members in a chalet, lunch at Bagatelle, skiing from 3,400 m, then the jet to Paris.", imgs: ["media/trips/alps26-D01.jpg", "media/trips/alps26-D02.jpg", "media/trips/alps26-D03.jpg", "media/trips/alps26-D04.mp4", "media/trips/alps26-D05.jpg", "media/trips/alps26-D06.jpg", "media/trips/alps26-D07.jpg", "media/trips/alps26-D08.jpg", "media/trips/alps26-D09.jpg", "media/trips/alps26-D10.mp4", "media/trips/alps26-D11.jpg", "media/trips/alps26-D12.jpg", "media/trips/alps26-L20.jpg", "media/trips/alps26-L22.jpg", "media/trips/alps26-L25.jpg"] },
  { k: "kenya", t: "Kenya", w: "February 2026", tags: ["Safari"], p: "Game drives from the roof of the truck, with the whole group up top.", imgs: ["media/trips/kenya-L27.jpg", "media/trips/kenya-D01.mp4", "media/trips/kenya-D02.jpg", "media/trips/kenya-D03.jpg", "media/trips/kenya-D04.mp4", "media/trips/kenya-D05.jpg", "media/trips/kenya-D06.jpg", "media/trips/kenya-D07.jpg", "media/trips/kenya-D08.jpg", "media/trips/kenya-D09.mp4", "media/trips/kenya-D10.jpg", "media/trips/kenya-D11.jpg"] },
  { k: "capetown", t: "Cape Town 1", w: "January 2026", tags: ["18 members", "Three villas", "Private safari at Kruger"], p: "Eighteen members across three villas in Cape Town, then a safari at Kruger we had to ourselves.", imgs: ["media/trips/capetown-D01.jpg", "media/trips/capetown-D02.jpg", "media/trips/capetown-D03.jpg", "media/trips/capetown-D04.jpg", "media/trips/capetown-D05.jpg", "media/trips/capetown-D06.jpg", "media/trips/capetown-D07.jpg", "media/trips/capetown-D08.jpg", "media/trips/capetown-D09.jpg", "media/trips/capetown-D10.jpg"] },
  { k: "kruger", t: "Kruger", w: "January 2026", tags: ["Bush plane", "Helicopter", "Game drives"], p: "A bush plane into the reserve, game drives at dawn and a helicopter over the plains.", imgs: ["media/trips/kruger-D01.mp4", "media/trips/kruger-D02.jpg", "media/trips/kruger-D03.mp4", "media/trips/kruger-D04.jpg", "media/trips/kruger-D05.jpg", "media/trips/kruger-D06.mp4", "media/trips/kruger-D07.jpg", "media/trips/kruger-D08.jpg", "media/trips/kruger-D09.mp4", "media/trips/kruger-D10.jpg", "media/trips/kruger-D11.jpg", "media/trips/kruger-D12.mp4", "media/trips/kruger-D13.jpg"] },
  { k: "como", t: "Lake Como", w: "December 2025", tags: ["Villa", "Boats on the lake"], p: "Wooden boats on the lake and long dinners in the villa.", imgs: ["media/trips/como-D01.jpg", "media/trips/como-D02.jpg", "media/trips/como-D03.jpg", "media/trips/como-D04.jpg", "media/trips/como-D05.mp4", "media/trips/como-D06.jpg", "media/trips/como-D07.jpg", "media/trips/como-L35.jpg", "media/trips/como-L33.jpg", "media/trips/como-L34.jpg", "media/trips/como-L29.jpg", "media/trips/como-L32.jpg"] },
  { k: "alps25", t: "French Alps", w: "December 2025", tags: ["Ski trip", "Chalet"], p: "Our first ski trip, by helicopter into the snow.", imgs: ["media/trips/alps25-D01.jpg", "media/trips/alps25-D02.jpg", "media/trips/alps25-D03.jpg", "media/trips/alps25-D04.jpg", "media/trips/alps25-D05.jpg", "media/trips/alps25-D06.jpg", "media/trips/alps25-D07.jpg", "media/trips/alps25-D08.jpg", "media/trips/alps25-D09.jpg"] },
  { k: "maldives", t: "Maldives", w: "2025 and 2026", tags: ["Yacht", "Jet skis", "Sandbanks"], p: "A yacht anchored off the sandbanks, jet skis in the lagoon, and the water at its clearest.", imgs: ["media/trips/maldives-D01.jpg", "media/trips/maldives-D02.jpg", "media/trips/maldives-D03.mp4", "media/trips/maldives-D04.jpg", "media/trips/maldives-D05.mp4", "media/trips/maldives-D06.jpg", "media/trips/maldives-D07.mp4", "media/trips/maldives-D08.jpg", "media/trips/maldives-D09.mp4", "media/trips/maldives-D10.jpg", "media/trips/maldives-D11.mp4", "media/trips/maldives-D12.jpg", "media/trip-yacht.jpg"] },
  { k: "mykonos", t: "Mykonos", w: "June 2025", tags: ["Villa", "Superyacht"], p: "A villa above the sea, a superyacht off the coast and nights in town.", imgs: ["media/trips/mykonos-D01.jpg", "media/trips/mykonos-D02.jpg", "media/trips/mykonos-D03.jpg", "media/trips/mykonos-D04.jpg", "media/trips/mykonos-D05.jpg", "media/trips/mykonos-D06.jpg", "media/trips/mykonos-D07.jpg", "media/trips/mykonos-D08.jpg"] },
  { k: "ibiza25", t: "Ibiza", w: "June 2025", tags: ["Villa", "Yacht"], p: "A villa on the cliffs with an infinity pool, a yacht off the coast and long dinners.", imgs: ["media/trips/ibiza25-D01.jpg", "media/trips/ibiza25-D02.jpg", "media/trips/ibiza25-D03.jpg", "media/trips/ibiza25-D04.jpg", "media/trips/ibiza25-D05.jpg", "media/trips/ibiza25-D06.jpg", "media/trips/ibiza25-D07.jpg", "media/trips/ibiza25-D08.jpg", "media/trips/ibiza25-D09.jpg", "media/trips/ibiza25-D10.jpg"] },
  { k: "capetown25", t: "Cape Town 2", w: "February 2025", tags: ["Villa", "Table Mountain"], p: "Our first Cape Town trip, in a villa under Table Mountain.", imgs: ["media/trips/capetown25-D01.jpg", "media/trips/capetown25-D02.jpg", "media/trips/capetown25-D03.mp4", "media/trips/capetown25-D04.jpg", "media/trips/capetown25-D05.jpg", "media/trips/capetown25-D06.mp4", "media/trips/capetown25-D07.jpg", "media/trips/capetown25-D08.jpg", "media/trips/capetown25-D09.mp4", "media/trips/capetown25-D10.jpg"] },
  { k: "bali", t: "Bali", w: "July 2024", tags: ["Villa", "Catamaran", "Helicopter"], p: "A villa above the beach, a swim under the waterfall, a sail at sunset and a helicopter along the coast.", imgs: ["media/trips/bali-P1.jpg", "media/trips/bali-D02.jpg", "media/trips/bali-D03.jpg", "media/trips/bali-D04.jpg", "media/trips/bali-D06.jpg", "media/trips/bali-D07.jpg", "media/trips/bali-D08.jpg", "media/trips/bali-D09.jpg", "media/trips/bali-D10.jpg"] }
];
const TILE_N = 8, tilesEl = $(".tiles"), tilesMore = $(".tiles-more");
const preloaded = new Set();
const preload = src => { if (preloaded.has(src)) return; preloaded.add(src); const i = new Image(); i.decoding = "async"; i.src = src; };
tilesEl.innerHTML = TRIPS.map((d, i) => `<button class="tile${i >= TILE_N ? " more" : ""}" type="button" data-i="${i}" aria-haspopup="dialog"><span class="tile-img frame"><img src="${vsrc(`media/trips/${d.k}-t.jpg`, "t")}?v=3" alt="" loading="lazy" decoding="async"><span class="tile-x" aria-hidden="true"><span class="tile-c">${String(d.imgs.length).padStart(2, "0")}</span><i></i></span></span><span class="tile-t"><span class="tile-h">${esc(d.t)}</span><span class="tile-w">${esc(d.w)}</span></span></button>`).join("");
const setMore = open => { tilesEl.classList.toggle("all", open); tilesMore.setAttribute("aria-expanded", String(open)); tilesMore.textContent = open ? "Show fewer" : `See all ${TRIPS.length} trips`; };
setMore(false);
tilesMore.addEventListener("click", () => { const open = !tilesEl.classList.contains("all"); setMore(open); if (!open) lenis.scrollTo("#past", { duration: 1 }); });
const cardIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); cardIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$(".tile").forEach((c, i) => { c.style.transitionDelay = (i % 4) * 70 + "ms"; reduce ? c.classList.add("in") : cardIO.observe(c); });
/* hover flips through the trip's photos, so you can tell there is more inside */
$$(".tile").forEach(c => {
  const box = $(".tile-img", c), d = TRIPS[+c.dataset.i]; let tm = 0, j = 0;
  const step = () => {
    j = (j + 1) % d.imgs.length;
    const n = document.createElement("img"); n.className = "tile-f"; n.alt = ""; n.dataset.src = d.imgs[j]; n.src = vsrc(d.imgs[j], 700); preload(vsrc(d.imgs[(j + 1) % d.imgs.length], 700));
    const on = () => { n.classList.add("on"); $$(".tile-f", box).filter(x => x !== n).forEach(x => setTimeout(() => x.remove(), 500)); };
    box.insertBefore(n, $(".tile-x", box)); n.decode ? n.decode().then(on, on) : (n.onload = on);
    tm = setTimeout(step, 900);
  };
  c.addEventListener("pointerenter", e => { preload(vsrc(d.imgs[0], 1400)); if (e.pointerType !== "mouse" || reduce) return; j = 0; preload(vsrc(d.imgs[1 % d.imgs.length], 700)); tm = setTimeout(step, 250); });
  c.addEventListener("focus", () => preload(vsrc(d.imgs[0], 1400)));
  c.addEventListener("pointerleave", () => { clearTimeout(tm); $$(".tile-f", box).forEach(x => { x.classList.remove("on"); setTimeout(() => x.remove(), 500); }); });
});

/* the viewer opens from the tile: full screen, one photo at a time */
const tv = $(".tv"), tvStage = $(".tv-stage"), tvThumbs = $(".tv-thumbs");
let tvI = -1, tvJ = 0, tvFrom = null, tvX = null;
/* each trip opens as a reel of whole photos: c frosted (option A, the default), a spotlight (option B); ?tv=a|b|c also shows the three-way switch */
const TVQ = (new URLSearchParams(location.search).get("tv") || "").toLowerCase();
let tvMode = "c";
if (["a", "b", "c"].includes(TVQ)) { tvMode = TVQ; $(".tv-modes").hidden = false; }
tv.dataset.m = tvMode;
let tvT = 0, tvDrag = null, tvNoClick = false;
const tvSlides = () => $$(".tv-s", tvStage);
function tvReel() {
  const d = TRIPS[tvI];
  tvStage.innerHTML = `<div class="tv-reel">${d.imgs.map((src, k) => `<figure class="tv-s" data-k="${k}">${isVid(src)
    ? `<video muted playsinline preload="metadata" poster="${vsrc(src, 1400)}" data-src="${src}" aria-label="${esc(d.t)}, video ${k + 1} of ${d.imgs.length}"></video>`
    : `<img src="${vsrc(src, 700)}" data-hi="${vsrc(src, 1400)}" alt="${esc(d.t)}, photo ${k + 1} of ${d.imgs.length}" decoding="async">`}</figure>`).join("")}</div>`;
  tvSlides().forEach(s => {
    const m = $("img, video", s), fit = () => { const w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight; if (w && h && s.dataset.ar != w / h) { s.dataset.ar = w / h; s.style.aspectRatio = `${w} / ${h}`; tvLay(tvJ, false); } };
    if (m.tagName === "IMG") { m.complete ? fit() : m.addEventListener("load", fit, { once: true }); }
    else { m.addEventListener("loadedmetadata", fit, { once: true }); m.addEventListener("ended", () => { if (!tv.hidden && tvSlides()[tvJ] === s) tvPaint(tvJ + 1, 1); }); }
  });
}
function tvLay(pos, anim = true) {
  const reel = $(".tv-reel", tvStage); if (!reel) return;
  const ss = tvSlides(), n = ss.length, H = reel.clientHeight, m = tv.dataset.m, G = H * (m === "a" ? (narrow() ? .035 : .05) : m === "c" ? .025 : 0);
  const w = ss.map(s => H * (+s.dataset.ar || .75)), p = [0];
  for (let k = 1; k < n; k++) p[k] = p[k - 1] + w[k - 1] / 2 + G + w[k] / 2;
  const f = Math.max(0, Math.min(n - 2, Math.floor(pos))), P = n < 2 ? 0 : p[f] + (p[f + 1] - p[f]) * (pos - f), CX = innerWidth / 2, W = H * .75;
  reel.classList.toggle("drag", !anim);
  ss.forEach((s, k) => {
    const o = k - pos, ao = Math.abs(o), a = Math.min(ao, 1), sg = Math.sign(o);
    let tr, fl, op = 1;
    if (m === "b") {
      const x = ao < 1 ? o * W * .6 : sg * (W * .6 + (ao - 1) * W * .26);
      tr = `translate3d(${(CX - w[k] / 2 + x).toFixed(1)}px, 0, ${(-a * 240 - Math.max(0, ao - 1) * 70).toFixed(0)}px) rotateY(${(sg * a * 40).toFixed(1)}deg)`;
      fl = `brightness(${(1 - a * .5).toFixed(3)}) blur(${(Math.min(ao, 3) * 2.2).toFixed(1)}px)`;
      op = ao > 4.5 ? 0 : 1;
    } else {
      tr = `translate3d(${(CX + p[k] - P - w[k] / 2).toFixed(1)}px, 0, 0) scale(${m === "a" ? (1 - a * (narrow() ? .08 : .12)).toFixed(3) : 1})`;
      fl = m === "a" ? `brightness(${(1 - a * .62).toFixed(3)}) grayscale(${(a * .8).toFixed(2)})` : `blur(${(a * 16).toFixed(1)}px) brightness(${(1 - a * .2).toFixed(3)})`;
      if (m === "c") op = 1 - a * .4;
    }
    s.style.transform = tr; s.style.filter = fl; s.style.opacity = op; s.style.zIndex = 100 - Math.round(ao * 10);
  });
}
function tvAuto(ms) {
  clearTimeout(tvT);
  if (!tvMode || tv.hidden || reduce) return;
  const s = tvSlides()[tvJ]; if (s && $("video", s)) return;
  tvT = setTimeout(() => { if (!tvDrag) tvPaint(tvJ + 1, 1, true); }, ms);
}
function tvAmb() {
  const bg = $(".tv-bg"), old = $$(".tv-amb", bg);
  if (tv.dataset.m !== "c") { old.forEach(x => x.remove()); return; }
  const im = new Image(); im.className = "tv-amb"; im.alt = ""; im.src = vsrc(TRIPS[tvI].imgs[tvJ], 160);
  bg.appendChild(im);
  const on = () => requestAnimationFrame(() => { im.classList.add("on"); setTimeout(() => old.forEach(x => x.remove()), 1000); });
  im.decode ? im.decode().then(on, on) : on();
}
function tvReelPaint(auto) {
  const d = TRIPS[tvI];
  tvLay(tvJ, tvStage.dataset.ready === "1");
  tvStage.dataset.ready = "1";
  tvSlides().forEach((s, k) => {
    const near = Math.abs(k - tvJ) <= 1, im = $("img", s), v = $("video", s);
    s.classList.toggle("on", k === tvJ);
    if (near && im && !im.dataset.up) { im.dataset.up = 1; const hi = new Image(); hi.src = im.dataset.hi; hi.decode().then(() => { im.src = im.dataset.hi; }, () => {}); }
    if (v) { if (k === tvJ && !reduce) { if (!v.getAttribute("src")) v.src = v.dataset.src; v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
  });
  tvAmb();
  $(".tv-n").textContent = `${String(tvJ + 1).padStart(2, "0")} / ${String(d.imgs.length).padStart(2, "0")}`;
  tvAuto(auto ? 4800 : 8000);
}
function tvPaint(j, dir = 1, auto = false) {
  const d = TRIPS[tvI]; tvJ = (j + d.imgs.length) % d.imgs.length;
  if (tvMode) return tvReelPaint(auto);
  const old = $(".tv-img.on", tvStage);
  const src = d.imgs[tvJ], vid = isVid(src);
  const n = document.createElement(vid ? "video" : "img"); n.className = "tv-img"; n.dataset.src = src; n.style.setProperty("--dx", dir * 3 + "%");
  if (vid) { Object.assign(n, { muted: true, loop: true, playsInline: true, autoplay: !reduce, preload: "auto", poster: vsrc(src, 1400) }); n.setAttribute("aria-label", `${d.t}, video ${tvJ + 1} of ${d.imgs.length}`); n.src = src; }
  else { n.src = vsrc(src, 1400); n.alt = `${d.t}, photo ${tvJ + 1} of ${d.imgs.length}`; }
  /* a copy already in the cache (the tile cover, or the size the tile hover loaded) shows until the full size arrives */
  const ph = tvJ === 0 ? vsrc(`media/trips/${d.k}-t.jpg`, "t") + "?v=3" : preloaded.has(vsrc(src, 700)) ? vsrc(src, 700) : "";
  if (ph) n.style.background = `center / cover url(${ph})`;
  tvStage.appendChild(n);
  const on = () => requestAnimationFrame(() => { n.classList.add("on"); if (old) { old.classList.remove("on"); old.classList.add("gone"); setTimeout(() => old.remove(), 900); } });
  ph || !n.decode ? on() : n.decode().then(on, on);
  $$("video.tv-img", tvStage).forEach(v => v !== n && v.pause());
  (n.decode ? n.decode() : Promise.resolve()).then(() => { preload(vsrc(d.imgs[(tvJ + 1) % d.imgs.length], 1400)); preload(vsrc(d.imgs[(tvJ - 1 + d.imgs.length) % d.imgs.length], 1400)); }, () => {});
  $(".tv-n").textContent = `${String(tvJ + 1).padStart(2, "0")} / ${String(d.imgs.length).padStart(2, "0")}`;
  $$("button", tvThumbs).forEach((b, k) => b.setAttribute("aria-current", String(k === tvJ)));
}
function tvTrip(i) {
  tvI = (i + TRIPS.length) % TRIPS.length; const d = TRIPS[tvI];
  $(".tv-k").textContent = d.w; $("#tv-h").textContent = d.t; $(".tv-p").textContent = d.p;
  $(".tags", tv).innerHTML = d.tags.map(x => `<li>${esc(x)}</li>`).join("");
  tvThumbs.innerHTML = d.imgs.map((src, k) => `<button type="button" aria-label="${isVid(src) ? "Video" : "Photo"} ${k + 1}"${isVid(src) ? ' class="is-vid"' : ""}><img src="${vsrc(src, 160)}" alt="" decoding="async"></button>`).join("");
  $(".tv-tn").textContent = TRIPS[(tvI + 1) % TRIPS.length].t;
  if (tvMode) { tvStage.dataset.ready = ""; tvReel(); tvPaint(0, 1, true); } else tvPaint(0);
  $(".tv-copy").classList.remove("in"); void tv.offsetWidth; $(".tv-copy").classList.add("in");
}
const coverImg = from => { const ims = $$(".tile-img img, .cal-img img", from); return ims[ims.length - 1]; };
const coverOf = from => { const im = coverImg(from); return im ? (im.dataset.orig || im.dataset.src || im.getAttribute("src")).replace(/^\//, "") : ""; };
let tvFly = 0;
const stageBox = r => { const b = r || { top: 0, left: 0, width: innerWidth, height: innerHeight }; Object.assign(tvStage.style, { inset: "auto", top: b.top + "px", left: b.left + "px", width: b.width + "px", height: b.height + "px" }); };
const stageReset = () => { tvStage.classList.remove("fly"); tvStage.style.cssText = ""; };
function openTv(i, from) {
  tvFrom = from; const hold = from.closest(".marq"); if (hold) hold.classList.add("tv-hold");
  const r = (from.querySelector(".tile-img, .cal-img, .cal-type") || from).getBoundingClientRect();
  tv.style.setProperty("--clip", `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 4px)`);
  tvStage.innerHTML = ""; tvTrip(i);
  const cj = TRIPS[i].imgs.indexOf(coverOf(from)); if (cj > 0) { if (tvMode) tvStage.dataset.ready = ""; else tvStage.innerHTML = ""; tvPaint(cj, 1, true); }
  tv.hidden = false; lenis.stop(); root.classList.add("tv-lock"); park(video); park(whoImg);
  if (!reduce && !tvMode) { stageBox(r); void tvStage.offsetWidth; }
  if (tvMode) tvLay(tvJ, false);
  requestAnimationFrame(() => requestAnimationFrame(() => { tv.classList.add("open"); if (!reduce && !tvMode) { tvStage.classList.add("fly"); stageBox(null); clearTimeout(tvFly); tvFly = setTimeout(stageReset, 760); } }));
  setTimeout(() => $(".tv-x").focus({ preventScroll: true }), 80);
}
function closeTv() {
  if (tv.hidden) return;
  if (tvFrom) {
    const r = (tvFrom.querySelector(".tile-img, .cal-img, .cal-type") || tvFrom).getBoundingClientRect(), box = `${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px`;
    tv.style.setProperty("--clip", `inset(${box} round 4px)`);
    if (!reduce) setTimeout(() => tv.classList.add("fade"), 560);
    const src = coverOf(tvFrom), cur = $(".tv-img.on", tvStage);
    if (!reduce && !tvMode) {
      clearTimeout(tvFly); stageReset(); stageBox(null); void tvStage.offsetWidth;
      tvStage.classList.add("fly"); stageBox(r);
      if (src && !(cur && cur.dataset.src === src)) { const c = document.createElement("img"); c.className = "tv-back"; c.src = coverImg(tvFrom).getAttribute("src"); c.alt = ""; tvStage.appendChild(c); requestAnimationFrame(() => c.classList.add("on")); }
    }
  }
  tv.classList.remove("open"); clearTimeout(tvT);
  setTimeout(() => { tv.hidden = true; tv.classList.remove("fade"); $$("video", tvStage).forEach(v => v.pause()); stageReset(); lenis.start(); root.classList.remove("tv-lock"); $$(".marq.tv-hold").forEach(m => m.classList.remove("tv-hold")); if (heroNear) unpark(video); if (whoVis) unpark(whoImg); tvFrom && tvFrom.focus({ preventScroll: true }); }, reduce ? 0 : 790);
}
tilesEl.addEventListener("click", e => { const b = e.target.closest(".tile"); if (b) openTv(+b.dataset.i, b); });
$(".tv-x").addEventListener("click", closeTv);
$(".tv-prev").addEventListener("click", () => tvPaint(tvJ - 1, -1));
$(".tv-next").addEventListener("click", () => tvPaint(tvJ + 1, 1));
$(".tv-trip").addEventListener("click", () => tvTrip(tvI + 1));
tvThumbs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { const k = $$("button", tvThumbs).indexOf(b); tvPaint(k, k >= tvJ ? 1 : -1); } });
tvStage.addEventListener("click", e => {
  if (tvMode) { if (tvNoClick) { tvNoClick = false; return; } const s = e.target.closest(".tv-s"), k = s ? +s.dataset.k : -1; if (k >= 0 && k !== tvJ) tvPaint(k, k > tvJ ? 1 : -1); else tvPaint(tvJ + (e.clientX < innerWidth / 2 && k < 0 ? -1 : 1)); return; }
  if (e.clientX > innerWidth / 2) tvPaint(tvJ + 1, 1); else tvPaint(tvJ - 1, -1);
});
/* the reel follows a drag one to one, then settles on the nearest photo */
const tvUnit = () => { const H = ($(".tv-reel", tvStage) || {}).clientHeight || 1, m = tv.dataset.m; return H * .75 * (m === "b" ? .6 : 1) + H * (m === "a" ? (narrow() ? .035 : .05) : m === "c" ? .025 : 0); };
tvStage.addEventListener("pointerdown", e => { if (!tvMode || e.button > 0) return; tvDrag = { x: e.clientX, pos: tvJ, moved: false }; clearTimeout(tvT); });
addEventListener("pointermove", e => {
  if (!tvDrag) return; const dx = e.clientX - tvDrag.x;
  if (!tvDrag.moved && Math.abs(dx) < 8) return;
  tvDrag.moved = true; tvStage.classList.add("dragging");
  tvLay(tvDrag.pos - dx / tvUnit(), false);
});
const tvDrop = e => {
  if (!tvDrag) return; const d = tvDrag; tvDrag = null; tvStage.classList.remove("dragging");
  if (!d.moved) return tvAuto(8000);
  tvNoClick = true; setTimeout(() => { tvNoClick = false; }, 60);
  const dx = (e.clientX ?? d.x) - d.x; let k = Math.round(d.pos - dx / tvUnit());
  if (k === d.pos && Math.abs(dx) > 30) k = d.pos + (dx < 0 ? 1 : -1);
  k = Math.max(0, Math.min(TRIPS[tvI].imgs.length - 1, k));
  tvPaint(k, k >= d.pos ? 1 : -1);
};
addEventListener("pointerup", tvDrop); addEventListener("pointercancel", tvDrop);
addEventListener("resize", () => { if (tvMode && !tv.hidden) tvLay(tvJ, false); });
function setTvMode(m) {
  tvMode = tv.dataset.m = m;
  $$(".tv-modes button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.m === m)));
  if (!tv.hidden) { tvLay(tvJ, true); tvAmb(); }
}
$(".tv-modes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setTvMode(b.dataset.m); });
setTvMode(tvMode);

tv.addEventListener("pointerdown", e => { tvX = e.clientX; });
tv.addEventListener("pointerup", e => { if (tvMode || tvX == null || e.pointerType === "mouse") return; const dx = e.clientX - tvX; tvX = null; if (Math.abs(dx) > 50) tvPaint(tvJ + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
addEventListener("keydown", e => {
  if (tv.hidden) return;
  if (e.key === "Escape") closeTv();
  else if (e.key === "ArrowRight") tvPaint(tvJ + 1, 1);
  else if (e.key === "ArrowLeft") tvPaint(tvJ - 1, -1);
  else if (e.key === "Tab") { const f = $$("button", tv).filter(x => x.offsetParent !== null), k = f.indexOf(document.activeElement); if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});


/* ---------- film player ---------- */
const player = $(".player"), pv = $(".player-video"), bar = $(".player-bar i");
let lastFocus = null;
function openPlayer(e) {
  lastFocus = document.activeElement;
  const src = (e && e.currentTarget.dataset.film) || "media/highlight.mp4";
  if (!pv.src.endsWith(src)) pv.src = src;
  player.hidden = false; requestAnimationFrame(() => player.classList.add("open"));
  lenis.stop(); video.pause(); filmVsl.pause();
  pv.currentTime = 0; pv.muted = false; pv.play().catch(() => player.classList.add("paused"));
  $(".player-close").focus();
}
function closePlayer() {
  player.classList.remove("open"); pv.pause();
  setTimeout(() => { player.hidden = true; }, 500);
  lenis.start(); if (!reduce && heroIn) video.play().catch(() => {}); if (vslLive) filmVsl.play().catch(() => {});
  lastFocus && lastFocus.focus();
}
$$(".watch").forEach(b => b.addEventListener("click", openPlayer));
$(".player-close").addEventListener("click", closePlayer);
const toggle = () => (pv.paused ? pv.play() : pv.pause());
$(".player-toggle").addEventListener("click", toggle);
pv.addEventListener("click", toggle);
pv.addEventListener("play", () => { player.classList.remove("paused"); $(".player-toggle").setAttribute("aria-label", "Pause"); });
pv.addEventListener("pause", () => { player.classList.add("paused"); $(".player-toggle").setAttribute("aria-label", "Play"); });
pv.addEventListener("timeupdate", () => { bar.style.width = (pv.duration ? pv.currentTime / pv.duration * 100 : 0) + "%"; });
addEventListener("keydown", e => { if (player.hidden) return; if (e.key === "Escape") closePlayer(); if (e.key === " ") { e.preventDefault(); toggle(); } });
$(".nav-home").addEventListener("click", e => { e.preventDefault(); lenis.scrollTo(0, { duration: 1.4 }); });

/* ---------- film placement ---------- */
const filmEl = $(".film"), pastEl = $(".past"), tripsSec = $(".trips");
function placeFilm() { filmEl.hidden = V.vsl === "off"; if (V.vsl === "late") pastEl.after(filmEl); else tripsSec.before(filmEl); }
placeFilm();

/* ---------- start ---------- */
let rz, rzW = innerWidth;
addEventListener("resize", () => {
  if (narrow() && innerWidth === rzW) return;
  rzW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { measure(); netLayout(); concLayout(); }, 120);
});
/* 06: members on camera, in Louis's order. Trips are our guesses until Louis confirms them. Three show, the rest open with the button. Muted previews play in view; a tap plays the full video with sound */
const WORDS = [
  { k: "hrithik", w: "Egypt", t: "0:47", who: "Hrithik", q: "I think this was the perfect first trip for me. The selection of guys was amazing." },
  { k: "luke", w: "French Alps", t: "0:18", who: "Luke Davis", q: "The thing I love the most about Beyond is that you put the effort into picking the best trips and the best excursions." },
  { k: "dobrik", w: "Safari week", t: "0:26", who: "David Dobrik", q: "Every time you come on these trips, it's like you can't get any better. And then it does get better." },
  { k: "lewis", w: "Ibiza", t: "0:19", who: "Lewis", q: "We're always in the coolest places, the most exclusive parties. We get to skip every line." },
  { k: "raphael", w: "Egypt", t: "0:31", who: "Raphael", q: "I expected something and it's much, much better than I thought." },
  { k: "bella", w: "Kruger", t: "0:14", who: "Bella", q: "This has been the best day of my life. Seriously the best day of my life." }
];
const W_N = 3, wGrid = $(".words-grid"), wMore = $(".words-more");
wGrid.innerHTML = WORDS.map((d, i) => `<figure class="mq${i >= W_N ? " more" : ""}"><button class="mq-v frame" type="button" style="background-image:url(media/words/t-${d.k}.jpg)" aria-label="Play: ${esc(d.who)}"><video muted playsinline loop preload="none" poster="media/words/t-${d.k}.jpg" src="media/words/t-${d.k}-p.mp4" data-prev="media/words/t-${d.k}-p.mp4" data-full="media/words/t-${d.k}.mp4"></video><span class="mq-name" aria-hidden="true">${esc(d.who)}</span><span class="mq-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg></span><span class="mq-bar" aria-hidden="true"><i></i></span></button><blockquote>&ldquo;${esc(d.q)}&rdquo;</blockquote><figcaption class="sx q-sash"><span class="cd" data-l="BEY"></span><span class="two"><span>${esc(d.w)}</span><span>${d.t}</span></span><span class="cd" data-l="OND"></span></figcaption></figure>`).join("");
let mqOn = null;
/* stopping swaps the full video back to its silent preview */
const mqStop = () => {
  if (!mqOn) return; const f = mqOn, v = $("video", f); mqOn = null;
  f.classList.remove("live"); $(".mq-bar i", f).style.width = "0%";
  v.muted = true; v.loop = true; v.src = v.dataset.prev;
  if (f.dataset.vis && !reduce) v.play().catch(() => {});
};
const mqIO = new IntersectionObserver(es => es.forEach(e => { const v = $("video", e.target), f = e.target; f.dataset.vis = e.isIntersecting ? "1" : ""; if (e.isIntersecting && !reduce) { v.preload = "auto"; v.play().catch(() => {}); } else if (f !== mqOn) v.pause(); }), { rootMargin: "100% 120px" });
/* the poster sits behind the clip, which fades in once it is playing, so there is no flash */
wGrid.addEventListener("playing", e => e.target.classList.add("ok"), true);
wGrid.addEventListener("click", e => {
  const b = e.target.closest(".mq-v"); if (!b) return;
  const f = b.parentElement, v = $("video", f);
  if (mqOn === f) { if (v.paused) v.play(); else v.pause(); return; }
  mqStop(); mqOn = f; f.classList.add("live");
  v.src = v.dataset.full; v.muted = false; v.loop = false; v.play().catch(() => {});
});
wGrid.addEventListener("timeupdate", e => { const f = e.target.closest(".mq"); if (f === mqOn) $(".mq-bar i", f).style.width = (e.target.currentTime / e.target.duration * 100 || 0) + "%"; }, true);
wGrid.addEventListener("ended", e => { if (e.target.closest(".mq") === mqOn) mqStop(); }, true);
const setWMore = open => { wGrid.classList.toggle("all", open); wMore.setAttribute("aria-expanded", String(open)); wMore.textContent = open ? "Show fewer" : `See all ${WORDS.length} videos`; };
setWMore(false);
wMore.addEventListener("click", () => { const open = !wGrid.classList.contains("all"); if (!open && mqOn && mqOn.classList.contains("more")) mqStop(); setWMore(open); if (!open) lenis.scrollTo("#words", { duration: 1 }); });
/* phones: 2027 runs as two rows in opposite directions, each with its own half of the year, so a trip never meets itself */
const calCards = $$(".cal .marq-track > .cal-card"), calHalf = Math.ceil(calCards.length / 2);
$(".cal .marq").insertAdjacentHTML("afterend", `<div class="marq cal-r2" aria-label="Trips in 2027, second half"><div class="marq-track"></div></div>`);
calCards.slice(calHalf).forEach(c => { c.classList.add("r2"); $(".cal-r2 .marq-track").appendChild(c.cloneNode(true)).classList.remove("r2"); });
/* 06: quote rows loop, pause on hover or touch; figures count up once */
$$(".marq-track").forEach(track => [...track.children].forEach(c => { const d = c.cloneNode(true); d.setAttribute("aria-hidden", "true"); d.removeAttribute("id"); track.appendChild(d); $$("button", d).forEach(x => (x.tabIndex = -1)); }));
$$(".mq").forEach(f => mqIO.observe(f));
watchCodes(wGrid);
$$(".marq").forEach(m => m.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && !e.target.closest(".cal-card, .mq-v") && !narrow()) m.classList.toggle("paused"); }));
const figRun = (b, ms = 1500) => {
  if (b.dataset.run) return; b.dataset.run = "1";
  const n = +b.dataset.n;
  const dt = $("dt", b.closest(".fig")); typeIn(dt, dt.textContent, 760, 120);
  const end = String(n) + (b.dataset.plus || ""), t0 = performance.now(); let last = -1e9;
  const f = now => {
    const k = clamp((now - t0) / ms);
    if (now - last > 55 || k >= 1) {
      last = now;
      const v = String(Math.round(n * outCubic(k))).padStart(String(n).length, "0") + (b.dataset.plus || "");
      b.textContent = k >= 1 ? end : [...v].map((c, i) => (k < .25 + .75 * (i + 1) / v.length && Math.random() < .55 ? (Math.random() < .5 ? GLY[Math.random() * GLY.length | 0] : Math.random() * 10 | 0) : c)).join("");
    }
    if (k < 1) requestAnimationFrame(f); else b.dataset.run = "";
  };
  requestAnimationFrame(f);
};
const figIO = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; figIO.unobserve(en.target);
  if (!reduce) figRun(en.target);
}), { threshold: .6 });
$$(".fig b").forEach(b => { if (!reduce) b.textContent = "0"; figIO.observe(b); });
$$(".fig").forEach(f => f.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !reduce) figRun($("b", f), 900); }));

/* apply buttons: the label types itself back in through the code on hover */
$$(".apply, .btn").forEach(a => {
  const label = a.textContent.trim();
  a.addEventListener("pointerenter", e => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(a._wt); if (!a._w) { a._w = a.offsetWidth; a.style.width = a._w + "px"; }
    typeIn(a, label, 520);
    a._wt = setTimeout(() => { a.style.width = ""; a._w = 0; }, 640);
  });
});



/* 07: a card opens only when we have been there before, in the same viewer as the past trips */
const calPause = $(".cal-pause"), calMarq = $(".cal .marq");
calPause.addEventListener("click", () => { const p = calMarq.classList.toggle("paused"); $(".cal-r2").classList.toggle("paused", p); calPause.setAttribute("aria-pressed", String(p)); calPause.setAttribute("aria-label", p ? "Play the calendar" : "Pause the calendar"); });
/* phones: each row moves on its own and can be swiped; a touch hands it to the finger, and it carries on once the row settles */
const drift = (m, v) => {
  const t = $(".marq-track", m); let on = false, last = 0, x = -1, hold = 0, P = 0;
  const per = () => { const k = [...t.children].filter(c => c.offsetParent); return k.length > 1 ? k[k.length / 2].offsetLeft - k[0].offsetLeft : 0; };
  const step = now => {
    if (!on) { last = 0; return; }
    const dt = last ? Math.min(64, now - last) : 0; last = now;
    if (narrow() && now > hold && !m.classList.contains("paused") && !m.classList.contains("tv-hold")) {
      if (x < 0) { x = m.scrollLeft; P = per(); }
      if (P > 0) { x += dt * v; if (x >= P) x -= P; if (x < 0) x += P; m.scrollLeft = x; }
    }
    requestAnimationFrame(step);
  };
  const touch = () => { hold = Infinity; x = -1; };
  m.addEventListener("touchstart", touch, { passive: true });
  m.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") touch(); });
  ["touchend", "touchcancel"].forEach(ev => m.addEventListener(ev, () => { hold = performance.now() + 1600; }, { passive: true }));
  m.addEventListener("scroll", () => { if (hold > performance.now()) { hold = Math.max(hold, performance.now() + 1200); x = -1; } }, { passive: true });
  addEventListener("resize", () => { x = -1; });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; requestAnimationFrame(step); } else if (!e.isIntersecting) on = false; }).observe(m);
};
if (!reduce) $$(".marq").forEach(m => drift(m, m.classList.contains("cal-r2") ? -.035 : .035));
const BEEN = { "Cape Town": "capetown25", "Cape Town and safari": "capetown", "Beyond ski trip": "alps26", "Maldives yacht trip": "maldives", "Coachella": "coachella", "Raja Ampat": "raja", "Cannes Film Festival": "cannes", "Monaco Grand Prix": "monaco", "Ibiza": "ibiza", "St. Tropez": "sttropez", "Kenya": "kenya" };
$$(".cal-card").forEach(c => {
  const i = TRIPS.findIndex(d => d.k === BEEN[c.dataset.t]);
  if (i < 0) { c.disabled = true; return; }
  c.dataset.i = i; c.classList.add("can-open"); c.setAttribute("aria-label", `${c.dataset.t}: see our last trip`);
  const box = $(".cal-img, .cal-type", c); box.insertAdjacentHTML("beforeend", `<span class="tile-x" aria-hidden="true"><span class="tile-c">Last time</span><i></i></span>`);
});
$$(".cal .marq-track").forEach(t => t.addEventListener("click", e => { const c = e.target.closest(".cal-card.can-open"); if (c) openTv(+c.dataset.i, c); }));

/* 08: rows swap the photo, the sash types the row in */
const concEl = $(".conc"), concRows = $$(".conc-row"), concSash = $(".conc-sash"), concPhoto = $(".conc-photo");
const concSets = concRows.map(r => r.dataset.imgs.split(",").map(src => { const f = document.createElement("div"); f.className = "conc-f"; f.innerHTML = src === "code" ? `<span class="conc-code" data-w="${r.dataset.s.toUpperCase()}"></span>` : src.endsWith(".mp4") ? `<video muted playsinline loop preload="none" poster="${src.replace(".mp4", ".webp")}" data-src="${src}" aria-hidden="true"></video>` : `<img src="${vsrc(src, narrow() ? 700 : 1400)}" alt="" loading="lazy">`; if (src === "code") f.classList.add("conc-blank"); concPhoto.insertBefore(f, concSash); return f; }));
let concOn = -1, concT = 0, concScroll = -1, concSeen = false;
const concVids = $$("video", concPhoto);
function concPlay() { concVids.forEach(v => { if (concSeen && !reduce && v.parentNode.classList.contains("on")) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }); }
new IntersectionObserver(([e]) => { concSeen = e.isIntersecting; concPlay(); }).observe(concEl);
function concShow(i, j) {
  concSets.flat().forEach(f => f.classList.remove("on"));
  concSets[i][j].classList.add("on");
  clearTimeout(concT); concVids.forEach(v => (v.onended = null));
  if (concSets[i].length > 1 && !reduce) {
    const next = () => { if (concOn === i) concShow(i, (j + 1) % concSets[i].length); }, v = $("video", concSets[i][j]);
    /* a clip plays to its end before the row moves on */
    if (v) { v.loop = false; v.currentTime = 0; v.onended = next; concT = setTimeout(next, 15000); } else concT = setTimeout(next, 2600);
  }
  concPlay();
}
function setConc(i) {
  if (i === concOn) return; concOn = i;
  concRows.forEach((r, k) => { r.classList.toggle("on", k === i); r.parentElement.classList.toggle("on", k === i); });
  if (concTicks) [...concTicks.children].forEach((t, k) => t.classList.toggle("on", k <= i));
  concShow(i, 0);
  const two = $(".two", concSash);
  if (two.children[1].textContent) typeIn(two.children[1], concRows[i].dataset.s, 560); else two.children[1].textContent = concRows[i].dataset.s;
}
concRows.forEach((r, i) => { r.addEventListener("pointerenter", () => setConc(i)); r.addEventListener("focus", () => setConc(i)); r.addEventListener("click", () => setConc(i)); });
$$(".conc-code").forEach(c => { c.innerHTML = morseSVG(c.dataset.w, 360, 18, { on: true }); });
/* phones: one row at a time above the photo; arrows (or a swipe on the photo) step through all eight, and the page scrolls past freely */
const concCopy = $(".conc-copy"), concList = $(".conc-list");
let concRun = null, concTicks = null;
function concLayout() {
  if (narrow() === !!concRun) return;
  if (narrow()) {
    concRun = document.createElement("div"); concRun.className = "conc-run";
    const st = document.createElement("div"); st.className = "conc-stage";
    const head = document.createElement("div"), ctl = document.createElement("div"); ctl.className = "conc-ctl";
    concTicks = document.createElement("div"); concTicks.className = "conc-ticks"; concTicks.setAttribute("aria-hidden", "true"); concTicks.innerHTML = concRows.map(() => "<i></i>").join("");
    ctl.innerHTML = `<button class="conc-arr" type="button" data-d="-1" aria-label="Previous service"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></button><button class="conc-arr" type="button" data-d="1" aria-label="Next service"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button>`;
    ctl.prepend(concTicks);
    ctl.addEventListener("click", e => { const b = e.target.closest(".conc-arr"); if (b) setConc((concOn + +b.dataset.d + concRows.length) % concRows.length); });
    head.append(concList, ctl); st.append(head, concPhoto); concRun.append(st); concEl.append(concRun);
  } else {
    concCopy.append(concList); concEl.append(concPhoto); concRun.remove(); concRun = concTicks = null;
  }
  concScroll = -1; const i = concOn; concOn = -1; setConc(Math.max(0, i));
  requestAnimationFrame(() => { concSash.style.width = concRun ? concPhoto.offsetHeight * .84 + "px" : ""; });
}
let concX = null;
concPhoto.addEventListener("touchstart", e => { concX = concRun ? e.touches[0].clientX : null; }, { passive: true });
concPhoto.addEventListener("touchend", e => { if (concX === null) return; const dx = e.changedTouches[0].clientX - concX; concX = null; if (Math.abs(dx) > 40) setConc((concOn + (dx < 0 ? 1 : -1) + concRows.length) % concRows.length); }, { passive: true });
concLayout();
setConc(0);
const appTouch = { on: false, end: -1e9 };
addEventListener("touchstart", () => { appTouch.on = true; }, { passive: true });
["touchend", "touchcancel"].forEach(ev => addEventListener(ev, () => { appTouch.on = false; appTouch.end = performance.now(); }, { passive: true }));
/* 09: one phone, three screens, captions alternate sides.
   Phones: a fast flick that reaches a new screen stops on it, so no screen gets skipped. The phone is pinned, so only the screen changes. */
function appScroll(H) {
  const A = appScroll.A || (appScroll.A = { el: $(".app"), track: $(".app-track"), caps: $$(".app-cap"), on: -1, off: null, y: scrollY, t: 0, v: 0 });
  const now = performance.now(), y = scrollY;
  A.v = A.t ? A.v * .5 + .5 * (y - A.y) / Math.max(1, now - A.t) : 0; A.y = y; A.t = now;
  const r = A.el.getBoundingClientRect(), R = r.height - H, q = -r.top / R, off = -r.top, last = A.off; A.off = off;
  if (last !== null && off !== last && (appTouch.on || now - appTouch.end < 2500) && Math.abs(A.v) > 1.2 && narrow() && !reduce && !lenis.isSmooth && !root.classList.contains("tv-lock")) {
    const down = off > last, stops = (down ? [0, .5, .84] : [1, .5, .16]).map(k => k * R);
    const hit = stops.find(s => down ? last < s - 3 && s <= off : last > s + 3 && s >= off);
    if (hit !== undefined) {
      const yT = y + r.top + hit;
      root.style.overflow = "hidden"; scrollTo(0, yT); lenis.scrollTo(yT, { immediate: true, force: true });
      setTimeout(() => { root.style.overflow = ""; }, 90);
      A.v = 0; A.y = scrollY; A.off = null; return appScroll(H);
    }
  }
  if (r.top > H || r.bottom < 0) return;
  const p = clamp(q), i = Math.min(2, Math.floor(p * 3));
  if (i === A.on) return; A.on = i;
  A.track.style.transform = `translate3d(0, ${-i * 100 / 3}%, 0)`;
  A.caps.forEach((c, k) => { c.classList.toggle("on", k === i); if (k === i) typeIn($("h3", c), c.dataset.h, 520); });
}

/* ---------- application: the Typeform, rebuilt on brand ---------- */
const APPLY_ENDPOINT = ""; // empty: the preview shows the thank-you screen and sends nothing
const AP_CH = ["You", "Your business", "Your Beyond", "Last details"];
const AP = [
  { ch: 0, k: "name", t: "What is your full name?", type: "text", ph: "First and last name", ac: "name" },
  { ch: 0, k: "instagram", t: "What is your Instagram handle?", h: "If we move forward, this is where we reach you.", type: "text", ph: "@yourhandle", ac: "off" },
  { ch: 0, k: "age", t: "How old are you?", type: "age", ph: "Your age" },
  { ch: 0, k: "city", t: "Where are you based?", type: "text", ph: "City and country", ac: "address-level2" },
  { ch: 0, k: "bio", t: "Tell us about yourself.", h: "A few lines is enough.", type: "long", ph: "Type your answer" },
  { ch: 1, k: "business", t: "Now tell us about your business.", h: "What it does and where it is today.", type: "long", ph: "Type your answer" },
  { ch: 1, k: "income", t: "What is your annual personal income?", type: "choice", o: ["Less than $200,000", "$200,000 to $500,000", "$500,000 to $1,000,000", "$1,000,000 to $10,000,000", "More than $10,000,000"], score: [0, 0, 3, 4, 5] },
  { ch: 1, k: "revenue", t: "What is your annual company income?", type: "choice", o: ["Less than $500,000", "$500,000 to $1,000,000", "$1,000,000 to $10,000,000", "$10,000,000 to $25,000,000", "$25,000,000 to $100,000,000", "More than $100,000,000"], score: [0, 0, 0, 3, 4, 5] },
  { ch: 2, k: "why", t: "Why do you want to join Beyond?", type: "long", ph: "Type your answer" },
  { ch: 2, k: "dream", t: "What is your dream lifestyle or experience?", type: "long", ph: "Type your answer" },
  { ch: 2, k: "connect", t: "What kind of entrepreneurs do you want to meet in the club?", type: "long", ph: "Type your answer" },
  { ch: 2, k: "days", t: "How many days a year can you give to Beyond experiences?", type: "choice", o: ["5 to 10 days", "10 to 20 days", "20 to 40 days", "40 days or more"] },
  { ch: 2, k: "budget", t: "What is your yearly budget for experiences?", type: "choice", o: ["$15K to $25K", "$25K to $50K", "$50K to $100K", "$100K to $250K", "$250K or more"] },
  { ch: 3, k: "heard", t: "Where did you hear about Beyond?", type: "text", ph: "Type your answer", chips: ["Instagram", "YouTube", "A member", "A friend"] },
  { ch: 3, k: "members", t: "Do you know any members personally?", type: "yesno", follow: "Who do you know?", ph: "Their names" },
  { ch: 3, k: "email", t: "Last one. What is your email?", h: "We only use it for your application.", type: "email", ph: "name@company.com", ac: "email" },
];
const AP_KEY = "beyond-apply", AP_N = AP.length, AP_KEYS = "ABCDEFGH";
const pad2 = n => String(n).padStart(2, "0");
const ap = document.createElement("div");
ap.className = "ap"; ap.hidden = true;
ap.setAttribute("role", "dialog"); ap.setAttribute("aria-modal", "true"); ap.setAttribute("aria-label", "Apply for membership"); ap.setAttribute("data-lenis-prevent", "");
ap.innerHTML = `<div class="ap-bg"></div>
<header class="ap-top"><span class="ap-mark">Beyond.</span><span class="ap-ch"><span class="ap-chn"></span><span class="ap-cht"></span></span><span class="ap-right"><span class="ap-count" aria-live="polite"></span><button class="ap-x" type="button" aria-label="Close the application"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17"/></svg></button></span></header>
<div class="ap-prog" aria-hidden="true"><i></i></div>
<div class="ap-stage"></div>
<div class="sx ap-sash" aria-hidden="true"><span class="w">Beyond.</span><span class="cd" data-l="BEY"></span><span class="two"><span>Application</span><span class="ap-sc"></span></span><span class="cd" data-l="OND"></span></div>
<footer class="ap-foot"><button class="ap-ok" type="button">OK</button><span class="ap-hint"></span><span class="ap-nav"><button class="ap-prev" type="button" aria-label="Previous question"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5"/></svg></button><button class="ap-next" type="button" aria-label="Next question"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></button></span></footer>`;
document.body.appendChild(ap);
const apStage = $(".ap-stage", ap), apOk = $(".ap-ok", ap), apHint = $(".ap-hint", ap), apCount = $(".ap-count", ap), apBar = $(".ap-prog i", ap);
const apChn = $(".ap-chn", ap), apCht = $(".ap-cht", ap), apSc = $(".ap-sc", ap);
let apS = { i: -1, a: {} }, apFrom = null, apBusy = false, apCh = -1, apOpen = false;
try { apS = Object.assign(apS, JSON.parse(localStorage.getItem(AP_KEY)) || {}); } catch (e) {}
const apSave = () => { try { localStorage.setItem(AP_KEY, JSON.stringify(apS)); } catch (e) {} };
const filled = q => { const v = apS.a[q.k]; return q.type === "yesno" ? v && (v.yes === false || (v.yes && v.names && v.names.trim())) : v != null && String(v).trim() !== ""; };

function apScreen(i) {
  if (i === -1) {
    const back = apS.i > 0 && apS.i < AP_N;
    return `<div class="ap-step ap-intro"><p class="ap-n">Application</p><h2 class="ap-q"><span>${back ? "Welcome back." : "Apply for membership."}</span></h2>
      <p class="ap-h">${back ? `You stopped at question ${apS.i + 1} of ${AP_N}. Your answers are saved.` : "Sixteen questions in four parts. It takes about eight minutes. Your answers save as you go."}</p>
      ${back ? `<button class="ap-link ap-restart" type="button">Start over</button>` : ""}</div>`;
  }
  if (i === AP_N) {
    const first = String(apS.sent || "").trim().split(/\s+/)[0];
    return `<div class="ap-step ap-done"><p class="ap-n">Application sent</p><h2 class="ap-q"><span>Thank you${first ? ", " + esc(first) : ""}.</span></h2>
      <p class="ap-h">Our team reviews every application by hand. If it looks right, we reach out on Instagram with the next steps.</p>
      <ol class="ap-steps"><li><span>01</span>We review your application</li><li><span>02</span>A call with our membership team</li><li><span>03</span>You join the club and the app</li></ol></div>`;
  }
  const q = AP[i], v = apS.a[q.k];
  let f = "";
  if (q.type === "choice") f = `<div class="ap-choices" role="radiogroup" aria-labelledby="ap-q">${q.o.map((o, k) => `<button class="ap-c${v === o ? " on" : ""}" type="button" role="radio" aria-checked="${v === o}" data-v="${esc(o)}"><span class="ap-key">${AP_KEYS[k]}</span><span class="ap-ct">${esc(o)}</span><svg class="ap-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 5"/></svg></button>`).join("")}</div>`;
  else if (q.type === "yesno") f = `<div class="ap-choices ap-yn" role="radiogroup" aria-labelledby="ap-q">${[["Yes", true], ["No", false]].map(([l, b]) => `<button class="ap-c${v && v.yes === b ? " on" : ""}" type="button" role="radio" aria-checked="${!!(v && v.yes === b)}" data-yes="${b}"><span class="ap-key">${l[0]}</span><span class="ap-ct">${l}</span><svg class="ap-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 5"/></svg></button>`).join("")}</div>
    <div class="ap-follow${v && v.yes ? " open" : ""}"><div><label class="ap-fl" for="ap-in">${q.follow}</label><input id="ap-in" class="ap-in" type="text" autocomplete="off" placeholder="${q.ph}" value="${esc(v && v.names || "")}"></div></div>`;
  else if (q.type === "long") f = `<textarea id="ap-in" class="ap-in" rows="1" placeholder="${q.ph}" aria-labelledby="ap-q">${esc(v || "")}</textarea>`;
  else f = `<input id="ap-in" class="ap-in" type="${q.type === "email" ? "email" : "text"}"${q.type === "age" ? ' inputmode="numeric" maxlength="3"' : ""} autocomplete="${q.ac || "off"}" placeholder="${q.ph}" value="${esc(v || "")}" aria-labelledby="ap-q">${q.chips ? `<div class="ap-chips">${q.chips.map(c => `<button class="ap-chip" type="button">${c}</button>`).join("")}</div>` : ""}`;
  return `<div class="ap-step" data-type="${q.type}"><p class="ap-n">${pad2(i + 1)}</p><h2 class="ap-q" id="ap-q"><span>${esc(q.t)}</span></h2>${q.h ? `<p class="ap-h">${q.h}</p>` : ""}<div class="ap-field">${f}</div><p class="ap-err" role="alert"></p></div>`;
}

function apChrome(i) {
  const q = AP[i], intro = i === -1, done = i === AP_N;
  ap.classList.toggle("is-end", intro || done);
  apCount.textContent = q ? `${pad2(i + 1)} / ${AP_N}` : "";
  apBar.style.transform = `scaleX(${done ? 1 : Math.max(0, i) / AP_N})`;
  const ch = q ? q.ch : -1;
  if (ch !== apCh) { apCh = ch; apChn.textContent = q ? pad2(ch + 1) : ""; if (q) { typeIn(apCht, AP_CH[ch], 520); typeIn(apSc, AP_CH[ch], 560); } else { apCht.textContent = ""; apSc.textContent = done ? "Sent" : "Members club"; } }
  apOk.textContent = intro ? (apS.i > 0 && apS.i < AP_N ? "Continue" : "Begin") : done ? "Back to the site" : i === AP_N - 1 ? "Submit" : "OK";
  apHint.textContent = q && q.type === "long" ? "Shift + Enter for a new line" : q && q.type === "choice" ? `Press ${AP_KEYS[0]} to ${AP_KEYS[q.o.length - 1]}` : q && q.type === "yesno" ? "Press Y or N" : done ? "" : "Press Enter";
  $(".ap-prev", ap).disabled = i <= 0 || done; $(".ap-next", ap).disabled = intro || done;
}

function apGo(i, dir = 1) {
  if (apBusy) return;
  const old = $(".ap-step", apStage);
  apBusy = true;
  const swap = () => {
    apStage.innerHTML = apScreen(i); apStage.scrollTop = 0;
    if (i >= 0 && i < AP_N) { apS.i = i; apSave(); }
    apChrome(i);
    const step = $(".ap-step", apStage);
    step.classList.add(dir > 0 ? "from-down" : "from-up");
    const ta = $("textarea", step); if (ta) apFit(ta);
    requestAnimationFrame(() => requestAnimationFrame(() => { step.classList.remove("from-down", "from-up"); }));
    setTimeout(() => { apBusy = false; apFocus(step); }, reduce ? 0 : 240);
  };
  if (!old || reduce) return swap();
  old.classList.add(dir > 0 ? "to-up" : "to-down");
  setTimeout(swap, 300);
}
function apFocus(step) {
  const el = $(".ap-in", step) && !$(".ap-follow:not(.open)", step) ? $(".ap-in", step) : $(".ap-c.on", step) || $(".ap-c", step) || apOk;
  el.focus({ preventScroll: true });
  if (el.setSelectionRange && el.type !== "email") { const n = el.value.length; el.setSelectionRange(n, n); }
}
const apFit = ta => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, innerHeight * .34) + "px"; };
function apErr(msg) {
  const e = $(".ap-err", apStage); if (!e) return;
  e.textContent = msg; e.classList.remove("on"); void e.offsetWidth; e.classList.add("on");
}
function apValid(i) {
  const q = AP[i], v = apS.a[q.k];
  if (q.type === "yesno") { if (!v) return "Please choose Yes or No."; if (v.yes && !(v.names || "").trim()) return "Please write their names."; return ""; }
  if (v == null || !String(v).trim()) return q.type === "choice" ? "Please choose one to continue." : "Please answer to continue.";
  if (q.type === "age" && !(+v >= 16 && +v <= 99)) return "Please enter your age as a number.";
  if (q.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return "Please check your email address.";
  if (q.k === "instagram" && !/^[A-Za-z0-9._]{1,30}$/.test(v.trim().replace(/^@/, ""))) return "Please check your handle.";
  return "";
}
function apRead() {
  const q = AP[apS.i], el = $(".ap-in", apStage);
  if (!q || !el) return;
  if (q.type === "yesno") { if (apS.a[q.k]) apS.a[q.k].names = el.value; }
  else {
    let v = el.value;
    if (q.k === "instagram") v = v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "").replace(/^@?/, v.trim() ? "@" : "");
    if (q.type === "age") v = v.replace(/\D/g, "");
    apS.a[q.k] = v;
  }
  apSave();
}
function apNext() {
  const i = apS.iShown;
  if (i === -1) { const t = apS.i > 0 && apS.i < AP_N ? apS.i : 0; apS.iShown = t; return apGo(t, 1); }
  if (i === AP_N) return closeApply();
  apRead();
  const msg = apValid(i); if (msg) return apErr(msg);
  if (i === AP_N - 1) return apSubmit();
  apS.iShown = i + 1; apGo(i + 1, 1);
}
function apPrev() { const i = apS.iShown; if (i <= 0 || i === AP_N) return; apRead(); apS.iShown = i - 1; apGo(i - 1, -1); }
async function apSubmit() {
  apOk.disabled = true; typeIn(apOk, "Sending", 400);
  const score = AP.reduce((s, q) => s + (q.score ? q.score[q.o.indexOf(apS.a[q.k])] || 0 : 0), 0);
  const utm = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => k.startsWith("utm_")));
  const body = { answers: apS.a, score, utm, sent_at: new Date().toISOString() };
  try {
    if (APPLY_ENDPOINT) { const r = await fetch(APPLY_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(r.status); }
    else await new Promise(r => setTimeout(r, 900));
    const name = apS.a.name;
    apS = { i: -1, a: {}, sent: name }; apSave();
    apOk.disabled = false; apS.iShown = AP_N; apGo(AP_N, 1);
  } catch (e) {
    apOk.disabled = false; apOk.textContent = "Submit";
    apErr("We could not send it. Please try again in a moment.");
  }
}
function openApply(from) {
  if (apOpen) return; apOpen = true;
  if (!menu.hidden) closeMenu();
  apFrom = from;
  const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { top: innerHeight / 2, left: innerWidth / 2, right: innerWidth / 2, bottom: innerHeight / 2 };
  ap.style.setProperty("--ct", r.top + "px"); ap.style.setProperty("--cr", innerWidth - r.right + "px");
  ap.style.setProperty("--cb", innerHeight - r.bottom + "px"); ap.style.setProperty("--cl", r.left + "px");
  ap.hidden = false; lenis.stop(); root.classList.add("ap-lock");
  apCh = -2; watchCodes(ap);
  try { apS = Object.assign({ i: -1, a: {} }, JSON.parse(localStorage.getItem(AP_KEY)) || {}); } catch (e) {}
  if (apS.sent && apS.i === -1 && !Object.keys(apS.a).length) apS.sent = "";
  apS.iShown = -1; apStage.innerHTML = ""; apChrome(-1);
  requestAnimationFrame(() => requestAnimationFrame(() => ap.classList.add("open")));
  setTimeout(() => { apGo(-1, 1); ap.classList.add("ready"); }, reduce ? 0 : 520);
}
function closeApply() {
  if (!apOpen) return; apOpen = false;
  apRead();
  if (apS.iShown === AP_N) apS.sent = "";
  ap.classList.remove("ready");
  setTimeout(() => ap.classList.remove("open"), reduce ? 0 : 200);
  setTimeout(() => { ap.hidden = true; apStage.innerHTML = ""; lenis.start(); root.classList.remove("ap-lock"); apFrom && apFrom.focus && apFrom.focus({ preventScroll: true }); }, reduce ? 0 : 1000);
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href*="typeform.com"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); openApply(a);
});
apOk.addEventListener("click", apNext);
$(".ap-next", ap).addEventListener("click", apNext);
$(".ap-prev", ap).addEventListener("click", apPrev);
$(".ap-x", ap).addEventListener("click", closeApply);
apStage.addEventListener("click", e => {
  const i = apS.iShown, q = AP[i];
  if (e.target.closest(".ap-restart")) { apS = { i: -1, a: {}, iShown: -1 }; apSave(); apStage.innerHTML = apScreen(-1); apChrome(-1); apFocus($(".ap-step", apStage)); return; }
  const chip = e.target.closest(".ap-chip");
  if (chip) { const inp = $(".ap-in", apStage); inp.value = chip.textContent; apRead(); $$(".ap-chip", apStage).forEach(c => c.classList.toggle("on", c === chip)); setTimeout(apNext, 320); return; }
  const c = e.target.closest(".ap-c"); if (!c || !q) return;
  $$(".ap-c", apStage).forEach(x => { x.classList.toggle("on", x === c); x.setAttribute("aria-checked", x === c); });
  c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash");
  $(".ap-err", apStage).classList.remove("on");
  if (q.type === "yesno") {
    const yes = c.dataset.yes === "true", prev = apS.a[q.k] || {};
    apS.a[q.k] = { yes, names: prev.names || "" }; apSave();
    const f = $(".ap-follow", apStage); f.classList.toggle("open", yes);
    if (yes) setTimeout(() => $(".ap-in", apStage).focus({ preventScroll: true }), 260); else setTimeout(apNext, 420);
    return;
  }
  apS.a[q.k] = c.dataset.v; apSave(); setTimeout(apNext, 420);
});
apStage.addEventListener("input", e => { if (e.target.matches("textarea")) apFit(e.target); const er = $(".ap-err", apStage); er && er.classList.remove("on"); });
ap.addEventListener("keydown", e => {
  if (e.key === "Escape") { e.preventDefault(); return closeApply(); }
  if (e.key === "Tab") {
    const f = $$("button:not([disabled]), input, textarea", ap).filter(x => x.offsetParent !== null && !x.closest(".ap-follow:not(.open)"));
    const k = f.indexOf(document.activeElement);
    if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    return;
  }
  const typing = e.target.matches("input, textarea");
  if (e.key === "Enter" && !e.isComposing) {
    if (e.target.matches("textarea") && e.shiftKey) return;
    if (e.target.matches("button") && !e.target.matches(".ap-ok, .ap-next")) return;
    e.preventDefault(); return apNext();
  }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  const q = AP[apS.iShown]; if (!q) return;
  const key = e.key.toUpperCase();
  const btn = q.type === "choice" ? $$(".ap-c", apStage)[AP_KEYS.indexOf(key)] : q.type === "yesno" ? $(`.ap-c[data-yes="${key === "Y" ? "true" : key === "N" ? "false" : "x"}"]`, apStage) : null;
  if (btn) { e.preventDefault(); btn.click(); }
});

/* the intro needs only the mark's font; the rest swap in as they arrive */
(document.fonts ? Promise.race([document.fonts.load('500 64px "Reckless"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(() => {
  measure(); buildHeroSash(); watchCodes(); root.classList.add("ready");
  requestAnimationFrame(loop);
  if (root.classList.contains("no-intro")) { q = 1; show(); }
  else startIntro();
});
