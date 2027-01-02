(function(){
const OK={DIV:1,P:1,BR:1,SPAN:1,B:1,I:1,U:1,STRONG:1,EM:1,TABLE:1,TBODY:1,THEAD:1,TR:1,TD:1,TH:1};
function cleanStyle(s){
  const out=[];
  String(s).split(';').forEach(p=>{
    const i=p.indexOf(':');if(i<0)return;
    const k=p.slice(0,i).trim().toLowerCase(),v=p.slice(i+1).trim();
    if((k==='color'||k==='background-color')&&/^(#[0-9a-f]{3,8}|rgba?\([0-9\s.,%]+\)|transparent|[a-z]{3,20})$/i.test(v))out.push(k+': '+v);
  });
  return out.length?out.join('; ')+';':'';
}
window.cleanHTML=function(h){
  const t=document.createElement('template');
  t.innerHTML=String(h||'');
  (function walk(n){
    Array.from(n.childNodes).forEach(c=>{
      if(c.nodeType===3)return;
      if(c.nodeType!==1||!OK[c.tagName]){c.remove();return}
      Array.from(c.attributes).forEach(a=>{
        const nm=a.name.toLowerCase();
        if(nm==='style'){const s=cleanStyle(a.value);if(s)c.setAttribute('style',s);else c.removeAttribute('style')}
        else if(!(nm==='class'&&/^tb t[1-4]$/.test(a.value)))c.removeAttribute(a.name);
      });
      walk(c);
    });
  })(t.content);
  return t.innerHTML;
};
window.jget=function(k,d){
  try{
    const v=JSON.parse(localStorage.getItem(k));
    if(Array.isArray(d))return Array.isArray(v)?v:d;
    return v&&typeof v==='object'&&!Array.isArray(v)?v:d;
  }catch(e){return d}
};
const S=x=>String(x==null?'':x);
window.cleanNote=function(n){
  if(!n||typeof n!=='object')return null;
  return {id:S(n.id||Math.random().toString(36).slice(2)),title:S(n.title),body:S(n.body),html:n.html?S(n.html):'',time:+n.time||Date.now(),deletedAt:n.deletedAt?+n.deletedAt:undefined,pinned:n.pinned===true};
};
})();
