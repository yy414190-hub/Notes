(function(){
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const pad=n=>String(n).padStart(2,'0');
const DAY=86400000,MS=[1,3,7,14,30,60,90,180,365],CIR=678.6;
let S={start:null,best:0,resets:0,hist:[],reason:''};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('wai')||'{}'))}catch(e){}
S.start=(typeof S.start==='number'&&S.start>0)?S.start:null;
S.best=+S.best>0?+S.best:0;S.resets=+S.resets>0?Math.floor(+S.resets):0;
S.hist=(Array.isArray(S.hist)?S.hist:[]).filter(x=>x&&typeof x.s==='number'&&typeof x.e==='number'&&x.e>=x.s);
S.reason=String(S.reason||'').slice(0,2000);
const save=()=>localStorage.setItem('wai',JSON.stringify(S));
const dw=n=>n>=3&&n<=10?'أيام':'يوماً';
const fd=n=>n===1?'يوم واحد':n===2?'يومان':ar(n)+' '+dw(n);
function overlay(id,html){
  const el=document.createElement('div');el.id=id;el.className='ov';
  el.innerHTML='<div class="fsheet">'+html+'</div>';
  document.body.append(el);
  const o={isOpen:()=>el.classList.contains('open')};
  o.openNow=()=>{el.classList.add('open');history.pushState({ui:id},'')};
  o.closeNow=()=>el.classList.remove('open');
  o.close=()=>{if(history.state&&history.state.ui===id)history.back();else o.closeNow()};
  window.addEventListener('popstate',e=>{if(o.isOpen()){o.closeNow();e.stopImmediatePropagation()}},true);
  (window.backHooks=window.backHooks||[]).push(()=>{if(o.isOpen()){o.closeNow();return true}return false});
  el.addEventListener('click',e=>{if(e.target===el)o.close()});
  return o;
}
const w=document.createElement('div');w.id='qWai';w.className='qpage wa';w.dataset.id='wai';w.style.display='none';
w.innerHTML='<div class="wa-top"><button class="icon" id="wBack" aria-label="رجوع"></button><h1>واعي</h1><button class="icon" id="wMenu" aria-label="المزيد"></button></div><div class="wa-ring"><svg viewBox="0 0 240 240"><circle class="tr" cx="120" cy="120" r="108" fill="none" stroke-width="8"/><circle class="pr" id="wPr" cx="120" cy="120" r="108" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="678.6" stroke-dashoffset="678.6"/></svg><div class="wa-mid"><b id="wDays">٠</b><span id="wUnit"></span></div></div><div class="wa-clock" id="wClock"></div><div class="wa-goal" id="wGoal"></div><div class="wa-meta" id="wMeta"></div><div class="wa-cta" id="wCta"></div>';
$('quranPage').append(w);
$('wBack').innerHTML=I.back;
$('wMenu').innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
$('wBack').onclick=()=>window.hubBack();
const ovMenu=overlay('ovMenu','<div class="menu" id="wMenuList"></div>');
const ovStart=overlay('ovStart','<h3>وقت البداية</h3><div class="frow"><label>التاريخ<input type="date" id="wD"></label><label>الوقت<input type="time" id="wT"></label></div><div class="fact"><button class="btn" id="wDok">حفظ</button><button class="btn gray" id="wDno">إلغاء</button></div>');
const ovReset=overlay('ovReset','<h3>إعادة العدّاد</h3><p class="wtxt" id="wRtxt"></p><div class="fact"><button class="btn red" id="wRok">نعم، ابدأ من جديد</button><button class="btn gray" id="wRno">إلغاء</button></div>');
const ovReason=overlay('ovReason','<h3>سبب قراري</h3><textarea id="wRs" placeholder="اكتب سبب قرارك ليذكّرك في اللحظات الصعبة"></textarea><div class="fact"><button class="btn" id="wRsok">حفظ</button><button class="btn gray" id="wRsno">إلغاء</button></div>');
const ovHist=overlay('ovHist','<h3>سجل المحاولات</h3><div class="hist" id="wHist"></div><div class="fact"><button class="btn gray" id="wHno">إغلاق</button></div>');
const ovHelp=overlay('ovHelp','<h3>خذ نفساً، هذه اللحظة ستمر</h3><div class="breath"></div><div class="wnext">شهيق ٤ ثوانٍ · زفير ٦ ثوانٍ</div><div class="wreason" id="hBox" style="cursor:default"><small>سبب قراري</small><div id="hReason"></div></div><ol class="wtips"><li>غيّر مكانك الآن، واخرج من الغرفة</li><li>ابتعد عن الهاتف والشاشة</li><li>اغسل وجهك وامشِ بضع دقائق</li></ol><div class="wtimer" id="hTimer"></div><div class="fact"><button class="btn" id="hGo">ابقَ معي ١٠ دقائق</button><button class="btn gray" id="hClose">إغلاق</button></div><div class="wnext">الرغبة ترتفع ثم تضعف مع الوقت. وإن كان الأمر ثقيلاً فتحدّث مع شخص تثق به أو مختص.</div>');
let tm=null;
const _cn=ovHelp.closeNow;
ovHelp.closeNow=()=>{clearInterval(tm);_cn()};
function openStart(){
  const d=new Date(S.start||Date.now());
  $('wD').value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  $('wT').value=pad(d.getHours())+':'+pad(d.getMinutes());
  ovStart.openNow();
}
$('wDno').onclick=ovStart.close;
$('wDok').onclick=()=>{
  const d=$('wD').value,t=$('wT').value||'00:00';
  const ms=d?new Date(d+'T'+t+':00').getTime():NaN;
  if(isNaN(ms)||ms>Date.now()){toast('اختر وقتاً صحيحاً لا يتجاوز الآن');return}
  S.start=ms;save();ovStart.close();render();
};
function openReset(){
  const d=Math.floor((Date.now()-S.start)/DAY);
  $('wRtxt').textContent='لا بأس، فالسقوط لا يمحو ما أنجزت. ستُسجَّل مدتك الأخيرة ('+fd(d)+') في سجلك، ثم يبدأ العدّاد من جديد.';
  ovReset.openNow();
}
$('wRno').onclick=ovReset.close;
$('wRok').onclick=()=>{
  const now=Date.now();
  if(S.start!=null){S.hist.push({s:S.start,e:now});S.best=Math.max(S.best,now-S.start);S.resets++}
  S.start=now;save();ovReset.close();render();
  toast('بداية جديدة. ما حققته محفوظ، وأنت قادر على المتابعة');
};
function openReason(){$('wRs').value=S.reason||'';ovReason.openNow()}
$('wRsno').onclick=ovReason.close;
$('wRsok').onclick=()=>{S.reason=$('wRs').value.trim();save();ovReason.close();render()};
function openHist(){
  const h=$('wHist');h.innerHTML='';
  const row=(a,b)=>{const d=document.createElement('div');const x=document.createElement('span');x.textContent=a;const y=document.createElement('small');y.textContent=b;d.append(x,y);h.append(d)};
  const f=t=>new Date(t).toLocaleDateString('ar',{day:'numeric',month:'short'});
  if(S.start!=null)row('الحالية: '+fd(Math.floor((Date.now()-S.start)/DAY)),'منذ '+f(S.start));
  S.hist.slice().reverse().forEach(x=>row(fd(Math.floor((x.e-x.s)/DAY)),f(x.s)+' - '+f(x.e)));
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
  add('تعديل وقت البداية','',openStart);
  add('سبب قراري','',openReason);
  add('سجل المحاولات','',openHist);
  if(S.start!=null)add('إعادة العدّاد','red',openReset);
  ovMenu.openNow();
}
$('wMenu').onclick=openMenu;
function render(){
  const has=S.start!=null,c=$('wCta');
  c.innerHTML='';
  const btn=(t,cls,f)=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.onclick=f;c.append(b)};
  if(has)btn('أحتاج مساعدة الآن','wa-btn',openHelp);
  else{btn('ابدأ رحلتك الآن','wa-btn',()=>{S.start=Date.now();save();render()});btn('بدأت قبل فترة','wa-link',openStart)}
  tick();
}
function tick(){
  if(w.style.display==='none')return;
  const has=S.start!=null,ms=has?Math.max(0,Date.now()-S.start):0,d=ms/DAY,days=Math.floor(d);
  $('wDays').textContent=ar(days);
  $('wUnit').textContent=has?(days===1?'يوم':'أيام'):'ابدأ رحلتك';
  $('wClock').textContent=has?ar(pad(Math.floor(ms%DAY/3600000)))+':'+ar(pad(Math.floor(ms%3600000/60000)))+':'+ar(pad(Math.floor(ms%60000/1000))):'';
  const nx=MS.find(x=>x>d);
  let p=0;
  if(has){if(nx){const pv=MS.filter(x=>x<=d).pop()||0;p=(d-pv)/(nx-pv)}else p=1}
  $('wPr').style.strokeDashoffset=CIR*(1-p);
  $('wGoal').textContent=!has?'اضغط "ابدأ رحلتك الآن" لتبدأ':nx?'الهدف القادم · '+fd(nx):'تجاوزت كل الأهداف، استمر';
  const best=Math.floor(Math.max(S.best,ms)/DAY);
  $('wMeta').textContent=has?'أفضل مدة · '+fd(best)+(S.resets?' · أعدت العدّاد '+ar(S.resets)+(S.resets===1?' مرة':' مرات'):''):'';
}
document.addEventListener('hubpage',e=>{if(e.detail==='wai')render()});
setInterval(tick,1000);
})();
