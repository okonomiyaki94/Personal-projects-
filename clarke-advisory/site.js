// people.md site. Plain JavaScript, no build step.
// Sections: products, state, opening story, starter file, shelf, scan, build, track, lesson, scope, basket.
{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)'),still=matchMedia('(prefers-reduced-motion:reduce),(max-height:540px)');
const gbp=n=>'£'+n.toLocaleString('en-GB',n%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{}),HOT='#ff2e7e',INK='#06222e';
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,k)=>a+(b-a)*k,smooth=v=>{v=clamp(v);return v*v*(3-2*v)},span=(v,a,b)=>smooth((v-a)/(b-a));
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)},R=n=>[...Array(n).keys()];

/* ---------- Products: change names, prices and wording here ---------- */
const KIT=['scan','build','track'],KIT_PRICE=1250;
const P={
  scan:{n:'Scanner',unit:'team',one:750,text:'Asks each person about their week, then ranks what’s worth automating. Run it again whenever work changes.',face:HOT,line:INK,hot:'#fff',label:['Scanner']},
  build:{n:'Builder',unit:'team',one:450,text:'Walks someone through one automation, a question at a time, and writes the skill for them.',face:INK,line:'#dff1f7',hot:HOT,label:['Builder']},
  track:{n:'Tracker',unit:'team',one:350,text:'Shows every automation your team has: who owns it, what it covers and when it was last checked.',face:'#9fd3e3',line:INK,hot:HOT,label:['Tracker']},
  hub:{n:'Learning hub',unit:'team',mo:500,note:'12-month minimum',text:'Short lessons that each end with something made. New starters can catch up on their own.',face:'#0f566d',line:'#dff1f7',hot:HOT,label:['Learning','hub']},
  scope:{n:'Project scope',unit:'project',one:950,text:'Tell us about a bigger job. Get back a written plan, a cost range and a plain yes or no.',face:'#fff',line:INK,hot:HOT,label:['Project','scope']},
  member:{n:'Membership',unit:'person',mo:19.99,note:'first two weeks free',text:'For HR people learning on their own. Every lesson, a new ready-to-install skill each month, and a short note on what changed in AI.',face:HOT,line:INK,hot:'#fff',label:['Membership']},
  test:{n:'HR Assistant Test Pack',unit:'assistant',one:2500,note:'first year, then £1,200',text:'150 realistic employee questions, what a good answer looks like, and a scoring sheet.',face:INK,line:'#dff1f7',hot:HOT,label:['HR Assistant','Test Pack']}
};
const price=p=>p.mo?`${gbp(p.mo)} <small>a month${p.note?', '+p.note:''}</small>`:`${gbp(p.one)} <small>${p.note||'once, per '+p.unit}</small>`;

/* ---------- Sample tasks for the scan. f: 0 same every time, 1 needs a read-through, 2 needs judgement ---------- */
const T=(n,h,f,src,good)=>({n,h,f,src,good});
const TEAMS={
  People:[T('Weekly headcount report',3,0,['Spreadsheets','HR system'],'One page\nHeadcount by team, with joiners and leavers\nAnything unusual explained in one line'),
    T('Answering policy questions',6,1,['Documents','Chat messages'],'The answer comes from the handbook, with the section named\nWarm and plain, no legal language\nSays so when the handbook doesn’t cover it'),
    T('Interview feedback emails',4,1,['Email','HR system'],'Two positives and one constructive point\nKind, specific and short\nThanks them for their time'),
    T('New starter checklists',2,0,['Documents','Calendar'],'Every task has an owner and a date\nFirst-day details are right at the top\nMatches the role and location'),
    T('Grievance and absence meetings',3,2,['Documents'],'Notes gathered in date order\nFacts only, no opinions')],
  Recruitment:[T('Weekly hiring update',3,0,['HR system','Spreadsheets'],'One page\nOpen roles, stage and next step\nAnything stuck for two weeks is flagged'),
    T('Booking interviews',6,0,['Calendar','Email'],'Three times offered\nEveryone has the right time zone\nThe candidate knows who they’re meeting'),
    T('First draft of job adverts',4,1,['Documents','Email'],'Plain English, no jargon\nShows the pay range and location\nFive must-haves at most'),
    T('Interview feedback emails',4,1,['Email','HR system'],'Two positives and one constructive point\nKind, specific and short\nThanks them for their time'),
    T('Choosing who to interview',5,2,['Documents'],'Evidence gathered against the criteria\nNo scores and no ranking')],
  Reward:[T('Monthly payroll changes',5,0,['HR system','Spreadsheets'],'Every change has an approver and a date\nTotals match last month plus the changes'),
    T('Benefits questions',4,1,['Documents','Chat messages'],'Quotes the benefits guide, with the page\nClear yes or no\nSays what to do next'),
    T('Pay review letters',3,0,['Spreadsheets','Documents'],'Every figure matches the approved list\nName, role and start date checked'),
    T('Market pay summaries',3,1,['Spreadsheets'],'One page per role\nSource and date for every figure\nGaps in the data are named'),
    T('Individual pay requests',2,2,['HR system'],'Facts set out side by side\nNo recommendation')],
  Learning:[T('Training reminders',3,0,['HR system','Email'],'Friendly and short\nSays what’s due and by when\nGoes to the manager after two reminders'),
    T('Course feedback summary',3,1,['Spreadsheets'],'Three things to keep, three to change\nReal quotes, with no names'),
    T('Outlines for new sessions',5,1,['Documents'],'Starts with what people will do differently\nOne activity every 15 minutes'),
    T('Attendance records',2,0,['Calendar','HR system'],'Every session matched to its list\nMissing names flagged'),
    T('Performance conversations',3,2,['Documents'],'Past goals and notes gathered in date order')],
  'HR systems':[T('Report requests',5,1,['HR system','Email'],'Says which fields and filters were used\nTotals checked against a known number'),
    T('Checking data loads',4,0,['Spreadsheets','HR system'],'Every row passed or flagged\nReasons in plain English'),
    T('Release notes for the team',3,1,['Documents'],'What changes for you, first\nNo product names people won’t know'),
    T('New user access',2,0,['Email','HR system'],'Role matches the approved request\nApprover named'),
    T('Changing a process',3,2,['Documents'],'Today’s steps written down\nWho’s affected is listed')]
};
const LANES=[['Hand to AI','same every time'],['AI drafts, you check','needs a read-through'],['Keep with a person','needs judgement']];
const FITS=['Routine','Needs a check','Judgement'],STAGES=['Idea','Building','Testing','Live'];
const WHEN=['When I ask','Every day','Every Monday','At month end','When something arrives'],SRC=['Email','Calendar','Spreadsheets','Documents','Chat messages','HR system'],STOP=['Pay','Health','Grievances','Dismissals','Anything it isn’t sure about'];

