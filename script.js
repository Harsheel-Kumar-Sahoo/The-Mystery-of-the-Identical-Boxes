const $=(s,e=document)=>e.querySelector(s);
function h(tag,props={},...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids.flat(3));return e}
const btn=(t,f,p={})=>h('button',{type:'button',textContent:t,onclick:f,...p});
const say=()=>{const e=h('p');e.setAttribute('role','status');return e};
const tell=(e,t,good)=>{e.textContent=t;e.className=good===undefined?'':good?'ok':'no'};
/* every activity gets a Reset button */
function act(page,title,draw){const body=h('div');const go=()=>{body.replaceChildren();draw(body,go)};
  page.append(h('section',{className:'panel'},h('h2',{textContent:title}),body,btn('Reset',go)));go()}
const text=(page,title,...ps)=>page.append(h('section',{className:'panel'},h('h2',{textContent:title}),ps.map(p=>typeof p=='string'?h('p',{textContent:p}):p)));

function scale(el){const beam=h('div',{className:'beam'}),L=h('div',{className:'pan'}),R=h('div',{className:'pan'});
  el.append(h('div',{className:'scale'},beam,L,R));
  return{L,R,tilt(d){const s=Math.sign(d);beam.style.transform=`rotate(${-7*s}deg)`;L.style.transform=`translateY(${18*s}px)`;R.style.transform=`translateY(${-18*s}px)`}}}
const IDS=[...'ABCDEF'];
const weights=()=>{const n=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);return Object.fromEntries(IDS.map((k,i)=>[k,n[i]]))};
/* tap or drag a box, then a pan */
function weigher(el,w,onPair){let sel=null,on=[null,null];
  const rack=h('div',{className:'row'}),msg=say(),s=scale(el),pans=[s.L,s.R];
  const boxes=IDS.map(k=>btn(k,()=>{sel=k;boxes.forEach(b=>b.setAttribute('aria-pressed',b.textContent==k))},{className:'box',draggable:true,ondragstart:e=>{sel=k;e.dataTransfer.setData('text',k)}}));
  function put(i){if(!sel)return tell(msg,'Tap a box first.');if(on[1-i]==sel)on[1-i]=null;on[i]=sel;sel=null;boxes.forEach(b=>b.setAttribute('aria-pressed',false));show()}
  function show(){pans.forEach((p,i)=>p.replaceChildren(h('span',{className:'box hand',textContent:on[i]||''})));
    const[a,b]=on;if(!a||!b){s.tilt(0);return tell(msg,'Put one box on each pan.')}
    s.tilt(w[a]-w[b]);const[x,y]=w[a]>w[b]?[a,b]:[b,a];tell(msg,`${x} is heavier than ${y}.`);onPair&&onPair(a,b,x,y)}
  pans.forEach((p,i)=>{p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label',(i?'Right':'Left')+' pan');p.onclick=()=>put(i);
    p.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();put(i)}};p.ondragover=e=>e.preventDefault();p.ondrop=e=>{e.preventDefault();put(i)}});
  rack.append(...boxes);el.prepend(rack);el.append(msg);show();
  return{clear(){on=[null,null];show()}}}

function quiz(el,q,opts,right,why,done){const m=say();el.append(h('p',{textContent:q}),h('div',{className:'row'},opts.map((o,i)=>btn(o,()=>{const g=i==right;tell(m,(g?'Yes. ':'Not yet. ')+(g?why:'Think about the balance again.'),g);done&&done(g)}))),m)}

