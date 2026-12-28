(function(){
const SN='الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه,الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر,فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة,الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس,التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات,القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'.split(',');
let Q=null,QI=null,qfont=+localStorage.getItem('qfont')||28;
const qp=$('quranPage');
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const norm=t=>t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g,'').replace(/[\u0671\u0622\u0623\u0625]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
function getLast(){try{return JSON.parse(localStorage.getItem('qlast')||'null')}catch(e){return null}}
function setLast(s,a){localStorage.setItem('qlast',JSON.stringify({s:s,a:a}))}
async function loadQ(){
  if(Q)return Q;
  const r=await fetch('quran.txt');
  const t=(await r.text()).replace(/^\uFEFF/,'');
  const q=[];
  t.split('\n').forEach(l=>{
    l=l.trim();
    if(!l||l[0]==='#')return;
    const p=l.split('|');
    if(p.length<3)return;
    const s=+p[0],a=+p[1];
    if(!s||!a)return;
    (q[s]=q[s]||[])[a-1]=p.slice(2).join('|');
  });
  Q=q;return q;
}
qp.innerHTML='<h1>القرآن الكريم</h1><div id="lastRead"></div><input id="qsearch" placeholder="ابحث عن سورة أو آية..."><div id="qlist"></div><p class="credit">نص القرآن: <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a> · الخط: Scheherazade New</p>';
const rd=document.createElement('div');rd.id='reader';
rd.innerHTML='<div class="bar"><button class="icon" id="readerBack" aria-label="back"></button><h2 id="rtitle"></h2><div class="fsz"><button class="icon" id="fMinus"><span style="font-size:calc(14px*var(--fs,1))">A</span></button><button class="icon" id="fPlus"><span style="font-size:calc(22px*var(--fs,1))">A</span></button></div></div><div id="rbody"></div>';
document.body.append(rd);
$('readerBack').innerHTML=I.back;
function renderQ(){
  const q=$('qsearch').value.trim(),l=$('qlist');
  l.innerHTML='';renderLast();
  if(!Q){l.innerHTML='<div class="empty">جارٍ التحميل...</div>';return}
  const nq=norm(q);
  if(!q){for(let s=1;s<=114;s++)l.append(surahCard(s));return}
  for(let s=1;s<=114;s++){if(norm(SN[s-1]).includes(nq)||String(s)===q)l.append(surahCard(s))}
  if(nq.length>=3){
    if(!QI){QI=[];for(let s=1;s<=114;s++)(Q[s]||[]).forEach((t,i)=>QI.push([s,i+1,norm(t)]))}
    const res=QI.filter(x=>x[2].includes(nq));
    if(res.length){
      const h=document.createElement('div');h.className='qh';h.textContent='نتائج الآيات: '+ar(res.length);l.append(h);
      res.slice(0,40).forEach(x=>{
        const d=document.createElement('div');d.className='qres';
        const t=document.createElement('b');t.textContent='سورة '+SN[x[0]-1]+' : '+ar(x[1]);
        const p=document.createElement('p');p.textContent=Q[x[0]][x[1]-1];
        d.append(t,p);d.onclick=()=>openReader(x[0],x[1]);l.append(d);
      });
    }
  }
  if(!l.children.length)l.innerHTML='<div class="empty">لا توجد نتائج</div>';
}
function markLast(s){
  const l=getLast();
  $('rbody').querySelectorAll('.ay.mk').forEach(e=>e.classList.remove('mk'));
  if(l&&l.s===s){const e=$('rbody').querySelector('[data-a="'+l.a+'"]');if(e)e.classList.add('mk')}
}
window.addEventListener('popstate',e=>{if(rd.classList.contains('open')){closeReader();e.stopImmediatePropagation()}},true);
$('readerBack').onclick=()=>history.back();
$('fMinus').onclick=()=>setFont(qfont-2);
$('fPlus').onclick=()=>setFont(qfont+2);
$('qsearch').oninput=renderQ;
loadQ().then(renderQ).catch(()=>{$('qlist').innerHTML='<div class="empty">تعذّر تحميل نص القرآن، تأكد من وجود ملف quran.txt</div>'});
renderLast();
const MD=[2,3,4,5,8,9,13,22,24,33,47,48,49,55,57,58,59,60,61,62,63,64,65,66,76,98,99,110];
const kind=s=>MD.indexOf(s)>=0?'مدنية':'مكية';
function surahCard(s){
  const d=document.createElement('div');d.className='srow';
  const a=document.createElement('span');a.className='sn';a.innerHTML='<b>'+ar(s)+'</b>';
  const m=document.createElement('div');m.className='smeta';
  const n=document.createElement('div');n.className='sname';n.textContent=SN[s-1];
  const i=document.createElement('div');i.className='sinfo';
  i.textContent=kind(s)+' • '+(Q&&Q[s]?ar(Q[s].length)+' آية':'');
  m.append(n,i);d.append(a,m);d.onclick=()=>openReader(s);return d;
}
qp.querySelector('.credit').insertAdjacentHTML('beforeend','<br>تصنيف مكية/مدنية حسب المصحف المتداول، وللعلماء خلاف في بعض السور');
Object.assign(I,{
fwd:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
scroll:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M8 9l4-4 4 4M8 15l4 4 4-4"/></svg>',
pages:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="7.5" height="14" rx="1.5"/><rect x="13" y="5" width="7.5" height="14" rx="1.5"/></svg>'
});
let cs=1,pg=0,np=1,PW=0,qmode=localStorage.getItem('qmode')||'scroll';
const PG=24;
const rb=$('rbody');
const ri=document.createElement('div');ri.id='rinner';rb.append(ri);
const rn=document.createElement('div');rn.className='rnav';
rn.innerHTML='<button id="rPrev"></button><span id="rpos"></span><button id="rNext"></button>';
rd.append(rn);
$('rPrev').innerHTML=I.back+'<span>السابقة</span>';
$('rNext').innerHTML='<span>التالية</span>'+I.fwd;
const mb=document.createElement('button');mb.className='icon';mb.id='mBtn';
mb.innerHTML=qmode==='pages'?I.pages:I.scroll;
rd.querySelector('.fsz').prepend(mb);
function layoutPages(){
  if(qmode!=='pages'){rb.classList.remove('pg');ri.removeAttribute('style');$('rpos').textContent='';return}
  rb.classList.add('pg');
  const st=getComputedStyle(rb);
  PW=rb.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight);
  const H=rb.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom);
  ri.style.cssText='width:'+PW+'px;height:'+H+'px;column-width:'+PW+'px;column-gap:'+PG+'px;column-fill:auto';
  const ir=ri.getBoundingClientRect(),rs=ri.lastElementChild.getClientRects(),r=rs[rs.length-1];
  np=Math.max(1,Math.floor((ir.right-(r.left+r.right)/2)/(PW+PG))+1);
}
function goPage(i,anim){
  pg=Math.max(0,Math.min(np-1,i));
  ri.style.transition=anim===false?'none':'transform .25s ease';
  ri.style.transform='translateX('+(pg*(PW+PG))+'px)';
  $('rpos').textContent='صفحة '+ar(pg+1)+' / '+ar(np);
}
function goToAyah(a){
  const e=a?ri.querySelector('[data-a="'+a+'"]'):null;
  if(qmode==='pages'){
    if(!e){goPage(0,false);return}
    ri.style.transition='none';ri.style.transform='none';
    const ir=ri.getBoundingClientRect(),r=e.getClientRects()[0];
    goPage(Math.floor((ir.right-(r.left+r.right)/2)/(PW+PG)),false);
  }else{
    if(e)e.scrollIntoView({block:'center'});else rb.scrollTop=0;
  }
}
function visAyah(){
  const vb=rb.getBoundingClientRect();
  for(const e of ri.querySelectorAll('.ay')){
    const r=e.getClientRects()[0];if(!r)continue;
    if(qmode==='pages'){if(r.right>vb.left+8&&r.left<vb.right-8)return +e.dataset.a}
    else if(r.bottom>vb.top+20)return +e.dataset.a;
  }
  return 0;
}
async function openReader(s,a,keep){
  await loadQ();
  if(document.fonts&&document.fonts.load){try{await document.fonts.load(qfont+'px SchNew')}catch(e){}}
  cs=s;
  const ay=Q[s]||[],bis=Q[1]&&Q[1][0];
  $('rtitle').textContent='سورة '+SN[s-1];
  ri.innerHTML='';rb.style.fontSize=qfont+'px';
  const ban=document.createElement('div');ban.className='sbanner';
  const t1=document.createElement('b');t1.textContent='سورة '+SN[s-1];
  const t2=document.createElement('small');t2.textContent=kind(s)+' • '+ar(ay.length)+' آية';
  ban.append(t1,t2);ri.append(ban);
  const strip=s!==1&&s!==9&&bis&&ay[0]&&ay[0].startsWith(bis);
  if(s!==1&&s!==9&&bis){const h=document.createElement('div');h.className='bsm';h.textContent=bis;ri.append(h)}
  const p=document.createElement('div');p.className='ayat';
  ay.forEach((t,i)=>{
    const sp=document.createElement('span');sp.className='ay';sp.dataset.a=i+1;
    sp.append((i===0&&strip?t.slice(bis.length).trim():t)+' ');
    const nm=document.createElement('span');nm.className='an';nm.textContent=ar(i+1);
    sp.append(nm);
    sp.onclick=()=>toggleMark(s,i+1);
    p.append(sp,' ');
  });
  ri.append(p);
  const cr=document.createElement('div');cr.className='credit';cr.textContent='Tanzil.net';ri.append(cr);
  rd.classList.add('open');
  if(!keep)history.pushState({ui:'reader'},'');
  $('rPrev').disabled=s<=1;$('rNext').disabled=s>=114;
  layoutPages();
  const l=getLast();
  markLast(s);
  goToAyah(a||(l&&l.s===s?l.a:0));
}
function setFont(n){
  const a=visAyah();
  qfont=Math.max(18,Math.min(54,n));localStorage.setItem('qfont',qfont);
  rb.style.fontSize=qfont+'px';
  layoutPages();goToAyah(a);
}
function setMode(m){
  const a=visAyah();
  qmode=m;localStorage.setItem('qmode',m);
  mb.innerHTML=m==='pages'?I.pages:I.scroll;
  layoutPages();goToAyah(a);
}
mb.onclick=()=>{
  setMode(qmode==='pages'?'scroll':'pages');
  toast(qmode==='pages'?'تقليب الصفحات: اسحب يميناً للتالي ويساراً للسابق':'وضع التمرير العمودي');
};
$('rPrev').onclick=()=>{if(cs>1)openReader(cs-1,0,true)};
$('rNext').onclick=()=>{if(cs<114)openReader(cs+1,0,true)};
let sx=null,sy=0,moved=false;
rb.addEventListener('pointerdown',e=>{if(qmode!=='pages')return;sx=e.clientX;sy=e.clientY;moved=false});
rb.addEventListener('pointermove',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>12)moved=true});
rb.addEventListener('pointerup',e=>{
  if(sx===null)return;
  const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){
    if(dx>0&&pg>=np-1)toast('انتهت السورة، اضغط التالية للمتابعة');
    else goPage(pg+(dx>0?1:-1));
  }
});
rb.addEventListener('pointercancel',()=>{sx=null});
rb.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
window.addEventListener('resize',()=>{if(rd.classList.contains('open')){const a=visAyah();layoutPages();goToAyah(a)}});
Object.assign(I,{bmk:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v16l-5-4-5 4z"/></svg>'});
let dirty=false,ignoreUntil=0;
const _goToAyah=goToAyah,_goPage=goPage,_openReader=openReader;
goToAyah=function(a){ignoreUntil=Date.now()+600;_goToAyah(a)};
goPage=function(i,anim){_goPage(i,anim);if(anim!==false)dirty=true};
openReader=async function(s,a,keep){await _openReader(s,a,keep);if(!keep)dirty=false};
function savePos(manual){
  if(!manual&&!autoOn())return 0;
  if(!rd.classList.contains('open'))return 0;
  const a=visAyah();
  if(!a)return 0;
  setLast(cs,a);dirty=false;markLast(cs);return a;
}
function closeReader(){
  const a=dirty?savePos():0;
  rd.classList.remove('open');renderLast();
  if(a)toast('حُفظ موضعك: سورة '+SN[cs-1]+' - آية '+ar(a));
}
const bk=document.createElement('button');bk.id='bmk';bk.setAttribute('aria-label','حفظ الموضع');bk.innerHTML=I.bmk;
$('rpos').before(bk);
bk.onclick=()=>{const a=savePos(true);if(a)toast('تم حفظ موضعك: آية '+ar(a))};
$('rPrev').onclick=()=>{if(cs>1){dirty=true;openReader(cs-1,0,true)}};
$('rNext').onclick=()=>{if(cs<114){dirty=true;openReader(cs+1,0,true)}};
rb.addEventListener('scroll',()=>{if(Date.now()>ignoreUntil)dirty=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)savePos()});
function backStep(){
  if((window.backHooks||[]).some(f=>f()))return true;
  if(rd.classList.contains('open')){closeReader();return true}
  if($('editor').classList.contains('open')){setBrush(null);closeEditor();return true}
  if($('trashView').classList.contains('open')){closeTrash();return true}
  if(tab!=='notes'){showTab('notes');return true}
  return false;
}
function getApp(){
  const C=window.Capacitor;if(!C)return null;
  try{return (C.Plugins&&C.Plugins.App)||(C.registerPlugin&&C.registerPlugin('App'))}catch(e){return null}
}
window.__backStep=backStep;window.qOpen=(s,a)=>openReader(s,a);window.qNames=()=>SN;
const AppP=getApp();
try{if(AppP&&AppP.addListener)AppP.addListener('backButton',()=>{if(!backStep())AppP.exitApp()})}catch(e){}
if(!localStorage.getItem('bdiag')){
  localStorage.setItem('bdiag','1');
  setTimeout(()=>toast(AppP?'اختبار: زر الرجوع تحت تحكم التطبيق':'اختبار: زر الرجوع بالوضع الافتراضي'),2000);
}
function autoOn(){return localStorage.getItem('qauto')!=='0'}
function clearLast(){localStorage.removeItem('qlast');markLast(cs);renderLast()}
function toggleMark(s,a){
  const l=getLast();
  if(l&&l.s===s&&l.a===a){clearLast();toast('أُلغي حفظ الموضع')}
  else{setLast(s,a);markLast(s);toast('تم حفظ موضع القراءة')}
}
function renderLast(){
  const l=getLast(),el=$('lastRead');el.innerHTML='';
  if(!l)return;
  const d=document.createElement('div');d.className='lastcard';
  const t=document.createElement('span');
  t.textContent='تابع القراءة: سورة '+SN[l.s-1]+' - آية '+ar(l.a);
  const x=document.createElement('button');x.className='lx';x.setAttribute('aria-label','إلغاء الحفظ');x.textContent='✕';
  x.onclick=e=>{e.stopPropagation();clearLast();toast('أُلغي حفظ الموضع')};
  d.onclick=()=>openReader(l.s,l.a);d.append(t,x);el.append(d);
}
const row=document.createElement('label');row.className='autorow';
const rt=document.createElement('span');rt.textContent='حفظ موضع القراءة تلقائياً';
const cb=document.createElement('input');cb.type='checkbox';cb.id='qauto';cb.checked=autoOn();
cb.onchange=()=>{localStorage.setItem('qauto',cb.checked?'1':'0');toast(cb.checked?'الحفظ التلقائي مفعّل':'الحفظ التلقائي متوقف، ويمكنك الحفظ بزر العلامة')};
row.append(rt,cb);$('lastRead').after(row);
renderLast();
})();
