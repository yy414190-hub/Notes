(function(){
const DAY=86400000,MS=[1,3,7,14,30,60,90,180,365];
const UN=[['ثانية',1000],['دقيقة',60000],['ساعة',3600000],['يوم',DAY]];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const pad=n=>String(n).padStart(2,'0');
const key=t=>{const d=new Date(t==null?Date.now():t);return d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate())};
const dw=n=>n===1?'يوم واحد':n===2?'يومان':n>=3&&n<=10?ar(n)+' أيام':ar(n)+' يومًا';
const FLAME='<svg width="17" height="17" viewBox="0 0 24 24" fill="#f4511e"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>';
const CHK='<svg width="24" height="24" viewBox="0 0 24 24" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5" fill="none"/></svg>';
const HEM='<rect x="258" y="310" width="90" height="125" rx="40"/><circle cx="254" cy="404" r="40"/><circle cx="249" cy="480" r="40"/><circle cx="253" cy="556" r="40"/><rect x="258" y="555" width="90" height="82" rx="38"/><rect x="250" y="390" width="100" height="190"/>';
const RAYS='<path d="M168 384L190 397M155 473H177M168 562L190 549" stroke="var(--w2)" stroke-width="26" stroke-linecap="round" fill="none"/>';
const BRAIN='<svg viewBox="140 305 420 425" fill="var(--w2)"><defs><clipPath id="wxc"><rect x="0" y="0" width="337" height="800"/></clipPath><mask id="wxm"><rect x="0" y="0" width="800" height="800" fill="#fff"/><path d="M340 478H312Q298 478 298 462M360 478H388Q402 478 402 462" stroke="#000" stroke-width="20" stroke-linecap="round" fill="none"/></mask></defs><g mask="url(#wxm)"><g clip-path="url(#wxc)">'+HEM+'</g><g transform="translate(700 0) scale(-1 1)"><g clip-path="url(#wxc)">'+HEM+'</g></g></g>'+RAYS+'<g transform="translate(700 0) scale(-1 1)">'+RAYS+'</g><path d="M282 625H418V665A30 30 0 0 1 388 695H312A30 30 0 0 1 282 665Z"/><path d="M306 703H394V712A15 15 0 0 1 379 727H321A15 15 0 0 1 306 712Z"/></svg>';
let S={start:null,best:0,resets:0,hist:[],reason:'',days:{},rs:[],lock:''};
try{const v=JSON.parse(localStorage.getItem('wai')||'{}');if(v&&typeof v==='object')S=Object.assign(S,v)}catch(e){}
S.hist=(Array.isArray(S.hist)?S.hist:[]).filter(x=>x&&typeof x.s==='number'&&typeof x.e==='number'&&x.e>=x.s);
S.days=(S.days&&typeof S.days==='object'&&!Array.isArray(S.days))?S.days:{};
S.rs=(Array.isArray(S.rs)?S.rs:[]).filter(x=>typeof x==='string');
S.start=(typeof S.start==='number'&&S.start>0)?S.start:null;
S.best=+S.best>0?+S.best:0;
S.resets=+S.resets>0?Math.floor(+S.resets):0;
S.reason=String(S.reason||'').slice(0,2000);
S.lock=String(S.lock||'');
const save=()=>{try{localStorage.setItem('wai',JSON.stringify(S))}catch(e){}};
function overlay(id,html){
const el=document.createElement('div');el.id=id;el.className='ov';
el.innerHTML='<div class="fsheet">'+html+'</div>';
document.body.append(el);
const o={isOpen:()=>el.classList.contains('open')};
o.openNow=()=>el.classList.add('open');
o.closeNow=()=>el.classList.remove('open');
o.close=()=>o.closeNow();
(window.backHooks=window.backHooks||[]).push(()=>{if(o.isOpen()){o.closeNow();return true}return false});
el.addEventListener('click',e=>{if(e.target===el)o.close()});
return o;
}
const w=document.createElement('div');
w.id='qWai';w.className='qpage wx';w.dataset.id='wai';w.style.display='none';
w.innerHTML='<div class="wx-top"><button class="icon" id="wBack" aria-label="رجوع"></button><h1>واعي</h1><button class="icon" id="wMenu" aria-label="المزيد"></button></div>'
+'<div class="wx-cards"><button class="wx-card" id="wxS"><span class="wx-bd"><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#1ba5ad"/><path d="M7 7l12 12M19 7L7 19" stroke="#ffd966" stroke-width="2.4" stroke-linecap="round"/><path d="M6 10l4-4M20 10l-4-4" stroke="#e8f7f8" stroke-width="2" stroke-linecap="round"/></svg></span><span class="wx-tx"><small>البداية</small><b id="wxD">—</b></span></button><div class="wx-card wx-fl">'+FLAME+'<b id="wxF">0</b></div></div>'
+'<div id="wxC"><div class="wx-brain">'+BRAIN+'</div><span class="wx-u" id="wxU"></span><div class="wx-n"><b id="wxN">0</b></div></div>'
+'<div class="wx-goal" id="wxG"></div><div class="wx-dots" id="wxDots"></div><div id="wCta"></div><div class="wx-meta" id="wxM"></div>';
$('quranPage').append(w);
$('wBack').innerHTML=I.back;
$('wMenu').innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
$('wBack').onclick=()=>window.hubBack();
const ovMenu=overlay('ovMenu','<div class="menu" id="wMenuList"></div>');
const ovDay=overlay('ovDay','<h3>كيف كان يومك؟</h3><p class="wtxt" id="dTxt"></p><div class="dayopt"><button class="btn" id="dWin">انتصرت</button><button class="btn gray" id="dSlip">تعرضت للزلة</button></div>');
const ovStart=overlay('ovStart','<h3>وقت البداية</h3><div class="frow"><label>التاريخ<input type="date" id="wD"></label><label>الوقت<input type="time" id="wT"></label></div><div class="fact"><button class="btn" id="wDok">حفظ</button><button class="btn gray" id="wDno">إلغاء</button></div>');
const ovReset=overlay('ovReset','<h3>إعادة العدّاد</h3><p class="wtxt" id="wRtxt"></p><div class="fact"><button class="btn red" id="wRok">نعم، ابدأ من جديد</button><button class="btn gray" id="wRno">إلغاء</button></div>');
const ovReason=overlay('ovReason','<h3>سبب قراري</h3><textarea id="wRs" placeholder="اكتب سبب قرارك ليذكّرك في اللحظات الصعبة"></textarea><div class="fact"><button class="btn" id="wRsok">حفظ</button><button class="btn gray" id="wRsno">إلغاء</button></div>');
const ovHist=overlay('ovHist','<h3>سجل المحاولات</h3><div class="hist" id="wHist"></div><div class="fact"><button class="btn gray" id="wHno">إغلاق</button></div>');
const ovHelp=overlay('ovHelp','<h3>خذ نفسًا، هذه اللحظة ستمر</h3><div class="breath"></div><div class="wnext">شهيق ٤ ثوانٍ · زفير ٦ ثوانٍ</div><div class="wreason" id="hBox" style="cursor:default"><small>سبب قراري</small><div id="hReason"></div></div><ol class="wtips"><li>غيّر مكانك الآن، واخرج من الغرفة</li><li>ابتعد عن الهاتف والشاشة</li><li>اغسل وجهك وامشِ بضع دقائق</li></ol><div class="wtimer" id="hTimer"></div><div class="fact"><button class="btn" id="hGo">ابقَ معي ١٠ دقائق</button><button class="btn gray" id="hClose">إغلاق</button></div><div class="wnext">الرغبة ترتفع ثم تضعف مع الوقت. وإن كان الأمر ثقيلًا فتحدّث مع شخص تثق به أو مختص.</div>');
let tm=null;
const _cn=ovHelp.closeNow;
ovHelp.closeNow=()=>{clearInterval(tm);_cn()};
let U=0;
try{U=Math.min(3,Math.max(0,parseInt(localStorage.getItem('waiU'),10)||0))}catch(e){}
const dots=$('wxDots');
for(let i=0;i<4;i++){const b=document.createElement('button');b.setAttribute('aria-label',UN[i][0]);b.onclick=()=>setU(i);dots.append(b)}
function setU(i){U=(i+4)%4;try{localStorage.setItem('waiU',String(U))}catch(e){}tick()}
let sx=null;
$('wxC').addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
$('wxC').addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40)setU(U+(dx<0?1:-1))},{passive:true});
$('wxC').onclick=()=>setU(U+1);
function streak(){
if(S.start==null)return 0;
const d=new Date(),sk=key(S.start);let n=0;
if(S.days[key(d)]==='s')return 0;
if(S.days[key(d)]!=='w')d.setDate(d.getDate()-1);
while(S.days[key(d)]==='w'&&key(d)>=sk){n++;d.setDate(d.getDate()-1)}
return n;
}
function doReset(){
const now=Date.now();
if(S.start!=null){S.hist.push({s:S.start,e:now});S.hist=S.hist.slice(-200);S.best=Math.max(S.best,now-S.start);S.resets++}
S.start=now;S.rs=[];
}
function setDay(v){
const k=key(),old=S.days[k];
if(S.lock===k){toast('سُجّل اليوم نهائيًا بعد إعادة العدّاد');return}
if(old===v)return;
if(old==='s')S.rs=S.rs.filter(x=>x!==k);
S.days[k]=v;
if(v==='s')S.rs.push(k);
if(S.rs.length>3){
doReset();S.lock=k;save();render();
toast('تكررت الزلات فبدأ العدّاد من جديد. مدتك السابقة محفوظة، وأنت قادر على البداية.');
return;
}
save();render();
toast(v==='w'?'أحسنت، يوم آخر من الثبات':'سُجّلت. لا بأس، المهم أن تكمل الطريق');
}
function openDay(){
const st=S.days[key()];
$('dTxt').textContent=st?'سجّلت اليوم: '+(st==='w'?'انتصرت':'تعرضت للزلة')+'. يمكنك تغيير اختيارك اليوم.':'';
ovDay.openNow();
}
$('dWin').onclick=()=>{ovDay.close();setDay('w')};
$('dSlip').onclick=()=>{ovDay.close();setDay('s')};
function openStart(){
const d=new Date(S.start||Date.now());
$('wD').value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
$('wT').value=pad(d.getHours())+':'+pad(d.getMinutes());
ovStart.openNow();
}
$('wxS').onclick=()=>{if(S.start!=null)openStart()};
$('wDno').onclick=ovStart.close;
$('wDok').onclick=()=>{
const d=$('wD').value,t=$('wT').value||'00:00';
const ms=d?new Date(d+'T'+t+':00').getTime():NaN;
if(isNaN(ms)||ms>Date.now()){toast('اختر وقتًا صحيحًا لا يتجاوز الآن');return}
S.start=ms;save();ovStart.close();render();
};
function openReset(){
$('wRtxt').textContent='لا بأس، فالسقوط لا يمحو ما أنجزت. ستُسجَّل مدتك الأخيرة ('+dw(Math.floor((Date.now()-S.start)/DAY))+') في سجلك، ثم يبدأ العدّاد من جديد.';
ovReset.openNow();
}
$('wRno').onclick=ovReset.close;
$('wRok').onclick=()=>{doReset();save();ovReset.close();render();toast('بداية جديدة. ما حققته محفوظ، وأنت قادر على المتابعة.')};
function openReason(){$('wRs').value=S.reason||'';ovReason.openNow()}
$('wRsno').onclick=ovReason.close;
$('wRsok').onclick=()=>{S.reason=$('wRs').value.trim().slice(0,2000);save();ovReason.close();render()};
function openHist(){
const h=$('wHist');h.innerHTML='';
const row=(a,b)=>{const d=document.createElement('div'),x=document.createElement('span'),y=document.createElement('small');x.textContent=a;y.textContent=b;d.append(x,y);h.append(d)};
const f=t=>new Date(t).toLocaleDateString('ar',{day:'numeric',month:'short'});
if(S.start!=null)row('الحالية: '+dw(Math.floor((Date.now()-S.start)/DAY)),'منذ '+f(S.start));
S.hist.slice().reverse().forEach(x=>row(dw(Math.floor((x.e-x.s)/DAY)),f(x.s)+' - '+f(x.e)));
if(!h.children.length){const d=document.createElement('div');d.textContent='لا توجد محاولات بعد';h.append(d)}
ovHist.openNow();
}
$('wHno').onclick=ovHist.close;
function openHelp(){
$('hReason').textContent=S.reason||'';
$('hBox').style.display=S.reason?'':'none';
$('hTimer').textContent='';
ovHelp.openNow();
}
$('hClose').onclick=ovHelp.close;
$('hGo').onclick=()=>{
clearInterval(tm);let left=600;
const upd=()=>{$('hTimer').textContent=ar(pad(Math.floor(left/60)))+':'+ar(pad(left%60))};
upd();
tm=setInterval(()=>{left--;if(left<=0){clearInterval(tm);$('hTimer').textContent='';toast('أحسنت، مرّت عشر دقائق وأنت ثابت');return}upd()},1000);
};
function openMenu(){
const m=$('wMenuList');m.innerHTML='';
const add=(t,cls,f)=>{const b=document.createElement('button');if(cls)b.className=cls;b.textContent=t;b.onclick=()=>{ovMenu.closeNow();f()};m.append(b)};
if(S.start!=null)add('تعديل وقت البداية','',openStart);
add('سبب قراري','',openReason);
add('سجل المحاولات','',openHist);
if(S.start!=null)add('إعادة العدّاد','red',openReset);
ovMenu.openNow();
}
$('wMenu').onclick=openMenu;
function render(){
const has=S.start!=null,st=S.days[key()],c=$('wCta');
$('wxD').textContent=has?key(S.start):'—';
$('wxF').textContent=String(streak());
const d=has?(Date.now()-S.start)/DAY:0,nx=MS.find(x=>x>d);
$('wxG').textContent=!has?'ابدأ رحلتك لتبدأ العدّ':nx?'الهدف القادم: '+dw(nx):'تجاوزت كل الأهداف، استمر';
c.innerHTML='';
const btn=(t,cls,f,ic)=>{const b=document.createElement('button');b.className=cls;if(ic){const s=document.createElement('span');s.innerHTML=ic;b.append(s)}b.append(document.createTextNode(t));b.onclick=f;c.append(b)};
if(!has){btn('ابدأ رحلتك الآن','wx-main',()=>{S.start=Date.now();S.rs=[];save();render()});btn('بدأت قبل فترة','wx-link',openStart)}
else{btn(st?'تم تسجيل اليوم':'كيف كان يومك؟','wx-main'+(st?' done':''),openDay,CHK);btn('أحتاج مساعدة الآن','wx-link',openHelp)}
const p=[];
if(has){
p.push('أفضل مدة: '+dw(Math.floor(Math.max(S.best,Date.now()-S.start)/DAY)));
if(S.rs.length)p.push('الزلات في هذه المحاولة: '+ar(S.rs.length)+' من ٣');
if(S.resets)p.push('أعدت العدّاد '+ar(S.resets)+(S.resets===1?' مرة':S.resets===2?' مرتين':' مرات'));
}
$('wxM').textContent=p.join(' · ');
tick();
}
let lk=key();
function tick(){
if(w.style.display==='none')return;
if(key()!==lk){lk=key();render();return}
const ms=S.start!=null?Math.max(0,Date.now()-S.start):0;
$('wxU').textContent=UN[U][0];
$('wxN').textContent=String(Math.floor(ms/UN[U][1]));
Array.from(dots.children).forEach((b,i)=>{b.className=i===U?'on':''});
}
document.addEventListener('hubpage',e=>{document.body.classList.toggle('wxbg',e.detail==='wai');if(e.detail==='wai')render()});
setInterval(tick,1000);
})();