/* ---------- State, kept in this browser only ---------- */
const copyTasks=t=>TEAMS[t].map(x=>({...x}));
const fresh=()=>({v:1,tab:0,team:'People',tasks:copyTasks('People'),b:null,basket:{},lesson:false,scope:{type:'Helpdesk assistant',who:'Whole company',data:'Yes',sys:'',when:'This quarter'},
  cards:[{id:1,n:'Meeting notes to actions',o:'Priya',h:4,s:3,d:12},{id:2,n:'New starter checklist',o:'Sam',h:2,s:3,d:47},{id:3,n:'Benefits questions',o:'Jo',h:3,s:2,d:0},{id:4,n:'Probation reminders',o:'Ali',h:2,s:0,d:0}]});
let S=fresh();
const KEY='clarke-site-1',save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const sums=()=>LANES.map((_,l)=>S.tasks.reduce((a,t)=>a+(t.f===l?t.h:0),0));

/* ---------- Opening story: everything is drawn from how far the visitor has scrolled (0 to 1) ---------- */
const cv=$('#lines'),cx=cv.getContext('2d'),story=$('#story'),stage=$('#stage'),scenes=all('.scene');
const N=39,PINK=6,seeds=R(N).map(i=>({s:rnd(i),a:rnd(i+99)*6.28,f:1.2+rnd(i+50)*2.4})),order=R(N).filter(i=>i!==PINK).concat(PINK),MID=(N-1)/2;
const slotOf=i=>((i===PINK?MID:i>PINK&&i<=MID?i-1:i)-MID)/MID; // place in the fan, -1 to 1, with pink dead centre
const cues=[[-2,-1,.07,.15],[.17,.27,.62,.69],[.79,.88,2,3]]; // arrive from, to; leave from, to
let W=0,H=0,gutter=16,wide=0,top0=0,p=0,aim=0,near=.34,nearAim=.34,over=false,seen=true,raf=0;
function measure(){
  const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
  const box=scenes[0].querySelector('.w').getBoundingClientRect();gutter=box.left;wide=box.width;
  top0=still.matches?10:Math.min(H-200,Math.max(scenes[0].offsetHeight,scenes[1].offsetHeight)+6);
}
function draw(t){
  const ink=getComputedStyle(document.body).color,fh=H-top0-24,open=span(p,.07,.33),pin=mix(near,-.3,open),mid=top0+fh/2; // pin: the point where every line meets
  cx.clearRect(0,0,W,H);
  const fill=span(p,.7,.82),slot=(H-top0-20)/3,bh=Math.min(84,slot*.5),s=sums(),big=Math.max(...s,1),step=Math.max(60,Math.min(170,W/7));
  const bar=g=>({y:top0+slot*g+slot-bh/2-4,w:Math.max(6,wide*s[g]/big)});
  if(fill<1)for(const i of order){
    const g=Math.floor(i/13),j=i%13,o=seeds[i],b=bar(g),k=span(p,.33+g*.015+j*.001,.46+g*.015+j*.001),drop=g?span(p,.68+(2-g)*.01,.76+(2-g)*.01)*H:0;
    if(drop>=H)continue;
    const tidy=top0+fh*(.06+.88*i/(N-1)),by=b.y+(j-6)*bh/13,x0=mix(-10,gutter,k),x1=mix(W+10,gutter+b.w,k),hot=i===PINK;
    cx.beginPath();
    for(let q=0;q<=step;q++){
      const x=mix(x0,x1,q/step),u=x/W;let y=mid;
      if(u<pin){const d=(pin-u)/pin;y+=hot?smooth(d*1.25)*fh*(.19*Math.sin(u*23+.6+t*.0003)+.07*Math.sin(u*43+t*.0004)):d*fh*((o.s-.5)*.95+.15*Math.sin(u*o.f*6+o.a+t*.00026)+.08*Math.sin(u*o.f*13-o.a+t*.00035))} // tangled, closing in; pink eases into the point so it leaves straight
      else y+=slotOf(i)*fh*.27*(u-pin)/(1-pin); // straight out, in order
      y=mix(y,tidy,open);
      y=mix(y,by,k)+drop;q?cx.lineTo(x,y):cx.moveTo(x,y);
    }
    cx.strokeStyle=hot||(!g&&k>.55)?HOT:ink;cx.lineWidth=mix(hot?4:1,bh/13+1,k);cx.globalAlpha=hot?1:mix(.62,1,k);cx.stroke();cx.globalAlpha=1;
  }
  const lab=span(p,.46,.52)*(1-span(p,.63,.67));
  if(lab>0){cx.font='500 17px "Funnel Sans",system-ui,sans-serif';cx.fillStyle=ink;
    LANES.forEach((l,g)=>{const y=bar(g).y-bh/2-9;cx.save();cx.beginPath();cx.rect(0,y-18,W,24);cx.clip();cx.fillText(l[0],gutter,y+(1-lab)*26);cx.restore()})}
  if(fill>0){const b=bar(0),y=mix(b.y-bh/2,0,fill),x=mix(gutter,0,fill);cx.fillStyle=HOT;cx.fillRect(x,y,mix(gutter+b.w,W,fill)-x,mix(b.y+bh/2,H,fill)-y)}
  scenes.forEach((e,i)=>{
    const c=cues[i],w=e.firstElementChild;if(still.matches){w.style.transform='';return}
    const a=span(p,c[0],c[1]),z=span(p,c[2],c[3]);e.classList.toggle('on',a>.5&&z<.5);
    w.style.transform=`translateY(${((1-a)-z)*(i===2?innerHeight:e.offsetHeight+10)}px)`;
  });
}
function readScroll(){const r=story.getBoundingClientRect();aim=still.matches?0:clamp((65-r.top)/(r.height-stage.offsetHeight||1))}
function tick(t){
  raf=0;if(!over)nearAim=.34+.03*Math.sin(t*.0004);
  p+=(aim-p)*.16;if(Math.abs(aim-p)<.0004)p=aim;
  near+=(nearAim-near)*.05;
  draw(t);if(seen&&!still.matches)raf=requestAnimationFrame(tick);
}
const go=()=>{if(still.matches){p=0;near=.34;draw(0)}else if(!raf&&seen)raf=requestAnimationFrame(tick)};
const again=()=>{measure();readScroll();draw(performance.now());go()};
readScroll();p=aim;
const sizer=new ResizeObserver(again);sizer.observe(stage);document.fonts?.ready.then(again);still.addEventListener('change',again);
const watcher=new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()});watcher.observe(stage);
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();over=true;nearAim=.2+.4*(e.clientX-r.left)/W});
stage.addEventListener('pointerleave',()=>over=false);addEventListener('scroll',readScroll,{passive:true});
scenes[0].querySelectorAll('a').forEach(a=>a.addEventListener('focus',()=>{if(p>.08&&a.matches(':focus-visible'))scrollTo(0,0)}));
const themer=new MutationObserver(()=>draw(performance.now()));themer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* ---------- The starter file: the same point, with each line ending at a line of text ---------- */
const FILE=['# people.md','## How we sound','Warm, direct, plain English','Say “team member”, not “employee”','## Where answers live','The handbook first, then the People team','## Always hand to a person','Dismissals, grievances, health and pay','## What good looks like','Two examples you’re proud of'],ON=6;
const STARTER=`# people.md
How our People team works. Read this before you help with anything.

## How we sound
- Warm, direct, plain English
- Say "team member", not "employee"
- We never say: [add a phrase you can't stand]

## Where answers live
- The handbook first: [file name or link]
- Then the People team: [inbox or channel]
- If two sources disagree, say so. Don't pick one.

## Always hand to a person
- Dismissals, grievances, health and pay
- Any decision about a named person
- Anything you aren't sure about

## What good looks like
- [Paste two examples you're proud of, and say why they work]
`;
$('#fanRows').innerHTML=FILE.map((t,i)=>`<li class="${t[0]==='#'?'h':''}${i===ON?' on':''}"><span>${t}</span></li>`).join('');
const fan=$('#fan'),rowY=i=>(i+.5)*100/FILE.length;fan.innerHTML=FILE.map((_,i)=>`<path${i===ON?' class="hot"':''}/>`).join('');
const strands=[...fan.children];fan.append(strands[ON]);
function drawFan(t){strands.forEach((e,i)=>{const h=rowY(ON),pt=.42;let d='';
  for(let q=0;q<=30;q++){const u=pt*q/30,k=1-q/30,y=h+(i===ON?smooth(k*1.25)*(13*Math.sin(u*19+.6+t)+5*Math.sin(u*37-t*1.3)):k*((rnd(i+3)-.62)*105+12*Math.sin(u*15+rnd(i)*6.3+t)+6*Math.sin(u*31+rnd(i+40)*6.3-t*1.3)));d+=(q?'L':'M')+(u*100).toFixed(1)+' '+y.toFixed(2)}e.setAttribute('d',d+`L100 ${rowY(i)}`)})}
