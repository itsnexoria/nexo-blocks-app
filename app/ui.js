/* Nexo Blocks UI layer. Depends on core.js (globals: state, DEFS, ORDER, TABS, CATS, N, newNode, ...). */
const $=id=>document.getElementById(id);
function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
const bridge=window.nexo||null;
const KEY='nexo-blocks:v2',PREFS_KEY='nexo-blocks:prefs';
const prefs={theme:'system',zoom:100,font:12.5,dev:'full',pw:268,sw:400,accent:'ember',autosave:false};
const ACCENTS=[{id:'ember',name:'Ember'},{id:'ocean',name:'Ocean',c:'#3b9dff',ink:'#04121f'},{id:'mint',name:'Mint',c:'#2fcf8f',ink:'#04170e'},{id:'grape',name:'Grape',c:'#a78bfa',ink:'#120a26'},{id:'rose',name:'Rose',c:'#ff6b9a',ink:'#240612'}];
const STORE_KEY='nexo-blocks:store';

/* ---------- prefs ---------- */
function loadPrefs(){try{Object.assign(prefs,JSON.parse(localStorage.getItem(PREFS_KEY)||'{}'));}catch(e){}}
function savePrefs(){try{localStorage.setItem(PREFS_KEY,JSON.stringify(prefs));}catch(e){}}
function fitPreview(){
  const f=$('frame'),box=$('preview');
  const W=prefs.dev==='phone'?390:prefs.dev==='tablet'?768:0;
  const availW=box.clientWidth-16,availH=box.clientHeight-16;
  if(!W||availW<=0||availH<=0){f.style.width='100%';f.style.height='100%';f.style.zoom='1';return;}
  const k=Math.min(1,availW/W);
  f.style.zoom=String(k);f.style.width=W+'px';f.style.height=Math.floor(availH/k)+'px';
}
window.addEventListener('resize',fitPreview);
function applyPrefs(){
  const r=document.documentElement;
  $('main').style.setProperty('--pw',prefs.pw+'px');$('main').style.setProperty('--sw',prefs.sw+'px');
  if(prefs.theme==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',prefs.theme);
  $('ws').style.zoom=prefs.zoom/100;
  r.style.setProperty('--code-size',prefs.font+'px');
  document.querySelectorAll('#themeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.t===prefs.theme));
  $('autoSave').checked=!!prefs.autosave;
  $('zoom').value=prefs.zoom;$('zoomVal').textContent=prefs.zoom+'%';
  $('fsize').value=prefs.font;$('fsizeVal').textContent=prefs.font+'px';
  fitPreview();
  const ac=ACCENTS.find(a=>a.id===prefs.accent)||ACCENTS[0];
  if(ac.c){r.style.setProperty('--accent',ac.c);r.style.setProperty('--accent-ink',ac.ink);}else{r.style.removeProperty('--accent');r.style.removeProperty('--accent-ink');}
  document.querySelectorAll('#accentRow button').forEach(b=>b.classList.toggle('on',b.dataset.a===prefs.accent));
  document.querySelectorAll('#devSeg button').forEach(b=>b.classList.toggle('on',b.dataset.d===prefs.dev));
}

/* ---------- helpers ---------- */
function tabDef(){return TABS.find(t=>t.id===state.tab);}
function fit(i){i.size=Math.max(2,Math.min(42,(i.value||'').length+1));}
function removeAt(loc,node){if(!loc)return;if(loc.list){const i=loc.list.indexOf(node);if(i>=0)loc.list.splice(i,1);}else loc.node.s[loc.name]='';}
function renameId(oldId,newId){
  const w=state.ws.web;if(!w||!oldId)return;
  ['html','css','js'].forEach(k=>w[k].forEach(n=>visit(n,x=>{
    DEFS[x.t].parts.forEach(p=>{if(typeof p==='string'||!p.o)return;
      if(p.ids&&x.v[p.o]===oldId)x.v[p.o]=newId;
      if(p.target&&(x.v[p.o]==='#'+oldId||x.v[p.o]==='#'+oldId+':hover'))x.v[p.o]='#'+newId+x.v[p.o].slice(oldId.length+1);});
  })));
}
function baseName(p){return String(p).split(/[\\/]/).pop();}
function rebuildNames(){
  const set=new Set();const w=state.ws[state.tab];
  Object.keys(w).forEach(k=>w[k].forEach(n=>visit(n,x=>{DEFS[x.t].parts.forEach(p=>{if(typeof p!=='string'&&p.ident&&x.v[p.f])set.add(x.v[p.f]);});})));
  const dl=$('nameList');dl.textContent='';set.forEach(v=>{const o=document.createElement('option');o.value=v;dl.appendChild(o);});
  if(state.cat==='mine'&&!state.q.trim()&&!drag&&!pend)renderPalette();
}
function selectNode(n){
  state.sel=n;
  document.querySelectorAll('.blk.sel').forEach(e=>e.classList.remove('sel'));
  if(n)document.querySelectorAll('#ws .blk').forEach(e=>{if(e._node===n)e.classList.add('sel');});
  if(state.tab!=='web')renderCode();
  else{const w=$('frame').contentWindow;if(w)try{w.postMessage({nexoHl:(n&&n.v&&n.v.id)||''},'*');}catch(e){}}
}
function elFor(node){return Array.prototype.find.call(document.querySelectorAll('#ws .blk'),e=>e._node===node)||null;}

/* ---------- block rendering ---------- */
function part(p,node,pal){
  if(typeof p==='string')return mk('span','lbl',p);
  if(p.s){
    const w=mk('span','slot');w._slot={node:node,name:p.s};const v=node.s[p.s];
    if(v&&typeof v==='object')w.appendChild(renderBlock(v,null,{node:node,name:p.s},pal));
    else{const i=mk('input','si');i.value=v==null?'':v;i.spellcheck=false;i.autocomplete='off';i.setAttribute('aria-label',p.s);fit(i);
      i.oninput=()=>{node.s[p.s]=i.value;fit(i);update();};w.appendChild(i);}
    return w;
  }
  if(p.o){
    const sel=mk('select');let cur=String(node.v[p.o]);const list=selOpts(p).slice();
    if(p.ids&&cur.charAt(0)==='('&&list[0].charAt(0)!=='('){cur=list[0];node.v[p.o]=cur;}
    if(list.indexOf(cur)<0)list.unshift(cur);
    list.forEach(o=>{const op=mk('option',null,o);op.value=o;sel.appendChild(op);});
    sel.value=cur;sel.onchange=()=>{node.v[p.o]=sel.value;update();};return sel;
  }
  const clean=p.ident?/\W/g:p.id?/[^\w-]/g:null;
  const i=mk('input','fi');if(p.k==='color')i.type='color';if(p.ident)i.setAttribute('list','nameList');
  i.value=node.v[p.f];i.spellcheck=false;i.autocomplete='off';i.setAttribute('aria-label',p.f);
  if(p.k!=='color')fit(i);
  i.dataset.prev=i.value;
  i.oninput=()=>{let v=i.value;if(clean){v=v.replace(clean,'');if(v!==i.value)i.value=v;}node.v[p.f]=v;if(p.k!=='color')fit(i);update();};
  if(p.id)i.onchange=()=>{const old=i.dataset.prev;i.dataset.prev=i.value;if(old!==i.value){renameId(old,i.value);commit();}};
  return i;
}
function renderBlock(node,lane,loc,pal){
  const d=DEFS[node.t];const el=mk('div','blk '+d.shape);el._node=node;el._loc=loc;
  el.style.setProperty('--h',CATS[d.cat].h);
  if(!pal&&node===state.sel)el.classList.add('sel');
  if(node.off)el.classList.add('off');
  if(!pal&&node===state.bad)el.classList.add('bad');
  const row=mk('div','row');
  if(d.shape!=='expr')row.appendChild(mk('span','grip'));
  if(d.shape==='c'&&!pal){const f=mk('button','fold',node.fold?'\u25B8':'\u25BE');f.type='button';f.title=node.fold?'Expand':'Collapse';f.setAttribute('aria-label',f.title);f.onclick=ev=>{ev.stopPropagation();node.fold=!node.fold;commit();};row.appendChild(f);}
  d.parts.forEach(p=>row.appendChild(part(p,node,pal)));
  if(d.shape==='c'&&node.fold&&!pal){const c=node.b.length+node.e.length;row.appendChild(mk('span','badge',c+(c===1?' block':' blocks')));}
  if(!pal){const x=mk('button','x','×');x.type='button';x.title='Remove';x.setAttribute('aria-label','Remove block');
    x.onclick=ev=>{ev.stopPropagation();removeAt(loc,node);if(state.sel===node)state.sel=null;commit();};row.appendChild(x);}
  el.appendChild(row);
  if(d.shape==='c'&&node.fold&&!pal){el.appendChild(mk('div','foot'));return el;}
  if(d.shape==='c'){
    const bl=d.bodyLane||lane;
    el.appendChild(stack(node.b,bl,pal));
    if(d.hasElse){el.appendChild(mk('div','mid',d.midLabel||'otherwise'));el.appendChild(stack(node.e,bl,pal));}
    el.appendChild(mk('div','foot'));
  }
  return el;
}
function stack(list,lane,pal){
  const s=mk('div','stack'+(pal?' static':''));s._list=list;s.dataset.lane=lane;
  list.forEach(n=>s.appendChild(renderBlock(n,lane,{list:list},pal)));
  return s;
}
function renderWs(){
  const ws=$('ws');const top=ws.scrollTop;ws.textContent='';const w=state.ws[state.tab];
  const lanes=state.tab==='web'
    ?[['html','Page','HTML · what shows up on screen',w.html],['css','Style','CSS · how it looks',w.css],['js','Behavior','JavaScript · what it does',w.js]]
    :[['main','Program','runs from top to bottom',w.main]];
  lanes.forEach(l=>{
    const c=mk('section','lane l-'+l[0]);const h=mk('div','lane-h');h.appendChild(mk('h2',null,l[1]));h.appendChild(mk('span',null,l[2]));
    c.appendChild(h);c.appendChild(stack(l[3],l[0],false));ws.appendChild(c);
  });
  ws.scrollTop=top;rebuildNames();
}
function mineEntries(){
  const sc=scanNames(state.ws[state.tab]);const out=[];
  sc.vars.forEach(v=>{
    out.push({def:DEFS.getvar,make:()=>N('getvar',{name:v})});
    out.push({def:DEFS.setvar,make:()=>N('setvar',{name:v})});
    out.push({def:DEFS.changevar,make:()=>N('changevar',{name:v})});
  });
  sc.fns.forEach(f=>{
    out.push({def:DEFS.call,make:()=>N('call',{name:f.name},{args:f.params})});
    out.push({def:DEFS.callv,make:()=>N('callv',{name:f.name},{args:f.params})});
  });
  return out.concat(snipEntries());
}
function defText(d){return (d.parts.filter(p=>typeof p==='string').join(' ')+' '+d.id+' '+CATS[d.cat].n).toLowerCase();}
let recent=[];try{recent=JSON.parse(localStorage.getItem('nexo-blocks:recent')||'[]')||[];}catch(e){recent=[];}
function noteRecent(id){if(!DEFS[id]||id==='call'||id==='callv')return;recent=[id].concat(recent.filter(x=>x!==id)).slice(0,14);try{localStorage.setItem('nexo-blocks:recent',JSON.stringify(recent));}catch(e){}}
function renderPalette(){
  const t=tabDef();if(t.cats.indexOf(state.cat)<0&&!(state.cat==='recent'&&recent.length))state.cat=t.cats[0];
  const q=state.q.trim().toLowerCase();
  const chips=$('chips');chips.textContent='';
  if(recent.length){const r=mk('button','chip'+('recent'===state.cat&&!q?' on':''),'\u2605 Recent');r.type='button';r.style.setProperty('--h',48);r.onclick=()=>{state.cat='recent';state.q='';$('search').value='';renderPalette();};chips.appendChild(r);}
  t.cats.forEach(c=>{const b=mk('button','chip'+(c===state.cat&&!q?' on':''),CATS[c].n);b.type='button';b.style.setProperty('--h',CATS[c].h);
    b.onclick=()=>{state.cat=c;state.q='';$('search').value='';renderPalette();};chips.appendChild(b);});
  const pl=$('plist');pl.textContent='';
  const mine=!q&&state.cat==='mine';
  const items=mine?[]:(!q&&state.cat==='recent'?recent.map(i=>DEFS[i]).filter(d=>d&&t.cats.indexOf(d.cat)>=0&&usableIn(d,state.tab)):q?ORDER.filter(d=>t.cats.indexOf(d.cat)>=0&&defText(d).indexOf(q)>=0):ORDER.filter(d=>d.cat===state.cat)).filter(d=>usableIn(d,state.tab));
  const entries=mine?mineEntries():items.map(d=>({def:d,make:()=>newNode(d.id)}));
  pl.appendChild(mk('p','hint',entries.length?'Drag blocks into the workspace, or click one to add it.':mine?'Variables and functions you create show up here, ready to reuse.':'No blocks match "'+state.q+'".'));
  entries.forEach(e=>{const it=mk('div','pal-item');it._def=e.def;it._make=e.make;it._snip=e.snip||null;it.appendChild(renderBlock(e.make(),'x',null,true));pl.appendChild(it);});
}
function renderTabs(){
  const nav=$('tabs');nav.textContent='';
  TABS.forEach(t=>{const b=mk('button','tab'+(t.id===state.tab?' on':''),t.name);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(t.id===state.tab));
    b.onclick=()=>switchTab(t.id);nav.appendChild(b);});
}

/* ---------- syntax highlight ---------- */
const KW={rb:'def end if elsif else unless while until for in do return break next true false nil puts print begin rescue require class module and or not then yield',php:'function return if else elseif for foreach while do as echo break continue true false null new try catch throw require_once include_once array and or',js:'var let const function return if else for while of in new break continue true false null undefined document window',py:'def return if elif else for while in not and or break continue True False None import pass try except',lua:'function end return if then else elseif for while do in not and or break true false nil local'};
const COM={rb:/#[^\n]*/,php:/\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\//,py:/#[^\n]*/,lua:/--[^\n]*/,css:/\/\*[\s\S]*?\*\//,html:/<!--[\s\S]*?-->/,js:/\/\/[^\n]*|\/\*[\s\S]*?\*\//};
const STR=/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/;
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function hl(code,kind){
  const kws=new Set((KW[kind]||'').split(' '));
  const re=new RegExp('('+COM[kind].source+')|('+STR.source+')|(#[0-9a-fA-F]{3,8}\\b|\\b\\d+(?:\\.\\d+)?(?:px|em|rem|%|vh|vw|ms|s)?\\b)|(<\\/?[a-zA-Z][\\w-]*|[A-Za-z_][\\w-]*)','g');
  let out='',last=0,m;
  while((m=re.exec(code))){
    out+=esc(code.slice(last,m.index));last=re.lastIndex;let cls=null;
    if(m[1])cls='c';else if(m[2])cls='s';else if(m[3])cls='n';
    else if(m[4]){const w=m[4];
      if(kind==='html'){if(w[0]==='<')cls='t';}
      else if(kind==='css'){if(/^\s*:/.test(code.slice(re.lastIndex)))cls='k';}
      else if(kws.has(w))cls='k';}
    out+=cls?'<span class="h-'+cls+'">'+esc(m[0])+'</span>':esc(m[0]);
  }
  return out+esc(code.slice(last));
}
function currentCode(){
  const t=tabDef();
  if(state.tab==='web'){
    const p=genWeb(false);const k=state.codeTab;
    return {text:k==='html'?p.html:k==='css'?p.css:k==='js'?p.js:fullDoc(p,null),kind:k==='full'?'html':k};
  }
  return {text:genProgram(t.lang,state.ws[state.tab].main,false),kind:t.lang};
}
const EMPTYMSG={rb:'# Drag blocks into the program to see Ruby here',php:'// Drag blocks into the program to see PHP here',py:'# Drag blocks into the program to see Python here',lua:'-- Drag blocks into the program to see Lua here',js:'// Drag blocks into the program to see JavaScript here',html:'<!-- Add blocks to see code here -->',css:'/* Add style blocks to see CSS here */'};
function markCode(html){
  if(state.tab==='web'||!state.sel)return html;
  const map=genProgramMap(tabDef().lang,state.ws[state.tab].main,false).nodes;const set=new Set();visit(state.sel,x=>set.add(x));
  return html.split('\n').map((l,i)=>map[i]&&set.has(map[i])?'<span class="cl">'+l+'</span>':l).join('\n');
}
function renderCode(){
  const c=currentCode();const text=c.text||EMPTYMSG[c.kind];
  $('code').innerHTML=c.text?markCode(hl(text,c.kind)):hl(text,c.kind);
  const cl=$('code').querySelector('.cl');if(cl&&cl.scrollIntoView)cl.scrollIntoView({block:'nearest'});
  const t=tabDef();const ct=$('codeTabs');ct.textContent='';
  if(state.tab==='web'){
    $('codeTitle').textContent='Code';
    [['full','Full page'],['html','HTML'],['css','CSS'],['js','JS']].forEach(a=>{const b=mk('button',state.codeTab===a[0]?'on':'',a[1]);b.type='button';b.onclick=()=>{state.codeTab=a[0];renderCode();};ct.appendChild(b);});
  }else $('codeTitle').textContent=t.file;
}

/* ---------- running ---------- */
const BRIDGE='(function(){var P=function(t,m){try{parent.postMessage({nexo:1,t:t,m:m},"*")}catch(e){}};var f=function(a){return[].map.call(a,function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")};console.log=function(){P("log",f(arguments))};console.error=function(){P("err",f(arguments))};window.onerror=function(m,s,l){P("err",String(m)+(l?" (line "+l+")":""));return true};})();';
const rt={};let running=null,runSeq=0,curLine=null,curKind=null,runTok=0,prevT;
function trimLog(){const c=$('console');while(c.children.length>800)c.removeChild(c.firstChild);c.scrollTop=c.scrollHeight;}
function newLine(kind){const l=mk('div','ln'+(kind==='err'?' err':kind==='muted'?' muted':kind==='in'?' in':''));$('console').appendChild(l);return l;}
function addLog(kind,msg){curLine=null;newLine(kind).textContent=msg;trimLog();}
function clearLog(){$('console').textContent='';curLine=null;outTail='';drawReset();uiReset();giReset();}
let outTail='';
function onOut(text){
  text=outTail+String(text);outTail='';
  const parts=text.replace(/\r/g,'').split('\n');
  const tail=parts.pop();
  parts.forEach(l=>{if(l.indexOf('@@nx ')===0)nxLine(l);else appendOut('out',l+'\n');});
  if(tail){const pre='@@nx ';if(tail.indexOf(pre)===0||(tail.length<pre.length&&pre.indexOf(tail)===0))outTail=tail;else appendOut('out',tail);}
}
const DR={w:480,h:320,bg:'#12141b',vis:null,off:null,offc:null,hold:false,holdT:null,raf:0,used:false,log:[]};
function drawEnsure(){
  if(DR.offc)return;
  try{DR.vis=$('drawCanvas').getContext('2d');DR.offc=document.createElement('canvas');DR.offc.width=DR.w;DR.offc.height=DR.h;DR.off=DR.offc.getContext('2d');}catch(e){DR.offc=DR.offc||{};}
}
function drawPaint(){
  DR.raf=0;if(!DR.vis||!DR.off)return;
  DR.vis.clearRect(0,0,DR.w,DR.h);DR.vis.drawImage(DR.offc,0,0);
}
function drawSoon(){if(DR.hold||DR.raf)return;DR.raf=requestAnimationFrame(drawPaint);}
function drawReset(){
  DR.used=false;DR.font=20;DR.log=[];DR.hold=false;clearTimeout(DR.holdT);DR.bg='#12141b';
  $('drawWrap').hidden=true;$('outCard').dataset.draw='';
  if(DR.off){DR.w=480;DR.h=320;$('drawCanvas').width=480;$('drawCanvas').height=320;DR.offc.width=480;DR.offc.height=320;}
}
function drawCmd(line){
  const a=line.slice(5).split(' ');const op=a[0];
  const n=i=>parseFloat(a[i]);
  const col=v=>(/^(#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,20}|(hsl|rgb)a?\([0-9.,%\s-]*\))$/.test(v||'')?v:'#ffffff');
  if(!DR.used){DR.used=true;$('drawWrap').hidden=false;$('outCard').dataset.draw='1';}
  drawEnsure();DR.log.push(line);if(DR.log.length>2000)DR.log.shift();
  const g=DR.off;
  if(op==='size'){const w=Math.max(40,Math.min(1200,n(1)||480)),h=Math.max(40,Math.min(900,n(2)||320));DR.w=w;DR.h=h;if(DR.offc){DR.offc.width=w;DR.offc.height=h;}$('drawCanvas').width=w;$('drawCanvas').height=h;if(g){g.fillStyle=DR.bg;g.fillRect(0,0,w,h);}drawSoon();return;}
  if(op==='frame'){DR.hold=false;clearTimeout(DR.holdT);drawPaint();return;}
  if(op==='clear'||op==='bg'){
    if(op==='bg')DR.bg=col(a[1]);
    if(g){g.fillStyle=DR.bg;g.fillRect(0,0,DR.w,DR.h);}
    if(op==='clear'){DR.hold=true;clearTimeout(DR.holdT);DR.holdT=setTimeout(()=>{DR.hold=false;drawSoon();},150);}
    drawSoon();return;
  }
  if(op==='font'){DR.font=Math.max(6,Math.min(200,n(1)||20));drawSoon();return;}
  if(!g)return;
  if(op==='rect'){g.fillStyle=col(a[5]);g.fillRect(n(1),n(2),n(3),n(4));}
  else if(op==='circle'){g.fillStyle=col(a[4]);g.beginPath();g.arc(n(1),n(2),Math.max(0,n(3)),0,Math.PI*2);g.fill();}
  else if(op==='line'){g.strokeStyle=col(a[5]);g.lineWidth=2;g.beginPath();g.moveTo(n(1),n(2));g.lineTo(n(3),n(4));g.stroke();}
  else if(op==='text'){g.fillStyle=col(a[3]);g.font=(DR.font||20)+'px system-ui, sans-serif';g.fillText(a.slice(4).join(' '),n(1),n(2));}
  else if(op==='ring'){g.strokeStyle=col(a[4]);g.lineWidth=Math.max(1,n(5)||2);g.beginPath();g.arc(n(1),n(2),Math.max(0,n(3)),0,Math.PI*2);g.stroke();}
  else if(op==='oval'){g.fillStyle=col(a[5]);g.beginPath();g.ellipse(n(1),n(2),Math.max(0,n(3)),Math.max(0,n(4)),0,0,Math.PI*2);g.fill();}
  else if(op==='tri'){g.fillStyle=col(a[7]);g.beginPath();g.moveTo(n(1),n(2));g.lineTo(n(3),n(4));g.lineTo(n(5),n(6));g.closePath();g.fill();}
  else if(op==='orect'){g.strokeStyle=col(a[5]);g.lineWidth=Math.max(1,n(6)||2);g.strokeRect(n(1),n(2),n(3),n(4));}
  drawSoon();
}

/* ---------- window (GUI) renderer ---------- */
const UI={els:{},queue:[],waiting:false,used:false,warned:false};
function uiReset(){UI.els={};UI.queue=[];UI.waiting=false;UI.used=false;UI.warned=false;$('uiBody').textContent='';$('uiWrap').hidden=true;$('uiWrap').classList.remove('ended');$('uiTitle').textContent='My app';}
function uiSend(s){if(running&&bridge)bridge.stdin(running,s+'\n');}
function uiFlush(){if(UI.waiting&&UI.queue.length){UI.waiting=false;uiSend(UI.queue.shift());}}
function uiPush(ev){if(UI.queue.indexOf(ev)<0&&UI.queue.length<50)UI.queue.push(ev);uiFlush();}
const GI={mx:0,my:0,down:false,clicked:false,cx:0,cy:0,keys:{}};
function giReset(){GI.mx=GI.my=GI.cx=GI.cy=0;GI.down=GI.clicked=false;GI.keys={};}
function giPos(ev){const c=$('drawCanvas'),r=c.getBoundingClientRect();return [Math.round((ev.clientX-r.left)*(c.width/(r.width||1))),Math.round((ev.clientY-r.top)*(c.height/(r.height||1)))];}
function giInit(){const c=$('drawCanvas');if(!c||!c.addEventListener)return;
  c.addEventListener('pointermove',e=>{const p=giPos(e);GI.mx=p[0];GI.my=p[1];});
  c.addEventListener('pointerdown',e=>{const p=giPos(e);GI.mx=p[0];GI.my=p[1];GI.down=true;});
  c.addEventListener('pointerup',()=>{GI.down=false;});
  c.addEventListener('click',e=>{const p=giPos(e);GI.cx=p[0];GI.cy=p[1];GI.clicked=true;});
  const nm=e=>e.key===' '?'Space':e.key.replace(/^Arrow/,'');
  const skip=e=>/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'');
  document.addEventListener('keydown',e=>{if(!running||skip(e))return;GI.keys[nm(e).toLowerCase()]=true;if(/^(Left|Right|Up|Down|Space)$/.test(nm(e)))e.preventDefault();});
  document.addEventListener('keyup',e=>{delete GI.keys[nm(e).toLowerCase()];});}
giInit();
function uiVal(id){if(id.charAt(0)==='@'){if(id==='@mx')return String(GI.mx);if(id==='@my')return String(GI.my);if(id==='@mdown')return GI.down?'true':'false';if(id==='@cx')return String(GI.cx);if(id==='@cy')return String(GI.cy);if(id==='@clicked'){const v=GI.clicked;GI.clicked=false;return v?'true':'false';}if(id.indexOf('@key:')===0)return GI.keys[id.slice(5).toLowerCase()]?'true':'false';return '';}const e=UI.els[id];if(!e)return '';if(e.kind==='check')return e.input.checked?'true':'false';return String(e.input.value).replace(/[\r\n]+/g,' ');}
function uiSet(e,v){
  if(e.kind==='check')e.input.checked=(v==='true'||v==='1'||v==='True');
  else if(e.kind==='label'||e.kind==='heading'||e.kind==='button')e.input.textContent=v;
  else if(e.kind==='image'){if(/^https?:\/\//i.test(v))e.input.src=v;}
  else e.input.value=v;
}
function uiCmd(line){
  const a=line.slice(8).split(' ');const op=a[0],id=a[1]||'',rest=a.slice(2).join(' ');
  if(op==='get'&&id.charAt(0)==='@'){uiSend(uiVal(id));return;}
  if(!UI.used){UI.used=true;$('uiWrap').hidden=false;if(!bridge&&!UI.warned){UI.warned=true;addLog('muted','Windows are interactive in the desktop app.');}}
  const body=$('uiBody');
  if(op==='title'){$('uiTitle').textContent=a.slice(1).join(' ')||'App';return;}
  if(op==='clear'){body.textContent='';UI.els={};return;}
  if(op==='wait'){UI.waiting=true;uiFlush();return;}
  if(op==='get'){uiSend(uiVal(id));return;}
  if(op==='set'){const e=UI.els[id];if(e)uiSet(e,rest);return;}
  if(op==='add'){const e=UI.els[id];if(e&&e.kind==='list'){const o=mk('option',null,rest);e.input.appendChild(o);}return;}
  if(op==='clearlist'){const e=UI.els[id];if(e&&e.kind==='list')e.input.textContent='';return;}
  if(op==='enable'||op==='disable'){const e=UI.els[id];if(e&&e.input)e.input.disabled=op==='disable';return;}
  let el,input;
  if(op==='label'||op==='heading'){el=input=mk('div','uw-'+op,rest);}
  else if(op==='button'){el=input=mk('button','btn',rest);el.type='button';el.onclick=()=>uiPush('click '+id);}
  else if(op==='input'){el=input=mk('input','uw-in');input.type='text';input.placeholder=rest;input.onchange=()=>uiPush('change '+id);}
  else if(op==='check'){el=mk('label','uw-check');input=mk('input');input.type='checkbox';input.onchange=()=>uiPush('change '+id);el.appendChild(input);el.appendChild(mk('span',null,rest));}
  else if(op==='slider'){const r=rest.split(' ');el=input=mk('input','uw-slider');input.type='range';input.min=parseFloat(r[0])||0;input.max=isNaN(parseFloat(r[1]))?100:parseFloat(r[1]);input.value=input.min;input.oninput=()=>uiPush('change '+id);}
  else if(op==='select'){el=input=mk('select','uw-in');rest.split(',').forEach(o=>{const x=mk('option',null,o.trim());input.appendChild(x);});input.onchange=()=>uiPush('change '+id);}
  else if(op==='textarea'){el=input=mk('textarea','uw-in');input.rows=4;input.placeholder=rest;input.onchange=()=>uiPush('change '+id);}
  else if(op==='list'){el=input=mk('select','uw-in');input.size=5;input.onchange=()=>uiPush('change '+id);}
  else if(op==='image'){el=input=mk('img','uw-img');if(/^https?:\/\//i.test(rest)||/^data:image\//i.test(rest))input.src=rest;input.alt='';}
  else if(op==='progress'){el=input=mk('progress');input.max=100;input.value=parseFloat(rest)||0;}
  else return;
  if(UI.els[id]&&UI.els[id].el.parentNode)UI.els[id].el.parentNode.removeChild(UI.els[id].el);
  UI.els[id]={kind:op,el:el,input:input};body.appendChild(el);
}
function nxLine(l){if(l.indexOf('@@nx ui ')===0)uiCmd(l);else drawCmd(l);}
function appendOut(kind,text){
  const parts=text.replace(/\r/g,'').split('\n');
  parts.forEach((seg,i)=>{
    if(i>0)curLine=null;
    if(seg===''&&i===parts.length-1)return;
    if(!curLine||curKind!==kind){curLine=newLine(kind);curKind=kind;}
    curLine.textContent+=seg;
  });
  trimLog();
}
function refreshRunBtn(){
  const web=state.tab==='web';
  $('runLbl').textContent=running?'Stop':web?'Refresh':'Run';
  $('runBtn').classList.toggle('stop',!!running);
  $('icPlay').hidden=!!running;$('icStop').hidden=!running;
}
function setRunning(id){running=id;refreshRunBtn();$('stdinRow').hidden=!id;if(id)$('stdin').focus();}
function stopRun(silent){if(!running)return;if(bridge)bridge.stop(running);if(silent)setRunning(null);}
function loadStore(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'{}')||{};}catch(e){return {};}}
const EDITOR='(function(){var P=function(t,m){try{parent.postMessage({nexo:1,t:t,m:m},"*")}catch(e){}};var hl=null,old="";var up=function(e){var n=e.target;while(n&&n!==document.body&&!n.id)n=n.parentNode;return n&&n.id?n:null};document.addEventListener("click",function(e){var t=up(e);if(t)P("pick",t.id)},true);document.addEventListener("dblclick",function(e){var t=up(e);if(!t||/^(INPUT|TEXTAREA|SELECT|CANVAS|IMG|VIDEO|AUDIO)$/.test(t.tagName))return;t.contentEditable="true";t.focus();var done=function(){t.removeEventListener("blur",done);t.contentEditable="false";P("edit",JSON.stringify([t.id,t.textContent]))};t.addEventListener("blur",done);t.addEventListener("keydown",function(k){if(k.key==="Enter"){k.preventDefault();t.blur()}})},true);window.addEventListener("message",function(e){var d=e.data;if(!d||d.nexoHl===undefined)return;if(hl){hl.style.outline=old;hl=null}var el=d.nexoHl?document.getElementById(d.nexoHl):null;if(el){hl=el;old=el.style.outline;el.style.outline="2px solid #ff7a45";el.style.outlineOffset="2px"}})})();';
function refreshPreview(){clearLog();$('frame').srcdoc=fullDoc(genWeb(true),BRIDGE+EDITOR+'window.__nxs='+JSON.stringify(loadStore()).replace(/<\//g,'<\\/')+';');}
function runTwin(){
  clearLog();const tok=++runTok;const js=genProgram('js',state.ws[state.tab].main,true);
  $('frame').srcdoc='<!DOCTYPE html><meta charset="utf-8"><script>'+BRIDGE+'<\/script><script>\n'+safe(js)+'\n<\/script>';
  setTimeout(()=>{if(tok===runTok&&!$('console').children.length)addLog('muted','Finished with no output. Add a print block to see results.');},500);
  setTimeout(()=>{if(tok===runTok)checkChallenge();},1200);
}
let runMap=null,errBuf='';
function unfoldTo(target){
  let changed=false;
  (function walk(list,anc){list.forEach(n=>{
    if(n===target)anc.forEach(a=>{if(a.fold){a.fold=false;changed=true;}});
    walk(n.b||[],anc.concat(n));walk(n.e||[],anc.concat(n));
  });})(Array.prototype.concat.apply([],Object.values(state.ws[state.tab])),[]);
  return changed;
}
function flagError(){
  if(!runMap)return;const t=tabDef();
  const ls=errorLines(t.lang,errBuf);
  for(let i=0;i<ls.length;i++){
    const n=nodeAtLine(runMap,ls[i]);
    if(n){state.bad=n;if(unfoldTo(n))renderWs();else renderWs();const el=elFor(n);if(el&&el.scrollIntoView)el.scrollIntoView({block:'center'});addLog('muted','The highlighted block caused this error.');return;}
  }
}
function runReal(){
  const t=tabDef();clearLog();state.bad=null;errBuf='';renderWs();
  const id=++runSeq;setRunning(id);
  runMap=genProgramMap(t.lang,state.ws[t.id].main,false);
  bridge.run({id:id,lang:t.id,code:runMap.code});
  if(t.id==='py'&&rt.py&&String(rt.py.ver).indexOf('built in')>=0)addLog('muted','Starting built-in Python...');
}
function runCode(){
  if(running){stopRun(false);return;}
  const t=tabDef();
  if(state.tab==='web'){refreshPreview();return;}
  if(bridge&&rt[t.id]&&rt[t.id].ok)runReal();
  else{runTwin();if(bridge&&rt[t.id])addLog('muted',t.name+' was not found on this computer, so this ran the JavaScript version.');}
}
function schedulePreview(){clearTimeout(prevT);prevT=setTimeout(refreshPreview,450);}
window.addEventListener('message',e=>{
  if(e.source!==$('frame').contentWindow)return;const d=e.data;if(!d||!d.nexo)return;
  if(d.t==='pick'){
    let f=null;state.ws.web.html.forEach(n=>visit(n,x=>{if(!f&&x.v&&x.v.id===d.m)f=x;}));
    if(f){if(unfoldTo(f))renderWs();selectNode(f);const el=elFor(f);if(el&&el.scrollIntoView)el.scrollIntoView({block:'center'});}
    return;
  }
  if(d.t==='edit'){
    try{const kv=JSON.parse(d.m);let f=null;state.ws.web.html.forEach(n=>visit(n,x=>{if(!f&&x.v&&x.v.id===kv[0])f=x;}));
      if(f&&'text' in f.v&&String(kv[1]).trim()&&f.v.text!==String(kv[1]).trim()){f.v.text=String(kv[1]).trim();commit();toast('Text updated');}}catch(x){}
    return;
  }
  if(d.t==='save'){try{const kv=JSON.parse(d.m);const st=loadStore();st[kv[0]]=kv[1];localStorage.setItem(STORE_KEY,JSON.stringify(st));}catch(x){}return;}
  if(d.t==='log'&&String(d.m).indexOf('@@nx ')===0){nxLine(String(d.m));return;}
  addLog(d.t,String(d.m));
});
function renderOutHead(){
  const web=state.tab==='web',t=tabDef();
  $('outCard').dataset.mode=web?'web':'run';
  $('outTitle').textContent=web?'Live preview':'Output';
  refreshRunBtn();fitPreview();
  const pill=$('rtPill'),note=$('outNote');
  pill.hidden=true;note.hidden=true;
  $('devSeg').hidden=!web;$('openWeb').hidden=!(web&&bridge);$('folderBtn').hidden=!(web&&bridge);
  if(web){note.hidden=false;note.textContent='Rebuilds as you drag.';return;}
  if(!bridge){if(t.id!=='js'){note.hidden=false;note.textContent='Run uses the JavaScript version of your blocks. The desktop app runs real '+t.name+'.';}return;}
  const r=rt[t.id];pill.hidden=false;
  if(!r){pill.textContent='checking…';pill.className='pill';}
  else if(r.ok){pill.textContent=r.ver;pill.className='pill ok';}
  else{pill.textContent=t.name+' not found';pill.className='pill warn';
    note.hidden=false;note.textContent=(t.id==='py'?'Install Python 3 from python.org':'Install Lua from lua.org or your package manager')+', then restart Nexo Blocks. Until then, Run uses the JavaScript version.';}
}

/* ---------- history, dirty state ---------- */
const hist={a:[],i:-1,t:null};
function setTitle(){document.title=(state.dirty?'• ':'')+(state.file?baseName(state.file):'Untitled')+' - Nexo Blocks';}
function updateHistBtns(){$('undoBtn').disabled=hist.i<=0;$('redoBtn').disabled=hist.i>=hist.a.length-1;}
function histInit(){hist.a=[JSON.stringify(state.ws)];hist.i=0;updateHistBtns();}
function record(){
  clearTimeout(hist.t);const j=JSON.stringify(state.ws);if(j===hist.a[hist.i])return;
  hist.a=hist.a.slice(0,hist.i+1);hist.a.push(j);if(hist.a.length>150)hist.a.shift();hist.i=hist.a.length-1;
  state.dirty=true;setTitle();updateHistBtns();
}
function recordSoon(){clearTimeout(hist.t);hist.t=setTimeout(record,500);}
function applyHist(){
  const w=JSON.parse(hist.a[hist.i]);TABS.forEach(t=>{state.ws[t.id]=fixWs(t.id,w[t.id]);});
  state.sel=null;renderPalette();renderWs();renderCode();save();state.dirty=true;setTitle();updateHistBtns();
  if(state.tab==='web')schedulePreview();
}
function undo(){record();if(hist.i>0){hist.i--;applyHist();}}
function redo(){record();if(hist.i<hist.a.length-1){hist.i++;applyHist();}}

/* ---------- state flow ---------- */
let saveT;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({tab:state.tab,ws:state.ws}));}catch(e){}},300);}
function load(){
  try{const j=JSON.parse(localStorage.getItem(KEY)||'null');
    if(j&&j.ws){TABS.forEach(t=>{if(j.ws[t.id])state.ws[t.id]=fixWs(t.id,j.ws[t.id]);});
      if(TABS.some(t=>t.id===j.tab))state.tab=j.tab;}
  }catch(e){}
}
function update(){state.bad=null;rebuildNames();renderCode();save();recordSoon();if(state.tab==='web')schedulePreview();}
function commit(){state.bad=null;renderWs();renderCode();save();record();if(state.tab==='web')schedulePreview();}
function renderAll(){
  renderTabs();renderPalette();renderWs();renderCode();renderOutHead();
  if(state.tab==='web')refreshPreview();
  else if(!running){clearLog();addLog('muted','Press Run (Ctrl+Enter) to run your blocks.');}
}
function switchTab(id){stopRun(true);state.tab=id;state.cat=tabDef().cats[0];state.q='';$('search').value='';state.sel=null;renderAll();save();}
function setView(v){state.view=v;$('main').dataset.view=v;document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));}
let toastT;
function toast(msg,label,fn){
  const t=$('toast');t.textContent='';t.appendChild(mk('span',null,msg));
  if(label){const b=mk('button',null,label);b.type='button';b.onclick=()=>{fn();t.hidden=true;};t.appendChild(b);}
  t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true;},label?6000:2800);
}
function withUndo(msg,fn){const snap=JSON.stringify(state.ws[state.tab]);fn();toast(msg,'Undo',()=>{state.ws[state.tab]=fixWs(state.tab,JSON.parse(snap));state.sel=null;commit();});}
function laneListFor(def){
  const w=state.ws[state.tab];const L=def.lanes;
  if(L.indexOf('prop')>=0){let last=null;if(w.css)w.css.forEach(n=>{if(n.t==='style')last=n;});return last?last.b:null;}
  if(L.indexOf('html')>=0)return w.html;
  if(L.indexOf('css')>=0)return w.css;
  return state.tab==='web'?w.js:w.main;
}
let clip=null;
function copySel(){
  const n=state.sel;if(!n)return;
  clip=JSON.stringify(n);try{localStorage.setItem('nexo-blocks:clip',clip);}catch(e){}
  toast('Block copied. Press Ctrl+V to paste.');
}
function pasteClip(){
  let txt=clip;if(!txt){try{txt=localStorage.getItem('nexo-blocks:clip');}catch(e){}}
  if(!txt)return;
  let n=null;try{n=fixNode(JSON.parse(txt));}catch(e){}
  if(!n)return;
  const d=DEFS[n.t];
  if(!usableIn(d,state.tab)){toast('That block does not fit in this tab.');return;}
  if(d.shape==='expr'){toast('Value blocks go into a slot. Drag one from the palette.');return;}
  const list=laneListFor(d);if(!list){toast('Add a Style block first.');return;}
  list.push(n);
  visit(n,x=>{DEFS[x.t].parts.forEach(p=>{if(typeof p!=='string'&&p.id)x.v[p.f]=nextId(p.base||'el');});});
  state.sel=n;commit();
  const ws=$('ws');ws.scrollTop=ws.scrollHeight;
}
function addDefault(def,make){
  if(def.shape==='expr'){toast('Drag this block into a slot on another block.');return;}
  const list=laneListFor(def);
  if(list)noteRecent(def.id);
  if(!list){toast('Add a Style block first, then put properties inside it.');return;}
  const n=make?make():newNode(def.id);list.push(n);state.sel=n;commit();
  const ws=$('ws');ws.scrollTop=ws.scrollHeight;
}
function dupAt(loc,node){
  if(!loc||!loc.list)return;
  const c=fixNode(JSON.parse(JSON.stringify(node)));if(!c)return;
  loc.list.splice(loc.list.indexOf(node)+1,0,c);
  visit(c,x=>{DEFS[x.t].parts.forEach(p=>{if(typeof p!=='string'&&p.id)x.v[p.f]=nextId(p.base||'el');});});
  state.sel=c;commit();
}
function moveAt(loc,node,dir){
  if(!loc||!loc.list)return;const i=loc.list.indexOf(node),j=i+dir;
  if(j<0||j>=loc.list.length)return;loc.list.splice(i,1);loc.list.splice(j,0,node);commit();
}

