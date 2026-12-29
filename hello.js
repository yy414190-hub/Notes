(function(){
var home=document.getElementById('home');
if(!home)return;
var c=document.createElement('style');
c.textContent='#hello{margin:6px 0 14px;padding:18px;border-radius:24px;color:#fff;background:linear-gradient(135deg,var(--accent),#06323c);box-shadow:0 8px 22px rgba(0,0,0,.2)}#hello h2{margin:0;font-size:22px;color:#fff}#hello p{margin:4px 0 0;font-size:13px;opacity:.85}#hello .w{margin-top:14px}#hello .t{display:flex;justify-content:space-between;font-size:13px}#hello .b{height:6px;margin-top:6px;border-radius:6px;background:rgba(255,255,255,.22);overflow:hidden}#hello .b i{display:block;height:100%;background:#f4bd45;border-radius:6px}';
document.head.appendChild(c);
var h=document.createElement('div');h.id='hello';
h.innerHTML='<h2></h2><p></p><div class="w"><div class="t"><span>واعي</span><b></b></div><div class="b"><i></i></div></div>';
var head=home.querySelector('header');
if(head)head.after(h);else home.prepend(h);
function fmt(l,o){try{return new Intl.DateTimeFormat(l,o).format(new Date())}catch(e){return ''}}
function draw(){
 var hr=new Date().getHours();
 h.querySelector('h2').textContent=hr>=4&&hr<12?'صباح الخير ☀️':'مساء الخير 🌙';
 var o={weekday:'long',day:'numeric',month:'long'};
 h.querySelector('p').textContent=[fmt('ar-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}),fmt('ar-MA',o)].filter(Boolean).join(' · ');
 var s=0;try{s=JSON.parse(localStorage.getItem('wai')||'{}').start||0}catch(e){}
 var w=h.querySelector('.w');w.style.display=s?'':'none';
 var d=Math.max(0,Math.floor((Date.now()-s)/86400000));
 w.querySelector('b').textContent='اليوم '+d;
 w.querySelector('i').style.width=Math.min(100,d/90*100)+'%';
}
draw();setInterval(draw,30000);
document.addEventListener('visibilitychange',draw);
})();
