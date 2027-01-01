/* Mục Đồ án, phần một: soi lỗi trình bày file Word, lập danh mục từ viết tắt, dò đoạn trùng.
   File người dùng đưa vào được xử lý ngay trong trình duyệt, không gửi đi đâu. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports, gon = s => String(s == null ? '' : s).normalize('NFC').replace(/[\u00a0\s]+/g, ' ').trim(), kd = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const cat = (s, n) => { s = gon(s); return s.length > (n || 90) ? s.slice(0, n || 90).replace(/\s+\S*$/, '') + '…' : s; };
  const hoaHet = s => { const c = String(s).match(/\p{L}/gu) || []; return c.length > 3 && c.filter(x => x === x.toUpperCase()).length / c.length > .8; };

  /* ---------- A. Nhận ra các phần của một đồ án ---------- */
  const LOAIH = 'hình vẽ|hình ảnh|hình|bảng biểu|bảng|biểu đồ|sơ đồ|đồ thị', SOH = '(?:\\d+|[A-Z](?=[.\\-–]))(?:[.\\-–]\\d+)*';
  const chuanH = s => { s = s.toLowerCase(); return /^bảng/.test(s) ? 'Bảng' : /^hình/.test(s) ? 'Hình' : s[0].toUpperCase() + s.slice(1); }, chuanSo = s => s.replace(/[–-]/g, '.').replace(/\s/g, '');
  const RCH = new RegExp('^(' + LOAIH + ')\\s+(' + SOH + ')\\s*[.:\\-–)]?\\s*(.*)$', 'i'), DONGTU = /^(cho|trình|mô|là|thể|minh|biểu|so|nêu|chỉ|ở|trên|dưới|bên|và|có|được|gồm|tổng hợp cho|liệt|đã|sẽ|,|\)|;)(?![\p{L}])/u;
  function tenHinh(p) { if (!p || p.toc || !p.t || p.t.length > 260) return null; const m = RCH.exec(gon(p.t)); if (!m) return null; if (!p.cap && !p.seq && DONGTU.test(m[3])) return null; if (!p.cap && !p.seq && p.t.length > 170) return null; return { loai: chuanH(m[1]), so: chuanSo(m[2]), ten: m[3], bang: /^bảng/i.test(m[1]) }; }
  const RCHUONG = /^chương\s+(\d+|[ivx]+)\b/i, RMUC = /^(\d+(?:\.\d+){1,5})\.?\s+(\S.*)$/;
  const LAMA = s => { if (/^\d+$/.test(s)) return +s; const G = { i: 1, v: 5, x: 10 }; let t = 0; s = s.toLowerCase(); for (let i = 0; i < s.length; i++) { const a = G[s[i]], b = G[s[i + 1]] || 0; t += a < b ? -a : a; } return t; };
  // Tìm chỗ bắt đầu nội dung chính, danh mục tài liệu tham khảo, phụ lục.
  function phanDoan(B) {
    const la = (p, re) => p.k === 'p' && !p.toc && !p.tb && p.t.length < 90 && re.test(gon(p.t)) && !/\t\s*\d+\s*$|\.{4,}\s*\d+\s*$/.test(p.t), tim = (re, tu) => { for (let i = tu || 0; i < B.length; i++) if (la(B[i], re)) return i; return -1; };
    let dau = tim(/^(phần\s+)?(lời\s+)?(mở đầu|nói đầu)$|^(chương\s+(1|i)\b)|^(đặt vấn đề|giới thiệu chung)$/i); const tl = (() => { let k = -1; B.forEach((p, i) => { if (la(p, /^(\d+\.?\s*|[ivx]+\.\s*)?(danh mục\s+)?(các\s+)?tài liệu (tham khảo|trích dẫn)\s*:?$|^references$/i)) k = i; }); return k; })(); const pl = tl >= 0 ? tim(/^phụ lục\b/i, tl + 1) : -1; const co = dau >= 0; if (dau < 0) dau = 0; if (tl >= 0 && dau > tl) dau = 0;
    return { dau, tl, pl, cuoi: tl >= 0 ? tl : B.length, co };
  }

  /* ---------- B. Soi lỗi trình bày ---------- */
  function soi(M, Q) {
    Q = Q || {}; const B = M.B, V = phanDoan(B), L = [], them = (muc, loai, ten, sua, cho, y) => L.push({ muc, loai, ten, sua, y: y || '', cho: (cho || []).map(c => typeof c === 'number' ? { i: c, t: cat(B[c].t || '(hình)') } : c) });
    const chinh = B.map((p, i) => i).filter(i => i >= V.dau && i < V.cuoi), P = chinh.filter(i => B[i].k === 'p' && B[i].t.trim()), than = P.filter(i => !B[i].tb && !B[i].toc && B[i].ol < 0 && !tenHinh(B[i]) && B[i].t.length > 60 && !hoaHet(B[i].t)), cm = x => String(Math.round(x * 100) / 100).replace('.', ',');
    // 1. Trang giấy
    const S = M.S, dung = S.filter(s => s.w < s.h), khac = S.filter(s => Math.abs(Math.min(s.w, s.h) - 21) > .3 || Math.abs(Math.max(s.w, s.h) - 29.7) > .3);
    if (khac.length) them('Trang giấy', 'loi', `Khổ giấy đang là ${cm(khac[0].w)} × ${cm(khac[0].h)} cm, chưa phải A4`, 'Vào Layout, Size, chọn A4, rồi xem lại chỗ ngắt trang.'); else them('Trang giấy', 'dat', 'Khổ giấy A4');
    const s0 = dung[dung.length - 1] || S[S.length - 1], TENLE = { l: 'trái', r: 'phải', t: 'trên', b: 'dưới' }, le = s => ['l', 'r', 't', 'b'].map(k => `${TENLE[k]} ${cm(s[k])}`).join(', '), yc = ['l', 'r', 't', 'b'].filter(k => Q[k]);
    const lechQ = yc.filter(k => Math.abs(s0[k] - Q[k]) > .06); if (lechQ.length) them('Trang giấy', 'loi', `Lề ${lechQ.map(k => `${TENLE[k]} đang ${cm(s0[k])} cm, quy định ${cm(Q[k])} cm`).join('; ')}`, 'Vào Layout, Margins, Custom Margins, sửa rồi chọn Apply to: Whole document.');
    const lechS = dung.slice(1).filter(s => ['l', 'r'].some(k => Math.abs(s[k] - s0[k]) > .06)); if (lechS.length) them('Trang giấy', 'loi', `${lechS.length} phần trong file để lề khác phần còn lại`, 'Đặt trỏ vào phần bị lệch, vào Layout, Margins, chọn lại đúng lề.', [], `Lề phần cuối: ${le(s0)} cm.`); if (!lechQ.length && !lechS.length) them('Trang giấy', 'dat', yc.length ? 'Lề đúng quy định' : 'Lề thống nhất trong cả file', '', [], `Đang để ${le(s0)} cm.`);
    if (M.soTrang) them('Trang giấy', 'dat', 'Có số trang'); else them('Trang giấy', 'loi', 'Chưa có số trang', 'Vào Insert, Page Number, chọn vị trí theo quy định của trường.');
    // 2. Chữ và đoạn
    const dem = f => { const D = {}; than.forEach(i => f(B[i]).forEach(([k, n]) => { if (k != null) D[k] = (D[k] || 0) + n; })); const s = Object.entries(D).sort((a, b) => b[1] - a[1]), t = s.reduce((a, x) => a + x[1], 0); return { s, t, nhat: s[0] && s[0][0], ty: s[0] ? s[0][1] / t : 1 }; };
    const loc = (f, nhat, ng) => than.filter(i => { const K = f(B[i]), t = K.reduce((a, x) => a + x[1], 0); return t && K.filter(x => String(x[0]) !== String(nhat)).reduce((a, x) => a + x[1], 0) / t > ng; });
    if (than.length > 2) {
      const ph = dem(p => p.phong), pk = loc(p => p.phong, ph.nhat, .15); if (Q.phong && ph.nhat && ph.nhat.toLowerCase() !== Q.phong.toLowerCase()) them('Chữ và đoạn', 'loi', `Phông chính là ${ph.nhat}, quy định là ${Q.phong}`, 'Nhấn Ctrl+A rồi chọn lại phông, sau đó sửa phông trong kiểu Normal.');
      if (pk.length) them('Chữ và đoạn', 'loi', `${pk.length} đoạn lẫn phông khác`, `Bôi đen các đoạn này rồi chọn lại phông ${ph.nhat}.`, pk, 'Thường do chép từ web hoặc từ file khác.'); else them('Chữ và đoạn', 'dat', `Nội dung dùng một phông ${ph.nhat || ''}`.trim());
      const co = dem(p => p.co), ck = loc(p => p.co, co.nhat, .3); if (Q.co && +co.nhat !== +Q.co) them('Chữ và đoạn', 'loi', `Cỡ chữ nội dung đang là ${cm(+co.nhat)}, quy định là ${cm(+Q.co)}`, 'Sửa cỡ chữ trong kiểu Normal để đổi cả bài một lần.'); if (ck.length) them('Chữ và đoạn', 'loi', `${ck.length} đoạn có cỡ chữ khác cỡ ${cm(+co.nhat)}`, `Chọn lại cỡ ${cm(+co.nhat)} cho các đoạn này.`, ck); else them('Chữ và đoạn', 'dat', `Cỡ chữ nội dung đều là ${cm(+co.nhat)}`);
      const vG = g => g.startsWith('=') ? `cố định ${cm(+g.slice(1))} pt` : cm(+g), gd = dem(p => [[p.gian, 1]]), gk = than.filter(i => B[i].gian !== gd.nhat); if (Q.gian && gd.nhat !== String(Q.gian)) them('Chữ và đoạn', 'loi', `Giãn dòng đang là ${vG(gd.nhat)}, quy định là ${cm(+Q.gian)}`, 'Vào Home, Line Spacing Options, chọn Multiple và ghi số cần dùng.'); if (gk.length) them('Chữ và đoạn', gk.length / than.length > .03 ? 'loi' : 'xem', `${gk.length} đoạn giãn dòng khác mức ${vG(gd.nhat)}`, `Chọn các đoạn này, đặt lại giãn dòng ${vG(gd.nhat)}.`, gk); else them('Chữ và đoạn', 'dat', `Giãn dòng thống nhất ${vG(gd.nhat)}`);
      const deu = than.filter(i => B[i].al === 'both'), kdeu = than.filter(i => B[i].al !== 'both' && B[i].al !== 'center'); if (kdeu.length) them('Chữ và đoạn', 'xem', deu.length > kdeu.length ? `${kdeu.length} đoạn chưa căn đều hai bên` : 'Nội dung chưa căn đều hai bên', 'Bôi đen rồi nhấn Ctrl+J. Phần lớn trường yêu cầu căn đều.', deu.length > kdeu.length ? kdeu : []); else if (deu.length) them('Chữ và đoạn', 'dat', 'Nội dung căn đều hai bên');
    }
    let tr = [], tg = []; chinh.forEach(i => { const p = B[i]; if (p.k === 'p' && !p.tb && !p.t.trim() && !p.hinh && !p.ct) { tr.push(i); } else { if (tr.length > 2) tg.push(tr[0]); tr = []; } });
    if (tg.length) them('Chữ và đoạn', 'loi', `${tg.length} chỗ nhấn Enter nhiều lần để đẩy trang`, 'Xóa các dòng trống, nhấn Ctrl+Enter để sang trang mới.', tg.map(i => { let j = i - 1; while (j > 0 && !B[j].t) j--; return { i: Math.max(j, 0), t: 'Sau: ' + cat(B[Math.max(j, 0)].t || '') }; }));
    // 3. Chương mục
    const H = chinh.filter(i => B[i].k === 'p' && !B[i].tb && !B[i].toc && B[i].t.trim() && B[i].ol >= 0 && B[i].ol < 6), goTay = P.filter(i => !B[i].tb && !B[i].toc && B[i].ol < 0 && B[i].t.length < 140 && ((RCHUONG.test(gon(B[i].t)) && (B[i].dam || hoaHet(B[i].t))) || (RMUC.test(gon(B[i].t)) && B[i].dam && !/[.;:]$/.test(gon(B[i].t)) && !tenHinh(B[i]))));
    if (goTay.length) them('Chương mục', 'loi', `${goTay.length} tiêu đề gõ tay, chưa dùng kiểu Heading`, 'Đặt trỏ vào tiêu đề, chọn Heading 1 cho chương, Heading 2 và 3 cho mục. Có Heading thì mới làm được mục lục tự động.', goTay); else if (H.length) them('Chương mục', 'dat', `${H.length} tiêu đề dùng kiểu Heading`); else them('Chương mục', 'loi', 'Không thấy tiêu đề nào dùng kiểu Heading', 'Chọn Heading 1 cho tên chương, Heading 2 và 3 cho mục.');
    const mlc = B.some((p, i) => i < V.cuoi && p.k === 'p' && /^mục lục$/i.test(gon(p.t))); if (M.toc) them('Chương mục', 'dat', 'Mục lục tự động'); else them('Chương mục', 'loi', mlc ? 'Mục lục gõ tay, số trang dễ sai khi sửa bài' : 'Chưa có mục lục', 'Vào References, Table of Contents, chọn một mẫu. Sửa bài xong thì bấm chuột phải, Update Field.');
    const nhay = H.filter((i, k) => k && B[i].ol > B[H[k - 1]].ol + 1); if (nhay.length) them('Chương mục', 'loi', `${nhay.length} mục nhảy cấp, ví dụ từ Heading 1 xuống thẳng Heading 3`, 'Đổi về đúng cấp liền sau.', nhay);
    const T = H.concat(goTay).sort((a, b) => a - b).map(i => { const t = gon(B[i].t), c = RCHUONG.exec(t), m = RMUC.exec(t); return { i, c: c && LAMA(c[1]), m: m && m[1].split('.').map(Number) }; }); let ch = 0; const saiCh = [], sauQ = [], leL = [], saiTT = []; let cu = null;
    T.forEach(x => { if (x.c) { if (x.c !== ch + 1) saiTT.push(x.i); ch = x.c; cu = null; return; } if (!x.m) return; if (ch && x.m[0] !== ch) saiCh.push(x.i); else if (cu) { const n = x.m.length, a = cu.slice(0, n), d = a[n - 1]; const ok = n > cu.length ? n === cu.length + 1 && x.m[n - 1] === 1 && cu.every((v, k) => v === x.m[k]) : x.m.slice(0, n - 1).every((v, k) => v === a[k]) && x.m[n - 1] === d + 1; if (!ok) saiTT.push(x.i); } if (x.m.length > 4) sauQ.push(x.i); cu = x.m; });
    if (saiCh.length) them('Chương mục', 'loi', `${saiCh.length} mục có số không khớp số chương`, 'Sửa số đầu của mục cho đúng chương đang chứa nó.', saiCh); if (saiTT.length) them('Chương mục', 'loi', `${saiTT.length} tiêu đề đánh số nhảy hoặc lặp`, 'Kiểm tra lại thứ tự số ở các tiêu đề này.', saiTT); if (sauQ.length) them('Chương mục', 'xem', `${sauQ.length} mục chia quá 4 cấp số`, 'Nhiều trường chỉ cho tối đa 4 chữ số, ví dụ 2.1.3.1. Hãy gộp hoặc bỏ số.', sauQ);
    const mu = T.filter(x => x.m).map(x => x.m.join('.')), le1 = T.filter(x => x.m && x.m.length > 2 && x.m[x.m.length - 1] === 1 && !mu.includes([...x.m.slice(0, -1), 2].join('.'))); if (le1.length) them('Chương mục', 'xem', `${le1.length} mục chỉ có đúng một mục con`, 'Đã chia mục con thì phải có ít nhất hai, ví dụ có 2.1.1 thì phải có 2.1.2.', le1.map(x => x.i));
    const dcham = H.filter(i => /[^.][.:;]$/.test(gon(B[i].t))); if (dcham.length) them('Chương mục', 'xem', `${dcham.length} tiêu đề có dấu chấm hoặc hai chấm ở cuối`, 'Bỏ dấu ở cuối tiêu đề.', dcham);
    const co1 = re => B.some(p => p.k === 'p' && !p.toc && !p.tb && p.t.length < 100 && re.test(gon(p.t))), thieu = [['Mở đầu', /mở đầu|lời nói đầu|đặt vấn đề|giới thiệu|tổng quan/i], ['Kết luận', /kết luận/i], ['Tài liệu tham khảo', /tài liệu (tham khảo|trích dẫn)|references/i]].filter(x => !co1(x[1])).map(x => x[0]); if (thieu.length) them('Chương mục', 'loi', `Chưa thấy phần: ${thieu.join(', ')}`, 'Thêm phần còn thiếu, hoặc sửa tiêu đề cho đúng tên.'); else them('Chương mục', 'dat', 'Có đủ Mở đầu, Kết luận, Tài liệu tham khảo');
    // 4. Hình và bảng
    const TT = chinh.filter(i => !B[i].tb && (B[i].k === 't' || B[i].t.trim() || B[i].hinh)), vt = new Map(TT.map((i, k) => [i, k])), ke = (i, d) => B[TT[vt.get(i) + d]], CAP = []; chinh.forEach(i => { const c = B[i].k === 'p' && tenHinh(B[i]); if (c) CAP.push(Object.assign({ i, k: c.loai + ' ' + c.so }, c)); });
    const Kco = p => p && p.k === 'p' && tenHinh(p), hinhKo = [], hinhTr = [], bangKo = [], bangD = [];
    TT.forEach(i => { const p = B[i]; if (p.hinh && !Kco(p)) { const a = ke(i, 1), b = ke(i, 2), t = ke(i, -1), ca = Kco(a), cb = a && (a.hinh || a.t.length < 60) && Kco(b), ct = Kco(t); if ((ca && !ca.bang) || (cb && !cb.bang)) return; if (ct && !ct.bang) hinhTr.push(i); else hinhKo.push(i); } if (p.k === 't' && p.dong > 1 && p.cot > 1 && !p.hinhB && p.vien) { const t = ke(i, -1), t2 = ke(i, -2), s = ke(i, 1), ct = Kco(t), c2 = t && t.t.length < 60 && Kco(t2), cs = Kco(s); if ((ct && ct.bang) || (c2 && c2.bang)) return; if (cs && cs.bang) bangD.push(i); else bangKo.push(i); } });
    const cho0 = (i, n) => { let k = vt.get(i) - 1; while (k >= 0 && !(B[TT[k]].t || '').trim()) k--; return { i: B[i].k === 't' ? Math.max(0, TT[Math.max(k, 0)]) : i, t: `${n} sau đoạn: ${cat(k >= 0 ? B[TT[k]].t : 'đầu bài', 70)}` }; };
    if (hinhKo.length) them('Hình và bảng', 'loi', `${hinhKo.length} hình chưa có tên`, 'Bấm chuột phải vào hình, chọn Insert Caption, đặt tên phía dưới hình, ví dụ Hình 2.1. Sơ đồ khối.', hinhKo.map(i => cho0(i, 'Hình'))); if (bangKo.length) them('Hình và bảng', 'loi', `${bangKo.length} bảng chưa có tên`, 'Bấm vào bảng, chọn References, Insert Caption, đặt tên phía trên bảng.', bangKo.map(i => cho0(i, 'Bảng')));
    if (hinhTr.length) them('Hình và bảng', 'xem', `${hinhTr.length} hình có tên đặt phía trên`, 'Tên hình thường đặt phía dưới hình.', hinhTr.map(i => cho0(i, 'Hình'))); if (bangD.length) them('Hình và bảng', 'xem', `${bangD.length} bảng có tên đặt phía dưới`, 'Tên bảng thường đặt phía trên bảng.', bangD.map(i => cho0(i, 'Bảng')));
    const thay = new Map(), RD = new RegExp('(?<![\\p{L}])(' + LOAIH + ')\\s+(' + SOH + ')((?:\\s*(?:,|và|đến|tới|&)\\s*(?:(?:' + LOAIH + ')\\s+)?\\d+(?:[.\\-–]\\d+)+)*)', 'giu'); P.forEach(i => { if (B[i].toc || CAP.some(c => c.i === i)) return; for (const m of gon(B[i].t).matchAll(RD)) { const k = chuanH(m[1]); [m[2], ...(m[3].match(/\d+(?:[.\-–]\d+)+/g) || [])].forEach((s, n, a) => { s = chuanSo(s).replace(/\.$/, ''); if (!thay.has(k + ' ' + s)) thay.set(k + ' ' + s, i); if (n && /đến|tới/.test(m[3])) { const x = chuanSo(a[n - 1]).split('.'), y = s.split('.'); if (x.length === y.length && x.slice(0, -1).join() === y.slice(0, -1).join()) for (let q = +x[x.length - 1] + 1; q < +y[y.length - 1]; q++) thay.set(k + ' ' + [...x.slice(0, -1), q].join('.'), i); } }); } });
    const chuaN = CAP.filter(c => !thay.has(c.k)), coK = new Set(CAP.map(c => c.k)), khongC = [...thay].filter(([k]) => !coK.has(k) && CAP.length); if (CAP.length) { if (chuaN.length) them('Hình và bảng', 'loi', `${chuaN.length} hình, bảng không được nhắc tới trong bài`, 'Viết một câu dẫn tới đúng số, ví dụ: Kết quả đo được nêu ở Bảng 3.2.', chuaN.map(c => c.i)); else them('Hình và bảng', 'dat', `${CAP.length} hình, bảng đều được nhắc tới trong bài`); }
    if (khongC.length) them('Hình và bảng', 'loi', `Bài nhắc tới ${khongC.slice(0, 6).map(x => x[0]).join(', ')}${khongC.length > 6 ? '…' : ''} nhưng không có hình, bảng mang số đó`, 'Sửa số trong câu, hoặc sửa số ở tên hình, bảng.', khongC.map(x => x[1]));
    const lap = CAP.filter((c, n) => CAP.findIndex(d => d.k === c.k) !== n), nhayS = []; const NH = {}; CAP.forEach(c => { const p = c.so.split('.'), n = +p.pop(), g = c.loai + p.join('.'); if (NH[g] != null && n !== NH[g] + 1 && n !== NH[g]) nhayS.push(c.i); if (NH[g] == null && n !== 1) nhayS.push(c.i); NH[g] = n; }); if (lap.length) them('Hình và bảng', 'loi', `${lap.length} hình, bảng bị trùng số: ${[...new Set(lap.map(c => c.k))].slice(0, 5).join(', ')}`, 'Đánh lại số, hoặc dùng Insert Caption để Word tự đánh.', lap.map(c => c.i)); if (nhayS.length) them('Hình và bảng', 'xem', `${nhayS.length} chỗ đánh số hình, bảng không liền nhau`, 'Kiểm tra xem có bỏ sót số nào không.', nhayS);
    const mo = P.filter(i => !B[i].tb && !CAP.some(c => c.i === i) && /(?<![\p{L}])(hình|bảng|sơ đồ|biểu đồ|đồ thị)( vẽ| ảnh| biểu)? (dưới đây|sau đây|bên dưới|bên trên|ở dưới|ở trên|phía dưới|phía trên|sau|dưới)(?![\p{L}])/iu.test(B[i].t)); if (mo.length) them('Hình và bảng', 'xem', `${mo.length} câu dẫn chung chung kiểu “bảng dưới đây”`, 'Ghi rõ số, ví dụ: Bảng 2.3. Khi dàn trang, hình có thể nhảy sang trang khác.', mo);
    // 5. Trích dẫn
    if (V.tl >= 0) {
      const E0 = B.map((p, i) => i).filter(i => i > V.tl && i < (V.pl > 0 ? V.pl : B.length) && B[i].k === 'p' && gon(B[i].t).length > 15 && B[i].ol < 0), so = new Map(); let n = 0; E0.forEach(i => { const m = /^\s*(?:\[(\d+)\]|(\d+)[.)]\s)/.exec(B[i].t); if (m || B[i].ds) { n = m ? +(m[1] || m[2]) : n + 1; so.set(n, i); } }); const danhSo = so.size && so.size >= E0.length * .5;
      const tr2 = new Map(); P.forEach(i => { for (const m of B[i].t.matchAll(/\[(\d{1,3}(?:\s*[-–,;]\s*\d{1,3})*)(?:\s*,\s*tr[^\]]{0,20})?\]/g)) m[1].split(/[,;]/).forEach(x => { const [a, b] = x.split(/[-–]/).map(v => +v); for (let q = a; q <= (b && b - a < 40 ? b : a); q++) if (!tr2.has(q)) tr2.set(q, i); }); }); const namTG = P.filter(i => /\([^()]{0,80}\b(19|20)\d{2}[a-z]?\b[^()]{0,40}\)/.test(B[i].t));
      if (!E0.length) them('Trích dẫn', 'loi', 'Mục Tài liệu tham khảo đang trống', 'Thêm các tài liệu đã dùng.', [V.tl]);
      else if (tr2.size) { const kc = [...tr2].filter(([q]) => danhSo && !so.has(q)), cd = danhSo ? [...so].filter(([q]) => !tr2.has(q)) : []; if (kc.length) them('Trích dẫn', 'loi', `Trích dẫn [${kc.map(x => x[0]).slice(0, 8).join('], [')}] không có trong danh mục`, 'Thêm tài liệu vào danh mục hoặc sửa lại số.', kc.map(x => x[1])); if (cd.length) them('Trích dẫn', 'loi', `${cd.length} tài liệu trong danh mục chưa được trích trong bài: [${cd.map(x => x[0]).slice(0, 10).join('], [')}]${cd.length > 10 ? '…' : ''}`, 'Trích ở chỗ đã dùng tài liệu đó, hoặc bỏ khỏi danh mục.', cd.map(x => x[1])); if (danhSo && !kc.length && !cd.length) them('Trích dẫn', 'dat', `${so.size} tài liệu đều được trích trong bài`); const tt = [...tr2.keys()], ltt = tt.filter((q, k) => k && q < Math.max(...tt.slice(0, k))); if (ltt.length > 0) them('Trích dẫn', 'xem', 'Số trích dẫn không theo thứ tự xuất hiện', 'Kiểu IEEE đánh số theo lần xuất hiện đầu tiên. Nếu trường yêu cầu xếp theo tên tác giả thì bỏ qua mục này.', ltt.slice(0, 5).map(q => tr2.get(q))); }
      else if (namTG.length) { const TX = kd(P.map(i => B[i].t).join(' ')).toLowerCase(), cd = E0.filter(i => { const t = gon(B[i].t).replace(/^(\[\d+\]|\d+[.)])\s*/, ''), y = (/\b(19|20)\d{2}\b/.exec(t) || [])[0], w = kd(t).toLowerCase().split(/[^a-z]+/).filter(x => x.length > 1).slice(0, 4); return !(y && TX.includes(y) && w.some(x => x.length > 2 && TX.includes(x))); }); if (cd.length) them('Trích dẫn', 'xem', `${cd.length} tài liệu có thể chưa được trích trong bài`, 'Tìm tên tác giả trong bài. Chưa trích thì thêm vào chỗ đã dùng, hoặc bỏ khỏi danh mục.', cd); else them('Trích dẫn', 'dat', 'Tài liệu trong danh mục đều thấy được nhắc trong bài'); }
      else them('Trích dẫn', 'loi', `Có ${E0.length} tài liệu trong danh mục nhưng bài không trích dẫn chỗ nào`, 'Ghi nguồn ngay sau ý đã lấy, ví dụ [1] hoặc (Nguyễn, 2024).'); const kn = E0.filter(i => !/\b(19|20)\d{2}\b/.test(B[i].t)); if (kn.length) them('Trích dẫn', 'xem', `${kn.length} tài liệu không ghi năm`, 'Bổ sung năm xuất bản. Trang web không có năm thì ghi ngày truy cập.', kn);
    }
    // 6. Còn sót lại
    const bat = re => P.filter(i => re.test(B[i].t)), sot = B.map((p, i) => i).filter(i => B[i].k === 'p' && /Error!|Lỗi! (Không|Thẻ|Chưa)|(Reference source|Bookmark) not (found|defined)/i.test(B[i].t)); if (sot.length) them('Còn sót lại', 'loi', `${sot.length} chỗ hiện chữ báo lỗi của Word, ví dụ Error! Reference source not found`, 'Xóa rồi chèn lại tham chiếu, sau đó Ctrl+A và F9 để cập nhật.', sot);
    const ngoac = B.map((p, i) => i).filter(i => i < V.cuoi && B[i].k === 'p' && !B[i].toc && /\[(?!\d)[^\]\[]{3,70}\](?!\()|…{3,}|\.{8,}|\b(xxx+|todo|lorem ipsum)\b/i.test(B[i].t) && !/\t/.test(B[i].t)); if (ngoac.length) them('Còn sót lại', 'loi', `${ngoac.length} chỗ còn phần chờ điền`, 'Điền nội dung hoặc xóa đi.', ngoac); if (M.sua) them('Còn sót lại', 'loi', `Còn ${M.sua} chỗ sửa đang ở chế độ Track Changes`, 'Vào Review, Accept, chọn Accept All Changes and Stop Tracking trước khi nộp.'); if (M.gc) them('Còn sót lại', 'xem', `Còn ${M.gc} ghi chú trong file`, 'Vào Review, Delete, Delete All Comments sau khi đã sửa xong.'); const tm = P.filter(i => B[i].to); if (tm.length) them('Còn sót lại', 'xem', `${tm.length} đoạn còn tô nền màu`, 'Bôi đen, chọn No Color ở nút tô nền.', tm);
    const cach = bat(/[\p{L}\d,.;:)] {2,}[\p{L}\d(]/u).filter(i => !B[i].tb), dauC = bat(/[\p{L}\d)] +[,;:.!?](?=\s|$)/u).filter(i => !B[i].tb), lien = bat(/\p{Ll}[,;]\p{L}|\p{Ll}\.\p{Lu}\p{Ll}/u).filter(i => !/https?:|www\./.test(B[i].t) && !B[i].tb); if (cach.length) them('Còn sót lại', 'xem', `${cach.length} đoạn có hai dấu cách liền nhau`, 'Ctrl+H, tìm hai dấu cách, thay bằng một dấu cách.', cach); if (dauC.length) them('Còn sót lại', 'xem', `${dauC.length} đoạn có dấu cách trước dấu câu`, 'Dấu chấm, dấu phẩy viết liền chữ đứng trước.', dauC); if (lien.length) them('Còn sót lại', 'xem', `${lien.length} đoạn thiếu dấu cách sau dấu câu`, 'Thêm một dấu cách sau dấu chấm, dấu phẩy.', lien); if (!sot.length && !ngoac.length && !M.sua) them('Còn sót lại', 'dat', 'Không còn chữ báo lỗi, phần chờ điền, dấu sửa');
    const c = k => L.filter(x => x.loai === k).length; return { L, loi: c('loi'), xem: c('xem'), dat: c('dat'), V, tu: P.reduce((a, i) => a + gon(B[i].t).split(' ').length, 0), hinh: CAP.filter(c => !c.bang).length, bang: CAP.filter(c => c.bang).length };
  }

  /* ---------- C. Từ viết tắt ---------- */
  const TD = new Map(), nap = s => s.trim().split('\n').forEach(l => { const [v, en, vi] = l.split('|'); TD.set(v, [en || '', vi || '']); });
  nap(`ACK|Acknowledgement|Xác nhận đã nhận
ADC|Analog to Digital Converter|Bộ chuyển đổi tương tự sang số
ADSL|Asymmetric Digital Subscriber Line|Đường dây thuê bao số bất đối xứng
AES|Advanced Encryption Standard|Chuẩn mã hóa tiên tiến
AI|Artificial Intelligence|Trí tuệ nhân tạo
AM|Amplitude Modulation|Điều biên
ANN|Artificial Neural Network|Mạng nơ-ron nhân tạo
AP|Access Point|Điểm truy cập
API|Application Programming Interface|Giao diện lập trình ứng dụng
ARP|Address Resolution Protocol|Giao thức phân giải địa chỉ
ASEAN|Association of Southeast Asian Nations|Hiệp hội các quốc gia Đông Nam Á
ASK|Amplitude Shift Keying|Khóa dịch biên độ
ATM|Asynchronous Transfer Mode|Phương thức truyền không đồng bộ
AWGN|Additive White Gaussian Noise|Nhiễu Gauss trắng cộng
B2B|Business to Business|Doanh nghiệp với doanh nghiệp
B2C|Business to Consumer|Doanh nghiệp với người tiêu dùng
BER|Bit Error Rate|Tỷ lệ lỗi bit
BGP|Border Gateway Protocol|Giao thức định tuyến liên vùng
BLE|Bluetooth Low Energy|Bluetooth năng lượng thấp
BPSK|Binary Phase Shift Keying|Khóa dịch pha nhị phân
BTS|Base Transceiver Station|Trạm thu phát gốc
BCTC||Báo cáo tài chính
BHXH||Bảo hiểm xã hội
BHYT||Bảo hiểm y tế
CAD|Computer Aided Design|Thiết kế có máy tính hỗ trợ
CAM|Computer Aided Manufacturing|Sản xuất có máy tính hỗ trợ
CBCNV||Cán bộ công nhân viên
CDMA|Code Division Multiple Access|Đa truy nhập phân chia theo mã
CEO|Chief Executive Officer|Giám đốc điều hành
CNC|Computer Numerical Control|Điều khiển số bằng máy tính
CNH||Công nghiệp hóa
CNN|Convolutional Neural Network|Mạng nơ-ron tích chập
CNTT||Công nghệ thông tin
CPU|Central Processing Unit|Bộ xử lý trung tâm
CRC|Cyclic Redundancy Check|Kiểm tra dư thừa vòng
CRM|Customer Relationship Management|Quản lý quan hệ khách hàng
CSDL||Cơ sở dữ liệu
CSMA|Carrier Sense Multiple Access|Đa truy nhập cảm nhận sóng mang
CSS|Cascading Style Sheets|Ngôn ngữ định kiểu trang web
CTĐT||Chương trình đào tạo
DAC|Digital to Analog Converter|Bộ chuyển đổi số sang tương tự
DC|Direct Current|Dòng điện một chiều
AC|Alternating Current|Dòng điện xoay chiều
DHCP|Dynamic Host Configuration Protocol|Giao thức cấu hình máy động
DN||Doanh nghiệp
DNS|Domain Name System|Hệ thống tên miền
DSP|Digital Signal Processing|Xử lý tín hiệu số
DDoS|Distributed Denial of Service|Tấn công từ chối dịch vụ phân tán
DWDM|Dense Wavelength Division Multiplexing|Ghép kênh theo bước sóng mật độ cao
WDM|Wavelength Division Multiplexing|Ghép kênh theo bước sóng
ECG|Electrocardiogram|Điện tâm đồ
EDFA|Erbium Doped Fiber Amplifier|Bộ khuếch đại quang sợi pha Erbium
EFA|Exploratory Factor Analysis|Phân tích nhân tố khám phá
CFA|Confirmatory Factor Analysis|Phân tích nhân tố khẳng định
ERD|Entity Relationship Diagram|Sơ đồ thực thể liên kết
ERP|Enterprise Resource Planning|Hoạch định nguồn lực doanh nghiệp
FDI|Foreign Direct Investment|Đầu tư trực tiếp nước ngoài
FDM|Frequency Division Multiplexing|Ghép kênh theo tần số
FFT|Fast Fourier Transform|Biến đổi Fourier nhanh
FM|Frequency Modulation|Điều tần
FPGA|Field Programmable Gate Array|Mảng cổng lập trình được
FSK|Frequency Shift Keying|Khóa dịch tần
FTP|File Transfer Protocol|Giao thức truyền tệp
FTTH|Fiber to the Home|Cáp quang đến nhà thuê bao
GDP|Gross Domestic Product|Tổng sản phẩm quốc nội
GIS|Geographic Information System|Hệ thống thông tin địa lý
GPIO|General Purpose Input Output|Cổng vào ra đa dụng
GPON|Gigabit Passive Optical Network|Mạng quang thụ động tốc độ gigabit
GPS|Global Positioning System|Hệ thống định vị toàn cầu
GPU|Graphics Processing Unit|Bộ xử lý đồ họa
GSM|Global System for Mobile Communications|Hệ thống thông tin di động toàn cầu
GUI|Graphical User Interface|Giao diện đồ họa người dùng
GTGT||Giá trị gia tăng
VAT|Value Added Tax|Thuế giá trị gia tăng
HĐH||Hiện đại hóa
HĐQT||Hội đồng quản trị
HTML|HyperText Markup Language|Ngôn ngữ đánh dấu siêu văn bản
HTTP|HyperText Transfer Protocol|Giao thức truyền siêu văn bản
HTTPS|HyperText Transfer Protocol Secure|Giao thức truyền siêu văn bản bảo mật
I2C|Inter-Integrated Circuit|Chuẩn giao tiếp nối tiếp hai dây
IC|Integrated Circuit|Mạch tích hợp
ICMP|Internet Control Message Protocol|Giao thức thông điệp điều khiển Internet
IDE|Integrated Development Environment|Môi trường phát triển tích hợp
IDS|Intrusion Detection System|Hệ thống phát hiện xâm nhập
IPS|Intrusion Prevention System|Hệ thống ngăn chặn xâm nhập
IEEE|Institute of Electrical and Electronics Engineers|Viện Kỹ sư Điện và Điện tử
IoT|Internet of Things|Internet vạn vật
IP|Internet Protocol|Giao thức Internet
IPv4|Internet Protocol version 4|Giao thức Internet phiên bản 4
IPv6|Internet Protocol version 6|Giao thức Internet phiên bản 6
ISO|International Organization for Standardization|Tổ chức Tiêu chuẩn hóa quốc tế
ISP|Internet Service Provider|Nhà cung cấp dịch vụ Internet
ITU|International Telecommunication Union|Liên minh Viễn thông quốc tế
JSON|JavaScript Object Notation|Định dạng trao đổi dữ liệu JSON
KPI|Key Performance Indicator|Chỉ số đo lường hiệu quả
LAN|Local Area Network|Mạng cục bộ
LCD|Liquid Crystal Display|Màn hình tinh thể lỏng
LED|Light Emitting Diode|Đi-ốt phát quang
LMS|Learning Management System|Hệ thống quản lý học tập
LSTM|Long Short-Term Memory|Mạng nhớ dài ngắn hạn
LTE|Long Term Evolution|Tiến hóa dài hạn
LAN/WAN||Mạng cục bộ và mạng diện rộng
MAC|Media Access Control|Điều khiển truy nhập môi trường
MCU|Microcontroller Unit|Vi điều khiển
MIMO|Multiple Input Multiple Output|Nhiều đầu vào nhiều đầu ra
ML|Machine Learning|Học máy
MPLS|Multiprotocol Label Switching|Chuyển mạch nhãn đa giao thức
MQTT|Message Queuing Telemetry Transport|Giao thức truyền tin nhẹ cho thiết bị
MVC|Model View Controller|Mô hình ba lớp Model, View, Controller
NAT|Network Address Translation|Biên dịch địa chỉ mạng
NCKH||Nghiên cứu khoa học
NFC|Near Field Communication|Giao tiếp trường gần
NGN|Next Generation Network|Mạng thế hệ sau
NLP|Natural Language Processing|Xử lý ngôn ngữ tự nhiên
NHTM||Ngân hàng thương mại
NHNN||Ngân hàng Nhà nước
NSNN||Ngân sách nhà nước
NVL||Nguyên vật liệu
OCR|Optical Character Recognition|Nhận dạng ký tự quang học
ODA|Official Development Assistance|Hỗ trợ phát triển chính thức
OFDM|Orthogonal Frequency Division Multiplexing|Ghép kênh phân chia theo tần số trực giao
OLED|Organic Light Emitting Diode|Đi-ốt phát quang hữu cơ
OLS|Ordinary Least Squares|Bình phương nhỏ nhất
OLT|Optical Line Terminal|Thiết bị đầu cuối đường quang
ONU|Optical Network Unit|Thiết bị mạng quang phía thuê bao
OS|Operating System|Hệ điều hành
OSI|Open Systems Interconnection|Mô hình kết nối các hệ thống mở
OSPF|Open Shortest Path First|Giao thức tìm đường ngắn nhất
OTDR|Optical Time Domain Reflectometer|Máy đo phản xạ quang
PCB|Printed Circuit Board|Bảng mạch in
PCM|Pulse Code Modulation|Điều chế xung mã
PID|Proportional Integral Derivative|Bộ điều khiển tỷ lệ, tích phân, vi phân
PLC|Programmable Logic Controller|Bộ điều khiển logic lập trình được
PSK|Phase Shift Keying|Khóa dịch pha
PSTN|Public Switched Telephone Network|Mạng điện thoại chuyển mạch công cộng
PWM|Pulse Width Modulation|Điều chế độ rộng xung
QAM|Quadrature Amplitude Modulation|Điều chế biên độ cầu phương
QoS|Quality of Service|Chất lượng dịch vụ
QPSK|Quadrature Phase Shift Keying|Khóa dịch pha cầu phương
QTKD||Quản trị kinh doanh
RAM|Random Access Memory|Bộ nhớ truy cập ngẫu nhiên
REST|Representational State Transfer|Kiểu kiến trúc dịch vụ web REST
RF|Radio Frequency|Tần số vô tuyến
RFID|Radio Frequency Identification|Nhận dạng bằng sóng vô tuyến
RIP|Routing Information Protocol|Giao thức thông tin định tuyến
RNN|Recurrent Neural Network|Mạng nơ-ron hồi quy
ROA|Return on Assets|Tỷ suất lợi nhuận trên tài sản
ROE|Return on Equity|Tỷ suất lợi nhuận trên vốn chủ sở hữu
ROI|Return on Investment|Tỷ suất hoàn vốn đầu tư
ROM|Read Only Memory|Bộ nhớ chỉ đọc
RTP|Real-time Transport Protocol|Giao thức truyền thời gian thực
SDH|Synchronous Digital Hierarchy|Phân cấp số đồng bộ
SDK|Software Development Kit|Bộ công cụ phát triển phần mềm
SDN|Software Defined Networking|Mạng điều khiển bằng phần mềm
SEM|Structural Equation Modeling|Mô hình cấu trúc tuyến tính
SEO|Search Engine Optimization|Tối ưu cho công cụ tìm kiếm
SIP|Session Initiation Protocol|Giao thức khởi tạo phiên
SME|Small and Medium Enterprises|Doanh nghiệp nhỏ và vừa
SMS|Short Message Service|Dịch vụ tin nhắn ngắn
SNMP|Simple Network Management Protocol|Giao thức quản lý mạng đơn giản
SNR|Signal to Noise Ratio|Tỷ số tín hiệu trên nhiễu
SPI|Serial Peripheral Interface|Giao tiếp ngoại vi nối tiếp
SPSS|Statistical Package for the Social Sciences|Phần mềm thống kê cho khoa học xã hội
SQL|Structured Query Language|Ngôn ngữ truy vấn có cấu trúc
SSL|Secure Sockets Layer|Lớp ổ cắm bảo mật
SVM|Support Vector Machine|Máy véc-tơ hỗ trợ
SWOT|Strengths Weaknesses Opportunities Threats|Điểm mạnh, điểm yếu, cơ hội, thách thức
SXKD||Sản xuất kinh doanh
TCP|Transmission Control Protocol|Giao thức điều khiển truyền
TCP/IP|Transmission Control Protocol/Internet Protocol|Bộ giao thức TCP/IP
TCVN||Tiêu chuẩn Việt Nam
QCVN||Quy chuẩn kỹ thuật quốc gia Việt Nam
TDM|Time Division Multiplexing|Ghép kênh theo thời gian
TDMA|Time Division Multiple Access|Đa truy nhập phân chia theo thời gian
THPT||Trung học phổ thông
TLS|Transport Layer Security|Bảo mật tầng truyền tải
TMĐT||Thương mại điện tử
TNDN||Thu nhập doanh nghiệp
TNCN||Thu nhập cá nhân
TNHH||Trách nhiệm hữu hạn
TSCĐ||Tài sản cố định
UART|Universal Asynchronous Receiver Transmitter|Bộ thu phát nối tiếp không đồng bộ
UAV|Unmanned Aerial Vehicle|Máy bay không người lái
UDP|User Datagram Protocol|Giao thức gói tin người dùng
UI|User Interface|Giao diện người dùng
UX|User Experience|Trải nghiệm người dùng
UML|Unified Modeling Language|Ngôn ngữ mô hình hóa thống nhất
URL|Uniform Resource Locator|Địa chỉ tài nguyên trên mạng
USB|Universal Serial Bus|Chuẩn kết nối nối tiếp đa dụng
VLAN|Virtual Local Area Network|Mạng cục bộ ảo
VoIP|Voice over Internet Protocol|Thoại qua giao thức Internet
VPN|Virtual Private Network|Mạng riêng ảo
VR|Virtual Reality|Thực tế ảo
AR|Augmented Reality|Thực tế tăng cường
WAN|Wide Area Network|Mạng diện rộng
WLAN|Wireless Local Area Network|Mạng cục bộ không dây
WSN|Wireless Sensor Network|Mạng cảm biến không dây
WTO|World Trade Organization|Tổ chức Thương mại thế giới
XML|eXtensible Markup Language|Ngôn ngữ đánh dấu mở rộng
KTXH||Kinh tế xã hội
KT-XH||Kinh tế, xã hội
ĐATN||Đồ án tốt nghiệp
KLTN||Khóa luận tốt nghiệp
VCSH||Vốn chủ sở hữu
CSVC||Cơ sở vật chất
HSSV||Học sinh, sinh viên`);
  const DONVI = new Set('MHz GHz KHz THz Hz KB MB GB TB KV MV KW MW MVA KVA KWh KVAr VA VNĐ VND USD EUR OK AM PM PGS GS TS ThS BS CN KS TP HCM HN TK SV GV STT TT ID NXB VD WiFi MacOS DOI ISBN ISSN GVHD GVPB MSSV UBND TV NB ĐT SĐT Wi-Fi KHOA SINH THANH MINH QUANG TRONG TRANG THANG CAO HAI PHONG NGHE NGAY CHUNG DOANH KINH CHINH HOANG VINH LONG HUY LINH THAO TRUNG CHO THEO KHAI THU THI NAM XANH NGANH'.split(' ')), NHO = new Set('va cua the of and for in to a an on by with cho theo cac voi tren'.split(' '));
  const laVT = t => t.length > 1 && t.length < 13 && (t.match(/[A-ZĐ]/g) || []).length > 1 && !DONVI.has(t) && !/[a-zđ]{3}/.test(t) && !/\d{2}/.test(t) && !/^X{0,3}(IX|IV|V?I{0,3})$/.test(t) && !/^[A-Z]\d*-[A-Z]\d*$/.test(t);
  const RVT = /(?<![\p{L}\p{N}_@.\/-])[A-ZĐ][A-Za-zĐđ0-9]*(?:[\/&-][A-ZĐ][A-Za-zĐđ0-9]*)*(?![\p{L}\p{N}_@])/gu;
  // Tìm cụm từ đứng cuối đoạn chữ có các chữ đầu khớp với từ viết tắt.
  function khopDau(s, v) {
    const W = s.split(/[\s]+/).filter(w => /[\p{L}\d]/u.test(w)), W2 = W.flatMap((w, i) => w.split(/(?<=\p{L})-(?=\p{L})/u).map((x, k) => [x, i, k])), thu = C => { let j = W2.length - 1, i = C.length - 1, dau = -1; const c0 = w => kd(w.replace(/^[^\p{L}\d]+/u, ''))[0]; while (j >= 0 && i >= 0) { const w = W2[j][0], c = (c0(w) || '').toLowerCase(); if (c === C[i]) { dau = W2[j][1]; i--; j--; } else if (NHO.has(kd(w).toLowerCase()) && i < C.length - 1) j--; else return -1; } return i < 0 ? dau : -1; };
    const chu = [...v].filter(c => /[A-Za-zĐđ]/.test(c)).map(c => kd(c).toLowerCase()), hoa = [...v].filter(c => /[A-ZĐ]/.test(c)).map(c => kd(c).toLowerCase()); let k = thu(chu); if (k < 0) k = thu(hoa); return k < 0 ? '' : W.slice(k).join(' ').replace(/^[“"'(]+|[”"',.]+$/g, '');
  }
  const coDau = s => /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(s);
  function vietTat(P) {
    const M = new Map(), D = new Map(), CU = new Map(); let cu = false, truoc = ''; const dat = (v, en, vi, i, a, doan) => { const L = D.get(v) || []; L.push({ en, vi, i, a, doan }); D.set(v, L); };
    P.forEach((p, i) => { const s = gon(p.t); if (!s) return; if (!p.tb && /^(danh mục|bảng|các).{0,30}viết tắt\s*:?$/i.test(s)) { cu = true; return; } if (cu) { if (p.tb || /[\t|–:]/.test(p.t)) { if (p.tb) { if (truoc && !CU.has(truoc)) CU.set(truoc, s); else if (truoc && s !== truoc && !RVT.test(s)) CU.set(truoc, CU.get(truoc) + ' | ' + s); RVT.lastIndex = 0; if (/^[A-ZĐ][\w\/&Đđ-]{1,12}$/.test(s) && laVT(s)) truoc = s; } else { const m = /^([A-ZĐ][\w\/&Đđ-]{1,12})\s*[\t|–:-]\s*(.+)$/.exec(p.t.trim()); if (m) CU.set(m[1], gon(m[2])); } return; } if (s.length < 14 && !p.dam) return; cu = false; } if (p.toc || p.tl || (hoaHet(s) && s.split(' ').length > 2)) return;
      for (const m of s.matchAll(RVT)) { let v = m[0]; if (/^[A-ZĐ]{2,}s$/.test(v)) v = v.slice(0, -1); if (!laVT(v)) continue; const a = m.index, z = a + m[0].length, x = M.get(v) || { v, n: 0, i, a, t: '' }; x.n++; if (!x.t) x.t = s.slice(Math.max(0, a - 45), z + 45); M.set(v, x);
        const tr = s.slice(0, a), sau = s.slice(z); if (/\(\s*$/.test(tr) && /^\s*[),;:–-]/.test(sau)) { const c = tr.replace(/\(\s*$/, '').split(/[.;:!?()]\s|,\s/).pop().trim(), k = khopDau(c, v), k2 = /^\s*[,;:–-]\s*([^()]{4,90})\)/.exec(sau), kk = k2 && khopDau(k2[1].trim(), v); const g = k || c.split(' ').slice(-6).join(' '); if (kk) dat(v, coDau(kk) ? '' : kk, coDau(kk) ? kk : coDau(g) ? g : '', i, a, !k); else if (k || (c.split(' ').length > 1 && c)) dat(v, coDau(g) ? '' : g, coDau(g) ? g : '', i, a, !k); }
        else if (/\([^()]{4,90}[,;:–-]\s*(viết tắt( là)?:?\s*)?$/i.test(tr) && /^\s*\)/.test(sau)) { const c = /\(([^()]*)$/.exec(tr)[1].replace(/[,;:–-]\s*(viết tắt( là)?:?\s*)?$/i, '').trim(), k = khopDau(c, v), n = tr.slice(0, tr.lastIndexOf('(')).split(/[.;:!?()]\s|,\s/).pop().trim().split(' ').slice(-5).join(' '); dat(v, coDau(k || c) ? '' : k || c, coDau(k || c) ? k || c : coDau(n) ? n : '', i, a, !k); }
        else { const q = /^\s*\(([^()]{5,110})\)/.exec(sau); if (q && !/^\d|^(hình|bảng|xem|ví dụ)/i.test(q[1])) { const G = q[1].split(/\s*[;,:–]\s*|\s-\s/), k = G.map(g => khopDau(g, v)).find(Boolean), v2 = G.find(g => coDau(g) && g !== k); if (k || q[1].split(' ').length > 2) dat(v, k ? (coDau(k) ? '' : k) : coDau(q[1]) ? '' : q[1], k && coDau(k) ? k : v2 || (coDau(q[1]) ? q[1] : ''), i, a, !k); } } } });
    CU.forEach((g, v) => { if (!M.has(v)) M.set(v, { v, n: 0, i: -1, a: 0, t: '', cu: true }); });
    return [...M.values()].map(x => { const L = D.get(x.v) || [], d = L.find(y => !y.doan) || L[0], c = CU.get(x.v), td = TD.get(x.v), g = []; let en = d ? d.en : '', vi = d ? d.vi : ''; if (c) c.split(' | ').forEach(s => { if (coDau(s)) vi = vi || s; else en = en || s; }); const ng = /^(.*\S)\s*\(([A-Za-z][A-Za-z\s\/-]+)\)$/.exec(vi); if (ng && !coDau(ng[2])) { vi = ng[1]; en = en || ng[2]; } const tuDien = !en && !vi && !!td; if (td) { if (d && td[1] && vi && gon(vi).toLowerCase().includes(td[1].toLowerCase())) { vi = td[1]; d.doan = false; } en = en || td[0]; vi = vi || td[1]; } if (x.n) { if (!L.length) g.push('Chưa giải nghĩa trong bài'); else if (L[0].i > x.i || (L[0].i === x.i && L[0].a > x.a + x.v.length + 2)) g.push('Dùng trước khi giải nghĩa'); if (x.n === 1) g.push('Chỉ dùng 1 lần, nên viết đủ'); if (L.length > 1) g.push(`Giải nghĩa ${L.length} lần`); } else g.push('Có trong danh mục cũ, không thấy dùng'); return { v: x.v, en, vi, n: x.n, i: x.i, t: x.t, g, tuDien, doan: !!(d && d.doan), giai: !!L.length }; }).sort((a, b) => a.v.localeCompare(b.v, 'vi', { sensitivity: 'base' }));
  }

  /* ---------- D. Dò đoạn trùng ---------- */
  function tuCua(s) { const L = []; for (const m of s.normalize('NFC').matchAll(/[\p{L}\p{N}]+/gu)) L.push({ w: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length }); return L; }
  // Bỏ bìa, mục lục, danh mục tài liệu tham khảo khi người dùng chọn.
  function catBai(s, o) { if (!(o && o.boTL)) return s; const L = s.split('\n'); let k = -1; L.forEach((l, i) => { if (i > L.length * .3 && l.length < 60 && /^\s*(\d+\.?\s*)?(danh mục\s+)?tài liệu tham khảo\s*:?\s*$/i.test(l)) k = i; }); return k > 0 ? L.slice(0, k).join('\n') : s; }
  const baiMoi = (ten, s) => { s = String(s).normalize('NFC'); return { ten, s, W: tuCua(s) }; };
  const gram = (W, i, k) => { let g = ''; for (let j = 0; j < k; j++) g += W[i + j].w + ' '; return g; };
  function chiMuc(D, k) { const M = new Map(); D.forEach((d, n) => { for (let i = 0; i + k <= d.W.length; i++) { const g = gram(d.W, i, k), L = M.get(g); if (!L) M.set(g, [[n, i]]); else if (L.length < 24) L.push([n, i]); } }); return M; }
  function doTrung(A, D, k, bo) {
    const M = chiMuc(D, k), R = [], W = A.W; let i = 0; while (i + k <= W.length) { const L = M.get(gram(W, i, k)); let t = null; if (L && !(bo && bo.has(gram(W, i, k)))) L.forEach(([n, j]) => { const V = D[n].W; let l = k; while (i + l < W.length && j + l < V.length && W[i + l].w === V[j + l].w) l++; if (!t || l > t.l) t = { i, l, n, j, m: l }; }); if (t) { R.push(t); i += t.l; } else i++; }
    // Nối các đoạn liền nhau, chỉ khác vài chữ.
    const G = []; R.forEach(x => { const c = G[G.length - 1]; if (c && c.n === x.n && x.i - (c.i + c.l) <= 3 && x.j - (c.j + c.lj) >= 0 && x.j - (c.j + c.lj) <= 5) { c.l = x.i + x.l - c.i; c.lj = x.j + x.l - c.j; c.m += x.l; c.gan = true; } else G.push(Object.assign({ lj: x.l }, x)); });
    G.forEach(g => { const a = W[g.i].a, b = W[g.i + g.l - 1].b, V = D[g.n]; g.chu = A.s.slice(a, b); g.nguon = V.s.slice(V.W[g.j].a, V.W[g.j + g.lj - 1].b); const tr = A.s.slice(Math.max(0, a - 400), a), mo = Math.max(tr.lastIndexOf('“'), tr.lastIndexOf('"')), dong = tr.lastIndexOf('”'), sau = A.s.slice(b, b + 500), z = sau.search(/[”"]/), nx = sau.search(/\n/); g.kep = mo > dong && z >= 0 && (nx < 0 || z < nx); g.trich = /^[^\n]{0,60}?(\[\d+|\([^()]*\b(19|20)\d{2})/.test(sau); g.tr = [A.s.slice(Math.max(0, a - 60), a), A.s.slice(b, b + 60)]; });
    const tr = G.reduce((a, g) => a + g.m, 0), kep = G.filter(g => g.kep).reduce((a, g) => a + g.m, 0); return { G, tong: W.length, trung: tr, kep, theo: D.map((d, n) => G.filter(g => g.n === n).reduce((a, g) => a + g.m, 0)) };
  }
  // So từng cặp bài trong lớp. Cụm từ mà quá nửa số bài cùng có, như đề bài, bìa mẫu, thì bỏ qua.
  function soLop(D, k) {
    const M = new Map(); D.forEach((d, n) => { for (let i = 0; i + k <= d.W.length; i++) { const g = gram(d.W, i, k); let s = M.get(g); if (!s) M.set(g, s = new Set()); s.add(n); } }); const bo = new Set(); if (D.length > 3) M.forEach((s, g) => { if (s.size > D.length / 2) bo.add(g); });
    const C = D.map(() => new Float64Array(D.length)), Z = D.map(() => new Float64Array(D.length)); D.forEach((d, n) => { for (let i = 0; i + k <= d.W.length; i++) { const g = gram(d.W, i, k); if (bo.has(g)) continue; const s = M.get(g); if (s.size < 2) continue; s.forEach(m => { if (m === n) return; C[n][m] += i + k - Math.max(i, Z[n][m]); Z[n][m] = i + k; }); } });
    const R = []; for (let a = 0; a < D.length; a++)for (let b = a + 1; b < D.length; b++) { const x = D[a].W.length ? C[a][b] / D[a].W.length : 0, y = D[b].W.length ? C[b][a] / D[b].W.length : 0; if (C[a][b]) R.push({ a, b, x, y, tu: C[a][b] }); } return { R: R.sort((p, q) => Math.max(q.x, q.y) - Math.max(p.x, p.y)), bo };
  }
  const tinh = { gon, kd, cat, hoaHet, tenHinh, phanDoan, soi, vietTat, khopDau, TD, tuCua, catBai, baiMoi, doTrung, soLop };
  if (isNode) { module.exports = tinh; return; }
  root.OfficeCC8 = tinh;
  root.OfficeCC.them(giaoDien);

  /* ========== Phần giao diện ========== */
  function giaoDien(H) {
    const { $, $$, E, oFile, ganFile, bao, baoMat, nghi, sach } = H, A = H.api, T3 = root.OfficeCC3, T4 = root.OfficeCC4, { sel, chonK, cv, blob, loiChung, goc, ngat, moPdf } = T3.ui, { chk, bangX, chay, xl } = T4.ui;
    const WN = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', DX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', o1 = (id, k, n, v, phu, them) => `<label for="${id}">${n}<input id="${id}" data-k="${k}" type="text" value="${E(v == null ? '' : v)}" autocomplete="off"${them || ''}>${phu ? `<small>${phu}</small>` : ''}</label>`, soVn = s => { const n = parseFloat(String(s).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };

    /* ---------- Đọc file Word thành từng đoạn, kèm định dạng thật sự đang áp dụng ---------- */
    async function docWord(f) {
      if (/\.doc$/i.test(f.name)) ngat(`“${f.name}” là kiểu Word cũ .doc. Hãy mở bằng Word, chọn File, Save As, kiểu .docx rồi chọn lại.`); await A.loadLib('JSZip'); let z; try { z = await root.JSZip.loadAsync(f); } catch (e) { ngat(`“${f.name}” không phải file Word .docx.`); } if (!z.file('word/document.xml')) ngat(`“${f.name}” không phải file Word .docx.`);
      const doc = async n => z.file(n) ? new DOMParser().parseFromString(await z.file(n).async('string'), 'application/xml') : null, X = await doc('word/document.xml'), SX = await doc('word/styles.xml'), TX = await doc((Object.keys(z.files).find(n => /^word\/theme\/theme\d*\.xml$/.test(n))) || 'x');
      const c1 = (e, n) => { if (e) for (const c of e.children) if (c.localName === n) return c; return null; }, gv = (e, n) => e ? e.getAttributeNS(WN, n || 'val') : null, on = e => !!e && !/^(0|false|off)$/.test(gv(e) || '1'), ST = {}; let md = '', DR = null, DP = null;
      if (SX) { const dd = c1(SX.documentElement, 'docDefaults'); DR = c1(c1(dd, 'rPrDefault'), 'rPr'); DP = c1(c1(dd, 'pPrDefault'), 'pPr'); for (const s of SX.documentElement.children) if (s.localName === 'style') { const id = gv(s, 'styleId'); ST[id] = { ten: (gv(c1(s, 'name')) || '').toLowerCase(), cha: gv(c1(s, 'basedOn')), p: c1(s, 'pPr'), r: c1(s, 'rPr') }; if (gv(s, 'type') === 'paragraph' && /^(1|true)$/.test(gv(s, 'default') || '')) md = id; } }
      const chuoi = {}, ch = id => { if (chuoi[id]) return chuoi[id]; const L = []; let i = id, n = 0; while (i && ST[i] && n++ < 12) { L.push(ST[i]); i = ST[i].cha; } return chuoi[id] = L; }, chu0 = {}; if (TX) ['major', 'minor'].forEach(k => { const e = TX.getElementsByTagName(`a:${k}Font`)[0], l = e && e.getElementsByTagName('a:latin')[0]; if (l) chu0[k] = l.getAttribute('typeface'); });
      const phong = r => { const e = c1(r, 'rFonts'); if (!e) return null; const t = gv(e, 'asciiTheme') || gv(e, 'hAnsiTheme'); return t ? chu0[/^major/.test(t) ? 'major' : 'minor'] || null : gv(e, 'ascii') || gv(e, 'hAnsi'); }, coR = r => { const v = gv(c1(r, 'sz')); return v ? +v / 2 : null; }, tim = (L, f) => { for (const x of L) { const v = x && f(x); if (v != null) return v; } return null; };
      const M = { ten: f.name, z, X, B: [], S: [], toc: false, soTrang: false, sua: 0, gc: 0 }, NL = 1 / 360000, TW = 1 / 567;
      function dP(p, tb, muc) {
        const pr = c1(p, 'pPr'), id = gv(c1(pr, 'pStyle')) || md, C = ch(id), Pp = [pr, ...C.map(s => s.p), DP], ten = (C[0] || {}).ten || '', Rp = [...C.map(s => s.r), DR], B = { k: 'p', el: p, t: '', kieu: ten, ol: -1, tb, phong: [], co: [], hinh: false }; let nd = 0, d = 0;
        const o = tim(Pp, x => gv(c1(x, 'outlineLvl'))), h = C.map(s => /^heading (\d)$/.exec(s.ten)).find(Boolean); B.ol = o != null && +o < 9 ? +o : h ? h[1] - 1 : -1; B.toc = muc || /^(toc \d|table of figures|index \d)/.test(ten); B.cap = /^caption|chú thích/.test(ten);
        B.al = tim(Pp, x => gv(c1(x, 'jc'))) || 'left'; const sp = tim(Pp, x => { const s = c1(x, 'spacing'); return s && gv(s, 'line') ? s : null; }); B.gian = !sp ? '1' : /exact|atLeast/i.test(gv(sp, 'lineRule') || '') ? '=' + +gv(sp, 'line') / 20 : String(Math.round(+gv(sp, 'line') / 2.4) / 100); B.ds = !!tim(Pp, x => { const n = c1(x, 'numPr'); return n && gv(c1(n, 'numId')) !== '0' ? n : null; });
        const di = n => { for (const c of n.children) { const t = c.localName; if (t === 'r') {
          const r = c1(c, 'rPr'), rs = gv(c1(r, 'rStyle')), Rr = [r, ...(rs ? ch(rs).map(s => s.r) : []), ...Rp]; let s = ''; for (const e of c.children) { const q = e.localName; if (q === 't') s += e.textContent; else if (q === 'tab') s += '\t'; else if (q === 'br' || q === 'cr') s += gv(e, 'type') === 'page' ? '' : '\n'; else if (q === 'noBreakHyphen') s += '-'; else if (q === 'instrText') { if (/\bTOC\b/.test(e.textContent)) M.toc = true; if (/\bSEQ\b/.test(e.textContent)) B.seq = true; } else if (/^(drawing|pict|object|AlternateContent)$/.test(q)) hinh(e, B); }
          if (s) { B.t += s; const n0 = s.replace(/\s/g, '').length; if (n0) { const ph = tim(Rr, phong) || 'Times New Roman', cr = tim(Rr, coR) || 10; B.phong.push([ph, n0]); B.co.push([cr, n0]); nd += n0; if (on(tim(Rr, x => c1(x, 'b')))) d += n0; const hl = c1(r, 'highlight'); if (hl && gv(hl) !== 'none') B.to = true; } } }
        else if (t === 'fldSimple') { const q = gv(c, 'instr') || ''; if (/\bTOC\b/.test(q)) M.toc = true; if (/\bSEQ\b/.test(q)) B.seq = true; di(c); } else if (t === 'ins' || t === 'moveTo') { M.sua++; di(c); } else if (t === 'del' || t === 'moveFrom') M.sua++; else if (/^(hyperlink|smartTag|sdt|sdtContent|dir|bdo)$/.test(t)) di(c); else if (/^oMath/.test(t)) B.ct = true; } };
        di(p); const gop = L => { const D = new Map(); L.forEach(([k, n]) => D.set(k, (D.get(k) || 0) + n)); return [...D]; }; B.phong = gop(B.phong); B.co = gop(B.co); B.dam = nd > 0 && d / nd > .7; if (/^toc \d/.test(ten)) M.toc = M.toc || !!p.getElementsByTagNameNS(WN, 'hyperlink').length; const sc = c1(pr, 'sectPr'); M.B.push(B); if (sc) sect(sc); return B;
      }
      function hinh(e, B) { let w = 0, h = 0; for (const x of e.getElementsByTagName('*')) { if (x.localName === 'extent') { w = Math.max(w, +x.getAttribute('cx') * NL); h = Math.max(h, +x.getAttribute('cy') * NL); } if (x.localName === 'shape') { const s = x.getAttribute('style') || '', q = k => { const m = new RegExp('(?:^|;)' + k + ':([\\d.]+)(pt|in|cm|px)?').exec(s); return m ? m[1] * ({ in: 2.54, cm: 1, px: .0265 }[m[2]] || .0353) : 0; }; w = Math.max(w, q('width')); h = Math.max(h, q('height')); } } if (w > 2.5 && h > 1.5) B.hinh = true; }
      function sect(s) { const g = c1(s, 'pgSz'), m = c1(s, 'pgMar'); if (g && m) M.S.push({ w: gv(g, 'w') * TW, h: gv(g, 'h') * TW, l: gv(m, 'left') * TW + (+gv(m, 'gutter') || 0) * TW, r: gv(m, 'right') * TW, t: gv(m, 'top') * TW, b: gv(m, 'bottom') * TW }); }
      const di = (n, tb, muc) => { for (const c of n.children) { const t = c.localName; if (t === 'p') dP(c, tb, muc); else if (t === 'tbl') { const T = { k: 't', t: '', el: c, dong: 0, cot: 0, tb, vien: false, ol: -1 }, st = ch(gv(c1(c1(c, 'tblPr'), 'tblStyle'))), bd = c1(c1(c, 'tblPr'), 'tblBorders'); T.vien = [...c.getElementsByTagNameNS(WN, 'tcBorders')].some(b => [...b.children].some(v => !/^(nil|none)$/.test(gv(v) || 'none'))) || !!bd && [...bd.children].some(v => !/^(nil|none)$/.test(gv(v) || 'none')) || (!bd && st.some(s => /grid|lưới|list|table \d/.test(s.ten))); M.B.push(T); const i0 = M.B.length; for (const r of c.children) if (r.localName === 'tr') { T.dong++; let k = 0; for (const o of r.children) if (o.localName === 'tc') { k++; di(o, true, muc); } else if (o.localName === 'sdt') di(o, true, muc); T.cot = Math.max(T.cot, k); } T.hinhB = M.B.slice(i0).some(b => b.hinh); } else if (t === 'sdt') { const g = c.getElementsByTagNameNS(WN, 'docPartGallery')[0], ml = !!g && /table of contents/i.test(gv(g) || ''); if (ml) M.toc = true; di(c, tb, muc || ml); } else if (/^(sdtContent|ins|customXml|smartTag)$/.test(t)) di(c, tb, muc); else if (t === 'sectPr') sect(c); } };
      di(c1(X.documentElement, 'body'), false, false); if (!M.S.length) M.S.push({ w: 21, h: 29.7, l: 2.54, r: 2.54, t: 2.54, b: 2.54 });
      for (const n of Object.keys(z.files)) if (/^word\/(header|footer)\d*\.xml$/.test(n) && /instr(Text)?[^<]*(>|")[^<"]*\bPAGE\b/.test(await z.file(n).async('string'))) M.soTrang = true; const cm = z.file('word/comments.xml'); if (cm) M.gc = ((await cm.async('string')).match(/<w:comment /g) || []).length; return M;
    }
    // Ghi chú của Word đặt đúng đoạn có lỗi, để người viết mở file là thấy.
    async function ghiChu(M, K) {
      const z = new root.JSZip(); for (const n of Object.keys(M.z.files)) if (!M.z.files[n].dir) z.file(n, await M.z.file(n).async('uint8array')); const X = M.X.cloneNode(true), goc0 = [...M.X.getElementsByTagNameNS(WN, 'p')], P2 = [...X.getElementsByTagNameNS(WN, 'p')], vt = new Map(goc0.map((p, i) => [p, P2[i]])), xe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
      let cu = z.file('word/comments.xml') ? await z.file('word/comments.xml').async('string') : ''; let id = Math.max(-1, ...[...cu.matchAll(/w:id="(\d+)"/g)].map(m => +m[1])) + 1; const ng = new Date().toISOString().replace(/\.\d+/, ''), CM = [], el = t => X.createElementNS(WN, 'w:' + t), at = (e, k, v) => { e.setAttributeNS(WN, 'w:' + k, v); return e; }, dau = M.B.find(b => b.k === 'p' && b.t.trim());
      const D = new Map(); K.L.filter(x => x.loai !== 'dat').forEach(x => { const c = x.cho.length ? x.cho.slice(0, 25).map(q => { let j = q.i; while (j > 0 && M.B[j].k !== 'p') j--; return M.B[j]; }) : [dau]; c.forEach(b => { if (!b || !b.el) return; const L = D.get(b.el) || []; if (!L.some(t => t.startsWith(x.ten))) L.push(x.ten + '. ' + x.sua); D.set(b.el, L); }); });
      D.forEach((L, p0) => { const p = vt.get(p0); if (!p) return; const n = id++; CM.push(`<w:comment w:id="${n}" w:author="Soi lỗi đồ án" w:date="${ng}" w:initials="SL">${L.map(t => `<w:p><w:r><w:t xml:space="preserve">${xe(t)}</w:t></w:r></w:p>`).join('')}</w:comment>`); const pr = [...p.children].find(c => c.localName === 'pPr'), a = at(el('commentRangeStart'), 'id', n), b = at(el('commentRangeEnd'), 'id', n), r = el('r'); r.appendChild(at(el('commentReference'), 'id', n)); p.insertBefore(a, pr ? pr.nextSibling : p.firstChild); p.appendChild(b); p.appendChild(r); });
      z.file('word/comments.xml', cu ? cu.replace(/<\/w:comments>\s*$/, CM.join('') + '</w:comments>') : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:comments xmlns:w="${WN}">${CM.join('')}</w:comments>`);
      if (!cu) { let c = await z.file('[Content_Types].xml').async('string'); if (!/comments\+xml/.test(c)) z.file('[Content_Types].xml', c.replace(/<\/Types>\s*$/, '<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/></Types>')); const rn = 'word/_rels/document.xml.rels', R0 = z.file(rn) ? await z.file(rn).async('string') : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>', R = R0.replace(/<Relationships([^>]*)\/>/, '<Relationships$1></Relationships>'); z.file(rn, R.replace(/<\/Relationships>\s*$/, '<Relationship Id="rIdSoiLoi" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/></Relationships>')); }
      const s = new XMLSerializer().serializeToString(X); z.file('word/document.xml', /^<\?xml/.test(s) ? s : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + s); return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: DX });
    }
    // Đồ án mẫu cố ý có lỗi, để người dùng xem thử công cụ. Mọi tên và số liệu là đặt ra.
    async function fileMau() {
      await A.loadLib('JSZip'); const z = new root.JSZip(), x = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), k = cv(480, 240), g = k.getContext('2d'); g.fillStyle = '#eef3fa'; g.fillRect(0, 0, 480, 240); g.strokeStyle = '#1d5bb8'; g.lineWidth = 4; g.strokeRect(20, 80, 120, 80); g.strokeRect(180, 80, 120, 80); g.strokeRect(340, 80, 120, 80); g.beginPath(); g.moveTo(140, 120); g.lineTo(180, 120); g.moveTo(300, 120); g.lineTo(340, 120); g.stroke(); const anh = new Uint8Array(await (await blob(k, 'image/png')).arrayBuffer());
      const p = (t, s, o) => { o = o || {}; return `<w:p><w:pPr>${s ? `<w:pStyle w:val="${s}"/>` : ''}${o.gian ? `<w:spacing w:line="${o.gian}" w:lineRule="auto"/>` : ''}${o.al ? `<w:jc w:val="${o.al}"/>` : ''}</w:pPr>${t ? `<w:r><w:rPr>${o.phong ? `<w:rFonts w:ascii="${o.phong}" w:hAnsi="${o.phong}"/>` : ''}${o.dam ? '<w:b/>' : ''}${o.co ? `<w:sz w:val="${o.co * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>` : ''}</w:p>`; }, hinhX = `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="3600000" cy="1800000"/><wp:docPr id="N" name="Hinh N"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="N" name="h.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId3" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="3600000" cy="1800000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`; let nh = 0; const h = () => hinhX.replace(/"N"/g, `"${++nh}"`).replace('Hinh N', 'Hinh ' + nh);
      const bang = R => { const v = 'top left bottom right insideH insideV'.split(' ').map(q => `<w:${q} w:val="single" w:sz="4" w:color="000000"/>`).join(''); return `<w:tbl><w:tblPr><w:tblW w:w="8600" w:type="dxa"/><w:tblBorders>${v}</w:tblBorders></w:tblPr><w:tblGrid>${R[0].map(() => `<w:gridCol w:w="${Math.round(8600 / R[0].length)}"/>`).join('')}</w:tblGrid>${R.map(r => `<w:tr>${r.map(c => `<w:tc><w:tcPr><w:tcW w:w="${Math.round(8600 / r.length)}" w:type="dxa"/></w:tcPr>${p(c)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`; };
      const T = [p('TRƯỜNG ĐẠI HỌC MINH HỌA', '', { al: 'center', dam: 1 }), p('ĐỒ ÁN TỐT NGHIỆP', '', { al: 'center', dam: 1, co: 20 }), p('THIẾT KẾ HỆ THỐNG GIÁM SÁT NHIỆT ĐỘ, ĐỘ ẨM CHO NHÀ KÍNH TRỒNG RAU', '', { al: 'center', dam: 1, co: 16 }), p('Sinh viên thực hiện: Nguyễn Văn An', '', { al: 'center' }), p('MỤC LỤC', '', { al: 'center', dam: 1 }), p('Chương 1. Tổng quan ........ 3'), p('Chương 2. Thiết kế hệ thống ........ 9'),
        p('MỞ ĐẦU', 'Heading1'), p('Nhà kính trồng rau cần giữ nhiệt độ và độ ẩm trong khoảng hẹp. Việc đo bằng tay mỗi ngày hai lần không phát hiện kịp lúc nhiệt độ tăng nhanh vào buổi trưa, nên cây dễ bị héo và giảm năng suất.', 'BodyText'), p('Đồ án thiết kế một hệ thống Internet vạn vật (IoT) đo liên tục và gửi cảnh báo về điện thoại. Kết quả mong muốn là sai số nhiệt độ dưới 0,5 độ và thời gian báo dưới 10 giây [1].', 'BodyText'),
        p('CHƯƠNG 1. TỔNG QUAN', 'Heading1'), p('1.1. Nhu cầu giám sát nhà kính', 'Heading2'), p('Các hệ thống hiện có trên thị trường thường dùng mạng Wi-Fi và máy chủ riêng, chi phí lắp đặt cao so với nhà kính quy mô nhỏ. Bảng dưới đây so sánh ba giải pháp đang được dùng [2].', 'BodyText'), bang([['Giải pháp', 'Chi phí', 'Khoảng cách'], ['Wi-Fi', 'Trung bình', '50 m'], ['LoRa', 'Thấp', '2 km'], ['4G', 'Cao', 'Theo vùng phủ']]), p('Từ bảng so sánh, đồ án chọn giao thức MQTT để truyền dữ liệu vì gói tin nhỏ và chịu được mạng chập chờn. Dữ liệu được lưu vào CSDL rồi hiển thị trên trang web theo thời gian thực.', 'BodyText'), p('1.1.1. Yêu cầu của người trồng', 'Heading3'), p('Người trồng cần biết nhiệt độ, độ ẩm hiện tại , xem lại số liệu bảy ngày gần nhất và nhận cảnh báo khi vượt ngưỡng. Giao diện phải xem được trên điện thoại,không cần cài thêm ứng dụng.', 'BodyText'), p('1.3. Phạm vi của đồ án', 'Heading2'), p('Đồ án thử nghiệm trên một nhà kính diện tích 100 mét vuông trong thời gian bốn tuần, dùng ba nút cảm biến và một bộ thu trung tâm. Phần điều khiển bơm tưới không nằm trong phạm vi nghiên cứu.', 'BodyText', { phong: 'Arial' }), ...Array(6).fill(p('')),
        p('CHƯƠNG 2. THIẾT KẾ HỆ THỐNG', '', { dam: 1, al: 'center', co: 14 }), p('2.1. Sơ đồ khối', 'Heading2'), p('Hệ thống gồm ba khối: cảm biến, bộ xử lý và hiển thị. Hình 2.1 cho thấy đường đi của dữ liệu từ cảm biến tới điện thoại của người dùng, mỗi mười giây cập nhật một lần.', 'BodyText'), h(), p('Hình 2.1. Sơ đồ khối của hệ thống', 'Caption', { al: 'center' }), p('Khối xử lý dùng bộ vi điều khiển (MCU) có sẵn Wi-Fi, đọc cảm biến qua chuẩn I2C rồi đóng gói dữ liệu. Error! Reference source not found. trình bày sơ đồ nguyên lý đầy đủ của khối này.', 'BodyText'), h(), p('Mạch được cấp nguồn 5 V từ bộ đổi nguồn, có tụ lọc và cầu chì bảo vệ. Công suất tiêu thụ đo được khi truyền dữ liệu là 0,8 W, khi nghỉ là 0,1 W, phù hợp để chạy bằng pin dự phòng khi mất điện.', 'BodyText', { gian: 240 }), p('3.2. Phần mềm', 'Heading2'), p('Phần mềm trên MCU được viết theo ba bước: đọc cảm biến, kiểm tra ngưỡng, gửi dữ liệu. [Thêm lưu đồ thuật toán ở đây] Trang web hiển thị biểu đồ và lịch sử cảnh báo, xem Hình 2.5.', 'BodyText'),
        p('CHƯƠNG 3. KẾT QUẢ THỬ NGHIỆM', 'Heading1'), p('3.1. Sai số đo', 'Heading2'), p('Nhóm so sánh số đo của hệ thống với nhiệt kế chuẩn tại năm mức nhiệt độ, mỗi mức đo mười lần. Kết quả nêu ở Bảng 3.1 cho thấy sai số lớn nhất là 0,4 độ, đạt yêu cầu đã đặt ra ở phần mở đầu.', 'BodyText'), p('Bảng 3.1. Sai số nhiệt độ tại năm mức đo', 'Caption', { al: 'center' }), bang([['Nhiệt độ chuẩn', 'Hệ thống đo', 'Sai số'], ['20,0', '20,2', '0,2'], ['30,0', '30,4', '0,4']]), p('Bảng 3.2. Thời gian gửi cảnh báo', 'Caption', { al: 'center' }), bang([['Lần', 'Thời gian (giây)'], ['1', '6,2'], ['2', '7,1']]),
        p('KẾT LUẬN', 'Heading1'), p('Đồ án đã thiết kế và chạy thử hệ thống giám sát nhiệt độ, độ ẩm  cho nhà kính với sai số dưới 0,5 độ. Hướng phát triển là thêm phần điều khiển bơm tưới và dự báo nhiệt độ bằng AI [5].', 'BodyText'), p('TÀI LIỆU THAM KHẢO', 'Heading1'), p('[1] Trần Thị Bích, Giáo trình cảm biến, Nhà xuất bản Minh Họa, 2024.'), p('[2] Lê Hoàng Cường, “So sánh công nghệ truyền dữ liệu cho nông nghiệp”, Tạp chí Minh Họa, số 3, 2025.'), p('[3] Phạm Thị Dung, Kỹ thuật trồng rau trong nhà kính, Nhà xuất bản Minh Họa.')].join('');
      const st = (id, n, r, pp, b) => `<w:style w:type="paragraph"${id === 'Normal' ? ' w:default="1"' : ''} w:styleId="${id}"><w:name w:val="${n}"/>${b ? `<w:basedOn w:val="${b}"/>` : ''}<w:pPr>${pp || ''}</w:pPr><w:rPr>${r || ''}</w:rPr></w:style>`, TNR = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>';
      z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
      z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'); z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/h.png"/></Relationships>'); z.file('word/media/h.png', anh);
      z.file('word/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="${WN}"><w:docDefaults><w:rPrDefault><w:rPr>${TNR}<w:sz w:val="26"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults>${st('Normal', 'Normal')}${st('BodyText', 'Body Text', '', '<w:spacing w:after="120" w:line="360" w:lineRule="auto"/><w:ind w:firstLine="567"/><w:jc w:val="both"/>', 'Normal')}${[1, 2, 3].map(n => st('Heading' + n, 'heading ' + n, `<w:b/><w:sz w:val="${[30, 28, 26][n - 1]}"/>`, `<w:keepNext/><w:spacing w:before="240" w:after="120"/>${n === 1 ? '<w:jc w:val="center"/>' : ''}<w:outlineLvl w:val="${n - 1}"/>`, 'Normal')).join('')}${st('Caption', 'caption', '<w:i/>', '<w:spacing w:after="160"/>', 'Normal')}</w:styles>`);
      z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${WN}"><w:body>${T}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1134" w:bottom="1418" w:left="1985" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`); const b = await z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: DX }); return new File([b], 'Đồ án mẫu có lỗi.docx', { type: DX });
    }

    /* ---------- 36. Soi lỗi trình bày ---------- */
    const MUC = ['Trang giấy', 'Chữ và đoạn', 'Chương mục', 'Hình và bảng', 'Trích dẫn', 'Còn sót lại'], NHANL = { loi: 'Cần sửa', xem: 'Nên xem', dat: 'Đạt' };
    function soiLoi(r) {
      const st = Object.assign({ l: '', r: '', t: '', b: '', phong: '', co: '', gian: '' }, A.store.get('soiloi') || {}); let M = null, K = null, loc = '', lan = 0, hen;
      r.innerHTML = `${oFile('sl-f', 'Chọn file đồ án', 'File Word .docx. Nên chọn bản đầy đủ từ bìa đến phụ lục.', '.docx,.doc')}<div class="kyb"><button type="button" class="btn sm" id="sl-mau">Xem thử với đồ án mẫu có lỗi</button></div>${baoMat}<details class="nhomo"><summary><b>Quy định của trường bạn</b><small>Bỏ trống thì chỉ kiểm tra xem cả bài có thống nhất không</small></summary><div class="two">${o1('sl-l', 'l', 'Lề trái (cm)', st.l, '', ' inputmode="decimal" placeholder="3,5"')}${o1('sl-r', 'r', 'Lề phải (cm)', st.r, '', ' inputmode="decimal" placeholder="2"')}${o1('sl-t', 't', 'Lề trên (cm)', st.t, '', ' inputmode="decimal" placeholder="2,5"')}${o1('sl-b', 'b', 'Lề dưới (cm)', st.b, '', ' inputmode="decimal" placeholder="2,5"')}${o1('sl-c', 'co', 'Cỡ chữ', st.co, '', ' inputmode="decimal" placeholder="13"')}${o1('sl-g', 'gian', 'Giãn dòng', st.gian, '', ' inputmode="decimal" placeholder="1,5"')}<label for="sl-p" class="ca">Phông<input id="sl-p" data-k="phong" type="text" value="${E(st.phong)}" autocomplete="off" placeholder="Times New Roman"></label></div></details><p class="msg" id="sl-m0" role="status" aria-live="polite"></p><div id="sl-kq" class="cot" hidden></div>
      <div class="dock df" id="sl-d" hidden><button type="button" class="btn pri" id="sl-gc">Tải file có ghi chú tại chỗ <span class="ext">.docx</span></button><button type="button" class="btn" id="sl-ch">Chép danh sách lỗi</button><p class="msg" id="sl-m" role="status" aria-live="polite"></p></div>
      <p class="note"><b>Công cụ soi được gì</b>Phần trình bày đếm được: lề, phông, giãn dòng, tiêu đề, tên hình bảng, trích dẫn, chỗ bỏ sót. Nội dung đúng hay sai thì bạn và giảng viên hướng dẫn đọc. Mỗi trường có quy định riêng, khi khác nhau thì theo quy định của trường.</p>`;
      const M0 = bao(r, '#sl-m0'), MM = bao(r, '#sl-m'), X = $(r, '#sl-kq'), luu = () => A.store.set('soiloi', st), Q = () => { const q = { phong: st.phong.trim() }; ['l', 'r', 't', 'b', 'co', 'gian'].forEach(k => { q[k] = soVn(st[k]); }); return q; };
      function ve() {
        X.hidden = $(r, '#sl-d').hidden = !M; if (!M) return; K = soi(M, Q()); const hien = K.L.filter(x => loc ? x.loai === loc : x.loai !== 'dat');
        X.innerHTML = `<div class="omuc">${[['loi', K.loi, 'lỗi cần sửa'], ['xem', K.xem, 'chỗ nên xem'], ['dat', K.dat, 'mục đã đạt']].map(([k, n, t]) => `<button type="button" data-loc="${k}" aria-pressed="${loc === k}"><b>${n}</b>${t}</button>`).join('')}</div><p class="msg">“${E(M.ten)}”: khoảng ${K.tu.toLocaleString('de-DE')} tiếng phần nội dung, ${K.hinh} tên hình, ${K.bang} tên bảng.${K.V.co ? '' : ' Không tìm thấy phần Mở đầu hay Chương 1, nên đã soi cả file.'}</p>${hien.length ? MUC.map(m => { const L = hien.filter(x => x.muc === m); return L.length ? `<h3>${m}</h3><div class="sll">${L.map(the).join('')}</div>` : ''; }).join('') : `<p class="kqd"><b>${loc ? 'Không có mục nào.' : 'Không thấy lỗi trình bày nào.'}</b></p>`}`;
      }
      const the = x => `<section class="slt ${x.loai}"><p><span class="nhl">${NHANL[x.loai]}</span><b>${E(x.ten)}</b></p>${x.sua ? `<p class="sua">${E(x.sua)}</p>` : ''}${x.y ? `<p class="msg">${E(x.y)}</p>` : ''}${x.cho.length ? `<details><summary>Xem ${x.cho.length} chỗ</summary><ol>${x.cho.slice(0, 40).map(c => `<li>${E(c.t)}</li>`).join('')}</ol>${x.cho.length > 40 ? `<p class="msg">Còn ${x.cho.length - 40} chỗ nữa.</p>` : ''}</details>` : ''}</section>`;
      async function mo(f) { const l = ++lan; M0('Đang đọc file…'); await nghi(); try { const m = await docWord(f); if (l !== lan || !r.isConnected) return; if (!m.B.some(b => b.t.trim())) ngat('File không có chữ nào.'); M = m; loc = ''; M0(''); ve(); X.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { if (l === lan) M0(loiChung(e, `Không đọc được “${f.name}”.`), true); } }
      ganFile(r, fs => mo(fs[0])); $(r, '#sl-f').multiple = false; $(r, '#sl-mau').addEventListener('click', async () => { try { mo(await fileMau()); } catch (e) { M0(loiChung(e, 'Chưa tạo được file mẫu.'), true); } });
      r.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; st[k] = e.target.value; luu(); clearTimeout(hen); hen = setTimeout(ve, 300); }); X.addEventListener('click', e => { const b = e.target.closest('[data-loc]'); if (!b) return; loc = loc === b.dataset.loc ? '' : b.dataset.loc; ve(); const n = $(X, `[data-loc="${b.dataset.loc}"]`); if (n) n.focus({ preventScroll: true }); });
      $(r, '#sl-gc').addEventListener('click', e => chay(e.currentTarget, MM, async () => A.luu(await ghiChu(M, K), goc(M.ten) + ' - ghi chú lỗi.docx')));
      $(r, '#sl-ch').addEventListener('click', () => A.copyText(`Soi lỗi trình bày: ${M.ten}\n${K.loi} lỗi cần sửa, ${K.xem} chỗ nên xem\n\n` + MUC.map(m => { const L = K.L.filter(x => x.muc === m && x.loai !== 'dat'); return L.length ? m.toUpperCase() + '\n' + L.map(x => `- ${x.ten}. ${x.sua}${x.cho.length ? '\n' + x.cho.slice(0, 5).map(c => '    ' + c.t).join('\n') : ''}`).join('\n') : ''; }).filter(Boolean).join('\n\n'), 'Đã chép danh sách lỗi.')); return () => { lan++; clearTimeout(hen); };
    }

    /* ---------- 37. Danh mục từ viết tắt ---------- */
    function vtTat(r) {
      const st = Object.assign({ cot: '3', mot: false }, A.store.get('viettat') || {}); let L = [], ten = '', lan = 0, hen; const VD = 'Hệ thống dùng Internet vạn vật (IoT) để theo dõi phòng máy. Các nút IoT gửi dữ liệu qua MQTT về máy chủ, sau đó lưu vào cơ sở dữ liệu (CSDL).\nGiao thức MQTT (Message Queuing Telemetry Transport) phù hợp với thiết bị nhỏ. Người dùng xem CSDL qua API của trang web.\nChất lượng dịch vụ được đánh giá theo mô hình SERVQUAL với năm nhóm tiêu chí. Doanh nghiệp nhỏ và vừa (DNNVV) là nhóm khách hàng chính, DNNVV chiếm 70% số phiếu.';
      r.innerHTML = `<div class="cnh"><div class="cot">${oFile('vt-f', 'Chọn file đồ án', 'File Word .docx.', '.docx,.doc')}</div><div class="cot"><label for="vt-t">Hoặc dán nội dung vào đây<textarea id="vt-t" class="vtt" spellcheck="false" autocomplete="off"></textarea></label><div class="kyb"><button type="button" class="btn sm" id="vt-mau">Dùng đoạn mẫu</button></div></div></div>${baoMat}<p class="msg" id="vt-m0" role="status" aria-live="polite"></p><div id="vt-kq" class="cot" hidden></div>
      <div class="dock df" id="vt-d" hidden><button type="button" class="btn pri" id="vt-tai">Tải danh mục <span class="ext">.docx</span></button><button type="button" class="btn" id="vt-ch">Chép bảng</button><p class="msg" id="vt-m" role="status" aria-live="polite"></p></div>
      <p class="note"><b>Quy tắc hay gặp</b>Lần đầu nhắc tới thì viết đầy đủ rồi mở ngoặc ghi chữ viết tắt, từ đó về sau dùng chữ viết tắt. Chỉ viết tắt từ dùng nhiều lần. Danh mục xếp theo thứ tự ABC, đặt ở phần đầu đồ án.</p>`;
      const M0 = bao(r, '#vt-m0'), MM = bao(r, '#vt-m'), X = $(r, '#vt-kq'), chon = () => L.filter(x => x.co);
      function nhan(P, t) { ten = t; L = vietTat(P).map(x => Object.assign(x, { co: x.n > 0 && !(st.mot && x.n < 2) })); if (!L.length) { X.hidden = $(r, '#vt-d').hidden = true; return M0(P.some(p => p.t.trim()) ? 'Không thấy từ viết tắt nào.' : ''); } M0(''); ve(); }
      function ve() {
        X.hidden = false; const thieu = chon().filter(x => !x.en && !x.vi).length, chua = L.filter(x => x.g.some(g => /^(Chưa|Dùng trước)/.test(g))).length;
        X.innerHTML = `<p class="kqd"><b>${L.length} từ viết tắt.</b> ${[thieu ? `${thieu} từ cần bạn điền nghĩa` : '', chua ? `${chua} từ chưa giải nghĩa đúng chỗ trong bài` : ''].filter(Boolean).join(', ')}${thieu || chua ? '.' : ''}</p><div class="chk">${chk('vt-mot', 'Bỏ từ chỉ dùng một lần', st.mot)}</div>${sel('vt-c', 'Kiểu bảng', [['3', 'Ba cột: viết tắt, tiếng Anh, tiếng Việt'], ['2', 'Hai cột: viết tắt, nghĩa đầy đủ']], st.cot)}<div class="vtb">${L.map((x, i) => `<div class="vtr${x.co ? '' : ' mo'}"><label class="vtc"><input type="checkbox" data-c="${i}"${x.co ? ' checked' : ''} aria-label="Đưa ${E(x.v)} vào danh mục"><b>${E(x.v)}</b><small>${x.n ? x.n + ' lần' : 'không dùng'}</small></label><div class="vtn"><input type="text" data-i="${i}" data-f="en" value="${E(x.en)}" placeholder="Tiếng Anh, nếu có" aria-label="${E(x.v)}, tiếng Anh" autocomplete="off"><input type="text" data-i="${i}" data-f="vi" value="${E(x.vi)}" placeholder="Tiếng Việt" aria-label="${E(x.v)}, tiếng Việt" autocomplete="off"></div>${x.g.length || x.tuDien || x.doan ? `<p class="msg">${[...x.g, x.tuDien ? 'Nghĩa lấy từ từ điển có sẵn, hãy xem có đúng ý bài không' : x.doan ? 'Nghĩa đoán từ câu trong bài, nên xem lại' : ''].filter(Boolean).map(E).join('. ')}.${x.t ? ` <i>…${E(x.t)}…</i>` : ''}</p>` : ''}</div>`).join('')}</div>`; $(r, '#vt-d').hidden = !chon().length;
      }
      const bang = () => { const ba = st.cot === '3'; return [ba ? ['Viết tắt', 'Tiếng Anh', 'Tiếng Việt'] : ['Viết tắt', 'Nghĩa đầy đủ'], chon().map(x => ba ? [x.v, x.en, x.vi] : [x.v, x.vi && x.en ? `${x.vi} (${x.en})` : x.vi || x.en])]; };
      async function mo(f) { const l = ++lan; M0('Đang đọc file…'); await nghi(); try { const m = await docWord(f); if (l !== lan || !r.isConnected) return; const V = phanDoan(m.B); $(r, '#vt-t').value = ''; nhan(m.B.filter(b => b.k === 'p').map((b, i) => ({ t: b.t, tb: b.tb, toc: b.toc, dam: b.dam || b.ol >= 0, tl: V.tl >= 0 && m.B.indexOf(b) > V.tl && !(V.pl > 0 && m.B.indexOf(b) >= V.pl) })), f.name); if (L.length) X.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { if (l === lan) M0(loiChung(e, `Không đọc được “${f.name}”.`), true); } }
      ganFile(r, fs => mo(fs[0])); $(r, '#vt-f').multiple = false; const ta = $(r, '#vt-t'), docTa = () => { lan++; nhan(ta.value.split('\n').map(t => ({ t })), ''); }; ta.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(docTa, 350); }); $(r, '#vt-mau').addEventListener('click', () => { ta.value = VD; docTa(); });
      X.addEventListener('input', e => { const t = e.target; if (t.dataset.f) { L[t.dataset.i][t.dataset.f] = t.value; L[t.dataset.i].tuDien = false; } }); X.addEventListener('change', e => { const t = e.target; if (t.dataset.c) { L[t.dataset.c].co = t.checked; t.closest('.vtr').classList.toggle('mo', !t.checked); $(r, '#vt-d').hidden = !chon().length; } else if (t.id === 'vt-mot') { st.mot = t.checked; L.forEach(x => { x.co = x.n > 0 && !(st.mot && x.n < 2); }); A.store.set('viettat', st); ve(); } else if (t.id === 'vt-c') { st.cot = t.value; A.store.set('viettat', st); } });
      $(r, '#vt-ch').addEventListener('click', () => { const [c, d] = bang(); A.copyText([c, ...d].map(x => x.join('\t')).join('\n'), 'Đã chép. Dán vào Word rồi chọn Insert, Table, Convert Text to Table.'); });
      $(r, '#vt-tai').addEventListener('click', e => chay(e.currentTarget, MM, async () => { await A.loadLib('docx'); const D = root.docx, [c, d] = bang(), W = c.length === 3 ? [2000, 3600, 3600] : [1800, 7400], T = (t, b) => new D.Paragraph({ spacing: { before: 60, after: 60 }, children: [new D.TextRun({ text: t || ' ', bold: b })] }), R = (x, b) => new D.TableRow({ tableHeader: !!b, cantSplit: true, children: x.map((t, i) => new D.TableCell({ width: { size: W[i], type: 'dxa' }, margins: { left: 100, right: 100 }, shading: b ? { fill: 'EDEDED' } : undefined, children: [T(t, b || !i)] })) }); return A.luu(await D.Packer.toBlob(new D.Document({ styles: { default: { document: { run: { font: 'Times New Roman', size: 26 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1701, right: 1000 } } }, children: [new D.Paragraph({ alignment: 'center', spacing: { after: 240 }, children: [new D.TextRun({ text: 'DANH MỤC TỪ VIẾT TẮT', bold: true, size: 30 })] }), new D.Table({ width: { size: W.reduce((a, b) => a + b, 0), type: 'dxa' }, columnWidths: W, layout: 'fixed', rows: [R(c, true), ...d.map(x => R(x))] })] }] })), 'Danh mục từ viết tắt.docx'); })); void ten; return () => { lan++; clearTimeout(hen); };
    }

    /* ---------- 38. Dò đoạn trùng ---------- */
    const TMA = 'Nhà kính trồng rau cần giữ nhiệt độ và độ ẩm trong khoảng hẹp để cây phát triển đều. Việc đo bằng tay mỗi ngày hai lần không phát hiện kịp lúc nhiệt độ tăng nhanh vào buổi trưa.\n\nTheo Trần Thị Bích, “độ ẩm không khí thấp hơn sáu mươi phần trăm trong ba giờ liền làm lá non bị cháy mép” [1]. Vì vậy hệ thống phải cảnh báo sớm.\n\nĐồ án chọn giao thức truyền tin nhẹ vì gói tin nhỏ, tốn ít năng lượng và chịu được mạng chập chờn ở khu vực xa trung tâm. Phần tiếp theo trình bày sơ đồ khối và cách chọn linh kiện.', TMB = 'Giáo trình cảm biến, chương 4. Độ ẩm không khí thấp hơn sáu mươi phần trăm trong ba giờ liền làm lá non bị cháy mép. Người trồng nên phun sương khi trời nắng gắt.\n\nVới thiết bị đặt ngoài đồng, nên dùng giao thức truyền tin nhẹ vì gói tin nhỏ, tốn ít năng lượng và chịu được mạng chập chờn ở những khu vực xa trung tâm.';
    async function docChu(f) { if (/\.pdf$/i.test(f.name)) { const p = await moPdf(f), O = []; try { for (let i = 1; i <= p.n; i++) { const t = await (await p.doc.getPage(i)).getTextContent(); let s = '', y = null; t.items.forEach(q => { if (!('str' in q)) return; const h = q.transform[5]; if (y != null && Math.abs(h - y) > 2 && !/\s$/.test(s)) s += ' '; s += q.str; if (q.str.trim()) y = h; }); O.push(s); if (i % 20 === 0) await nghi(); } } finally { p.doc.destroy && p.doc.destroy(); } const s = O.join('\n'); if (s.replace(/\s/g, '').length < 40) ngat(`“${f.name}” là bản quét, không có chữ. Hãy dùng công cụ Lấy chữ từ ảnh trước.`); return s; } if (/\.txt$/i.test(f.name)) return f.text(); return (await docWord(f)).B.filter(b => b.k === 'p' && !b.toc).map(b => b.t).join('\n'); }
    function dT(r) {
      const st = Object.assign({ v: 'nguon', k: '8', boTL: true }, A.store.get('dotrung') || {}); let AA = null, D = [], LOP = [], K = null, cap = null, lan = 0; const DUOI = '.docx,.pdf,.txt,.doc';
      r.innerHTML = `${chonK('dr-v', 'Việc cần dò', [['nguon', 'Bài của tôi với tài liệu nguồn'], ['lop', 'Các bài trong lớp với nhau']], st.v)}<div data-n="nguon" class="cot"><div class="cnh"><div class="cot" id="dr-oa">${oFile('dr-a', 'Chọn bài cần dò', 'Một file Word, PDF hoặc .txt.', DUOI)}</div><div class="cot" id="dr-ob">${oFile('dr-b', 'Chọn các tài liệu nguồn', 'Giáo trình, bài báo, đồ án khóa trước. Chọn nhiều file được.', DUOI)}</div></div><div class="kyb"><button type="button" class="btn sm" id="dr-mau">Xem thử với hai đoạn mẫu</button></div></div><div data-n="lop" class="cot"><div id="dr-ol">${oFile('dr-l', 'Chọn bài của cả lớp', 'Từ 2 đến 60 file Word, PDF hoặc .txt.', DUOI)}</div></div>${baoMat}<div id="dr-ds" class="dsf"></div><div class="two">${sel('dr-k', 'Tính là trùng khi giống liền', [['6', '6 tiếng trở lên, bắt chặt'], ['8', '8 tiếng trở lên'], ['12', '12 tiếng trở lên, chỉ bắt đoạn dài']], st.k)}</div><div class="chk">${chk('dr-tl', 'Bỏ qua danh mục tài liệu tham khảo', st.boTL)}</div><p class="msg" id="dr-m0" role="status" aria-live="polite"></p><div id="dr-kq" class="cot"></div>
      <div class="dock df" id="dr-d" hidden><button type="button" class="btn pri" id="dr-tai">Tải kết quả <span class="ext">.xlsx</span></button><p class="msg" id="dr-m" role="status" aria-live="polite"></p></div>
      <p class="note"><b>Khác phần mềm trường dùng thế nào</b>Công cụ chỉ so với những file bạn đưa vào, không tra trên mạng hay kho đồ án của trường, nên con số ở đây không thay được kết quả kiểm tra chính thức. Ngưỡng bao nhiêu phần trăm là theo quy định của từng trường. Đoạn trùng có trích nguồn đúng cách không phải là lỗi.</p>`;
      const M0 = bao(r, '#dr-m0'), MM = bao(r, '#dr-m'), X = $(r, '#dr-kq'), luu = () => A.store.set('dotrung', st), pt = x => (x * 100).toFixed(x < .1 && x > 0 ? 1 : 0).replace('.', ',') + '%', o = () => ({ boTL: st.boTL }), chuan = d => baiMoi(d.ten, catBai(d.s, o()));
      const hang = (d, k, i, vai) => `<div class="fr1"><div><b>${E(d.ten)}</b><span>${vai}${d.n.toLocaleString('de-DE')} tiếng</span></div>${H.nut('x', 'Bỏ ' + d.ten, 'bo').replace('data-v', `data-k="${k}" data-i="${i}" data-v`)}</div>`;
      async function doc(fs) { const l = ++lan, R = [], loi = []; let i = 0; for (const f of fs) { M0(`Đang đọc file ${++i} trên ${fs.length}…`); await nghi(); try { const s = await docChu(f); if (l !== lan || !r.isConnected) return []; const n = tuCua(s).length; if (!n) ngat(`“${f.name}” không có chữ.`); R.push({ ten: f.name, s, n }); } catch (e) { loi.push(loiChung(e, `Không đọc được “${f.name}”.`)); } } M0(loi.join(' '), !!loi.length); return R; }
      const doanH = g => `<section class="drt"><p>${g.kep ? '<span class="nhl ok">Trong ngoặc kép</span>' : ''}${g.trich && !g.kep ? '<span class="nhl">Có trích nguồn, chưa để ngoặc kép</span>' : ''}${g.gan ? '<span class="nhl">Đổi vài chữ</span>' : ''}<small>${g.m} tiếng, giống “${E(g.ten)}”</small></p><p class="drc"><i>${E(g.tr[0].replace(/^\S*\s/, ''))}</i><mark>${E(g.chu)}</mark><i>${E(g.tr[1].replace(/\s\S*$/, ''))}</i></p>${g.gan ? `<p class="msg">Bản nguồn: ${E(g.nguon)}</p>` : ''}</section>`;
      function ketQua(A0, S) { const R = doTrung(A0, S, +st.k); R.G.forEach(g => { g.ten = S[g.n].ten; }); R.xep = R.G.slice().sort((a, b) => a.kep - b.kep || b.m - a.m); return R; }
      const oKq = (R, S) => `<div class="tiles drk"><div class="tile"><span>Phần trùng</span><b>${pt(R.tong ? R.trung / R.tong : 0)}</b></div><div class="tile"><span>Trừ phần trong ngoặc kép</span><b>${pt(R.tong ? (R.trung - R.kep) / R.tong : 0)}</b></div><div class="tile"><span>Số đoạn trùng</span><b>${R.G.length}</b></div></div>${S.length > 1 ? `<h3>Theo từng nguồn</h3>${bangX(['Nguồn', 'Số tiếng trùng', 'Tỷ lệ'], S.map((d, i) => [d.ten, R.theo[i], pt(R.tong ? R.theo[i] / R.tong : 0)]).sort((a, b) => b[1] - a[1]), 60)}` : ''}${R.G.length ? `<h3>Các đoạn trùng</h3><div class="sll">${R.xep.slice(0, 80).map(doanH).join('')}</div>${R.xep.length > 80 ? '<p class="msg">Đang hiện 80 đoạn dài nhất. File tải về có đủ.</p>' : ''}` : '<p class="kqd"><b>Không thấy đoạn nào trùng</b> với các tài liệu đã đưa vào.</p>'}`;
      function ve() {
        $$(r, '[data-n]').forEach(x => { x.hidden = x.dataset.n !== st.v; }); const lop = st.v === 'lop'; $(r, '#dr-ds').innerHTML = lop ? (LOP.length > 8 ? `<details class="nhomo"><summary><b>${LOP.length} bài đã chọn</b><small>Bấm để xem, bỏ bớt</small></summary>${LOP.map((d, i) => hang(d, 'l', i, '')).join('')}</details>` : LOP.map((d, i) => hang(d, 'l', i, '')).join('')) : (AA ? hang(AA, 'a', 0, 'Bài cần dò, ') : '') + D.map((d, i) => hang(d, 'd', i, 'Nguồn, ')).join(''); K = null; const dk = $(r, '#dr-d'); dk.hidden = true;
        if (!lop) { if (!AA || !D.length) { X.innerHTML = AA || D.length ? `<div class="qr0">${AA ? 'Chọn thêm tài liệu nguồn để so' : 'Chọn thêm bài cần dò'}</div>` : ''; return; } const S = D.map(chuan), R = ketQua(chuan(AA), S); K = { R, S, a: AA.ten }; X.innerHTML = oKq(R, S); dk.hidden = !R.G.length; return; }
        if (LOP.length < 2) { X.innerHTML = LOP.length ? '<div class="qr0">Chọn thêm ít nhất một bài nữa</div>' : ''; cap = null; return; } const S = LOP.map(chuan), Z = soLop(S, +st.k), c = cap && Z.R.find(p => p.a === cap[0] && p.b === cap[1]); K = { Z, S }; dk.hidden = !Z.R.length;
        X.innerHTML = Z.R.length ? `<h3>${Z.R.length} cặp có đoạn giống nhau</h3><p class="msg">Bấm một cặp để xem đoạn giống. Cụm từ mà quá nửa số bài cùng có, như đề bài hay bìa mẫu, đã được bỏ ra.</p><div class="dsf">${Z.R.slice(0, 60).map(p => `<button type="button" class="drp${Math.max(p.x, p.y) >= .3 ? ' cao' : ''}" data-cap="${p.a},${p.b}" aria-pressed="${!!c && c === p}"><b>${pt(Math.max(p.x, p.y))}</b><span>${E(S[p.a].ten)}<br>${E(S[p.b].ten)}</span><small>${Math.round(p.tu)} tiếng</small></button>`).join('')}</div>${c ? `<div id="dr-cap" class="cot"><h3>${E(S[c.a].ten)} so với ${E(S[c.b].ten)}</h3><div class="sll">${ketQua(S[c.a], [S[c.b]]).xep.filter(g => { const W = S[c.a].W; for (let i = g.i; i + +st.k <= g.i + g.l; i++) { let q = ''; for (let j = 0; j < +st.k; j++) q += W[i + j].w + ' '; if (!Z.bo.has(q)) return true; } return false; }).slice(0, 40).map(doanH).join('')}</div></div>` : ''}` : '<p class="kqd"><b>Không thấy cặp nào giống nhau</b> ở mức đang chọn.</p>';
      }
      const an = async f => { await nghi(); try { ve(); } catch (e) { M0('Bài quá dài, trình duyệt không đủ chỗ. Hãy bớt file.', true); } if (f) f(); };
      ganFile($(r, '#dr-oa'), async fs => { const R = await doc(fs.slice(0, 1)); if (R.length) { AA = R[0]; an(); } }); $(r, '#dr-a').multiple = false; ganFile($(r, '#dr-ob'), async fs => { const R = await doc(fs.slice(0, 30)); if (R.length) { D = D.concat(R); an(); } }); ganFile($(r, '#dr-ol'), async fs => { const R = await doc(fs.slice(0, 60)); if (R.length) { LOP = LOP.concat(R).slice(0, 60); cap = null; an(); } });
      $(r, '#dr-mau').addEventListener('click', () => { AA = { ten: 'Đồ án mẫu', s: TMA, n: tuCua(TMA).length }; D = [{ ten: 'Giáo trình mẫu', s: TMB, n: tuCua(TMB).length }]; an(); });
      r.addEventListener('click', e => { const b = e.target.closest('[data-v="bo"]'), c = e.target.closest('[data-cap]'); if (b) { const i = +b.dataset.i; if (b.dataset.k === 'a') AA = null; else (b.dataset.k === 'd' ? D : LOP).splice(i, 1); cap = null; an(); } else if (c) { cap = c.dataset.cap.split(',').map(Number); an(() => { const q = $(r, '#dr-cap'); if (q) q.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); } });
      r.addEventListener('change', e => { const t = e.target; if (t.name === 'dr-v') st.v = t.value; else if (t.id === 'dr-k') st.k = t.value; else if (t.id === 'dr-tl') st.boTL = t.checked; else return; luu(); M0(''); an(); });
      $(r, '#dr-tai').addEventListener('click', e => chay(e.currentTarget, MM, () => st.v === 'lop' ? xl([['Các cặp giống nhau', ['STT', 'Bài thứ nhất', 'Bài thứ hai', 'Tỷ lệ của bài thứ nhất (%)', 'Tỷ lệ của bài thứ hai (%)', 'Số tiếng giống'], K.Z.R.map((p, i) => [i + 1, K.S[p.a].ten, K.S[p.b].ten, Math.round(p.x * 1000) / 10, Math.round(p.y * 1000) / 10, Math.round(p.tu)])]], 'Dò trùng cả lớp.xlsx') : xl([['Đoạn trùng', ['STT', 'Số tiếng', 'Nguồn', 'Đoạn trong bài', 'Đoạn trong nguồn', 'Ghi chú'], K.R.G.map((g, i) => [i + 1, g.m, g.ten, g.chu, g.nguon, [g.kep && 'Trong ngoặc kép', g.trich && 'Có trích nguồn', g.gan && 'Đổi vài chữ'].filter(Boolean).join(', ')])], ['Theo nguồn', ['Nguồn', 'Số tiếng trùng', 'Tỷ lệ (%)'], K.S.map((d, i) => [d.ten, K.R.theo[i], Math.round(K.R.theo[i] / K.R.tong * 1000) / 10])]], `Dò trùng - ${goc(K.a)}.xlsx`))); ve(); return () => { lan++; };
    }
    void sach; tinh.ui = { docWord, fileMau, docChu }; return { 'soi-do-an': soiLoi, 'viet-tat': vtTat, 'do-trung': dT };
  }
})(typeof window !== 'undefined' ? window : globalThis);
