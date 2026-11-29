
'use strict';
const courses = window.atlasContent.courses;
const formulas = window.atlasContent.formulas;
function lessonProse(value){
 return esc(value).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
function mathProse(item,key){
 return item[key+'Parts']?.map((part,i)=>i%2?`<span class="inline-equation">${part}</span>`:lessonProse(part)).join('') ?? lessonProse(item[key]);
}
function formulaCard(f,compact=false){
 return `<details class="term formula-card" ${compact?'':'open'}>
 <summary>${esc(f.name)} <small>Level ${f.level}</small></summary>
 <div><p>${esc(f.purpose)}</p><div class="equation">${f.latexMath}</div>
 <dl>${f.variables.map(v=>`<dt>${v.math}</dt><dd>${esc(v.definition)}</dd>`).join('')}</dl>
 ${compact?'':`<h4>Worked example</h4><p>${esc(f.example)}</p><div class="equation">${f.workMath}</div>`}
 <p><strong>Interpretation.</strong> ${esc(f.meaning)}</p><p><strong>Assumptions and limitations.</strong> ${esc(f.limits)}</p>
 ${refs(f.refs)}${compact?`<a class="quiet-link" href="#/lesson/${f.journey}/${f.lesson}">Open lesson and worked example</a>`:''}</div></details>`;
}
function formulaReference(){
 return heading('Formula reference','Browse by journey or search a formula, concept or variable. Open a formula to see its units and assumptions.')+
 `<div class="formula-filters"><label>Search formulas <input id="formula-search" type="search" placeholder="e.g. saturation or depth"></label>
 <label>Difficulty <select id="formula-level"><option value="">All levels</option><option value="1">1 · Fundamentals</option>
 <option value="2">2 · Application</option><option value="3">3 · Analysis</option><option value="4">4 · Advanced</option></select></label></div>
 <div id="formula-results"></div>`;
}
function drawFormulas(){
 const query=document.querySelector('#formula-search').value.toLowerCase().trim();
 const level=Number(document.querySelector('#formula-level').value);
 const matches=formulas.filter(f=>(!level||level===f.level) &&
  [f.name,f.purpose,journeys[f.journey-1].title,...f.variables.map(v=>v.definition)].join(' ').toLowerCase().includes(query));
 document.querySelector('#formula-results').innerHTML=`<p role="status" class="result-count">${matches.length} ${matches.length===1?'formula':'formulas'}</p>`+
  journeys.map(j=>{
   const list=matches.filter(f=>f.journey===j.id);
   return list.length?`<section class="formula-group"><h2>${esc(j.title)}</h2>${list.map(f=>formulaCard(f,true)).join('')}</section>`:'';
  }).join('');
}
document.addEventListener('input',e=>{if(e.target.id==='formula-search'||e.target.id==='formula-level')drawFormulas();});
const bank = courses.flatMap((course,i)=>course.questions.map(q=>({...q,journey:i+1})));
const studyKey = 'wireline-atlas.study.v2';
let memoryStudy = {read:{},results:{}};
function getStudy(){
  try {
    const saved=JSON.parse(localStorage.getItem(studyKey));
    if(saved && saved.read && saved.results) memoryStudy=saved;
  }catch{}
  return memoryStudy;
}
function changeStudy(update){
  const data=getStudy();
  update(data);
  try {localStorage.setItem(studyKey,JSON.stringify(data));}
  catch {storageOK=false;}
}
function lessonFigure(l){
  return `<figure class="study-figure"><a href="${esc(l.visual)}" target="_blank" rel="noopener" aria-label="Open full-size diagram"><img src="${esc(l.visual)}" alt="${esc(l.caption)}"></a><figcaption>${esc(l.caption)} Select to enlarge. ${refs(l.refs)}</figcaption></figure>`;
}
function lessonMenu(id){
  return `<section class="lesson-menu"><h2>Lessons in this journey</h2><ol>${courses[id-1].lessons.map((l,i)=>`<li><a href="#/lesson/${id}/${i+1}">${esc(l.title)}</a>${getStudy().read[`${id}/${i+1}`]?' ✓':''}</li>`).join('')}</ol><a class="quiet-link" href="#/quiz/${id}">Practice this journey</a></section>`;
}
function lessonPage(j,n){
  const l=courses[j-1]?.lessons[n-1];
  if(!l)return missing();
  const id=`${j}/${n}`,read=!!getStudy().read[id],previous=n>1?`lesson/${j}/${n-1}`:`journey/${j}`;
  const next=n<courses[j-1].lessons.length?`lesson/${j}/${n+1}`:j<8?`journey/${j+1}`:'progress';
 const math=formulas.filter(f=>f.journey===j&&f.lesson===n);
  return `<article class="reader"><a class="quiet-link" href="#/journey/${j}">Journey ${pad(j)} · ${esc(journeys[j-1].title)}</a><h1>${esc(l.title)}</h1><section class="question"><span>Field question · Lesson ${n}</span><p>${esc(l.problem)}</p></section>
  ${l.sections.map((s,i)=>`<h2>${esc(s.title)}</h2><p>${mathProse(s,'text')}</p>${i===0?lessonFigure(l):''}`).join('')}
  ${math.length?`<h2>Engineering formulas</h2>${math.map(f=>formulaCard(f)).join('')}`:''}
  <h2>Worked example</h2><p>${mathProse(l,'example')}</p><section class="outcome"><div class="eyebrow">Takeaway</div><p>${lessonProse(l.takeaway)}</p></section>
  <h2>Checkpoint</h2><p>${esc(l.checkpoint)}</p><details class="term"><summary>Check your reasoning ${icon('down',16)}</summary><p>${esc(l.answer)}</p></details>
  <details class="inset"><summary>${icon('book')} Journey vocabulary ${icon('down',16)}</summary><div>${journeys[j-1].terms.map(t=>termDetail(glossary.find(g=>g.term===t))).join('')}<a class="quiet-link" href="#/glossary">Search the full glossary</a></div></details>
  <h2>Reading references</h2>${refs(l.refs)}
  <div class="reading-actions"><button class="button dark" data-read="${id}" aria-pressed="${read}">${read?'Lesson completed':'Mark lesson complete'}</button><a class="button secondary" href="#/quiz/${id}">Practice this lesson</a></div><div class="study-nav"><a href="#/${previous}">Previous reading</a><a href="#/${next}">${next==='progress'?'Study progress':'Next reading'}</a></div></article>`;
}
function studyShortcuts(){
 const last=getStudy().lastLesson;
 const [j,n]=String(last||'').split('/').map(Number);
 const lesson=courses[j-1]?.lessons[n-1];
 return `<section class="study-shortcuts" aria-label="Study shortcuts">
 ${lesson?`<div><a class="button dark" href="#/lesson/${j}/${n}">Continue learning</a><small>${esc(lesson.title)}</small></div>`:''}
 <div><strong>Quick Challenge</strong><a class="button secondary" href="#/quick/5">5 questions</a><a class="button secondary" href="#/quick/10">10 questions</a></div>
 <a class="button secondary" href="#/speaking">Speaking practice</a>
 </section>`;
}
function reviewTopics(results){
 const topics=new Map();
 const missed=bank.filter(q=>results[q.id]?.ok===false);
 for(const q of missed){
  const key=`${q.journey}/${q.lesson}`;
  topics.set(key,(topics.get(key)||0)+1);
 }
 const repeated=[...topics].filter(([,count])=>count>=2).sort((a,b)=>b[1]-a[1]).slice(0,4);
 return `<section class="lesson-menu"><h2>Topics to review</h2><p>${repeated.length?'These topics each have at least two distinct questions whose latest answers were incorrect.':'A topic appears here after at least two distinct questions in it have incorrect latest answers.'}</p>
 <ul>${repeated.map(([key,count])=>{
  const [j,n]=key.split('/').map(Number);
  return `<li><a class="quiet-link" href="#/lesson/${key}">${esc(courses[j-1].lessons[n-1].title)}</a> · ${count} missed · <a class="quiet-link" href="#/review/${key}">Retry this topic</a></li>`;
 }).join('')}</ul>${missed.length?`<a class="button secondary" href="#/review">Retry all missed questions (${missed.length})</a>`:''}</section>`;
}
function studyProgress(){
 const d=getStudy();
 return heading('Study progress','Reading milestones and the latest graded answer to each question, saved in this browser.')+reviewTopics(d.results)+
 `<section class="progress-list">${journeys.map(j=>{
 const c=courses[j.id-1], read=c.lessons.filter((_,i)=>d.read[`${j.id}/${i+1}`]).length;
 const answered=c.questions.filter(q=>d.results[q.id]);
 const correct=answered.filter(q=>d.results[q.id].ok).length;
 return `<article><a href="#/journey/${j.id}"><strong>${pad(j.id)} · ${esc(j.title)}</strong></a><progress value="${read}" max="${c.lessons.length}"></progress><p>${read}/${c.lessons.length} lessons complete · ${correct}/${answered.length} answered correctly · ${c.questions.length-answered.length} unattempted</p><details class="term"><summary>Topic performance</summary><ul>${c.lessons.map((l,i)=>{
 const attempts=answered.filter(q=>q.lesson===i+1);
 return `<li><a href="#/quiz/${j.id}/${i+1}">${esc(l.title)}</a> · ${attempts.filter(q=>d.results[q.id].ok).length}/${attempts.length} correct</li>`;
 }).join('')}</ul></details><a class="quiet-link" href="#/quiz/${j.id}">Practice journey</a></article>`;
 }).join('')}</section><a class="button dark" href="#/quiz">Review questions</a><h2 class="score-heading">Score history</h2>${d.history?.length?`<ol>${d.history.map(r=>`<li>${esc(new Date(r.date).toLocaleString())} · ${esc(r.mode)} · ${r.correct}/${r.total}</li>`).join('')}</ol>`:'<p>Complete a session to record a score.</p>'}`;
}
function labsPage(){
 return heading('Guided simulations','Explore synthetic measurements and test one assumption at a time.')+
 `<article class="reader lab"><h2>Reservoir properties explorer</h2><p>Imagine one litre of rock holding water and oil. Predict which volume changes when water replaces oil at fixed porosity.</p>
 <label>Porosity <input id="phi" type="range" min="0" max="50" value="25"> <output id="phi-out"></output></label><label>Water saturation <input id="sw" type="range" min="0" max="100" value="40"> <output id="sw-out"></output></label>
 <div id="volumes"></div><details class="term"><summary>Explain the result</summary><p>Porosity sets the pore volume. Saturation divides that space between fluids. At zero porosity there is no pore fluid, so saturation is undefined. This model assumes two fluids and says nothing about pore connectivity.</p></details>${refs([{source:'SCHON',section:'§§2.2–2.3, Porosity and saturation'}])}
 <h2>Match a repeat pass</h2><p>Two synthetic gamma-ray passes cross the same bed. The repeat feature appears 2 m deeper. Adjust the repeat depth labels and watch the peaks.</p><label>Repeat depth correction <input id="shift" type="range" min="-4" max="4" value="0" step="0.5"><output id="shift-out"></output></label><div id="passes"></div><details class="term"><summary>Interpret the match</summary><p>A −2 m correction aligns both markers in this example. Agreement supports a common depth offset. Check an independent reference before applying a correction to real data. Similar shapes can share a calibration bias.</p></details>${refs([{source:'INTEQ',section:'Ch. 11, Repeat Sections, p. 11-9'}])}</article>`;
}
function drawLabs(){
 const phi=document.querySelector('#phi');if(!phi)return;
 const sw=document.querySelector('#sw'),shift=Number(document.querySelector('#shift').value);
 const pore=10*Number(phi.value), water=pore*Number(sw.value)/100;
 sw.disabled=pore===0;
 document.querySelector('#phi-out').value=phi.value+'%';
 document.querySelector('#sw-out').value=pore?sw.value+'%':'Undefined';
 const parts=[['Matrix',1000-pore,'#767f72'],['Water',water,'#428895'],['Oil',pore-water,'#bf8e4e']];
 document.querySelector('#volumes').innerHTML=`<div class="volume-bar" aria-hidden="true">${parts.map(([,v,c])=>`<i style="width:${v/10}%;background:${c}"></i>`).join('')}</div><p>${parts.map(([s,v])=>`${s} ${Number(v.toFixed(2))} mL`).join(' · ')}</p>`;
 document.querySelector('#shift-out').value=shift+' m';
 const response=d=>20+55*Math.exp(-((d-8)**2)/2)+30*Math.exp(-((d-16)**2)/3);
 const trace=offset=>Array.from({length:121},(_,i)=>`${52+i*3.8},${152-response(i/5-offset)*1.4}`).join(' ');
 document.querySelector('#passes').innerHTML=`<svg viewBox="0 0 540 200" role="img" aria-label="Synthetic traces with a residual depth offset of ${2+shift} metres"><path d="M52 18v137h460" stroke="#758579" fill="none"/><polyline points="${trace(0)}" fill="none" stroke="#295e62" stroke-width="4"/><polyline points="${trace(2+shift)}" fill="none" stroke="#ad7134" stroke-width="3" stroke-dasharray="7 4"/><g font-family="sans-serif" font-size="14" fill="#384c40"><text x="9" y="25">API</text><text x="45" y="174">1000</text><text x="258" y="174">1012</text><text x="480" y="174">1024</text><text x="213" y="196">Measured depth (m)</text></g></svg><p>Gamma ray uses American Petroleum Institute (API) units. Solid green · main pass. Dashed amber · repeat. Residual marker offset <strong>${2+shift} m</strong>.</p>`;
}
document.addEventListener('input',e=>{if(['phi','sw','shift'].includes(e.target.id))drawLabs();});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-read]');if(!b)return;
 changeStudy(d=>{const id=b.dataset.read;if(d.read[id])delete d.read[id];else d.read[id]=true;});
 render();document.querySelector('[data-read]').focus({preventScroll:true});
});
const speakingPrompts = [
 [1,1,'Explain wireline evaluation to someone outside engineering.','Why a drilled hole leaves questions|Sensors and depth|Measurements versus interpretation','Drilling gives us access to the rock but leaves questions about which layers are present and what they contain. In conventional wireline logging, instruments travel into the well and record physical responses at different depths. A team combines those measurements with other evidence to make an interpretation. The goal is to reduce uncertainty before another decision, such as deciding where to collect samples.'],
 [1,2,'Why can measured depth be larger than true vertical depth?','Distance along the well|Vertical projection|Shared depth datum','Measured depth follows the well path from a named reference. True vertical depth is the vertical distance from that same reference. In a deviated section we travel sideways as well as down, so measured depth can be greater. This distinction matters when comparing markers or interpreting a pressure gradient.'],
 [2,1,'Follow a wireline measurement from the tool to the final log.','Downhole sensor|Cable and surface recording|Depth reference and units','The downhole sensor responds to a physical quantity. In conventional electric-line acquisition, the cable connects the tool with the surface system. The system pairs the response with the sensor depth and stores the result with its units and supporting metadata. An interpreter can then compare the curve with other measurements at the same depth.'],
 [2,3,'How do wireline and logging while drilling support different decisions?','Time of acquisition|Decision timing|Differences in measurement response','Logging while drilling can provide formation information as the well is drilled. Wireline is a separate acquisition with tools conveyed into the well, often after drilling a section. Information needed for a steering decision must be available when the decision is made. Later logs may add evidence, and differences can also reflect tool response or changing borehole conditions.'],
 [3,2,'Explain porosity and permeability using two samples with the same pore fraction.','Pore volume per bulk volume|Connected pathways and throat size|Storage versus ability to flow','Porosity tells us the fraction of the rock volume occupied by pores. Permeability describes how readily fluid can move through connected pathways. Two samples can have the same porosity, while one has narrow or poorly connected throats. Under comparable test conditions it can transmit fluid more slowly.'],
 [3,3,'Why is resistivity useful, and why is it insufficient by itself to identify oil?','Rock and brine electrical response|Water saturation assumptions|Independent evidence','A resistivity log responds to how strongly the formation opposes electrical current. Connected brine often carries current, so changing the fluid fractions can change the response. Brine properties, pore geometry, and conductive minerals also matter. I would compare the electrical response with other evidence and make the assumptions about the rock and water explicit.'],
 [4,1,'A gamma curve rises. How would you explain what the tool observed and what remains uncertain?','Natural radiation|Mineralogy and shale as one interpretation|Compare other evidence','The tool observed a higher natural gamma response. Clay-rich beds often produce more radiation, but potassium-rich minerals can also occur in sand. I would compare the change with nearby reference beds, cuttings, and other logs before naming the rock. The curve gives a measurement, and the rock identification is an interpretation.'],
 [4,4,'A density curve becomes erratic in an enlarged hole. How would you explain the possible cause?','Caliper locates enlargement|Pad contact and borehole fluid|Preserve and qualify the curve','An enlarged hole can make it harder for a pad to stay against the wall. The density response can then include more influence from borehole fluid. I would compare the anomaly with caliper and any contact indicators and check how nearby measurements behave. I would preserve the original curve and identify the interval where the density estimate is uncertain.'],
 [5,3,'What does a Wireline Field Engineer contribute before, during and after a job?','Agree objective and interval|Coordinate acquisition and quality checks|Report gaps and limitations','Before a job, the engineer helps translate the customer objective into measurements, coverage and quality requirements. During acquisition, the engineer works with the crew to track what was recorded and flag issues. The handover explains which data support the decision, where information is missing and what remains uncertain.'],
 [6,3,'How would you communicate a newly observed field hazard?','Identify the hazard and who is exposed|Pause affected work and report facts|Authorized review before resumption','I would describe what changed, where it happened, who could be exposed and which task is affected. If the condition warrants a pause, I would use the site stop-work process and tell the responsible lead. The authorized team reviews the condition and decides how to proceed. I would keep observations separate from assumptions about the cause.'],
 [7,1,'Why does calibration matter even when two logging passes agree?','Check against a known reference|Repeatability versus accuracy|Document both checks','Repeat passes test whether the measurements reproduce a pattern. They can agree while sharing the same systematic error. Calibration checks the instrument response against a known reference under stated conditions. I would document both checks and explain the scope of any observed bias.'],
 [7,3,'Two channels drop out together while depth stays active. How would you approach the problem?','State the observed symptom|Preserve time-aligned status and raw data|Escalate diagnosis with clear limits','Both channels went missing at the same time, while depth was still recorded. That suggests a possible shared interruption. I would keep the raw traces, timestamps, tool information and link-status records for authorized review. I would report the affected interval and keep the cause open until more evidence is available.'],
 [8,3,'How would you recommend a follow-up measurement when two interpretations still fit the logs?','Name the decision and competing explanations|Choose an independent observable|Explain acquisition and confidence limits','I would start with the decision the customer needs to make. If the logs support both a hydrocarbon interpretation and an explanation based on brine or borehole effects, I would ask which new observation could distinguish them. A representative fluid sample or a suitable dynamic measurement might help. I would explain what the proposed data could resolve and what uncertainty would remain.']
];

function speakingPage(){
 return heading('Speaking practice','Choose a prompt and answer aloud for 60–90 seconds before opening the suggested response.')+
  '<article class="reader speaking">'+speakingPrompts.map(([journey,lesson,prompt,points,sample])=>
   `<details class="term"><summary>${esc(prompt)}</summary><p>Suggested duration · 60–90 seconds</p>
   <details class="inset"><summary>Reveal key points, sample answer and checklist</summary><ul>${points.split('|').map(point=>`<li>${esc(point)}</li>`).join('')}</ul>
   <p>${esc(sample)}</p><fieldset class="speaking-check"><legend>Self-assessment</legend>
   <label><input type="checkbox"> I explained the key points in my own words.</label>
   <label><input type="checkbox"> I connected the concept to the well or a field decision.</label>
   <label><input type="checkbox"> I named a relevant assumption or limit.</label></fieldset></details>
   <a class="quiet-link" href="#/lesson/${journey}/${lesson}">Review the related lesson</a></details>`).join('')+'</article>';
}
