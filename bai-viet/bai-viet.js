// Dùng chung cho các trang bài viết: giao diện sáng/tối, nút sao chép prompt, thanh tiến độ đọc
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeBtn");
    if (btn) btn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", root.dataset.theme);
    });

    // Tô sáng phần [cần thay] trong prompt và gắn nút sao chép
    document.querySelectorAll(".prompt").forEach((box) => {
      const pre = box.querySelector("pre");
      const raw = pre.textContent.trim();
      pre.innerHTML = raw.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))
                         .replace(/\[[^\]\n]+\]/g, (m) => `<mark>${m}</mark>`);
      const copy = box.querySelector(".copy");
      copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(raw); }
        catch (e) {
          const t = document.createElement("textarea"); t.value = raw; document.body.appendChild(t);
          t.select(); document.execCommand("copy"); t.remove();
        }
        copy.textContent = "Đã chép ✓"; copy.classList.add("done");
        setTimeout(() => { copy.textContent = "Sao chép"; copy.classList.remove("done"); }, 1800);
      });
    });

    // Chia sẻ: dùng bảng chia sẻ của điện thoại (Zalo, Messenger…) nếu có, và nút sao chép link
    const url = location.href.split("#")[0];
    const native = document.querySelector(".sh.native");
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener("click", () => navigator.share({ title: document.title, url }).catch(() => {}));
    }
    const link = document.querySelector(".sh.link");
    if (link) link.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); }
      catch (e) { const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
      link.textContent = "Đã chép link ✓"; link.classList.add("done");
      setTimeout(() => { link.textContent = "Sao chép link"; link.classList.remove("done"); }, 1800);
    });

    const bar = document.querySelector(".progress");
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  });
})();