function mission(el,heavy){const w=weights(),used=new Set,word=heavy?'heavier':'lighter',Word=heavy?'Heaviest':'Lightest';let kept=null,n=0;
  el.append(h('p',{textContent:`Compare two boxes. Keep the ${word} one. Bring one new box. Repeat until all have had a turn.`}));
  const shelf=h('p',{className:'hand',textContent:`${Word} So Far: none`}),ask=h('div',{className:'row'}),m=say(),tb=h('tbody'),end=h('div');
  const s=weigher(el,w,(a,b,x,y)=>{ask.replaceChildren();if(used.size==6)return;
    if(kept&&!((a==kept&&!used.has(b))||(b==kept&&!used.has(a))))return tell(m,`Use box ${kept} and one new box.`,false);
    tell(m,`Which box will you keep?`);
    ask.append(...[a,b].map(k=>btn('Keep '+k,()=>{if(k!=(heavy?x:y))return tell(m,'Look at the balance again.',false);
      kept=k;used.add(a).add(b);n++;shelf.textContent=`${Word} So Far: ${k}`;tb.append(h('tr',{},h('td',{textContent:`${a} and ${b}`}),h('td',{textContent:k})));
      ask.replaceChildren();tell(m,`Kept ${k}. Comparisons: ${n}.`,true);s.clear();if(used.size==6)finish()})))});
  el.append(ask,m,shelf,h('table',{},h('thead',{},h('tr',{},h('th',{textContent:'Boxes compared'}),h('th',{textContent:'Box kept'}))),tb),end);
  function finish(){quiz(end,`Which letter is the ${Word.toLowerCase()} box?`,IDS,IDS.indexOf(kept),`${kept} is the ${Word.toLowerCase()}.`);
    if(heavy)quiz(end,'Which one word changed in the plan?',['compare','lighter became heavier','repeat'],1,'Only that word changed.');
    else{end.append(h('h3',{textContent:'Pause & Think'}));
      quiz(end,'A box is heavier than your Lightest So Far. Do you keep it?',['Yes','No'],1,'It cannot be the lightest.');
      quiz(end,'The balance tips down on one side. Is that box lighter or heavier?',['Lighter','Heavier'],1,'The heavier side goes down.');
      quiz(end,'Why must every box get a turn?',['To be fair and not miss the lightest','To make the game long'],0,'A box you skip could be the lightest.')}}}

function challenge(el){const w=weights(),log=h('p');let n=0;
  el.append(h('p',{textContent:'Find the two lightest and the two heaviest boxes. Write your plan first.'}),h('h3',{textContent:'My New Plan'}),
    h('ol',{},Array.from({length:8},(_,i)=>h('li',{},h('input',{ariaLabel:'Step '+(i+1)})))));
  weigher(el,w,(a,b,x,y)=>{log.append(h('span',{textContent:`${++n}. ${x} > ${y} (first is heavier). `}))});el.append(log);
  const order=[...IDS].sort((a,b)=>w[a]-w[b]);
  for(const[name,ans]of[['lightest',order.slice(0,2)],['heaviest',order.slice(4)]]){const pick=new Set,m=say();
    el.append(h('p',{textContent:`Tap the two ${name}:`}),h('div',{className:'row'},IDS.map(k=>btn(k,e=>{pick.has(k)?pick.delete(k):pick.add(k);e.target.setAttribute('aria-pressed',pick.has(k))})),
      btn('Check',()=>{const g=pick.size==2&&ans.every(k=>pick.has(k));tell(m,g?`Correct, in ${n} comparisons.`:'Not yet. Test again.',g)})),m)}
  const ex=h('p',{hidden:true,textContent:'Find the lightest (5 comparisons). Set it aside. Find the lightest of the other 5 (4 comparisons). Total: 9. Use “heavier” to find the two heaviest.'});
  el.append(btn('Show an example plan',()=>ex.hidden=false),ex)}

const NAMES={S:'square',C:'circle',T:'triangle'};
const PATH={S:'M4 4h16v16H4z',C:'M12 3a9 9 0 1 0 .1 0z',T:'M12 3 22 21H2z'};
const shape=(k,cross)=>{const b=btn('',cross?()=>{b.classList.toggle('x');b.setAttribute('aria-pressed',b.classList.contains('x'))}:null,{className:'sh',ariaLabel:NAMES[k],disabled:false});
  if(!cross)b.tabIndex=-1;b.innerHTML=`<svg width="28" height="28" viewBox="0 0 24 24" class="ic" style="fill:${k=='S'?'#1F3F52':k=='T'?'#F2A900':'#fff'}"><path d="${PATH[k]}"/></svg>`;return b};
