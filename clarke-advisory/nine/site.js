// Nine squares website for people.md. Plain JavaScript, no build step.
// Sections: colours, squares, movements, hero, scattered files, three jobs, nine box, kit, lessons, puzzle, preview controls.
{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],R=n=>[...Array(n).keys()],calm=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},wait=ms=>new Promise(r=>setTimeout(r,ms)),EASE='cubic-bezier(.2,.8,.2,1)';

/* ---------- Colours. g page, a dark, b middle, c pale, w white, h the one bright square. o means text on top. ---------- */
const SCHEMES={
  forest:{n:'Forest',g:'#eef4ef',ink:'#12392c',a:'#12392c',oa:'#ffffff',b:'#2f7d5b',ob:'#ffffff',c:'#cbe0d2',oc:'#12392c',w:'#ffffff',ow:'#12392c',h:'#ff8a1f',oh:'#12392c'},
  pink:{n:'Pink',g:'#dff1f7',ink:'#06222e',a:'#06222e',oa:'#ffffff',b:'#0f566d',ob:'#ffffff',c:'#9fd3e3',oc:'#06222e',w:'#ffffff',ow:'#06222e',h:'#ff2e7e',oh:'#06222e'},
  cobalt:{n:'Cobalt',g:'#ffffff',ink:'#0f1440',a:'#0f1440',oa:'#ffffff',b:'#1f3fff',ob:'#ffffff',c:'#c9d6ff',oc:'#0f1440',w:'#f1f4ff',ow:'#0f1440',h:'#ff5a3c',oh:'#0f1440'},
  sunny:{n:'Sunny',g:'#ffd43b',ink:'#1d1b16',a:'#1d1b16',oa:'#ffffff',b:'#0b57d6',ob:'#ffffff',c:'#ffeaa3',oc:'#1d1b16',w:'#ffffff',ow:'#1d1b16',h:'#ff6f3c',oh:'#1d1b16'},
  plum:{n:'Plum',g:'#f4eefc',ink:'#2a0f3d',a:'#2a0f3d',oa:'#ffffff',b:'#7a45c4',ob:'#ffffff',c:'#d9c8f5',oc:'#2a0f3d',w:'#ffffff',ow:'#2a0f3d',h:'#ff6a13',oh:'#2a0f3d'},
  late:{n:'Late shift',g:'#121316',ink:'#f4f5f8',a:'#2a2d36',oa:'#ffffff',b:'#5560c9',ob:'#ffffff',c:'#b9c0ff',oc:'#121316',w:'#f4f5f8',ow:'#121316',h:'#ff6b61',oh:'#121316',dark:1}};
const VARS=['g','ink','a','oa','b','ob','c','oc','w','ow','h','oh'];
const dress=(k,el=document.documentElement)=>{VARS.forEach(v=>el.style.setProperty('--'+v,SCHEMES[k][v]));if(el===document.documentElement)el.style.colorScheme=SCHEMES[k].dark?'dark':'light'};

/* ---------- Squares. A square is [colour, content]: a letter, @0 to @5 for a person, or #label|value for text. ---------- */
const HAIR=['','<circle cx="50" cy="17" r="8"/>','<circle cx="50" cy="38" r="24"/>','<path d="M28 64V41a22 22 0 0 1 44 0V64Z"/>','<circle cx="33" cy="25" r="9"/><circle cx="67" cy="25" r="9"/>','<path d="M32 40V25q0-6 6-6H62q6 0 6 6V40Z"/>'];
const person=n=>`<svg viewBox="0 0 100 100" fill="currentColor">${HAIR[n%6]}<circle cx="50" cy="41" r="17"/><path d="M15 101a35 35 0 0 1 70 0Z"/></svg>`;
const glyph=c=>{const g=LETTERS[c],up=/[bdfhkl]/.test(c)?11:/[it]/.test(c)?8:/[gpqy]/.test(c)?-9:0;return`<svg viewBox="0 0 100 100"><path fill="currentColor" transform="translate(${50-g[1]*.047} ${73+up}) scale(.094)" d="${g[0]}"/></svg>`};
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const fill=v=>v===''?'':v[0]==='@'?person(+v[1]):v[0]==='#'?(([l,b])=>`<span class="tx"><span>${l}</span>${b?`<b${/^[\d.]+$/.test(b)?'':' class="st"'}>${b}</b>`:''}</span>`)(v.slice(1).split('|')):glyph(v);
const side=([k,v],x='')=>`<div class="s ${k==='w'?'w1':k} ${x}">${fill(v)}</div>`;
const HOME='acwbachba',PATTERNS=['cabwhaacb','bwaachcaw','ahccbawab','wachabbca','hcaawbcba','abwcacbah'];
const spell=(w,p)=>[...w].map((c,i)=>[p[i],c===' '?'@'+(i%6):c]),NAME=spell('people.md',HOME);

