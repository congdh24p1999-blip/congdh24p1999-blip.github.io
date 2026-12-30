/* Công cụ dùng ngay, phần ba: nén PDF và xuất ảnh, lấy chữ từ ảnh, trộn thư hàng loạt, gộp tách file Excel, xếp chỗ ngồi và chia nhóm.
   Mọi file người dùng chọn được xử lý ngay trong trình duyệt, không gửi đi đâu. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;

  /* ========== Phần tính, tách riêng để thử được ========== */
  // Khóa so tên cột: bỏ dấu, bỏ cách, không phân biệt hoa thường.
  const khoa = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9%]+/g, '');
  const p2 = n => String(n).padStart(2, '0');
  const cham = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  /* ---------- Ô Excel ---------- */
  // Lấy giá trị thật của ô: công thức lấy kết quả, chữ nhiều kiểu thì nối lại.
  function giaTri(v) {
    if (v == null) return null; if (typeof v !== 'object' || v instanceof Date) return typeof v === 'string' ? (v.trim() === '' ? null : v) : v;
    if (v.richText) return v.richText.map(x => x.text).join('') || null; if ('formula' in v || 'sharedFormula' in v) return v.result == null ? null : giaTri(v.result); if ('text' in v) return giaTri(v.text); if (v.error) return v.error; return null;
  }
  // Chữ hiện ra như người dùng thấy trong Excel theo thói quen Việt Nam.
  function hien(v, f) {
    if (v == null) return ''; f = String(f || '');
    if (v instanceof Date) { const gio = v.getUTCHours() || v.getUTCMinutes(), ng = `${p2(v.getUTCDate())}/${p2(v.getUTCMonth() + 1)}/${v.getUTCFullYear()}`, g = `${p2(v.getUTCHours())}:${p2(v.getUTCMinutes())}`; return v.getUTCFullYear() < 1901 ? g : gio && /h/i.test(f) ? `${g} ${ng}` : ng; }
    if (typeof v === 'boolean') return v ? 'Có' : 'Không';
    if (typeof v === 'number') {
      const pt = /%/.test(f), tp = (/\.([0#]+)/.exec(f.split(';')[0]) || [])[1], x = pt ? v * 100 : v; let s = tp != null ? x.toFixed(tp.length) : /^0+$/.test(f) ? String(Math.round(x)).padStart(f.length, '0') : String(Math.round(x * 1e6) / 1e6);
      if (tp && /#/.test(tp)) s = s.replace(/0+$/, '').replace(/\.$/, ''); if (/e/.test(s)) return s;
      let [a, b] = s.split('.'); if (/#,##0|#,#/.test(f)) a = cham(a); return a + (b ? ',' + b : '') + (pt ? '%' : '');
    }
    return String(v).trim();
  }
  const rong = v => v == null || String(v).trim() === '';
  // R là mảng dòng, mỗi dòng là mảng { v, f, phu }, phu là ô bị ô khác gộp lên. Trả về vị trí dòng tiêu đề.
  function timTieuDe(R) {
    const d = R.slice(0, 25).map(r => { const chu = new Set(); let so = 0, n = 0; (r || []).forEach(c => { if (!c || c.phu || rong(c.v)) return; n++; if (typeof c.v === 'string' && !/^[\d.,\s%]+$/.test(c.v) && c.v.length < 60) chu.add(khoa(c.v)); else so++; }); return { chu: chu.size, so, n }; });
    const max = Math.max(0, ...d.map(x => x.so ? 0 : x.chu)); if (max < 2) { const i = d.findIndex(x => x.n); return i < 0 ? -1 : i; }
    return d.findIndex(x => !x.so && x.chu >= Math.max(2, max * .7));
  }
  const laStt = s => /^(stt|tt|sott|sothutu|no)$/.test(khoa(s));
  // Tách bảng thành tên cột và các dòng dữ liệu; bỏ dòng trống, dòng tiêu đề lặp, dòng tổng cộng và chữ ký nếu được yêu cầu.
  function docBang(R, tieuDe, gon) {
    const h = R[tieuDe] || [], cot = []; h.forEach((c, i) => { if (c && !rong(c.v) && !c.phu) cot.push({ i, ten: hien(c.v, c.f).replace(/\s+/g, ' ') }); });
    // Cột có dữ liệu nhưng không có tên vẫn giữ lại.
    const co = new Set(); R.slice(tieuDe + 1).forEach(r => (r || []).forEach((c, i) => { if (c && !c.phu && !rong(c.v)) co.add(i); })); const cuoi = cot.length ? cot[cot.length - 1].i : -1;
    [...co].forEach(i => { if (i <= cuoi && !cot.some(c => c.i === i)) cot.push({ i, ten: `Cột ${i + 1}` }); }); cot.sort((a, b) => a.i - b.i);
    const dem = {}; cot.forEach(c => { const k = khoa(c.ten) || c.ten; if (dem[k]) c.ten += ` (${++dem[k]})`; else dem[k] = 1; });
    const stt = cot.find(c => laStt(c.ten)), kq = []; let bo = 0;
    R.slice(tieuDe + 1).forEach((r, j) => {
      const o = cot.map(c => r && r[c.i] || { v: null }), n = o.filter(c => !rong(c.v)).length, that = o.filter(c => !rong(c.v) && !c.phu).length; if (!n) return;
      if (o.every((c, i) => khoa(hien(c.v, c.f)) === khoa(cot[i].ten))) { bo++; return; }
      if (gon) {
        const dau = o.filter(c => !rong(c.v) && !c.phu).slice(0, 2).map(c => khoa(hien(c.v, c.f)));
        if (dau.some(x => /^(tong|tongcong|cong|tongso|congchung)$/.test(x)) || /^(tongcong|danhsachnaygom|danhsachco|nguoilap|tongso)/.test(dau[0] || '')) { bo++; return; }
        const sttCo = stt && !rong((r[stt.i] || {}).v) && /^\d+$/.test(String(r[stt.i].v).trim()); if (cot.length > 2 && (that < Math.max(2, Math.ceil(cot.length * .34)) || stt && !sttCo && that < cot.length / 2)) { if (!sttCo || that < 2) { bo++; return; } }
      }
      kq.push({ o, dong: tieuDe + 1 + j });
    });
    return { cot, stt: stt ? cot.indexOf(stt) : -1, dong: kq, bo };
  }
  // Nối nhiều bảng: cột trùng tên về cùng một cột, cột mới thêm vào cuối. N: [{ nguon, bang }]
  function gopBang(N, o) {
    o = o || {}; const cot = [], vt = {}; let trung = 0; const co = new Set(), dong = [];
    N.forEach(({ bang }) => bang.cot.forEach(c => { const k = laStt(c.ten) ? 'stt' : khoa(c.ten) || c.ten; if (vt[k] == null) { vt[k] = cot.length; cot.push(c.ten); } }));
    N.forEach(({ nguon, bang }) => { const m = bang.cot.map(c => vt[laStt(c.ten) ? 'stt' : khoa(c.ten) || c.ten]); bang.dong.forEach(d => { const r = cot.map(() => ({ v: null })); d.o.forEach((c, i) => { r[m[i]] = c; }); if (o.trung) { const k = r.map((c, i) => i === vt.stt ? '' : hien(c.v, c.f)).join('\u0001'); if (co.has(k)) { trung++; return; } co.add(k); } dong.push({ o: r, nguon }); }); });
    if (vt.stt != null) dong.forEach((d, i) => { d.o[vt.stt] = { v: i + 1 }; });
    return { cot, dong, trung, stt: vt.stt == null ? -1 : vt.stt };
  }
  const soSanhTen = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  function tachNhom(bang, i) { const m = new Map(); bang.dong.forEach(d => { const t = hien(d.o[i].v, d.o[i].f).replace(/\s+/g, ' ').trim(), k = t.normalize('NFC').toLowerCase(); if (!m.has(k)) m.set(k, { ten: t || 'Để trống', trong: !t, dong: [] }); m.get(k).dong.push(d); }); return [...m.values()].sort((a, b) => a.trong - b.trong || soSanhTen.compare(a.ten, b.ten)); }
  // Cột nào hợp để tách: ưu tiên lớp, đơn vị, phòng; rồi đến cột có ít giá trị khác nhau.
  function cotTach(bang) { const n = bang.dong.length; return bang.cot.map((c, i) => ({ i, ten: c.ten, so: new Set(bang.dong.map(d => hien(d.o[i].v, d.o[i].f).toLowerCase())).size })).filter(c => c.i !== bang.stt).map(c => Object.assign(c, { diem: c.so < 2 || c.so > 200 ? -1 : (/^(lop|tenlop|malop|donvi|khoa|phong|phongthi|tobomon|bomon|to|nhom|phongban|chinhanh)/.test(khoa(c.ten)) ? 1000 : 0) + (c.so <= n / 2 ? 300 : 0) - c.so })).sort((a, b) => b.diem - a.diem); }
  function docCsv(s) {
    s = String(s).replace(/^\ufeff/, ''); const d1 = (s.split(/\r?\n/).find(x => x.trim()) || ''), dem = c => d1.split(c).length - 1, ng = ['\t', ';', ',', '|'].sort((a, b) => dem(b) - dem(a))[0], R = []; let r = [], o = '', q = false;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { o += '"'; i++; } else q = false; } else o += c; } else if (c === '"' && o === '') q = true; else if (c === ng) { r.push(o); o = ''; } else if (c === '\n') { r.push(o); R.push(r); r = []; o = ''; } else if (c !== '\r') o += c; }
    if (o || r.length) { r.push(o); R.push(r); } return R.map(x => x.map(v => { v = v.trim(); return { v: v === '' ? null : v }; }));
  }
  const tenSheet = (t, co) => { let s = String(t).replace(/[\[\]:*?\/\\]+/g, ' ').replace(/^'+|'+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Sheet', i = 2; const g = s; while (co.has(s.toLowerCase())) { const d = ` (${i++})`; s = g.slice(0, 31 - d.length) + d; } co.add(s.toLowerCase()); return s; };

  /* ---------- Chia nhóm ---------- */
  const SO = /^\d{1,2}([.,]\d+)?$/;
  // Mỗi dòng một người; chép từ Excel thì có thể kèm giới tính và điểm.
  function docNguoi(s, docTen) {
    const L = [];
    String(s).split(/\r?\n/).forEach(l => {
      if (!l.trim()) return; const tab = /\t/.test(l), o = (tab ? l.split('\t') : /[;|]/.test(l) ? l.split(/[;|]/) : [l]).map(x => x.trim());
      const iG = o.findIndex(x => /^(nam|nữ|nu)$/i.test(x)); let iD = -1; for (let i = o.length - 1; i > 0; i--)if (SO.test(o[i]) && parseFloat(o[i].replace(',', '.')) <= 10) { iD = i; break; }
      const con = o.filter((x, i) => i !== iG && i !== iD && x), T = docTen(con.join(tab ? '\t' : ' ; ')); if (!T.length) return;
      if (o.length === 1) T.forEach(t => L.push({ ten: t })); else L.push({ ten: T[0], gt: iG < 0 ? '' : /^nam$/i.test(o[iG]) ? 'Nam' : 'Nữ', diem: iD < 0 ? null : parseFloat(o[iD].replace(',', '.')) });
    }); return L;
  }
  const docCap = s => String(s || '').split(/\r?\n/).map(l => l.split(/\s*[,;\t]\s*|\s+-\s+/).map(khoa).filter(Boolean)).filter(l => l.length > 1);
  const tron = (L, ng) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = ng(i + 1);[L[i], L[j]] = [L[j], L[i]]; } return L; };
  // Người trong cùng một dòng "không xếp chung" không được ở cùng nhóm. xung(a,b) trả true nếu phạm.
  function taoXung(cap) { return (a, b) => cap.some(c => { const x = khoa(a.ten), y = khoa(b.ten); return x !== y && c.includes(x) && c.includes(y); }); }
  function chiaNhom(P, n, cach, cap, ng) {
    n = Math.max(1, Math.min(n, P.length)); const xung = taoXung(cap || []); let tot = null;
    const phamTrong = g => { let t = 0; for (let i = 0; i < g.length; i++)for (let j = i + 1; j < g.length; j++)if (xung(g[i], g[j])) t++; return t; };
    for (let lan = 0; lan < (cap && cap.length ? 30 : 1); lan++) {
      let L = tron(P, ng); const bac = new Map();
      if (cach === 'diem') L = L.sort((a, b) => (b.diem == null ? -1 : b.diem) - (a.diem == null ? -1 : a.diem)); else if (cach === 'gt') L = L.sort((a, b) => (a.gt || 'z') < (b.gt || 'z') ? -1 : (a.gt || 'z') > (b.gt || 'z') ? 1 : 0);
      const G = Array.from({ length: n }, () => []);
      if (cach === 'diem') { const tong = Array(n).fill(0); for (let i = 0; i < L.length; i += n) { const k = L.slice(i, i + n), thu = tron([...G.keys()], ng).sort((a, b) => tong[a] - tong[b]); k.forEach((p, j) => { G[thu[j]].push(p); tong[thu[j]] += p.diem || 0; bac.set(p, i); }); } }
      else { const dau = tron([...G.keys()], ng); L.forEach((p, i) => { G[dau[i % n]].push(p); bac.set(p, cach === 'gt' ? p.gt : 0); }); }
      let pham = G.reduce((a, g) => a + phamTrong(g), 0);
      for (let b = 0; pham && b < 1500; b++) { const a = ng(n), c = ng(n); if (a === c) continue; const i = ng(G[a].length), j = ng(G[c].length); if (bac.get(G[a][i]) !== bac.get(G[c][j])) continue; const cu = phamTrong(G[a]) + phamTrong(G[c]);[G[a][i], G[c][j]] = [G[c][j], G[a][i]]; const moi = phamTrong(G[a]) + phamTrong(G[c]); if (moi > cu) [G[a][i], G[c][j]] = [G[c][j], G[a][i]]; else pham += moi - cu; }
      if (!tot || pham < tot.pham) tot = { G: G.map(g => tron(g, ng)).sort((a, b) => b.length - a.length), pham }; if (!tot.pham) break;
    } return tot;
  }
  // Sơ đồ chỗ: o.day dãy bàn, o.ban chỗ mỗi bàn, o.xen để trống xen kẽ. Trả về lưới hàng × cột.
  function xepCho(P, o, cap, ng) {
    const C = o.day * o.ban, mo = (h, c) => !o.xen || (h * 0 + c % 2 === 0), moiHang = Array.from({ length: C }, (_, c) => mo(0, c)).filter(Boolean).length, H = Math.max(1, Math.ceil(P.length / moiHang)), xung = taoXung(cap || []); let L = o.ngau ? tron(P, ng) : P.slice();
    const cho = []; for (let h = 0; h < H; h++)for (let c = 0; c < C; c++)if (mo(h, c)) cho.push([h, c]); const luoi = () => { const g = Array.from({ length: H }, () => Array(C).fill(null)); cho.forEach(([h, c], i) => { g[h][c] = L[i] || null; }); return g; };
    const gan = (a, b) => a[0] === b[0] && Math.abs(a[1] - b[1]) <= (o.xen ? 2 : 1) && Math.floor(a[1] / o.ban) === Math.floor(b[1] / o.ban) || a[0] === b[0] && Math.abs(a[1] - b[1]) === 1 || a[1] === b[1] && Math.abs(a[0] - b[0]) === 1;
    const phamO = i => { let t = 0; if (L[i]) for (let j = 0; j < L.length; j++)if (j !== i && L[j] && gan(cho[i], cho[j]) && xung(L[i], L[j])) t++; return t; }, tong = () => L.reduce((a, _, i) => a + phamO(i), 0) / 2;
    let pham = cap && cap.length ? tong() : 0; if (o.ngau) for (let b = 0; pham && b < 3000; b++) { const i = ng(L.length), j = ng(L.length); if (i === j || !phamO(i) && !phamO(j)) continue;[L[i], L[j]] = [L[j], L[i]]; const m = tong(); if (m > pham) [L[i], L[j]] = [L[j], L[i]]; else pham = m; }
    return { g: luoi(), H, C, pham };
  }

  /* ---------- Trộn thư ---------- */
  const TRUONG = /«\s*([^«»\n]{1,60}?)\s*»|\{\{\s*([^{}\n]{1,60}?)\s*\}\}|<<\s*([^<>\n]{1,60}?)\s*>>|\{\s*([\p{L}_][^{}\n]{0,59}?)\s*\}/gu;
  function timTruong(s) { return [...String(s).matchAll(TRUONG)].map(m => ({ a: m.index, b: m.index + m[0].length, ten: (m[1] || m[2] || m[3] || m[4]).trim() })); }
  const DONG = [['hoten', 'hovaten', 'ten', 'tennguoinhan', 'hotensinhvien'], ['diem', 'diemtongket', 'diemtb'], ['lop', 'tenlop'], ['donvi', 'khoa', 'coquan'], ['chucvu', 'chucdanh'], ['ngaysinh', 'nsinh'], ['masv', 'mssv', 'masinhvien', 'ma']];
  // Ghép trường trong mẫu với cột trong danh sách: trùng tên trước, sau đó đến tên gần nghĩa.
  function ghepCot(T, cot) { const K = cot.map(khoa); return T.map(t => { const k = khoa(t); let i = K.indexOf(k); if (i < 0) { const d = DONG.find(x => x.includes(k)); if (d) i = K.findIndex(x => d.includes(x)); } return i; }); }

  const tinh = { khoa, giaTri, hien, timTieuDe, docBang, gopBang, tachNhom, cotTach, docCsv, tenSheet, docNguoi, docCap, chiaNhom, xepCho, timTruong, ghepCot };
  if (isNode) { module.exports = tinh; return; }
  root.OfficeCC3 = tinh;
  root.OfficeCC.them(giaoDien);

  /* ========== Phần giao diện ========== */
  function giaoDien(H) {
    const { $, $$, E, oFile, ganFile, bao, LOI, nut, baoMat, nghi, mb, sach, lamRo, ngauNhien } = H, A = H.api, X2 = root.OfficeCC2, T1 = root.OfficeCC.tinh;
    const sel = (id, n, L, v, ca) => `<label for="${id}"${ca ? ' class="ca"' : ''}>${n}<select id="${id}">${L.map(x => `<option value="${E(x[0])}"${String(x[0]) === String(v) ? ' selected' : ''}>${E(x[1])}</option>`).join('')}</select></label>`;
    const chonK = (name, nhan, L, v) => `<div class="chonk" role="radiogroup" aria-label="${nhan}">${L.map(x => `<label><input type="radio" name="${name}" value="${x[0]}"${x[0] === v ? ' checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>`;
    const cv = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
    const blob = (k, t, q) => new Promise((ok, loi) => k.toBlob(b => b ? ok(b) : loi(new Error('anh')), t, q));
    const loiChung = (e, x) => LOI(e) || e && e.luu || x, goc = f => sach(String(f).replace(/\.[^.]+$/, '')) || 'file';
    const gom = async (L, ten) => { await A.loadLib('JSZip'); const z = new root.JSZip(), co = new Set(); L.forEach(([n, b]) => { let t = n, i = 2; while (co.has(t.toLowerCase())) t = n.replace(/(\.\w+)$/, ` (${i++})$1`); co.add(t.toLowerCase()); z.file(t, b); }); return A.luu(await z.generateAsync({ type: 'blob', mimeType: 'application/zip', compression: 'DEFLATE' }), ten); };
    const ngat = f => { throw { luu: f }; };
    async function moPdf(f) {
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') ngat(`“${f.name}” không phải file PDF.`);
      await A.loadLib(['PDFLib', 'pdfjsLib', 'pdfjsWorker']); const b = new Uint8Array(await f.arrayBuffer());
      try { const doc = await root.pdfjsLib.getDocument({ data: b.slice(), isEvalSupported: false, useSystemFonts: true, verbosity: 0 }).promise; return { b, doc, n: doc.numPages }; }
      catch (e) { ngat(e && e.name === 'PasswordException' ? `“${f.name}” có mật khẩu. Hãy bỏ mật khẩu rồi chọn lại.` : `“${f.name}” bị hỏng hoặc không phải PDF.`); }
    }
    async function trangAnh(doc, i, dpi) { const p = await doc.getPage(i), g = p.getViewport({ scale: 1 }), t = Math.min(dpi / 72, 8000 / Math.max(g.width, g.height), Math.sqrt(16e6 / (g.width * g.height))), v = p.getViewport({ scale: t }), k = cv(v.width, v.height), x = k.getContext('2d', { alpha: false }); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); await p.render({ canvasContext: x, viewport: v, intent: 'print' }).promise; p.cleanup(); return { k, w: g.width, h: g.height }; }

    /* ---------- 11. Nén PDF, xuất thành ảnh ---------- */
    // Bỏ thông tin xoay của ảnh chụp, vì trình đọc PDF không dùng tới nó.
    function boExif(b) { if (b[0] !== 0xff || b[1] !== 0xd8) return b; const L = [b.subarray(0, 2)]; let i = 2; while (i + 4 < b.length && b[i] === 0xff && b[i + 1] !== 0xda) { const n = b[i + 2] * 256 + b[i + 3] + 2; if (b[i + 1] !== 0xe1) L.push(b.subarray(i, i + n)); i += n; } L.push(b.subarray(i)); return noi(L); }
    function noi(L) { const k = new Uint8Array(L.reduce((a, x) => a + x.length, 0)); let i = 0; L.forEach(x => { k.set(x, i); i += x.length; }); return k; }
    const soKenh = b => { let i = 2; while (i + 9 < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return b[i + 9]; if (m === 0xff || m >= 0xd0 && m <= 0xd9 || m === 1) { i += m === 0xff ? 1 : 2; continue; } i += b[i + 2] * 256 + b[i + 3] + 2; } return 0; };
    const xaNen = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    function boDuDoan(d, w, h, n) { const r = w * n, k = new Uint8Array(r * h); for (let y = 0; y < h; y++) { const t = d[y * (r + 1)], o = y * (r + 1) + 1, q = y * r; for (let i = 0; i < r; i++) { const a = i >= n ? k[q + i - n] : 0, b = y ? k[q - r + i] : 0, c = y && i >= n ? k[q - r + i - n] : 0; let v = d[o + i]; if (t === 1) v += a; else if (t === 2) v += b; else if (t === 3) v += (a + b) >> 1; else if (t === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } k[q + i] = v; } } return k; }
    // Thu nhỏ và nén lại các ảnh trong file, giữ nguyên chữ và hình vẽ. max: cạnh dài tối đa, q: chất lượng ảnh.
    async function nenPdf(bytes, max, q, tien) {
      const PL = root.PDFLib, { PDFName: N, PDFRawStream, PDFArray, PDFNumber, PDFDict, PDFRef, PDFStream } = PL, D = await PL.PDFDocument.load(bytes, { updateMetadata: false }), c = D.context, lay = (d, k) => { const v = d.get(N.of(k)); return v instanceof PDFRef ? c.lookup(v) : v; }, so = v => v instanceof PDFNumber ? v.asNumber() : 0;
      const kenh = v => { if (v instanceof PDFRef) v = c.lookup(v); if (v === N.of('DeviceRGB')) return 3; if (v === N.of('DeviceGray')) return 1; if (v instanceof PDFArray) { const t = v.lookup(0); if (t === N.of('CalRGB')) return 3; if (t === N.of('CalGray')) return 1; if (t === N.of('ICCBased')) { const s = v.lookup(1); return s && s.dict ? so(lay(s.dict, 'N')) : 0; } } return 0; };
      const L = [], mat = new Set(); for (const [ref, o] of c.enumerateIndirectObjects()) if (o instanceof PDFRawStream && lay(o.dict, 'Subtype') === N.of('Image')) { L.push([ref, o]); const m = o.dict.get(N.of('SMask')); if (m instanceof PDFRef) mat.add(m.tag); }
      let i = 0; for (const [ref, o] of L) {
        if (tien) tien(++i, L.length); if (i % 3 === 0) await nghi(); const d = o.dict; if (mat.has(ref.tag) || d.get(N.of('ImageMask')) || d.get(N.of('Decode')) || lay(d, 'Mask') instanceof PDFArray || o.contents.length < 6000) continue;
        try {
          let F = lay(d, 'Filter'), b = o.contents; if (F instanceof PDFArray) { const a = F.asArray(); if (a.length === 2 && a[0] === N.of('FlateDecode') && a[1] === N.of('DCTDecode')) { b = await xaNen(b); F = a[1]; } else if (a.length === 1) F = a[0]; else continue; }
          const w = so(lay(d, 'Width')), h = so(lay(d, 'Height')), n = kenh(lay(d, 'ColorSpace')); let im;
          if (F === N.of('DCTDecode')) { const s = soKenh(b); if (s !== 3 && s !== 1) continue; const bl = new Blob([boExif(b)], { type: 'image/jpeg' }); try { im = await createImageBitmap(bl, { colorSpaceConversion: 'none' }); } catch (e) { im = await createImageBitmap(bl); } }
          else if (F === N.of('FlateDecode') && so(lay(d, 'BitsPerComponent')) === 8 && (n === 3 || n === 1) && w * h < 4e7) {
            let P = lay(d, 'DecodeParms'); if (P instanceof PDFArray) P = P.lookup(0); const dd = P instanceof PDFDict ? so(lay(P, 'Predictor')) || 1 : 1; if (dd === 2) continue; let u = await xaNen(b); if (dd >= 10) u = boDuDoan(u, w, h, n); if (u.length < w * h * n) continue;
            const I = new ImageData(w, h), z = I.data; for (let p = 0, a = 0; p < w * h; p++) { z[p * 4] = u[a]; z[p * 4 + 1] = u[n === 3 ? a + 1 : a]; z[p * 4 + 2] = u[n === 3 ? a + 2 : a]; z[p * 4 + 3] = 255; a += n; } im = cv(w, h); im.getContext('2d').putImageData(I, 0, 0);
          } else continue;
          const t = Math.min(1, max / Math.max(im.width, im.height)); let ng = im, a = im.width, e = im.height; const W = Math.max(1, Math.round(a * t)), G = Math.max(1, Math.round(e * t));
          while (a > W * 2.2) { const k = cv(a / 2, e / 2), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(ng, 0, 0, k.width, k.height); ng = k; a = k.width; e = k.height; }
          const k = cv(W, G), x = k.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; x.drawImage(ng, 0, 0, W, G); const m = new Uint8Array(await (await blob(k, 'image/jpeg', q)).arrayBuffer()); if (im.close) im.close(); if (m.length > o.contents.length * .92) continue;
          const nd = d.clone(c); nd.set(N.of('Width'), PDFNumber.of(W)); nd.set(N.of('Height'), PDFNumber.of(G)); nd.set(N.of('BitsPerComponent'), PDFNumber.of(8)); nd.set(N.of('Filter'), N.of('DCTDecode')); nd.delete(N.of('DecodeParms')); if (n !== 3) nd.set(N.of('ColorSpace'), N.of('DeviceRGB')); nd.set(N.of('Length'), PDFNumber.of(m.length)); c.assign(ref, PDFRawStream.of(nd, m));
        } catch (e) { /* ảnh lạ thì để nguyên */ }
      }
      // Bỏ các phần không còn được dùng tới.
      const thay = new Set(), hang = [c.trailerInfo.Root, c.trailerInfo.Info, c.trailerInfo.Encrypt, c.trailerInfo.ID]; while (hang.length) { const v = hang.pop(); if (v instanceof PDFRef) { if (!thay.has(v.tag)) { thay.add(v.tag); hang.push(c.lookup(v)); } } else if (v instanceof PDFDict) v.entries().forEach(z => hang.push(z[1])); else if (v instanceof PDFArray) v.asArray().forEach(z => hang.push(z)); else if (v instanceof PDFStream) hang.push(v.dict); }
      c.enumerateIndirectObjects().forEach(([r0]) => { if (!thay.has(r0.tag)) c.delete(r0); });
      return new Uint8Array(await D.save({ updateFieldAppearances: false }));
    }
    async function pdfAnh(doc, dpi, q, tien) { const D = await root.PDFLib.PDFDocument.create(); for (let i = 1; i <= doc.numPages; i++) { tien(i, doc.numPages); const { k, w, h } = await trangAnh(doc, i, dpi), m = await D.embedJpg(await (await blob(k, 'image/jpeg', q)).arrayBuffer()); D.addPage([w, h]).drawImage(m, { x: 0, y: 0, width: w, height: h }); k.width = k.height = 1; await nghi(); } return new Uint8Array(await D.save()); }
    const BAC = [[1754, .8], [1286, .66], [935, .5], [700, .36]];
    function nenp(r) {
      let L = [], so = 0, ban = false, viec = 'nen', luot = 0; const st = Object.assign({ muc: 'vua', kieu: 'jpeg', dpi: '150' }, A.store.get('nenpdf') || {});
      r.innerHTML = `${chonK('np-v', 'Việc cần làm', [['nen', 'Giảm dung lượng'], ['anh', 'Xuất thành ảnh']], viec)}${oFile('np-f', 'Chọn file PDF', 'Chọn nhiều file một lúc được.', '.pdf,application/pdf')}${baoMat}<p class="msg" id="np-m" role="status" aria-live="polite"></p>
      <div id="np-than" class="cot" hidden><div data-n="nen">${sel('np-muc', 'Mức nén', [['vua', 'Vừa, vẫn nét khi in'], ['nhe', 'Nhẹ, để gửi mail, Zalo'], ['10', 'Dưới 10 MB'], ['5', 'Dưới 5 MB'], ['2', 'Dưới 2 MB'], ['1', 'Dưới 1 MB'], ['trang', 'Mạnh nhất, mỗi trang thành ảnh']], st.muc)}<p class="msg" id="np-gc"></p></div>
      <div data-n="anh" class="two" hidden>${sel('np-kieu', 'Kiểu ảnh', [['jpeg', 'JPG, nhẹ'], ['png', 'PNG, nét chữ']], st.kieu)}${sel('np-dpi', 'Độ nét', [['100', 'Vừa, để xem'], ['150', 'Cao, chèn Word'], ['250', 'Rất cao, để in']], st.dpi)}<label for="np-tr" class="ca">Trang cần xuất<input id="np-tr" inputmode="numeric" placeholder="Để trống là tất cả, hoặc ghi 1-3, 5"></label></div>
      <div class="dsf" id="np-ds"></div></div><div class="dock df" id="np-d" hidden><button type="button" class="btn pri" id="np-tai"></button></div>`;
      const M = bao(r, '#np-m'), ds = $(r, '#np-ds'), nu = $(r, '#np-tai');
      const tin = o => viec === 'anh' ? `${o.n} trang, ${mb(o.co)}` : o.loi ? `<span class="err">${E(o.loi)}</span>` : o.kq ? (o.kq.length < o.co * .97 ? `<b>${mb(o.co)} → ${mb(o.kq.length)}</b>, nhẹ đi ${Math.round(100 - o.kq.length / o.co * 100)}%` : `${mb(o.co)}, file này đã gọn sẵn nên không nén thêm được`) + (o.chua ? '<br>Chưa xuống tới mức đã chọn. Hãy thử mức Mạnh nhất.' : '') : o.dang || 'Đang chờ…';
      const duoc = () => L.filter(o => viec === 'anh' || o.kq && o.kq.length < o.co * .97);
      function nutTai() { const X = duoc(); nu.disabled = ban || !X.length || viec === 'nen' && L.some(o => !o.kq && !o.loi); nu.innerHTML = viec === 'anh' ? 'Tải ảnh' : `Tải file đã nén <span class="ext">.${X.length > 1 ? 'zip' : 'pdf'}</span>`; }
      function ve() { $(r, '#np-than').hidden = $(r, '#np-d').hidden = !L.length; $$(r, '[data-n]').forEach(x => { x.hidden = x.dataset.n !== viec; }); ds.innerHTML = L.map(o => `<div class="fr1" data-id="${o.id}"><div><b>${E(o.ten)}</b><span class="tin" aria-live="polite">${tin(o)}</span>${o.ky && viec === 'nen' ? '<span class="err">File có chữ ký số. Nén xong chữ ký số không còn hiệu lực, hãy giữ bản gốc.</span>' : ''}</div>${nut('x', 'Bỏ file ' + o.ten, 'bo')}</div>`).join(''); $(r, '#np-gc').textContent = st.muc === 'trang' ? 'File thành ảnh chụp từng trang: không tìm kiếm hay chép chữ được nữa.' : 'Chữ và hình vẽ giữ nguyên, chỉ thu nhỏ các ảnh trong file.'; nutTai(); }
      const capNhat = o => { const e = $(ds, `[data-id="${o.id}"] .tin`); if (e) e.innerHTML = tin(o); };
      async function chay() {
        if (viec !== 'nen') return; const l = ++luot; L.forEach(o => { o.kq = o.loi = null; o.chua = false; o.dang = ''; }); ve();
        for (const o of L.slice()) {
          if (l !== luot || !r.isConnected) return; const tien = (i, n) => { if (l !== luot) throw { huy: 1 }; o.dang = `Đang nén ${i} trên ${n}…`; capNhat(o); }; let k = null, chua = false; o.dang = 'Đang nén…'; capNhat(o); await nghi();
          try {
            if (st.muc === 'trang') k = await pdfAnh(o.doc, 110, .6, tien); else if (+st.muc) { const D = +st.muc * 1048576; if (o.co <= D) k = o.b; else { for (const [m, q] of BAC) { const x = await nenPdf(o.b, m, q, tien); if (!k || x.length < k.length) k = x; if (k.length <= D) break; } chua = k.length > D; } } else k = await nenPdf(o.b, ...BAC[st.muc === 'nhe' ? 1 : 0], tien);
            if (l !== luot) return; o.kq = k; o.chua = chua;
          } catch (e) { if (e && e.huy) return; o.loi = loiChung(e, 'Không nén được file này. Hãy thử mức Mạnh nhất.'); } capNhat(o); nutTai();
        }
      }
      ganFile(r, async fs => { if (ban) return; ban = true; const loi = []; let i = 0; for (const f of fs) { M(`Đang mở file ${++i} trên ${fs.length}…`); try { const p = await moPdf(f); let ky = false; try { ky = new TextDecoder('latin1').decode(p.b).includes('/ByteRange'); } catch (e) { } L.push({ id: ++so, ten: f.name, co: f.size, b: p.b, doc: p.doc, n: p.n, ky }); } catch (e) { loi.push(loiChung(e, `Không mở được “${f.name}”.`)); } } ban = false; if (!r.isConnected) return; M(loi.join(' '), !!loi.length); ve(); chay(); });
      r.addEventListener('change', e => { const t = e.target; if (t.name === 'np-v') { viec = t.value; luot++; M(''); ve(); chay(); return; } const k = { 'np-muc': 'muc', 'np-kieu': 'kieu', 'np-dpi': 'dpi' }[t.id]; if (!k) return; st[k] = t.value; A.store.set('nenpdf', st); if (k === 'muc') chay(); });
      ds.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const id = +b.closest('[data-id]').dataset.id, o = L.find(x => x.id === id); L = L.filter(x => x !== o); o.doc.destroy(); if (L.some(x => !x.kq && !x.loi)) chay(); else ve(); if (!L.length) M(''); });
      nu.addEventListener('click', async () => {
        nu.disabled = true; ban = true;
        try {
          if (viec === 'nen') { const X = duoc(), t = o => `${goc(o.ten)} - đã nén.pdf`; M(X.length === 1 ? await A.luu(new Blob([X[0].kq], { type: 'application/pdf' }), t(X[0])) : await gom(X.map(o => [t(o), o.kq]), `${X.length} file PDF đã nén.zip`)); }
          else {
            const kq = [], du = st.kieu === 'png' ? 'png' : 'jpg', s = $(r, '#np-tr').value; for (const o of L) { const T = T1.docTrang(s, o.n); if (!T) ngat(`“${o.ten}” có ${o.n} trang, số trang ghi chưa đúng. Ví dụ: 1-3, 5.`); const D = [...new Set(T)], ph = String(o.n).length; for (let i = 0; i < D.length; i++) { M(`Đang xuất trang ${i + 1} trên ${D.length} của “${o.ten}”…`); const { k } = await trangAnh(o.doc, D[i], +st.dpi); kq.push([`${goc(o.ten)}${o.n > 1 ? ' - trang ' + String(D[i]).padStart(ph, '0') : ''}.${du}`, await blob(k, 'image/' + st.kieu, .88)]); k.width = k.height = 1; await nghi(); if (!r.isConnected) return; } }
            M(kq.length === 1 ? await A.luu(kq[0][1], kq[0][0]) : await gom(kq, `${goc(L[0].ten)} - ${kq.length} ảnh.zip`));
          }
        } catch (e) { M(loiChung(e, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { ban = false; nutTai(); }
      });
      return () => { luot++; L.forEach(o => o.doc.destroy()); };
    }

    /* ---------- 12. Lấy chữ từ ảnh ---------- */
    let mayDoc = null; const CDN = 'https://cdn.jsdelivr.net/npm/';
    // Bộ đọc chữ chạy ngay trên máy. Lần đầu tải khoảng 5 MB, sau đó trình duyệt nhớ lại.
    async function layMay(tien) {
      if (mayDoc) return mayDoc; await A.loadLib('Tesseract'); await A.loadLib('OCRVIE');
      // Dữ liệu tiếng Việt đi kèm trang, nên bộ đọc nhận thẳng từ đây, không gọi ra ngoài.
      const u = URL.createObjectURL(new Blob([`const D=Uint8Array.from(atob("${root.OCRVIE}"),c=>c.charCodeAt(0));self.fetch=async()=>new Response(D);importScripts("${CDN}tesseract.js@7.0.0/dist/worker.min.js");`], { type: 'text/javascript' }));
      let het; const cho = new Promise((_, no) => { het = setTimeout(() => no(new Error('may')), 90000); });
      try { mayDoc = await Promise.race([root.Tesseract.createWorker('vie', 1, { workerPath: u, workerBlobURL: false, corePath: CDN + 'tesseract.js-core@7.0.0', langPath: 'https://vie', gzip: true, cacheMethod: 'none', logger: m => mayDoc0.f && mayDoc0.f(m), errorHandler: () => { } }), cho]); } catch (e) { throw { luu: 'Trình duyệt này chưa chạy được bộ đọc chữ. Kiểm tra mạng rồi thử lại, hoặc mở trang bằng Chrome, Edge, Safari bản mới.' }; } finally { clearTimeout(het); URL.revokeObjectURL(u); }
      await mayDoc.setParameters({ preserve_interword_spaces: '0', tessedit_pageseg_mode: '3' }); return mayDoc;
    }
    const mayDoc0 = { f: null };
    async function docAnh(k, tien) {
      const lon = Math.max(k.width, k.height), t = lon < 1100 ? Math.min(3, 2200 / lon) : lon > 3000 ? 3000 / lon : lon < 1800 ? 1.5 : 1, c = cv(k.width * t, k.height * t), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, c.width, c.height);
      // Chữ sáng trên nền tối (chụp màn hình) thì đảo màu trước.
      const s = cv(64, 64), y = s.getContext('2d', { willReadFrequently: true }); y.drawImage(c, 0, 0, 64, 64); const D = y.getImageData(0, 0, 64, 64).data; let tb = 0; for (let i = 0; i < D.length; i += 4)tb += D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; if (tb / 4096 < 105) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; } lamRo(c, true);
      const m = await layMay(); mayDoc0.f = z => z.status === 'recognizing text' && tien && tien(z.progress); const { data } = await m.recognize(c, {}, { text: true, blocks: true }); mayDoc0.f = null; const W = []; (data.blocks || []).forEach(b => b.paragraphs.forEach(p => p.lines.forEach(l => l.words.forEach(w => { if (w.confidence < 65 && /[\p{L}\p{N}]{2,}/u.test(w.text)) W.push(w.text); }))));
      return { chu: (data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').normalize('NFC').trim(), tin: data.confidence || 0, ngo: W };
    }
    const chuPdf = async p => { const c = await p.getTextContent(); let s = '', y = null; c.items.forEach(i => { if (!('str' in i)) return; const h = i.transform[5]; if (y != null && !s.endsWith('\n') && Math.abs(h - y) > (i.height || 8) * .6) s += '\n'; s += i.str; if (i.hasEOL) s += '\n'; if (i.str) y = h; }); return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').normalize('NFC').trim(); };
    function ocr(r) {
      let ban = false, huy = false, ngo = [];
      r.innerHTML = `${oFile('oc-f', 'Chọn ảnh hoặc PDF', 'Ảnh chụp giấy tờ, ảnh màn hình, PDF bản quét. <span class="chuot">Dán ảnh bằng Ctrl+V cũng được.</span>', 'image/*,.pdf,application/pdf')}${baoMat}<p class="msg">Chữ in rõ đọc tốt nhất. Chữ viết tay và công thức toán chưa đọc được. Lần đầu mở cần tải bộ đọc chữ khoảng 5 MB.</p><div id="oc-t" class="tienb" hidden><i></i></div><p class="msg" id="oc-m" role="status" aria-live="polite"></p>
      <div id="oc-than" class="cot" hidden><label for="oc-chu">Chữ đọc được<small>Sửa ngay trong ô này được. Hãy soát lại số, tên riêng và dấu trước khi dùng.</small><textarea id="oc-chu" class="lg" spellcheck="false"></textarea></label><div id="oc-ngo"></div><div class="kyb"><button type="button" class="btn sm" id="oc-noi">Nối dòng thành đoạn</button><button type="button" class="btn sm" id="oc-xoa">Xóa hết</button></div></div>
      <div class="dock df" id="oc-d" hidden><button type="button" class="btn pri" id="oc-ch">Chép chữ</button><button type="button" class="btn" id="oc-w">Tải <span class="ext">.docx</span></button></div>`;
      const M = bao(r, '#oc-m'), ta = $(r, '#oc-chu'), tb = $(r, '#oc-t'), thanh = v => { tb.hidden = v == null; if (v != null) $(tb, 'i').style.width = Math.round(v * 100) + '%'; };
      const hienN = () => { const co = !!ta.value.trim(); $(r, '#oc-than').hidden = $(r, '#oc-d').hidden = !co; const N = [...new Set(ngo)].filter(w => ta.value.includes(w)).slice(0, 24); $(r, '#oc-ngo').innerHTML = N.length ? `<p class="msg">Chỗ đọc chưa chắc, bấm để tìm tới:</p><div class="kyb ngo">${N.map(w => `<button type="button" class="btn sm" data-w="${E(w)}">${E(w)}</button>`).join('')}</div>` : ''; };
      async function doc(fs) {
        if (ban) return; ban = true; huy = false; ngo = ngo || []; const loi = [], kq = []; let viec = [];
        try {
          for (const f of fs) { M(`Đang mở “${f.name || 'ảnh vừa dán'}”…`); try { if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') { const p = await moPdf(f); if (p.n > 30) loi.push(`“${f.name}” có ${p.n} trang, chỉ đọc 30 trang đầu.`); for (let i = 1; i <= Math.min(30, p.n); i++)viec.push({ ten: f.name, p, i }); } else { let b; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { ngat(/\.hei[cf]$/i.test(f.name) ? `“${f.name}” là ảnh HEIC, trình duyệt này không đọc được. Hãy đổi sang JPG.` : `Không đọc được “${f.name}”.`); } viec.push({ ten: f.name, b }); } } catch (e) { loi.push(loiChung(e, `Không mở được “${f.name}”.`)); } }
          let j = 0, tong = 0, dem = 0; thanh(0); for (const v of viec) {
            const nhan = viec.length > 1 ? `phần ${j + 1} trên ${viec.length}` : 'chữ'; if (!mayDoc) M('Đang tải bộ đọc chữ…'); else M(`Đang đọc ${nhan}…`); let s = '';
            if (v.p) { const t = await v.p.doc.getPage(v.i); s = await chuPdf(t); if (s.replace(/\s/g, '').length < 20) s = ''; }
            if (!s) { let k = v.b; if (v.p) k = (await trangAnh(v.p.doc, v.i, 200)).k; await layMay(); M(`Đang đọc ${nhan}…`); const o = await docAnh(k, x => { if (r.isConnected) thanh((j + x) / viec.length); }); if (huy || !r.isConnected) return; s = o.chu; ngo.push(...o.ngo); if (s) { tong += o.tin; dem++; } if (v.b && v.b.close) v.b.close(); }
            if (s) kq.push(s); j++; thanh(j / viec.length); if (huy || !r.isConnected) return;
          }
          if (kq.length) { ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + kq.join('\n\n'); const c = dem && tong / dem < 70; M([...loi, c ? 'Ảnh hơi mờ nên có thể sai nhiều chữ. Chụp thẳng, đủ sáng sẽ đọc tốt hơn.' : `Đã đọc xong${viec.length > 1 ? ` ${viec.length} phần` : ''}.`].join(' '), !!loi.length); hienN(); $(r, '#oc-than').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else M([...loi, viec.length ? 'Không thấy chữ nào. Hãy thử ảnh rõ hơn.' : ''].join(' ').trim(), true);
        } catch (e) { M(loiChung(e, 'Chưa đọc được. Hãy thử ảnh khác hoặc tải lại trang.'), true); } finally { ban = false; thanh(null); new Set(viec.map(v => v.p).filter(Boolean)).forEach(p => p.doc.destroy()); }
      }
      ganFile(r, doc); const dan = e => { if (!r.isConnected) return; const L = [...(e.clipboardData && e.clipboardData.files || [])].filter(f => /^image\//.test(f.type)); if (L.length) { e.preventDefault(); doc(L); } }; document.addEventListener('paste', dan);
      ta.addEventListener('input', () => { if (!ta.value.trim()) hienN(); });
      r.addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (!w) return; const i = ta.value.indexOf(w.dataset.w); if (i < 0) return hienN(); ta.focus(); ta.setSelectionRange(i, i + w.dataset.w.length); const h = parseFloat(getComputedStyle(ta).lineHeight), d = ta.value.slice(0, i).split('\n').length; ta.scrollTop = Math.max(0, d * h - ta.clientHeight / 2); });
      $(r, '#oc-noi').addEventListener('click', () => { ta.value = X2.noiDong(ta.value); hienN(); }); $(r, '#oc-xoa').addEventListener('click', () => { ta.value = ''; ngo = []; M(''); hienN(); });
      $(r, '#oc-ch').addEventListener('click', () => A.copyText(ta.value, 'Đã chép chữ.'));
      $(r, '#oc-w').addEventListener('click', async e => { const nu = e.currentTarget; nu.disabled = true; try { await A.loadLib('docx'); const D = root.docx; M(await A.luu(await D.Packer.toBlob(new D.Document({ styles: { default: { document: { run: { font: 'Times New Roman', size: 28 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } }, children: ta.value.split('\n').map(t => new D.Paragraph({ children: [new D.TextRun(t)], spacing: { after: 60 } })) }] })), 'Chữ từ ảnh.docx')); } catch (x) { M(loiChung(x, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; } });
      return () => { huy = true; document.removeEventListener('paste', dan); if (mayDoc) { mayDoc.terminate(); mayDoc = null; } };
    }

    /* ---------- Đọc file Excel, dùng chung cho gộp tách và trộn thư ---------- */
    async function moExcel(f) {
      if (/\.csv$|\.txt$/i.test(f.name)) { const u = new Uint8Array(await f.arrayBuffer()); return { ten: f.name, wb: null, sheet: [{ ten: goc(f.name), R: docCsv(new TextDecoder(u[0] === 255 && u[1] === 254 ? 'utf-16le' : 'utf-8').decode(u)) }] }; }
      const u = new Uint8Array(await f.arrayBuffer()); if (u[0] === 0xd0 && u[1] === 0xcf) ngat(/\.xls$/i.test(f.name) ? `“${f.name}” là kiểu Excel cũ .xls. Hãy mở bằng Excel, chọn File, Save As, kiểu .xlsx rồi chọn lại.` : /\.xls[xm]$/i.test(f.name) ? `“${f.name}” có mật khẩu. Hãy bỏ mật khẩu rồi chọn lại.` : `“${f.name}” không phải file Excel.`); if (u[0] !== 80 || u[1] !== 75) ngat(`“${f.name}” không phải file Excel .xlsx.`);
      await A.loadLib('ExcelJS'); const wb = new root.ExcelJS.Workbook(); try { await wb.xlsx.load(u.buffer); } catch (e) { ngat(`Không đọc được “${f.name}”. File có thể bị hỏng.`); }
      const sheet = []; let thieu = 0; wb.worksheets.forEach(ws => { if (ws.state && ws.state !== 'visible') return; const R = []; ws.eachRow({ includeEmpty: false }, (row, n) => { const a = []; row.eachCell({ includeEmpty: false }, (c, m) => { const phu = c.isMerged && c.master !== c, g = phu ? c.master : c; if (g.value && typeof g.value === 'object' && (g.value.formula || g.value.sharedFormula) && g.value.result === undefined) thieu++; a[m - 1] = { v: giaTri(g.value), f: g.numFmt, phu }; }); R[n - 1] = a; }); for (let i = 0; i < R.length; i++)if (!R[i]) R[i] = []; if (R.some(x => x.some(c => c && !rong(c.v)))) sheet.push({ ten: ws.name, R, ws }); });
      if (!sheet.length) ngat(`“${f.name}” không có dữ liệu.`); return { ten: f.name, wb, sheet, thieu };
    }
    const xBlob = async wb => new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), MONG = { style: 'thin', color: { argb: 'FFBFBFBF' } }, VIEN = { top: MONG, left: MONG, bottom: MONG, right: MONG };
    const rongCot = (ten, L) => Math.min(45, Math.max(6, ten.length + 3, ...L.slice(0, 300).map(s => String(s).length + 2)));
    const xemBang = (cot, dong, n) => `<div class="cuonx"><table class="xb"><thead><tr>${cot.map(c => `<th>${E(c)}</th>`).join('')}</tr></thead><tbody>${dong.slice(0, n).map(d => `<tr>${d.map(c => `<td>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    /* ---------- 13. Gộp, tách file Excel ---------- */
    // Chép nguyên một sheet sang file khác, giữ kiểu, độ rộng cột và ô gộp.
    function chepSheet(ws, wb, ten, hang) {
      const m = wb.addWorksheet(ten, { pageSetup: ws.pageSetup, views: hang ? undefined : ws.views }), L = hang || Array.from({ length: ws.rowCount }, (_, i) => i + 1), vt = {}; L.forEach((n, i) => { vt[n] = i + 1; }); (ws.columns || []).forEach((c, i) => { if (c && c.width) m.getColumn(i + 1).width = c.width; if (c && c.hidden) m.getColumn(i + 1).hidden = true; });
      L.forEach((n, i) => { const a = ws.getRow(n), b = m.getRow(i + 1); if (a.height) b.height = a.height; a.eachCell({ includeEmpty: true }, (c, j) => { const d = b.getCell(j); d.style = c.style; if (c.isMerged && c.master !== c) return; const v = c.value; if (v && typeof v === 'object' && (v.formula || v.sharedFormula)) { let ct = ''; try { ct = c.formula; } catch (e) { } d.value = !hang && ct && !/[!\[]/.test(ct) ? { formula: ct, result: v.result } : giaTri(v); } else d.value = v; }); });
      ((ws.model && ws.model.merges) || []).forEach(g => { const x = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(g); if (!x) return; const a = vt[x[2]], b = vt[x[4]]; if (a && b && b - a === x[4] - x[2]) try { m.mergeCells(`${x[1]}${a}:${x[3]}${b}`); } catch (e) { } }); return m;
    }
    function vietBang(wb, ten, cot, dong) {
      const ws = wb.addWorksheet(ten, { views: [{ state: 'frozen', ySplit: 1 }], pageSetup: { paperSize: 9, orientation: cot.length > 6 ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } }), F = { name: 'Times New Roman', size: 12 };
      const h = ws.addRow(cot); h.eachCell(c => { c.font = Object.assign({ bold: true }, F); c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDED' } }; c.border = VIEN; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; });
      dong.forEach(d => { const w = ws.addRow(d.map(c => c.v)); for (let i = 1; i <= cot.length; i++) { const c = w.getCell(i), g = d[i - 1]; c.font = F; c.border = VIEN; if (g && g.f && g.f !== 'General') c.numFmt = g.f; else if (g && g.v instanceof Date) c.numFmt = 'dd/mm/yyyy'; if (laStt(cot[i - 1]) || cot[i - 1] === 'Nhóm') c.alignment = { horizontal: 'center' }; } });
      cot.forEach((t, i) => { ws.getColumn(i + 1).width = rongCot(t, dong.map(d => hien((d[i] || {}).v, (d[i] || {}).f))); }); if (dong.length) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: dong.length + 1, column: cot.length } }; ws.pageSetup.printTitlesRow = '1:1'; return ws;
    }
    function excel(r) {
      let viec = 'gop', F = [], ban = false, K = null, T = null; const st = Object.assign({ cach: 'noi', nguon: true, gon: true, trung: false, ra: 'file' }, A.store.get('excel') || {}), ck = v => v ? ' checked' : '';
      r.innerHTML = `${chonK('ex-v', 'Việc cần làm', [['gop', 'Gộp nhiều file'], ['tach', 'Tách một file']], viec)}<div id="ex-of"></div>${baoMat}<p class="msg" id="ex-m" role="status" aria-live="polite"></p><div id="ex-than" class="cot" hidden></div><div class="dock df" id="ex-d" hidden><button type="button" class="btn pri" id="ex-tai"></button></div>`;
      const M = bao(r, '#ex-m'), than = $(r, '#ex-than'), nu = $(r, '#ex-tai'), dau = s => { if (s.td == null) s.td = timTieuDe(s.R); return s.td; }, bang = s => docBang(s.R, dau(s), st.gon), luuSt = () => A.store.set('excel', st);
      function oF() { const g = viec === 'gop'; $(r, '#ex-of').innerHTML = oFile('ex-f', g ? 'Chọn các file Excel' : 'Chọn file Excel', g ? 'Chọn nhiều file .xlsx, .csv một lúc.' : 'File .xlsx hoặc .csv có một bảng cần chia ra.', '.xlsx,.xlsm,.xls,.csv'); if (!g) $(r, '#ex-f').multiple = false; ganFile($(r, '#ex-of'), mo); }
      async function mo(fs) { if (ban) return; ban = true; const loi = [], moi = []; let i = 0; for (const f of viec === 'tach' ? fs.slice(0, 1) : fs) { M(`Đang mở file ${++i} trên ${fs.length}…`); await nghi(); try { moi.push(await moExcel(f)); } catch (e) { loi.push(loiChung(e, `Không mở được “${f.name}”.`)); } } ban = false; if (!r.isConnected) return; F = viec === 'tach' ? moi.length ? moi : F : F.concat(moi); if (moi.some(x => x.thieu)) loi.push('Có ô công thức chưa tính kết quả, ô đó sẽ để trống. Hãy mở file bằng Excel, lưu lại rồi chọn lại.'); M(loi.join(' '), !!loi.length); T = null; ve(); }
      const chonTd = (s, id) => `<label for="${id}" class="ca">Dòng tiêu đề cột<select id="${id}" data-td="${id}">${s.R.slice(0, 25).map((x, i) => [i, x.filter(c => c && !c.phu && !rong(c.v)).slice(0, 4).map(c => hien(c.v, c.f)).join(', ').slice(0, 46)]).filter(x => x[1]).map(x => `<option value="${x[0]}"${x[0] === dau(s) ? ' selected' : ''}>Dòng ${x[0] + 1}: ${E(x[1])}</option>`).join('')}</select></label>`;
      const tuyChon = `<label><input type="checkbox" id="ex-gon"${ck(st.gon)}> Bỏ dòng tổng cộng, chữ ký, ghi chú cuối bảng</label>`;
      function veGop() {
        const S = F.flatMap((f, i) => f.sheet.map((s, j) => ({ f, s, i, j }))); const D = S.filter(x => !x.s.tat);
        let h = `${chonK('ex-c', 'Cách gộp', [['noi', 'Nối vào một bảng'], ['sheet', 'Mỗi file một sheet']], st.cach)}<div class="dsf">${S.map(({ f, s, i, j }) => { const b = st.cach === 'noi' ? bang(s) : null; return `<div class="fr1"><label class="fc"><input type="checkbox" data-s="${i}.${j}"${ck(!s.tat)}><span><b>${E(f.ten)}</b><span class="tin">${f.sheet.length > 1 ? 'Sheet ' + E(s.ten) + ', ' : ''}${b ? `${b.dong.length} dòng, tiêu đề ở dòng ${dau(s) + 1}${b.bo ? `, bỏ ${b.bo} dòng cuối bảng` : ''}` : `${s.R.length} dòng`}</span></span></label>${j ? '' : nut('x', 'Bỏ file ' + f.ten, 'bo').replace('data-v="bo"', `data-v="bo" data-i="${i}"`)}</div>`; }).join('')}</div>`;
        if (st.cach === 'noi') {
          K = D.length ? gopBang(D.map(({ f, s }) => ({ nguon: goc(f.ten) + (f.sheet.length > 1 ? ', ' + s.ten : ''), bang: bang(s) })), { trung: st.trung }) : null;
          h += `<div class="chk doc"><label><input type="checkbox" id="ex-ng"${ck(st.nguon)}> Thêm cột Nguồn, ghi dòng lấy từ file nào</label><label><input type="checkbox" id="ex-tr"${ck(st.trung)}> Bỏ dòng trùng nhau hoàn toàn</label>${tuyChon}</div>`;
          if (K) { const lech = D.length > 1 ? K.cot.filter(c => D.some(({ s }) => !bang(s).cot.some(x => khoa(x.ten) === khoa(c) || laStt(c) && laStt(x.ten)))) : []; h += `<div class="kql"><span>Bảng sau khi gộp</span><b>${K.dong.length} dòng, ${K.cot.length + (st.nguon ? 1 : 0)} cột</b><small>${K.trung ? `Đã bỏ ${K.trung} dòng trùng. ` : ''}${lech.length ? 'Cột không có ở mọi file: ' + E(lech.slice(0, 6).join(', ')) + (lech.length > 6 ? '…' : '') + '.' : 'Các file có cùng cột.'}</small></div>${xemBang([...K.cot, ...(st.nguon ? ['Nguồn'] : [])], K.dong.map(d => [...d.o.map(c => hien(c.v, c.f)), ...(st.nguon ? [d.nguon] : [])]), 6)}${K.dong.length > 6 ? `<p class="msg">Đang xem 6 dòng đầu. Các cột cùng tên được xếp về một cột.</p>` : ''}`; }
        } else K = null;
        than.innerHTML = h; nu.innerHTML = 'Tải file gộp <span class="ext">.xlsx</span>'; nu.disabled = !D.length || st.cach === 'noi' && !K.dong.length;
      }
      function veTach() {
        const f = F[0], s = f.sheet[T && T.s || 0], b = bang(s), C = cotTach(b); if (!T) T = { s: 0, c: null }; if (T.c == null || !b.cot[T.c]) T.c = C[0] ? C[0].i : 0; const N = b.cot.length ? tachNhom(b, T.c) : []; T.b = b; T.N = N; T.sh = s;
        than.innerHTML = `<div class="two">${f.sheet.length > 1 ? sel('ex-sh', 'Sheet', f.sheet.map((x, i) => [i, x.ten]), T.s) : ''}${chonTd(s, 'ex-td')}${sel('ex-ct', 'Tách theo cột', [...C].sort((a, c) => a.i - c.i).map(c => [c.i, `${c.ten} (${c.so} giá trị)`]), T.c)}${sel('ex-ra', 'Kết quả', [['file', 'Nhiều file'], ['sheet', 'Nhiều sheet']], st.ra)}</div><div class="chk doc">${tuyChon}</div><div class="kql"><span>Tách “${E(f.ten)}” theo ${E(b.cot[T.c] ? b.cot[T.c].ten : '')}</span><b>${N.length} nhóm, ${b.dong.length} dòng</b><small>${b.bo ? `Bỏ ${b.bo} dòng cuối bảng. ` : ''}Mỗi phần giữ nguyên phần đầu và kiểu bảng, công thức đổi thành kết quả${b.stt >= 0 ? ', đánh lại số thứ tự' : ''}.</small></div><ul class="lil nhs">${N.slice(0, 60).map(n => `<li><b>${E(n.ten)}</b>: ${n.dong.length} dòng</li>`).join('')}</ul>${N.length > 60 ? `<p class="msg">và ${N.length - 60} nhóm nữa.</p>` : ''}`;
        if (N.length > 200) M('Cột này có quá nhiều giá trị khác nhau. Hãy chọn cột khác, như Lớp hoặc Đơn vị.', true); else if (N.length === 1) M('Cột này chỉ có một giá trị. Hãy chọn cột khác.', true); else M(''); nu.innerHTML = `Tải ${N.length} phần <span class="ext">.${st.ra === 'file' ? 'zip' : 'xlsx'}</span>`; nu.disabled = N.length < 2 || N.length > 200;
      }
      function ve() { than.hidden = $(r, '#ex-d').hidden = !F.length; if (F.length) viec === 'gop' ? veGop() : veTach(); }
      r.addEventListener('change', e => { const t = e.target, i = t.id; if (t.name === 'ex-v') { viec = t.value; F = []; T = K = null; M(''); oF(); ve(); return; } if (t.name === 'ex-c') { st.cach = t.value; luuSt(); } else if (t.dataset.s) { const [a, b] = t.dataset.s.split('.'); F[a].sheet[b].tat = !t.checked; } else if (i === 'ex-ng') { st.nguon = t.checked; luuSt(); } else if (i === 'ex-tr') { st.trung = t.checked; luuSt(); } else if (i === 'ex-gon') { st.gon = t.checked; luuSt(); } else if (i === 'ex-sh') { T.s = +t.value; T.c = null; } else if (i === 'ex-td') { T.sh.td = +t.value; T.c = null; } else if (i === 'ex-ct') T.c = +t.value; else if (i === 'ex-ra') { st.ra = t.value; luuSt(); } else return; const n = t.name, v = t.value, ds = t.dataset.s; ve(); const g = i ? $(r, '#' + i) : ds ? $(r, `[data-s="${ds}"]`) : $(r, `[name="${n}"][value="${v}"]`); if (g) g.focus({ preventScroll: true }); });
      than.addEventListener('click', e => { const b = e.target.closest('[data-v="bo"]'); if (!b) return; F.splice(+b.dataset.i, 1); if (!F.length) M(''); ve(); });
      nu.addEventListener('click', async () => {
        nu.disabled = true; M('Đang tạo file…'); await nghi();
        try {
          await A.loadLib('ExcelJS'); const Mo = () => { const w = new root.ExcelJS.Workbook(); w.creator = 'Cẩm nang văn phòng'; return w; };
          if (viec === 'gop') {
            const wb = Mo(), co = new Set(); if (st.cach === 'noi') vietBang(wb, 'Gộp', [...K.cot, ...(st.nguon ? ['Nguồn'] : [])], K.dong.map(d => [...d.o, ...(st.nguon ? [{ v: d.nguon }] : [])]));
            else F.forEach(f => f.sheet.filter(s => !s.tat).forEach(s => { const t = tenSheet(f.sheet.length > 1 ? `${goc(f.ten)} ${s.ten}` : goc(f.ten), co); if (s.ws) chepSheet(s.ws, wb, t); else { const w = wb.addWorksheet(t); s.R.forEach(x => w.addRow(x.map(c => c.v))); } }));
            M(await A.luu(await xBlob(wb), `Gộp ${F.length} file.xlsx`));
          } else {
            const { b, N, sh } = T, td = dau(sh), ten = goc(F[0].ten), cS = b.stt >= 0 ? b.cot[b.stt].i + 1 : 0, viet = (wb, n, t) => { if (!sh.ws) return vietBang(wb, t, b.cot.map(c => c.ten), n.dong.map((d, i) => d.o.map((c, j) => j === b.stt ? { v: i + 1 } : c))); const m = chepSheet(sh.ws, wb, t, [...Array.from({ length: td + 1 }, (_, i) => i + 1), ...n.dong.map(d => d.dong + 1)]); if (cS) n.dong.forEach((_, i) => { m.getRow(td + 2 + i).getCell(cS).value = i + 1; }); n.dong.forEach((d, i) => d.o.forEach((c, j) => { if (c.phu) m.getRow(td + 2 + i).getCell(b.cot[j].i + 1).value = c.v; })); return m; };
            if (st.ra === 'sheet') { const wb = Mo(), co = new Set(); N.forEach(n => viet(wb, n, tenSheet(n.ten, co))); M(await A.luu(await xBlob(wb), `${ten} - tách ${N.length} phần.xlsx`)); }
            else { const L = []; for (const n of N) { M(`Đang tạo file ${L.length + 1} trên ${N.length}…`); await nghi(); const wb = Mo(); viet(wb, n, tenSheet(n.ten, new Set())); L.push([`${ten} - ${sach(n.ten) || 'Nhóm'}.xlsx`, await xBlob(wb)]); } M(await gom(L, `${ten} - tách ${N.length} file.zip`)); }
          }
        } catch (e) { M(loiChung(e, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; }
      });
      oF();
    }

    /* ---------- 14. Trộn thư hàng loạt ---------- */
    const WN = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', docXml = s => new DOMParser().parseFromString(s, 'application/xml'), raXml = d => { const s = new XMLSerializer().serializeToString(d); return /^<\?xml/.test(s) ? s : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + s; };
    const the = (n, t) => [...n.getElementsByTagNameNS(WN, t)], thW = (n, k) => n.getAttributeNS(WN, k) || n.getAttribute('w:' + k), datW = (n, k, v) => n.setAttributeNS(WN, 'w:' + k, v), con = (n, t) => n && [...n.children].find(x => x.localName === t && x.namespaceURI === WN);
    // Đổi trường Mail Merge của Word thành chữ «Tên» để thay như chữ thường.
    function moTruong(d) {
      the(d, 'fldSimple').forEach(f => { const m = /MERGEFIELD\s+(?:"([^"]+)"|(\S+))/i.exec(thW(f, 'instr') || ''); if (!m) return; const R = the(f, 'r'); if (R.length) { datChu(R[0], '«' + (m[1] || m[2]) + '»'); R.slice(1).forEach(x => x.remove()); } while (f.firstChild) f.parentNode.insertBefore(f.firstChild, f); f.remove(); });
      the(d, 'p').forEach(p => { const R = the(p, 'r'); for (let i = 0; i < R.length; i++) { const b = con(R[i], 'fldChar'); if (!b || thW(b, 'fldCharType') !== 'begin') continue; let j = i + 1, lenh = '', giua = -1, sau = 1; for (; j < R.length; j++) { const c = con(R[j], 'fldChar'), k = c && thW(c, 'fldCharType'); if (k === 'begin') sau++; else if (k === 'end' && !--sau) break; else if (k === 'separate' && sau === 1) giua = j; const it = con(R[j], 'instrText'); if (it && giua < 0) lenh += it.textContent; } const m = /MERGEFIELD\s+(?:"([^"]+)"|(\S+))/i.exec(lenh); if (!m || j >= R.length) continue; const kq = giua >= 0 && giua + 1 < j ? R[giua + 1] : R[i]; datChu(kq, '«' + (m[1] || m[2]) + '»'); R.slice(i, j + 1).forEach(x => { if (x !== kq) x.remove(); }); i = j; } });
    }
    function datChu(run, s) { [...run.children].forEach(c => { if (c.localName !== 'rPr') c.remove(); }); const t = run.ownerDocument.createElementNS(WN, 'w:t'); t.setAttribute('xml:space', 'preserve'); t.textContent = s; run.appendChild(t); }
    const chuP = p => the(p, 't').filter(t => { let n = t.parentNode; while (n && !(n.localName === 'p' && n.namespaceURI === WN)) n = n.parentNode; return n === p; });
    const truongCua = n => { const S = []; the(n, 'p').forEach(p => { timTruong(chuP(p).map(t => t.textContent).join('')).forEach(x => { if (!S.some(y => khoa(y) === khoa(x.ten))) S.push(x.ten); }); }); return S; };
    // Thay các trường trong một phần của file; một trường có thể nằm rải trên nhiều đoạn chữ khác kiểu.
    function thayChu(n, lay) { the(n, 'p').forEach(p => { const L = chuP(p), S = L.map(t => t.textContent), s = S.join(''), F = timTruong(s); if (!F.length) return; for (const f of F.reverse()) { const v = lay(f.ten); if (v == null) continue; let q = 0, dau = true; for (let i = 0; i < L.length; i++) { const a = q, b = q + S[i].length; q = b; if (b <= f.a || a >= f.b) continue; const x = Math.max(0, f.a - a), y = Math.min(S[i].length, f.b - a), cu = L[i].textContent; L[i].textContent = cu.slice(0, x) + (dau ? v : '') + cu.slice(y); dau = false; } S.splice(0, S.length, ...L.map(t => t.textContent)); } L.forEach(t => { t.setAttribute('xml:space', 'preserve'); if (/\n/.test(t.textContent)) { const D = t.textContent.split('\n'), r0 = t.parentNode; t.textContent = D[0]; let m = t; D.slice(1).forEach(x => { const br = n.ownerDocument.createElementNS(WN, 'w:br'), k = t.cloneNode(false); k.textContent = x; r0.insertBefore(br, m.nextSibling); r0.insertBefore(k, br.nextSibling); m = k; }); } }); }); }
    async function moMau(f) {
      if (/\.doc$/i.test(f.name)) ngat(`“${f.name}” là kiểu Word cũ .doc. Hãy mở bằng Word, chọn File, Save As, kiểu .docx rồi chọn lại.`); await A.loadLib('JSZip'); let z; try { z = await root.JSZip.loadAsync(f); } catch (e) { ngat(`“${f.name}” không phải file Word .docx.`); } if (!z.file('word/document.xml')) ngat(`“${f.name}” không phải file Word .docx.`);
      const d = docXml(await z.file('word/document.xml').async('string')); moTruong(d); const phu = {}; for (const n of Object.keys(z.files).filter(n => /^word\/(header|footer)\d*\.xml$/.test(n))) { const x = docXml(await z.file(n).async('string')); moTruong(x); phu[n] = x; }
      // Bỏ liên kết tới danh sách cũ để Word không hỏi mở file dữ liệu.
      const s = z.file('word/settings.xml'); if (s) { const x = docXml(await s.async('string')); the(x, 'mailMerge').forEach(m => m.remove()); z.file('word/settings.xml', raXml(x)); const l = 'word/_rels/settings.xml.rels'; if (z.file(l)) z.file(l, (await z.file(l).async('string')).replace(/<Relationship\b[^>]*mailMerge[^>]*\/>/gi, '')); }
      const nm = z.file('word/numbering.xml'); const T = truongCua(d), Tp = Object.values(phu).flatMap(truongCua); Tp.forEach(t => { if (!T.some(y => khoa(y) === khoa(t))) T.push(t); }); return { ten: f.name, z, d, phu, so: nm ? await nm.async('string') : null, T, dauTrang: Tp.length > 0, chuThich: the(d, 'footnoteReference').length + the(d, 'endnoteReference').length > 0 };
    }
    const layCua = (m, D, o) => ten => { const i = m.gh[m.T.findIndex(t => khoa(t) === khoa(ten))]; return i == null || i < 0 ? null : hien(o[i].v, o[i].f); };
    async function dongGoi(m, d, phu, so) { const z = new root.JSZip(); for (const n of Object.keys(m.z.files)) if (!m.z.files[n].dir) z.file(n, await m.z.file(n).async('uint8array')); z.file('word/document.xml', raXml(d)); Object.keys(phu).forEach(n => z.file(n, raXml(phu[n]))); if (so) z.file('word/numbering.xml', so); return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); }
    async function motNguoi(m, D, o) { const d = m.d.cloneNode(true), lay = layCua(m, D, o), P = {}; thayChu(d.documentElement, lay); Object.keys(m.phu).forEach(n => { P[n] = m.phu[n].cloneNode(true); thayChu(P[n].documentElement, lay); }); return dongGoi(m, d, P); }
    // Gom mọi người vào một file: mỗi người một phần riêng, số trang và danh sách đánh số bắt đầu lại từ 1.
    async function tatCa(m, D, L, tien) {
      const d = m.d.cloneNode(true), body = con(d.documentElement, 'body'), cuoi = con(body, 'sectPr'), mau = [...body.children].filter(x => x !== cuoi).map(x => x.cloneNode(true)); while (body.firstChild) body.firstChild.remove(); const so = m.so ? docXml(m.so) : null, NU = so ? the(so, 'num') : []; let soMoi = Math.max(0, ...NU.map(n => +thW(n, 'numId') || 0)), id = 1;
      for (let i = 0; i < L.length; i++) {
        const k = d.createElementNS(WN, 'w:body'); mau.forEach(x => k.appendChild(x.cloneNode(true))); thayChu(k, layCua(m, D, L[i]));
        if (i) { the(k, 'bookmarkStart').forEach(x => x.remove()); the(k, 'bookmarkEnd').forEach(x => x.remove()); const doi = {}; the(k, 'numId').forEach(x => { const v = thW(x, 'val'); if (!so || v === '0') return; if (!doi[v]) { const g = NU.find(n => thW(n, 'numId') === v); if (!g) return; const c = so.createElementNS(WN, 'w:num'); datW(c, 'numId', doi[v] = String(++soMoi)); const ab = con(g, 'abstractNumId'); if (ab) c.appendChild(ab.cloneNode(true)); const goc0 = ab && the(so, 'abstractNum').find(a => thW(a, 'abstractNumId') === thW(ab, 'val')); (goc0 ? the(goc0, 'lvl') : []).forEach(l => { const st = con(l, 'start'), o = so.createElementNS(WN, 'w:lvlOverride'), e = so.createElementNS(WN, 'w:startOverride'); datW(o, 'ilvl', thW(l, 'ilvl')); datW(e, 'val', st ? thW(st, 'val') : '1'); o.appendChild(e); c.appendChild(o); }); const T = the(so, 'num'); T[T.length - 1].after(c); } datW(x, 'val', doi[v]); }); }
        [...k.getElementsByTagName('*')].forEach(x => { if (x.localName === 'docPr') x.setAttribute('id', String(id++)); [...x.attributes].forEach(a => { if (/^(paraId|textId)$/.test(a.localName)) x.removeAttributeNode(a); }); });
        const sec = cuoi ? cuoi.cloneNode(true) : d.createElementNS(WN, 'w:sectPr'); if (L.length > 1) { let pg = con(sec, 'pgNumType'); if (!pg) { pg = d.createElementNS(WN, 'w:pgNumType'); const truoc = [...sec.children].find(x => /^(cols|formProt|vAlign|noEndnote|titlePg|textDirection|bidi|rtlGutter|docGrid|printerSettings|sectPrChange)$/.test(x.localName)); sec.insertBefore(pg, truoc || null); } datW(pg, 'start', '1'); const ty = con(sec, 'type'); if (ty) ty.remove(); }
        while (k.firstChild) body.appendChild(k.firstChild);
        if (i < L.length - 1) { let p = body.lastElementChild; if (!p || p.localName !== 'p' || con(con(p, 'pPr'), 'sectPr')) { p = d.createElementNS(WN, 'w:p'); body.appendChild(p); } let pp = con(p, 'pPr'); if (!pp) { pp = d.createElementNS(WN, 'w:pPr'); p.insertBefore(pp, p.firstChild); } const ch = con(pp, 'pPrChange'); pp.insertBefore(sec, ch || null); } else body.appendChild(sec);
        if (i % 20 === 19) { tien(i + 1); await nghi(); }
      } return dongGoi(m, d, {}, so ? raXml(so) : null);
    }
    const MAU_DS = 'STT\tXưng hô\tHọ và tên\tĐơn vị\tBàn\n1\tÔng\tNguyễn Văn A\tKhoa Kinh tế\t1\n2\tBà\tTrần Thị B\tKhoa Điện tử\t1\n3\tÔng\tLê Văn C\tPhòng Đào tạo\t2\n4\tBà\tPhạm Thị D\tTrung tâm Thí nghiệm\t2';
    async function mauThu() { await A.loadLib('docx'); const D = root.docx, F = 'Times New Roman', R = (t, o) => new D.TextRun(Object.assign({ text: t, font: F, size: 28 }, o)), P = (c, o) => new D.Paragraph(Object.assign({ children: Array.isArray(c) ? c : [R(c)], spacing: { after: 140, line: 312 }, alignment: 'both' }, o)); const b = await D.Packer.toBlob(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } }, children: [P([R('TRƯỜNG ĐẠI HỌC MINH HỌA', { bold: true, size: 26 })], { alignment: 'left' }), P([R('GIẤY MỜI', { bold: true, size: 32 })], { alignment: 'center', spacing: { before: 360, after: 240 } }), P([R('Kính gửi: «Xưng hô» '), R('«Họ và tên»', { bold: true }), R(', «Đơn vị»')]), P('Nhà trường trân trọng kính mời «Xưng hô» tới dự Hội thảo đổi mới phương pháp giảng dạy.', { indent: { firstLine: 567 } }), P([R('Thời gian: ', { bold: true }), R('8 giờ 00, thứ Sáu ngày 15/01/2027')]), P([R('Địa điểm: ', { bold: true }), R('Hội trường A, 123 đường Ví Dụ, thành phố Minh Họa')]), P([R('Vị trí ngồi: ', { bold: true }), R('bàn số «Bàn»')]), P('Sự có mặt của «Xưng hô» góp phần vào thành công của hội thảo.', { indent: { firstLine: 567 } }), P([R('TRƯỞNG BAN TỔ CHỨC', { bold: true, size: 26 })], { alignment: 'center', indent: { left: 4800 }, spacing: { before: 300, after: 1100 } }), P([R('Hoàng Văn Mẫu', { bold: true })], { alignment: 'center', indent: { left: 4800 } })] }] })); return new File([b], 'Mẫu giấy mời.docx'); }
    function tronThu(r) {
      let m = null, D = null, i = 0, ban = false, luot = 0, hen = 0; const st = Object.assign({ ra: 'mot' }, A.store.get('tronthu') || {});
      r.innerHTML = `<div class="kyb"><button type="button" class="btn sm" id="tt-thu">Dùng thử với giấy mời mẫu</button><button type="button" class="btn sm" id="tt-mau">Tải giấy mời mẫu về sửa</button></div>
      <h3>1. Mẫu Word</h3><div id="tt-o1">${oFile('tt-f', 'Chọn file Word mẫu', 'Chỗ nào thay theo từng người thì gõ {Tên cột}, ví dụ {Họ và tên}. Mẫu Mail Merge có sẵn của Word cũng dùng được.', '.docx,.doc')}</div><p class="msg" id="tt-m1" role="status" aria-live="polite"></p>
      <h3>2. Danh sách</h3><div class="kyb"><label class="btn sm kyf">Mở file Excel<input type="file" id="tt-x" accept=".xlsx,.xlsm,.xls,.csv"></label></div><label for="tt-ds"><span class="an">Danh sách dán từ Excel</span><textarea id="tt-ds" placeholder="Hoặc chép bảng trong Excel, cả dòng tên cột, rồi dán vào đây"></textarea></label><p class="msg" id="tt-m2" role="status" aria-live="polite"></p>${baoMat}
      <div id="tt-than" class="cot" hidden><h3>3. Ghép chỗ trống với cột</h3><div class="two" id="tt-gh"></div><h3>4. Xem trước</h3><div class="lih"><button type="button" class="ib" data-b="-1" aria-label="Người trước">‹</button><p class="msg" id="tt-ai" aria-live="polite"></p><button type="button" class="ib" data-b="1" aria-label="Người sau">›</button></div><div id="tt-xem" class="ttx"></div><div class="two">${sel('tt-ra', 'Kết quả', [['mot', 'Một file Word, để in'], ['rieng', 'Mỗi người một file']], st.ra)}<div id="tt-tenf"></div></div></div>
      <div class="dock df" id="tt-d" hidden><p class="msg" id="tt-m" role="status" aria-live="polite"></p><button type="button" class="btn pri" id="tt-tai"></button></div>`;
      const M1 = bao(r, '#tt-m1'), M2 = bao(r, '#tt-m2'), M = bao(r, '#tt-m'), ta = $(r, '#tt-ds'), nu = $(r, '#tt-tai');
      const cotTen = () => { const k = D.cot.findIndex(c => /^(hovaten|hoten|ten|hotensinhvien|tennguoinhan)$/.test(khoa(c.ten))); return k >= 0 ? k : D.cot.findIndex((c, j) => j !== D.stt); }, tenN = o => hien(o[st.tf != null && D.cot[st.tf] ? st.tf : cotTen()].v) || '';
      async function xem() { const l = ++luot, o = D.dong[i].o; $(r, '#tt-ai').innerHTML = `<b>${E(hien(o[cotTen()].v, o[cotTen()].f))}</b>, ${i + 1} trên ${D.dong.length}`; $$(r, '[data-b]').forEach(b => { b.disabled = +b.dataset.b < 0 ? !i : i === D.dong.length - 1; }); const X = $(r, '#tt-xem'); try { await A.loadLib('docxPv'); const b = await motNguoi(m, D, o); if (l !== luot || !r.isConnected) return; const k = document.createElement('div'); k.className = 'giay'; await root.docxPv.renderAsync(b, k, null, { inWrapper: false, useBase64URL: true, ignoreFonts: true }); if (l !== luot || !r.isConnected) return; X.replaceChildren(k); const w = k.querySelector('section'), t = Math.min(1, (X.clientWidth - 22) / (w ? w.offsetWidth : 794)); k.style.zoom = t; } catch (e) { if (l === luot) X.innerHTML = `<p class="msg">${LOI(e) || 'Chưa xem trước được mẫu này, nhưng vẫn tải file được.'}</p>`; } }
      function ve() {
        const du = m && D && D.dong.length && m.T.length; $(r, '#tt-than').hidden = $(r, '#tt-d').hidden = !du; if (!du) return; i = Math.min(i, D.dong.length - 1); if (!m.gh || m.gh.c !== D) { m.gh = ghepCot(m.T, D.cot.map(c => c.ten)); m.gh.c = D; }
        $(r, '#tt-gh').innerHTML = m.T.map((t, j) => sel('tt-g' + j, t, [[-1, 'Để nguyên chỗ trống'], ...D.cot.map((c, k) => [k, c.ten])], m.gh[j]).replace('<select', `<select data-g="${j}"${m.gh[j] < 0 ? ' aria-invalid="true"' : ''}`)).join('');
        $(r, '#tt-tenf').innerHTML = st.ra === 'rieng' ? sel('tt-tf', 'Đặt tên file theo cột', D.cot.map((c, k) => [k, c.ten]), st.tf != null && D.cot[st.tf] ? st.tf : cotTen()) : ''; nu.innerHTML = `Tạo ${D.dong.length} thư <span class="ext">.${st.ra === 'mot' ? 'docx' : 'zip'}</span>`; canh(); xem();
      }
      function canh() { const L = m.T.filter((t, j) => m.gh[j] < 0), rg = st.ra === 'mot' && (m.dauTrang || m.chuThich); nu.disabled = rg || D.dong.length > 1000; M(D.dong.length > 1000 ? 'Mỗi lần làm tối đa 1.000 người. Hãy chia nhỏ danh sách.' : rg ? `Mẫu có ${m.dauTrang ? 'chỗ trống ở đầu trang hoặc chân trang' : 'chú thích cuối trang'}, nên hãy chọn Mỗi người một file.` : L.length ? `Chưa ghép: ${L.join(', ')}.` : '', rg || L.length > 0); }
      async function datMau(f) { M1('Đang đọc mẫu…'); try { m = await moMau(f); M1(m.T.length ? `“${f.name}” có ${m.T.length} chỗ trống: ${m.T.join(', ')}.` : `“${f.name}” chưa có chỗ trống nào. Hãy gõ {Họ và tên}, {Lớp}… vào chỗ cần thay rồi chọn lại.`, !m.T.length); } catch (e) { m = null; M1(loiChung(e, `Không đọc được “${f.name}”.`), true); } ve(); }
      function datDs(R, ten) { const t = timTieuDe(R), b = t < 0 ? null : docBang(R, t, true); if (!b || !b.dong.length) { D = null; M2(R.length ? 'Danh sách cần có dòng tên cột và ít nhất một người.' : '', true); } else { D = b; i = 0; M2(`${ten ? `“${ten}”: ` : ''}${b.dong.length} người, các cột ${b.cot.map(c => c.ten).join(', ')}.${b.bo ? ` Bỏ ${b.bo} dòng tổng cộng, chữ ký.` : ''}`); } ve(); }
      ganFile($(r, '#tt-o1'), f => datMau(f[0])); $(r, '#tt-f').multiple = false; ta.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(() => { if (!ta.value.trim()) { D = null; M2(''); return ve(); } datDs(docCsv(ta.value)); }, 350); });
      $(r, '#tt-x').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; M2('Đang đọc file…'); try { const w = await moExcel(f); ta.value = ''; datDs(w.sheet[0].R, f.name + (w.sheet.length > 1 ? ', sheet ' + w.sheet[0].ten : '')); } catch (x) { D = null; M2(loiChung(x, `Không đọc được “${f.name}”.`), true); ve(); } });
      $(r, '#tt-thu').addEventListener('click', async e => { const b = e.currentTarget; b.disabled = true; try { ta.value = MAU_DS; await datMau(await mauThu()); datDs(docCsv(MAU_DS)); $(r, '#tt-gh').previousElementSibling.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { M1(loiChung(x, 'Chưa mở được mẫu.'), true); } b.disabled = false; });
      $(r, '#tt-mau').addEventListener('click', async e => { const b = e.currentTarget; b.disabled = true; try { M1(await A.luu(await mauThu(), 'Mẫu giấy mời.docx')); } catch (x) { M1(loiChung(x, 'Chưa tạo được file.'), true); } b.disabled = false; });
      r.addEventListener('change', e => { const t = e.target; if (t.dataset.g) { m.gh[+t.dataset.g] = +t.value; t.toggleAttribute('aria-invalid', +t.value < 0); if (+t.value < 0) t.setAttribute('aria-invalid', 'true'); canh(); xem(); } else if (t.id === 'tt-ra') { st.ra = t.value; A.store.set('tronthu', { ra: st.ra }); ve(); } else if (t.id === 'tt-tf') st.tf = +t.value; });
      r.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; i = Math.max(0, Math.min(D.dong.length - 1, i + +b.dataset.b)); xem(); });
      nu.addEventListener('click', async () => { if (ban) return; ban = true; nu.disabled = true; try { const L = D.dong.map(x => x.o), g = goc(m.ten).replace(/^Mẫu /, ''); M('Đang tạo thư…'); await nghi(); if (st.ra === 'mot') M(await A.luu(await tatCa(m, D, L, n => M(`Đang tạo thư ${n} trên ${L.length}…`)), `${g[0].toUpperCase() + g.slice(1)} - ${L.length} người.docx`)); else { const kq = []; for (const o of L) { if (kq.length % 10 === 0) { M(`Đang tạo thư ${kq.length + 1} trên ${L.length}…`); await nghi(); } kq.push([`${g[0].toUpperCase() + g.slice(1)} - ${sach(tenN(o)) || 'người ' + (kq.length + 1)}.docx`, await motNguoi(m, D, o)]); } M(await gom(kq, `${g[0].toUpperCase() + g.slice(1)} - ${L.length} người.zip`)); } } catch (e) { M(loiChung(e, 'Chưa tạo được file. Hãy thử lại.'), true); } ban = false; nu.disabled = false; });
      return () => { luot++; clearTimeout(hen); };
    }

    /* ---------- 15. Chia nhóm, xếp chỗ ngồi ---------- */
    function chia(r) {
      const st = Object.assign({ ds: Array.from('ABCDEGHIKLMN', (c, i) => `${['Nguyễn Văn', 'Trần Thị', 'Lê Văn', 'Phạm Thị'][i % 4]} ${c}`).join('\n'), viec: 'cho', kieu: 'so', so: '4', cach: 'nn', cap: '', dt: '', tr: true, day: '4', ban: '2', xen: false, ngau: true }, A.store.get('chianhom') || {}), ck = v => v ? ' checked' : '', sh = (A.store.get('shared') || {}).danhSach, vq = (A.store.get('vong') || {}).ds; let K = null, chon = null;
      const so = (id, n, v, a, b) => `<label for="${id}">${n}<input id="${id}" type="number" inputmode="numeric" min="${a}" max="${b}" value="${E(v)}"></label>`;
      r.innerHTML = `${chonK('cn-v', 'Việc cần làm', [['cho', 'Xếp chỗ ngồi'], ['nhom', 'Chia nhóm']], st.viec)}<div class="cnh"><div class="cot"><label for="cn-ds">Danh sách<small>Mỗi dòng một người. Chép từ Excel kèm cột Nam/Nữ hoặc điểm cũng được.</small><textarea id="cn-ds" class="lg">${E(st.ds)}</textarea></label><p class="msg" id="cn-n"></p>${sh || vq ? `<div class="kyb">${vq ? '<button type="button" class="btn sm" data-l="vq">Lấy từ Vòng quay</button>' : ''}${sh ? '<button type="button" class="btn sm" data-l="sh">Lấy danh sách lớp đã gõ</button>' : ''}</div>` : ''}</div>
      <div class="cot"><div data-n="nhom" class="cot"><div class="two">${sel('cn-k', 'Chia theo', [['so', 'Số nhóm'], ['ng', 'Số người mỗi nhóm']], st.kieu)}${so('cn-so', '<span id="cn-sn"></span>', st.so, 1, 200)}</div>${sel('cn-c', 'Cách chia', [['nn', 'Ngẫu nhiên'], ['gt', 'Đều nam nữ'], ['diem', 'Đều sức học theo điểm']], st.cach)}<label for="cn-dt">Tên nhóm hoặc đề tài<small>Không bắt buộc. Mỗi dòng một nhóm.</small><textarea id="cn-dt">${E(st.dt)}</textarea></label><div class="chk"><label><input type="checkbox" id="cn-tr"${ck(st.tr)}> Chọn ngẫu nhiên nhóm trưởng</label></div><p class="msg">Cần lịch xoay bài và bảng điểm thực hành thì dùng <a href="#m-chia-nhom">mẫu Chia nhóm thực hành</a>.</p></div>
      <div data-n="cho" class="cot"><div class="two">${so('cn-day', 'Số dãy bàn', st.day, 1, 12)}${so('cn-ban', 'Số chỗ mỗi bàn', st.ban, 1, 8)}</div><div class="chk doc"><label><input type="checkbox" id="cn-ng"${ck(st.ngau)}> Xếp ngẫu nhiên, bỏ chọn thì theo thứ tự danh sách</label><label><input type="checkbox" id="cn-xen"${ck(st.xen)}> Để trống ghế xen kẽ, dùng khi thi</label></div></div>
      <label for="cn-cap"><span id="cn-cn"></span><small>Không bắt buộc. Mỗi dòng ghi các tên, cách nhau bằng dấu phẩy.</small><textarea id="cn-cap" placeholder="Nguyễn Văn A, Trần Thị B">${E(st.cap)}</textarea></label></div></div>
      <div class="kyb"><button type="button" class="btn pri" id="cn-chay"></button></div><p class="msg" id="cn-m" role="status" aria-live="polite"></p><div id="cn-kq"></div><div class="dock df" id="cn-d" hidden><button type="button" class="btn pri" id="cn-x">Tải <span class="ext">.xlsx</span></button><button type="button" class="btn" id="cn-ch">Chép</button><button type="button" class="btn" id="cn-to">Chiếu to</button></div>`;
      const M = bao(r, '#cn-m'), X = $(r, '#cn-kq'), P = () => docNguoi(st.ds, T1.docTen), luu = () => A.store.set('chianhom', st);
      const nhom = i => { const t = st.dt.split(/\r?\n/).map(x => x.trim()).filter(Boolean); return t[i] ? { ten: `Nhóm ${i + 1}`, dt: t[i] } : { ten: `Nhóm ${i + 1}`, dt: '' }; };
      function dau() { const L = P(), g = L.filter(x => x.gt).length, d = L.filter(x => x.diem != null).length; $(r, '#cn-n').textContent = L.length ? `${L.length} người${g ? `, ${g} người có ghi nam nữ` : ''}${d ? `, ${d} người có điểm` : ''}.` : 'Gõ hoặc dán danh sách để bắt đầu.'; $$(r, '[data-n]').forEach(x => { x.hidden = x.dataset.n !== st.viec; }); $(r, '#cn-cn').textContent = st.viec === 'nhom' ? 'Không xếp chung nhóm' : 'Không ngồi cạnh nhau'; $(r, '#cn-sn').textContent = st.kieu === 'so' ? 'Số nhóm' : 'Mỗi nhóm'; $(r, '#cn-chay').textContent = (K ? 'Xếp lại' : st.viec === 'nhom' ? 'Chia nhóm' : 'Xếp chỗ'); $(r, '#cn-chay').disabled = !L.length; }
      const an = () => { K = chon = null; X.innerHTML = ''; $(r, '#cn-d').hidden = true; M(''); };
      const o1 = (p, k, tr) => p ? `<button type="button" class="ng${chon === k ? ' on' : ''}" data-k="${k}" aria-pressed="${chon === k}">${E(p.ten)}${tr ? '<i>Trưởng</i>' : ''}</button>` : `<button type="button" class="ng trg" data-k="${k}" aria-label="Chỗ trống">Trống</button>`;
      function ve() {
        $(r, '#cn-d').hidden = !K; if (!K) return;
        X.innerHTML = K.v === 'nhom' ? `<div class="cng">${K.G.map((g, i) => { const n = nhom(i), d = g.filter(p => p.diem != null); return `<section><h4>${n.ten}<span>${g.length} người${st.cach === 'diem' && d.length ? `, trung bình ${(d.reduce((a, p) => a + p.diem, 0) / d.length).toFixed(1).replace('.', ',')}` : ''}</span></h4>${n.dt ? `<p>${E(n.dt)}</p>` : ''}${g.map((p, j) => o1(p, i + '.' + j, st.tr && K.tr[i] === p)).join('')}</section>`; }).join('')}</div><p class="msg an2">Bấm hai tên để đổi chỗ cho nhau.</p>`
          : `<div class="cuonx"><div class="sdo" style="--c:${K.C};min-width:${K.C * 84}px"><div class="bangv">Bảng</div>${K.g.map((h, i) => h.map((p, j) => `<div class="cho${j && j % K.ban === 0 ? ' loi' : ''}">${o1(p, i + '.' + j)}</div>`).join('')).join('')}</div></div><p class="msg an2">Nhìn từ dưới lớp lên bảng. Bấm hai ô để đổi chỗ cho nhau.</p>`;
      }
      function chay() {
        const L = P(), cap = docCap(st.cap), la = cap.flat().filter(k => !L.some(p => khoa(p.ten) === k)); chon = null; if (!L.length) return;
        if (st.viec === 'nhom') { const s = Math.floor(+st.so); if (!(s >= 1)) return M('Số nhóm hoặc số người phải từ 1 trở lên.', true); const n = st.kieu === 'so' ? s : Math.ceil(L.length / s); if (st.cach === 'gt' && !L.some(p => p.gt)) return M('Danh sách chưa ghi Nam hay Nữ. Hãy chép thêm cột giới tính từ Excel, hoặc ghi “Nguyễn Văn A; Nam”.', true); if (st.cach === 'diem' && !L.some(p => p.diem != null)) return M('Danh sách chưa có điểm. Hãy chép thêm cột điểm từ Excel, hoặc ghi “Nguyễn Văn A; 7,5”.', true); const x = chiaNhom(L, n, st.cach, cap, ngauNhien); K = { v: 'nhom', G: x.G, pham: x.pham, tr: x.G.map(g => g[ngauNhien(g.length)]) }; M(tin(la, x.pham, n > L.length ? `Chỉ đủ người cho ${L.length} nhóm.` : '')); }
        else { const d = Math.floor(+st.day), b = Math.floor(+st.ban); if (!(d >= 1 && d <= 12 && b >= 1 && b <= 8)) return M('Số dãy từ 1 đến 12, số chỗ mỗi bàn từ 1 đến 8.', true); const x = xepCho(L, { day: d, ban: b, xen: st.xen, ngau: st.ngau }, cap, ngauNhien); K = Object.assign({ v: 'cho', ban: b }, x); M(tin(la, x.pham, '')); } dau(); ve(); X.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      const tin = (la, pham, s) => [s, la.length ? `Có tên ở ô “${st.viec === 'nhom' ? 'Không xếp chung nhóm' : 'Không ngồi cạnh nhau'}” không khớp với danh sách.` : '', pham ? `Còn ${pham} cặp chưa tách được, hãy thử lại hoặc đổi tay.` : ''].filter(Boolean).join(' ');
      r.addEventListener('input', e => { const t = e.target, k = { 'cn-ds': 'ds', 'cn-dt': 'dt', 'cn-cap': 'cap', 'cn-so': 'so', 'cn-day': 'day', 'cn-ban': 'ban' }[t.id]; if (!k) return; st[k] = t.value; luu(); if (k === 'dt') return ve(); an(); dau(); });
      r.addEventListener('change', e => { const t = e.target; if (t.name === 'cn-v') st.viec = t.value; else if (t.id === 'cn-k') st.kieu = t.value; else if (t.id === 'cn-c') st.cach = t.value; else if (t.id === 'cn-tr') { st.tr = t.checked; luu(); return ve(); } else if (t.id === 'cn-ng') st.ngau = t.checked; else if (t.id === 'cn-xen') st.xen = t.checked; else return; luu(); an(); dau(); });
      r.addEventListener('click', e => {
        const l = e.target.closest('[data-l]'); if (l) { st.ds = $(r, '#cn-ds').value = l.dataset.l === 'vq' ? vq : T1.docTen(sh).join('\n'); luu(); an(); return dau(); }
        const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (chon == null) chon = k; else { if (chon !== k) { const L = K.v === 'nhom' ? K.G : K.g, [a, c] = chon.split('.'), [d, f] = k.split('.'); [L[a][c], L[d][f]] = [L[d][f], L[a][c]]; if (K.v === 'nhom') K.tr = K.tr.map((t, i) => K.G[i].includes(t) ? t : K.G[i][0]); } chon = null; } const cu = X.querySelector('.cuonx'), sl = cu ? cu.scrollLeft : 0; ve(); if (sl) X.querySelector('.cuonx').scrollLeft = sl; const g = $(X, `[data-k="${k}"]`); if (g) g.focus({ preventScroll: true });
      });
      $(r, '#cn-chay').addEventListener('click', chay);
      $(r, '#cn-ch').addEventListener('click', () => A.copyText(K.v === 'nhom' ? K.G.map((g, i) => { const n = nhom(i); return `${n.ten}${n.dt ? ': ' + n.dt : ''}\n` + g.map((p, j) => `${j + 1}. ${p.ten}${st.tr && K.tr[i] === p ? ' (nhóm trưởng)' : ''}`).join('\n'); }).join('\n\n') : K.g.map(h => h.map(p => p ? p.ten : '').join('\t')).join('\n'), K.v === 'nhom' ? 'Đã chép danh sách nhóm.' : 'Đã chép, dán được vào Excel.'));
      const to = $(r, '#cn-to'), thoat = () => { X.classList.remove('to'); document.documentElement.style.overflow = ''; const b = $(X, '.dong'); if (b) b.remove(); to.focus({ preventScroll: true }); };
      to.addEventListener('click', () => { X.classList.add('to'); document.documentElement.style.overflow = 'hidden'; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm dong'; b.textContent = 'Thu nhỏ'; b.addEventListener('click', thoat); X.prepend(b); b.focus({ preventScroll: true }); }); X.addEventListener('keydown', e => { if (e.key === 'Escape' && X.classList.contains('to')) thoat(); });
      $(r, '#cn-x').addEventListener('click', async e => {
        const nu = e.currentTarget; nu.disabled = true; try {
          await A.loadLib('ExcelJS'); const wb = new root.ExcelJS.Workbook(), F = { name: 'Times New Roman', size: 12 };
          if (K.v === 'nhom') { const dt = K.G.some((_, i) => nhom(i).dt), co = K.G.flat().some(p => p.diem != null), gt = K.G.flat().some(p => p.gt); let n = 0; vietBang(wb, 'Chia nhóm', ['STT', 'Nhóm', 'Họ và tên', ...(gt ? ['Giới tính'] : []), ...(co ? ['Điểm'] : []), ...(st.tr ? ['Nhiệm vụ'] : []), ...(dt ? ['Tên nhóm, đề tài'] : [])], K.G.flatMap((g, i) => g.map(p => [{ v: ++n }, { v: i + 1 }, { v: p.ten }, ...(gt ? [{ v: p.gt || null }] : []), ...(co ? [{ v: p.diem }] : []), ...(st.tr ? [{ v: K.tr[i] === p ? 'Nhóm trưởng' : null }] : []), ...(dt ? [{ v: nhom(i).dt }] : [])]))); }
          else { const lo = Math.ceil(K.C / K.ban) - 1, C = K.C + lo, ws = wb.addWorksheet('Sơ đồ chỗ ngồi', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1, horizontalCentered: true } }), vt = j => j + 1 + Math.floor(j / K.ban); ws.mergeCells(1, 1, 1, C); const t = ws.getCell(1, 1); t.value = 'SƠ ĐỒ CHỖ NGỒI'; t.font = { name: F.name, size: 16, bold: true }; t.alignment = { horizontal: 'center' }; ws.mergeCells(2, 1, 2, C); const b = ws.getCell(2, 1); b.value = 'BẢNG'; b.font = Object.assign({ bold: true }, F); b.alignment = { horizontal: 'center', vertical: 'middle' }; b.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDED' } }; ws.getRow(2).height = 24; for (let c = 1; c <= C; c++)ws.getColumn(c).width = 16; for (let d = 1; d <= lo; d++)ws.getColumn(d * (K.ban + 1)).width = 4; K.g.forEach((h, i) => { ws.getRow(i + 4).height = 40; h.forEach((p, j) => { const c = ws.getCell(i + 4, vt(j)); c.value = p ? p.ten : null; c.font = F; c.border = VIEN; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }); }); }
          M(await A.luu(await xBlob(wb), K.v === 'nhom' ? 'Danh sách nhóm.xlsx' : 'Sơ đồ chỗ ngồi.xlsx'));
        } catch (x) { M(loiChung(x, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; }
      });
      dau(); return () => { document.documentElement.style.overflow = ''; };
    }

    // Phần bốn, phần năm dùng lại những hàm này.
    tinh.ui = { sel, chonK, cv, blob, loiChung, goc, gom, ngat, moPdf, trangAnh, moExcel, xBlob, vietBang };
    return { 'nen-pdf': nenp, ocr, excel, 'tron-thu': tronThu, 'chia-nhom': chia };
  }
})(typeof window !== 'undefined' ? window : globalThis);