/* ---------- context menu ---------- */
function closePopups(){$('ctx').hidden=true;$('settings').hidden=true;}
function showCtx(x,y,blk){
  const c=$('ctx');c.textContent='';const loc=blk._loc,node=blk._node;const inList=!!(loc&&loc.list);
  const idx=inList?loc.list.indexOf(node):-1;
  const idp=DEFS[node.t].parts.find(p=>typeof p!=='string'&&p.ident&&node.v[p.f]);
  [['Duplicate',inList,()=>dupAt(loc,node)],[node.off?'Enable':'Disable',inList,()=>{node.off=!node.off;commit();}],['Move up',inList&&idx>0,()=>moveAt(loc,node,-1)],['Move down',inList&&idx<loc.list.length-1,()=>moveAt(loc,node,1)],['Delete',true,()=>{removeAt(loc,node);state.sel=null;commit();}],['Rename everywhere...',!!idp,()=>askText('Rename +(idp?node.v[idp.f]:)+ to',idp?node.v[idp.f]:'',v=>renameAll(node.v[idp.f],v))],['Save as snippet',node.shape!=='expr'&&DEFS[node.t].shape!=='expr',()=>saveSnippet(node)]]
    .forEach(a=>{const b=mk('button',null,a[0]);b.type='button';b.disabled=!a[1];b.onclick=()=>{c.hidden=true;a[2]();};c.appendChild(b);});
  c.hidden=false;
  c.style.left=Math.min(x,innerWidth-c.offsetWidth-8)+'px';c.style.top=Math.min(y,innerHeight-c.offsetHeight-8)+'px';
}
document.addEventListener('contextmenu',e=>{
  const b=e.target.closest&&e.target.closest('#ws .blk');
  if(!b||!b._node)return;
  e.preventDefault();selectNode(b._node);showCtx(e.clientX,e.clientY,b);
});
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#ctx'))$('ctx').hidden=true;
  if(!e.target.closest('#settings,#setBtn'))$('settings').hidden=true;
},true);