/* ---------- Movements. Each one takes a box from what it shows now to something new. ---------- */
let S={scheme:'forest',move:'flip',kit:['scan'],own:[],cell:0};
const MOVES={
  flip:(b,to,v)=>b.t.forEach((t,i)=>{if(b.same(i,to[i]))return;const a=t.firstChild.animate([{transform:'rotateX(0)'},{transform:'rotateX(-90deg)'}],{duration:190,delay:(i%3+(i/3|0))*75,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{if(b.v!==v)return;b.put(i,to[i]);t.firstChild.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(0)'}],{duration:340,easing:EASE})}}),
  roll:(b,to,v)=>b.t.forEach((t,i)=>{const d=i%3%2?1:-1,o={duration:620,delay:i%3*110+(i/3|0)*50,easing:'cubic-bezier(.6,0,.15,1)',fill:'both'};t.insertAdjacentHTML('beforeend',side(to[i]));t.firstChild.animate([{transform:'none'},{transform:`translateY(${d*100}%)`}],o);t.lastChild.animate([{transform:`translateY(${-d*100}%)`},{transform:'none'}],o).onfinish=()=>{if(b.v===v)b.put(i,to[i])}}),
  deal:async(b,to,v)=>{const home=i=>`translate(${(1-i%3)*100}%,${(1-(i/3|0))*100}%) rotate(${(i-4)*2.2}deg)`;b.t.forEach((t,i)=>{t.style.zIndex=i;t.animate([{transform:'none'},{transform:home(i)}],{duration:300,delay:i*24,easing:'ease-in',fill:'forwards'})});await wait(540);if(b.v!==v)return;b.t.forEach((t,i)=>{t.getAnimations().forEach(a=>a.cancel());b.put(i,to[i]);t.animate([{transform:home(i)},{transform:'none'}],{duration:460,delay:(8-i)*55,easing:EASE,fill:'backwards'})})},
  pop:(b,to,v)=>[4,1,5,7,3,0,2,8,6].forEach((i,n)=>{const t=b.t[i];t.firstChild.animate([{transform:'scale(1)'},{transform:'scale(0)'}],{duration:170,delay:n*50,easing:'ease-in',fill:'forwards'}).onfinish=()=>{if(b.v!==v)return;b.put(i,to[i]);t.firstChild.animate([{transform:'scale(0)'},{transform:'scale(1.06)',offset:.7},{transform:'scale(1)'}],{duration:360,easing:'ease-out'})}})};
const MOVE_NAMES={flip:'Flip',roll:'Roll',deal:'Deal',pop:'Pop'};
class Box{
  constructor(el,to){this.el=el;this.v=0;this.now=[];el.innerHTML=to.map(()=>'<div class="t"></div>').join('');this.t=[...el.children];to.forEach((s,i)=>this.put(i,s))}
  put(i,s){this.now[i]=s;this.t[i].innerHTML=side(s)}
  same(i,s){return this.now[i][0]===s[0]&&this.now[i][1]===s[1]}
  still(){this.v++;this.t.forEach((t,i)=>{t.style.zIndex='';t.getAnimations({subtree:true}).forEach(a=>a.cancel());if(t.children.length>1)this.put(i,this.now[i])});return this.v}
  set(to,move=S.move){const v=this.still();calm.matches?to.forEach((s,i)=>this.put(i,s)):MOVES[move](this,to,v)}
  // Change one square on its own
  one(i,s){if(calm.matches)return this.put(i,s);const v=this.v,t=this.t[i],a=t.firstChild.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:150,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{if(this.v!==v)return;this.put(i,s);t.firstChild.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{duration:260,easing:EASE})}}
  // Slide every square to a new place. order[i] says which old square ends up at i.
  slide(order,to){this.still();const w=this.t[1].offsetLeft-this.t[0].offsetLeft;to.forEach((s,i)=>{const j=order[i];this.put(i,s);this.t[i].style.zIndex=9-i;if(!calm.matches)this.t[i].animate([{transform:`translate(${(j%3-i%3)*w}px,${((j/3|0)-(i/3|0))*w}px)`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.65,0,.2,1)'})})}
}
const watch=(el,fn,o)=>{const io=new IntersectionObserver(es=>es.forEach(fn),o);io.observe(el);return io};

/* ---------- Hero: the box flips through nine letter words ---------- */
const WORDS=[['people.md','One plain file that holds how you do it all.'],['paperwork','There’s a lot less of it when AI writes the first draft.'],['probation','Reminders and review notes, ready before they’re due.'],['interview','Scribbled notes turned into kind, useful feedback.'],['headcount','The Monday report, drafted for you.'],['induction','A first week plan for every new starter.'],['wellbeing','Yours, once the admin stops eating your evenings.']];
const hero=new Box($('#hero'),NAME);let word=0,paused=calm.matches,seen=true,clock=0;
const tell=()=>{$('#cap').innerHTML=`<b>${WORDS[word][0]}</b> <span>${WORDS[word][1]}</span>`};
const label=t=>$('#own').value=t;
function turn(){label('');word=(word+1)%WORDS.length;hero.set(word?spell(WORDS[word][0],PATTERNS[word-1]):NAME);tell()}
const tick=()=>{clearInterval(clock);if(!paused)clock=setInterval(()=>{if(seen&&!document.hidden)turn()},3600);$('#pause').textContent=paused?'Play':'Pause'};
$('#pause').onclick=()=>{paused=!paused;tick()};$('#next').onclick=()=>{turn();tick()};
// Type a name and the box spells it, with people filling the spare squares
$('#own').oninput=()=>{const t=$('#own').value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z.]/g,' ').trimEnd(),to=t?spell(t.padEnd(9),PATTERNS[2]):NAME;paused=true;tick();hero.still();to.forEach((s,i)=>hero.same(i,s)||hero.one(i,s));if(t)$('#cap').innerHTML=`<b>${t}</b> <span>Looks good in lights.</span>`;else{word=0;tell()}};
watch($('#hero'),e=>seen=e.isIntersecting);tick();
// Point at a square, or tap it, and someone looks out
const peek=e=>{const i=hero.t.indexOf(e.target.closest('.t'));if(i<0||hero.now[i][1][0]==='@'||hero.t[i].getAnimations({subtree:true}).length)return;const v=hero.v,was=hero.now[i];hero.one(i,[was[0],'@'+(i+word)%6]);setTimeout(()=>{if(hero.v===v)hero.one(i,was)},1300)};
$('#hero').addEventListener('pointerover',peek);$('#hero').addEventListener('click',peek);

/* ---------- Scattered files that come together as you scroll ---------- */
const PLACES=['Old emails','Someone’s head','Final v7','The handbook','Chat threads','Sticky notes','A shared drive','That spreadsheet','Last year’s form'],SPOT=[[.0,.04,-9],[.47,-.02,6],[1,.07,12],[-.04,.5,8],[.53,.44,-7],[1.03,.54,-10],[.05,.98,-5],[.5,.93,9],[.98,1,5]];
const stage=$('#stage'),bits=PLACES.map((p,i)=>{stage.insertAdjacentHTML('beforeend',`<div class="bit t" style="overflow:visible;background:none">${side([HOME[i],'#'+p])}</div>`);return stage.lastChild});
// The first square is dark on a dark ground, so the scattered set swaps its dark squares for pale ones until they land
const LOOSE='cbwbwchbw';
function gather(){const r=$('#mess').getBoundingClientRect(),H=innerHeight,W=stage.clientWidth,h=stage.clientHeight,p=calm.matches?1:clamp((64-r.top)/(r.height-H)),z=Math.min(W/3.1,h/3.35,230),gx=(W-z*3)/2,gy=(h-z*3)/2,low=W<500?.82:.7;
  bits.forEach((b,i)=>{const k=smooth((p-.08-i*.022)/.46),f=smooth((p-.6-(i%3+(i/3|0))*.035)/.16),[x,y,a]=SPOT[i],sx=x*(W-z),sy=y*(h-z);b.style.width=z+'px';
    b.style.transform=`translate(${(sx+(gx+i%3*z-sx)*k).toFixed(1)}px,${(sy+(gy+(i/3|0)*z-sy)*k).toFixed(1)}px) rotate(${(a*(1-k)).toFixed(2)}deg) scale(${(low+(1-low)*k).toFixed(3)})`;b.style.zIndex=k>.98?0:9-i;
    const done=f>.5;if(b.done!==done){b.done=done;b.innerHTML=done?side(NAME[i]):side([LOOSE[i],'#'+PLACES[i]])}b.firstChild.style.transform=f>0&&f<1?`rotateX(${done?90-(f-.5)*180:-f*180}deg)`:''})}
let near=false,frame=0;const step=()=>{frame=0;gather()},queue=()=>{if(near&&!frame)frame=requestAnimationFrame(step)};
watch($('#mess'),e=>{near=e.isIntersecting;queue()},{rootMargin:'20%'});gather();const fit=new ResizeObserver(gather);fit.observe(stage);

/* ---------- One box, three jobs ---------- */
const TASKS=[['Policy questions','10'],['Interview feedback','5.8'],['Meeting notes','2.6'],['Headcount report','1.5'],['Hiring update','1.5'],['Cost pack','1.4'],['Board update','1.2'],['New starters','1.0'],['Job adverts','0.9']],JUMBLE=[6,3,8,1,7,4,0,5,2];
const task=i=>['#'+TASKS[i][0]+'|'+TASKS[i][1]],SORTED=TASKS.map((t,i)=>['hbbaaaccc'[i],task(i)[0]]),MESSY=JUMBLE.map(j=>[SORTED[j][0],SORTED[j][1]]);
const ASKED=['What’s the job?','When is it due?','What does it read?','What’s a good one?','Who checks it?','What stays with you?','Written','Tested','Ready to use'],LIVE=[['Policy questions','Live'],['Interview feedback','Live'],['Meeting notes','Live'],['Headcount report','Due a check'],['Hiring update','Live'],['Cost pack','Testing'],['Board update','Live'],['New starters','Live'],['Job adverts','Building']];
const job=new Box($('#job'),SORTED);let now='',run=0;
const ACTS={
  async scan(n){job.set(MESSY);await wait(1500);if(run===n)job.slide(SORTED.map((s,i)=>JUMBLE.indexOf(i)),SORTED)},
  async build(n){job.set(R(9).map(i=>[i%2?'c':'w','']));await wait(1000);for(const i of R(9)){if(run!==n)return;job.one(i,[i===8?'h':i>5?'c':'ab'[i%2],'#'+ASKED[i]]);await wait(330)}},
  async track(n){job.set(LIVE.map(([a,b])=>[b==='Live'?'b':b==='Due a check'?'h':'c',`#${a}|${b}`]));await wait(1500);if(run===n)job.t[3].firstChild.classList.add('due')}};
const KEYS={scan:'Sample team, hours a week',build:'One square for each answer',track:'Sample team, nine automations'};
const act=k=>{now=k;const n=++run;$('#key').textContent=KEYS[k];if(calm.matches){k==='scan'?job.set(SORTED):k==='build'?job.set(ASKED.map((q,i)=>[i===8?'h':i>5?'c':'ab'[i%2],'#'+q])):ACTS.track(n);return}ACTS[k](n)};
all('.steps article').forEach(a=>{a.querySelector('button').onclick=()=>act(a.dataset.s);watch(a,e=>{if(e.isIntersecting&&now!==a.dataset.s)act(a.dataset.s)},{rootMargin:innerWidth>640?'-48% 0px -48% 0px':'-74% 0px -22% 0px'})});

/* ---------- The nine box for tasks ---------- */
const CELLS=[
  ['h','Start here','It takes hours, and it’s the same every time. This is your best first automation.',['Booking interviews','Monthly payroll changes','Checking data loads']],
  ['b','AI drafts, you check','Big savings, but someone should read it before it goes out. Agree who that is first.',['Policy and benefits questions','Report requests','Outlines for new sessions']],
  ['a','AI gathers, you decide','Let AI pull the facts together in date order. The decision stays with a person.',['Performance conversations','Choosing who to interview']],
  ['b','Do it next','Steady, repeatable work. Line these up once your first one is running well.',['Weekly headcount report','Weekly hiring update','Pay review letters']],
  ['c','Worth a try','Try it on three real examples. If you rewrite every draft, stop.',['Interview feedback emails','First draft of job adverts']],
  ['a','Keep with a person','AI can tidy the notes. It shouldn’t have an opinion.',['Grievance meetings','Absence reviews']],
  ['w','Quick win','Small and simple. A nice one to learn on.',['New starter checklists','Training reminders']],
  ['w','When you’ve time','It would help a little. Don’t let it jump the queue.',['Release notes for the team','Course feedback summary']],
  ['a','Leave it alone','It’s rare, and it matters to somebody. Do it yourself.',['Individual pay requests']]];
$('#grid').innerHTML=CELLS.map((c,i)=>`<button type="button" class="t" data-c="${i}">${side([c[0]==='c'?'w':c[0],'#'+c[1]+'| '])}</button>`).join('');
function showCell(i,bump){S.cell=i;const mine=S.own.filter(o=>o.c===i);all('[data-c]').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);const n=S.own.filter(o=>o.c===j).length;b.querySelector('.tx').lastChild.outerHTML=`<em>${n?n===1?'1 of yours':n+' of yours':''}</em>`});
  $('#cell').innerHTML=`<h3>${CELLS[i][1]}</h3><p class="big">${CELLS[i][2]}</p><ul>${mine.map(o=>`<li class="me">${esc(o.n)}</li>`).join('')+CELLS[i][3].map(t=>`<li>${t}</li>`).join('')}</ul>`;
  if(bump&&!calm.matches)all('[data-c]')[i].firstChild.animate([{transform:'translateY(-60%) scale(1.15)'},{transform:'translateY(0) scale(.94)',offset:.6},{transform:'none'}],{duration:520,easing:'ease-in-out'})}
$('#grid').onclick=e=>{const b=e.target.closest('[data-c]');if(b){showCell(+b.dataset.c);save()}};
$('#drop').onsubmit=e=>{e.preventDefault();const f=$('#job-n'),n=f.value.trim();if(!n)return f.focus();const c=+$('#job-t').value*3+ +$('#job-k').value;S.own.unshift({n,c});f.value='';showCell(c,true);save()};

/* ---------- Build your kit: each tool fills a row ---------- */
const TOOLS=[['scan','Scanner',750,'Asks each person about their week, then ranks what’s worth automating.'],['build','Builder',450,'Walks someone through one automation, a question at a time.'],['track','Tracker',350,'Shows every automation, who owns it and when it was last checked.']],FULL=1250,gbp=n=>'£'+n.toLocaleString('en-GB');
const kitView=()=>NAME.map((s,i)=>S.kit.includes(TOOLS[i/3|0][0])?s:['e',s[1]]);
const kitBox=new Box($('#kitbox'),kitView());
$('#tools').innerHTML=TOOLS.map(([k,n,p,t])=>`<button type="button" class="tool" data-tool="${k}"><b>${n}</b><b>${gbp(p)}</b><span>${t}</span><i></i></button>`).join('');
function showKit(){const n=S.kit.length,sum=TOOLS.reduce((a,t)=>a+(S.kit.includes(t[0])?t[2]:0),0);all('[data-tool]').forEach(b=>{const on=S.kit.includes(b.dataset.tool);b.setAttribute('aria-pressed',on);b.querySelector('i').textContent=on?'Added':'Add'});
  $('#sum').innerHTML=n?`<b>${gbp(n===3?FULL:sum)}</b>${n===3?'The full kit. You saved £300.':n===2?`Add the ${TOOLS.find(t=>!S.kit.includes(t[0]))[1]} and the full kit is ${gbp(FULL)}.`:'One row filled, two to go.'}`:'<b>£0</b>Pick a tool to fill the first row.';$('#all').textContent=n===3?'Start again':'Fill the box'}
const changeKit=k=>{S.kit=k;kitBox.set(kitView());showKit();save()};
$('#tools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;const k=b.dataset.tool;changeKit(S.kit.includes(k)?S.kit.filter(x=>x!==k):[...S.kit,k])};$('#all').onclick=()=>changeKit(S.kit.length===3?[]:TOOLS.map(t=>t[0]));

/* ---------- Lessons: turn a square to see what you make ---------- */
const LESSONS=[['Why Claude forgets','A mental picture that sticks'],['Set up Claude properly','Your own standing instructions'],['Brief it like a colleague','A brief you can reuse'],['Rules on the wall','Your rules file'],['Sound like yourself','A voice guide'],['One skill, one job','Your first skill'],['Test it before you trust it','A three example test'],['Where a person signs off','A clear hand-over point'],['Keep them current','A monthly check']],LK='acwwhacwa';
const open=new Set,front=i=>side([LK[i],'#'+LESSONS[i][0]]),back=i=>side(['h','#'+LESSONS[i][1]]).replace('<span class="tx">','<span class="tx"><em>You make</em>');
$('#lessons').innerHTML=LESSONS.map((l,i)=>`<button type="button" class="t" data-l="${i}" aria-pressed="false">${front(i)}</button>`).join('');
const flipLesson=(i,d=0)=>{const b=all('[data-l]')[i],on=!open.has(i);on?open.add(i):open.delete(i);b.setAttribute('aria-pressed',on);$('#turn').textContent=open.size===9?'Turn them back':'Turn them all';if(calm.matches){b.innerHTML=on?back(i):front(i);return}
  b.firstChild.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:170,delay:d,easing:'ease-in',fill:'forwards'}).onfinish=()=>{b.innerHTML=open.has(i)?back(i):front(i);b.firstChild.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{duration:300,easing:EASE})}};
$('#lessons').onclick=e=>{const b=e.target.closest('[data-l]');if(b)flipLesson(+b.dataset.l)};
$('#turn').onclick=()=>{const all9=open.size===9;R(9).filter(i=>all9||!open.has(i)).forEach((i,n)=>flipLesson(i,n*70))};

/* ---------- Sliding puzzle. The dot is the gap, and it lives bottom left. ---------- */
const GAP=6,puz=$('#puz');let at=R(9),path=[],solving=false,count=0;
puz.innerHTML=R(9).map(i=>`<button type="button" class="t" data-p="${i}" aria-label="${i===GAP?'dot':'people.md'[i]}">${side(NAME[i][0]==='h'?['a','.']:[NAME[i][0],NAME[i][1]])}</button>`).join('');
const pieces=[...puz.children],near2=(a,b)=>Math.abs(a%3-b%3)+Math.abs((a/3|0)-(b/3|0))===1,solved=()=>at.every((p,i)=>p===i);
function draw(){pieces.forEach((b,i)=>{const p=at[i];b.style.transform=`translate(${p%3*100}%,${(p/3|0)*100}%)`;if(i===GAP){b.disabled=true;b.style.visibility=solved()?'visible':'hidden'}})}
function shift(i,rec=true){const g=at[GAP];if(!near2(at[i],g))return false;at[GAP]=at[i];at[i]=g;if(rec){path.at(-1)===i?path.pop():path.push(i)}return true}
const say=t=>$('#moves').textContent=t;
function mixUp(n=26){let last=-1;for(let k=0;k<n;k++){const o=R(9).filter(i=>i!==GAP&&i!==last&&near2(at[i],at[GAP])),i=o[Math.random()*o.length|0];shift(i);last=i}if(solved())mixUp(5);count=0}
const won=()=>{draw();if(!calm.matches){pieces[GAP].firstChild.animate([{transform:'scale(0)'},{transform:'scale(1.15)',offset:.7},{transform:'none'}],{duration:420});pieces.forEach((b,i)=>i!==GAP&&b.firstChild.animate([{transform:'none'},{transform:'scale(.9)'},{transform:'none'}],{duration:320,delay:160+(i%3+(i/3|0))*60}))}};
puz.onclick=e=>{const b=e.target.closest('[data-p]');if(!b||solving||!shift(+b.dataset.p))return;count++;draw();if(solved()){path=[];won();say(`Done in ${count} move${count===1?'':'s'}. Back to work.`)}else say(`${count} move${count===1?'':'s'}`)};
$('#mix').onclick=()=>{if(solving)return;mixUp();draw();say('Your turn.')};
$('#solve').onclick=async()=>{if(solving||solved())return;solving=true;say('Watch this.');while(path.length){shift(path.pop(),false);draw();await wait(calm.matches?0:Math.max(90,200-path.length*3))}solving=false;won();say('Sorted.')};
mixUp(14);draw();

/* ---------- Footer: nine across, with someone waving goodbye in the gap ---------- */
const thanks=new Box($('#thanks'),[...'thank you'].map((c,i)=>['bcwhcabwc'[i],c===' '?'@1':c]));watch($('#thanks'),e=>{if(e.isIntersecting&&!calm.matches)thanks.t.forEach((t,i)=>t.firstChild.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:480,delay:i*60,easing:EASE,fill:'backwards'}))},{threshold:.6});

