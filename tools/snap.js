/* Computed-style snapshot of the app and the style guide in fixed states, to prove that a refactor of the stylesheet
   keeps the look (see «Checking a CSS change» in CLAUDE.md). Serve the repo root first (python3 -m http.server 8000), then:
     node tools/snap.js <outdir> [base-url] [config]     e.g. node tools/snap.js /tmp/before http://localhost:8000
   It writes, per state and config (light/dark × text size 100/135 %), the computed styles of every element (<state>.json),
   the selectors that matched (<state>.sel.json) and a screenshot. Fixed clock, reduced motion, a seeded Math.random and a mocked
   results script (nothing is sent anywhere), so two runs of the same code are identical. Compare two runs with tools/snap-cmp.py. */
const {chromium}=require('playwright');const fs=require('fs');
const out=process.argv[2], BASE=(process.argv[3]||'http://localhost:8000').replace(/\/$/,''), ONLY=process.argv[4];
if(!out){console.error('usage: node tools/snap.js <outdir> [base-url] [light-1|light-1.35|dark-1|dark-1.35]');process.exit(2);}fs.mkdirSync(out,{recursive:true});
const KPI={month:'2026-11',state:'trial',pct:74,parts:{weeks:79,exam:null,quality:100,regularity:100},weeksDone:2,weeksTotal:5,absentDays:0,graceUntil:'',examPending:true,loss:6,lossIfExamMissed:12,threshold:80,cap:30};
const ME={ok:true,level:'barista',name:'Тестовый сотрудник',branch:'Ağ Şəhər',progressProtocol:2,passThreshold:0.7,xp:1140,weekXp:660,weekTests:2,streak:3,owlsMonth:18,owlsTotal:18,owlsCap:50,badges:['first','perfect'],exam:null,
 limits:{test:3},perDay:1,week:{test:1},todayUsed:false,daily:{done:false,streak:4},plan:{tests:{test:1},tried:{test:0},testsDone:1,testsNeed:3,lessons:0,lessonsNeed:2,full:false},kpi:KPI,
 board:{people:[{name:'Тестовый сотрудник',branch:'Ağ Şəhər',xp:660,me:true},{name:'Второй',branch:'Mərkəzi Park',xp:350,me:false}],rank:1,branches:[{branch:'Mərkəzi Park',xp:70,staff:5}]},progress:{read:[],box:{},ts:0}};
const P=['color','background-color','background-image','border-top-width','border-top-style','border-top-color','border-right-width','border-right-color','border-bottom-width','border-bottom-color','border-left-width','border-left-color',
 'border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius','box-shadow','font-size','font-weight','line-height','letter-spacing','text-transform','font-style','text-decoration-line',
 'padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-right','margin-bottom','margin-left','row-gap','column-gap','display','flex-direction','flex-grow','flex-basis','align-items','justify-content',
 'grid-template-columns','position','top','left','right','bottom','z-index','opacity','transform','-webkit-mask-image','backdrop-filter','overflow-x','overflow-y','white-space','text-align','vertical-align','cursor','transition-property','transition-duration','min-height','min-width','max-width','aspect-ratio','object-fit','visibility','list-style-type','fill','stroke','stroke-width'];
const PP=['content','color','background-color','background-image','border-top-width','border-top-color','border-left-width','border-left-color','-webkit-mask-image','width','height','top','left','right','box-shadow','font-size','transform'];
async function dump(page,name){
  const d=await page.evaluate(([P,PP])=>{const res={};const path=el=>{const a=[];while(el&&el.nodeType===1&&el!==document.documentElement){let i=1,s=el;while((s=s.previousElementSibling))i++;a.unshift(el.tagName.toLowerCase()+':'+i);el=el.parentElement;}return a.join('>')};
    document.querySelectorAll('body *').forEach(el=>{if(el.closest('script,style'))return;const cs=getComputedStyle(el);if(cs.display==='none'&&!el.closest('.view.on,header,nav,#overlay,#ltitle,#filters'))return;
      const r=el.getBoundingClientRect();const o={w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.left),y:Math.round(r.top)};P.forEach(p=>o[p]=cs.getPropertyValue(p));
      ['::before','::after'].forEach(ps=>{const c=getComputedStyle(el,ps);if(c.content&&c.content!=='none'&&c.content!=='normal'){const q={};PP.forEach(p=>q[p]=c.getPropertyValue(p));o[ps]=q;}});res[path(el)]=o;});return res;},[P,PP]);
  const used=await page.evaluate(()=>{const ok=[];const walk=rs=>{for(const r of rs){if(r.cssRules&&!r.selectorText){walk(r.cssRules);continue;}if(!r.selectorText)continue;
      for(const s0 of r.selectorText.split(',')){const s=s0.trim().replace(/::?(before|after|placeholder|-webkit-[\w-]+)/g,'').replace(/:(active|hover|focus-visible|focus|disabled)/g,'').replace(/:not\(\)/g,'')||'*';
        let m=false;try{m=!!document.querySelector(s)}catch(e){m=true}if(m)ok.push(s0.trim());}}};
    for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}return ok;});
  fs.writeFileSync(`${out}/${name}.sel.json`,JSON.stringify(used));
  fs.writeFileSync(`${out}/${name}.json`,JSON.stringify(d));await page.screenshot({path:`${out}/${name}.png`});}
