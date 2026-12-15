/* SOQ - Нэрж Гэр Ахуй — simple menu app */
(() => {
  "use strict";
  const D = window.NERJ, C = D.config;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = n => n.toLocaleString("en-US") + C.currency;
  const byId = id => D.products.find(p => p.id === id || (p.code && p.code.toLowerCase() === String(id).toLowerCase()));
  const lock = on => document.body.classList.toggle("lock", on);

  /* ---------- static fills ---------- */
  $$("[data-phone]").forEach(e => e.textContent = C.phoneDisplay);
  $$("[data-phone-link]").forEach(e => e.href = "tel:+976" + C.phone);
  $("#year").textContent = new Date().getFullYear();
  $("#contactLinks").innerHTML =
    `<a class="btn btn-ghost" href="sms:+976${C.phone}">SMS бичих</a>` +
    (C.facebook ? `<a class="btn btn-ghost" href="${C.facebook}" target="_blank" rel="noopener">Facebook</a>` : "") +
    (C.messenger ? `<a class="btn btn-ghost" href="https://m.me/${C.messenger}" target="_blank" rel="noopener">Messenger</a>` : "");

  /* ---------- helpers ---------- */
  const tags = p => {
    if (p.status === "soon") return `<span class="tag tag-soon">Тун удахгүй</span>`;
    let t = p.customizable ? `<span class="tag tag-custom">Өөрчлөх боломжтой</span>` : `<span class="tag tag-std">Стандарт</span>`;
    if (p.isNew) t += `<span class="tag tag-new">Шинэ</span>`;
    return t;
  };
  const price = p => {
    if (p.status === "soon") return { cls: "soon", html: "Тун удахгүй" };
    if (p.price == null) return { cls: "neg", html: "Үнэ тохиролцоно" };
    return { cls: "", html: fmt(p.price) + (p.priceFrom ? "<small>-с эхэлнэ</small>" : "") + (p.negotiable ? "<small> · тохиролцоно</small>" : "") };
  };
  const ART = {
    puzzle: `<svg viewBox="0 0 200 140"><path d="M20 30h50c0-14 20-14 20 0h50v35c14 0 14 20 0 20v35H90c0-14-20-14-20 0H20V85c14 0 14-20 0-20z"/><path d="M150 30l30-14v84l-30 20"/><path d="M20 30l30-14h100"/></svg>`,
    knife: `<svg viewBox="0 0 220 120"><path d="M20 70c40-34 100-52 180-50-20 26-60 46-112 52z"/><path d="M88 72l-10 22c-4 8-14 12-24 10l-20-4c-8-2-10-10-4-16l18-18"/><circle cx="54" cy="88" r="9"/><path d="M70 60l40-10"/></svg>`,
    ger: `<svg viewBox="0 0 200 140"><path d="M30 70l70-40 70 40"/><path d="M30 70v50h140V70"/><path d="M88 34h24"/><path d="M88 120V88h24v32"/><path d="M30 90l20 10 20-10 20 10M110 100l20-10 20 10 20-10"/></svg>`
  };

  /* ---------- tabs + list ---------- */
  const tabs = $("#tabs"), list = $("#list");
  tabs.innerHTML = D.categories.map(c =>
    `<button class="tab" role="tab" data-cat="${c.id}" aria-selected="false">${c.name}<small>${D.products.filter(p => p.cat === c.id).length}</small></button>`).join("");

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 })
    : null;

  let cat = null;
  function showCat(id) {
    if (cat === id) return;
    cat = id;
    $$(".tab").forEach(t => {
      const on = t.dataset.cat === id;
      t.setAttribute("aria-selected", on);
      if (on) t.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    });
    $("#catNote").textContent = D.categories.find(c => c.id === id).note;
    renderItems(D.products.filter(p => p.cat === id));
  }
  function renderItems(items) {
    list.innerHTML = items.map(p => {
      const pr = price(p);
      return `<a class="item" href="#${p.code || "p/" + p.id}">
        <div class="item-img"><span class="code">${p.code || ""}</span>${p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async">` : ART[p.art] || ""}</div>
        <div class="item-body">
          <div class="item-tags">${tags(p)}</div>
          <h3 class="item-name">${p.name}</h3>
          <div class="item-price ${pr.cls}">${pr.html}</div>
        </div>
      </a>`;
    }).join("") || `<p class="empty">Олдсонгүй. Кодоо шалгаад дахин оролдоно уу.</p>`;
    $$(".item", list).forEach((el, i) => {
      el.style.transitionDelay = Math.min(i, 5) * 60 + "ms";
      io ? io.observe(el) : el.classList.add("in");
    });
    setTimeout(() => $$(".item", list).forEach(el => el.classList.add("in")), 1800); // never leave a card hidden
  }
  tabs.onclick = e => { const t = e.target.closest(".tab"); if (t) { search.value = ""; cat = null; showCat(t.dataset.cat); } };

  /* ---------- search by code or name ---------- */
  const search = $("#search");
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    if (!q) { const c = cat; cat = null; showCat(c || D.categories[0].id); return; }
    $$(".tab").forEach(t => t.setAttribute("aria-selected", "false"));
    $("#catNote").textContent = "Хайлтын үр дүн";
    renderItems(D.products.filter(p => (p.code || "").toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q) || (p.sub || "").toLowerCase().includes(q)));
  });
  search.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const p = byId(search.value.trim()); if (p) { location.hash = p.code || "p/" + p.id; search.blur(); }
  });

  /* ---------- product sheet ---------- */
  const sheet = $("#sheet");
  let cur = null, picks = {};
  function openSheet(id) {
    const p = byId(id); if (!p) return;
    cur = p; picks = {};
    const pr = price(p);
    $("#sTags").innerHTML = tags(p);
    $("#sTitle").textContent = p.name;
    $("#sCode").textContent = p.code ? "Код: " + p.code : "";
    const sp = $("#sPrice"); sp.className = "s-price " + pr.cls; sp.innerHTML = pr.html;
    $("#sDesc").textContent = p.desc || "";
    $("#sSpecs").innerHTML = Object.entries(p.specs || {}).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
    $("#sOpts").innerHTML = p.customizable && p.options && p.options.length
      ? p.options.map((o, i) => `<div><div class="opt-l">${o.label}</div><div class="chips">${o.values.map(v => `<button class="chip" data-o="${i}" data-v="${v}">${v}</button>`).join("")}</div></div>`).join("")
      : (p.status !== "soon" && !p.customizable ? `<p class="std-note">Стандарт бүтээгдэхүүн. Байгаагаараа зарагдана.</p>` : "");
    $("#sNoteWrap").style.display = p.customizable ? "" : "none";
    $("#sNote").value = "";
    const imgs = p.img ? [p.img, ...(p.gallery || [])] : [];
    $(".s-main").innerHTML = imgs.length ? `<img id="sImg" src="${imgs[0]}" alt="${p.name}">` : `<div style="display:grid;place-items:center;height:100%" class="item-img">${ART[p.art] || ""}</div>`;
    $("#sThumbs").innerHTML = imgs.length > 1 ? imgs.map((s, i) => `<button class="${i ? "" : "on"}" data-src="${s}" aria-label="Зураг ${i + 1}"><img src="${s}" alt=""></button>`).join("") : "";
    const add = $("#sAdd");
    add.textContent = p.status === "soon" ? "Мэдэгдэл авах" : "Жагсаалтад нэмэх";
    sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false"); lock(true);
    $(".sheet-scroll", sheet).scrollTop = 0;
  }
  function closeSheet() {
    sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true"); lock(false);
    if (location.hash.length > 1 && location.hash !== "#menu" && location.hash !== "#contact") history.replaceState(null, "", location.pathname + location.search);
  }
  $("#sThumbs").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#sThumbs button").forEach(x => x.classList.toggle("on", x === b));
    $("#sImg").src = b.dataset.src;
  };
  $("#sOpts").onclick = e => {
    const c = e.target.closest(".chip"); if (!c) return;
    const o = c.dataset.o, on = !c.classList.contains("on");
    $$(`.chip[data-o="${o}"]`, $("#sOpts")).forEach(x => x.classList.remove("on"));
    if (on) { c.classList.add("on"); picks[o] = c.dataset.v; } else delete picks[o];
  };
  $("#sAdd").onclick = () => {
    if (cur.status === "soon") {
      if (C.facebook) window.open(C.facebook, "_blank"); else toast("Манай Facebook хуудсыг дагаарай!");
      return;
    }
    const opts = Object.entries(picks).map(([i, v]) => `${cur.options[i].label}: ${v}`);
    const note = $("#sNote").value.trim(); if (note) opts.push(note);
    const same = order.find(it => it.id === cur.id && it.opts.join("|") === opts.join("|"));
    if (same) same.qty++; else order.push({ id: cur.id, qty: 1, opts });
    save(); closeSheet(); toast("Жагсаалтад нэмэгдлээ ✓");
    const b = $("#openList"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  };
  sheet.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheet(); });

  /* ---------- order list ---------- */
  let order = [];
  try { order = JSON.parse(localStorage.getItem("soq-list") || "[]").filter(i => byId(i.id)); } catch (e) {}
  const drawer = $("#drawer");
  const save = () => { localStorage.setItem("soq-list", JSON.stringify(order)); renderList(); };
  const orderText = () => `Сайн байна уу! ${C.siteName}-аас захиалах гэсэн юм:\n` +
    order.map((it, i) => `${i + 1}. [${byId(it.id).code}] ${byId(it.id).name} × ${it.qty}${it.opts.length ? " (" + it.opts.join("; ") + ")" : ""}`).join("\n");
  function renderList() {
    const n = order.reduce((a, i) => a + i.qty, 0);
    $("#listCount").textContent = n;
    $("#dList").innerHTML = order.length ? order.map((it, i) => {
      const p = byId(it.id);
      return `<li><img src="${p.img}" alt=""><div><div class="n"><span class="code-inline">${p.code}</span> ${p.name} × ${it.qty}</div>${it.opts.length ? `<div class="o">${it.opts.join(" · ")}</div>` : ""}<button class="rm" data-rm="${i}">Хасах</button></div>
        <div class="p">${p.price == null ? "Тохиролцоно" : fmt(p.price * it.qty)}</div></li>`;
    }).join("") : `<li class="d-empty">Жагсаалт хоосон байна.<br>Бүтээгдэхүүн сонгоод "Жагсаалтад нэмэх" дарна уу.</li>`;
    $("#dTotal").textContent = fmt(order.reduce((a, it) => a + (byId(it.id).price || 0) * it.qty, 0));
    const neg = order.some(it => { const p = byId(it.id); return p.price == null || p.negotiable || p.priceFrom; });
    $("#dNeg").textContent = neg ? "* Зарим үнэ сонголтоос хамаарч, утсаар тохиролцоно." : "";
    const txt = encodeURIComponent(orderText());
    $("#dSms").href = `sms:+976${C.phone}?&body=${txt}`;
    const m = $("#dMsg"); m.hidden = !C.messenger; m.href = `https://m.me/${C.messenger}?text=${txt}`;
  }
  $("#dList").onclick = e => { const b = e.target.closest("[data-rm]"); if (b) { order.splice(+b.dataset.rm, 1); save(); } };
  $("#dCopy").onclick = () => {
    const done = () => toast("Хуулагдлаа ✓");
    if (navigator.clipboard) navigator.clipboard.writeText(orderText()).then(done, () => toast("Хуулж чадсангүй"));
    else toast("Хуулж чадсангүй");
  };
  const openList = () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); lock(true); };
  const closeList = () => { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); lock(false); };
  $("#openList").onclick = openList;
  drawer.addEventListener("click", e => { if (e.target.closest("[data-close-list]")) closeList(); });
  addEventListener("keydown", e => { if (e.key === "Escape") { closeSheet(); closeList(); } });

  let tt;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2000); }

  /* ---------- hash routing: #p/<id> opens a product (use in FB posts) ---------- */
  function route() {
    const m = location.hash.match(/^#(?:p\/)?([A-Za-z0-9-]+)$/);
    if (m && byId(m[1])) { const p = byId(m[1]); cat = null; showCat(p.cat); openSheet(p.id); }
    else if (sheet.classList.contains("open")) closeSheet();
  }
  addEventListener("hashchange", route);

  /* ---------- hero: rotate featured products ---------- */
  const featured = D.products.filter(p => p.img && p.cat === "home" && p.status === "available").slice(0, 3);
  if (featured.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let i = 0; const img = $("#heroImg");
    img.style.transition = "opacity .5s";
    setInterval(() => {
      i = (i + 1) % featured.length;
      img.style.opacity = 0;
      setTimeout(() => { img.src = featured[i].img; img.alt = featured[i].name; img.onload = () => img.style.opacity = 1; }, 500);
    }, 4500);
  }

  /* ---------- boot ---------- */
  renderList();
  showCat(D.categories[0].id);
  route();
})();
