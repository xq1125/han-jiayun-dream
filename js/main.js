/* ═══════════ 韩佳韵 · 求职作品集 主引擎 ═══════════ */
(function () {
  "use strict";
  const P = window.PORTFOLIO;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };

  /* ── 揭幕 ── */
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("ready")));

  /* ── 文案注入 ── */
  $("#heroName").textContent = P.meta.name;
  $("#heroRole").textContent = P.meta.role;
  $("#heroTag").textContent = P.meta.tagline;
  $("#heroStatus").textContent = P.meta.status;
  $("#heroLine").textContent = P.meta.line;
  $("#footLine").textContent = P.footer;

  /* ── 跑马灯 ── */
  const mq = P.marquee.map(m => `<span><i>✦</i>${m}</span>`).join("");
  $("#mqTrack").innerHTML = mq + mq;

  /* ── 数据条（滚动到才计数） ── */
  const statsRow = $("#statsRow");
  P.stats.forEach(s => {
    const d = el("div", "stat");
    d.innerHTML = `<b><span class="n" data-num="${s.num}" data-dec="${s.dec || 0}">0</span><i>${s.suffix}</i></b><span>${s.label}</span>`;
    statsRow.appendChild(d);
  });
  const countObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countObs.unobserve(e.target);
    const nEl = $(".n", e.target), target = +nEl.dataset.num, dec = +nEl.dataset.dec || 0;
    if (REDUCED) { nEl.textContent = target.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
      nEl.textContent = (target * ease).toFixed(dec);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: .5 });
  $$(".stat", statsRow).forEach(s => countObs.observe(s));

  /* ── 关于 ── */
  $("#aboutText").innerHTML = P.about.intro.map(p => `<p>${p}</p>`).join("");
  $("#aboutFacts").innerHTML = P.about.facts.map(f => `<div><b>${f.k}</b><span>${f.v}</span></div>`).join("");
  const sk = P.skills;
  $("#skillsBox").innerHTML =
    `<div class="chip-group"><em>设计工具</em>${sk.design.map(x => `<span class="chip">${x}</span>`).join("")}</div>
     <div class="chip-group"><em>AI 工具</em>${sk.ai.map(x => `<span class="chip">${x}</span>`).join("")}</div>
     <div class="chip-group"><em>综合能力</em>${sk.soft.map(x => `<span class="chip">${x}</span>`).join("")}</div>`;
  $("#awardsBox").innerHTML = P.awards.map(a =>
    `<div><b>${a.title}</b><em>${[a.period, a.note].filter(Boolean).join(" · ")}</em></div>`).join("");

  /* ── 全屏查看器 ── */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCount = $("#lbCount"), lbThumbs = $("#lbThumbs"), lbFig = $("#lbFig");
  let lbList = [], lbIdx = 0;
  function lbShow(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    lbImg.src = lbList[lbIdx];
    lbCount.textContent = (lbIdx + 1) + " / " + lbList.length;
    $$("img", lbThumbs).forEach((t, j) => t.classList.toggle("on", j === lbIdx));
  }
  function lbOpen(images, i) {
    lbList = images;
    lbThumbs.innerHTML = images.map((s, j) => `<img src="${s}" data-j="${j}" alt="">`).join("");
    $$("img", lbThumbs).forEach(t => t.addEventListener("click", () => lbShow(+t.dataset.j)));
    lb.hidden = false; document.body.style.overflow = "hidden"; lbShow(i);
  }
  function lbClose() { lb.hidden = true; document.body.style.overflow = ""; }
  $("#lbX").addEventListener("click", lbClose);
  $("#lbPrev").addEventListener("click", () => lbShow(lbIdx - 1));
  $("#lbNext").addEventListener("click", () => lbShow(lbIdx + 1));
  lb.addEventListener("click", e => { if (e.target === lb || e.target === lbFig) lbClose(); });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbShow(lbIdx - 1);
    if (e.key === "ArrowRight") lbShow(lbIdx + 1);
  });

  /* ── 作品：筛选 + 原地展开 ── */
  const grid = $("#grid"), filters = $("#filters");
  const cats = ["全部", ...P.categories];
  cats.forEach((c, i) => {
    const b = el("button", i === 0 ? "on" : "", c);
    b.addEventListener("click", () => {
      $$(".filters button").forEach(x => x.classList.toggle("on", x === b));
      $$(".work", grid).forEach(w => w.classList.toggle("hide", c !== "全部" && w.dataset.cat !== c));
      closeWork();
    });
    filters.appendChild(b);
  });

  let openCard = null;
  function closeWork() { if (openCard) { openCard.classList.remove("open"); const i = $(".w-more i", openCard); if (i) i.textContent = "展开 +"; openCard = null; } }
  P.works.forEach(w => {
    const card = el("article", "work");
    card.dataset.cat = w.cat;
    card.innerHTML = `
      <div class="w-thumb"><span class="w-cat">${w.cat}</span><span class="w-year">${w.year}</span>
        <img src="${w.images[0]}" alt="${w.title}" loading="lazy" onerror="this.remove()"></div>
      <div class="w-body"><h3>${w.title}</h3><p>${w.sub}</p>
        <div class="w-more"><span>${w.images.length} 张内容</span><i>展开 +</i></div></div>
      <div class="w-detail"><div class="w-detail-in"><div class="wd-grid">
        <div class="wd-imgs">${w.images.map(src => `<img src="${src}" alt="" loading="lazy" onerror="this.remove()">`).join("")}</div>
        <div class="wd-info"><p>${w.desc}</p>
          <div class="tags">${w.tags.map(t => `<span>${t}</span>`).join("")}</div>
          ${w.link ? `<a class="wd-link" href="${w.link.url}" target="_blank" rel="noopener">${w.link.label}</a>` : ""}
        </div></div>
        <button class="wd-close" type="button">收起 −</button></div></div>`;
    card.addEventListener("click", e => {
      const im = e.target.closest(".wd-imgs img");
      if (im && card.classList.contains("open")) { lbOpen(w.images, $$(".wd-imgs img", card).indexOf(im)); return; }
      if (e.target.closest(".wd-link") || e.target.closest(".wd-close")) { closeWork(); return; }
      if (card === openCard) return;
      closeWork();
      openCard = card; card.classList.add("open");
      const ic = $(".w-more i", card); if (ic) ic.textContent = "收起 −";
      setTimeout(() => card.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }), 80);
    });
    grid.appendChild(card);
  });

  /* ── 经历 ── */
  $("#expList").innerHTML = P.experience.map(x => `
    <div class="exp reveal"><div class="exp-head"><h3>${x.org}<span>${x.role}</span></h3><em>${x.period}</em></div>
    <ul>${x.bullets.map(b => `<li>${b}</li>`).join("")}</ul></div>`).join("");

  /* ── 联系 ── */
  const mail = $("#mailLink");
  mail.textContent = P.contact.email;
  mail.href = "mailto:" + P.contact.email;
  $("#contactRow").innerHTML = `<span><b>微信</b> ${P.contact.wechat}</span><span><b>坐标</b> ${P.contact.location}</span><span>${P.contact.note}</span>`;

  /* ── 滚动入场 ── */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); revObs.unobserve(e.target); }
  }), { threshold: .12 });
  function watchReveal() { $$(".reveal:not(.in)").forEach(x => revObs.observe(x)); }
  watchReveal(); setTimeout(watchReveal, 200);

  /* ── 玻璃盒 3D 跟随鼠标 ── */
  const box = $("#glassBox");
  if (box && !REDUCED && matchMedia("(pointer:fine)").matches) {
    addEventListener("mousemove", e => {
      const cx = e.clientX / innerWidth - .5, cy = e.clientY / innerHeight - .5;
      box.style.transform = `rotateX(${8 - cy * 10}deg) rotateY(${-10 + cx * 14}deg)`;
    });
  }

  /* ── Hero 运镜：滚动时文字上移、玻璃盒旋转拉远 ── */
  if (!REDUCED) {
    const hl = $("#heroLeft"), hr = $("#heroRight");
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = scrollY, vh = innerHeight;
        if (y < vh * 1.2) {
          hl.style.transform = `translateY(${y * .22}px)`;
          hl.style.opacity = Math.max(0, 1 - y / (vh * .75));
          hr.style.transform = `translateY(${y * .1}px) scale(${Math.max(.86, 1 - y / vh * .14)})`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ── 自定义光标 ── */
  const cur = $("#cursor");
  if (cur && matchMedia("(pointer:fine)").matches && !REDUCED) {
    let tx = 0, ty = 0, px = 0, py = 0;
    addEventListener("mousemove", e => { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); });
    (function loop() {
      px += (tx - px) * .18; py += (ty - py) * .18;
      cur.style.transform = `translate(${px}px,${py}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", e => {
      cur.classList.toggle("big", !!e.target.closest("a,button,.work"));
    });
  }
})();
