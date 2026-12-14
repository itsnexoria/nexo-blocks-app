const CATS={out:{n:'Output',h:215},var:{n:'Variables',h:24},logic:{n:'Logic',h:268},loop:{n:'Loops',h:140},math:{n:'Math',h:190},text:{n:'Text',h:326},list:{n:'Lists',h:44},fn:{n:'Functions',h:352},page:{n:'Page',h:165},style:{n:'Style',h:300},script:{n:'Script',h:96},mine:{n:'My blocks',h:200},draw:{n:'Drawing',h:250},lib:{n:'Libraries',h:175},ui:{n:'Window',h:200},io:{n:'Files & data',h:30}};
const GEN=['out','var','logic','loop','math','text','list','fn','mine'];
const CODECATS=GEN.slice(0,-1).concat(['io','draw','ui','lib','mine']);
const TABS=[
  {id:'py',name:'Python',lang:'py',cats:CODECATS,file:'main.py'},
  {id:'lua',name:'Lua',lang:'lua',cats:CODECATS,file:'main.lua'},
  {id:'web',name:'HTML/CSS/JS',lang:'js',cats:['page','style','script','lib'].concat(GEN),file:'index.html'},
  {id:'js',name:'JavaScript',lang:'js',cats:CODECATS,file:'main.js'},
  {id:'rb',name:'Ruby',lang:'rb',cats:CODECATS,file:'main.rb'},
  {id:'php',name:'PHP',lang:'php',cats:CODECATS,file:'main.php'}
];
const state={tab:'py',cat:'out',view:'build',codeTab:'full',ws:{},sel:null,q:'',file:null,dirty:false};
const DEFS={}, ORDER=[];
function D(id,cat,shape,parts,gen,x){const d=Object.assign({id:id,cat:cat,shape:shape,parts:parts,gen:gen,lanes:['main','js'],bodyLane:null},x||{});DEFS[id]=d;ORDER.push(d);return d;}
const CMP=[['=','===','==','=='],['≠','!==','!=','~='],['<','<'],['>','>'],['≤','<='],['≥','>=']];
const CSSP=['color','background','font-family','font-size','font-weight','padding','margin','border','border-radius','width','max-width','height','min-height','text-align','display','flex-direction','align-items','justify-content','gap','box-shadow','cursor','opacity','min-width','position','overflow','line-height','letter-spacing','border-color','flex-wrap','text-decoration','transition','grid-template-columns'];
const nm=(d)=>({f:'name',d:d,ident:true});

const ASKJS="function __ask(p) {\n  if (typeof process !== 'undefined' && process.stdin) {\n    process.stdout.write(String(p));\n    var bytes = [], b = Buffer.alloc(1);\n    for (;;) {\n      var n = 0;\n      try { n = require('fs').readSync(0, b, 0, 1, null); } catch (e) { if (e.code === 'EAGAIN') continue; break; }\n      if (n <= 0 || b[0] === 10) break;\n      bytes.push(b[0]);\n    }\n    return Buffer.from(bytes).toString('utf8').replace(/\\r$/, '');\n  }\n  return String(prompt(p) || '');\n}";
const ASKLUA='local function __ask(p)\n  io.write(tostring(p))\n  io.stdout:flush()\n  return ((io.read() or ""):gsub("\\r$", ""))\nend';
const NUMPY='def __num(x):\n    v = float(x)\n    return int(v) if v.is_integer() else v';
const REPLUA='local function __replace(s, a, b)\n  if a == "" then return s end\n  local out, i = "", 1\n  while true do\n    local j, k = string.find(s, a, i, true)\n    if not j then break end\n    out = out .. string.sub(s, i, j - 1) .. b\n    i = k + 1\n  end\n  return out .. string.sub(s, i)\nend';
const SLEEPJS="function __sleep(s) {\n  var end = Date.now() + s * 1000;\n  if (typeof SharedArrayBuffer !== 'undefined') {\n    try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, s * 1000); return; } catch (e) {}\n  }\n  while (Date.now() < end) {}\n}";
const SLEEPLUA='local function __sleep(s)\n  local t = os.clock() + s\n  while os.clock() < t do end\nend';
const TRIMLUA='local function __trim(s)\n  return (s:gsub("^%s+", ""):gsub("%s+$", ""))\nend';
const SPLITLUA='local function __split(s, sep)\n  local out = {}\n  if sep == "" then\n    for ch in s:gmatch(".") do out[#out + 1] = ch end\n    return out\n  end\n  local i = 1\n  while true do\n    local j, k = string.find(s, sep, i, true)\n    if not j then out[#out + 1] = string.sub(s, i) break end\n    out[#out + 1] = string.sub(s, i, j - 1)\n    i = k + 1\n  end\n  return out\nend';
const STOREJS="function __save(k, v) {\n  if (typeof __nxs !== 'undefined') {\n    __nxs[k] = v;\n    parent.postMessage({ nexo: 1, t: 'save', m: JSON.stringify([k, v]) }, '*');\n    return;\n  }\n  try { localStorage.setItem('nexo:' + k, JSON.stringify(v)); } catch (e) {}\n}\nfunction __load(k, d) {\n  if (typeof __nxs !== 'undefined') return k in __nxs ? __nxs[k] : d;\n  try { var v = localStorage.getItem('nexo:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }\n}";
const DRAWJS='function __draw() {\n  console.log("@@nx " + Array.prototype.slice.call(arguments).join(" "));\n}';
const DRAWPY='def __draw(*a):\n    print("@@nx " + " ".join(str(v) for v in a))';
const DRAWLUA='local function __draw(...)\n  local t = {}\n  for i = 1, select("#", ...) do t[#t + 1] = tostring((select(i, ...))) end\n  print("@@nx " .. table.concat(t, " "))\nend';
const DH={helper:{js:DRAWJS,py:DRAWPY,lua:DRAWLUA},lanes:['main']};
/* ---- Output */
D('print','out','stmt',['print',{s:'val',d:'"Hello, world!"'}],{js:'console.log($val);',py:'print($val)',lua:'print($val)'});
D('ask','out','expr',['ask',{s:'p',d:'"Your name? "'}],{js:'__ask($p)',py:'input($p)',lua:'__ask($p)'},{helper:{js:ASKJS,lua:ASKLUA}});
D('comment','out','stmt',['note',{f:'text',d:'explain what happens here'}],{js:'// $text',py:'# $text',lua:'-- $text'});
/* ---- Variables */
D('setvar','var','stmt',['set',nm('score'),'to',{s:'val',d:'0'}],{js:'var $name = $val;',py:'$name = $val',lua:'$name = $val'});
D('changevar','var','stmt',['change',nm('score'),'by',{s:'val',d:'1'}],{js:'$name += $val;',py:'$name += $val',lua:'$name = $name + $val'});
D('getvar','var','expr',['value of',nm('score')],{js:'$name',py:'$name',lua:'$name'});
/* ---- Logic */
D('if','logic','c',['if',{s:'cond',d:'score > 10'},'then'],{js:'if ($cond) {\n$body\n}',py:'if $cond:\n$body',lua:'if $cond then\n$body\nend'});
D('ifelse','logic','c',['if',{s:'cond',d:'score > 10'},'then'],{js:'if ($cond) {\n$body\n} else {\n$else\n}',py:'if $cond:\n$body\nelse:\n$else',lua:'if $cond then\n$body\nelse\n$else\nend'},{hasElse:true});
D('cmp','logic','expr',[{s:'a',d:'score'},{o:'op',opts:CMP},{s:'b',d:'10'}],{js:'($a $op $b)',py:'($a $op $b)',lua:'($a $op $b)'});
D('logicop','logic','expr',[{s:'a',d:'true'},{o:'op',opts:[['and','&&','and','and'],['or','||','or','or']]},{s:'b',d:'false'}],{js:'($a $op $b)',py:'($a $op $b)',lua:'($a $op $b)'});
D('not','logic','expr',['not',{s:'a',d:'done'}],{js:'!($a)',py:'not ($a)',lua:'not ($a)'});
D('bool','logic','expr',[{o:'v',opts:[['true','true','True','true'],['false','false','False','false']]}],{js:'$v',py:'$v',lua:'$v'});
D('try','logic','c',['try this'],{js:'try {\n$body\n} catch (err) {\n$else\n}',py:'try:\n$body\nexcept Exception as err:\n$else',lua:'local ok, err = pcall(function()\n$body\nend)\nif not ok then\n$else\nend'},{hasElse:true,midLabel:'if it fails'});
/* ---- Loops */
D('repeat','loop','c',['repeat',{s:'n',d:'5'},'times, counting with',{f:'i',d:'i',ident:true}],{js:'for (let $i = 0; $i < $n; $i++) {\n$guard\n$body\n}',py:'for $i in range($n):\n$body',lua:'for $i = 0, $n - 1 do\n$body\nend'});
D('while','loop','c',['while',{s:'cond',d:'score < 10'}],{js:'while ($cond) {\n$guard\n$body\n}',py:'while $cond:\n$body',lua:'while $cond do\n$body\nend'});
D('foreach','loop','c',['for each',{f:'item',d:'item',ident:true},'in',{s:'list',d:'items'}],{js:'for (const $item of $list) {\n$body\n}',py:'for $item in $list:\n$body',lua:'for _, $item in ipairs($list) do\n$body\nend'});
D('forrange','loop','c',['count',{f:'i',d:'i',ident:true},'from',{s:'a',d:'1'},'to',{s:'b',d:'10'}],{js:'for (let $i = $a; $i <= $b; $i++) {\n$guard\n$body\n}',py:'for $i in range($a, $b + 1):\n$body',lua:'for $i = $a, $b do\n$body\nend'});
D('break','loop','stmt',['stop the loop'],{js:'break;',py:'break',lua:'break'});
D('wait','loop','stmt',['wait',{s:'n',d:'1'},'seconds'],{js:'__sleep($n);',py:'time.sleep($n)',lua:'__sleep($n)'},{lanes:['main'],imp:{py:'import time'},helper:{js:SLEEPJS,lua:SLEEPLUA}});
/* ---- Math */
D('arith','math','expr',[{s:'a',d:'1'},{o:'op',opts:[['+','+'],['−','-'],['×','*'],['÷','/'],['mod','%'],['power','**','**','^']]},{s:'b',d:'1'}],{js:'($a $op $b)',py:'($a $op $b)',lua:'($a $op $b)'});
D('random','math','expr',['random',{s:'a',d:'1'},'to',{s:'b',d:'6'}],{js:'(Math.floor(Math.random() * ($b - $a + 1)) + $a)',py:'random.randint($a, $b)',lua:'math.random($a, $b)'},{imp:{py:'import random'}});
D('mathfn','math','expr',[{o:'fn',opts:[['sqrt','Math.sqrt','math.sqrt','math.sqrt'],['abs','Math.abs','abs','math.abs'],['floor','Math.floor','math.floor','math.floor'],['ceil','Math.ceil','math.ceil','math.ceil'],['sin','Math.sin','math.sin','math.sin'],['cos','Math.cos','math.cos','math.cos'],['tan','Math.tan','math.tan','math.tan'],['log','Math.log','math.log','math.log']]},'of',{s:'x',d:'16'}],{js:'$fn($x)',py:'$fn($x)',lua:'$fn($x)'},{imp:{py:'import math'}});
D('round','math','expr',['round',{s:'x',d:'3.7'}],{js:'Math.floor($x + 0.5)',py:'math.floor($x + 0.5)',lua:'math.floor($x + 0.5)'},{imp:{py:'import math'}});
D('minmax','math','expr',[{o:'fn',opts:[['smaller of','Math.min','min','math.min'],['larger of','Math.max','max','math.max']]},{s:'a',d:'3'},'and',{s:'b',d:'7'}],{js:'$fn($a, $b)',py:'$fn($a, $b)',lua:'$fn($a, $b)'});
D('pi','math','expr',['pi'],{js:'Math.PI',py:'math.pi',lua:'math.pi'},{imp:{py:'import math'}});
D('idiv','math','expr',[{s:'a',d:'7'},'divided by',{s:'b',d:'2'},'(whole part)'],{js:'Math.floor($a / $b)',py:'($a // $b)',lua:'math.floor($a / $b)'});
D('randcolor','math','expr',['random color'],{js:"('hsl(' + Math.floor(Math.random() * 360) + ',70%,55%)')",py:'("hsl(%d,70%%,55%%)" % random.randint(0, 359))',lua:'string.format("hsl(%d,70%%,55%%)", math.random(0, 359))'},{imp:{py:'import random'}});
D('tonum','math','expr',['number from',{s:'x',d:'"42"'}],{js:'Number($x)',py:'__num($x)',lua:'tonumber($x)'},{helper:{py:NUMPY}});
/* ---- Text */
D('join','text','expr',['join',{s:'a',d:'"Hello "'},{s:'b',d:'"world"'}],{js:'(String($a) + String($b))',py:'(str($a) + str($b))',lua:'(tostring($a) .. tostring($b))'});
D('upper','text','expr',['uppercase',{s:'x',d:'"hi"'}],{js:'String($x).toUpperCase()',py:'str($x).upper()',lua:'string.upper(tostring($x))'});
D('totext','text','expr',['text from',{s:'x',d:'42'}],{js:'String($x)',py:'str($x)',lua:'tostring($x)'});
D('split','text','expr',['split',{s:'x',d:'"a,b,c"'},'by',{s:'sep',d:'","'}],{js:'String($x).split($sep)',py:'str($x).split($sep)',lua:'__split(tostring($x), tostring($sep))'},{helper:{lua:SPLITLUA}});
D('substr','text','expr',['letters',{s:'a',d:'0'},'to',{s:'b',d:'3'},'of',{s:'x',d:'"hello"'}],{js:'String($x).slice($a, $b)',py:'str($x)[$a:$b]',lua:'string.sub(tostring($x), $a + 1, $b)'});
D('trim','text','expr',['trim spaces from',{s:'x',d:'"  hi  "'}],{js:'String($x).trim()',py:'str($x).strip()',lua:'__trim(tostring($x))'},{helper:{lua:TRIMLUA}});
D('now','text','expr',['current time'],{js:'new Date().toLocaleTimeString()',py:'__import__("datetime").datetime.now().strftime("%H:%M:%S")',lua:'os.date("%H:%M:%S")'});
D('lower','text','expr',['lowercase',{s:'x',d:'"HI"'}],{js:'String($x).toLowerCase()',py:'str($x).lower()',lua:'string.lower(tostring($x))'});
D('replace','text','expr',['replace',{s:'a',d:'"cat"'},'with',{s:'b',d:'"dog"'},'in',{s:'x',d:'"cat nap"'}],{js:'String($x).split($a).join($b)',py:'str($x).replace($a, $b)',lua:'__replace(tostring($x), tostring($a), tostring($b))'},{helper:{lua:REPLUA}});
D('contains','text','expr',[{s:'x',d:'"hello"'},'contains',{s:'y',d:'"ell"'}],{js:'String($x).includes($y)',py:'(str($y) in str($x))',lua:'(string.find(tostring($x), tostring($y), 1, true) ~= nil)'});
D('decimals','text','expr',['round',{s:'x',d:'3.14159'},'to',{s:'n',d:'2'},'decimals as text'],{js:'Number($x).toFixed($n)',py:'format(float($x), "." + str($n) + "f")',lua:'string.format("%." .. $n .. "f", $x)'});
/* ---- Lists */
D('mklist','list','stmt',['make list',nm('items'),'with',{s:'items',d:'1, 2, 3',opt:true}],{js:'var $name = [$items];',py:'$name = [$items]',lua:'$name = {$items}'});
D('push','list','stmt',['add',{s:'val',d:'4'},'to list',nm('items')],{js:'$name.push($val);',py:'$name.append($val)',lua:'table.insert($name, $val)'});
D('item','list','expr',['item',{s:'i',d:'0'},'of',nm('items')],{js:'$name[$i]',py:'$name[$i]',lua:'$name[$i + 1]'});
D('len','list','expr',['length of',{s:'x',d:'items'}],{js:'$x.length',py:'len($x)',lua:'#$x'});
D('setitem','list','stmt',['set item',{s:'i',d:'0'},'of',nm('items'),'to',{s:'val',d:'9'}],{js:'$name[$i] = $val;',py:'$name[$i] = $val',lua:'$name[$i + 1] = $val'});
D('delitem','list','stmt',['remove item',{s:'i',d:'0'},'from',nm('items')],{js:'$name.splice($i, 1);',py:'del $name[$i]',lua:'table.remove($name, $i + 1)'});
D('sort','list','stmt',['sort list',nm('items')],{js:'$name.sort((a, b) => (a > b) - (a < b));',py:'$name.sort()',lua:'table.sort($name)'});
D('listjoin','list','expr',['join list',{s:'x',d:'items'},'with',{s:'sep',d:'", "'}],{js:'$x.join($sep)',py:'str($sep).join(str(v) for v in $x)',lua:'table.concat($x, $sep)'});
D('mkdict','list','stmt',['make dictionary',nm('data')],{js:'var $name = {};',py:'$name = {}',lua:'$name = {}'});
D('dset','list','stmt',['set key',{s:'k',d:'"name"'},'of',nm('data'),'to',{s:'v',d:'"Ada"'}],{js:'$name[$k] = $v;',py:'$name[$k] = $v',lua:'$name[$k] = $v'});
D('dget','list','expr',['value of key',{s:'k',d:'"name"'},'in',nm('data')],{js:'$name[$k]',py:'$name.get($k)',lua:'$name[$k]'});
D('dhas','list','expr',['dictionary',nm('data'),'has key',{s:'k',d:'"name"'}],{js:'($k in $name)',py:'($k in $name)',lua:'($name[$k] ~= nil)'});
D('ddel','list','stmt',['remove key',{s:'k',d:'"name"'},'from',nm('data')],{js:'delete $name[$k];',py:'$name.pop($k, None)',lua:'$name[$k] = nil'});
D('foreachkey','list','c',['for each key',{f:'key',d:'key',ident:true},'in',nm('data')],{js:'for (const $key of Object.keys($name)) {\n$body\n}',py:'for $key in list($name):\n$body',lua:'for $key, _ in pairs($name) do\n$body\nend'});
/* ---- Functions */
D('def','fn','c',['define',nm('greet'),'(',{f:'params',d:'who'},')'],{js:'function $name($params) {\n$body\n}',py:'def $name($params):\n$body',lua:'function $name($params)\n$body\nend'});
D('ret','fn','stmt',['give back',{s:'val',d:'result'}],{js:'return $val;',py:'return $val',lua:'return $val'});
D('call','fn','stmt',['call',nm('greet'),'(',{s:'args',d:'"you"',opt:true},')'],{js:'$name($args);',py:'$name($args)',lua:'$name($args)'});
D('callv','fn','expr',['call',nm('greet'),'(',{s:'args',d:'"you"',opt:true},')'],{js:'$name($args)',py:'$name($args)',lua:'$name($args)'});
/* ---- Drawing (code tabs) */
D('dclear','draw','stmt',['clear drawing'],{js:'__draw("clear");',py:'__draw("clear")',lua:'__draw("clear")'},DH);
D('dbg','draw','stmt',['drawing background',{f:'c',k:'color',d:'#12141b'}],{js:'__draw("bg", "$c");',py:'__draw("bg", "$c")',lua:'__draw("bg", "$c")'},DH);
D('dsize','draw','stmt',['drawing size',{s:'w',d:'480'},'by',{s:'h',d:'320'}],{js:'__draw("size", $w, $h);',py:'__draw("size", $w, $h)',lua:'__draw("size", $w, $h)'},DH);
D('drect','draw','stmt',['draw rectangle x',{s:'x',d:'40'},'y',{s:'y',d:'40'},'size',{s:'w',d:'120'},'by',{s:'h',d:'80'},'color',{s:'c',d:'"#ff7a45"'}],{js:'__draw("rect", $x, $y, $w, $h, $c);',py:'__draw("rect", $x, $y, $w, $h, $c)',lua:'__draw("rect", $x, $y, $w, $h, $c)'},DH);
D('dcircle','draw','stmt',['draw circle x',{s:'x',d:'240'},'y',{s:'y',d:'160'},'radius',{s:'r',d:'40'},'color',{s:'c',d:'"#7ab8ff"'}],{js:'__draw("circle", $x, $y, $r, $c);',py:'__draw("circle", $x, $y, $r, $c)',lua:'__draw("circle", $x, $y, $r, $c)'},DH);
D('dline','draw','stmt',['draw line from',{s:'x1',d:'20'},{s:'y1',d:'20'},'to',{s:'x2',d:'460'},{s:'y2',d:'300'},'color',{s:'c',d:'"#ffffff"'}],{js:'__draw("line", $x1, $y1, $x2, $y2, $c);',py:'__draw("line", $x1, $y1, $x2, $y2, $c)',lua:'__draw("line", $x1, $y1, $x2, $y2, $c)'},DH);
D('dtext','draw','stmt',['write',{s:'t',d:'"Hello!"'},'at x',{s:'x',d:'20'},'y',{s:'y',d:'40'},'color',{s:'c',d:'"#ffffff"'}],{js:'__draw("text", $x, $y, $c, $t);',py:'__draw("text", $x, $y, $c, $t)',lua:'__draw("text", $x, $y, $c, $t)'},DH);
D('dframe','draw','stmt',['show frame'],{js:'__draw("frame");',py:'__draw("frame")',lua:'__draw("frame")'},DH);
/* ---- Page (HTML) */
const idf=(b)=>({f:'id',id:true,base:b});
const HL=['html'];
D('box','page','c',['box  #',idf('box')],{w:'<div id="$id">\n$body\n</div>'},{lanes:HL,bodyLane:'html'});
D('heading','page','stmt',['heading',{o:'level',opts:['1','2','3'],d:'1'},{f:'text',d:'Hello there',html:true},'#',idf('title')],{w:'<h$level id="$id">$text</h$level>'},{lanes:HL});
D('paragraph','page','stmt',['text',{f:'text',d:'Some words go here.',html:true},'#',idf('text')],{w:'<p id="$id">$text</p>'},{lanes:HL});
D('button','page','stmt',['button',{f:'text',d:'Click me',html:true},'#',idf('button')],{w:'<button id="$id">$text</button>'},{lanes:HL});
D('field','page','stmt',['input hint',{f:'ph',d:'Type here',attr:true},'#',idf('field')],{w:'<input id="$id" placeholder="$ph">'},{lanes:HL});
D('image','page','stmt',['image',{f:'src',d:'photo.jpg',attr:true},'#',idf('image')],{w:'<img id="$id" src="$src" alt="">'},{lanes:HL});
D('link','page','stmt',['link',{f:'text',d:'Visit',html:true},'to',{f:'href',d:'https://example.com',attr:true},'#',idf('link')],{w:'<a id="$id" href="$href">$text</a>'},{lanes:HL});
D('textarea','page','stmt',['text area hint',{f:'ph',d:'Write something',attr:true},'#',idf('notes')],{w:'<textarea id="$id" placeholder="$ph"></textarea>'},{lanes:HL});
D('checkbox','page','stmt',['checkbox',{f:'text',d:'Remember me',html:true},'#',idf('check')],{w:'<label><input type="checkbox" id="$id"> $text</label>'},{lanes:HL});
D('listbox','page','stmt',['empty list','#',idf('list')],{w:'<ul id="$id"></ul>'},{lanes:HL});
D('canvas','page','stmt',['canvas',{f:'w',d:'480'},'x',{f:'h',d:'320'},'#',idf('canvas')],{w:'<canvas id="$id" width="$w" height="$h"></canvas>'},{lanes:HL});
D('divider','page','stmt',['divider line'],{w:'<hr>'},{lanes:HL});
D('slider','page','stmt',['slider',{f:'min',d:'0'},'to',{f:'max',d:'100'},'#',idf('slider')],{w:'<input type="range" id="$id" min="$min" max="$max" value="$min">'},{lanes:HL});
/* ---- Style (CSS) */
D('style','style','c',['style',{o:'target',target:true}],{w:'$target {\n$body\n}'},{lanes:['css'],bodyLane:'prop'});
D('prop','style','stmt',['set',{o:'prop',opts:CSSP,d:'padding'},'to',{f:'val',d:'16px'}],{w:'$prop: $val;'},{lanes:['prop']});
D('txtcolor','style','stmt',['text color',{f:'c',k:'color',d:'#ffffff'}],{w:'color: $c;'},{lanes:['prop']});
D('bgcolor','style','stmt',['background',{f:'c',k:'color',d:'#1f2333'}],{w:'background: $c;'},{lanes:['prop']});
/* ---- Script (JS for the page) */
const JL=['js'];
const IDS={o:'id',ids:'any'}, INP={o:'id',ids:'input'}, CNV={o:'id',ids:'canvas'}, LST={o:'id',ids:'list'};
const KEYS=[['Space',' '],['Enter','Enter'],['Left arrow','ArrowLeft'],['Right arrow','ArrowRight'],['Up arrow','ArrowUp'],['Down arrow','ArrowDown'],['W','w'],['A','a'],['S','s'],['D','d']];
D('onclick','script','c',['when',IDS,'is clicked'],{w:"document.getElementById('$id').addEventListener('click', () => {\n$body\n});"},{lanes:JL});
D('onload','script','c',['when the page opens'],{w:'(() => {\n$body\n})();'},{lanes:JL});
D('every','script','c',['every',{f:'n',d:'1'},'seconds'],{w:'setInterval(() => {\n$body\n}, $n * 1000);'},{lanes:JL});
D('after','script','c',['after',{f:'n',d:'2'},'seconds'],{w:'setTimeout(() => {\n$body\n}, $n * 1000);'},{lanes:JL});
D('settext','script','stmt',['set text of',IDS,'to',{s:'v',d:'"Hi!"'}],{w:"document.getElementById('$id').textContent = $v;"},{lanes:JL});
D('setvalue','script','stmt',['set input',INP,'to',{s:'v',d:'""'}],{w:"document.getElementById('$id').value = $v;"},{lanes:JL});
D('setstyle','script','stmt',['set',{o:'prop',opts:[['text color','color'],['background','background'],['font size','fontSize'],['width','width'],['opacity','opacity'],['display','display'],['left','left'],['top','top'],['corner radius','borderRadius'],['transform','transform']]},'of',IDS,'to',{s:'v',d:'"#ff7a45"'}],{w:"document.getElementById('$id').style.$prop = $v;"},{lanes:JL});
D('showhide','script','stmt',[{o:'mode',opts:[['show',"''"],['hide',"'none'"]]},IDS],{w:"document.getElementById('$id').style.display = $mode;"},{lanes:JL});
D('gettext','script','expr',['text of',IDS],{w:"document.getElementById('$id').textContent"},{lanes:JL});
D('getvalue','script','expr',['typed in',INP],{w:"document.getElementById('$id').value"},{lanes:JL});