/* ---------- drag and drop ---------- */
let pend=null,drag=null;const mark=mk('div','dropmark');
function clearHot(){document.querySelectorAll('.slot.hot').forEach(e=>e.classList.remove('hot'));$('palette').classList.remove('hot');mark.remove();}
document.addEventListener('pointerdown',e=>{
  if(drag||pend)return;if(e.pointerType==='mouse'&&e.button!==0)return;
  const t=e.target;if(!(t instanceof Element))return;
  if(t.closest('#ws')&&!t.closest('.blk'))selectNode(null);
  if(t.closest('input,select,button,textarea'))return;
  const pal=t.closest('.pal-item');
  if(pal){pend={kind:'pal',def:pal._def,make:pal._make,el:pal,x:e.clientX,y:e.clientY,id:e.pointerId};return;}
  const pt=t.closest('#ws .row,#ws .mid,#ws .foot');if(!pt)return;
  const blk=pt.closest('.blk');if(!blk||!blk._node)return;
  pend={kind:'blk',node:blk._node,el:blk,x:e.clientX,y:e.clientY,id:e.pointerId};
});
function beginDrag(e){
  const p=pend;pend=null;let node,def,src=null,el=null,srcEl;
  if(p.kind==='pal'){def=p.def;node=p.make?p.make():newNode(def.id);srcEl=p.el.firstElementChild;}
  else{node=p.node;def=DEFS[node.t];src=p.el._loc;el=p.el;srcEl=p.el;}
  const g=srcEl.cloneNode(true);const r=srcEl.getBoundingClientRect();
  g.classList.add('ghost');g.classList.remove('sel');if(def.shape!=='expr')g.style.width=Math.min(r.width,380)+'px';
  document.body.appendChild(g);
  if(el)el.classList.add('dragging');
  document.body.classList.add('is-dragging');
  if(window.getSelection)window.getSelection().removeAllRanges();
  drag={node:node,def:def,src:src,el:el,ghost:g,ox:Math.max(8,Math.min(e.clientX-r.left,r.width-8)),oy:Math.max(8,Math.min(e.clientY-r.top,r.height-6)),target:null};
}
function moveDrag(e){
  const g=drag.ghost;g.style.left=(e.clientX-drag.ox)+'px';g.style.top=(e.clientY-drag.oy)+'px';
  clearHot();drag.target=null;
  const wsr=$('ws').getBoundingClientRect();
  if(e.clientX>wsr.left&&e.clientX<wsr.right){if(e.clientY<wsr.top+40)$('ws').scrollTop-=14;else if(e.clientY>wsr.bottom-40)$('ws').scrollTop+=14;}
  const t=document.elementFromPoint(e.clientX,e.clientY);if(!t)return;
  if(t.closest('#palette')){if(drag.src){$('palette').classList.add('hot');drag.target={del:true};}return;}
  const inside=n=>drag.el&&drag.el.contains(n);
  if(drag.def.shape==='expr'){
    const s=t.closest('.slot');
    if(s&&s._slot&&!inside(s)&&!s.closest('.static')){s.classList.add('hot');drag.target={slot:s._slot};}
  }else{
    const st=t.closest('.stack');
    if(st&&!st.classList.contains('static')&&st._list&&!inside(st)&&drag.def.lanes.indexOf(st.dataset.lane)>=0){
      const kids=Array.prototype.filter.call(st.children,c=>c.classList.contains('blk')&&c!==drag.el);
      let idx=kids.length;
      for(let i=0;i<kids.length;i++){const r=kids[i].getBoundingClientRect();if(e.clientY<r.top+r.height/2){idx=i;break;}}
      st.insertBefore(mark,kids[idx]||null);
      drag.target={list:st._list,idx:idx};
    }
  }
}
function endDrag(apply){
  const d=drag;drag=null;d.ghost.remove();clearHot();document.body.classList.remove('is-dragging');
  if(d.el)d.el.classList.remove('dragging');
  if(!apply||!d.target)return;const tg=d.target;
  if(tg.del){removeAt(d.src,d.node);if(state.sel===d.node)state.sel=null;commit();return;}
  if(d.src)removeAt(d.src,d.node);
  if(tg.slot)tg.slot.node.s[tg.slot.name]=d.node;
  else tg.list.splice(tg.idx,0,d.node);
  if(!d.src)noteRecent(d.node.t);
  state.sel=d.node;commit();
}
document.addEventListener('pointermove',e=>{
  if(pend&&e.pointerId===pend.id&&!drag){if(Math.hypot(e.clientX-pend.x,e.clientY-pend.y)<5)return;beginDrag(e);}
  if(drag)moveDrag(e);
});
document.addEventListener('pointerup',()=>{
  if(pend){const p=pend;pend=null;if(p.kind==='pal')addDefault(p.def,p.make);else selectNode(p.node);return;}
  if(drag)endDrag(true);
});
document.addEventListener('pointercancel',()=>{pend=null;if(drag)endDrag(false);});

