/* So theo doi dung chung cho hai mon. Du lieu chi nam trong trinh duyet cua may dang mo. */
const So=(()=>{'use strict';
const MON=[{k:'toan',ls:'t12',ten:'Toán 12',f:'toan.html'},{k:'ly',ls:'vl12',ten:'Vật lí 12',f:'ly.html'}],KH='lop12-hs';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let H=null;const nghe=[];
const chuan=o=>{if(!o||!Array.isArray(o.ds)||!o.ds.length)return null;const ds=o.ds.map(h=>({id:String(h.id),ten:String(h.ten||'Học sinh')})),ht=String(o.ht);return{ds,ht:ds.some(h=>h.id===ht)?ht:ds[0].id}};
const tai=()=>H=chuan(get(KH,null))||H||{ds:[{id:'1',ten:'Học sinh 1'}],ht:'1'};
const khoa=(ls,id)=>`${ls}-d-${id}`,dl=(ls,id=tai().ht)=>{const d=get(khoa(ls,id),{})||{};return{xong:(d.xong||[]).map(String),so:d.so||{}}},ghi=(ls,d,id=tai().ht)=>set(khoa(ls,id),d);
const sua=f=>{const h=tai();f(h);H=h;set(KH,h);nghe.forEach(g=>g())};
const ec=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* hop thoai trong trang */
function hop(loi,{nhap=null,dong='Đồng ý',huy=true}={}){return new Promise(xong=>{const d=document.createElement('dialog');d.className='hop';d.innerHTML=`<form method="dialog"><p>${ec(loi)}</p>${nhap===null?'':`<input type="text" aria-label="${ec(loi)}" maxlength="60" autocomplete="off">`}<div class="nut">${huy?'<button type="button" class="btn">Huỷ</button>':''}<button type="submit" class="btn pri">${ec(dong)}</button></div></form>`;document.body.appendChild(d);const i=d.querySelector('input');let kq=nhap===null?false:null;if(i)i.value=nhap;if(huy)d.querySelector('[type=button]').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();kq=i?i.value.trim():true;d.close()};d.onclose=()=>{d.remove();xong(kq)};d.showModal();if(i)i.select()})}
const bao=s=>hop(s,{dong:'Đã hiểu',huy:false});
async function them(){const t=await hop('Tên học sinh',{nhap:'',dong:'Thêm'});if(!t)return;const id=Date.now().toString(36);sua(h=>{h.ds.push({id,ten:t});h.ht=id})}
async function doiten(){const h=tai(),t=await hop('Tên học sinh',{nhap:h.ds.find(x=>x.id===h.ht).ten,dong:'Lưu tên'});if(t)sua(h=>h.ds.find(x=>x.id===h.ht).ten=t)}
const chon=id=>sua(h=>h.ht=id);
/* sao luu ca hai mon */
async function luuBan(){const h=tai(),o={loai:'so-lop-12',hs:h,d:{}};MON.forEach(m=>{o.d[m.ls]={};h.ds.forEach(x=>o.d[m.ls][x.id]=dl(m.ls,x.id))});const b=new Blob([JSON.stringify(o)],{type:'application/json'}),ten='So theo doi lop 12.json';
 if(window.claude&&window.claude.use){try{const g=await window.claude.use('downloads');if(g){await g.save({filename:ten,data:b});return}}catch(e){if(e&&e.code==='cancelled')return}bao('Khung xem này không cho tải tệp.');return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=ten;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const sach=d=>{const so={};Object.entries((d&&d.so)||{}).forEach(([k,v])=>{so[k]={};['ngay','nha','diem','gc'].forEach(f=>{if(v&&v[f])so[k][f]=String(v[f])})});return{xong:((d&&d.xong)||[]).map(String),so}};
async function napBan(f){let o;try{o=JSON.parse(await f.text())}catch(e){o=null}
 if(o&&o.loai==='so-lop-12'&&chuan(o.hs)){if(!await hop('Nạp bản sao lưu sẽ thay toàn bộ sổ đang có trên máy này, cả hai môn.',{dong:'Nạp'}))return;const h=chuan(o.hs);MON.forEach(m=>h.ds.forEach(x=>ghi(m.ls,sach(((o.d||{})[m.ls]||{})[x.id]),x.id)));sua(c=>{c.ds=h.ds;c.ht=h.ht});return}
 const m=o&&o.loai==='so-day-hoc'&&chuan(o.hs)&&MON.find(x=>x.ten===o.mon);if(!m){bao('Tệp này không phải bản sao lưu của sổ theo dõi.');return}
 if(!await hop(`Đây là sổ ${m.ten} từ bản một tệp. Nạp vào sẽ thay phần ${m.ten} của các em trùng tên.`,{dong:'Nạp'}))return;
 const h=chuan(o.hs);sua(c=>{let ht=c.ht;h.ds.forEach(x=>{let y=c.ds.find(z=>z.ten===x.ten);if(!y){y={id:Date.now().toString(36)+c.ds.length,ten:x.ten};c.ds.push(y)}if(x.id===h.ht)ht=y.id;ghi(m.ls,sach((o.d||{})[x.id]),y.id)});c.ht=ht})}
const khung=()=>!!(window.claude&&window.claude.use);
const inra=()=>{if(khung()){bao('Khung xem này chặn lệnh in. Mở trang ở địa chỉ web riêng hoặc dùng tệp HTML để in.');return}window.print()};
addEventListener('storage',e=>{if(!e.key||e.key===KH||/^(t12|vl12)-d-/.test(e.key)){tai();nghe.forEach(g=>g())}});
addEventListener('pageshow',e=>{if(e.persisted){tai();nghe.forEach(g=>g())}});
const oChon=s=>{const h=tai();s.innerHTML=h.ds.map(x=>`<option value="${ec(x.id)}"${x.id===h.ht?' selected':''}>${ec(x.ten)}</option>`).join('')};
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!khung())navigator.serviceWorker.register('sw.js').catch(()=>{});
return{MON,get,set,tai,dl,ghi,them,doiten,chon,luuBan,napBan,inra,ec,oChon,nghe:f=>nghe.push(f)}})();