D('onchange','script','c',['when',INP,'changes'],{w:"document.getElementById('$id').addEventListener('input', () => {\n$body\n});"},{lanes:JL});
D('onkey','script','c',['when key pressed',{o:'key',opts:KEYS}],{w:"document.addEventListener('keydown', (e) => {\n  if (e.key === '$key') {\n  $body\n  }\n});"},{lanes:JL});
D('frame','script','c',['every animation frame'],{w:'(function frame() {\n$body\n  requestAnimationFrame(frame);\n})();'},{lanes:JL});
D('alert','script','stmt',['show message',{s:'v',d:'"Hello!"'}],{w:'alert($v);'},{lanes:JL});
D('moveto','script','stmt',['move',IDS,'to x',{s:'x',d:'100'},'y',{s:'y',d:'100'}],{w:"{\n  const el = document.getElementById('$id');\n  el.style.position = 'absolute';\n  el.style.left = ($x) + 'px';\n  el.style.top = ($y) + 'px';\n}"},{lanes:JL});
D('addlist','script','stmt',['add',{s:'v',d:'"New item"'},'to list',LST],{w:"{\n  const li = document.createElement('li');\n  li.textContent = $v;\n  document.getElementById('$id').appendChild(li);\n}"},{lanes:JL});
D('clearlist','script','stmt',['clear list',LST],{w:"document.getElementById('$id').innerHTML = '';"},{lanes:JL});
D('drawrect','script','stmt',['fill rectangle on',CNV,'color',{f:'c',k:'color',d:'#ff7a45'},'x',{s:'x',d:'20'},'y',{s:'y',d:'20'},'size',{s:'w',d:'80'},'by',{s:'h',d:'50'}],{w:"{\n  const g = document.getElementById('$id').getContext('2d');\n  g.fillStyle = '$c';\n  g.fillRect($x, $y, $w, $h);\n}"},{lanes:JL});
D('drawcircle','script','stmt',['fill circle on',CNV,'color',{f:'c',k:'color',d:'#7ab8ff'},'x',{s:'x',d:'100'},'y',{s:'y',d:'100'},'radius',{s:'r',d:'30'}],{w:"{\n  const g = document.getElementById('$id').getContext('2d');\n  g.fillStyle = '$c';\n  g.beginPath();\n  g.arc($x, $y, $r, 0, Math.PI * 2);\n  g.fill();\n}"},{lanes:JL});
D('drawtext','script','stmt',['write',{s:'v',d:'"Score: 0"'},'on',CNV,'color',{f:'c',k:'color',d:'#ffffff'},'x',{s:'x',d:'20'},'y',{s:'y',d:'30'}],{w:"{\n  const g = document.getElementById('$id').getContext('2d');\n  g.fillStyle = '$c';\n  g.font = '20px system-ui, sans-serif';\n  g.fillText($v, $x, $y);\n}"},{lanes:JL});
D('clearcanvas','script','stmt',['clear canvas',CNV],{w:"{\n  const c = document.getElementById('$id');\n  c.getContext('2d').clearRect(0, 0, c.width, c.height);\n}"},{lanes:JL});
D('savedata','script','stmt',['remember',{s:'v',d:'score'},'as',{f:'key',d:'highscore',ident:true}],{w:"__save('$key', $v);"},{lanes:JL,helper:{js:STOREJS}});
D('loaddata','script','expr',['remembered',{f:'key',d:'highscore',ident:true},'or',{s:'d',d:'0'}],{w:"__load('$key', $d)"},{lanes:JL,helper:{js:STOREJS}});
D('beep','script','stmt',['play a beep',{s:'hz',d:'440'},'Hz for',{s:'ms',d:'200'},'ms'],{w:"{\n  const a = new (window.AudioContext || window.webkitAudioContext)();\n  const o = a.createOscillator();\n  o.frequency.value = $hz;\n  o.connect(a.destination);\n  o.start();\n  setTimeout(() => { o.stop(); a.close(); }, $ms);\n}"},{lanes:JL});
D('onpointer','script','c',['when',CNV,'is clicked, x and y go to',{f:'mx',d:'mx',ident:true},{f:'my',d:'my',ident:true}],{w:"document.getElementById('$id').addEventListener('click', (e) => {\n  const box = e.currentTarget.getBoundingClientRect();\n  var $mx = e.clientX - box.left;\n  var $my = e.clientY - box.top;\n$body\n});"},{lanes:JL});
D('setimg','script','stmt',['set picture of',IDS,'to',{s:'v',d:'"photo.jpg"'}],{w:"document.getElementById('$id').src = $v;"},{lanes:JL});
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const WEBLIBS=[
  {name:'Chart.js',desc:'Charts. Use new Chart(...)',url:CDN+'Chart.js/4.4.1/chart.umd.min.js'},
  {name:'p5.js',desc:'Creative coding and drawing',url:CDN+'p5.js/1.9.0/p5.min.js'},
  {name:'Three.js',desc:'3D graphics',url:CDN+'three.js/r128/three.min.js'},
  {name:'Matter.js',desc:'2D physics engine',url:CDN+'matter-js/0.19.0/matter.min.js'},
  {name:'Anime.js',desc:'Animations. anime({...})',url:CDN+'animejs/3.2.1/anime.min.js'},
  {name:'Confetti',desc:'Confetti bursts. confetti()',url:CDN+'canvas-confetti/1.9.2/confetti.browser.min.js'},
  {name:'Howler.js',desc:'Sound. new Howl({src:[...]})',url:CDN+'howler/2.2.4/howler.min.js'},
  {name:'Lodash',desc:'List and object helpers. _.shuffle(...)',url:CDN+'lodash.js/4.17.21/lodash.min.js'},
  {name:'Day.js',desc:'Dates. dayjs().format(...)',url:CDN+'dayjs/1.11.10/dayjs.min.js'},
  {name:'Axios',desc:'Fetch data from the web',url:CDN+'axios/1.6.7/axios.min.js'},
  {name:'Marked',desc:'Markdown to HTML. marked.parse(...)',url:CDN+'marked/4.3.0/marked.min.js'},
  {name:'Animate.css',desc:'Ready-made CSS animations (stylesheet)',url:CDN+'animate.css/4.1.1/animate.min.css',css:true}
];
const WEBLIBS_OPTS=WEBLIBS.filter(l=>!l.css).map(l=>[l.name,l.url]);
/* [function or value, example args, description, returns a value?] */
const LIBS={
  py:[
    {m:'math',d:'Math functions',fns:[['sqrt','16','Square root',1],['floor','3.7','Round down',1],['ceil','3.2','Round up',1],['factorial','5','5!',1],['gcd','12, 18','Greatest common divisor',1],['radians','180','Degrees to radians',1]],vals:['pi','e','tau']},
    {m:'random',d:'Random numbers and choices',fns:[['randint','1, 6','Whole number in a range',1],['uniform','1, 5','Decimal in a range',1],['choice','items','Pick one item',1],['shuffle','items','Shuffle a list'],['seed','42','Repeatable randomness']]},
    {m:'datetime',d:'Dates and times',fns:[['datetime.now','','Current date and time',1],['date.today','','Today',1]]},
    {m:'time',d:'Clock and pausing',fns:[['time','','Seconds since 1970',1],['sleep','1','Wait']]},
    {m:'json',d:'Read and write JSON',fns:[['dumps','data','Data to text',1],['loads','text','Text to data',1]]},
    {m:'os',d:'Files and folders',fns:[['listdir','"."','Files in a folder',1],['getcwd','','Current folder',1],['path.exists','"notes.txt"','Does a file exist',1],['remove','"old.txt"','Delete a file']]},
    {m:'re',d:'Pattern matching',fns:[['findall','"[0-9]+", text','Find all matches',1],['sub','"a", "b", text','Replace matches',1]]},
    {m:'statistics',d:'Averages',fns:[['mean','items','Average',1],['median','items','Middle value',1],['stdev','items','Spread',1]]},
    {m:'collections',d:'Counters and more',fns:[['Counter','items','Count items',1]]},
    {m:'itertools',d:'Combinations',fns:[['permutations','items','All orderings',1],['combinations','items, 2','All pairs',1]]},
    {m:'string',d:'Letter sets',fns:[],vals:['ascii_letters','ascii_lowercase','digits','punctuation']},
    {m:'requests',d:'Web requests',pip:'requests',fns:[['get','"https://example.com"','Download a page',1],['post','"https://example.com", data','Send data',1]]},
    {m:'numpy',d:'Fast number arrays',pip:'numpy',fns:[['array','[1, 2, 3]','Make an array',1],['mean','items','Average',1],['linspace','0, 1, 5','Evenly spaced numbers',1]]},
    {m:'pandas',d:'Tables of data',pip:'pandas',fns:[['read_csv','"data.csv"','Load a CSV',1],['DataFrame','data','Make a table',1]]}
  ],
  js:[
    {m:'fs',d:'Files and folders',fns:[['readFileSync','"notes.txt", "utf8"','Read a file',1],['writeFileSync','"notes.txt", "hi"','Write a file'],['existsSync','"notes.txt"','Does it exist',1],['readdirSync','"."','Files in a folder',1],['unlinkSync','"old.txt"','Delete a file']]},
    {m:'path',d:'File paths',fns:[['join','"a", "b"','Join path parts',1],['basename','"/x/y.txt"','File name',1],['extname','"y.txt"','File ending',1]]},
    {m:'os',d:'Computer info',fns:[['platform','','Operating system',1],['homedir','','Home folder',1],['cpus','','Processors',1]]},
    {m:'crypto',d:'Random IDs and hashes',fns:[['randomUUID','','Unique ID',1],['randomInt','1, 100','Secure random whole number',1]]},
    {m:'util',d:'Helpers',fns:[['inspect','data','Data to readable text',1]]},
    {m:'lodash',d:'List and object helpers',npm:'lodash',alias:'_',fns:[['shuffle','items','Shuffle',1],['uniq','items','Unique items',1],['chunk','items, 2','Split into groups',1],['sum','items','Add up',1],['sortBy','items','Sort',1]]},
    {m:'mathjs',d:'Advanced math',npm:'mathjs',alias:'math',fns:[['evaluate','"2 + 3 * 4"','Calculate text',1],['sqrt','16','Square root',1]]}
  ],
  rb:[
    {m:'math',alias:'Math',g:1,d:'Math functions',fns:[['sqrt','16','Square root',1],['cbrt','27','Cube root',1],['hypot','3, 4','Distance',1],['log','10','Natural log',1],['sin','1','Sine',1]],vals:['PI','E']},
    {m:'json',alias:'JSON',d:'Read and write JSON',fns:[['generate','data','Data to text',1],['parse','text','Text to data',1]]},
    {m:'securerandom',alias:'SecureRandom',d:'Secure random values',fns:[['hex','8','Random hex text',1],['uuid','','Unique ID',1],['random_number','100','Random number',1]]},
    {m:'date',alias:'Date',d:'Dates',fns:[['today','','Today',1]]},
    {m:'time',alias:'Time',g:1,d:'Clock',fns:[['now','','Now',1]]},
    {m:'file',alias:'File',g:1,d:'Files',fns:[['read','"notes.txt"','Read a file',1],['write','"notes.txt", "hi"','Write a file'],['exist?','"notes.txt"','Does it exist',1],['delete','"old.txt"','Delete a file']]}
  ],
  php:[
    {m:'math',g:1,d:'Math functions',fns:[['sqrt','16','Square root',1],['pow','2, 8','Power',1],['intdiv','7, 2','Whole-number divide',1],['fmod','7, 2','Decimal remainder',1],['round','3.14159, 2','Round',1]],vals:['M_PI','M_E']},
    {m:'string',g:1,d:'Text functions',fns:[['strtoupper','"hi"','Uppercase',1],['str_pad','"7", 3, "0", STR_PAD_LEFT','Pad text',1],['ucwords','"big world"','Capital letters',1],['wordwrap','"long text", 10','Wrap lines',1],['levenshtein','"cat", "cart"','Edit distance',1]]},
    {m:'array',g:1,d:'List functions',fns:[['array_sum','items','Add up',1],['array_reverse','items','Reverse',1],['array_unique','items','Unique items',1],['range','1, 10','Number list',1],['array_rand','items','Random position',1]]},
    {m:'date',g:1,d:'Dates',fns:[['date','"Y-m-d"','Formatted date',1],['time','','Seconds since 1970',1],['strtotime','"tomorrow"','Text to time',1]]},
    {m:'json',g:1,d:'JSON',fns:[['json_encode','data','Data to text',1],['json_decode','text, true','Text to data',1]]},
    {m:'file',g:1,d:'Files',fns:[['file_get_contents','"notes.txt"','Read a file',1],['file_put_contents','"notes.txt", "hi"','Write a file'],['file_exists','"notes.txt"','Does it exist',1],['unlink','"old.txt"','Delete a file']]}
  ],
  lua:[
    {m:'string',g:1,d:'Text functions',fns:[['upper','"hi"','Uppercase',1],['format','"%d items", 3','Fill in a template',1],['rep','"ab", 3','Repeat text',1],['sub','"hello", 2, 4','Part of text',1],['len','"hello"','Length',1]]},
    {m:'table',g:1,d:'List functions',fns:[['concat','items, ", "','Join items',1],['insert','items, 4','Add an item'],['sort','items','Sort'],['remove','items, 1','Remove an item',1]]},
    {m:'math',g:1,d:'Math functions',fns:[['floor','3.7','Round down',1],['sqrt','16','Square root',1],['random','1, 6','Random whole number',1],['max','3, 9','Bigger value',1]],vals:['pi','huge']},
    {m:'os',g:1,d:'Time and system',fns:[['time','','Seconds since 1970',1],['date','"%Y-%m-%d"','Formatted date',1],['clock','','CPU time',1],['getenv','"HOME"','Environment value',1]]},
    {m:'io',g:1,d:'Input and output',fns:[['write','"hi"','Print without new line'],['read','','Read a line',1]]}
  ]
};
/* ---- Round 6: more blocks, libraries */
const LH=(s)=>({helper:{lua:s}});
const LSUM=String.raw`local function __sum(t)
  local s = 0
  for _, v in ipairs(t) do s = s + v end
  return s
end`;
const LREV=String.raw`local function __reverse(t)
  local n = #t
  for i = 1, n // 2 do t[i], t[n - i + 1] = t[n - i + 1], t[i] end
end`;
const LHAS=String.raw`local function __has(t, x)
  for _, v in ipairs(t) do if v == x then return true end end
  return false
end`;
const LIDX=String.raw`local function __indexof(t, x)
  for i, v in ipairs(t) do if v == x then return i - 1 end end
  return -1
end`;
const LSLICE=String.raw`local function __slice(t, a, b)
  local out = {}
  for i = a + 1, math.min(b, #t) do out[#out + 1] = t[i] end
  return out
end`;
const LSHUF=String.raw`local function __shuffle(t)
  for i = #t, 2, -1 do
    local j = math.random(i)
    t[i], t[j] = t[j], t[i]
  end
end`;
const LUNIQ=String.raw`local function __unique(t)
  local seen, out = {}, {}
  for _, v in ipairs(t) do
    if not seen[v] then seen[v] = true; out[#out + 1] = v end
  end
  return out
end`;
const LRANGE=String.raw`local function __range(a, b)
  local out = {}
  for i = a, b do out[#out + 1] = i end
  return out
end`;
const LKEYS=String.raw`local function __keys(t)
  local out = {}
  for k, _ in pairs(t) do out[#out + 1] = k end
  table.sort(out, function(a, b) return tostring(a) < tostring(b) end)
  return out
end`;
const LJSON=String.raw`local function __tojson(v)
  local t = type(v)
  if t == "nil" then return "null" end
  if t == "boolean" or t == "number" then return tostring(v) end
  if t == "string" then
    local esc = {['"'] = '\\"', ['\\'] = '\\\\', ['\n'] = '\\n', ['\r'] = '\\r', ['\t'] = '\\t'}
    return '"' .. v:gsub('[%c"\\]', function(c) return esc[c] or string.format("\\u%04x", c:byte()) end) .. '"'
  end
  local parts = {}
  if #v > 0 or next(v) == nil then
    for _, x in ipairs(v) do parts[#parts + 1] = __tojson(x) end
    return "[" .. table.concat(parts, ",") .. "]"
  end
  for k, x in pairs(v) do parts[#parts + 1] = __tojson(tostring(k)) .. ":" .. __tojson(x) end
  return "{" .. table.concat(parts, ",") .. "}"
end`;
const LFROMJSON=String.raw`local function __fromjson(s)
  local i = 1
  local val
  local function ws() i = s:find("%S", i) or #s + 1 end
  local function str()
    local out = {}
    i = i + 1
    while true do
      local c = s:sub(i, i)
      if c == "" then error("bad JSON") end
      if c == '"' then i = i + 1; break end
      if c == "\\" then
        local n = s:sub(i + 1, i + 1)
        if n == "u" then out[#out + 1] = utf8.char(tonumber(s:sub(i + 2, i + 5), 16)); i = i + 6
        else out[#out + 1] = ({n = "\n", t = "\t", r = "\r", b = "\b", f = "\f"})[n] or n; i = i + 2 end
      else out[#out + 1] = c; i = i + 1 end
    end
    return table.concat(out)
  end
  function val()
    ws()
    local c = s:sub(i, i)
    if c == "{" then
      local o = {}
      i = i + 1; ws()
      if s:sub(i, i) == "}" then i = i + 1; return o end
      while true do
        ws()
        local k = str(); ws()
        if s:sub(i, i) ~= ":" then error("bad JSON") end
        i = i + 1
        o[k] = val(); ws()
        local d = s:sub(i, i); i = i + 1
        if d == "}" then return o end
        if d ~= "," then error("bad JSON") end
      end
    elseif c == "[" then
      local a = {}
      i = i + 1; ws()
      if s:sub(i, i) == "]" then i = i + 1; return a end
      while true do
        a[#a + 1] = val(); ws()
        local d = s:sub(i, i); i = i + 1
        if d == "]" then return a end
        if d ~= "," then error("bad JSON") end
      end
    elseif c == '"' then return str()
    elseif s:sub(i, i + 3) == "true" then i = i + 4; return true
    elseif s:sub(i, i + 4) == "false" then i = i + 5; return false
    elseif s:sub(i, i + 3) == "null" then i = i + 4; return nil
    end
    local n = s:match("^-?%d+%.?%d*[eE]?[+-]?%d*", i)
    if not n or n == "" then error("bad JSON") end
    i = i + #n
    return tonumber(n)
  end
  return val()
end`;
const ML={lanes:['main']};
/* Output */
D('printn','out','stmt',['print without new line',{s:'val',d:'"Loading..."'}],{js:'process.stdout.write(String($val));',py:'print($val, end="")',lua:'io.write(tostring($val))'},ML);
D('newline','text','expr',['new line'],{js:'"\\n"',py:'"\\n"',lua:'"\\n"'});
D('exitp','out','stmt',['stop the program'],{js:'process.exit(0);',py:'raise SystemExit',lua:'os.exit(0)'},ML);
/* Logic */
D('ternary','logic','expr',['if',{s:'c',d:'score > 10'},'then',{s:'a',d:'"big"'},'otherwise',{s:'b',d:'"small"'}],{js:'(($c) ? ($a) : ($b))',py:'(($a) if ($c) else ($b))',lua:'(function() if $c then return $a else return $b end end)()'});
D('between','logic','expr',[{s:'x',d:'score'},'is between',{s:'a',d:'1'},'and',{s:'b',d:'10'}],{js:'(($x) >= ($a) && ($x) <= ($b))',py:'(($a) <= ($x) <= ($b))',lua:'(($x) >= ($a) and ($x) <= ($b))'});
D('nothing','logic','expr',['nothing'],{js:'null',py:'None',lua:'nil'});
D('typeof','logic','expr',['type of',{s:'x',d:'score'}],{js:'(Array.isArray($x) ? "list" : typeof $x)',py:'type($x).__name__',lua:'(type($x) == "table" and "list" or type($x))'});
/* Loops */
D('forever','loop','c',['repeat forever'],{js:'while (true) {\n$guard\n$body\n}',py:'while True:\n$body',lua:'while true do\n$body\nend'});
D('repuntil','loop','c',['repeat until',{s:'cond',d:'score > 10'}],{js:'do {\n$guard\n$body\n} while (!($cond));',py:'while True:\n$body\n    if $cond:\n        break',lua:'repeat\n$body\nuntil $cond'});
D('foreachi','loop','c',['for each',{f:'item',d:'item',ident:true},'with position',{f:'i',d:'i',ident:true},'in',{s:'list',d:'items'}],{js:'for (const [$i, $item] of $list.entries()) {\n$body\n}',py:'for $i, $item in enumerate($list):\n$body',lua:'for __i, $item in ipairs($list) do\n  local $i = __i - 1\n$body\nend'});
/* Math */
D('power','math','expr',[{s:'a',d:'2'},'to the power of',{s:'b',d:'8'}],{js:'Math.pow($a, $b)',py:'(($a) ** ($b))',lua:'(($a) ^ ($b))'});
D('modulo','math','expr',['remainder of',{s:'a',d:'10'},'÷',{s:'b',d:'3'}],{js:'(($a) % ($b))',py:'(($a) % ($b))',lua:'(($a) % ($b))'});
D('randfloat','math','expr',['random decimal 0 to 1'],{js:'Math.random()',py:'random.random()',lua:'math.random()'},{imp:{py:'import random'}});
D('clamp','math','expr',['keep',{s:'x',d:'score'},'between',{s:'a',d:'0'},'and',{s:'b',d:'100'}],{js:'Math.min(Math.max($x, $a), $b)',py:'min(max($x, $a), $b)',lua:'math.min(math.max($x, $a), $b)'});
D('isEven','math','expr',[{s:'x',d:'n'},'is even'],{js:'(($x) % 2 === 0)',py:'(($x) % 2 == 0)',lua:'(($x) % 2 == 0)'});
D('dist','math','expr',['distance from (',{s:'x1',d:'0'},',',{s:'y1',d:'0'},') to (',{s:'x2',d:'3'},',',{s:'y2',d:'4'},')'],{js:'Math.hypot(($x2) - ($x1), ($y2) - ($y1))',py:'math.hypot(($x2) - ($x1), ($y2) - ($y1))',lua:'math.sqrt((($x2) - ($x1)) ^ 2 + (($y2) - ($y1)) ^ 2)'},{imp:{py:'import math'}});
D('atan2','math','expr',['angle to (',{s:'x',d:'1'},',',{s:'y',d:'1'},') in degrees'],{js:'(Math.atan2($y, $x) * 180 / Math.PI)',py:'math.degrees(math.atan2($y, $x))',lua:'(math.atan($y, $x) * 180 / math.pi)'},{imp:{py:'import math'}});
D('randpick','math','expr',['random item of',{s:'x',d:'items'}],{js:'$x[Math.floor(Math.random() * $x.length)]',py:'random.choice($x)',lua:'$x[math.random(#$x)]'},{imp:{py:'import random'}});
D('timestamp','math','expr',['seconds since 1970'],{js:'(Date.now() / 1000)',py:'time.time()',lua:'os.time()'},{imp:{py:'import time'}});
/* Text */
D('startswith','text','expr',[{s:'x',d:'"hello"'},'starts with',{s:'y',d:'"he"'}],{js:'String($x).startsWith($y)',py:'str($x).startswith($y)',lua:'(string.sub(tostring($x), 1, #tostring($y)) == tostring($y))'});
D('endswith','text','expr',[{s:'x',d:'"hello"'},'ends with',{s:'y',d:'"lo"'}],{js:'String($x).endsWith($y)',py:'str($x).endswith($y)',lua:'(tostring($y) == "" or string.sub(tostring($x), -#tostring($y)) == tostring($y))'});
D('reptext','text','expr',['repeat',{s:'x',d:'"ab"'},{s:'n',d:'3'},'times as text'],{js:'String($x).repeat($n)',py:'(str($x) * $n)',lua:'string.rep(tostring($x), $n)'});
D('revtext','text','expr',['reverse text',{s:'x',d:'"hello"'}],{js:'String($x).split("").reverse().join("")',py:'str($x)[::-1]',lua:'string.reverse(tostring($x))'});
D('capital','text','expr',['capitalize',{s:'x',d:'"hello"'}],{js:'(String($x).charAt(0).toUpperCase() + String($x).slice(1))',py:'(str($x)[:1].upper() + str($x)[1:])',lua:'(string.upper(string.sub(tostring($x), 1, 1)) .. string.sub(tostring($x), 2))'});
D('findtext','text','expr',['position of',{s:'y',d:'"l"'},'in',{s:'x',d:'"hello"'},'(-1 if missing)'],{js:'String($x).indexOf($y)',py:'str($x).find($y)',lua:'((string.find(tostring($x), tostring($y), 1, true) or 0) - 1)'});
D('charcode','text','expr',['code of letter',{s:'x',d:'"A"'}],{js:'String($x).charCodeAt(0)',py:'ord(str($x)[0])',lua:'string.byte(tostring($x), 1)'});
D('fromcode','text','expr',['letter from code',{s:'x',d:'65'}],{js:'String.fromCharCode($x)',py:'chr($x)',lua:'utf8.char($x)'});
D('isnum','text','expr',['is',{s:'x',d:'"12"'},'a number'],{js:'(!isNaN(parseFloat($x)) && isFinite($x))',py:'str($x).replace(".", "", 1).lstrip("-").isdigit()',lua:'(tonumber($x) ~= nil)'});
D('today','text','expr',['today\'s date'],{js:'new Date().toISOString().slice(0, 10)',py:'__import__("datetime").date.today().isoformat()',lua:'os.date("%Y-%m-%d")'});
/* Lists */
D('listlit','list','expr',['list of',{s:'items',d:'1, 2, 3',opt:true}],{js:'[$items]',py:'[$items]',lua:'{$items}'});
D('listsum','list','expr',['sum of',{s:'x',d:'items'}],{js:'$x.reduce((a, b) => a + b, 0)',py:'sum($x)',lua:'__sum($x)'},LH(LSUM));
D('listavg','list','expr',['average of',{s:'x',d:'items'}],{js:'($x.reduce((a, b) => a + b, 0) / $x.length)',py:'(sum($x) / len($x))',lua:'(__sum($x) / #$x)'},LH(LSUM));
D('listmm','list','expr',[{o:'fn',opts:[['smallest','min'],['biggest','max']]},'in list',{s:'x',d:'items'}],{js:'Math.$fn(...$x)',py:'$fn($x)',lua:'math.$fn(table.unpack($x))'});
D('listrev','list','stmt',['reverse list',nm('items')],{js:'$name.reverse();',py:'$name.reverse()',lua:'__reverse($name)'},LH(LREV));
D('listhas','list','expr',['list',{s:'x',d:'items'},'has',{s:'v',d:'3'}],{js:'$x.includes($v)',py:'($v in $x)',lua:'__has($x, $v)'},LH(LHAS));
D('listidx','list','expr',['position of',{s:'v',d:'3'},'in list',{s:'x',d:'items'},'(-1 if missing)'],{js:'$x.indexOf($v)',py:'($x.index($v) if $v in $x else -1)',lua:'__indexof($x, $v)'},LH(LIDX));
D('listslice','list','expr',['items',{s:'a',d:'0'},'to',{s:'b',d:'2'},'of list',{s:'x',d:'items'}],{js:'$x.slice($a, $b)',py:'$x[$a:$b]',lua:'__slice($x, $a, $b)'},LH(LSLICE));
D('shuffle','list','stmt',['shuffle list',nm('items')],{js:'$name.sort(() => Math.random() - 0.5);',py:'random.shuffle($name)',lua:'__shuffle($name)'},{helper:{lua:LSHUF},imp:{py:'import random'}});
D('insertat','list','stmt',['insert',{s:'v',d:'5'},'at position',{s:'i',d:'0'},'in list',nm('items')],{js:'$name.splice($i, 0, $v);',py:'$name.insert($i, $v)',lua:'table.insert($name, $i + 1, $v)'});
D('poplast','list','stmt',['remove last item of list',nm('items')],{js:'$name.pop();',py:'$name.pop()',lua:'table.remove($name)'});
D('poplastv','list','expr',['take last item off list',nm('items')],{js:'$name.pop()',py:'$name.pop()',lua:'table.remove($name)'});
D('uniq','list','expr',['unique items of',{s:'x',d:'items'}],{js:'Array.from(new Set($x))',py:'list(dict.fromkeys($x))',lua:'__unique($x)'},LH(LUNIQ));
D('rangelist','list','expr',['numbers',{s:'a',d:'1'},'to',{s:'b',d:'10'}],{js:'Array.from({ length: ($b) - ($a) + 1 }, (_, k) => ($a) + k)',py:'list(range($a, ($b) + 1))',lua:'__range($a, $b)'},LH(LRANGE));
D('dkeys','list','expr',['keys of',nm('data')],{js:'Object.keys($name)',py:'list($name.keys())',lua:'__keys($name)'},LH(LKEYS));
/* Files & data */
D('readfile','io','expr',['text in file',{s:'p',d:'"notes.txt"'}],{js:'require("fs").readFileSync($p, "utf8")',py:'open($p, encoding="utf-8").read()',lua:'assert(io.open($p, "r")):read("a")'},ML);
D('writefile','io','stmt',['write',{s:'t',d:'"Hello"'},'to file',{s:'p',d:'"notes.txt"'}],{js:'require("fs").writeFileSync($p, String($t));',py:'open($p, "w", encoding="utf-8").write(str($t))',lua:'do local f = assert(io.open($p, "w")); f:write(tostring($t)); f:close() end'},ML);
D('appendfile','io','stmt',['add',{s:'t',d:'"More"'},'to end of file',{s:'p',d:'"notes.txt"'}],{js:'require("fs").appendFileSync($p, String($t));',py:'open($p, "a", encoding="utf-8").write(str($t))',lua:'do local f = assert(io.open($p, "a")); f:write(tostring($t)); f:close() end'},ML);
D('fileexists','io','expr',['file',{s:'p',d:'"notes.txt"'},'exists'],{js:'require("fs").existsSync($p)',py:'__import__("os").path.exists($p)',lua:'(io.open($p, "r") ~= nil)'},ML);
D('tojson','io','expr',['make JSON text from',{s:'x',d:'data'}],{js:'JSON.stringify($x)',py:'__import__("json").dumps($x)',lua:'__tojson($x)'},LH(LJSON));
D('fromjson','io','expr',['read JSON text',{s:'x',d:'text'}],{js:'JSON.parse($x)',py:'__import__("json").loads($x)',lua:'__fromjson($x)'},LH(LFROMJSON));
/* Libraries */
D('uselib','lib','stmt',['import library',{f:'mod',d:'math'},'as',{f:'alias',d:'math',ident:true}],{js:'const $alias = ("$mod" === "math" ? Math : require("$mod"));',py:'import $mod as $alias',lua:'local $alias = require("$mod")'},ML);
D('libcall','lib','stmt',['library',{f:'lib',d:'math',ident:true},'.',{f:'fn',d:'floor'},'(',{s:'args',d:'3.7',opt:true},')'],{js:'$lib.$fn($args);',py:'$lib.$fn($args)',lua:'$lib.$fn($args)'});
D('libcallx','lib','expr',['library',{f:'lib',d:'math',ident:true},'.',{f:'fn',d:'floor'},'(',{s:'args',d:'3.7',opt:true},')'],{js:'$lib.$fn($args)',py:'$lib.$fn($args)',lua:'$lib.$fn($args)'});
D('libval','lib','expr',['library',{f:'lib',d:'math',ident:true},'.',{f:'attr',d:'pi'}],{js:'$lib.$attr',py:'$lib.$attr',lua:'$lib.$attr'});
D('libnew','lib','expr',['new',{f:'lib',d:'lib',ident:true},'.',{f:'cls',d:'Thing'},'(',{s:'args',d:'',opt:true},')'],{js:'new $lib.$cls($args)',py:'$lib.$cls($args)',lua:'$lib.$cls.new($args)'});
D('methodcall','lib','stmt',['on',nm('obj'),'run',{f:'fn',d:'method'},'(',{s:'args',d:'',opt:true},')'],{js:'$name.$fn($args);',py:'$name.$fn($args)',lua:'$name:$fn($args)'});
D('rawcode','lib','stmt',['my own code  Python:',{f:'py',d:'print("hi")'},'Lua:',{f:'lua',d:'print("hi")'},'JS:',{f:'js',d:'console.log("hi")'}],{js:'$js',py:'$py',lua:'$lua'});
D('rawexpr','lib','expr',['my own value  Python:',{f:'py',d:'1 + 1'},'Lua:',{f:'lua',d:'1 + 1'},'JS:',{f:'js',d:'1 + 1'}],{js:'($js)',py:'($py)',lua:'($lua)'});
D('weblib','page','stmt',['load library',{o:'lib',opts:WEBLIBS_OPTS}],{w:'<script src="$lib"><\/script>'},{lanes:HL});
D('weblibu','page','stmt',['load script from URL',{f:'url',d:'https://cdnjs.cloudflare.com/',attr:true}],{w:'<script src="$url"><\/script>'},{lanes:HL});
D('weblibc','page','stmt',['load stylesheet from URL',{f:'url',d:'https://cdnjs.cloudflare.com/',attr:true}],{w:'<link rel="stylesheet" href="$url">'},{lanes:HL});
/* ---- Round 7: more blocks */
const JH=(s)=>({helper:{js:s}});
const LSORTED=String.raw`local function __sorted(t)
  local out = {}
  for i, v in ipairs(t) do out[i] = v end
  table.sort(out)
  return out
end`;
const LCONCAT=String.raw`local function __concat(a, b)
  local out = {}
  for _, v in ipairs(a) do out[#out + 1] = v end
  for _, v in ipairs(b) do out[#out + 1] = v end
  return out
end`;
const LCOUNT=String.raw`local function __count(t, x)
  local n = 0
  for _, v in ipairs(t) do if v == x then n = n + 1 end end
  return n
end`;
const LFILL=String.raw`local function __fill(n, v)
  local out = {}
  for i = 1, n do out[i] = v end
  return out
end`;
const LGRID=String.raw`local function __grid(r, c, v)
  local out = {}
  for i = 1, r do
    out[i] = {}
    for j = 1, c do out[i][j] = v end
  end
  return out
end`;
const LVALUES=String.raw`local function __values(t)
  local ks, out = {}, {}
  for k, _ in pairs(t) do ks[#ks + 1] = k end
  table.sort(ks, function(a, b) return tostring(a) < tostring(b) end)
  for _, k in ipairs(ks) do out[#out + 1] = t[k] end
  return out
end`;
const LPRIME=String.raw`local function __isprime(n)
  if n < 2 or n % 1 ~= 0 then return false end
  for i = 2, math.floor(math.sqrt(n)) do
    if n % i == 0 then return false end
  end
  return true
end`;
const JPRIME='function __isprime(n) {\n  if (n < 2 || n % 1 !== 0) return false;\n  for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;\n  return true;\n}';
const PPRIME='def __isprime(n):\n    if n < 2 or n % 1 != 0:\n        return False\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True';
const LFACT=String.raw`local function __factorial(n)
  local r = 1
  for i = 2, n do r = r * i end
  return r
end`;
const JFACT='function __factorial(n) {\n  var r = 1;\n  for (var i = 2; i <= n; i++) r *= i;\n  return r;\n}';
const LGCD=String.raw`local function __gcd(a, b)
  while b ~= 0 do a, b = b, a % b end
  return math.abs(a)
end`;
const JGCD='function __gcd(a, b) {\n  while (b !== 0) { var t = b; b = a % b; a = t; }\n  return Math.abs(a);\n}';
const LBASE=String.raw`local function __tobase(n, b)
  n = math.floor(n)
  if n == 0 then return "0" end
  local digits, out, neg = "0123456789abcdefghijklmnopqrstuvwxyz", "", n < 0
  n = math.abs(n)
  while n > 0 do
    local d = n % b
    out = digits:sub(d + 1, d + 1) .. out
    n = n // b
  end
  return (neg and "-" or "") .. out
end`;
const PBASE='def __tobase(n, b):\n    n = int(n)\n    if n == 0:\n        return "0"\n    digits = "0123456789abcdefghijklmnopqrstuvwxyz"\n    out = ""\n    neg = n < 0\n    n = abs(n)\n    while n > 0:\n        out = digits[n % b] + out\n        n //= b\n    return ("-" if neg else "") + out';
const LCOMMAS=String.raw`local function __commas(n)
  local s = tostring(n)
  local i, f = s:match("^(-?%d+)(%.?%d*)$")
  if not i then return s end
  i = i:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^(-?),", "%1")
  return i .. f
end`;
const LLINES=String.raw`local function __lines(p)
  local out = {}
  for l in io.lines(p) do out[#out + 1] = (l:gsub("\r$", "")) end
  return out
end`;
/* Math */
D('sign','math','expr',['sign of',{s:'x',d:'-5'}],{js:'Math.sign($x)',py:'((($x) > 0) - (($x) < 0))',lua:'((($x) > 0 and 1) or (($x) < 0 and -1) or 0)'});
D('lerp','math','expr',['blend',{s:'a',d:'0'},'to',{s:'b',d:'100'},'by',{s:'t',d:'0.5'}],{js:'(($a) + (($b) - ($a)) * ($t))',py:'(($a) + (($b) - ($a)) * ($t))',lua:'(($a) + (($b) - ($a)) * ($t))'});
D('maprange','math','expr',['map',{s:'x',d:'5'},'from',{s:'a',d:'0'},'-',{s:'b',d:'10'},'to',{s:'c',d:'0'},'-',{s:'d',d:'100'}],{js:'(($c) + (($x) - ($a)) * (($d) - ($c)) / (($b) - ($a)))',py:'(($c) + (($x) - ($a)) * (($d) - ($c)) / (($b) - ($a)))',lua:'(($c) + (($x) - ($a)) * (($d) - ($c)) / (($b) - ($a)))'});
D('percent','math','expr',[{s:'p',d:'15'},'% of',{s:'x',d:'200'}],{js:'(($p) / 100 * ($x))',py:'(($p) / 100 * ($x))',lua:'(($p) / 100 * ($x))'});
D('roundn','math','expr',['round',{s:'x',d:'3.14159'},'to',{s:'n',d:'2'},'decimals (number)'],{js:'Number(Number($x).toFixed($n))',py:'round($x, $n)',lua:'tonumber(string.format("%." .. $n .. "f", $x))'});
D('isprime','math','expr',[{s:'x',d:'17'},'is prime'],{js:'__isprime($x)',py:'__isprime($x)',lua:'__isprime($x)'},{helper:{js:JPRIME,py:PPRIME,lua:LPRIME}});
D('factorial','math','expr',['factorial of',{s:'x',d:'5'}],{js:'__factorial($x)',py:'math.factorial($x)',lua:'__factorial($x)'},{helper:{js:JFACT,lua:LFACT},imp:{py:'import math'}});
D('gcd','math','expr',['biggest common divisor of',{s:'a',d:'12'},'and',{s:'b',d:'18'}],{js:'__gcd($a, $b)',py:'math.gcd($a, $b)',lua:'__gcd($a, $b)'},{helper:{js:JGCD,lua:LGCD},imp:{py:'import math'}});
D('tobase','math','expr',['write',{s:'x',d:'255'},'in base',{s:'b',d:'2'},'as text'],{js:'Math.floor($x).toString($b)',py:'__tobase($x, $b)',lua:'__tobase($x, $b)'},{helper:{py:PBASE,lua:LBASE}});
D('frombase','math','expr',['number from text',{s:'x',d:'"ff"'},'in base',{s:'b',d:'16'}],{js:'parseInt($x, $b)',py:'int(str($x), $b)',lua:'tonumber($x, $b)'});
D('coin','math','expr',['coin flip (true or false)'],{js:'(Math.random() < 0.5)',py:'(random.random() < 0.5)',lua:'(math.random() < 0.5)'},{imp:{py:'import random'}});
/* Text */
D('padleft','text','expr',['pad',{s:'x',d:'7'},'on the left to width',{s:'n',d:'3'},'with',{s:'c',d:'"0"'}],{js:'String($x).padStart($n, $c)',py:'str($x).rjust($n, $c)',lua:'(string.rep($c, $n - #tostring($x)) .. tostring($x))'});
D('padright','text','expr',['pad',{s:'x',d:'"Hi"'},'on the right to width',{s:'n',d:'6'},'with',{s:'c',d:'"."'}],{js:'String($x).padEnd($n, $c)',py:'str($x).ljust($n, $c)',lua:'(tostring($x) .. string.rep($c, $n - #tostring($x)))'});
D('wordcount','text','expr',['number of words in',{s:'x',d:'"the quick fox"'}],{js:'String($x).trim().split(/\\s+/).filter(Boolean).length',py:'len(str($x).split())',lua:'select(2, string.gsub(tostring($x), "%S+", ""))'});
D('charat','text','expr',['letter',{s:'i',d:'0'},'of',{s:'x',d:'"hello"'}],{js:'String($x).charAt($i)',py:'str($x)[$i]',lua:'string.sub(tostring($x), ($i) + 1, ($i) + 1)'});
D('cnttext','text','expr',['how many times',{s:'y',d:'"l"'},'appears in',{s:'x',d:'"hello"'}],{js:'(String($x).split($y).length - 1)',py:'str($x).count($y)',lua:'select(2, string.gsub(tostring($x), (tostring($y):gsub("%p", "%%%0")), ""))'});
D('titlecase','text','expr',['title case',{s:'x',d:'"hello big world"'}],{js:'String($x).replace(/\\w\\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())',py:'str($x).title()',lua:'tostring((tostring($x):gsub("(%a)([%w_\']*)", function(a, b) return a:upper() .. b:lower() end)))'});
D('isempty','text','expr',[{s:'x',d:'items'},'is empty'],{js:'(($x).length === 0)',py:'(len($x) == 0)',lua:'(#($x) == 0)'});
D('commas','text','expr',['number',{s:'x',d:'1234567'},'with commas'],{js:'Number($x).toLocaleString("en-US")',py:'format($x, ",")',lua:'__commas($x)'},{helper:{lua:LCOMMAS}});
D('datepart','text','expr',['now:',{o:'part',opts:[['year','new Date().getFullYear()','__import__("datetime").datetime.now().year','tonumber(os.date("%Y"))'],['month','(new Date().getMonth() + 1)','__import__("datetime").datetime.now().month','tonumber(os.date("%m"))'],['day','new Date().getDate()','__import__("datetime").datetime.now().day','tonumber(os.date("%d"))'],['hour','new Date().getHours()','__import__("datetime").datetime.now().hour','tonumber(os.date("%H"))'],['minute','new Date().getMinutes()','__import__("datetime").datetime.now().minute','tonumber(os.date("%M"))'],['second','new Date().getSeconds()','__import__("datetime").datetime.now().second','tonumber(os.date("%S"))'],['weekday name','["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()]','__import__("datetime").datetime.now().strftime("%A")','os.date("%A")']]}],{js:'$part',py:'$part',lua:'$part'});
/* Lists and dictionaries */
D('sortdesc','list','stmt',['sort list',nm('items'),'biggest first'],{js:'$name.sort((a, b) => (a < b) - (a > b));',py:'$name.sort(reverse=True)',lua:'table.sort($name, function(a, b) return a > b end)'});
D('sortedcopy','list','expr',['sorted copy of',{s:'x',d:'items'}],{js:'[...$x].sort((a, b) => (a > b) - (a < b))',py:'sorted($x)',lua:'__sorted($x)'},LH(LSORTED));
D('copylist','list','expr',['copy of list',{s:'x',d:'items'}],{js:'[...$x]',py:'list($x)',lua:'__slice($x, 0, #($x))'},LH(LSLICE));
D('concatl','list','expr',['list',{s:'a',d:'items'},'followed by',{s:'b',d:'more'}],{js:'$a.concat($b)',py:'(list($a) + list($b))',lua:'__concat($a, $b)'},LH(LCONCAT));
D('countof','list','expr',['how many',{s:'v',d:'3'},'in list',{s:'x',d:'items'}],{js:'$x.filter((v) => v === $v).length',py:'$x.count($v)',lua:'__count($x, $v)'},LH(LCOUNT));
D('listfill','list','expr',['list of',{s:'n',d:'5'},'copies of',{s:'v',d:'0'}],{js:'Array($n).fill($v)',py:'([$v] * $n)',lua:'__fill($n, $v)'},LH(LFILL));
D('lastitem','list','expr',['last item of',{s:'x',d:'items'}],{js:'$x[$x.length - 1]',py:'$x[-1]',lua:'$x[#$x]'});
D('mkgrid','list','stmt',['make grid',nm('grid'),{s:'r',d:'3'},'rows by',{s:'c',d:'3'},'columns of',{s:'v',d:'0'}],{js:'var $name = Array.from({ length: $r }, () => Array($c).fill($v));',py:'$name = [[$v for _ in range($c)] for _ in range($r)]',lua:'$name = __grid($r, $c, $v)'},LH(LGRID));
D('gridget','list','expr',['cell row',{s:'r',d:'0'},'column',{s:'c',d:'0'},'of',nm('grid')],{js:'$name[$r][$c]',py:'$name[$r][$c]',lua:'$name[($r) + 1][($c) + 1]'});
D('gridset','list','stmt',['set cell row',{s:'r',d:'0'},'column',{s:'c',d:'0'},'of',nm('grid'),'to',{s:'v',d:'1'}],{js:'$name[$r][$c] = $v;',py:'$name[$r][$c] = $v',lua:'$name[($r) + 1][($c) + 1] = $v'});
D('dvalues','list','expr',['values of',nm('data')],{js:'Object.values($name)',py:'list($name.values())',lua:'__values($name)'},LH(LVALUES));
D('dsizev','list','expr',['number of keys in',nm('data')],{js:'Object.keys($name).length',py:'len($name)',lua:'#__keys($name)'},LH(LKEYS));
D('dgetor','list','expr',['value of key',{s:'k',d:'"name"'},'in',nm('data'),'or',{s:'d',d:'"?"'},'if missing'],{js:'(($k) in $name ? $name[$k] : $d)',py:'$name.get($k, $d)',lua:'(function() local v = $name[$k]; if v == nil then return $d end; return v end)()'});
D('swapv','var','stmt',['swap',{f:'a',d:'a',ident:true},'and',{f:'b',d:'b',ident:true}],{js:'[$a, $b] = [$b, $a];',py:'$a, $b = $b, $a',lua:'$a, $b = $b, $a'});
/* Logic and errors */
D('assert','logic','stmt',['make sure',{s:'c',d:'score >= 0'},'otherwise stop with',{s:'m',d:'"score is negative"'}],{js:'if (!($c)) throw new Error($m);',py:'assert $c, $m',lua:'assert($c, $m)'});
D('throw','logic','stmt',['raise an error',{s:'m',d:'"Something went wrong"'}],{js:'throw new Error($m);',py:'raise Exception($m)',lua:'error($m)'});
D('errmsg','logic','expr',['error message'],{js:'err.message',py:'str(err)',lua:'tostring(err)'});
/* Files */
D('readlines','io','expr',['lines of file',{s:'p',d:'"notes.txt"'}],{js:'require("fs").readFileSync($p, "utf8").split(/\\r?\\n/)',py:'open($p, encoding="utf-8").read().splitlines()',lua:'__lines($p)'},{lanes:['main'],helper:{lua:LLINES}});
D('delfile','io','stmt',['delete file',{s:'p',d:'"notes.txt"'}],{js:'require("fs").unlinkSync($p);',py:'__import__("os").remove($p)',lua:'os.remove($p)'},ML);
/* Drawing */
D('dring','draw','stmt',['draw ring x',{s:'x',d:'240'},'y',{s:'y',d:'160'},'radius',{s:'r',d:'60'},'color',{s:'c',d:'"#7ab8ff"'},'thickness',{s:'w',d:'4'}],{js:'__draw("ring", $x, $y, $r, $c, $w);',py:'__draw("ring", $x, $y, $r, $c, $w)',lua:'__draw("ring", $x, $y, $r, $c, $w)'},DH);
D('doval','draw','stmt',['draw oval x',{s:'x',d:'240'},'y',{s:'y',d:'160'},'width',{s:'rx',d:'80'},'height',{s:'ry',d:'40'},'color',{s:'c',d:'"#9ad06a"'}],{js:'__draw("oval", $x, $y, $rx, $ry, $c);',py:'__draw("oval", $x, $y, $rx, $ry, $c)',lua:'__draw("oval", $x, $y, $rx, $ry, $c)'},DH);
D('dtri','draw','stmt',['draw triangle',{s:'x1',d:'240'},{s:'y1',d:'60'},{s:'x2',d:'180'},{s:'y2',d:'180'},{s:'x3',d:'300'},{s:'y3',d:'180'},'color',{s:'c',d:'"#ffd166"'}],{js:'__draw("tri", $x1, $y1, $x2, $y2, $x3, $y3, $c);',py:'__draw("tri", $x1, $y1, $x2, $y2, $x3, $y3, $c)',lua:'__draw("tri", $x1, $y1, $x2, $y2, $x3, $y3, $c)'},DH);
D('dorect','draw','stmt',['draw rectangle outline x',{s:'x',d:'40'},'y',{s:'y',d:'40'},'size',{s:'w',d:'120'},'by',{s:'h',d:'80'},'color',{s:'c',d:'"#ff7a45"'},'thickness',{s:'t',d:'3'}],{js:'__draw("orect", $x, $y, $w, $h, $c, $t);',py:'__draw("orect", $x, $y, $w, $h, $c, $t)',lua:'__draw("orect", $x, $y, $w, $h, $c, $t)'},DH);
D('dfont','draw','stmt',['text size',{s:'n',d:'28'}],{js:'__draw("font", $n);',py:'__draw("font", $n)',lua:'__draw("font", $n)'},DH);
/* Page */
D('numfield','page','stmt',['number box',{f:'ph',d:'0',attr:true},'#',idf('number')],{w:'<input type="number" id="$id" placeholder="$ph">'},{lanes:HL});
D('datefield','page','stmt',['date picker','#',idf('date')],{w:'<input type="date" id="$id">'},{lanes:HL});
D('colorpick','page','stmt',['color picker','#',idf('color')],{w:'<input type="color" id="$id" value="#ff7a45">'},{lanes:HL});
D('selectbox','page','stmt',['dropdown',{f:'a',d:'One',html:true},{f:'b',d:'Two',html:true},{f:'c',d:'Three',html:true},'#',idf('choice')],{w:'<select id="$id"><option>$a</option><option>$b</option><option>$c</option></select>'},{lanes:HL});
D('radio','page','stmt',['radio button',{f:'text',d:'Option',html:true},'group',{f:'grp',d:'group1',attr:true},'#',idf('radio')],{w:'<label><input type="radio" name="$grp" id="$id"> $text</label>'},{lanes:HL});
D('progress','page','stmt',['progress bar',{f:'v',d:'30'},'of 100','#',idf('bar')],{w:'<progress id="$id" value="$v" max="100"></progress>'},{lanes:HL});
D('audio','page','stmt',['audio player',{f:'src',d:'sound.mp3',attr:true},'#',idf('audio')],{w:'<audio id="$id" src="$src" controls></audio>'},{lanes:HL});
D('video','page','stmt',['video player',{f:'src',d:'clip.mp4',attr:true},'#',idf('video')],{w:'<video id="$id" src="$src" controls style="max-width:100%"></video>'},{lanes:HL});
/* Script */
D('classmode','script','stmt',[{o:'mode',opts:[['add','add'],['remove','remove'],['toggle','toggle']]},'class',{f:'cls',d:'active',ident:true},'on',IDS],{w:"document.getElementById('$id').classList.$mode('$cls');"},{lanes:JL});
D('setattr','script','stmt',['set attribute',{f:'a',d:'src'},'of',IDS,'to',{s:'v',d:'"photo.jpg"'}],{w:"document.getElementById('$id').setAttribute('$a', $v);"},{lanes:JL});
D('focusel','script','stmt',['focus on',IDS],{w:"document.getElementById('$id').focus();"},{lanes:JL});
D('removeel','script','stmt',['remove',IDS,'from the page'],{w:"document.getElementById('$id').remove();"},{lanes:JL});
D('scrollel','script','stmt',['scroll to',IDS],{w:"document.getElementById('$id').scrollIntoView({ behavior: 'smooth' });"},{lanes:JL});
D('playel','script','stmt',['play',IDS],{w:"document.getElementById('$id').play();"},{lanes:JL});
D('settitle','script','stmt',['set page title to',{s:'v',d:'"My page"'}],{w:'document.title = $v;'},{lanes:JL});
D('speak','script','stmt',['say out loud',{s:'v',d:'"Hello!"'}],{w:'speechSynthesis.speak(new SpeechSynthesisUtterance(String($v)));'},{lanes:JL});
D('copytext','script','stmt',['copy',{s:'v',d:'"Hello"'},'to clipboard'],{w:'navigator.clipboard.writeText(String($v));'},{lanes:JL});
D('getchecked','script','expr',['is',IDS,'checked'],{w:"document.getElementById('$id').checked"},{lanes:JL});
D('confirmq','script','expr',['ask yes or no',{s:'v',d:'"Are you sure?"'}],{w:'confirm($v)'},{lanes:JL});
D('promptq','script','expr',['ask for text',{s:'v',d:'"Your name?"'}],{w:'prompt($v)'},{lanes:JL});
D('onenter','script','c',['when Enter is pressed in',INP],{w:"document.getElementById('$id').addEventListener('keydown', (e) => {\n  if (e.key === 'Enter') {\n  $body\n  }\n});"},{lanes:JL});
D('onhover','script','c',['when mouse is over',IDS],{w:"document.getElementById('$id').addEventListener('mouseenter', () => {\n$body\n});"},{lanes:JL});
D('fetchjson','script','c',['get data from',{s:'url',d:'"https://api.github.com/zen"'},'then use it as',{f:'data',d:'data',ident:true}],{w:'fetch($url).then((r) => r.text()).then((txt) => {\n  let $data = txt;\n  try { $data = JSON.parse(txt); } catch (e) {}\n$body\n}).catch((e) => console.log("Could not load: " + e.message));'},{lanes:JL});
/* ---- Round 8 */
const LMAP=String.raw`local function __map(t, op, y)
  local out = {}
  for i, v in ipairs(t) do
    if op == "+" then out[i] = v + y elseif op == "-" then out[i] = v - y
    elseif op == "*" then out[i] = v * y else out[i] = v / y end
  end
  return out
end`;
const LFILTER=String.raw`local function __filter(t, op, y)
  local out = {}
  for _, v in ipairs(t) do
    local keep
    if op == ">" then keep = v > y elseif op == "<" then keep = v < y
    elseif op == ">=" then keep = v >= y elseif op == "<=" then keep = v <= y
    elseif op == "==" then keep = v == y else keep = v ~= y end
    if keep then out[#out + 1] = v end
  end
  return out
end`;
const LPROD=String.raw`local function __product(t)
  local p = 1
  for _, v in ipairs(t) do p = p * v end
  return p
end`;
D('mapitems','list','expr',['each item of',{s:'x',d:'items'},{o:'op',opts:[['+','+'],['−','-'],['×','*'],['÷','/']]},{s:'y',d:'2'}],{js:'$x.map((v) => v $op ($y))',py:'[v $op ($y) for v in $x]',lua:'__map($x, "$op", $y)'},LH(LMAP));
D('filteritems','list','expr',['items of',{s:'x',d:'items'},'that are',{o:'op',opts:[['>','>'],['<','<'],['≥','>='],['≤','<='],['=','===','==','=='],['≠','!==','!=','~=']]},{s:'y',d:'2'}],{js:'$x.filter((v) => v $op ($y))',py:'[v for v in $x if v $op ($y)]',lua:'__filter($x, "$op", $y)'},LH(LFILTER));
D('listprod','list','expr',['product of',{s:'x',d:'items'}],{js:'$x.reduce((a, b) => a * b, 1)',py:'math.prod($x)',lua:'__product($x)'},{helper:{lua:LPROD},imp:{py:'import math'}});
D('popfirst','list','expr',['take first item off list',nm('items')],{js:'$name.shift()',py:'$name.pop(0)',lua:'table.remove($name, 1)'});
D('popfirsts','list','stmt',['remove first item of list',nm('items')],{js:'$name.shift();',py:'$name.pop(0)',lua:'table.remove($name, 1)'});
D('asknum','out','expr',['ask for a number',{s:'p',d:'"Pick a number: "'}],{js:'Number(__ask($p))',py:'__num(input($p))',lua:'tonumber(__ask($p))'},{helper:{js:ASKJS,lua:ASKLUA,py:NUMPY}});
D('textlines','text','expr',['lines of text',{s:'x',d:'text'}],{js:'String($x).split(/\\r?\\n/)',py:'str($x).splitlines()',lua:'__split(tostring($x), "\\n")'},{helper:{lua:SPLITLUA}});
D('letters','text','expr',['letters of',{s:'x',d:'"hello"'},'as a list'],{js:'String($x).split("")',py:'list(str($x))',lua:'__split(tostring($x), "")'},{helper:{lua:SPLITLUA}});
D('fillin','text','expr',['in',{s:'t',d:'"Hello {}!"'},'put',{s:'a',d:'"Ada"'},'where {} is'],{js:'String($t).split("{}").join($a)',py:'str($t).replace("{}", str($a))',lua:'__replace(tostring($t), "{}", tostring($a))'},{helper:{lua:REPLUA}});
/* friendly error hints */
function friendlyHint(lang,text){
  const t=String(text||'');let m;
  const q=(s)=>"'"+s+"'";
  if(lang==='py'){
    if((m=t.match(/NameError: name '([^']+)' is not defined/)))return q(m[1])+' has no value yet. Use a "set '+m[1]+' to" block above this one.';
    if((m=t.match(/ModuleNotFoundError: No module named '([^'.]+)/)))return 'The library '+q(m[1])+' is not installed. Open Libraries, type its name and press Install.';
    if(/ZeroDivisionError/.test(t))return 'Something was divided by zero.';
    if(/IndexError/.test(t))return 'That list position does not exist. Positions start at 0 and the last one is length minus 1.';
    if((m=t.match(/KeyError: (.+)/)))return 'The dictionary has no key '+m[1].trim()+'. Check it with "has key" first.';
    if(/can only concatenate|unsupported operand|must be str|not supported between/.test(t))return 'Text and numbers were mixed. Use "text from" or "number from" to convert.';
    if(/invalid literal|could not convert string/.test(t))return 'That text is not a number.';
    if(/FileNotFoundError/.test(t))return 'The file was not found. Programs run in Documents/Nexo Blocks.';
    if(/RecursionError/.test(t))return 'A function keeps calling itself forever.';
  }else if(lang==='rb'){
    if((m=t.match(/undefined local variable or method '([^']+)'/)))return q(m[1])+' has no value yet. Use a "set '+m[1]+' to" block above this one.';
    if((m=t.match(/cannot load such file -- (\S+)/)))return 'The library '+q(m[1])+' is not installed (try "gem install '+m[1]+'" in a terminal).';
    if(/divided by 0/.test(t))return 'Something was divided by zero.';
    if(/undefined method '[^']+' for nil/.test(t))return 'Something is empty (nil) where a list, dictionary or text was needed.';
    if(/No such file/.test(t))return 'The file was not found. Programs run in Documents/Nexo Blocks.';
    if(/String can't be coerced|can't be coerced|no implicit conversion/.test(t))return 'Text and numbers were mixed. Use "text from" or "number from" to convert.';
  }else if(lang==='php'){
    if((m=t.match(/Undefined variable \$(\w+)/)))return q(m[1])+' has no value yet. Use a "set '+m[1]+' to" block above this one.';
    if((m=t.match(/Call to undefined function (\w+)/)))return 'The function '+q(m[1])+' does not exist. Check its spelling or define it first.';
    if(/Division by zero|DivisionByZeroError/.test(t))return 'Something was divided by zero.';
    if(/Failed to open stream|No such file/.test(t))return 'The file was not found. Programs run in Documents/Nexo Blocks.';
    if(/Unsupported operand types|must be of type/.test(t))return 'Text and numbers were mixed. Use "text from" or "number from" to convert.';
  }else if(lang==='lua'){
    if((m=t.match(/\((?:global|local|field) '([^']+)'\)/))&&/nil value/.test(t))return q(m[1])+' has no value (nil). Give it a value with a "set" block first, and check the spelling.';
    if(/attempt to perform arithmetic/.test(t))return 'A calculation used something that is not a number.';
    if(/attempt to concatenate/.test(t))return 'Joining text failed because a value is empty (nil).';
    if(/attempt to compare/.test(t))return 'Two values of different kinds were compared (for example text and a number).';
    if(/attempt to index a nil value/.test(t))return 'A list or dictionary is empty (nil) where it was needed.';
    if((m=t.match(/module '([^']+)' not found/)))return 'The library '+q(m[1])+' was not found.';
  }else{
    if((m=t.match(/ReferenceError: (\S+) is not defined/)))return q(m[1])+' has no value yet. Use a "set '+m[1]+' to" block above this one.';
    if((m=t.match(/Cannot find module '([^']+)'/)))return 'The library '+q(m[1])+' is not installed. Open Libraries, type its name and press Install.';
    if(/Cannot read properties of (undefined|null)/.test(t))return 'Something is empty (undefined) where a list, dictionary or object was needed.';
    if(/is not a function/.test(t))return 'You called something that is not a function. Check the name.';
    if(/Maximum call stack/.test(t))return 'A function keeps calling itself forever.';
    if(/ENOENT/.test(t))return 'The file was not found. Programs run in Documents/Nexo Blocks.';
  }
  return '';
}
/* ---- Round 9: Ruby and PHP */
function X(id,rb,php,ex){
  const d=DEFS[id];if(!d)throw new Error('X: '+id);
  if(rb!=null)d.gen.rb=rb;if(php!=null)d.gen.php=php;
  if(ex)['imp','helper'].forEach(k=>{if(ex[k])d[k]=Object.assign({},d[k]||{},ex[k]);});
}
function optx(id,field,map){
  const p=DEFS[id].parts.find(x=>x&&x.o===field);
  p.opts=p.opts.map(t=>{if(!Array.isArray(t)||!map[t[0]])return t;const b=t.length===2?[t[0],t[1],t[1],t[1]]:t.slice(0,4);return b.concat(map[t[0]]);});
}
const RSHOW='def __show(x)\n  x.is_a?(Array) || x.is_a?(Hash) ? x.inspect : x.to_s\nend';
const PSHOW='function __show($x) {\n  if (is_bool($x)) return $x ? "true" : "false";\n  if (is_null($x)) return "null";\n  if (is_array($x)) return json_encode($x);\n  return (string)$x;\n}';
const RASK='def __ask(p)\n  print p\n  (gets || "").chomp\nend';
const PASK='function __ask($p) {\n  echo $p;\n  $l = fgets(STDIN);\n  return $l === false ? "" : rtrim($l, "\\r\\n");\n}';
const RNUM='def __num(x)\n  v = Float(x)\n  v == v.to_i ? v.to_i : v\nend';
const PNUM='function __num($x) {\n  return $x + 0;\n}';
const RMATH='def __abs(x)\n  x.abs\nend\n\ndef __floor(x)\n  x.floor\nend\n\ndef __ceil(x)\n  x.ceil\nend';
const RDRAW='def __draw(*a)\n  puts "@@nx " + a.join(" ")\nend';
const PDRAW='function __draw(...$a) {\n  echo "@@nx " . implode(" ", $a) . "\\n";\n}';
const SH={helper:{rb:RSHOW,php:PSHOW}};
/* output, variables, logic, loops */
X('print','print(__show($val), "\\n")','echo __show($val), "\\n";',SH);
X('ask','__ask($p)','__ask($p)',{helper:{rb:RASK,php:PASK}});
X('comment','# $text','// $text');
X('setvar','$name = $val','$$name = $val;');
X('changevar','$name += $val','$$name += $val;');
X('getvar','$name','$$name');
X('if','if $cond\n$body\nend','if ($cond) {\n$body\n}');
X('ifelse','if $cond\n$body\nelse\n$else\nend','if ($cond) {\n$body\n} else {\n$else\n}');
X('cmp','($a $op $b)','($a $op $b)');X('logicop','($a $op $b)','($a $op $b)');
X('not','(!($a))','(!($a))');X('bool','$v','$v');
optx('bool','v',{true:['true','true'],false:['false','false']});
optx('cmp','op',{'=':['==','==='],'≠':['!=','!==']});
optx('logicop','op',{and:['&&','&&'],or:['||','||']});
X('try','begin\n$body\nrescue => err\n$else\nend','try {\n$body\n} catch (Throwable $err) {\n$else\n}');
X('errmsg','err.message','$err->getMessage()');
X('repeat','(0...$n).each do |$i|\n$body\nend','for ($$i = 0; $$i < $n; $$i++) {\n$body\n}');
X('while','while $cond\n$body\nend','while ($cond) {\n$body\n}');
X('foreach','($list).each do |$item|\n$body\nend','foreach ($list as $$item) {\n$body\n}');
X('forrange','($a..$b).each do |$i|\n$body\nend','for ($$i = $a; $$i <= $b; $$i++) {\n$body\n}');
X('break','break','break;');
X('forever','loop do\n$body\nend','while (true) {\n$body\n}');
X('repuntil','loop do\n$body\n  break if $cond\nend','do {\n$body\n} while (!($cond));');
X('foreachi','($list).each_with_index do |$item, $i|\n$body\nend','foreach ($list as $$i => $$item) {\n$body\n}');
X('wait','sleep($n)','usleep((int)(($n) * 1000000));');
X('printn','print __show($val)','echo __show($val);',SH);
X('newline','"\\n"','"\\n"');
X('exitp','exit','exit(0);');
X('assert','raise($m) unless $c','if (!($c)) throw new Exception($m);');
X('throw','raise($m)','throw new Exception($m);');
X('ternary','(($c) ? ($a) : ($b))','(($c) ? ($a) : ($b))');
X('between','(($x) >= ($a) && ($x) <= ($b))','(($x) >= ($a) && ($x) <= ($b))');
X('nothing','nil','null');
X('typeof','($x.is_a?(Array) ? "list" : $x.class.name.downcase)','(is_array($x) ? "list" : gettype($x))');
X('swapv','$a, $b = $b, $a','[$$a, $$b] = [$$b, $$a];');
/* math */
X('arith','($a $op $b)','($a $op $b)');
optx('arith','op',{'÷':['.to_f /','/'],'power':['**','**']});
X('random','rand($a..$b)','random_int($a, $b)');
X('mathfn','$fn($x)','$fn($x)',{helper:{rb:RMATH}});
optx('mathfn','fn',{sqrt:['Math.sqrt','sqrt'],abs:['__abs','abs'],floor:['__floor','floor'],ceil:['__ceil','ceil'],sin:['Math.sin','sin'],cos:['Math.cos','cos'],tan:['Math.tan','tan'],log:['Math.log','log']});
X('round','(($x) + 0.5).floor','floor(($x) + 0.5)');
X('minmax','[$a, $b].$fn','$fn($a, $b)');
optx('minmax','fn',{'smaller of':['min','min'],'larger of':['max','max']});
X('pi','Math::PI','M_PI');
X('idiv','(($a).to_f / ($b)).floor','(int)floor(($a) / ($b))');
X('randcolor','("hsl(%d,70%%,55%%)" % rand(0..359))','sprintf("hsl(%d,70%%,55%%)", random_int(0, 359))');
X('tonum','__num($x)','__num($x)',{helper:{rb:RNUM,php:PNUM}});
X('power','(($a) ** ($b))','(($a) ** ($b))');X('modulo','(($a) % ($b))','(($a) % ($b))');
X('randfloat','rand','(mt_rand() / mt_getrandmax())');
X('clamp','[[$x, $a].max, $b].min','min(max($x, $a), $b)');
X('isEven','(($x) % 2 == 0)','(($x) % 2 == 0)');
X('dist','Math.hypot(($x2) - ($x1), ($y2) - ($y1))','hypot(($x2) - ($x1), ($y2) - ($y1))');
X('atan2','(Math.atan2($y, $x) * 180 / Math::PI)','(atan2($y, $x) * 180 / M_PI)');
X('randpick','($x).sample','(($x)[array_rand($x)])');
X('timestamp','Time.now.to_f','microtime(true)');
X('sign','(($x) <=> 0)','(($x) <=> 0)');
X('lerp','(($a) + (($b) - ($a)) * ($t))','(($a) + (($b) - ($a)) * ($t))');
X('maprange','(($c) + (($x) - ($a)) * (($d) - ($c)).to_f / (($b) - ($a)))','(($c) + (($x) - ($a)) * (($d) - ($c)) / (($b) - ($a)))');
X('percent','(($p) / 100.0 * ($x))','(($p) / 100 * ($x))');
X('roundn','($x).round($n)','round($x, $n)');
X('isprime','__isprime($x)','__isprime($x)',{helper:{rb:'def __isprime(n)\n  return false if n < 2 || n % 1 != 0\n  (2..Integer.sqrt(n.to_i)).none? { |i| n % i == 0 }\nend',php:'function __isprime($n) {\n  if ($n < 2 || $n != floor($n)) return false;\n  for ($i = 2; $i * $i <= $n; $i++) if ($n % $i == 0) return false;\n  return true;\n}'}});
X('factorial','(1..($x)).reduce(1, :*)','__factorial($x)',{helper:{php:'function __factorial($n) {\n  $r = 1;\n  for ($i = 2; $i <= $n; $i++) $r *= $i;\n  return $r;\n}'}});
X('gcd','($a).gcd($b)','__gcd($a, $b)',{helper:{php:'function __gcd($a, $b) {\n  while ($b != 0) { $t = $b; $b = $a % $b; $a = $t; }\n  return abs($a);\n}'}});
X('tobase','($x).to_i.to_s($b)','base_convert((string)(int)($x), 10, $b)');
X('frombase','__show($x).to_i($b)','intval(__show($x), $b)',SH);
X('coin','(rand < 0.5)','(mt_rand() / mt_getrandmax() < 0.5)');
/* text */
X('join','(__show($a) + __show($b))','(__show($a) . __show($b))',SH);
X('upper','__show($x).upcase','strtoupper(__show($x))',SH);
X('lower','__show($x).downcase','strtolower(__show($x))',SH);
X('totext','__show($x)','__show($x)',SH);
X('split','__show($x).split(__show($sep), -1)','explode(__show($sep), __show($x))',SH);
X('substr','__show($x)[$a...$b]','substr(__show($x), $a, ($b) - ($a))',SH);
X('trim','__show($x).strip','trim(__show($x))',SH);
X('now','Time.now.strftime("%H:%M:%S")','date("H:i:s")');
X('replace','__show($x).gsub(__show($a), __show($b))','str_replace(__show($a), __show($b), __show($x))',SH);
X('contains','__show($x).include?(__show($y))','(strpos(__show($x), __show($y)) !== false)',SH);
X('decimals','format("%.*f", $n, $x)','number_format((float)($x), (int)($n), ".", "")');
X('startswith','__show($x).start_with?(__show($y))','str_starts_with(__show($x), __show($y))',SH);
X('endswith','__show($x).end_with?(__show($y))','str_ends_with(__show($x), __show($y))',SH);
X('reptext','(__show($x) * ($n))','str_repeat(__show($x), $n)',SH);
X('revtext','__show($x).reverse','strrev(__show($x))',SH);
X('capital','__show($x).sub(/\\A./) { |c| c.upcase }','ucfirst(__show($x))',SH);
X('findtext','((($x).to_s.index(($y).to_s)) || -1)','__find($x, $y)',{helper:{php:'function __find($x, $y) {\n  $p = strpos((string)$x, (string)$y);\n  return $p === false ? -1 : $p;\n}'}});
X('charcode','__show($x).ord','ord(__show($x))',SH);
X('fromcode','[$x].pack("U")','chr($x)');
X('isnum','(!!(Float(__show($x)) rescue false))','is_numeric($x)',SH);
X('today','Time.now.strftime("%Y-%m-%d")','date("Y-m-d")');
X('padleft','__show($x).rjust($n, __show($c))','str_pad(__show($x), $n, __show($c), STR_PAD_LEFT)',SH);
X('padright','__show($x).ljust($n, __show($c))','str_pad(__show($x), $n, __show($c), STR_PAD_RIGHT)',SH);
X('wordcount','__show($x).split.length','count(preg_split("/\\\\s+/", trim(__show($x)), -1, PREG_SPLIT_NO_EMPTY))',SH);
X('charat','__show($x)[$i]','substr(__show($x), $i, 1)',SH);
X('cnttext','__show($x).scan(__show($y)).length','substr_count(__show($x), __show($y))',SH);
X('titlecase','__show($x).split(" ").map(&:capitalize).join(" ")','ucwords(strtolower(__show($x)))',SH);
X('isempty','($x).empty?','(is_array($x) ? count($x) === 0 : strlen($x) === 0)');
X('commas','__commas($x)','__commas($x)',{helper:{rb:'def __commas(n)\n  s = n.to_s\n  neg = s.start_with?("-") ? "-" : ""\n  i, f = s.sub("-", "").split(".")\n  neg + i.reverse.scan(/\\d{1,3}/).join(",").reverse + (f ? "." + f : "")\nend',php:'function __commas($x) {\n  $s = (string)$x;\n  $d = strpos($s, ".") === false ? 0 : strlen($s) - strpos($s, ".") - 1;\n  return number_format($x, $d, ".", ",");\n}'}});
X('datepart','$part','$part');
optx('datepart','part',{year:['Time.now.year','(int)date("Y")'],month:['Time.now.month','(int)date("n")'],day:['Time.now.day','(int)date("j")'],hour:['Time.now.hour','(int)date("G")'],minute:['Time.now.min','(int)date("i")'],second:['Time.now.sec','(int)date("s")'],'weekday name':['Time.now.strftime("%A")','date("l")']});
X('textlines','__show($x).lines.map(&:chomp)','preg_split("/\\\\r?\\\\n/", __show($x))',SH);
X('letters','__show($x).chars','str_split(__show($x))',SH);
X('fillin','__show($t).gsub("{}", __show($a))','str_replace("{}", __show($a), __show($t))',SH);
X('asknum','__asknum($p)','__asknum($p)',{helper:{rb:'def __asknum(p)\n  print p\n  v = Float((gets || "").chomp)\n  v == v.to_i ? v.to_i : v\nend',php:'function __asknum($p) {\n  echo $p;\n  $l = fgets(STDIN);\n  return ($l === false ? "" : rtrim($l, "\\r\\n")) + 0;\n}'}});
/* lists and dictionaries */
X('mklist','$name = [$items]','$$name = [$items];');
X('push','$name.push($val)','$$name[] = $val;');
X('item','$name[$i]','$$name[$i]');
X('len','($x).length','(is_array($x) ? count($x) : strlen($x))');
X('setitem','$name[$i] = $val','$$name[$i] = $val;');
X('delitem','$name.delete_at($i)','array_splice($$name, $i, 1);');
X('sort','$name.sort!','sort($$name);');
X('sortdesc','$name.sort!.reverse!','rsort($$name);');
X('listjoin','($x).map { |v| __show(v) }.join(__show($sep))','implode(__show($sep), array_map("__show", $x))',SH);
X('mkdict','$name = {}','$$name = [];');
X('dset','$name[$k] = $v','$$name[$k] = $v;');
X('dget','$name[$k]','($$name[$k] ?? null)');
X('dhas','$name.key?($k)','array_key_exists($k, $$name)');
X('ddel','$name.delete($k)','unset($$name[$k]);');
X('foreachkey','$name.keys.each do |$key|\n$body\nend','foreach (array_keys($$name) as $$key) {\n$body\n}');
X('dkeys','$name.keys','array_keys($$name)');
X('dvalues','$name.values','array_values($$name)');
X('dsizev','$name.length','count($$name)');
X('dgetor','$name.fetch($k, $d)','($$name[$k] ?? $d)');
X('listlit','[$items]','[$items]');
X('listsum','($x).sum','array_sum($x)');
X('listavg','(($x).sum.to_f / ($x).length)','(array_sum($x) / count($x))');
X('listmm','($x).$fn','$fn(...$x)');
X('listrev','$name.reverse!','$$name = array_reverse($$name);');
X('listhas','($x).include?($v)','in_array($v, $x)');
X('listidx','(($x).index($v) || -1)','__idx($x, $v)',{helper:{php:'function __idx($x, $v) {\n  $p = array_search($v, $x);\n  return $p === false ? -1 : $p;\n}'}});
X('listslice','($x)[$a...$b]','array_slice($x, $a, ($b) - ($a))');
X('shuffle','$name.shuffle!','shuffle($$name);');
X('insertat','$name.insert($i, $v)','array_splice($$name, $i, 0, [$v]);');
X('poplast','$name.pop','array_pop($$name);');
X('poplastv','$name.pop','array_pop($$name)');
X('popfirst','$name.shift','array_shift($$name)');
X('popfirsts','$name.shift','array_shift($$name);');
X('uniq','($x).uniq','array_values(array_unique($x))');
X('rangelist','(($a)..($b)).to_a','range($a, $b)');
X('sortedcopy','($x).sort','__sorted($x)',{helper:{php:'function __sorted($x) {\n  sort($x);\n  return $x;\n}'}});
X('copylist','($x).dup','(array)($x)');
X('concatl','(($a) + ($b))','array_merge($a, $b)');
X('countof','($x).count($v)','count(array_keys($x, $v))');
X('listfill','Array.new($n, $v)','array_fill(0, $n, $v)');
X('lastitem','($x).last','(($x)[count($x) - 1])');
X('mkgrid','$name = Array.new($r) { Array.new($c, $v) }','$$name = array_fill(0, $r, array_fill(0, $c, $v));');
X('gridget','$name[$r][$c]','$$name[$r][$c]');
X('gridset','$name[$r][$c] = $v','$$name[$r][$c] = $v;');
X('listprod','($x).reduce(1, :*)','array_product($x)');
X('mapitems','($x).map { |v| v $op ($y) }','array_map(fn($v) => $v $op ($y), $x)');
optx('mapitems','op',{'÷':['.to_f /','/']});
X('filteritems','($x).select { |v| v $op ($y) }','array_values(array_filter($x, fn($v) => $v $op ($y)))');
optx('filteritems','op',{'=':['==','==='],'≠':['!=','!==']});
/* functions */
X('def','def $name($params)\n$body\nend','function $name($params) {\n$body\n}');
X('ret','return $val','return $val;');
X('call','$name($args)','$name($args);');X('callv','$name($args)','$name($args)');
/* files and data */
X('readfile','File.read($p)','file_get_contents($p)');
X('writefile','File.write($p, __show($t))','file_put_contents($p, __show($t));',SH);
X('appendfile','File.write($p, __show($t), mode: "a")','file_put_contents($p, __show($t), FILE_APPEND);',SH);
X('fileexists','File.exist?($p)','file_exists($p)');
X('readlines','File.readlines($p, chomp: true)','file($p, FILE_IGNORE_NEW_LINES)');
X('delfile','File.delete($p)','unlink($p);');
X('tojson','JSON.generate($x)','json_encode($x)',{imp:{rb:'require "json"'}});
X('fromjson','JSON.parse($x)','json_decode($x, true)',{imp:{rb:'require "json"'}});
/* libraries */
X('uselib','begin\n  require "$mod"\nrescue LoadError\nend','@include_once "$mod";');
X('libcall','$lib.$fn($args)','$fn($args);');X('libcallx','$lib.$fn($args)','$fn($args)');
X('libval','$lib.$attr','$attr');X('libnew','$lib::$cls.new($args)','new $cls($args)');
X('methodcall','$name.$fn($args)','$$name->$fn($args);');
/* drawing */
['dclear','dbg','dsize','drect','dcircle','dline','dtext','dframe','dring','doval','dtri','dorect','dfont'].forEach(id=>{
  X(id,DEFS[id].gen.py,DEFS[id].gen.js,{helper:{rb:RDRAW,php:PDRAW}});
});
/* ---- Round 9: window (GUI) blocks, run in the Output panel for every language */
const UIID={o:'id',ids:'ui'};
const UIPY='def __ui(*a):\n    print("@@nx ui " + " ".join(str(v) for v in a), flush=True)\n\ndef __uiget(i):\n    __ui("get", i)\n    try:\n        return input()\n    except EOFError:\n        return ""\n\ndef __uiwait():\n    __ui("wait")\n    try:\n        return input()\n    except EOFError:\n        return ""';
const UIJS=ASKJS+'\n\nfunction __ui() {\n  console.log("@@nx ui " + Array.prototype.slice.call(arguments).join(" "));\n}\n\nfunction __uiget(i) {\n  __ui("get", i);\n  return __ask("");\n}\n\nfunction __uiwait() {\n  __ui("wait");\n  return __ask("");\n}';
const UILUA='local function __ui(...)\n  local t = {}\n  for i = 1, select("#", ...) do t[#t + 1] = tostring((select(i, ...))) end\n  print("@@nx ui " .. table.concat(t, " "))\nend\n\nlocal function __uiget(i)\n  __ui("get", i)\n  return ((io.read() or ""):gsub("\\r$", ""))\nend\n\nlocal function __uiwait()\n  __ui("wait")\n  return ((io.read() or ""):gsub("\\r$", ""))\nend';
const UIRB='def __ui(*a)\n  puts "@@nx ui " + a.join(" ")\nend\n\ndef __uiget(i)\n  __ui("get", i)\n  (gets || "").chomp\nend\n\ndef __uiwait()\n  __ui("wait")\n  (gets || "").chomp\nend';
const UIPHP='function __ui(...$a) {\n  echo "@@nx ui " . implode(" ", $a) . "\\n";\n}\n\nfunction __uiget($i) {\n  __ui("get", $i);\n  $l = fgets(STDIN);\n  return $l === false ? "" : rtrim($l, "\\r\\n");\n}\n\nfunction __uiwait() {\n  __ui("wait");\n  $l = fgets(STDIN);\n  return $l === false ? "" : rtrim($l, "\\r\\n");\n}';
const UX={lanes:['main'],helper:{js:UIJS,py:UIPY,lua:UILUA,rb:UIRB,php:UIPHP}};
function UIS(id,parts,call){D(id,'ui','stmt',parts,{js:'__ui('+call+');',py:'__ui('+call+')',lua:'__ui('+call+')',rb:'__ui('+call+')',php:'__ui('+call+');'},UX);}
const uid=(b)=>({f:'id',id:true,base:b});
UIS('uititle',['window title',{s:'t',d:'"My app"'}],'"title", $t');
UIS('uiheading',['big text',uid('title'),{s:'t',d:'"Hello!"'}],'"heading", "$id", $t');
UIS('uilabel',['text',uid('label'),{s:'t',d:'"Some text"'}],'"label", "$id", $t');
UIS('uibutton',['button',uid('btn'),{s:'t',d:'"Click me"'}],'"button", "$id", $t');
UIS('uiinput',['text box',uid('box'),'hint',{s:'t',d:'"Type here"'}],'"input", "$id", $t');
UIS('uicheck',['checkbox',uid('check'),{s:'t',d:'"Remember me"'}],'"check", "$id", $t');
UIS('uislider',['slider',uid('slide'),'from',{s:'a',d:'0'},'to',{s:'b',d:'100'}],'"slider", "$id", $a, $b');
UIS('uiselect',['dropdown',uid('pick'),'choices (comma separated)',{s:'t',d:'"One,Two,Three"'}],'"select", "$id", $t');
UIS('uiprogress',['progress bar',uid('bar'),'at',{s:'v',d:'30'},'percent'],'"progress", "$id", $v');
UIS('uiset',['set',UIID,'to',{s:'v',d:'"Hello"'}],'"set", "$id", $v');
UIS('uiclear',['clear the window'],'"clear"');
D('uiget','ui','expr',['value of',UIID],{js:'__uiget("$id")',py:'__uiget("$id")',lua:'__uiget("$id")',rb:'__uiget("$id")',php:'__uiget("$id")'},UX);
D('uichecked','ui','expr',[UIID,'is ticked'],{js:'(__uiget("$id") === "true")',py:'(__uiget("$id") == "true")',lua:'(__uiget("$id") == "true")',rb:'(__uiget("$id") == "true")',php:'(__uiget("$id") === "true")'},UX);
D('uiloop','ui','c',['while the window is open, handle events'],{js:'while (true) {\n  var event = __uiwait();\n  if (event === "") break;\n$body\n}',py:'while True:\n    event = __uiwait()\n    if event == "":\n        break\n$body',lua:'while true do\n  local event = __uiwait()\n  if event == "" then break end\n$body\nend',rb:'loop do\n  event = __uiwait()\n  break if event == ""\n$body\nend',php:'while (true) {\n  $event = __uiwait();\n  if ($event === "") break;\n$body\n}'},UX);
D('uiwhen','ui','c',['when',UIID,'is',{o:'kind',opts:[['clicked','click'],['changed','change']]}],{js:'if (event === "$kind $id") {\n$body\n}',py:'if event == "$kind $id":\n$body',lua:'if event == "$kind $id" then\n$body\nend',rb:'if event == "$kind $id"\n$body\nend',php:'if ($event === "$kind $id") {\n$body\n}'},UX);
UIS('uitextarea',['text area',uid('notes'),'hint',{s:'t',d:'"Write here"'}],'"textarea", "$id", $t');
UIS('uilist',['list box',uid('list')],'"list", "$id"');
UIS('uiadd',['add',{s:'v',d:'"New item"'},'to list',UIID],'"add", "$id", $v');
UIS('uilistclear',['empty list',UIID],'"clearlist", "$id"');
UIS('uiimage',['picture',uid('pic'),'from web address',{s:'t',d:'"https://example.com/photo.png"'}],'"image", "$id", $t');
UIS('uienable',[{o:'mode',opts:[['enable','enable'],['disable','disable']]},UIID],'"$mode", "$id"');
function exCounter(){return {main:[
  N('uititle',{},{t:'"Counter"'}),N('setvar',{name:'count'},{val:'0'}),
  N('uiheading',{id:'num1'},{t:'"0"'}),N('uibutton',{id:'plus1'},{t:'"+1"'}),N('uibutton',{id:'reset1'},{t:'"Reset"'}),
  N('uiloop',{},{},[
    N('uiwhen',{id:'plus1',kind:'click'},{},[N('changevar',{name:'count'},{val:'1'}),N('uiset',{id:'num1'},{v:N('getvar',{name:'count'})})]),
    N('uiwhen',{id:'reset1',kind:'click'},{},[N('setvar',{name:'count'},{val:'0'}),N('uiset',{id:'num1'},{v:N('getvar',{name:'count'})})])])]};}
function exTodoWin(){return {main:[
  N('uititle',{},{t:'"To-do"'}),N('uiinput',{id:'task1'},{t:'"New task"'}),N('uibutton',{id:'add1'},{t:'"Add"'}),N('uilist',{id:'tasks1'}),
  N('uiloop',{},{},[
    N('uiwhen',{id:'add1',kind:'click'},{},[N('uiadd',{id:'tasks1'},{v:N('uiget',{id:'task1'})}),N('uiset',{id:'task1'},{v:'""'})])])]};}
function exApp(){return {main:[
  N('uititle',{},{t:'"Greeter"'}),
  N('uiheading',{id:'title1'},{t:'"Say hello"'}),
  N('uiinput',{id:'name1'},{t:'"Your name"'}),
  N('uibutton',{id:'go1'},{t:'"Greet me"'}),
  N('uislider',{id:'vol1'},{a:'0',b:'10'}),
  N('uilabel',{id:'out1'},{t:'"..."'}),
  N('uiloop',{},{},[
    N('uiwhen',{id:'go1',kind:'click'},{},[N('uiset',{id:'out1'},{v:J('"Hello, "',N('uiget',{id:'name1'}),'"!"')})]),
    N('uiwhen',{id:'vol1',kind:'change'},{},[N('uiset',{id:'out1'},{v:J('"Volume: "',N('uiget',{id:'vol1'}))})])])]};}
/* ---- Round 10: lots more blocks, game input */
function D5(id,cat,shape,parts,g,x){return D(id,cat,shape,parts,{js:g[0],py:g[1],lua:g[2],rb:g[3],php:g[4]},x);}
const H5=(js,py,lua,rb,php)=>({helper:{js:js,py:py,lua:lua,rb:rb,php:php}});
const MEDIAN=H5('function __median(a) {\n  var s = a.slice().sort(function (p, q) { return p - q; });\n  var m = s.length >> 1;\n  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;\n}','def __median(a):\n    s = sorted(a)\n    m = len(s) // 2\n    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2','local function __median(a)\n  local s = {}\n  for i, v in ipairs(a) do s[i] = v end\n  table.sort(s)\n  local m = #s // 2\n  if #s % 2 == 1 then return s[m + 1] end\n  return (s[m] + s[m + 1]) / 2\nend','def __median(a)\n  s = a.sort\n  m = s.length / 2\n  s.length.odd? ? s[m] : (s[m - 1] + s[m]) / 2.0\nend','function __median($a) {\n  sort($a);\n  $m = intdiv(count($a), 2);\n  return count($a) % 2 ? $a[$m] : ($a[$m - 1] + $a[$m]) / 2;\n}');
const FIB=H5('function __fib(n) {\n  var a = 0, b = 1;\n  for (var i = 0; i < n; i++) { var t = a + b; a = b; b = t; }\n  return a;\n}','def __fib(n):\n    a, b = 0, 1\n    for _ in range(int(n)):\n        a, b = b, a + b\n    return a','local function __fib(n)\n  local a, b = 0, 1\n  for _ = 1, n do a, b = b, a + b end\n  return a\nend','def __fib(n)\n  a, b = 0, 1\n  n.times { a, b = b, a + b }\n  a\nend','function __fib($n) {\n  $a = 0; $b = 1;\n  for ($i = 0; $i < $n; $i++) { $t = $a + $b; $a = $b; $b = $t; }\n  return $a;\n}');
const LTALLY=String.raw`local function __tally(t)
  local d = {}
  for _, v in ipairs(t) do d[v] = (d[v] or 0) + 1 end
  return d
end`;
const LFLAT=String.raw`local function __flatten(t)
  local out = {}
  for _, s in ipairs(t) do
    for _, v in ipairs(s) do out[#out + 1] = v end
  end
  return out
end`;
const LSHUFD=String.raw`local function __shuffled(t)
  local out = {}
  for i, v in ipairs(t) do out[i] = v end
  for i = #out, 2, -1 do
    local j = math.random(i)
    out[i], out[j] = out[j], out[i]
  end
  return out
end`;
const ASKH=H5(ASKJS,null,ASKLUA,RASK,PASK);
/* math */
D5('median','math','expr',['median of',{s:'x',d:'items'}],['__median($x)','__median($x)','__median($x)','__median($x)','__median($x)'],MEDIAN);
D5('degtorad','math','expr',['degrees',{s:'x',d:'180'},'to radians'],['(($x) * Math.PI / 180)','math.radians($x)','math.rad($x)','(($x) * Math::PI / 180)','deg2rad($x)'],{imp:{py:'import math'}});
D5('radtodeg','math','expr',['radians',{s:'x',d:'3.14159'},'to degrees'],['(($x) * 180 / Math.PI)','math.degrees($x)','math.deg($x)','(($x) * 180 / Math::PI)','rad2deg($x)'],{imp:{py:'import math'}});
D5('logbase','math','expr',['log of',{s:'x',d:'8'},'base',{s:'b',d:'2'}],['(Math.log($x) / Math.log($b))','(math.log($x) / math.log($b))','(math.log($x) / math.log($b))','(Math.log($x) / Math.log($b))','(log($x) / log($b))'],{imp:{py:'import math'}});
D5('trunc','math','expr',['drop decimals of',{s:'x',d:'-3.7'}],['Math.trunc($x)','int($x)','((($x) >= 0) and math.floor($x) or math.ceil($x))','($x).to_i','(int)($x)']);
D5('fib','math','expr',['fibonacci number',{s:'n',d:'10'}],['__fib($n)','__fib($n)','__fib($n)','__fib($n)','__fib($n)'],FIB);
D5('sumdigits','math','expr',['sum of digits of',{s:'x',d:'12345'}],['String(Math.abs($x)).split("").reduce((a, c) => a + (+c || 0), 0)','sum(int(c) for c in str(abs($x)) if c.isdigit())','(function(s) local t = 0 for c in s:gmatch("%d") do t = t + tonumber(c) end return t end)(tostring(math.abs($x)))','($x).abs.to_s.chars.map(&:to_i).sum','array_sum(str_split(preg_replace("/\\\\D/", "", (string)abs($x))))']);
D5('sleepms','loop','stmt',['wait',{s:'n',d:'200'},'milliseconds'],['__sleep(($n) / 1000);','time.sleep(($n) / 1000)','__sleep(($n) / 1000)','sleep(($n) / 1000.0)','usleep((int)(($n) * 1000));'],{lanes:['main'],imp:{py:'import time'},helper:{js:SLEEPJS,lua:SLEEPLUA}});
/* text */
D5('ispalin','text','expr',[{s:'x',d:'"Level"'},'is a palindrome'],['(String($x).toLowerCase() === String($x).toLowerCase().split("").reverse().join(""))','(str($x).lower() == str($x).lower()[::-1])','(string.lower(tostring($x)) == string.reverse(string.lower(tostring($x))))','(__show($x).downcase == __show($x).downcase.reverse)','(strtolower(__show($x)) === strrev(strtolower(__show($x))))'],{helper:{rb:RSHOW,php:PSHOW}});
D5('vowels','text','expr',['number of vowels in',{s:'x',d:'"education"'}],['(String($x).match(/[aeiou]/gi) || []).length','sum(1 for c in str($x).lower() if c in "aeiou")','select(2, string.gsub(tostring($x):lower(), "[aeiou]", ""))','__show($x).downcase.count("aeiou")','preg_match_all("/[aeiou]/i", __show($x))'],{helper:{rb:RSHOW,php:PSHOW}});
D5('swapcase','text','expr',['swap upper and lower case in',{s:'x',d:'"Hello"'}],['String($x).split("").map((c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join("")','str($x).swapcase()','tostring((tostring($x):gsub("%a", function(c) return c == c:upper() and c:lower() or c:upper() end)))','__show($x).swapcase','strtr(__show($x), "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")'],{helper:{rb:RSHOW,php:PSHOW}});
D5('askyn','out','expr',['ask yes or no',{s:'p',d:'"Continue? (y/n) "'}],['/^y/i.test(__ask($p))','input($p).strip().lower().startswith("y")','(string.lower(__ask($p)):sub(1, 1) == "y")','__ask($p).strip.downcase.start_with?("y")','str_starts_with(strtolower(trim(__ask($p))), "y")'],ASKH);
D5('orelse','logic','expr',[{s:'x',d:'name'},'or',{s:'d',d:'"unknown"'},'if it is nothing'],['(($x) ?? ($d))','(($d) if ($x) is None else ($x))','(function() local v = $x; if v == nil then return $d end; return v end)()','(($x).nil? ? ($d) : ($x))','(($x) ?? ($d))']);
/* lists */
D5('flatten','list','expr',['flatten list of lists',{s:'x',d:'grid'}],['$x.flat()','[i for s in $x for i in s]','__flatten($x)','($x).flatten(1)','array_merge(...$x)'],LH(LFLAT));
D5('shuffled','list','expr',['shuffled copy of',{s:'x',d:'items'}],['[...$x].sort(() => Math.random() - 0.5)','random.sample($x, len($x))','__shuffled($x)','($x).shuffle','__shuffled($x)'],{helper:{lua:LSHUFD,php:'function __shuffled($x) {\n  shuffle($x);\n  return $x;\n}'},imp:{py:'import random'}});
D5('tally','list','expr',['count each different item in',{s:'x',d:'items'}],['$x.reduce((d, v) => (d[v] = (d[v] || 0) + 1, d), {})','dict(__import__("collections").Counter($x))','__tally($x)','($x).tally','array_count_values($x)'],LH(LTALLY));
D5('dmerge','list','stmt',['add everything from dictionary',{f:'b',d:'more',ident:true},'into',{f:'a',d:'data',ident:true}],['Object.assign($a, $b);','$a.update($b)','for k, v in pairs($b) do $a[k] = v end','$a.merge!($b)','$$a = array_merge($$a, $$b);']);
/* game input (Drawing) */
const GK=[['Left arrow','Left'],['Right arrow','Right'],['Up arrow','Up'],['Down arrow','Down'],['Space','Space'],['Enter','Enter'],['W','W'],['A','A'],['S','S'],['D','D']];
D5('kheld','draw','expr',['key',{o:'key',opts:GK},'is held down'],['(__uiget("@key:$key") === "true")','(__uiget("@key:$key") == "true")','(__uiget("@key:$key") == "true")','(__uiget("@key:$key") == "true")','(__uiget("@key:$key") === "true")'],UX);
D5('mousex','draw','expr',['mouse x on the drawing'],['Number(__uiget("@mx"))','float(__uiget("@mx"))','tonumber(__uiget("@mx"))','__uiget("@mx").to_f','(float)__uiget("@mx")'],UX);
D5('mousey','draw','expr',['mouse y on the drawing'],['Number(__uiget("@my"))','float(__uiget("@my"))','tonumber(__uiget("@my"))','__uiget("@my").to_f','(float)__uiget("@my")'],UX);
D5('mdown','draw','expr',['mouse button is down'],['(__uiget("@mdown") === "true")','(__uiget("@mdown") == "true")','(__uiget("@mdown") == "true")','(__uiget("@mdown") == "true")','(__uiget("@mdown") === "true")'],UX);
D5('clicked','draw','expr',['the drawing was clicked'],['(__uiget("@clicked") === "true")','(__uiget("@clicked") == "true")','(__uiget("@clicked") == "true")','(__uiget("@clicked") == "true")','(__uiget("@clicked") === "true")'],UX);
D5('clickx','draw','expr',['x of last click'],['Number(__uiget("@cx"))','float(__uiget("@cx"))','tonumber(__uiget("@cx"))','__uiget("@cx").to_f','(float)__uiget("@cx")'],UX);
D5('clicky','draw','expr',['y of last click'],['Number(__uiget("@cy"))','float(__uiget("@cy"))','tonumber(__uiget("@cy"))','__uiget("@cy").to_f','(float)__uiget("@cy")'],UX);
/* web page */
D('table','page','c',['table','#',idf('table')],{w:'<table id="$id" border="1" cellpadding="6" style="border-collapse:collapse">\n$body\n</table>'},{lanes:HL,bodyLane:'html'});
D('trow','page','stmt',['row',{f:'a',d:'Name',html:true},{f:'b',d:'Score',html:true},{f:'c',d:'Rank',html:true}],{w:'<tr><td>$a</td><td>$b</td><td>$c</td></tr>'},{lanes:HL});
D('thead','page','stmt',['header row',{f:'a',d:'Name',html:true},{f:'b',d:'Score',html:true},{f:'c',d:'Rank',html:true}],{w:'<tr><th>$a</th><th>$b</th><th>$c</th></tr>'},{lanes:HL});
D('details','page','c',['folding section',{f:'t',d:'Click to open',html:true},'#',idf('details')],{w:'<details id="$id"><summary>$t</summary>\n$body\n</details>'},{lanes:HL,bodyLane:'html'});
D('flexrow','page','c',['row of items','#',idf('row')],{w:'<div id="$id" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">\n$body\n</div>'},{lanes:HL,bodyLane:'html'});
D('gridbox','page','c',['grid with',{f:'n',d:'3'},'columns','#',idf('grid')],{w:'<div id="$id" style="display:grid;grid-template-columns:repeat($n,1fr);gap:12px">\n$body\n</div>'},{lanes:HL,bodyLane:'html'});
D('preblock','page','stmt',['code text',{f:'text',d:'print("hi")',html:true},'#',idf('code')],{w:'<pre id="$id">$text</pre>'},{lanes:HL});
D('quote','page','stmt',['quote',{f:'text',d:'Stay curious.',html:true},'#',idf('quote')],{w:'<blockquote id="$id">$text</blockquote>'},{lanes:HL});
D('badge','page','stmt',['badge',{f:'text',d:'New',html:true},'#',idf('badge')],{w:'<span id="$id" style="background:#ff7a45;color:#fff;border-radius:999px;padding:2px 10px;font-size:13px">$text</span>'},{lanes:HL});
/* web style */
D('centerall','style','stmt',['center everything inside'],{w:'display: flex;\njustify-content: center;\nalign-items: center;'},{lanes:['prop']});
D('gradient','style','stmt',['gradient',{f:'deg',d:'135deg'},{f:'a',k:'color',d:'#ff7a45'},'to',{f:'b',k:'color',d:'#7a5cff'}],{w:'background: linear-gradient($deg, $a, $b);'},{lanes:['prop']});
D('shadowp','style','stmt',['shadow',{o:'s',opts:[['soft','0 4px 14px rgba(0,0,0,.25)'],['strong','0 10px 30px rgba(0,0,0,.45)'],['glow','0 0 18px rgba(255,122,69,.7)']]}],{w:'box-shadow: $s;'},{lanes:['prop']});
D('animpreset','style','stmt',['animation class',{o:'css',opts:[['nx-fade: fade in','@keyframes nx-fade { from { opacity: 0 } to { opacity: 1 } }\n.nx-fade { animation: nx-fade 1s ease both; }'],['nx-pulse: pulse','@keyframes nx-pulse { 50% { transform: scale(1.08) } }\n.nx-pulse { animation: nx-pulse 1s ease infinite; }'],['nx-spin: spin','@keyframes nx-spin { to { transform: rotate(360deg) } }\n.nx-spin { animation: nx-spin 1.2s linear infinite; }'],['nx-bounce: bounce','@keyframes nx-bounce { 50% { transform: translateY(-14px) } }\n.nx-bounce { animation: nx-bounce .8s ease infinite; }'],['nx-shake: shake','@keyframes nx-shake { 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }\n.nx-shake { animation: nx-shake .4s ease; }']]}],{w:'$css'},{lanes:['css']});
D('media','style','c',['when screen is narrower than',{f:'w',d:'600px'}],{w:'@media (max-width: $w) {\n$body\n}'},{lanes:['css'],bodyLane:'css'});
/* web script */
D('ondouble','script','c',['when',IDS,'is double-clicked'],{w:"document.getElementById('$id').addEventListener('dblclick', () => {\n$body\n});"},{lanes:JL});
D('onmove','script','c',['when mouse moves over',CNV,', x and y go to',{f:'mx',d:'mx',ident:true},{f:'my',d:'my',ident:true}],{w:"document.getElementById('$id').addEventListener('mousemove', (e) => {\n  const box = e.currentTarget.getBoundingClientRect();\n  var $mx = Math.round((e.clientX - box.left) * e.currentTarget.width / box.width);\n  var $my = Math.round((e.clientY - box.top) * e.currentTarget.height / box.height);\n$body\n});"},{lanes:JL});
D('setchecked','script','stmt',['set',IDS,'checked to',{s:'v',d:'true'}],{w:"document.getElementById('$id').checked = $v;"},{lanes:JL});
/* ---- round 11 blocks */
const LCMH=H5('function __lcm(a, b) {\n  var x = a, y = b;\n  while (y) { var t = y; y = x % y; x = t; }\n  return Math.abs(a * b) / x;\n}','def __lcm(a, b):\n    import math\n    return abs(a * b) // math.gcd(int(a), int(b))','local function __lcm(a, b)\n  local x, y = a, b\n  while y ~= 0 do x, y = y, x % y end\n  return math.floor(math.abs(a * b) / x)\nend','def __lcm(a, b)\n  a.lcm(b)\nend','function __lcm($a, $b) {\n  $x = $a; $y = $b;\n  while ($y) { $t = $y; $y = $x % $y; $x = $t; }\n  return intdiv(abs($a * $b), $x);\n}');
const LTAKE=LH('local function __take(t, a, b)\n  local r = {}\n  for i = math.max(a, 1), b do if t[i] ~= nil then r[#r + 1] = t[i] end end\n  return r\nend');
const LROT=LH('local function __rotate(t, n)\n  local r, c = {}, #t\n  if c == 0 then return r end\n  n = n % c\n  for i = 1, c do r[i] = t[(i + n - 1) % c + 1] end\n  return r\nend');
const LMAXP=LH('local function __maxpos(t)\n  local b = 1\n  for i = 2, #t do if t[i] > t[b] then b = i end end\n  return b - 1\nend');
D5('iseven','math','expr',[{s:'x',d:'4'},'is even'],['(($x) % 2 === 0)','(($x) % 2 == 0)','(($x) % 2 == 0)','(($x) % 2 == 0)','(($x) % 2 === 0)']);
D5('isodd','math','expr',[{s:'x',d:'7'},'is odd'],['(Math.abs($x) % 2 === 1)','(abs($x) % 2 == 1)','(math.abs($x) % 2 == 1)','(($x).abs % 2 == 1)','(abs($x) % 2 === 1)']);
D5('between','math','expr',[{s:'x',d:'5'},'is between',{s:'a',d:'1'},'and',{s:'b',d:'10'}],['($x >= $a && $x <= $b)','($a <= $x <= $b)','($x >= $a and $x <= $b)','($x >= $a && $x <= $b)','($x >= $a && $x <= $b)']);
D5('lcm','math','expr',['least common multiple of',{s:'a',d:'4'},'and',{s:'b',d:'6'}],['__lcm($a, $b)','__lcm($a, $b)','__lcm($a, $b)','__lcm($a, $b)','__lcm($a, $b)'],LCMH);
D5('sumto','math','expr',['add up 1 to',{s:'n',d:'100'}],['(($n) * (($n) + 1) / 2)','(($n) * (($n) + 1) // 2)','math.floor(($n) * (($n) + 1) / 2)','(($n) * (($n) + 1) / 2)','intdiv(($n) * (($n) + 1), 2)']);
D5('absdiff','math','expr',['gap between',{s:'a',d:'3'},'and',{s:'b',d:'10'}],['Math.abs($a - $b)','abs($a - $b)','math.abs($a - $b)','(($a) - ($b)).abs','abs($a - $b)']);
D5('c2f','math','expr',[{s:'x',d:'25'},'°C in °F'],['(($x) * 1.8 + 32)','(($x) * 1.8 + 32)','(($x) * 1.8 + 32)','(($x) * 1.8 + 32)','(($x) * 1.8 + 32)']);
D5('f2c','math','expr',[{s:'x',d:'77'},'°F in °C'],['((($x) - 32) / 1.8)','((($x) - 32) / 1.8)','((($x) - 32) / 1.8)','((($x) - 32) / 1.8)','((($x) - 32) / 1.8)']);
D5('firstchars','text','expr',['first',{s:'n',d:'3'},'letters of',{s:'x',d:'"Hello"'}],['String($x).slice(0, $n)','str($x)[:$n]','string.sub(tostring($x), 1, $n)','__show($x)[0, $n]','substr(__show($x), 0, $n)'],SH);
D5('lastchars','text','expr',['last',{s:'n',d:'3'},'letters of',{s:'x',d:'"Hello"'}],['String($x).slice(Math.max(0, String($x).length - $n))','str($x)[max(0, len(str($x)) - $n):]','string.sub(tostring($x), math.max(1, #tostring($x) - $n + 1))','__show($x)[[0, __show($x).length - $n].max..-1]','substr(__show($x), max(0, strlen(__show($x)) - $n))'],SH);
D5('nospaces','text','expr',[{s:'x',d:'"a b  c"'},'without spaces'],['String($x).replace(/\\s+/g, "")','"".join(str($x).split())','tostring((tostring($x):gsub("%s+", "")))','__show($x).gsub(/\\s+/, "")','preg_replace("/\\\\s+/", "", __show($x))'],SH);
D5('initials','text','expr',['initials of',{s:'x',d:'"ada lovelace"'}],['String($x).split(/\\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join("")','"".join(w[0].upper() for w in str($x).split())','tostring((tostring($x):gsub("^%s+", ""):gsub("(%S)%S*%s*", function(c) return c:upper() end)))','__show($x).split.map { |w| w[0].upcase }.join','implode("", array_map(fn($w) => strtoupper($w[0]), preg_split("/\\\\s+/", trim(__show($x)), -1, PREG_SPLIT_NO_EMPTY)))'],SH);
D5('slug','text','expr',['web-friendly version of',{s:'x',d:'"Hello, World!"'}],['String($x).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")','__import__("re").sub(r"[^a-z0-9]+", "-", str($x).lower().strip()).strip("-")','tostring((tostring($x):lower():gsub("[^%w]+", "-"):gsub("^%-+", ""):gsub("%-+$", "")))','__show($x).downcase.gsub(/[^a-z0-9]+/, "-").gsub(/^-+|-+$/, "")','trim(preg_replace("/[^a-z0-9]+/", "-", strtolower(__show($x))), "-")'],SH);
D5('hasdigit','text','expr',[{s:'x',d:'"abc1"'},'has a digit'],['/\\d/.test(String($x))','any(c.isdigit() for c in str($x))','(tostring($x):find("%d") ~= nil)','!!(__show($x) =~ /\\d/)','(preg_match("/\\\\d/", __show($x)) === 1)'],SH);
D5('takefirst','list','expr',['first',{s:'n',d:'3'},'items of',{s:'x',d:'items'}],['$x.slice(0, $n)','$x[:$n]','__take($x, 1, $n)','$x.first($n)','array_slice($x, 0, $n)'],LTAKE);
D5('takelast','list','expr',['last',{s:'n',d:'3'},'items of',{s:'x',d:'items'}],['$x.slice(Math.max(0, $x.length - $n))','$x[max(0, len($x) - $n):]','__take($x, #$x - $n + 1, #$x)','$x.last($n)','array_slice($x, max(0, count($x) - $n))'],LTAKE);
D5('rotate','list','expr',['list',{s:'x',d:'items'},'moved round by',{s:'n',d:'1'}],['$x.slice(($n) % $x.length).concat($x.slice(0, ($n) % $x.length))','$x[($n) % len($x):] + $x[:($n) % len($x)]','__rotate($x, $n)','$x.rotate($n)','array_merge(array_slice($x, ($n) % count($x)), array_slice($x, 0, ($n) % count($x)))'],LROT);
D5('maxpos','list','expr',['position of the biggest item in',{s:'x',d:'items'}],['$x.indexOf(Math.max(...$x))','$x.index(max($x))','__maxpos($x)','$x.index($x.max)','array_search(max($x), $x)'],LMAXP);
/* ---- round 12 web blocks */
D('navbar','page','c',['top bar','#',idf('nav')],{w:'<nav id="$id" style="display:flex;gap:16px;align-items:center;padding:12px 18px;background:#1b1f2b;border-radius:12px;margin-bottom:12px">\n$body\n</nav>'},{lanes:HL,bodyLane:'html'});
D('cardbox','page','c',['card','#',idf('card')],{w:'<div id="$id" style="background:#1b1f2b;border:1px solid #2a3042;border-radius:14px;padding:18px;margin:10px 0">\n$body\n</div>'},{lanes:HL,bodyLane:'html'});
D('footerp','page','stmt',['footer',{f:'text',d:'Made with Nexo Blocks',html:true},'#',idf('footer')],{w:'<footer id="$id" style="margin-top:24px;opacity:.6;font-size:13px;text-align:center">$text</footer>'},{lanes:HL});
D('bullets','page','stmt',[{o:'kind',opts:[['bullet list','ul'],['numbered list','ol']]},'of',{f:'items',d:'Apples, Pears, Plums'},'#',idf('list')],{w:'<$kind id="$id">$items</$kind>'},{lanes:HL});
D('iframep','page','stmt',['embed page',{f:'url',d:'https://example.com'},'size',{f:'w',d:'480'},'by',{f:'h',d:'320'},'#',idf('frame')],{w:'<iframe id="$id" src="$url" width="$w" height="$h" style="border:0;border-radius:10px"></iframe>'},{lanes:HL});
D('formp','page','c',['form','#',idf('form')],{w:'<form id="$id" onsubmit="return false">\n$body\n</form>'},{lanes:HL,bodyLane:'html'});
D('emoji','page','stmt',['big emoji',{f:'e',d:'🚀'},'#',idf('emoji')],{w:'<div id="$id" style="font-size:64px;line-height:1.2">$e</div>'},{lanes:HL});
D('googlefont','style','stmt',['font family',{o:'f',opts:[['Serif','Georgia, serif'],['Mono','ui-monospace, Menlo, monospace'],['Rounded','"Trebuchet MS", sans-serif'],['Cursive','"Comic Sans MS", cursive']]}],{w:'font-family: $f;'},{lanes:['prop']});
D('hoverlift','style','stmt',['lift when hovered'],{w:'transition: transform .15s, box-shadow .15s;\ncursor: pointer;'},{lanes:['prop']});
D('rounded','style','stmt',['round corners by',{f:'n',d:'12'},'px'],{w:'border-radius: $npx;'},{lanes:['prop']});
D('spacing','style','stmt',['inner space',{f:'n',d:'16'},'px, outer space',{f:'m',d:'8'},'px'],{w:'padding: $npx;\nmargin: $mpx;'},{lanes:['prop']});
D('bordered','style','stmt',['border',{f:'n',d:'2'},'px',{f:'c',k:'color',d:'#ff7a45'}],{w:'border: $npx solid $c;'},{lanes:['prop']});
D('postjson','script','c',['send',{s:'data',d:'{ name: "Ada" }'},'to',{s:'url',d:'"https://httpbin.org/post"'},'then use reply as',{f:'reply',d:'reply',ident:true}],{w:'fetch($url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify($data) }).then((r) => r.text()).then((txt) => {\n  let $reply = txt;\n  try { $reply = JSON.parse(txt); } catch (e) {}\n$body\n}).catch((e) => console.log("Could not send: " + e.message));'},{lanes:JL});
D('picktext','script','stmt',['set text of',IDS,'to a random one of',{s:'v',d:'["Yes", "No", "Maybe"]'}],{w:"{\n  const opts = $v;\n  document.getElementById('$id').textContent = opts[Math.floor(Math.random() * opts.length)];\n}"},{lanes:JL});
D('darkmode','script','stmt',[{o:'mode',opts:[['switch dark/light','toggle'],['dark','add'],['light','remove']]},'mode for the page'],{w:"document.body.classList.$mode('nx-dark');\ndocument.body.style.filter = document.body.classList.contains('nx-dark') ? 'invert(1) hue-rotate(180deg)' : '';"},{lanes:JL});
D('onscroll','script','c',['when the page scrolls'],{w:"window.addEventListener('scroll', () => {\n$body\n});"},{lanes:JL});
D('drawline','script','stmt',['draw line on',CNV,'from',{s:'x1',d:'10'},{s:'y1',d:'10'},'to',{s:'x2',d:'200'},{s:'y2',d:'100'},'color',{f:'c',k:'color',d:'#ff7a45'}],{w:"{\n  const g = document.getElementById('$id').getContext('2d');\n  g.strokeStyle = '$c';\n  g.lineWidth = 3;\n  g.beginPath();\n  g.moveTo($x1, $y1);\n  g.lineTo($x2, $y2);\n  g.stroke();\n}"},{lanes:JL});
D('savepng','script','stmt',['download picture of',CNV],{w:"{\n  const a = document.createElement('a');\n  a.href = document.getElementById('$id').toDataURL('image/png');\n  a.download = 'drawing.png';\n  a.click();\n}"},{lanes:JL});
D('printpage','script','stmt',['print this page'],{w:'window.print();'},{lanes:JL});
D('fullscr','script','stmt',['go full screen'],{w:'document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();'},{lanes:JL});
D('vibrate','script','stmt',['vibrate for',{s:'ms',d:'200'},'ms'],{w:'navigator.vibrate && navigator.vibrate($ms);'},{lanes:JL});
D('countdown','script','c',['count down from',{s:'n',d:'10'},'showing in',IDS,'then'],{w:"{\n  let left = $n;\n  const el = document.getElementById('$id');\n  el.textContent = left;\n  const timer = setInterval(() => {\n    left -= 1;\n    el.textContent = left;\n    if (left <= 0) {\n      clearInterval(timer);\n$body\n    }\n  }, 1000);\n}"},{lanes:JL});
function exLanding(){return {
  html:[N('navbar',{id:'nav1'},{},[N('link',{text:'Home',url:'#',id:'l1'}),N('link',{text:'About',url:'#',id:'l2'})]),
    N('cardbox',{id:'card1'},{},[N('emoji',{e:'🚀',id:'emoji1'}),N('heading',{level:'2',text:'Launch day',id:'title'}),N('badge',{text:'New',id:'badge1'}),N('bullets',{kind:'ul',items:'<li>Fast</li><li>Fun</li><li>Yours</li>',id:'list1'}),N('paragraph',{text:'Ready?',id:'ans'}),N('button',{text:'Ask the oracle',id:'go'})]),
    N('footerp',{text:'Made with Nexo Blocks',id:'foot1'})],
  css:PAGE_CSS(),
  js:[N('onclick',{id:'go'},{},[N('picktext',{id:'ans'},{v:'["Yes!", "No", "Maybe"]'})])]};}
/* ---- round 13 blocks */
const LSC=LH('local function __sc(s)\n  local t = {}\n  for c in tostring(s):lower():gmatch(".") do t[#t + 1] = c end\n  table.sort(t)\n  return table.concat(t)\nend');
const LMINP=LH('local function __minpos(t)\n  local b = 1\n  for i = 2, #t do if t[i] < t[b] then b = i end end\n  return b - 1\nend');
const LISSORT=LH('local function __isord(t)\n  for i = 2, #t do if t[i - 1] > t[i] then return false end end\n  return true\nend');
const LSAME=LH('local function __same(t)\n  for i = 2, #t do if t[i] ~= t[1] then return false end end\n  return true\nend');
const LABOVE=LH('local function __above(t, n)\n  local c = 0\n  for _, v in ipairs(t) do if v > n then c = c + 1 end end\n  return c\nend');
D5('leapyear','math','expr',[{s:'y',d:'2024'},'is a leap year'],['($y % 4 === 0 && ($y % 100 !== 0 || $y % 400 === 0))','($y % 4 == 0 and ($y % 100 != 0 or $y % 400 == 0))','($y % 4 == 0 and ($y % 100 ~= 0 or $y % 400 == 0))','($y % 4 == 0 && ($y % 100 != 0 || $y % 400 == 0))','($y % 4 === 0 && ($y % 100 !== 0 || $y % 400 === 0))']);
D5('daysinmonth','math','expr',['days in month',{s:'m',d:'2'},'of year',{s:'y',d:'2024'}],['new Date($y, $m, 0).getDate()','__import__("calendar").monthrange(int($y), int($m))[1]','os.date("*t", os.time({year = $y, month = $m + 1, day = 0})).day','Date.new($y, $m, -1).day','intval(date("t", mktime(0, 0, 0, $m, 1, $y)))'],{imp:{rb:"require 'date'"}});
D5('bmi','math','expr',['body mass index for',{s:'kg',d:'70'},'kg and',{s:'m',d:'1.75'},'m'],['($kg / (($m) * ($m)))','($kg / (($m) * ($m)))','($kg / (($m) * ($m)))','($kg / (($m) * ($m) * 1.0))','($kg / (($m) * ($m)))']);
D5('square','math','expr',[{s:'x',d:'5'},'squared'],['(($x) * ($x))','(($x) * ($x))','(($x) * ($x))','(($x) * ($x))','(($x) * ($x))']);
D5('revnum','math','expr',['digits of',{s:'x',d:'1234'},'backwards'],['Number(String(Math.abs($x)).split("").reverse().join(""))','int(str(abs(int($x)))[::-1])','tonumber(string.reverse(tostring(math.floor(math.abs($x)))))','($x).abs.to_i.to_s.reverse.to_i','intval(strrev((string)abs((int)$x)))']);
D5('digitcount','math','expr',['number of digits in',{s:'x',d:'12345'}],['String(Math.abs(Math.trunc($x))).length','len(str(abs(int($x))))','#tostring(math.floor(math.abs($x)))','($x).to_i.abs.to_s.length','strlen((string)abs((int)$x))']);
D5('pctchange','math','expr',['percent change from',{s:'a',d:'50'},'to',{s:'b',d:'75'}],['((($b) - ($a)) * 100.0 / ($a))','((($b) - ($a)) * 100.0 / ($a))','((($b) - ($a)) * 100.0 / ($a))','((($b) - ($a)) * 100.0 / ($a))','((($b) - ($a)) * 100.0 / ($a))']);
D5('removevowels','text','expr',[{s:'x',d:'"education"'},'without vowels'],['String($x).replace(/[aeiou]/gi, "")','__import__("re").sub(r"[aeiouAEIOU]", "", str($x))','tostring((tostring($x):gsub("[aeiouAEIOU]", "")))','__show($x).gsub(/[aeiou]/i, "")','preg_replace("/[aeiou]/i", "", __show($x))'],SH);
D5('isupper','text','expr',[{s:'x',d:'"HELLO"'},'is ALL CAPS'],['(String($x) === String($x).toUpperCase())','(str($x) == str($x).upper())','(tostring($x) == tostring($x):upper())','(__show($x) == __show($x).upcase)','(__show($x) === strtoupper(__show($x)))'],SH);
D5('isanagram','text','expr',[{s:'a',d:'"listen"'},'is an anagram of',{s:'b',d:'"silent"'}],['(String($a).toLowerCase().split("").sort().join("") === String($b).toLowerCase().split("").sort().join(""))','(sorted(str($a).lower()) == sorted(str($b).lower()))','(__sc($a) == __sc($b))','(__show($a).downcase.chars.sort == __show($b).downcase.chars.sort)','(__anag(__show($a), __show($b)))'],{helper:{lua:LSC.helper.lua,rb:RSHOW,php:'function __anag($a, $b) {\n  $x = str_split(strtolower($a)); $y = str_split(strtolower($b));\n  sort($x); sort($y);\n  return $x === $y;\n}'}});
D5('countlines','text','expr',['number of lines in',{s:'x',d:'"a\\nb\\nc"'}],['String($x).split("\\n").length','len(str($x).split("\\n"))','(select(2, tostring($x):gsub("\\n", "")) + 1)','(__show($x).count("\\n") + 1)','(substr_count(__show($x), "\\n") + 1)'],SH);
D5('minpos','list','expr',['position of the smallest item in',{s:'x',d:'items'}],['$x.indexOf(Math.min(...$x))','$x.index(min($x))','__minpos($x)','$x.index($x.min)','array_search(min($x), $x)'],LMINP);
D5('issorted','list','expr',[{s:'x',d:'items'},'is in order'],['$x.every((v, i) => i === 0 || $x[i - 1] <= v)','($x == sorted($x))','__isord($x)','($x == $x.sort)','(function($a) { $b = $a; sort($b); return $a == $b; })($x)'],LISSORT);
D5('allsame','list','expr',['all items in',{s:'x',d:'items'},'are the same'],['$x.every((v) => v === $x[0])','(len(set($x)) <= 1)','__same($x)','($x.uniq.length <= 1)','(count(array_unique($x)) <= 1)'],LSAME);
D5('countabove','list','expr',['how many items in',{s:'x',d:'items'},'are bigger than',{s:'n',d:'2'}],['$x.filter((v) => v > $n).length','sum(1 for v in $x if v > $n)','__above($x, $n)','$x.count { |v| v > $n }','count(array_filter($x, fn($v) => $v > $n))'],LABOVE);
/* ---- challenges */
const seqRe=(a)=>new RegExp(a.map(n=>'(?:^|\\D)'+n+'(?!\\d)').join('[\\s\\S]*?'));
const CHALLENGES=[
  {id:'c1',title:'Say hello',text:'Make the program print the word Hello.',hint:'Use a print block (Output category).',test:o=>/hello/i.test(o)},
  {id:'c2',title:'Count to 5',text:'Print the numbers 1, 2, 3, 4, 5 in order.',hint:'A "repeat for each number" block can count for you.',test:o=>seqRe([1,2,3,4,5]).test(o)},
  {id:'c3',title:'Add up 1 to 10',text:'Work out 1+2+...+10 and print the answer.',hint:'Make a variable, then add to it inside a loop. Or use the "add up 1 to n" block.',test:o=>/(?:^|\D)55(?!\d)/.test(o)},
  {id:'c4',title:'Seven times table',text:'Print 7 x 1 up to 7 x 10 (the answers 7, 14, ... 70).',hint:'Loop from 1 to 10 and multiply by 7.',test:o=>seqRe([7,14,21,28,35,42,49,56,63,70]).test(o)},
  {id:'c5',title:'FizzBuzz',text:'Count 1 to 15. Print Fizz for multiples of 3, Buzz for 5, FizzBuzz for both.',hint:'Check "both" first, with the remainder (mod) block.',test:o=>/fizzbuzz/i.test(o)&&/(?:^|\n)\s*fizz\s*(?:\n|$)/i.test(o)&&/(?:^|\n)\s*buzz\s*(?:\n|$)/i.test(o)},
  {id:'c6',title:'Even numbers',text:'Print the even numbers 2, 4, 6 ... 20.',hint:'Loop 1 to 20 and test with mod 2, or step by 2.',test:o=>seqRe([2,4,6,8,10,12,14,16,18,20]).test(o)&&!/(?:^|\D)(?:3|5|7|9)(?!\d)/.test(o)},
  {id:'c7',title:'Reverse a word',text:'Print the word "hello" backwards.',hint:'There is a "text backwards" block.',test:o=>/olleh/i.test(o)},
  {id:'c8',title:'Factorial of 6',text:'Print 6 x 5 x 4 x 3 x 2 x 1.',hint:'Start a variable at 1 and multiply it in a loop, or use the factorial block.',test:o=>/(?:^|\D)720(?!\d)/.test(o)},
  {id:'c9',title:'Prime check',text:'Print true (or True) when 97 is a prime number.',hint:'The "is prime" block does it.',test:o=>/true/i.test(o)&&/97/.test(o)},
  {id:'c10',title:'Biggest in a list',text:'Make a list 4, 9, 2, 7 and print its biggest item (9).',hint:'Try the "biggest/smallest of list" block.',test:o=>/(?:^|\D)9(?!\d)/.test(o)&&!/(?:^|\D)(?:4|2|7)(?!\d)/.test(o.replace(/Finished in[^\n]*/g,''))},
  {id:'c11',title:'Countdown',text:'Print 5, 4, 3, 2, 1 and then the word Go.',hint:'Count down by looping 5 to 1 (or use 6 minus the counter).',test:o=>seqRe([5,4,3,2,1]).test(o)&&/go/i.test(o.replace(/(?:^|\D)[54321](?!\d)/g,''))},
  {id:'c12',title:'Count the letters',text:'Print how many letters are in "programming" (11).',hint:'There is a "length of text" block.',test:o=>/(?:^|\D)11(?!\d)/.test(o)},
  {id:'c13',title:'Average',text:'Print the average of 10, 20, 30 and 40.',hint:'Put the numbers in a list and use the average block.',test:o=>/(?:^|\D)25(?:\.0+)?(?!\d)/.test(o)},
  {id:'c14',title:'Digit sum',text:'Print the sum of the digits of 4821 (4+8+2+1).',hint:'Try the "sum of digits" block.',test:o=>/(?:^|\D)15(?!\d)/.test(o)},
  {id:'c15',title:'Powers of two',text:'Print 1, 2, 4, 8, 16, 32, 64, 128.',hint:'Start at 1 and double it each time round a loop.',test:o=>seqRe([1,2,4,8,16,32,64,128]).test(o)},
  {id:'c16',title:'Fibonacci',text:'Print the first 10 Fibonacci numbers: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.',hint:'Keep two variables and add them to get the next one.',test:o=>seqRe([1,1,2,3,5,8,13,21,34,55]).test(o)},
  {id:'c17',title:'Palindrome',text:'Print true if "racecar" reads the same backwards.',hint:'Use the "is a palindrome" block.',test:o=>/true/i.test(o)},
  {id:'c18',title:'Shout it',text:'Print "hello world" in capital letters.',hint:'There is an UPPERCASE text block.',test:o=>/HELLO WORLD/.test(o)},
  {id:'c19',title:'Hot water',text:'Convert 100 degrees Celsius to Fahrenheit and print it (212).',hint:'Multiply by 9/5 and add 32, or use the C to F block.',test:o=>/(?:^|\D)212(?:\.0+)?(?!\d)/.test(o)},
  {id:'c20',title:'Leap February',text:'Print how many days February 2024 has (29).',hint:'Try the "days in month" block.',test:o=>/(?:^|\D)29(?!\d)/.test(o)}
];
/* ---- round 14 blocks */
const CAESAR=H5('function __caesar(s, n) {\n  return String(s).replace(/[a-z]/gi, function (c) {\n    var b = c <= "Z" ? 65 : 97;\n    return String.fromCharCode(((c.charCodeAt(0) - b + n) % 26 + 26) % 26 + b);\n  });\n}','def __caesar(s, n):\n    o = ""\n    for c in str(s):\n        if c.isascii() and c.isalpha():\n            b = 65 if c.isupper() else 97\n            o += chr((ord(c) - b + n) % 26 + b)\n        else:\n            o += c\n    return o','local function __caesar(s, n)\n  return (tostring(s):gsub("%a", function(c)\n    local b = c:match("%u") and 65 or 97\n    return string.char((c:byte() - b + n) % 26 + b)\n  end))\nend','def __caesar(s, n)\n  s.to_s.gsub(/[a-z]/i) { |c| b = c =~ /[A-Z]/ ? 65 : 97; ((c.ord - b + n) % 26 + b).chr }\nend','function __caesar($s, $n) {\n  $o = "";\n  foreach (str_split((string)$s) as $c) {\n    if (ctype_alpha($c)) {\n      $b = ctype_upper($c) ? 65 : 97;\n      $o .= chr((((ord($c) - $b + $n) % 26) + 26) % 26 + $b);\n    } else { $o .= $c; }\n  }\n  return $o;\n}');
const LSUMSQ=LH('local function __sumsq(t)\n  local s = 0\n  for _, v in ipairs(t) do s = s + v * v end\n  return s\nend');
const LEVENS=LH('local function __evens(t)\n  local r = {}\n  for _, v in ipairs(t) do if v % 2 == 0 then r[#r + 1] = v end end\n  return r\nend');
const LDOUBLED=LH('local function __doubled(t)\n  local r = {}\n  for i, v in ipairs(t) do r[i] = v * 2 end\n  return r\nend');
const LSECOND=LH('local function __second(t)\n  local s = {}\n  for i, v in ipairs(t) do s[i] = v end\n  table.sort(s, function(a, b) return a > b end)\n  return s[2]\nend');
D5('cube','math','expr',[{s:'x',d:'3'},'cubed'],['(($x) * ($x) * ($x))','(($x) * ($x) * ($x))','(($x) * ($x) * ($x))','(($x) * ($x) * ($x))','(($x) * ($x) * ($x))']);
D5('avg2','math','expr',['average of',{s:'a',d:'4'},'and',{s:'b',d:'9'}],['(($a + $b) / 2)','(($a + $b) / 2)','(($a + $b) / 2)','(($a + $b) / 2.0)','(($a + $b) / 2)']);
D5('isdiv','math','expr',[{s:'a',d:'12'},'can be divided by',{s:'b',d:'3'}],['($a % $b === 0)','($a % $b == 0)','($a % $b == 0)','($a % $b == 0)','($a % $b === 0)']);
D5('nearest','math','expr',['round',{s:'x',d:'37'},'to the nearest',{s:'m',d:'5'}],['(Math.floor($x / $m + 0.5) * $m)','(__import__("math").floor($x / $m + 0.5) * $m)','(math.floor($x / $m + 0.5) * $m)','((($x) / (($m) * 1.0) + 0.5).floor * ($m))','((int)floor($x / $m + 0.5) * $m)']);
D5('firstword','text','expr',['first word of',{s:'x',d:'"hello big world"'}],['String($x).trim().split(/\\s+/)[0]','(str($x).split() or [""])[0]','(tostring($x):match("%S+") or "")','(__show($x).split.first || "")','explode(" ", trim(__show($x)))[0]'],SH);
D5('lastword','text','expr',['last word of',{s:'x',d:'"hello big world"'}],['String($x).trim().split(/\\s+/).pop()','(str($x).split() or [""])[-1]','(tostring($x):match("(%S+)%s*$") or "")','(__show($x).split.last || "")','array_slice(explode(" ", trim(__show($x))), -1)[0]'],SH);
D5('caesar','text','expr',['secret code: shift letters of',{s:'x',d:'"Hello"'},'by',{s:'n',d:'3'}],['__caesar($x, $n)','__caesar($x, $n)','__caesar($x, $n)','__caesar($x, $n)','__caesar($x, $n)'],CAESAR);
D5('sumsq','list','expr',['sum of squares of',{s:'x',d:'items'}],['$x.reduce((a, v) => a + v * v, 0)','sum(v * v for v in $x)','__sumsq($x)','$x.sum { |v| v * v }','array_sum(array_map(fn($v) => $v * $v, $x))'],LSUMSQ);
D5('evens','list','expr',['only the even numbers in',{s:'x',d:'items'}],['$x.filter((v) => v % 2 === 0)','[v for v in $x if v % 2 == 0]','__evens($x)','$x.select(&:even?)','array_values(array_filter($x, fn($v) => $v % 2 == 0))'],LEVENS);
D5('doubled','list','expr',['every number in',{s:'x',d:'items'},'doubled'],['$x.map((v) => v * 2)','[v * 2 for v in $x]','__doubled($x)','$x.map { |v| v * 2 }','array_map(fn($v) => $v * 2, $x)'],LDOUBLED);
D5('secondbig','list','expr',['second biggest item in',{s:'x',d:'items'}],['[...$x].sort((a, b) => b - a)[1]','sorted($x, reverse=True)[1]','__second($x)','$x.sort.reverse[1]','(function($a) { rsort($a); return $a[1]; })($x)'],LSECOND);
function exCalc(){const g=id=>N('tonum',{},{x:N('uiget',{id:id})});
  const op=(b,o)=>N('uiwhen',{id:b,kind:'click'},{},[N('uiset',{id:'res1'},{v:N('arith',{op:o},{a:g('a1'),b:g('b1')})})]);
  return {main:[
  N('uititle',{},{t:'"Calculator"'}),N('uiinput',{id:'a1'},{t:'"First number"'}),N('uiinput',{id:'b1'},{t:'"Second number"'}),
  N('uibutton',{id:'add2'},{t:'"+"'}),N('uibutton',{id:'sub2'},{t:'"-"'}),N('uibutton',{id:'mul2'},{t:'"x"'}),
  N('uiheading',{id:'res1'},{t:'"="'}),
  N('uiloop',{},{},[op('add2','+'),op('sub2','−'),op('mul2','×')])]};}
function exCatch(){return {main:[
  N('setvar',{name:'bx'},{val:'200'}),N('setvar',{name:'by'},{val:'0'}),N('setvar',{name:'score'},{val:'0'}),
  N('forrange',{i:'frame'},{a:'1',b:'200'},[
    N('dclear'),
    N('if',{},{cond:N('kheld',{key:'Left'})},[N('changevar',{name:'bx'},{val:'-8'})]),
    N('if',{},{cond:N('kheld',{key:'Right'})},[N('changevar',{name:'bx'},{val:'8'})]),
    N('changevar',{name:'by'},{val:'6'}),
    N('if',{},{cond:'by > 300'},[N('setvar',{name:'by'},{val:'0'}),N('changevar',{name:'score'},{val:'1'})]),
    N('dcircle',{},{x:'200',y:'by',r:'12',c:'"#ff7a45"'}),
    N('drect',{},{x:'bx',y:'300',w:'80',h:'12',c:'"#4ade80"'}),
    N('dtext',{},{t:'score',x:'10',y:'20',c:'"#ffffff"'}),
    N('dframe'),N('wait',{},{n:'0.03'})])]};}
function exSnake(){
  const key=(k,a,b)=>N('if',{},{cond:N('kheld',{key:k})},[N('setvar',{name:'dx'},{val:a}),N('setvar',{name:'dy'},{val:b})]);
  const wrap=(v,lo,hi)=>[N('if',{},{cond:v+' < 0'},[N('setvar',{name:v},{val:hi})]),N('if',{},{cond:v+' > '+hi},[N('setvar',{name:v},{val:'0'})])];
  return {main:[
  N('mklist',{name:'xs'},{items:'5, 6, 7'}),N('mklist',{name:'ys'},{items:'8, 8, 8'}),
  N('setvar',{name:'hx'},{val:'7'}),N('setvar',{name:'hy'},{val:'8'}),N('setvar',{name:'dx'},{val:'1'}),N('setvar',{name:'dy'},{val:'0'}),
  N('setvar',{name:'fx'},{val:'15'}),N('setvar',{name:'fy'},{val:'4'}),N('setvar',{name:'score'},{val:'0'}),
  N('forrange',{i:'frame'},{a:'1',b:'400'},[
    key('Left','-1','0'),key('Right','1','0'),key('Up','0','-1'),key('Down','0','1'),
    N('changevar',{name:'hx'},{val:'dx'}),N('changevar',{name:'hy'},{val:'dy'})].concat(wrap('hx','0','23'),wrap('hy','0','15'),[
    N('push',{name:'xs'},{val:'hx'}),N('push',{name:'ys'},{val:'hy'}),
    N('ifelse',{},{cond:N('logicop',{op:'and'},{a:'hx == fx',b:'hy == fy'})},[
      N('changevar',{name:'score'},{val:'1'}),N('setvar',{name:'fx'},{val:N('random',{},{a:'0',b:'23'})}),N('setvar',{name:'fy'},{val:N('random',{},{a:'0',b:'15'})})],
      [N('popfirsts',{name:'xs'}),N('popfirsts',{name:'ys'})]),
    N('dclear'),
    N('drect',{},{x:'fx * 20',y:'fy * 20',w:'20',h:'20',c:'"#ff5d5d"'}),
    N('forrange',{i:'k'},{a:'0',b:N('arith',{op:'−'},{a:N('len',{},{x:'xs'}),b:'1'})},[
      N('drect',{},{x:N('arith',{op:'×'},{a:N('item',{name:'xs'},{i:'k'}),b:'20'}),y:N('arith',{op:'×'},{a:N('item',{name:'ys'},{i:'k'}),b:'20'}),w:'19',h:'19',c:'"#4ade80"'})]),
    N('dtext',{},{t:'score',x:'8',y:'18',c:'"#ffffff"'}),
    N('dframe'),N('wait',{},{n:'0.1'})]))]};}
function exTemp(){return {main:[
  N('uititle',{},{t:'"Temperature"'}),N('uiinput',{id:'deg1'},{t:'"Degrees Celsius"'}),N('uibutton',{id:'conv1'},{t:'"Convert to Fahrenheit"'}),N('uiheading',{id:'out1'},{t:'"?"'}),
  N('uiloop',{},{},[N('uiwhen',{id:'conv1',kind:'click'},{},[N('uiset',{id:'out1'},{v:N('c2f',{},{x:N('tonum',{},{x:N('uiget',{id:'deg1'})})})})])])]};}
function exPong(){return {main:[
  N('setvar',{name:'bx'},{val:'240'}),N('setvar',{name:'by'},{val:'40'}),N('setvar',{name:'vx'},{val:'4'}),N('setvar',{name:'vy'},{val:'5'}),N('setvar',{name:'score'},{val:'0'}),
  N('forrange',{i:'frame'},{a:'1',b:'300'},[
    N('dclear'),
    N('changevar',{name:'bx'},{val:'vx'}),N('changevar',{name:'by'},{val:'vy'}),
    N('if',{},{cond:N('logicop',{op:'or'},{a:'bx < 8',b:'bx > 472'})},[N('setvar',{name:'vx'},{val:'0 - vx'})]),
    N('if',{},{cond:'by < 8'},[N('setvar',{name:'vy'},{val:'5'})]),
    N('if',{},{cond:N('logicop',{op:'and'},{a:'by > 290',b:N('between',{},{x:'bx',a:N('arith',{op:'−'},{a:N('mousex'),b:'45'}),b:N('arith',{op:'+'},{a:N('mousex'),b:'45'})})})},[N('setvar',{name:'vy'},{val:'-5'}),N('changevar',{name:'score'},{val:'1'})]),
    N('if',{},{cond:'by > 330'},[N('setvar',{name:'by'},{val:'40'}),N('setvar',{name:'vy'},{val:'5'})]),
    N('dcircle',{},{x:'bx',y:'by',r:'8',c:'"#ffd166"'}),
    N('drect',{},{x:N('arith',{op:'−'},{a:N('mousex'),b:'40'}),y:'302',w:'80',h:'10',c:'"#60a5fa"'}),
    N('dtext',{},{t:'score',x:'10',y:'20',c:'"#ffffff"'}),
    N('dframe'),N('wait',{},{n:'0.02'})])]};}
function exPrimes(){return {main:[
  N('mklist',{name:'found'},{items:''}),
  N('forrange',{i:'n'},{a:'2',b:'60'},[N('if',{},{cond:N('isprime',{},{x:'n'})},[N('push',{name:'found'},{val:'n'})])]),
  PRINT(J('"Primes: "',N('listjoin',{},{x:'found',sep:'", "'}))),
  PRINT(J('"How many: "',N('len',{},{x:'found'}))),
  PRINT(J('"Biggest: "',N('lastitem',{},{x:'found'}))),
  PRINT(J('"Doubled: "',N('listjoin',{},{x:N('mapitems',{op:'×'},{x:'found',y:'2'}),sep:'", "'}))),
  PRINT(J('"Over 40: "',N('listjoin',{},{x:N('filteritems',{op:'>'},{x:'found',y:'40'}),sep:'", "'})))]};}
function exWords(){return {main:[
  N('setvar',{name:'text'},{val:'"the quick brown fox jumps"'}),
  PRINT(J('"Words: "',N('wordcount',{},{x:'text'}))),
  PRINT(J('"Title: "',N('titlecase',{},{x:'text'}))),
  PRINT(J('"Backwards: "',N('revtext',{},{x:'text'}))),
  PRINT(J('"Letter o appears "',N('cnttext',{},{y:'"o"',x:'text'}),'" times"')),
  PRINT(N('fillin',{},{t:'"Shout: {}!"',a:N('upper',{},{x:'text'})}))]};}
function exTip(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Tip calculator',id:'title'}),N('numfield',{ph:'Bill amount',id:'bill'}),N('numfield',{ph:'Tip %',id:'pct'}),N('button',{text:'Work it out',id:'go'}),N('paragraph',{text:'',id:'out'})])],
  css:PAGE_CSS().concat([CARD(),CS('#out',[['font-size','28px'],['font-weight','700'],['margin-top','14px']])]),
  js:[N('onclick',{id:'go'},{},[N('settext',{id:'out'},{v:N('join',{},{a:'"Tip: "',b:N('decimals',{},{x:N('percent',{},{p:N('tonum',{},{x:N('getvalue',{id:'pct'})}),x:N('tonum',{},{x:N('getvalue',{id:'bill'})})}),n:'2'})})})])]};}
function exDice(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Dice roller',id:'title'}),N('paragraph',{text:'?',id:'die'}),N('button',{text:'Roll',id:'roll'})])],
  css:PAGE_CSS().concat([CARD(),CS('#die',[['font-size','96px'],['font-weight','700'],['margin','8px 0 18px']])]),
  js:[N('onclick',{id:'roll'},{},[N('settext',{id:'die'},{v:N('random',{},{a:'1',b:'6'})}),N('beep')])]};}
function exNotes(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Notes pad',id:'title'}),N('textarea',{ph:'Write something',id:'notes'}),N('button',{text:'Save',id:'save'}),N('paragraph',{text:'',id:'msg'})])],
  css:PAGE_CSS().concat([CARD()]),
  js:[N('onload',{},{},[N('setvalue',{id:'notes'},{v:N('loaddata',{key:'notes'},{d:'""'})})]),
    N('onclick',{id:'save'},{},[N('savedata',{key:'notes'},{v:N('getvalue',{id:'notes'})}),N('settext',{id:'msg'},{v:'"Saved!"'})])]};}
function exPalette(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Color palette',id:'title'}),N('box',{id:'c1'}),N('box',{id:'c2'}),N('box',{id:'c3'}),N('button',{text:'New colors',id:'go'})])],
  css:PAGE_CSS().concat([CARD(),CS('#c1',[['bg','#ff7a45'],['height','60px'],['margin','8px 0']]),CS('#c2',[['bg','#4ade80'],['height','60px'],['margin','8px 0']]),CS('#c3',[['bg','#60a5fa'],['height','60px'],['margin','8px 0']])]),
  js:[N('onclick',{id:'go'},{},['c1','c2','c3'].map(i=>N('setstyle',{prop:'background',id:i},{v:N('randcolor')})))]};}
