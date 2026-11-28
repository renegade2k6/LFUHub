
(function(){
var base=document.body.dataset.base||'';
// ---- theme toggle
var tbtn=document.getElementById('theme-btn');
if(tbtn){tbtn.addEventListener('click',function(){
 var cur=document.documentElement.dataset.theme||'dark';
 var next=cur==='light'?'dark':'light';
 document.documentElement.dataset.theme=next;
 try{localStorage.setItem('lf-theme',next);}catch(e){}
});}
// ---- sidebar drawer (modal dialog on <= 960px, static sidebar on desktop)
var mbtn=document.getElementById('menu-btn'),bmenu=document.getElementById('bnav-menu'),bdrop=document.getElementById('nav-backdrop');
var navEl=document.getElementById('site-nav'),dclose=document.querySelector('.drawer-close');
var topEl=document.querySelector('.top'),contentEl=document.querySelector('.content'),bnavEl=document.querySelector('.bnav');
var mq=window.matchMedia('(max-width: 960px)'),lastFocus=null;
function setNav(open){
 if(open&&!mq.matches)return;
 var isOpen=!!open;
 document.body.classList.toggle('nav-open',isOpen);
 if(mbtn)mbtn.setAttribute('aria-expanded',isOpen?'true':'false');
 if(bmenu)bmenu.setAttribute('aria-expanded',isOpen?'true':'false');
 if(navEl){
  if(isOpen){navEl.setAttribute('role','dialog');navEl.setAttribute('aria-modal','true');}
  else{navEl.removeAttribute('role');navEl.removeAttribute('aria-modal');}
 }
 [topEl,contentEl,bnavEl].forEach(function(el){if(el)el.inert=isOpen;});
 if(isOpen){lastFocus=document.activeElement;if(dclose)dclose.focus({preventScroll:true});}
 else if(lastFocus&&lastFocus.focus){lastFocus.focus({preventScroll:true});lastFocus=null;}
}
if(mbtn)mbtn.addEventListener('click',function(){setNav(!document.body.classList.contains('nav-open'));});
if(bmenu)bmenu.addEventListener('click',function(){setNav(!document.body.classList.contains('nav-open'));});
if(bdrop)bdrop.addEventListener('click',function(){setNav(false);});
if(dclose)dclose.addEventListener('click',function(){setNav(false);});
if(navEl)navEl.addEventListener('click',function(e){if(mq.matches&&e.target.closest('a'))setNav(false);});
mq.addEventListener('change',function(e){if(!e.matches&&document.body.classList.contains('nav-open'))setNav(false);});
// ---- search
var q=document.getElementById('q'),res=document.getElementById('results'),qclr=document.getElementById('qclr'),sel=-1,list=[];
function run(){var v=q.value.trim().toLowerCase();if(qclr)qclr.hidden=!v;if(!v){res.hidden=true;return;}
 var words=v.split(/\s+/),out=[];
 (window.SEARCH||[]).forEach(function(p){var t=p.t.toLowerCase(),x=(p.x||'').toLowerCase(),s=0;
  for(var i=0;i<words.length;i++){var w=words[i];
   if(t===w)s+=12;else if(t.indexOf(w)===0)s+=8;else if(t.indexOf(w)>-1)s+=5;else if(x.indexOf(w)>-1)s+=1;else if((p.c||'').toLowerCase().indexOf(w)>-1)s+=1;else{s=0;break;}}
  if(s)out.push([s,p]);});
 out.sort(function(a,b){return b[0]-a[0]||a[1].t.localeCompare(b[1].t)});list=out.slice(0,30).map(function(o){return o[1]});
 function hl(t){t=t.replace(/&/g,'&amp;').replace(/</g,'&lt;');words.forEach(function(w){if(w.length<2)return;var i=t.toLowerCase().indexOf(w);if(i>-1)t=t.slice(0,i)+'<mark>'+t.slice(i,i+w.length)+'</mark>'+t.slice(i+w.length);});return t;}
 res.innerHTML=(list.length?list.map(function(p,i){return '<a href="'+base+p.u+'">'+(p.i?'<img src="'+base+p.i+'" alt="" onerror="this.style.visibility=\'hidden\'">':'<span class="rph"></span>')+'<span class="rt">'+hl(p.t)+'</span><small>'+p.c+'</small></a>'}).join(''):'<div class="rnone">No results. Try a shorter word or a hero name.</div>')+'<div class="rhint"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span class="rn">'+out.length+' match'+(out.length===1?'':'es')+'</span></div>';
 res.hidden=false;sel=-1;}
q.addEventListener('input',run);q.addEventListener('focus',run);
if(qclr)qclr.addEventListener('click',function(){q.value='';qclr.hidden=true;res.hidden=true;q.focus();});
q.addEventListener('keydown',function(e){var a=res.querySelectorAll('a[href]');
 if(e.key==='ArrowDown'){sel=Math.min(sel+1,a.length-1);}else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);}else if(e.key==='Enter'&&a.length){location.href=(a[Math.max(sel,0)]).href;return;}else if(e.key==='Escape'){res.hidden=true;q.blur();return;}else return;
 a.forEach(function(x,i){x.classList.toggle('sel',i===sel)});e.preventDefault();});