const value=(str,v)=>[...str].reduce((t,k)=>t+v[k],0);
const fill=(pan,str,cross)=>pan.replaceChildren(...[...str].map(k=>shape(k,cross)));
/* two pans a child can fill */
function builder(el,v,kinds,fixedLeft){const side=[fixedLeft||'',''],s=scale(el),m=say();
  const draw=()=>{fill(s.L,side[0]);fill(s.R,side[1]);const d=value(side[0],v)-value(side[1],v);s.tilt(d);
    tell(m,!side[0]&&!side[1]?'Both pans are empty.':d?`Not level. The ${d>0?'left':'right'} side is heavier.`:'Level. Both sides weigh the same.')};
  [0,1].forEach(i=>{if(i==0&&fixedLeft)return;el.append(h('div',{className:'row'},h('span',{textContent:i?'Right:':'Left:'}),
    [...kinds].map(k=>[btn('Add '+NAMES[k],()=>{if(side[i].length<12)side[i]+=k;draw()}),btn('Remove '+NAMES[k],()=>{side[i]=side[i].replace(k,'');draw()})])))});
  el.append(m);draw();return{level:()=>side[1]&&value(side[0],v)==value(side[1],v),right:()=>side[1]}}

const V={S:2,C:1,T:3};
const PZ=[
 {q:'1 square = ? circles',l:'S',r:'CC',a:2,hint:'Count the circles.'},
 {q:'2 squares = ? circles',l:'SS',r:'CCCC',a:4,hint:'Each square is 2 circles.'},
 {q:'3 squares = ? circles',l:'SSS',r:'CCCCCC',a:6,hint:'Count in twos.'},
 {q:'Cross out 3 circles from each side. 1 square = ? circles',l:'SCCC',r:'CCCCC',a:2,cross:1,hint:'Tap circles to cross them out.'},
 {q:'Cross out 4 circles from each side. 2 squares = 4 circles. So 1 square = ? circles',l:'SSCCCC',r:'CCCCCCCC',a:2,cross:1,hint:'Share 4 circles between 2 squares.'},
 {q:'Add circles to make it level.',l:'SC',build:3,hint:'A square is 2 circles. Then add 1 more.'},
 {q:'Add circles to make it level.',l:'SSCC',build:6,hint:'4 circles for the squares, then 2 more.'},
 {q:'1 triangle = 3 circles. Fill in circles for 1, 2, 3 and 4 triangles.',l:'T',r:'CCC',table:[3,6,9,12],hint:'Count in threes.'},
 {q:'1 square = 2 circles. Which balances stay level? Choose, then Check.',pick:1,hint:'Change each square into 2 circles.'}];
let at=0;
function puzzle(el){const p=PZ[at],m=say();let check,show,s,b,inputs=[],picks=[],pair=[];
  el.append(h('progress',{max:PZ.length,value:at+1,ariaLabel:'Puzzle progress'}),h('h3',{textContent:`Puzzle ${at+1} of ${PZ.length}`}),h('p',{textContent:p.q}));
  if(p.build){b=builder(el,V,'C',p.l);check=()=>b.level();show=`${p.build} circles.`}
  else if(p.pick){pair=[['A','SS','CCCC'],['B','SSS','CCCCC']].map(([name,l,r])=>{el.append(h('h3',{textContent:'Balance '+name}));const s=scale(el);fill(s.L,l);fill(s.R,r);
      const c=btn(name+' stays level',()=>c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!='true'));c.setAttribute('aria-pressed',false);el.append(c);picks.push(c);return[s,value(l,V)-value(r,V)]});
    check=()=>{pair.forEach(([s,d])=>s.tilt(d));return picks[0].getAttribute('aria-pressed')=='true'&&picks[1].getAttribute('aria-pressed')=='false'};show='Only A is level. B has 6 circles’ weight on the left and 5 on the right.'}
  else{s=scale(el);fill(s.L,p.l,p.cross);fill(s.R,p.r,p.cross);
    inputs=(p.table||[p.a]).map((_,i)=>h('input',{type:'number',className:'n',ariaLabel:p.table?`Circles for ${i+1} triangles`:'Number of circles'}));
    el.append(h('div',{className:'row'},inputs.map((x,i)=>h('label',{},p.table?`${i+1} triangle: `:'Answer: ',x))));
    check=()=>inputs.every((x,i)=>+x.value==(p.table||[p.a])[i]);show=(p.table||[p.a]).join(', ')+' circles.'}
  const go=d=>{at+=d;el.replaceChildren();puzzle(el)};
  el.append(h('div',{className:'row'},btn('Check',()=>{const g=check();tell(m,g?'Correct!':'Not yet.',!!g)}),btn('Hint',()=>tell(m,p.hint)),
    btn('Try again',()=>go(0)),btn('Show answer',()=>tell(m,'Answer: '+show))),m,
    h('div',{className:'row'},btn('Back',()=>go(-1),{disabled:!at}),btn('Next',()=>go(1),{disabled:at==PZ.length-1})))}