function exQuiz(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Quiz: capital of France?',id:'title'}),N('field',{ph:'Your answer',id:'ans'}),N('button',{text:'Check',id:'chk'}),N('paragraph',{text:'',id:'res'})])],
  css:PAGE_CSS().concat([CARD()]),
  js:[N('onclick',{id:'chk'},{},[N('ifelse',{},{cond:'document.getElementById("ans").value.trim().toLowerCase() === "paris"'},[N('settext',{id:'res'},{v:'"Correct!"'})],[N('settext',{id:'res'},{v:'"Try again"'})])])]};}
/* ---- tree helpers */
function visit(n,fn){fn(n);(n.b||[]).forEach(c=>visit(c,fn));(n.e||[]).forEach(c=>visit(c,fn));Object.values(n.s||{}).forEach(v=>{if(v&&typeof v==='object')visit(v,fn);});}
const KINDS={ui:null,any:null,input:['field','textarea','slider','numfield','datefield','colorpick','selectbox'],canvas:['canvas'],list:['listbox']};
function uiIds(){const out=[];const w=state.ws[state.tab];if(!w||!w.main)return out;w.main.forEach(n=>visit(n,x=>{if(DEFS[x.t].cat==='ui'&&x.v&&x.v.id)out.push(x.v.id);}));return out;}
function webIds(kind){if(kind==='ui')return uiIds();const out=[];const w=state.ws.web;if(!w)return out;const ks=KINDS[kind];w.html.forEach(n=>visit(n,x=>{if(x.v&&x.v.id&&(!ks||ks.indexOf(x.t)>=0))out.push(x.v.id);}));return out;}
function nextId(base){const used=new Set(webIds('any').concat(uiIds()));let n=1;while(used.has(base+n))n++;return base+n;}
function selOpts(p){
  if(p.ids){const l=webIds(p.ids);return l.length?l:['(add an element first)'];}
  if(p.target)return ['body','h1','h2','h3','p','button','input','textarea','ul','li','img','a','canvas'].concat(webIds('any').map(i=>'#'+i),webIds('any').map(i=>'#'+i+':hover'));
  return p.opts.map(x=>Array.isArray(x)?x[0]:x);
}
function newNode(t){
  const d=DEFS[t];const n={t:t,v:{},s:{},b:[],e:[]};
  d.parts.forEach(p=>{
    if(typeof p==='string')return;
    if(p.s)n.s[p.s]=p.d!=null?p.d:'';
    else if(p.f)n.v[p.f]=p.id?nextId(p.base||'el'):(p.d!=null?p.d:'');
    else if(p.o)n.v[p.o]=(p.ids||p.target)?selOpts(p)[0]:(p.d!=null?p.d:selOpts(p)[0]);
  });
  return n;
}
function N(t,v,s,b,e){const n=newNode(t);Object.assign(n.v,v||{});Object.assign(n.s,s||{});n.b=b||[];n.e=e||[];return n;}
function fixList(l){return Array.isArray(l)?l.map(fixNode).filter(Boolean):[];}
function fixNode(n){
  if(!n||typeof n!=='object'||!DEFS[n.t])return null;
  const f=newNode(n.t);
  if(n.v&&typeof n.v==='object')Object.keys(f.v).forEach(k=>{if(n.v[k]!=null)f.v[k]=String(n.v[k]);});
  Object.keys(f.s).forEach(k=>{const v=n.s?n.s[k]:undefined;if(v&&typeof v==='object')f.s[k]=fixNode(v)||'';else if(v!=null)f.s[k]=String(v);});
  f.b=fixList(n.b);f.e=fixList(n.e);if(n.off)f.off=true;if(n.fold)f.fold=true;return f;
}

