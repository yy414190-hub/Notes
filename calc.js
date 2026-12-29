(function(){
var nav=document.querySelector('.nav2');
if(!nav)return;
var c=document.createElement('style');
c.textContent='#cal{position:fixed;inset:0;z-index:7;background:var(--bg);color:var(--text);display:none;flex-direction:column;justify-content:flex-end;padding:14px 16px 96px;direction:ltr}#cal.open{display:flex}body.calon .nav2{z-index:8}body.calon .n2b:not(#calb){color:var(--muted)}body.calon .n2-pill{opacity:0}#calb.on{color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent)}#calm{align-self:flex-end;padding:8px 14px;border-radius:14px;background:var(--card);color:var(--accent);font-size:18px}#calh{flex:1;min-height:0;overflow:auto;color:var(--muted);text-align:right;line-height:1.9}#cale{text-align:right;font-size:38px;min-height:52px;overflow-x:auto;white-space:nowrap}#calr{text-align:right;font-size:23px;color:var(--accent);min-height:32px}#cal .g{display:grid;gap:10px;justify-items:center;margin-top:8px}#calk{grid-template-columns:repeat(4,1fr)}#cals{grid-template-columns:repeat(5,1fr);display:none!important}#cal.sci #cals{display:grid!important}#cal button.k{width:100%;max-width:68px;aspect-ratio:1;border-radius:50%;background:var(--card);color:var(--text);font-size:25px;box-shadow:inset 0 1px 1px rgba(255,255,255,.18),0 2px 6px rgba(0,0,0,.2)}#cal.sci #calk button.k{aspect-ratio:auto;height:46px;border-radius:23px;max-width:none;font-size:21px}#cal #cals button.k{aspect-ratio:auto;height:40px;border-radius:20px;max-width:none;font-size:16px;color:var(--accent)}#cal #calk .o{color:var(--accent)}#cal #calk .q{background:var(--accent);color:#fff}';
c.textContent+='#calb2{display:flex;justify-content:flex-end;border-bottom:1px solid var(--line,#333);padding:4px 0 8px;margin-bottom:6px}#cald{padding:6px 10px;background:none;color:var(--accent)}#cal .g{gap:12px}#cal #cals{grid-template-columns:repeat(4,1fr);gap:4px}#cal #cals button.k{background:none;box-shadow:none;height:34px;font-size:18px}#cal #calk button.k{box-shadow:none;font-size:27px}#cal #calk button.k.p{font-size:36px;line-height:1;background:color-mix(in srgb,var(--accent) 16%,var(--card))}#cal.sci #calk button.k{height:52px;border-radius:26px}';
document.head.appendChild(c);
var p=document.createElement('div');p.id='cal';
p.innerHTML='<button id="calm" aria-label="الحاسبة العلمية">√π e=</button><div id="calh"></div><div id="cale"></div><div id="calr"></div><div id="calb2"><button id="cald" aria-label="حذف"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6"/></svg></button></div><div class="g" id="cals"></div><div class="g" id="calk"></div>';
document.body.appendChild(p);
var E=p.querySelector('#cale'),R=p.querySelector('#calr'),H=p.querySelector('#calh'),x='',deg=true;
var F={'sin':function(v){return Math.sin(deg?v*Math.PI/180:v)},'cos':function(v){return Math.cos(deg?v*Math.PI/180:v)},'tan':function(v){var a=deg?v*Math.PI/180:v;return Math.abs(Math.cos(a))<1e-12?NaN:Math.tan(a)},'log':Math.log10,'ln':Math.log,'√':Math.sqrt};
function calc(s){
 var t=s.match(/sin|cos|tan|log|ln|\d*\.?\d+\.?|[-+×÷%()^!√πe]/g)||[],i=0;
 function atom(){
  var k=t[i++],v;
  if(F[k]){v=F[k](power());return Math.abs(v)<1e-12?0:v}
  if(k==='('){v=sum();if(t[i]===')')i++;return v}
  return k==='π'?Math.PI:k==='e'?Math.E:parseFloat(k);
 }
 function post(){
  var v=atom();
  while(t[i]==='%'||t[i]==='!'){
   if(t[i++]==='%')v/=100;
   else{if(v<0||v%1||v>170)return NaN;var f=1;for(var n=2;n<=v;n++)f*=n;v=f}
  }
  return v;
 }
 function power(){
  if(t[i]==='-'){i++;return -power()}
  var v=post();if(t[i]==='^'){i++;v=Math.pow(v,power())}return v;
 }
 function mul(){
  var v=power();
  while(i<t.length&&!/^[-+)]$/.test(t[i])){
   var o=t[i]==='×'||t[i]==='÷'?t[i++]:'×',w=power();v=o==='×'?v*w:v/w;
  }
  return v;
 }
 function sum(){var v=mul();while(t[i]==='+'||t[i]==='-'){var o=t[i++],w=mul();v=o==='+'?v+w:v-w}return v}
 var r=sum();return i>=t.length&&isFinite(r)?String(+r.toPrecision(12)):null;
}
function show(){E.textContent=x;E.scrollLeft=1e6;var r=/[^\d.]/.test(x)?calc(x):null;R.textContent=r===null?'':'= '+r}
function press(k){
 if(k==='AC')x='';
 else if(k==='⌫')x=x.replace(/(sin\(|cos\(|tan\(|log\(|ln\(|√\(|.)$/,'');
 else if(k==='='){var r=calc(x);if(r===null){R.textContent=x?'عملية غير صحيحة':'';return}
  var d=document.createElement('div');d.textContent=x+' = '+r;H.appendChild(d);while(H.children.length>20)H.firstChild.remove();H.scrollTop=1e6;x=r.indexOf('e')<0?r:'('+r.replace('e+','×10^').replace('e','×10^')+')'}
 else if(k==='( )'){var n=x.split('(').length-x.split(')').length;x+=n>0&&/[\d)%!πe]$/.test(x)?')':'('}
 else if(F[k])x+=k+'(';
 else if(k==='x²')x+='^2';
 else if(/^[+×÷^−-]$/.test(k)){k=k==='−'?'-':k;if(/[+×÷^-]$/.test(x))x=x.slice(0,-1);if(x||k==='-')x+=k}
 else if(k==='.'){if(!/\.\d*$/.test(x))x+=/\d$/.test(x)?'.':'0.'}
 else x+=k==='−'?'-':k;
 show();
}
function keys(id,list,fn){list.forEach(function(k){
 var b=document.createElement('button');b.textContent=k;b.className='k'+(k==='='?' q':/^[÷×−+]$/.test(k)?' o p':/^(\d+|\.)$/.test(k)?'':' o');
 b.onclick=function(){fn(k,b)};p.querySelector(id).appendChild(b);
})}
keys('#cals',['DEG','sin','cos','tan','√','x²','^','!','log','ln','π','e'],function(k,b){if(k==='DEG'||k==='RAD'){deg=!deg;b.textContent=deg?'DEG':'RAD';show()}else press(k)});
keys('#calk',['AC','( )','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','00','0','.','='],press);
p.querySelector('#cald').onclick=function(){press('⌫')};
p.querySelector('#calm').onclick=function(){p.classList.toggle('sci')};
var t=document.createElement('button');t.className='n2b';t.id='calb';
t.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg><span>الحاسبة</span>';
nav.appendChild(t);
function set(v){p.classList.toggle('open',v);t.classList.toggle('on',v);document.body.classList.toggle('calon',v)}
t.onclick=function(){set(true)};
nav.addEventListener('click',function(e){var b=e.target.closest('.n2b');if(b&&b!==t)set(false)},true);
(window.backHooks=window.backHooks||[]).unshift(function(){if(p.classList.contains('open')){set(false);return true}return false});
})();
(function(){var c=document.createElement('style');c.textContent='#calh{visibility:hidden}';document.head.appendChild(c)})();