/* ---------- files ---------- */
function projectJSON(){return JSON.stringify({app:'nexo-blocks',v:2,tab:state.tab,ws:state.ws},null,1);}
function download(name,text){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;
  document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href);},500);
}
async function saveProject(as){
  record();const data=projectJSON();
  if(bridge){
    const p=await bridge.saveFile({path:as?null:state.file,defaultPath:state.file||'my-project.nexo',filters:[{name:'Nexo project',extensions:['nexo']}],content:data});
    if(p){state.file=p;state.dirty=false;setTitle();toast('Saved '+baseName(p));}
  }else{download('my-project.nexo',data);state.dirty=false;setTitle();}
}
function loadProject(text,path){
  let j=null;try{j=JSON.parse(text);}catch(e){}
  if(!j||!j.ws||typeof j.ws!=='object'){toast('That file is not a Nexo project.');return;}
  stopRun(true);
  TABS.forEach(t=>{state.ws[t.id]=fixWs(t.id,j.ws[t.id]);});
  if(TABS.some(t=>t.id===j.tab))state.tab=j.tab;
  state.cat=tabDef().cats[0];state.file=path||null;state.sel=null;
  renderAll();save();record();state.dirty=false;setTitle();toast('Opened '+(path?baseName(path):'project'));
}
async function openProject(){
  if(bridge){const r=await bridge.openFile({filters:[{name:'Nexo project',extensions:['nexo','json']}]});if(r)loadProject(r.content,r.path);}
  else $('fileIn').click();
}
async function exportFolder(){
  if(state.tab!=='web'){toast('Switch to the HTML/CSS/JS tab to export a web folder.');return;}
  if(!bridge){toast('Web folders can be saved from the desktop app.');return;}
  const dir=await bridge.saveFolder({files:webFiles()});
  if(dir)toast('Saved index.html, style.css and script.js');
}
async function exportCode(){
  const t=tabDef();let text,name,filters;
  if(t.id==='web'){text=fullDoc(genWeb(false),null);name='index.html';filters=[{name:'HTML page',extensions:['html']}];}
  else{text=genProgram(t.lang,state.ws[t.id].main,false);name=t.file;filters=[{name:t.name,extensions:[t.id]}];}
  if(bridge){const p=await bridge.saveFile({path:null,defaultPath:name,filters:filters,content:text});if(p)toast('Exported '+baseName(p));}
  else download(name,text);
}
function newProject(){
  const snap=JSON.stringify(state.ws);stopRun(true);
  TABS.forEach(t=>{state.ws[t.id]=emptyWs(t.id);});state.file=null;state.sel=null;commit();state.dirty=false;setTitle();
  toast('New project','Undo',()=>{const w=JSON.parse(snap);TABS.forEach(t=>{state.ws[t.id]=fixWs(t.id,w[t.id]);});commit();});
}

