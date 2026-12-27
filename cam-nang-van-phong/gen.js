/* Bộ tạo file Word, PowerPoint, Excel cho Cẩm nang văn phòng.
   Chạy trong trình duyệt (thư viện docx, PptxGenJS, ExcelJS nạp sẵn) và trong Node (để kiểm tra). */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const lib = n => (isNode ? require({ docx: 'docx', PptxGenJS: 'pptxgenjs', ExcelJS: 'exceljs', JSZip: 'jszip' }[n]) : root[n]);
  // Ghi rõ kiểu giãn dòng "nhiều lần dòng đơn" cho mọi đoạn: thiếu nó, một số phần mềm hiểu 240 là 12 pt cố định và các dòng dính nhau.
  let _dx = null;
  const libDocx = () => { const G = lib('docx'); if (_dx && _dx._goc === G) return _dx;
    class Paragraph extends G.Paragraph { constructor(o) { super(o && o.spacing && o.spacing.line && !o.spacing.lineRule ? Object.assign({}, o, { spacing: Object.assign({}, o.spacing, { lineRule: G.LineRuleType.AUTO }) }) : o); } }
    _dx = Object.assign({}, G, { Paragraph, _goc: G }); return _dx; };
  const FONT = 'Times New Roman';
  // Giãn dòng của nội dung: dòng đơn, trong khoảng dòng đơn đến 1,5 dòng của Nghị định 30/2020/NĐ-CP.
  const GD = 240;
  const lines = s => String(s || '').split(/\r?\n/).map(x => x.replace(/\s+$/, '')).filter(x => x.trim() !== '');
  const today = () => { const d = new Date(); return { d: d.getDate(), m: d.getMonth() + 1, y: d.getFullYear() }; };
  const pad = n => String(n).padStart(2, '0');
  function ngayChu(diaDanh, ngay) {
    let t = today();
    if (ngay) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ngay); if (m) t = { y: +m[1], m: +m[2], d: +m[3] }; }
    // Theo thể thức: ngày dưới 10 và tháng dưới 3 thêm số 0 ở trước.
    const dd = t.d < 10 ? pad(t.d) : t.d, mm = t.m < 3 ? pad(t.m) : t.m;
    return `${diaDanh || 'Hà Nội'}, ngày ${dd} tháng ${mm} năm ${t.y}`;
  }
  // Tách họ tên: "Nguyễn Văn An" -> ["Nguyễn Văn", "An"]
  function tachTen(s) { const p = s.trim().split(/\s+/); return p.length < 2 ? ['', p[0] || ''] : [p.slice(0, -1).join(' '), p[p.length - 1]]; }
  // Đọc danh sách sinh viên: mỗi dòng "Mã<Tab hoặc , hoặc ;>Họ tên" hoặc chỉ "Họ tên"
  function docDS(s) {
    return lines(s).map(l => {
      // Có dấu Tab thì chỉ tách theo Tab, nhờ vậy điểm viết "7,5" không bị cắt đôi. Các ô sau họ tên là điểm hoặc V, P.
      const q = (/\t/.test(l) ? l.replace(/^\t+/, '').split('\t') : l.split(/;|,/)).map(x => x.trim()), so = x => /^(\d{1,3}([.,]\d+)?|[VPvp]\d*)$/.test(x); let k = q.length;
      if (/\t/.test(l)) for (let i = q.length - 1; i >= 2 && (so(q[i]) || q[i] === ''); i--) k = i;
      const p = q.slice(0, k).filter(Boolean), diem = q.slice(k);
      if (p.length >= 2) return { ma: p[0], ten: p.slice(1).join(' '), diem };
      return { ma: '', ten: p[0] || '', diem };
    });
  }

  /* ---------- WORD ---------- */
  function W(co, PH) { // co: cỡ chữ mặc định, 14 cho văn bản, 13 cho phiếu; PH: phiếu, đoạn sít hơn
    const D = libDocx();
    const run = (text, o = {}) => new D.TextRun({ text, font: FONT, size: (o.size || co || 14) * 2, bold: !!o.b, italics: !!o.i, break: o.br, subScript: o.sub || undefined, superScript: o.sup || undefined });
    const para = (children, o = {}) => new D.Paragraph({
      children: Array.isArray(children) ? children : [children],
      alignment: o.al || D.AlignmentType.LEFT,
      spacing: { before: o.before || 0, after: o.after == null ? 0 : o.after, line: o.line || 240 },
      indent: o.indent, border: o.border, keepNext: o.keepNext, keepLines: o.keepLines, shading: o.shading
    });
    const C = D.AlignmentType.CENTER, J = D.AlignmentType.JUSTIFIED;
    const SB = { style: D.BorderStyle.SINGLE, size: 4, color: '000000' }, SBc = { top: SB, bottom: SB, left: SB, right: SB };
    const rule = (l, r) => new D.Paragraph({ children: [run('')], alignment: C, indent: { left: l, right: r }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } }, spacing: { before: 0, after: 80, line: 70, lineRule: 'exact' } });
    const NB = { top: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideHorizontal: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideVertical: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' } };
    const cell = (kids, w) => new D.TableCell({ children: kids, width: { size: w, type: D.WidthType.DXA }, borders: { top: NB.top, bottom: NB.bottom, left: NB.left, right: NB.right } });
    const grid = (cols, widths) => new D.Table({ margins: { top: 0, bottom: 0, left: 0, right: 0 }, rows: [new D.TableRow({ cantSplit: true, children: cols.map((k, i) => cell(k, widths[i])) })], width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: widths, borders: NB, layout: D.TableLayoutType.FIXED });
    const NBc = { top: NB.top, bottom: NB.bottom, left: NB.left, right: NB.right };
    // Khổ A4, lề trên 20, dưới 20, trái 30, phải 15 mm (Nghị định 30/2020/NĐ-CP)
    const mm = v => Math.round(v * 56.7);
    const page = { size: { width: mm(210), height: mm(297) }, margin: { top: mm(20), bottom: mm(20), left: mm(30), right: mm(15) } };
    const TW = mm(165); // bề rộng vùng chữ
    // Thụt hai bên để đường kẻ dài 'dai' mm, đặt giữa một cột rộng 'cot' mm; tối thiểu 10 mm.
    const doiXung = (cot, dai) => { const x = Math.max((cot - Math.max(dai, 10)) / 2, 0); return [mm(x), mm(x)]; };
    // Số trang: chữ số Ả Rập, cỡ 13-14, đứng, giữa lề trên; trang đầu không hiện số.
    const soTrang = () => ({ default: new D.Header({ children: [new D.Paragraph({ alignment: C, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: 28 })] })] }), first: new D.Header({ children: [new D.Paragraph({ children: [] })] }) });
    // Ô số 13, Phụ lục I, Nghị định 30/2020/NĐ-CP: địa chỉ, điện thoại, thư điện tử của cơ quan ở cuối trang đầu, cỡ 11, có đường kẻ trên.
    const chanDV = d => { const L = lines(d.chanDV); return L.length ? { first: new D.Footer({ children: L.map((x, i) => new D.Paragraph({ alignment: C, border: i ? undefined : { top: { style: D.BorderStyle.SINGLE, size: 4, space: 4, color: '000000' } }, children: [new D.TextRun({ text: x.trim(), font: FONT, size: 22 })] })) }), default: new D.Footer({ children: [new D.Paragraph({ children: [] })] }) } : undefined; };
    function header(d, soDong) {
      const left = [];
      // Tên dài hơn một dòng thì ngắt cho hai dòng cân nhau, không để rơi một chữ xuống dòng dưới.
      const can = (t, max) => { t = t.trim(); if (t.length <= max || /\n/.test(t)) return t.split(/\n/);
        // "KHOA ĐIỆN TỬ - VIỄN THÔNG": xuống dòng sau chữ KHOA để không cắt ngang tên.
        const dau = /^(BỘ MÔN|TRUNG TÂM|PHÂN HIỆU|KHOA|PHÒNG|VIỆN|BAN|TỔ)\s+(.+)$/.exec(t); if (dau && / - /.test(t) && dau[2].length <= max) return [dau[1], dau[2]];
        const w = t.split(/\s+/); let best = null;
        for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length) + (/^[-,]/.test(b) || /-$/.test(a) ? 8 : 0); if (!best || m < best.m) best = { m, L: [a, b] }; } return best && best.m <= max + 3 ? best.L : [t]; };
      if (d.coQuan) can(d.coQuan.toUpperCase(), 27).forEach(x => left.push(para(run(x, { size: 12.5 }), { al: C })));
      const dvL = can((d.donVi || 'TÊN ĐƠN VỊ').toUpperCase(), 23), dv = dvL[dvL.length - 1];
      dvL.forEach(x => left.push(para(run(x, { size: 12.5, b: true }), { al: C })));
      // Đường kẻ dưới tên cơ quan ban hành dài từ 1/3 đến 1/2 dòng chữ, đặt cân đối.
      left.push(rule(...doiXung(65, Math.min(dv.length * 2.95, 65) * 0.45)));
      soDong.forEach(p => left.push(p));
      const right = [
        para(run('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { size: 12.5, b: true }), { al: C }),
        para(run('Độc lập - Tự do - Hạnh phúc', { size: 13.5, b: true }), { al: C }),
        // Đường kẻ dưới Tiêu ngữ dài bằng dòng chữ (khoảng 58 mm ở cỡ 13,5 đậm).
        rule(mm(21), mm(21)),
        para(run(ngayChu(d.diaDanh, d.ngay), { size: 14, i: true }), { al: C, before: 60 })
      ];
      return grid([left, right], [mm(65), TW - mm(65)]);
    }
    // Bảng có viền: chừa lề trong ô, không cắt một dòng sang hai trang.
    const Tbl = o => new D.Table(Object.assign({ margins: { marginUnitType: D.WidthType.DXA, top: 20, bottom: 20, left: 90, right: 90 } }, o));
    // Dòng chấm để viết tay, dài hết bề rộng trang.
    const cham = (label, o = {}) => new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: o.pos || TW, leader: D.LeaderType.DOT }], spacing: { before: o.before || 0, after: o.after == null ? (PH ? 50 : 80) : o.after, line: PH ? 270 : 300 }, children: [...(label ? [run(label, { size: o.size || co || 14, b: true })] : []), new D.TextRun({ children: [new D.Tab()], font: FONT, size: 24 })] });
    // Bảng từ các dòng "| ô 1 | ô 2 |", dòng đầu là tiêu đề. Bề rộng cột chia theo độ dài chữ.
    function bangDong(rows, o = {}) {
      const R = rows.map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim())).filter(r => !r.every(c => /^:?-{2,}:?$/.test(c)));
      const n = Math.max(...R.map(r => r.length)), W0 = o.rong || TW, sz = o.size || 13;
      const dai = c => Math.max(...String(c || '').split(/\s+/).map(x => x.length), 1);
      const cw = Array.from({ length: n }, (_, i) => { const mx = Math.max(...R.map(r => String(r[i] || '').length)), tu = Math.max(...R.map(r => dai(r[i]))); return Math.max(Math.sqrt(mx) * 3.2, tu * 1.25, 4); });
      const minW = Array.from({ length: n }, (_, i) => Math.max(...R.map(r => dai(r[i]))) * 150 + 220), tong = cw.reduce((a, b) => a + b, 0);
      let W1 = cw.map(x => Math.round(W0 * x / tong));
      const thieu = W1.map((x, i) => Math.max(minW[i] - x, 0)), can = thieu.reduce((a, b) => a + b, 0);
      if (can > 0) { const du = W1.map((x, i) => Math.max(x - minW[i], 0)), T = du.reduce((a, b) => a + b, 0) || 1; W1 = W1.map((x, i) => Math.round(thieu[i] ? minW[i] : x - Math.min(can, T) * du[i] / T)); }
      W1[n - 1] = W0 - W1.slice(0, -1).reduce((a, b) => a + b, 0);
      const so = Array.from({ length: n }, (_, i) => R.slice(1).every(r => /^(|tổng cộng|tổng|\.{2,}|\[[^\]]{0,14}\]|[\d.,:%/\-–+ hx]{0,14}|TT|STT)$/i.test(String(r[i] || ''))));
      return Tbl({ width: { size: W0, type: D.WidthType.DXA }, columnWidths: W1, layout: D.TableLayoutType.FIXED,
        rows: R.map((r, k) => new D.TableRow({ cantSplit: true, tableHeader: k === 0, children: Array.from({ length: n }, (_, i) => new D.TableCell({ width: { size: W1[i], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, borders: SBc, shading: k === 0 ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'EDEDE9' } : undefined,
          children: [para(run(String(r[i] || ''), { size: sz, b: k === 0 || (i <= 1 && r.some(c => /^(tổng|cộng|tổng (cộng|số))$/i.test(c))) }), { al: k === 0 || so[i] ? C : D.AlignmentType.LEFT, before: 40, after: 40, keepNext: R.length <= 9 && k < R.length - 1 })] })) })) });
    }
    // Gom các dòng liền nhau bắt đầu bằng "|" thành một bảng.
    function gom(text) { const out = []; lines(text).forEach(l => { const t = l.trim(); if (/^\|/.test(t)) { const c = out[out.length - 1]; if (Array.isArray(c)) c.push(t); else out.push([t]); } else out.push(l); }); return out; }
    // cuoi: giữ hai đoạn cuối đi liền khối chữ ký, tránh trang chỉ có chữ ký.
    function body(text, cuoi, chiSo) {
      const G0 = gom(text);
      return G0.flatMap((l, ix) => {
        const kn = !!cuoi && ix >= G0.length - 2;
        if (Array.isArray(l)) return [bangDong(l), para(run('', { size: 6 }), { after: 60 })];
        const t = l.trim();
        const roman = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s/.test(t);
        const dieu = /^(Điều\s+\d+\.)(.*)$/.exec(t);
        const bullet = /^[-+•]\s/.test(t);
        if (/^QUYẾT ĐỊNH\s*:?$/i.test(t)) return para(run('QUYẾT ĐỊNH:', { b: true }), { al: C, before: 120, after: 120, keepNext: true });
        if (/^Căn cứ\b/i.test(t) || (/^(Theo|Xét) đề nghị của/i.test(t) && /^QUYẾT ĐỊNH/m.test(text))) return para(run(t, { i: true }), { al: J, after: 100, line: GD, indent: { firstLine: mm(10) } });
        if (roman) return para(run(t, { b: true }), { al: J, after: 120, line: GD, indent: { firstLine: mm(10) }, keepNext: true });
        if (dieu) return para([run(dieu[1], { b: true }), run(dieu[2])], { keepNext: kn, al: J, after: co === 13 && PH ? 70 : 120, line: GD, indent: { firstLine: mm(10) } });
        return para(chiSo && /[A-Za-zα-ωΑ-Ω0-9)][_^][{A-Za-zÀ-ỹ0-9-]/.test(t) ? tachCT(t, {}).map(r => run(r.text, { sub: r.options.subscript, sup: r.options.superscript })) : run(bullet ? t.replace(/^[•]\s/, '- ') : t), { keepNext: kn, al: J, after: co === 13 && PH ? 70 : 120, line: GD, indent: { firstLine: mm(10) } });
      });
    }
    function sign(d) {
      const nn = [para(run('Nơi nhận:', { size: 12, b: true, i: true }))];
      const ds = lines(d.noiNhan); (ds.length ? ds : ['- Như trên;', '- Lưu: VT.']).forEach(x => nn.push(para(run(/^-/.test(x.trim()) ? x.trim() : '- ' + x.trim(), { size: 11 }))));
      const r = [];
      if (d.quyenHan) r.push(para(run(d.quyenHan.toUpperCase(), { b: true }), { al: C }));
      r.push(para(run((d.chucVu || 'THỦ TRƯỞNG ĐƠN VỊ').toUpperCase(), { b: true }), { al: C }));
      r.push(para(run(''), { after: 1500 }));
      r.push(para(run(d.nguoiKy || 'Họ và tên', { b: true }), { al: C }));
      return grid([nn, r], [mm(80), TW - mm(80)]);
    }
        return { D, run, para, C, J, rule, header, body, sign, page, mm, grid, TW, cell, NB, NBc, SBc, doiXung, soTrang, chanDV, Tbl, cham, bangDong, gom };
  }
  // Các mẫu ở Phụ lục III kết thúc phần nội dung bằng ký hiệu "/." ngay sau dấu chấm của câu cuối.
  function ketThuc(text) { const L = String(text || '').split(/\r?\n/); let i = L.length - 1; while (i >= 0 && !L[i].trim()) i--;
    if (i < 0 || /\/\.\s*$/.test(L[i]) || /^\s*\|/.test(L[i])) return text; L[i] = L[i].replace(/\s+$/, '').replace(/[;,:]$/, '.'); if (!/[.!?]$/.test(L[i])) L[i] += '.'; L[i] += '/.'; return L.join('\n'); }
  function pack(doc) { const D = libDocx(); return isNode ? D.Packer.toBuffer(doc) : D.Packer.toBlob(doc); }

  // Tách phần chính và các phụ lục: mỗi dòng "PHỤ LỤC: tên phụ lục" mở một phụ lục mới.
  function tachPhuLuc(text) { const out = [{ t: '' }]; String(text || '').split(/\r?\n/).forEach(l => { const m = /^\s*PHỤ LỤC(?:\s+[IVX\d]+)?\s*[:.\-]?\s*(.*)$/.exec(l); if (m) out.push({ ten: m[1].trim(), t: '' }); else { const c = out[out.length - 1]; c.t += (c.t ? '\n' : '') + l; } }); return out; }
  // Cỡ chữ nội dung 13 hoặc 14 đều đúng Nghị định 30/2020/NĐ-CP. Ưu tiên 14; văn bản chỉ tràn sang trang 2 vài dòng thì dùng 13 cho gọn một trang.
  // con: phần chiều cao (pt) còn lại cho nội dung của trang đầu, sau khi trừ đầu văn bản, tên loại, khối chữ ký và chân trang.
  const gom0 = text => { const out = []; lines(text).forEach(l => { const t = l.trim(), c = out[out.length - 1]; if (/^\|/.test(t)) { if (Array.isArray(c)) c.push(t); else out.push([t]); } else out.push(l); }); return out; };
  function coChu(text, con) {
    const cao = z => { const mot = 468 / (z * 0.455), dong = z * 1.15; let h = 0;
      gom0(text).forEach(l => { if (Array.isArray(l)) { h += 14; l.forEach(r => { if (/^[\s:|-]+$/.test(r)) return; const o = r.replace(/^\||\|$/g, '').split('|').map(x => x.trim()); h += 15 * Math.max(1, ...o.map(x => Math.ceil(x.length / Math.max(68 / o.length, 6)))) + 6.5; }); } else h += Math.ceil((l.trim().length + 6) / mot) * dong + 6; });
      return h; };
    return cao(14) > con && cao(13) <= con + 6 ? 13 : 14; }
  // Văn bản hành chính: Công văn, Thông báo, Kế hoạch, Báo cáo, Tờ trình, Giấy mời
  function vanBan(d) {
    const loai = (d.loai || 'THÔNG BÁO').toUpperCase(), cv = loai === 'CÔNG VĂN', nKG = lines(d.kinhGui).length, nCh = lines(d.chanDV).length;
    const con = 771 - (cv ? 118 : 92 + 62 + ((d.trichYeu || '').length > 74 ? 16 : 0) + (d.thamQuyen ? 30 : 0)) - (nKG ? 44 + (nKG > 1 ? nKG * 19 : 0) : 0) - 17 - 26 - Math.max(107 + (d.quyenHan ? 16 : 0), 14 + 13 * lines(d.noiNhan).length) - (nCh ? 14 + (nCh - 1) * 12 : 0);
    const w = W(coChu(tachPhuLuc(d.noiDung)[0].t, con));
    // Số nhỏ hơn 10 thêm số 0 phía trước; ký hiệu viết in hoa (Phụ lục I, Phần I, mục II.3).
    const soVB = /^\d$/.test(String(d.so || '').trim()) ? '0' + String(d.so).trim() : (d.so || '      ');
    const kh = String(d.kyHieu || '').toUpperCase().replace(/TTR/g, 'TTr');
    const so = [w.para(w.run(`Số: ${soVB}/${kh}`, { size: 13 }), { al: w.C, before: 60 })];
    // Trích yếu công văn: sau "V/v", chữ thường, cỡ 12-13, đứng, dưới số và ký hiệu, cách 6pt.
    if (cv) so.push(w.para(w.run('V/v ' + (d.trichYeu || ''), { size: 12.5 }), { al: w.C, before: 120 }));
    const kids = [w.header(d, so)];
    if (!cv) {
      kids.push(w.para(w.run(loai, { b: true }), { al: w.C, before: 360 }));
      if (d.trichYeu) kids.push(w.para(w.run(d.trichYeu, { b: true }), { al: w.C, before: 40 }));
      // Đường kẻ dưới trích yếu dài 1/3 đến 1/2 dòng chữ.
      kids.push(w.rule(...w.doiXung(165, Math.min(Math.max((d.trichYeu || '').length * 2.15, loai.length * 3.4), 165) * 0.42)));
      if (d.thamQuyen) kids.push(w.para(w.run(d.thamQuyen.toUpperCase(), { b: true }), { al: w.C, before: 240 }));
    }
    if (d.kinhGui) {
      const kg = lines(d.kinhGui);
      const nm = x => x.trim().replace(/^-\s*/, '').replace(/[;.,]\s*$/, '');
      if (kg.length === 1) kids.push(w.para(w.run('Kính gửi: ' + nm(kg[0]) + '.'), { al: w.C, before: 240, after: 60 }));
      else {
        // Gửi nhiều nơi: mỗi nơi một dòng, gạch đầu dòng thẳng hàng dưới dấu hai chấm sau "Kính gửi".
        kids.push(w.para(w.run('Kính gửi:'), { before: 240, after: 60, indent: { left: w.mm(30) } }));
        kg.forEach((x, i) => kids.push(w.para(w.run('- ' + nm(x) + (i === kg.length - 1 ? '.' : ';')), { indent: { left: w.mm(48) }, after: 60 })));
      }
    }
    kids.push(w.para(w.run('', { size: 6 }), { after: 100 }));
    const phan = tachPhuLuc(d.noiDung);
    kids.push(...w.body(ketThuc(phan[0].t), true));
    kids.push(w.para(w.run('', { size: 8 }), { after: 120, keepNext: true }));
    kids.push(w.sign(d));
    // Phụ lục: trang riêng, đánh số trang riêng, có dòng chỉ dẫn kèm theo (Phụ lục I, Nghị định 30/2020/NĐ-CP).
    const PL = phan.slice(1), tenLoai = cv ? 'Công văn' : loai.charAt(0) + loai.slice(1).toLowerCase(), noi = d.donVi || d.coQuan || '...';
    const plSec = PL.map((p, i) => ({ properties: { page: Object.assign({}, w.page, { pageNumbers: { start: 1 } }), titlePage: true }, headers: w.soTrang(), footers: d.chanDV ? { first: new w.D.Footer({ children: [new w.D.Paragraph({ children: [] })] }) } : undefined, children: [
      w.para(w.run('Phụ lục' + (PL.length > 1 ? ' ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i] : ''), { b: true }), { al: w.C }),
      w.para(w.run((p.ten || 'DANH SÁCH KÈM THEO').toUpperCase(), { b: true }), { al: w.C, before: 60 }),
      w.para(w.run(`(Kèm theo ${tenLoai} số ${String(soVB).trim() || '......'}/${kh} ${ngayChu('', d.ngay).replace(/^.*?, /, '')} của ${noi})`, { i: true }), { al: w.C, before: 60 }),
      w.rule(...w.doiXung(165, 45)), w.para(w.run(''), { after: 60 }), ...w.body(p.t)] }));
    const doc = new w.D.Document({ creator: 'Cẩm nang văn phòng', title: loai + ' ' + (d.trichYeu || ''), styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections: [{ properties: { page: w.page, titlePage: true }, headers: w.soTrang(), footers: w.chanDV(d), children: kids }, ...plSec] });
    return pack(doc);
  }

  function bienBan(d) {
    const nCh = lines(d.chanDV).length, chu = ['I. THỜI GIAN', '1. Thời gian: ' + (d.thoiGian || ''), '2. Địa điểm', '3. Thành phần tham dự', '- Chủ trì', '- Thư ký', '- Thành viên: ' + (d.thanhPhan || ''), d.vang, 'II. NỘI DUNG', d.noiDung, 'III. KẾT LUẬN', d.ketLuan, 'x'.repeat(125)].filter(Boolean).join('\n');
    const w = W(coChu(chu, 740 - 92 - 70 - 14 - 104 - 22 - 13 * lines(d.noiNhan).length - (nCh ? 14 + (nCh - 1) * 12 : 0)));
    const soBB = /^\d$/.test(String(d.so || '').trim()) ? '0' + String(d.so).trim() : (d.so || '      ');
    const so = [w.para(w.run(`Số: ${soBB}/${String(d.kyHieu || 'BB').toUpperCase()}`, { size: 13 }), { al: w.C, before: 60 })];
    const k = [w.header(d, so), w.para(w.run('BIÊN BẢN', { b: true }), { al: w.C, before: 360 }), w.para(w.run(d.tenHop || 'Họp', { b: true }), { al: w.C }), w.rule(...w.doiXung(165, Math.min((d.tenHop || 'Họp').length * 2.15, 165) * 0.42)), w.para(w.run(''), { after: 120 })];
    const p = (t, o, kn) => w.para(Array.isArray(t) ? t : w.run(t, o || {}), { keepNext: !!kn || !!(o && o.b), al: w.J, after: 100, line: GD, indent: { firstLine: w.mm(10) } });
    k.push(p('I. THỜI GIAN, ĐỊA ĐIỂM, THÀNH PHẦN', { b: true }));
    k.push(p([w.run('1. Thời gian: ', { b: true }), w.run(d.thoiGian || 'Bắt đầu lúc ... giờ ..., ngày ... tháng ... năm ...')]));
    k.push(p([w.run('2. Địa điểm: ', { b: true }), w.run(d.diaDiem || '...')]));
    k.push(p([w.run('3. Thành phần tham dự:', { b: true })]));
    k.push(p('- Chủ trì: ' + (d.chuTri || '...')));
    k.push(p('- Thư ký: ' + (d.thuKy || '...')));
    k.push(p('- Thành viên: ' + (d.thanhPhan || '...')));
    if (d.vang) k.push(p('- Vắng mặt: ' + d.vang));
    k.push(p('II. NỘI DUNG CUỘC HỌP', { b: true }));
    k.push(...w.body(d.noiDung || '...'));
    k.push(p('III. KẾT LUẬN', { b: true }));
    k.push(...w.body(d.ketLuan || '...', true));
    k.push(p(`Biên bản đã được đọc lại cho các thành viên dự họp cùng nghe và thông qua. Cuộc họp kết thúc vào lúc ${d.ketThuc || '... giờ ...'} cùng ngày./.`, null, true));
    k.push(w.para(w.run('', { size: 6 }), { after: 160, keepNext: true }));
    // Mẫu 1.9 Phụ lục III: bên trái THƯ KÝ, bên phải CHỦ TỌA; Nơi nhận ở dưới khối chữ ký.
    const col = (t, n) => [w.para(w.run(t, { b: true }), { al: w.C, keepNext: true }), w.para(w.run('(Chữ ký)', { size: 12, i: true }), { al: w.C, after: 900, keepNext: true }), w.para(w.run(n || '', { b: true }), { al: w.C, keepNext: true })];
    k.push(w.grid([col('THƯ KÝ', d.thuKyTen || ''), col('CHỦ TỌA', d.chuTriTen || '')], [w.TW / 2, w.TW / 2]));
    k.push(w.para(w.run('Nơi nhận:', { size: 12, b: true, i: true }), { before: 160, keepNext: true }));
    (lines(d.noiNhan).length ? lines(d.noiNhan) : ['- ...;', '- Lưu: VT, Hồ sơ.']).forEach((x, i, A) => k.push(w.para(w.run(/^-/.test(x.trim()) ? x.trim() : '- ' + x.trim(), { size: 11 }), { keepNext: i < A.length - 1 })));
    const doc = new w.D.Document({ creator: 'Cẩm nang văn phòng', title: 'Biên bản ' + (d.tenHop || ''), styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections: [{ properties: { page: w.page, titlePage: true }, headers: w.soTrang(), footers: w.chanDV(d || {}), children: k }] });
    return pack(doc);
  }

  // Đề thi: tự luận hoặc trắc nghiệm, có đáp án ở trang riêng
  function deThi(d) {
    const w = W(), C = w.C, k = [];
    const left = [], right = [];
    if (d.coQuan) left.push(w.para(w.run(d.coQuan.toUpperCase(), { size: 12 }), { al: C }));
    left.push(w.para(w.run((d.donVi || 'TÊN KHOA').toUpperCase(), { size: 12, b: true }), { al: C }));
    if (d.boMon) left.push(w.para(w.run(d.boMon, { size: 12, b: true }), { al: C }));
    left.push(w.rule(w.mm(18), w.mm(18)));
    right.push(w.para(w.run((d.tenDe || 'ĐỀ THI KẾT THÚC HỌC PHẦN').toUpperCase(), { size: 13, b: true }), { al: C }));
    right.push(w.para(w.run('Học phần: ' + (d.hocPhan || '...'), { size: 13, b: true }), { al: C }));
    if (d.hocKy) right.push(w.para(w.run('Học kỳ: ' + d.hocKy, { size: 12 }), { al: C }));
    right.push(w.para(w.run(`Thời gian làm bài: ${d.thoiGian || '...'} phút` + (d.maDe ? `   ·   Mã đề: ${d.maDe}` : ''), { size: 12, i: true }), { al: C }));
    k.push(w.grid([left, right], [w.mm(65), w.TW - w.mm(65)]));
    if (d.ghiChu) k.push(w.para(w.run('(' + d.ghiChu.replace(/^\(|\)$/g, '') + ')', { size: 12, i: true }), { al: C, before: 160 }));
    if (d.thongTinSV === 'co') k.push(w.para(w.run('Họ và tên: ..................................................   Mã SV: ........................   Lớp: ...................', { size: 13 }), { before: 200, after: 120 }));
    const RONG = w.mm(170);
    const q = text => gomPA(lines(text)).flatMap(l => {
      if (Array.isArray(l)) return l[0].startsWith('|') ? [w.bangDong(l, { rong: RONG, size: 12.5 }), w.para(w.run('', { size: 6 }))] : dongPA(w, l, RONG);
      const t = l.trim(), m = /^(Câu\s*\d+\s*(\([^)]*\))?\s*[:.]?)(.*)$/i.exec(t);
      if (m) return w.para([w.run(m[1], { size: 13, b: true }), w.run(m[3], { size: 13 })], { al: w.J, before: 120, after: 40, line: GD, keepNext: true });
      if (/^[A-Fa-f][.)]\s/.test(t)) return w.para(w.run(t, { size: 13 }), { indent: { left: w.mm(10) }, after: 40 });
      return w.para(w.run(t, { size: 13 }), { al: w.J, after: 60, line: GD });
    });
    k.push(...q(d.cauHoi || 'Câu 1 (... điểm): ...'));
    k.push(w.para(w.run('--- HẾT ---', { size: 13, b: true }), { al: C, before: 160, after: 60, keepNext: true }));
    k.push(w.para(w.run('Cán bộ coi thi không giải thích gì thêm.', { size: 12, i: true }), { al: C, after: 120, keepNext: true }));
    const col = t => [w.para(w.run(t, { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 1100 })];
    k.push(w.grid([col('NGƯỜI RA ĐỀ'), col('DUYỆT CỦA BỘ MÔN')], [w.TW / 2, w.TW / 2]));
    if (d.dapAn && d.dapAn.trim()) {
      k.push(new w.D.Paragraph({ pageBreakBefore: true, alignment: C, spacing: { after: 60, line: GD }, children: [w.run('ĐÁP ÁN VÀ THANG ĐIỂM', { size: 14, b: true })] }));
      k.push(w.para(w.run((d.hocPhan || '') + (d.maDe ? ' · Mã đề ' + d.maDe : ''), { size: 13, i: true }), { al: C, after: 200 }));
      k.push(...q(d.dapAn));
    }
    const doc = new w.D.Document({ creator: 'Cẩm nang văn phòng', title: (d.tenDe || 'Đề thi') + ' ' + (d.hocPhan || ''), styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections: [{ properties: { page: { size: w.page.size, margin: { top: w.mm(20), bottom: w.mm(20), left: w.mm(20), right: w.mm(20) } } }, footers: chanTrang(w), children: k }] });
    return pack(doc);
  }
  // Chân trang "Trang 1/3" cho đề thi (đếm trong từng phần).
  const chanTrang = (w, ma) => ({ default: new w.D.Footer({ children: [new w.D.Paragraph({ alignment: w.C, children: [new w.D.TextRun({ children: [(ma ? 'Mã đề ' + ma + '  ·  ' : '') + 'Trang ', w.D.PageNumber.CURRENT, '/', w.D.PageNumber.TOTAL_PAGES_IN_SECTION], font: FONT, size: 22, italics: true })] })] }) });
  // Gom các phương án A, B, C, D liền nhau (và các dòng bảng) thành một khối.
  function gomPA(L) { const out = [], la = t => /^\*?\s*[A-F][.)]\s/.test(t), tb = t => t.startsWith('|'); L.forEach(l => { const t = l.trim(), c = out[out.length - 1]; if (la(t) || tb(t)) { if (Array.isArray(c) && tb(c[0]) === tb(t)) c.push(t); else out.push([t]); } else out.push(l); }); return out; }
  // Phương án ngắn xếp 4 hoặc 2 cột trên một dòng, dài thì mỗi phương án một dòng.
  function dongPA(w, L, rong) { const D = w.D, mx = Math.max(...L.map(x => x.length)), cot = L.length === 4 && mx <= 20 ? 4 : L.length >= 4 && L.length % 2 === 0 && mx <= 42 ? 2 : 1, out = [], le = w.mm(8), b = (rong - le) / cot;
    for (let i = 0; i < L.length; i += cot) out.push(new D.Paragraph({ indent: { left: le }, spacing: { after: 40, line: 264 }, keepNext: i + cot < L.length, tabStops: Array.from({ length: cot - 1 }, (_, k) => ({ type: D.TabStopType.LEFT, position: Math.round(le + b * (k + 1)) })),
      children: L.slice(i, i + cot).flatMap((x, k) => [...(k ? [new D.TextRun({ children: [new D.Tab()], font: FONT, size: 26 })] : []), w.run(x.replace(/^\*\s*/, ''), { size: 13 })]) }));
    return out; }

  // Phiếu chấm theo tiêu chí
  function phieuCham(d) {
    const w = W(), C = w.C, D = w.D, k = [];
    k.push(w.para(w.run((d.donVi || 'TÊN KHOA').toUpperCase(), { size: 12, b: true })));
    k.push(w.para(w.run('PHIẾU CHẤM ' + (d.tenBai || 'BÀI TẬP LỚN').toUpperCase(), { size: 14, b: true }), { al: C, before: 240 }));
    if (d.hocPhan) k.push(w.para(w.run('Học phần: ' + d.hocPhan + (d.lop ? '   ·   Lớp: ' + d.lop : ''), { size: 13 }), { al: C, after: 200 }));
    k.push(w.para(w.run('Họ và tên sinh viên (hoặc nhóm): ' + (d.sv || '.......................................................................'), { size: 13 }), { after: 80 }));
    k.push(w.para(w.run('Mã sinh viên: ' + (d.maSV || '..................................') + '   Đề tài: ' + (d.deTai || '......................................................'), { size: 13 }), { after: 200 }));
    const rows = lines(d.tieuChi).map(l => { const p = l.split(/\t|\|/).map(x => x.trim()); return { t: p[0], m: p[1] || '', c: p[2] || '', n: p[3] || '' }; });
    const cham = rows.filter(r => r.c).reduce((a, r) => a + (parseFloat(r.c.replace(',', '.')) || 0), 0), tong = rows.reduce((a, r) => a + (parseFloat(String(r.m).replace(',', '.')) || 0), 0);
    const W5 = [w.mm(14), w.mm(76), w.mm(22), w.mm(22), w.TW - w.mm(134)];
    const tc = (t, i, o = {}) => new D.TableCell({ width: { size: W5[i], type: D.WidthType.DXA }, borders: w.SBc, shading: o.fill ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E6E6E2' } : undefined, children: [w.para(w.run(String(t), { size: 12.5, b: !!o.b }), { al: o.al || (i === 1 || i === 4 ? D.AlignmentType.LEFT : C), before: 60, after: 60 })] });
    const trs = [new D.TableRow({ cantSplit: true, tableHeader: true, children: ['STT', 'Tiêu chí', 'Điểm tối đa', 'Điểm chấm', 'Nhận xét'].map((t, i) => tc(t, i, { b: true, fill: true, al: C })) })];
    rows.forEach((r, i) => trs.push(new D.TableRow({ cantSplit: true, children: [tc(i + 1, 0), tc(r.t, 1), tc(r.m, 2), tc(r.c, 3), tc(r.n, 4)] })));
    trs.push(new D.TableRow({ cantSplit: true, children: [tc('', 0), tc('Tổng cộng', 1, { b: true }), tc(tong ? String(Math.round(tong * 100) / 100).replace('.', ',') : '', 2, { b: true }), tc(rows.some(r => r.c) ? String(Math.round(cham * 100) / 100).replace('.', ',') : '', 3, { b: true }), tc('', 4)] }));
    k.push(w.Tbl({ rows: trs, width: { size: w.TW, type: D.WidthType.DXA }, columnWidths: W5, layout: D.TableLayoutType.FIXED }));
    k.push(w.para(w.run('Nhận xét chung:', { size: 13, b: true }), { before: 240, after: 80 }));
    if (d.nhanXet) lines(d.nhanXet).forEach(x => k.push(w.para(w.run(x, { size: 13 }), { al: w.J, after: 60 }))); else for (let i = 0; i < 3; i++) k.push(w.cham());
    const r = [w.para(w.run(ngayChu(d.diaDanh, d.ngay), { size: 13, i: true }), { al: C, before: 200 }), w.para(w.run('GIẢNG VIÊN CHẤM', { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 1100 }), w.para(w.run(d.gv || '', { size: 13, b: true }), { al: C })];
    k.push(w.grid([[w.para(w.run(''))], r], [w.TW / 2, w.TW / 2]));
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: 'Phiếu chấm ' + (d.tenBai || ''), styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections: [{ properties: { page: w.page }, children: k }] });
    return pack(doc);
  }

  // Đề cương chi tiết học phần: mẫu chung theo cấu trúc hay gặp ở các trường đại học
  function deCuong(d) {
    const w = W(), D = w.D, C = w.C, k = [];
    k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    k.push(w.para(w.run('ĐỀ CƯƠNG CHI TIẾT HỌC PHẦN', { b: true }), { al: C, before: 360 }));
    k.push(w.para(w.run((d.tenHP || '[Tên học phần]').toUpperCase(), { b: true }), { al: C, after: 120 }));
    const W2 = [w.mm(60), w.TW - w.mm(60)];
    const cellT = (t, wd, o = {}) => new D.TableCell({ width: { size: wd, type: D.WidthType.DXA }, borders: w.SBc, shading: o.fill ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E6E6E2' } : undefined, children: [w.para(w.run(String(t == null ? '' : t), { size: 12.5, b: !!o.b }), { al: o.al || D.AlignmentType.LEFT, before: 50, after: 50 })] });
    const tbl = (head, widths, rows) => w.Tbl({ width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: widths, layout: D.TableLayoutType.FIXED,
      rows: [...(head ? [new D.TableRow({ cantSplit: true, tableHeader: true, children: head.map((h, i) => cellT(h, widths[i], { b: true, fill: true, al: C })) })] : []),
        ...rows.map(r => new D.TableRow({ cantSplit: true, children: widths.map((wd, i) => cellT(r[i], wd, { b: !head && i === 0 })) }))] });
    const split = s => lines(s).map(l => l.split(/\t|\|/).map(x => x.trim()));
    const sec = t => k.push(w.para(w.run(t, { b: true }), { before: 240, after: 100, keepNext: true }));
    const txt = s => lines(s).forEach(l => k.push(w.para(w.run(l.trim(), { size: 13 }), { al: w.J, after: 80, line: GD, indent: { firstLine: w.mm(10) } })));
    sec('1. Thông tin chung về học phần');
    k.push(tbl(null, W2, [
      ['Tên học phần (tiếng Việt)', d.tenHP], ['Tên học phần (tiếng Anh)', d.tenEN], ['Mã học phần', d.maHP], ['Số tín chỉ', d.soTC],
      ['Phân bổ thời gian', d.gio], ['Loại học phần', d.loai === 'tuchon' ? 'Tự chọn' : 'Bắt buộc'], ['Học phần tiên quyết', d.tienQuyet || 'Không'],
      ['Học phần học trước', d.hocTruoc || 'Không'], ['Đơn vị phụ trách', d.boMon], ['Giảng viên phụ trách', d.gvPT]]));
    sec('2. Mô tả tóm tắt học phần'); txt(d.moTa || '[Mô tả]');
    sec('3. Mục tiêu học phần'); txt(d.mucTieu || '[Mục tiêu]');
    sec('4. Chuẩn đầu ra của học phần');
    k.push(tbl(['Mã', 'Sinh viên học xong học phần có khả năng', 'Mức độ'], [w.mm(20), w.TW - w.mm(50), w.mm(30)], split(d.clo)));
    sec('5. Nội dung chi tiết và kế hoạch giảng dạy');
    k.push(tbl(['Tuần', 'Nội dung', 'Số tiết (LT/TH)', 'Chuẩn đầu ra', 'Hoạt động dạy và học'], [w.mm(14), w.mm(64), w.mm(22), w.mm(22), w.TW - w.mm(122)], split(d.noiDungTuan)));
    sec('6. Đánh giá học phần');
    k.push(tbl(['Thành phần', 'Hình thức đánh giá', 'Trọng số', 'Chuẩn đầu ra'], [w.mm(40), w.TW - w.mm(100), w.mm(25), w.mm(35)], split(d.danhGia)));
    sec('7. Tài liệu học tập');
    lines(d.taiLieu).forEach((l, i) => k.push(w.para(w.run(`[${i + 1}] ` + l.trim().replace(/^\[\d+\]\s*/, ''), { size: 13 }), { al: w.J, after: 60, indent: { left: w.mm(10), hanging: w.mm(10) } })));
    sec('8. Quy định của học phần'); txt(d.quyDinh || '[Quy định]');
    k.push(w.para(w.run(ngayChu(d.diaDanh, d.ngay), { size: 13, i: true }), { al: D.AlignmentType.RIGHT, before: 300, after: 120 }));
    const col = t => [w.para(w.run(t, { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 1100 })];
    k.push(w.grid([col('TRƯỞNG KHOA'), col('TRƯỞNG BỘ MÔN'), col('GIẢNG VIÊN BIÊN SOẠN')], [w.TW / 3, w.TW / 3, w.TW / 3]));
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: 'Đề cương ' + (d.tenHP || ''), styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections: [{ properties: { page: w.page }, children: k }] });
    return pack(doc);
  }

  /* ---------- POWERPOINT ---------- */
  // bg nền, ink chữ, sub chữ phụ, acc màu nhấn, onAcc chữ trên màu nhấn, cover nền bìa, soft nền khối, bar cột biểu đồ
  const THEMES = {
    trang: { bg: 'FFFFFF', ink: '1A1A1A', sub: '55554F', acc: 'FFD400', onAcc: '1A1A1A', cover: 'FFD400', onCover: '1A1A1A', coverSub: '3A3A33', soft: 'F2F2EE', line: 'C9C9C2', bar: '1A1A1A', bar2: 'B08A00', bar3: '8A8A82' },
    lam: { bg: 'FFFFFF', ink: '16202B', sub: '4A5866', acc: '1D5FA6', onAcc: 'FFFFFF', cover: '1D5FA6', onCover: 'FFFFFF', coverSub: 'DCE8F5', soft: 'EDF3FA', line: 'BFD0E2', bar: '1D5FA6', bar2: 'E08A1E', bar3: '7C8A99' },
    do: { bg: 'FFFFFF', ink: '241615', sub: '5E4B49', acc: 'B3261E', onAcc: 'FFFFFF', cover: 'B3261E', onCover: 'FFFFFF', coverSub: 'F9DEDC', soft: 'F8F0EF', line: 'DDC5C3', bar: 'B3261E', bar2: '2F5D8A', bar3: '8C7B79' },
    xanh: { bg: '12263A', ink: 'FFFFFF', sub: 'C9D3DD', acc: 'F2C14E', onAcc: '12263A', cover: '0C1B2A', onCover: 'FFFFFF', coverSub: 'C9D3DD', soft: '1D364F', line: '45617C', bar: 'F2C14E', bar2: '7FB7E8', bar3: 'A9B7C4' },
    xam: { bg: 'F6F6F3', ink: '1F2422', sub: '4F5A56', acc: '2E7D6B', onAcc: 'FFFFFF', cover: '2E7D6B', onCover: 'FFFFFF', coverSub: 'DDEFEA', soft: 'E6EDEA', line: 'BCCCC6', bar: '2E7D6B', bar2: 'C7782A', bar3: '84908C' }
  };
  const KIEU = [['sosanh', /\[so sánh\]/i], ['sodo', /\[sơ đồ\]/i], ['duong', /\[biểu đồ đường\]/i], ['cot', /\[biểu đồ(?: cột)?\]/i], ['solieu', /\[số liệu\]/i], ['cauhoi', /\[câu hỏi\]/i], ['hinh', /\[(?:hình|ảnh)\]/i]];
  // Dàn ý: "## phần", "# tên slide [kiểu]", "- ý", "-- ý con", "> ghi chú", "| bảng |", "= công thức", "! câu chốt", "+ tên cột" (slide so sánh)
  function docDanY(s) {
    const out = []; let cur = null;
    const moi = o => Object.assign({ t: '', b: [], n: [], cot: [], bang: [], ct: [], chot: '', kieu: '' }, o);
    String(s || '').split(/\r?\n/).forEach(raw => {
      const l = raw.trim(); if (!l) return;
      if (l.startsWith('##')) { cur = moi({ t: l.replace(/^#+\s*/, ''), sec: true }); out.push(cur); return; }
      if (l.startsWith('#')) { let t = l.replace(/^#+\s*/, ''), kieu = ''; KIEU.forEach(([k, re]) => { if (re.test(t)) { if (!kieu) kieu = k; t = t.replace(re, ' '); } }); cur = moi({ t: t.replace(/\s+/g, ' ').trim(), kieu, img: kieu === 'hinh' }); out.push(cur); return; }
      if (!cur) { cur = moi({ t: l.replace(/^[-•]\s*/, '') }); out.push(cur); return; }
      if (l.startsWith('>')) { cur.n.push(l.replace(/^>\s*/, '')); return; }
      if (l.startsWith('|')) { cur.bang.push(l); return; }
      if (l.startsWith('!')) { cur.chot = l.replace(/^!\s*/, ''); return; }
      if (/^=\s*\S/.test(l)) { cur.ct.push(l.replace(/^=\s*/, '')); return; }
      if (cur.kieu === 'sosanh' && /^\+\s*/.test(l)) { cur.cot.push({ t: l.replace(/^\+\s*/, ''), b: [] }); return; }
      if ((cur.kieu === 'cot' || cur.kieu === 'duong') && /^\+\s*/.test(l)) { cur.chuoi = l.replace(/^\+\s*/, '').split(/[;|]/).map(x => x.trim()); return; }
      const lv = /^(--|\+|\*\*)\s*/.test(l) || /^\s{2,}[-•]/.test(raw) ? 1 : 0, y = { t: l.replace(/^(--|-|\+|\*\*|\*|•)\s*/, ''), lv };
      if (cur.kieu === 'cauhoi' && /^\*\s*[A-D][.)]/.test(l)) y.dung = true;
      if (cur.kieu === 'sosanh' && cur.cot.length) cur.cot[cur.cot.length - 1].b.push(y); else cur.b.push(y);
    });
    return out;
  }
  // Tách "nhãn: giá trị" cho biểu đồ; giá trị nhiều chuỗi cách nhau bằng dấu chấm phẩy.
  function docSoLieu(b) { const ds = [], con = []; let donVi = ''; b.forEach(x => { const m = /^(.*?)[:=]\s*(-?[\d.,]+(?:\s*;\s*-?[\d.,]+)*)\s*%?$/.exec(x.t), u = /^đơn vị\s*[:=]\s*(.+)$/i.exec(x.t);
      if (u) donVi = u[1]; else if (m) ds.push({ l: m[1].trim(), v: m[2].split(';').map(y => parseFloat(y.trim().replace(',', '.'))) }); else con.push(x); }); return { ds, con, donVi }; }
  const docHang = rows => rows.map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim())).filter(r => !r.every(c => /^:?-{2,}:?$/.test(c)));
  // Chỉ số trên, dưới trong công thức: R_b, f_{max}, 10^{-3}
  function tachCT(t, o) { const out = []; let i = 0; const re = /([_^])(?:\{([^}]*)\}|(-?\d+|[a-zà-ỹα-ω]+|[A-ZÀ-Ý]))/g; let m; while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index), options: Object.assign({}, o) }); out.push({ text: m[2] != null ? m[2] : m[3], options: Object.assign({}, o, m[1] === '_' ? { subscript: true } : { superscript: true }) }); i = m.index + m[0].length; } if (i < t.length) out.push({ text: t.slice(i), options: Object.assign({}, o) }); return out; }
  // Chia slide quá dài thành nhiều slide; trả về danh sách slide đúng như trong file.
  function chiaSlide(danY) {
    const pages = [];
    docDanY(danY).forEach(x => {
      if (x.sec) { pages.push(x); return; }
      if (!x.kieu && x.bang.length) { const R = docHang(x.bang), hd = R[0], body = R.slice(1), per = 8; if (body.length > per) { for (let i = 0; i < body.length; i += per) pages.push(Object.assign({}, x, { t: x.t + (i ? ' (tiếp)' : ''), hang: [hd, ...body.slice(i, i + per)], n: i ? [] : x.n, chot: i + per >= body.length ? x.chot : '' })); return; } pages.push(Object.assign({}, x, { hang: R })); return; }
      if (x.kieu === 'sodo') { const k = x.b.filter(b => !b.lv).length; if (k) { pages.push(x); return; } }
      if (x.kieu && x.kieu !== 'hinh') { pages.push(x); return; }
      const per = x.img ? 5 : x.ct.length ? 4 : 6;
      if (x.b.length <= per) pages.push(x); else for (let i = 0; i < x.b.length; i += per) pages.push(Object.assign({}, x, { t: x.t + (i ? ' (tiếp)' : ''), b: x.b.slice(i, i + per), n: i ? [] : x.n, ct: i ? [] : x.ct, chot: i + per >= x.b.length ? x.chot : '' }));
    });
    return pages;
  }
  function slides(d) {
    const P = lib('PptxGenJS'), p = new P(), th = THEMES[d.theme] || THEMES.trang, f = 'Arial', S = p.ShapeType;
    p.layout = 'LAYOUT_WIDE'; p.title = d.ten || 'Bài giảng'; p.company = d.donVi || ''; p.author = d.gv || ''; p.theme = { headFontFace: f, bodyFontFace: f };
    const X = 0.75, CW = 11.83, Y0 = 1.65, Y1 = 6.6;
    const foot = c => [{ text: { text: d.ten || '', options: { x: X, y: 6.93, w: 10, h: 0.35, margin: 0, fontSize: 12, color: c, fontFace: f } } }];
    const so = c => ({ x: 12.0, y: 6.93, w: 0.6, h: 0.35, fontFace: f, fontSize: 12, color: c, align: 'right' });
    const tieuDe = { placeholder: { options: { name: 'tieude', type: 'title', x: X, y: 0.5, w: CW, h: 0.95, margin: 0, fontSize: 30, bold: true, color: th.ink, fontFace: f, align: 'left', valign: 'middle' }, text: 'Tên slide' } };
    p.defineSlideMaster({ title: 'Bìa', background: { color: th.cover }, objects: [
      { placeholder: { options: { name: 'tieude', type: 'title', x: X, y: 1.5, w: 11.3, h: 2.5, margin: 0, fontSize: 44, bold: true, color: th.onCover, fontFace: f, align: 'left', valign: 'bottom' }, text: 'Tên bài' } }] });
    p.defineSlideMaster({ title: 'Chia phần', background: { color: th.cover }, slideNumber: so(th.coverSub), objects: [
      { placeholder: { options: { name: 'tieude', type: 'title', x: 3.4, y: 2.4, w: 9, h: 2.2, margin: 0, fontSize: 38, bold: true, color: th.onCover, fontFace: f, align: 'left', valign: 'middle' }, text: 'Tên phần' } }] });
    p.defineSlideMaster({ title: 'Tiêu đề và nội dung', background: { color: th.bg }, slideNumber: so(th.sub), objects: [...foot(th.sub), tieuDe,
      { placeholder: { options: { name: 'noidung', type: 'body', x: X, y: Y0, w: CW, h: Y1 - Y0, margin: 0, fontSize: 24, color: th.ink, fontFace: f, align: 'left', valign: 'top' }, text: 'Nội dung' } }] });
    p.defineSlideMaster({ title: 'Chỉ tiêu đề', background: { color: th.bg }, slideNumber: so(th.sub), objects: [...foot(th.sub), tieuDe] });
    const tt = (s, t) => s.addText(t, Object.assign({ placeholder: 'tieude' }, t.length > 75 ? { fontSize: 22 } : t.length > 52 ? { fontSize: 26 } : {}));
    const T = (s, t, o) => s.addText(t, Object.assign({ fontFace: f, color: th.ink, margin: 0, valign: 'top' }, o));
    // Bìa
    let s = p.addSlide({ masterName: 'Bìa' });
    s.addText(d.ten || 'Tên bài giảng', { placeholder: 'tieude', fontSize: (d.ten || '').length > 60 ? 36 : 44 });
    if (d.mon) T(s, d.mon, { x: X, y: 4.25, w: 11.3, h: 0.6, fontSize: 24, color: th.coverSub });
    s.addShape(S.line, { x: X, y: 5.95, w: CW, h: 0, line: { color: th.onCover, width: 1.5 } });
    T(s, [d.gv, d.donVi].filter(Boolean).join('  ·  '), { x: X, y: 6.15, w: 8.5, h: 0.45, fontSize: 18, color: th.onCover });
    if (d.ngay) T(s, d.ngay, { x: 9.3, y: 6.15, w: 3.28, h: 0.45, fontSize: 18, color: th.onCover, align: 'right' });
    const ds = docDanY(d.danY), pages = chiaSlide(d.danY), secs = ds.filter(x => x.sec), agenda = (secs.length ? secs : ds).slice(0, 8);
    // Hàng "ý chính | giải thích" có đường kẻ mảnh, dùng bảng thật để sửa được.
    const hangY = (s, rows, y, h, o = {}) => { const n = rows.length, rh = Math.min(h / n, o.max || 1.05);
      s.addTable(rows.map(r => r.map((t, i) => ({ text: t, options: { bold: i === 0, color: th.ink, fontFace: f, fontSize: o.size || (n <= 4 ? 22 : n <= 5 ? 20 : 18), valign: 'middle', margin: [0.04, 0.15, 0.04, i ? 0.15 : 0.02], border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1, color: th.line }, { type: 'none' }] } }))), { x: X, y, w: o.w || CW, colW: o.cols, rowH: rh }); };
    if (agenda.length >= (secs.length ? 2 : 3)) {
      s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, 'Nội dung');
      hangY(s, agenda.map((x, i) => [String(i + 1), x.t]), Y0, Y1 - Y0, { cols: [0.9, CW - 0.9], max: 0.85, size: agenda.length <= 5 ? 26 : 22 });
    }
    const chotLai = (s, t) => { s.addShape(S.rect, { x: X, y: 5.78, w: CW, h: 0.82, fill: { color: th.acc }, line: { color: th.acc } }); T(s, t, { x: X + 0.3, y: 5.78, w: CW - 0.6, h: 0.82, fontSize: t.length > 90 ? 17 : 20, bold: true, color: th.onAcc, valign: 'middle' }); };
    const yChinh = (b, size, coCT) => b.flatMap(y => { const o = { indentLevel: y.lv, fontSize: y.lv ? size - 4 : size, color: y.lv ? th.sub : th.ink, paraSpaceAfter: y.lv ? 6 : (b.length <= 4 ? 16 : 11) }, bu = { bullet: y.lv ? { indent: 18 } : { indent: 22 } }, r = coCT ? tachCT(y.t, o) : [{ text: y.t, options: o }];
      r.forEach((z, i) => { if (i === 0) Object.assign(z.options, bu); if (i === r.length - 1) z.options.breakLine = true; }); return r; });
    const ct = (s, L, y) => { const h = 0.85 * L.length + 0.3; s.addShape(S.rect, { x: X, y, w: CW, h, fill: { color: th.soft }, line: { color: th.soft } });
      L.forEach((t, i) => s.addText(tachCT(t, { fontFace: 'Cambria Math', color: th.ink, fontSize: t.length > 55 ? 22 : 28 }), { x: X, y: y + 0.15 + i * 0.85, w: CW, h: 0.85, align: 'center', valign: 'middle', margin: 0 })); return y + h; };
    let secNo = 0;
    pages.forEach(x => {
      const n = x.n.slice(), day = x.chot ? 5.55 : Y1;
      if (x.sec) {
        secNo++; s = p.addSlide({ masterName: 'Chia phần' });
        T(s, String(secNo), { x: X, y: 2.1, w: 2.4, h: 2.8, fontSize: 130, bold: true, color: th.onCover, valign: 'middle', align: 'left' });
        s.addText(x.t, { placeholder: 'tieude' });
        if (x.b.length) T(s, x.b.map(b => b.t).join('  ·  '), { x: 3.4, y: 4.7, w: 9, h: 0.9, fontSize: 20, color: th.coverSub });
        if (n.length) s.addNotes(n.join('\n')); return;
      }
      if (x.hang && x.hang.length > 1) { // bảng
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const R = x.hang, c = Math.max(...R.map(r => r.length)), rb = R.length, dau = x.b.length ? 0.35 + 0.38 * Math.min(x.b.length, 2) : 0;
        const len = Array.from({ length: c }, (_, i) => Math.max(5, Math.sqrt(Math.max(...R.map(r => String(r[i] || '').length))) * 3)), t0 = len.reduce((a, b) => a + b, 0), fs = rb <= 5 ? 20 : rb <= 7 ? 18 : 16;
        s.addTable(R.map((r, k) => Array.from({ length: c }, (_, i) => ({ text: r[i] || '', options: { bold: k === 0 || i === 0, fontSize: k === 0 ? Math.min(fs, 18) : fs, fontFace: f, color: k === 0 ? th.onAcc : th.ink, fill: { color: k === 0 ? th.acc : (k % 2 ? th.bg : th.soft) }, align: 'left', valign: 'middle', margin: [0.05, 0.12, 0.05, 0.12], border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1, color: th.line }, { type: 'none' }] } }))),
          { x: X, y: Y0, w: CW, colW: len.map(v => CW * v / t0), rowH: Math.min((day - Y0 - dau) / rb, 0.9) });
        if (x.b.length) s.addText(yChinh(x.b.slice(0, 2), 18), { x: X, y: day - dau + 0.2, w: CW, h: dau - 0.2, fontFace: f, margin: 0, valign: 'top' });
      } else if (x.kieu === 'sosanh' && x.cot.length > 1) {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const c = Math.min(x.cot.length, 4), g = 0.3, w0 = (CW - g * (c - 1)) / c, mx = Math.max(...x.cot.map(k => k.b.length)), h0 = Math.min(day - Y0, Math.max(3.2, 1.2 + mx * 0.95));
        x.cot.slice(0, 4).forEach((k, i) => { const x0 = X + i * (w0 + g);
          s.addShape(S.rect, { x: x0, y: Y0, w: w0, h: h0, fill: { color: th.soft }, line: { color: th.soft } });
          s.addShape(S.rect, { x: x0, y: Y0, w: w0, h: 0.75, fill: { color: th.acc }, line: { color: th.acc } });
          T(s, k.t, { x: x0 + 0.2, y: Y0, w: w0 - 0.4, h: 0.75, fontSize: c > 3 ? 18 : 22, bold: true, color: th.onAcc, valign: 'middle' });
          s.addText(yChinh(k.b, c > 3 ? 16 : c === 3 ? 18 : 20), { x: x0 + 0.2, y: Y0 + 0.95, w: w0 - 0.4, h: h0 - 1.1, fontFace: f, margin: 0, valign: 'top' }); });
      } else if (x.kieu === 'sodo') {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const K = []; x.b.forEach(b => { if (b.lv && K.length) K[K.length - 1].c.push(b.t); else K.push({ t: b.t, c: [] }); });
        const n0 = Math.min(K.length, 10), hai = n0 > 5, per = hai ? Math.ceil(n0 / 2) : n0, g = per > 4 ? 0.45 : 0.6, bw = Math.min((CW - g * (per - 1)) / per, 3.2), bh = hai ? 0.95 : 1.35;
        const coChu = K.some(k => k.c.length), khoi = hai ? (coChu ? 2.35 : 1.9) : 0, X1 = X + (CW - (bw * per + g * (per - 1))) / 2, yA = hai ? Y0 + 0.15 : (Y0 + day) / 2 - (coChu ? 1.35 : 0.7);
        const vt = i => { const r = hai && i >= per ? 1 : 0, k = r ? per - 1 - (i - per) : i; return { x: X1 + k * (bw + g), y: yA + r * khoi, r }; };
        const ln = o => s.addShape(S.line, Object.assign({ line: { color: th.sub, width: 2.25, endArrowType: 'triangle' } }, o));
        for (let i = 0; i < n0; i++) { const a = vt(i), dau = i === 0 || i === n0 - 1;
          s.addText(K[i].t, { shape: S.rect, x: a.x, y: a.y, w: bw, h: bh, fill: { color: dau ? th.acc : th.soft }, line: { color: dau ? th.acc : th.line, width: 1.25 }, align: 'center', valign: 'middle', fontFace: f, fontSize: bw < 2 ? 15 : 18, bold: true, color: dau ? th.onAcc : th.ink, margin: 0.06 });
          if (K[i].c.length) T(s, K[i].c.join('\n'), { x: a.x, y: a.y + bh + 0.12, w: bw, h: hai ? khoi - bh - 0.3 : 1.4, fontSize: hai ? 13 : 16, color: th.sub, align: 'center' });
          if (i < n0 - 1) { const b = vt(i + 1);
            if (a.r === b.r) { if (!a.r) ln({ x: a.x + bw + 0.04, y: a.y + bh / 2, w: g - 0.08, h: 0 }); else ln({ x: b.x + bw + 0.04, y: a.y + bh / 2, w: g - 0.08, h: 0, flipH: true }); }
            else { const xe = Math.min(a.x + bw + 0.28, X + CW + 0.3), y1 = a.y + bh / 2, y2 = b.y + bh / 2;
              s.addShape(S.line, { x: a.x + bw, y: y1, w: xe - a.x - bw, h: 0, line: { color: th.sub, width: 2.25 } }); s.addShape(S.line, { x: xe, y: y1, w: 0, h: y2 - y1, line: { color: th.sub, width: 2.25 } }); ln({ x: b.x + bw + 0.04, y: y2, w: xe - b.x - bw - 0.04, h: 0, flipH: true }); } } }
      } else if (x.kieu === 'cot' || x.kieu === 'duong') {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const q = docSoLieu(x.b), ns = Math.max(1, ...q.ds.map(y => y.v.length)), w0 = q.con.length ? 7.4 : CW, mau = [th.bar, th.bar2, th.bar3];
        if (q.ds.length) { const data = Array.from({ length: ns }, (_, k) => ({ name: (x.chuoi || [])[k] || (ns > 1 ? 'Chuỗi ' + (k + 1) : x.t), labels: q.ds.map(y => y.l), values: q.ds.map(y => y.v[k] == null ? 0 : y.v[k]) })), le = q.ds.some(y => y.v.some(v => v % 1));
          s.addChart(x.kieu === 'cot' ? p.ChartType.bar : p.ChartType.line, data, Object.assign({ x: X - 0.1, y: Y0 - 0.1, w: w0, h: day - Y0 + 0.05, chartColors: mau.slice(0, Math.max(ns, 1)), catAxisLabelFontFace: f, valAxisLabelFontFace: f, catAxisLabelFontSize: 14, valAxisLabelFontSize: 12, catAxisLabelColor: th.ink, valAxisLabelColor: th.sub, valGridLine: { color: th.line, size: 0.75 }, catGridLine: { style: 'none' }, showLegend: ns > 1, legendPos: 't', legendFontSize: 14, legendFontFace: f, legendColor: th.ink, dataLabelColor: th.ink, dataLabelFontFace: f, dataLabelFontSize: 14, dataLabelFormatCode: le ? '0.0#' : '0', showValue: ns < 3, valAxisMinVal: 0 },
            q.donVi ? { showValAxisTitle: true, valAxisTitle: q.donVi, valAxisTitleFontSize: 13, valAxisTitleColor: th.sub, valAxisTitleFontFace: f } : {}, x.kieu === 'cot' ? { barDir: 'col', barGapWidthPct: 60, dataLabelPosition: 'outEnd' } : { lineSize: 3, lineDataSymbolSize: 9, dataLabelPosition: 't' })); }
        if (q.con.length) s.addText(yChinh(q.con, 20), { x: X + w0 + 0.3, y: Y0 + 0.1, w: CW - w0 - 0.3, h: day - Y0 - 0.1, fontFace: f, margin: 0, valign: 'middle' });
      } else if (x.kieu === 'solieu' && x.b.length) {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const K = x.b.slice(0, 4), c = K.length, g = 0.35, w0 = (CW - g * (c - 1)) / c, h0 = Math.min(day - Y0, 3.6);
        K.forEach((b, i) => { const m = /^(.*?)\s*:\s*(.*)$/.exec(b.t) || [0, b.t, ''], x0 = X + i * (w0 + g); s.addShape(S.rect, { x: x0, y: Y0 + 0.2, w: w0, h: h0, fill: { color: th.soft }, line: { color: th.soft } });
          T(s, m[1], { x: x0 + 0.25, y: Y0 + 0.45, w: w0 - 0.5, h: 1.3, fontSize: m[1].length > 7 ? 34 : 50, bold: true, valign: 'middle' }); T(s, m[2], { x: x0 + 0.25, y: Y0 + 1.85, w: w0 - 0.5, h: h0 - 1.8, fontSize: 18, color: th.sub }); });
      } else if (x.kieu === 'cauhoi') {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        const pa = x.b.filter(b => /^[A-D][.)]\s*/.test(b.t)), hoi = x.b.filter(b => !pa.includes(b)), yq = hoi.length ? Y0 + 0.55 * Math.min(hoi.length, 3) + 0.35 : Y0;
        if (hoi.length) T(s, hoi.map(b => b.t).join('\n'), { x: X, y: Y0, w: CW, h: yq - Y0 - 0.1, fontSize: 24, bold: true });
        const h0 = Math.min((day - yq - 0.3) / 2, 1.5);
        pa.slice(0, 4).forEach((b, i) => { const x0 = X + (i % 2) * (CW / 2 + 0.15), y0 = yq + 0.1 + Math.floor(i / 2) * (h0 + 0.3), w0 = CW / 2 - 0.15; s.addShape(S.rect, { x: x0, y: y0, w: w0, h: h0, fill: { color: th.soft }, line: { color: th.line, width: 1 } });
          s.addShape(S.rect, { x: x0, y: y0, w: 0.8, h: h0, fill: { color: th.acc }, line: { color: th.acc } }); T(s, b.t[0], { x: x0, y: y0, w: 0.8, h: h0, fontSize: 26, bold: true, color: th.onAcc, align: 'center', valign: 'middle' });
          T(s, b.t.replace(/^[A-D][.)]\s*/, ''), { x: x0 + 1, y: y0, w: w0 - 1.2, h: h0, fontSize: 20, valign: 'middle' }); });
        const dg = pa.find(b => b.dung); if (dg) n.unshift('Đáp án: ' + dg.t);
      } else if (x.img) {
        s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t);
        if (x.b.length) s.addText(yChinh(x.b, 22), { x: X, y: Y0, w: 5.6, h: day - Y0, fontFace: f, margin: 0, valign: 'top' });
        const xi = x.b.length ? 6.75 : X, wi = x.b.length ? 5.83 : CW;
        s.addText('Chèn hình ở đây\n(Insert > Pictures)', { shape: S.rect, x: xi, y: Y0, w: wi, h: day - Y0, fill: { color: th.soft }, line: { color: th.sub, width: 1.25, dashType: 'dash' }, align: 'center', valign: 'middle', fontSize: 18, color: th.sub, fontFace: f });
      } else {
        const cap = x.b.map(b => /^([^:]{2,34}):\s+(.{3,})$/.exec(b.t)), hang = !x.ct.length && x.b.length >= 2 && x.b.length <= 6 && x.b.every(b => !b.lv) && cap.every(Boolean);
        if (hang) { s = p.addSlide({ masterName: 'Chỉ tiêu đề' }); tt(s, x.t); const mxl = Math.max(...cap.map(m => m[1].length)), c1 = Math.min(Math.max(2.2, mxl * 0.17 + 0.5), 4.6); hangY(s, cap.map(m => [m[1], m[2].charAt(0).toUpperCase() + m[2].slice(1)]), Y0, day - Y0, { cols: [c1, CW - c1] }); }
        else { s = p.addSlide({ masterName: x.ct.length || x.chot ? 'Chỉ tiêu đề' : 'Tiêu đề và nội dung' }); tt(s, x.t); let y = Y0; if (x.ct.length) y = ct(s, x.ct.slice(0, 3), Y0) + 0.3;
          const size = x.b.length <= 3 ? 28 : x.b.length <= 5 ? 24 : 22; if (x.b.length) { if (x.ct.length || x.chot) s.addText(yChinh(x.b, Math.min(size, x.ct.length ? 22 : 28), x.ct.length > 0), { x: X, y, w: CW, h: day - y, fontFace: f, margin: 0, valign: 'top' }); else s.addText(yChinh(x.b, size), { placeholder: 'noidung' }); } }
      }
      if (x.chot) chotLai(s, x.chot);
      if (n.length) s.addNotes(n.join('\n'));
    });
    s = p.addSlide({ masterName: 'Bìa' });
    s.addText(d.ketThuc || 'Cảm ơn. Mời đặt câu hỏi.', { placeholder: 'tieude', fontSize: 40 });
    s.addShape(S.line, { x: X, y: 5.95, w: CW, h: 0, line: { color: th.onCover, width: 1.5 } });
    T(s, [d.gv, d.donVi].filter(Boolean).join('  ·  '), { x: X, y: 6.15, w: 11, h: 0.45, fontSize: 18, color: th.onCover });
    return p.write({ outputType: isNode ? 'nodebuffer' : 'arraybuffer' }).then(tidyPptx);
  }
  // PptxGenJS ghi khai báo cho slideMaster2..n không có thật; bỏ đi để PowerPoint khỏi báo cần sửa file.
  async function tidyPptx(buf) {
    return repack(buf, MIME.pptx, async z => { const ct = await z.file('[Content_Types].xml').async('string');
      z.file('[Content_Types].xml', ct.replace(/<Override PartName="\/([^"]+)"[^>]*\/>/g, (m, part) => (z.file(part) ? m : '')));
      // Đoạn có nhiều kiểu chữ: thư viện ghi lặp thuộc tính đoạn trước mỗi mẩu chữ, chỉ giữ lần đầu cho đúng chuẩn; đặt ngôn ngữ tiếng Việt.
      for (const n of Object.keys(z.files).filter(n => /^ppt\/(slides|slideLayouts)\/[^/]+\.xml$/.test(n))) { const x = await z.file(n).async('string');
        z.file(n, x.replace(/<a:p>[\s\S]*?<\/a:p>/g, q => { let k = 0; return q.replace(/<a:pPr\b(?:[^>]*\/>|[\s\S]*?<\/a:pPr>)/g, m => (k++ ? '' : m)); }).replace(/lang="en-US"/g, 'lang="vi-VN"')); } });
  }
  // Đóng gói lại chỉ gồm các tệp, bỏ mục thư mục trong ZIP: ExcelJS và PptxGenJS ghi kèm mục thư mục,
  // loại file như vậy từng không mở hoặc không cùng sửa được qua OneDrive, SharePoint.
  async function repack(buf, mime, fix) {
    const Z = lib('JSZip'), z = await Z.loadAsync(buf);
    if (fix) await fix(z);
    const o = new Z(), names = Object.keys(z.files).filter(n => !z.files[n].dir);
    names.sort((x, y) => (x === '[Content_Types].xml' ? -1 : y === '[Content_Types].xml' ? 1 : 0));
    for (const n of names) o.file(n, await z.file(n).async('uint8array'), { createFolders: false });
    return o.generateAsync({ type: isNode ? 'nodebuffer' : 'blob', compression: 'DEFLATE', mimeType: mime });
  }
  const MIME = { pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };

  /* ---------- EXCEL ---------- */
  const thin = { style: 'thin', color: { argb: 'FF9A9A94' } };
  const box = { top: thin, left: thin, bottom: thin, right: thin };
  function wbNew() { const E = lib('ExcelJS'); const wb = new E.Workbook(); wb.creator = 'Cẩm nang văn phòng'; wb.calcProperties.fullCalcOnLoad = true; return wb; }
  async function out(wb) { const b = await wb.xlsx.writeBuffer(); return repack(b, MIME.xlsx); }
  function head(ws, r, vals) { const row = ws.getRow(r); vals.forEach((v, i) => { const c = row.getCell(i + 1); c.value = v; c.font = { name: FONT, bold: true, size: 12 }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE4E4E0' } }; c.border = box; }); row.height = 32; }
  function title(ws, t, sub, cols) {
    ws.mergeCells(1, 1, 1, cols); const a = ws.getCell(1, 1); a.value = t; a.font = { name: FONT, bold: true, size: 15 }; a.alignment = { horizontal: 'center' };
    ws.mergeCells(2, 1, 2, cols); const b = ws.getCell(2, 1); b.value = sub; b.font = { name: FONT, italic: true, size: 12 }; b.alignment = { horizontal: 'center' };
  }
  const colL = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

  async function bangDiem(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Bảng điểm', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '5:6' } });
    const num = (v, def) => (v === '' || v == null || !isFinite(+v) ? def : +v), w1 = num(d.w1, 10), w2 = num(d.w2, 30), w3 = num(d.w3, 60), dat = d.diemDat === '' || d.diemDat == null ? 4 : +d.diemDat;
    title(ws, 'BẢNG ĐIỂM HỌC PHẦN' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), [d.lop && 'Lớp: ' + d.lop, d.hocKy && 'Học kỳ: ' + d.hocKy, d.gv && 'Giảng viên: ' + d.gv].filter(Boolean).join('   ·   ') || 'Lớp: ...', 11);
    ws.getCell('A3').value = `Điểm học phần = Chuyên cần × ${w1}% + Giữa kỳ × ${w2}% + Cuối kỳ × ${w3}%. Đạt khi từ ${dat} điểm. Nhập điểm thang 10 vào các cột màu trắng.` + (w1 + w2 + w3 !== 100 ? ` Lưu ý: tổng trọng số đang là ${w1 + w2 + w3}%, chưa đủ 100%.` : '') + (w3 < 50 ? ' Lưu ý: khóa tuyển sinh từ 2026 theo Thông tư 56/2026/TT-BGDĐT cần trọng số thi cuối kỳ tối thiểu 50%.' : '');
    ws.getCell('A3').font = { name: FONT, size: 11, italic: true }; ws.mergeCells('A3:K3'); ws.getCell('A3').alignment = { wrapText: true, vertical: 'top' }; ws.getRow(3).height = 32;
    head(ws, 5, ['STT', 'Mã SV', 'Họ đệm', 'Tên', 'Chuyên cần', 'Giữa kỳ', 'Cuối kỳ', 'Điểm học phần', 'Điểm chữ', 'Điểm hệ 4', 'Kết quả']);
    const r6 = ws.getRow(6); r6.getCell(4).value = 'Trọng số'; [w1, w2, w3].forEach((v, i) => { const c = r6.getCell(5 + i); c.value = v / 100; c.numFmt = '0%'; });
    for (let i = 1; i <= 11; i++) { const c = r6.getCell(i); c.font = { name: FONT, italic: true, size: 11 }; c.alignment = { horizontal: 'center' }; c.border = box; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4F4F1' } }; }
    const ds = docDS(d.danhSach); const n = Math.max(ds.length, +d.soDong || 0, 1);
    const first = 7, last = first + n - 1;
    for (let i = 0; i < n; i++) {
      const r = first + i, row = ws.getRow(r), sv = ds[i] || { ma: '', ten: '' }, [ho, ten] = tachTen(sv.ten);
      row.getCell(1).value = i + 1; row.getCell(2).value = sv.ma; row.getCell(3).value = ho; row.getCell(4).value = ten;
      (sv.diem || []).slice(0, 3).forEach((v, j) => { const x = soVN(v); if (isFinite(x)) row.getCell(5 + j).value = x; });
      row.getCell(8).value = { formula: `IF(COUNT(E${r}:G${r})<3,"",ROUND(E${r}*$E$6+F${r}*$F$6+G${r}*$G$6,1))` };
      row.getCell(9).value = { formula: `IF(H${r}="","",IF(H${r}>=8.5,"A",IF(H${r}>=7,"B",IF(H${r}>=5.5,"C",IF(H${r}>=4,"D","F")))))` };
      row.getCell(10).value = { formula: `IF(I${r}="","",IF(I${r}="A",4,IF(I${r}="B",3,IF(I${r}="C",2,IF(I${r}="D",1,0)))))` };
      row.getCell(11).value = { formula: `IF(H${r}="","",IF(H${r}>=${dat},"Đạt","Không đạt"))` };
      for (let c = 1; c <= 11; c++) { const x = row.getCell(c); x.border = box; x.font = { name: FONT, size: 12 }; if (c !== 3 && c !== 4) x.alignment = { horizontal: 'center' }; if (c >= 8) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4F4F1' } }; }
      [5, 6, 7].forEach(c => { row.getCell(c).numFmt = '0.0'; row.getCell(c).dataValidation = { type: 'decimal', operator: 'between', formulae: [0, 10], allowBlank: true, showErrorMessage: true, errorTitle: 'Điểm không hợp lệ', error: 'Nhập điểm từ 0 đến 10.' }; });
      row.getCell(8).numFmt = '0.0';
    }
    ws.addConditionalFormatting({ ref: `K${first}:K${last}`, rules: [{ type: 'containsText', operator: 'containsText', text: 'Không', style: { font: { color: { argb: 'FFB00020' }, bold: true } } }] });
    let s = last + 2;
    const sum = (label, f, fmt) => { ws.getCell(`C${s}`).value = label; ws.getCell(`C${s}`).font = { name: FONT, bold: true, size: 12 }; const c = ws.getCell(`E${s}`); c.value = { formula: f }; c.font = { name: FONT, size: 12 }; if (fmt) c.numFmt = fmt; s++; };
    sum('Sĩ số', `COUNTA(D${first}:D${last})`);
    sum('Đã có điểm', `COUNT(H${first}:H${last})`);
    sum('Số sinh viên đạt', `COUNTIF(K${first}:K${last},"Đạt")`);
    sum('Tỷ lệ đạt (trên số đã có điểm)', `IFERROR(E${s - 1}/E${s - 2},0)`, '0.0%');
    sum('Điểm trung bình lớp', `IFERROR(AVERAGE(H${first}:H${last}),"")`, '0.00');
    ['A', 'B', 'C', 'D', 'F'].forEach(k => sum('Số điểm ' + k, `COUNTIF(I${first}:I${last},"${k}")`));
    [6, 15, 22, 10, 11, 10, 10, 13, 10, 10, 13].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    ws.views = [{ state: 'frozen', xSplit: 4, ySplit: 6 }];
    return out(wb);
  }

  async function diemDanh(d) {
    const wb = wbNew(), nb = Math.min(Math.max(+d.soBuoi || 15, 1), 60), max = d.vangToiDa === '' || d.vangToiDa == null ? Math.floor(nb * 0.2) : +d.vangToiDa;
    const ws = wb.addWorksheet('Điểm danh', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '5:5' } });
    const cols = 4 + nb + 2;
    title(ws, 'DANH SÁCH ĐIỂM DANH' + (d.lop ? ' LỚP ' + d.lop.toUpperCase() : ''), [d.hocPhan && 'Học phần: ' + d.hocPhan, d.gv && 'Giảng viên: ' + d.gv].filter(Boolean).join('   ·   ') || 'Học phần: ...', cols);
    ws.getCell('A3').value = `Ghi V nếu vắng không phép, P nếu vắng có phép. Ô tổng tô đỏ khi vắng quá ${max} buổi.`; ws.getCell('A3').font = { name: FONT, size: 11, italic: true };
    const hd = ['STT', 'Mã SV', 'Họ đệm', 'Tên']; for (let i = 1; i <= nb; i++) hd.push('B' + i); hd.push('Vắng không phép', 'Vắng có phép');
    head(ws, 5, hd); ws.getRow(5).height = 50;
    const ds = docDS(d.danhSach), n = Math.max(ds.length, 1), first = 6, last = first + n - 1, a = colL(5), b = colL(4 + nb), cV = colL(5 + nb), cP = colL(6 + nb);
    for (let i = 0; i < n; i++) {
      const r = first + i, row = ws.getRow(r), sv = ds[i] || { ma: '', ten: '' }, [ho, ten] = tachTen(sv.ten);
      row.getCell(1).value = i + 1; row.getCell(2).value = sv.ma; row.getCell(3).value = ho; row.getCell(4).value = ten;
      (sv.diem || []).forEach((v, j) => { const m = /^([VP])(\d*)$/i.exec(v), c = m && (m[2] ? +m[2] : j + 1); if (c >= 1 && c <= nb) row.getCell(4 + c).value = m[1].toUpperCase(); });
      row.getCell(5 + nb).value = { formula: `COUNTIF(${a}${r}:${b}${r},"V")` };
      row.getCell(6 + nb).value = { formula: `COUNTIF(${a}${r}:${b}${r},"P")` };
      for (let c = 1; c <= cols; c++) { const x = row.getCell(c); x.border = box; x.font = { name: FONT, size: 12 }; if (c !== 3 && c !== 4) x.alignment = { horizontal: 'center' }; if (c >= 5 && c <= 4 + nb) x.dataValidation = { type: 'list', allowBlank: true, formulae: ['"V,P"'], showErrorMessage: true, error: 'Chỉ ghi V hoặc P.' }; }
    }
    ws.addConditionalFormatting({ ref: `${cV}${first}:${cV}${last}`, rules: [{ type: 'cellIs', operator: 'greaterThan', formulae: [max], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF8C7C7' } }, font: { bold: true } } }] });
    ws.getColumn(1).width = 5; ws.getColumn(2).width = 14; ws.getColumn(3).width = 22; ws.getColumn(4).width = 9;
    for (let i = 5; i <= 4 + nb; i++) ws.getColumn(i).width = 4.5; ws.getColumn(5 + nb).width = 10; ws.getColumn(6 + nb).width = 10;
    ws.views = [{ state: 'frozen', xSplit: 4, ySplit: 5 }];
    return out(wb);
  }

  async function lichTuan(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Lịch tuần', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    let st = new Date(); if (d.tuTuan && /^\d{4}-\d{2}-\d{2}$/.test(d.tuTuan)) { const [y, m, dd] = d.tuTuan.split('-').map(Number); st = new Date(y, m - 1, dd); }
    const day = (st.getDay() + 6) % 7; st.setDate(st.getDate() - day);
    const en = new Date(st); en.setDate(st.getDate() + 6);
    const f = x => pad(x.getDate()) + '/' + pad(x.getMonth() + 1) + '/' + x.getFullYear();
    title(ws, 'LỊCH CÔNG TÁC TUẦN' + (d.donVi ? ' - ' + d.donVi.toUpperCase() : ''), `Từ ngày ${f(st)} đến ngày ${f(en)}`, 7);
    head(ws, 4, ['Thứ, ngày', 'Buổi', 'Thời gian', 'Nội dung công việc', 'Địa điểm', 'Chủ trì / Thành phần', 'Ghi chú']);
    const ten = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
    // Mỗi dòng: thứ | buổi | giờ | nội dung | địa điểm | chủ trì | ghi chú
    const viec = {}; lines(d.viec).forEach(l => { const p = l.split(/\t|\|/).map(x => x.trim()), t = docThu(String(p[0]).replace(/^thứ\s*/i, '').replace(/^chủ\s*nhật$/i, 'cn'))[0]; if (t == null) return; const k = t + (/^c/i.test(p[1] || '') ? 'c' : 's'); (viec[k] = viec[k] || []).push(p.slice(2)); });
    let r = 5;
    ten.forEach((t, i) => {
      const x = new Date(st); x.setDate(st.getDate() + i);
      ws.mergeCells(r, 1, r + 1, 1); const c = ws.getCell(r, 1); c.value = t + '\n' + f(x); c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.font = { name: FONT, bold: true, size: 12 };
      ['Sáng', 'Chiều'].forEach((b, k) => { const row = ws.getRow(r + k), V = viec[(i === 6 ? 0 : i + 1) + (k ? 'c' : 's')] || []; row.getCell(2).value = b; row.height = Math.max(36, 34 * V.length); for (let j = 0; j < 5; j++) if (V.some(v => v[j])) row.getCell(3 + j).value = V.map(v => v[j] || '').join('\n'); for (let cc = 1; cc <= 7; cc++) { const y = row.getCell(cc); y.border = box; if (cc > 1) y.font = { name: FONT, size: 12 }; if (cc <= 3) y.alignment = { ...(y.alignment || {}), horizontal: 'center', vertical: 'middle', wrapText: true }; else y.alignment = { vertical: 'middle', wrapText: true }; } });
      r += 2;
    });
    ws.pageSetup.fitToHeight = 1;
    [14, 8, 11, 48, 16, 22, 14].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    ws.views = [{ state: 'frozen', ySplit: 4 }];
    return out(wb);
  }

  async function tienDo(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Tiến độ', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    title(ws, 'THEO DÕI TIẾN ĐỘ CÔNG VIỆC' + (d.tenViec ? ': ' + d.tenViec.toUpperCase() : ''), 'Trạng thái chọn trong danh sách. Việc quá hạn chưa xong tự tô đỏ.', 8);
    head(ws, 4, ['STT', 'Công việc', 'Người phụ trách', 'Bắt đầu', 'Hạn hoàn thành', 'Trạng thái', '% hoàn thành', 'Ghi chú']);
    const vs = lines(d.congViec); const n = Math.max(vs.length, 10);
    for (let i = 0; i < n; i++) {
      const r = 5 + i, row = ws.getRow(r); row.getCell(1).value = i + 1;
      if (vs[i]) { const p = vs[i].split(/\t|;/).map(x => x.trim()); row.getCell(2).value = p[0]; if (p[1]) row.getCell(3).value = p[1]; [p[2], p[3]].forEach((v, j) => { const x = v && docNgay(v); if (x) row.getCell(4 + j).value = new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())); }); }
      const tt = vs[i] ? vs[i].split(/\t|;/).map(x => x.trim()) : [], pt = soVN(String(tt[5] || '').replace('%', '')); row.getCell(6).value = /^(Đang làm|Xong)$/i.test(tt[4] || '') ? tt[4] : 'Chưa làm'; if (isFinite(pt)) row.getCell(7).value = pt / 100; if (tt[6]) row.getCell(8).value = tt[6];
      for (let c = 1; c <= 8; c++) { const x = row.getCell(c); x.border = box; x.font = { name: FONT, size: 12 }; if ([1, 4, 5, 6, 7].includes(c)) x.alignment = { horizontal: 'center' }; }
      row.getCell(4).numFmt = 'dd/mm/yyyy'; row.getCell(5).numFmt = 'dd/mm/yyyy'; row.getCell(7).numFmt = '0%';
      row.getCell(6).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Chưa làm,Đang làm,Xong"'] };
      row.getCell(7).dataValidation = { type: 'decimal', operator: 'between', formulae: [0, 1], allowBlank: true, showErrorMessage: true, error: 'Nhập từ 0% đến 100%.' };
    }
    const last = 4 + n;
    ws.addConditionalFormatting({ ref: `A5:H${last}`, rules: [
      { type: 'expression', formulae: [`AND($E5<>"",$E5<TODAY(),$F5<>"Xong")`], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF8C7C7' } } } },
      { type: 'expression', formulae: [`$F5="Xong"`], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFD9EFD9' } } } }] });
    [6, 44, 20, 13, 15, 13, 13, 24].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    ws.views = [{ state: 'frozen', ySplit: 4 }];
    return out(wb);
  }

  // Chèn biểu đồ cột vào sheet 1 của file xlsx (ExcelJS chưa tạo được biểu đồ nên tự viết phần XML)
  const xe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  async function addChart(buf, o) {
    const Z = lib('JSZip'), z = await Z.loadAsync(buf), sh = "'" + o.sheet.replace(/'/g, "''") + "'";
    const pts = (a, num) => a.map((v, i) => `<c:pt idx="${i}"><c:v>${num ? v : xe(v)}</c:v></c:pt>`).join('');
    const ttl = t => `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${xe(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>`;
    const chart = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart>' +
      `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1400" b="1"/></a:pPr><a:r><a:rPr lang="vi-VN" sz="1400" b="1"/><a:t>${xe(o.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>` +
      '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>' +
      '<c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>Số bài</c:v></c:tx><c:spPr><a:solidFill><a:srgbClr val="2B2B2B"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>' +
      '<c:dLbls><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>' +
      `<c:cat><c:strRef><c:f>${xe(sh)}!$${o.catCol}$${o.r1}:$${o.catCol}$${o.r2}</c:f><c:strCache><c:ptCount val="${o.cats.length}"/>${pts(o.cats)}</c:strCache></c:strRef></c:cat>` +
      `<c:val><c:numRef><c:f>${xe(sh)}!$${o.valCol}$${o.r1}:$${o.valCol}$${o.r2}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${o.vals.length}"/>${pts(o.vals, 1)}</c:numCache></c:numRef></c:val></c:ser>` +
      '<c:gapWidth val="60"/><c:axId val="111"/><c:axId val="222"/></c:barChart>' +
      `<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/>${ttl('Khoảng điểm')}<c:numFmt formatCode="General" sourceLinked="0"/><c:tickLblPos val="nextTo"/><c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/></c:catAx>` +
      `<c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>${ttl('Số bài')}<c:numFmt formatCode="0" sourceLinked="0"/><c:tickLblPos val="nextTo"/><c:crossAx val="111"/><c:crosses val="autoZero"/><c:crossBetween val="between"/><c:majorUnit val="1"/></c:valAx>` +
      '</c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>';
    const drawing = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor>' +
      `<xdr:from><xdr:col>${o.at[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${o.at[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>` +
      `<xdr:to><xdr:col>${o.at[2]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${o.at[3]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>` +
      '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Biểu đồ phổ điểm"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>';
    const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const PKG = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
    z.file('xl/charts/chart1.xml', chart);
    z.file('xl/drawings/drawing1.xml', drawing);
    z.file('xl/drawings/_rels/drawing1.xml.rels', PKG + `<Relationship Id="rId1" Type="${REL}/chart" Target="../charts/chart1.xml"/></Relationships>`);
    const rp = 'xl/worksheets/_rels/sheet1.xml.rels', rid = 'rIdChart1', relLine = `<Relationship Id="${rid}" Type="${REL}/drawing" Target="../drawings/drawing1.xml"/>`;
    const old = z.file(rp) ? await z.file(rp).async('string') : null;
    z.file(rp, old ? old.replace('</Relationships>', relLine + '</Relationships>') : PKG + relLine + '</Relationships>');
    let ws = await z.file('xl/worksheets/sheet1.xml').async('string');
    if (!/xmlns:r=/.test(ws)) ws = ws.replace('<worksheet ', `<worksheet xmlns:r="${REL}" `);
    const tag = `<drawing r:id="${rid}"/>`;
    const m = /<(legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)[\s>/]/.exec(ws);
    ws = m ? ws.slice(0, m.index) + tag + ws.slice(m.index) : ws.replace('</worksheet>', tag + '</worksheet>');
    z.file('xl/worksheets/sheet1.xml', ws);
    let ct = await z.file('[Content_Types].xml').async('string');
    ct = ct.replace('</Types>', '<Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>');
    z.file('[Content_Types].xml', ct);
    return repack(await z.generateAsync({ type: 'uint8array' }), MIME.xlsx);
  }

  // Thống kê điểm: trả về file Excel gồm số liệu tổng hợp, phổ điểm và danh sách điểm
  async function thongKe(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Thống kê', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1 } }), sc = (d.diem || []).filter(x => isFinite(x));
    title(ws, 'THỐNG KÊ ĐIỂM' + (d.ten ? ': ' + d.ten.toUpperCase() : ''), 'Biểu đồ phổ điểm ở bên phải. Khoảng 6-7 gồm điểm từ 6 đến dưới 7; khoảng 9-10 gồm cả điểm 10.', 15);
    const n = sc.length, last = 4 + n;
    head(ws, 4, ['Điểm']); sc.forEach((v, i) => { const c = ws.getCell(5 + i, 1); c.value = v; c.numFmt = '0.0'; c.border = box; });
    const lab = (r, t, f, fmt) => { const a = ws.getCell(r, 3), b = ws.getCell(r, 4); a.value = t; a.font = { name: FONT, bold: true, size: 12 }; b.value = { formula: f }; if (fmt) b.numFmt = fmt; a.border = box; b.border = box; };
    const R = `A5:A${Math.max(last, 5)}`, dat = d.diemDat == null || d.diemDat === '' ? 4 : +d.diemDat;
    head(ws, 4, ['Điểm', '', 'Chỉ số', 'Giá trị']);
    lab(5, 'Số bài', `COUNT(${R})`); lab(6, 'Điểm trung bình', `IFERROR(AVERAGE(${R}),"")`, '0.00'); lab(7, 'Trung vị', `IFERROR(MEDIAN(${R}),"")`, '0.00');
    lab(8, 'Cao nhất', `IFERROR(MAX(${R}),"")`, '0.0'); lab(9, 'Thấp nhất', `IFERROR(MIN(${R}),"")`, '0.0'); lab(10, 'Độ lệch chuẩn', `IFERROR(STDEV(${R}),"")`, '0.00');
    lab(11, `Số bài đạt (từ ${dat})`, `COUNTIF(${R},">=${dat}")`); lab(12, 'Tỷ lệ đạt', `IFERROR(D11/D5,0)`, '0.0%');
    const h2 = ws.getRow(14); ['Khoảng điểm', 'Số bài', 'Tỷ lệ'].forEach((t, i) => { const c = h2.getCell(3 + i); c.value = t; c.font = { name: FONT, bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE4E4E0' } }; c.border = box; });
    for (let b = 0; b < 10; b++) { const r = 15 + b, lo = b, hi = b + 1; ws.getCell(r, 3).value = `${lo}-${hi}`; ws.getCell(r, 4).value = { formula: b === 9 ? `COUNTIFS(${R},">=9",${R},"<=10")` : `COUNTIFS(${R},">=${lo}",${R},"<${hi}")` }; ws.getCell(r, 5).value = { formula: `IFERROR(D${r}/$D$5,0)` }; ws.getCell(r, 5).numFmt = '0.0%'; [3, 4, 5].forEach(c => { ws.getCell(r, c).border = box; }); }
    [8, 3, 22, 12, 10].forEach((x, i) => { ws.getColumn(i + 1).width = x; });
    const cats = [], vals = [];
    for (let b = 0; b < 10; b++) { cats.push(`${b}-${b + 1}`); vals.push(sc.filter(v => b === 9 ? v >= 9 && v <= 10 : v >= b && v < b + 1).length); }
    const buf = await wb.xlsx.writeBuffer();
    return addChart(buf, { sheet: 'Thống kê', title: 'Phổ điểm' + (d.ten ? ' - ' + d.ten : ''), catCol: 'C', valCol: 'D', r1: 15, r2: 24, cats, vals, at: [6, 3, 15, 22] });
  }

  /* ---------- TIỆN ÍCH MỚI ---------- */
  // Số ngẫu nhiên có hạt giống: cùng nội dung, cùng mã đề thì lần tải nào cũng ra một đề.
  function rng(seed) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // Đọc ngân hàng câu trắc nghiệm. Đáp án đúng đánh dấu * trước chữ cái, hoặc ghi ở ô đáp án dạng "Câu 1: C".
  function docCauTN(text, dapAn) {
    const qs = []; let cur = null;
    lines(text).forEach(l => {
      const t = l.trim(), mq = /^Câu\s*\d+\s*(\([^)]*\))?\s*[:.]?\s*(.*)$/i.exec(t), mo = /^(\*?)\s*([A-Fa-f])\s*[.)]\s*(.*)$/.exec(t);
      if (mq) { cur = { diem: mq[1] || '', stem: [mq[2]], opts: [], dung: -1 }; qs.push(cur); }
      else if (mo && cur) { if (mo[1]) cur.dung = cur.opts.length; cur.opts.push(mo[3]); }
      else if (cur) { if (cur.opts.length) cur.opts[cur.opts.length - 1] += ' ' + t; else cur.stem.push(t); }
    });
    const key = {}; String(dapAn || '').replace(/Câu\s*(\d+)\s*[:.]?\s*([A-F])\b/gi, (m, n, c) => { key[+n] = c.toUpperCase().charCodeAt(0) - 65; });
    qs.forEach((q, i) => { if (q.dung < 0 && key[i + 1] != null && key[i + 1] < q.opts.length) q.dung = key[i + 1];
      // Không đảo phương án kiểu "Tất cả đều đúng", "Cả A và B" vì thứ tự có ý nghĩa.
      q.coDinh = q.opts.some(o => /^(cả|tất cả|không có|không phương án|đều)(\s|$)|\b(A|B|C|D)\s+(và|hoặc)\s+(A|B|C|D)\b|đều đúng|đều sai/i.test(o.trim())); });
    return qs;
  }
  // Các mã đề: mỗi mã gồm danh sách câu đã đảo và đáp án đúng theo vị trí mới.
  function tronVersions(d) {
    const qs = docCauTN(d.cauHoi, d.dapAn), soMa = Math.min(Math.max(parseInt(d.soMa, 10) || 4, 1), 12), ma0 = parseInt(d.maBatDau, 10) || 101, daoPA = d.daoPA !== 'khong', daoCau = d.daoCau !== 'khong', L = 'ABCDEF';
    const vs = [];
    for (let m = 0; m < soMa; m++) {
      const ma = String(ma0 + m), r = rng((d.cauHoi || '') + '|' + ma), order = daoCau ? shuffle(qs.map((_, i) => i), r) : qs.map((_, i) => i);
      vs.push({ ma, items: order.map(qi => { const q = qs[qi], po = daoPA && !q.coDinh ? shuffle(q.opts.map((_, i) => i), r) : q.opts.map((_, i) => i), pos = po.indexOf(q.dung);
        return { goc: qi + 1, diem: q.diem, stem: q.stem.join(' '), opts: po.map(i => q.opts[i]), ans: pos < 0 ? '?' : L[pos] }; }) });
    }
    return { qs, vs, miss: qs.filter(q => q.dung < 0).length };
  }
  function tronDe(d) {
    const w = W(), C = w.C, D = w.D, T = tronVersions(d), qs = T.qs, soMa = T.vs.length, L = 'ABCDEF', sections = [], bang = [];
    T.vs.forEach(v => {
      const ma = v.ma, k = [], left = [], right = [];
      if (d.coQuan) left.push(w.para(w.run(d.coQuan.toUpperCase(), { size: 12 }), { al: C }));
      left.push(w.para(w.run((d.donVi || 'TÊN KHOA').toUpperCase(), { size: 12, b: true }), { al: C }));
      if (d.boMon) left.push(w.para(w.run(d.boMon, { size: 12, b: true }), { al: C }));
      left.push(w.rule(w.mm(18), w.mm(18)));
      right.push(w.para(w.run((d.tenDe || 'ĐỀ THI TRẮC NGHIỆM').toUpperCase(), { size: 13, b: true }), { al: C }));
      right.push(w.para(w.run('Học phần: ' + (d.hocPhan || '...'), { size: 13, b: true }), { al: C }));
      right.push(w.para(w.run(`Thời gian làm bài: ${d.thoiGian || '...'} phút   ·   Mã đề: ${ma}`, { size: 12, i: true }), { al: C }));
      k.push(w.grid([left, right], [w.mm(65), w.TW - w.mm(65)]));
      k.push(w.para(w.run('Họ và tên: ..................................................   Mã SV: ........................   Lớp: ...................', { size: 13 }), { before: 200, after: 120 }));
      v.items.forEach((q, n) => {
        k.push(w.para([w.run(`Câu ${n + 1}${q.diem ? ' ' + q.diem : ''}: `, { size: 13, b: true }), w.run(q.stem, { size: 13 })], { al: w.J, before: 140, after: 40, line: 264, keepNext: true }));
        k.push(...dongPA(w, q.opts.map((o, j) => `${L[j]}. ${o}`), w.mm(170)));
      });
      k.push(w.para(w.run('--- HẾT ---', { size: 13, b: true }), { al: C, before: 240 }));
      bang.push({ ma, ans: v.items.map(x => x.ans) });
      sections.push({ properties: { page: { size: w.page.size, margin: { top: w.mm(20), bottom: w.mm(20), left: w.mm(20), right: w.mm(20) }, pageNumbers: { start: 1 } } }, footers: chanTrang(w, ma), children: k });
    });
    // Trang đáp án: hàng là câu, cột là mã đề.
    const TWd = w.mm(170), cw = Math.floor((TWd - w.mm(18)) / soMa), cws = [w.mm(18), ...bang.map(() => cw)];
    const tc = (t, i, b) => new D.TableCell({ width: { size: cws[i], type: D.WidthType.DXA }, borders: w.SBc, shading: b ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E6E6E2' } : undefined, children: [w.para(w.run(String(t), { size: 12, b }), { al: C })] });
    const trs = [new D.TableRow({ cantSplit: true, tableHeader: true, children: [tc('Câu', 0, true), ...bang.map((x, i) => tc('Mã ' + x.ma, i + 1, true))] })];
    qs.forEach((_, n) => trs.push(new D.TableRow({ cantSplit: true, children: [tc(n + 1, 0, true), ...bang.map((x, i) => tc(x.ans[n], i + 1))] })));
    const miss = T.miss;
    const kk = [w.para(w.run('BẢNG ĐÁP ÁN CÁC MÃ ĐỀ', { size: 14, b: true }), { al: C, after: 60 }), w.para(w.run((d.hocPhan || '') + ` · ${qs.length} câu · ${soMa} mã đề`, { size: 12, i: true }), { al: C, after: 160 })];
    if (miss) kk.push(w.para(w.run(`Có ${miss} câu chưa đánh dấu đáp án đúng, ghi dấu "?" trong bảng.`, { size: 12, i: true }), { after: 120 }));
    kk.push(w.Tbl({ rows: trs, width: { size: TWd, type: D.WidthType.DXA }, columnWidths: cws, layout: D.TableLayoutType.FIXED }));
    sections.push({ properties: { page: { size: w.page.size, margin: { top: w.mm(20), bottom: w.mm(20), left: w.mm(20), right: w.mm(20) } } }, footers: { default: new D.Footer({ children: [new D.Paragraph({ children: [] })] }) }, children: kk });
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: 'Trộn đề ' + (d.hocPhan || ''), styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections });
    return pack(doc);
  }

  // Bảng dán từ Excel: dòng đầu là tiêu đề cột.
  function docBang(s) { const ls = String(s || '').split(/\r?\n/).filter(l => l.trim()); if (!ls.length) return { cols: [], rows: [] };
    const sep = ls[0].includes('\t') ? '\t' : ls[0].includes(';') ? ';' : ',', sp = l => l.split(sep).map(x => x.trim());
    return { cols: sp(ls[0]), rows: ls.slice(1).map(sp) }; }
  function phieuDiem(d) {
    const w = W(), C = w.C, D = w.D, bg = docBang(d.bang), cols = bg.cols.length ? bg.cols : ['Mã SV', 'Họ và tên', 'Điểm'], rows = bg.rows, k = [], mot = d.cachIn === 'mot'; let ngat = null;
    const ds = rows.length ? rows : [cols.map(() => '')];
    ds.forEach((r, idx) => {
      const blk = [];
      blk.push(w.grid([[w.para(w.run((d.donVi || 'TÊN KHOA').toUpperCase(), { size: 12, b: true }))], [w.para(w.run([d.hocKy && 'Học kỳ: ' + d.hocKy].filter(Boolean).join(''), { size: 12, i: true }), { al: D.AlignmentType.RIGHT })]], [w.TW / 2, w.TW / 2]));
      blk.push(w.para(w.run((d.tieuDe || 'PHIẾU BÁO ĐIỂM').toUpperCase(), { size: 14, b: true }), { al: C, before: 120 }));
      if (d.hocPhan || d.lop) blk.push(w.para(w.run([d.hocPhan && 'Học phần: ' + d.hocPhan, d.lop && 'Lớp: ' + d.lop].filter(Boolean).join('   ·   '), { size: 13 }), { al: C, after: 120 }));
      const cw = [w.mm(60), w.TW - w.mm(60)];
      const tr = (a, b, bold) => new D.TableRow({ cantSplit: true, children: [a, b].map((t, i) => new D.TableCell({ width: { size: cw[i], type: D.WidthType.DXA }, borders: w.SBc, shading: i === 0 ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'F0F0EC' } : undefined, children: [w.para(w.run(String(t == null ? '' : t), { size: 13, b: bold || i === 0 }), { before: 40, after: 40 })] })) });
      blk.push(w.Tbl({ rows: cols.map((c, i) => tr(c, r[i])), width: { size: w.TW, type: D.WidthType.DXA }, columnWidths: cw, layout: D.TableLayoutType.FIXED }));
      if (d.ghiChu) blk.push(w.para(w.run(d.ghiChu, { size: 12, i: true }), { before: 100 }));
      blk.push(w.grid([[w.para(w.run(''))], [w.para(w.run(ngayChu(d.diaDanh, d.ngay), { size: 12, i: true }), { al: C, before: 120 }), w.para(w.run('GIẢNG VIÊN', { size: 12, b: true }), { al: C, after: mot ? 900 : 500 }), w.para(w.run(d.gv || '', { size: 12, b: true }), { al: C })]], [w.TW / 2, w.TW / 2]));
      if (idx < ds.length - 1) {
        if (mot) { ngat = new D.Paragraph({ children: [new D.PageBreak()] }); blk.push(ngat); }
        else blk.push(w.para(w.run('- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -', { size: 10 }), { al: C, before: 200, after: 200 }));
      }
      k.push(w.grid([[...blk.filter(x => x !== ngat), w.para(w.run('', { size: 2 }))]], [w.TW]));
      if (ngat) k.push(ngat); ngat = null;
    });
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: d.tieuDe || 'Phiếu báo điểm', styles: { default: { document: { run: { font: FONT, size: 26 } } } }, sections: [{ properties: { page: w.page }, children: k }] });
    return pack(doc);
  }

  // Ngày: đọc "dd/mm/yyyy", "dd/mm" (năm lấy theo ngày bắt đầu), khoảng "a - b".
  const ymd = x => x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate());
  const dmy = x => pad(x.getDate()) + '/' + pad(x.getMonth() + 1) + '/' + x.getFullYear();
  function docNgay(s, nam) { const m = /^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/.exec(String(s).trim()); if (m) { let y = m[3] ? +m[3] : nam; if (y < 100) y += 2000; const x = new Date(y, +m[2] - 1, +m[1]); return x.getMonth() === +m[2] - 1 ? x : null; }
    const i = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim()); return i ? new Date(+i[1], +i[2] - 1, +i[3]) : null; }
  function docNgayNghi(text, nam, tu) { const set = {}, ghi = {}; lines(text).forEach(l => { const m = /^\s*(\d{4}-\d{2}-\d{2}|\d{1,2}[\/.]\d{1,2}(?:[\/.]\d{2,4})?)(?:\s*(?:-|–|đến)\s*(\d{4}-\d{2}-\d{2}|\d{1,2}[\/.]\d{1,2}(?:[\/.]\d{2,4})?))?\s*(.*)$/.exec(l); if (!m) return;
      let a = docNgay(m[1], nam), b = m[2] ? docNgay(m[2], nam) : a; if (!a || !b) return;
      // Ngày không ghi năm mà rơi trước ngày bắt đầu thì hiểu là năm sau (ví dụ học kỳ từ tháng 12 sang tháng 1).
      if (tu && !/\d[\/.-]\d{2,4}$/.test(m[1].replace(/^\d{1,2}[\/.-]\d{1,2}$/, '')) && /^\d{1,2}[\/.-]\d{1,2}$/.test(m[1].trim()) && a < tu) { a = new Date(a); a.setFullYear(a.getFullYear() + 1); if (b < a) { b = new Date(b); b.setFullYear(b.getFullYear() + 1); } } for (let x = new Date(a); x <= b; x.setDate(x.getDate() + 1)) { set[ymd(x)] = 1; ghi[ymd(x)] = m[3].trim() || 'Nghỉ'; } });
    return { set, ghi }; }
  // Đếm ngày làm việc từ a đến b (tính cả hai đầu). thu7: có tính thứ Bảy là ngày làm việc không.
  function demNgay(a, b, nghiText, thu7) {
    const A = docNgay(a), B = docNgay(b); if (!A || !B || B < A) return null;
    const { set } = docNgayNghi(nghiText, A.getFullYear(), A); let tong = 0, lv = 0, nghiLe = 0;
    for (let x = new Date(A); x <= B; x.setDate(x.getDate() + 1)) { tong++; const wd = x.getDay(), cuoiTuan = wd === 0 || (wd === 6 && !thu7); if (cuoiTuan) continue; if (set[ymd(x)]) { nghiLe++; continue; } lv++; }
    return { tong, lamViec: lv, nghiLe, tuan: Math.round(tong / 7 * 10) / 10 };
  }
  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  function docThu(s) { const out = []; String(s || '').split(/[,;\s]+/).forEach(x => { x = x.trim().toLowerCase(); if (!x) return; const v = /^(cn|chủ nhật|chu nhat|8)$/.test(x) ? 0 : (+x >= 2 && +x <= 7 ? +x - 1 : null); if (v != null && !out.includes(v)) out.push(v); }); return out.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); }
  function lichHocKy(d) {
    const A = docNgay(d.batDau) || (x => { x.setDate(x.getDate() + ((8 - x.getDay()) % 7 || 7)); return x; })(new Date()), A0 = new Date(A.getFullYear(), A.getMonth(), A.getDate()), st = new Date(A0); st.setDate(st.getDate() - ((st.getDay() + 6) % 7)); // về thứ Hai
    const n = Math.min(Math.max(parseInt(d.soTuan, 10) || 15, 1), 52), thu = docThu(d.thu), { set, ghi } = docNgayNghi(d.ngayNghi, st.getFullYear(), A0);
    const weeks = []; let hoc = 0, nghi = 0;
    for (let i = 0; i < n; i++) { const a = new Date(st); a.setDate(a.getDate() + i * 7); const b = new Date(a); b.setDate(b.getDate() + 6);
      const bu = thu.map(t => { const x = new Date(a); x.setDate(x.getDate() + ((t + 6) % 7)); return x; }).filter(x => x >= A0).map(x => { const off = !!set[ymd(x)]; if (off) nghi++; else hoc++; return { x, off, why: ghi[ymd(x)] }; });
      weeks.push({ i: i + 1, a, b, bu }); }
    return { weeks, hoc, nghi, thu, ketThuc: weeks.length ? weeks[weeks.length - 1].b : st };
  }
  async function lichHK(d) {
    const L = lichHocKy(d), wb = wbNew(), ws = wb.addWorksheet('Lịch học kỳ', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '4:4' } });
    title(ws, 'LỊCH HỌC KỲ' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), [d.lop && 'Lớp: ' + d.lop, d.hocKy && 'Học kỳ: ' + d.hocKy, L.thu.length && 'Học vào: ' + L.thu.map(t => THU[t]).join(', ')].filter(Boolean).join('   ·   ') || ' ', 6);
    ws.getCell('A3').value = `${L.weeks.length} tuần, từ ${dmy(L.weeks[0].a)} đến ${dmy(L.ketThuc)}. Số buổi học: ${L.hoc}. Buổi trùng ngày nghỉ: ${L.nghi}.`; ws.mergeCells('A3:F3'); ws.getCell('A3').font = { name: FONT, italic: true, size: 11 };
    head(ws, 4, ['Tuần', 'Từ ngày', 'Đến ngày', 'Ngày học', 'Nội dung', 'Ghi chú']);
    const nd = lines(d.noiDung);
    L.weeks.forEach((x, i) => { const r = ws.getRow(5 + i);
      if (nd[i]) r.getCell(5).value = nd[i].trim();
      r.getCell(1).value = x.i; r.getCell(2).value = dmy(x.a); r.getCell(3).value = dmy(x.b);
      r.getCell(4).value = x.bu.filter(b => !b.off).map(b => THU[b.x.getDay()] + ' ' + dmy(b.x).slice(0, 5)).join('\n');
      r.getCell(6).value = x.bu.filter(b => b.off).map(b => 'Nghỉ ' + THU[b.x.getDay()].toLowerCase() + ' ' + dmy(b.x).slice(0, 5) + (b.why && b.why !== 'Nghỉ' ? ' (' + b.why + ')' : '')).join('\n');
      for (let c = 1; c <= 6; c++) { const k = r.getCell(c); k.border = box; k.font = { name: FONT, size: 12, color: c === 6 && k.value ? { argb: 'FFB00020' } : undefined }; k.alignment = { vertical: 'top', wrapText: true, horizontal: c <= 3 ? 'center' : 'left' }; }
      r.height = Math.max(20, 17 * Math.max(1, x.bu.length)); });
    [7, 12, 12, 20, 40, 26].forEach((v, i) => { ws.getColumn(i + 1).width = v; });
    ws.views = [{ state: 'frozen', ySplit: 4 }];
    return out(wb);
  }

  // Đọc số thành chữ theo cách viết trong văn bản hành chính.
  const CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  function ba(n, full) { const t = Math.floor(n / 100), c = Math.floor(n % 100 / 10), d = n % 10, o = [];
    if (full || t) o.push(CS[t], 'trăm');
    if (c === 0 && d) { if (full || t) o.push('linh'); o.push(CS[d]); }
    else if (c === 1) { o.push('mười'); if (d) o.push(d === 5 ? 'lăm' : CS[d]); }
    else if (c > 1) { o.push(CS[c], 'mươi'); if (d) o.push(d === 1 ? 'mốt' : d === 5 ? 'lăm' : CS[d]); }
    return o.join(' '); }
  function soNguyen(s) { s = s.replace(/^0+(?=\d)/, ''); if (/^0*$/.test(s)) return 'không';
    if (s.length > 9) { const hi = s.slice(0, -9), lo = s.slice(-9), loW = /^0+$/.test(lo) ? '' : soNguyen9(lo, true); return (soNguyen(hi) + ' tỷ ' + loW).trim(); }
    return soNguyen9(s, false); }
  function soNguyen9(s, sau) { const g = []; while (s.length) { g.unshift(+s.slice(-3)); s = s.slice(0, -3); } const U = ['', 'nghìn', 'triệu'], o = [];
    g.forEach((v, i) => { const u = U[g.length - 1 - i]; if (!v) return; o.push(ba(v, sau || o.length > 0) + (u ? ' ' + u : '')); });
    return o.join(' '); }
  // "1.500.000" -> 1500000; "2,5" -> 2.5 (dấu chấm ngăn nghìn, dấu phẩy thập phân như cách viết tiếng Việt)
  function chuanSo(raw) { let s = String(raw || '').replace(/\s/g, ''); const neg = /^-/.test(s); s = s.replace(/^[-+]/, '');
    if (!s) return null;
    if (s.includes(',')) { const [a, b] = s.split(','); if (s.split(',').length > 2) return null; s = a.replace(/\./g, '') + '.' + b; }
    else if ((s.match(/\./g) || []).length > 1 || /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    if (!/^\d+(\.\d+)?$/.test(s)) return null; return { neg, s }; }
  function docSo(raw, o = {}) { const v = chuanSo(raw); if (!v) return '';
    const [a, b] = v.s.split('.'); let t = soNguyen(a);
    if (b && /[1-9]/.test(b)) { const bb = b.replace(/0+$/, ''); t += ' phẩy ' + (bb.startsWith('0') ? bb.split('').map(x => CS[+x]).join(' ') : soNguyen(bb)); }
    if (v.neg) t = 'âm ' + t;
    if (o.dong) t += ' đồng' + (o.chan && !(b && /[1-9]/.test(b)) ? ' chẵn' : '');
    return t.charAt(0).toUpperCase() + t.slice(1) + (o.dong ? '.' : ''); }

  // Kiểm tra nhanh thể thức một file Word theo Nghị định 30/2020/NĐ-CP. files: { tên phần: nội dung chữ }.
  function kiemTraWord(files) {
    const doc = files['word/document.xml'] || '', sty = files['word/styles.xml'] || '', thm = files['word/theme/theme1.xml'] || '', app = files['docProps/app.xml'] || '';
    const at = (s, a) => { const m = new RegExp(a + '="([^"]*)"').exec(s); return m ? m[1] : null; };
    const out = [], ok = (t, good, v) => out.push({ t, good, v });
    const sect = (doc.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/g) || []).pop() || '';
    const pg = /<w:pgSz[^>]*>/.exec(sect), mar = /<w:pgMar[^>]*>/.exec(sect), mm = x => Math.round(+x / 56.7);
    if (pg) { let W = mm(at(pg[0], 'w:w')), H = mm(at(pg[0], 'w:h')); if (W > H) [W, H] = [H, W]; ok('Khổ giấy A4 (210 × 297 mm)', Math.abs(W - 210) <= 2 && Math.abs(H - 297) <= 2, `${W} × ${H} mm`); }
    if (mar) { const g = k => mm(Math.abs(+at(mar[0], 'w:' + k)));
      [['top', 'Lề trên', 20, 25], ['bottom', 'Lề dưới', 20, 25], ['left', 'Lề trái', 30, 35], ['right', 'Lề phải', 15, 20]].forEach(([k, n, lo, hi]) => { const v = g(k); ok(`${n} từ ${lo} đến ${hi} mm`, v >= lo && v <= hi, v + ' mm'); }); }
    const theme = { minor: (/<a:minorFont>\s*<a:latin typeface="([^"]*)"/.exec(thm) || [])[1], major: (/<a:majorFont>\s*<a:latin typeface="([^"]*)"/.exec(thm) || [])[1] };
    const rf = s => { if (!s) return null; const a = at(s, 'w:ascii'); if (a) return a; const t = at(s, 'w:asciiTheme'); return t ? theme[/major/i.test(t) ? 'major' : 'minor'] || null : null; };
    const dd = /<w:docDefaults>[\s\S]*?<\/w:docDefaults>/.exec(sty), nm = /<w:style [^>]*w:styleId="Normal"[\s\S]*?<\/w:style>/.exec(sty);
    const pick = (blk, tag) => { const m = blk && new RegExp('<w:' + tag + '\\b[^>]*>').exec(blk); return m ? m[0] : null; };
    const defFont = rf(pick(nm && nm[0], 'rFonts')) || rf(pick(dd && dd[0], 'rFonts')) || theme.minor || 'Calibri';
    const szAt = s => s ? +at(s, 'w:val') / 2 : null;
    const defSize = szAt(pick(nm && nm[0], 'sz')) || szAt(pick(dd && dd[0], 'sz')) || 10;
    const fonts = {}, sizes = {}; let chars = 0, txt = '';
    (doc.match(/<w:r>[\s\S]*?<\/w:r>|<w:r [\s\S]*?<\/w:r>/g) || []).forEach(r => { const t = (r.match(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g) || []).map(x => x.replace(/<[^>]+>/g, '')).join(''); if (!t.trim()) return; txt += t + ' ';
      const pr = (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(r) || [''])[0], f = rf(pick(pr, 'rFonts')) || defFont, z = szAt(pick(pr, 'sz')) || defSize; fonts[f] = (fonts[f] || 0) + t.length; sizes[z] = (sizes[z] || 0) + t.length; chars += t.length; });
    const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    const fs = top(fonts), tnr = (fonts['Times New Roman'] || 0) / (chars || 1);
    ok('Phông chữ Times New Roman', chars > 0 && tnr >= 0.95, fs.length ? fs.slice(0, 3).map(([f, c]) => `${f} ${Math.round(c / chars * 100)}%`).join(', ') : 'Không đọc được');
    const zs = top(sizes), main = zs.length ? +zs[0][0] : 0;
    ok('Cỡ chữ phần nội dung 13 hoặc 14', main >= 13 && main <= 14, main ? `Cỡ dùng nhiều nhất: ${main}` : 'Không đọc được');
    const T = txt.normalize('NFC').replace(/\s+/g, ' ');
    ok('Có Quốc hiệu "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"', /CỘNG\s*H(?:ÒA|OÀ)\s*XÃ\s*HỘI\s*CHỦ\s*NGHĨA\s*VIỆT\s*NAM/i.test(T), '');
    ok('Có Tiêu ngữ "Độc lập - Tự do - Hạnh phúc"', /Độc\s*lập\s*[-–]\s*Tự\s*do\s*[-–]\s*Hạnh\s*phúc/i.test(T), '');
    ok('Có phần "Nơi nhận"', /Nơi\s*nhận/i.test(T), '');
    const pages = +((/<Pages>(\d+)<\/Pages>/.exec(app) || [])[1] || 0), hdr = Object.keys(files).filter(k => /^word\/header\d*\.xml$/.test(k)).some(k => /PAGE/.test(files[k]));
    const titlePg = /<w:titlePg(\s|\/|>)/.test(sect) && !/<w:titlePg w:val="(0|false)"/.test(sect);
    if (pages > 1 || hdr) ok('Số trang giữa lề trên, trang đầu không hiện số', hdr && titlePg, hdr ? (titlePg ? 'Có số trang ở đầu trang, trang đầu để trống' : 'Có số trang nhưng trang đầu cũng hiện số') : `Văn bản ${pages} trang, chưa thấy số trang ở đầu trang`);
    return { items: out, pages, chars };
  }

  // Đọc ô Excel (ExcelJS) thành chữ: công thức lấy kết quả, số lẻ viết dấu phẩy.
  function oChu(v) { if (v == null) return ''; if (v instanceof Date) return dmy(v);
    if (typeof v === 'object') { if ('result' in v) return oChu(v.result); if (v.richText) return v.richText.map(x => x.text).join(''); if (v.text != null) return String(v.text); if (v.error) return ''; return ''; }
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ',');
    return String(v).replace(/[\t\r\n]+/g, ' ').trim(); }
  const nonEmpty = r => r.filter(x => String(x).trim() !== '').length;
  // Bảng điểm: bỏ các dòng tiêu đề trường, lớp ở trên; dòng tiêu đề cột là dòng đầu có từ một nửa số cột trở lên.
  function bangTuDong(rows) { rows = rows.map(r => r.map(x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ').trim())).filter(r => nonEmpty(r));
    if (!rows.length) return ''; const mx = Math.max(...rows.map(nonEmpty)), h = rows.findIndex(r => nonEmpty(r) >= Math.max(2, Math.ceil(mx / 2)));
    const body = rows.slice(h < 0 ? 0 : h), n = Math.max(...body.map(r => { let k = r.length; while (k && !r[k - 1]) k--; return k; }));
    return body.map(r => Array.from({ length: n }, (_, i) => r[i] || '').join('\t')).join('\n'); }
  // Danh sách lớp: tìm cột mã và cột họ tên theo dòng tiêu đề; không có tiêu đề thì lấy hai cột có chữ đầu tiên.
  function dsTuDong(rows) { rows = rows.map(r => r.map(x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ').trim()));
    const low = x => x.toLowerCase().normalize('NFC');
    for (let h = 0; h < Math.min(rows.length, 15); h++) { const r = rows[h].map(low);
      const ma = r.findIndex(x => /^(mã|ma)\s*(sv|sinh viên|số|hs|học sinh)?\b|mã sinh viên|mssv/.test(x)), hd = r.findIndex(x => /họ\s*(đệm|lót)/.test(x)), tn = r.findIndex((x, i) => i !== hd && /^tên$/.test(x)), ht = r.findIndex(x => /họ\s*(và)?\s*tên/.test(x));
      if (ma < 0 || (ht < 0 && !(hd >= 0 && tn >= 0))) continue;
      return rows.slice(h + 1).map(x => ({ m: x[ma] || '', t: hd >= 0 && tn >= 0 ? ((x[hd] || '') + ' ' + (x[tn] || '')).trim() : (x[ht] || '') })).filter(x => x.t).map(x => (x.m ? x.m + '\t' : '') + x.t).join('\n'); }
    return rows.map(r => r.filter(x => x)).filter(r => r.length).map(r => { const hasNum = /\d/.test(r[0]) && r.length > 1 && !/^\d{1,3}$/.test(r[0]) ? 0 : (/^\d{1,3}$/.test(r[0]) && r.length > 2 ? 1 : 0); const q = r.slice(hasNum); return q.length > 1 ? q[0] + '\t' + q[1] : q[0]; }).join('\n'); }

  // Chia một số nguyên theo tỷ lệ, tổng đúng bằng số cần chia (phương pháp phần dư lớn nhất).
  function chiaDeu(tong, ty) { const s = ty.reduce((a, b) => a + b, 0) || 1, raw = ty.map(x => tong * x / s), fl = raw.map(Math.floor);
    let con = tong - fl.reduce((a, b) => a + b, 0); raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (con > 0) { fl[i]++; con--; } }); return fl; }
  const soVN = x => parseFloat(String(x == null ? '' : x).replace(',', '.'));
  function docMuc(s, macDinh) { const r = lines(s).map(l => { const p = l.split(/\t|\|/).map(x => x.trim()); return { t: p[0], w: soVN(p[1]) }; }).filter(x => x.t);
    return (r.length ? r : macDinh).map(x => ({ t: x.t, w: isFinite(x.w) && x.w > 0 ? x.w : 1 })); }
  // Ma trận đề thi: số câu theo chương (trọng số = số tiết) × mức độ nhận thức.
  function maTranTinh(d) {
    const ch = docMuc(d.chuong, [{ t: 'Chương 1', w: 1 }]), mu = docMuc(d.mucDo, [{ t: 'Nhớ', w: 40 }, { t: 'Hiểu', w: 30 }, { t: 'Vận dụng', w: 20 }, { t: 'Vận dụng cao', w: 10 }]);
    const N = Math.min(Math.max(parseInt(d.tongCau, 10) || 40, 1), 500), diem = soVN(d.tongDiem) > 0 ? soVN(d.tongDiem) : 10;
    const cotMuc = chiaDeu(N, mu.map(x => x.w)); // số câu mỗi mức
    // Chia từng mức cho các chương theo trọng số chương; tổng mỗi cột đúng bằng số câu của mức.
    const cells = ch.map(() => mu.map(() => 0));
    mu.forEach((m, j) => { chiaDeu(cotMuc[j], ch.map(c => c.w)).forEach((v, i) => { cells[i][j] = v; }); });
    return { ch, mu, N, diem, cells, cotMuc, hangCh: cells.map(r => r.reduce((a, b) => a + b, 0)) };
  }
  async function maTran(d) {
    const M = maTranTinh(d), wb = wbNew(), nM = M.mu.length, last = 4 + nM;
    const ws = wb.addWorksheet('Ma trận', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    title(ws, 'MA TRẬN ĐỀ THI' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), `${M.N} câu, tổng ${String(M.diem).replace('.', ',')} điểm. Số câu tính theo trọng số chương (số tiết) và tỷ lệ mức độ; sửa ô số câu thì tổng và điểm tự tính lại.`, last + 2);
    const L = colL, hdr = ['STT', 'Chương, chủ đề', 'Trọng số', ...M.mu.map(m => m.t + ' (' + String(m.w).replace('.', ',') + '%)'), 'Tổng số câu', 'Số điểm', 'Tỷ lệ'];
    head(ws, 4, hdr);
    const r0 = 5, rN = r0 + M.ch.length - 1, cTong = 4 + nM, cDiem = cTong + 1, cTyle = cTong + 2;
    ws.getCell('A3').value = 'Điểm mỗi câu'; ws.getCell('A3').font = { name: FONT, bold: true, size: 12 }; ws.mergeCells(3, 1, 3, 2);
    const dmc = ws.getCell(3, 3); dmc.value = { formula: `${String(M.diem)}/${L(cTong)}${rN + 1}` }; dmc.numFmt = '0.00'; dmc.font = { name: FONT, bold: true, size: 12 };
    M.ch.forEach((c, i) => { const r = r0 + i, row = ws.getRow(r);
      row.getCell(1).value = i + 1; row.getCell(2).value = c.t; row.getCell(3).value = c.w;
      M.mu.forEach((_, j) => { row.getCell(4 + j).value = M.cells[i][j]; });
      row.getCell(cTong).value = { formula: `SUM(${L(4)}${r}:${L(3 + nM)}${r})` };
      row.getCell(cDiem).value = { formula: `${L(cTong)}${r}*$C$3` }; row.getCell(cDiem).numFmt = '0.00';
      row.getCell(cTyle).value = { formula: `IFERROR(${L(cTong)}${r}/${L(cTong)}$${rN + 1},0)` }; row.getCell(cTyle).numFmt = '0%';
      for (let k = 1; k <= cTyle; k++) { const x = row.getCell(k); x.border = box; x.font = { name: FONT, size: 12 }; x.alignment = { horizontal: k === 2 ? 'left' : 'center', vertical: 'middle', wrapText: true }; } });
    const tr = ws.getRow(rN + 1); tr.getCell(2).value = 'Tổng';
    for (let k = 3; k <= cDiem; k++) { tr.getCell(k).value = { formula: `SUM(${L(k)}${r0}:${L(k)}${rN})` }; }
    tr.getCell(cDiem).numFmt = '0.00'; tr.getCell(cTyle).value = { formula: `IFERROR(${L(cTong)}${rN + 1}/${L(cTong)}${rN + 1},0)` }; tr.getCell(cTyle).numFmt = '0%';
    const tl = ws.getRow(rN + 2); tl.getCell(2).value = 'Tỷ lệ theo mức độ';
    M.mu.forEach((_, j) => { const c = tl.getCell(4 + j); c.value = { formula: `IFERROR(${L(4 + j)}${rN + 1}/${L(cTong)}$${rN + 1},0)` }; c.numFmt = '0%'; });
    [tr, tl].forEach(row => { for (let k = 1; k <= cTyle; k++) { const x = row.getCell(k); x.border = box; x.font = { name: FONT, size: 12, bold: true }; x.alignment = { horizontal: k === 2 ? 'left' : 'center' }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4F4F1' } }; } });
    [6, 36, 10, ...M.mu.map(() => 14), 12, 10, 9].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    // Trang 2: bảng đặc tả, mỗi ô có số câu và chỗ ghi yêu cầu cần đạt.
    const s2 = wb.addWorksheet('Bảng đặc tả', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '4:4' } });
    title(s2, 'BẢNG ĐẶC TẢ ĐỀ THI' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), 'Ghi yêu cầu cần đạt cho từng chương và mức độ. Số câu lấy từ trang Ma trận.', 5);
    head(s2, 4, ['Chương, chủ đề', 'Mức độ', 'Số câu', 'Yêu cầu cần đạt', 'Câu số trong đề']);
    const yeu = lines(d.yeuCau).map(l => l.split(/\t|\|/).map(x => x.trim()));
    let r = 5;
    M.ch.forEach((c, i) => { const top = r; M.mu.forEach((m, j) => { const row = s2.getRow(r); row.getCell(1).value = c.t; row.getCell(2).value = m.t;
      row.getCell(3).value = { formula: `'Ma trận'!${L(4 + j)}${r0 + i}` }; const yc = yeu[r - 5] || []; if (yc[0]) row.getCell(4).value = yc[0]; if (yc[1]) row.getCell(5).value = yc[1];
      for (let k = 1; k <= 5; k++) { const x = row.getCell(k); x.border = box; x.font = { name: FONT, size: 12 }; x.alignment = { vertical: 'top', wrapText: true, horizontal: k === 3 ? 'center' : 'left' }; } row.height = 24; r++; });
      if (nM > 1) s2.mergeCells(top, 1, r - 1, 1); });
    [30, 16, 9, 60, 16].forEach((w, i) => { s2.getColumn(i + 1).width = w; });
    return out(wb);
  }

  // Biên bản chấm thi
  function bbChamThi(d) {
    const w = W(), C = w.C, D = w.D, k = [];
    k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    k.push(w.para(w.run('BIÊN BẢN CHẤM THI', { b: true }), { al: C, before: 240 }));
    k.push(w.para(w.run('Học phần: ' + (d.hocPhan || '...'), { b: true }), { al: C, after: 240 }));
    const line = (a, b) => k.push(w.para([w.run(a, { b: true }), w.run(b || '...')], { al: w.J, after: 80, line: GD }));
    line('Lớp, phòng thi: ', d.lop); line('Ngày thi: ', d.ngayThi); line('Hình thức thi: ', d.hinhThuc);
    line('Thời gian chấm: ', d.thoiGian); line('Địa điểm chấm: ', d.diaDiem);
    line('Cán bộ chấm thi thứ nhất: ', d.cb1); line('Cán bộ chấm thi thứ hai: ', d.cb2);
    k.push(w.para(w.run('Kết quả chấm', { b: true }), { before: 160, after: 80 }));
    const cw = [w.mm(110), w.TW - w.mm(110)];
    const tc = (t, i, b) => new D.TableCell({ width: { size: cw[i], type: D.WidthType.DXA }, borders: w.SBc, shading: b ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E6E6E2' } : undefined, children: [w.para(w.run(String(t), { size: 13, b }), { al: i ? C : D.AlignmentType.LEFT, before: 40, after: 40 })] });
    const rows = [['Số bài thi nhận', d.soBai], ['Số bài đã chấm', d.soCham], ['Số bài vắng thi', d.vang], ['Số bài có điểm từ ' + (d.diemDat || '4') + ' trở lên', d.soDat], ['Số bài chênh lệch điểm giữa hai cán bộ chấm (đã thống nhất)', d.chenh]];
    k.push(w.Tbl({ rows: [new D.TableRow({ cantSplit: true, tableHeader: true, children: [tc('Nội dung', 0, true), tc('Số lượng', 1, true)] }), ...rows.map(([a, b]) => new D.TableRow({ cantSplit: true, children: [tc(a, 0), tc(b == null || b === '' ? '' : b, 1)] }))], width: { size: w.TW, type: D.WidthType.DXA }, columnWidths: cw, layout: D.TableLayoutType.FIXED }));
    if (d.nhanXet && d.nhanXet.trim()) { k.push(w.para(w.run('Nhận xét về bài thi và đề thi', { b: true }), { before: 200, after: 80 })); k.push(...w.body(d.nhanXet)); }
    if (d.kienNghi && d.kienNghi.trim()) { k.push(w.para(w.run('Kiến nghị', { b: true }), { before: 160, after: 80 })); k.push(...w.body(d.kienNghi)); }
    k.push(w.para(w.run('Biên bản được lập thành 02 bản, các cán bộ chấm thi thống nhất ký tên dưới đây.', { i: true }), { al: w.J, before: 160, after: 200 }));
    const col = (t, n) => [w.para(w.run(t, { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 760 }), w.para(w.run(String(n || '').replace(/,.*$/, ''), { size: 13, b: true }), { al: C })];
    const third = Math.floor(w.TW / 3);
    k.push(w.grid([col('CÁN BỘ CHẤM THỨ NHẤT', d.cb1), col('CÁN BỘ CHẤM THỨ HAI', d.cb2), col((d.chucVu || 'TRƯỞNG BỘ MÔN').toUpperCase(), d.nguoiKy)], [third, third, w.TW - 2 * third]));
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: 'Biên bản chấm thi ' + (d.hocPhan || ''), styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections: [{ properties: { page: w.page }, children: k }] });
    return pack(doc);
  }

  // Chuyển văn bản thường (dán từ Word, giáo trình) thành dàn ý slide: dòng ngắn, đánh số, viết hoa
  // hoặc kết thúc bằng dấu hai chấm thành tên slide; đoạn dài tách thành các ý theo câu.
  function thanhDanY(text) {
    const L = String(text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean), out = [];
    const isBullet = t => /^([•●▪◦\-–+*]|[a-zđ][.)])\s+/i.test(t);
    const strong = t => { const letters = t.replace(/[^A-Za-zÀ-ỹ]/g, ''); return /^((\d+(\.\d+)*)|[IVXLC]+)[.)]\s+\S/.test(t) || /^(chương|bài|phần|mục|chapter|section)\s+\S+/i.test(t) || (letters.length >= 4 && letters === letters.toUpperCase()) || /:$/.test(t); };
    const short = t => t.length <= 70 && !/[.;!?,]$/.test(t);
    let has = false;
    L.forEach((t, i) => {
      if (/^(#|-|>)/.test(t)) { out.push(t); if (t[0] === '#') has = true; return; }
      const next = L[i + 1] || '', prev = out[out.length - 1] || '', prevTitle = /^# /.test(prev);
      const letters = t.replace(/[^A-Za-zÀ-ỹ]/g, ''), sec = !isBullet(t) && t.length <= 90 && (/^(chương|phần|chapter|part)\s+\S+/i.test(t) || (letters.length >= 4 && letters === letters.toUpperCase()));
      if (sec) { out.push('## ' + t.replace(/:$/, '')); return; }
      const title = !isBullet(t) && (strong(t) || (short(t) && !prevTitle && (next.length > 70 || isBullet(next))));
      if (title) { out.push('# ' + t.replace(/:$/, '')); has = true; return; }
      if (!has) { out.push('# Nội dung'); has = true; }
      const body = t.replace(/^([•●▪◦\-–+*]|[a-zđ][.)])\s+/i, '');
      const sents = body.length > 140 ? body.replace(/([.!?;])\s+(?=[A-ZÀ-Ỹ0-9])/g, '$1\n').split('\n') : [body];
      sents.forEach(x => { x = x.trim(); if (x) out.push('- ' + x.replace(/[.;]$/, '')); });
    });
    return out.join('\n');
  }

  /* ---------- HƯỚNG DẪN ĐỒ ÁN, KHÓA LUẬN VÀ NGHIÊN CỨU KHOA HỌC ---------- */
  function hocVu() { // bộ dựng chung cho các phiếu học vụ
    const w = W(13, true), C = w.C, D = w.D, k = [];
    const tieuDe = (t, sub) => { k.push(w.para(w.run(t.toUpperCase(), { b: true }), { al: C, before: 200, after: sub ? 0 : 140 })); if (sub) k.push(w.para(w.run(sub, { b: true }), { al: C, after: 160 })); };
    let cuoi = null; // đoạn cuối trước khối chữ ký: dựng lại với "đi liền đoạn sau", tránh trang chỉ có chữ ký
    const dong = (a, b) => { if (b == null || b === '') { k.push(w.cham(a)); return; } const t = kn => [w.para([w.run(a, { b: true }), w.run(String(b))], { al: w.J, after: 60, line: GD, keepNext: kn })]; cuoi = { i: k.length, t }; k.push(...t(false)); cuoi.n = k.length; };
    const muc = t => k.push(w.para(w.run(t, { b: true }), { before: 120, after: 60, keepNext: true }));
    const doan = (t, trong) => { const L = lines(t); if (L.length) { cuoi = { i: k.length, t: kn => w.body(t, kn) }; k.push(...w.body(t)); cuoi.n = k.length; } else for (let i = 0; i < (trong || 3); i++) k.push(w.cham()); };
    const bang = (hdr, rows, cwMM) => { const cw = cwMM.map(x => w.mm(x)); cw[cw.length - 1] = w.TW - cw.slice(0, -1).reduce((a, b) => a + b, 0);
      const tc = (t, i, b) => new D.TableCell({ width: { size: cw[i], type: D.WidthType.DXA }, borders: w.SBc, shading: b ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E6E6E2' } : undefined, children: [w.para(w.run(String(t == null ? '' : t), { size: 13, b }), { al: b || /^[\d.,\s]{1,12}$/.test(String(t == null ? '' : t)) ? C : D.AlignmentType.LEFT, before: 40, after: 40 })] });
      k.push(w.Tbl({ rows: [new D.TableRow({ cantSplit: true, tableHeader: true, children: hdr.map((h, i) => tc(h, i, true)) }), ...rows.map(r => new D.TableRow({ cantSplit: true, children: hdr.map((_, i) => tc(r[i], i)) }))], width: { size: w.TW, type: D.WidthType.DXA }, columnWidths: cw, layout: D.TableLayoutType.FIXED })); };
    const ky = (cols, d) => { if (cuoi && cuoi.n === k.length) k.splice(cuoi.i, cuoi.n - cuoi.i, ...cuoi.t(true)); const W2 = Math.floor(w.TW / Math.max(cols.length, 2)); k.push(w.para(w.run('', { size: 6 }), { before: 160, keepNext: true }));
      const col = ([t, n]) => [w.para(w.run(t, { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 760 }), w.para(w.run(String(n || '').replace(/,.*$/, ''), { size: 13, b: true }), { al: C })];
      const all = cols.length === 1 ? [[w.para(w.run(''))], col(cols[0])] : cols.map(col);
      k.push(w.grid(all, all.map((_, i) => i === all.length - 1 ? w.TW - W2 * (all.length - 1) : W2))); };
    const xong = (title, d) => pack(new D.Document({ creator: 'Cẩm nang văn phòng', title, styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections: [{ properties: { page: w.page, titlePage: true }, headers: w.soTrang(), footers: w.chanDV(d || {}), children: k }] }));
    return { w, k, tieuDe, dong, muc, doan, bang, ky, xong };
  }
  // Phiếu giao đề tài đồ án, khóa luận
  function phieuGiao(d) {
    const h = hocVu(); h.k.push(h.w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('PHIẾU GIAO ĐỀ TÀI ' + (d.loai || 'ĐỒ ÁN TỐT NGHIỆP'), d.namHoc ? 'Năm học ' + d.namHoc : '');
    h.dong('Họ và tên sinh viên: ', d.sv); h.dong('Mã sinh viên: ', d.maSV); h.dong('Lớp: ', d.lop); h.dong('Ngành: ', d.nganh);
    h.dong('Tên đề tài: ', d.deTai);
    h.muc('1. Nội dung và yêu cầu'); h.doan(d.yeuCau, 4);
    h.muc('2. Sản phẩm phải nộp'); h.doan(d.sanPham, 2);
    h.muc('3. Tài liệu tham khảo ban đầu'); h.doan(d.taiLieu, 2);
    h.dong('Ngày giao đề tài: ', d.ngayGiao); h.dong('Hạn nộp: ', d.hanNop);
    h.dong('Giảng viên hướng dẫn: ', d.gv);
    h.ky([['SINH VIÊN', d.sv], ['GIẢNG VIÊN HƯỚNG DẪN', d.gv], [(d.chucVu || 'TRƯỞNG BỘ MÔN').toUpperCase(), d.nguoiKy]], d);
    return h.xong('Phiếu giao đề tài ' + (d.sv || ''), d);
  }
  // Phiếu nhận xét và chấm điểm khóa luận, đồ án (giảng viên hướng dẫn hoặc phản biện)
  function nhanXetKL(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    const vai = d.vaiTro === 'phanbien' ? 'PHẢN BIỆN' : 'HƯỚNG DẪN';
    h.tieuDe('PHIẾU NHẬN XÉT CỦA GIẢNG VIÊN ' + vai, (d.loai || 'Đồ án tốt nghiệp'));
    h.dong('Họ và tên sinh viên: ', d.sv); h.dong('Mã sinh viên: ', d.maSV); h.dong('Lớp: ', d.lop); h.dong('Tên đề tài: ', d.deTai);
    h.dong('Giảng viên ' + vai.toLowerCase() + ': ', d.gv);
    h.muc('1. Nhận xét về nội dung, kết quả'); h.doan(d.noiDung, 4);
    h.muc('2. Nhận xét về hình thức trình bày'); h.doan(d.hinhThuc, 2);
    if (vai === 'HƯỚNG DẪN') { h.muc('3. Tinh thần, thái độ làm việc'); h.doan(d.thaiDo, 2); }
    h.muc((vai === 'HƯỚNG DẪN' ? '4' : '3') + '. Ưu điểm, hạn chế và câu hỏi (nếu có)'); h.doan(d.hanChe, 3);
    const rows = lines(d.tieuChi).map(l => { const p = l.split(/\t|\|/).map(x => x.trim()); return [p[0], p[1] || '', p[2] || '']; }), cham = rows.every(r => r[2]) ? rows.reduce((a, r) => a + (soVN(r[2]) || 0), 0) : null;
    if (rows.length) { h.muc('Chấm điểm theo tiêu chí'); const tong = rows.reduce((a, r) => a + (soVN(r[1]) || 0), 0);
      h.bang(['Tiêu chí', 'Điểm tối đa', 'Điểm chấm'], [...rows, ['Tổng cộng', tong ? String(Math.round(tong * 100) / 100).replace('.', ',') : '', cham == null ? '' : String(Math.round(cham * 100) / 100).replace('.', ',')]], [105, 30, 30]); }
    const dn = soVN(d.diem), dc = isFinite(dn) ? docSo(String(d.diem).replace('.', ',')) : '';
    h.k.push(w.para([w.run('Điểm: ', { b: true }), w.run(isFinite(dn) ? String(d.diem).replace('.', ',') : '........'), w.run('   (Bằng chữ: ', { b: true }), w.run(dc ? dc.toLowerCase() : '...............................'), w.run(')', { b: true })], { before: 200, after: 80 }));
    const kl = d.ketLuan === 'khong' ? 'Không đồng ý' : d.ketLuan === 'co' ? 'Đồng ý' : 'Đồng ý / Không đồng ý';
    h.k.push(w.para([w.run('Kết luận: ', { b: true }), w.run(kl + ' cho sinh viên bảo vệ trước hội đồng.')], { after: 80, keepNext: true }));
    h.ky([['GIẢNG VIÊN ' + vai, d.gv]], d);
    return h.xong('Phiếu nhận xét ' + (d.sv || ''), d);
  }
  // Thuyết minh đề tài nghiên cứu khoa học cấp cơ sở (mẫu chung)
  function thuyetMinh(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('THUYẾT MINH ĐỀ TÀI NGHIÊN CỨU KHOA HỌC', d.cap || 'Cấp cơ sở');
    h.muc('1. Tên đề tài'); h.doan(d.ten, 1);
    h.muc('2. Thời gian thực hiện'); h.doan(d.thoiGian, 1);
    h.muc('3. Chủ nhiệm và thành viên tham gia');
    const tv = lines(d.thanhVien).map((l, i) => { const p = l.split(/\t|\|/).map(x => x.trim()); return [i + 1, p[0], p[1] || '', p[2] || '']; });
    h.bang(['TT', 'Họ và tên, học hàm, học vị', 'Đơn vị', 'Nhiệm vụ'], tv.length ? tv : [[1, '', '', 'Chủ nhiệm'], [2, '', '', 'Thành viên']], [12, 70, 45, 38]);
    h.muc('4. Tính cấp thiết'); h.doan(d.capThiet, 3);
    h.muc('5. Tổng quan tình hình nghiên cứu trong và ngoài nước'); h.doan(d.tongQuan, 3);
    h.muc('6. Mục tiêu'); h.doan(d.mucTieu, 2);
    h.muc('7. Đối tượng, phạm vi và phương pháp nghiên cứu'); h.doan(d.phuongPhap, 3);
    h.muc('8. Nội dung nghiên cứu và tiến độ');
    const td = lines(d.tienDo).map((l, i) => { const p = l.split(/\t|\|/).map(x => x.trim()); return [i + 1, p[0], p[1] || '', p[2] || '']; });
    h.bang(['TT', 'Nội dung công việc', 'Thời gian', 'Kết quả dự kiến'], td.length ? td : [[1, '', '', ''], [2, '', '', '']], [12, 80, 35, 38]);
    h.muc('9. Sản phẩm dự kiến'); h.doan(d.sanPham, 2);
    h.muc('10. Kinh phí dự kiến');
    const kp = lines(d.kinhPhi).map((l, i) => { const p = l.split(/\t|\|/).map(x => x.trim()); return [i + 1, p[0], p[1] || '']; });
    const tong = kp.reduce((a, r) => a + (parseFloat(String(r[2]).replace(/\./g, '').replace(',', '.')) || 0), 0);
    h.bang(['TT', 'Khoản chi', 'Số tiền (đồng)'], [...(kp.length ? kp : [[1, '', ''], [2, '', '']]), ['', 'Tổng cộng', tong ? tong.toLocaleString('de-DE') : '']], [12, 113, 40]);
    if (tong) h.k.push(w.para(w.run('Bằng chữ: ' + docSo(String(Math.round(tong)), { dong: true, chan: true }), { size: 13, i: true }), { before: 80 }));
    h.ky([['CHỦ NHIỆM ĐỀ TÀI', d.chuNhiem], [(d.chucVu || 'TRƯỞNG KHOA').toUpperCase(), d.nguoiKy]], d);
    return h.xong('Thuyết minh đề tài ' + (d.ten || ''), d);
  }
  // Nhật ký hướng dẫn đồ án, khóa luận (Excel)
  async function nhatKyHD(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Nhật ký hướng dẫn', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '5:5' } });
    title(ws, 'NHẬT KÝ HƯỚNG DẪN ' + (d.loai || 'ĐỒ ÁN TỐT NGHIỆP').toUpperCase(), [d.gv && 'Giảng viên hướng dẫn: ' + d.gv, d.namHoc && 'Năm học: ' + d.namHoc].filter(Boolean).join('   ·   ') || ' ', 8);
    ws.getCell('A3').value = 'Sinh viên: ' + (d.sv || '........................') + '   ·   Mã SV: ' + (d.maSV || '..........') + '   ·   Đề tài: ' + (d.deTai || '........................'); ws.mergeCells('A3:H3'); ws.getCell('A3').font = { name: FONT, size: 12 };
    head(ws, 5, ['Lần', 'Ngày', 'Hình thức', 'Nội dung trao đổi, góp ý', 'Việc sinh viên cần làm', 'Hạn', 'Đánh giá', 'Ghi chú']);
    const n = Math.min(Math.max(parseInt(d.soLan, 10) || 12, lines(d.nhatKy).length, 1), 60);
    const nk = lines(d.nhatKy).map(l => l.split(/\t|\|/).map(x => x.trim()));
    for (let i = 0; i < n; i++) { const r = ws.getRow(6 + i); r.getCell(1).value = i + 1; (nk[i] || []).slice(0, 7).forEach((v, j) => { if (v) r.getCell(2 + j).value = v; });
      for (let c = 1; c <= 8; c++) { const x = r.getCell(c); x.border = box; x.font = { name: FONT, size: 12 }; x.alignment = { vertical: 'top', wrapText: true, horizontal: c === 1 ? 'center' : 'left' }; }
      r.getCell(3).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Gặp trực tiếp,Trực tuyến,Thư điện tử"'] };
      r.getCell(7).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Đạt,Chưa đạt,Tốt"'] };
      r.height = 42; }
    ws.addConditionalFormatting({ ref: `G6:G${5 + n}`, rules: [{ type: 'containsText', operator: 'containsText', text: 'Chưa', style: { font: { color: { argb: 'FFB00020' }, bold: true } } }] });
    [6, 12, 14, 44, 34, 11, 11, 16].forEach((v, i) => { ws.getColumn(i + 1).width = v; });
    ws.views = [{ state: 'frozen', ySplit: 5 }];
    return out(wb);
  }


  /* ---------- COI THI, RÈN LUYỆN, HỒ SƠ CÁ NHÂN ---------- */
  const cellsBox = (row, n, o = {}) => { for (let c = 1; c <= n; c++) { const x = row.getCell(c); x.border = box; x.font = { name: FONT, size: 12, bold: !!o.b }; x.alignment = Object.assign({ vertical: 'middle', wrapText: true }, (o.al || {})[c] ? { horizontal: o.al[c] } : {}); } };
  // Danh sách phòng thi và phân công cán bộ coi thi (Excel)
  async function dsPhongThi(d) {
    const ds = docDS(d.danhSach), cap = Math.min(Math.max(parseInt(d.moiPhong, 10) || 30, 5), 200);
    let phong = lines(d.phong).map(x => x.trim()); const can = Math.max(1, Math.ceil(ds.length / cap));
    while (phong.length < can) phong.push('Phòng ' + (phong.length + 1));
    phong = phong.slice(0, Math.max(can, Math.min(phong.length, ds.length || 1)));
    // Chia đều số sinh viên cho các phòng, thứ tự theo tên (như danh sách dự thi thường làm).
    const sorted = d.sapXep === 'giuNguyen' ? ds : [...ds].sort((a, b) => { const [ha, ta] = tachTen(a.ten), [hb, tb] = tachTen(b.ten); return ta.localeCompare(tb, 'vi') || ha.localeCompare(hb, 'vi'); });
    const per = chiaDeu(sorted.length, phong.map(() => 1));
    const wb = wbNew(), ws = wb.addWorksheet('Danh sách phòng thi', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    title(ws, 'DANH SÁCH THÍ SINH THEO PHÒNG THI' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), [d.lop && 'Lớp: ' + d.lop, d.ngayThi && 'Ngày thi: ' + d.ngayThi, d.caThi && 'Ca thi: ' + d.caThi].filter(Boolean).join('   ·   ') || ' ', 8);
    let r = 4, k = 0, sbd = 1; const pad3 = n => String(n).padStart(3, '0'), breaks = [];
    phong.forEach((ph, pi) => {
      ws.mergeCells(r, 1, r, 8); const t = ws.getCell(r, 1); t.value = ph + ` (${per[pi]} thí sinh)`; t.font = { name: FONT, bold: true, size: 13 }; r++;
      head(ws, r, ['STT', 'Số báo danh', 'Mã SV', 'Họ đệm', 'Tên', 'Số tờ', 'Ký nộp bài', 'Ghi chú']); r++;
      for (let i = 0; i < per[pi]; i++, k++, r++) { const sv = sorted[k], [h, n] = tachTen(sv.ten), row = ws.getRow(r);
        row.getCell(1).value = i + 1; row.getCell(2).value = (d.tienTo || '') + pad3(sbd++); row.getCell(3).value = sv.ma; row.getCell(4).value = h; row.getCell(5).value = n;
        cellsBox(row, 8, { al: { 1: 'center', 2: 'center', 3: 'center', 6: 'center' } }); row.height = 22; }
      const rr = ws.getRow(r); rr.getCell(1).value = 'Số thí sinh dự thi: ......   Vắng: ......   Số bài: ......   Số tờ: ......'; ws.mergeCells(r, 1, r, 8); rr.getCell(1).font = { name: FONT, italic: true, size: 12 }; r++;
      const sg = ws.getRow(r); sg.getCell(2).value = 'Cán bộ coi thi 1'; sg.getCell(6).value = 'Cán bộ coi thi 2'; [2, 6].forEach(c => { sg.getCell(c).font = { name: FONT, bold: true, size: 12 }; }); r += 4;
      if (pi < phong.length - 1) breaks.push(r - 1);
    });
    breaks.forEach(b => ws.getRow(b).addPageBreak());
    [6, 12, 14, 22, 10, 8, 14, 14].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    // Phân công coi thi: hai cán bộ mỗi phòng, xoay vòng theo danh sách đã nhập.
    const gt = lines(d.canBo).map(x => x.trim()), s2 = wb.addWorksheet('Phân công coi thi', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    title(s2, 'PHÂN CÔNG CÁN BỘ COI THI' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), [d.ngayThi && 'Ngày thi: ' + d.ngayThi, d.caThi && 'Ca thi: ' + d.caThi].filter(Boolean).join('   ·   ') || ' ', 6);
    head(s2, 4, ['STT', 'Phòng thi', 'Số thí sinh', 'Cán bộ coi thi 1', 'Cán bộ coi thi 2', 'Ký nhận']);
    phong.forEach((ph, i) => { const row = s2.getRow(5 + i); row.getCell(1).value = i + 1; row.getCell(2).value = ph; row.getCell(3).value = per[i];
      row.getCell(4).value = gt.length ? gt[(2 * i) % gt.length] : ''; row.getCell(5).value = gt.length > 1 ? gt[(2 * i + 1) % gt.length] : '';
      cellsBox(row, 6, { al: { 1: 'center', 3: 'center' } }); row.height = 24; });
    const tr = s2.getRow(5 + phong.length); tr.getCell(2).value = 'Tổng'; tr.getCell(3).value = { formula: `SUM(C5:C${4 + phong.length})` }; cellsBox(tr, 6, { b: true, al: { 3: 'center' } });
    if (gt.length && gt.length < 2 * phong.length) { const n = s2.getCell(7 + phong.length, 1); n.value = `Lưu ý: có ${phong.length} phòng cần ${2 * phong.length} lượt cán bộ nhưng danh sách có ${gt.length} người, nên có người được xếp hai phòng. Hãy sửa lại cho đúng.`; n.font = { name: FONT, italic: true, size: 11, color: { argb: 'FFB00020' } }; s2.mergeCells(7 + phong.length, 1, 7 + phong.length, 6); }
    [6, 16, 12, 28, 28, 14].forEach((w, i) => { s2.getColumn(i + 1).width = w; });
    return out(wb);
  }
  // Biên bản coi thi kiêm bàn giao bài thi (Word)
  function bbCoiThi(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('BIÊN BẢN COI THI VÀ BÀN GIAO BÀI THI', 'Học phần: ' + (d.hocPhan || '...'));
    h.dong('Lớp: ', d.lop); h.dong('Phòng thi: ', d.phong); h.dong('Ngày thi: ', d.ngayThi); h.dong('Ca thi, giờ thi: ', d.caThi); h.dong('Hình thức thi: ', d.hinhThuc);
    h.dong('Cán bộ coi thi thứ nhất: ', d.cb1); h.dong('Cán bộ coi thi thứ hai: ', d.cb2);
    h.muc('1. Số lượng');
    h.bang(['Nội dung', 'Số lượng'], [['Số thí sinh theo danh sách', d.soDS], ['Số thí sinh dự thi', d.soDu], ['Số thí sinh vắng thi', d.soVang], ['Số bài thi thu được', d.soBai], ['Tổng số tờ giấy thi', d.soTo]], [120, 45]);
    h.muc('2. Thí sinh vắng thi (họ tên, mã sinh viên)'); h.doan(d.dsVang, 2);
    h.muc('3. Thí sinh vi phạm quy chế và hình thức xử lý'); h.doan(d.viPham || '', 2);
    h.muc('4. Tình hình buổi thi'); h.doan(d.tinhHinh, 2);
    h.k.push(w.para(w.run('Bài thi được niêm phong và bàn giao cho ' + (d.nguoiNhan || '..................................') + ' vào lúc ' + (d.gioBanGiao || '...... giờ ......') + ' cùng ngày./.', { i: true }), { al: w.J, before: 160 }));
    h.ky([['CÁN BỘ COI THI 1', d.cb1], ['CÁN BỘ COI THI 2', d.cb2], ['NGƯỜI NHẬN BÀI', d.nguoiNhan]], d);
    return h.xong('Biên bản coi thi ' + (d.hocPhan || ''), d);
  }
  // Tổng hợp điểm rèn luyện lớp: 5 nhóm tiêu chí, tổng 100 điểm, tự xếp loại (Excel)
  async function diemRenLuyen(d) {
    const ds = docDS(d.danhSach), n = Math.max(ds.length, parseInt(d.soDong, 10) || 0, 1), wb = wbNew();
    const ws = wb.addWorksheet('Điểm rèn luyện', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '6:6' } });
    const tc = lines(d.tieuChi).map(l => { const p = l.split(/\t|\|/).map(x => x.trim()); return { t: p[0], m: soVN(p[1]) || 0 }; });
    const TC = tc.length ? tc.slice(0, 8) : [{ t: 'Chấp hành pháp luật, nội quy, quy chế', m: 25 }, { t: 'Thái độ, trách nhiệm trong học tập', m: 20 }, { t: 'Hoạt động chính trị, xã hội, văn hóa, thể thao', m: 20 }, { t: 'Trách nhiệm công dân, quan hệ cộng đồng', m: 15 }, { t: 'Công tác lớp, đoàn thể, thành tích nổi bật', m: 20 }];
    const nc = 4 + TC.length + 3, L = colL, cT = 5 + TC.length, cX = cT + 1;
    title(ws, 'BẢNG TỔNG HỢP ĐIỂM RÈN LUYỆN' + (d.lop ? ' LỚP ' + d.lop.toUpperCase() : ''), [d.hocKy && 'Học kỳ: ' + d.hocKy, d.cvht && 'Cố vấn học tập: ' + d.cvht].filter(Boolean).join('   ·   ') || ' ', nc);
    ws.getCell('A3').value = 'Khung điểm và xếp loại theo Thông tư 40/2026/TT-BGDĐT. Ngưỡng ở dòng 4 sửa được; dưới ngưỡng Trung bình là Yếu.'; ws.mergeCells(3, 1, 3, nc); ws.getCell('A3').font = { name: FONT, italic: true, size: 11 };
    const TH = [['Xuất sắc', 90], ['Tốt', 80], ['Khá', 70], ['Trung bình', 50]];
    TH.forEach(([t, v], i) => { const a = ws.getCell(4, 2 + i * 2), b = ws.getCell(4, 3 + i * 2); a.value = t; b.value = v; a.font = { name: FONT, size: 11, bold: true }; b.font = { name: FONT, size: 11 }; a.alignment = { horizontal: 'right' }; });
    const thr = i => `$${L(3 + i * 2)}$4`;
    head(ws, 6, ['STT', 'Mã SV', 'Họ đệm', 'Tên', ...TC.map(x => `${x.t} (${String(x.m).replace('.', ',')})`), 'Tổng', 'Xếp loại', 'Ghi chú']);
    ws.getRow(6).height = 60;
    for (let i = 0; i < n; i++) { const r = 7 + i, row = ws.getRow(r), sv = ds[i] || { ma: '', ten: '' }, [h, t] = tachTen(sv.ten);
      row.getCell(1).value = i + 1; row.getCell(2).value = sv.ma; row.getCell(3).value = h; row.getCell(4).value = t;
      TC.forEach((x, j) => { row.getCell(5 + j).dataValidation = { type: 'decimal', operator: 'between', formulae: [0, x.m], allowBlank: true, showErrorMessage: true, errorTitle: 'Điểm không hợp lệ', error: `Nhập từ 0 đến ${x.m}.` }; const v = soVN((sv.diem || [])[j]); if (isFinite(v)) row.getCell(5 + j).value = v; });
      row.getCell(cT).value = { formula: `IF(COUNT(${L(5)}${r}:${L(4 + TC.length)}${r})=0,"",MIN(100,SUM(${L(5)}${r}:${L(4 + TC.length)}${r})))` };
      row.getCell(cX).value = { formula: `IF(${L(cT)}${r}="","",IF(${L(cT)}${r}>=${thr(0)},"Xuất sắc",IF(${L(cT)}${r}>=${thr(1)},"Tốt",IF(${L(cT)}${r}>=${thr(2)},"Khá",IF(${L(cT)}${r}>=${thr(3)},"Trung bình","Yếu")))))` };
      cellsBox(row, nc, { al: Object.fromEntries([1, 2, ...TC.map((_, j) => 5 + j), cT, cX].map(c => [c, 'center'])) });
      [cT, cX].forEach(c => { row.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4F4F1' } }; }); }
    const last = 6 + n; let s = last + 2;
    ['Xuất sắc', 'Tốt', 'Khá', 'Trung bình', 'Yếu'].forEach(k => { ws.getCell(s, 3).value = 'Số sinh viên ' + k.toLowerCase(); ws.getCell(s, 3).font = { name: FONT, size: 12, bold: true }; ws.getCell(s, 5).value = { formula: `COUNTIF(${L(cX)}7:${L(cX)}${last},"${k}")` }; s++; });
    [6, 14, 20, 10, ...TC.map(() => 14), 9, 12, 14].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    ws.views = [{ state: 'frozen', xSplit: 4, ySplit: 6 }];
    return out(wb);
  }
  // Kê khai khối lượng giảng dạy (Excel): giờ quy chuẩn = số tiết × hệ số, so với định mức
  async function keKhaiGio(d) {
    const wb = wbNew(), ws = wb.addWorksheet('Kê khai giờ giảng', { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '5:5' } });
    title(ws, 'BẢNG KÊ KHAI KHỐI LƯỢNG GIẢNG DẠY' + (d.namHoc ? ' NĂM HỌC ' + d.namHoc : ''), [d.gv && 'Giảng viên: ' + d.gv, d.boMon && 'Bộ môn: ' + d.boMon].filter(Boolean).join('   ·   ') || ' ', 10);
    ws.getCell('A3').value = 'Giờ quy chuẩn = Số tiết × Hệ số. Hệ số lớp đông, ngoài giờ, tiếng Anh... ghi theo quy định của trường.'; ws.mergeCells('A3:J3'); ws.getCell('A3').font = { name: FONT, italic: true, size: 11 };
    head(ws, 5, ['STT', 'Học phần', 'Lớp', 'Học kỳ', 'Sĩ số', 'Loại giờ', 'Số tiết', 'Hệ số', 'Giờ quy chuẩn', 'Ghi chú']);
    const rows = lines(d.hocPhan).map(l => l.split(/\t|\|/).map(x => x.trim())); const n = Math.max(rows.length, parseInt(d.soDong, 10) || 0, 1);
    for (let i = 0; i < n; i++) { const r = 6 + i, row = ws.getRow(r), p = rows[i] || [];
      row.getCell(1).value = i + 1; row.getCell(2).value = p[0] || ''; row.getCell(3).value = p[1] || ''; row.getCell(4).value = p[2] || '';
      const num = (v, c) => { const x = soVN(v); if (isFinite(x)) row.getCell(c).value = x; };
      num(p[3], 5); row.getCell(6).value = p[4] || ''; num(p[5], 7); if (p[6] != null && p[6] !== '') num(p[6], 8); else if (p.length) row.getCell(8).value = 1;
      row.getCell(9).value = { formula: `IF(G${r}="","",ROUND(G${r}*IF(H${r}="",1,H${r}),2))` }; row.getCell(9).numFmt = '0.00';
      row.getCell(6).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Lý thuyết,Thực hành,Thí nghiệm,Bài tập,Hướng dẫn đồ án,Coi thi,Chấm thi"'] };
      cellsBox(row, 10, { al: { 1: 'center', 4: 'center', 5: 'center', 7: 'center', 8: 'center', 9: 'center' } }); }
    const last = 5 + n, s = last + 2, dm = soVN(d.dinhMuc);
    const lab = (r, t, v, fmt) => { const a = ws.getCell(r, 2), b = ws.getCell(r, 9); a.value = t; a.font = { name: FONT, bold: true, size: 12 }; b.value = v; if (fmt) b.numFmt = fmt; b.font = { name: FONT, bold: true, size: 12 }; b.alignment = { horizontal: 'center' }; };
    lab(s, 'Tổng giờ quy chuẩn', { formula: `SUM(I6:I${last})` }, '0.00');
    lab(s + 1, 'Định mức giờ chuẩn trong năm', isFinite(dm) ? dm : null, '0.00');
    lab(s + 2, 'Số giờ vượt (+) hoặc thiếu (-)', { formula: `IF(I${s + 1}="","",I${s}-I${s + 1})` }, '+0.00;-0.00;0');
    ws.addConditionalFormatting({ ref: `I${s + 2}`, rules: [{ type: 'cellIs', operator: 'lessThan', formulae: [0], style: { font: { color: { argb: 'FFB00020' }, bold: true } } }] });
    [6, 34, 14, 9, 8, 16, 9, 8, 13, 18].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    ws.views = [{ state: 'frozen', ySplit: 5 }];
    return out(wb);
  }
  // Báo cáo thành tích cá nhân (mẫu chung) và Bản kiểm điểm cá nhân cuối năm (mẫu chung)
  function baoCaoThanhTich(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('BÁO CÁO THÀNH TÍCH', 'Đề nghị ' + (d.deNghi || '[danh hiệu, hình thức khen thưởng]') + (d.namHoc ? ' năm học ' + d.namHoc : ''));
    h.muc('I. SƠ LƯỢC LÝ LỊCH');
    h.dong('- Họ và tên: ', d.hoTen); h.dong('- Ngày, tháng, năm sinh: ', d.namSinh); h.dong('- Quê quán: ', d.queQuan); h.dong('- Chức vụ, đơn vị công tác: ', d.chucVuDV); h.dong('- Trình độ chuyên môn, học hàm, học vị: ', d.trinhDo);
    h.muc('II. THÀNH TÍCH ĐẠT ĐƯỢC');
    const con = (t, v, n) => { h.k.push(w.para(w.run(t, { b: true }), { before: 80, after: 60, keepNext: true })); h.doan(v, n); };
    con('1. Quyền hạn, nhiệm vụ được giao', d.nhiemVu, 2); con('2. Kết quả thực hiện nhiệm vụ', d.ketQua, 4); con('3. Sáng kiến, đề tài nghiên cứu khoa học và hiệu quả áp dụng', d.sangKien, 3); con('4. Chấp hành chủ trương, chính sách, pháp luật; tham gia phong trào thi đua', d.phongTrao, 2);
    h.muc('III. KẾT QUẢ XẾP LOẠI VÀ KHEN THƯỞNG ĐÃ ĐƯỢC NHẬN');
    const doc3 = t => lines(t).map(l => { const p = l.split(/\t|\|/).map(x => x.trim()); return [p[0] || '', p[1] || '', p[2] || '']; }), cw = [22, 70, 73];
    [['1. Mức độ hoàn thành nhiệm vụ hằng năm', 'Mức xếp loại', d.xepLoaiNam], ['2. Danh hiệu thi đua', 'Danh hiệu', d.danhHieu], ['3. Hình thức khen thưởng', 'Hình thức khen thưởng', d.khenThuong]].forEach(([t, c, v]) => { h.k.push(w.para(w.run(t, { b: true }), { before: 120, after: 60, keepNext: true })); const r = doc3(v); h.bang(['Năm', c, 'Số, ngày, cơ quan ban hành quyết định'], r.length ? r : [['', '', ''], ['', '', '']], cw); });
    h.ky([['THỦ TRƯỞNG ĐƠN VỊ XÁC NHẬN, ĐỀ NGHỊ', ''], ['NGƯỜI BÁO CÁO THÀNH TÍCH', d.hoTen]], d);
    return h.xong('Báo cáo thành tích ' + (d.hoTen || ''), d);
  }
  function kiemDiem(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('BẢN KIỂM ĐIỂM CÁ NHÂN', (d.namHoc ? 'Năm học ' + d.namHoc : 'Năm ...'));
    h.dong('Họ và tên: ', d.hoTen); h.dong('Chức vụ: ', d.chucVu); h.dong('Đơn vị công tác: ', d.donViCT);
    h.muc('I. ƯU ĐIỂM, KẾT QUẢ ĐẠT ĐƯỢC');
    [['1. Về tư tưởng chính trị', d.tuTuong], ['2. Về phẩm chất đạo đức, lối sống; ý thức tổ chức kỷ luật', d.daoDuc], ['3. Về thực hiện chức trách, nhiệm vụ được giao (giảng dạy, nghiên cứu khoa học, công tác khác)', d.nhiemVu], ['4. Về tinh thần học tập, tự bồi dưỡng', d.hocTap]].forEach(([t, v]) => { h.k.push(w.para(w.run(t, { b: true, i: true }), { before: 80, after: 60 })); h.doan(v, 2); });
    h.muc('II. HẠN CHẾ, KHUYẾT ĐIỂM VÀ NGUYÊN NHÂN'); h.doan(d.hanChe, 3);
    h.muc('III. PHƯƠNG HƯỚNG, BIỆN PHÁP KHẮC PHỤC'); h.doan(d.phuongHuong, 2);
    h.muc('IV. TỰ ĐÁNH GIÁ, XẾP LOẠI');
    const XL = ['Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ'];
    XL.forEach(x => h.k.push(w.para(w.run((d.xepLoai === x ? '☒ ' : '☐ ') + x), { indent: { left: w.mm(10) }, after: 40, keepNext: true })));
    h.ky([['NGƯỜI TỰ KIỂM ĐIỂM', d.hoTen]], d);
    return h.xong('Bản kiểm điểm ' + (d.hoTen || ''), d);
  }
  const api = { vanBan, bienBan, deThi, phieuCham, deCuong, slides, bangDiem, diemDanh, lichTuan, tienDo, thongKe, tronDe, phieuDiem, lichHK, docDanY, docDS, tachTen, THEMES, docCauTN, tronVersions, docBang, demNgay, lichHocKy, docSo, kiemTraWord, docThu, dmy, oChu, phieuGiao, nhanXetKL, thuyetMinh, nhatKyHD, maTran, maTranTinh, bbChamThi, thanhDanY, chiaDeu, bangTuDong, dsTuDong, dsPhongThi, bbCoiThi, diemRenLuyen, keKhaiGio, baoCaoThanhTich, kiemDiem, chiaSlide, docSoLieu, docHang, tachPhuLuc,
    _: { lib, GD, isNode, FONT, lines, pad, ngayChu, tachTen, docDS, W, pack, hocVu, wbNew, out, head, title, colL, box, cellsBox, soVN, docNgay, dmy, ymd, chiaDeu, docSo, addChart, repack, MIME, tachCT, xe, tachPhuLuc } };
  if (isNode) module.exports = api; else root.OfficeGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