/* ---- code generation */
const PHPKW=new Set(['true','false','null','and','or','xor','PHP_EOL','M_PI','NAN','INF']);
function xlate(code,lang){
  if(lang==='js')return code;
  if(lang==='rb')return code.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((s,i)=>i%2?s:s.replace(/\bnull\b/g,'nil')).join('');
  if(lang==='php')return code.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((s,i)=>i%2?s:s.replace(/\bnot\b/g,'!').replace(/(\$|\.|->|::)?\b([A-Za-z_]\w*)\b(?!\s*\()/g,(m,pre,id)=>pre||PHPKW.has(id)||/^[A-Z_0-9]+$/.test(id)?m:'$'+id)).join('');
  return code.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((seg,i)=>{
    if(i%2)return seg;
    if(lang==='py')return seg.replace(/\btrue\b/g,'True').replace(/\bfalse\b/g,'False').replace(/\bnull\b/g,'None').replace(/&&/g,' and ').replace(/\|\|/g,' or ').replace(/!(?!=)/g,'not ');
    return seg.replace(/\bnull\b/g,'nil').replace(/!=/g,'~=').replace(/&&/g,' and ').replace(/\|\|/g,' or ').replace(/!/g,'not ').replace(/\*\*/g,'^');
  }).join('');
}
function fieldCode(node,k,lang){
  if(lang==='rb'&&k==='lib'){const s=String(node.v[k]||'');return s.charAt(0).toUpperCase()+s.slice(1);}
  if(lang==='php'&&k==='params')return String(node.v[k]==null?'':node.v[k]).replace(/\b[A-Za-z_]\w*\b/g,m=>'$'+m);
  const d=DEFS[node.t];const p=d.parts.find(x=>x.f===k||x.o===k);const v=String(node.v[k]==null?'':node.v[k]);
  if(p&&p.o){const t=(p.opts||[]).find(x=>Array.isArray(x)&&x[0]===v);if(t){const v=t.length===2?t[1]:t[{js:1,py:2,lua:3,rb:4,php:5}[lang]];return v!==undefined?v:(lang==='php'?t[1]:t[2]);}return v;}
  if(p&&(p.html||p.attr)){let s=v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');if(p.attr)s=s.replace(/"/g,'&quot;');return s;}
  return v;
}
function unwrap(s){
  if(s[0]!=='('||s[s.length-1]!==')')return s;
  let depth=0,q=null;
  for(let i=0;i<s.length;i++){const c=s[i];
    if(q){if(c==='\\')i++;else if(c===q)q=null;continue;}
    if(c==='"'||c==="'"||c==='`'){q=c;continue;}
    if(c==='(')depth++;else if(c===')'){depth--;if(depth===0&&i<s.length-1)return s;}}
  return s.slice(1,-1);
}
function isBare(tm,k){return new RegExp('(?:^|[(,]\\s?|=\\s|return\\s|:\\s|if\\s|while\\s)\\$'+k+'(?!\\w)(?=\\)|;|,|\\n|:|$|\\sthen|\\sdo)','m').test(tm);}
function slotCode(node,k,lang,ctx){
  const v=node.s[k];const p=DEFS[node.t].parts.find(x=>x.s===k);
  if(v&&typeof v==='object'){const r=genExpr(v,lang,ctx);const tm=tmpl(DEFS[node.t],lang);return tm!=null&&isBare(tm,k)?unwrap(r):r;}
  const t=String(v==null?'':v).trim();
  if(!t)return p&&p.opt?'':({js:'null',py:'None',lua:'nil'}[lang]);
  return xlate(t,lang);
}
function subst(tm,node,lang,ctx){
  return tm.replace(/\$(\w+)/g,(m,k)=>{if(k in node.s)return slotCode(node,k,lang,ctx);if(k in node.v)return fieldCode(node,k,lang);return m;});
}
function tmpl(d,lang){return d.gen[lang]!=null?d.gen[lang]:d.gen.w;}
function genExpr(node,lang,ctx){
  const d=DEFS[node.t];if(d.imp&&d.imp[lang])ctx.imports.add(d.imp[lang]);if(d.helper&&d.helper[lang])ctx.helpers.add(d.helper[lang]);
  const tm=tmpl(d,lang);return tm==null?'':subst(tm,node,lang,ctx);
}
function genNode(node,lang,ctx){
  if(node.off)return [];
  const d=DEFS[node.t];const tm=tmpl(d,lang);if(tm==null)return [];
  if(d.imp&&d.imp[lang])ctx.imports.add(d.imp[lang]);if(d.helper&&d.helper[lang])ctx.helpers.add(d.helper[lang]);
  const ind=lang==='py'?'    ':'  ';const out=[];
  tm.split('\n').forEach(line=>{
    const m=line.match(/^(\s*)\$(body|else|guard)\s*$/);
    if(!m){out.push({s:subst(line,node,lang,ctx),n:node});return;}
    if(m[2]==='guard'){if(ctx.guard)out.push({s:m[1]+ind+'if (++__g > 1000000) throw new Error("Loop ran too long");',n:node});return;}
    let sub=[];(m[2]==='body'?node.b:node.e).forEach(k=>{sub=sub.concat(genNode(k,lang,ctx));});
    if(!sub.length&&lang==='py')sub=[{s:'pass',n:node}];
    sub.forEach(x=>out.push({s:m[1]+ind+x.s,n:x.n}));
  });
  return out;
}
function genList(list,lang,ctx){let o=[];list.forEach(n=>{o=o.concat(genNode(n,lang,ctx));});return o;}
function genProgramMap(lang,list,guard){
  const ctx={imports:new Set(),helpers:new Set(),guard:!!guard};const body=genList(list,lang,ctx);
  const parts=[];
  if(ctx.imports.size)parts.push(Array.from(ctx.imports).join('\n'));
  if(ctx.helpers.size)parts.push(Array.from(ctx.helpers).join('\n\n'));
  const pre=(guard?'var __g=0;\n':'')+parts.join('\n\n')+(parts.length?'\n\n':'');
  const start=pre.split('\n').length-1;
  return {code:pre+body.map(l=>l.s).join('\n'),nodes:new Array(start).fill(null).concat(body.map(l=>l.n))};
}
function genProgram(lang,list,guard){return genProgramMap(lang,list,guard).code;}
function errorLine(lang,text){
  let m=null;
  if(lang==='py'){const all=Array.from(String(text).matchAll(/(?:main\.py|<exec>)", line (\d+)/g));if(all.length)m=all[all.length-1];}
  else if(lang==='lua')m=String(text).match(/main\.lua:(\d+):/);
  else m=String(text).match(/main\.js:(\d+)/);
  return m?parseInt(m[1],10):0;
}
function scanNames(ws){
  const vars=new Set(),fns=new Map();
  Object.keys(ws).forEach(k=>ws[k].forEach(n=>visit(n,x=>{
    if((x.t==='setvar'||x.t==='mklist'||x.t==='mkdict')&&x.v.name)vars.add(x.v.name);
    if(x.t==='uselib'&&x.v.alias)vars.add(x.v.alias);
    if((x.t==='forrange'||x.t==='repeat')&&x.v.i)vars.add(x.v.i);
    if(x.t==='foreach'&&x.v.item)vars.add(x.v.item);
    if(x.t==='foreachkey'&&x.v.key)vars.add(x.v.key);
    if(x.t==='def'&&x.v.name){fns.set(x.v.name,x.v.params||'');String(x.v.params||'').split(',').forEach(a=>{a=a.trim();if(a)vars.add(a);});}
  })));
  return {vars:Array.from(vars),fns:Array.from(fns,e=>({name:e[0],params:e[1]}))};
}
function nodeAtLine(map,line){return (map&&map.nodes[line-1])||null;}
function errorLines(lang,text){
  const out=[];let m;text=String(text);
  if(lang==='py'){const re=/(?:main\.py|<exec>)", line (\d+)/g;while((m=re.exec(text)))out.push(+m[1]);return out.reverse();}
  if(lang==='lua'){const re=/main\.lua:(\d+):/g;while((m=re.exec(text)))out.push(+m[1]);return out;}
  if(lang==='rb'){const re=/main\.rb:(\d+)/g;while((m=re.exec(text)))out.push(+m[1]);return out;}
  if(lang==='php'){const re=/main\.php(?: on line |:)(\d+)|on line (\d+)/g;while((m=re.exec(text)))out.push(+(m[1]||m[2]));return out;}
  const re=/main\.js:(\d+)/g;while((m=re.exec(text)))out.push(+m[1]);return out;
}
function genWeb(guard){
  const w=state.ws.web;const ctx={imports:new Set(),helpers:new Set(),guard:!!guard};
  const js=genList(w.js,'js',ctx).map(l=>l.s).join('\n');
  const html=genList(w.html,'js',ctx).map(l=>l.s).join('\n'),css=genList(w.css,'js',ctx).map(l=>l.s).join('\n');
  const all=(ctx.helpers.size?Array.from(ctx.helpers).join('\n\n')+(js?'\n\n':''):'')+js;
  return {html:html,css:css,js:(guard&&all?'var __g=0;\n':'')+all};
}
function indentBlock(s,n){return s?s.split('\n').map(l=>' '.repeat(n)+l).join('\n'):'';}
function safe(s){return s.replace(/<\/script/gi,'<\\/script');}
function webFiles(){
  const p=genWeb(false);
  const html=['<!DOCTYPE html>','<html lang="en">','<head>','  <meta charset="utf-8">','  <meta name="viewport" content="width=device-width, initial-scale=1">','  <title>My Nexo page</title>',p.css?'  <link rel="stylesheet" href="style.css">':'','</head>','<body>',indentBlock(p.html,2),p.js?'  <script src="script.js"><\/script>':'','</body>','</html>'].filter(x=>x!=='').join('\n')+'\n';
  return [{name:'index.html',content:html},{name:'style.css',content:p.css+'\n'},{name:'script.js',content:p.js+'\n'}];
}
function fullDoc(p,bridge){
  return ['<!DOCTYPE html>','<html lang="en">','<head>','  <meta charset="utf-8">','  <meta name="viewport" content="width=device-width, initial-scale=1">','  <title>My Nexo page</title>',
    bridge?'  <script>'+bridge+'<\/script>':'',
    p.css?'  <style>\n'+indentBlock(p.css,4)+'\n  </style>':'','</head>','<body>',indentBlock(p.html,2),
    p.js?'  <script>\n'+indentBlock(bridge?safe(p.js):p.js,4)+'\n  <\/script>':'','</body>','</html>'].filter(x=>x!=='').join('\n');
}

/* ---- starter programs */
function starterCode(){return {main:[
  N('comment',{text:'Welcome to Nexo Blocks. Drag blocks in from the left.'}),
  N('setvar',{name:'name'},{val:'"Nexo"'}),
  N('print',{},{val:N('join',{},{a:'"Hello, "',b:N('getvar',{name:'name'})})}),
  N('repeat',{i:'i'},{n:'3'},[N('print',{},{val:N('join',{},{a:'"Round "',b:'i + 1'})})]),
  N('def',{name:'square',params:'n'},{},[N('ret',{},{val:'n * n'})]),
  N('print',{},{val:N('join',{},{a:'"5 squared is "',b:N('callv',{name:'square'},{args:'5'})})})
]};}
function starterWeb(){return {
  html:[N('box',{id:'card'},{},[
    N('heading',{level:'1',text:'Click counter',id:'title'}),
    N('paragraph',{text:'Count: 0',id:'countText'}),
    N('button',{text:'Add one',id:'addBtn'})])],
  css:[
    N('style',{target:'body'},{},[N('bgcolor',{c:'#12141b'}),N('txtcolor',{c:'#f4f4f6'}),N('prop',{prop:'font-family',val:'system-ui, sans-serif'}),N('prop',{prop:'margin',val:'0'}),N('prop',{prop:'min-height',val:'100vh'}),N('prop',{prop:'display',val:'flex'}),N('prop',{prop:'align-items',val:'center'}),N('prop',{prop:'justify-content',val:'center'})]),
    N('style',{target:'#card'},{},[N('bgcolor',{c:'#1f2333'}),N('prop',{prop:'padding',val:'28px 36px'}),N('prop',{prop:'border-radius',val:'18px'}),N('prop',{prop:'text-align',val:'center'})]),
    N('style',{target:'#addBtn'},{},[N('bgcolor',{c:'#ff7a45'}),N('txtcolor',{c:'#1a0d06'}),N('prop',{prop:'border',val:'none'}),N('prop',{prop:'padding',val:'10px 20px'}),N('prop',{prop:'border-radius',val:'10px'}),N('prop',{prop:'font-size',val:'16px'}),N('prop',{prop:'cursor',val:'pointer'})])],
  js:[
    N('setvar',{name:'count'},{val:'0'}),
    N('onclick',{id:'addBtn'},{},[N('changevar',{name:'count'},{val:'1'}),N('settext',{id:'countText'},{v:N('join',{},{a:'"Count: "',b:N('getvar',{name:'count'})})})])]
};}
const J=(...p)=>p.reduce((a,b)=>N('join',{},{a:a,b:b}));
const PRINT=(v)=>N('print',{},{val:v});
function exFizz(){return {main:[
  N('comment',{text:'Fizz on 3, Buzz on 5, FizzBuzz on both'}),
  N('forrange',{i:'i'},{a:'1',b:'30'},[
    N('ifelse',{},{cond:'i % 15 == 0'},[PRINT('"FizzBuzz"')],[
      N('ifelse',{},{cond:'i % 3 == 0'},[PRINT('"Fizz"')],[
        N('ifelse',{},{cond:'i % 5 == 0'},[PRINT('"Buzz"')],[PRINT('i')])])])])]};}
function exGuess(){return {main:[
  N('setvar',{name:'target'},{val:N('random',{},{a:'1',b:'100'})}),
  N('setvar',{name:'guess'},{val:'0'}),
  N('setvar',{name:'tries'},{val:'0'}),
  PRINT('"I am thinking of a number from 1 to 100"'),
  N('while',{},{cond:'guess != target'},[
    N('setvar',{name:'guess'},{val:N('tonum',{},{x:N('ask',{},{p:'"Your guess? "'})})}),
    N('changevar',{name:'tries'},{val:'1'}),
    N('ifelse',{},{cond:'guess < target'},[PRINT('"Higher"')],[
      N('ifelse',{},{cond:'guess > target'},[PRINT('"Lower"')],[PRINT('"Correct!"')])])]),
  PRINT(J('"You got it in "','tries','" tries"'))]};}
function exTimes(){return {main:[
  N('setvar',{name:'n'},{val:N('tonum',{},{x:N('ask',{},{p:'"Which times table? "'})})}),
  N('forrange',{i:'k'},{a:'1',b:'10'},[PRINT(J('n','" x "','k','" = "','n * k'))])]};}
function exLists(){return {main:[
  N('mklist',{name:'nums'},{items:'5, 3, 9, 1'}),
  N('sort',{name:'nums'}),
  PRINT(J('"Sorted: "',N('listjoin',{},{x:'nums',sep:'", "'}))),
  PRINT(J('"Count: "',N('len',{},{x:'nums'}))),
  N('setvar',{name:'total'},{val:'0'}),
  N('foreach',{item:'n'},{list:'nums'},[N('changevar',{name:'total'},{val:'n'})]),
  PRINT(J('"Total: "','total'))]};}
const CS=(t,l)=>N('style',{target:t},{},l.map(p=>p[0]==='bg'?N('bgcolor',{c:p[1]}):p[0]==='fg'?N('txtcolor',{c:p[1]}):N('prop',{prop:p[0],val:p[1]})));
const PAGE_CSS=()=>[
  CS('body',[['bg','#12141b'],['fg','#f4f4f6'],['font-family','system-ui, sans-serif'],['margin','0'],['min-height','100vh'],['display','flex'],['align-items','center'],['justify-content','center']]),
  CS('button',[['bg','#ff7a45'],['fg','#1a0d06'],['border','none'],['padding','10px 20px'],['border-radius','10px'],['font-size','16px'],['cursor','pointer']]),
  CS('input',[['bg','#12141b'],['fg','#f4f4f6'],['border','1px solid #3a4160'],['padding','10px'],['border-radius','8px'],['font-size','16px']])];
const CARD=(x)=>CS('#card',[['bg','#1f2333'],['padding','28px 36px'],['border-radius','18px'],['text-align','center']].concat(x||[]));
function exTodo(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'1',text:'To-do',id:'title'}),N('field',{ph:'What needs doing?',id:'task'}),N('button',{text:'Add',id:'addBtn'}),N('listbox',{id:'tasks'})])],
  css:PAGE_CSS().concat([CARD([['min-width','300px']]),CS('#tasks',[['text-align','left'],['padding','0 0 0 20px'],['margin','18px 0 0']])]),
  js:[N('onclick',{id:'addBtn'},{},[N('addlist',{id:'tasks'},{v:N('getvalue',{id:'task'})}),N('setvalue',{id:'task'},{v:'""'})])]};}