document.addEventListener('click',function(e){if(!e.target.closest('.search'))res.hidden=true;});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&document.body.classList.contains('nav-open'))setNav(false);
 if((e.key==='/'&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA')||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();q.focus();}
});
// ---- accessible tabs (ARIA, arrow keys, scroll buttons + wheel, hidden="until-found" beforematch, hash sync)
function getTabList(t){return t&&t.querySelector(':scope > .tablist, :scope > .tablist-wrap > .tablist');}
function getPanels(t){return t?Array.prototype.filter.call(t.children,function(el){return el.classList&&el.classList.contains('panel');}):[];}
function scrollTabIntoList(b,tl){
 if(!tl||!b||tl.scrollWidth<=tl.clientWidth+2)return;
 var left=b.offsetLeft-36,right=b.offsetLeft+b.offsetWidth+36;
 if(left<tl.scrollLeft)tl.scrollTo({left:Math.max(0,left),behavior:'smooth'});
 else if(right>tl.scrollLeft+tl.clientWidth)tl.scrollTo({left:right-tl.clientWidth,behavior:'smooth'});
}
var refreshAllTabScroll=function(){};
function selectTab(b,focusTab){
 var t=b.closest('.tabs');if(!t)return;
 var listEl=getTabList(t),i=+b.dataset.t;
 if(listEl){
  Array.prototype.forEach.call(listEl.children,function(x){
   var on=x===b;
   x.classList.toggle('on',on);
   x.setAttribute('aria-selected',on?'true':'false');
   x.setAttribute('tabindex',on?'0':'-1');
  });
 }
 getPanels(t).forEach(function(p,j){
  var on=j===i;
  p.classList.toggle('on',on);
  if(on){p.removeAttribute('hidden');p.setAttribute('tabindex','0');}
  else{p.setAttribute('hidden','until-found');p.removeAttribute('tabindex');}
 });
 if(focusTab)b.focus({preventScroll:true});
 scrollTabIntoList(b,listEl);
 setTimeout(refreshAllTabScroll,0);
}
(function(){
 var updaters=[];
 document.querySelectorAll('.tablist').forEach(function(tl){
  if(tl.parentNode&&tl.parentNode.classList.contains('tablist-wrap'))return;
  var wrap=document.createElement('div');wrap.className='tablist-wrap';
  var prev=document.createElement('button');prev.type='button';prev.className='tab-scroll tab-prev';prev.setAttribute('aria-label','Scroll tabs left');prev.textContent='‹';prev.hidden=true;
  var next=document.createElement('button');next.type='button';next.className='tab-scroll tab-next';next.setAttribute('aria-label','Scroll tabs right');next.textContent='›';next.hidden=true;
  tl.parentNode.insertBefore(wrap,tl);
  wrap.appendChild(prev);wrap.appendChild(tl);wrap.appendChild(next);
  function upd(){
   var over=tl.scrollWidth>tl.clientWidth+2;
   prev.hidden=next.hidden=!over;
   if(over){
    prev.disabled=tl.scrollLeft<=1;
    next.disabled=tl.scrollLeft+tl.clientWidth>=tl.scrollWidth-1;
   }
  }
  updaters.push(upd);
  prev.addEventListener('click',function(){tl.scrollBy({left:-Math.max(220,Math.round(tl.clientWidth*0.7)),behavior:'smooth'});});
  next.addEventListener('click',function(){tl.scrollBy({left:Math.max(220,Math.round(tl.clientWidth*0.7)),behavior:'smooth'});});
  tl.addEventListener('scroll',upd,{passive:true});
  tl.addEventListener('wheel',function(e){
   if(tl.scrollWidth<=tl.clientWidth+2)return;
   if(Math.abs(e.deltaY)>=Math.abs(e.deltaX)&&e.deltaY!==0){
    e.preventDefault();
    tl.scrollLeft+=e.deltaY;
   }
  },{passive:false});
  if(window.ResizeObserver){new ResizeObserver(upd).observe(tl);}
  upd();
 });
 refreshAllTabScroll=function(){updaters.forEach(function(fn){fn();});};
 window.addEventListener('resize',refreshAllTabScroll);
})();
document.addEventListener('click',function(e){var b=e.target.closest('.tab');if(b)selectTab(b,false);});
document.addEventListener('keydown',function(e){
 var b=e.target.closest('[role="tab"]');if(!b)return;
 var tl=b.closest('[role="tablist"]');if(!tl)return;
 var tabs=Array.prototype.slice.call(tl.querySelectorAll('[role="tab"]')),idx=tabs.indexOf(b),next=-1;
 if(e.key==='ArrowRight')next=(idx+1)%tabs.length;
 else if(e.key==='ArrowLeft')next=(idx-1+tabs.length)%tabs.length;
 else if(e.key==='Home')next=0;
 else if(e.key==='End')next=tabs.length-1;
 else return;
 e.preventDefault();
 selectTab(tabs[next],true);
});
document.querySelectorAll('.tabs').forEach(function(t){
 t.addEventListener('beforematch',function(e){
  var p=e.target.closest('.panel');
  if(!p||p.parentNode!==t)return;
  var idx=getPanels(t).indexOf(p),tl=getTabList(t);
  var b=tl&&tl.children[idx];
  if(b)selectTab(b,false);
 });
});
document.addEventListener('click',function(e){
 var g=e.target.closest('[data-goto]');if(!g)return;
 var t=g.closest('.tabs');if(!t)return;
 var tl=getTabList(t);if(!tl)return;
 var btn=Array.prototype.filter.call(tl.children,function(x){return (x.dataset.label||x.textContent).trim()===g.dataset.goto;})[0];
 if(btn){selectTab(btn,false);var top=t.getBoundingClientRect().top+window.scrollY-84;window.scrollTo({top:top,behavior:'smooth'});}
});
function syncHashTab(){
 var h=location.hash;
 if(!h||h.indexOf('#tab-')!==0)return;
 var slug=h.slice(5),btn=document.querySelector('.tab[data-slug="'+slug+'"]');
 if(btn)selectTab(btn,false);
}
window.addEventListener('hashchange',syncHashTab);
syncHashTab();
// ---- filters
document.querySelectorAll('.filters').forEach(function(f){
 var target=f.parentNode.querySelector('.filterable');if(!target)return;
 var items=target.tagName==='TABLE'?target.querySelectorAll('tbody tr'):(target.classList.contains('deep')?target.querySelectorAll('.card'):(target.querySelector('.card,.item')?target.querySelectorAll('.card,.item'):target.children)),state={},fq=f.querySelector('.fq'),cnt=f.querySelector('.count');
 function apply(){var v=fq.value.toLowerCase().trim(),n=0;
  for(var i=0;i<items.length;i++){var el=items[i],ok=!v||(el.dataset.text||el.textContent.toLowerCase()).indexOf(v)>-1;
   for(var k in state){if(state[k]&&el.dataset[k]!==state[k]){ok=false;break;}}
   el.hidden=!ok;if(ok)n++;}
  if(target.classList.contains('deep'))n=target.querySelectorAll('.panel.on .card:not([hidden])').length;
  cnt.textContent=n+' shown';}
 if(target.classList.contains('deep'))target.addEventListener('click',function(e){if(e.target.closest('.tab'))setTimeout(apply,0);});
 fq.addEventListener('input',apply);
 f.querySelectorAll('.chipgroup').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;
  g.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on')});b.classList.add('on');state[g.dataset.key]=b.dataset.v;apply();});});
 var hasQ=Array.prototype.some.call(items,function(el){return el.dataset&&el.dataset.q;});
 var tg=f.querySelector('.chipgroup[data-key="q"]');if(tg&&!hasQ)tg.hidden=true;
 var sorter=f.querySelector('.fsort');
 if(sorter){
  Array.prototype.forEach.call(items,function(el,i){el._i=i;});
  var sortable=items.length>2&&items[0]&&(items[0].classList.contains('card')||items[0].tagName==='TR'||items[0].classList.contains('item'));
  if(!sortable)sorter.hidden=true;
  if(!hasQ)Array.prototype.slice.call(sorter.options).forEach(function(o){if(o.value.charAt(0)==='q')o.remove();});
  var nmOf=function(el){var c=el.querySelector('.ct')||(el.tagName==='TR'?el.cells[1]:el.querySelector('h3'));return (c?c.textContent:el.textContent).trim().toLowerCase();};
  sorter.addEventListener('change',function(){var m=sorter.value,groups=[];
   Array.prototype.forEach.call(items,function(el){var p=el.parentNode,g=null;for(var j=0;j<groups.length;j++)if(groups[j][0]===p)g=groups[j];if(!g){g=[p,[]];groups.push(g);}g[1].push(el);});
   groups.forEach(function(g){g[1].sort(function(a,b){
     if(m==='az')return nmOf(a).localeCompare(nmOf(b));if(m==='za')return nmOf(b).localeCompare(nmOf(a));
     if(m==='qdesc')return (+(b.dataset.q||0))-(+(a.dataset.q||0))||nmOf(a).localeCompare(nmOf(b));
     if(m==='qasc')return (+(a.dataset.q||0))-(+(b.dataset.q||0))||nmOf(a).localeCompare(nmOf(b));
     return a._i-b._i;}).forEach(function(el){g[0].appendChild(el);});});});
 }
 apply();});