let fanRaf=0,fanSeen=false;const sway=t=>{fanRaf=0;drawFan(t*.0004);if(fanSeen&&!calm.matches)fanRaf=requestAnimationFrame(sway)};
const fanWatch=new IntersectionObserver(e=>{fanSeen=e[0].isIntersecting;if(fanSeen&&!calm.matches)fanRaf||=requestAnimationFrame(sway)});drawFan(0);fanWatch.observe(fan);
const copyText=async(text,shown)=>{try{await navigator.clipboard.writeText(text);return true}catch{if(shown){const r=document.createRange();r.selectNodeContents(shown);const s=getSelection();s.removeAllRanges();s.addRange(r)}return false}};
$('#starter').addEventListener('click',async()=>{$('#starterNote').textContent=await copyText(STARTER)?'Copied. Paste it into Claude and fill in the gaps.':'Your browser blocked the copy. Allow copying for this page, then try again.'});

/* ---------- Shelf: each box is drawn, and its pattern follows the pointer ---------- */
// Patterns fill a 190 by 150 area. q is the pointer, 0 to 1. Each entry is [path, highlighted, filled].
const art={
  scan:q=>R(15).map(i=>{const a=rnd(i)*6.28,y=5+i*10;let d='';for(let x=0;x<=190;x+=6){const m=1-smooth((x/190-q*.8+.12)/.4);d+=(x?'L':'M')+x+' '+(y+(75+60*Math.sin(x*.035+a)-y)*m).toFixed(1)}return[d,i===5]}),
  build:q=>R(7).map(i=>{const h=16+i*(9+q*10);return[`M${4+i*26} 150V${(150-h).toFixed(1)}H${26+i*26}V150`,i===6]}),
  track:q=>R(9).map(i=>[`M0 ${10+i*16.2}H${(50+130*Math.abs(Math.sin(i*1.7+q*1.6))).toFixed(1)}`,i===3]),
  hub:q=>R(9).map(i=>{const r=12+i*(6+q*3);return[`M${95-r} 150A${r} ${r*(1.1+q*.3)} 0 0 1 ${95+r} 150`,i===4]}),
  scope:q=>R(13).map(i=>[`M0 ${4+i*11.8}L${50+90*q} 75L190 ${(48+i*4.5).toFixed(1)}`,i===6]),
  member:q=>R(12).map(i=>{const x=4+(i%4)*47,y=4+Math.floor(i/4)*49;return[`M${x} ${y}h40v40h-40z`,i===Math.min(11,Math.floor(q*12)),i===Math.min(11,Math.floor(q*12))]}),
  test:q=>R(13).map(i=>{const no=i===4||i===9;return[no?`M0 ${4+i*11.8}H${40+90*q}`:`M0 ${4+i*11.8}H190`,no]}).concat([[`M${46+90*q} 0V150`,false]])
};
const pattern=(id,q)=>art[id](q).map(([d,h,f])=>`<path d="${d}" stroke="${h?P[id].hot:P[id].line}" stroke-width="${id==='track'?7:h?4:1.3}" fill="${f?P[id].hot:'none'}"/>`).join('');
const boxed=id=>{const k=P[id],dark=k.line!==INK;return `<svg viewBox="0 0 224 300" aria-hidden="true"><path d="M0 16L26 0H224L196 16z" fill="${k.face}" stroke="${INK}"/><path d="M0 16L26 0H224L196 16z" fill="#fff" opacity=".35"/><path d="M196 16L224 0V286L196 300z" fill="${k.face}" stroke="${INK}"/><path d="M196 16L224 0V286L196 300z" fill="#000" opacity=".28"/><path d="M0 16H196V300H0z" fill="${k.face}" stroke="${INK}"/>
<g fill="${dark?'#fff':INK}" font-family="Funnel Display,Funnel Sans,sans-serif" font-weight="500" font-size="27" letter-spacing="-.5">${k.label.map((l,i)=>`<text x="14" y="${50+i*28}">${l}</text>`).join('')}</g>
<svg x="3" y="114" width="190" height="150" viewBox="0 0 190 150" overflow="hidden"><g class="art" fill="none">${pattern(id,.5)}</g></svg>
<text x="14" y="287" font-family="Funnel Display,Funnel Sans,sans-serif" font-weight="500" font-size="15" letter-spacing="-.3" fill="${dark?'#fff':INK}">people.md</text></svg>`};
const shelf=ids=>ids.map(id=>`<li data-id="${id}"><div class="stand">${boxed(id)}</div><div class="info"><h3>${P[id].n}</h3><p class="soft">${P[id].text}</p><p class="price">${price(P[id])}</p><button class="btn" type="button" data-add="${id}">Add</button></div></li>`).join('');
$('#shelf1').innerHTML=shelf(KIT);$('#shelf2').innerHTML=shelf(['member','hub','scope','test']);
all('.shelf li').forEach(li=>{
  const g=li.querySelector('.art'),id=li.dataset.id;let now=.5,to=.5,run=0;
  const move=()=>{now+=(to-now)*.16;g.innerHTML=pattern(id,now);run=Math.abs(to-now)>.004?requestAnimationFrame(move):0},go=v=>{if(calm.matches)return;to=v;run||=requestAnimationFrame(move)};
  li.addEventListener('pointermove',e=>{const r=li.getBoundingClientRect();go(clamp((e.clientX-r.left)/r.width))});li.addEventListener('pointerleave',()=>go(.5));
});

