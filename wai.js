(function(){
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const pad=n=>String(n).padStart(2,'0');
const DAY=86400000,MS=[1,3,7,14,30,60,90,180,365],CIR=628.3;
let S={start:null,best:0,resets:0,hist:[],reason:''};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('wai')||'{}'))}catch(e){}
const save=()=>localStorage.setItem('wai',JSON.stringify(S));
function dw(n){return n===1?'يوم':n===2?'يومان':(n>=3&&n<=10)?'أيام':'يوماً'}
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
const w=document.createElement('div');w.id='qWai';w.style.display='none';
w.innerHTML='<div class="subhead"><button class="icon" id="wBack" aria-label="رجوع"></button><h1>واعي</h1></div><div class="wring"><svg viewBox="0 0 240 240"><circle class="tr" cx="120" cy="120" r="100" fill="none" stroke-width="12"/><circle class="pr" id="wPr" cx="120" cy="120" r="100" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="628.3" stroke-dashoffset="628.3"/></svg><div class="wmid"><b id="wDays">٠</b><span id="wUnit"></span></div></div><div class="wclock" id="wClock"></div><div class="wnext" id="wNext"></div><div class="wstats"><div class="wst"><b id="wBest">٠</b><span>أفضل مدة (بالأيام)</span></div><div class="wst"><b id="wRes">٠</b><span>مرات إعادة العدّاد</span></div></div><div class="wreason" id="wReason"></div><div class="wms" id="wMs"></div><div class="wact" id="wAct"></div>';
$('quranPage').append(w);
$('wBack').innerHTML=I.back;
$('wBack').onclick=()=>window.hubBack();
const ovStart=overlay('ovStart','<h3>وقت البداية</h3><div class="frow"><label>التاريخ<input type="date" id="wD"></label><label>الوقت<input type="time" id="wT"></label></div><div class="fact"><button class="btn" id="wDok">حفظ</button><button class="btn gray" id="wDno">إلغاء</button></div>');
const ovReset=overlay('ovReset','<h3>إعادة العدّاد</h3><p class="wtxt" id="wRtxt"></p><div class="fact"><button class="btn red" id="wRok">نعم، ابدأ من جديد</button><button class="btn gray" id="wRno">إلغاء</button></div>');
const ovReason=overlay('ovReason','<h3>سبب قراري</h3><textarea id="wRs" placeholder="اكتب سبب قرارك ليذكّرك في اللحظات الصعبة"></textarea><div class="fact"><button class="btn" id="wRsok">حفظ</button><button class="btn gray" id="wRsno">إلغاء</button></div>');
const ovHelp=overlay('ovHelp','<h3>خذ نفساً، هذه اللحظة ستمر</h3><div class="breath"></div><div class="wnext">شهيق ٤ ثوانٍ، ثم زفير ٦ ثوانٍ</div><div class="wreason" id="hBox" style="cursor:default"><small>سبب قراري</small><div id="hReason"></div></div><ol class="wtips"><li>غيّر مكانك الآن، واخرج من الغرفة</li><li>ابتعد عن الشاشة، واترك الهاتف بعيداً عنك</li><li>اغسل وجهك وامشِ أو تمرّن بضع دقائق</li><li>تواصل مع صديق أو شخص تثق به</li><li>اكتب ما تشعر به في ملاحظة</li></ol><div class="wtimer" id="hTimer"></div><div class="fact"><button class="btn" id="hGo">ابقَ معي ١٠ دقائق</button><button class="btn gray" id="hClose">إغلاق</button></div><div class="wnext">الرغبة غالباً ترتفع ثم تضعف مع الوقت. وإن كان الأمر صعباً فالحديث مع مختص أو شخص موثوق يساعد.</div>');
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
  $('wRtxt').textContent='لا بأس، فالسقوط لا يمحو ما أنجزت. ستُسجَّل مدتك الأخيرة ('+ar(d)+' '+dw(d)+') في سجلك، ثم يبدأ العدّاد من جديد.';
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
function render(){
  const has=S.start!=null;
  const rb=$('wReason');rb.innerHTML='<small>سبب قراري</small>';
  const rt=document.createElement('div');
  rt.textContent=S.reason||'اضغط هنا لتكتب سبب قرارك ليذكّرك في اللحظات الصعبة';
  if(!S.reason)rt.style.color='var(--muted)';
  rb.append(rt);
  const ms=$('wMs');ms.innerHTML='';
  MS.forEach(m=>{const c=document.createElement('span');c.className='wm';c.dataset.m=m;c.textContent=ar(m)+' '+dw(m);ms.append(c)});
  const a=$('wAct');a.innerHTML='';
  const btn=(t,cls,f)=>{const b=document.createElement('button');b.className='btn '+cls;b.textContent=t;b.onclick=f;a.append(b)};
  if(!has){
    btn('ابدأ العدّاد الآن','',()=>{S.start=Date.now();save();render()});
    btn('بدأت قبل فترة','gray',openStart);
  }else{
    btn('أحتاج مساعدة الآن','',openHelp);
    btn('تعديل وقت البداية','gray',openStart);
    btn('إعادة العدّاد','red',openReset);
  }
  tick();
}
function tick(){
  if(w.style.display==='none')return;
  const has=S.start!=null,ms=has?Math.max(0,Date.now()-S.start):0,d=ms/DAY,days=Math.floor(d);
  $('wDays').textContent=ar(days);
  $('wUnit').textContent=has?(days===0?'يوم':dw(days)):'لم تبدأ بعد';
  $('wClock').textContent=has?ar(pad(Math.floor(ms%DAY/3600000)))+':'+ar(pad(Math.floor(ms%3600000/60000)))+':'+ar(pad(Math.floor(ms%60000/1000))):'';
  const nx=MS.find(x=>x>d);
  let p=has?1:0;
  if(has&&nx){const pv=MS.filter(x=>x<=d).pop()||0;p=(d-pv)/(nx-pv)}
  $('wPr').style.strokeDashoffset=CIR*(1-p);
  const left=nx?Math.ceil(nx-d):0;
  $('wNext').textContent=!has?'اضغط "ابدأ العدّاد الآن" لتبدأ رحلتك':nx?'الهدف القادم: '+ar(nx)+' '+dw(nx)+' (يتبقى '+ar(left)+' '+dw(left)+')':'أتممت جميع الأهداف، استمر';
  $('wBest').textContent=ar(Math.floor(Math.max(S.best,ms)/DAY));
  $('wRes').textContent=ar(S.resets);
  document.querySelectorAll('#wMs .wm').forEach(c=>c.classList.toggle('on',has&&d>=+c.dataset.m));
}
$('wReason').onclick=openReason;
render();
setInterval(tick,1000);
})();
