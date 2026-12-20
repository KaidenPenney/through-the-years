/* app.js — the scroll choreography. You should not need to edit this file;
   photos, dates and words live in memories.js.

   How it works (no libraries): each "scene" is a tall box with a sticky,
   screen-sized stage inside it. While you scroll through the box the stage
   stays pinned and we turn scroll progress (0 -> 1) into transform/opacity/
   clip-path changes, which the browser can animate on the GPU. */
(() => {
  "use strict";
  const M = window.MEMORIES;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");
  if (reduce) root.classList.add("reduce");

  /* ---------- tiny helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const fmtDate = (p) => {
    if (!p.date) return "";
    const [y, m] = p.date.split("-");
    const s = m ? `${MONTHS[+m - 1]} ${y}` : y;
    return p.approx ? "Around " + s : s;
  };

  /* ---------- photo -> DOM ---------- */
  // Soft blush Polaroid shown when a photo file is missing.
  const placeholder = (p) => "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500' preserveAspectRatio='xMidYMid slice'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FCE4EC'/><stop offset='1' stop-color='#F8BBD0'/></linearGradient></defs>` +
    `<rect width='400' height='500' fill='url(#g)'/>` +
    `<path d='M200 300 C150 250 120 210 150 180 C175 155 200 175 200 195 C200 175 225 155 250 180 C280 210 250 250 200 300Z' fill='#C97B84' opacity='.55'/>` +
    `<text x='200' y='350' text-anchor='middle' font-family='Georgia,serif' font-size='26' fill='#B56576'>${esc(fmtDate(p))}</text>` +
    `<text x='200' y='384' text-anchor='middle' font-family='Georgia,serif' font-style='italic' font-size='20' fill='#B56576'>add a photo here</text></svg>`);

  function makePrint(p, { caption = true, cls = "" } = {}) {
    const f = h("figure", "print " + cls);
    f.style.setProperty("--ar", (p.w && p.h ? p.w / p.h : 0.8).toFixed(4)); // known size = no crop, no layout shift
    if (p.focus) f.style.setProperty("--focus", p.focus);
    const stamp = [M.labels[p.who], fmtDate(p)].filter(Boolean).join(" · ");
    const alt = [stamp, p.caption].filter(Boolean).join(". ");
    f.innerHTML =
      `<div class="ph"><img alt="${esc(alt)}" decoding="async" loading="lazy"${p.w ? ` width="${p.w}" height="${p.h}"` : ""}><span class="veil"></span></div>` +
      (caption ? `<figcaption><span class="stamp">${esc(stamp)}</span><span class="cap">${esc(p.caption)}</span></figcaption>` : "");
    const img = f.querySelector("img");
    img.onerror = () => { img.onerror = null; img.src = placeholder(p); };
    img.src = p.src ? M.photoDir + p.src : placeholder(p);
    f.veil = f.querySelector(".veil");
    return f;
  }

  /* ---------- scenes ---------- */
  const scenes = [];
  function baseScene(kind) {
    const el = h("section", "scene " + kind);
    const stage = h("div", "stage");
    el.appendChild(stage);
    const S = { el, stage, kind, W: 0, H: 0, travel: 0, lead: 0, layout() {}, update() {} };
    scenes.push(S);
    return S;
  }

  // 1) Parallax drift & crossfade: front photos move faster than back ones.
  function drift(sc) {
    const S = baseScene("drift");
    const prints = sc.photos.map((p) => makePrint(p));
    prints.forEach((pr) => S.stage.appendChild(pr));
    const n = prints.length;
    const cfg = prints.map((_, i) => ({ side: i % 2 ? 1 : -1, depth: i % 2 ? 0.8 : 1.25, rot: (i % 2 ? 1 : -1) * (2 + (i % 3)) }));
    S.layout = () => { S.travel = Math.max(1, n - 1) * 0.85 * S.H; };
    S.update = (p) => {
      const narrow = S.W < 640;
      prints.forEach((pr, i) => {
        const c = cfg[i], s = p * (n - 1) - i, a = Math.abs(s);
        const y = -s * S.H * 0.8 * c.depth;
        const x = c.side * S.W * (narrow ? 0.06 : 0.19) - s * c.side * S.W * 0.02;
        const rot = c.rot * (0.15 + 0.85 * clamp(a * 1.7));
        const sc2 = (c.depth > 1 ? 1 : 0.9) * (1 - 0.05 * clamp(a));
        pr.style.opacity = 1 - smooth((a - 0.55) / 0.45);
        pr.style.zIndex = c.depth > 1 ? 2 : 1;
        pr.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${sc2})`;
      });
    };
  }

  // 2) Pinned stack: each new print lands in the middle while the old one
  //    shrinks, tilts aside and dims. `fadeEnd` melts the last one into the glow.
  function stack(sc) {
    const S = baseScene("stack");
    const prints = sc.photos.map((p) => makePrint(p));
    prints.forEach((pr) => S.stage.appendChild(pr));
    const n = prints.length, fadeLen = sc.fadeEnd ? 0.9 : 0, U = (n - 1) + 0.45 + fadeLen;
    S.layout = () => { S.travel = U * 0.72 * S.H; };
    S.update = (p) => {
      const u = p * U;
      const t = prints.map((_, j) => (j === 0 ? 1 : smooth((u - (j - 0.7)) / 0.7))); // entry progress of each print
      prints.forEach((pr, i) => {
        const dir = i % 2 ? 1 : -1, e = t[i];
        let r = 0; for (let j = i + 1; j < n; j++) r += t[j];        // how far it has been buried
        const rr = Math.min(r, 1);
        const x = (1 - e) * dir * S.W * 0.85 - dir * S.W * 0.03 * Math.min(r, 1.6);
        const y = (1 - e) * S.H * 0.06 - Math.min(r, 2) * S.H * 0.012;
        const rot = dir * 2 * e + dir * 16 * (1 - e) - dir * 7 * rr;
        let scale = 1 - 0.045 * Math.min(r, 3), op = clamp(e * 3) * clamp(1 - 0.38 * r);
        if (i === n - 1 && fadeLen) { const f = smooth((u - (n - 1 + 0.45)) / fadeLen); op *= 1 - f; scale *= 1 - 0.03 * f; }
        pr.style.opacity = op;
        pr.veil.style.opacity = 0.4 * Math.min(r, 1.3);
        pr.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${scale})`;
      });
    };
  }

  // 3) Horizontal memory track: vertical scrolling glides a strip of Polaroids sideways.
  function track(sc) {
    const S = baseScene("track");
    const rail = h("div", "rail");
    const prints = sc.photos.map((p) => makePrint(p));
    prints.forEach((pr) => rail.appendChild(pr));
    S.stage.appendChild(rail);
    let dist = 0, centers = [];
    S.layout = () => {
      dist = Math.max(0, rail.scrollWidth - S.W);
      centers = prints.map((pr) => pr.offsetLeft + pr.offsetWidth / 2);
      S.travel = dist + S.H * 0.35;
    };
    S.update = (p) => {
      const x = -Math.min(p * S.travel, dist);
      rail.style.transform = `translate3d(${x}px,0,0)`;
      prints.forEach((pr, i) => {
        const a = Math.abs((centers[i] + x - S.W / 2) / S.W);          // 0 = centered
        const rot = (i % 2 ? 1 : -1) * (2 + (i % 3)) * clamp(a * 1.4);
        const y = (i % 2 ? 1 : -1) * S.H * 0.04 * clamp(a * 1.2);
        pr.style.transform = `translate3d(0,${y}px,0) rotate(${rot}deg) scale(${1.05 - 0.12 * clamp(a)})`;
      });
    };
  }

  // 4) Milestone: curtain-style un-mask + gentle zoom, caption writes itself in.
  function milestone(sc) {
    const S = baseScene("milestone");
    const p0 = sc.photos[0], pr = makePrint(p0, { caption: false });
    const frame = h("div", "mile-frame");
    frame.style.setProperty("--ar", pr.style.getPropertyValue("--ar"));
    if (p0.focus) frame.style.setProperty("--focus", p0.focus);
    const img = pr.querySelector("img");
    frame.appendChild(img);
    const wrap = h("div", "mile");
    const shadow = h("div", "mile-shadow"); shadow.appendChild(frame);
    const stamp = [M.labels[p0.who], fmtDate(p0)].filter(Boolean).join(" · ");
    const cap = h("div", "mile-cap", `<span class="stamp">${esc(stamp)}</span><span class="cap">${esc(p0.caption)}</span>`);
    wrap.append(shadow, cap);
    S.stage.appendChild(wrap);
    S.layout = () => { S.lead = 0.6 * S.H; S.travel = 1.3 * S.H; };
    S.update = (p) => {
      const r = smooth(p / 0.5), inset = (1 - r) * 50, c = smooth((p - 0.45) / 0.28);
      frame.style.clipPath = `inset(0 ${inset}% 0 ${inset}% round 3px)`;
      img.style.transform = `scale(${1.08 - 0.08 * r})`;
      shadow.style.transform = `translate3d(0,${(1 - r) * 24}px,0)`;
      cap.style.opacity = c;
      cap.style.transform = `translate3d(0,${(1 - c) * 14}px,0)`;
    };
  }

  // 5) Overlapping cluster: 2-3 prints fan out from the center, then tuck away.
  // The prints start piled in the middle (overlapping on purpose) and fan out into a
  // tidy grid worked out from their real sizes, so once they're spread out no print
  // ever covers another print's caption. Rows wrap on narrow phones; if the grid is
  // still too tall for the screen everything is scaled down a little.
  function cluster(sc) {
    const S = baseScene("cluster");
    const prints = sc.photos.slice(0, 3).map((p) => makePrint(p));
    prints.forEach((pr) => S.stage.appendChild(pr));
    const n = prints.length;
    let T = [], k = 1;
    const pack = (kk) => {
      const gap = Math.max(16, S.W * 0.035) * kk, maxRow = S.W * 0.94;
      const w = prints.map((pr) => pr.offsetWidth * kk), hh = prints.map((pr) => pr.offsetHeight * kk);
      const rows = [[]]; let rw = 0;
      prints.forEach((_, i) => {
        const cur = rows[rows.length - 1];
        if (cur.length && rw + gap + w[i] > maxRow) { rows.push([i]); rw = w[i]; }
        else { cur.push(i); rw += (cur.length > 1 ? gap : 0) + w[i]; }
      });
      const rowH = rows.map((r) => Math.max(...r.map((i) => hh[i])));
      const total = rowH.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
      let y = -total / 2; const pos = [];
      rows.forEach((r, ri) => {
        let x = -(r.reduce((a, i) => a + w[i], 0) + gap * (r.length - 1)) / 2;
        r.forEach((i) => { pos[i] = [x + w[i] / 2, y + rowH[ri] / 2]; x += w[i] + gap; });
        y += rowH[ri] + gap;
      });
      return { pos, total };
    };
    S.layout = () => {
      S.lead = 0.55 * S.H; S.travel = 1.9 * S.H;
      const first = pack(1);
      k = Math.min(1, (S.H * 0.92) / first.total);
      T = (k < 1 ? pack(k) : first).pos;
    };
    S.update = (p) => {
      const f = smooth(p / 0.32) * (1 - smooth((p - 0.78) / 0.22));    // 0 piled, 1 fanned out
      const appear = smooth(p / 0.12), gone = smooth((p - 0.86) / 0.14);
      prints.forEach((pr, i) => {
        const [x, y] = T[i] || [0, 0];
        const rot = (i % 2 ? 1 : -1) * (3 + (i % 3));
        const r = rot * f + (i - (n - 1) / 2) * 2 * (1 - f);
        pr.style.opacity = appear * (1 - gone);
        pr.style.transform = `translate(-50%,-50%) translate3d(${x * f}px,${y * f}px,0) rotate(${r}deg) scale(${(0.86 + 0.14 * f) * (1 - (1 - k) * f)})`;
      });
    };
  }

  const LAYOUTS = { drift, stack, track, milestone, cluster };

  /* ---------- build the page ---------- */
  const story = document.getElementById("story");
  const heroEl = h("section", "hero");
  const floaters = M.hero.photos.slice(0, 4).map((p) => {
    const fl = h("div", "fl");
    fl.appendChild(makePrint(p, { caption: false }));
    const img = fl.querySelector("img"); img.loading = "eager";
    return fl;
  });
  heroEl.append(...floaters);
  const copy = h("div", "hero-copy",
    `<h1>${esc(M.hero.title)}</h1><p class="sub">${esc(M.hero.subtitle)}</p><p class="cue">${esc(M.hero.cue)}<span aria-hidden="true">↓</span></p>`);
  heroEl.appendChild(copy);
  story.appendChild(heroEl);

  M.chapters.forEach((ch, ci) => {
    const sec = h("section", "chapter" + (ci % 2 ? " tint" : ""));
    sec.appendChild(h("div", "intro",
      `<div class="intro-in"><p class="kicker rv">${esc(ch.years)}</p><h2 class="rv">${esc(ch.title)}</h2><p class="note rv">${esc(ch.note)}</p></div>`));
    ch.scenes.forEach((sc) => { const mk = LAYOUTS[sc.layout]; if (mk) { mk(sc); sec.appendChild(scenes[scenes.length - 1].el); } });
    story.appendChild(sec);
  });

  const L = M.letter;
  const finale = h("section", "finale",
    `<div class="glow"></div><article class="letter rv"><h3>${esc(L.greeting)}</h3>` +
    L.body.map((t) => `<p>${esc(t)}</p>`).join("") +
    `<p class="sig">${esc(L.signature)}</p><button class="replay" type="button">${esc(L.replay)} ↑</button></article>`);
  story.appendChild(finale);
  const glow = finale.querySelector(".glow");
  finale.querySelector(".replay").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ---------- the journey thread (draws itself as you scroll) ---------- */
  const svg = document.getElementById("journey"), thread = document.getElementById("thread"), heart = document.getElementById("thread-heart");
  let len = 1, y0 = 0, y1 = 1;
  function buildThread() {
    const W = story.clientWidth, Ht = story.offsetHeight;            // offsetHeight ignores the svg itself
    svg.setAttribute("viewBox", `0 0 ${W} ${Ht}`);
    y0 = heroEl.offsetHeight * 0.8; y1 = finale.offsetTop + 90;
    const A = W < 640 ? W * 0.1 : Math.min(W * 0.12, 170), period = W < 640 ? 520 : 760;
    let d = "";
    for (let y = y0; y <= y1; y += 24) d += `${d ? "L" : "M"}${(W / 2 + A * Math.sin(((y - y0) / period) * 2 * Math.PI)).toFixed(1)} ${y.toFixed(1)}`;
    thread.setAttribute("d", d);
    len = thread.getTotalLength();
    thread.style.strokeDasharray = len;
  }
  function drawThread() {
    const f = reduce ? 1 : clamp((scrollY + innerHeight * 0.6 - y0) / (y1 - y0));
    thread.style.strokeDashoffset = len * (1 - f);
    const pt = thread.getPointAtLength(len * f);
    heart.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    heart.style.opacity = f > 0.002 && f < 0.995 ? 1 : 0;
  }

  /* ---------- the scroll loop ---------- */
  function frame() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    if (y < vh * 1.3) {                                              // hero parallax + title fade
      floaters.forEach((fl, i) => { fl.style.transform = `translate3d(0,${-y * [0.18, 0.42, 0.3, 0.55][i]}px,0)`; });
      copy.style.opacity = 1 - clamp(y / (vh * 0.65));
    }
    for (const S of scenes) {
      const top = S.el.getBoundingClientRect().top;
      if (top > vh * 1.2 || top < -(S.travel + S.H) - vh * 0.2) continue;   // off-screen: skip
      S.update(clamp((S.lead - top) / (S.travel + S.lead)));
    }
    glow.style.opacity = smooth((vh - finale.getBoundingClientRect().top) / (vh * 0.9));
    drawThread();
  }
  let ticking = false;
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  function layoutAll() {
    if (!reduce) scenes.forEach((S) => {
      S.W = S.stage.clientWidth; S.H = S.stage.clientHeight;
      S.layout();
      S.el.style.height = S.H + S.travel + "px";
    });
    buildThread();
    frame();
  }

  /* ---------- lazy loading, reveals, resize ---------- */
  const warm = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.querySelectorAll("img").forEach((i) => (i.loading = "eager")); warm.unobserve(e.target); }
  }), { rootMargin: "250% 0px" });
  scenes.forEach((S) => warm.observe(S.el));

  const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); } }), { threshold: 0.3 });
  document.querySelectorAll(".rv").forEach((e) => reveal.observe(e));

  let sizeKey = "";
  let timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {                                       // ignore mobile address-bar wobble
      const k = innerWidth + "x" + (scenes[0] ? scenes[0].stage.clientHeight : 0);
      if (k !== sizeKey) { sizeKey = k; layoutAll(); }
    }, 150);
  });
  if (!reduce) addEventListener("scroll", request, { passive: true });

  sizeKey = innerWidth + "x" + (scenes[0] ? scenes[0].stage.clientHeight : 0);
  layoutAll();
  addEventListener("load", layoutAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);
})();