/* ---------- Helpers shared by the tools ---------- */
const chips=(el,list,on,pick)=>{const box=$(el);box.innerHTML=list.map(x=>`<button type="button" aria-pressed="${on(x)}">${esc(x)}</button>`).join('');
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=[...box.children].indexOf(b);pick(list[i]);[...box.children].forEach((c,n)=>c.setAttribute('aria-pressed',on(list[n])));save()}};
const flip=(a,x)=>a.includes(x)?a.filter(y=>y!==x):[...a,x];

/* ---------- Tabs ---------- */
const tabs=all('#tabs button');
function openTab(i,focus){S.tab=i;tabs.forEach((t,n)=>{t.setAttribute('aria-selected',n===i);t.tabIndex=n===i?0:-1;$('#p'+n).hidden=n!==i});$('#tabs').style.setProperty('--at',(i+1)/3);if(focus)tabs[i].focus({preventScroll:true});save()}
tabs.forEach((t,i)=>{t.onclick=()=>openTab(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)openTab((i+d+3)%3,true)}});
const toBench=()=>{const y=$('.bench').getBoundingClientRect().top;if(y<60||y>innerHeight*.6)$('.bench').scrollIntoView()};

/* ---------- 1. Scan ---------- */
function drawTasks(){
  $('#tasks').innerHTML=S.tasks.map((t,i)=>`<div class="task" data-i="${i}"><span>${esc(t.n)}</span><div class="step"><button type="button" data-d="-1" aria-label="Fewer hours: ${esc(t.n)}">−</button><output>${t.h} hrs</output><button type="button" data-d="1" aria-label="More hours: ${esc(t.n)}">+</button></div><select id="fit${i}" aria-label="How it goes: ${esc(t.n)}">${FITS.map((f,n)=>`<option value="${n}"${n===t.f?' selected':''}>${f}</option>`).join('')}</select><button type="button" class="x" aria-label="Remove ${esc(t.n)}">×</button></div>`).join('')||'<p class="soft">Add a task to get started.</p>';
}
function drawRank(){
  const live=S.tasks.filter(t=>t.h>0),score=t=>t.f===2?-1/(t.h+1):t.h*(t.f?.6:1),list=[...live].sort((a,b)=>score(b)-score(a)),best=list[0]&&list[0].f<2?list[0]:null,max=Math.max(1,...live.map(t=>t.h));
  const can=live.filter(t=>t.f<2).reduce((a,t)=>a+t.h,0),total=live.reduce((a,t)=>a+t.h,0);
  $('#ranked').innerHTML=(best?`<div class="top"><p class="soft">Start with</p><h3>${esc(best.n)}</h3><p>${best.h} hours a week, and it ${best.f?'only needs a quick check before it goes out':'goes the same way every time'}.</p><button class="btn" type="button" data-build="${S.tasks.indexOf(best)}">Build this one</button></div>`
    :`<div class="top"><h3>Nothing to hand over yet</h3><p>These tasks all need judgement. Add something routine and scan again.</p></div>`)
    +list.map(t=>`<div class="rank${t===best?' hot':''}${t.f===2?' keep':''}">${t.f<2?`<button type="button" data-build="${S.tasks.indexOf(t)}" aria-label="Build ${esc(t.n)}">${esc(t.n)}</button>`:`<span>${esc(t.n)}</span>`}<span>${LANES[t.f][0]}</span><i style="width:${t.h/max*100}%"></i></div>`).join('')
    +(total?`<p class="soft small" style="margin-top:14px">Ranked by hours, with tasks that need less checking moved up. AI could help with tasks that take ${can} of these ${total} hours, which is where to look, not a promise of time saved.</p>`:'');
  if(still.matches)draw(0);
}
const redo=()=>{drawTasks();drawRank();save()};
$('#tasks').addEventListener('click',e=>{const row=e.target.closest('.task'),b=e.target.closest('button');if(!row||!b)return;const t=S.tasks[row.dataset.i];
  if(b.dataset.d){t.h=Math.max(0,Math.min(40,t.h+ +b.dataset.d));row.querySelector('output').textContent=t.h+' hrs';drawRank();save()}else{S.tasks.splice(row.dataset.i,1);redo()}});
$('#tasks').addEventListener('change',e=>{S.tasks[e.target.closest('.task').dataset.i].f=+e.target.value;drawRank();save()});
$('#addTask').addEventListener('submit',e=>{e.preventDefault();const f=$('#newTask'),n=f.value.trim();if(!n){f.focus();return}S.tasks.push(T(n,2,1,['Documents'],''));f.value='';redo()});
$('#ranked').addEventListener('click',e=>{const b=e.target.closest('[data-build]');if(b)startBuild(S.tasks[b.dataset.build])});