function exColor(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'1',text:'Color tester',id:'title'}),N('paragraph',{text:'Type a color name or hex code',id:'hint'}),N('field',{ph:'tomato or #3b82f6',id:'colorIn'}),N('box',{id:'swatch'})])],
  css:PAGE_CSS().concat([CARD(),CS('#swatch',[['bg','#2a3042'],['width','260px'],['height','140px'],['border-radius','12px'],['margin','18px auto 0']])]),
  js:[N('onchange',{id:'colorIn'},{},[N('setstyle',{prop:'background',id:'swatch'},{v:N('getvalue',{id:'colorIn'})})])]};}
function exGame(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Arrow keys move the square',id:'title'}),N('canvas',{w:'480',h:'320',id:'game'})])],
  css:PAGE_CSS().concat([CARD(),CS('#game',[['bg','#0f1219'],['border-radius','12px']])]),
  js:[N('setvar',{name:'x'},{val:'200'}),N('setvar',{name:'y'},{val:'140'}),
    N('onkey',{key:'Left arrow'},{},[N('changevar',{name:'x'},{val:'-10'})]),
    N('onkey',{key:'Right arrow'},{},[N('changevar',{name:'x'},{val:'10'})]),
    N('onkey',{key:'Up arrow'},{},[N('changevar',{name:'y'},{val:'-10'})]),
    N('onkey',{key:'Down arrow'},{},[N('changevar',{name:'y'},{val:'10'})]),
    N('frame',{},{},[N('clearcanvas',{id:'game'}),N('drawrect',{id:'game',c:'#ff7a45'},{x:'x',y:'y',w:'40',h:'40'})])]};}