(async()=>{const b=await chromium.launch();
async function run(theme,ts){
  const tag=`${theme}-${ts}`;const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-11-06T13:30:00+04:00'));
  await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};});
  await p.addInitScript(([t,z])=>{localStorage.setItem('sensum_theme',t);localStorage.setItem('sensum_textsize',z);localStorage.setItem('sensum_favs','["latte"]');},[theme,ts]);
  await p.route('https://script.google.com/**',route=>{const u=new URL(route.request().url());let body;
    if(route.request().method()==='POST')body={ok:true,xp:90,owls:[],progress:{read:[],box:{},ts:1}};
    else if(u.searchParams.get('action')==='whoami')body={ok:true,name:ME.name,branch:ME.branch,level:ME.level};
    else if(u.searchParams.get('action')==='me')body=ME;else body={ok:true,version:'mock'};
    route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)});});
  await p.goto(BASE+'/index.html');await p.waitForTimeout(700);
  const W=ms=>p.waitForTimeout(ms||250), E=f=>p.evaluate(f), S=async n=>{await W();await dump(p,`${tag}-${n}`);};
  const SA=y=>E(`document.getElementById('scrollArea').scrollTop=${y}`);
  await S('01drinks'); await SA(700); await S('02drinks-scroll'); await SA(0);
  await p.click('#tempchips [data-temp="hot"]'); await S('03drinks-hot'); await p.click('#tempchips [data-temp="all"]');
  await E(()=>openItem('lotuslatte')); await S('04sheet-drink'); await E(()=>{document.getElementById('sheet').scrollTop=600}); await S('05sheet-drink-scroll'); await E(()=>hideOverlay());
  await E(()=>openItem('mocha')); await E(()=>{document.getElementById('sheet').scrollTop=400}); await S('06sheet-mocha'); await E(()=>hideOverlay());
  await p.click('nav.tabs button[data-tab="preps"]'); await S('07preps'); await E(()=>openItem(preps[0].id)); await S('08sheet-prep'); await E(()=>hideOverlay());
  await p.click('nav.tabs button[data-tab="vitrina"]'); await S('09vit'); await E(()=>openItem(vit.find(v=>v.img).id)); await S('10sheet-vit'); await E(()=>hideOverlay());
  await E(()=>openItem(vit.find(v=>!v.img).id)); await S('11sheet-vit-noimg'); await E(()=>hideOverlay());
  await E(()=>openPromo(promos[0].id)); await S('12sheet-promo'); await E(()=>hideOverlay());
  await p.click('nav.tabs button[data-tab="more"]'); await S('13more');
  await p.click('#morehub [data-gotab="changes"]'); await S('14changes'); await p.click('#v-changes .back');
  await p.click('#morehub [data-gotab="fav"]'); await S('15fav');
  await p.click('nav.tabs button[data-tab="learn"]'); await S('16learn-guest');
  await p.fill('#lcode','1234'); await p.keyboard.press('Enter'); await W(1200); await S('17learn-home'); await SA(700); await S('18learn-home-2'); await SA(1500); await S('19learn-home-3'); await SA(0);
  await p.click('#learnroot [data-l="mat"]'); await S('20materials');
  await p.click('#learnroot [data-l="matcat"][data-v="d"]'); await S('21matdeck'); await p.click('#learnBack');
  await p.click('#learnroot [data-l="lcat"][data-v="CF"]'); await S('22lessons');
  await p.click('#learnroot [data-l="lesson"]:nth-child(3)'); await S('23lesson'); await SA(2000); await S('24lesson-end');
  await E(()=>{L.nav=[];L.view='home';startCards('d');}); await S('25card-front'); await p.click('#learnroot [data-l="flip"]'); await S('26card-back');
  await E(()=>{L.fc.i=L.fc.deck.length;renderLearn();}).catch(()=>{}); await S('27cards-done');
  await E(()=>{L.view='home';L.nav=[];L.fc=null;startPractice([mkTheoryQ(TH.find(t=>t.type==='one')),mkTheoryQ(TH.find(t=>t.type==='multi')),mkTheoryQ(TH.find(t=>t.type==='order')),mkTheoryQ(TH.find(t=>t.type==='num'))],'x');});
  await S('28q-one'); await p.locator('#learnroot [data-l="ans"]').first().click(); await S('29q-one-done');
  await p.click('#learnroot [data-l="next"]'); await p.locator('#learnroot [data-l="pick"]').first().click(); await S('30q-multi'); await p.click('#learnroot [data-l="submit"]'); await S('31q-multi-done');
  await p.click('#learnroot [data-l="next"]'); {const n=await p.locator('#learnroot [data-l="pick"]').count(); for(let i=n-1;i>=0;i--) await p.locator('#learnroot [data-l="pick"]').nth(i).click();} await S('32q-order'); await p.click('#learnroot [data-l="submit"]'); await S('33q-order-done');
  await p.click('#learnroot [data-l="next"]'); await p.fill('#qnum','12'); await S('34q-num'); await p.click('#qsubmit'); await S('35q-num-done');
  await p.click('#learnroot [data-l="next"]'); await S('36result'); await SA(800); await S('37result-2');
  await p.goto(BASE+'/styleguide.html'); await p.waitForSelector('[data-sg-ready]'); await W(300);
  for(const [i,id] of ['s-color','s-type','s-icons','s-comp'].entries()){await E(`document.getElementById('${id}').scrollIntoView()`); await S('5'+i+'sg-'+id);}
  {const h=await E(()=>document.documentElement.scrollHeight);for(let y=0,k=0;y<h;y+=1400,k++){await E(`window.scrollTo(0,${y})`);await S('6'+String(k).padStart(2,'0')+'sg-page');}}
  if(errs.length){console.log(tag,'errors',errs);process.exitCode=1;} await p.close();}
const cfg=[];for(const theme of ['light','dark'])for(const ts of ['1','1.35'])if(!ONLY||ONLY===`${theme}-${ts}`)cfg.push(run(theme,ts));
await Promise.all(cfg);
await b.close();console.log('done',fs.readdirSync(out).length);})();
