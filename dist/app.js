
'use strict';
const { journeys, sources, glossary } = window.atlasContent;
const main = document.querySelector('#main');
const rail = document.querySelector('#rail');
const menu = document.querySelector('#menu');
const shade = document.querySelector('#shade');
const nav = [
  ['dashboard','dashboard','Dashboard'],['roadmap','route','Learning roadmap'],['introduction','intro','What is WLE?'],
  ['quiz','target','Question bank'],['labs','activity','Simulations'],['progress','check','Study progress'],
  ['formulas','activity','Formula reference'],['glossary','book','Glossary'],['sources','library','Source library']
];
const key = 'wireline-atlas.progress.v1';
const validId = id => Number.isInteger(id) && id >= 1 && id <= 8;
const pad = id => String(id).padStart(2,'0');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storageOK = true;
function readProgress(){
  try {
    const data = JSON.parse(localStorage.getItem(key)) || {};
    return {done:[...new Set((Array.isArray(data.done)?data.done:[]).filter(validId))],last:validId(data.last)?data.last:null};
  } catch {return {done:[],last:null};}
}
let progress = readProgress();
function saveProgress(){
  try {localStorage.setItem(key,JSON.stringify(progress));}
  catch {storageOK=false;}
}
let view = 'grid';
const done = id => progress.done.includes(id);
function status(id){return done(id)?'Completed':progress.last===id?'In progress':'Not started';}
function highPriorityJourney(){
  return journeys.find(j=>progress.last===j.id&&!done(j.id)) || journeys.find(j=>!done(j.id)) || journeys[0];
}
function navGroup(items, section){
  return items.map(([url,glyph,label])=>`<a href="#/${url}" class="nav-link ${url===section?'selected':''}" ${url===section?'aria-current="page"':''}>${icon(glyph)}<span>${label}</span></a>`).join('');
}
function sidebar(section){
  const percent = Math.round(progress.done.length/8*100);
  rail.innerHTML = `<div class="brand-row"><a class="brand" href="#/dashboard"><img width="41" height="41" src="assets/mark.svg" alt=""><span>Wireline <b>Atlas</b><small>FIELD ENGINEERING</small></span></a><button class="icon-button mobile-close" data-action="close" aria-label="Close navigation">${icon('close')}</button></div>
  <nav aria-label="Study navigation"><div class="nav-label">Workspace</div>${navGroup(nav.slice(0,6),section)}<div class="nav-label second">Reference</div>${navGroup(nav.slice(6),section)}</nav>
  <div class="rail-bottom"><div class="progress-title"><span>Journey progress</span><strong>${percent}%</strong></div><div class="progress-track"><i style="width:${percent}%"></i></div><small>${progress.done.length} of 8 overviews complete</small>
  <div class="profile"><span class="avatar">FE</span><div>Personal workspace<small>Field engineer track</small></div></div></div>`;
}
function heading(title,subtitle){return `<div class="page-heading"><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>`;}
function card(j){
  return `<a class="journey-card" href="#/journey/${j.id}">${cardArt(j.id)}<div class="card-copy"><h3>${esc(j.title)}</h3><p>${esc(j.summary)}</p><div class="card-meta"><span class="status ${done(j.id)?'complete':''}">${icon(done(j.id)?'check':'circle',14)} ${status(j.id)}</span><span>${icon('clock',14)} 3–5 min</span></div></div></a>`;
}
function catalogue(isDashboard){
  return `<section class="catalogue"><div class="section-heading"><div><div class="eyebrow"><i></i> Curriculum</div><h2>${isDashboard?'Your learning roadmap':'All journeys'}</h2></div><div class="view-switch" aria-label="Roadmap layout"><button data-view="grid" class="${view==='grid'?'active':''}" aria-label="Grid view" aria-pressed="${view==='grid'}">${icon('grid',17)}</button><button data-view="list" class="${view==='list'?'active':''}" aria-label="List view" aria-pressed="${view==='list'}">${icon('list',18)}</button></div></div><div class="journey-grid ${view==='list'?'as-list':''}">${journeys.map(card).join('')}</div></section>`;
}
function stat(glyph,title,value,unit,route,tone){
  return `<a class="stat" href="#/${route}"><span class="stat-icon ${tone}">${icon(glyph,23)}</span><div><div class="stat-label">${title}</div><div class="stat-number">${value} <small>${unit}</small></div></div></a>`;
}
function dashboard(){
  const j = highPriorityJourney();
  return heading('Learning dashboard','Your personal study space for wireline evaluation and field engineering.') + `
  <section class="feature" aria-label="Featured journey"><div class="feature-copy"><div class="feature-label"><i></i>${progress.done.length===8?'Revisit journey':progress.last===j.id?'Continue journey':'Start here'} <b>/</b> Journey ${pad(j.id)}</div>
  <h2>${esc(j.title)}</h2><p>${esc(j.summary)}</p><div class="feature-actions"><a class="button amber" href="#/journey/${j.id}">${icon('book',17)}${done(j.id)?'Review journey':progress.last===j.id?'Resume journey':'Begin journey'}</a><span>${icon('clock',15)}3–5 min read</span></div></div>
  <figure class="feature-art"><img src="assets/well-section.svg" alt="A surface rig lowers a cable and measuring tool into a well that crosses several rock layers."></figure></section>
  <div class="stats">${stat('route','Journey progress',progress.done.length,'/ 8 completed','roadmap','mint')}${stat('target','Question bank',bank.length,'questions','quiz','sand')}${stat('book','Study progress',courses.reduce((n,c)=>n+c.lessons.length,0),'lessons','progress','blue')}</div>${studyShortcuts()}` + catalogue(true);
}
function refs(items){
 return `<span class="citations">${items.map(r=>{
   const source=sources.find(s=>s.id===r.source);
   return `<a href="#/sources/${r.source}">${esc(r.source)} (${esc(source.date)}) · ${esc(r.section)}</a>`;
 }).join('')}</span>`;
}
function termDetail(t){
  return `<details class="term"><summary>${esc(t.term)}${icon('down',17)}</summary><div><p>${esc(t.definition)}</p>${refs(t.refs)}</div></details>`;
}
function journeyPage(j){
  return `<article class="reader"><div class="eyebrow"><i></i> Journey ${pad(j.id)} of 08</div><h1>${esc(j.title)}</h1><div class="reader-meta">${icon('clock',16)} 3–5 min read <span>·</span> Journey overview</div>
  <section class="question"><span>Core question</span><h2>${esc(j.question)}</h2></section><p class="lead">${esc(j.opening)}</p>
  ${lessonFigure(courses[j.id-1].lessons[0])}
  ${lessonMenu(j.id)}<h2>The main concepts</h2>${j.concepts.map(c=>`<section class="concept"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>${refs(c.refs)}</section>`).join('')}
  <details class="inset"><summary>${icon('cube')} Learning analogy ${icon('down',16)}</summary><div><p>${esc(j.analogy.example)}</p><p><strong>Where it breaks down.</strong> ${esc(j.analogy.limit)}</p></div></details>
  <h2>Field vocabulary</h2>${j.terms.map(t=>termDetail(glossary.find(g=>g.term===t))).join('')}
  <details class="inset"><summary>${icon('route')} Topics in this journey ${icon('down',16)}</summary><ul>${j.topics.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>
  <section class="outcome"><div class="eyebrow">${icon('target',17)} Learning objective</div><p>${esc(j.objective)}</p></section>
  <h2>${j.id===8?'Bringing it together':'Connection to the next journey'}</h2><p>${esc(j.bridge)}</p>
  <div class="reading-actions"><button data-complete="${j.id}" aria-pressed="${done(j.id)}" class="button ${done(j.id)?'secondary':'dark'}">${icon(done(j.id)?'check':'circle',17)} ${done(j.id)?'Marked complete':'Mark overview complete'}</button>${j.id<8?`<a class="button secondary" href="#/journey/${j.id+1}">Next journey · ${pad(j.id+1)}</a>`:'<a class="button secondary" href="#/roadmap">Return to roadmap</a>'}</div>
  ${j.id>1?`<a class="quiet-link" href="#/journey/${j.id-1}">Previous journey · ${esc(journeys[j.id-2].title)}</a>`:''}</article>`;
}
function introduction(){
  return `<article class="reader">${heading('What is wireline evaluation?','An introduction to the work behind a well log.')}
  <section class="question"><span>The starting question</span><h2>A well reaches the target rock. What can we learn from inside the hole?</h2></section>
  <p>Imagine two sandstone layers that look similar in drill cuttings. One might contain mostly salt water. The other might hold oil. Those fragments alone give an engineer little evidence about the fluid still in the pores underground.</p>
  <h2>Take a measurement at a known depth</h2><p>Wireline evaluation (WLE) uses tools conveyed into a well to gather evidence about the surrounding formations. In electric-line logging, a cable connects the downhole instruments to surface equipment. The team records sensor responses against depth to produce a well log.</p>${refs([{source:'SCHON',section:'§3.2, Principle of log measurement'}])}
  <h2>Turn a response into an interpretation</h2><p>A detector can count natural gamma rays. An interpreter can use changes in that count to compare layers. Calling a layer shale is an inference that depends on the minerals present and other evidence. A second measurement can help test that explanation.</p>${refs([{source:'INTEQ',section:'Ch. 3, Gamma Ray Log'},{source:'SCHON',section:'§5.1, Overview'}])}
  <h2>Follow one well through eight journeys</h2><p>Start with why the well exists. Follow the cable to the sensors, connect their responses to rock properties, and consider the crew and barriers that make a measurement possible. Then check the data and decide which uncertainty the next measurement could resolve.</p>
  <div class="outcome"><div class="eyebrow">${icon('target',17)} Field engineer perspective</div><p>Think of a test bench you know from mechanical engineering. Before you trust a result, you ask where the sensor was mounted, what it responded to, and how its reading was checked. Carry those questions downhole.</p></div><a class="button dark" href="#/journey/1">Begin journey 01</a></article>`;
}
function glossaryPage(){
  return heading('Field glossary','Open a term for its meaning and a reference for further reading.')+
   `<div class="search-box">${icon('search')}<input type="search" id="term-search" placeholder="Find a term" aria-label="Find a glossary term"></div><div id="term-results"></div>`;
}
function drawTerms(query=''){
  const items = glossary.filter(t=>t.term.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.term.localeCompare(b.term,'en'));
  document.querySelector('#term-results').innerHTML = `<p class="result-count" role="status">${items.length} ${items.length===1?'term':'terms'}</p>`+(items.length?items.map(termDetail).join(''):'<p>No matching terms. Try “porosity” or “wireline”.</p>');
}
function library(id){
  const s = sources.find(s=>s.id===id);
  if(id && !s) return missing();
  if(s) return `<article class="reader"><div class="eyebrow"><i></i> Source ${esc(s.id)}</div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.author)} · ${esc(s.date)}</p><h2>Coverage</h2><p>${esc(s.coverage)}</p><h2>Where to read</h2><ul>${s.locators.map(l=>`<li>${esc(l)}</li>`).join('')}</ul><h2>Use and limitations</h2><p>${esc(s.limitations)}</p><h2>Related journeys</h2><div class="source-links">${s.journeys.map(n=>`<a href="#/journey/${n}">${pad(n)} · ${esc(journeys[n-1].title)}</a>`).join('')}</div><p class="filename">Local source file<br><code>${esc(s.filename)}</code></p><a class="quiet-link" href="#/sources">All sources</a></article>`;
  return heading('Source library','Five locally reviewed references, with reading locations and limits on their use.')+`<div class="library-list">${sources.map(s=>`<a class="source-tile" href="#/sources/${s.id}"><span class="stat-icon mint">${icon('file',23)}</span><div><div class="eyebrow">${esc(s.id)} · ${esc(s.date)}</div><h2>${esc(s.title)}</h2><p>${esc(s.author)}</p></div>${icon('chevron',18)}</a>`).join('')}</div>`;
}
function missing(){return heading('Page unavailable','The requested page could not be found.')+'<a class="button dark" href="#/dashboard">Open dashboard</a>';}
function toggleMenu(open){
  document.body.classList.toggle('menu-open',open);
  menu.setAttribute('aria-expanded',String(open)); shade.hidden=!open;
  if(open) rail.querySelector('a').focus();
}
menu.innerHTML=icon('menu');
menu.addEventListener('click',()=>toggleMenu(true));
shade.addEventListener('click',()=>{toggleMenu(false);menu.focus();});
document.addEventListener('keydown',event=>{
 if(!document.body.classList.contains('menu-open')) return;
 if(event.key==='Escape'){toggleMenu(false);menu.focus();}
 if(event.key==='Tab'){
   const links=[...rail.querySelectorAll('a,button')];
   if(event.shiftKey&&document.activeElement===links[0]){event.preventDefault();links.at(-1).focus();}
   if(!event.shiftKey&&document.activeElement===links.at(-1)){event.preventDefault();links[0].focus();}
 }
});
document.addEventListener('click',event=>{
 const el=event.target.closest('button, a'); if(!el) return;
 if(el.closest('#rail') && document.body.classList.contains('menu-open')){toggleMenu(false);if(el.tagName==='BUTTON')menu.focus();}
 if(el.dataset.view){view=el.dataset.view;render();main.querySelector(`[data-view="${view}"]`).focus();}
 if(el.dataset.complete){
   const n=Number(el.dataset.complete);
   progress.done=done(n)?progress.done.filter(id=>id!==n):[...progress.done,n];saveProgress();render();
   main.querySelector('[data-complete]').focus({preventScroll:true});
 }
});
document.addEventListener('input',event=>{if(event.target.id==='term-search')drawTerms(event.target.value);});
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();});
function render(navigate=false,recordVisit=navigate){
  const [section='dashboard',id,...extra]=location.hash.slice(1).split('/').filter(Boolean);
  let page, label=nav.find(n=>n[0]===section)?.[2] || 'Page unavailable', selected=section;
  if(section==='lesson' && extra.length===1 && validId(+id) && Number.isInteger(+extra[0]) && courses[+id-1].lessons[+extra[0]-1]){
    const visit=`${+id}/${+extra[0]}`;
    if(recordVisit && getStudy().lastLesson!==visit)changeStudy(data=>{data.lastLesson=visit;});
    page=lessonPage(+id,+extra[0]);label='Lesson '+id+'.'+extra[0];selected='roadmap';
  }
  else if(section==='quick' && !extra.length && ['5','10'].includes(id)){
    page=shortQuizPage('quick',+id,recordVisit);label='Quick Challenge';selected='quiz';
  }
  else if(section==='review' && extra.length<=1 && (!id || validId(+id)) && (!extra.length || courses[+id-1].lessons[+extra[0]-1])){
    page=shortQuizPage('review',id?`${+id}/${+extra[0]||''}`:'',recordVisit);label='Missed questions';selected='quiz';
  }
  else if(section==='quiz' && extra.length<=1 && (!id || validId(+id)) && (!extra.length || courses[+id-1]?.lessons[+extra[0]-1]))page=quizPage(id,extra[0]);
  else if(extra.length || (id && !['journey','sources'].includes(section)))page=missing();
  else switch(section){
    case 'dashboard':page=dashboard();break;
    case 'roadmap':page=heading('Learning roadmap','Follow one well from the first drilling decision to an integrated formation evaluation.')+catalogue(false);break;
    case 'journey':{
      const j=journeys.find(j=>String(j.id)===id);selected='roadmap';
      if(!j){page=missing();break;}
      if(recordVisit && progress.last!==j.id){progress.last=j.id;saveProgress();}
      page=journeyPage(j);label='Journey '+pad(j.id);break;
    }
    case 'progress':page=studyProgress();break;
    case 'speaking':page=speakingPage();label='Speaking practice';break;
    case 'labs':page=labsPage();break;
    case 'introduction':page=introduction();break;
    case 'glossary':page=glossaryPage();break;
    case 'formulas':page=formulaReference();break;
    case 'sources':page=library(id);if(id)label=sources.find(s=>s.id===id)?.id || 'Page unavailable';break;
    default:page=missing();
  }
  sidebar(selected);
  document.querySelector('#crumb').innerHTML=`${icon('layers',17)} <a href="#/dashboard">Workspace</a><span>/</span>${section==='journey'?'<a href="#/roadmap">Roadmap</a><span>/</span>':''}<strong>${esc(label)}</strong>`;
  main.innerHTML=page+(!storageOK?'<p role="status">Browser storage is unavailable. Progress lasts for this visit.</p>':'');
  if(document.querySelector('#term-search'))drawTerms();
  if(section==='formulas')drawFormulas();
  if(section==='labs')drawLabs();
  document.title=label+' · Wireline Atlas';
  if(navigate){toggleMenu(false);window.scrollTo(0,0);main.focus({preventScroll:true});}
}
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('storage',event=>{if(event.key===key || event.key===null){progress=readProgress();render();}});
render(false,true);