function exStopwatch(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'Stopwatch',id:'title'}),N('paragraph',{text:'0',id:'time'}),N('button',{text:'Reset',id:'resetBtn'})])],
  css:PAGE_CSS().concat([CARD(),CS('#time',[['font-size','56px'],['font-weight','700'],['margin','12px 0 20px']])]),
  js:[N('setvar',{name:'seconds'},{val:'0'}),
    N('every',{n:'1'},{},[N('changevar',{name:'seconds'},{val:'1'}),N('settext',{id:'time'},{v:N('getvar',{name:'seconds'})})]),
    N('onclick',{id:'resetBtn'},{},[N('setvar',{name:'seconds'},{val:'0'}),N('settext',{id:'time'},{v:'"0"'})])]};}
function exSpiral(){
  const X=N('arith',{op:'+'},{a:'240',b:N('arith',{op:'\u00d7'},{a:'i * 2.5',b:N('mathfn',{fn:'cos'},{x:'i / 6'})})});
  const Y=N('arith',{op:'+'},{a:'160',b:N('arith',{op:'\u00d7'},{a:'i * 1.6',b:N('mathfn',{fn:'sin'},{x:'i / 6'})})});
  return {main:[N('dclear'),N('forrange',{i:'i'},{a:'0',b:'90'},[N('dcircle',{},{x:X,y:Y,r:'6',c:N('randcolor')})])]};}