function own(el){let v;const sel=h('select',{ariaLabel:'Shape'},['S','T'].map(k=>h('option',{value:k,textContent:NAMES[k]}))),n=h('input',{type:'number',className:'n',min:2,max:5,value:2,ariaLabel:'Circles'}),area=h('div');
  const make=()=>{const k=sel.value;v={C:1,[k]:Math.min(5,Math.max(2,+n.value||2))};area.replaceChildren();[1,2].forEach(i=>{area.append(h('h3',{textContent:'My balance '+i}));builder(area,v,k+'C')})};
  sel.onchange=n.onchange=make;el.append(h('p',{},'One ',sel,' weighs the same as ',n,' circles.'),area);make()}

const PR=[
 ['The left side goes down. Which box is heavier?',['Left','Right'],0,'The heavier box goes down.'],
 ['The pans are level. What does it mean?',['Same weight','Left is lighter'],0,'Level means equal weight.'],
 ['To find the lightest, which box do you keep?',['The one that goes down','The one that goes up'],1,'Up means lighter.'],
 ['6 boxes. How many comparisons find the heaviest?',['3','5','6'],1,'Each new box needs one comparison after the first two.'],
 ['What is a program?',['Instructions that tell a computer what to do','A kind of balance'],0,'A computer follows the instructions.'],
 ['What is an algorithm?',['A lucky guess','Clear steps to solve a problem'],1,'Clear steps work every time.'],
 ['Which is a search?',['Finding a name in a register','Colouring a box'],0,'You look for one item among many.'],
 ['Does a letter on a box tell its weight?',['Yes','No'],1,'A letter only names the box.'],
 ['1 square = 2 circles. 4 squares = ?',['6','8'],1,'2 + 2 + 2 + 2 = 8.'],
 ['1 triangle = 3 circles. 2 triangles = ?',['6','5'],0,'3 + 3 = 6.']];
function practice(el){let i=0,score=0;const miss=[];
  (function next(){el.replaceChildren();if(i==10){el.append(h('h3',{textContent:`Score: ${score} of 10`}),h('ul',{},miss.map(x=>h('li',{textContent:x}))),btn('Play again',()=>practice(el)));return}
    const[q,o,a,why]=PR[i],m=say(),nx=btn('Next',()=>{i++;next()},{disabled:true});let done=false;
    el.append(h('p',{textContent:`${i+1}. ${q}`}),h('div',{className:'row'},o.map((t,j)=>btn(t,()=>{if(done)return;done=true;const g=j==a;g?score++:miss.push(`${q} Answer: ${o[a]}. ${why}`);tell(m,`${g?'Correct.':'Not quite. Answer: '+o[a]+'.'} ${why}`,g);nx.disabled=false}))),m,nx)})()}