/* ---------- 2. Build ---------- */
const GOOD='Short and clear\nFollows the last good example';
function startBuild(t){S.b={n:t.n,h:t.h,when:t.f===0?'Every Monday':'When I ask',src:[...t.src],good:t.good||GOOD,who:'',stop:['Anything it isn’t sure about']};drawBuild();openTab(1,true);toBench()}
const slug=n=>(n.toLowerCase().normalize('NFKD').replace(/\b(claude|anthropic)\b/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,''))||'my-skill';
function skillText(){
  const b=S.b,n=(b.n.trim()||'My task').replace(/[<>]/g,''),low=/^[A-Z][a-z]/.test(n)?n[0].toLowerCase()+n.slice(1):n,who=b.who.trim()||'the person who asked',good=b.good.split('\n').map(x=>x.trim()).filter(Boolean);
  const when={'When I ask':'Use when someone asks for help with it.','Every day':'Use for the daily run, or when someone asks.','Every Monday':'Use for the Monday run, or when someone asks.','At month end':'Use for the month-end run, or when someone asks.','When something arrives':'Use when a new item arrives that needs it.'}[b.when];
  return ['---',`name: ${slug(n)}`,`description: "Helps with this job: ${low.replace(/["\\]/g,'')}. ${when}"`,'---','',`# ${n}`,'','## Before you start','- Read people.md first, if there is one.',...(b.src.length?[`- Look in: ${b.src.join(', ')}`]:['- Ask where the information lives']),'- If anything is missing, ask for it. Never guess.','','## Steps',/^(When I|When s)/.test(b.when)?'1. Read the request, then find what it needs in the places above.':'1. Gather what’s new since last time.','2. Write a draft that matches “What good looks like”.','3. Check every name, number and date against the source.','4. List anything you’re unsure about at the top.',`5. Show it to ${who} and wait for a yes.`,'','## What good looks like',...(good.length?good:['Ask for one good example first']).map(g=>'- '+g),'','## Always hand to a person',...(b.stop.length?b.stop:['Anything it isn’t sure about']).map(s=>'- '+s.replace('it isn’t','you aren’t'))].join('\n');
}
let shown=null;
function drawSkill(){const lines=skillText().split('\n'),old=shown&&new Set(shown);$('#fName').textContent=slug(S.b.n)+' / SKILL.md';$('#skill').innerHTML=lines.map(l=>`<span${old&&l&&!old.has(l)?' class="new"':''}>${esc(l)}</span>`).join('');shown=lines}
function drawBuild(){
  shown=null;$('#bName').value=S.b.n;$('#bGood').value=S.b.good;$('#bWho').value=S.b.who;
  chips('#bWhen',WHEN,x=>S.b.when===x,x=>{S.b.when=x;drawSkill()});chips('#bSrc',SRC,x=>S.b.src.includes(x),x=>{S.b.src=flip(S.b.src,x);drawSkill()});chips('#bStop',STOP,x=>S.b.stop.includes(x),x=>{S.b.stop=flip(S.b.stop,x);drawSkill()});drawSkill();
}
[['#bName','n'],['#bGood','good'],['#bWho','who']].forEach(([id,k])=>$(id).addEventListener('input',e=>{S.b[k]=e.target.value;drawSkill();save()}));
$('#copy').addEventListener('click',async()=>{const b=$('#copy');b.textContent=await copyText(skillText(),$('#skill'))?'Copied':'Selected, now copy';setTimeout(()=>b.textContent='Copy',2200)});
$('#toTrack').addEventListener('click',()=>{const n=S.b.n.trim()||'My task',c=S.cards.find(c=>c.mine&&c.n===n);if(!c)S.cards.push({id:Date.now(),n,o:S.b.who.trim()||'You',h:S.b.h||2,s:1,d:0,mine:true});drawBoard();openTab(2,true);toBench();save()});

/* ---------- 3. Track ---------- */
const arrow=d=>`<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${d>0?'M3 10h13M11 5l5 5-5 5':'M17 10H4M9 5l-5 5 5 5'}"/></svg>`;
function drawBoard(){
  const live=S.cards.filter(c=>c.s===3),due=live.filter(c=>c.d>30).length;
  $('#tally').innerHTML=`<p><span class="num">${live.reduce((a,c)=>a+c.h,0)} hrs</span><span class="soft">of weekly work with a live automation</span></p><p><span class="num">${due}</span><span class="soft">due a check</span></p><p class="soft small" style="align-self:end">Priya, Sam, Jo and Ali are examples.</p>`;
  $('#board').innerHTML=STAGES.map((s,i)=>{const cs=S.cards.filter(c=>c.s===i);return `<section class="col"><h3>${s}<span class="soft">${cs.length}</span></h3>${cs.map(c=>`<div class="card${c.mine?' mine':''}"><b>${esc(c.n)}</b><span class="soft">${esc(c.o)}, ${c.h} hrs a week</span>${i===3?`<span class="${c.d>30?'due':'soft'}">${c.d?`Checked ${c.d} days ago`:'Checked today'}</span>`:''}<div class="move" data-id="${c.id}">${c.d>30&&i===3?'<button type="button" class="ok" data-ok>Mark as checked</button>':`<button type="button" data-m="-1" aria-label="Move ${esc(c.n)} back"${i?'':' disabled'}>${arrow(-1)}</button><button type="button" data-m="1" aria-label="Move ${esc(c.n)} on"${i<3?'':' disabled'}>${arrow(1)}</button>`}</div></div>`).join('')}</section>`}).join('');
}
$('#board').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.parentElement.dataset.id,c=S.cards.find(c=>c.id==id);if('ok' in b.dataset)c.d=0;else{c.s=Math.max(0,Math.min(3,c.s+ +b.dataset.m));if(c.s===3)c.d=0}drawBoard();save();(document.querySelector(`[data-id="${id}"] button:not([disabled])`))?.focus({preventScroll:true})});