function exBounce(){return {main:[
  N('setvar',{name:'x'},{val:'60'}),N('setvar',{name:'dx'},{val:'5'}),
  N('forrange',{i:'frame'},{a:'1',b:'150'},[
    N('dclear'),
    N('dcircle',{},{x:'x',y:'160',r:'28',c:'"#ff7a45"'}),
    N('changevar',{name:'x'},{val:'dx'}),
    N('if',{},{cond:N('logicop',{op:'or'},{a:'x > 450',b:'x < 30'})},[N('setvar',{name:'dx'},{val:'0 - dx'})]),
    N('dframe'),N('wait',{},{n:'0.02'})])]};}
function exPhone(){return {main:[
  N('mkdict',{name:'book'}),
  N('dset',{name:'book'},{k:'"Ada"',v:'"555-0101"'}),
  N('dset',{name:'book'},{k:'"Linus"',v:'"555-0202"'}),
  N('dset',{name:'book'},{k:'"Grace"',v:'"555-0303"'}),
  N('foreachkey',{key:'person',name:'book'},{},[PRINT(J('person','": "',N('dget',{name:'book'},{k:'person'})))]),
  N('if',{},{cond:N('dhas',{name:'book'},{k:'"Ada"'})},[PRINT('"Ada is in the book"')])]};}
