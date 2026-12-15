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
let notes=JSON.parse(localStorage.getItem('notes')||'[]').map(n=>typeof n==='string'?{id:uid(),title:'',body:n,time:Date.now()}:n);
let trash=JSON.parse(localStorage.getItem('trash')||'[]');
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
function render(){
  const q=$('search').value.trim().toLowerCase();
  const l=$('list');l.innerHTML='';
  const f=notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q)).sort((a,b)=>b.time-a.time);
  if(!f.length){l.innerHTML='<div class="empty">'+(q?'لا توجد نتائج':'لا توجد ملاحظات بعد، اضغط + لإضافة أول ملاحظة')+'</div>';return}
  f.forEach(n=>{
    const d=document.createElement('div');d.className='note';
    const c=document.createElement('div');c.className='cnt';
    const h=document.createElement('h3');h.textContent=n.title||'بدون عنوان';
    const p=document.createElement('p');p.textContent=n.body;
    const s=document.createElement('small');s.textContent=fmt(n.time);
    const x=document.createElement('button');x.className='mini';x.innerHTML=I.trash;
    x.onclick=e=>{e.stopPropagation();toTrash(n);render()};
    c.append(h,p,s);d.append(c,x);d.onclick=()=>openNote(n.id);l.append(d);
  });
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
purge();updateBadge();render();
function openNote(id){
  cur=notes.find(n=>n.id===id);sel=null;
  $('title').value=cur.title;
  if(cur.html)$('body').innerHTML=cur.html;else $('body').textContent=cur.body;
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
const tools=$('tools2');
const lbl=document.createElement('span');lbl.className='lbl';lbl.textContent='لوّن النص:';tools.append(lbl);
COLORS.forEach(c=>{
  const b=document.createElement('button');b.className='sw';b.style.background=c;
  b.setAttribute('aria-label',c);b.onclick=()=>applyColor(c);tools.append(b);
});
const pick=document.createElement('input');pick.type='color';pick.id='custom';pick.value='#ff0000';
pick.onchange=()=>applyColor(pick.value);tools.append(pick);
const rs=document.createElement('button');rs.id='resetColor';rs.textContent='إزالة اللون';rs.onclick=clearColor;tools.append(rs);
tools.addEventListener('mousedown',e=>{if(e.target.id!=='custom')e.preventDefault()});
$('body').addEventListener('paste',e=>{
  e.preventDefault();
  document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
});
$('body').addEventListener('input',()=>{if(!$('body').innerText.trim())$('body').innerHTML=''});
const HL=['#fde047','#c98f05','#86efac','#7dd3fc','#f9a8d4','#fdba74','#c4b5fd','#fca5a5'];
function applyBg(c){
  focusBody();
  document.execCommand('styleWithCSS',false,true);
  document.execCommand('hiliteColor',false,c);
  change();
}
function clearBg(){applyBg('transparent')}
function buildRow(el,label,colors,apply,clear,clearText,def){
  const l=document.createElement('span');l.className='lbl';l.textContent=label;el.append(l);
  colors.forEach(c=>{
    const b=document.createElement('button');b.className='sw';b.style.background=c;
    b.setAttribute('aria-label',c);b.onclick=()=>apply(c);el.append(b);
  });
  const p=document.createElement('input');p.type='color';p.className='custom';p.value=def;
  p.onchange=()=>apply(p.value);el.append(p);
  const r=document.createElement('button');r.className='rst';r.textContent=clearText;r.onclick=clear;el.append(r);
  el.addEventListener('mousedown',e=>{if(e.target.type!=='color')e.preventDefault()});
}
buildRow($('tools3'),'تظليل:',HL,applyBg,clearBg,'إزالة التظليل','#c98f05');
