/* Bộ tạo file, phần 2: thí nghiệm và thiết bị, giáo án, dự giờ, khảo sát, đơn từ, khung báo cáo, tính toán viễn thông.
   Cần nạp sau gen.js. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const O = isNode ? require('./gen.js') : root.OfficeGen, U = O._;
  const { lib, GD, FONT, lines, pad, ngayChu, tachTen, docDS, W, pack, hocVu, wbNew, out, head, title, colL, box, cellsBox, soVN, docNgay, dmy, chiaDeu, docSo, repack, MIME, tachCT, xe } = U;
  const cot = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/\t|\|/).map(x => x.trim());
  const trong = v => v == null || String(v).trim() === '';
  const vnd = n => Math.round(n).toLocaleString('de-DE');
  const xam = 'FFF4F4F1', vang = 'FFFFF6CC';
  const to = (c, argb) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } }; };
  const nho = (ws, addr, t, merge) => { const c = ws.getCell(addr); c.value = t; c.font = { name: FONT, italic: true, size: 11 }; c.alignment = { wrapText: true, vertical: 'top' }; if (merge) ws.mergeCells(merge); };

  /* ===== WORD ===== */
  // Đoạn chữ có dòng công thức "= ..." căn giữa, chỉ số trên dưới; bảng "|"; gạch đầu dòng.
  function noiDung(w, text, o = {}) {
    const out = []; let bo = [];
    const xa = () => { if (bo.length) out.push(...w.body(bo.join('\n'), false, true)); bo = []; };
    lines(text).forEach(l => { const m = /^=\s*(\S.*)$/.exec(l.trim()); if (m) { xa(); out.push(new w.D.Paragraph({ alignment: w.C, spacing: { before: 60, after: 120 }, children: tachCT(m[1], {}).map(r => new w.D.TextRun({ text: r.text, font: 'Cambria Math', size: 28, subScript: !!r.options.subscript, superScript: !!r.options.superscript })) })); } else bo.push(l); });
    xa(); return out;
  }
  const oTrong = (w, t, cao) => w.Tbl({ width: { size: w.TW, type: w.D.WidthType.DXA }, columnWidths: [w.TW], layout: w.D.TableLayoutType.FIXED, rows: [new w.D.TableRow({ cantSplit: true, height: { value: w.mm(cao), rule: w.D.HeightRule.ATLEAST }, children: [new w.D.TableCell({ borders: w.SBc, verticalAlign: w.D.VerticalAlign.CENTER, width: { size: w.TW, type: w.D.WidthType.DXA }, children: [w.para(w.run(t, { size: 12, i: true }), { al: w.C })] })] })] });
  // Thêm n dòng trống vào bảng số liệu để ghi tay.
  const themDong = (bang, n) => { const L = lines(bang); if (!L.length) return ''; const c = cot(L[0]).length; return L.concat(Array.from({ length: Math.max(0, n) }, (_, i) => '| ' + (L.length + i) + ' |' + ' |'.repeat(c - 1))).join('\n'); };

  // 1. Phiếu hướng dẫn thí nghiệm, thực hành; kèm mẫu báo cáo cho sinh viên
  function phieuTN(d) {
    const h = hocVu(), w = h.w, D = w.D;
    const dau = (ten, sub) => { h.k.push(w.grid([[w.para(w.run((d.coQuan || 'TÊN TRƯỜNG').toUpperCase(), { size: 12 }), { al: w.C }), w.para(w.run((d.donVi || 'TÊN KHOA').toUpperCase(), { size: 12, b: true }), { al: w.C })], [w.para(w.run(ten, { size: 14, b: true }), { al: w.C }), w.para(w.run(sub, { size: 12, i: true }), { al: w.C })]], [w.mm(65), w.TW - w.mm(65)])); };
    const sub = ['Học phần: ' + (d.hocPhan || '...'), d.thoiLuong && 'Thời lượng: ' + d.thoiLuong, d.nhom && 'Nhóm: ' + d.nhom].filter(Boolean).join('  ·  ');
    const ten = `BÀI ${(d.soBai || '...')}. ${(d.tenBai || '[TÊN BÀI]').toUpperCase()}`;
    dau('HƯỚNG DẪN THÍ NGHIỆM, THỰC HÀNH', sub);
    h.k.push(w.para(w.run(ten, { b: true, size: 15 }), { al: w.C, before: 240, after: 160 }));
    let n = 0; const muc = t => h.muc(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n++] + '. ' + t);
    const phan = (t, v) => { if (trong(v)) return; muc(t); h.k.push(...noiDung(w, v)); };
    phan('MỤC TIÊU', d.mucTieu); phan('CƠ SỞ LÝ THUYẾT', d.coSo); phan('THIẾT BỊ, DỤNG CỤ (CHO MỖI NHÓM)', d.thietBi);
    if (d.soDo !== 'khong') { muc('SƠ ĐỒ ĐẤU NỐI'); h.k.push(oTrong(w, 'Chèn sơ đồ mạch, sơ đồ đo hoặc tô-pô mạng (Insert > Pictures)', 50)); h.k.push(w.para(w.run(''), { after: 40 })); }
    phan('CÁC BƯỚC THỰC HIỆN', d.buoc);
    if (!trong(d.anToan)) { muc('AN TOÀN VÀ LƯU Ý'); h.k.push(...noiDung(w, d.anToan)); }
    phan('CÂU HỎI CHUẨN BỊ VÀ MỞ RỘNG', d.cauHoi);
    if (!trong(d.danhGia)) phan('ĐÁNH GIÁ', d.danhGia);
    if (d.kemBC !== 'khong') {
      h.k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
      dau('BÁO CÁO THÍ NGHIỆM, THỰC HÀNH', sub);
      h.k.push(w.para(w.run(ten, { b: true, size: 15 }), { al: w.C, before: 240, after: 120 }));
      h.k.push(w.bangDong(['| Họ và tên | Mã sinh viên | Lớp, nhóm | Ngày thực hành |', '| | | | |', '| | | | |', '| | | | |'])); h.k.push(w.para(w.run(''), { after: 40 }));
      h.muc('1. Kết quả đo, số liệu gốc'); h.k.push(...w.body(themDong(d.bangSL || '| Lần đo | Giá trị 1 | Giá trị 2 | Ghi chú |', Math.min(Math.max(parseInt(d.soDongSL, 10) || 5, 1), 25))));
      h.muc('2. Xử lý số liệu, tính toán'); h.doan('', 5);
      h.muc('3. Đồ thị, ảnh màn hình'); h.k.push(oTrong(w, 'Vẽ hoặc dán đồ thị, ảnh chụp kết quả; ghi rõ tên trục, đơn vị', 55));
      h.muc('4. Nhận xét, so sánh với lý thuyết, nguyên nhân sai số'); h.doan('', 5);
      const ch = lines(d.cauHoi).filter(x => !/^\|/.test(x.trim()));
      if (ch.length) { h.muc('5. Trả lời câu hỏi'); ch.forEach(c => { h.k.push(w.para(w.run(c.trim(), { size: 13, i: true }), { al: w.J, after: 40, keepNext: true })); h.doan('', 2); }); }
      h.k.push(w.para(w.run('', { size: 6 }), { before: 120 })); h.k.push(w.bangDong(['| Chuẩn bị | Thao tác | Kết quả | Báo cáo | Điểm tổng | Giảng viên ký |', '| | | | | | |']));
    }
    return h.xong('Hướng dẫn thí nghiệm ' + (d.tenBai || ''), d);
  }

  // 2. Phiếu mượn trả, biên bản sự cố, biên bản bàn giao thiết bị
  function phieuThietBi(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    const tb = lines(d.dsTB).map(cot);
    if (d.loai === 'suco') {
      h.tieuDe('BIÊN BẢN KIỂM TRA SỰ CỐ, HỎNG THIẾT BỊ', d.phong || '');
      h.dong('Thời gian lập: ', d.thoiGian); h.dong('Địa điểm: ', d.phong); h.dong('Người phát hiện, sử dụng: ', d.benNhan); h.dong('Người quản lý phòng thí nghiệm: ', d.benGiao);
      h.muc('1. Thiết bị gặp sự cố'); h.bang(['TT', 'Tên thiết bị, ký hiệu, số máy', 'Số lượng', 'Tình trạng khi kiểm tra'], (tb.length ? tb : [['', '', '']]).map((r, i) => [i + 1, r[0], r[1], r[2]]), [12, 65, 22, 66]);
      h.muc('2. Diễn biến và hiện tượng'); h.doan(d.noiDung, 3); h.muc('3. Nguyên nhân ban đầu'); h.doan(d.nguyenNhan, 2);
      h.muc('4. Hướng xử lý, trách nhiệm'); h.doan(d.camKet, 3);
      h.k.push(w.para(w.run('Biên bản lập thành 02 bản có nội dung như nhau, mỗi bên giữ 01 bản./.', { i: true }), { before: 120, keepNext: true }));
      h.ky([['NGƯỜI SỬ DỤNG', d.benNhan], ['NGƯỜI QUẢN LÝ', d.benGiao], [(d.chucVu || 'TRƯỞNG KHOA').toUpperCase(), d.nguoiKy]], d);
      return h.xong('Biên bản sự cố thiết bị', d);
    }
    if (d.loai === 'bangiao') {
      h.tieuDe('BIÊN BẢN BÀN GIAO THIẾT BỊ', d.mucDich || '');
      h.k.push(...w.body(`Hôm nay, ${d.thoiGian || 'ngày ... tháng ... năm ...'}, tại ${d.phong || '...'}, chúng tôi gồm:`));
      h.dong('Bên giao: ', d.benGiao); h.dong('Bên nhận: ', d.benNhan);
      h.muc('1. Danh mục bàn giao'); h.bang(['TT', 'Tên thiết bị, thông số', 'Số lượng', 'Tình trạng, phụ kiện kèm theo'], (tb.length ? tb : [['', '', '']]).map((r, i) => [i + 1, r[0], r[1], r[2]]), [12, 70, 22, 61]);
      h.muc('2. Kiểm tra khi bàn giao'); h.doan(d.noiDung, 2); h.muc('3. Trách nhiệm các bên'); h.doan(d.camKet, 2);
      h.k.push(w.para(w.run('Biên bản được lập thành 02 bản, mỗi bên giữ 01 bản và có giá trị như nhau./.', { i: true }), { before: 120, keepNext: true }));
      h.ky([['BÊN NHẬN', d.benNhan], ['BÊN GIAO', d.benGiao], [(d.chucVu || 'TRƯỞNG KHOA').toUpperCase(), d.nguoiKy]], d);
      return h.xong('Biên bản bàn giao thiết bị', d);
    }
    h.tieuDe('PHIẾU MƯỢN, TRẢ THIẾT BỊ', d.phong || '');
    h.dong('Người mượn: ', d.benNhan); h.dong('Mục đích sử dụng: ', d.mucDich); h.dong('Thời gian mượn: ', d.thoiGian); h.dong('Hạn trả: ', d.hanTra);
    h.muc('Danh mục thiết bị'); h.bang(['TT', 'Tên thiết bị, ký hiệu', 'Số lượng', 'Tình trạng khi mượn', 'Tình trạng khi trả'], (tb.length ? tb : [['', '', '']]).map((r, i) => [i + 1, r[0], r[1], r[2], '']), [12, 55, 20, 40, 38]);
    h.muc('Cam kết của người mượn'); h.doan(d.camKet, 2);
    h.ky([['NGƯỜI MƯỢN', d.benNhan], ['NGƯỜI CHO MƯỢN', d.benGiao], [(d.chucVu || 'TRƯỞNG KHOA').toUpperCase(), d.nguoiKy]], d);
    h.k.push(w.para(w.run('Phần ghi khi trả thiết bị', { b: true }), { before: 240, after: 80, border: { top: { style: w.D.BorderStyle.DASHED, size: 6, color: '555555', space: 8 } }, keepNext: true }));
    h.k.push(w.bangDong(['| Ngày trả | Đủ, thiếu, hỏng | Người trả ký | Người nhận ký |', '| | | | |', '| | | | |']));
    return h.xong('Phiếu mượn trả thiết bị', d);
  }

  // 3. Nội quy phòng thí nghiệm, phòng máy: chữ to để dán tường
  function noiQuy(d) {
    const w = W(), k = [], C = w.C;
    [d.coQuan, d.donVi].filter(Boolean).forEach((x, i) => k.push(w.para(w.run(x.toUpperCase(), { size: 14, b: i === 1 }), { al: C })));
    k.push(w.para(w.run((d.tieuDe || 'NỘI QUY PHÒNG THÍ NGHIỆM').toUpperCase(), { size: 26, b: true }), { al: C, before: 280, after: 60 }));
    if (d.phong) k.push(w.para(w.run(d.phong, { size: 16 }), { al: C, after: 200 }));
    const L = lines(d.dieu), sz = L.join('').length > 1500 ? 13.5 : L.join("").length > 1000 ? 15 : L.join("").length > 750 ? 16.5 : 18; let n = 0;
    L.forEach(l => { const t = l.trim(); if (/^-\s/.test(t)) k.push(w.para(w.run(t, { size: sz - 1 }), { al: w.J, after: 80, line: 252, indent: { left: w.mm(18), hanging: w.mm(5) } })); else { n++; k.push(new w.D.Paragraph({ alignment: w.J, spacing: { after: 130, line: 252 }, indent: { left: w.mm(12), hanging: w.mm(12) }, tabStops: [{ type: w.D.TabStopType.LEFT, position: w.mm(12) }], children: [w.run(n + '.', { size: sz, b: true }), new w.D.TextRun({ children: [new w.D.Tab()], size: sz * 2 }), w.run(t.replace(/^\d+[.)]\s*/, ''), { size: sz })] })); } });
    if (d.lienHe) k.push(w.Tbl({ width: { size: w.mm(170), type: w.D.WidthType.DXA }, columnWidths: [w.mm(170)], layout: w.D.TableLayoutType.FIXED, rows: [new w.D.TableRow({ cantSplit: true, children: [new w.D.TableCell({ borders: w.SBc, width: { size: w.mm(170), type: w.D.WidthType.DXA }, children: [w.para(w.run(d.lienHe, { size: 16, b: true }), { al: C, before: 120, after: 120 })] })] })] }));
    k.push(w.para(w.run('', { size: 8 }), { before: 120 }));
    k.push(w.grid([[w.para(w.run(''))], [w.para(w.run(ngayChu(d.diaDanh, d.ngay), { size: 14, i: true }), { al: C }), w.para(w.run((d.chucVu || 'TRƯỞNG KHOA').toUpperCase(), { size: 14, b: true }), { al: C, after: 1100 }), w.para(w.run(d.nguoiKy || '', { size: 14, b: true }), { al: C })]], [w.mm(80), w.mm(90)]));
    return pack(new w.D.Document({ creator: 'Cẩm nang văn phòng', title: d.tieuDe || 'Nội quy', styles: { default: { document: { run: { font: FONT, size: 30 } } } }, sections: [{ properties: { page: { size: w.page.size, margin: { top: w.mm(18), bottom: w.mm(15), left: w.mm(20), right: w.mm(20) } } }, children: k }] }));
  }

  // 4. Kế hoạch bài giảng (giáo án)
  function giaoAn(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('KẾ HOẠCH BÀI GIẢNG', d.tenBai || '[Tên bài]');
    h.k.push(w.bangDong(['| Thông tin | Nội dung |', `| Học phần | ${d.hocPhan || ''} |`, `| Lớp, số sinh viên | ${d.lop || ''} |`, `| Thời gian, địa điểm | ${d.thoiGian || ''} |`, `| Loại giờ, số tiết | ${d.loaiGio || ''} |`, `| Chuẩn đầu ra đáp ứng | ${d.clo || ''} |`, `| Giảng viên | ${d.gv || ''} |`]));
    const p = (t, v, n) => { h.muc(t); if (trong(v)) h.doan('', n || 2); else h.k.push(...noiDung(w, v)); };
    p('I. MỤC TIÊU BÀI HỌC', d.mucTieu, 3); p('II. CHUẨN BỊ', d.chuanBi, 2); h.muc('III. TIẾN TRÌNH LÊN LỚP');
    const r = lines(d.tienTrinh).map(cot), tong = r.reduce((a, x) => a + (parseInt(x[0], 10) || 0), 0);
    h.bang(['Thời gian', 'Nội dung', 'Hoạt động của giảng viên', 'Hoạt động của sinh viên', 'Phương tiện'], (r.length ? r : [['', '', '', '', '']]).map(x => [/^\d+$/.test(x[0]) ? x[0] + ' phút' : x[0], x[1], x[2], x[3], x[4]]), [18, 42, 43, 38, 24]);
    if (tong) h.k.push(w.para(w.run(`Tổng thời gian: ${tong} phút.`, { size: 13, i: true }), { before: 60 }));
    p('IV. CỦNG CỐ, KIỂM TRA NHANH', d.cungCo, 2); p('V. GIAO VIỆC VỀ NHÀ, TÀI LIỆU', d.veNha, 2); p('VI. RÚT KINH NGHIỆM SAU GIỜ GIẢNG', d.rutKN, 3);
    h.ky([['TRƯỞNG BỘ MÔN', ''], ['GIẢNG VIÊN', d.gv]], d);
    return h.xong('Kế hoạch bài giảng ' + (d.tenBai || ''), d);
  }

  // Bảng tích chọn theo mức (dự giờ, khảo sát). Dòng bắt đầu "#" là tên nhóm.
  function bangTich(w, dong, muc, o = {}) {
    const D = w.D, R = o.rong || w.TW, c1 = w.mm(11), cm = w.mm(o.cm || 12), cw = [c1, R - c1 - cm * muc.length, ...muc.map(() => cm)]; let n = 0;
    const pd = o.pd == null ? 40 : o.pd, c = (t, i, x = {}) => new D.TableCell({ width: { size: x.span ? R : cw[i], type: D.WidthType.DXA }, columnSpan: x.span, borders: w.SBc, verticalAlign: D.VerticalAlign.CENTER, shading: x.fill ? { type: D.ShadingType.CLEAR, color: 'auto', fill: x.fill } : undefined, children: [w.para(w.run(t, { size: x.size || 13, b: !!x.b }), { al: i === 1 || x.span ? D.AlignmentType.LEFT : w.C, before: pd, after: pd, keepNext: !!x.span })] });
    return w.Tbl({ width: { size: R, type: D.WidthType.DXA }, columnWidths: cw, layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: ['TT', o.ten || 'Nội dung', ...muc].map((t, i) => c(t, i, { b: true, fill: 'EDEDE9', size: i > 1 ? 11.5 : 13 })) }),
      ...dong.map(l => { const t = l.trim(); if (/^#/.test(t)) return new D.TableRow({ cantSplit: true, children: [c(t.replace(/^#+\s*/, ''), 0, { span: muc.length + 2, b: true, fill: 'F6F6F3' })] }); n++; const m = /^(.*?)\s*\|\s*(\d)\s*$/.exec(t), chon = m ? +m[2] : 0; return new D.TableRow({ cantSplit: true, children: [c(String(n), 0), c(m ? m[1] : t, 1), ...muc.map((_, i) => c(i + 1 === chon ? '☒' : '☐', i + 2, { size: 14, b: i + 1 === chon }))] }); })] });
  }
  // 5. Phiếu dự giờ
  function duGio(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, []));
    h.tieuDe('PHIẾU DỰ GIỜ, ĐÁNH GIÁ GIỜ GIẢNG', ''); h.dong('Giảng viên: ', d.gv); h.dong('Học phần, bài giảng: ', d.tenBai); h.dong('Lớp, phòng, thời gian: ', d.lop); h.dong('Người dự giờ: ', d.nguoiDu);
    const L = lines(d.tieuChi), n = L.filter(x => !/^#/.test(x.trim())).length, diem = L.map(x => /\|\s*([1-5])\s*$/.exec(x)).filter(Boolean).map(m => +m[1]), du = n > 0 && diem.length === n, tongD = diem.reduce((a, b) => a + b, 0), tb = du ? Math.round(tongD / n * 10) / 10 : 0;
    h.k.push(w.para(w.run('Đánh dấu một mức cho mỗi tiêu chí: 1 = Chưa đạt, 2 = Cần cải thiện, 3 = Đạt, 4 = Khá, 5 = Tốt.', { size: 11.5, i: true }), { before: 60, after: 60 }));
    h.k.push(bangTich(w, L, ['1', '2', '3', '4', '5'], { ten: 'Tiêu chí', cm: 11, pd: 10 }));
    h.k.push(w.para([w.run('Tổng điểm: ', { b: true }), w.run(du ? `${tongD} / ${n * 5}` : `......... / ${n * 5}`), w.run('     Điểm trung bình: ', { b: true }), w.run(du ? String(tb).replace('.', ',') + ' / 5' : '......... / 5'), w.run('     Xếp loại: ', { b: true }), w.run(du ? (tb >= 4.5 ? 'Tốt' : tb >= 3.5 ? 'Khá' : tb >= 2.5 ? 'Đạt' : 'Chưa đạt') : '.................')], { before: 140, after: 60 }));
    if (!trong(d.xepLoai)) h.k.push(w.para(w.run(d.xepLoai, { size: 11, i: true }), { after: 40 }));
    h.muc('Ưu điểm nổi bật'); h.doan(d.uuDiem, 2); h.muc('Nội dung nên điều chỉnh'); h.doan(d.gopY, 2);
    h.ky([['GIẢNG VIÊN', d.gv], ['NGƯỜI DỰ GIỜ', d.nguoiDu]], d); return h.xong('Phiếu dự giờ ' + (d.gv || ''), d);
  }
  // 6. Phiếu khảo sát
  function khaoSat(d) {
    const h = hocVu(), w = h.w, muc = lines(d.muc).length > 1 ? lines(d.muc).map(x => x.trim()) : ['Rất không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Rất đồng ý'];
    [d.coQuan, d.donVi].filter(Boolean).forEach((x, i) => h.k.push(w.para(w.run(x.toUpperCase(), { size: 12, b: i === 1 }))));
    h.tieuDe(d.tieuDe || 'PHIẾU KHẢO SÁT Ý KIẾN', d.phu || ''); if (!trong(d.loiMo)) h.k.push(...w.body(d.loiMo));
    if (!trong(d.thongTin)) { h.muc('A. THÔNG TIN CHUNG'); lines(d.thongTin).forEach(x => h.dong(x.replace(/:?\s*$/, ': '), '')); }
    h.muc((trong(d.thongTin) ? 'A' : 'B') + '. Ý KIẾN ĐÁNH GIÁ'); h.k.push(w.para(w.run('Đánh dấu vào một ô ở mỗi dòng.', { size: 13, i: true }), { after: 80, keepNext: true }));
    h.k.push(bangTich(w, lines(d.cauHoi), muc, { cm: muc.length > 4 ? 16 : 18, pd: 20 }));
    if (!trong(d.cauMo)) { h.muc((trong(d.thongTin) ? 'B' : 'C') + '. Ý KIẾN KHÁC'); lines(d.cauMo).forEach((q, i) => { h.k.push(w.para(w.run(`${i + 1}. ${q.trim()}`), { al: w.J, after: 60, keepNext: true })); h.doan('', 2); }); }
    h.k.push(w.para(w.run(d.loiKet || 'Trân trọng cảm ơn ý kiến của Anh/Chị.', { i: true }), { al: w.C, before: 200 })); return h.xong(d.tieuDe || 'Phiếu khảo sát', d);
  }
  // 7. Đơn từ cá nhân
  function donTu(d) {
    const w = W(), k = [], C = w.C;
    k.push(w.para(w.run('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { size: 13, b: true }), { al: C })); k.push(w.para(w.run('Độc lập - Tự do - Hạnh phúc', { size: 14, b: true }), { al: C })); k.push(w.rule(w.mm(53), w.mm(53)));
    k.push(w.para(w.run((d.tenDon || 'ĐƠN ĐỀ NGHỊ').toUpperCase(), { b: true, size: 16 }), { al: C, before: 240 })); if (d.veViec) k.push(w.para(w.run(d.veViec, { b: true }), { al: C, before: 40 }));
    const kg = lines(d.kinhGui); if (kg.length <= 1) k.push(w.para(w.run('Kính gửi: ' + (kg[0] || '...').replace(/^-\s*/, '').replace(/[;.]$/, '') + '.'), { al: C, before: 240, after: 200 })); else { k.push(w.para(w.run('Kính gửi:'), { before: 240, after: 40, indent: { left: w.mm(30) } })); kg.forEach((x, i) => k.push(w.para(w.run('- ' + x.replace(/^-\s*/, '').replace(/[;.]\s*$/, '') + (i === kg.length - 1 ? '.' : ';')), { indent: { left: w.mm(48) }, after: i === kg.length - 1 ? 200 : 40 }))); }
    const dong = (a, b) => k.push(trong(b) ? w.cham(a) : w.para([w.run(a), w.run(String(b))], { al: w.J, after: 80, line: GD }));
    if (!trong(d.hoTen)) dong('Tôi tên là: ', d.hoTen); if (!trong(d.chucVuDV)) dong('Chức vụ, đơn vị công tác: ', d.chucVuDV); if (!trong(d.lienLac)) dong('Điện thoại, thư điện tử: ', d.lienLac);
    k.push(...w.body(d.noiDung || '...', true)); k.push(w.para(w.run('', { size: 6 }), { after: 80, keepNext: true }));
    const trai = lines(d.yKien).length ? lines(d.yKien).flatMap(x => [w.para(w.run(x.toUpperCase(), { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 1000 })]) : [w.para(w.run(''))];
    k.push(w.grid([trai, [w.para(w.run(ngayChu(d.diaDanh, d.ngay), { size: 13.5, i: true }), { al: C }), w.para(w.run('NGƯỜI LÀM ĐƠN', { size: 13, b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 1000 }), w.para(w.run(d.hoTen || '', { b: true }), { al: C })]], [w.TW / 2, w.TW / 2]));
    return pack(new w.D.Document({ creator: 'Cẩm nang văn phòng', title: d.tenDon || 'Đơn', styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections: [{ properties: { page: w.page }, children: k }] }));
  }
  // 8. Lý lịch khoa học (mẫu chung)
  function lyLich(d) {
    const h = hocVu(), w = h.w; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, [])); h.tieuDe('LÝ LỊCH KHOA HỌC', '');
    h.muc('I. THÔNG TIN CHUNG'); [['Họ và tên: ', d.hoTen], ['Ngày, tháng, năm sinh: ', d.ngaySinh], ['Học hàm, học vị; năm nhận: ', d.hocVi], ['Chức danh, chức vụ hiện nay: ', d.chucVuHN], ['Đơn vị công tác: ', d.donViCT], ['Điện thoại, thư điện tử: ', d.lienLac], ['Hướng nghiên cứu chính: ', d.huong]].forEach(([a, b]) => h.dong(a, b));
    const bg = (t, hd, v, cw) => { h.muc(t); const r = lines(v).map(cot); h.bang(hd, r.length ? r : [hd.map(() => ''), hd.map(() => '')], cw); };
    bg('II. QUÁ TRÌNH ĐÀO TẠO', ['Thời gian', 'Bậc đào tạo, chuyên ngành', 'Cơ sở đào tạo'], d.daoTao, [32, 68, 65]); bg('III. QUÁ TRÌNH CÔNG TÁC', ['Thời gian', 'Chức vụ, công việc', 'Cơ quan'], d.congTac, [32, 68, 65]);
    bg('IV. ĐỀ TÀI ĐÃ VÀ ĐANG THAM GIA', ['Thời gian', 'Tên đề tài, cấp quản lý', 'Vai trò', 'Kết quả'], d.deTai, [28, 77, 30, 30]);
    h.muc('V. CÔNG TRÌNH ĐÃ CÔNG BỐ'); const cb = lines(d.congBo); if (cb.length) cb.forEach((x, i) => h.k.push(w.para(w.run(`[${i + 1}] ` + x.trim(), { size: 13.5 }), { al: w.J, after: 60, indent: { left: w.mm(10), hanging: w.mm(10) } }))); else h.doan('', 3);
    bg('VI. GIẢNG DẠY, HƯỚNG DẪN SINH VIÊN', ['Năm học', 'Học phần, nội dung hướng dẫn', 'Số lượng'], d.giangDay, [32, 103, 30]); h.muc('VII. NGOẠI NGỮ, TIN HỌC, KHEN THƯỞNG'); h.doan(d.khac, 2);
    h.k.push(w.para(w.run('Tôi cam đoan các thông tin trên là đúng sự thật.', { i: true }), { before: 160, keepNext: true })); h.ky([['XÁC NHẬN CỦA ĐƠN VỊ', ''], ['NGƯỜI KHAI', d.hoTen]], d); return h.xong('Lý lịch khoa học ' + (d.hoTen || ''), d);
  }
  // 9. Phiếu xếp loại chất lượng viên chức, bố cục theo Phụ lục II Nghị định 233/2026/NĐ-CP
  function xepLoaiVC(d) {
    const h = hocVu(), w = h.w, a = soVN(d.diemChung), b = soVN(d.diemNV), co = isFinite(a) && isFinite(b), t = co ? Math.round((a + b) * 100) / 100 : null, vn = x => String(x).replace('.', ',');
    h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, [])); h.tieuDe('PHIẾU XẾP LOẠI CHẤT LƯỢNG VIÊN CHỨC', 'Năm ' + (d.nam || '...')); h.dong('Họ và tên: ', d.hoTen); h.dong('Chức vụ, chức danh nghề nghiệp: ', d.chucVuDV); h.dong('Đơn vị công tác: ', d.donViCT);
    h.muc('I. TỔNG HỢP KẾT QUẢ THEO DÕI, ĐÁNH GIÁ'); h.bang(['Nội dung', 'Điểm tối đa', 'Điểm đạt được'], [['1. Tiêu chí chung', '30', isFinite(a) ? vn(a) : ''], ['2. Kết quả thực hiện nhiệm vụ', '70', isFinite(b) ? vn(b) : ''], ['3. Tổng điểm trong năm', '100', co ? vn(t) : '']], [100, 32, 33]);
    h.k.push(w.para(w.run('4. Ưu điểm', { b: true }), { before: 140, after: 60, keepNext: true })); h.doan(d.uuDiem, 4); h.k.push(w.para(w.run('5. Hạn chế', { b: true }), { before: 100, after: 60, keepNext: true })); h.doan(d.hanChe, 2);
    const M = ['Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ'], tich = c => M.forEach(x => h.k.push(w.para(w.run((c === x ? '☒ ' : '☐ ') + x), { indent: { left: w.mm(10) }, after: 40, keepNext: true })));
    h.muc('II. VIÊN CHỨC TỰ XẾP LOẠI'); tich(d.tuXL); h.ky([['VIÊN CHỨC TỰ XẾP LOẠI', d.hoTen]], d); h.muc('III. KẾT QUẢ XẾP LOẠI CỦA CẤP CÓ THẨM QUYỀN'); tich('');
    h.muc('IV. NHẬN XÉT CỦA CẤP CÓ THẨM QUYỀN, ĐỀ XUẤT XỬ LÝ (NẾU CÓ)'); h.doan('', 3); h.ky([['CẤP CÓ THẨM QUYỀN XẾP LOẠI', '']], d); return h.xong('Phiếu xếp loại viên chức ' + (d.hoTen || ''), d);
  }
  // 10. Giấy đề nghị thanh toán, tạm ứng (mẫu chung)
  function thanhToan(d) {
    const h = hocVu(), w = h.w, tu = d.loai === 'tamung'; h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, [])); h.tieuDe(tu ? 'GIẤY ĐỀ NGHỊ TẠM ỨNG' : 'GIẤY ĐỀ NGHỊ THANH TOÁN', '');
    h.k.push(w.para(w.run('Kính gửi: ' + (d.kinhGui || '...').replace(/\.$/, '') + '.'), { al: w.C, after: 160 })); h.dong('Họ và tên người đề nghị: ', d.hoTen); h.dong('Bộ phận: ', d.boPhan); h.dong(tu ? 'Lý do tạm ứng: ' : 'Nội dung thanh toán: ', d.lyDo);
    const r = lines(d.khoan).map(cot), so = x => parseFloat(String(x || '').replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); let tong = 0;
    const rows = (r.length ? r : [['', '', '', '']]).map((x, i) => { const q = so(x[2]), g = so(x[3]), t = isFinite(q) && isFinite(g) ? q * g : NaN; if (isFinite(t)) tong += t; return [i + 1, x[0], x[1], x[2], isFinite(g) ? vnd(g) : x[3], isFinite(t) ? vnd(t) : '']; });
    h.muc('Chi tiết các khoản'); h.bang(['TT', 'Nội dung', 'Đơn vị tính', 'Số lượng', 'Đơn giá (đồng)', 'Thành tiền (đồng)'], [...rows, ['', 'Tổng cộng', '', '', '', tong ? vnd(tong) : '']], [11, 58, 20, 18, 28, 30]);
    h.k.push(w.para(w.run('Bằng chữ: ' + (tong ? docSo(String(Math.round(tong)), { dong: true, chan: true }) : '....................................................................'), { i: true }), { before: 100, after: 60 }));
    if (tu) h.dong('Thời hạn thanh toán tạm ứng: ', d.hanTT); else h.dong('Chứng từ kèm theo: ', d.chungTu); h.dong('Hình thức nhận tiền: ', d.nhanTien);
    h.ky([['NGƯỜI ĐỀ NGHỊ', d.hoTen], ['PHỤ TRÁCH BỘ PHẬN', ''], ['KẾ TOÁN', ''], ['NGƯỜI DUYỆT', '']], d); return h.xong(tu ? 'Giấy đề nghị tạm ứng' : 'Giấy đề nghị thanh toán', d);
  }
  // 11. Biên bản họp hội đồng chấm đồ án, tính điểm trung bình
  function bbBaoVe(d) {
    const h = hocVu(), w = h.w, tv = lines(d.thanhVien).map(cot), ds = tv.map(x => soVN(x[2])).filter(isFinite), tb = ds.length && ds.length === tv.length ? Math.round(ds.reduce((a, b) => a + b, 0) / ds.length * 100) / 100 : null, hd = soVN(d.diemHD), pb = soVN(d.diemPB);
    h.k.push(w.header({ coQuan: d.coQuan, donVi: d.donVi, diaDanh: d.diaDanh, ngay: d.ngay }, [])); h.tieuDe('BIÊN BẢN HỌP HỘI ĐỒNG CHẤM ' + (d.loai || 'ĐỒ ÁN TỐT NGHIỆP'), d.hoiDong || ''); h.dong('Sinh viên: ', d.sv); h.dong('Mã sinh viên, lớp: ', d.lop); h.dong('Tên đề tài: ', d.deTai); h.dong('Giảng viên hướng dẫn: ', d.gvhd); h.dong('Thời gian, địa điểm: ', d.thoiGian);
    h.muc('1. Thành viên Hội đồng và điểm chấm'); h.bang(['TT', 'Họ và tên', 'Nhiệm vụ', 'Điểm', 'Ký tên'], (tv.length ? tv : [['', 'Chủ tịch'], ['', 'Thư ký'], ['', 'Ủy viên']]).map((x, i) => [i + 1, x[0], x[1], x[2] || '', '']), [12, 62, 36, 20, 35]);
    h.muc('2. Tóm tắt nội dung trình bày'); h.doan(d.tomTat, 2); h.muc('3. Câu hỏi của Hội đồng và trả lời của sinh viên'); h.doan(d.hoiDap, 5); h.muc('4. Nhận xét, yêu cầu chỉnh sửa'); h.doan(d.nhanXet, 3); h.muc('5. Kết quả');
    const tong = tb != null && isFinite(hd) && isFinite(pb) ? Math.round((tb * soVN(d.tlHoiDong || 60) + hd * soVN(d.tlHD || 20) + pb * soVN(d.tlPB || 20))) / 100 : null, vn = x => x == null || !isFinite(x) ? '' : String(x).replace('.', ',');
    h.bang(['Thành phần', 'Tỷ lệ (%)', 'Điểm'], [['Giảng viên hướng dẫn', d.tlHD || '20', vn(hd)], ['Giảng viên phản biện', d.tlPB || '20', vn(pb)], ['Trung bình các thành viên Hội đồng', d.tlHoiDong || '60', vn(tb)], ['Điểm tổng kết', '100', vn(tong)]], [95, 35, 35]);
    h.k.push(w.para([w.run('Điểm bằng chữ: ', { b: true }), w.run(tong != null ? docSo(vn(tong)) : '......................................................')], { before: 100, after: 60 })); h.k.push(w.para([w.run('Kết luận: ', { b: true }), w.run(d.ketLuan || 'Đạt / Không đạt yêu cầu của đồ án tốt nghiệp.')], { after: 60, keepNext: true }));
    h.ky([['THƯ KÝ HỘI ĐỒNG', d.thuKy], ['CHỦ TỊCH HỘI ĐỒNG', d.chuTich]], d); return h.xong('Biên bản bảo vệ ' + (d.sv || ''), d);
  }
  // 12. Khung báo cáo đồ án, bài tập lớn, giáo trình: bìa, mục lục tự động, tiêu đề đúng kiểu Heading
  function khungBC(d) {
    const w = W(), D = w.D, mm = v => Math.round(v * 56.7), C = D.AlignmentType.CENTER, J = D.AlignmentType.JUSTIFIED, K = [], toc = [], hinh = [], bangDS = [], TW = mm(155);
    const run = (t, o = {}) => new D.TextRun(Object.assign({ text: t, font: FONT, size: 26 }, o)), giua = (t, sz, o = {}) => new D.Paragraph({ alignment: C, spacing: { before: o.before || 0, after: o.after || 0 }, children: [run(t, { size: sz * 2, bold: !!o.b, italics: !!o.i })] });
    const doan = t => new D.Paragraph({ alignment: J, spacing: { after: 120, line: 360 }, indent: { firstLine: mm(10) }, children: [run(t)] });
    const fig = (t, k) => new D.Paragraph({ alignment: C, spacing: { before: k === 'b' ? 120 : 60, after: k === 'b' ? 60 : 160 }, keepNext: k === 'b', children: [run(t, { italics: true })] });
    let ch = 0, nh = 0, nb = 0, sau = '';
    const dm = lines(d.deCuong), G = w.gom(d.deCuong);
    G.forEach(l => {
      if (Array.isArray(l)) { K.push(w.bangDong(l, { rong: TW, size: 12.5 })); K.push(new D.Paragraph({ spacing: { after: 60 }, children: [] })); return; }
      const t = l.trim(), m = /^(#{1,3})\s*(.*)$/.exec(t);
      if (m) { const lv = m[1].length; if (lv === 1) { const mc = /^chương\s+(\d+)/i.exec(m[2]); ch = mc ? +mc[1] : ch; if (mc) { nh = 0; nb = 0; } } const ten = lv === 1 ? m[2].toUpperCase() : m[2];
        toc.push({ title: ten, level: lv }); K.push(new D.Paragraph({ heading: [D.HeadingLevel.HEADING_1, D.HeadingLevel.HEADING_2, D.HeadingLevel.HEADING_3][lv - 1], pageBreakBefore: lv === 1 && K.length > 0, keepNext: true, children: [new D.TextRun({ text: ten })] })); return; }
      let x; if ((x = /^\[hình\]\s*(.*)$/i.exec(t))) { nh++; const cap = `Hình ${ch || 1}.${nh}. ${x[1]}`; hinh.push(cap); K.push(new D.Table({ width: { size: TW, type: D.WidthType.DXA }, columnWidths: [TW], layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ cantSplit: true, height: { value: mm(55), rule: D.HeightRule.ATLEAST }, children: [new D.TableCell({ borders: w.SBc, verticalAlign: D.VerticalAlign.CENTER, width: { size: TW, type: D.WidthType.DXA }, children: [new D.Paragraph({ alignment: C, keepNext: true, children: [run('Chèn hình ở đây, rồi xóa khung này', { italics: true, size: 24, color: '666666' })] })] })] })] })); K.push(fig(cap)); return; }
      if ((x = /^\[bảng\]\s*(.*)$/i.exec(t))) { nb++; const cap = `Bảng ${ch || 1}.${nb}. ${x[1]}`; bangDS.push(cap); K.push(fig(cap, 'b')); return; }
      if ((x = /^=\s*(.*)$/.exec(t))) { K.push(new D.Paragraph({ alignment: C, spacing: { before: 60, after: 120 }, children: tachCT(x[1], {}).map(r => new D.TextRun({ text: r.text, font: 'Cambria Math', size: 26, subScript: !!r.options.subscript, superScript: !!r.options.superscript })) })); return; }
      if (/^-\s/.test(t)) { K.push(new D.Paragraph({ alignment: J, spacing: { after: 80, line: 340 }, indent: { left: mm(15), hanging: mm(5) }, children: [run(t)] })); return; }
      K.push(doan(t));
    });
    // Bìa
    const bia = [giua((d.coQuan || 'TÊN TRƯỜNG').toUpperCase(), 14), giua((d.donVi || 'TÊN KHOA').toUpperCase(), 14, { b: true }), giua('─────────', 12, { after: 1700 }), giua((d.loai || 'ĐỒ ÁN TỐT NGHIỆP').toUpperCase(), 20, { b: true, after: 700 }), giua((d.ten || '[TÊN ĐỀ TÀI]').toUpperCase(), (d.ten || '').length > 70 ? 18 : 22, { b: true, after: 500 }), d.hocPhan ? giua('Học phần: ' + d.hocPhan, 14, { after: 300 }) : giua('', 8, { after: 300 })];
    const tt = lines(d.thongTin).map(l => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, '']; });
    if (tt.length) bia.push(new D.Paragraph({ spacing: { after: 900 }, children: [] }), new D.Table({ alignment: C, width: { size: mm(125), type: D.WidthType.DXA }, columnWidths: [mm(52), mm(73)], layout: D.TableLayoutType.FIXED, borders: w.NB, rows: tt.map(r => new D.TableRow({ children: r.map((x, i) => new D.TableCell({ borders: w.NBc, width: { size: mm(i ? 73 : 52), type: D.WidthType.DXA }, children: [new D.Paragraph({ spacing: { after: 100 }, children: [run(i ? x : x + ':', { size: 28, bold: !!i })] })] })) })) }));
    const nam = giua((d.diaDanh || '[Địa danh]') + ', ' + (d.nam || new Date().getFullYear()), 14, { b: true });
    const td = t => new D.Paragraph({ alignment: C, spacing: { before: 0, after: 240 }, children: [run(t, { bold: true, size: 30 })] }), pg = () => new D.Paragraph({ children: [new D.PageBreak()] }), dau = [];
    if (!trong(d.loiCamOn)) { dau.push(td('LỜI CẢM ƠN'), ...lines(d.loiCamOn).map(doan), pg()); }
    dau.push(td('MỤC LỤC'), new D.TableOfContents('Mục lục', { hyperlink: true, headingStyleRange: '1-3', cachedEntries: toc.length > 1 ? toc : undefined }), new D.Paragraph({ spacing: { before: 160 }, children: [run('Để hiện số trang: bấm chuột phải vào mục lục, chọn Update Field, chọn Update entire table. Xong thì xóa dòng này.', { italics: true, size: 22, color: '777777' })] }));
    if (hinh.length || bangDS.length) { dau.push(pg()); if (hinh.length) dau.push(td('DANH MỤC HÌNH'), ...hinh.map(x => new D.Paragraph({ spacing: { after: 80 }, children: [run(x)] }))); if (bangDS.length) dau.push(new D.Paragraph({ spacing: { before: 300 }, children: [] }), td('DANH MỤC BẢNG'), ...bangDS.map(x => new D.Paragraph({ spacing: { after: 80 }, children: [run(x)] }))); }
    if (!trong(d.vietTat)) { dau.push(pg(), td('DANH MỤC TỪ VIẾT TẮT'), w.bangDong(['| Viết tắt | Nghĩa đầy đủ |', ...lines(d.vietTat).map(x => '| ' + cot(x).join(' | ') + ' |')], { rong: TW, size: 12.5 })); }
    const tl = lines(d.taiLieu); if (tl.length) { K.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new D.TextRun({ text: 'TÀI LIỆU THAM KHẢO' })] })); tl.forEach((x, i) => K.push(new D.Paragraph({ alignment: J, spacing: { after: 100, line: 320 }, indent: { left: mm(12), hanging: mm(12) }, children: [run(`[${i + 1}]  ` + x.trim().replace(/^\[\d+\]\s*/, ''))] }))); }
    const page = { size: { width: mm(210), height: mm(297) }, margin: { top: mm(25), bottom: mm(25), left: mm(35), right: mm(20) } }, chan = { default: new D.Footer({ children: [new D.Paragraph({ alignment: C, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: 26 })] })] }) };
    const hs = (sz, al, o) => ({ run: Object.assign({ font: FONT, size: sz * 2, bold: true, color: '000000' }, o || {}), paragraph: { alignment: al, spacing: { before: al === C ? 0 : 200, after: al === C ? 280 : 120 } } }), kb = { style: D.BorderStyle.DOUBLE, size: 6, color: '000000', space: 20 };
    const doc = new D.Document({ creator: 'Cẩm nang văn phòng', title: d.ten || 'Báo cáo', styles: { default: { document: { run: { font: FONT, size: 26 } }, heading1: hs(15, C), heading2: hs(13.5, D.AlignmentType.LEFT), heading3: hs(13, D.AlignmentType.LEFT, { italics: true }) } },
      sections: [{ properties: { page: Object.assign({}, page, { margin: { top: mm(25), bottom: mm(20), left: mm(30), right: mm(20) }, borders: { pageBorders: { display: D.PageBorderDisplay.ALL_PAGES, offsetFrom: D.PageBorderOffsetFrom.TEXT }, pageBorderTop: kb, pageBorderRight: kb, pageBorderBottom: kb, pageBorderLeft: kb } }) }, footers: { default: new D.Footer({ children: [nam] }) }, children: bia },
        { properties: { page: Object.assign({}, page, { pageNumbers: { start: 1, formatType: D.NumberFormat.LOWER_ROMAN } }) }, footers: chan, children: dau }, { properties: { page: Object.assign({}, page, { pageNumbers: { start: 1, formatType: D.NumberFormat.DECIMAL } }) }, footers: chan, children: K }] });
    return pack(doc);
  }
  /* ===== EXCEL ===== */
  const A4 = (ngang, them) => ({ pageSetup: Object.assign({ paperSize: 9, orientation: ngang ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 } }, them || {}) });
  const rong = (ws, a) => a.forEach((v, i) => { ws.getColumn(i + 1).width = v; });
  const o1 = (ws, r, c, v, o = {}) => { const x = ws.getCell(r, c); x.value = v; x.font = { name: FONT, size: 12, bold: !!o.b, italic: !!o.i, color: o.mau ? { argb: o.mau } : undefined }; x.alignment = { vertical: 'middle', wrapText: o.wrap !== false, horizontal: o.al }; if (o.box !== false) x.border = box; if (o.fmt) x.numFmt = o.fmt; if (o.fill) to(x, o.fill); return x; };
  const doMau = argb => ({ fill: { type: 'pattern', pattern: 'solid', bgColor: { argb } } });
  const ngayXL = s => { const x = docNgay(s, new Date().getFullYear()); return x ? new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) : null; };

  // Sổ quản lý thiết bị phòng thí nghiệm: danh mục, mượn trả, tổng hợp
  async function soThietBi(d) {
    const wb = wbNew(), a = wb.addWorksheet('Danh mục', A4(1, { printTitlesRow: '5:5' })), b = wb.addWorksheet('Mượn trả', A4(1, { printTitlesRow: '4:4' })), c = wb.addWorksheet('Tổng hợp', A4(0));
    const tb = lines(d.dsTB).map(cot), n = Math.min(Math.max(tb.length + 5, parseInt(d.soDong, 10) || 30), 500), e = 5 + n;
    title(a, 'SỔ THEO DÕI THIẾT BỊ' + (d.phong ? ': ' + d.phong.toUpperCase() : ''), [d.donVi, d.quanLy && 'Người quản lý: ' + d.quanLy].filter(Boolean).join('   ·   ') || ' ', 13);
    nho(a, 'A3', 'Nhập cột trắng; cột xám tự tính. Hạn hiệu chuẩn = ngày gần nhất + chu kỳ. Đỏ: quá hạn. Vàng: còn dưới 30 ngày.', 'A3:M3');
    head(a, 5, ['STT', 'Mã', 'Tên thiết bị', 'Ký hiệu, số máy', 'Năm sử dụng', 'Số lượng', 'Dùng tốt', 'Cần sửa, hỏng', 'Vị trí', 'Hiệu chuẩn gần nhất', 'Chu kỳ (tháng)', 'Hạn hiệu chuẩn', 'Trạng thái']);
    for (let i = 0; i < n; i++) { const r = 6 + i, x = tb[i] || [], num = v => (v === '' || v == null || !isFinite(soVN(v)) ? null : soVN(v)), C = { al: 'center' };
      o1(a, r, 1, i + 1, C); o1(a, r, 2, x[0] || null, C); o1(a, r, 3, x[1] || null); o1(a, r, 4, x[2] || null); o1(a, r, 5, num(x[3]), C); o1(a, r, 6, num(x[4]), C); o1(a, r, 7, num(x[5]), C); o1(a, r, 8, { formula: `IF(F${r}="","",F${r}-G${r})` }, { al: 'center', fill: xam }); o1(a, r, 9, x[6] || null); o1(a, r, 10, x[7] ? ngayXL(x[7]) : null, { al: 'center', fmt: 'dd/mm/yyyy' }); o1(a, r, 11, num(x[8]), C);
      o1(a, r, 12, { formula: `IF(OR(J${r}="",K${r}=""),"",EDATE(J${r},K${r}))` }, { al: 'center', fmt: 'dd/mm/yyyy', fill: xam }); o1(a, r, 13, { formula: `IF(L${r}="","",IF(L${r}<TODAY(),"Quá hạn",IF(L${r}<=TODAY()+30,"Sắp đến hạn","Còn hạn")))` }, { al: 'center', fill: xam }); }
    a.addConditionalFormatting({ ref: `L6:M${e}`, rules: [{ type: 'expression', priority: 1, formulae: ['$M6="Quá hạn"'], style: doMau('FFF8C7C7') }, { type: 'expression', priority: 2, formulae: ['$M6="Sắp đến hạn"'], style: doMau('FFFFE9A8') }] });
    a.addConditionalFormatting({ ref: `H6:H${e}`, rules: [{ type: 'expression', priority: 3, formulae: ['AND(ISNUMBER(H6),H6>0)'], style: { font: { bold: true, color: { argb: 'FFB00020' } } } }] });
    rong(a, [6, 10, 32, 18, 10, 9, 9, 10, 14, 14, 10, 14, 14]); a.views = [{ state: 'frozen', xSplit: 3, ySplit: 5 }]; a.autoFilter = `A5:M${e}`;
    title(b, 'SỔ MƯỢN, TRẢ THIẾT BỊ', 'Chọn mã thiết bị, tên tự hiện. Chưa trả mà quá hạn thì tô đỏ.', 10); head(b, 4, ['STT', 'Ngày mượn', 'Mã thiết bị', 'Tên thiết bị', 'Số lượng', 'Người mượn', 'Lớp, đơn vị', 'Hạn trả', 'Ngày trả', 'Trạng thái']);
    const mt = lines(d.muon).map(cot);
    for (let i = 0; i < 60; i++) { const r = 5 + i; for (let k = 1; k <= 10; k++) o1(b, r, k, null, { al: [4, 6, 7].includes(k) ? undefined : 'center', fmt: [2, 8, 9].includes(k) ? 'dd/mm/yyyy' : undefined }); b.getCell(r, 1).value = i + 1; const m = mt[i]; if (m) { if (m[0]) b.getCell(r, 2).value = ngayXL(m[0]); b.getCell(r, 3).value = m[1] || null; if (isFinite(soVN(m[2]))) b.getCell(r, 5).value = soVN(m[2]); b.getCell(r, 6).value = m[3] || null; b.getCell(r, 7).value = m[4] || null; if (m[5]) b.getCell(r, 8).value = ngayXL(m[5]); if (m[6]) b.getCell(r, 9).value = ngayXL(m[6]); } b.getCell(r, 3).dataValidation = { type: 'list', allowBlank: true, formulae: [`'Danh mục'!$B$6:$B$${e}`] };
      b.getCell(r, 4).value = { formula: `IF(C${r}="","",IFERROR(VLOOKUP(C${r},'Danh mục'!$B$6:$C$${e},2,FALSE),"Không có mã này"))` }; b.getCell(r, 10).value = { formula: `IF(C${r}="","",IF(I${r}<>"","Đã trả",IF(AND(H${r}<>"",H${r}<TODAY()),"Quá hạn","Đang mượn")))` }; to(b.getCell(r, 4), xam); to(b.getCell(r, 10), xam); }
    b.addConditionalFormatting({ ref: 'A5:J64', rules: [{ type: 'expression', priority: 1, formulae: ['$J5="Quá hạn"'], style: doMau('FFF8C7C7') }, { type: 'expression', priority: 2, formulae: ['$J5="Đã trả"'], style: { font: { color: { argb: 'FF8A8A82' } } } }] }); rong(b, [6, 13, 12, 32, 9, 24, 16, 13, 13, 13]); b.views = [{ state: 'frozen', ySplit: 4 }];
    title(c, 'TỔNG HỢP TÌNH HÌNH THIẾT BỊ', 'Tự tính từ hai sheet Danh mục và Mượn trả.', 2); head(c, 4, ['Chỉ tiêu', 'Giá trị']);
    [['Số loại thiết bị', `COUNTA('Danh mục'!C6:C${e})`], ['Tổng số lượng', `SUM('Danh mục'!F6:F${e})`], ['Số dùng tốt', `SUM('Danh mục'!G6:G${e})`], ['Số cần sửa, hỏng', `SUM('Danh mục'!H6:H${e})`], ['Tỷ lệ dùng tốt', `IFERROR(B7/B6,0)`, '0.0%'], ['Thiết bị quá hạn hiệu chuẩn', `COUNTIF('Danh mục'!M6:M${e},"Quá hạn")`], ['Thiết bị sắp đến hạn hiệu chuẩn', `COUNTIF('Danh mục'!M6:M${e},"Sắp đến hạn")`], ['Lượt đang mượn', `COUNTIF('Mượn trả'!J5:J64,"Đang mượn")`], ['Lượt mượn quá hạn chưa trả', `COUNTIF('Mượn trả'!J5:J64,"Quá hạn")`]].forEach(([t, f, m], i) => { o1(c, 5 + i, 1, t); o1(c, 5 + i, 2, { formula: f }, { al: 'center', b: true, fmt: m }); }); rong(c, [44, 18]);
    return out(wb);
  }

  // Biểu đồ XY có đường xu hướng, gắn vào sheet thứ 'so' của file xlsx
  async function themXY(buf, o) {
    const Z = lib('JSZip'), z = await Z.loadAsync(buf), sh = xe("'" + o.sheet.replace(/'/g, "''") + "'"), REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PKG = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
    const pt = a => `<c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${a.length}"/>${a.map((v, i) => (v == null || !isFinite(v) ? '' : `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`)).join('')}</c:numCache>`, ttl = (t, s) => `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="${s}" b="1"/></a:pPr><a:r><a:rPr lang="vi-VN" sz="${s}" b="1"/><a:t>${xe(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>`;
    const luoi = '<c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>';
    z.file('xl/charts/chart1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="' + REL + '"><c:roundedCorners val="0"/><c:chart>' + ttl(o.title, 1400) + '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:scatterChart><c:scatterStyle val="lineMarker"/><c:varyColors val="0"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>Số liệu đo</c:v></c:tx><c:spPr><a:ln w="19050"><a:noFill/></a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr><a:solidFill><a:srgbClr val="1D5FA6"/></a:solidFill></c:spPr></c:marker>' +
      '<c:trendline><c:spPr><a:ln w="19050"><a:solidFill><a:srgbClr val="B3261E"/></a:solidFill><a:prstDash val="dash"/></a:ln></c:spPr><c:trendlineType val="linear"/><c:dispRSqr val="1"/><c:dispEq val="1"/></c:trendline>' + `<c:xVal><c:numRef><c:f>${sh}!$${o.xc}$${o.r1}:$${o.xc}$${o.r2}</c:f>${pt(o.x)}</c:numRef></c:xVal><c:yVal><c:numRef><c:f>${sh}!$${o.yc}$${o.r1}:$${o.yc}$${o.r2}</c:f>${pt(o.y)}</c:numRef></c:yVal><c:smooth val="0"/></c:ser><c:axId val="111"/><c:axId val="222"/></c:scatterChart>` +
      `<c:valAx><c:axId val="111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/>${ttl(o.tx, 1100)}<c:numFmt formatCode="General" sourceLinked="0"/><c:tickLblPos val="low"/><c:crossAx val="222"/><c:crosses val="autoZero"/><c:crossBetween val="midCat"/></c:valAx><c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/>${luoi}${ttl(o.ty, 1100)}<c:numFmt formatCode="General" sourceLinked="0"/><c:tickLblPos val="low"/><c:crossAx val="111"/><c:crosses val="autoZero"/><c:crossBetween val="midCat"/></c:valAx></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>`);
    z.file('xl/drawings/drawing1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor>' + `<xdr:from><xdr:col>${o.at[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${o.at[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${o.at[2]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${o.at[3]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>` + '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Đồ thị"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="' + REL + '" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>');
    z.file('xl/drawings/_rels/drawing1.xml.rels', PKG + `<Relationship Id="rId1" Type="${REL}/chart" Target="../charts/chart1.xml"/></Relationships>`);
    const p = `xl/worksheets/sheet${o.so}.xml`, rp = `xl/worksheets/_rels/sheet${o.so}.xml.rels`, line = `<Relationship Id="rIdChart1" Type="${REL}/drawing" Target="../drawings/drawing1.xml"/>`, old = z.file(rp) ? await z.file(rp).async('string') : null; z.file(rp, old ? old.replace('</Relationships>', line + '</Relationships>') : PKG + line + '</Relationships>');
    let ws = await z.file(p).async('string'); if (!/xmlns:r=/.test(ws)) ws = ws.replace('<worksheet ', `<worksheet xmlns:r="${REL}" `); const tag = '<drawing r:id="rIdChart1"/>', m = /<(legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)[\s>/]/.exec(ws); z.file(p, m ? ws.slice(0, m.index) + tag + ws.slice(m.index) : ws.replace('</worksheet>', tag + '</worksheet>'));
    const ct = await z.file('[Content_Types].xml').async('string'); z.file('[Content_Types].xml', ct.replace('</Types>', '<Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>'));
    return repack(await z.generateAsync({ type: 'uint8array' }), MIME.xlsx);
  }
  // Xử lý số liệu đo: đo lặp (trung bình, độ lệch chuẩn, sai số) và hồi quy tuyến tính có đồ thị
  async function xuLySoLieu(d) {
    const wb = wbNew(), a = wb.addWorksheet('Hồi quy và đồ thị', A4(1, { fitToHeight: 1 })), b = wb.addWorksheet('Đo lặp', A4(1));
    const xy = lines(d.xy).map(l => l.split(/\t|\||;|\s{2,}/).map(x => soVN(x.trim()))).filter(x => isFinite(x[0])), n = Math.max(xy.length, 5) + 5, e = 5 + n, tx = d.tenX || 'x', ty = d.tenY || 'y';
    title(a, 'HỒI QUY TUYẾN TÍNH' + (d.tenBai ? ': ' + d.tenBai.toUpperCase() : ''), 'Nhập x, y vào hai cột màu vàng. Phương trình, sai lệch và đồ thị tự cập nhật.', 11); head(a, 5, ['TT', tx, ty, 'y theo đường thẳng', 'Sai lệch', '', 'Kết quả', 'Giá trị']); a.getCell('F5').border = {}; a.getCell('F5').fill = { type: 'pattern', pattern: 'none' };
    const X = `$B$6:$B$${e}`, Y = `$C$6:$C$${e}`; for (let i = 0; i < n; i++) { const r = 6 + i, v = xy[i] || []; o1(a, r, 1, i + 1, { al: 'center' }); o1(a, r, 2, isFinite(v[0]) ? v[0] : null, { fill: vang, al: 'center' }); o1(a, r, 3, isFinite(v[1]) ? v[1] : null, { fill: vang, al: 'center' }); o1(a, r, 4, { formula: `IF(OR(B${r}="",C${r}=""),"",$H$6*B${r}+$H$7)` }, { fill: xam, al: 'center', fmt: '0.0000' }); o1(a, r, 5, { formula: `IF(D${r}="","",C${r}-D${r})` }, { fill: xam, al: 'center', fmt: '0.0000' }); }
    [['Hệ số góc a', `IFERROR(SLOPE(${Y},${X}),"")`, '0.0000'], ['Tung độ gốc b', `IFERROR(INTERCEPT(${Y},${X}),"")`, '0.0000'], ['Hệ số xác định R²', `IFERROR(RSQ(${Y},${X}),"")`, '0.0000'], ['Sai số chuẩn của y', `IFERROR(STEYX(${Y},${X}),"")`, '0.0000'], ['Số điểm đo', `COUNT(${X})`]].forEach(([t, f, m], i) => { o1(a, 6 + i, 7, t, { b: true }); o1(a, 6 + i, 8, { formula: f }, { al: 'center', b: true, fmt: m }); }); o1(a, 11, 7, 'Phương trình', { b: true }); o1(a, 11, 8, { formula: 'IF(H6="","","y = "&ROUND(H6,4)&"x + ("&ROUND(H7,4)&")")' }, { al: 'center' }); rong(a, [6, 16, 16, 18, 13, 3, 24, 30, 10, 10, 10]);
    const L = lines(d.lap).map(l => l.split(/\t|\|/).map(x => x.trim())), k = Math.min(Math.max(...L.map(x => x.length - 1), parseInt(d.soLan, 10) || 5, 2), 15), m = Math.max(L.length + 3, 8), f1 = colL(3), f2 = colL(2 + k), cT = 3 + k;
    title(b, 'XỬ LÝ SỐ LIỆU ĐO LẶP', 'Mỗi dòng một điểm đo. Nhập kết quả các lần đo vào ô màu vàng.', cT + 4); head(b, 4, ['TT', 'Điểm đo, đại lượng', ...Array.from({ length: k }, (_, i) => 'Lần ' + (i + 1)), 'Trung bình', 'Độ lệch chuẩn', 'Sai số chuẩn', 'Sai số tương đối', 'Giá trị lý thuyết']); head(b, 4, ['TT', 'Điểm đo, đại lượng', ...Array.from({ length: k }, (_, i) => 'Lần ' + (i + 1)), 'Trung bình', 'Độ lệch chuẩn', 'Sai số chuẩn của TB', 'Giá trị lý thuyết', 'Sai lệch so với lý thuyết']); b.getRow(4).height = 48;
    for (let i = 0; i < m; i++) { const r = 5 + i, v = L[i] || [], R = `${f1}${r}:${f2}${r}`; o1(b, r, 1, i + 1, { al: 'center' }); o1(b, r, 2, v[0] || null); for (let j = 0; j < k; j++) { const s = soVN(v[j + 1]); o1(b, r, 3 + j, isFinite(s) ? s : null, { fill: vang, al: 'center' }); }
      o1(b, r, cT, { formula: `IF(COUNT(${R})=0,"",AVERAGE(${R}))` }, { fill: xam, al: 'center', fmt: '0.000', b: true }); o1(b, r, cT + 1, { formula: `IF(COUNT(${R})<2,"",STDEV(${R}))` }, { fill: xam, al: 'center', fmt: '0.0000' }); o1(b, r, cT + 2, { formula: `IF(COUNT(${R})<2,"",STDEV(${R})/SQRT(COUNT(${R})))` }, { fill: xam, al: 'center', fmt: '0.0000' }); o1(b, r, cT + 3, null, { fill: vang, al: 'center' }); o1(b, r, cT + 4, { formula: `IF(OR(${colL(cT)}${r}="",${colL(cT + 3)}${r}="",${colL(cT + 3)}${r}=0),"",ABS(${colL(cT)}${r}-${colL(cT + 3)}${r})/ABS(${colL(cT + 3)}${r}))` }, { fill: xam, al: 'center', fmt: '0.0%' }); }
    nho(b, `A${6 + m}`, 'Độ lệch chuẩn tính theo mẫu (STDEV). Sai số chuẩn của trung bình = độ lệch chuẩn / căn bậc hai số lần đo. Kết quả ghi dạng: trung bình ± sai số chuẩn.', `A${6 + m}:${colL(cT + 4)}${6 + m}`); b.getRow(6 + m).height = 34; rong(b, [6, 26, ...Array.from({ length: k }, () => 10), 12, 12, 13, 12, 14]); b.views = [{ state: 'frozen', xSplit: 2, ySplit: 4 }];
    return themXY(await wb.xlsx.writeBuffer(), { so: 1, sheet: 'Hồi quy và đồ thị', title: d.tenBai || `${ty} theo ${tx}`, tx, ty, xc: 'B', yc: 'C', r1: 6, r2: e, x: Array.from({ length: n }, (_, i) => (xy[i] || [])[0]), y: Array.from({ length: n }, (_, i) => (xy[i] || [])[1]), at: [6, 12, 11, 32] });
  }

  // Bảng tính hai cột có ô nhập màu vàng: [nhãn, giá trị | {formula}, đơn vị, ghi chú, kiểu]
  function bangTinh(ws, t, sub, rows) { title(ws, t, sub, 4); head(ws, 4, ['Đại lượng', 'Giá trị', 'Đơn vị', 'Ghi chú, công thức']); let r = 5; const vt = {}; const R = rows.map(x => { if (typeof x === 'string') { vt['#' + r] = 1; r++; return x; } vt[x[0]] = r; return { r: r++, x }; }); r = 5;
    R.forEach(y => { if (typeof y === 'string') { ws.mergeCells(r, 1, r, 4); o1(ws, r, 1, y, { b: true, fill: 'FFE4E4E0' }); r++; return; } const [k, t1, v, dv, gc, fmt] = y.x, isF = typeof v === 'string' && v[0] === '='; const f = isF ? v.slice(1).replace(/\{(\w+)\}/g, (m, q) => '$B$' + vt[q]) : v; o1(ws, r, 1, t1, { b: isF }); o1(ws, r, 2, isF ? { formula: f } : v, { al: 'center', b: isF, fill: isF ? xam : vang, fmt: fmt || (isF ? '0.00' : undefined) }); o1(ws, r, 3, dv || '', { al: 'center' }); o1(ws, r, 4, gc || '', { i: true }); r++; }); rong(ws, [44, 20, 14, 62]); ws.views = [{ state: 'frozen', ySplit: 4 }];
    ws.addConditionalFormatting({ ref: `B5:B${r}`, rules: [{ type: 'expression', priority: 1, formulae: ['LEFT(B5,4)="ĐẠT "'], style: Object.assign({ font: { bold: true } }, doMau('FFD9EFD9')) }, { type: 'expression', priority: 2, formulae: ['LEFT(B5,5)="KHÔNG"'], style: Object.assign({ font: { bold: true, color: { argb: 'FFB00020' } } }, doMau('FFF8C7C7')) }] }); return vt; }
  // Quỹ đường truyền: tuyến quang và tuyến vô tuyến
  async function quyDuongTruyen(d) {
    const wb = wbNew(), q = wb.addWorksheet('Tuyến quang', A4(0, { fitToHeight: 1 })), v = wb.addWorksheet('Tuyến vô tuyến', A4(0, { fitToHeight: 1 })), N = (k, m) => { const x = soVN(d[k]); return isFinite(x) ? x : m; }, tt = d.ten ? ': ' + d.ten.toUpperCase() : '';
    bangTinh(q, 'QUỸ CÔNG SUẤT TUYẾN CÁP QUANG' + tt, 'Sửa ô màu vàng theo thông số thật của thiết bị và tuyến; ô xám tự tính.', ['Thông số thiết bị', ['ptx', 'Công suất phát', N('ptx', 0), 'dBm', 'Lấy giá trị nhỏ nhất trong tài liệu thiết bị'], ['srx', 'Độ nhạy máy thu', N('srx', -23), 'dBm', 'Mức thu nhỏ nhất ở BER yêu cầu'], ['qt', 'Mức quá tải máy thu', N('qt', -8), 'dBm', 'Mức thu lớn nhất cho phép'], ['b', 'Tốc độ bit', N('b', 10), 'Gbit/s', ''], 'Thông số tuyến', ['l', 'Chiều dài tuyến', N('l', 40), 'km', ''], ['a', 'Suy hao sợi', N('a', 0.25), 'dB/km', 'G.652 ở 1550 nm thường khoảng 0,2 đến 0,25; ở 1310 nm khoảng 0,35 đến 0,4'], ['nh', 'Số mối hàn', '=ROUNDUP({l}/{cu},0)+1', 'mối', 'Chiều dài / chiều dài cuộn cáp, cộng 1', '0'], ['cu', 'Chiều dài một cuộn cáp', 4, 'km', ''], ['ah', 'Suy hao mỗi mối hàn', 0.05, 'dB', ''], ['nc', 'Số đầu nối', 4, 'đầu', ''], ['ac', 'Suy hao mỗi đầu nối', 0.5, 'dB', ''], ['ak', 'Suy hao khác (bộ chia, uốn cong)', 0, 'dB', 'Bộ chia 1:8 thường khoảng 10 dB'], ['dp', 'Dự phòng già hóa, sửa chữa', 3, 'dB', 'Thường chọn 3 dB'], 'Kết quả', ['tong', 'Tổng suy hao tuyến', '={l}*{a}+{nh}*{ah}+{nc}*{ac}+{ak}', 'dB', 'L × α + mối hàn + đầu nối + suy hao khác'], ['quy', 'Quỹ công suất', '={ptx}-{srx}', 'dB', 'Công suất phát trừ độ nhạy'], ['prx', 'Công suất thu dự kiến', '={ptx}-{tong}', 'dBm', ''], ['du', 'Độ dư sau khi trừ dự phòng', '={quy}-{tong}-{dp}', 'dB', 'Lớn hơn hoặc bằng 0 là đạt'], ['kl', 'Kết luận về suy hao', '=IF({prx}>{qt},"KHÔNG ĐẠT: thu quá mức, cần thêm bộ suy hao",IF({du}>=0,"ĐẠT yêu cầu","KHÔNG ĐẠT: thiếu công suất"))', '', '', '@'], ['lmax', 'Chiều dài tối đa theo suy hao', '=MAX(0,({quy}-{dp}-{nc}*{ac}-{ak}-{ah})/({a}+{ah}/{cu}))', 'km', 'Giải từ điều kiện độ dư bằng 0'], 'Kiểm tra tán sắc (tín hiệu NRZ)', ['lb', 'Bước sóng', 1550, 'nm', ''], ['dd', 'Hệ số tán sắc', 17, 'ps/(nm.km)', 'G.652 ở 1550 nm khoảng 17'], ['dl', 'Độ rộng phổ nguồn phát', 0, 'nm', 'Để 0 khi bộ phát điều chế ngoài, phổ hẹp; nguồn phổ rộng thì lấy theo tài liệu'], ['eh', 'Giới hạn ε', 0.306, '', '0,306 ứng với tổn hao do tán sắc 1 dB; 0,491 ứng với 2 dB', '0.000'], ['ts', 'Giá trị ε của tuyến', '=IF({dl}>0,{b}*{l}*{dd}*{dl}/1000,{b}*{lb}*0.0000007284*SQRT({dd}*{l}))', '', 'Phổ rộng: B × L × D × Δλ. Phổ hẹp: B × λ × căn(D × L / 2πc)', '0.000'], ['kt', 'Kết luận về tán sắc', '=IF({ts}<={eh},"ĐẠT yêu cầu","KHÔNG ĐẠT: cần bù tán sắc hoặc giảm độ rộng phổ")', '', '', '@']]);
    bangTinh(v, 'QUỸ ĐƯỜNG TRUYỀN VÔ TUYẾN' + tt, 'Tính cho đường truyền tầm nhìn thẳng, không gian tự do.', ['Thông số đầu vào', ['f', 'Tần số', N('f', 7500), 'MHz', ''], ['d', 'Cự ly', N('dk', 20), 'km', ''], ['p', 'Công suất phát', N('pt', 27), 'dBm', ''], ['g1', 'Độ lợi anten phát', N('gt', 38), 'dBi', ''], ['g2', 'Độ lợi anten thu', N('gr', 38), 'dBi', ''], ['l1', 'Suy hao phi đơ, đầu nối phía phát', 2, 'dB', ''], ['l2', 'Suy hao phi đơ, đầu nối phía thu', 2, 'dB', ''], ['l3', 'Suy hao khác (khí quyển, mưa)', 1, 'dB', 'Mưa ảnh hưởng mạnh từ khoảng 10 GHz trở lên'], ['s', 'Độ nhạy máy thu', N('sr', -74), 'dBm', 'Theo kiểu điều chế và BER'], ['fm', 'Độ dự trữ pha đinh yêu cầu', N('fm', 30), 'dB', ''], 'Kết quả', ['fs', 'Suy hao không gian tự do', '=32.44+20*LOG10({d})+20*LOG10({f})', 'dB', '32,44 + 20lg d(km) + 20lg f(MHz)'], ['e', 'EIRP', '={p}+{g1}-{l1}', 'dBm', ''], ['pr', 'Công suất thu', '={e}-{fs}-{l3}+{g2}-{l2}', 'dBm', ''], ['m', 'Độ dự trữ thực tế', '={pr}-{s}', 'dB', ''], ['kl', 'Kết luận', '=IF({m}>={fm},"ĐẠT yêu cầu","KHÔNG ĐẠT: thiếu dự trữ")', '', '', '@'], ['w', 'Bước sóng', '=300/{f}', 'm', 'c / f', '0.0000'], ['r', 'Bán kính vùng Fresnel thứ nhất ở giữa tuyến', '=17.32*SQRT({d}/(4*{f}/1000))', 'm', '17,32 × căn(d / 4f), d tính bằng km, f bằng GHz'], ['r6', 'Khoảng hở tối thiểu (60%)', '=0.6*{r}', 'm', 'Chưa tính độ cong mặt đất']]);
    return out(wb);
  }

  // Chia mạng con IPv4 theo nhu cầu (VLSM)
  function vlsm(d) {
    const m = /^\s*(\d+)\.(\d+)\.(\d+)\.(\d+)\s*\/\s*(\d+)\s*$/.exec(d.mang || ''); if (!m || m.slice(1, 5).some(x => +x > 255) || +m[5] > 30 || +m[5] < 8) return { loi: 'Mạng gốc chưa đúng. Ghi dạng 192.168.10.0/24, tiền tố từ /8 đến /30.' };
    const p = +m[5], so = m.slice(1, 5).reduce((a, x) => a * 256 + +x, 0), kt = 2 ** (32 - p), goc = Math.floor(so / kt) * kt, ip = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
    const nc = lines(d.nhuCau).map(l => { const x = cot(l); return { ten: x[0], can: Math.max(1, Math.round(soVN(x[1]) || 0)) }; }).map((x, i) => Object.assign(x, { i })).sort((a, b) => b.can - a.can || a.i - b.i); let cur = goc; const kq = [];
    for (const x of nc) { let h = 2; while (2 ** h - 2 < x.can) h++; const sz = 2 ** h; if (cur + sz > goc + kt) { kq.push(Object.assign({}, x, { thieu: true })); continue; } kq.push(Object.assign({}, x, { p: 32 - h, mang: ip(cur), mask: ip(2 ** 32 - sz), dau: ip(cur + 1), cuoi: ip(cur + sz - 2), bc: ip(cur + sz - 1), tong: sz - 2 })); cur += sz; }
    return { goc: ip(goc) + '/' + p, doi: goc !== so, kq, con: goc + kt - cur, tiep: cur < goc + kt ? ip(cur) : '', tong: kt, dung: cur - goc };
  }
  async function chiaIP(d) {
    const V = vlsm(d), wb = wbNew(), ws = wb.addWorksheet('Kế hoạch IP', A4(1, { fitToHeight: 1 })), t = wb.addWorksheet('Bảng tra tiền tố', A4(0, { fitToHeight: 1 })); title(ws, 'KẾ HOẠCH CHIA MẠNG CON IPv4' + (d.ten ? ': ' + d.ten.toUpperCase() : ''), V.loi || `Mạng gốc ${V.goc}. Đã dùng ${V.dung}/${V.tong} địa chỉ` + (V.tiep ? `, vùng trống bắt đầu từ ${V.tiep}.` : ', hết vùng trống.'), 11);
    head(ws, 4, ['TT', 'Mạng con', 'Số máy cần', 'Số máy tối đa', 'Địa chỉ mạng', 'Tiền tố', 'Mặt nạ mạng', 'Máy đầu tiên (gợi ý làm cổng)', 'Máy cuối cùng', 'Địa chỉ quảng bá', 'Ghi chú']); ws.getRow(4).height = 48;
    (V.kq || []).forEach((x, i) => { [i + 1, x.ten, x.can, ...(x.thieu ? ['', 'Không đủ địa chỉ', '', '', '', '', ''] : [x.tong, x.mang, '/' + x.p, x.mask, x.dau, x.cuoi, x.bc]), ''].forEach((v, k) => o1(ws, 5 + i, k + 1, v, { al: k === 1 || k === 10 ? undefined : 'center', mau: x.thieu ? 'FFB00020' : undefined })); }); rong(ws, [6, 26, 10, 10, 17, 9, 18, 19, 17, 17, 22]); ws.views = [{ state: 'frozen', ySplit: 4 }];
    title(t, 'BẢNG TRA TIỀN TỐ MẠNG', 'Số máy tối đa = 2^(32 - tiền tố) - 2', 4); head(t, 4, ['Tiền tố', 'Mặt nạ mạng', 'Số địa chỉ', 'Số máy tối đa']); for (let p = 16; p <= 30; p++) { const r = p - 11, s = 2 ** (32 - p), k = 2 ** 32 - s; [`/${p}`, [24, 16, 8, 0].map(z => Math.floor(k / 2 ** z) % 256).join('.'), s, s - 2].forEach((v, i) => o1(t, r, i + 1, v, { al: 'center', fmt: i > 1 ? '#,##0' : undefined })); } rong(t, [12, 22, 14, 16]); return out(wb);
  }

  // Chia nhóm thực hành, xoay vòng bài, bảng điểm thực hành
  function chiaNhomTinh(d) { const ds = docDS(d.danhSach), sn = Math.min(Math.max(parseInt(d.soNhom, 10) || 4, 1), 30), bai = lines(d.bai).map(x => x.trim()), si = chiaDeu(ds.length, Array.from({ length: sn }, () => 1)); let k = 0; const xen = d.cach !== 'lientiep', nhom = si.map(() => []); if (xen) ds.forEach((x, i) => nhom[i % sn].push(x)); else si.forEach((c, i) => { nhom[i] = ds.slice(k, k + c); k += c; }); return { ds, nhom, bai: bai.length ? bai : ['Bài 1'] }; }
  async function chiaNhom(d) {
    const N = chiaNhomTinh(d), wb = wbNew(), a = wb.addWorksheet('Danh sách nhóm', A4(0)), b = wb.addWorksheet('Lịch xoay vòng', A4(1, { fitToHeight: 1 })), c = wb.addWorksheet('Điểm thực hành', A4(1, { printTitlesRow: '4:4' })), sub = [d.hocPhan && 'Học phần: ' + d.hocPhan, d.lop && 'Lớp: ' + d.lop, d.gv && 'Giảng viên: ' + d.gv].filter(Boolean).join('   ·   ') || ' ', nb = N.bai.length, sn = N.nhom.length;
    title(a, 'DANH SÁCH NHÓM THỰC HÀNH', sub, 5); head(a, 4, ['Nhóm', 'STT', 'Mã SV', 'Họ và tên', 'Ghi chú']); let r = 5; N.nhom.forEach((g, i) => { const t0 = r; (g.length ? g : [{ ma: '', ten: '' }]).forEach((x, j) => { [`Nhóm ${i + 1}`, j + 1, x.ma, x.ten, j === 0 ? 'Nhóm trưởng (tạm)' : ''].forEach((v, k) => o1(a, r, k + 1, v, { al: k === 3 || k === 4 ? undefined : 'center', b: k === 0 })); r++; }); if (r - t0 > 1) a.mergeCells(t0, 1, r - 1, 1); }); rong(a, [12, 7, 16, 30, 24]); a.views = [{ state: 'frozen', ySplit: 4 }];
    const st = docNgay(d.batDau), cach = Math.max(1, parseInt(d.cachNgay, 10) || 7), vong = Math.max(nb, 1); title(b, 'LỊCH XOAY VÒNG BÀI THỰC HÀNH', 'Mỗi buổi các nhóm làm bài khác nhau, sau ' + vong + ' buổi nhóm nào cũng làm đủ ' + nb + ' bài.' + (sn > nb ? ' Nhóm nhiều hơn số bài nên có bài hai nhóm cùng làm một buổi.' : ''), 2 + sn); head(b, 4, ['Buổi', 'Ngày', ...N.nhom.map((_, i) => 'Nhóm ' + (i + 1))]);
    for (let i = 0; i < vong; i++) { const x = st ? new Date(Date.UTC(st.getFullYear(), st.getMonth(), st.getDate() + i * cach)) : null; o1(b, 5 + i, 1, i + 1, { al: 'center', b: true }); o1(b, 5 + i, 2, x, { al: 'center', fmt: 'dd/mm/yyyy' }); N.nhom.forEach((_, j) => o1(b, 5 + i, 3 + j, N.bai[(i + j) % nb], { al: 'center' })); b.getRow(5 + i).height = 40; } rong(b, [8, 14, ...N.nhom.map(() => Math.max(16, Math.min(24, 110 / sn)))]); b.views = [{ state: 'frozen', xSplit: 2, ySplit: 4 }];
    title(c, 'BẢNG ĐIỂM THỰC HÀNH', sub, 5 + nb); head(c, 4, ['STT', 'Nhóm', 'Mã SV', 'Họ và tên', ...N.bai.map((x, i) => 'Bài ' + (i + 1)), 'Trung bình']); r = 5; N.nhom.forEach((g, i) => g.forEach(x => { o1(c, r, 1, r - 4, { al: 'center' }); o1(c, r, 2, i + 1, { al: 'center' }); o1(c, r, 3, x.ma, { al: 'center' }); o1(c, r, 4, x.ten); for (let j = 0; j < nb; j++) { const q = o1(c, r, 5 + j, isFinite(soVN((x.diem || [])[j])) ? soVN(x.diem[j]) : null, { al: 'center', fmt: '0.0' }); q.dataValidation = { type: 'decimal', operator: 'between', formulae: [0, 10], allowBlank: true, showErrorMessage: true, error: 'Nhập điểm từ 0 đến 10.' }; } o1(c, r, 5 + nb, { formula: `IF(COUNT(E${r}:${colL(4 + nb)}${r})=0,"",ROUND(SUM(E${r}:${colL(4 + nb)}${r})/${nb},1))` }, { al: 'center', b: true, fill: xam, fmt: '0.0' }); r++; })); nho(c, `A${r + 1}`, `Trung bình chia cho ${nb} bài; bài chưa làm tính 0 điểm khi đã có ít nhất một điểm.`, `A${r + 1}:${colL(5 + nb)}${r + 1}`); rong(c, [6, 8, 15, 28, ...N.bai.map(() => 9), 11]); c.views = [{ state: 'frozen', xSplit: 4, ySplit: 4 }]; return out(wb);
  }

  // Kế hoạch có sơ đồ Gantt: sửa ngày, số ngày thì thanh tự chạy lại
  function ganttTinh(d) {
    const v = lines(d.congViec).map(cot).map(x => ({ ten: x[0], ai: x[1] || '', bd: ngayXL(x[2]), n: Math.max(1, Math.round(soVN(x[3]) || 7)), pt: isFinite(soVN(x[4])) ? soVN(x[4]) / 100 : 0 })); const t0 = v.map(x => x.bd).filter(Boolean).sort((a, b) => a - b)[0] || new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())); let run = t0; v.forEach(x => { if (!x.bd) x.bd = run; run = new Date(x.bd.getTime() + x.n * 864e5); }); return v; }
  async function gantt(d) {
    const v = ganttTinh(d); if (!v.length) v.push({ ten: '[Công việc]', ai: '', bd: new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())), n: 7, pt: 0 }); const t0 = v.map(x => x.bd).sort((a, b) => a - b)[0];
    const het = Math.max(...v.map(x => x.bd.getTime() + x.n * 864e5), t0.getTime() + 7 * 864e5), ngay = Math.ceil((het - t0) / 864e5), buoc = ngay <= 45 ? 1 : ngay <= 400 ? 7 : 30, th = new Date(t0); if (buoc === 7) th.setUTCDate(th.getUTCDate() - (th.getUTCDay() + 6) % 7); const nc = Math.min(Math.ceil((het - th) / 864e5 / buoc) + 1, 70), wb = wbNew(), ws = wb.addWorksheet('Sơ đồ Gantt', A4(1, { fitToHeight: 1 })), n = v.length + 4, C0 = 8;
    title(ws, 'KẾ HOẠCH TIẾN ĐỘ' + (d.ten ? ': ' + d.ten.toUpperCase() : ''), `Mỗi ô là ${buoc === 1 ? 'một ngày' : buoc === 7 ? 'một tuần' : '30 ngày'}. Sửa cột Bắt đầu, Số ngày, % xong thì thanh tự cập nhật. Đậm: đã xong. Nhạt: còn lại. Cột viền đỏ: hôm nay.`, C0 - 1 + nc); head(ws, 4, ['TT', 'Công việc', 'Phụ trách', 'Bắt đầu', 'Số ngày', 'Kết thúc', '% xong']); ws.getRow(4).height = 46;
    for (let j = 0; j < nc; j++) { const c = o1(ws, 4, C0 + j, j === 0 ? th : { formula: `${colL(C0 + j - 1)}4+${buoc}` }, { fmt: 'dd/mm', b: true, fill: 'FFE4E4E0' }); c.font = { name: FONT, size: 9, bold: true }; c.alignment = { textRotation: 90, horizontal: 'center', vertical: 'middle' }; ws.getColumn(C0 + j).width = buoc === 1 ? 3 : 3.6; }
    for (let i = 0; i < n; i++) { const r = 5 + i, x = v[i]; o1(ws, r, 1, i + 1, { al: 'center' }); o1(ws, r, 2, x ? x.ten : null); o1(ws, r, 3, x ? x.ai : null); o1(ws, r, 4, x ? x.bd : null, { al: 'center', fmt: 'dd/mm/yyyy' }); o1(ws, r, 5, x ? x.n : null, { al: 'center' }); o1(ws, r, 6, { formula: `IF(OR(D${r}="",E${r}=""),"",D${r}+E${r}-1)` }, { al: 'center', fmt: 'dd/mm/yyyy', fill: xam }); o1(ws, r, 7, x ? x.pt : null, { al: 'center', fmt: '0%' }); for (let j = 0; j < nc; j++) ws.getCell(r, C0 + j).border = { top: { style: 'hair', color: { argb: 'FFD0D0CA' } }, bottom: { style: 'hair', color: { argb: 'FFD0D0CA' } }, left: { style: 'hair', color: { argb: 'FFD0D0CA' } }, right: { style: 'hair', color: { argb: 'FFD0D0CA' } } }; ws.getRow(r).height = 24; }
    const L = colL(C0), M = colL(C0 + nc - 1), e = 4 + n, co = `AND($D5<>"",$E5<>"",${L}$4+${buoc - 1}>=$D5,${L}$4<=$D5+$E5-1)`; ws.addConditionalFormatting({ ref: `${L}5:${M}${e}`, rules: [{ type: 'expression', priority: 1, formulae: [`AND(${co},${L}$4<$D5+$E5*$G5)`], style: doMau('FF1D5FA6') }, { type: 'expression', priority: 2, formulae: [co], style: doMau('FFA9C8E8') }] }); ws.addConditionalFormatting({ ref: `${L}4:${M}4`, rules: [{ type: 'expression', priority: 3, formulae: [`AND(TODAY()>=${L}4,TODAY()<${L}4+${buoc})`], style: Object.assign({ font: { bold: true, color: { argb: 'FFFFFFFF' } } }, doMau('FFB3261E')) }] });
    ws.getCell('A2').value = String(ws.getCell('A2').value).replace('Cột viền đỏ', 'Ngày tô đỏ'); [6, 38, 18, 12, 8, 12, 8].forEach((w, i) => { ws.getColumn(i + 1).width = w; }); ws.views = [{ state: 'frozen', xSplit: 2, ySplit: 4 }]; return out(wb);
  }

  // Tổng hợp phiếu khảo sát theo mức 1 đến 5
  async function khaoSatXL(d) {
    const q = lines(d.cauHoi).map(x => x.trim()).filter(x => !/^#/.test(x)), nq = Math.max(q.length, 1), tl = lines(d.traLoi).map(l => /[\t;,| ]/.test(l.trim()) ? l.trim().split(/[\t;,| ]+/) : l.trim().split('')), np = Math.min(Math.max(parseInt(d.soPhieu, 10) || 50, tl.length, 5), 500), wb = wbNew(), a = wb.addWorksheet('Kết quả', A4(1, { fitToHeight: 1 })), b = wb.addWorksheet('Nhập phiếu', A4(1, { printTitlesRow: '4:4' })), e = 4 + np;
    title(b, 'NHẬP PHIẾU KHẢO SÁT', 'Mỗi dòng một phiếu, nhập số từ 1 (rất không đồng ý) đến 5 (rất đồng ý). Bỏ trống nếu người trả lời không chọn.', 1 + nq); head(b, 4, ['Phiếu', ...q.map((_, i) => 'Câu ' + (i + 1))]); for (let i = 0; i < np; i++) { o1(b, 5 + i, 1, i + 1, { al: 'center' }); for (let j = 0; j < nq; j++) o1(b, 5 + i, 2 + j, tl[i] && +tl[i][j] >= 1 && +tl[i][j] <= 5 ? +tl[i][j] : null, { al: 'center' }).dataValidation = { type: 'whole', operator: 'between', formulae: [1, 5], allowBlank: true, showErrorMessage: true, error: 'Chỉ nhập số từ 1 đến 5.' }; } rong(b, [8, ...q.map(() => 9)]); b.views = [{ state: 'frozen', xSplit: 1, ySplit: 4 }];
    title(a, 'KẾT QUẢ KHẢO SÁT' + (d.tieuDe ? ': ' + d.tieuDe.toUpperCase() : ''), 'Tự tính từ sheet Nhập phiếu. Tỷ lệ hài lòng = số người chọn mức 4 và 5 chia cho số người trả lời. Dưới 70% tô đỏ.', 10); head(a, 4, ['Câu', 'Nội dung', 'Mức 1', 'Mức 2', 'Mức 3', 'Mức 4', 'Mức 5', 'Số trả lời', 'Điểm TB', 'Tỷ lệ hài lòng']);
    q.forEach((t, j) => { const r = 5 + j, c = colL(2 + j), R = `'Nhập phiếu'!${c}$5:${c}$${e}`; o1(a, r, 1, j + 1, { al: 'center' }); o1(a, r, 2, t); for (let m = 1; m <= 5; m++) o1(a, r, 2 + m, { formula: `COUNTIF(${R},${m})` }, { al: 'center' }); o1(a, r, 8, { formula: `COUNT(${R})` }, { al: 'center' }); o1(a, r, 9, { formula: `IFERROR(AVERAGE(${R}),"")` }, { al: 'center', fmt: '0.00', b: true }); o1(a, r, 10, { formula: `IF(H${r}=0,"",(F${r}+G${r})/H${r})` }, { al: 'center', fmt: '0%', b: true }); }); const s = 5 + nq; o1(a, s, 1, ''); o1(a, s, 2, 'Trung bình chung', { b: true }); for (let k = 3; k <= 8; k++) o1(a, s, k, ''); o1(a, s, 9, { formula: `IFERROR(AVERAGE(I5:I${s - 1}),"")` }, { al: 'center', fmt: '0.00', b: true }); o1(a, s, 10, { formula: `IFERROR(AVERAGE(J5:J${s - 1}),"")` }, { al: 'center', fmt: '0%', b: true });
    a.addConditionalFormatting({ ref: `J5:J${s - 1}`, rules: [{ type: 'expression', priority: 1, formulae: ['AND(ISNUMBER(J5),J5<0.7)'], style: Object.assign({ font: { bold: true, color: { argb: 'FFB00020' } } }, doMau('FFF8C7C7')) }] }); rong(a, [7, 62, 8, 8, 8, 8, 8, 10, 10, 12]); a.views = [{ state: 'frozen', ySplit: 4 }]; return out(wb);
  }

  // Bảng điểm nhiều thành phần với trọng số tự đặt
  async function bangDiemNhieu(d) {
    const tp0 = lines(d.thanhPhan).map(cot).map(x => ({ t: x[0], w: soVN(x[1]) || 0 })).slice(0, 10), tp = tp0.length ? tp0 : [{ t: 'Cuối kỳ', w: 100 }], k = tp.length, tong = tp.reduce((a, x) => a + x.w, 0), cuoi = tp.length ? tp[tp.length - 1].w : 0, ds = docDS(d.danhSach), n = Math.max(ds.length, parseInt(d.soDong, 10) || 0, 1), dat = isFinite(soVN(d.diemDat)) ? soVN(d.diemDat) : 4, wb = wbNew(), ws = wb.addWorksheet('Bảng điểm', A4(k > 4, { printTitlesRow: '5:6' })), nc = 4 + k + 4, H = 5 + k, f = 7, l = 6 + n, cd = i => colL(5 + i);
    title(ws, 'BẢNG ĐIỂM HỌC PHẦN' + (d.hocPhan ? ': ' + d.hocPhan.toUpperCase() : ''), [d.lop && 'Lớp: ' + d.lop, d.hocKy && 'Học kỳ: ' + d.hocKy, d.gv && 'Giảng viên: ' + d.gv].filter(Boolean).join('   ·   ') || ' ', nc); nho(ws, 'A3', `Trọng số ở dòng 6 sửa được. Đạt khi từ ${String(dat).replace('.', ',')} điểm.` + (tong !== 100 ? ` Lưu ý: tổng trọng số đang là ${tong}%, chưa đủ 100%.` : '') + (cuoi < 50 ? ' Khóa tuyển sinh từ 2026 theo Thông tư 56/2026/TT-BGDĐT cần thi cuối kỳ tối thiểu 50%.' : ''), `A3:${colL(nc)}3`); ws.getRow(3).height = 32;
    head(ws, 5, ['STT', 'Mã SV', 'Họ đệm', 'Tên', ...tp.map(x => x.t), 'Điểm học phần', 'Điểm chữ', 'Điểm hệ 4', 'Kết quả']); ws.getRow(5).height = 40; for (let c = 1; c <= nc; c++) o1(ws, 6, c, c === 4 ? 'Trọng số' : c >= 5 && c < H ? tp[c - 5].w / 100 : c === H ? { formula: `SUM(E6:${cd(k - 1)}6)` } : '', { al: 'center', i: true, fill: xam, fmt: '0%' });
    for (let i = 0; i < n; i++) { const r = f + i, sv = ds[i] || { ma: '', ten: '' }, [ho, ten] = tachTen(sv.ten), hp = colL(H) + r, ch = colL(H + 1) + r, R = `E${r}:${cd(k - 1)}${r}`; o1(ws, r, 1, i + 1, { al: 'center' }); o1(ws, r, 2, sv.ma, { al: 'center' }); o1(ws, r, 3, ho); o1(ws, r, 4, ten); for (let j = 0; j < k; j++) o1(ws, r, 5 + j, isFinite(soVN((sv.diem || [])[j])) ? soVN(sv.diem[j]) : null, { al: 'center', fmt: '0.0' }).dataValidation = { type: 'decimal', operator: 'between', formulae: [0, 10], allowBlank: true, showErrorMessage: true, error: 'Nhập điểm từ 0 đến 10.' };
      o1(ws, r, H, { formula: `IF(COUNT(${R})<${k},"",ROUND(SUMPRODUCT(${R},$E$6:$${cd(k - 1)}$6),1))` }, { al: 'center', b: true, fill: xam, fmt: '0.0' }); o1(ws, r, H + 1, { formula: `IF(${hp}="","",IF(${hp}>=8.5,"A",IF(${hp}>=7,"B",IF(${hp}>=5.5,"C",IF(${hp}>=4,"D","F")))))` }, { al: 'center', fill: xam }); o1(ws, r, H + 2, { formula: `IF(${ch}="","",IF(${ch}="A",4,IF(${ch}="B",3,IF(${ch}="C",2,IF(${ch}="D",1,0)))))` }, { al: 'center', fill: xam }); o1(ws, r, H + 3, { formula: `IF(${hp}="","",IF(${hp}>=${dat},"Đạt","Không đạt"))` }, { al: 'center', fill: xam }); }
    const HP = `${colL(H)}${f}:${colL(H)}${l}`, KQ = `${colL(H + 3)}${f}:${colL(H + 3)}${l}`; ws.addConditionalFormatting({ ref: KQ, rules: [{ type: 'expression', priority: 1, formulae: [`${colL(H + 3)}${f}="Không đạt"`], style: { font: { bold: true, color: { argb: 'FFB00020' } } } }] }); [['Sĩ số', `COUNTA(D${f}:D${l})`], ['Số sinh viên đạt', `COUNTIF(${KQ},"Đạt")`], ['Tỷ lệ đạt (trên số đã có điểm)', `IFERROR(E${l + 3}/COUNT(${HP}),0)`, '0.0%'], ['Điểm trung bình lớp', `IFERROR(AVERAGE(${HP}),"")`, '0.00']].forEach(([t, g, m], i) => { ws.mergeCells(l + 2 + i, 2, l + 2 + i, 4); o1(ws, l + 2 + i, 2, t, { b: true, box: false }); o1(ws, l + 2 + i, 5, { formula: g }, { al: 'center', box: false, fmt: m }); });
    rong(ws, [6, 15, 22, 10, ...tp.map(() => 12), 11, 9, 9, 13]); ws.views = [{ state: 'frozen', xSplit: 4, ySplit: 6 }]; return out(wb);
  }
  /* ===== SOẠN VĂN BẢN: giấy giới thiệu, ủy quyền, chương trình, quy định, bàn giao công việc ===== */
  const so0 = s => /^\d$/.test(String(s || '').trim()) ? '0' + String(s).trim() : (s || '      ');
  const dongSo = (w, d) => trong(d.kyHieu) ? [] : [w.para(w.run(`Số: ${so0(d.so)}/${String(d.kyHieu).toUpperCase().replace(/^CTR\b/, 'CTr')}`, { size: 13 }), { al: w.C, before: 60 })];
  const hoaDau = s => { const t = String(s || '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  function tenLoai(w, k, loai, ten) { k.push(w.para(w.run(loai, { b: true }), { al: w.C, before: 320 })); if (ten) k.push(w.para(w.run(ten, { b: true }), { al: w.C, before: 40 })); k.push(w.rule(...w.doiXung(165, Math.min(Math.max(String(ten || '').length * 2.15, loai.length * 3.4), 165) * 0.42))); k.push(w.para(w.run('', { size: 6 }), { after: 80 })); }
  const taiLieu = (w, title, sections) => pack(new w.D.Document({ creator: 'Cẩm nang văn phòng', title, styles: { default: { document: { run: { font: FONT, size: 28 } } } }, sections }));
  const phanVB = (w, d, children) => ({ properties: { page: w.page, titlePage: true }, headers: w.soTrang(), footers: w.chanDV(d), children });
  const chanTrong = w => { const f = () => new w.D.Footer({ children: [new w.D.Paragraph({ children: [] })] }); return { first: f(), default: f() }; };
  // Giấy giới thiệu, theo Mẫu 1.8 Phụ lục III Nghị định 30/2020/NĐ-CP. Từ hai người trở lên thì lập bảng.
  function gioiThieu(d) {
    const w = W(), k = [w.header(d, dongSo(w, d))], p = (a, b) => w.para([w.run(a), w.run(b || '')], { al: w.J, after: 120, line: GD, indent: { firstLine: w.mm(10) } }), ng = lines(d.nguoi).map(cot);
    tenLoai(w, k, 'GIẤY GIỚI THIỆU', '');
    k.push(p(`${d.tenGT || d.donVi || '...'} trân trọng giới thiệu:`));
    if (ng.length < 2) { const x = ng[0] || []; k.push(p('Ông (bà): ', x[0] || '...')); k.push(p('Chức vụ: ', x[1] || '...')); if (x[2]) k.push(p('Giấy tờ kèm theo: ', x[2])); }
    else { const c3 = ng.some(x => x[2]); k.push(w.bangDong(['| TT | Họ và tên | Chức vụ, đơn vị |' + (c3 ? ' Ghi chú |' : ''), ...ng.map((x, i) => `| ${i + 1} | ${x[0] || ''} | ${x[1] || ''} |` + (c3 ? ` ${x[2] || ''} |` : ''))])); k.push(w.para(w.run('', { size: 6 }), { after: 80 })); }
    k.push(p('Được cử đến: ', d.noiDen)); k.push(...w.body('Về việc: ' + (d.veViec || '...')));
    k.push(...w.body(`Đề nghị Quý cơ quan tạo điều kiện để ${ng.length < 2 ? 'ông (bà)' : 'các ông (bà)'} có tên ở trên hoàn thành nhiệm vụ.\nGiấy này có giá trị đến hết ngày ${d.hetHan || '...'}./.`, true));
    k.push(w.para(w.run('', { size: 8 }), { after: 120, keepNext: true })); k.push(w.sign(d));
    return taiLieu(w, 'Giấy giới thiệu', [phanVB(w, d, k)]);
  }
  // Giấy ủy quyền: cá nhân, hoặc đơn vị ủy quyền cho người của mình.
  function uyQuyen(d) {
    const dv = d.loai === 'donvi', w = W(13, true), k = [], C = w.C;
    if (dv) k.push(w.header(d, dongSo(w, d))); else { k.push(w.para(w.run('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { size: 13, b: true }), { al: C })); k.push(w.para(w.run('Độc lập - Tự do - Hạnh phúc', { size: 14, b: true }), { al: C })); k.push(w.rule(w.mm(53), w.mm(53))); }
    k.push(w.para(w.run('GIẤY ỦY QUYỀN', { b: true, size: dv ? 14 : 16 }), { al: C, before: 240, after: d.veViec ? 0 : 160 })); if (d.veViec) k.push(w.para(w.run(d.veViec, { b: true, size: 14 }), { al: C, before: 40, after: 160 }));
    const muc = t => k.push(w.para(w.run(t, { b: true }), { before: 100, after: 60, keepNext: true })), ben = v => { const L = lines(v); (L.length ? L : ['Họ và tên:', 'Số căn cước:', 'Địa chỉ:', 'Điện thoại:']).forEach(x => { const m = /^([^:]{2,60}:)\s*(.*)$/.exec(x.trim()); k.push(m && !m[2] ? w.cham(m[1] + ' ') : w.para(m ? [w.run(m[1] + ' '), w.run(m[2])] : w.run(x.trim()), { al: w.J, after: 60, line: GD })); }); };
    muc('1. Bên ủy quyền'); ben(d.benA); muc('2. Bên được ủy quyền'); ben(d.benB);
    muc('3. Nội dung ủy quyền'); if (trong(d.phamVi)) for (let i = 0; i < 4; i++) k.push(w.cham()); else k.push(...w.body(d.phamVi));
    muc('4. Thời hạn ủy quyền'); if (trong(d.thoiHan)) k.push(w.cham()); else k.push(...w.body(d.thoiHan));
    muc('5. Cam kết'); if (trong(d.camKet)) for (let i = 0; i < 2; i++) k.push(w.cham()); else k.push(...w.body(d.camKet, true));
    const cot2 = (t, n, ngay) => [...(ngay ? [w.para(w.run(ngay, { i: true }), { al: C })] : dv ? [] : [w.para(w.run(''))]), w.para(w.run(t, { b: true }), { al: C }), w.para(w.run('(Ký, ghi rõ họ tên)', { size: 12, i: true }), { al: C, after: 800 }), w.para(w.run(n || '', { b: true }), { al: C })], ten = v => { const m = /^\s*(?:Họ và tên|Ông|Bà|Ông \(bà\)|Người đại diện|Đại diện)[^:\n]*:\s*([^,\n]*)/im.exec(v || ''); return m ? m[1].trim() : ''; };
    k.push(w.para(w.run('', { size: 6 }), { before: 100, keepNext: true })); k.push(w.grid([cot2('BÊN ĐƯỢC ỦY QUYỀN', ten(d.benB)), cot2(dv ? (d.chucVu || 'TRƯỞNG KHOA').toUpperCase() : 'BÊN ỦY QUYỀN', dv ? d.nguoiKy || ten(d.benA) : ten(d.benA), dv ? '' : ngayChu(d.diaDanh, d.ngay))], [w.TW / 2, w.TW / 2]));
    if (d.xacNhan === 'co') { k.push(w.para(w.run('XÁC NHẬN, CHỨNG THỰC CHỮ KÝ (nếu nơi nhận yêu cầu)', { b: true }), { al: C, before: 160, after: 60, keepNext: true })); for (let i = 0; i < 2; i++) k.push(w.cham()); }
    return taiLieu(w, 'Giấy ủy quyền', [dv ? phanVB(w, d, k) : { properties: { page: w.page, titlePage: true }, headers: w.soTrang(), children: k }]);
  }
  // Chương trình: giờ từng mục tự tính từ giờ bắt đầu và số phút. Dòng "# Buổi chiều, 13h30" mở buổi mới.
  const docGio = s => { const m = /(\d{1,2})\s*(?:h|:|giờ)\s*(\d{1,2})?/i.exec(s || ''); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? +m[1] * 60 + +(m[2] || 0) : null; };
  function chuongTrinhTinh(d) {
    const g = t => pad(Math.floor(t / 60) % 24) + 'h' + pad(t % 60), B = []; let t = docGio(d.batDau), b = null;
    lines(d.muc).forEach(l => { const m = /^\s*#\s*(.+)$/.exec(l); if (m) { const x = docGio(m[1]); if (x != null) t = x; b = { ten: m[1].replace(/[,;:]?\s*(?:từ\s+)?\d{1,2}\s*(?:h|:|giờ)\s*(?:\d{1,2})?\s*$/i, '').trim(), rows: [] }; B.push(b); return; }
      if (!b) { b = { ten: '', rows: [] }; B.push(b); } const c = cot(l), ph = /^(\d{1,3})(?:\s*(?:phút|p|'))?$/i.exec(c[0]);
      if (ph && t != null) { b.rows.push([g(t) + ' - ' + g(t + +ph[1]), c[1] || '', c[2] || '']); t += +ph[1]; } else { b.rows.push([ph ? c[0] + ' phút' : c[0], c[1] || '', c[2] || '']); if (!ph) { const z = String(c[0]).split(/-|–|đến/).map(docGio).filter(x => x != null); if (z.length) t = z[z.length - 1]; } } });
    return { buoi: B.filter(x => x.rows.length), ketThuc: t == null ? '' : g(t) };
  }
  function chuongTrinh(d) {
    const h = hocVu(), w = h.w, T = chuongTrinhTinh(d); h.k.push(w.header(d, dongSo(w, d))); tenLoai(w, h.k, 'CHƯƠNG TRÌNH', d.ten);
    h.dong('Thời gian: ', d.thoiGian); h.dong('Địa điểm: ', d.diaDiem); if (!trong(d.thanhPhan)) h.dong('Thành phần: ', d.thanhPhan);
    (T.buoi.length ? T.buoi : [{ ten: '', rows: [['', '', ''], ['', '', '']] }]).forEach(b => { if (b.ten) h.muc(b.ten.toUpperCase()); else h.k.push(w.para(w.run('', { size: 6 }), { after: 60 })); h.bang(['Thời gian', 'Nội dung', 'Người thực hiện'], b.rows, [34, 81, 50]); });
    if (!trong(d.ghiChu)) { h.muc('Ghi chú'); h.k.push(...w.body(d.ghiChu, true)); }
    h.k.push(w.para(w.run('', { size: 8 }), { after: 100, keepNext: true })); h.k.push(w.sign(d));
    const S = [phanVB(w, d, h.k)];
    if (!trong(d.loiDan)) { const q = [w.para(w.run('LỜI DẪN CHƯƠNG TRÌNH', { b: true, size: 14 }), { al: w.C }), w.para(w.run('(Dành cho người dẫn chương trình, không gửi kèm khi phát hành)', { i: true }), { al: w.C, after: 160 })];
      lines(d.loiDan).forEach(l => { const m = /^#\s*(.+)$/.exec(l.trim()); q.push(m ? w.para(w.run(m[1], { b: true, size: 14 }), { before: 140, after: 60, keepNext: true }) : w.para(w.run(l.trim(), { size: 14 }), { al: w.J, after: 100, line: 300, indent: { firstLine: w.mm(10) } })); });
      S.push({ properties: { page: Object.assign({}, w.page, { pageNumbers: { start: 1 } }), titlePage: true }, headers: w.soTrang(), footers: chanTrong(w), children: q }); }
    return taiLieu(w, 'Chương trình ' + (d.ten || ''), S);
  }
  // Quy định, quy chế ban hành kèm theo quyết định: tờ quyết định ở trước, văn bản kèm theo ở trang riêng (Mẫu 1.3 Phụ lục III Nghị định 30/2020/NĐ-CP).
  function quyDinh(d) {
    const w = W(), C = w.C, loai = (d.loaiKem || 'QUY ĐỊNH').toUpperCase(), L = hoaDau(loai.toLowerCase()), ten = String(d.ten || '...').trim(), k = [w.header(d, dongSo(w, d))];
    tenLoai(w, k, 'QUYẾT ĐỊNH', `Ban hành ${L} ${ten}`); if (d.thamQuyen) k.push(w.para(w.run(d.thamQuyen.toUpperCase(), { b: true }), { al: C, before: 120, after: 120 }));
    const cc = lines(d.canCu).map(x => x.trim().replace(/[;.,]\s*$/, '')); cc.forEach((x, i) => k.push(w.para(w.run(x + (i === cc.length - 1 ? '.' : ';'), { i: true }), { al: w.J, after: 100, line: GD, indent: { firstLine: w.mm(10) } })));
    const th = lines(d.thiHanh).map((x, i) => `Điều ${i + 2}. ` + x.trim().replace(/^Điều\s+\d+\.\s*/, ''));
    k.push(...w.body([`QUYẾT ĐỊNH:`, `Điều 1. Ban hành kèm theo Quyết định này ${L} ${ten}.`, ...th].join('\n').replace(/[.\s]*$/, './.'), true)); k.push(w.para(w.run('', { size: 8 }), { after: 120, keepNext: true })); k.push(w.sign(d));
    const q = [dauKem(w, d)];
    q.push(w.para(w.run(loai, { b: true }), { al: C, before: 320 })); q.push(w.para(w.run(hoaDau(ten), { b: true }), { al: C, before: 40 }));
    q.push(w.para(w.run(`(Ban hành kèm theo Quyết định số ${String(so0(d.so)).trim() || '......'}/${String(d.kyHieu || 'QĐ').toUpperCase()} ${ngayChu('', d.ngay).replace(/^.*?, /, '')} của ${d.nguoiBH || d.donVi || '...'})`, { i: true }), { al: C, before: 40 })); q.push(w.rule(...w.doiXung(165, 45))); q.push(w.para(w.run('', { size: 6 }), { after: 80 }));
    const D0 = lines(d.noiDung).map(x => x.trim()); let sau = false; if (D0.length && !/^\||\/\.$/.test(D0[D0.length - 1])) D0[D0.length - 1] = D0[D0.length - 1].replace(/[.;,\s]*$/, './.');
    let bo = []; const xa = cuoi => { if (bo.length) q.push(...w.body(bo.join('\n'), cuoi)); bo = []; };
    D0.forEach(t => { const m = /^((?:Chương|Mục|Phần)\s+[IVXLC\d]+)\s*[.:\-]?\s*(.*)$/i.exec(t), di = /^Điều\s+\d+\./.test(t);
      if (m) { xa(); q.push(w.para(w.run(hoaDau(m[1]), { b: true }), { al: C, before: 160, keepNext: true })); sau = !m[2]; if (m[2]) q.push(w.para(w.run(m[2].toUpperCase(), { b: true }), { al: C, after: 120, keepNext: true })); }
      else if (sau && !di) { q.push(w.para(w.run(t.toUpperCase(), { b: true }), { al: C, after: 120, keepNext: true })); sau = false; }
      else if (di) { xa(); sau = false; q.push(w.para(w.run(t, { b: true }), { al: w.J, before: 60, after: 100, line: GD, indent: { firstLine: w.mm(10) }, keepNext: true })); }
      else { sau = false; bo.push(t); } }); xa();
    return taiLieu(w, `${L} ${ten}`, [phanVB(w, d, k), { properties: { page: Object.assign({}, w.page, { pageNumbers: { start: 1 } }), titlePage: true }, headers: w.soTrang(), footers: chanTrong(w), children: q }]);
  }
  // Đầu văn bản kèm theo: tên cơ quan bên trái, Quốc hiệu bên phải, không ghi số và ngày vì đã có ở dòng "Ban hành kèm theo".
  function dauKem(w, d) { const C = w.C, x = (t, b, size) => w.para(w.run(t, { size: size || 12.5, b }), { al: C }), ten = (d.donVi || 'TÊN ĐƠN VỊ').toUpperCase().trim(), m = ten.length > 23 && / - /.test(ten) && /^(BỘ MÔN|TRUNG TÂM|PHÂN HIỆU|KHOA|PHÒNG|VIỆN|BAN|TỔ)\s+(.+)$/.exec(ten), dong = m ? [m[1], m[2]] : [ten], dv = dong[dong.length - 1]; return w.grid([[...(d.coQuan ? [x(d.coQuan.toUpperCase(), false)] : []), ...dong.map(y => x(y, true)), w.rule(...w.doiXung(65, Math.min(dv.length * 2.95, 65) * 0.45))], [x('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', true), x('Độc lập - Tự do - Hạnh phúc', true, 13.5), w.rule(w.mm(21), w.mm(21))]], [w.mm(65), w.TW - w.mm(65)]); }
  // Biên bản bàn giao công việc, hồ sơ, tài sản. Bảng nào không có dòng nào thì bỏ, trừ khi để trống cả ba.
  function banGiaoCV(d) {
    const h = hocVu(), w = h.w, bo = [d.congViec, d.hoSo, d.taiSan].every(trong); let n = 1; h.k.push(w.header(d, dongSo(w, d))); h.tieuDe('BIÊN BẢN BÀN GIAO', d.ten || 'Công việc, hồ sơ, tài sản');
    h.dong('Thời gian: ', d.thoiGian); h.dong('Địa điểm: ', d.diaDiem); if (!trong(d.lyDo)) h.dong('Lý do bàn giao: ', d.lyDo); h.dong('Bên giao: ', d.benGiao); h.dong('Bên nhận: ', d.benNhan); if (!trong(d.chungKien)) h.dong('Người chứng kiến: ', d.chungKien);
    const B = (t, hd, v, cw) => { if (trong(v) && !bo) return; h.muc(`${n++}. ${t}`); const r = lines(v).map(cot); h.bang(['TT', ...hd], (r.length ? r : [[], [], []]).map((x, i) => [i + 1, ...hd.map((_, j) => x[j] || '')]), [12, ...cw]); };
    B('Công việc đang thực hiện', ['Công việc', 'Đã làm đến đâu', 'Việc cần làm tiếp, hạn'], d.congViec, [48, 50, 55]); B('Hồ sơ, tài liệu', ['Tên hồ sơ, tài liệu', 'Số lượng, dạng', 'Nơi để'], d.hoSo, [70, 38, 45]); B('Tài sản, phương tiện', ['Tên, ký hiệu', 'Số lượng', 'Tình trạng'], d.taiSan, [70, 25, 58]);
    if (!trong(d.luuY)) { h.muc(`${n++}. Lưu ý, tồn tại`); h.doan(d.luuY); } h.muc(`${n++}. Trách nhiệm của các bên`); h.doan(d.camKet, 3);
    h.k.push(w.para(w.run('Biên bản được lập thành ' + (d.soBan || '02') + ' bản có giá trị như nhau, mỗi bên giữ 01 bản' + (+(d.soBan || 2) > 2 ? ', lưu đơn vị 01 bản' : '') + './.'), { al: w.J, before: 80, keepNext: true, indent: { firstLine: w.mm(10) } }));
    h.ky([['BÊN GIAO', d.benGiao], ['BÊN NHẬN', d.benNhan], ...(trong(d.chungKien) ? [] : [['NGƯỜI CHỨNG KIẾN', d.chungKien]])], d); return h.xong('Biên bản bàn giao ' + (d.ten || ''), d);
  }
  Object.assign(O, { gioiThieu, uyQuyen, chuongTrinh, chuongTrinhTinh, quyDinh, banGiaoCV, phieuTN, phieuThietBi, noiQuy, giaoAn, duGio, khaoSat, donTu, lyLich, xepLoaiVC, thanhToan, bbBaoVe, khungBC, soThietBi, xuLySoLieu, quyDuongTruyen, vlsm, chiaIP, chiaNhom, chiaNhomTinh, ganttTinh, gantt, khaoSatXL, bangDiemNhieu });
  if (isNode) module.exports = O;
})(typeof window !== 'undefined' ? window : globalThis);