/* ---------- examples ---------- */
function openExamples(){
  const box=$('exList');box.textContent='';
  $('exTitle').textContent=tabDef().name+' examples';
  exList(state.tab).forEach(ex=>{
    const b=mk('button','ex');b.type='button';b.appendChild(mk('b',null,ex.name));b.appendChild(mk('span',null,ex.desc));
    b.onclick=()=>{$('exModal').hidden=true;stopRun(true);withUndo(ex.name+' loaded',()=>{state.ws[state.tab]=ex.build();state.sel=null;commit();});if(state.tab==='web')refreshPreview();else{clearLog();addLog('muted','Press Run (Ctrl+Enter) to run your blocks.');}};
    box.appendChild(b);
  });
  $('exModal').hidden=false;
}


/* ---------- libraries ---------- */
function libAlias(L){return L.alias||L.m.split('.')[0];}
function libEnsure(L){
  const a=libAlias(L);
  if(!L.g&&!state.ws[state.tab].main.some(n=>n.t==='uselib'&&n.v.alias===a))state.ws[state.tab].main.unshift(N('uselib',{mod:L.m,alias:a}));
  return a;
}
function libAddFn(L,f){
  const a=libEnsure(L),call=N(f[3]?'libcallx':'libcall',{lib:a,fn:f[0]},{args:f[1]});
  state.ws[state.tab].main.push(f[3]?N('setvar',{name:'result'},{val:call}):call);
  commit();toast('Added '+a+'.'+f[0]);
}
function libAddVal(L,v){const a=libEnsure(L);state.ws[state.tab].main.push(N('print',{},{val:N('libval',{lib:a,attr:v})}));commit();toast('Added '+a+'.'+v);}
function libAddImport(name){
  name=name.trim();if(!name)return;
  const L={m:name,alias:name.split(/[./@-]/).filter(Boolean).pop().replace(/\W/g,'_')||'lib'};
  libEnsure(L);commit();toast('Import added: '+name);
}
function libWeb(l,css){
  const w=state.ws.web;
  w.html.unshift(css?N('weblibc',{url:l.url||l}):l.url?N('weblib',{lib:l.name}):N('weblibu',{url:l}));
  commit();refreshPreview();toast('Added to the top of your page');
}
function libInstall(lang,name){
  name=name.trim();if(!name)return;
  const st=$('libStatus');st.textContent='Installing '+name+'...';
  bridge.installPkg({lang:lang,name:name}).then(r=>{st.textContent=(r.ok?'Installed '+name+'. Add an import block to use it.':'Could not install '+name+'.')+(r.log?'\n'+r.log:'');if(r.ok)toast('Installed '+name);});
}
function openLibs(){
  const web=state.tab==='web',lang=tabDef().lang,box=$('libList');box.textContent='';$('libStatus').textContent='';
  $('libTitle').textContent=tabDef().name+' libraries';
  const nm=$('libName');nm.value='';
  nm.placeholder=web?'https://.../library.js':'Library name, e.g. '+(lang==='py'?'requests':lang==='js'?'lodash':'math');
  const canInst=!!bridge&&!web&&(state.tab==='py'||state.tab==='js');
  $('libAdd').textContent=web?'Add script':'Add import';$('libInst').hidden=!canInst;
  $('libAdd').onclick=()=>{const v=nm.value.trim();if(!v)return;if(web){if(!/^https?:\/\//i.test(v)){toast('Enter a full web address (https://...).');return;}libWeb(v,/\.css(\?|$)/i.test(v)?'css':false);}else libAddImport(v);};
  $('libInst').onclick=()=>libInstall(state.tab,nm.value);
  if(web){
    WEBLIBS.forEach(l=>{
      const r=mk('div','lib'),h=mk('div','lib-h');h.appendChild(mk('b',null,l.name));h.appendChild(mk('span',null,l.desc));
      const b=mk('button','btn sm','Add to page');b.type='button';b.onclick=()=>libWeb(l,l.css);h.appendChild(b);r.appendChild(h);box.appendChild(r);
    });
  }else{
    (LIBS[lang]||[]).forEach(L=>{
      const r=mk('div','lib'),h=mk('div','lib-h');h.appendChild(mk('b',null,L.m));h.appendChild(mk('span',null,L.d+(L.pip||L.npm?' (extra package)':'')));
      if(canInst&&(L.pip||L.npm)){const b=mk('button','btn sm','Install');b.type='button';b.onclick=()=>libInstall(state.tab,L.pip||L.npm);h.appendChild(b);}
      if(!L.g){const b=mk('button','btn sm','Add import');b.type='button';b.onclick=()=>{libEnsure(L);commit();toast('Import added: '+L.m);};h.appendChild(b);}
      r.appendChild(h);
      const c=mk('div','chips2');
      L.fns.forEach(f=>{const b=mk('button',null,f[0]||libAlias(L));b.type='button';b.title=f[2];b.onclick=()=>libAddFn(L,f);c.appendChild(b);});
      (L.vals||[]).forEach(v=>{const b=mk('button',null,v);b.type='button';b.title='A value from '+L.m;b.onclick=()=>libAddVal(L,v);c.appendChild(b);});
      if(c.children.length)r.appendChild(c);box.appendChild(r);
    });
  }
  $('libModal').hidden=false;
}
$('libBtn').onclick=openLibs;
$('libClose').onclick=()=>{$('libModal').hidden=true;};
$('libModal').addEventListener('pointerdown',e=>{if(e.target===$('libModal'))$('libModal').hidden=true;});

/* ---------- rename, snippets ---------- */
function askText(title,val,cb){
  const m=$('askModal'),i=$('askInput');$('askTitle').textContent=title;i.value=val||'';m.hidden=false;setTimeout(()=>{i.focus();i.select();},0);
  const done=ok=>{m.hidden=true;$('askOk').onclick=$('askCancel').onclick=i.onkeydown=null;if(ok){const v=i.value.trim();if(v)cb(v);}};
  $('askOk').onclick=()=>done(true);$('askCancel').onclick=()=>done(false);
  i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done(true);}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false);}};
}
function renameAll(old,nw){
  if(old===nw)return;
  if(!/^[A-Za-z_]\w*$/.test(nw)){toast('Names use letters, numbers and _ only.');return;}
  const re=new RegExp('\\b'+old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','g');
  const fix=s=>s.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((p,i)=>i%2?p:p.replace(re,nw)).join('');
  withUndo('Renamed '+old+' to '+nw,()=>{
    const w=state.ws[state.tab];
    Object.keys(w).forEach(k=>w[k].forEach(n=>visit(n,x=>{
      DEFS[x.t].parts.forEach(p=>{if(typeof p==='string'||typeof x.v[p.f]!=='string')return;if(p.ident){if(x.v[p.f]===old)x.v[p.f]=nw;}else if(p.f==='params')x.v[p.f]=fix(x.v[p.f]);});
      Object.keys(x.s).forEach(k2=>{if(typeof x.s[k2]==='string')x.s[k2]=fix(x.s[k2]);});
    })));
    commit();
  });
}
const SNIPKEY='nexo-blocks:snips';
function loadSnips(){try{const a=JSON.parse(localStorage.getItem(SNIPKEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function saveSnips(a){try{localStorage.setItem(SNIPKEY,JSON.stringify(a.slice(0,60)));}catch(e){}}
function saveSnippet(node){
  askText('Name this snippet',node.t,name=>{
    const a=loadSnips();a.unshift({name:name.slice(0,40),web:state.tab==='web',node:JSON.parse(JSON.stringify(node))});saveSnips(a);
    toast('Snippet saved under My blocks');if(state.cat==='mine')renderPalette();
  });
}
function snipEntries(){
  const out=[];
  loadSnips().filter(s=>!!s.web===(state.tab==='web')).forEach(s=>{
    const n0=fixNode(s.node);if(!n0||!usableIn(DEFS[n0.t],state.tab))return;
    out.push({def:DEFS[n0.t],snip:s,make:()=>{const n=fixNode(s.node);visit(n,x=>{DEFS[x.t].parts.forEach(p=>{if(typeof p!=='string'&&p.id)x.v[p.f]=nextId(p.base||'el');});});return n;}});
  });
  return out;
}
document.addEventListener('contextmenu',e=>{
  const it=e.target.closest&&e.target.closest('.pal-item');if(!it||!it._snip)return;
  e.preventDefault();const c=$('ctx');c.textContent='';const key=JSON.stringify(it._snip);
  const b=mk('button',null,'Delete snippet "'+it._snip.name+'"');b.type='button';
  b.onclick=()=>{c.hidden=true;saveSnips(loadSnips().filter(s=>JSON.stringify(s)!==key));renderPalette();toast('Snippet deleted');};
  c.appendChild(b);c.hidden=false;c.style.left=Math.min(e.clientX,innerWidth-c.offsetWidth-8)+'px';c.style.top=Math.min(e.clientY,innerHeight-c.offsetHeight-8)+'px';
});
$('copyOut').onclick=()=>{
  const text=$('console').innerText.replace(/^›\s?/gm,'');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>toast('Output copied'),()=>toast('Could not copy'));else toast('Could not copy');
};

/* ---------- autosave ---------- */
$('autoSave').onchange=e=>{prefs.autosave=e.target.checked;savePrefs();toast(prefs.autosave?'Autosave on for saved projects':'Autosave off');};
setInterval(()=>{
  if(!prefs.autosave||!bridge||!state.file||!state.dirty)return;
  record();bridge.saveFile({path:state.file,content:projectJSON()}).then(p=>{if(p){state.dirty=false;setTitle();}});
},20000);
/* ---------- wiring ---------- */
$('runBtn').onclick=()=>{runCode();if(innerWidth<=860)setView('run');};
$('clearOut').onclick=clearLog;
$('undoBtn').onclick=undo;$('redoBtn').onclick=redo;
$('openBtn').onclick=openProject;$('saveBtn').onclick=()=>saveProject(false);$('exportBtn').onclick=exportCode;
$('exBtn').onclick=openExamples;$('chBtn').onclick=openChallenges;$('keyBtn').onclick=openKeys;$('keyClose').onclick=()=>{$('keyModal').hidden=true;};$('keyModal').addEventListener('pointerdown',e=>{if(e.target===$('keyModal'))$('keyModal').hidden=true;});$('chClose').onclick=()=>{$('chModal').hidden=true;};$('chModal').addEventListener('pointerdown',e=>{if(e.target===$('chModal'))$('chModal').hidden=true;});
$('exClose').onclick=()=>{$('exModal').hidden=true;};
$('exModal').addEventListener('pointerdown',e=>{if(e.target===$('exModal'))$('exModal').hidden=true;});
$('clearBtn').onclick=()=>withUndo('Workspace cleared',()=>{state.ws[state.tab]=emptyWs(state.tab);state.sel=null;commit();});
$('setBtn').onclick=()=>{$('settings').hidden=!$('settings').hidden;};
document.querySelectorAll('#themeSeg button').forEach(b=>{b.onclick=()=>{prefs.theme=b.dataset.t;savePrefs();applyPrefs();};});
(function(){const row=$('accentRow');ACCENTS.forEach(a=>{const b=document.createElement('button');b.type='button';b.dataset.a=a.id;b.title=a.name;b.setAttribute('aria-label',a.name+' accent');b.style.background=a.c||'#ff7a45';b.onclick=()=>{prefs.accent=a.id;savePrefs();applyPrefs();};row.appendChild(b);});})();
$('zoom').oninput=e=>{prefs.zoom=+e.target.value;savePrefs();applyPrefs();};
$('fsize').oninput=e=>{prefs.font=+e.target.value;savePrefs();applyPrefs();};
document.querySelectorAll('#devSeg button').forEach(b=>{b.onclick=()=>{prefs.dev=b.dataset.d;savePrefs();applyPrefs();};});
$('openWeb').onclick=()=>{if(bridge)bridge.openWeb(fullDoc(genWeb(false),null));};
$('folderBtn').onclick=()=>exportFolder();
$('welcomeGo').onclick=()=>{$('welcome').hidden=true;try{localStorage.setItem('nexo-blocks:welcomed','1');}catch(e){}};
$('ws').addEventListener('wheel',e=>{
  if(!e.ctrlKey)return;e.preventDefault();
  prefs.zoom=Math.max(70,Math.min(140,prefs.zoom+(e.deltaY<0?10:-10)));savePrefs();applyPrefs();
},{passive:false});
$('clearStore').onclick=()=>{try{localStorage.removeItem(STORE_KEY);}catch(e){}toast('Remembered page data cleared');if(state.tab==='web')refreshPreview();};
function bindSplit(id,which){
  const h=$(id);
  h.addEventListener('pointerdown',e=>{
    e.preventDefault();h.setPointerCapture(e.pointerId);h.classList.add('on');
    const mr=$('main').getBoundingClientRect();
    const move=ev=>{
      if(which==='L')prefs.pw=Math.max(200,Math.min(460,Math.round(ev.clientX-mr.left-5)));
      else prefs.sw=Math.max(300,Math.min(760,Math.round(mr.right-ev.clientX-5)));
      applyPrefs();
    };
    const up=()=>{h.classList.remove('on');h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);savePrefs();};
    h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);
  });
  h.addEventListener('dblclick',()=>{if(which==='L')prefs.pw=268;else prefs.sw=400;savePrefs();applyPrefs();});
}
bindSplit('splitL','L');bindSplit('splitR','R');
$('search').oninput=e=>{state.q=e.target.value;renderPalette();};
$('fileIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const r=new FileReader();r.onload=()=>loadProject(String(r.result),null);r.readAsText(f);};
document.querySelectorAll('#views button').forEach(b=>{b.onclick=()=>setView(b.dataset.v);});
$('copyBtn').onclick=()=>{
  const text=currentCode().text;
  const fallback=()=>{const r=document.createRange();r.selectNodeContents($('code'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);toast('Code selected, press Ctrl+C');};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>toast('Code copied'),fallback);else fallback();
};
$('stdin').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!running||!bridge)return;
  const v=e.target.value;e.target.value='';
  if(curLine&&curKind!=='in'){curLine.textContent+=v;curLine=null;}else addLog('in',v);
  bridge.stdin(running,v+'\n');
});
function deleteSel(){const n=state.sel,el=n&&elFor(n);if(!el)return;removeAt(el._loc,n);state.sel=null;commit();}
function toggleSel(){const n=state.sel,el=n&&elFor(n);if(el&&el._loc&&el._loc.list){n.off=!n.off;commit();}}
function duplicateSel(){const n=state.sel,el=n&&elFor(n);if(el)dupAt(el._loc,n);}
document.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey,k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k==='Escape'){if(drag)endDrag(false);closePopups();$('exModal').hidden=true;$('libModal').hidden=true;$('chModal').hidden=true;$('keyModal').hidden=true;selectNode(null);return;}
  if((mod&&k==='Enter')||k==='F5'){e.preventDefault();$('runBtn').click();return;}
  if(!bridge&&mod&&k==='s'){e.preventDefault();saveProject(e.shiftKey);return;}
  if(!bridge&&mod&&k==='o'){e.preventDefault();openProject();return;}
  const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  if(k==='?'&&!mod){e.preventDefault();openKeys();return;}
  if(mod&&k==='['){e.preventDefault();foldAll(true);return;}
  if(mod&&k===']'){e.preventDefault();foldAll(false);return;}
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(mod&&k==='y'){e.preventDefault();redo();return;}
  const hasSel=window.getSelection&&String(window.getSelection()).length>0;
  if(mod&&k==='c'&&state.sel&&!hasSel){e.preventDefault();copySel();return;}
  if(mod&&k==='v'){e.preventDefault();pasteClip();return;}
  if(mod&&k==='/'&&state.sel){e.preventDefault();toggleSel();return;}
  if(mod&&k==='d'&&state.sel){e.preventDefault();duplicateSel();return;}
  if((k==='Delete'||k==='Backspace')&&state.sel){e.preventDefault();deleteSel();}
});
function onMenu(id){
  if(id==='new')newProject();else if(id==='open')openProject();else if(id==='save')saveProject(false);
  else if(id==='saveas')saveProject(true);else if(id==='export')exportCode();else if(id==='exportfolder')exportFolder();else if(id==='undo')undo();
  else if(id==='redo')redo();else if(id==='run')$('runBtn').click();else if(id==='examples')openExamples();
}

