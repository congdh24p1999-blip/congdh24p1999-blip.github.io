/* Công cụ dùng ngay: ghép tách PDF, ảnh thành PDF, vòng quay gọi tên, mã QR, lương thực nhận.
   Mọi file người dùng chọn được xử lý ngay trong trình duyệt, không gửi đi đâu. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const vnd = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const mb = b => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const sach = s => String(s).replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

  /* ---------- Phần tính, tách riêng để thử được ---------- */
  // Đọc "1-3, 5, 8-" thành danh sách trang; trả null khi ghi sai.
  function docTrang(s, n) {
    s = String(s || '').trim(); if (!s) return Array.from({ length: n }, (_, i) => i + 1);
    const kq = [];
    for (const p of s.split(/[,;]+/).map(x => x.trim()).filter(Boolean)) {
      const m = /^(\d+)?\s*(?:([-–])\s*(\d+)?)?$/.exec(p); if (!m || (!m[1] && !m[3])) return null;
      let a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : n) : a;
      if (a < 1 || b < 1 || a > n || b > n) return null;
      for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) kq.push(i);
    }
    return kq.length ? kq : null;
  }

  // Mức đóng và thuế. Đối chiếu ngày 28/12/2026.
  const KY = {
    '2027': { ten: 'Từ 01/01/2027', coSo: 2530000, vung: [5700000, 5080000, 4450000, 4040000], nd: 'Nghị định 399/2026/NĐ-CP' },
    '2026b': { ten: 'Từ 01/07 đến 31/12/2026', coSo: 2530000, vung: [5310000, 4730000, 4140000, 3700000], nd: 'Nghị định 293/2025/NĐ-CP' }
  };
  const BAC = [[10e6, .05], [30e6, .10], [60e6, .20], [100e6, .30], [Infinity, .35]];
  function thue(tntt) { let t = 0, d = 0; const ct = []; for (const [tran, ts] of BAC) { if (tntt <= d) break; const p = Math.min(tntt, tran) - d; t += p * ts; ct.push([d, tran, ts, p, p * ts]); d = tran; } return { t: Math.round(t), ct }; }
  function tuGross(g, o) {
    const K = KY[o.ky] || KY['2027'], c1 = 20 * K.coSo, c2 = 20 * K.vung[(o.vung || 1) - 1], nen = o.bh === 'khong' ? 0 : o.bh === 'khac' ? Math.max(0, +o.nen || 0) : g;
    const xh = Math.round(Math.min(nen, c1) * .08), yt = Math.round(Math.min(nen, c1) * .015), tn = o.bhtn === false ? 0 : Math.round(Math.min(nen, c2) * .01);
    const gt = 15500000 + 6200000 * (o.phuThuoc || 0) + (o.khac || 0), truoc = g - xh - yt - tn, tntt = Math.max(0, truoc - gt), T = thue(tntt);
    return { gross: g, nen, xh, yt, tn, bh: xh + yt + tn, truoc, gt, tntt, thue: T.t, ct: T.ct, net: truoc - T.t, tran1: c1, tran2: c2, quaTran: nen > c1, K };
  }
  function tuNet(net, o) { let a = 0, b = net * 2 + 2e7; for (let i = 0; i < 80 && b - a > .4; i++) { const m = (a + b) / 2; if (tuGross(m, o).net < net) a = m; else b = m; } let g = Math.round(b); for (const x of [g - 1, g, g + 1]) if (tuGross(x, o).net === net) { g = x; break; } return tuGross(g, o); }

  const wifiEsc = s => String(s).replace(/([\\;,:"])/g, '\\$1');
  const vcEsc = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  function qrNoiDung(d) {
    if (d.loai === 'wifi') return d.ssid ? `WIFI:T:${d.kieu === 'nopass' ? 'nopass' : 'WPA'};S:${wifiEsc(d.ssid)};${d.kieu === 'nopass' ? '' : `P:${wifiEsc(d.mk || '')};`}${d.an ? 'H:true;' : ''};` : '';
    if (d.loai === 'danhba') { if (!d.hoTen) return ''; const p = d.hoTen.trim().split(/\s+/), t = p.pop(); return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vcEsc(p.join(' '))};${vcEsc(t)};;;`, `FN:${vcEsc(d.hoTen.trim())}`, d.donVi && `ORG:${vcEsc(d.donVi)}`, d.chucVu && `TITLE:${vcEsc(d.chucVu)}`, d.dt && `TEL;TYPE=CELL:${d.dt.replace(/[^\d+]/g, '')}`, d.mail && `EMAIL:${d.mail.trim()}`, d.web && `URL:${suaLink(d.web)}`, 'END:VCARD'].filter(Boolean).join('\n'); }
    const s = String(d.noiDung || '').trim(); return suaLink(s);
  }
  // "example.vn/abc" thiếu https:// thì máy quét coi là chữ thường, nên thêm vào.
  const suaLink = s => { s = String(s).trim(); return /^(?!https?:\/\/)(?!mailto:)([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(s) && !/@/.test(s) ? 'https://' + s : s; };
  function docTen(s) {
    const L = [];
    String(s).split(/\r?\n/).forEach(l => {
      l = l.replace(/^\s*\d+\s*[.)]\s*/, '').trim(); if (!l) return;
      const tab = /\t/.test(l), o = l.split(tab ? /\t/ : /\s*[|;,]\s*/).map(x => x.trim()).filter(Boolean), chu = o.filter(x => !/\d/.test(x));
      // Nhiều cột chép từ Excel: bỏ số thứ tự, mã sinh viên; họ đệm và tên ở hai cột thì nối lại.
      if (!chu.length) L.push(o[0]);
      else if (tab) L.push(chu[1] && !/\s/.test(chu[1]) && chu[1].length < 9 && /\s/.test(chu[0]) ? chu[0] + ' ' + chu[1] : chu[0]);
      else if (chu.length < o.length) L.push(chu[0]); else chu.forEach(x => L.push(x));
    });
    return L.filter(x => !/^(họ và tên|họ tên|tên|mã sv|mssv|stt)$/i.test(x));
  }
  const tinh = { docTrang, thue, tuGross, tuNet, KY, qrNoiDung, suaLink, docTen, vnd };
  if (isNode) { module.exports = tinh; return; }

  /* ---------- Phần dùng chung trên trang ---------- */
  let A; const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
  const E = s => A.esc(s);
  const oFile = (id, nhan, phu, accept) => `<label class="tha" for="${id}"><b>${nhan}</b><small>${phu}</small><input id="${id}" type="file" accept="${accept}" multiple></label>`;
  function ganFile(r, nhan) {
    const l = $(r, '.tha'), i = $(l, 'input');
    i.addEventListener('change', () => { const f = [...i.files]; i.value = ''; if (f.length) nhan(f); });
    ['dragenter', 'dragover'].forEach(t => l.addEventListener(t, e => { e.preventDefault(); l.classList.add('keo'); }));
    ['dragleave', 'drop'].forEach(t => l.addEventListener(t, e => { e.preventDefault(); l.classList.remove('keo'); }));
    l.addEventListener('drop', e => { const f = [...(e.dataTransfer && e.dataTransfer.files || [])]; if (f.length) nhan(f); });
  }
  const bao = (r, s) => (x, err) => { const m = $(r, s); if (!m) return; m.textContent = x; m.classList.toggle('err', !!err); };
  const LOI = e => e && e.message === 'lib' ? 'Không tải được bộ xử lý. Kiểm tra kết nối mạng rồi bấm lại.' : null;
  const I = { l: '<path d="M15 6l-6 6 6 6"/>', p: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', q: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>', len: '<path d="M6 15l6-6 6 6"/>', xg: '<path d="M6 9l6 6 6-6"/>', lai: '<path d="M5 12h10a4 4 0 0 1 0 8h-3M5 12l4-4M5 12l4 4"/>' };
  const nut = (k, nhan, d, off) => `<button type="button" class="ib" data-v="${d}" aria-label="${E(nhan)}" title="${E(nhan)}"${off ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg></button>`;
  const baoMat = '<p class="msg rieng">File được xử lý ngay trên máy này, không gửi đi đâu.</p>';
  // Kéo thẻ để đổi chỗ (chuột). Trên điện thoại dùng hai nút mũi tên.
  function keoTha(luoi, doi) {
    let tu = null;
    luoi.addEventListener('dragstart', e => { const c = e.target.closest('[data-i]'); if (!c) return; tu = +c.dataset.i; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) { } c.classList.add('dangkeo'); });
    luoi.addEventListener('dragover', e => { if (tu == null) return; e.preventDefault(); const c = e.target.closest('[data-i]'); $$(luoi, '.dich').forEach(x => x !== c && x.classList.remove('dich')); if (c) c.classList.add('dich'); });
    luoi.addEventListener('drop', e => { if (tu == null) return; e.preventDefault(); const c = e.target.closest('[data-i]'); const a = tu; tu = null; if (c && +c.dataset.i !== a) doi(a, +c.dataset.i); });
    luoi.addEventListener('dragend', () => { tu = null; $$(luoi, '.dangkeo,.dich').forEach(x => x.classList.remove('dangkeo', 'dich')); });
  }
  const chuyen = (L, a, b) => { const [x] = L.splice(a, 1); L.splice(b, 0, x); };
  const nghi = () => new Promise(r => setTimeout(r, 0));

  /* ---------- 1. Ghép, tách, sắp xếp PDF ---------- */
  function pdf(r) {
    let F = [], T = [], so = 0, ban = false;
    r.innerHTML = `${oFile('pdf-f', 'Chọn file PDF', 'Chọn một hay nhiều file, có thể chọn thêm sau.', '.pdf,application/pdf')}${baoMat}<p class="msg" id="pdf-m" role="status" aria-live="polite"></p>
    <div id="pdf-than" hidden><h3>File đã chọn</h3><div class="fl" id="pdf-fl"></div>
    <h3>Các trang <span class="dem" id="pdf-dem"></span></h3><p class="msg">Bấm mũi tên để đổi chỗ, bấm × để bỏ trang.<span class="chuot"> Dùng chuột thì kéo thả được.</span></p><div class="luoi" id="pdf-l"></div></div>
    <div class="dock df cd" id="pdf-d" hidden><label class="tach">Xuất thành<select id="pdf-x"><option value="1">Một file PDF</option><option value="t">Mỗi trang một file</option><option value="n">Cứ vài trang một file</option></select></label><label class="tach hepn" id="pdf-nw" hidden>Số trang<input id="pdf-n" type="number" inputmode="numeric" min="1" value="2"></label><button type="button" class="btn pri" id="pdf-tai">Tải file <span class="ext">.pdf</span></button></div>`;
    const M = bao(r, '#pdf-m'), luoi = $(r, '#pdf-l'), giu = () => T.filter(t => !t.bo);
    let mat = null;
    const xem = () => { if (mat) mat.disconnect(); mat = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mat.unobserve(e.target); veHinh(e.target); } }), { rootMargin: '300px' }); $$(luoi, '[data-i]').forEach(c => mat.observe(c)); };
    let hang = Promise.resolve();
    function veHinh(c) { const t = T.find(x => x.id === +c.dataset.id); if (!t) return; const dat = () => { const h = $(luoi, `[data-id="${t.id}"] .hinh`); if (h && t.url) h.innerHTML = `<img src="${t.url}" alt="" style="transform:rotate(${t.xoay}deg)${t.xoay % 180 ? ' scale(.72)' : ''}">`; };
      if (t.url) return dat();
      hang = hang.then(async () => { if (!r.isConnected || t.url || !T.includes(t)) return; const p = await F.find(f => f.id === t.f).doc.getPage(t.p + 1), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 220 / Math.max(v0.width, v0.height) * 1.4 }), k = document.createElement('canvas'); k.width = Math.max(1, v.width); k.height = Math.max(1, v.height); await p.render({ canvasContext: k.getContext('2d'), viewport: v }).promise; t.url = k.toDataURL('image/jpeg', .75); p.cleanup(); dat(); }).catch(() => { const h = $(luoi, `[data-id="${t.id}"] .hinh`); if (h) h.textContent = 'Không vẽ được hình xem trước'; }); }
    function ve() {
      $(r, '#pdf-than').hidden = $(r, '#pdf-d').hidden = !F.length; const nhieu = F.length > 1;
      $(r, '#pdf-fl').innerHTML = F.map((f, i) => `<div class="fr" data-f="${f.id}"><span class="ten"><b>${E(f.ten)}</b><small>${f.n} trang · ${mb(f.co)}</small></span><span class="nh">${nhieu ? nut('len', 'Đưa file lên trên', 'len', !i) + nut('xg', 'Đưa file xuống dưới', 'xuong', i === F.length - 1) : ''}${nut('x', 'Bỏ file này', 'bo')}</span><label>Chỉ lấy trang<input type="text" inputmode="text" data-lay value="${E(f.lay || '')}" placeholder="Tất cả, hoặc 1-3, 5" autocomplete="off"></label></div>`).join('');
      let s = 0; luoi.innerHTML = T.map((t, i) => `<div class="th1${t.bo ? ' bo' : ''}" data-i="${i}" data-id="${t.id}" draggable="true"><div class="hinh">${t.url ? `<img src="${t.url}" alt="" style="transform:rotate(${t.xoay}deg)${t.xoay % 180 ? ' scale(.72)' : ''}">` : ''}</div><small>${t.bo ? 'Đã bỏ' : 'Trang ' + (++s)}${nhieu ? ` · file ${F.findIndex(f => f.id === t.f) + 1}` : ''}</small><span class="nh">${t.bo ? `<button type="button" class="btn sm" data-v="lai">Lấy lại</button>` : nut('l', 'Đưa ra trước', 'truoc', !i) + nut('q', 'Xoay phải', 'xoay') + nut('x', 'Bỏ trang này', 'bo') + nut('p', 'Đưa ra sau', 'sau', i === T.length - 1)}</span></div>`).join('');
      $(r, '#pdf-dem').textContent = `(${s} trang sẽ xuất)`; xem(); nutTai();
    }
    function nutTai() { const x = $(r, '#pdf-x').value; $(r, '#pdf-nw').hidden = x !== 'n'; $(r, '#pdf-tai').innerHTML = `Tải file <span class="ext">.${x === '1' ? 'pdf' : 'zip'}</span>`; }
    async function them(L) {
      if (ban) return; ban = true; M('Đang mở file…');
      const loi = [];
      try {
        await A.loadLib(['PDFLib', 'pdfjsLib', 'pdfjsWorker']);
        for (const f of L) {
          if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { loi.push(`“${f.name}” không phải file PDF.`); continue; }
          try {
            const b = new Uint8Array(await f.arrayBuffer()), lib = await root.PDFLib.PDFDocument.load(b, { updateMetadata: false }), doc = await root.pdfjsLib.getDocument({ data: b.slice(), isEvalSupported: false, useSystemFonts: true, verbosity: 0 }).promise;
            const o = { id: ++so, ten: f.name, co: f.size, lib, doc, n: lib.getPageCount() }; F.push(o); for (let i = 0; i < o.n; i++)T.push({ id: ++so, f: o.id, p: i, xoay: 0 });
          } catch (e) { loi.push(/encrypt|password/i.test(String(e && (e.message || e.name))) ? `“${f.name}” có đặt mật khẩu nên không sửa được. Hãy gỡ mật khẩu trong phần mềm đọc PDF rồi chọn lại.` : `Không đọc được “${f.name}”. File có thể bị hỏng.`); }
          await nghi();
        }
        if (!r.isConnected) return; ve(); M(loi.join(' '), !!loi.length);
      } catch (e) { M(LOI(e) || 'Chưa mở được file. Hãy thử lại.', true); } finally { ban = false; }
    }
    ganFile(r, them);
    keoTha(luoi, (a, b) => { chuyen(T, a, b); ve(); });
    const nhom = () => { T = F.flatMap(f => T.filter(t => t.f === f.id)); };
    r.addEventListener('click', e => {
      const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, c = b.closest('[data-i]'), fr = b.closest('[data-f]');
      if (c) { const i = +c.dataset.i, t = T[i]; if (v === 'truoc') chuyen(T, i, i - 1); else if (v === 'sau') chuyen(T, i, i + 1); else if (v === 'xoay') { t.xoay = (t.xoay + 90) % 360; const h = $(c, 'img'); if (h) { h.style.transform = `rotate(${t.xoay}deg)${t.xoay % 180 ? ' scale(.72)' : ''}`; } return; } else if (v === 'bo') t.bo = true; else if (v === 'lai') t.bo = false; ve(); const n = $(luoi, `[data-id="${t.id}"] [data-v="${v}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); }
      else if (fr) { const i = F.findIndex(f => f.id === +fr.dataset.f); if (v === 'len') chuyen(F, i, i - 1); else if (v === 'xuong') chuyen(F, i, i + 1); else if (v === 'bo') { const [f] = F.splice(i, 1); T = T.filter(t => t.f !== f.id); f.doc.destroy(); } nhom(); ve(); if (!F.length) M(''); }
    });
    r.addEventListener('change', e => {
      if (e.target.id === 'pdf-x') return nutTai();
      const l = e.target.closest('[data-lay]'); if (!l) return; const f = F.find(x => x.id === +l.closest('[data-f]').dataset.f), P = docTrang(l.value, f.n);
      if (!P) { M(`Ghi số trang từ 1 đến ${f.n}, ví dụ 1-3, 5.`, true); l.setAttribute('aria-invalid', 'true'); return; }
      f.lay = l.value.trim(); M(''); const cu = T.filter(t => t.f === f.id), dau = T.findIndex(t => t.f === f.id), m = [...new Set(P)].map(p => { const t = cu.find(x => x.p === p - 1); t.bo = false; return t; }), con = cu.filter(t => !m.includes(t)); con.forEach(t => { t.bo = true; });
      T = T.filter(t => t.f !== f.id); T.splice(dau, 0, ...m, ...con); ve();
    });
    $(r, '#pdf-tai').addEventListener('click', async e => {
      const G = giu(), x = $(r, '#pdf-x').value, n = Math.max(1, parseInt($(r, '#pdf-n').value, 10) || 1), nu = e.currentTarget; if (!G.length) return M('Không còn trang nào để xuất.', true);
      const goc = sach(F[0].ten.replace(/\.pdf$/i, '')) || 'tai-lieu'; nu.disabled = true; M('Đang tạo file…');
      const tao = async L => { const d = await root.PDFLib.PDFDocument.create(), P = []; for (const f of F) { const q = L.filter(t => t.f === f.id); if (!q.length) continue; const c = await d.copyPages(f.lib, q.map(t => t.p)); q.forEach((t, i) => P.push([t, c[i]])); } L.forEach(t => { const p = P.find(y => y[0] === t)[1]; if (t.xoay) p.setRotation(root.PDFLib.degrees((p.getRotation().angle + t.xoay) % 360)); d.addPage(p); }); return d.save(); };
      try {
        if (x === '1') { const b = new Blob([await tao(G)], { type: 'application/pdf' }); M(await A.luu(b, `${goc} - ${F.length > 1 ? 'đã ghép' : 'đã sửa'}.pdf`)); }
        else { await A.loadLib('JSZip'); const z = new root.JSZip(), k = x === 't' ? 1 : n, tong = Math.ceil(G.length / k), w = String(tong).length; for (let i = 0; i < tong; i++) { z.file(`${goc} - phần ${String(i + 1).padStart(w, '0')}.pdf`, await tao(G.slice(i * k, i * k + k))); M(`Đang tạo file ${i + 1} trên ${tong}…`); await nghi(); } M(await A.luu(await z.generateAsync({ type: 'blob', mimeType: 'application/zip' }), `${goc} - ${tong} phần.zip`)); }
      } catch (er) { M(LOI(er) || er && er.luu || 'Chưa tạo được file. Nếu tài liệu rất nặng, hãy làm từng phần nhỏ.', true); } finally { nu.disabled = false; }
    });
  }

  /* ---------- 2. Ảnh thành PDF ---------- */
  // Làm rõ giấy tờ chụp: chia cho nền sáng ước lượng từ bản thu nhỏ, để giấy trắng đều và chữ đậm lên.
  function lamRo(k, den) {
    const w = k.width, h = k.height, x = k.getContext('2d', { willReadFrequently: true }), im = x.getImageData(0, 0, w, h), d = im.data, s = Math.max(1, Math.round(Math.max(w, h) / 60)), gw = Math.ceil(w / s), gh = Math.ceil(h / s), nen = new Float32Array(gw * gh);
    for (let gy = 0; gy < gh; gy++)for (let gx = 0; gx < gw; gx++) { const v = []; for (let y = gy * s; y < Math.min(h, gy * s + s); y += Math.max(1, s >> 3))for (let q = gx * s; q < Math.min(w, gx * s + s); q += Math.max(1, s >> 3)) { const i = (y * w + q) * 4; v.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); } v.sort((a, b) => a - b); nen[gy * gw + gx] = v[Math.floor(v.length * .85)] || 255; }
    // Ô nằm trọn trong hình hay mảng chữ đậm lấy nền của các ô quanh nó.
    let n2 = new Float32Array(nen.length);
    for (let gy = 0; gy < gh; gy++)for (let gx = 0; gx < gw; gx++) { const v = []; for (let a = -2; a <= 2; a++)for (let b = -2; b <= 2; b++) { const yy = gy + a, xx = gx + b; if (yy >= 0 && xx >= 0 && yy < gh && xx < gw) v.push(nen[yy * gw + xx]); } v.sort((a, b) => a - b); n2[gy * gw + gx] = Math.max(40, v[Math.floor(v.length * .7)]); }
    for (let y = 0; y < h; y++) { const fy = Math.min(gh - 1, Math.max(0, y / s - .5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0; for (let q = 0; q < w; q++) { const fx = Math.min(gw - 1, Math.max(0, q / s - .5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0, nn = (n2[y0 * gw + x0] * (1 - tx) + n2[y0 * gw + x1] * tx) * (1 - ty) + (n2[y1 * gw + x0] * (1 - tx) + n2[y1 * gw + x1] * tx) * ty, i = (y * w + q) * 4; if (den) { const g = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / nn * 255, v = g > 205 ? 255 : g < 110 ? 0 : (g - 110) / 95 * 255; d[i] = d[i + 1] = d[i + 2] = v; } else for (let c = 0; c < 3; c++) { const g = d[i + c] / nn * 255; d[i + c] = g > 225 ? 255 : Math.max(0, (g - 25) * 255 / 200); } } }
    x.putImageData(im, 0, 0);
  }
  function anh(r) {
    let L = [], so = 0, ban = false;
    r.innerHTML = `${oFile('anh-f', 'Chọn ảnh', 'JPG, PNG hoặc ảnh chụp từ điện thoại. Chọn nhiều ảnh một lúc được.', 'image/*')}${baoMat}<p class="msg" id="anh-m" role="status" aria-live="polite"></p>
    <div id="anh-than" hidden><div class="two"><label class="ca">Kiểu ảnh<select id="anh-k"><option value="goc">Giữ nguyên màu</option><option value="ro">Làm rõ giấy tờ, giữ màu mực</option><option value="den">Đen trắng như bản photo</option></select></label><label>Khổ giấy<select id="anh-g"><option value="a4">A4, tự xoay</option><option value="a4d">A4 dọc</option><option value="a4n">A4 ngang</option><option value="vua">Vừa khít ảnh</option></select></label><label>Mỗi trang<select id="anh-s"><option value="1">1 ảnh</option><option value="2">2 ảnh</option><option value="4">4 ảnh</option></select></label><label>Lề giấy<select id="anh-l"><option value="10">Hẹp, 1 cm</option><option value="0">Không lề</option><option value="20">Rộng, 2 cm</option></select></label><label>Độ nét<select id="anh-c"><option value="1600">Vừa, file nhẹ</option><option value="2400">Cao, để in</option></select></label></div>
    <h3>Thứ tự ảnh <span class="dem" id="anh-dem"></span></h3><div class="luoi" id="anh-luoi"></div></div>
    <div class="dock df cd" id="anh-d" hidden><button type="button" class="btn pri" id="anh-tai">Tạo file <span class="ext">.pdf</span></button></div>`;
    const M = bao(r, '#anh-m'), luoi = $(r, '#anh-luoi'), V = k => $(r, '#anh-' + k).value;
    const veCanvas = (o, max, kieu) => { const w = o.im.width, h = o.im.height, t = Math.min(1, max / Math.max(w, h)), q = o.xoay % 180 !== 0, k = document.createElement('canvas'), W = Math.max(1, Math.round(w * t)), H = Math.max(1, Math.round(h * t)); k.width = q ? H : W; k.height = q ? W : H; const x = k.getContext('2d', { willReadFrequently: kieu !== 'goc' }); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.translate(k.width / 2, k.height / 2); x.rotate(o.xoay * Math.PI / 180); x.drawImage(o.im, -W / 2, -H / 2, W, H); x.setTransform(1, 0, 0, 1, 0, 0); if (kieu !== 'goc') lamRo(k, kieu === 'den'); return k; };
    async function nho(o) { const k = V('k'); if (o.nk !== k + o.xoay) { await nghi(); o.nh = veCanvas(o, 360, k).toDataURL('image/jpeg', .8); o.nk = k + o.xoay; } const h = $(luoi, `[data-id="${o.id}"] .hinh`); if (h) h.innerHTML = `<img src="${o.nh}" alt="">`; }
    function ve() { $(r, '#anh-than').hidden = $(r, '#anh-d').hidden = !L.length; $(r, '#anh-dem').textContent = `(${L.length} ảnh)`; luoi.innerHTML = L.map((o, i) => `<div class="th1" data-i="${i}" data-id="${o.id}" draggable="true"><div class="hinh">${o.nh ? `<img src="${o.nh}" alt="">` : ''}</div><small>Ảnh ${i + 1}</small><span class="nh">${nut('l', 'Đưa ra trước', 'truoc', !i) + nut('q', 'Xoay phải', 'xoay') + nut('x', 'Bỏ ảnh này', 'bo') + nut('p', 'Đưa ra sau', 'sau', i === L.length - 1)}</span></div>`).join(''); (async () => { for (const o of L.slice()) { if (!r.isConnected) return; await nho(o); } })(); }
    async function mo(f) { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; k.getContext('2d').drawImage(i, 0, 0); return k; } finally { URL.revokeObjectURL(u); } } }
    // Ảnh điện thoại rất lớn: thu về tối đa 2600 điểm để máy yếu không hết bộ nhớ.
    const gon = b => { const t = Math.min(1, 2600 / Math.max(b.width, b.height)); if (t === 1) return b; const k = document.createElement('canvas'); k.width = Math.round(b.width * t); k.height = Math.round(b.height * t); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, k.width, k.height); if (b.close) b.close(); return k; };
    async function them(fs) { if (ban) return; ban = true; const loi = []; let i = 0; for (const f of fs) { M(`Đang mở ảnh ${++i} trên ${fs.length}…`); try { L.push({ id: ++so, im: gon(await mo(f)), xoay: 0, ten: f.name }); } catch (e) { loi.push(/\.hei[cf]$/i.test(f.name) ? `“${f.name}” là ảnh HEIC, trình duyệt này không đọc được. Trên iPhone hãy chọn ảnh thẳng từ thư viện, hoặc đổi sang JPG.` : `Không đọc được “${f.name}”.`); } await nghi(); } ban = false; if (!r.isConnected) return; ve(); M(loi.join(' '), !!loi.length); }
    ganFile(r, them); keoTha(luoi, (a, b) => { chuyen(L, a, b); ve(); });
    r.addEventListener('click', e => { const b = e.target.closest('[data-v]'), c = b && b.closest('[data-i]'); if (!c) return; const i = +c.dataset.i, v = b.dataset.v, o = L[i]; if (v === 'xoay') { o.xoay = (o.xoay + 90) % 360; nho(o); return; } if (v === 'truoc') chuyen(L, i, i - 1); else if (v === 'sau') chuyen(L, i, i + 1); else L.splice(i, 1); ve(); const n = $(luoi, `[data-id="${o.id}"] [data-v="${v}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); if (!L.length) M(''); });
    r.addEventListener('change', e => { if (e.target.id === 'anh-k') ve(); });
    $(r, '#anh-tai').addEventListener('click', async e => {
      const nu = e.currentTarget; nu.disabled = true; M('Đang tạo file…');
      try {
        await A.loadLib('PDFLib'); const D = await root.PDFLib.PDFDocument.create(), mm = 72 / 25.4, s = +V('s'), g = V('g'), le = +V('l') * mm, kieu = V('k'), max = +V('c') / (s === 4 ? 1.6 : s === 2 ? 1.25 : 1);
        for (let i = 0; i < L.length; i += s) {
          const nhom = L.slice(i, i + s), hs = [];
          for (const o of nhom) { const k = veCanvas(o, max, kieu), b = await new Promise(q => k.toBlob(q, 'image/jpeg', .82)); hs.push(await D.embedJpg(await b.arrayBuffer())); k.width = k.height = 1; }
          const ngang = hs[0].width > hs[0].height; let W = 210 * mm, H = 297 * mm; if (s === 1 && (g === 'a4n' || (g === 'a4' && ngang)) || s === 2 && (g === 'a4n' || g === 'a4' && !ngang) || s === 4 && (g === 'a4n' || g === 'a4' && ngang)) [W, H] = [H, W];
          if (g === 'vua' && s === 1) { const t = 595 / Math.max(hs[0].width, hs[0].height) * 1.414; W = hs[0].width * t + le * 2; H = hs[0].height * t + le * 2; }
          const p = D.addPage([W, H]), c = s === 4 ? 2 : s === 2 && W > H ? 2 : 1, d = s === 4 ? 2 : s === 2 && W <= H ? 2 : 1, kh = s > 1 ? 5 * mm : 0, ow = (W - 2 * le - kh * (c - 1)) / c, oh = (H - 2 * le - kh * (d - 1)) / d;
          hs.forEach((m, j) => { const t = Math.min(ow / m.width, oh / m.height), w = m.width * t, h = m.height * t, cx = le + (j % c) * (ow + kh) + ow / 2, cy = H - le - Math.floor(j / c) * (oh + kh) - oh / 2; p.drawImage(m, { x: cx - w / 2, y: cy - h / 2, width: w, height: h }); });
          M(`Đang tạo trang ${D.getPageCount()} trên ${Math.ceil(L.length / s)}…`); await nghi();
        }
        const b = new Blob([await D.save()], { type: 'application/pdf' }), t = await A.luu(b, `Ảnh ghép ${L.length > 1 ? L.length + ' tấm' : sach(L[0].ten.replace(/\.[^.]+$/, ''))}.pdf`); M(`${t} ${D.getPageCount()} trang, ${mb(b.size)}.`);
      } catch (er) { M(LOI(er) || er && er.luu || 'Chưa tạo được file. Thử bớt ảnh hoặc chọn độ nét vừa.', true); } finally { nu.disabled = false; }
    });
  }

  /* ---------- 3. Vòng quay gọi tên ---------- */
  function ngauNhien(n) { const m = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; }
  function vong(r) {
    const st = Object.assign({ ds: 'Nguyễn Văn A\nTrần Thị B\nLê Văn C\nPhạm Thị D\nHoàng Văn E\nVũ Thị G\nĐặng Văn H\nBùi Thị K', bo: true, giay: '0', tieng: true, goi: [] }, A.store.get('vong') || {}), ck = v => v ? ' checked' : '', sh = (A.store.get('shared') || {}).danhSach;
    r.innerHTML = `<div class="vq"><div class="vqs" id="vq-san"><button type="button" class="btn sm" id="vq-to" aria-pressed="false">Phóng to</button><div class="vqh"><canvas id="vq-c" width="720" height="720" role="img" aria-label="Vòng quay tên"></canvas><i class="kim" aria-hidden="true"></i></div><div class="vqk" id="vq-k" aria-live="assertive"></div><div class="vqn"><button type="button" class="btn pri" id="vq-q">Quay</button><button type="button" class="btn" id="vq-l" hidden>Trả lại vòng quay</button></div><p class="msg" id="vq-m"></p></div>
    <div class="vqd"><label for="vq-ds">Danh sách<small>Mỗi dòng một tên. Chép thẳng cột họ tên từ Excel dán vào đây được.</small><textarea id="vq-ds" class="lg">${E(st.ds)}</textarea></label>${sh ? '<button type="button" class="btn sm" id="vq-sh">Lấy danh sách lớp đã gõ ở mẫu khác</button>' : ''}
    <div class="chk doc"><label><input type="checkbox" id="vq-bo"${ck(st.bo)}> Gọi rồi thì không gọi lại</label><label><input type="checkbox" id="vq-t"${ck(st.tieng)}> Có tiếng</label></div>
    <label for="vq-g">Đếm giờ trả lời<select id="vq-g">${[['0', 'Không đếm'], ['15', '15 giây'], ['30', '30 giây'], ['60', '1 phút'], ['120', '2 phút'], ['300', '5 phút']].map(x => `<option value="${x[0]}"${x[0] === st.giay ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>
    <div id="vq-ls"></div></div></div>`;
    const c = $(r, '#vq-c'), x = c.getContext('2d'), K = $(r, '#vq-k'), san = $(r, '#vq-san'); let goc = 0, quay = false, trung = null, dem = null, ac = null;
    const het = () => docTen(st.ds), con = () => { if (!st.bo) return het(); const g = st.goi.slice(); return het().filter(t => { const i = g.indexOf(t); if (i >= 0) { g.splice(i, 1); return false; } return true; }); }, luu = () => A.store.set('vong', st);
    const MAU = ['#ffd84d', '#2b3a4a', '#f4f1ea', '#d9663b', '#3f7d6a', '#f0b9a0', '#8a5a83', '#cfe0d8'], TOI = [1, 3, 4, 6];
    function ve(L) {
      const n = L.length, R = 344; x.clearRect(0, 0, 720, 720); x.save(); x.translate(360, 360); x.rotate(goc);
      if (!n) { x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = '#d9d5cb'; x.fill(); }
      const g = 2 * Math.PI / Math.max(1, n), co = Math.max(12, Math.min(34, 620 / Math.max(n, 6) + 6)); x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = `600 ${co}px "Be Vietnam Pro",Arial,sans-serif`;
      for (let i = 0; i < n; i++) { let m = i % MAU.length; if (i === n - 1 && m === 0) m = 3; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * g, (i + 1) * g); x.closePath(); x.fillStyle = MAU[m]; x.fill(); if (n < 150) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5; x.stroke(); } if (n <= 70) { let t = L[i]; const rong = R - 110; if (x.measureText(t).width > rong) { const p = t.split(/\s+/); t = p.length > 2 ? p.slice(0, -1).map(y => y[0] + '.').join('') + ' ' + p[p.length - 1] : t; while (t.length > 3 && x.measureText(t + '…').width > rong) t = t.slice(0, -1); if (x.measureText(t).width > rong) t += '…'; } x.save(); x.rotate((i + .5) * g); x.fillStyle = TOI.includes(m) ? '#fff' : '#1a1a1a'; x.fillText(t, R - 18, 0); x.restore(); } }
      x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#1a1a1a'; x.stroke(); x.restore(); x.beginPath(); x.arc(360, 360, R, 0, 7); x.lineWidth = 5; x.strokeStyle = '#1a1a1a'; x.stroke();
    }
    const keu = (f, t, v) => { if (!st.tieng) return; try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + t); } catch (e) { } };
    function trang() { const L = con(), n = het().length; $(r, '#vq-m').textContent = !n ? 'Gõ hoặc dán danh sách tên để bắt đầu.' : st.bo && !L.length ? 'Đã gọi hết danh sách.' : st.bo ? `Còn ${L.length} trên ${n} người chưa gọi.` : `${n} người trong danh sách.`; $(r, '#vq-q').disabled = quay || !L.length; $(r, '#vq-ls').innerHTML = st.goi.length ? `<h3>Đã gọi (${st.goi.length})</h3><ol class="ls">${st.goi.map(t => `<li>${E(t)}</li>`).join('')}</ol><button type="button" class="btn sm" id="vq-moi">Bắt đầu lượt mới</button> <button type="button" class="btn sm" id="vq-ch">Chép danh sách đã gọi</button>` : ''; if (!quay) ve(L); }
    const dung = () => { clearInterval(dem); dem = null; };
    function demGio() { let s = +st.giay; dung(); if (!s) return; const h = document.createElement('div'); h.className = 'dg'; K.appendChild(h); const v = () => { h.textContent = s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Hết giờ'; h.classList.toggle('het', s <= 5); }; v(); dem = setInterval(() => { if (!r.isConnected) return dung(); s--; v(); if (s > 0 && s <= 5) keu(700, .12, .15); if (s <= 0) { dung(); keu(440, .9, .3); } }, 1000); }
    function xong(L, i) { quay = false; trung = L[i]; st.goi.push(trung); luu(); K.innerHTML = `<b>${E(trung)}</b>`; keu(660, .18, .25); setTimeout(() => keu(990, .35, .25), 140); demGio(); $(r, '#vq-l').hidden = false; const c0 = st.bo; trang(); if (c0) ve(L); }
    $(r, '#vq-q').addEventListener('click', () => {
      const L = con(); if (quay || !L.length) return; quay = true; dung(); K.innerHTML = ''; $(r, '#vq-l').hidden = true; $(r, '#vq-q').disabled = true; keu(1, .01, .001);
      const i = ngauNhien(L.length), g = 2 * Math.PI / L.length, lech = (.15 + ngauNhien(1000) / 1000 * .7) * g, dich = -Math.PI / 2 - (i * g + lech), tu = goc % (2 * Math.PI), vongQ = 2 * Math.PI * 6, den = tu + vongQ + (((dich - tu) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { goc = den; ve(L); return xong(L, i); }
      const t0 = performance.now(), T = 4200; let o = -1; const buoc = t => { if (!r.isConnected) return; const p = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - p, 3.4); goc = tu + (den - tu) * e; ve(L); const k = Math.floor(goc / g); if (k !== o) { o = k; if (p < .97) keu(1500, .03, .06); } if (p < 1) requestAnimationFrame(buoc); else xong(L, i); }; requestAnimationFrame(buoc);
    });
    c.addEventListener('click', () => $(r, '#vq-q').click());
    $(r, '#vq-l').addEventListener('click', e => { const i = st.goi.lastIndexOf(trung); if (i >= 0) st.goi.splice(i, 1); luu(); dung(); K.innerHTML = ''; e.currentTarget.hidden = true; trang(); $(r, '#vq-q').focus(); });
    $(r, '#vq-to').addEventListener('click', e => { const b = e.currentTarget, m = san.classList.toggle('to'); b.setAttribute('aria-pressed', String(m)); b.textContent = m ? 'Thu nhỏ' : 'Phóng to'; document.documentElement.style.overflow = m ? 'hidden' : ''; if (m && san.requestFullscreen) san.requestFullscreen().catch(() => { }); else if (!m && document.fullscreenElement) document.exitFullscreen().catch(() => { }); });
    san.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && san.classList.contains('to')) $(r, '#vq-to').click(); });
    san.addEventListener('keydown', e => { if (e.key === 'Escape' && san.classList.contains('to')) $(r, '#vq-to').click(); });
    r.addEventListener('input', e => { if (e.target.id === 'vq-ds') { st.ds = e.target.value; luu(); if (!quay) { K.innerHTML = ''; $(r, '#vq-l').hidden = true; dung(); trang(); } } });
    r.addEventListener('change', e => { const t = e.target; if (t.id === 'vq-bo') st.bo = t.checked; else if (t.id === 'vq-t') st.tieng = t.checked; else if (t.id === 'vq-g') st.giay = t.value; else return; luu(); trang(); });
    r.addEventListener('click', e => { const i = e.target.id; if (i === 'vq-moi') { st.goi = []; luu(); K.innerHTML = ''; $(r, '#vq-l').hidden = true; dung(); trang(); } else if (i === 'vq-ch') A.copyText(st.goi.map((t, j) => `${j + 1}. ${t}`).join('\n'), 'Đã chép danh sách đã gọi.'); else if (i === 'vq-sh') { const L = docTen(sh); st.ds = $(r, '#vq-ds').value = L.join('\n'); st.goi = []; luu(); K.innerHTML = ''; trang(); } });
    trang(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => r.isConnected && !quay && trang());
    return () => { dung(); document.documentElement.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); if (ac) ac.close().catch(() => { }); };
  }

  /* ---------- 4. Mã QR ---------- */
  function qr(r) {
    const st = Object.assign({ loai: 'chu', noiDung: '', chuDuoi: '', mau: '#000000', ssid: '', kieu: 'WPA', hoTen: '', donVi: '', chucVu: '', dt: '', mail: '', web: '', ds: '', cot: '3' }, A.store.get('qr') || {});
    const o = (k, n, t, phu, them) => `<label for="qr-${k}">${n}<input id="qr-${k}" data-k="${k}" type="${t || 'text'}" value="${E(st[k] || '')}" autocomplete="off"${them || ''}>${phu ? `<small>${phu}</small>` : ''}</label>`;
    r.innerHTML = `<div class="chonk" role="radiogroup" aria-label="Loại mã">${[['chu', 'Đường link, chữ'], ['wifi', 'Wi-Fi'], ['danhba', 'Danh bạ'], ['nhieu', 'Nhiều mã để in']].map(x => `<label><input type="radio" name="qr-loai" value="${x[0]}"${st.loai === x[0] ? ' checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>
    <div class="qrb"><div class="qrn"><div data-n="chu"><label for="qr-noiDung">Đường link hoặc nội dung<textarea id="qr-noiDung" data-k="noiDung" placeholder="Dán đường link vào đây">${E(st.noiDung)}</textarea></label></div>
    <div data-n="wifi">${o('ssid', 'Tên mạng Wi-Fi', '', 'Ghi đúng chữ hoa, chữ thường.')}<label for="qr-kieu">Kiểu bảo vệ<select id="qr-kieu" data-k="kieu"><option value="WPA"${st.kieu === 'WPA' ? ' selected' : ''}>Có mật khẩu</option><option value="nopass"${st.kieu === 'nopass' ? ' selected' : ''}>Không mật khẩu</option></select></label><div id="qr-mkw">${o('mk', 'Mật khẩu Wi-Fi', '', 'Trang không lưu mật khẩu. Ai quét mã cũng vào được mạng.')}</div></div>
    <div data-n="danhba">${o('hoTen', 'Họ và tên')}${o('donVi', 'Đơn vị')}${o('chucVu', 'Chức vụ')}${o('dt', 'Điện thoại', 'tel')}${o('mail', 'Thư điện tử', 'email')}${o('web', 'Trang web')}</div>
    <div data-n="nhieu"><label for="qr-ds">Danh sách<small>Mỗi dòng một mã: tên in dưới mã | nội dung. Chép hai cột từ Excel dán vào cũng được.</small><textarea id="qr-ds" class="lg" data-k="ds" placeholder="Máy đo quang 01 | https://...">${E(st.ds)}</textarea></label><label for="qr-cot">Số mã mỗi hàng trên giấy A4<select id="qr-cot" data-k="cot">${['2', '3', '4', '5'].map(x => `<option${x === st.cot ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <div data-n="chu wifi danhba">${o('chuDuoi', 'Chữ in dưới mã', '', 'Không bắt buộc. Ví dụ: Quét để điểm danh.', ' maxlength="60"')}<label for="qr-mau" class="hepm">Màu mã<input id="qr-mau" data-k="mau" type="color" value="${E(st.mau)}"></label></div></div>
    <div class="qrx"><div class="qrg" id="qr-x"></div><p class="msg" id="qr-m" role="status" aria-live="polite"></p><div class="qrt" id="qr-t"><button type="button" class="btn pri" data-t="png">Tải ảnh <span class="ext">.png</span></button><button type="button" class="btn" data-t="svg">Tải bản in lớn <span class="ext">.svg</span></button><button type="button" class="btn pri" data-t="pdf">Tải trang in <span class="ext">.pdf</span></button></div></div></div>
    <p class="note"><b>Mã chứa thẳng nội dung bạn ghi</b>Không đi qua trang trung gian, không hết hạn, không đếm lượt quét. Đổi nội dung thì phải tạo mã mới. Hãy quét thử bằng điện thoại trước khi in nhiều.</p>`;
    const M = bao(r, '#qr-m'); st.mk = '';
    const tao = s => { const Q = root.qrcode; Q.stringToBytes = Q.stringToBytesFuncs['UTF-8']; const q = Q(0, s.length > 900 ? 'L' : 'M'); q.addData(s, 'Byte'); q.make(); return q; };
    const sang = m => { const v = [1, 3, 5].map(i => { const c = parseInt(m.slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return 1.05 / (.2126 * v[0] + .7152 * v[1] + .0722 * v[2] + .05); };
    const dong = (x, t, rong, toi) => { const L = []; let c = ''; for (const w of String(t).split(/\s+/)) { const y = c ? c + ' ' + w : w; if (c && x.measureText(y).width > rong) { L.push(c); c = w; } else c = y; } if (c) L.push(c); if (L.length > toi) { L.length = toi; L[toi - 1] += '…'; } return L; };
    function veMa(x, q, X, Y, canh, mau) { const n = q.getModuleCount(), o = canh / (n + 8); x.fillStyle = '#fff'; x.fillRect(X, Y, canh, canh); x.fillStyle = mau; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++)if (q.isDark(i, j)) { const a = Math.round(X + (j + 4) * o), b = Math.round(Y + (i + 4) * o); x.fillRect(a, b, Math.round(X + (j + 5) * o) - a, Math.round(Y + (i + 5) * o) - b); } }
    function anhMa(q, S) { const k = document.createElement('canvas'), n = q.getModuleCount() + 8, cc = Math.floor(S / n) * n, x = k.getContext('2d'), t = st.chuDuoi.trim(), F = `600 ${Math.round(cc * .062)}px "Be Vietnam Pro",Arial,sans-serif`; x.font = F; const L = t ? dong(x, t, cc * .88, 2) : []; k.width = cc; k.height = cc + (L.length ? Math.round(cc * (.03 + .08 * L.length)) : 0); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); veMa(x, q, 0, 0, cc, st.mau); x.font = F; x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, cc / 2, cc * (.02 + .08 * i) + cc)); return k; }
    function svgMa(q) { const n = q.getModuleCount(), t = st.chuDuoi.trim(); let d = ''; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++)if (q.isDark(i, j)) { let k = j; while (k + 1 < n && q.isDark(i, k + 1)) k++; d += `M${j + 4} ${i + 4}h${k - j + 1}v1h-${k - j + 1}z`; j = k; } const W = n + 8, H = W + (t ? 5 : 0); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 20}" height="${H * 20}"><rect width="${W}" height="${H}" fill="#fff"/><path d="${d}" fill="${st.mau}" shape-rendering="crispEdges"/>${t ? `<text x="${W / 2}" y="${W + 1}" font-family="Arial,sans-serif" font-weight="600" font-size="${Math.min(W * .062, W * 1.6 / t.length)}" text-anchor="middle" fill="#111">${E(t)}</text>` : ''}</svg>`; }
    const dsMa = () => st.ds.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const p = l.split(/\t|\s*\|\s*/); return p.length > 1 ? { t: p[0].trim(), s: suaLink(p.slice(1).join(' ').trim()) } : { t: '', s: suaLink(l) }; }).filter(x => x.s);
    // Một trang A4 ở 200 điểm trên inch, có vạch cắt mờ giữa các ô.
    function trangIn(L, cot) { const W = 1654, H = 2339, le = 80, o = (W - 2 * le) / cot, m = o * .82, hang = Math.floor((H - 2 * le) / (o * 1.06)), cao = Math.min(o * 1.12, (H - 2 * le) / hang), P = []; for (let i = 0; i < L.length; i += hang * cot) { const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); L.slice(i, i + hang * cot).forEach((y, j) => { const X = le + (j % cot) * o, Y = le + Math.floor(j / cot) * cao; x.strokeStyle = '#c8c8c8'; x.lineWidth = 1; x.setLineDash([8, 8]); x.strokeRect(X, Y, o, cao); x.setLineDash([]); const c = y.t ? m : o * .94; veMa(x, y.q, X + (o - c) / 2, Y + (y.t ? o * .02 : (cao - c) / 2), c, '#000000'); if (y.t) { let f = o * .062; x.font = `600 ${f}px "Be Vietnam Pro",Arial,sans-serif`; const l = dong(x, y.t, o * .92, 2); x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; l.forEach((z, a) => x.fillText(z, X + o / 2, Y + o * .02 + c + f * (l.length > 1 ? .55 : 1.1) + a * f * 1.25)); } }); P.push(k); } return P; }
    let hienQ = null, dsQ = [], hen = 0;
    async function ve() {
      const nh = st.loai === 'nhieu'; $$(r, '[data-n]').forEach(d => { d.hidden = !d.dataset.n.split(' ').includes(st.loai); }); $(r, '#qr-mkw').hidden = st.kieu === 'nopass'; const T = $(r, '#qr-t'), X = $(r, '#qr-x'); T.hidden = true; hienQ = null; dsQ = [];
      const trong = t => { X.innerHTML = `<div class="qr0">${t}</div>`; M(''); };
      try { await A.loadLib('qrcode'); } catch (e) { X.innerHTML = ''; return M('Không tải được bộ tạo mã. Kiểm tra kết nối mạng rồi mở lại trang.', true); } if (!r.isConnected) return;
      $$(T, '[data-t]').forEach(b => { b.hidden = (b.dataset.t === 'pdf') !== nh; });
      if (nh) { const L = dsMa(); if (!L.length) return trong('Dán danh sách để xem trang in'); const dai = []; L.forEach((y, i) => { try { y.q = tao(y.s); } catch (e) { dai.push(i + 1); } }); dsQ = L.filter(y => y.q); if (!dsQ.length) { X.innerHTML = ''; return M('Nội dung quá dài, không tạo được mã.', true); } const P = trangIn(dsQ, +st.cot); X.innerHTML = ''; P[0].className = 'to1'; X.appendChild(P[0]); M(`${dsQ.length} mã, ${P.length} trang A4.${dai.length ? ` Dòng ${dai.join(', ')} quá dài nên bị bỏ qua.` : ''}`, !!dai.length); T.hidden = false; return; }
      const s = qrNoiDung(st); if (!s) return trong({ chu: 'Gõ nội dung để xem mã', wifi: 'Gõ tên mạng để xem mã', danhba: 'Gõ họ tên để xem mã' }[st.loai]);
      try { hienQ = tao(s); } catch (e) { X.innerHTML = ''; return M('Nội dung quá dài cho một mã QR. Hãy rút gọn, hoặc đưa nội dung lên mạng rồi dùng đường link.', true); }
      X.innerHTML = ''; const k = anhMa(hienQ, 640); k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Mã QR xem trước'); X.appendChild(k); T.hidden = false;
      const n = hienQ.getModuleCount(); if (sang(st.mau) < 4) M('Màu này nhạt, máy có thể khó quét. Hãy chọn màu đậm hơn.', true); else if (n > 85) M('Mã khá dày vì nội dung dài. Hãy in canh từ 5 cm trở lên.'); else M(st.loai === 'chu' ? /^https?:/i.test(s) ? 'Quét mã sẽ mở đường link này.' : 'Quét mã sẽ hiện dòng chữ này.' : st.loai === 'wifi' ? 'Quét mã sẽ hỏi kết nối vào mạng này.' : 'Quét mã sẽ hỏi lưu vào danh bạ.');
    }
    const luu = () => { const { mk, ...x } = st; A.store.set('qr', x); };
    const doi = e => { const t = e.target; if (t.name === 'qr-loai') st.loai = t.value; else if (t.dataset.k) st[t.dataset.k] = t.value; else return; luu(); clearTimeout(hen); hen = setTimeout(ve, t.name === 'qr-loai' ? 0 : 160); };
    r.addEventListener('input', doi); r.addEventListener('change', doi);
    $(r, '#qr-t').addEventListener('click', async e => { const b = e.target.closest('[data-t]'); if (!b) return; b.disabled = true; try { clearTimeout(hen); await ve(); const ten = sach(st.chuDuoi || { chu: 'Mã QR', wifi: 'QR Wi-Fi ' + st.ssid, danhba: 'QR ' + st.hoTen, nhieu: 'Mã QR' }[st.loai]); let f;
      if (b.dataset.t === 'pdf') { if (!dsQ.length) return; M('Đang tạo file…'); await A.loadLib('PDFLib'); const D = await root.PDFLib.PDFDocument.create(); for (const k of trangIn(dsQ, +st.cot)) { const q = await new Promise(z => k.toBlob(z, 'image/png')), m = await D.embedPng(await q.arrayBuffer()); D.addPage([595.28, 841.89]).drawImage(m, { x: 0, y: 0, width: 595.28, height: 841.89 }); } f = [new Blob([await D.save()], { type: 'application/pdf' }), `${dsQ.length} mã QR để in.pdf`]; }
      else if (!hienQ) return; else if (b.dataset.t === 'svg') f = [new Blob([svgMa(hienQ)], { type: 'image/svg+xml' }), ten + '.svg']; else f = [await new Promise(z => anhMa(hienQ, 1400).toBlob(z, 'image/png')), ten + '.png'];
      M(await A.luu(f[0], f[1])); } catch (er) { M(LOI(er) || er && er.luu || 'Chưa tạo được file. Hãy thử lại.', true); } finally { b.disabled = false; } });
    ve(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => r.isConnected && hienQ && ve());
  }

  /* ---------- 5. Lương thực nhận ---------- */
  function luong(r) {
    const st = Object.assign({ chieu: 'gross', so: '20.000.000', pt: '0', vung: '1', ky: '2027', bh: 'du', nen: '', khac: '' }, A.store.get('luong') || {}); if (!KY[st.ky]) st.ky = '2027';
    const sel = (k, n, L, phu) => `<label for="lg-${k}">${n}<select id="lg-${k}" data-k="${k}">${L.map(x => `<option value="${x[0]}"${x[0] === st[k] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select>${phu ? `<small>${phu}</small>` : ''}</label>`, tien = (k, n, phu) => `<label for="lg-${k}">${n}<input id="lg-${k}" data-k="${k}" data-tien type="text" inputmode="numeric" value="${E(st[k])}" autocomplete="off">${phu ? `<small>${phu}</small>` : ''}</label>`;
    r.innerHTML = `<div class="chonk" role="radiogroup" aria-label="Chiều tính">${[['gross', 'Từ lương gộp ra thực nhận'], ['net', 'Từ thực nhận ra lương gộp']].map(x => `<label><input type="radio" name="lg-ch" value="${x[0]}"${st.chieu === x[0] ? ' checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>
    <div class="qrb"><div class="qrn"><label for="lg-so"><span id="lg-nh"></span><input id="lg-so" class="tolon" data-k="so" data-tien type="text" inputmode="numeric" value="${E(st.so)}" autocomplete="off"></label><div class="two">${sel('pt', 'Số người phụ thuộc', Array.from({ length: 11 }, (_, i) => [String(i), i ? i + ' người' : 'Không có']))}${sel('ky', 'Tháng tính lương', Object.keys(KY).map(k => [k, KY[k].ten]))}</div>
    <details class="nhomo"${st.bh !== 'du' || st.khac || st.vung !== '1' ? ' open' : ''}><summary><b>Tùy chọn thêm</b><small>Vùng, mức đóng bảo hiểm, giảm trừ khác</small></summary><div class="two">${sel('vung', 'Vùng lương tối thiểu', [['1', 'Vùng I'], ['2', 'Vùng II'], ['3', 'Vùng III'], ['4', 'Vùng IV']], 'Chỉ ảnh hưởng mức trần bảo hiểm thất nghiệp.')}${sel('bh', 'Mức đóng bảo hiểm', [['du', 'Trên toàn bộ lương gộp'], ['khac', 'Trên một mức khác'], ['khong', 'Không đóng']])}<div id="lg-nw">${tien('nen', 'Lương đóng bảo hiểm')}</div>${tien('khac', 'Giảm trừ khác mỗi tháng', 'Ví dụ khoản đóng góp từ thiện, hưu trí bổ sung được trừ.')}</div></details></div>
    <div class="qrx"><div id="lg-x" aria-live="polite"></div><button type="button" class="btn" id="lg-c">Chép kết quả</button></div></div>
    <p class="note" id="lg-cc"></p>`;
    let chu = ''; const so = s => { const t = String(s).replace(/[^\d]/g, ''); return t ? +t : 0; };
    function ve() {
      $(r, '#lg-nh').textContent = st.chieu === 'gross' ? 'Lương gộp mỗi tháng (gross)' : 'Lương muốn thực nhận mỗi tháng (net)'; $(r, '#lg-nw').hidden = st.bh !== 'khac'; const n = so(st.so), X = $(r, '#lg-x'), K = KY[st.ky]; $(r, '#lg-c').hidden = true; chu = '';
      $(r, '#lg-cc').innerHTML = `<b>Căn cứ tính, đối chiếu ngày 28/12/2026</b>Bảo hiểm người lao động đóng: xã hội 8%, y tế 1,5%, thất nghiệp 1%. Trần đóng bảo hiểm xã hội, y tế là 20 lần lương cơ sở ${vnd(K.coSo)} đồng (Nghị định 161/2026/NĐ-CP); trần bảo hiểm thất nghiệp là 20 lần lương tối thiểu vùng (${K.nd}). Giảm trừ 15,5 triệu đồng cho bản thân, 6,2 triệu đồng mỗi người phụ thuộc (Nghị quyết 110/2025/UBTVQH15). Biểu thuế 5 bậc theo Luật Thuế thu nhập cá nhân số 109/2025/QH15.<br>Dùng cho người cư trú, hợp đồng lao động từ 3 tháng, tính theo từng tháng. Số quyết toán cả năm và khoản phụ cấp không chịu thuế có thể làm kết quả khác đi.`;
      if (!n) { X.innerHTML = '<div class="qr0">Gõ số tiền để xem kết quả</div>'; return; } if (n < 1000000 || n > 5e9) { X.innerHTML = `<div class="qr0">${n < 1e6 ? 'Số tiền quá nhỏ. Hãy ghi đủ, ví dụ 20.000.000' : 'Số tiền quá lớn để tính lương tháng'}</div>`; return; }
      const o = { ky: st.ky, vung: +st.vung, phuThuoc: +st.pt, bh: st.bh, nen: so(st.nen), khac: so(st.khac) }, k = st.chieu === 'gross' ? tuGross(n, o) : tuNet(n, o), d = (a, b, c) => `<tr${c ? ` class="${c}"` : ''}><td>${a}</td><td>${b}</td></tr>`;
      const L = [['Lương gộp', vnd(k.gross)], ['Bảo hiểm xã hội 8%', '-' + vnd(k.xh)], ['Bảo hiểm y tế 1,5%', '-' + vnd(k.yt)], ['Bảo hiểm thất nghiệp 1%', '-' + vnd(k.tn)], ['Giảm trừ gia cảnh' + (o.khac ? ' và khoản khác' : ''), vnd(k.gt)], ['Phần lương phải tính thuế', vnd(k.tntt)], ['Thuế thu nhập cá nhân', '-' + vnd(k.thue)], ['Thực nhận', vnd(k.net)]].map(x => x[1] === '-0' ? [x[0], '0'] : x);
      const kqN = st.chieu === 'gross' ? ['Thực nhận mỗi tháng', k.net] : ['Lương gộp cần thỏa thuận', k.gross];
      X.innerHTML = `<div class="kql"><span>${kqN[0]}</span><b>${vnd(kqN[1])} đồng</b><small>${k.gross ? 'Bảo hiểm và thuế chiếm ' + ((k.bh + k.thue) / k.gross * 100).toFixed(1).replace('.', ',') + '% lương gộp.' : ''}</small></div><table class="blg"><tbody>${L.map((x, i) => d(x[0], x[1], i === 7 ? 'tong' : i === 4 || i === 5 ? 'phu' : '')).join('')}</tbody></table>${k.ct.length ? `<details class="th"><summary>Thuế từng bậc</summary><table class="blg"><tbody>${k.ct.map(c => d(`${c[1] === Infinity ? 'Trên ' + vnd(c[0] / 1e6) : 'Từ ' + vnd(c[0] / 1e6) + ' đến ' + vnd(c[1] / 1e6)} triệu: ${vnd(c[3])} × ${Math.round(c[2] * 100)}%`, vnd(c[4]))).join('')}</tbody></table></details>` : ''}${k.quaTran ? `<p class="msg">Lương đóng bảo hiểm vượt trần, nên bảo hiểm xã hội và y tế chỉ tính trên ${vnd(k.tran1)} đồng.</p>` : ''}${st.bh !== 'khong' && k.gross < K.vung[o.vung - 1] ? `<p class="msg err">Lương gộp thấp hơn lương tối thiểu vùng (${vnd(K.vung[o.vung - 1])} đồng).</p>` : ''}${st.bh === 'khac' && !o.nen ? '<p class="msg err">Ghi mức lương đóng bảo hiểm trong Tùy chọn thêm.</p>' : ''}`;
      chu = `${K.ten}, ${o.phuThuoc} người phụ thuộc\n` + L.map(x => x[0] + ': ' + x[1] + ' đồng').join('\n'); $(r, '#lg-c').hidden = false;
    }
    const doi = e => { const t = e.target; if (t.name === 'lg-ch') { if (st.chieu !== t.value) st.chieu = t.value; } else if (t.dataset.k) { if (t.hasAttribute('data-tien')) { const sau = t.value.slice(t.selectionEnd).replace(/\D/g, '').length, n = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12), v = n ? vnd(+n) : ''; if (v !== t.value) { t.value = v; let i = v.length, c = 0; while (i > 0 && c < sau) { i--; if (/\d/.test(v[i])) c++; } try { t.setSelectionRange(i, i); } catch (x) { } } } st[t.dataset.k] = t.value; } else return; A.store.set('luong', st); ve(); };
    r.addEventListener('input', doi); r.addEventListener('change', e => { if (e.target.tagName === 'SELECT') doi(e); });
    $(r, '#lg-c').addEventListener('click', () => A.copyText(chu, 'Đã chép kết quả.')); ve();
  }

  const CO = { pdf, 'anh-pdf': anh, 'vong-quay': vong, qr, luong };
  let don = null;
  const THEM = [];
  root.OfficeCC = { co: id => !!CO[id], them(f) { THEM.push(f); }, mo(id, r, api) { A = api; while (THEM.length) Object.assign(CO, THEM.shift()({ $, $$, E, oFile, ganFile, bao, LOI, nut, baoMat, nghi, mb, sach, lamRo, ngauNhien, api })); r.classList.add('cc'); don = CO[id](r) || null; }, dong() { if (don) { try { don(); } catch (e) { } don = null; } }, tinh };
})(typeof window !== 'undefined' ? window : globalThis);
