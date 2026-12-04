/* Ô tìm kiếm chung cho cả trang: bài viết, công cụ, Xưởng đề Toán, trang thông tin.
   Tự thêm nút kính lúp trước nút sáng/tối (#themeBtn). Mở bằng nút, phím "/" hoặc Ctrl+K.
   Dữ liệu: /tim-kiem.json (tạo bằng cong-cu-xay-trang/tao_tim_kiem.py), chỉ tải khi mở lần đầu. */
(function () {
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const QUICK = ["/phieu-toan/", "/phieu-toan/?tuluyen=1", "/#moi-ngay", "/cong-cu/tinh-diem.html", "/cong-cu/soan-bai.html"];
  const ORDER = { "Xưởng đề Toán": 0, "Công cụ": 1, "Bài viết": 2, "Trang": 3 };
  let data = null, items = [], sel = 0, ov, input, res, lastFocus;

  const css = `
  .tk-ov{position:fixed;inset:0;z-index:200;background:rgba(5,8,16,.55);backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:10vh 16px 16px}
  .tk-ov[hidden]{display:none}
  .tk-box{width:100%;max-width:640px;max-height:76vh;display:flex;flex-direction:column;border-radius:20px;border:1px solid var(--border);background:var(--bg);color:var(--text);box-shadow:0 30px 80px -20px rgba(0,0,0,.6);overflow:hidden;font-family:var(--sans)}
  .tk-in{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--border)}
  .tk-in svg{width:20px;height:20px;flex:none;color:var(--muted)}
  .tk-in input{flex:1;min-width:0;border:0;outline:0;background:none;color:var(--text);font:inherit;font-size:17px;padding:6px 0}
  .tk-in input::-webkit-search-cancel-button{display:none}
  .tk-x{font-size:13px;font-weight:600;color:var(--muted);border:1px solid var(--border);border-radius:8px;padding:4px 9px;background:var(--surface)}
  .tk-res{overflow-y:auto;padding:8px;flex:1}
  .tk-h{font-family:var(--mono);font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding:12px 12px 6px}
  .tk-a{display:block;padding:11px 12px;border-radius:12px;text-decoration:none;color:inherit}
  .tk-a b{display:block;font-weight:600;font-size:15.5px;line-height:1.4}
  .tk-a span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;color:var(--muted);line-height:1.5;margin-top:2px}
  .tk-a.on{background:color-mix(in srgb,var(--accent) 16%,transparent)}
  .tk-a.on b{color:var(--accent-text)}
  .tk-none{padding:26px 14px;color:var(--muted);font-size:15px;line-height:1.6}
  .tk-none a{color:var(--accent-text)}
  .tk-foot{display:flex;gap:16px;padding:10px 18px;border-top:1px solid var(--border);font-size:12.5px;color:var(--muted)}
  @media (max-width:600px){.tk-ov{padding:12px 10px}.tk-box{max-height:88vh}.tk-foot{display:none}}
  @media (hover:none){.tk-foot{display:none}}`;

  function build() {
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    ov = document.createElement("div"); ov.className = "tk-ov"; ov.hidden = true;
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Tìm kiếm trên trang");
    ov.innerHTML = `<div class="tk-box"><div class="tk-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input type="search" id="tkQ" placeholder="Tìm bài viết, công cụ… ví dụ: giáo án, điểm thi, hình học" autocomplete="off" aria-controls="tkRes" aria-label="Từ khoá tìm kiếm">
      <button type="button" class="tk-x" id="tkX">Esc</button></div>
      <div class="tk-res" id="tkRes" role="listbox"></div>
      <div class="tk-foot"><span>↑ ↓ chọn</span><span>Enter mở</span><span>Esc đóng</span></div></div>`;
    document.body.appendChild(ov);
    input = ov.querySelector("#tkQ"); res = ov.querySelector("#tkRes");
    ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
    ov.querySelector("#tkX").addEventListener("click", close);
    input.addEventListener("input", () => { sel = 0; render(); });
    input.addEventListener("keydown", (e) => {
      const links = res.querySelectorAll(".tk-a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!links.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length; mark(); }
      else if (e.key === "Enter") { const a = links[sel]; if (a) { e.preventDefault(); go(a); } }
    });
    ov.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } if (e.key === "Tab") { e.preventDefault(); input.focus(); } });
    res.addEventListener("mousemove", (e) => { const a = e.target.closest(".tk-a"); if (!a) return; const i = [...res.querySelectorAll(".tk-a")].indexOf(a); if (i !== sel) { sel = i; mark(); } });
    res.addEventListener("click", (e) => { const a = e.target.closest(".tk-a"); if (a) { e.preventDefault(); go(a); } });
  }
  function go(a) { const u = a.getAttribute("href"); close(); if (u.startsWith("/#") && (location.pathname === "/" || location.pathname.endsWith("/index.html"))) { location.hash = u.slice(1); } else location.href = u; }
  function mark() { res.querySelectorAll(".tk-a").forEach((a, i) => { a.classList.toggle("on", i === sel); a.setAttribute("aria-selected", String(i === sel)); if (i === sel) a.scrollIntoView({ block: "nearest" }); }); }
  function score(it, words) {
    let s = 0;
    for (const w of words) {
      const t = it._t.includes(w), k = it._w.includes(w), d = it._d.includes(w);
      if (!t && !k && !d) return 0;
      s += (t ? 6 : 0) + (k ? 2 : 0) + (d ? 1 : 0) + (it._t.startsWith(w) ? 2 : 0);
    }
    if (words.length > 1 && it._t.includes(words.join(" "))) s += 8;
    return s;
  }
  function render() {
    if (!data) { res.innerHTML = `<p class="tk-none">Đang tải…</p>`; return; }
    const q = norm(input.value.trim()), words = q.split(/\s+/).filter(Boolean);
    let list;
    if (!words.length) list = QUICK.map((u) => data.find((x) => x.u === u)).filter(Boolean).map((x) => ({ ...x, k: "Dùng nhiều" }));
    else list = data.map((x) => ({ x, s: score(x, words) })).filter((o) => o.s > 0).sort((a, b) => b.s - a.s || ORDER[a.x.k] - ORDER[b.x.k]).slice(0, 14).map((o) => o.x);
    items = list;
    if (!list.length) { res.innerHTML = `<p class="tk-none">Chưa tìm thấy gì cho “${esc(input.value.trim())}”. Thử từ khoá ngắn hơn, hoặc <a href="/#dang-ky">gợi ý chủ đề cho mình</a>, bài viết tiếp theo có thể là câu trả lời.</p>`; return; }
    const groups = []; list.forEach((x) => { let g = groups.find((g) => g.k === x.k); if (!g) groups.push(g = { k: x.k, a: [] }); g.a.push(x); });
    if (words.length) groups.sort((a, b) => ORDER[a.k] - ORDER[b.k]);
    let i = 0;
    res.innerHTML = groups.map((g) => `<p class="tk-h">${esc(g.k)}</p>` + g.a.map((x) => `<a class="tk-a" role="option" id="tk${i++}" href="${esc(x.u)}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join("")).join("");
    sel = Math.min(sel, i - 1); mark();
  }
  async function load() {
    if (data) return;
    try {
      const r = await fetch("/tim-kiem.json", { cache: "no-cache" }); const d = await r.json();
      data = d.map((x) => ({ ...x, _t: norm(x.t), _w: norm(x.w + " " + x.c), _d: norm(x.d) }));
    } catch (e) { res.innerHTML = `<p class="tk-none">Không tải được dữ liệu tìm kiếm. Em thử tải lại trang nhé.</p>`; return; }
    render();
  }
  function open() {
    if (!ov) build();
    lastFocus = document.activeElement; ov.hidden = false; document.documentElement.style.overflow = "hidden";
    input.value = ""; sel = 0; render(); load(); setTimeout(() => input.focus(), 0);
  }
  function close() { if (!ov || ov.hidden) return; ov.hidden = true; document.documentElement.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  function addButton() {
    const theme = document.getElementById("themeBtn"); if (!theme || document.getElementById("searchBtn")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "icon-btn"; b.id = "searchBtn"; b.title = "Tìm kiếm (phím /)"; b.setAttribute("aria-label", "Tìm kiếm trên trang");
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>`;
    theme.parentNode.insertBefore(b, theme);
    b.addEventListener("click", open);
  }
  document.addEventListener("keydown", (e) => {
    const t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); }
    else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
  });
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-tim-kiem]"); if (a) { e.preventDefault(); open(); } });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton); else addButton();
  window.moTimKiem = open;
})();