// ---- skill level buttons
document.querySelectorAll('.skill').forEach(function(s){var d=JSON.parse(s.dataset.descs),p=s.querySelector('.desc');
 s.querySelectorAll('.lv').forEach(function(b){b.addEventListener('click',function(){s.querySelectorAll('.lv').forEach(function(x){x.classList.remove('on')});b.classList.add('on');p.innerHTML=d[+b.dataset.l-1];});});});
// ---- stat slider + step buttons & visual bars
document.querySelectorAll('.stats').forEach(function(s){var c=JSON.parse(s.dataset.curves),r=s.querySelector('input'),o=s.querySelector('.lvl'),g=s.querySelector('.statgrid'),lab=s.querySelector('label'),qs=s.querySelector('.qual-sel'),qnote=s.querySelector('.qual-note');
 var maxes={};Object.keys(c).forEach(function(k){var vals=Object.keys(c[k]).map(function(x){return c[k][x]});maxes[k]=Math.max.apply(null,vals)||1;});
 if(lab&&r){
  var minus=document.createElement('button'),plus=document.createElement('button');
  minus.type=plus.type='button';minus.className=plus.className='stat-step';minus.textContent='−';plus.textContent='+';
  minus.setAttribute('aria-label','Decrease level');plus.setAttribute('aria-label','Increase level');
  r.parentNode.insertBefore(minus,r);r.parentNode.insertBefore(plus,r.nextSibling);
  minus.addEventListener('click',function(){r.value=Math.max(+r.min,+r.value-1);upd();});
  plus.addEventListener('click',function(){r.value=Math.min(+r.max,+r.value+1);upd();});
 }
 function upd(){var l=+r.value,mult=qs?+qs.value:1,opt=qs?qs.options[qs.selectedIndex]:null,cap=opt&&opt.dataset.cap?+opt.dataset.cap:0;
  o.textContent=l;
  if(qnote)qnote.textContent=cap?('Level cap at this quality: Lv '+cap+' (up to Lv '+opt.dataset.rcap+' with research)'):'Raw 1.00× base curve';
  g.innerHTML=Object.keys(c).map(function(k){var m=c[k],v=m[l];
  if(v===undefined){var ks=Object.keys(m).map(Number).sort(function(a,b){return a-b}),lo=ks.filter(function(x){return x<=l}).pop();v=lo===undefined?m[ks[0]]:m[lo];}
  var sv=v*mult,pct=Math.min(100,Math.max(6,Math.round((v/maxes[k])*100)));
  return '<div>'+k+'<b>'+(Math.round(sv*100)/100)+'</b>'+(mult!==1?'<small class="stat-base">1.0× base: '+(Math.round(v*100)/100)+'</small>':'')+'<span class="stat-bar"><i style="width:'+pct+'%"></i></span></div>'}).join('');}
 r.addEventListener('input',upd);
 if(qs)qs.addEventListener('change',function(){var opt=qs.options[qs.selectedIndex],cap=opt&&opt.dataset.rcap?+opt.dataset.rcap:0;if(cap&&+r.value>cap)r.value=cap;upd();});
 upd();});
// ---- responsive table labels & card mode
document.querySelectorAll('table').forEach(function(t){
 var ths=Array.prototype.map.call(t.querySelectorAll('thead th'),function(h){return h.textContent.trim();});
 if(!ths.length)return;
 if(ths.length>=4&&!t.classList.contains('compact'))t.classList.add('resp-cards');
 t.querySelectorAll('tbody tr').forEach(function(tr){
  var tds=tr.children;
  for(var i=0;i<tds.length;i++){
   if(ths[i])tds[i].setAttribute('data-label',ths[i]);
   if(tds[i].textContent.length>48)tds[i].classList.add('cell-wide');
  }
 });
});
// ---- scroll to top
var topBtn=document.getElementById('to-top');
if(topBtn){
 window.addEventListener('scroll',function(){topBtn.hidden=window.scrollY<380;},{passive:true});
 topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
}
})();
