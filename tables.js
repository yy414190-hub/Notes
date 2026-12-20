(function(){
const ST=[['t1','بسيط'],['t2','مخطط'],['t3','ملوّن'],['t4','أنيق']];
let R=3,C=3,H=true,S='t2';
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function tbl(r,c,h,s,id,txt){
  let x='<table'+(id?' id="'+id+'"':'')+' class="tb '+s+'"><tbody>';
  for(let i=0;i<r;i++){x+='<tr>';for(let j=0;j<c;j++){const th=i===0&&h;x+=(th?'<th>':'<td>')+(txt||'<br>')+(th?'</th>':'</td>')}x+='</tr>'}
  return x+'</tbody></table>';
}
const dl=document.createElement('div');dl.id='tbdlg';
dl.innerHTML='<div class="fsheet"><h3>إدراج جدول</h3><div class="flbl">عدد الصفوف</div><div class="step"><button id="rM">−</button><b id="rN"></b><button id="rP">+</button></div><div class="flbl">عدد الأعمدة</div><div class="step"><button id="cM">−</button><b id="cN"></b><button id="cP">+</button></div><div class="flbl">الشكل (اختياري)</div><div class="chips" id="tS"></div><div class="chips"><button class="chip" id="tH">صف عنوان</button></div><div class="tpv" id="tPv"></div><div class="fact"><button class="btn" id="tOK">إدراج</button><button class="btn gray" id="tNo">إلغاء</button></div></div>';
document.body.append(dl);
function draw(){
  $('rN').textContent=ar(R);$('cN').textContent=ar(C);
  const s=$('tS');s.innerHTML='';
  ST.forEach(x=>{const b=document.createElement('button');b.className='chip'+(x[0]===S?' on':'');b.textContent=x[1];b.onclick=()=>{S=x[0];draw()};s.append(b)});
  $('tH').classList.toggle('on',H);
  $('tPv').innerHTML=tbl(Math.min(R,4),Math.min(C,4),H,S,'','نص');
}
function openDlg(){draw();dl.classList.add('open');history.pushState({ui:'tbl'},'')}
function closeNow(){dl.classList.remove('open')}
function closeDlg(){if(history.state&&history.state.ui==='tbl')history.back();else closeNow()}
window.addEventListener('popstate',e=>{if(dl.classList.contains('open')){closeNow();e.stopImmediatePropagation()}},true);
(window.backHooks=window.backHooks||[]).push(()=>{if(dl.classList.contains('open')){closeNow();return true}return false});
$('rM').onclick=()=>{R=Math.max(1,R-1);draw()};
$('rP').onclick=()=>{R=Math.min(15,R+1);draw()};
$('cM').onclick=()=>{C=Math.max(1,C-1);draw()};
$('cP').onclick=()=>{C=Math.min(6,C+1);draw()};
$('tH').onclick=()=>{H=!H;draw()};
$('tNo').onclick=closeDlg;
dl.onclick=e=>{if(e.target===dl)closeDlg()};
$('tOK').onclick=()=>{
  if(!sel){const r=document.createRange();r.selectNodeContents($('body'));r.collapse(false);sel=r}
  focusBody();
  document.execCommand('insertHTML',false,tbl(R,C,H,S,'newtb')+'<p><br></p>');
  const t=$('newtb');
  if(t){t.removeAttribute('id');const f=t.querySelector('th,td');const r=document.createRange();r.setStart(f,0);r.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(r)}
  change();closeDlg();
};
const ICON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M3 15h18M9 5v14M15 5v14"/></svg>';
const tb=document.createElement('button');tb.className='icon';tb.id='tblBtn';tb.setAttribute('aria-label','جدول');tb.innerHTML=ICON;
$('del').before(tb);
tb.onclick=openDlg;
tb.addEventListener('mousedown',e=>e.preventDefault());
function cellOf(){
  const s=getSelection();let n=s.anchorNode;
  if(!n)return null;
  if(n.nodeType===3)n=n.parentNode;
  const c=n.closest?n.closest('td,th'):null;
  return c&&$('body').contains(c)?c:null;
}
function addRow(){
  const c=cellOf();if(!c)return;
  const tr=c.parentNode,nr=document.createElement('tr');
  for(let i=0;i<tr.cells.length;i++){const d=document.createElement('td');d.innerHTML='<br>';nr.append(d)}
  tr.after(nr);change();
}
function addCol(){
  const c=cellOf();if(!c)return;
  const i=c.cellIndex;
  [...c.closest('table').rows].forEach(r=>{
    const x=r.cells[i];if(!x)return;
    const d=document.createElement(x.tagName.toLowerCase());d.innerHTML='<br>';x.after(d);
  });
  change();
}
function delRow(){
  const c=cellOf();if(!c)return;
  const t=c.closest('table');
  if(t.rows.length<=1)t.remove();else c.parentNode.remove();
  change();
}
function delCol(){
  const c=cellOf();if(!c)return;
  const t=c.closest('table'),i=c.cellIndex;
  if(c.parentNode.cells.length<=1)t.remove();else[...t.rows].forEach(r=>{if(r.cells[i])r.cells[i].remove()});
  change();
}
function nextStyle(){
  const c=cellOf();if(!c)return;
  const t=c.closest('table'),m=t.className.match(/t[1-4]/),cur=m?m[0]:'t1';
  const k=(ST.findIndex(x=>x[0]===cur)+1)%ST.length;
  t.className='tb '+ST[k][0];change();toast('الشكل: '+ST[k][1]);
}
function delTable(){
  const c=cellOf();if(!c)return;
  if(confirm('حذف الجدول مع محتواه؟')){c.closest('table').remove();change()}
}
const bar=document.createElement('div');bar.className='ctools tbar';
[['صف +',addRow],['عمود +',addCol],['صف −',delRow],['عمود −',delCol],['النمط',nextStyle],['حذف الجدول',delTable]].forEach(x=>{
  const b=document.createElement('button');b.className='rst';b.textContent=x[0];b.onclick=x[1];bar.append(b);
});
bar.addEventListener('mousedown',e=>e.preventDefault());
$('tools2').after(bar);
document.addEventListener('selectionchange',()=>{bar.classList.toggle('show',!!cellOf())});
$('body').addEventListener('input',()=>{const b=$('body');if(!b.innerText.trim()&&!b.querySelector('table'))b.innerHTML=''});
const _ce=closeEditor;
closeEditor=function(){
  if(cur&&$('body').querySelector('table')&&!$('title').value.trim()&&!$('body').innerText.trim())$('title').value='جدول';
  _ce();
};
})();