function exFuncs(){return {main:[
  N('def',{name:'greet',params:'who'},{},[PRINT(J('"Hello, "','who','"!"'))]),
  N('def',{name:'square',params:'n'},{},[N('ret',{},{val:'n * n'})]),
  N('call',{name:'greet'},{args:'"Nexo"'}),
  N('forrange',{i:'k'},{a:'1',b:'5'},[PRINT(J('k','" squared is "',N('callv',{name:'square'},{args:'k'})))]),
  PRINT(J('"The time is "',N('now')))]};}
function exMemory(){return {
  html:[N('box',{id:'card'},{},[N('heading',{level:'2',text:'You have clicked',id:'title'}),N('paragraph',{text:'0',id:'count'}),N('button',{text:'Click me',id:'btn'}),N('paragraph',{text:'Close and reopen: the count is remembered.',id:'note'})])],
  css:PAGE_CSS().concat([CARD(),CS('#count',[['font-size','56px'],['font-weight','700'],['margin','8px 0 18px']])]),
  js:[N('setvar',{name:'clicks'},{val:N('loaddata',{key:'clicks'},{d:'0'})}),
    N('settext',{id:'count'},{v:N('getvar',{name:'clicks'})}),
    N('onclick',{id:'btn'},{},[N('changevar',{name:'clicks'},{val:'1'}),N('settext',{id:'count'},{v:N('getvar',{name:'clicks'})}),N('savedata',{key:'clicks'},{v:N('getvar',{name:'clicks'})}),N('beep',{},{hz:'660',ms:'80'})])]};}
function exToolbox(){return {main:[
  N('uselib',{mod:'math',alias:'math'}),
  N('mklist',{name:'nums'},{items:'4, 8, 15, 16, 23, 42'}),
  PRINT(J('"Sum: "',N('listsum',{},{x:'nums'}))),
  PRINT(J('"Average: "',N('listavg',{},{x:'nums'}))),
  PRINT(J('"Biggest: "',N('listmm',{fn:'max'},{x:'nums'}))),
  N('setvar',{name:'root'},{val:N('libcallx',{lib:'math',fn:'sqrt'},{args:'16'})}),
  PRINT(J('"Square root of 16: "','root')),
  PRINT(J('"As JSON: "',N('tojson',{},{x:'nums'}))),
  N('forrange',{i:'n'},{a:'1',b:'3'},[PRINT(N('ternary',{},{c:N('isEven',{},{x:'n'}),a:'"even"',b:'"odd"'}))])]};}
function exConfetti(){return {
  html:[N('weblib',{lib:'Confetti'}),N('box',{id:'card'},{},[N('heading',{level:'2',text:'Party time',id:'title'}),N('button',{text:'Celebrate',id:'btn'})])],
  css:PAGE_CSS().concat([CARD()]),
  js:[N('onclick',{id:'btn'},{},[N('rawcode',{js:'confetti({ particleCount: 140, spread: 80 })'})])]};}
function exShapes(){return {main:[
  N('dbg',{c:'#101820'}),N('dclear'),
  N('dtri',{},{x1:'240',y1:'40',x2:'160',y2:'170',x3:'320',y3:'170',c:'"#ffd166"'}),
  N('doval',{},{x:'240',y:'240',rx:'110',ry:'34',c:'"#4cc9f0"'}),
  N('dring',{},{x:'240',y:'125',r:'26',c:'"#ef476f"',w:'5'}),
  N('dorect',{},{x:'20',y:'20',w:'440',h:'280',c:'"#ffffff"',t:'2'}),
  N('dfont',{},{n:'24'}),
  N('dtext',{},{t:'"Shapes!"',x:'190',y:'295',c:'"#ffffff"'}),
  N('dframe')]};}
const EXAMPLES={
  code:[
    {id:'tour',name:'Hello tour',desc:'Variables, a loop and a function',build:starterCode},
    {id:'fizz',name:'FizzBuzz',desc:'The classic counting puzzle',build:exFizz},
    {id:'guess',name:'Guess the number',desc:'A game that asks for input while it runs',build:exGuess},
    {id:'times',name:'Times table',desc:'Ask for a number and print its table',build:exTimes},
    {id:'lists',name:'List tools',desc:'Sort a list, count it, add it up',build:exLists},
    {id:'funcs',name:'Functions',desc:'Define your own blocks and call them',build:exFuncs},
    {id:'spiral',name:'Color spiral',desc:'Draws a spiral of random-colored dots',build:exSpiral},
    {id:'bounce',name:'Bouncing ball',desc:'A drawing animation with show frame',build:exBounce},
    {id:'phone',name:'Phone book',desc:'A dictionary of names and numbers',build:exPhone},
    {id:'toolbox',name:'Toolbox',desc:'Many new blocks plus a library import',build:exToolbox},
    {id:'shapes',name:'Shapes',desc:'Triangle, oval, ring and outline',build:exShapes},
    {id:'app',name:'Window app',desc:'Buttons, text boxes and a slider in a window',build:exApp},
    {id:'counter',name:'Counter window',desc:'Plus and reset buttons',build:exCounter},
    {id:'todowin',name:'To-do window',desc:'A text box, a button and a list',build:exTodoWin},
    {id:'calc',name:'Calculator window',desc:'Two boxes and operator buttons',build:exCalc},
    {id:'catch',name:'Catch game',desc:'Hold the arrow keys to move the paddle',build:exCatch},
    {id:'snake',name:'Snake game',desc:'Arrow keys steer, lists hold the body',build:exSnake},
    {id:'temp',name:'Temperature window',desc:'Type degrees, press a button',build:exTemp},
    {id:'pong',name:'Pong (mouse)',desc:'Move the mouse over the drawing to bounce the ball',build:exPong},
    {id:'primes',name:'Primes',desc:'Find primes, then map and filter them',build:exPrimes},
    {id:'words',name:'Word tools',desc:'Count, reverse and reshape text',build:exWords}],
  web:[
    {id:'click',name:'Click counter',desc:'A button that counts clicks',build:starterWeb},
    {id:'todo',name:'To-do list',desc:'Type a task, press Add, it joins the list',build:exTodo},
    {id:'color',name:'Color tester',desc:'Type a color and watch the swatch change',build:exColor},
    {id:'game',name:'Moving square',desc:'Canvas with arrow key controls',build:exGame},
    {id:'stopwatch',name:'Stopwatch',desc:'A timer that ticks every second',build:exStopwatch},
    {id:'memory',name:'Remembering counter',desc:'Click count that survives closing the app',build:exMemory},
    {id:'confetti',name:'Confetti button',desc:'Loads a library from the web',build:exConfetti},
    {id:'tip',name:'Tip calculator',desc:'Number boxes and a button',build:exTip},
    {id:'dice',name:'Dice roller',desc:'Click to roll a random number',build:exDice},
    {id:'landing',name:'Landing page',desc:'Top bar, card, list, footer',build:exLanding},
    {id:'notes',name:'Notes pad',desc:'Writing that is saved between visits',build:exNotes},
    {id:'palette',name:'Color palette',desc:'Random colors on click',build:exPalette},
    {id:'quiz',name:'Quiz',desc:'Check an answer with if / else',build:exQuiz}]};
function exList(id){return id==='web'?EXAMPLES.web:EXAMPLES.code;}
function starter(id){return exList(id)[0].build();}
function fixWs(id,w){w=w||{};return id==='web'?{html:fixList(w.html),css:fixList(w.css),js:fixList(w.js)}:{main:fixList(w.main)};}
function emptyWs(id){return id==='web'?{html:[],css:[],js:[]}:{main:[]};}

function usableIn(d,tab){
  if(tab==='web')return d.lanes.some(l=>l==='html'||l==='css'||l==='js'||l==='prop');
  const t=TABS.find(x=>x.id===tab);
  return d.lanes.indexOf('main')>=0&&(!t||tmpl(d,t.lang)!=null);
}