/* ---------- Learning hub: lesson one is drawn from its time in seconds ---------- */
const END=56,CAPS=[[0,'Meet Claude, your newest hire. Brilliant, fast, and starting fresh every morning.'],[6,'Everything you say goes on a whiteboard. Claude rereads all of it before each reply.'],[13,'A long chat fills the board. Then it’s wiped down to a short summary, and the detail goes.'],[21,'You can’t give Claude a brain. But you can build Claude an office.'],[26,'Rules on the wall: how you like things done. Claude checks them every time.'],[31,'A notebook on the desk: the decisions you made, and where you got to.'],[36,'A filing cabinet: the templates and documents you use again and again.'],[41,'A shelf of skills: one book for each job Claude has already learned.'],[46,'Next morning, Claude walks in, picks up the notebook, and carries on where you left off.']];
const vid=$('#vid'),vx=vid.getContext('2d');let vt=54.5,playing=false,last=0,begun=false,vr=0;
const at=(t,s,d)=>smooth((t-s)/d);
function ln(pts,k=1,c='#dff1f7',w=2.4){ // draw a line up to fraction k of its length
  if(k<=0)return;const L=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));let left=L.reduce((a,b)=>a+b,0)*k;
  vx.beginPath();vx.moveTo(...pts[0]);for(let i=0;i<L.length&&left>0;i++){const f=Math.min(1,left/(L[i]||1));vx.lineTo(mix(pts[i][0],pts[i+1][0],f),mix(pts[i][1],pts[i+1][1],f));left-=L[i]}
  vx.strokeStyle=c;vx.lineWidth=w;vx.lineJoin=vx.lineCap='round';vx.stroke();
}
const rc=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],fillr=(x,y,w,h,c='#03151d')=>{vx.fillStyle=c;vx.fillRect(x,y,w,h)};
const curve=(()=>{const q=[[116,350],[250,205],[430,250],[588,366],[752,388],[877,276]],o=[];for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],c=q[i+1],d=q[i+2]||c;for(let s=0;s<1;s+=.05)o.push([0,1].map(k=>.5*((2*b[k])+(c[k]-a[k])*s+(2*a[k]-5*b[k]+4*c[k]-d[k])*s*s+(3*b[k]-a[k]-3*c[k]+d[k])*s*s*s)))}o.push(q[q.length-1]);return o})();
function lesson(t){
  const cw=vid.clientWidth||640,d=Math.min(2,devicePixelRatio||1);if(vid.width!==Math.round(cw*d)){vid.width=Math.round(cw*d);vid.height=Math.round(cw*d*9/16)}
  const k=vid.width/960,size=Math.max(21,13*d/k);vx.setTransform(k,0,0,k,0,0);fillr(0,0,960,540);
  const say=(s,x,y,a,c='#dff1f7',z=size,al='center')=>{if(a<=0)return;vx.globalAlpha=a;vx.fillStyle=c;vx.font=`500 ${z}px "Funnel Sans",system-ui,sans-serif`;vx.textAlign=al;vx.fillText(s,x,y);vx.globalAlpha=1};
  const day2=t>48,pale='#dff1f755';
  ln([[30,460],[930,460]],at(t,0,1.2));                                             // floor
  ln(rc(70,230,92,230),at(t,.3,1.3));ln([[146,345],[146,353]],at(t,1.4,.3),'#dff1f7',5); // door
  say(day2?'Day 2':'Day 1',116,212,at(t,1,.6),day2?HOT:'#dff1f7');
  // whiteboard and the chat filling it
  ln(rc(330,70,360,190),at(t,6,1.4));
  const rows=t<13?at(t,7.6,5)*7:7+at(t,13,4.4)*7,wipe=at(t,18,1.8);
  if(t<48)for(let i=0;i<14;i++){const r=clamp(rows-i);if(!r)continue;const w=110+rnd(i+3)*110,y=86+i*12.4,x=i%2?674-w:346;vx.save();vx.beginPath();vx.rect(330+360*wipe,60,370,210);vx.clip();ln([[x,y],[x+w*r,y]],1,i%2?'#7fb9cb':'#dff1f7',4.5);vx.restore()}
  if(t>18&&wipe<1)ln([[330+360*wipe,74],[330+360*wipe,256]],1,HOT,7);
  if(t<48){ln([[346,86],[560,86]],at(t,19.9,.6),HOT,4.5);ln([[346,98.4],[500,98.4]],at(t,20.3,.5),HOT,4.5)}
  // where the four pieces of the office will go
  const plan=at(t,22,1.2);if(plan){vx.setLineDash([5,9]);[[210,130,86,112,26.4],[546,360,84,18,31.4],[722,320,84,140,36.4],[836,150,96,310,41.4]].forEach(q=>{if(t<q[4]+1.2)ln(rc(q[0],q[1],q[2],q[3]),plan,pale,2)});vx.setLineDash([])}
  const a=at(t,26.4,1.2),n=at(t,31.4,1.2),f=at(t,36.4,1.2),s=at(t,41.4,1.2),lit=q=>t>q&&t<q+4.6?HOT:'#dff1f7';
  ln(rc(210,130,86,112),a,lit(26.4));for(let i=0;i<4;i++){const y=152+i*23;ln([[222,y],[227,y+5],[235,y-5]],at(t,27.4+i*.3,.3),HOT,3);ln([[244,y],[284,y]],at(t,27.5+i*.3,.3),'#dff1f7',3)}say('Rules',253,266+size*.3,a);
  ln(rc(722,320,84,140),f,lit(36.4));for(let i=0;i<3;i++){const o=i===1?at(t,38,.7)*10:0,y=326+i*45;if(f>.9){fillr(729-o,y,70+o,36);ln(rc(729-o,y,70+o,36),at(t,37.4+i*.2,.5));ln([[756-o,y+16],[772-o,y+16]],at(t,37.7+i*.2,.3),'#dff1f7',4)}}say('Files',764,310,f);
  ln(rc(836,150,96,310),s,lit(41.4));for(let r=0;r<4;r++){const y=226+r*77;ln([[836,y],[932,y]],at(t,42+r*.15,.4));for(let i=0;i<6;i++){const h=38+rnd(r*7+i)*22,x=844+i*14;ln(rc(x,y-h,10,h-2),at(t,42.4+r*.3+i*.07,.3),r===1&&i===2?HOT:'#dff1f7',r===1&&i===2?3.4:1.8)}}say('Skills',884,140,s);
  // Claude walks in, sits down, goes home, comes back
  const inn=at(t,1.8,2.2),out=at(t,46,1.6),back=at(t,48.6,1.7),x=t<46?mix(116,470,inn):t<48?mix(470,116,out):mix(116,470,back),walk=(t>1.8&&t<4)||(t>46&&t<47.6)||(t>48.6&&t<50.3),bob=walk?Math.abs(Math.sin(t*8))*-5:Math.sin(t*1.6)*1.2;
  if(t>1.6&&!(t>47.6&&t<48.6)){const y=338+bob;vx.fillStyle='#03151d';vx.beginPath();vx.arc(x,y,24,0,7);vx.fill();ln(R(33).map(i=>[x+24*Math.sin(i/32*6.283),y-24*Math.cos(i/32*6.283)]),1);
    const blink=(t%3.7)<.14;[-8,8].forEach(e=>ln([[x+e,y-4],[x+e,y+(blink?-4:3)]],1,'#dff1f7',4));ln([[x-7,y+11],[x,y+14],[x+7,y+11]],1,'#dff1f7',2.4);
    ln([[x-30,460],[x-27,384+bob],[x-14,370+bob],[x+14,370+bob],[x+27,384+bob],[x+30,460]],1)}
  // desk in front
  const dk=at(t,.8,1.2);if(dk>.95)fillr(385,381,260,78);ln(rc(384,380,262,80),dk);
  ln([[588,376],[560,370],[548,374]],n,lit(31.4),3);ln([[588,376],[616,370],[628,374]],n,lit(31.4),3);if(n)[-1,1].forEach(e=>{for(let i=0;i<2;i++)ln([[588+e*8,364-i*7],[588+e*32,360-i*7]],at(t,32.5+i*.4,.4),HOT,3)});say('Notebook',588,408+size*.3,n);
  // the thread ties it together
  ln(curve,at(t,50.4,3.2),HOT,5);if(day2){ln(rc(330,70,360,190),1);say('What’s next?',510,178,at(t,53,.7),'#dff1f7',34)}
}
const cap=t=>CAPS.reduce((a,c)=>t>=c[0]?c[1]:a,''),clock=t=>`0:${String(Math.floor(t)).padStart(2,'0')}`;
function showLesson(){lesson(vt);const c=cap(begun?vt:0);if($('#cap').textContent!==c)$('#cap').textContent=c;$('#seek').value=begun?vt:0;$('#seek').setAttribute('aria-valuetext',`${Math.floor(begun?vt:0)} of ${END} seconds`);$('#time').textContent=clock(begun?vt:0)+' / '+clock(END);$('#play').textContent=playing?'Pause':begun&&vt>=END?'Again':'Play'}
function roll(n){vr=0;if(!playing)return;vt=Math.min(END,vt+(n-last)/1000);last=n;if(vt>=END)playing=false;showLesson();if(playing)vr=requestAnimationFrame(roll)}
function toggle(){if(!begun||vt>=END)vt=0;begun=true;playing=!playing;$('#big').hidden=true;last=performance.now();showLesson();if(playing&&!vr)vr=requestAnimationFrame(roll)}
$('#big').onclick=$('#play').onclick=toggle;vid.addEventListener('click',toggle);$('#tracks').addEventListener('click',e=>{if(!e.target.closest('a'))return;e.preventDefault();$('.lesson').scrollIntoView({block:'center'});if(!playing)toggle()});$('#seek').addEventListener('input',e=>{begun=true;$('#big').hidden=true;vt=+e.target.value;showLesson()});
const vsize=new ResizeObserver(()=>lesson(vt));vsize.observe(vid);document.fonts?.ready.then(()=>lesson(vt));
document.addEventListener('visibilitychange',()=>{last=performance.now()});

