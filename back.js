(function(){
const ps=history.pushState.bind(history),hb=history.back.bind(history);
history.pushState=function(s,t,u){if(s&&s.ui)return;return ps(s,t,u)};
history.back=function(){const f=window.__backStep;if(f)f();else hb()};
try{ps({sentinel:1},'')}catch(e){}
window.addEventListener('popstate',function(e){
const f=window.__backStep;
if(f&&f()){try{ps({sentinel:1},'')}catch(x){}}
e.stopImmediatePropagation();
},true);
})();