/* ---------- The small box in the logo: its bright square moves as you read down the page ---------- */
const mini=(hot=6)=>[...HOME].map((k,i)=>`<i style="--m:var(--${i===hot?'h':k==='h'?'c':k==='w'?'b':k})"></i>`).join('');all('.mk').forEach(m=>m.innerHTML=mini());let spot=6;
const progress=()=>{const t=scrollY/(document.documentElement.scrollHeight-innerHeight),n=scrollY<80?6:Math.min(8,Math.floor(t*9));if(n!==spot){spot=n;$('#mk').innerHTML=mini(n)}};
addEventListener('scroll',()=>{queue();progress()},{passive:true});

/* ---------- Preview controls ---------- */
$('#schemes').innerHTML=Object.entries(SCHEMES).map(([k,s])=>`<button type="button" data-scheme="${k}"><span class="mk" aria-hidden="true">${mini()}</span>${s.n}</button>`).join('');all('[data-scheme]').forEach(b=>dress(b.dataset.scheme,b.firstChild));
$('#movesets').innerHTML=Object.entries(MOVE_NAMES).map(([k,n])=>`<button type="button" data-move="${k}">${n}</button>`).join('');
const marks=()=>{all('[data-scheme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scheme===S.scheme));all('[data-move]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.move===S.move))};
const KEY='people-md-nine',save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},wipe=$('#wipe');let busy=false;wipe.innerHTML='<i></i>'.repeat(9);
// New colours sweep across the whole screen as nine squares
async function recolour(k){if(busy||k===S.scheme)return;S.scheme=k;marks();save();if(calm.matches)return dress(k);busy=true;const c=SCHEMES[k],q=[...wipe.children],lag=i=>(i%3+(i/3|0))*65;
  q.forEach((x,i)=>{x.style.background=c[HOME[i]];x.style.transformOrigin='50% 100%';x.animate([{scale:'1 0'},{scale:'1 1'}],{duration:340,delay:lag(i),easing:'cubic-bezier(.6,0,.2,1)',fill:'both'})});wipe.classList.add('on');await wait(640);dress(k);await wait(60);
  q.forEach((x,i)=>{x.style.transformOrigin='50% 0';x.animate([{scale:'1 1'},{scale:'1 0'}],{duration:380,delay:lag(i),easing:'cubic-bezier(.6,0,.2,1)',fill:'both'})});await wait(680);wipe.classList.remove('on');busy=false}