const TRACKS=[['Foundations',[['Why Claude forgets','A mental picture that sticks',1],['Set up Claude properly','Your own standing instructions'],['Connect your tools','A first working connection'],['Brief it like a colleague','A brief you can reuse']]],
  ['Your office',[['Rules on the wall','Your rules file'],['The notebook','A running memory'],['Who’s who','A stakeholder map'],['Sound like yourself','A voice guide']]],
  ['Skills',[['One skill, one job','Your first skill'],['Turn a good chat into a skill','A second skill'],['Test it before you trust it','A three-example test']]],
  ['Automations',[['Pick the right first one','A ranked shortlist'],['Run it on a schedule','A weekly run'],['Where a person signs off','A clear hand-over point']]],
  ['Sharing',[['Package skills for your team','A team installer'],['Keep them current','A monthly check']]]],LESSONS=TRACKS.reduce((a,t)=>a+t[1].length,0);
$('#tracks').innerHTML=TRACKS.map(([n,l])=>`<section><h3>${n}</h3><ul>${l.map(([a,b,free])=>`<li${free?' class="free"':''}>${free?`<a href="#hub">${a}</a>`:a}<small>${free?'Free to watch now':'You make: '+b[0].toLowerCase()+b.slice(1)}</small></li>`).join('')}</ul></section>`).join('');
// Team progress: one block per lesson, grouped by track. Names are examples.
const TEAM=[['Priya',16],['Sam',11],['Jo',7],['Ali',2]];
function drawTeam(){const bar=n=>{let i=0;return TRACKS.map(t=>`<span class="grp" style="--n:${t[1].length}">${t[1].map(()=>`<i${i++<n?' class="f"':''}></i>`).join('')}</span>`).join('')};
  $('#team').innerHTML=`<div class="mate names" aria-hidden="true"><b></b><div class="blocks">${TRACKS.map(t=>`<span style="--n:${t[1].length}">${t[0]}</span>`).join('')}</div><span></span></div>`+[['You',S.lesson?1:0],...TEAM].map(([n,d])=>`<div class="mate${n==='You'?' you':''}"><b>${n}</b><div class="blocks" aria-hidden="true">${bar(d)}</div><span>${d===LESSONS?'All done':d?`${d} of ${LESSONS}`:'Not started'}</span></div>`).join('')}
