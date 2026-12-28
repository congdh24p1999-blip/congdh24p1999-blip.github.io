/* Công cụ dùng ngay, phần hai: ký và đánh số trang PDF, nén và cắt ảnh, sửa phông và làm sạch chữ, so sánh hai văn bản, lịch âm dương.
   Mọi file người dùng chọn được xử lý ngay trong trình duyệt, không gửi đi đâu. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;

  /* ========== Phần tính, tách riêng để thử được ========== */

  /* ---------- Âm lịch Việt Nam: tính thời điểm sóc và trung khí theo giờ UTC+7 ---------- */
  const RAD = Math.PI / 180, sn = d => Math.sin(d * RAD);
  // Số ngày Julius của ngày dương lịch (lịch Gregorius) và ngược lại.
  const jd = (d, m, y) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
  const tuJd = j => { const x = new Date((j - 2440588) * 864e5); return { d: x.getUTCDate(), m: x.getUTCMonth() + 1, y: x.getUTCFullYear() }; };
  // Chênh giữa giờ lực học và giờ quốc tế, tính bằng ngày (xấp xỉ theo năm).
  const deltaT = y => { const t = y - 2000; return (y < 1920 ? -2.79 + 1.494119 * (y - 1900) - .0598939 * (y - 1900) ** 2 + .0061966 * (y - 1900) ** 3 - .000197 * (y - 1900) ** 4 : y < 1941 ? 21.2 + .84493 * (y - 1920) - .0761 * (y - 1920) ** 2 + .0020936 * (y - 1920) ** 3 : y < 1961 ? 29.07 + .407 * (y - 1950) - (y - 1950) ** 2 / 233 : y < 1986 ? 45.45 + 1.067 * (y - 1975) - (y - 1975) ** 2 / 260 : y < 2005 ? 63.86 + .3345 * t - .060374 * t * t : y < 2050 ? 62.92 + .32217 * t + .005589 * t * t : -20 + 32 * ((y - 1820) / 100) ** 2 - .5628 * (2150 - y)) / 86400; };
  // Trăng non thứ k kể từ 6/1/2000, trả về ngày Julius theo giờ quốc tế.
  function soc(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T, e = 1 - .002516 * T - .0000074 * T2;
    const M = 2.5534 + 29.1053567 * k - .0000014 * T2 - .00000011 * T3, P = 201.5643 + 385.81693528 * k + .0107582 * T2 + .00001238 * T3 - .000000058 * T4, F = 160.7108 + 390.67050284 * k - .0016118 * T2 - .00000227 * T3 + .000000011 * T4, O = 124.7746 - 1.56375588 * k + .0020672 * T2 + .00000215 * T3;
    let j = 2451550.09766 + 29.530588861 * k + .00015437 * T2 - .00000015 * T3 + .00000000073 * T4;
    j += -.4072 * sn(P) + .17241 * e * sn(M) + .01608 * sn(2 * P) + .01039 * sn(2 * F) + .00739 * e * sn(P - M) - .00514 * e * sn(P + M) + .00208 * e * e * sn(2 * M) - .00111 * sn(P - 2 * F) - .00057 * sn(P + 2 * F) + .00056 * e * sn(2 * P + M) - .00042 * sn(3 * P) + .00042 * e * sn(M + 2 * F) + .00038 * e * sn(M - 2 * F) - .00024 * e * sn(2 * P - M) - .00017 * sn(O) - .00007 * sn(P + 2 * M) + .00004 * sn(2 * P - 2 * F) + .00004 * sn(3 * M) + .00003 * sn(P + M - 2 * F) + .00003 * sn(2 * P + 2 * F) - .00003 * sn(P + M + 2 * F) + .00003 * sn(P - M + 2 * F) - .00002 * sn(P - M - 2 * F) - .00002 * sn(3 * P + M) + .00002 * sn(4 * P);
    [[299.77 + .107408 * k - .009173 * T2, 325], [251.88 + .016321 * k, 165], [251.83 + 26.651886 * k, 164], [349.42 + 36.412478 * k, 126], [84.66 + 18.206239 * k, 110], [141.74 + 53.303771 * k, 62], [207.14 + 2.453732 * k, 60], [154.84 + 7.30686 * k, 56], [34.52 + 27.261239 * k, 47], [207.19 + .121824 * k, 42], [291.34 + 1.844379 * k, 40], [161.72 + 24.198154 * k, 37], [239.56 + 25.513099 * k, 35], [331.55 + 3.592518 * k, 23]].forEach(([a, c]) => { j += c * 1e-6 * sn(a); });
    return j - deltaT(2000 + k / 12.3685);
  }
  // Kinh độ mặt trời biểu kiến (độ) tại ngày Julius theo giờ quốc tế.
  function kinhDo(j) { const y = 2000 + (j - 2451545) / 365.25, T = (j + deltaT(y) - 2451545) / 36525, L = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = 357.52911 + 35999.05029 * T - .0001537 * T * T, C = (1.914602 - .004817 * T - .000014 * T * T) * sn(M) + (.019993 - .000101 * T) * sn(2 * M) + .000289 * sn(3 * M); return (((L + C - .00569 - .00478 * sn(125.04 - 1934.136 * T)) % 360) + 360) % 360; }
  const MG = 7 / 24, ngaySoc = k => Math.floor(soc(k) + .5 + MG), cung = n => Math.floor(kinhDo(n - .5 - MG) / 30);
  const nho11 = {}, nhoNam = {};
  // Tháng 11 âm là tháng chứa ngày đông chí (kinh độ 270).
  function thang11(y) { if (nho11[y]) return nho11[y]; let k = Math.round((jd(31, 12, y) - 2451550) / 29.530588861) + 1; while (ngaySoc(k) > jd(31, 12, y)) k--; while (cung(ngaySoc(k)) >= 9 && cung(ngaySoc(k)) < 12 && kinhDo(ngaySoc(k) - .5 - MG) >= 270) k--; return nho11[y] = k; }
  // Các tháng từ tháng 11 năm y-1 đến trước tháng 11 năm y.
  function cacThang(y) {
    if (nhoNam[y]) return nhoNam[y]; const a = thang11(y - 1), b = thang11(y), n = b - a; let nh = -1;
    if (n === 13) for (let i = 1; i < 13; i++)if (cung(ngaySoc(a + i)) === cung(ngaySoc(a + i + 1))) { nh = i; break; }
    const L = []; for (let i = 0, t = 11; i < n; i++) { const nhuan = i === nh; if (i && !nhuan) t = t % 12 + 1; L.push({ dau: ngaySoc(a + i), dai: ngaySoc(a + i + 1) - ngaySoc(a + i), m: t, y: i < 2 || (t > 10 && i < 3) ? y - 1 : y, nhuan }); } return nhoNam[y] = L;
  }
  function sangAm(d, m, y) { const j = jd(d, m, y); for (const n of [y, y + 1]) for (const t of cacThang(n)) if (j >= t.dau && j < t.dau + t.dai) return { d: j - t.dau + 1, m: t.m, y: t.y, nhuan: t.nhuan, dai: t.dai, j }; return null; }
  const timThang = (m, y, nhuan) => [...cacThang(y), ...cacThang(y + 1)].find(t => t.m === m && t.y === y && t.nhuan === !!nhuan) || null;
  function sangDuong(d, m, y, nhuan) { const t = timThang(m, y, nhuan); return t && d >= 1 && d <= t.dai ? tuJd(t.dau + d - 1) : null; }
  const thangNhuan = y => { const t = [...cacThang(y), ...cacThang(y + 1)].find(t => t.y === y && t.nhuan); return t ? t.m : 0; };
  // Ngày kỷ niệm âm lịch hằng năm; tháng thiếu không có ngày 30 thì lấy ngày 29.
  function giap(d, m, y) { const t = timThang(m, y, false), k = Math.min(d, t.dai); return Object.assign(tuJd(t.dau + k - 1), { am: k, lui: k !== d, namAm: y }); }
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'], THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const canChiNam = y => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12], canChiNgay = j => CAN[(j + 9) % 10] + ' ' + CHI[(j + 1) % 12], canChiThang = (m, y) => CAN[(y * 12 + m + 3) % 10] + ' ' + CHI[(m + 1) % 12], thu = j => THU[(j + 1) % 7];
  const tenThang = m => m === 1 ? 'Giêng' : m === 12 ? 'Chạp' : String(m);

  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  function gapDong(l) { const e = new TextEncoder(); let kq = '', dem = 0; for (const c of l) { const n = e.encode(c).length; if (dem + n > 74) { kq += '\r\n '; dem = 1; } kq += c; dem += n; } return kq; }
  // Mỗi sự kiện một ngày: { ten, d, m, y, ghi }
  function ics(L, nhac) { const p = n => String(n).padStart(2, '0'), f = x => `${x.y}${p(x.m)}${p(x.d)}`, now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cam nang van phong//Lich am//VI', 'CALSCALE:GREGORIAN', ...L.flatMap((x, i) => ['BEGIN:VEVENT', `UID:${f(x)}-${i}-${Math.random().toString(36).slice(2, 10)}@lich-am`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${f(x)}`, `DTEND;VALUE=DATE:${f(tuJd(jd(x.d, x.m, x.y) + 1))}`, `SUMMARY:${icsEsc(x.ten)}`, x.ghi && `DESCRIPTION:${icsEsc(x.ghi)}`, 'TRANSP:TRANSPARENT', ...(nhac >= 0 ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(x.ten)}`, nhac ? `TRIGGER:-P${nhac}DT0H` : 'TRIGGER:PT7H', 'END:VALARM'] : []), 'END:VEVENT']), 'END:VCALENDAR'].filter(Boolean).map(gapDong).join('\r\n') + '\r\n'; }

  // Lịch nghỉ của cán bộ, công chức, viên chức năm 2027.
  const NGHI = [
    { ten: 'Tết Dương lịch', tu: [1, 1, 2027], den: [3, 1, 2027] },
    { ten: 'Tết Nguyên đán Đinh Mùi', tu: [4, 2, 2027], den: [10, 2, 2027], ghi: 'Từ 28 tháng Chạp đến mùng 5 tháng Giêng' },
    { ten: 'Giỗ Tổ Hùng Vương', tu: [16, 4, 2027], den: [18, 4, 2027], ghi: 'Mùng 10 tháng 3 âm lịch' },
    { ten: 'Ngày Chiến thắng 30/4 và Quốc tế Lao động 1/5', tu: [30, 4, 2027], den: [3, 5, 2027], ghi: 'Ngày 3/5 nghỉ bù cho thứ Bảy 1/5' },
    { ten: 'Ngày Tổ quốc tri ân, Thương binh, Liệt sĩ', tu: [27, 7, 2027], den: [27, 7, 2027], ghi: 'Ngày nghỉ mới từ năm 2027' },
    { ten: 'Quốc khánh', tu: [2, 9, 2027], den: [5, 9, 2027] },
    { ten: 'Ngày Văn hóa Việt Nam', tu: [24, 11, 2027], den: [24, 11, 2027] }
  ].map(x => Object.assign(x, { a: jd(...x.tu), b: jd(...x.den) }));

  /* ---------- Bảng mã cũ ---------- */
  const T3 = {}, VN = {};
  '¡Ă ¢Â £Ê ¤Ô ¥Ơ ¦Ư §Đ ¨ă ©â ªê «ô ¬ơ \u00adư ®đ µà ¶ả ·ã ¸á ¹ạ »ằ ¼ẳ ½ẵ ¾ắ Æặ Çầ Èẩ Éẫ Êấ Ëậ Ìè Îẻ Ïẽ Ðé Ñẹ Òề Óể Ôễ Õế Öệ ×ì Øỉ Üĩ Ýí Þị ßò áỏ âõ ãó äọ åồ æổ çỗ èố éộ êờ ëở ìỡ íớ îợ ïù ñủ òũ óú ôụ õừ öử ÷ữ øứ ùự úỳ ûỷ üỹ ýý þỵ'.split(' ').forEach(x => { T3[x[0]] = x[1]; });
  const DAU = { 'ø': '\u0300', 'ù': '\u0301', 'û': '\u0309', 'õ': '\u0303', 'ï': '\u0323' };
  const MU = { 'â': '\u0302', 'á': '\u0302\u0301', 'à': '\u0302\u0300', 'å': '\u0302\u0309', 'ã': '\u0302\u0303', 'ä': '\u0302\u0323' }, TR = { 'ê': '\u0306', 'é': '\u0306\u0301', 'è': '\u0306\u0300', 'ú': '\u0306\u0309', 'ü': '\u0306\u0303', 'ë': '\u0306\u0323' };
  (function () { const cap = (g, d, u) => { const a = (g + '').normalize('NFC'); VN[a] = u.normalize('NFC'); VN[a.toUpperCase()] = u.toUpperCase().normalize('NFC'); }; for (const v of 'aeouy') for (const k in DAU) cap(v + k, 0, v + DAU[k]); for (const v of 'aeo') for (const k in MU) cap(v + k, 0, v + MU[k]); for (const k in TR) cap('a' + k, 0, 'a' + TR[k]); for (const k in DAU) { cap('ô' + k, 0, 'ơ' + DAU[k]); cap('ö' + k, 0, 'ư' + DAU[k]); } cap('ô', 0, 'ơ'); cap('ö', 0, 'ư'); cap('ñ', 0, 'đ'); cap('æ', 0, 'ỉ'); cap('ó', 0, 'ĩ'); cap('ò', 0, 'ị'); cap('î', 0, 'ỵ'); })();
  const vniPhu = /^[øùûõïâáàåãäêéèúüëØÙÛÕÏÂÁÀÅÃÄÊÉÈÚÜË]/;
  const tuT3 = (s, hoa) => { const k = String(s).replace(/[\u00a1-\u00ff]/g, c => T3[c] || c); return hoa ? k.toUpperCase() : k; };
  // Trường hợp chữ hoa đi với dấu gõ thường (Aù) cũng nhận.
  const tuVNI = s => String(s).replace(/([aeouyôö])([øùûõïâáàåãäêéèúüë])|[ôöñæóòî]/gi, (g, a, b) => { if (VN[g]) return VN[g]; if (a) { const h = a !== a.toLowerCase(), x = VN[(a + b).toLowerCase()]; if (x) return h ? x.toUpperCase() : x; return (VN[a] || a) + b; } return g; });
  // Từ một âm tiết tiếng Việt: dùng để chấm bản chuyển nào ra chữ đúng hơn.
  const AT = /^(ngh?|gh|gi|kh|nh|ph|th|tr|ch|qu|[bcdđghklmnprstvx])?(uyê|uyu|uya|uyn|uy|uôi|uôu|uô|ươi|ươu|ươ|iêu|yêu|iê|yê|oai|oay|oao|oeo|oă|oa|oe|oo|uâ|uây|uê|uơ|ai|ao|au|ay|âu|ây|eo|êu|ia|iu|oi|ôi|ơi|ua|ui|ưa|ưi|ưu|[aăâeêioôơuưy])(ng|nh|ch|[cmnpt])?$/;
  const boThanh = s => s.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');
  function diem(s) { let d = 0, n = 0; for (const w of String(s).toLowerCase().split(/[\s.,;:!?()"“”\/\-–_\[\]{}'’*+=<>|0-9%&#@$^~`…]+/)) { if (!w) continue; n++; if (/^[a-z]+$/.test(w)) { if (AT.test(w)) d += .3; continue; } d += AT.test(boThanh(w)) ? 1 : -1; } return n ? d / n : 0; }
  // Đoán bảng mã: '', 'tcvn3' hay 'vni'.
  function doanMa(s) { s = String(s).normalize('NFC'); const la = (s.match(/[\u00a1-\u00ff]/g) || []).length; if (la < 2 || /[ăđĩũơưạ-ỹĂĐĨŨƠƯẠ-Ỹ]/.test(s) && (s.match(/[ăđĩũơưạ-ỹĂĐĨŨƠƯẠ-Ỹ]/g) || []).length > la * .1) return ''; const a = diem(s), b = diem(tuT3(s)), c = diem(tuVNI(s)); return b > a + .12 && b >= c ? 'tcvn3' : c > a + .12 ? 'vni' : ''; }

  /* ---------- Làm sạch đoạn chữ ---------- */
  const dauMuc = /^\s*([-–•+*▪◦●○]\s|\(?[0-9]{1,3}[.)]\s|[0-9]+(\.[0-9]+)+\.?\s|[a-zđ]\)\s|[IVXLC]+\.\s|(Điều|Chương|Mục|Phần|Khoản|Phụ lục|Bảng|Hình)\s+[0-9IVX]+)/u;
  function noiDong(s) {
    const L = String(s).split(/\r?\n/).map(x => x.replace(/[ \t]+$/g, '')), dai = L.map(x => x.length).filter(Boolean).sort((a, b) => a - b), tb = dai[Math.floor(dai.length * .75)] || 0, kq = [];
    L.forEach((l, i) => { const t = l.trim(), tr = i ? L[i - 1].trim() : ''; const moi = !kq.length || !t || !tr || dauMuc.test(t) || (/[.!?:;…]["”’)]?$/.test(tr) && (tr.length < tb * .82 || /[:;]$/.test(tr))) || (tr.length < tb * .55 && /^\p{Lu}/u.test(t)); if (moi) kq.push(t); else kq[kq.length - 1] += (/[\p{L}]-$/u.test(tr) && /^\p{Ll}/u.test(t) ? '' : ' ') + t; });
    return kq.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  const SACH = {
    trang: s => s.replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, ' ').replace(/[\u200b-\u200d\ufeff\u2060]/g, '').split('\n').map(l => l.replace(/[ \t]{2,}/g, m => m.includes('\t') ? '\t' : ' ').replace(/ +([,.;:!?)\]}”])/g, '$1').replace(/([(\[{“]) +/g, '$1').replace(/([,;!?])(?=\p{L})/gu, '$1 ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    noi: noiDong,
    hoa: s => s.toUpperCase(), thuong: s => s.toLowerCase(),
    cau: s => { const c = s.replace(/[^\p{L}]/gu, ''), t = c && c === c.toUpperCase() ? s.toLowerCase() : s; return t.replace(/(^|[.!?…]["”’)]?\s+|\n\s*(?:[-–•+*]\s*)?)(\p{Ll})/gu, (g, a, b) => a + b.toUpperCase()); },
    tu: s => s.toLowerCase().replace(/(^|[^\p{L}\p{N}])(\p{Ll})/gu, (g, a, b) => a + b.toUpperCase()),
    dau: s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'),
    trung: s => { const co = new Set(); return s.split('\n').filter(l => { const k = l.trim(); if (!k) return true; if (co.has(k)) return false; co.add(k); return true; }).join('\n'); },
    ten: s => { const ten = l => { const p = l.trim().split(/\s+/); return [p[p.length - 1] || '', p.slice(0, -1).join(' ')]; }, c = new Intl.Collator('vi'); return s.split('\n').filter(l => l.trim()).sort((a, b) => { const x = ten(a), y = ten(b); return c.compare(x[0], y[0]) || c.compare(x[1], y[1]); }).join('\n'); }
  };
  const demChu = s => { const t = s.trim(); return { tu: t ? t.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length : 0, kt: [...s.replace(/\n/g, '')].length, ktk: [...s.replace(/\s/g, '')].length, dong: t ? t.split('\n').filter(x => x.trim()).length : 0 }; };

  /* ---------- Sửa phông cả file Word ---------- */
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const kieuPhong = f => !f ? '' : /^\.Vn/i.test(f) ? 'tcvn3' : /^VNI[- ]/i.test(f) ? 'vni' : '';
  const phongHoa = f => /^\.Vn.*H$/.test(f || '');
  const phongMoi = f => /arial|helve|avant|univer|swiss|sans/i.test(f) ? 'Arial' : /courier/i.test(f) ? 'Courier New' : 'Times New Roman';
  function phongKieu(xml) {
    const S = {}, con = (n, t) => n && [...n.children].find(x => x.localName === t && x.namespaceURI === W), lay = rp => { const f = con(rp, 'rFonts'); if (!f) return null; const th = f.getAttributeNS(W, 'asciiTheme') || f.getAttributeNS(W, 'hAnsiTheme'); return th ? { th: 1, f: '' } : { f: f.getAttributeNS(W, 'ascii') || f.getAttributeNS(W, 'hAnsi') || '' }; };
    let md = '', dp = ''; if (xml) { const dd = xml.getElementsByTagNameNS(W, 'docDefaults')[0]; if (dd) { const r = dd.getElementsByTagNameNS(W, 'rPr')[0], l = r && lay(r); if (l) md = l.f; } for (const s of xml.getElementsByTagNameNS(W, 'style')) { const id = s.getAttributeNS(W, 'styleId'), b = con(s, 'basedOn'); S[id] = { p: b && b.getAttributeNS(W, 'val'), l: lay(con(s, 'rPr')) }; if (s.getAttributeNS(W, 'type') === 'paragraph' && /^(1|true|on)$/.test(s.getAttributeNS(W, 'default') || '')) dp = id; } }
    const tim = id => { let i = 0; while (id && S[id] && i++ < 20) { const l = S[id].l; if (l && (l.f || l.th)) return l.f || ' '; id = S[id].p; } return ''; };
    return { con, cua(r) { const rp = con(r, 'rPr'), l = lay(rp); if (l && (l.f || l.th)) return l.f; const rs = con(rp, 'rStyle'); let k = rs && tim(rs.getAttributeNS(W, 'val')); if (k) return k.trim(); let p = r.parentNode; while (p && p.localName !== 'p') p = p.parentNode; const pp = con(p, 'pPr'), ps = con(pp, 'pStyle'); k = tim(ps ? ps.getAttributeNS(W, 'val') : dp); return (k || md).trim(); } };
  }
  // Sửa một phần XML của file Word. Trả về số đoạn chữ đã đổi.
  function suaXml(doc, K, kq) {
    for (const p of [...doc.getElementsByTagNameNS(W, 'p')]) {
      const R = [...p.getElementsByTagNameNS(W, 'r')].filter(r => { let q = r.parentNode; while (q && q.localName !== 'p') q = q.parentNode; return q === p; }), M = R.map(r => { const f = K.cua(r); return { r, f, k: kieuPhong(f) }; });
      const chu = r => [...r.childNodes].filter(n => n.namespaceURI === W && (n.localName === 't' || n.localName === 'softHyphen'));
      // Phông thường nhưng chữ vẫn vỡ: đoán theo cả đoạn.
      const con = M.filter(x => !x.k), s = con.map(x => chu(x.r).map(n => n.localName === 't' ? n.textContent : '\u00ad').join('')).join(''), do1 = s ? doanMa(s) : ''; if (do1) con.forEach(x => { x.k = do1; x.vo = 1; });
      let truoc = null, co = false;
      for (const x of M) {
        if (!x.k) { truoc = null; continue; }
        for (const n of chu(x.r)) {
          let t = n; if (n.localName === 'softHyphen') { if (x.k !== 'tcvn3') continue; t = doc.createElementNS(W, (n.prefix ? n.prefix + ':' : '') + 't'); t.textContent = '\u00ad'; n.parentNode.replaceChild(t, n); }
          let v = t.textContent; if (x.k === 'vni') { if (truoc && vniPhu.test(v) && /[aeouyôö]$/i.test(truoc.goc)) { truoc.goc += v[0]; truoc.n.textContent = tuVNI(truoc.goc); v = v.slice(1); } truoc = { n: t, goc: v }; } else truoc = null;
          const m = x.k === 'vni' ? tuVNI(v) : tuT3(v, phongHoa(x.f)); if (/[\u00a1-\u00ff]/.test(v) || phongHoa(x.f)) co = true; t.textContent = m; if (/^\s|\s$/.test(m)) t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
        }
        if (x.vo) kq.vo = (kq.vo || 0) + 1; else kq.phong[x.f] = (kq.phong[x.f] || 0) + 1;
      }
      if (co) { kq.doan++; if (kq.vd.length < 3) { const t = p.textContent.trim(); if (t.length > 12) kq.vd.push(t.slice(0, 120)); } }
    }
  }
  function thayPhong(doc) { let n = 0; for (const f of doc.getElementsByTagNameNS(W, 'rFonts')) for (const a of ['ascii', 'hAnsi', 'cs', 'eastAsia']) { const v = f.getAttributeNS(W, a); if (kieuPhong(v)) { f.setAttributeNS(W, (f.prefix ? f.prefix + ':' : 'w:') + a, phongMoi(v)); n++; } } return n; }

  /* ---------- So sánh ---------- */
  // Thuật toán Myers: trả về dãy [-1|0|1, i, j].
  function khac(a, b, bang) {
    bang = bang || ((x, y) => x === y); let d = 0, n = a.length, m = b.length; while (d < n && d < m && bang(a[d], b[d])) d++; let c = 0; while (c < n - d && c < m - d && bang(a[n - 1 - c], b[m - 1 - c])) c++;
    const N = n - d - c, Q = m - d - c, kq = []; for (let i = 0; i < d; i++)kq.push([0, i, i]);
    const MAX = Math.min(N + Q, 3000), V = new Int32Array(2 * MAX + 3), vet = []; let xong = -1;
    if (N && Q) for (let D = 0; D <= MAX && xong < 0; D++) { vet.push(V.slice(MAX - D, MAX + D + 3)); for (let k = -D; k <= D; k += 2) { let x = k === -D || (k !== D && V[MAX + 1 + k - 1] < V[MAX + 1 + k + 1]) ? V[MAX + 1 + k + 1] : V[MAX + 1 + k - 1] + 1, y = x - k; while (x < N && y < Q && bang(a[d + x], b[d + y])) { x++; y++; } V[MAX + 1 + k] = x; if (x >= N && y >= Q) { xong = D; break; } } }
    if (xong < 0) { for (let i = 0; i < N; i++)kq.push([-1, d + i, d]); for (let j = 0; j < Q; j++)kq.push([1, d + N, d + j]); }
    else { const L = []; let x = N, y = Q; for (let D = xong; D > 0; D--) { const v = vet[D], g = k => v[k + D + 1], k = x - y, pk = k === -D || (k !== D && g(k - 1) < g(k + 1)) ? k + 1 : k - 1, px = g(pk), py = px - pk; while (x > px && y > py) { x--; y--; L.push([0, d + x, d + y]); } if (x === px) { y--; L.push([1, d + x, d + y]); } else { x--; L.push([-1, d + x, d + y]); } } while (x > 0 && y > 0) { x--; y--; L.push([0, d + x, d + y]); } kq.push(...L.reverse()); }
    for (let i = 0; i < c; i++)kq.push([0, n - c + i, m - c + i]); return kq;
  }
  const tachTu = s => String(s).match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu) || [];
  const giong = (a, b) => { const A = tachTu(a.toLowerCase()).filter(x => /[\p{L}\p{N}]/u.test(x)), B = tachTu(b.toLowerCase()).filter(x => /[\p{L}\p{N}]/u.test(x)), m = new Map(); A.forEach(x => m.set(x, (m.get(x) || 0) + 1)); let c = 0; B.forEach(x => { const v = m.get(x); if (v) { c++; m.set(x, v - 1); } }); return A.length + B.length ? 2 * c / (A.length + B.length) : 1; };
  // Khác nhau từng từ trong một đoạn: [[loại, chữ], ...]; các từ khác nằm sát nhau được gom lại cho dễ đọc.
  function khacTu(a, b, o) {
    const A = tachTu(a), B = tachTu(b), k = x => (o && o.hoa ? x.toLowerCase() : x).replace(/\s+/g, ' '), D = khac(A.map(k), B.map(k)), L = []; const day = (t, s) => { const c = L[L.length - 1]; if (c && c[0] === t) c[1] += s; else L.push([t, s]); };
    let bo = '', th = ''; const xa = () => { let c = ''; if (/\s$/.test(bo) && /\s$/.test(th)) { bo = bo.trimEnd(); th = th.trimEnd(); c = ' '; } if (bo) day(-1, bo); if (th) day(1, th); if (c) day(0, c); bo = th = ''; };
    D.forEach(([t, i, j], q) => { if (t < 0) bo += A[i]; else if (t > 0) th += B[j]; else { if ((bo || th) && /^\s+$/.test(B[j]) && D[q + 1] && D[q + 1][0] && bo && th) { bo += A[i]; th += B[j]; } else { xa(); day(0, B[j]); } } }); xa(); return L;
  }
  // So hai văn bản theo đoạn rồi theo từ.
  function soSanh(x, y, o) {
    const ch = s => String(s).normalize('NFC').replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean), A = ch(x), B = ch(y), k = s => o && o.hoa ? s.toLowerCase() : s, D = khac(A.map(k), B.map(k)), kq = []; let bo = [], th = [];
    const xa = () => {
      const n = bo.length, m = th.length; if (!n && !m) return;
      if (n * m > 40000 || !n || !m) { bo.forEach(s => kq.push({ t: -1, s })); th.forEach(s => kq.push({ t: 1, s })); }
      else { const S = bo.map(p => th.map(q => { const g = giong(p, q); return g >= .4 ? g : 0; })), F = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)); for (let i = n - 1; i >= 0; i--)for (let j = m - 1; j >= 0; j--)F[i][j] = Math.max(F[i + 1][j], F[i][j + 1], S[i][j] ? F[i + 1][j + 1] + S[i][j] : 0); let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && S[i][j] && F[i][j] === F[i + 1][j + 1] + S[i][j]) { const w = khacTu(bo[i], th[j], o); kq.push(w.some(z => z[0]) ? { t: 2, w } : { t: 0, s: th[j] }); i++; j++; } else if (i < n && (j >= m || F[i][j] === F[i + 1][j])) kq.push({ t: -1, s: bo[i++] }); else kq.push({ t: 1, s: th[j++] }); } }
      bo = []; th = [];
    };
    D.forEach(([t, i, j]) => { if (t < 0) bo.push(A[i]); else if (t > 0) th.push(B[j]); else { xa(); kq.push({ t: 0, s: B[j] }); } }); xa(); return { L: kq, sua: kq.filter(z => z.t === 2).length, them: kq.filter(z => z.t === 1).length, bo: kq.filter(z => z.t === -1).length, a: A.length, b: B.length };
  }

  const tinh = { jd, tuJd, soc, kinhDo, sangAm, sangDuong, thangNhuan, timThang, giap, canChiNam, canChiNgay, canChiThang, thu, ics, NGHI, tuT3, tuVNI, doanMa, SACH, noiDong, demChu, khac, khacTu, soSanh, kieuPhong, phongHoa, phongMoi };
  if (isNode) { module.exports = tinh; return; }
  root.OfficeCC2 = tinh;
  root.OfficeCC.them(giaoDien);

  /* ========== Phần giao diện ========== */
  function giaoDien(H) {
    const { $, $$, E, oFile, ganFile, bao, LOI, nut, baoMat, nghi, mb, sach } = H, A = H.api;
    const p2 = n => String(n).padStart(2, '0'), ngay = x => `${p2(x.d)}/${p2(x.m)}/${x.y}`;
    const sel = (id, n, L, v, ca) => `<label for="${id}"${ca ? ' class="ca"' : ''}>${n}<select id="${id}">${L.map(x => `<option value="${x[0]}"${String(x[0]) === String(v) ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>`;
    const chonK = (name, nhan, L, v) => `<div class="chonk" role="radiogroup" aria-label="${nhan}">${L.map(x => `<label><input type="radio" name="${name}" value="${x[0]}"${x[0] === v ? ' checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>`;
    const cv = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
    const blob = (k, t, q) => new Promise((ok, loi) => k.toBlob(b => b ? ok(b) : loi(new Error('anh')), t, q));
    const loiChung = (e, x) => LOI(e) || e && e.luu || x;

    /* ---------- 6. Ký, đánh số trang PDF ---------- */
    // Cắt sát phần có nét, chừa lề nhỏ.
    function catSat(k) { const w = k.width, h = k.height, d = k.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = -1, e = -1; for (let y = 0; y < h; y++)for (let x = 0; x < w; x++)if (d[(y * w + x) * 4 + 3] > 12) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } if (c < 0) return null; a = Math.max(0, a - 4); b = Math.max(0, b - 4); c = Math.min(w - 1, c + 4); e = Math.min(h - 1, e + 4); const n = cv(c - a + 1, e - b + 1); n.getContext('2d').drawImage(k, -a, -b); return n; }
    // Ảnh chụp chữ ký: bỏ nền giấy, giữ nét mực.
    function boNen(im) {
      const t = Math.min(1, 1000 / Math.max(im.width, im.height)), k = cv(im.width * t, im.height * t), x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, k.width, k.height); const m = x.getImageData(0, 0, k.width, k.height), d = m.data; let trong = 0; for (let i = 3; i < d.length; i += 4)if (d[i] < 200) trong++; if (trong > d.length / 4 * .1) return catSat(k);
      const w = k.width, h = k.height, s = Math.max(4, Math.round(Math.max(w, h) / 24)), gw = Math.ceil(w / s), gh = Math.ceil(h / s), nen = new Float32Array(gw * gh), L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
      for (let gy = 0; gy < gh; gy++)for (let gx = 0; gx < gw; gx++) { const v = []; for (let y = Math.max(0, (gy - 1) * s); y < Math.min(h, (gy + 2) * s); y += 2)for (let q = Math.max(0, (gx - 1) * s); q < Math.min(w, (gx + 2) * s); q += 2)v.push(L((y * w + q) * 4)); v.sort((a, b) => a - b); nen[gy * gw + gx] = v[Math.floor(v.length * .8)] || 255; }
      for (let y = 0; y < h; y++)for (let q = 0; q < w; q++) { const i = (y * w + q) * 4, n = nen[Math.min(gh - 1, Math.floor(y / s)) * gw + Math.min(gw - 1, Math.floor(q / s))], a = Math.max(0, Math.min(1, ((n - L(i)) / n - .16) / .2)); d[i] *= .8; d[i + 1] *= .8; d[i + 2] *= .85; d[i + 3] = Math.round(a * 255); }
      x.putImageData(m, 0, 0); return catSat(k);
    }
    const PH = '"Times New Roman","Liberation Serif",Tinos,serif';
    function chuAnh(t, mau, nghieng, dam) { const S = 72, L = String(t || ' ').split('\n'), k0 = cv(1, 1).getContext('2d'), f = `${dam ? '700 ' : ''}${S}px ${PH}`; k0.font = f; const w = Math.max(20, ...L.map(l => k0.measureText(l).width)) + 8, h = L.length * S * 1.2 + 8; let k = cv(w, h), x = k.getContext('2d'); x.font = f; x.fillStyle = mau; x.textBaseline = 'alphabetic'; L.forEach((l, i) => x.fillText(l, 4, 4 + S * .93 + i * S * 1.2)); k.pt = 1 / S; if (nghieng) { const g = nghieng * Math.PI / 180, W2 = Math.abs(w * Math.cos(g)) + Math.abs(h * Math.sin(g)), H2 = Math.abs(w * Math.sin(g)) + Math.abs(h * Math.cos(g)), n = cv(W2, H2), y = n.getContext('2d'); y.translate(W2 / 2, H2 / 2); y.rotate(-g); y.drawImage(k, -w / 2, -h / 2); k = n; } return k; }
    function dauTich(mau) { const k = cv(120, 120), x = k.getContext('2d'); x.strokeStyle = mau; x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(16, 66); x.lineTo(46, 98); x.lineTo(104, 22); x.stroke(); return k; }

    function ky(r) {
      let F = null, tr = 0, L = [], so = 0, chon = null, ban = false, cky = null, luot = 0; const nho = {};
      const st = Object.assign({ so: '', dang: 'n', bo: true, tu: '1', chim: '', dam: '.14', mau: '#1b3f9c' }, A.store.get('kypdf') || {}), luu = () => A.store.set('kypdf', st);
      r.innerHTML = `${oFile('ky-f', 'Chọn file PDF', 'Mỗi lần làm một file.', '.pdf,application/pdf').replace(' multiple', '')}${baoMat}<p class="msg" id="ky-m" role="status" aria-live="polite"></p>
      <div id="ky-than" hidden><div class="kyb"><button type="button" class="btn pri" data-k="ky">Thêm chữ ký</button><button type="button" class="btn" data-k="chu">Thêm chữ</button><button type="button" class="btn" data-k="ngay">Thêm ngày</button><button type="button" class="btn" data-k="tich">Dấu tích</button></div>
      <div class="kyp" id="ky-p" hidden><b>Ký vào ô dưới bằng ngón tay, bút hoặc chuột</b><canvas id="ky-v" width="900" height="330" role="img" aria-label="Ô vẽ chữ ký"></canvas><div class="kyb"><button type="button" class="btn pri" data-k="dung">Dùng chữ ký này</button><button type="button" class="btn" data-k="xoa">Xóa nét</button><label class="btn kyf">Lấy từ ảnh chụp<input type="file" id="ky-a" accept="image/*"></label><button type="button" class="btn" data-k="dong">Đóng</button></div><div class="chonk nho" role="radiogroup" aria-label="Màu mực">${[['#1b3f9c', 'Mực xanh'], ['#111111', 'Mực đen']].map(x => `<label><input type="radio" name="ky-mau" value="${x[0]}"${st.mau === x[0] ? ' checked' : ''}><span>${x[1]}</span></label>`).join('')}</div><p class="msg">Ảnh chụp chữ ký trên giấy trắng sẽ được tự bỏ nền. Trang không lưu chữ ký.</p></div>
      <div class="kyn"><button type="button" class="ib" data-k="truoc" aria-label="Trang trước"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><span id="ky-so" aria-live="polite"></span><button type="button" class="ib" data-k="sau" aria-label="Trang sau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div>
      <div class="kyc" id="ky-c" hidden></div><div class="kys" id="ky-s"><canvas id="ky-k" role="img" aria-label="Trang đang xem"></canvas><div class="kyo" id="ky-o"></div></div>
      <details class="nhomo"${st.so ? ' open' : ''}><summary><b>Đánh số trang</b><small>Vị trí, kiểu số, bỏ trang đầu</small></summary><div class="two">${sel('ky-vt', 'Vị trí', [['', 'Không đánh số'], ['tg', 'Giữa, phía trên'], ['dg', 'Giữa, phía dưới'], ['dp', 'Bên phải, phía dưới']], st.so)}${sel('ky-dang', 'Kiểu số', [['n', '1'], ['t', 'Trang 1'], ['nt', '1/10']], st.dang)}<label for="ky-tu">Trang đầu mang số<input id="ky-tu" type="number" inputmode="numeric" min="1" value="${E(st.tu)}"></label><div class="chk doc"><label><input type="checkbox" id="ky-bo"${st.bo ? ' checked' : ''}> Không hiện số ở trang đầu</label></div></div><p class="msg">Văn bản hành chính theo Nghị định 30/2020: số ở giữa, phía trên, trang đầu không hiện số.</p></details>
      <details class="nhomo"${st.chim ? ' open' : ''}><summary><b>Chữ chìm</b><small>Ví dụ: BẢN NHÁP, LƯU HÀNH NỘI BỘ</small></summary><div class="two"><label for="ky-ch">Chữ chìm trên mọi trang<input id="ky-ch" type="text" maxlength="40" value="${E(st.chim)}" autocomplete="off"></label>${sel('ky-dam', 'Độ đậm', [['.08', 'Nhạt'], ['.14', 'Vừa'], ['.26', 'Đậm']], st.dam)}</div></details></div>
      <p class="note"><b>Đây là hình chữ ký, không phải chữ ký số</b>Dùng được cho giấy tờ nội bộ, đơn từ mà nơi nhận chấp nhận bản ký hình. Văn bản điện tử của cơ quan cần chữ ký số thì phải ký bằng thiết bị hoặc dịch vụ ký số được cấp.</p>
      <div class="dock df cd" id="ky-d" hidden><button type="button" class="btn pri" id="ky-tai">Tải file <span class="ext">.pdf</span></button></div>`;
      const M = bao(r, '#ky-m'), O = $(r, '#ky-o'), san = $(r, '#ky-s'), K = $(r, '#ky-k'), pad = $(r, '#ky-v'), px = pad.getContext('2d', { willReadFrequently: true });
      const anhCua = k => k.url || (k.url = k.toDataURL('image/png')), tren = o => o.t === 'all' || o.t === tr;
      // Số trang và chữ chìm của trang i, tính theo điểm in trên trang đang nhìn thấy.
      function phu(i, W0, H0) {
        const kq = [], n = F.n, mem = (k, f) => nho[k] || (nho[k] = f());
        if (st.chim.trim()) { const t = st.chim.trim(), goc = Math.atan2(H0, W0) * 180 / Math.PI, g = Math.round(Math.min(52, goc)), k = mem('c' + t + g, () => chuAnh(t, '#555', g, 1)), z = Math.min(W0 * .86 / k.width, H0 * .8 / k.height, 1.4); kq.push({ k, w: k.width * z, h: k.height * z, x: (W0 - k.width * z) / 2, y: (H0 - k.height * z) / 2, mo: +st.dam }); }
        if (st.so && !(st.bo && !i)) { const s = i + (Math.max(1, parseInt(st.tu, 10) || 1)), t = st.dang === 't' ? 'Trang ' + s : st.dang === 'nt' ? `${s}/${n - 1 + (parseInt(st.tu, 10) || 1)}` : String(s), k = mem('s' + t, () => chuAnh(t, '#000')), z = 13 / 72, w = k.width * z, h = k.height * z; kq.push({ k, w, h, x: st.so === 'dp' ? W0 - w - 56 : (W0 - w) / 2, y: (st.so === 'tg' ? 34 : H0 - 34) - h / 2, mo: 1 }); }
        return kq;
      }
      function dat() {
        const v = F.v; O.innerHTML = phu(tr, v.width, v.height).map(q => `<img class="kyq" src="${anhCua(q.k)}" alt="" style="left:${q.x / v.width * 100}%;top:${q.y / v.height * 100}%;width:${q.w / v.width * 100}%;opacity:${q.mo}">`).join('') + L.filter(tren).map(o => `<div class="kyi${o === chon ? ' on' : ''}" data-o="${o.id}" tabindex="0" role="button" aria-label="${E(o.nhan)}, kéo để đổi chỗ, phím mũi tên để dịch"><img src="${anhCua(o.k)}" alt="" draggable="false"><i class="kyh"></i></div>`).join(''); L.filter(tren).forEach(viTri);
      }
      const viTri = o => { const e = $(O, `[data-o="${o.id}"]`); if (e) { e.style.left = o.x * 100 + '%'; e.style.top = o.y * 100 + '%'; e.style.width = o.w * 100 + '%'; } }, cao = o => o.w * F.v.width * o.k.height / o.k.width / F.v.height;
      const giuTrong = o => { const h = cao(o); o.x = Math.max(-o.w * .3, Math.min(1 - o.w * .7, o.x)); o.y = Math.max(-h * .3, Math.min(1 - h * .7, o.y)); };
      function chonMuc(o) { chon = o; $$(O, '.kyi').forEach(e => e.classList.toggle('on', !!o && +e.dataset.o === o.id)); const c = $(r, '#ky-c'); c.hidden = !o; if (!o) { c.innerHTML = ''; return; } c.innerHTML = `${o.chu != null ? `<label class="kyt">Nội dung chữ<input type="text" id="ky-t" value="${E(o.chu)}" autocomplete="off"></label>` : ''}<div class="kyb"><button type="button" class="btn sm" data-k="nho">Nhỏ lại</button><button type="button" class="btn sm" data-k="lon">To lên</button>${F.n > 1 ? `<button type="button" class="btn sm" data-k="moi" aria-pressed="${o.t === 'all'}">${o.t === 'all' ? 'Chỉ trang này' : 'Đặt ở mọi trang'}</button>` : ''}<button type="button" class="btn sm" data-k="bo">Bỏ mục này</button></div>`; }
      function them(k, w, o) { const x = Object.assign({ id: ++so, k, t: tr, w, x: .5 - w / 2, y: .45 }, o); const de = q => tren(q) && q.x < x.x + x.w && x.x < q.x + q.w && q.y < x.y + cao(x) && x.y < q.y + cao(q); for (let i = 0; i < 12 && L.some(de); i++) { x.y += .05; if (x.y > .88) x.y = .12; } giuTrong(x); L.push(x); chon = x; dat(); chonMuc(x); M(''); const e = $(O, `[data-o="${x.id}"]`); if (e) { const b = e.getBoundingClientRect(); if (b.top < 150 || b.bottom > innerHeight - 100) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
      const themChu = (t, nhan) => { const k = chuAnh(t, '#111'); them(k, Math.min(.8, k.width * 13 / 72 / F.v.width), { chu: t, nhan }); };
      const datKy = () => { const w = Math.min(.3, 150 / F.v.width), h = w * F.v.width * cky.height / cky.width / F.v.height; them(cky, h > .16 ? w * .16 / h : w, { nhan: 'Chữ ký', x: .6, y: .7 }); };
      async function veTrang() {
        const l = ++luot, p = await F.doc.getPage(tr + 1); if (l !== luot || !r.isConnected) return; F.v = p.getViewport({ scale: 1 }); const doi = r.dataset.t !== String(tr); r.dataset.t = tr; $(r, '#ky-so').textContent = `Trang ${tr + 1} trên ${F.n}`; $(r, '[data-k="truoc"]').disabled = !tr; $(r, '[data-k="sau"]').disabled = tr === F.n - 1; san.style.aspectRatio = `${F.v.width}/${F.v.height}`; san.style.maxWidth = F.v.width > F.v.height ? '900px' : '640px'; if (doi && chon && !tren(chon)) chonMuc(null); dat();
        const rong = Math.min(1600, (san.clientWidth || 600) * Math.min(2, root.devicePixelRatio || 1)), v = p.getViewport({ scale: rong / F.v.width }), t = cv(v.width, v.height); await p.render({ canvasContext: t.getContext('2d'), viewport: v }).promise; if (l !== luot || !r.isConnected) return; K.width = t.width; K.height = t.height; K.getContext('2d').drawImage(t, 0, 0);
      }
      const loiTrang = () => M('Không vẽ được trang này.', true);
      ganFile(r, async fs => {
        const f = fs[0]; if (ban) return; if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return M(`“${f.name}” không phải file PDF.`, true); ban = true; M('Đang mở file…');
        try { await A.loadLib(['PDFLib', 'pdfjsLib', 'pdfjsWorker']); const b = new Uint8Array(await f.arrayBuffer()), lib = await root.PDFLib.PDFDocument.load(b, { updateMetadata: false }), doc = await root.pdfjsLib.getDocument({ data: b.slice(), isEvalSupported: false, useSystemFonts: true, verbosity: 0 }).promise; if (!r.isConnected) return; if (F) F.doc.destroy(); F = { ten: f.name, b, doc, n: lib.getPageCount(), v: null }; tr = 0; L = []; chon = null; chonMuc(null); $(r, '#ky-than').hidden = $(r, '#ky-d').hidden = false; await veTrang(); M(fs.length > 1 ? 'Mỗi lần làm một file, đã mở file đầu tiên.' : ''); }
        catch (e) { M(LOI(e) || (/encrypt|password/i.test(String(e && (e.message || e.name))) ? `“${f.name}” có đặt mật khẩu nên không sửa được. Hãy gỡ mật khẩu trong phần mềm đọc PDF rồi chọn lại.` : `Không đọc được “${f.name}”. File có thể bị hỏng.`), true); } finally { ban = false; }
      });
      // Vẽ chữ ký
      let net = null, coNet = false; const mauMuc = () => st.mau, diemV = e => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) * pad.width / b.width, (e.clientY - b.top) * pad.height / b.height]; };
      pad.addEventListener('pointerdown', e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { } net = [diemV(e)]; coNet = true; px.fillStyle = px.strokeStyle = mauMuc(); px.beginPath(); px.arc(...net[0], 3, 0, 7); px.fill(); });
      pad.addEventListener('pointermove', e => { if (!net) return; const E0 = e.getCoalescedEvents && e.getCoalescedEvents() || []; (E0.length ? E0 : [e]).forEach(q => { const p = diemV(q), a = net[net.length - 1]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 2) return; const g = net.length > 1 ? net[net.length - 2] : a, m1 = [(g[0] + a[0]) / 2, (g[1] + a[1]) / 2], m2 = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; px.lineCap = px.lineJoin = 'round'; px.lineWidth = 6; px.beginPath(); px.moveTo(...m1); px.quadraticCurveTo(...a, ...m2); px.stroke(); net.push(p); }); });
      ['pointerup', 'pointercancel'].forEach(t => pad.addEventListener(t, () => { net = null; }));
      const xoaNet = () => { px.clearRect(0, 0, pad.width, pad.height); coNet = false; }, moVe = m => { $(r, '#ky-p').hidden = !m; if (m) { xoaNet(); $(r, '#ky-p').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
      $(r, '#ky-a').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const k = boNen(await moAnh(f)); if (!k) return M('Không thấy nét chữ trong ảnh. Hãy chụp gần hơn, đủ sáng.', true); cky = k; moVe(false); datKy(); } catch (x) { M(`Không đọc được ảnh “${f.name}”.`, true); } });
      // Kéo, đổi cỡ
      let keo = null;
      O.addEventListener('pointerdown', e => { const m = e.target.closest('.kyi'); if (!m) { chonMuc(null); return; } const o = L.find(x => x.id === +m.dataset.o); e.preventDefault(); m.focus({ preventScroll: true }); try { m.setPointerCapture(e.pointerId); } catch (x) { } if (chon !== o) chonMuc(o); keo = { o, m, x: e.clientX, y: e.clientY, x0: o.x, y0: o.y, w0: o.w, co: e.target.classList.contains('kyh') }; });
      O.addEventListener('pointermove', e => { if (!keo) return; const b = O.getBoundingClientRect(), dx = (e.clientX - keo.x) / b.width, dy = (e.clientY - keo.y) / b.height, o = keo.o; if (keo.co) o.w = Math.max(.02, Math.min(1, keo.w0 + dx)); else { o.x = keo.x0 + dx; o.y = keo.y0 + dy; } giuTrong(o); viTri(o); });
      ['pointerup', 'pointercancel'].forEach(t => O.addEventListener(t, () => { keo = null; }));
      O.addEventListener('keydown', e => { const m = e.target.closest('.kyi'), o = m && L.find(x => x.id === +m.dataset.o); if (!o) return; const b = e.shiftKey ? .02 : .004, d = { ArrowLeft: [-b, 0], ArrowRight: [b, 0], ArrowUp: [0, -b], ArrowDown: [0, b] }[e.key]; if (d) { e.preventDefault(); o.x += d[0]; o.y += d[1]; giuTrong(o); viTri(o); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); L = L.filter(x => x !== o); chonMuc(null); dat(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chonMuc(o); } });
      const coLai = z => { const o = chon, c = o.x + o.w / 2, h0 = cao(o), g = o.y + h0 / 2; o.w = Math.max(.02, Math.min(1, o.w * z)); o.x = c - o.w / 2; o.y = g - cao(o) / 2; giuTrong(o); viTri(o); };
      r.addEventListener('click', e => {
        const b = e.target.closest('[data-k]'); if (!b || b.tagName !== 'BUTTON') return; const k = b.dataset.k;
        if (k === 'ky') { if (cky) { datKy(); M('Đã thêm lại chữ ký vừa dùng. Muốn ký nét khác thì bấm Đổi nét ký.'); if (!$(r, '[data-k="doi"]')) b.insertAdjacentHTML('afterend', '<button type="button" class="btn" data-k="doi">Đổi nét ký</button>'); } else moVe($(r, '#ky-p').hidden); }
        else if (k === 'doi') moVe(true); else if (k === 'dong') moVe(false); else if (k === 'xoa') xoaNet();
        else if (k === 'dung') { const c = coNet && catSat(pad); if (!c) return M('Chưa có nét ký nào. Hãy ký vào ô rồi bấm lại.', true); cky = c; moVe(false); datKy(); }
        else if (k === 'chu') { themChu('Nguyễn Văn A', 'Chữ'); const i = $(r, '#ky-t'); if (i) { i.focus({ preventScroll: true }); i.select(); } }
        else if (k === 'ngay') { const d = new Date(); themChu(ngay({ d: d.getDate(), m: d.getMonth() + 1, y: d.getFullYear() }), 'Ngày'); }
        else if (k === 'tich') them(dauTich('#111'), 14 / F.v.width, { nhan: 'Dấu tích' });
        else if (k === 'truoc' && tr) { tr--; veTrang().catch(loiTrang); } else if (k === 'sau' && tr < F.n - 1) { tr++; veTrang().catch(loiTrang); }
        else if (chon) { if (k === 'nho') coLai(1 / 1.15); else if (k === 'lon') coLai(1.15); else if (k === 'moi') { chon.t = chon.t === 'all' ? tr : 'all'; chonMuc(chon); } else if (k === 'bo') { L = L.filter(x => x !== chon); chonMuc(null); dat(); } }
      });
      r.addEventListener('input', e => { const t = e.target; if (t.id === 'ky-t' && chon) { const k = chuAnh(t.value, '#111'), o = chon; o.w = o.w * k.width / o.k.width; o.k = k; o.chu = t.value; const m = $(O, `[data-o="${o.id}"] img`); if (m) m.src = anhCua(k); giuTrong(o); viTri(o); } else if (t.id === 'ky-ch') { st.chim = t.value; luu(); dat(); } else if (t.id === 'ky-tu') { st.tu = t.value; luu(); dat(); } });
      r.addEventListener('change', e => { const t = e.target; if (t.name === 'ky-mau') { st.mau = t.value; if (coNet) { px.globalCompositeOperation = 'source-in'; px.fillStyle = st.mau; px.fillRect(0, 0, pad.width, pad.height); px.globalCompositeOperation = 'source-over'; } } else if (t.id === 'ky-vt') st.so = t.value; else if (t.id === 'ky-dang') st.dang = t.value; else if (t.id === 'ky-bo') st.bo = t.checked; else if (t.id === 'ky-dam') st.dam = t.value; else return; luu(); if (F) dat(); });
      $(r, '#ky-tai').addEventListener('click', async e => {
        const nu = e.currentTarget, X = L.filter(o => o.chu == null || o.chu.trim()); if (!X.length && !st.so && !st.chim.trim()) return M('Chưa có gì để thêm vào file. Hãy đặt chữ ký, số trang hoặc chữ chìm trước.', true); nu.disabled = true; M('Đang tạo file…');
        try {
          const P = root.PDFLib, D = await P.PDFDocument.load(F.b, { updateMetadata: false }), nh = new Map(), lay = async k => { if (!nh.has(k)) nh.set(k, await D.embedPng(await (await blob(k, 'image/png')).arrayBuffer())); return nh.get(k); };
          for (let i = 0; i < F.n; i++) {
            const v = (await F.doc.getPage(i + 1)).getViewport({ scale: 1 }), W0 = v.width, H0 = v.height, Q = [...phu(i, W0, H0), ...X.filter(o => o.t === 'all' || o.t === i).map(o => { const w = o.w * W0; return { k: o.k, x: o.x * W0, y: o.y * H0, w, h: w * o.k.height / o.k.width, mo: 1 }; })]; if (!Q.length) continue; const pg = D.getPage(i);
            for (const q of Q) { const [a, b] = v.convertToPdfPoint(q.x, q.y + q.h); pg.drawImage(await lay(q.k), { x: a, y: b, width: q.w, height: q.h, rotate: P.degrees(v.rotation), opacity: q.mo }); }
            if (i % 20 === 19) { M(`Đang làm trang ${i + 1} trên ${F.n}…`); await nghi(); }
          }
          M(await A.luu(new Blob([await D.save()], { type: 'application/pdf' }), `${sach(F.ten.replace(/\.pdf$/i, '')) || 'tai-lieu'} - ${X.some(o => o.nhan === 'Chữ ký') ? 'đã ký' : 'đã sửa'}.pdf`));
        } catch (er) { M(loiChung(er, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; }
      });
      let w0 = root.innerWidth, hen = 0; const doiCo = () => { if (root.innerWidth === w0 || !F) return; w0 = root.innerWidth; clearTimeout(hen); hen = setTimeout(() => veTrang().catch(loiTrang), 200); }; root.addEventListener('resize', doiCo);
      return () => { root.removeEventListener('resize', doiCo); luot++; if (F) F.doc.destroy(); };
    }

    /* ---------- 7. Nén, cắt ảnh ---------- */
    async function moAnh(f) { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const k = cv(i.naturalWidth, i.naturalHeight); k.getContext('2d').drawImage(i, 0, 0); return k; } finally { URL.revokeObjectURL(u); } } }
    function nen(r) {
      let L = [], so = 0, ban = false, luot = 0, hen = 0; const st = Object.assign({ cat: '0', canh: '1920', dl: '0', kieu: 'jpeg' }, A.store.get('nenanh') || {});
      r.innerHTML = `${oFile('na-f', 'Chọn ảnh', 'JPG, PNG, WebP hoặc ảnh chụp từ điện thoại. Chọn nhiều ảnh một lúc được.', 'image/*')}${baoMat}<p class="msg" id="na-m" role="status" aria-live="polite"></p>
      <div id="na-than" hidden><div class="two">${sel('na-dl', 'Dung lượng mỗi ảnh', [['0', 'Nhẹ, vẫn nét'], ['2048', 'Dưới 2 MB'], ['1024', 'Dưới 1 MB'], ['500', 'Dưới 500 KB'], ['200', 'Dưới 200 KB'], ['100', 'Dưới 100 KB']], st.dl)}${sel('na-canh', 'Cạnh dài nhất', [['0', 'Giữ nguyên'], ['2560', '2560 (để in)'], ['1920', '1920 (slide)'], ['1280', '1280 (Zalo)'], ['800', '800 (nhỏ)']], st.canh)}${sel('na-cat', 'Cắt theo khung', [['0', 'Không cắt'], ['0.75', 'Ảnh thẻ 3×4'], ['0.6667', 'Ảnh thẻ 4×6'], ['1', 'Vuông'], ['1.7778', 'Ngang 16:9']], st.cat)}${sel('na-kieu', 'Kiểu file', [['jpeg', 'JPG, nhẹ nhất'], ['png', 'PNG, giữ nền trong'], ['webp', 'WebP, cho trang web']], st.kieu)}</div>
      <h3>Ảnh đã chọn <span class="dem" id="na-dem"></span></h3><p class="msg" id="na-hd">Kéo ảnh trong khung để chọn phần giữ lại, kéo thanh trượt để phóng to.</p><div class="luoi na" id="na-luoi"></div></div>
      <div class="dock df cd" id="na-d" hidden><p class="msg" id="na-tong"></p><button type="button" class="btn pri" id="na-tai">Tải ảnh</button></div>`;
      const M = bao(r, '#na-m'), luoi = $(r, '#na-luoi'), duoi = () => st.kieu === 'jpeg' ? 'jpg' : st.kieu;
      // Phần ảnh giữ lại, tính theo điểm ảnh gốc.
      function vung(o) { const R = +st.cat, w = o.im.width, h = o.im.height; if (!R) return [0, 0, w, h]; let a = w, b = w / R; if (b > h) { b = h; a = h * R; } a /= o.z; b /= o.z; o.cx = Math.max(a / 2 / w, Math.min(1 - a / 2 / w, o.cx)); o.cy = Math.max(b / 2 / h, Math.min(1 - b / 2 / h, o.cy)); return [o.cx * w - a / 2, o.cy * h - b / 2, a, b]; }
      const veVao = (o, W0, H0) => { const [x, y, w, h] = vung(o); let ng = o.im, a = x, b = y, c = w, d = h; while (c > W0 * 2.2 && d > H0 * 2.2) { const k = cv(c / 2, d / 2), t = k.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(ng, a, b, c, d, 0, 0, k.width, k.height); ng = k; a = b = 0; c = k.width; d = k.height; } const k = cv(W0, H0), t = k.getContext('2d'); if (st.kieu === 'jpeg') { t.fillStyle = '#fff'; t.fillRect(0, 0, k.width, k.height); } t.imageSmoothingQuality = 'high'; t.drawImage(ng, a, b, c, d, 0, 0, k.width, k.height); return k; };
      function xem(o) { const e = $(luoi, `[data-id="${o.id}"] canvas`); if (!e) return; const [, , w, h] = vung(o), t = 440 / Math.max(w, h), k = veVao(o, w * Math.min(1, t), h * Math.min(1, t)); e.width = k.width; e.height = k.height; e.getContext('2d').drawImage(k, 0, 0); }
      async function nenMot(o) {
        const [, , w, h] = vung(o), canh = +st.canh, T = +st.dl * 1024, ty = 'image/' + st.kieu; let z = canh ? Math.min(1, canh / Math.max(w, h)) : 1;
        for (let l = 0; l < 14; l++) { const k = veVao(o, w * z, h * z); let b = await blob(k, ty, .82); if (b.type !== ty) throw { luu: 'Trình duyệt này chưa tạo được ảnh WebP. Hãy chọn JPG.' }; if (T && b.size > T && st.kieu !== 'png') { let a = .3, c = .82, tot = null; for (let i = 0; i < 6; i++) { const q = (a + c) / 2, n = await blob(k, ty, q); if (n.size <= T) { tot = n; a = q; } else c = q; } if (tot) b = tot; else { z *= .8; continue; } } if (T && b.size > T) { z *= Math.max(.5, Math.min(.9, Math.sqrt(T / b.size))); continue; } return { b, w: k.width, h: k.height }; } throw { luu: 'Không nén được xuống mức này. Hãy chọn mức lớn hơn.' };
      }
      const tinCua = o => o.loi ? `<span class="err">${E(o.loi)}</span>` : o.kq ? `<b>${mb(o.co)} → ${mb(o.kq.b.size)}</b><br>${o.kq.w} × ${o.kq.h}${o.kq.b.size >= o.co ? '<br>Ảnh gốc đã nhẹ sẵn' : ''}` : 'Đang nén…';
      function tong() { const X = L.filter(o => o.kq), du = X.length === L.length; $(r, '#na-tai').disabled = !X.length || !du && !L.every(o => o.kq || o.loi); $(r, '#na-tai').innerHTML = `Tải ${L.length > 1 ? 'tất cả' : 'ảnh'} <span class="ext">.${L.length > 1 ? 'zip' : duoi()}</span>`; $(r, '#na-tong').textContent = du && L.length > 1 ? `Tổng ${mb(L.reduce((a, o) => a + o.co, 0))} → ${mb(X.reduce((a, o) => a + o.kq.b.size, 0))}` : ''; }
      async function tinhLai(ds) { const l = ++luot; (ds || L).forEach(o => { o.kq = o.loi = null; }); L.forEach(o => { const e = $(luoi, `[data-id="${o.id}"] .tin`); if (e) e.innerHTML = tinCua(o); }); tong(); for (const o of L) { if (o.kq) continue; await nghi(); if (l !== luot || !r.isConnected) return; try { const k = await nenMot(o); if (l !== luot) return; o.kq = k; } catch (e) { o.loi = e && e.luu || 'Ảnh quá lớn, máy không xử lý nổi. Hãy chọn cạnh dài nhỏ hơn.'; } const e = $(luoi, `[data-id="${o.id}"] .tin`); if (e) e.innerHTML = tinCua(o); tong(); } }
      const hoan = (ds, t) => { clearTimeout(hen); hen = setTimeout(() => tinhLai(ds), t || 350); };
      function ve() { const c = +st.cat; $(r, '#na-than').hidden = $(r, '#na-d').hidden = !L.length; $(r, '#na-hd').hidden = !c; $(r, '#na-dem').textContent = `(${L.length} ảnh)`; luoi.innerHTML = L.map(o => `<div class="th1" data-id="${o.id}"><div class="hinh${c ? ' cat' : ''}"${c ? ' tabindex="0" role="group" aria-label="Khung cắt, dùng phím mũi tên để dịch ảnh"' : ''}><canvas></canvas></div>${c ? `<input type="range" min="1" max="4" step="0.02" value="${o.z}" aria-label="Phóng to ảnh trong khung">` : ''}<small class="tt">${E(o.ten)}</small><small class="tin" aria-live="polite">${tinCua(o)}</small><span class="nh">${nut('q', 'Xoay phải', 'xoay') + nut('x', 'Bỏ ảnh này', 'bo')}</span></div>`).join(''); L.forEach(xem); tong(); }
      ganFile(r, async fs => { if (ban) return; ban = true; const loi = []; let i = 0; for (const f of fs) { M(`Đang mở ảnh ${++i} trên ${fs.length}…`); try { let b = await moAnh(f); const t = Math.min(1, 4096 / Math.max(b.width, b.height), Math.sqrt(15e6 / (b.width * b.height))); if (t < 1) { const k = cv(b.width * t, b.height * t), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, k.width, k.height); if (b.close) b.close(); b = k; } L.push({ id: ++so, im: b, ten: f.name, co: f.size, cx: .5, cy: .5, z: 1 }); } catch (e) { loi.push(/\.hei[cf]$/i.test(f.name) ? `“${f.name}” là ảnh HEIC, trình duyệt này không đọc được. Trên iPhone hãy chọn ảnh thẳng từ thư viện, hoặc đổi sang JPG.` : `Không đọc được “${f.name}”.`); } await nghi(); } ban = false; if (!r.isConnected) return; M(loi.join(' '), !!loi.length); ve(); tinhLai(L.filter(o => !o.kq)); });
      r.addEventListener('change', e => { const k = { 'na-dl': 'dl', 'na-canh': 'canh', 'na-cat': 'cat', 'na-kieu': 'kieu' }[e.target.id]; if (!k) return; st[k] = e.target.value; A.store.set('nenanh', st); if (k === 'cat') ve(); else if (k === 'kieu') L.forEach(xem); hoan(null, 30); });
      const cua = e => { const c = e.target.closest('[data-id]'); return c && L.find(o => o.id === +c.dataset.id); };
      luoi.addEventListener('input', e => { const o = cua(e); if (!o || e.target.type !== 'range') return; o.z = +e.target.value; xem(o); hoan([o]); });
      luoi.addEventListener('click', e => { const b = e.target.closest('[data-v]'), o = b && cua(e); if (!o) return; if (b.dataset.v === 'bo') { L = L.filter(x => x !== o); if (!L.length) { luot++; M(''); } ve(); } else { const k = cv(o.im.height, o.im.width), x = k.getContext('2d'); x.translate(k.width / 2, k.height / 2); x.rotate(Math.PI / 2); x.drawImage(o.im, -o.im.width / 2, -o.im.height / 2); o.im = k; [o.cx, o.cy] = [1 - o.cy, o.cx]; xem(o); hoan([o], 30); } });
      let keo = null; const dich = (o, dx, dy) => { const [, , a, b] = vung(o); o.cx -= dx * a / o.im.width; o.cy -= dy * b / o.im.height; xem(o); };
      luoi.addEventListener('pointerdown', e => { const h = e.target.closest('.hinh.cat'); if (!h) return; e.preventDefault(); h.focus({ preventScroll: true }); try { h.setPointerCapture(e.pointerId); } catch (x) { } keo = { o: cua(e), x: e.clientX, y: e.clientY, b: $(h, 'canvas').getBoundingClientRect() }; });
      luoi.addEventListener('pointermove', e => { if (!keo) return; dich(keo.o, (e.clientX - keo.x) / keo.b.width, (e.clientY - keo.y) / keo.b.height); keo.x = e.clientX; keo.y = e.clientY; });
      ['pointerup', 'pointercancel'].forEach(t => luoi.addEventListener(t, () => { if (keo) hoan([keo.o], 60); keo = null; }));
      luoi.addEventListener('keydown', e => { if (!e.target.classList.contains('cat')) return; const d = { ArrowLeft: [.03, 0], ArrowRight: [-.03, 0], ArrowUp: [0, .03], ArrowDown: [0, -.03] }[e.key]; if (!d) return; e.preventDefault(); const o = cua(e); dich(o, ...d); hoan([o]); });
      $(r, '#na-tai').addEventListener('click', async e => {
        const nu = e.currentTarget, X = L.filter(o => o.kq), ten = o => `${sach(o.ten.replace(/\.[^.]+$/, '')) || 'anh'} - ${+st.cat ? 'đã cắt' : 'đã nén'}.${duoi()}`; if (!X.length) return; nu.disabled = true;
        try { if (X.length === 1) M(await A.luu(X[0].kq.b, ten(X[0]))); else { M('Đang gom file…'); await A.loadLib('JSZip'); const z = new root.JSZip(), co = {}; X.forEach(o => { let n = ten(o); if (co[n]) n = n.replace(/(\.\w+)$/, ` (${++co[n]})$1`); else co[n] = 1; z.file(n, o.kq.b); }); M(await A.luu(await z.generateAsync({ type: 'blob', mimeType: 'application/zip' }), `${X.length} ảnh ${+st.cat ? 'đã cắt' : 'đã nén'}.zip`)); } } catch (er) { M(loiChung(er, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; }
      });
      return () => { luot++; clearTimeout(hen); };
    }

    /* ---------- 8. Sửa phông, làm sạch chữ ---------- */
    const docXml = s => new DOMParser().parseFromString(s, 'application/xml');
    async function moDocx(f) { if (/\.doc$/i.test(f.name)) throw { luu: `“${f.name}” là kiểu Word cũ .doc. Hãy mở bằng Word, chọn File, Save As, kiểu .docx rồi chọn lại.` }; if (!/\.docx$/i.test(f.name)) throw { luu: `“${f.name}” không phải file Word .docx.` }; await A.loadLib('JSZip'); let z; try { z = await root.JSZip.loadAsync(await f.arrayBuffer()); } catch (e) { } if (!z || !z.file('word/document.xml')) throw { luu: `Không đọc được “${f.name}”. File có thể bị hỏng hoặc có đặt mật khẩu.` }; return z; }
    function chua(r) {
      let che = 'chu', lui = [], kq = null; const st = A.store.get('chuachu') || {};
      const N = [['trang', 'Bỏ khoảng trắng thừa'], ['noi', 'Nối dòng bị ngắt'], ['cau', 'Viết hoa đầu câu'], ['hoa', 'CHỮ HOA'], ['thuong', 'chữ thường'], ['tu', 'Viết Hoa Đầu Từ'], ['dau', 'Bỏ dấu tiếng Việt'], ['trung', 'Bỏ dòng trùng'], ['ten', 'Xếp theo tên A đến Z']];
      r.innerHTML = `${chonK('cc-che', 'Kiểu làm', [['chu', 'Dán đoạn chữ'], ['word', 'Cả file Word']], 'chu')}
      <div data-n="chu" class="cot"><label for="cc-v">Dán chữ cần sửa vào đây<textarea id="cc-v" class="lg" placeholder="Ví dụ: đoạn chép từ PDF bị ngắt dòng, chữ .VnTime bị vỡ">${E(st.v || '')}</textarea></label><div class="kyc" id="cc-ma" hidden></div><p class="msg" id="cc-dem"></p>
      <div class="kyb">${N.map(x => `<button type="button" class="btn sm" data-s="${x[0]}">${x[1]}</button>`).join('')}</div><details class="nhomo"><summary><b>Tự chọn bảng mã cũ</b><small>Khi trang không tự nhận ra</small></summary><div class="kyb trong"><button type="button" class="btn sm" data-s="tcvn3">Từ TCVN3, phông .VnTime</button><button type="button" class="btn sm" data-s="vni">Từ VNI, phông VNI-Times</button></div></details>
      <p class="msg" id="cc-m" role="status" aria-live="polite"></p><div class="dock df"><button type="button" class="btn pri" data-s="chep">Chép kết quả</button><button type="button" class="btn" data-s="lui" disabled>Quay lại</button></div></div>
      <div data-n="word" class="cot" hidden>${oFile('cc-f', 'Chọn file Word cũ', 'File .docx dùng phông .VnTime, .VnArial, VNI-Times mở ra bị vỡ chữ.', '.docx,.doc').replace(' multiple', '')}${baoMat}<p class="msg" id="cc-wm" role="status" aria-live="polite"></p><div id="cc-w"></div><p class="note"><b>Chỉ đổi chữ và phông</b>Bảng, ảnh, căn lề, in đậm giữ nguyên. Chữ đổi sang Unicode, phông đổi sang Times New Roman hoặc Arial. Hãy đọc lại một lượt trước khi dùng, nhất là công thức và ký hiệu đặc biệt.</p></div>`;
      const V = $(r, '#cc-v'), M = bao(r, '#cc-m'), MW = bao(r, '#cc-wm'), so = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      function dem() { const d = demChu(V.value), m = V.value.length < 200000 ? doanMa(V.value) : ''; $(r, '#cc-dem').textContent = V.value.trim() ? `${so(d.tu)} từ, ${so(d.kt)} ký tự (${so(d.ktk)} không tính khoảng trắng), ${so(d.dong)} dòng` : ''; const h = $(r, '#cc-ma'); h.hidden = !m; h.innerHTML = m ? `<b>Đoạn này gõ bằng bảng mã cũ ${m === 'vni' ? 'VNI' : 'TCVN3'}</b><p class="xt">${E((m === 'vni' ? tuVNI : tuT3)(V.value).trim().slice(0, 160))}</p><button type="button" class="btn sm pri" data-s="${m}">Chuyển sang Unicode</button>` : ''; $(r, '[data-s="lui"]').disabled = !lui.length; }
      const luu = () => A.store.set('chuachu', V.value.length < 50000 ? { v: V.value } : {});
      let hen = 0; V.addEventListener('input', () => { M(''); clearTimeout(hen); hen = setTimeout(() => { dem(); luu(); }, 200); });
      r.addEventListener('change', e => { if (e.target.name !== 'cc-che') return; che = e.target.value; $$(r, '[data-n]').forEach(x => { x.hidden = x.dataset.n !== che; }); });
      r.addEventListener('click', async e => {
        const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s;
        if (k === 'taiw') { b.disabled = true; try { MW(await A.luu(kq.b, kq.ten)); } catch (x) { MW(loiChung(x, 'Chưa tạo được file.'), true); } b.disabled = false; return; }
        if (k === 'lui') { if (lui.length) V.value = lui.pop(); M('Đã quay lại bước trước.'); dem(); luu(); return; } if (!V.value.trim()) return M('Hãy dán chữ vào ô trước.', true); if (k === 'chep') return A.copyText(V.value, 'Đã chép kết quả.');
        const cu = V.value, moi = k === 'tcvn3' ? tuT3(cu) : k === 'vni' ? tuVNI(cu) : SACH[k](k === 'trang' ? cu.normalize('NFC') : cu); if (moi === cu) return M('Không có gì cần đổi.'); lui.push(cu); if (lui.length > 30) lui.shift(); V.value = moi; M(k === 'tcvn3' || k === 'vni' ? 'Đã chuyển sang Unicode. Hãy đọc lại một lượt.' : `Đã làm: ${b.textContent}.`); dem(); luu();
      });
      ganFile(r, async fs => {
        const f = fs[0]; kq = null; $(r, '#cc-w').innerHTML = ''; MW('Đang đọc file…');
        try {
          const z = await moDocx(f), P = Object.keys(z.files).filter(n => /^word\/(document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml$/.test(n)), sx = z.file('word/styles.xml'), sd = sx && docXml(await sx.async('string')), K = phongKieu(sd), q = { phong: {}, doan: 0, vd: [] }, xs = new XMLSerializer(), dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', ghi = (n, d) => z.file(n, dau + xs.serializeToString(d).replace(/^<\?xml[^>]*\?>\s*/, ''));
          for (const n of P) { const d = docXml(await z.file(n).async('string')); if (d.getElementsByTagName('parsererror').length) throw { luu: `Không đọc được “${f.name}”. File có thể bị hỏng.` }; suaXml(d, K, q); thayPhong(d); ghi(n, d); await nghi(); }
          if (sd && thayPhong(sd)) ghi('word/styles.xml', sd); for (const n of ['word/numbering.xml']) if (z.file(n)) { const d = docXml(await z.file(n).async('string')); if (thayPhong(d)) ghi(n, d); }
          const ph = Object.keys(q.phong); if (!r.isConnected) return; if (!ph.length && !q.vo) return MW(`“${f.name}” không có phông cũ .Vn hay VNI, chữ cũng không bị vỡ. Không cần sửa.`);
          kq = { b: await z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), ten: `${sach(f.name.replace(/\.docx$/i, ''))} - Unicode.docx` };
          MW(''); $(r, '#cc-w').innerHTML = `<div class="kyc"><b>Đã đổi ${so(q.doan)} đoạn sang Unicode</b>${ph.length ? `<p class="msg">Phông cũ có trong file: ${ph.map(E).join(', ')}.</p>` : ''}${q.vo ? '<p class="msg">Có đoạn đã đổi phông từ trước nhưng chữ còn vỡ, cũng đã sửa theo.</p>' : ''}${q.vd.map(v => `<p class="xt">${E(v)}</p>`).join('')}<button type="button" class="btn pri" data-s="taiw">Tải file <span class="ext">.docx</span></button></div>`;
        } catch (e) { MW(loiChung(e, `Không đọc được “${f.name}”.`), true); }
      });
      dem(); return () => clearTimeout(hen);
    }

    /* ---------- 9. So sánh hai văn bản ---------- */
    async function chuTuFile(f) {
      if (/\.txt$/i.test(f.name) || f.type === 'text/plain') { const b = await f.arrayBuffer(), u = new Uint8Array(b); return new TextDecoder(u[0] === 255 && u[1] === 254 ? 'utf-16le' : 'utf-8').decode(b); }
      const z = await moDocx(f), d = docXml(await z.file('word/document.xml').async('string')), L = [];
      const gom = n => { let s = ''; for (const c of n.childNodes) { if (c.namespaceURI !== W) { if (c.localName !== 'Fallback') s += gom(c); continue; } if (c.localName === 't') s += c.textContent; else if (c.localName === 'tab') s += c.parentNode.localName === 'r' ? ' ' : ''; else if (c.localName === 'br' || c.localName === 'cr') s += ' '; else if (c.localName === 'noBreakHyphen') s += '-'; else if (!/^(del|moveFrom|p|pPr|rPr|instrText)$/.test(c.localName)) s += gom(c); } return s; };
      for (const p of d.getElementsByTagNameNS(W, 'p')) L.push(gom(p)); return L.join('\n');
    }
    function ss(r) {
      let K = null, gon = true; const st = Object.assign({ hoa: false }, A.store.get('sosanh') || {});
      const o = (k, n, vd) => `<div class="cot"><label for="ss-${k}">${n}<textarea id="ss-${k}" class="lg" placeholder="${vd}"></textarea></label><label class="btn sm kyf">Mở file Word, .txt<input type="file" data-f="${k}" accept=".docx,.doc,.txt"></label></div>`;
      r.innerHTML = `<div class="ssh">${o('a', 'Bản cũ', 'Dán bản cũ hoặc mở file')}${o('b', 'Bản mới', 'Dán bản mới hoặc mở file')}</div>${baoMat}<div class="chk"><label><input type="checkbox" id="ss-hoa"${st.hoa ? ' checked' : ''}> Bỏ qua khác nhau chữ hoa, chữ thường</label></div><div class="kyb"><button type="button" class="btn pri" id="ss-so">So sánh</button><button type="button" class="btn" id="ss-xoa">Xóa cả hai</button></div><p class="msg" id="ss-m" role="status" aria-live="polite"></p><div id="ss-x" hidden></div><div class="dock df" id="ss-d" hidden><button type="button" class="btn pri" id="ss-tai">Tải bản đánh dấu <span class="ext">.docx</span></button></div>`;
      const M = bao(r, '#ss-m'), a = $(r, '#ss-a'), b = $(r, '#ss-b'), X = $(r, '#ss-x');
      const an = () => { K = null; X.hidden = $(r, '#ss-d').hidden = true; };
      function ve() {
        const d = x => x.t === 2 ? x.w.map(([t, s]) => t < 0 ? `<del>${E(s)}</del>` : t > 0 ? `<ins>${E(s)}</ins>` : E(s)).join('') : x.t < 0 ? `<del>${E(x.s)}</del>` : x.t > 0 ? `<ins>${E(x.s)}</ins>` : E(x.s); let h = '', bo = 0; const xa = () => { if (bo) h += `<p class="ssg">${bo} đoạn giống nhau</p>`; bo = 0; };
        K.L.forEach(x => { if (gon && !x.t) { bo++; return; } xa(); h += `<p class="ss${x.t}">${d(x)}</p>`; }); xa();
        X.innerHTML = `<div class="kql"><span>So với bản cũ</span><b>${[K.sua && `${K.sua} đoạn sửa`, K.them && `${K.them} đoạn thêm`, K.bo && `${K.bo} đoạn bỏ`].filter(Boolean).join(', ')}</b><small>Bản cũ ${K.a} đoạn, bản mới ${K.b} đoạn.</small></div><div class="ssc"><p class="msg"><ins>Chữ thêm</ins> <del>Chữ bỏ</del></p><button type="button" class="btn sm" id="ss-gon">${gon ? 'Xem cả văn bản' : 'Chỉ xem chỗ khác'}</button></div><div class="ssv">${h}</div>`; X.hidden = $(r, '#ss-d').hidden = false;
      }
      r.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') { M(''); an(); } });
      r.addEventListener('change', async e => { const t = e.target; if (t.id === 'ss-hoa') { st.hoa = t.checked; A.store.set('sosanh', st); if (K) $(r, '#ss-so').click(); return; } if (!t.dataset.f) return; const f = t.files[0]; t.value = ''; if (!f) return; M('Đang đọc file…'); try { const s = await chuTuFile(f); if (!s.trim()) throw { luu: `“${f.name}” không có chữ nào.` }; (t.dataset.f === 'a' ? a : b).value = s.replace(/\n{3,}/g, '\n\n').trim(); an(); M(`Đã mở “${f.name}”.`); } catch (x) { M(loiChung(x, `Không đọc được “${f.name}”.`), true); } });
      $(r, '#ss-xoa').addEventListener('click', () => { a.value = b.value = ''; an(); M(''); a.focus(); });
      $(r, '#ss-so').addEventListener('click', async () => { if (!a.value.trim() || !b.value.trim()) { an(); return M(`Hãy dán hoặc mở file cho ô ${a.value.trim() ? 'Bản mới' : 'Bản cũ'}.`, true); } M('Đang so sánh…'); await nghi(); K = soSanh(a.value, b.value, { hoa: st.hoa }); if (!K.sua && !K.them && !K.bo) { an(); return M('Hai bản giống hệt nhau về chữ.'); } M(''); ve(); X.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
      r.addEventListener('click', e => { if (e.target.id === 'ss-gon') { gon = !gon; ve(); $(r, '#ss-gon').focus({ preventScroll: true }); } });
      $(r, '#ss-tai').addEventListener('click', async e => {
        const nu = e.currentTarget; nu.disabled = true; M('Đang tạo file…');
        try { await A.loadLib('docx'); const D = root.docx, F = 'Times New Roman', R = (s, t) => new D.TextRun(Object.assign({ text: s, font: F, size: 26 }, t < 0 ? { strike: true, color: 'B3261E' } : t > 0 ? { color: '0B5D1E', underline: { type: 'single' }, bold: true } : {})), P = (c, o) => new D.Paragraph(Object.assign({ children: c, spacing: { after: 120, line: 300 } }, o)); const doc = new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } }, children: [P([new D.TextRun({ text: 'BẢN SO SÁNH', bold: true, font: F, size: 28 })], { alignment: 'center' }), P([R(`${K.sua} đoạn sửa, ${K.them} đoạn thêm, ${K.bo} đoạn bỏ. `, 0), R('Chữ thêm', 1), R('  ', 0), R('Chữ bỏ', -1)]), ...K.L.map(x => P(x.t === 2 ? x.w.map(([t, s]) => R(s, t)) : [R(x.s, x.t)], { alignment: 'both' }))] }] }); M(await A.luu(await D.Packer.toBlob(doc), 'Bản so sánh.docx')); }
        catch (x) { M(loiChung(x, 'Chưa tạo được file. Hãy thử lại.'), true); } finally { nu.disabled = false; }
      });
    }

    /* ---------- 10. Lịch âm dương ---------- */
    function lich(r) {
      const n0 = new Date(), nay = { d: n0.getDate(), m: n0.getMonth() + 1, y: n0.getFullYear() }, jn = jd(nay.d, nay.m, nay.y); let m = nay.m, y = nay.y, jc = jn; const am0 = sangAm(nay.d, nay.m, nay.y);
      const st = Object.assign({ gd: '10', gm: '3', gt: '', gn: '3' }, A.store.get('lichnhac') || {}), nam = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i]), day = n => nam(1, n);
      const chuAm = (a, ng) => `${ng ? 'ngày ' : ''}${a.d <= 10 ? 'mùng ' : ''}${a.d} tháng ${tenThang(a.m)}${a.nhuan ? ' nhuận' : ''} năm ${canChiNam(a.y)}`, hoaDau = s => s[0].toUpperCase() + s.slice(1);
      // Ngày lễ theo dương lịch và âm lịch, dùng để ghi chú trên lịch tháng.
      const LE = { '1/1': 'Tết Dương lịch', '27/2': 'Ngày Thầy thuốc Việt Nam', '8/3': 'Quốc tế Phụ nữ', '26/3': 'Thành lập Đoàn', '30/4': 'Ngày Chiến thắng', '1/5': 'Quốc tế Lao động', '19/5': 'Ngày sinh Chủ tịch Hồ Chí Minh', '1/6': 'Quốc tế Thiếu nhi', '27/7': 'Ngày Thương binh, Liệt sĩ', '19/8': 'Cách mạng tháng Tám', '2/9': 'Quốc khánh', '20/10': 'Ngày Phụ nữ Việt Nam', '20/11': 'Ngày Nhà giáo Việt Nam', '24/11': 'Ngày Văn hóa Việt Nam', '22/12': 'Thành lập Quân đội nhân dân' }, LA = { '1/1': 'Mùng 1 Tết', '2/1': 'Mùng 2 Tết', '3/1': 'Mùng 3 Tết', '15/1': 'Rằm tháng Giêng', '10/3': 'Giỗ Tổ Hùng Vương', '15/4': 'Lễ Phật đản', '5/5': 'Tết Đoan ngọ', '15/7': 'Lễ Vu lan', '15/8': 'Tết Trung thu', '23/12': 'Tiễn ông Táo' };
      const leCua = j => { const s = tuJd(j), a = sangAm(s.d, s.m, s.y), t = tuJd(j + 1), b = sangAm(t.d, t.m, t.y), k = NGHI.find(x => j >= x.a && j <= x.b), L = [LE[s.d + '/' + s.m], !a.nhuan && LA[a.d + '/' + a.m], b.d === 1 && b.m === 1 && 'Giao thừa'].filter(Boolean); if (s.y < 2026) { const i = L.indexOf('Ngày Văn hóa Việt Nam'); if (i >= 0) L.splice(i, 1); } return { L, nghi: k, do: !!k || [LE['1/1'], LE['30/4'], LE['1/5'], LE['2/9'], LA['1/1'], LA['2/1'], LA['3/1'], LA['10/3']].some(x => L.includes(x)) }; };
      r.innerHTML = `<div class="kql"><span>Hôm nay, ${thu(jn)} ${ngay(nay)}</span><b>${hoaDau(chuAm(am0))}</b><small>Ngày ${canChiNgay(jn)}, tháng ${canChiThang(am0.m, am0.y)}</small></div>
      ${chonK('li-t', 'Phần xem', [['thang', 'Lịch tháng'], ['doi', 'Đổi ngày'], ['nhac', 'Ngày giỗ, ngày âm'], ['le', 'Nghỉ lễ 2027']], 'thang')}
      <div data-n="thang" class="cot"><div class="lih"><button type="button" class="ib" data-l="-1" aria-label="Tháng trước"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>${sel('li-m', '<span class="an">Tháng</span>', nam(1, 12).map(x => [x[0], 'Tháng ' + x[0]]), m)}${sel('li-y', '<span class="an">Năm</span>', nam(1950, 2100), y)}<button type="button" class="ib" data-l="1" aria-label="Tháng sau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><button type="button" class="btn sm" data-l="0" id="li-n">Về hôm nay</button></div><div id="li-g"></div><div id="li-c" class="kyc" aria-live="polite"></div></div>
      <div data-n="doi" class="cot" hidden>${chonK('li-ch', 'Chiều đổi', [['da', 'Dương sang âm'], ['ad', 'Âm sang dương']], 'da')}<div class="ba">${sel('do-d', 'Ngày', day(31), nay.d)}${sel('do-m', 'Tháng', day(12), nay.m)}<label for="do-y">Năm<input id="do-y" type="number" inputmode="numeric" min="1900" max="2100" value="${nay.y}"></label></div><div class="chk" id="do-nw" hidden><label><input type="checkbox" id="do-n"> <span id="do-nc"></span></label></div><div id="do-x" aria-live="polite"></div></div>
      <div data-n="nhac" class="cot" hidden><p class="msg">Ghi ngày âm, xem ngày dương của 10 năm tới rồi thêm vào lịch điện thoại.</p><div class="ba">${sel('gi-d', 'Ngày âm', day(30), st.gd)}${sel('gi-m', 'Tháng âm', nam(1, 12).map(x => [x[0], x[0] === 1 ? 'Giêng' : x[0] === 12 ? 'Chạp' : x[0]]), st.gm)}${sel('gi-n', 'Nhắc trước', [['0', 'Đúng ngày'], ['1', '1 ngày'], ['3', '3 ngày'], ['7', '7 ngày']], st.gn)}</div><label for="gi-t">Tên ngày<input id="gi-t" type="text" maxlength="60" value="${E(st.gt)}" placeholder="Ví dụ: Giỗ ông nội" autocomplete="off"></label><div id="gi-x"></div><div class="kyb"><button type="button" class="btn pri" id="gi-tai">Tải vào lịch <span class="ext">.ics</span></button></div><p class="msg" id="gi-msg" role="status" aria-live="polite"></p><p class="note"><b>Cách thêm vào điện thoại</b>Mở file .ics vừa tải: iPhone, Mac và Outlook thường sẽ hỏi thêm vào lịch. Với Google Lịch, vào trang web trên máy tính, chọn Cài đặt, Nhập và xuất, rồi chọn file. Tháng thiếu không có ngày 30 thì lấy ngày 29. Năm nhuận lấy tháng chính.</p></div>
      <div data-n="le" class="cot" hidden><table class="blg le"><thead><tr><th>Dịp nghỉ</th><th>Thời gian</th></tr></thead><tbody>${NGHI.map(x => `<tr${x.b < jn ? ' class="phu"' : ''}><td><b>${x.ten}</b>${x.ghi ? `<small>${x.ghi}</small>` : ''}</td><td>${x.a === x.b ? `${thu(x.a)} ${x.tu[0]}/${x.tu[1]}` : `${thu(x.a)} ${x.tu[0]}/${x.tu[1]}<br>đến ${thu(x.b)} ${x.den[0]}/${x.den[1]}`}<small>${x.b - x.a + 1} ngày</small></td></tr>`).join('')}</tbody></table><div class="kyb"><button type="button" class="btn pri" id="le-tai">Tải vào lịch <span class="ext">.ics</span></button></div><p class="msg" id="le-msg" role="status" aria-live="polite"></p><p class="note"><b>Căn cứ, đối chiếu ngày 28/12/2026</b>Lịch cho cán bộ, công chức, viên chức nghỉ thứ Bảy, Chủ nhật. Tết Nguyên đán và Quốc khánh theo Thông báo 11483/TB-BNV ngày 09/10/2026. Hai ngày nghỉ mới 27/7 và 24/11 theo Luật số 52/2026/QH16, hiệu lực từ 01/03/2027. Doanh nghiệp có thể chọn lịch Tết khác, trường học theo kế hoạch năm học của trường.</p></div>`;
      function thang() {
        const d1 = jd(1, m, y), n = jd(1, m % 12 + 1, m === 12 ? y + 1 : y) - d1, lech = d1 % 7, o = []; $(r, '#li-m').value = m; $(r, '#li-y').value = y; $(r, '#li-n').hidden = y === nay.y && m === nay.m; const D = [];
        for (let i = 0; i < Math.ceil((lech + n) / 7) * 7; i++) { const j = d1 - lech + i, s = tuJd(j); if (s.m !== m) { o.push('<td></td>'); continue; } const a = sangAm(s.d, s.m, s.y), l = leCua(j); if (l.L.length || l.nghi) D.push([s.d, l.L[0] || (l.nghi ? 'Nghỉ ' + l.nghi.ten : ''), l.do]); o.push(`<td><button type="button" data-j="${j}" class="${j === jn ? 'nay ' : ''}${l.do || i % 7 === 6 ? 'do ' : ''}${j === jc ? 'on' : ''}"${j === jc ? ' aria-current="date"' : ''} aria-label="${thu(j)} ${s.d}/${s.m}, âm lịch ${a.d}/${a.m}${l.L.length ? ', ' + l.L.join(', ') : ''}"><b>${s.d}</b><span${a.d === 1 || a.d === 15 ? ' class="ram"' : ''}>${a.d === 1 || s.d === 1 ? a.d + '/' + a.m + (a.nhuan ? 'n' : '') : a.d}</span>${l.L.length ? '<i></i>' : ''}</button></td>`); }
        $(r, '#li-g').innerHTML = `<table class="lig"><caption class="an">Tháng ${m} năm ${y}</caption><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${o.reduce((h, c, i) => h + (i % 7 ? '' : '<tr>') + c + (i % 7 === 6 ? '</tr>' : ''), '')}</tbody></table>${D.length ? `<ul class="lil">${D.reduce((L, x) => { const c = L[L.length - 1]; if (c && c[1] === x[1] && c[3] === x[0] - 1) c[3] = x[0]; else L.push([x[0], x[1], x[2], x[0]]); return L; }, []).map(x => `<li><b>${x[0] === x[3] ? x[0] : x[0] + ' đến ' + x[3]}/${m}</b> ${E(x[1])}</li>`).join('')}</ul>` : ''}`; chiTiet();
      }
      function chiTiet() { const s = tuJd(jc), a = sangAm(s.d, s.m, s.y), l = leCua(jc), c = jc - jn; $(r, '#li-c').innerHTML = `<b>${thu(jc)}, ${ngay(s)}</b><p>${hoaDau(chuAm(a))}. Ngày ${canChiNgay(jc)}, tháng ${canChiThang(a.m, a.y)}.</p>${l.L.length ? `<p>${E(l.L.join(', '))}</p>` : ''}${l.nghi ? `<p>Nằm trong kỳ nghỉ ${E(l.nghi.ten)}.</p>` : ''}<p class="msg">${!c ? 'Hôm nay' : c > 0 ? `Còn ${c} ngày nữa` : `Đã qua ${-c} ngày`}</p>`; }
      r.addEventListener('click', e => { const b = e.target.closest('[data-l],[data-j]'); if (!b) return; if (b.dataset.j) { jc = +b.dataset.j; $$(r, '.lig .on').forEach(x => { x.classList.remove('on'); x.removeAttribute('aria-current'); }); b.classList.add('on'); b.setAttribute('aria-current', 'date'); return chiTiet(); } const v = +b.dataset.l; if (!v) { m = nay.m; y = nay.y; jc = jn; } else { let q = y * 12 + m - 1 + v; if (q < 1950 * 12 || q > 2100 * 12 + 11) return; y = Math.floor(q / 12); m = q % 12 + 1; } thang(); });
      let chieu = 'da';
      function doi() {
        const d = +$(r, '#do-d').value, t = +$(r, '#do-m').value, n = +$(r, '#do-y').value, X = $(r, '#do-x'), nw = $(r, '#do-nw'), sai = x => { X.innerHTML = `<p class="msg err">${x}</p>`; }; nw.hidden = true; if (!(n >= 1900 && n <= 2100 && n % 1 === 0)) return sai('Ghi năm từ 1900 đến 2100.');
        const cu = n < 1976 ? '<p class="msg">Trước năm 1976 hai miền từng dùng lịch khác nhau, nên một số ngày có thể lệch với lịch in thời đó.</p>' : '';
        if (chieu === 'da') { const j = jd(d, t, n), s = tuJd(j); if (s.d !== d) return sai(`Tháng ${t} năm ${n} không có ngày ${d}.`); const a = sangAm(d, t, n); if (!a) return sai('Ngày này nằm ngoài phạm vi lịch.'); X.innerHTML = `<div class="kql"><span>${thu(j)} ${ngay(s)} là</span><b>${hoaDau(chuAm(a))}</b><small>Ngày ${canChiNgay(j)}, tháng ${canChiThang(a.m, a.y)}, năm ${canChiNam(a.y)}</small></div>${cu}`; }
        else { const nh = thangNhuan(n) === t; nw.hidden = !nh; if (nh) $(r, '#do-nc').textContent = `Lấy tháng ${t} nhuận của năm ${canChiNam(n)}`; const lay = nh && $(r, '#do-n').checked, s = sangDuong(d, t, n, lay); if (!s) { const T = timThang(t, n, lay); return sai(T ? `Tháng ${tenThang(t)} năm ${canChiNam(n)} chỉ có ${T.dai} ngày.` : 'Ngày này nằm ngoài phạm vi lịch.'); } const j = jd(s.d, s.m, s.y); X.innerHTML = `<div class="kql"><span>${hoaDau(chuAm({ d, m: t, y: n, nhuan: lay }))} là</span><b>${thu(j)}, ${ngay(s)}</b><small>Ngày ${canChiNgay(j)}</small></div>${cu}`; }
      }
      const G = () => { const d = +st.gd, t = +st.gm, L = []; for (let q = am0.y; L.length < 10 && q <= 2100; q++) { const s = giap(d, t, q); if (jd(s.d, s.m, s.y) >= jn) L.push(s); } return L; };
      const ve = () => { $(r, '#gi-x').innerHTML = `<table class="blg"><tbody>${G().map(s => { const j = jd(s.d, s.m, s.y); return `<tr><td>Năm ${canChiNam(s.namAm)}${s.lui ? ' (lấy ngày 29)' : ''}</td><td>${thu(j)} ${ngay(s)}</td></tr>`; }).join('')}</tbody></table>`; };
      r.addEventListener('input', e => { const t = e.target; if (/^do-/.test(t.id)) doi(); else if (t.id === 'gi-t') { st.gt = t.value; A.store.set('lichnhac', st); } });
      r.addEventListener('change', e => { const t = e.target; if (t.name === 'li-t') $$(r, '[data-n]').forEach(x => { x.hidden = x.dataset.n !== t.value; }); else if (t.name === 'li-ch') { chieu = t.value; doi(); } else if (t.id === 'li-m' || t.id === 'li-y') { m = +$(r, '#li-m').value; y = +$(r, '#li-y').value; thang(); } else if (/^gi-[dmn]$/.test(t.id)) { st['g' + t.id[3]] = t.value; A.store.set('lichnhac', st); ve(); } });
      const luuLich = async (nu, L, nhac, ten, mm) => { nu.disabled = true; try { mm(await A.luu(new Blob([ics(L, nhac)], { type: 'text/calendar;charset=utf-8' }), ten)); } catch (x) { mm(loiChung(x, 'Chưa tạo được file.'), true); } nu.disabled = false; };
      $(r, '#gi-tai').addEventListener('click', e => { const t = st.gt.trim() || `Ngày ${st.gd} tháng ${tenThang(+st.gm)} âm lịch`; luuLich(e.currentTarget, G().map(s => ({ ten: t, d: s.d, m: s.m, y: s.y, ghi: `${s.am} tháng ${tenThang(+st.gm)} năm ${canChiNam(s.namAm)}` })), +st.gn, `${sach(t)}.ics`, bao(r, '#gi-msg')); });
      $(r, '#le-tai').addEventListener('click', e => luuLich(e.currentTarget, NGHI.flatMap(x => Array.from({ length: x.b - x.a + 1 }, (_, i) => Object.assign({ ten: 'Nghỉ ' + x.ten }, tuJd(x.a + i)))), -1, 'Lịch nghỉ lễ 2027.ics', bao(r, '#le-msg')));
      thang(); doi(); ve();
    }

    return { 'ky-pdf': ky, 'nen-anh': nen, 'sua-chu': chua, 'so-sanh': ss, lich };
  }
})(typeof window !== 'undefined' ? window : globalThis);
