/* Cây thư mục bên trái, dùng chung cho trang chính và trang bài viết.
   Trang chính gọi CNVP.dung(cây lấy từ danh sách mẫu đang có). Trang bài viết dùng bản chụp sẵn trong menu-du-lieu.js. */
(function(){
const BAI=[
["thu-thong-tin-lop-bang-google-forms", "Thu thông tin cả lớp bằng Google Forms, dữ liệu tự vào Google Sheets", "Google Sheets", "Thu số điện thoại, đăng ký đề tài, nhóm thực hành của cả lớp bằng Google Forms: chọn loại câu hỏi, chặn nhập sai, nối Google Sheets, mỗi người một lần.", "Thu thông tin bằng Google Forms"],
["chia-se-bang-diem-google-sheets", "Chia sẻ bảng điểm trên Google Sheets mà không bị sửa nhầm", "Google Sheets", "Chọn đúng quyền khi chia sẻ bảng điểm trên Google Sheets, khóa cột công thức, tránh lộ điểm của sinh viên khác và khôi phục bản cũ khi có người sửa nhầm.", "Chia sẻ bảng điểm không sợ sửa nhầm"],
["loc-google-sheets-dung-chung", "Lọc danh sách trên Google Sheets dùng chung mà không làm rối bảng của người khác", "Google Sheets", "Dùng filter view để lọc riêng một lớp hoặc sinh viên chưa nộp bài trên Google Sheets dùng chung, người khác đang nhập điểm không bị ảnh hưởng.", "Lọc Google Sheets dùng chung"],
["gop-diem-tu-nhieu-file-importrange", "Gộp giờ giảng từ nhiều file Google Sheets bằng IMPORTRANGE", "Google Sheets", "Dùng IMPORTRANGE và QUERY để gộp giờ giảng hoặc điểm từ nhiều file Google Sheets, cho phép truy cập, bỏ dòng trống và sửa lỗi #REF!, #ERROR!.", "Gộp nhiều file bằng IMPORTRANGE"],
["vlookup-bao-loi-na", "VLOOKUP báo lỗi #N/A khi ghép điểm: cách tìm nguyên nhân và sửa", "Excel", "Mã sinh viên có trong bảng mà VLOOKUP vẫn báo #N/A? Kiểm tra khoảng trắng thừa, số lưu thành chữ và vùng tra cứu theo 4 bước, có file luyện tập.", "VLOOKUP báo lỗi #N/A"],
["xep-loai-diem-bang-ham-if", "Đổi điểm số sang điểm chữ A, B, C, D, F bằng hàm IF", "Excel", "Viết hàm IF lồng nhau để đổi điểm hệ 10 sang A, B, C, D, F, xử lý ô trống và lỗi làm tròn, khi nào nên thay bằng bảng mức. Có file luyện tập.", "Đổi điểm số sang điểm chữ"],
["sua-ngay-bi-luu-thanh-chu", "Cột ngày sinh trong Excel bị lưu thành chữ: cách kiểm tra và sửa", "Excel", "Cột ngày sinh không sắp xếp, không tính tuổi được? Kiểm tra bằng ISNUMBER rồi sửa bằng Text to Columns hoặc hàm DATE. Có file luyện tập.", "Sửa ngày bị lưu thành chữ"],
["viet-bien-ban-hop-bang-ai", "Viết biên bản họp bộ môn bằng AI và cách kiểm tra lại", "AI", "Câu lệnh mẫu để AI viết biên bản họp bộ môn từ ghi chú và 5 điểm cần đối chiếu trước khi gửi, để không ghi nhầm việc chưa chốt.", "Viết biên bản họp bằng AI"],
];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const goc=document.documentElement,cay=document.getElementById('cay'),ben=document.getElementById('ben'),nut=document.getElementById('moMenu'),than=document.getElementById('than');
const muiTen='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
let mo=new Set(),dem=0,nay='';
try{mo=new Set(JSON.parse(sessionStorage.getItem('cnvp-cay')||'[]'));}catch(e){}
const luu=()=>{try{sessionStorage.setItem('cnvp-cay',JSON.stringify([...mo]));}catch(e){}};
// Một mục: {t: tên, h: địa chỉ, i: biểu tượng, n: số lượng, c: mục con}. {nhan} là tên nhóm.
function ve(ds,cap,goc0){return ds.map(m=>{
  if(m.nhan)return `<li class="${cap===1?'nhan':'phu'}">${esc(m.nhan)}</li>`;
  const id='cay-'+(++dem),con=m.c&&m.c.length;
  return `<li class="c${cap}"><div class="hang"><a href="${esc(m.h[0]==='#'?goc0+m.h:m.h.replace(/^bai-viet\//,goc0?'./':'bai-viet/'))}" data-k="${esc(m.h)}">${m.i||''}<span>${esc(m.t)}</span>${m.n?`<small>${m.n}</small>`:''}</a>${con?`<button type="button" class="mo" aria-expanded="false" aria-controls="${id}" aria-label="Mở nhóm ${esc(m.t)}">${muiTen}</button>`:''}</div>${con?`<ul id="${id}" hidden>${ve(m.c,cap+1,goc0)}</ul>`:''}</li>`;}).join('');}
const nutCua=ul=>ul.previousElementSibling.querySelector('.mo'),khoa=b=>b.previousElementSibling.dataset.k;
function dat(b,on){b.setAttribute('aria-expanded',on);document.getElementById(b.getAttribute('aria-controls')).hidden=!on;}
function chon(k){
  nay=k;const a=[...cay.querySelectorAll('a')].find(x=>x.dataset.k===k);
  cay.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));
  const to=new Set();
  if(a){a.setAttribute('aria-current','page');const b=a.nextElementSibling;if(b)to.add(b);for(let u=a.closest('ul');u&&u!==cay.firstElementChild;u=u.parentElement.closest('ul'))to.add(nutCua(u));}
  cay.querySelectorAll('.mo').forEach(b=>dat(b,to.has(b)||mo.has(khoa(b))));
  if(a){const r=a.getBoundingClientRect(),c=cay.getBoundingClientRect();if(r.top<c.top||r.bottom>c.bottom)cay.scrollTop+=r.top-c.top-c.height/3;}
}
function dung(ds,k){CNVP.cay=ds;dem=0;cay.innerHTML='<ul>'+ve(ds,1,document.body.dataset.goc||'')+'</ul>';chon(k);}
function menu(on){goc.classList.toggle('mo-menu',on);nut.setAttribute('aria-expanded',on);than.inert=on;if(on){chon(nay);ben.querySelector('.dongm').focus();}else if(ben.contains(document.activeElement))nut.focus();}
cay.addEventListener('click',e=>{
  const b=e.target.closest('.mo');
  if(b){const on=b.getAttribute('aria-expanded')!=='true';dat(b,on);mo[on?'add':'delete'](khoa(b));luu();return;}
  if(e.target.closest('a'))menu(false);
});
ben.addEventListener('click',e=>{if(e.target.closest('.dau a,.chan a,.dongm'))menu(false);});
nut.addEventListener('click',()=>menu(true));
document.getElementById('nenm').addEventListener('click',()=>menu(false));
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&goc.classList.contains('mo-menu'))menu(false);
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')){const q=document.getElementById('q');if(q){e.preventDefault();q.focus();}}
});
matchMedia('(min-width:1024px)').addEventListener('change',()=>menu(false));
document.getElementById('themeBtn').addEventListener('click',()=>{goc.dataset.theme=goc.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('cnvp-nen',goc.dataset.theme);}catch(e){}});
window.CNVP={BAI,dung,chon};
if(window.CNVP_CAY)dung(window.CNVP_CAY,document.body.dataset.k);
})();
