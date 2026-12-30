/* Chay chung cho trang tung mon: phan trong bai, muc luc, lo trinh, so theo doi, in. Du lieu DL nam trong trang. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],ec=So.ec,L=DL.TT;
/* trac nghiem */
document.addEventListener('click',e=>{const o=e.target.closest('.op');if(!o)return;const q=o.closest('.q'),ok=o.dataset.ok==='1';$$('.op',q).forEach(b=>b.classList.remove('no','yes'));o.classList.add(ok?'yes':'no');const w=$('.why',q);w.hidden=false;w.textContent=ok?'Đúng.':'Chưa đúng, thử lại nhé.';w.classList.toggle('hint',!ok)});
/* cac phan trong mot bai */
function tab(pg,k){const ts=$$('.tabs button',pg);if(!ts.length)return;ts.forEach((b,i)=>{const on=i===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on){const p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.offsetWidth/2,behavior:'auto'})}});$$('.pt',pg).forEach((p,i)=>p.classList.toggle('off',i!==k));pg.classList.toggle('last',k===ts.length-1)}
document.addEventListener('click',e=>{const b=e.target.closest('.tabs button,.nxt');if(!b)return;const pg=b.closest('.page');tab(pg,+b.dataset.t);const y=$('.tabs',pg).previousElementSibling.getBoundingClientRect().bottom+scrollY-54;if(scrollY>y||b.matches('.nxt'))scrollTo({top:Math.max(0,y),behavior:'auto'});if(b.matches('.nxt'))$(`.tabs [data-t="${b.dataset.t}"]`,pg).focus({preventScroll:true})});
document.addEventListener('keydown',e=>{const b=e.target.closest('.tabs button');if(!b||!['ArrowLeft','ArrowRight'].includes(e.key))return;const l=$$('button',b.parentNode),n=l[(l.indexOf(b)+(e.key==='ArrowRight'?1:-1)+l.length)%l.length];tab(b.closest('.page'),+n.dataset.t);n.focus()});
/* muc luc */
const toc=$('#toc'),veil=$('.veil'),menu=$('.menu');function drawer(v){toc.classList.toggle('open',v);veil.hidden=!v;menu.setAttribute('aria-expanded',v);if(v){const c=$('[aria-current]',toc);if(c)c.scrollIntoView({block:'nearest'})}}
menu.onclick=()=>drawer(!toc.classList.contains('open'));veil.onclick=()=>drawer(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toc.classList.contains('open')){drawer(false);menu.focus()}});
$$('.nc').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.nc').forEach(o=>{if(o!==d)o.open=false})}));
/* so cua tung hoc sinh, chi luu tren may nay */
let HSL=So.tai();const nap=()=>{const d=So.dl(DL.LS,HSL.ht);return{xong:new Set(d.xong),so:d.so}};let D_=nap();
const luu=()=>So.ghi(DL.LS,{xong:[...D_.xong],so:D_.so},HSL.ht),nay=()=>new Date().toLocaleDateString('vi-VN');
/* on bai cu: chep cau cua cac bai da day, uu tien trac nghiem */
const cau=k=>{const s=$('#bai-'+k),t=$$('.tn .q',s);return t.length?t:$$('.tl .q:not(.kha)',s)};
function onbai(pg,k){$$('.onb').forEach(b=>b.innerHTML='');const box=$('.onb',pg);if(!box)return;const i=L.indexOf(k),xg=L.filter(x=>x!==k&&D_.xong.has(x)),tr=(xg.length?xg:L.slice(0,i)).slice().reverse();if(!tr.length)return;
 const bai=[...new Set([0,2,Math.floor(tr.length*.55)].map(p=>tr[Math.min(p,tr.length-1)]))];box.innerHTML='<h3>Ôn bài cũ</h3>';
 bai.forEach((b,j)=>{const A=cau(b);if(!A.length)return;const q=A[(i+j)%A.length].cloneNode(true);q.removeAttribute('id');$$('[id]',q).forEach(x=>x.removeAttribute('id'));$$('.op',q).forEach(x=>x.classList.remove('yes','no'));$$('details',q).forEach(x=>x.open=false);const w=$('.why',q);if(w)w.hidden=true;const n=$('b',q);n.outerHTML=`<b>Ôn ${j+1}</b> <span class="tubai">(bài ${b})</span><b>.</b>`;box.appendChild(q)})}
function ghi(pg){$$('.gso',pg).forEach(g=>{const o=D_.so[g.dataset.k]||{};$$('input',g).forEach(i=>i.value=o[i.dataset.f]||'')})}
document.addEventListener('input',e=>{const i=e.target.closest('.gso input');if(!i)return;const k=i.closest('.gso').dataset.k,o=D_.so[k]=D_.so[k]||{};o[i.dataset.f]=i.value.trim();if(!o.ngay)o.ngay=nay();if(!o.nha&&!o.diem&&!o.gc)delete D_.so[k];luu()});
function bangso(){So.oChon($('#hs'));const R=L.filter(k=>D_.xong.has(k)||D_.so[k]);
 $('#so-bang').innerHTML=R.length?'<div class="tw"><table class="sotb"><thead><tr><th>Bài</th><th>Ngày</th><th>Bài về nhà</th><th>Điểm</th><th>Lỗi cần sửa</th></tr></thead><tbody>'+R.map(k=>{const o=D_.so[k]||{};return `<tr><td><a href="#bai-${k}">${ec(DL.TEN[k])}</a></td><td data-l="Ngày">${ec(o.ngay||'')}</td><td data-l="Bài về nhà">${ec(o.nha||'')}</td><td data-l="Điểm">${ec(o.diem||'')}</td><td data-l="Lỗi cần sửa">${ec(o.gc||'')}</td></tr>`}).join('')+'</tbody></table></div>':'<p>Chưa có bài nào. Trong phần Giáo viên của mỗi bài có ô ghi điểm và lỗi cần sửa, ghi vào đó là hiện ở đây.</p>'}
