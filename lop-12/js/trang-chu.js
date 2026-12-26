(()=>{'use strict';const $=s=>document.querySelector(s),ec=So.ec;
const ma=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const tach=s=>s.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
MUC.forEach(m=>{const a=m.nhan+' '+m.ten;m.d=[tach(a),tach(m.phu)];m.k=[ma(a).split(' '),ma(m.phu).split(' ')]});const ten={};DS.forEach(d=>Object.assign(ten[d.k]={},d.ten));
const hr=(f,k)=>f+'#'+(k.startsWith('de-')?k:'buoi-'+k),dmy=s=>{const a=String(s||'').split('/').map(Number);return a.length===3?a[2]*1e4+a[1]*100+a[0]:0};
function ve(){So.oChon($('#hs'));const R=[];
 So.MON.forEach(m=>{const d=DS.find(x=>x.k===m.k),v=So.dl(m.ls),x=new Set(v.xong),L=So.get(m.ls+'-xep','kip')==='tt'?d.tt:d.kip,n=L.filter(k=>x.has(k)).length,s=L.find(k=>!x.has(k)),a=$(`.${m.k} .nx`);
  a.href=s?hr(m.f,s):m.f;a.innerHTML=s?`<small>${n?'Dạy tiếp':'Bắt đầu'}</small>${ec(d.ten[s])}`:'<small>Đã dạy hết lộ trình</small>Mở lại lộ trình';$(`.${m.k} .td span`).textContent=`Đã dạy ${n} trong ${L.length} buổi`;$(`.${m.k} .td u`).style.width=n/L.length*100+'%';
  [...d.tt,...d.de].forEach((k,i)=>{if(x.has(k)||v.so[k])R.push({m,k,o:v.so[k]||{},i,t:d.ten[k]})})});
 R.sort((a,b)=>dmy(b.o.ngay)-dmy(a.o.ngay)||b.i-a.i);
 $('#so-bang').innerHTML=R.length?'<div class="tw"><table class="sotb"><thead><tr><th>Môn</th><th>Buổi</th><th>Ngày</th><th>Bài về nhà</th><th>Điểm</th><th>Lỗi cần sửa</th></tr></thead><tbody>'+R.map(r=>`<tr><td class="${r.m.k}"><b>${r.m.k==='ly'?'Vật lí':'Toán'}</b></td><td><a href="${hr(r.m.f,r.k)}">${ec(r.t)}</a></td><td data-l="Ngày">${ec(r.o.ngay||'')}</td><td data-l="Bài về nhà">${ec(r.o.nha||'')}</td><td data-l="Điểm">${ec(r.o.diem||'')}</td><td data-l="Lỗi cần sửa">${ec(r.o.gc||'')}</td></tr>`).join('')+'</tbody></table></div>':'<p>Chưa có buổi nào. Đánh dấu “Đã dạy xong” hoặc điền ô “Ghi sổ” trong một buổi là hiện ở đây, gộp cả hai môn.</p>'}
const o=$('#tim');function loc(q,f){const co=(W,x)=>/^\d+$/.test(x)?W.includes(x):W.some(y=>y.startsWith(x)),R=[[],[]];MUC.forEach(m=>{const[a,b]=m[f];if(q.every(x=>co(a,x)))R[0].push(m);else if(q.every(x=>co(a,x)||co(b,x)))R[1].push(m)});return R.flat()}
/* go co dau thi tim dung dau, khong thay moi bo dau */
function tim(){const q=tach(o.value),u=$('#kq');if(!q.length){u.innerHTML='';return}let K=/[^\x00-\x7f]/.test(o.value.normalize('NFC'))?loc(q,'d'):[];if(!K.length)K=loc(ma(o.value).split(' ').filter(Boolean),'k');
 u.innerHTML=K.length?K.slice(0,30).map(m=>`<li><a href="${m.f}#${m.id}"><i class="${m.m}">${m.m==='ly'?'Vật lí':'Toán'}</i><span><b>${ec(m.nhan?m.nhan+'. ':'')}${ec(m.ten)}</b><small>${ec(m.phu)}</small></span></a></li>`).join(''):'<li>Không thấy bài nào. Thử từ ngắn hơn, ví dụ “cực trị” hoặc “phóng xạ”.</li>'}
o.oninput=tim;$('#hs').onchange=e=>So.chon(e.target.value);$('#hs-them').onclick=So.them;$('#hs-ten').onclick=So.doiten;$('#so-in').onclick=So.inra;$('#so-luu').onclick=So.luuBan;$('#so-nap').onclick=()=>$('#so-tep').click();$('#so-tep').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)So.napBan(f)};
So.nghe(ve);ve();tim()})();
