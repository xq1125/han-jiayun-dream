/* ═══════════ 管理面板：用 GitHub token 免代码编辑网站 ═══════════
   用法：网址后面加 ?admin（如 index.html?admin）
   token 只存在你自己的浏览器 localStorage，不会上传到任何第三方
═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  if (!location.search.includes("admin")) return;
  const P = window.PORTFOLIO;
  const LS_T = "h jy gh token", LS_R = "h jy gh repo";
  const repo = () => localStorage.getItem(LS_R) || "xq1125/han-jiayun-dream";
  const token = () => localStorage.getItem(LS_T) || "";
  let shaCache = {};

  const css = document.createElement("style");
  css.textContent = `
  .adm-fab{position:fixed;left:18px;bottom:18px;z-index:120;width:46px;height:46px;border-radius:50%;
    border:1px solid rgba(232,114,44,.6);background:#1E1B16;color:#E8722C;font-size:20px;cursor:pointer}
  .adm-panel{position:fixed;right:0;top:0;bottom:0;z-index:121;width:min(430px,94vw);display:flex;flex-direction:column;
    background:#171512;border-left:1px solid rgba(242,237,226,.15);color:#F2EDE2;font-size:13px;
    transform:translateX(105%);transition:transform .45s cubic-bezier(.19,1,.22,1);box-shadow:-30px 0 80px rgba(0,0,0,.6)}
  .adm-panel.open{transform:none}
  .adm-head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid rgba(242,237,226,.12)}
  .adm-head b{font-size:15px;letter-spacing:.1em}
  .adm-x{background:none;border:1px solid rgba(242,237,226,.25);color:#F2EDE2;width:30px;height:30px;border-radius:50%}
  .adm-tabs{display:flex;gap:6px;padding:10px 14px;border-bottom:1px solid rgba(242,237,226,.1)}
  .adm-tabs button{flex:1;background:none;border:1px solid rgba(242,237,226,.18);color:rgba(242,237,226,.6);
    border-radius:99px;padding:7px 0;font-size:12.5px}
  .adm-tabs button.on{background:#E8722C;border-color:#E8722C;color:#fff}
  .adm-body{flex:1;overflow-y:auto;padding:16px 18px 90px}
  .adm-body label{display:block;margin-bottom:10px;color:rgba(242,237,226,.55);font-size:12px}
  .adm-body input,.adm-body textarea,.adm-body select{display:block;width:100%;margin-top:4px;padding:8px 10px;
    background:#232019;border:1px solid rgba(242,237,226,.16);border-radius:8px;color:#F2EDE2;font-size:13px;font-family:inherit}
  .adm-body textarea{min-height:74px;line-height:1.7}
  .adm-btn{background:#E8722C;color:#fff;border:none;border-radius:99px;padding:10px 22px;font-size:13px;margin:6px 8px 6px 0}
  .adm-btn.gray{background:#232019;border:1px solid rgba(242,237,226,.2);color:#F2EDE2}
  .adm-btn.red{background:#8A3B2E;color:#fff}
  .adm-row{display:flex;gap:8px}.adm-row label{flex:1}
  .adm-item{border:1px solid rgba(242,237,226,.12);border-radius:10px;padding:12px;margin-bottom:12px}
  .adm-status{padding:10px 18px;border-top:1px solid rgba(242,237,226,.12);font-size:12px;color:rgba(242,237,226,.6);min-height:40px}
  .adm-status.ok{color:#8FA38C}.adm-status.err{color:#E0726A}
  .adm-hint{background:rgba(232,114,44,.08);border:1px dashed rgba(232,114,44,.4);border-radius:8px;padding:10px 12px;margin-bottom:14px;line-height:1.8;color:rgba(242,237,226,.75)}`;
  document.head.appendChild(css);

  const fab = Object.assign(document.createElement("button"), { className: "adm-fab", textContent: "⚙", title: "管理面板" });
  document.body.appendChild(fab);
  const panel = document.createElement("aside");
  panel.className = "adm-panel";
  panel.innerHTML = `
    <div class="adm-head"><b>⚙ 管理面板</b><button class="adm-x" id="admX">×</button></div>
    <div class="adm-tabs"><button data-t="works" class="on">作品</button><button data-t="content">内容</button><button data-t="set">设置</button></div>
    <div class="adm-body" id="admBody"></div>
    <div class="adm-status" id="admStatus">未连接</div>`;
  document.body.appendChild(panel);
  const body = panel.querySelector("#admBody"), status = panel.querySelector("#admStatus");
  fab.addEventListener("click", () => panel.classList.add("open"));
  panel.querySelector("#admX").addEventListener("click", () => panel.classList.remove("open"));
  let tab = "works";
  $$(".adm-tabs button", panel).forEach(b => b.addEventListener("click", () => {
    $$(".adm-tabs button", panel).forEach(x => x.classList.toggle("on", x === b));
    tab = b.dataset.t; render();
  }));
  function $$(s, c) { return Array.from((c || document).querySelectorAll(s)); }
  function say(msg, cls) { status.textContent = msg; status.className = "adm-status " + (cls || ""); }

  /* ── GitHub API ── */
  async function api(path, opts) {
    const r = await fetch("https://api.github.com" + path, Object.assign({
      headers: { Authorization: "Bearer " + token(), Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" }
    }, opts || {}));
    if (!r.ok) throw new Error("HTTP " + r.status + " " + (await r.text()).slice(0, 120));
    return r.json();
  }
  function b64(str) { const bytes = new TextEncoder().encode(str); let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); }
  async function putFile(path, content, msg) {
    let sha = shaCache[path];
    if (!sha) { try { sha = (await api("/repos/" + repo() + "/contents/" + path)).sha; } catch (e) { sha = null; } }
    const res = await api("/repos/" + repo() + "/contents/" + path, { method: "PUT",
      body: JSON.stringify({ message: msg, content: content, sha: sha }) });
    shaCache[path] = res.content.sha;
    return res;
  }
  async function saveData() {
    if (!token()) { say("请先在「设置」里填 token", "err"); return; }
    say("正在提交到 GitHub…");
    try {
      const src = "/* 由管理面板生成 */\nwindow.PORTFOLIO = " + JSON.stringify(P, null, 2) + ";\n";
      await putFile("js/data.js", b64(src), "admin: 更新内容 " + new Date().toLocaleString("zh-CN"));
      say("✅ 已提交！约 1 分钟后线上生效，刷新可见", "ok");
    } catch (e) { say("❌ 提交失败：" + e.message, "err"); }
  }

  /* ── 表单工具 ── */
  function field(label, key, obj, opts) {
    const l = document.createElement("label");
    l.innerHTML = label;
    let inp;
    if (opts && opts.rows) { inp = document.createElement("textarea"); inp.rows = opts.rows; }
    else if (opts && opts.select) { inp = document.createElement("select"); opts.select.forEach(o => inp.appendChild(new Option(o, o))); }
    else inp = document.createElement("input");
    inp.value = (opts && opts.get ? opts.get() : obj[key]) ?? "";
    inp.addEventListener("input", () => { if (opts && opts.set) opts.set(inp.value); else obj[key] = inp.value; });
    if (opts && opts.select) inp.value = (opts.get ? opts.get() : obj[key]);
    l.appendChild(inp);
    return l;
  }
  function btn(txt, cls, fn) { const b = document.createElement("button"); b.className = "adm-btn " + (cls || ""); b.textContent = txt; b.addEventListener("click", fn); return b; }

  /* ── 作品页 ── */
  let curWork = 0;
  function renderWorks() {
    body.innerHTML = "";
    body.appendChild(Object.assign(document.createElement("div"), { className: "adm-hint",
      innerHTML: "选择作品 → 修改 → 底部保存。图片可<b>直接上传</b>到仓库。想加新分类：在分类下拉旁「＋分类」。" }));
    const sel = document.createElement("label");
    sel.innerHTML = "当前作品";
    const dd = document.createElement("select");
    P.works.forEach((w, i) => dd.appendChild(new Option((+i + 1) + ". " + w.title, i)));
    dd.value = curWork;
    dd.addEventListener("change", () => { curWork = +dd.value; renderWorks(); });
    sel.appendChild(dd); body.appendChild(sel);
    const w = P.works[curWork];
    if (!w) { body.appendChild(btn("＋ 新建作品", "", () => { P.works.push({ id: "w" + Date.now(), title: "新作品", sub: "", cat: P.categories[0], year: "2026", desc: "", tags: [], images: [] }); curWork = P.works.length - 1; renderWorks(); })); return; }
    body.appendChild(field("标题", "title", w));
    body.appendChild(field("副标题", "sub", w));
    const catWrap = document.createElement("div"); catWrap.className = "adm-row";
    catWrap.appendChild(field("分类", "cat", w, { select: P.categories }));
    const addCat = btn("＋分类", "gray", () => { const c = prompt("新分类名称（如：插画）"); if (c) { P.categories.push(c); renderWorks(); } });
    catWrap.appendChild(addCat); body.appendChild(catWrap);
    body.appendChild(field("年份", "year", w));
    body.appendChild(field("详细介绍", "desc", w, { rows: 4 }));
    body.appendChild(field("标签（逗号分隔）", "tags", w, { get: () => w.tags.join("，"), set: v => w.tags = v.split(/[,，]/).map(x => x.trim()).filter(Boolean) }));
    body.appendChild(field("链接地址（可空）", "url", w, { get: () => w.link ? w.link.url : "", set: v => { if (v) w.link = w.link || {}; if (v) w.link.url = v; else delete w.link; } }));
    body.appendChild(field("链接文字", "llabel", w, { get: () => w.link ? w.link.label : "", set: v => { if (w.link) w.link.label = v; } }));
    /* 图片 */
    const imgBox = document.createElement("div"); imgBox.className = "adm-item";
    imgBox.innerHTML = "<b>图片（第一张为封面）</b>";
    w.images.forEach((src, i) => {
      const row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px";
      row.innerHTML = `<img src="${src}" style="width:64px;border-radius:6px"><span style="flex:1;font-size:11px;word-break:break-all">${src}</span>`;
      const rm = btn("删除", "gray", () => { w.images.splice(i, 1); renderWorks(); }); rm.style.padding = "6px 12px";
      row.appendChild(rm); imgBox.appendChild(row);
    });
    const up = document.createElement("input");
    up.type = "file"; up.accept = "image/*"; up.multiple = true; up.style.cssText = "margin-top:10px";
    up.addEventListener("change", async () => {
      if (!token()) { say("请先在「设置」填 token", "err"); return; }
      say("正在上传 " + up.files.length + " 张图…");
      try {
        for (const f of up.files) {
          const b64s = await new Promise(res => { const r2 = new FileReader(); r2.onload = () => res(r2.result.split(",")[1]); r2.readAsDataURL(f); });
          const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
          const path = "assets/works/u" + Date.now() + Math.floor(Math.random() * 900 + 100) + "." + ext;
          await putFile(path, b64s.replace(/\n/g, ""), "admin: 上传图片 " + path);
          w.images.push(path);
        }
        say("✅ 图片已上传", "ok"); renderWorks();
      } catch (e) { say("上传失败：" + e.message, "err"); }
    });
    imgBox.appendChild(up); body.appendChild(imgBox);
    const bar = document.createElement("div");
    bar.appendChild(btn("＋ 新建作品", "gray", () => { P.works.push({ id: "w" + Date.now(), title: "新作品", sub: "", cat: P.categories[0], year: "2026", desc: "", tags: [], images: [] }); curWork = P.works.length - 1; renderWorks(); }));
    bar.appendChild(btn("删除本作品", "red", () => { if (confirm("确定删除《" + w.title + "》？")) { P.works.splice(curWork, 1); curWork = 0; renderWorks(); } }));
    bar.appendChild(btn("💾 保存到 GitHub", "", saveData));
    body.appendChild(bar);
  }

  /* ── 内容页 ── */
  function renderContent() {
    body.innerHTML = "";
    const m = P.meta;
    body.appendChild(field("姓名", "name", m));
    body.appendChild(field("职位定位", "role", m));
    body.appendChild(field("一句话品牌语", "tagline", m));
    body.appendChild(field("成分一句话", "line", m));
    body.appendChild(field("求职状态行", "status", m));
    body.appendChild(field("跑马灯关键词（逗号分隔）", "marquee", P, { rows: 2, get: () => P.marquee.join("，"), set: v => P.marquee = v.split(/[,，]/).map(x => x.trim()).filter(Boolean) }));
    body.appendChild(field("关于我（一段一行）", "intro", P.about, { rows: 5, get: () => P.about.intro.join("\n"), set: v => P.about.intro = v.split("\n").filter(Boolean) }));
    body.appendChild(field("页脚一句话", "footer", P));
    /* 数据条 */
    const sb = document.createElement("div"); sb.className = "adm-item"; sb.innerHTML = "<b>数据条</b>";
    P.stats.forEach((s, i) => {
      const row = document.createElement("div"); row.className = "adm-row"; row.style.marginTop = "8px";
      row.appendChild(field("数字", "num", s, { get: () => s.num, set: v => s.num = parseFloat(v) || 0 }));
      row.appendChild(field("后缀", "suffix", s));
      row.appendChild(field("说明", "label", s));
      sb.appendChild(row);
    });
    sb.appendChild(btn("＋加一条", "gray", () => P.stats.push({ num: 0, suffix: "", label: "新数据" })));
    sb.appendChild(btn("保存内容", "", saveData));
    body.appendChild(sb);
    /* 经历 */
    const eb = document.createElement("div"); eb.className = "adm-item"; eb.innerHTML = "<b>实践经历</b>";
    P.experience.forEach((x, i) => {
      const item = document.createElement("div"); item.className = "adm-item";
      item.appendChild(field("机构", "org", x));
      item.appendChild(field("角色", "role", x));
      item.appendChild(field("时间", "period", x));
      item.appendChild(field("要点（一行一条）", "bullets", x, { rows: 4, get: () => x.bullets.join("\n"), set: v => x.bullets = v.split("\n").filter(Boolean) }));
      item.appendChild(btn("删除这段", "red", () => { P.experience.splice(i, 1); renderContent(); }));
      eb.appendChild(item);
    });
    eb.appendChild(btn("＋加一段经历", "gray", () => P.experience.push({ org: "新机构", role: "角色", period: "2026", bullets: ["要点"] })));
    eb.appendChild(btn("保存内容", "", saveData));
    body.appendChild(eb);
    /* 联系 */
    const cb = document.createElement("div"); cb.className = "adm-item"; cb.innerHTML = "<b>联系方式</b>";
    cb.appendChild(field("邮箱", "email", P.contact));
    cb.appendChild(field("微信", "wechat", P.contact));
    cb.appendChild(field("坐标", "location", P.contact));
    cb.appendChild(field("备注", "note", P.contact));
    cb.appendChild(btn("保存内容", "", saveData));
    body.appendChild(cb);
  }

  /* ── 设置页 ── */
  function renderSet() {
    body.innerHTML = "";
    body.appendChild(Object.assign(document.createElement("div"), { className: "adm-hint", innerHTML:
      "Token 获取：GitHub 头像 → Settings → Developer settings → <b>Personal access tokens (classic)</b> → Generate new token → 勾选 <b>repo</b> 权限 → 复制 ghp_ 开头串粘贴到这里。<br>Token 只保存在你这台电脑的浏览器里。<a href='https://github.com/settings/tokens/new?scopes=repo&description=portfolio-admin' target='_blank' style='color:#E8722C'>点此直达创建页 →</a>" }));
    const t = document.createElement("label"); t.innerHTML = "GitHub Token";
    const ti = document.createElement("input"); ti.type = "password"; ti.placeholder = "ghp_…"; ti.value = token();
    ti.addEventListener("input", () => localStorage.setItem(LS_T, ti.value.trim()));
    t.appendChild(ti); body.appendChild(t);
    const r = document.createElement("label"); r.innerHTML = "仓库（owner/名字）";
    const ri = document.createElement("input"); ri.value = repo();
    ri.addEventListener("input", () => localStorage.setItem(LS_R, ri.value.trim()));
    r.appendChild(ri); body.appendChild(r);
    body.appendChild(btn("测试连接", "gray", async () => {
      say("测试中…");
      try { const res = await api("/repos/" + repo() + "/contents/js/data.js"); shaCache["js/data.js"] = res.sha; say("✅ 连接成功，可以保存了", "ok"); }
      catch (e) { say("❌ " + e.message, "err"); }
    }));
    body.appendChild(btn("💾 立即保存当前内容", "", saveData));
    body.appendChild(btn("退出管理模式", "red", () => {
      localStorage.removeItem(LS_T);
      const u = new URL(location); u.search = ""; location = u;
    }));
  }

  function render() { ({ works: renderWorks, content: renderContent, set: renderSet })[tab](); }
  render();
})();