$('#schemes').onclick=e=>{const b=e.target.closest('[data-scheme]');if(b)recolour(b.dataset.scheme)};
$('#spin').onclick=()=>{const k=Object.keys(SCHEMES);recolour(k[(k.indexOf(S.scheme)+1)%k.length])};
$('#movesets').onclick=e=>{const b=e.target.closest('[data-move]');if(!b)return;S.move=b.dataset.move;marks();save();if(seen){turn();tick()}else act(now||'scan')};
const panel=open=>{$('#panel').hidden=!open;$('#open').setAttribute('aria-expanded',open)};$('#open').onclick=()=>panel($('#panel').hidden);addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#panel').hidden){panel(false);$('#open').focus()}});

/* ---------- Pick up where you left off ---------- */
function load(d){if(d&&typeof d==='object'){if(SCHEMES[d.scheme])S.scheme=d.scheme;if(MOVES[d.move])S.move=d.move;if(Array.isArray(d.kit))S.kit=TOOLS.map(t=>t[0]).filter(k=>d.kit.includes(k));if(Array.isArray(d.own))S.own=d.own.filter(o=>o&&typeof o.n==='string'&&CELLS[o.c]).slice(0,40);if(CELLS[d.cell])S.cell=d.cell}
  dress(S.scheme);marks();kitView().forEach((s,i)=>kitBox.put(i,s));showKit();showCell(S.cell)}
let old;try{old=JSON.parse(localStorage.getItem(KEY))}catch{}load(old);
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...S,draft:$('#job-n').value}));hot?.ready?.(d=>{if(d?.scheme){load(d);if(typeof d.draft==='string')$('#job-n').value=d.draft}});
}
