(function(){
if(!document.querySelector('.nav'))return;
function ic(p){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var ICN={
notes:ic('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
quran:ic('<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>'),
tasks:ic('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 13l2.5 2.5 4.5-4.5"/>'),
plus:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};
var TABS=[['notes','الملاحظات','home'],['quran','القرآن','quranPage'],['tasks','المهام','tasksPage']];
var nav=document.createElement('nav');nav.className='nav2';
var pill=document.createElement('i');pill.className='n2-pill';nav.appendChild(pill);
var btns=TABS.map(function(t){
var b=document.createElement('button');b.className='n2b';b.setAttribute('aria-label',t[1]);
b.innerHTML=ICN[t[0]]+'<span>'+t[1]+'</span>';
b.onclick=function(){if(typeof goTab==='function')goTab(t[0])};
nav.appendChild(b);return b;
});
document.body.appendChild(nav);
var fab=document.createElement('button');
fab.className='fab2';fab.id='fab2';fab.setAttribute('aria-label','إضافة');fab.innerHTML=ICN.plus;
fab.onclick=function(){
var m=fab.dataset.mode,t=null;
if(m==='note')t=document.getElementById('fab');
else if(m==='task')t=document.getElementById('tAdd');
if(t)t.click();
};
document.body.appendChild(fab);
function cur(){
for(var i=0;i<TABS.length;i++){var p=document.getElementById(TABS[i][2]);if(p&&p.classList.contains('show'))return i}
return 0;
}
function sync(){
var i=cur(),b=btns[i];
btns.forEach(function(x,j){x.classList.toggle('on',j===i)});
pill.style.width=b.offsetWidth+'px';
pill.style.transform='translateX('+b.offsetLeft+'px)';
fab.dataset.mode=i===0?'note':(i===2?'task':'off');
}
try{
var mo=new MutationObserver(sync);
TABS.forEach(function(t){var p=document.getElementById(t[2]);if(p)mo.observe(p,{attributes:true,attributeFilter:['class']})});
}catch(e){}
window.addEventListener('resize',sync);
window.addEventListener('load',sync);
sync();
requestAnimationFrame(sync);
})();
