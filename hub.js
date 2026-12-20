(function(){
const qp=$('quranPage');
const ic=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const ITEMS=[
['quran','القرآن الكريم',I.book],
['duam','سور الدوام',ic('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>')],
['philo','الفلسفة',ic('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>')],
['wai','واعي',ic('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')],
['seera1','السيرة النبوية',ic('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>')],
['qibla','اتجاه القبلة',ic('<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.2 5.8L8 16l2.2-5.8z"/>')]
];
let cur='hub';
const main=document.createElement('div');main.id='qMain';
while(qp.firstChild)main.append(qp.firstChild);
const h1=main.querySelector('h1');
const bb=document.createElement('button');bb.className='icon';bb.innerHTML=I.back;bb.setAttribute('aria-label','رجوع');
const hd=document.createElement('div');hd.className='subhead';hd.append(bb,h1);main.prepend(hd);
const hub=document.createElement('div');hub.id='qHub';
hub.innerHTML='<h1>القرآن الكريم</h1>';
const grid=document.createElement('div');grid.className='hub';
const sub=document.createElement('div');sub.id='qSub';
const sb=document.createElement('button');sb.className='icon';sb.innerHTML=I.back;sb.setAttribute('aria-label','رجوع');
const st=document.createElement('h1');
const sh=document.createElement('div');sh.className='subhead';sh.append(sb,st);
const soon=document.createElement('div');soon.className='empty';soon.textContent='قريباً';
sub.append(sh,soon);
qp.append(hub,main,sub);
function openSub(id,label){
  st.textContent=label;
  show(id);
  history.pushState({ui:'sub'},'');
  window.scrollTo(0,0);
}
function closeSubNow(){show('hub')}
function closeSub(){if(history.state&&history.state.ui==='sub')history.back();else closeSubNow()}
ITEMS.forEach(x=>{
  const b=document.createElement('button');b.className='hitem';
  const c=document.createElement('div');c.className='hcirc';c.innerHTML=x[2];
  const l=document.createElement('div');l.className='hlbl';l.textContent=x[1];
  b.append(c,l);b.onclick=()=>openSub(x[0],x[1]);grid.append(b);
});
hub.append(grid);
bb.onclick=closeSub;sb.onclick=closeSub;
window.addEventListener('popstate',e=>{if(cur!=='hub'&&tab==='quran'&&!document.querySelector('.ov.open')){closeSubNow();e.stopImmediatePropagation()}},true);
(window.backHooks=window.backHooks||[]).push(()=>{
  if(document.querySelector('.ov.open'))return false;
  if($('reader').classList.contains('open'))return false;
  if(cur!=='hub'&&tab==='quran'){closeSubNow();return true}
  return false;
});
const _st3=showTab;
showTab=function(t){if(t!=='quran')show('hub');_st3(t)};
const _gt=goTab;
goTab=function(t){if(t==='quran'&&tab==='quran'&&cur!=='hub'&&!$('reader').classList.contains('open')&&!document.querySelector('.ov.open')){closeSub();return}_gt(t)};
window.hubBack=closeSub;
function show(v){
  cur=v;
  hub.style.display=v==='hub'?'':'none';
  main.style.display=v==='quran'?'':'none';
  let known=v==='hub'||v==='quran';
  document.querySelectorAll('#quranPage>.qpage').forEach(p=>{const on=p.dataset.id===v;p.style.display=on?'':'none';if(on)known=true});
  sub.style.display=known?'none':'';
  document.dispatchEvent(new CustomEvent('hubpage',{detail:v}));
}
show('hub');
})();