$('#hs').onchange=e=>So.chon(e.target.value);$('#hs-them').onclick=So.them;$('#hs-ten').onclick=So.doiten;$('#so-in').onclick=So.inra;$('#so-luu').onclick=So.luuBan;$('#so-nap').onclick=()=>$('#so-tep').click();
$('#so-tep').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)So.napBan(f)};
So.nghe(()=>{HSL=So.tai();D_=nap();prog();const pg=$('.page:not([hidden])');if(pg.id==='so')bangso();if(!pg.contains(document.activeElement)||!document.activeElement.matches('input'))ghi(pg)});
/* chuyen trang */
const pages=$$('.page'),keyOf=pg=>pg.id.startsWith('bai-')?pg.id.slice(4):null,hien=pg=>$$('img[loading=lazy]',pg).forEach(i=>i.loading='eager');
function route(){const id=decodeURIComponent(location.hash.slice(1))||'lo-trinh',el=document.getElementById(id)||$('#lo-trinh'),pg=el.closest('.page')||$('#lo-trinh');pages.forEach(p=>p.hidden=p!==pg);drawer(false);hien(pg);
 const k=keyOf(pg),home=pg.id==='lo-trinh';$('.back').hidden=!k;$('.bar').classList.toggle('cb',!!k);
 document.body.dataset.ch=(/\bch(\d+)/.exec(pg.className)||[0,0])[1];$$('.toc a').forEach(a=>{if(a.hash==='#'+pg.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(k){const a=$('.nlist [aria-current]');if(a)a.closest('details').open=true}
 if(k)onbai(pg,k);ghi(pg);if(pg.id==='so')bangso();document.title=(k?DL.TEN[k]+' | ':pg.id==='so'?'Sổ theo dõi | ':'')+DL.MON;
 if(el!==pg){const p=el.closest('.pt');if(p)tab(pg,+p.dataset.k);el.scrollIntoView({behavior:'auto',block:'start'})}else{if(k)tab(pg,0);scrollTo({top:0,behavior:'auto'})}}
addEventListener('hashchange',route);
/* bam lai dung lien ket dang mo: hashchange khong chay */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)route()});
/* lo trinh, tien do */
function prog(){const n=L.filter(k=>D_.xong.has(k)).length;$$('.dn input').forEach(i=>i.checked=D_.xong.has(i.dataset.b));$$('.tile[data-b],.toc a[data-b]').forEach(r=>r.classList.toggle('dd',D_.xong.has(r.dataset.b)));$('.prog').textContent=`Đã dạy ${n} trong ${L.length} bài`;$('.pg u').style.width=n/L.length*100+'%';$('.hsn').textContent=HSL.ds.length>1||HSL.ds[0].ten!=='Học sinh 1'?HSL.ds.find(h=>h.id===HSL.ht).ten:'';
 const x=L.find(k=>!D_.xong.has(k)),b=$('.nextb');$$('.tile[data-b]').forEach(a=>a.classList.toggle('cur',a.dataset.b===x));b.hidden=!x;if(x){const t=$(`.tile[data-b="${x}"]`);b.href=t.hash;b.className='btn pri nextb '+/ch\d+/.exec(t.className)[0];b.innerHTML=`<small>${n?'Dạy tiếp':'Bắt đầu'}</small>${ec(DL.TEN[x])}`}}
document.addEventListener('change',e=>{const i=e.target.closest('.dn input');if(!i)return;const k=i.dataset.b;D_.xong[i.checked?'add':'delete'](k);if(i.checked){const o=D_.so[k]=D_.so[k]||{};if(!o.ngay)o.ngay=nay()}luu();prog()});
$$('.flt button').forEach(b=>b.onclick=()=>{$$('.flt button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.grp').forEach(g=>g.hidden=b.dataset.f!=='all'&&g.dataset.g!==b.dataset.f)});
/* in */
document.addEventListener('click',async e=>{const b=e.target.closest('.pr');if(!b)return;const hs=b.dataset.p==='hs',pg=b.closest('.page');document.body.classList.toggle('hs',hs);const op=$$('details',pg).map(d=>[d,d.open]);op.forEach(([d])=>d.open=!hs||!!d.closest('.vd'));hien(pg);await Promise.all($$('img',pg).map(i=>i.complete?0:new Promise(x=>{i.onload=i.onerror=x;setTimeout(x,4000)})));So.inra();op.forEach(([d,o])=>d.open=o);document.body.classList.remove('hs')});
prog();route()})();
