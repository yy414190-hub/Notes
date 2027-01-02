const I={
sun:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
moon:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
plus:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
trash:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
};
const $=id=>document.getElementById(id);
const DAY=86400000,KEEP=60;
const uid=()=>Math.random().toString(36).slice(2);
let notes=jget('notes',[]).map(n=>typeof n==='string'?{id:uid(),title:'',body:n,time:Date.now()}:n).map(cleanNote).filter(Boolean);
let trash=jget('trash',[]).map(cleanNote).filter(Boolean);
let cur=null,timer=null,tt=null;
function save(){localStorage.setItem('notes',JSON.stringify(notes));localStorage.setItem('trash',JSON.stringify(trash))}
function purge(){const lim=Date.now()-KEEP*DAY;trash=trash.filter(t=>t.deletedAt>lim);save()}
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2000)}
function fmt(t){const d=new Date(t);return d.toLocaleDateString('ar',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'})}
function daysLeft(t){return Math.max(1,Math.ceil((t.deletedAt+KEEP*DAY-Date.now())/DAY))}
function updateBadge(){
  const b=$('trashBtn');
  b.querySelectorAll('.badge').forEach(x=>x.remove());
  if(trash.length){const s=document.createElement('span');s.className='badge';s.textContent=trash.length;b.append(s)}
}
function toTrash(n){
  notes=notes.filter(x=>x!==n);
  trash.unshift({...n,deletedAt:Date.now()});
  save();updateBadge();toast('نُقلت إلى المحذوفات');
}
function renderTrash(){
  const l=$('trashList');l.innerHTML='';
  $('emptyBtn').style.display=trash.length?'':'none';
  if(!trash.length){l.innerHTML='<div class="empty">سلة المحذوفات فارغة</div>';return}
  trash.forEach(t=>{
    const d=document.createElement('div');d.className='tnote';
    const h=document.createElement('h3');h.textContent=t.title||'بدون عنوان';
    const p=document.createElement('p');p.textContent=t.body;
    const s=document.createElement('small');s.textContent='يُحذف نهائياً بعد '+daysLeft(t)+' يوم';
    const a=document.createElement('div');a.className='acts';
    const r=document.createElement('button');r.className='btn';r.textContent='استرجاع';
    r.onclick=()=>{trash=trash.filter(x=>x!==t);const {deletedAt,...n}=t;n.time=Date.now();notes.unshift(n);save();updateBadge();renderTrash();render();toast('تم الاسترجاع')};
    const f=document.createElement('button');f.className='btn red';f.textContent='حذف نهائي';
    f.onclick=()=>{if(confirm('سيُحذف نهائياً ولا يمكن استرجاعه. متأكد؟')){trash=trash.filter(x=>x!==t);save();updateBadge();renderTrash()}};
    a.append(r,f);d.append(h,p,s,a);l.append(d);
  });
}
function openTrash(){purge();updateBadge();renderTrash();$('trashView').classList.add('open')}
function closeTrash(){$('trashView').classList.remove('open')}
function newNote(){
  const n={id:uid(),title:'',body:'',time:Date.now()};
  notes.unshift(n);openNote(n.id);$('body').focus();
}
function change(){
  $('status').textContent='جاري الحفظ...';
  clearTimeout(timer);timer=setTimeout(commit,400);
}
function closeEditor(){
  clearTimeout(timer);commit();
  if(cur&&!cur.title.trim()&&!cur.body.trim())notes=notes.filter(n=>n!==cur);
  cur=null;save();
  $('editor').classList.remove('open');render();
}
function delNote(){
  clearTimeout(timer);commit();
  const n=cur;cur=null;
  if(n.title.trim()||n.body.trim())toTrash(n);
  else{notes=notes.filter(x=>x!==n);save()}
  $('editor').classList.remove('open');render();
}
function setTheme(t){
  document.documentElement.dataset.theme=t;
  localStorage.setItem('theme',t);
  $('theme').innerHTML=t==='dark'?I.sun:I.moon;
}
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('fab').innerHTML=I.plus;$('back').innerHTML=I.back;$('del').innerHTML=I.trash;
$('trashBtn').innerHTML=I.trash;$('trashBack').innerHTML=I.back;
$('fab').onclick=newNote;$('back').onclick=closeEditor;$('del').onclick=delNote;
$('trashBtn').onclick=openTrash;$('trashBack').onclick=closeTrash;
$('emptyBtn').onclick=()=>{if(confirm('إفراغ سلة المحذوفات نهائياً؟')){trash=[];save();updateBadge();renderTrash()}};
$('title').oninput=change;$('body').oninput=change;$('search').oninput=render;
setTheme(localStorage.getItem('theme')||'light');
purge();updateBadge();
function openNote(id){
  cur=notes.find(n=>n.id===id);sel=null;
  $('title').value=cur.title;
  if(cur.html)$('body').innerHTML=cleanHTML(cur.html);else $('body').textContent=cur.body;
  $('status').textContent='';
  $('editor').classList.add('open');
}
function commit(){
  if(!cur)return;
  const b=$('body');
  cur.title=$('title').value;cur.body=b.innerText.trim()?b.innerText:'';cur.html=b.innerHTML;cur.time=Date.now();
  save();$('status').textContent='تم الحفظ';
}
const COLORS=['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899'];
let sel=null;
document.addEventListener('selectionchange',()=>{
  const s=getSelection();
  if(s.rangeCount&&$('body').contains(s.anchorNode))sel=s.getRangeAt(0).cloneRange();
});
function focusBody(){
  $('body').focus();
  if(sel){const s=getSelection();s.removeAllRanges();s.addRange(sel)}
}
function applyColor(c){
  focusBody();
  document.execCommand('styleWithCSS',false,true);
  document.execCommand('foreColor',false,c);
  change();
}
function clearColor(){focusBody();document.execCommand('removeFormat');change()}
$('body').addEventListener('paste',e=>{
  e.preventDefault();
  document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
});
const HL=['#fde047','#c98f05','#86efac','#7dd3fc','#f9a8d4','#fdba74','#c4b5fd','#fca5a5'];
function applyBg(c){
  focusBody();
  document.execCommand('styleWithCSS',false,true);
  document.execCommand('hiliteColor',false,c);
  change();
}
function clearBg(){applyBg('transparent')}
const PAL=['#ef4444','#f97316','#c98f05','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899'];
let mode='text';
const bd=$('body');
let brush=null,anchor=null,last=null;
function caretAt(x,y){
  if(document.caretRangeFromPoint)return document.caretRangeFromPoint(x,y);
  const p=document.caretPositionFromPoint&&document.caretPositionFromPoint(x,y);
  if(!p)return null;
  const r=document.createRange();r.setStart(p.offsetNode,p.offset);r.collapse(true);return r;
}
function wordAt(x,y){
  const r=caretAt(x,y);
  if(!r||r.startContainer.nodeType!==3||!bd.contains(r.startContainer))return null;
  const n=r.startContainer,t=n.data,ws=/\s/;
  let a=r.startOffset,b=a;
  while(a>0&&!ws.test(t[a-1]))a--;
  while(b<t.length&&!ws.test(t[b]))b++;
  if(a===b)return null;
  const w=document.createRange();w.setStart(n,a);w.setEnd(n,b);
  const c=w.getBoundingClientRect();
  if(x<c.left-14||x>c.right+14||y<c.top-14||y>c.bottom+14)return null;
  return w;
}
function spanOf(a,b){
  const r=document.createRange();
  if(a.compareBoundaryPoints(Range.START_TO_START,b)<=0){r.setStart(a.startContainer,a.startOffset);r.setEnd(b.endContainer,b.endOffset)}
  else{r.setStart(b.startContainer,b.startOffset);r.setEnd(a.endContainer,a.endOffset)}
  return r;
}
function preview(r){const s=getSelection();s.removeAllRanges();s.addRange(r)}
function paintRange(r){
  bd.focus({preventScroll:true});
  const s=getSelection();s.removeAllRanges();s.addRange(r);
  document.execCommand('styleWithCSS',false,true);
  if(brush==='erase')document.execCommand('removeFormat');
  else document.execCommand(mode==='text'?'foreColor':'hiliteColor',false,brush);
  s.removeAllRanges();change();
}
function setBrush(c){
  brush=c;anchor=null;last=null;
  bd.classList.toggle('paint',!!c);
  $('tools2').classList.toggle('on',!!c);
  if(c){
    bd.setAttribute('inputmode','none');
    if(document.activeElement)document.activeElement.blur();
    toast(c==='erase'?'اسحب على الكلمات لمسح تنسيقها':'اضغط كلمة أو اسحب على عدة كلمات لتلوينها');
  }else bd.removeAttribute('inputmode');
  getSelection().removeAllRanges();
  document.querySelectorAll('#tools2 [data-b]').forEach(e=>e.classList.toggle('act',e.dataset.b===c));
}
function buildTools(){
  const el=$('tools2');el.innerHTML='';
  const st=document.createElement('button');st.className='stop';st.textContent='إيقاف الفرشاة';st.onclick=()=>setBrush(null);el.append(st);
  const seg=document.createElement('div');seg.className='seg';
  const bt=document.createElement('button');bt.textContent='لون الخط';
  const bh=document.createElement('button');bh.textContent='تظليل';
  function setMode(m){mode=m;bt.classList.toggle('on',m==='text');bh.classList.toggle('on',m==='hl');el.classList.toggle('hl',m==='hl')}
  bt.onclick=()=>setMode('text');bh.onclick=()=>setMode('hl');
  seg.append(bt,bh);el.append(seg);
  PAL.forEach(c=>{
    const b=document.createElement('button');b.className='sw';b.style.background=c;b.dataset.b=c;
    b.setAttribute('aria-label',c);b.onclick=()=>setBrush(brush===c?null:c);el.append(b);
  });
  const p=document.createElement('input');p.type='color';p.id='custom';p.value='#ff0000';
  p.onchange=()=>setBrush(p.value);el.append(p);
  const r=document.createElement('button');r.className='rst';r.dataset.b='erase';r.textContent='ممحاة';
  r.onclick=()=>setBrush(brush==='erase'?null:'erase');el.append(r);
  el.addEventListener('mousedown',e=>{if(e.target.id!=='custom')e.preventDefault()});
  setMode('text');
}
buildTools();
bd.addEventListener('touchstart',e=>{if(brush)e.preventDefault()},{passive:false});
bd.addEventListener('contextmenu',e=>{if(brush)e.preventDefault()});
bd.addEventListener('pointerdown',e=>{
  if(!brush)return;
  e.preventDefault();bd.focus({preventScroll:true});
  anchor=wordAt(e.clientX,e.clientY);last=anchor;
  if(anchor)preview(anchor);
});
bd.addEventListener('pointermove',e=>{
  if(!brush||!anchor)return;
  const w=wordAt(e.clientX,e.clientY);
  if(w){last=spanOf(anchor,w);preview(last)}
});
bd.addEventListener('pointerup',()=>{
  if(brush&&anchor&&last)paintRange(last);
  anchor=null;last=null;
});
bd.addEventListener('pointercancel',()=>{anchor=null;last=null});
$('back').addEventListener('click',()=>setBrush(null));
$('del').addEventListener('click',()=>setBrush(null));
const _open=openNote,_trash=openTrash,_del=delNote;
function popUi(){if(history.state&&history.state.ui)history.back()}
openNote=function(id){_open(id);history.pushState({ui:'editor'},'')};
openTrash=function(){_trash();history.pushState({ui:'trash'},'')};
delNote=function(){
  const was=$('editor').classList.contains('open');
  _del();
  if(was&&!$('editor').classList.contains('open'))popUi();
};
window.addEventListener('popstate',()=>{
  if($('editor').classList.contains('open')){setBrush(null);closeEditor()}
  else if($('trashView').classList.contains('open'))closeTrash();
});
$('back').onclick=()=>history.back();
$('trashBack').onclick=()=>history.back();
$('trashBtn').onclick=openTrash;
$('del').onclick=delNote;
Object.assign(I,{
chev:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
support:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="14" width="4" height="6" rx="1.5"/><rect x="17.5" y="14" width="4" height="6" rx="1.5"/><path d="M19.5 20c0 1.5-2 2-5 2"/></svg>',
book:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5C5 4.2 8.5 4.5 12 7c3.5-2.5 7-2.8 10-1.5V19c-3-1.3-6.5-1-10 1.5C8.5 18 5 17.7 2 19z"/><path d="M12 7v13.5"/></svg>',
tasks:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h3"/><path d="M9.5 16.5l1.6 1.6 3.2-3.2"/></svg>'
});
const openIds=new Set();
function titleOf(n){return (n.title||'').trim()||(n.body||'').split('\n')[0].slice(0,40)||'بدون عنوان'}
function render(){
  const q=$('search').value.trim().toLowerCase();
  const l=$('list');l.innerHTML='';
  const f=notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q)).sort((a,b)=>(!!b.pinned-!!a.pinned)||b.time-a.time);
  if(!f.length){l.innerHTML='<div class="empty">'+(q?'لا توجد نتائج':'لا توجد ملاحظات بعد، اضغط + لإضافة أول ملاحظة')+'</div>';return}
  f.forEach(n=>{
    const d=document.createElement('div');d.className='card'+(openIds.has(n.id)?' open':'');
    const h=document.createElement('div');h.className='chead';
    const t=document.createElement('span');t.className='ctitle';t.textContent=(n.pinned?'📌 ':'')+titleOf(n);
    const c=document.createElement('span');c.className='chev';c.innerHTML=I.chev;
    h.append(t,c);
    h.onclick=()=>{d.classList.toggle('open');if(d.classList.contains('open'))openIds.add(n.id);else openIds.delete(n.id)};
    const cb=document.createElement('div');cb.className='cbody';
    const tx=document.createElement('div');tx.className='ctext';
    if(n.html)tx.innerHTML=cleanHTML(n.html);else tx.textContent=n.body;
    const s=document.createElement('small');s.textContent=fmt(n.time);
    const a=document.createElement('div');a.className='acts';
    const e=document.createElement('button');e.className='btn';e.textContent='تعديل';e.onclick=()=>openNote(n.id);
    const x=document.createElement('button');x.className='btn red';x.textContent='حذف';x.onclick=()=>{toTrash(n);render()};
    const p=document.createElement('button');p.className='btn';p.textContent=n.pinned?'إلغاء التثبيت':'تثبيت';
    p.onclick=()=>{n.pinned=!n.pinned;save();render();toast(n.pinned?'ثُبّتت الملاحظة':'أُلغي التثبيت')};
    a.append(e,p,x);cb.append(tx,s,a);d.append(h,cb);l.append(d);
  });
}
const SUPPORT_EMAIL='yy414190@gmail.com';
let tab='notes';
function showTab(t){
  tab=t;
  [['notes','home'],['quran','quranPage'],['tasks','tasksPage']].forEach(p=>$(p[1]).classList.toggle('show',p[0]===t));
  $('navQuran').classList.toggle('on',t==='quran');
  $('navTasks').classList.toggle('on',t==='tasks');
}
function goTab(t){
  if(t===tab)return;
  if(t==='notes'){
    if(history.state&&history.state.ui==='tab')history.back();else showTab('notes');
  }else{
    showTab(t);
    if(!(history.state&&history.state.ui==='tab'))history.pushState({ui:'tab'},'');
  }
}
window.addEventListener('popstate',()=>{
  if(!$('editor').classList.contains('open')&&!$('trashView').classList.contains('open')&&tab!=='notes')showTab('notes');
});
$('support').innerHTML=I.support;$('navQuran').innerHTML=I.book;$('navTasks').innerHTML=I.tasks;
$('navQuran').onclick=()=>goTab('quran');
$('navTasks').onclick=()=>goTab('tasks');
$('fab').onclick=()=>{if(tab==='notes')newNote();else goTab('notes')};
$('support').onclick=()=>{
  if(SUPPORT_EMAIL.length<5){toast('لم يُضبط بريد الدعم بعد');return}
  location.href='mailto:'+SUPPORT_EMAIL+'?subject='+encodeURIComponent('دعم تطبيق ملاحظاتي');
};
showTab('notes');
render();
