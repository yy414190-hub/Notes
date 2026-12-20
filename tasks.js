(function(){
const tp=$('tasksPage');
let tasks=[];
try{tasks=JSON.parse(localStorage.getItem('tasks')||'[]')}catch(e){tasks=[]}
tasks=(Array.isArray(tasks)?tasks:[]).filter(t=>t&&typeof t==='object'&&typeof t.title==='string').map(t=>Object.assign({},t,{title:t.title.slice(0,500),note:String(t.note||'').slice(0,5000),pri:[0,1,2,3].indexOf(+t.pri)>=0?+t.pri:0,rep:['none','daily','weekly'].indexOf(t.rep)>=0?t.rep:'none',date:/^\d{4}-\d{2}-\d{2}$/.test(t.date||'')?t.date:'',time:/^\d{2}:\d{2}$/.test(t.time||'')?t.time:'',remind:(t.remind===undefined||['','0','10','60','1440'].indexOf(String(t.remind))>=0)?t.remind:''}));
let view='today',cal=new Date(),selDay=null,editing=null,pri=0,rep='none';
const save=()=>{localStorage.setItem('tasks',JSON.stringify(tasks));if(window.syncReminders)window.syncReminders()};
const uid=()=>Math.random().toString(36).slice(2);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const PRI=[['بدون','#9aa0a6'],['منخفضة','#22c55e'],['متوسطة','#f97316'],['عالية','#ef4444']];
const REP=[['none','بدون تكرار'],['daily','يومي'],['weekly','أسبوعي']];
const CHK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
Object.assign(I,{cal:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>'});
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayS=()=>ymd(new Date());
const nowT=()=>pad(new Date().getHours())+':'+pad(new Date().getMinutes());
function addDays(s,n){const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return ymd(d)}
function diffDays(a,b){return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000)}
function fmtD(s){return new Date(s+'T00:00:00').toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'})}
function fmtT(t){return new Date('1970-01-01T'+t+':00').toLocaleTimeString('ar',{hour:'numeric',minute:'2-digit'})}
const cmp=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99:99').localeCompare(b.time||'99:99');
function nextDate(t){
  const step=t.rep==='weekly'?7:1,td=todayS();
  let d=addDays(t.date,step);
  while(d<=td)d=addDays(d,step);
  return d;
}
function complete(t){
  if(t.rep!=='none'&&t.date){t.date=nextDate(t);toast('تم، والمهمة القادمة: '+fmtD(t.date))}
  else{t.done=true;t.doneAt=Date.now();toast('أُنجزت المهمة')}
  save();render();
}
function uncomplete(t){t.done=false;delete t.doneAt;save();render()}
function clearDone(){if(confirm('حذف كل المهام المنجزة نهائياً؟')){tasks=tasks.filter(t=>!t.done);save();render()}}
function occurs(t,s){
  if(t.done||!t.date)return false;
  if(t.date===s)return true;
  if(s<t.date)return false;
  if(t.rep==='daily')return true;
  if(t.rep==='weekly')return diffDays(t.date,s)%7===0;
  return false;
}
function groups(){
  const td=todayS(),pend=tasks.filter(t=>!t.done).sort(cmp);
  if(view==='today')return [{l:'متأخرة',c:'late',i:pend.filter(t=>t.date&&t.date<td)},{l:'اليوم',i:pend.filter(t=>t.date===td)}];
  if(view==='upcoming'){
    const m={},g=[];
    pend.filter(t=>t.date&&t.date>td).forEach(t=>{(m[t.date]=m[t.date]||[]).push(t)});
    Object.keys(m).sort().forEach(d=>g.push({l:fmtD(d),i:m[d]}));
    g.push({l:'بدون موعد',i:pend.filter(t=>!t.date)});
    return g;
  }
  return [{l:'',i:tasks.filter(t=>t.done).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0))}];
}
function taskEl(t){
  const d=document.createElement('div');d.className='task'+(t.done?' done':'');
  d.style.setProperty('--pc',PRI[t.pri||0][1]);
  if(!t.done&&t.date&&(t.date<todayS()||(t.date===todayS()&&t.time&&t.time<nowT())))d.classList.add('late');
  const c=document.createElement('button');c.className='chk';c.setAttribute('aria-label','إنجاز');
  c.innerHTML=t.done?CHK:'';
  c.onclick=e=>{e.stopPropagation();if(t.done)uncomplete(t);else complete(t)};
  const b=document.createElement('div');b.className='tbody';
  const h=document.createElement('div');h.className='ttl';h.textContent=t.title;b.append(h);
  const ps=[];
  if(t.date)ps.push(t.date===todayS()?'اليوم':fmtD(t.date));
  if(t.time)ps.push(fmtT(t.time));
  if(t.rep==='daily')ps.push('يومي');
  if(t.rep==='weekly')ps.push('أسبوعي');
  if(t.remind!==undefined&&t.remind!=='')ps.push('تنبيه');
  if(ps.length){const m=document.createElement('div');m.className='tmeta';m.textContent=ps.join(' • ');b.append(m)}
  if(t.note){const n=document.createElement('div');n.className='tnote';n.textContent=t.note;b.append(n)}
  d.append(c,b);d.onclick=()=>openForm(t);
  return d;
}
function renderCal(l){
  const y=cal.getFullYear(),m=cal.getMonth(),td=todayS();
  const head=document.createElement('div');head.className='chd';
  const pv=document.createElement('button');pv.className='icon';pv.innerHTML=I.back;
  const nx=document.createElement('button');nx.className='icon';nx.innerHTML=I.fwd;
  const tt=document.createElement('b');tt.textContent=new Date(y,m,1).toLocaleDateString('ar',{month:'long',year:'numeric'});
  pv.onclick=()=>{cal=new Date(y,m-1,1);render()};
  nx.onclick=()=>{cal=new Date(y,m+1,1);render()};
  head.append(pv,tt,nx);l.append(head);
  const g=document.createElement('div');g.className='cgrid';
  ['سبت','أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة'].forEach(w=>{const c=document.createElement('div');c.className='cw';c.textContent=w;g.append(c)});
  const off=(new Date(y,m,1).getDay()+1)%7,dim=new Date(y,m+1,0).getDate();
  for(let i=0;i<off;i++)g.append(document.createElement('div'));
  for(let d=1;d<=dim;d++){
    const s=y+'-'+pad(m+1)+'-'+pad(d);
    const c=document.createElement('button');c.className='cd'+(s===td?' today':'')+(s===selDay?' sel':'');
    const num=document.createElement('span');num.textContent=ar(d);c.append(num);
    const its=tasks.filter(t=>occurs(t,s));
    if(its.length){const dots=document.createElement('div');dots.className='dots';its.slice(0,3).forEach(t=>{const i=document.createElement('i');i.style.background=PRI[t.pri||0][1];dots.append(i)});c.append(dots)}
    c.onclick=()=>{selDay=s;render()};
    g.append(c);
  }
  l.append(g);
  if(!selDay)return;
  const h=document.createElement('div');h.className='tgh';h.textContent=fmtD(selDay);l.append(h);
  const its=tasks.filter(t=>occurs(t,selDay)||(t.done&&t.date===selDay)).sort(cmp);
  its.forEach(t=>l.append(taskEl(t)));
  if(!its.length){const e=document.createElement('div');e.className='empty';e.style.margin='20px 0';e.textContent='لا مهام في هذا اليوم';l.append(e)}
  const ad=document.createElement('button');ad.className='btn';ad.textContent='＋ مهمة في هذا اليوم';ad.onclick=()=>openForm(null,selDay);l.append(ad);
}
function render(){
  $('tCal').classList.toggle('act',view==='cal');
  tp.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
  const l=$('tlist');l.innerHTML='';
  if(view==='cal'){renderCal(l);return}
  let n=0;
  groups().forEach(g=>{
    if(!g.i.length)return;
    n+=g.i.length;
    if(g.l){const h=document.createElement('div');h.className='tgh'+(g.c?' '+g.c:'');h.textContent=g.l;l.append(h)}
    g.i.forEach(t=>l.append(taskEl(t)));
  });
  if(!n){l.innerHTML='<div class="empty">'+({today:'لا مهام لليوم',upcoming:'لا توجد مهام قادمة',done:'لا توجد مهام منجزة'})[view]+'</div>';return}
  if(view==='done'){const x=document.createElement('button');x.className='btn red';x.textContent='حذف المنجزة';x.style.marginTop='12px';x.onclick=clearDone;l.append(x)}
}
tp.innerHTML='<div class="thead"><h1>المهام</h1><div class="tact"><button class="icon" id="tCal" aria-label="calendar"></button><button class="btn" id="tAdd">＋ مهمة</button></div></div><div class="seg full"><button data-v="today">اليوم</button><button data-v="upcoming">القادمة</button><button data-v="done">المنجزة</button></div><div id="tlist"></div>';
$('tCal').innerHTML=I.cal;
const fm=document.createElement('div');fm.id='tform';
fm.innerHTML='<div class="fsheet"><h3 id="ftitle"></h3><input id="fT" placeholder="عنوان المهمة"><textarea id="fN" placeholder="ملاحظة (اختياري)"></textarea><div class="frow"><label>التاريخ<input type="date" id="fD"></label><label>الوقت<input type="time" id="fH"></label></div><div class="flbl">الأولوية</div><div class="chips" id="fP"></div><div class="flbl">التكرار</div><div class="chips" id="fR"></div><div class="fact"><button class="btn" id="fS">حفظ</button><button class="btn gray" id="fC">إلغاء</button><button class="btn red" id="fX">حذف</button></div></div>';
document.body.append(fm);
function drawChips(){
  const p=$('fP');p.innerHTML='';
  PRI.forEach((x,i)=>{const b=document.createElement('button');b.className='chip'+(i===pri?' on':'');b.innerHTML='<i style="background:'+x[1]+'"></i>'+x[0];b.onclick=()=>{pri=i;drawChips()};p.append(b)});
  const r=$('fR');r.innerHTML='';
  REP.forEach(x=>{const b=document.createElement('button');b.className='chip'+(x[0]===rep?' on':'');b.textContent=x[1];b.onclick=()=>{rep=x[0];drawChips()};r.append(b)});
}
function openForm(t,day){
  editing=t||null;
  $('ftitle').textContent=t?'تعديل المهمة':'مهمة جديدة';
  $('fT').value=t?t.title:'';$('fN').value=t?(t.note||''):'';
  $('fD').value=t?(t.date||''):(day||'');$('fH').value=t?(t.time||''):'';
  pri=t?(t.pri||0):0;rep=t?(t.rep||'none'):'none';
  $('fX').style.display=t?'':'none';
  drawChips();fm.classList.add('open');
  if(!t)setTimeout(()=>$('fT').focus(),50);
}
$('fC').onclick=closeForm;
$('fX').onclick=()=>{if(editing&&confirm('حذف هذه المهمة؟')){tasks=tasks.filter(t=>t!==editing);save();closeForm();render()}};
fm.onclick=e=>{if(e.target===fm)closeForm()};
$('tAdd').onclick=()=>openForm(null);
tp.querySelectorAll('.seg button').forEach(b=>{b.onclick=()=>{view=b.dataset.v;render()}});
$('tCal').onclick=()=>{view=view==='cal'?'today':'cal';render()};
const _st=showTab;
showTab=function(t){_st(t);if(t==='tasks')render()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
render();
const _of=openForm;
openForm=function(t,day){_of(t,day);history.pushState({ui:'form'},'')};
function closeFormNow(){fm.classList.remove('open')}
function closeForm(){if(history.state&&history.state.ui==='form')history.back();else closeFormNow()}
$('tCal').onclick=()=>{
  if(view==='cal'){if(history.state&&history.state.ui==='cal')history.back();else{view='today';render()}}
  else{view='cal';render();history.pushState({ui:'cal'},'')}
};
window.addEventListener('popstate',e=>{
  if(fm.classList.contains('open')){closeFormNow();e.stopImmediatePropagation();return}
  if(tab==='tasks'&&view==='cal'){view='today';render();e.stopImmediatePropagation()}
},true);
(window.backHooks=window.backHooks||[]).push(()=>{
  if(fm.classList.contains('open')){closeFormNow();return true}
  if(tab==='tasks'&&view==='cal'){view='today';render();return true}
  return false;
});
const _st2=showTab;
showTab=function(t){if(t!=='tasks'&&view==='cal')view='today';_st2(t)};
let rem='';
const REM=[['','بدون'],['0','في الموعد'],['10','قبل ١٠ دقائق'],['60','قبل ساعة'],['1440','قبل يوم']];
const rlb=document.createElement('div');rlb.className='flbl';rlb.textContent='التنبيه (اختياري)';
const rrow=document.createElement('div');rrow.id='fRem';rrow.className='chips';
$('fR').after(rlb,rrow);
function drawRem(){
  rrow.innerHTML='';
  REM.forEach(x=>{const b=document.createElement('button');b.className='chip'+(x[0]===rem?' on':'');b.textContent=x[1];b.onclick=()=>{rem=x[0];drawRem()};rrow.append(b)});
}
const _of2=openForm;
openForm=function(t,day){_of2(t,day);rem=(t&&t.remind!==undefined&&t.remind!=='')?String(t.remind):'';drawRem()};
$('fS').onclick=()=>{
  const title=$('fT').value.trim();
  if(!title){toast('اكتب عنوان المهمة');return}
  let date=$('fD').value,time=$('fH').value;
  if(rem!==''){if(!date)date=todayS();if(!time)time='09:00'}
  else if(!date&&(time||rep!=='none'))date=todayS();
  const o={title:title,note:$('fN').value.trim(),date:date,time:time,pri:pri,rep:rep,remind:rem};
  if(editing)Object.assign(editing,o);else tasks.push(Object.assign({id:uid(),done:false},o));
  save();closeForm();render();
  if(rem!=='')window.ensureNotif&&window.ensureNotif();else toast('تم الحفظ');
};
window.getTasks=()=>tasks;
})();