const OPTS=[['Repeat yourself until it gets it',0,'That fills the whiteboard even faster. Try another.'],['Start a fresh chat and point it at your notes',1,'That’s it. A clean whiteboard, and the notebook has the detail.'],['Paste the whole chat into a new one',0,'That brings the clutter with it. Try another.']];
function drawQuiz(){$('#opts').innerHTML=OPTS.map((o,i)=>`<button type="button" data-i="${i}"${S.lesson&&o[1]?' class="yes"':''}>${o[0]}</button>`).join('');$('#ans').textContent=S.lesson?OPTS[1][2]:'';$('#pbar').style.width=(S.lesson?1:0)/LESSONS*100+'%';$('#ptext').textContent=`${S.lesson?1:0} of ${LESSONS} lessons done`;drawTeam()}
$('#opts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||S.lesson)return;const o=OPTS[b.dataset.i];if(o[1]){S.lesson=true;drawQuiz();save()}else{b.className='no';$('#ans').textContent=o[2]}});

/* ---------- Scoping ---------- */
const TYPES={'Helpdesk assistant':['answer everyday questions from your own documents','Actions in other systems, until answers are reliable','Which questions must always go to a person'],'Regular reporting':['pull the numbers together and draft the report','Changing how the figures are calculated','Which source is right when two disagree'],'Drafting documents':['draft documents in your format and tone','Sending anything without a person’s approval','Two or three examples of a good one'],'Joining up systems':['move information between systems without retyping','Replacing any of the systems','Whether each system has a safe way in and out'],'Not sure yet':['find the best place to start','Building anything before there’s a ranked list','Who should take part in the scan']};
function route(){const s=S.scope;if(s.type==='Not sure yet')return['scan','Start with the Scanner','You don’t need a project yet. Find out what’s worth fixing first.'];
  if(s.who==='Just my team'&&s.data==='No'&&s.type!=='Joining up systems')return['kit','You may not need a project','This looks small enough to build yourselves with the Automation Kit.'];return['scope','Worth a proper scope','There’s enough here to get wrong. Settle the points above before anyone starts building.']}
function drawScope(){const s=S.scope,t=TYPES[s.type],r=route(),sys=s.sys.trim(),settle=[t[2]];
  if(s.data!=='No')settle.push(s.data==='Yes'?'What personal data it may read, and who approves that':'Whether personal data is involved at all');if(sys)settle.push(`How to connect safely to ${sys}`);if(s.who==='Whole company')settle.push('Who supports it once it’s live');if(s.when==='This month')settle.push('What can wait for version two');
  const who={'Just my team':'your team','A few teams':'a few teams','Whole company':'the whole company','Candidates':'your candidates'}[s.who]||'your team';
  $('#sheet').innerHTML=`<h3>Draft scope: ${esc(s.type==='Not sure yet'?'finding a starting point':s.type.toLowerCase())}</h3><p>A tool for ${who} to ${t[0]}${s.when==='No rush'?'':`, wanted ${s.when.toLowerCase()}`}.</p><h4>Not in version one</h4><ul><li>${t[1]}</li></ul><h4>To settle first</h4><ul>${settle.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="route"><h3>${r[1]}</h3><p>${r[2]}</p>${r[0]==='kit'?`<button class="btn" type="button" data-kit>Add the full kit, ${gbp(KIT_PRICE)}</button>`:`<button class="btn" type="button" data-add="${r[0]}" data-say="Add the ${P[r[0]].n}, ${gbp(P[r[0]].one)}">Add</button>`}</div>`;drawBasket()}
function drawScopeForm(){const c=(el,k,l)=>chips(el,l,x=>S.scope[k]===x,x=>{S.scope[k]=x;drawScope()});c('#sType','type',Object.keys(TYPES));c('#sWho','who',['Just my team','A few teams','Whole company','Candidates']);c('#sData','data',['Yes','No','Not sure']);c('#sWhen','when',['No rush','This quarter','This month']);$('#sSys').value=S.scope.sys;drawScope()}
$('#sSys').addEventListener('input',e=>{S.scope.sys=e.target.value;drawScope();save()});

/* ---------- Basket ---------- */
const parts=KIT.reduce((a,k)=>a+P[k].one,0);$('#kitPrice').textContent=gbp(KIT_PRICE);$('#kitSave').textContent=gbp(parts-KIT_PRICE);
const kits=()=>Math.min(...KIT.map(k=>S.basket[k]||0));
function totals(){let one=0,mo=0,n=0;for(const[id,q]of Object.entries(S.basket)){n+=q;one+=(P[id].one||0)*q;mo+=(P[id].mo||0)*q}const off=kits()*(parts-KIT_PRICE);return{one:one-off,mo,n,off}}
const plural={person:'people'},units=(q,u)=>`${q} ${q===1?u:plural[u]||u+'s'}`,sumText=t=>[t.one&&gbp(t.one)+' once',t.mo&&gbp(t.mo)+' a month'].filter(Boolean).join(' and ');
function drawBasket(){
  const t=totals(),n=Object.keys(S.basket).length;$('#count').textContent=n;$('#basketBtn').setAttribute('aria-label',`Basket, ${n} ${n===1?'item':'items'}`);$('#tray').hidden=!n;document.body.classList.toggle('has',!!n);$('#traySum').textContent=sumText(t);
  all('[data-add]').forEach(b=>{const on=!!S.basket[b.dataset.add];b.setAttribute('aria-pressed',on);b.textContent=on?'In basket':b.dataset.say||'Add';if(b.dataset.say&&!on)b.removeAttribute('aria-label');else b.setAttribute('aria-label',on?`In basket: ${P[b.dataset.add].n}. Remove`:`Add ${P[b.dataset.add].n} to basket`)});
  all('[data-kit]').forEach(b=>{const on=kits()>0;b.setAttribute('aria-pressed',on);b.dataset.say||=b.textContent;b.textContent=on?'Kit in basket':b.dataset.say});
  $('#items').innerHTML=n?Object.entries(S.basket).map(([id,q])=>`<div class="item" data-id="${id}"><b>${P[id].n}</b><span>${P[id].mo?gbp(P[id].mo*q)+' a month':gbp(P[id].one*q)}</span><div class="step"><button type="button" data-q="-1" aria-label="Fewer: ${P[id].n}">−</button><output>${units(q,P[id].unit)}</output><button type="button" data-q="1" aria-label="More: ${P[id].n}">+</button></div><span class="soft small">${P[id].note||''}</span></div>`).join('')+(t.off?`<div class="sum"><span>Full kit saving</span><span>−${gbp(t.off)}</span></div>`:'')+(t.one?`<div class="sum t"><span>To pay once</span><span>${gbp(t.one)}</span></div>`:'')+(t.mo?`<div class="sum${t.one?'':' t'}"><span>Each month</span><span>${gbp(t.mo)}</span></div>`:'')+`<p class="soft small">Draft prices. ${S.basket.member?n>1?'Membership includes VAT. Everything else is plus VAT.':'Including VAT. Nothing to pay for the first two weeks.':'Plus VAT.'}</p>`:'<p>Nothing in here yet. The Scanner is a good place to start.</p>';
  $('#order').hidden=!n;save();
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),k=e.target.closest('[data-kit]');
  if(a){const id=a.dataset.add;S.basket[id]?delete S.basket[id]:S.basket[id]=1;drawBasket()}
  else if(k){if(kits()>0)KIT.forEach(id=>delete S.basket[id]);else KIT.forEach(id=>S.basket[id]||=1);drawBasket()}
  const m=$('.menu');if(m.open&&(!m.contains(e.target)||e.target.closest('a')))m.open=false});
$('#items').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const id=b.closest('.item').dataset.id,q=S.basket[id]+ +b.dataset.q,d=b.dataset.q;q>0?S.basket[id]=Math.min(99,q):delete S.basket[id];drawBasket();($(`#items [data-id="${id}"] [data-q="${d}"]`)||$('#close')).focus()});
const dlg=$('#basket');$('#basketBtn').onclick=$('#trayBtn').onclick=()=>dlg.showModal();$('#close').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const mail=(form,field,note,done)=>$(form).addEventListener('submit',e=>{e.preventDefault();const f=$(field),ok=f.value.trim()&&f.checkValidity();$(note).textContent=ok?done:'Please add an email address, like name@example.com.';if(!ok)f.focus()});
mail('#order','#omail','#onote','This is a mock-up, so nothing was ordered or charged. Payment gets connected when the site goes live.');
mail('#wait','#wmail','#wnote','This is a mock-up, so nothing was sent. The list gets connected when the site goes live.');

/* ---------- Start ---------- */
function drawAll(){
  if(!S.b)S.b={n:'Weekly headcount report',h:3,when:'Every Monday',src:[...TEAMS.People[0].src],good:TEAMS.People[0].good,who:'',stop:['Pay','Anything it isn’t sure about']};
  chips('#teams',Object.keys(TEAMS),x=>S.team===x,x=>{S.team=x;S.tasks=copyTasks(x);redo()});
  drawTasks();drawRank();drawBuild();drawBoard();drawQuiz();drawScopeForm();drawBasket();openTab(S.tab);showLesson();
}
$('#reset').addEventListener('click',()=>{const f=fresh();Object.assign(S,{team:f.team,tasks:f.tasks,cards:f.cards,b:null,tab:0});drawAll();toBench()});
const good=d=>d&&d.v===1&&Array.isArray(d.tasks)&&Array.isArray(d.cards);
let kept;try{kept=JSON.parse(localStorage.getItem(KEY))}catch{} // read before the first save
const boot=d=>{const old=good(d?.s)?d.s:kept;if(good(old))S={...fresh(),...old};if(!TEAMS[S.team])Object.assign(S,{team:'People',tasks:copyTasks('People')});Object.keys(S.basket).forEach(k=>{if(!P[k])delete S.basket[k]});if(d?.m)['#omail','#wmail','#newTask'].forEach((id,i)=>$(id).value=d.m[i]||'');drawAll()};
boot();
const hot=window.claude?.hot;hot?.snapshot?.(()=>({s:S,m:['#omail','#wmail','#newTask'].map(i=>$(i).value)}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