const PAGES={
 Home:['M3 11 12 4l9 7M6 10v10h12V10',p=>{p.append(h('h1',{textContent:'The Mystery of the Identical Boxes'}));
   const art=h('div');art.innerHTML='<svg viewBox="0 0 200 110" width="100%" height="200" class="ic" role="img" aria-label="A balance tipping between two identical boxes"><path d="M100 30v70M70 100h60"/><g class="tip"><path d="M30 30h140M30 30v28M170 30v28"/><path d="M16 58h28v28H16zM156 58h28v28h-28z" style="fill:#3A9BB8"/></g></svg>';
   p.append(art,h('p',{className:'hand',textContent:'Same shape, same size. Different weight.'}),h('div',{},Object.keys(PAGES).slice(1).map(k=>h('section',{className:'panel'},h('h2',{textContent:k}),btn('Open '+k,()=>show(k))))))}],
 Learn:['M4 5h7v15H4zM13 5h7v15h-7z',p=>{
   text(p,'The mystery','The boxes look the same, but each has a different weight. A letter names a box. It does not tell its weight.','Can you find the lightest? The heaviest too?');
   text(p,'Rules','Do not open a box or look inside. Your hands may help you guess, but a guess is not always correct. Use a balance.');
   act(p,'How a balance works',el=>{const s=scale(el),m=say();[['Left down',1,'The left box is heavier. The right box is lighter.'],['Right down',-1,'The right box is heavier. The left box is lighter.'],['Level',0,'Both boxes weigh the same.']].forEach(([t,d,w])=>el.append(btn(t,()=>{s.tilt(d);tell(m,w)})));el.append(m)});
   act(p,'Program and algorithm',(el,reset)=>{const li=['Compare two boxes.','Keep the lighter one.','Compare with the next box.','Repeat until all have had a turn.'].map(t=>h('li',{textContent:t}));let i=0;
     el.append(h('p',{textContent:'A program is a set of instructions that tells a computer what to do. An algorithm is a clear set of steps for solving a problem.'}),h('ol',{},li),btn('Next step',()=>{li.forEach((x,j)=>x.className=j==i%4?'on':'');i++}))});
   text(p,'Why searching matters','You did not guess. You followed clear steps again and again. A good technique helps us find things clearly and carefully.');
   text(p,'Searching is everywhere','A book in a library. A train or flight in a schedule. A file in folders. A name in a register.','We may search for the first, last, least, greatest, or something in between.')}],
 'Try It Lab':['M9 3h6M10 3v6l-6 11h16L14 9V3',p=>{
   act(p,'Free balance',el=>{let w=weights();const list=h('ul'),s=weigher(el,w,(a,b,x,y)=>list.append(h('li',{textContent:`${x} is heavier than ${y}`})));
     el.append(btn('Empty pans',()=>s.clear()),btn('Shuffle weights',()=>{Object.assign(w,weights());list.replaceChildren();s.clear()}),h('h3',{textContent:'History'}),list)});
   act(p,'Guess first',el=>{const w=weights(),low=IDS.reduce((a,b)=>w[a]<w[b]?a:b),m=say(),more=h('div');
     el.append(h('p',{textContent:'Which box do you think is lightest?'}),h('div',{className:'row'},IDS.map(k=>btn(k,()=>{tell(m,`You guessed ${k}. Now test it.`);more.replaceChildren();weigher(more,w);more.append(btn('Reveal',()=>tell(m,`The lightest is ${low}. You guessed ${k}.`,k==low)))}))),m,more)});
   act(p,'Shape scale',el=>{el.append(h('p',{textContent:'Circle = 1, square = 2, triangle = 3.'}));builder(el,V,'CST')})}],
 Missions:['M5 21V4h13l-3 4 3 4H5',p=>{
   act(p,'Mission 1: Lightest',el=>mission(el,false));act(p,'Mission 2: Heaviest',el=>{el.append(h('p',{textContent:'Mix the boxes again!'}));mission(el,true)});
   act(p,'Challenge: two and two',challenge);
   act(p,'Talk About It',el=>[['Could you tell the lightest box just by looking?','No. They all look the same.'],['Why was the balance useful?','It compares weights fairly.'],['What was the same in both missions?','We compared, kept one and repeated.'],['What changed for the heaviest box?','We kept the heavier one.']].forEach(([q,a])=>{let f=false;const c=btn(q,()=>{f=!f;c.textContent=f?a:q},{className:'row'});el.append(c)}))}],
 Puzzles:['M4 4h7v4a2 2 0 1 0 2 0V4h7v16H4z',p=>{act(p,'Balance puzzles',puzzle);act(p,'Make your own',own)}],
 Practice:['M4 12l5 5L20 6',p=>act(p,'Practice',practice)]};
const nav=$('#nav'),menu=$('#menu');
const shut=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false);$('details').open=false};
function show(name){const m=$('#main');m.replaceChildren();if(name!='Home')m.append(h('h1',{textContent:name}));PAGES[name][1](m);
  [...$('#tabs').children].forEach(b=>b.dataset.p==name?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));shut();scrollTo(0,0)}
for(const[k,[d]]of Object.entries(PAGES)){const b=btn('',()=>show(k));b.dataset.p=k;b.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="${d}"/></svg> ${k}`;$('#tabs').append(b)}
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
document.addEventListener('click',e=>{if(e.target.isConnected&&!e.target.closest('header'))shut()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
show('Home');