/* ---------- challenges ---------- */
let chActive=null,chDone={};
try{chDone=JSON.parse(localStorage.getItem('nexo-blocks:done')||'{}')||{};}catch(e){chDone={};}
function chSave(){try{localStorage.setItem('nexo-blocks:done',JSON.stringify(chDone));}catch(e){}}
function openChallenges(){
  const box=$('chList');box.textContent='';
  const n=CHALLENGES.filter(c=>chDone[c.id]).length;
  $('chTitle').textContent='Challenges ('+n+'/'+CHALLENGES.length+')';
  CHALLENGES.forEach(c=>{
    const b=mk('button','ex');b.type='button';
    b.appendChild(mk('b',null,(chDone[c.id]?'\u2713 ':'')+c.title));b.appendChild(mk('span',null,c.text+' Tip: '+c.hint));
    b.onclick=()=>{$('chModal').hidden=true;if(state.tab==='web')switchTab('py');chActive=c.id;clearLog();addLog('muted','Challenge: '+c.title+'. '+c.text);addLog('muted','Build it, then press Run.');};
    box.appendChild(b);
  });
  $('chModal').hidden=false;
}
function checkChallenge(){
  const c=CHALLENGES.find(x=>x.id===chActive);if(!c||state.tab==='web')return;
  const out=Array.prototype.filter.call($('console').children,l=>l.className==='ln').map(l=>l.textContent).join('\n');
  let ok=false;try{ok=c.test(out);}catch(e){}
  if(ok){chDone[c.id]=true;chSave();chActive=null;addLog('muted','\u2713 Challenge complete: '+c.title+'!');toast('Challenge complete: '+c.title);}
  else addLog('muted','Not yet. '+c.hint);
}
/* ---------- shortcuts + fold all ---------- */
function foldAll(v){
  let n=0;(function walk(list){list.forEach(x=>{if(DEFS[x.t]&&DEFS[x.t].shape==='c'&&(x.b||[]).length&&!!x.fold!==v){x.fold=v;n++;}walk(x.b||[]);walk(x.e||[]);});})(Array.prototype.concat.apply([],Object.values(state.ws[state.tab])));
  if(n){renderWs();commit();}toast((v?'Folded ':'Unfolded ')+n+' block'+(n===1?'':'s'));
}
const KEYS_HELP=[['Ctrl+Enter / F5','Run or stop'],['Ctrl+Z / Ctrl+Y','Undo / redo'],['Ctrl+C / Ctrl+V','Copy / paste the selected block'],['Ctrl+D','Duplicate'],['Ctrl+/','Disable or enable the block'],['Delete','Delete the selected block'],['Ctrl+[ / Ctrl+]','Fold / unfold all blocks'],['Ctrl+S / Ctrl+O / Ctrl+E','Save / open / export'],['Esc','Deselect and close windows'],['?','Show this list']];
function openKeys(){const b=$('keyList');b.textContent='';KEYS_HELP.forEach(r=>{const l=mk('div','ex');l.style.flexDirection='row';l.style.justifyContent='space-between';l.appendChild(mk('b',null,r[0]));l.appendChild(mk('span',null,r[1]));b.appendChild(l);});$('keyModal').hidden=false;}
/* ---------- boot ---------- */
TABS.forEach(t=>{state.ws[t.id]=starter(t.id);});
load();loadPrefs();applyPrefs();
state.cat=tabDef().cats[0];
histInit();renderAll();setTitle();
try{if(!localStorage.getItem('nexo-blocks:welcomed'))$('welcome').hidden=false;}catch(e){}
if(bridge){
  bridge.onRun(m=>{
    if(m.id!==running)return;
    if(m.type==='out')onOut(m.data);
    else if(m.type==='err'){errBuf+=m.data;appendOut('err',m.data);}
    else if(m.type==='exit'){
      if(outTail){const t=outTail;outTail='';if(t.indexOf('@@nx ')===0)nxLine(t);else appendOut('out',t);}
      if(UI.used){UI.waiting=false;$('uiWrap').classList.add('ended');}
      setRunning(null);curLine=null;const s=((m.ms||0)/1000).toFixed(2)+'s';
      if(m.stopped)addLog('muted','Stopped');
      else if(m.code===0){addLog('muted','Finished in '+s);checkChallenge();}
      else{addLog('err','Exited with code '+m.code+' after '+s);const hint=friendlyHint(tabDef().lang,errBuf);if(hint)addLog('muted','Tip: '+hint);flagError();}
    }
  });
  bridge.onMenu(onMenu);
  bridge.runtimes().then(r=>{Object.assign(rt,r);renderOutHead();});
}
