
'use strict';
const formats={A:'Single best answer',B:'Multiple correct statements',C:'True / false set',D:'Assertion and reason',E:'Analytical reasoning',F:'Numerical problem',G:'Graph and data interpretation',H:'Engineering case study',legacy:'Field scenario (original)'};
const levels=['Basic understanding','Straightforward application','Analytical reasoning','Multi-concept problem solving','Advanced field engineer challenge'];
let quiz=null;
let quizRoute=null;
let filters={};
const lessonOf=q=>courses[q.journey-1].lessons[q.lesson-1];
function choices(values,selected){
 return values.map(([v,label])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(label)}</option>`).join('');
}
const caseList=courses.flatMap(c=>c.cases||[]);
const caseOf=q=>caseList.find(c=>c.id===q.case);
const formatOf=q=>q.type==='G'&&!q.table&&!q.visual?'legacy':q.type;
function pool(){
 const {results,bookmarks={}}=getStudy();
 return bank.filter(q=>{
  const band=q.level<=2?'beginner':q.level===3?'intermediate':'advanced';
  return (!filters.journeys.length||filters.journeys.includes(q.journey))
   && (!filters.lesson||q.lesson===+filters.lesson)
   && (!filters.type||formatOf(q)===filters.type)
   && (!filters.level||String(q.level)===filters.level||band===filters.level)
   && (!filters.case||q.case===filters.case)
   && (!filters.wrong||results[q.id]?.ok===false)
   && (!filters.saved||bookmarks[q.id]);
 });
}
function evidenceTable(table){
 if(!table)return '';
 return `<div class="evidence-scroll" tabindex="0"><table class="evidence"><caption>${esc(table.caption)}</caption><thead><tr>${table.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row=>`<tr>${row.map((v,i)=>i===0?`<th scope="row">${esc(v)}</th>`:`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function questionEvidence(q){
 const c=caseOf(q), v=q.visual||c?.visual;
 return (c?`<section class="case-brief"><h2>${esc(c.title)}</h2><p>${esc(c.background)}</p></section>`:'')+evidenceTable(q.table||c?.table)
  +(v?`<figure class="study-figure"><img src="${esc(v.path)}" alt="${esc(v.alt)}"><figcaption>${esc(v.caption)}</figcaption></figure>`:'');
}
function quizPage(j,n){
 const route=`${j||''}/${n||''}`;
 if(route!==quizRoute){
  quizRoute=route;quiz=null;filters={journeys:j?[+j]:[],lesson:n||'',type:'',level:'',wrong:false,saved:false,case:'',count:'',mode:'practice'};
 }
 if(quiz) return quiz.index===quiz.items.length?quizSummary():quizQuestion();
 const lessons=filters.journeys.length===1?courses[filters.journeys[0]-1].lessons:[];
 const matches=pool().length;
 return heading('Question bank','Choose a study set. Practice gives feedback after each answer. Exams reveal explanations after the final submission.')+
 `<form class="study-form" id="quiz-setup"><fieldset class="journey-filter"><legend>Journeys <small>Leave all clear for mixed practice</small></legend>${journeys.map(j=>`<label><input type="checkbox" name="journeys" value="${j.id}" ${filters.journeys.includes(j.id)?'checked':''}> ${esc(j.title)}</label>`).join('')}</fieldset><div class="filter-grid">
 <label>Case study<select name="case">${choices([['','Any case or standalone question'],...caseList.map(c=>[c.id,c.title])],filters.case)}</select></label><label>Lesson<select name="lesson" ${lessons.length?'':'disabled'}>${choices([['','All lessons'],...lessons.map((l,i)=>[i+1,l.title])],filters.lesson)}</select></label>
 <label>Difficulty<select name="level">${choices([['','Mixed difficulty'],['beginner','Beginner (1–2)'],['intermediate','Intermediate (3)'],['advanced','Advanced (4–5)'],...levels.map((l,i)=>[i+1,`${i+1} · ${l}`])],filters.level)}</select></label>
 <label>Question type<select name="type">${choices([['','All formats'],...Object.entries(formats)],filters.type)}</select></label>
 <label>Study mode<select name="mode">${choices([['practice','Practice'],['exam','Exam']],filters.mode)}</select></label><label>Question count<select name="count">${choices([['','All matching'],...[5,10,15,20,30,50].filter(x=>x<=matches).map(x=>[x,x])],filters.count)}</select></label></div><label class="option"><input type="checkbox" name="saved" ${filters.saved?'checked':''}> Bookmarked questions only</label>
 <label class="option"><input type="checkbox" name="wrong" ${filters.wrong?'checked':''}> Only questions I last answered incorrectly</label><p role="status">${matches} matching questions</p><button class="button dark" ${matches?'':'disabled'}>Start ${filters.mode==='exam'?'exam':'practice'}</button></form>`;
}
function shuffled(items){
 const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;
}
function quizQuestion(){
 const q=quiz.items[quiz.index],result=quiz.answers[quiz.index];
 let inputs;
 if(q.type==='F')inputs='<label>Numeric answer<input required type="number" step="any" name="value"></label>';
 else if(q.type==='C') inputs=q.options.map((s,i)=>`<fieldset class="tf"><legend>${i+1}. ${esc(s)}</legend>${['True','False'].map(v=>`<label><input type="radio" required name="tf${i}" value="${v}">${v}</label>`).join('')}</fieldset>`).join('');
 else inputs=q.options.map((s,i)=>`<label class="option"><input type="${q.type==='B'?'checkbox':'radio'}" name="choice" value="${i}" ${q.type==='B'?'':'required'}><span>${q.type==='B'?`${i+1}. `:''}${esc(s)}</span></label>`).join('');
 return `<article class="reader"><div class="eyebrow">${quiz.mode} · ${quiz.index+1} of ${quiz.items.length}</div><h1>${esc(formats[formatOf(q)])}</h1><p>Journey ${pad(q.journey)} · Level ${q.level} · ${esc(lessonOf(q).title)}</p><button class="quiet-link" data-bookmark="${esc(q.id)}" aria-pressed="${!!getStudy().bookmarks?.[q.id]}">${getStudy().bookmarks?.[q.id]?'Bookmarked':'Bookmark question'}</button>${questionEvidence(q)}<div class="question"><span>Engineering challenge</span><p>${mathProse(q,'prompt')}</p></div>
 ${result?feedback(q,result)+`<button class="button dark" data-quiz="next">${quiz.index+1===quiz.items.length?'View results':'Next question'}</button>`:`<form id="answer" class="study-form">${q.type==='B'?'<p>Select every correct statement.</p>':''}${inputs}<div class="reading-actions"><button class="button dark">Submit answer</button></div></form>`} <button class="quiet-link" data-quiz="new">${quiz.mode==='exam'?'End ungraded exam':'End practice'}</button></article>`;
}
function feedback(q,r){
 const name=i=>q.type==='F'?String(i):q.options[i];
 const list=items=>items.map(i=>esc(name(i))).join(' · ')||'None';
 return `<section class="answer-note"><h3>${r.ok?'Correct':'Review this answer'}</h3><p><strong>Your answer${q.type==='C'?' (true statements)':''}.</strong> ${list(r.values)}</p><p><strong>Correct ${q.type==='C'?'true statements':'answer'}.</strong> ${list(q.correct)}</p><p>${mathProse(q,'explanation')}</p>${q.feedback.length?`<details class="term"><summary>Reasoning for each option</summary><ul>${q.feedback.map((v,i)=>`<li><strong>${esc(q.options[i])}</strong> · ${esc(v)}</li>`).join('')}</ul></details>`:''}
 ${q.principle?`<p><strong>Engineering principle.</strong> ${esc(q.principle)}</p><p><strong>Common misconception.</strong> ${esc(q.misconception)}</p>`:''}
 ${q.case?`<p><strong>Field context.</strong> ${esc(caseOf(q).limits)}</p>`:''}
 <p>Review objective · ${esc(q.objective)}</p><a class="quiet-link" href="#/lesson/${q.journey}/${q.lesson}">${esc(lessonOf(q).title)}</a>${refs(q.refs)}</section>`;
}
function quizSummary(){
 const right=quiz.answers.filter(r=>r.ok).length, count=quiz.items.length;
 return `<article class="reader">${heading('Session results',`${right} of ${count} correct · ${Math.round(right/count*100)}%`)}
 <div class="reading-actions">${right<count?'<button class="button dark" data-quiz="retry">Retry missed questions</button>':''}<button class="button secondary" data-quiz="new">Choose another set</button></div><h2>Answer review</h2>
 ${quiz.items.map((q,i)=>`<details class="term"><summary>${quiz.answers[i].ok?'Correct':'Missed'} · ${mathProse(q,'prompt')}</summary>${questionEvidence(q)}${feedback(q,quiz.answers[i])}</details>`).join('')}</article>`;
}
function startQuiz(items,mode){
 const parts=new Map();
 for(const q of items){
  const key=q.case||q.id;
  if(!parts.has(key))parts.set(key,[]);
  parts.get(key).push(q);
 }
 quiz={items:shuffled([...parts.values()]).flat().slice(0,+filters.count||items.length),index:0,answers:[],mode};
 render();main.focus();window.scrollTo(0,0);
}
function quickQuestions(count){
 const {read,lastLesson,quickRecent=[]}=getStudy();
 const recent=new Set(quickRecent);
 const studied=q=>Boolean(read[`${q.journey}/${q.lesson}`]||lastLesson===`${q.journey}/${q.lesson}`);
 const group=q=>q.level<=2?1:q.level===3?2:3;
 const scores=q=>(studied(q)?3:0)-(q.level>=4&&!studied(q)?3:0);
 const candidates=shuffled(bank.filter(q=>!q.case));
 const selected=[];
 const types=new Map(),levelsUsed=new Map();
 function rank(q){
  return scores(q)-1.5*(types.get(formatOf(q))||0)-(levelsUsed.get(group(q))||0);
 }
 while(selected.length<count && candidates.length){
  candidates.sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id))||rank(b)-rank(a));
  const q=candidates.shift();
  selected.push(q);
  const type=formatOf(q),level=group(q);
  types.set(type,(types.get(type)||0)+1);
  levelsUsed.set(level,(levelsUsed.get(level)||0)+1);
 }
 changeStudy(d=>{d.quickRecent=[...selected.map(q=>q.id),...quickRecent].slice(0,30);});
 return selected;
}
function shortQuizPage(kind,value,enter){
 const route=`${kind}/${value}`;
 if(enter || quizRoute!==route){
  const [j,n]=String(value).split('/').map(Number);
  const results=getStudy().results;
  const items=kind==='quick'?quickQuestions(value):bank.filter(q=>results[q.id]?.ok===false
   && (!j||q.journey===j) && (!n||q.lesson===n));
  quizRoute=route;
  filters.count='';
  quiz={items,index:0,answers:[],mode:kind==='quick'?'exam':'practice'};
 }
 if(!quiz.items.length)return heading('Missed questions','There are no missed questions in this selection.')+'<a class="button secondary" href="#/progress">Study progress</a>';
 return quiz.index===quiz.items.length?quizSummary():quizQuestion();
}
document.addEventListener('change',e=>{
 const el=e.target;if(el.form?.id!=='quiz-setup')return;
 if(el.name==='journeys'){
  filters.journeys=[...el.form.querySelectorAll('[name=journeys]:checked')].map(box=>+box.value);
  filters.lesson='';filters.case='';
 }else{
  filters[el.name]=el.type==='checkbox'?el.checked:el.value;
  if(el.name==='case' && el.value){filters.journeys=[];filters.lesson='';filters.type='';filters.level='';filters.count='';}
 }
 if(+filters.count>pool().length)filters.count='';

 render();
 const control=el.name==='journeys'?`[name="journeys"][value="${el.value}"]`:`[name="${el.name}"]`;
 document.querySelector(control)?.focus();
});
document.addEventListener('submit',e=>{
 if(e.target.id==='quiz-setup'){e.preventDefault();if(pool().length)startQuiz(pool(),filters.mode);return;}
 if(e.target.id!=='answer')return;
 e.preventDefault();
 const q=quiz.items[quiz.index],form=new FormData(e.target);
 let values;
 if(q.type==='F')values=[Number(form.get('value'))];
 else if(q.type==='C')values=q.options.flatMap((_,i)=>form.get('tf'+i)==='True'?[i]:[]);
 else values=form.getAll('choice').map(Number);
 const ok=q.type==='F'?Math.abs(values[0]-q.correct[0])<=(q.tolerance??1e-7):values.length===q.correct.length&&values.every(v=>q.correct.includes(v));
 const answer={values,ok};
 quiz.answers.push(answer);
 if(quiz.mode==='exam')quiz.index++;
 if(quiz.mode==='practice')changeStudy(d=>{d.results[q.id]=answer;});
 if(quiz.mode==='exam' && quiz.index===quiz.items.length || quiz.mode==='practice' && quiz.answers.length===quiz.items.length){
  changeStudy(d=>{
   if(quiz.mode==='exam')quiz.items.forEach((item,i)=>{d.results[item.id]=quiz.answers[i];});
   d.history=[{date:new Date().toISOString(),mode:quiz.mode,correct:quiz.answers.filter(r=>r.ok).length,total:quiz.items.length},...(d.history||[])].slice(0,100);
  });
 }
 render();main.focus();window.scrollTo(0,0);
});
document.addEventListener('click',e=>{
 const bookmark=e.target.closest('[data-bookmark]');
 if(bookmark){
  const id=bookmark.dataset.bookmark;
  changeStudy(d=>{d.bookmarks ||= {};if(d.bookmarks[id])delete d.bookmarks[id];else d.bookmarks[id]=true;});
  const saved=!!getStudy().bookmarks[id];
  bookmark.setAttribute('aria-pressed',String(saved));bookmark.textContent=saved?'Bookmarked':'Bookmark question';
  return;
 }
 const action=e.target.closest('[data-quiz]')?.dataset.quiz;
 if(!action)return;
 if(action==='retry'){startQuiz(quiz.items.filter((_,i)=>!quiz.answers[i].ok),'practice');return;}
 if(action==='next')quiz.index++;
 if(action==='new'){
  quiz=null;
  if(location.hash.startsWith('#/quick/')||location.hash.startsWith('#/review')){
   location.hash='#/quiz';
   return;
  }
 }
 render();window.scrollTo(0,0);main.focus();
});
