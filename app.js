/* Everything Ocean v6.10: visible Today overview, current Focus tasks and functional customization. Local-first. */
(() => {
'use strict';
const STORE_KEY='everything-private-browser-v1';
const APP=document.getElementById('app');
const DIALOG=document.getElementById('edit-dialog');
const DIALOG_CONTENT=document.getElementById('dialog-content');
const EDIT_FORM=document.getElementById('edit-form');
const IMPORT_INPUT=document.getElementById('json-import');
const NAV=['dashboard','capture','home','todo','budget','events','meals','shopping','nutrition','logs','notes','pantry','planner','search','settings','more','focus','inbox','study','thailand','glance','calendar','divebreak','day','fitness','activities','calm','mood','journal','plan','you','foodhub','stats'];
const BLANK=()=>({wellbeing:{checkins:[],activities:[],customActivities:[],calmSessions:[],journal:[],journalDraft:null,comfortTools:[],calmRatings:{},preferences:{energy:'medium',time:'30',place:'any'},lastActivityPrompt:''},fitness:{plan:[],sessions:[],draft:null,initialized:false},todo:[],budget:{currency:'CHF',balance:0,balanceDate:'',spendingReferenceDate:'',monthly:[],bills:[],accounts:[],spendingAccountId:''},events:[],recipes:[],extras:[],shoppingFoods:[],selectedMeals:[],nutrients:[],foodLogs:[],notes:[],water:{},targets:{calories:0,protein:0,carbs:0,fat:0,fiber:0,water:2000},foodFavorites:[],shoppingChecked:[],pantry:[],weeklyPlan:[],weeklyShopWeek:'',spendingLog:[],taskHistory:[],ocean:{theme:'ocean',gentle:true,inbox:[],modules:[],studyItems:[],studySessions:[],routines:[],focusTask:'',focusTaskSelectedDate:'',capacity:'low',thailand:{target:15000,saved:0,deadline:'2027-12-14',items:[]},calendarEvents:[],calendarSyncAt:'',calendarClientId:'',ui:{mode:'gentle',tinyIndex:0,tinyDoneDate:'',tinyDoneIndex:-1,showStats:false,showOverdue:false,showMoodInsights:false,showJournalInsights:false,reduceMotion:false,quietTheme:false,todayCards:['checkin','brain','links','calm','ideas','fitness','study','food','budget','numbers'],hiddenTodayCards:['brain','fitness','study','food','budget','numbers'],backupPreparedAt:'',backupPreparedKind:''}},archive:{}});
let oceanCaptureDefaultTarget='inbox';
const OCEAN_LAST_ROUTE_KEY='everything-ocean-last-route';
const OCEAN_BRAIN_DRAFT_KEY='everything-ocean-brain-draft';
const oceanSessionFallback={};
function oceanSessionRead(key){try{return sessionStorage.getItem(key)||oceanSessionFallback[key]||'';}catch{return oceanSessionFallback[key]||'';}}
function oceanSessionWrite(key,value){oceanSessionFallback[key]=value||'';try{if(value)sessionStorage.setItem(key,value);else sessionStorage.removeItem(key);}catch{}}
let importFeedback='';
let data=load(); let route='home'; let pendingImport=''; let checkedShop=new Set(); let randomizedRecipes=[]; let filter={tasks:'due',taskSearch:'',events:'all',eventSearch:'',recipes:'',recipeCat:'all',recipeMin:'',recipeMax:'',nutrients:'',logMonth:'all',archiveSheet:'',archiveSearch:'',archivePage:0,notes:'',noteSort:'colour',taskSort:'due',searchTerm:'',trends:'7',showTrends:false,planWeek:'',statDays:7};
checkedShop=new Set(data.shoppingChecked||[]);
let toastTimer;
// Decrypted protected notes exist only in temporary memory while opened.
let activeNoteId='';
let unlockedNote=null;
function lockOpenNote(){activeNoteId='';unlockedNote=null;}
function load(){try{const x=JSON.parse(localStorage.getItem(STORE_KEY)||'null');return normalize(x);}catch{return BLANK();}}
function normalize(obj){const base=BLANK();if(!obj||typeof obj!=='object')return base;for(const k of ['todo','events','recipes','extras','shoppingFoods','selectedMeals','nutrients','foodLogs','notes','foodFavorites','pantry','weeklyPlan','spendingLog','taskHistory'])if(Array.isArray(obj[k]))base[k]=obj[k];if(obj.wellbeing&&typeof obj.wellbeing==='object'){const w=obj.wellbeing;for(const key of ['checkins','activities','customActivities','calmSessions','journal','comfortTools'])base.wellbeing[key]=Array.isArray(w[key])?w[key].filter(x=>x&&typeof x==='object'):[];if(w.preferences&&typeof w.preferences==='object'){base.wellbeing.preferences={...base.wellbeing.preferences,...w.preferences};}base.wellbeing.journalDraft=w.journalDraft&&typeof w.journalDraft==='object'&&!Array.isArray(w.journalDraft)?w.journalDraft:null;base.wellbeing.lastActivityPrompt=typeof w.lastActivityPrompt==='string'?w.lastActivityPrompt:'';base.wellbeing.calmRatings=w.calmRatings&&typeof w.calmRatings==='object'&&!Array.isArray(w.calmRatings)?Object.fromEntries(Object.entries(w.calmRatings).filter(([k,v])=>['orient','senses','breathe','meditation','sleep','release'].includes(k)&&['helpful','avoid'].includes(v))):{};}if(obj.fitness&&typeof obj.fitness==='object'){base.fitness={plan:Array.isArray(obj.fitness.plan)?obj.fitness.plan.filter(x=>x&&typeof x==='object'):[],sessions:Array.isArray(obj.fitness.sessions)?obj.fitness.sessions.filter(x=>x&&typeof x==='object'):[],draft:obj.fitness.draft&&typeof obj.fitness.draft==='object'?obj.fitness.draft:null,initialized:obj.fitness.initialized===true||(obj.fitness.initialized===undefined&&Array.isArray(obj.fitness.plan)&&obj.fitness.plan.length>0)};}if(obj.budget&&typeof obj.budget==='object')base.budget={...base.budget,...obj.budget,monthly:Array.isArray(obj.budget.monthly)?obj.budget.monthly:[],bills:Array.isArray(obj.budget.bills)?obj.budget.bills:[],accounts:Array.isArray(obj.budget.accounts)?obj.budget.accounts.filter(a=>a&&typeof a==='object'):[],spendingAccountId:typeof obj.budget.spendingAccountId==='string'?obj.budget.spendingAccountId:''};if(obj.ocean&&typeof obj.ocean==='object'){base.ocean={...base.ocean,...obj.ocean};for(const k of ['inbox','modules','studyItems','studySessions','routines','calendarEvents'])base.ocean[k]=Array.isArray(obj.ocean[k])?obj.ocean[k]:[];base.ocean.thailand={...base.ocean.thailand,...(obj.ocean.thailand||{})};const preferences=obj.ocean.ui&&typeof obj.ocean.ui==='object'&&!Array.isArray(obj.ocean.ui)?obj.ocean.ui:{};base.ocean.ui={...BLANK().ocean.ui,...preferences,mode:['focus','gentle','rest'].includes(preferences.mode)?preferences.mode:'gentle'};const cards=['checkin','brain','links','calm','ideas','fitness','study','food','budget','numbers'];base.ocean.ui.todayCards=[...new Set([...(Array.isArray(preferences.todayCards)?preferences.todayCards:cards).filter(x=>cards.includes(x)),...cards])];base.ocean.ui.hiddenTodayCards=(Array.isArray(preferences.hiddenTodayCards)?preferences.hiddenTodayCards:BLANK().ocean.ui.hiddenTodayCards).filter(x=>cards.includes(x));base.ocean.ui.backupPreparedAt=typeof preferences.backupPreparedAt==='string'?preferences.backupPreparedAt:'';base.ocean.ui.backupPreparedKind=typeof preferences.backupPreparedKind==='string'?preferences.backupPreparedKind:'';if(!Array.isArray(base.ocean.thailand.items))base.ocean.thailand.items=[];}if(!obj.wellbeing&&['low','medium','high'].includes(base.ocean.capacity))base.wellbeing.preferences.energy=base.ocean.capacity;if(obj.archive&&typeof obj.archive==='object'&&!Array.isArray(obj.archive))base.archive=obj.archive;if(obj.water&&typeof obj.water==='object'&&!Array.isArray(obj.water))base.water=obj.water;if(Array.isArray(obj.shoppingChecked))base.shoppingChecked=obj.shoppingChecked;if(/^\d{4}-\d{2}-\d{2}$/.test(obj.weeklyShopWeek||''))base.weeklyShopWeek=obj.weeklyShopWeek;if(obj.targets&&typeof obj.targets==='object')for(const k of ['calories','protein','carbs','fat','fiber','water'])base.targets[k]=Math.max(0,Number(obj.targets[k])||0);return base;}
function save(){try{localStorage.setItem(STORE_KEY,JSON.stringify(data));return true;}catch(e){toast('Storage is full or unavailable. Export a backup now.');return false;}}
function id(){return 'id-'+Math.random().toString(36).slice(2,10)+'-'+Date.now().toString(36);}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const esc=escapeHtml;
const fmtNumber=(x,d=0)=>new Intl.NumberFormat('en-CH',{maximumFractionDigits:d,minimumFractionDigits:d}).format(Number(x)||0);
const fmtMoney=(x)=>`${fmtNumber(x,2)} ${esc(data.budget.currency||'CHF')}`;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const safeDate=(s)=>/^\d{4}-\d\d-\d\d$/.test(s||'')?s:'';
function diffDays(s){const date=safeDate(s);if(!date)return null;const d=new Date(date+'T12:00:00');const now=new Date(today()+'T12:00:00');return Math.round((d-now)/86400000);}
function prettyDate(s){if(!safeDate(s))return esc(s||'No date');return new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3400);}
const n=(v)=>Number(v)||0;
function oceanParentRoute(name){
 // Bottom-bar destinations never have a redundant "Back to" link.
 if(['home','dashboard','todo','capture','notes','shopping'].includes(name))return null;
 const dashboardPages=['focus','study','calendar','events','fitness','activities','calm','mood','divebreak','meals','planner','pantry','nutrition','logs','budget','thailand','settings','search','foodhub','stats'];
 return dashboardPages.includes(name)?['dashboard','Dashboard']:null;
}
function navigate(name){
 if(name==='capture-todo'){oceanCaptureDefaultTarget='todo';name='capture';}
 else if(name==='capture'||name==='inbox')oceanCaptureDefaultTarget='inbox';
 if(name==='inbox')name='capture';
 if(name==='journal')name='mood';
 // Legacy hub links resolve to the single detailed Dashboard; no duplicate Today/You pages.
 if(['you','plan','more','day','glance'].includes(name))name='dashboard';
 if(!NAV.includes(name))name='home';
 document.body.classList.toggle('ocean-theme',data.ocean.theme==='ocean');
 document.body.classList.toggle('ocean-gentle',!!data.ocean.gentle);
 document.body.classList.toggle('ocean-extra-quiet',!!data.ocean.ui?.quietTheme);
 document.body.classList.toggle('ocean-reduced-motion',!!data.ocean.ui?.reduceMotion);
 document.body.classList.toggle('ocean-hide-overdue',!data.ocean.ui?.showOverdue);
 if(name!=='notes')lockOpenNote();
 if(name!=='study'&&readerState.playing)readerStop();
 if(oceanSpeechActive)oceanStopSpeech();
 const menu=document.getElementById('quick-add-menu');if(menu)menu.hidden=true;
 route=name;
 oceanSessionWrite(OCEAN_LAST_ROUTE_KEY,location.hash.slice(1)||name);
 const rootRoutes=['home','dashboard','todo','capture','notes','shopping'];
 for(const a of document.querySelectorAll('[data-route]')){
  const active=a.dataset.route===route||(a.dataset.route==='dashboard'&&!rootRoutes.includes(route));
  a.classList.toggle('active',active);
  if(a.closest('.bottom-nav')){if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 }
 render();window.scrollTo({top:0,behavior:'instant'});
}

function headline(label,title,subtitle,actions=''){return `<div class="page-heading"><div><p class="eyebrow">${esc(label)}</p><h1 class="hero-title">${esc(title)}</h1><p>${esc(subtitle)}</p></div>${actions?`<div class="actions">${actions}</div>`:''}</div>`;}
function btn(label,act,extra='',idValue=''){return `<button class="btn ${extra}" type="button" data-action="${esc(act)}"${idValue?` data-id="${esc(idValue)}"`:''}>${label}</button>`;}
function empty(icon,title,subtitle,action=''){return `<div class="empty"><div class="empty-icon">${icon}</div><strong>${esc(title)}</strong><p>${esc(subtitle)}</p>${action}</div>`;}
function inputField(name,label,value='',type='text',options={}){let inp;if(type==='textarea')inp=`<textarea class="field" data-field="${esc(name)}" rows="3">${esc(value)}</textarea>`;else if(type==='select')inp=`<select class="field" data-field="${esc(name)}">${(options.choices||[]).map(o=>`<option value="${esc(o)}" ${String(o)===String(value)?'selected':''}>${esc(o)}</option>`).join('')}</select>`;else inp=`<input class="field" data-field="${esc(name)}" type="${esc(type)}" value="${esc(value)}" ${options.required?'required':''} ${options.step?`step="${esc(options.step)}"`:''}>`;return `<label class="input-label ${options.wide?'wide':''}">${esc(label)}${inp}${options.help?`<span class="form-help">${esc(options.help)}</span>`:''}</label>`;}
function modal(title,fields,onSave){DIALOG_CONTENT.innerHTML=`<h2>${esc(title)}</h2><div class="form-grid">${fields.join('')}</div><div class="dialog-actions"><button class="btn light" type="button" id="modal-cancel">Cancel</button><button class="btn" type="submit">Save changes</button></div>`;EDIT_FORM.onsubmit=(e)=>{e.preventDefault();const obj={};for(const el of DIALOG_CONTENT.querySelectorAll('[data-field]'))obj[el.dataset.field]=el.type==='number'?n(el.value):el.value;try{if(onSave(obj)!==false){save();DIALOG.close();render();}}catch(err){toast('Could not save: '+err.message);}};document.getElementById('modal-cancel').onclick=()=>DIALOG.close();DIALOG.showModal();const first=DIALOG_CONTENT.querySelector('[data-field]');first?.focus();}
function confirmDelete(message,fn){if(window.confirm(message)){fn();save();render();toast('Deleted.');}}
function addDays(date,frequency){const source=new Date((safeDate(date)||today())+'T12:00:00');const f=String(frequency||'one-time');if(f==='monthly'||f==='every 2 months'||f==='every 3 months'||f==='every 4 months'||f==='2x per year'||f==='yearly'){const months={'monthly':1,'every 2 months':2,'every 3 months':3,'every 4 months':4,'2x per year':6,'yearly':12}[f];const day=source.getDate();const target=new Date(source.getFullYear(),source.getMonth()+months,1,12);const last=new Date(target.getFullYear(),target.getMonth()+1,0,12).getDate();target.setDate(Math.min(day,last));return todayISO(target);}const steps={'daily':1,'every 2 days':2,'every 3 days':3,'weekly':7,'every 2 weeks':14};const matched=f.match(/^every (\d+) days?$/);const count=steps[f]||(matched?Number(matched[1]):Number(f));if(!Number.isFinite(count)||count<=0)return date;source.setDate(source.getDate()+count);return todayISO(source);}
function dueChip(t){if(t.completed)return '<span class="tag">Finished</span>';const delta=diffDays(t.due);const klass=delta===null?'':delta<0?'overdue':delta<=7?'soon':'ok';const label=delta===null?'No due date':delta<0?`${Math.abs(delta)}d overdue`:delta===0?'Due today':delta===1?'Tomorrow':`In ${delta}d`;return `<span class="due ${klass}">${esc(label)}</span>`;}
const MACRO_KEYS=['calories','protein','carbs','fat','fiber'];
const NOTE_COLORS={'none':'#8ba8a3','red':'#de655d','orange':'#e5a343','yellow':'#ddbb4f','green':'#3ca27a','blue':'#4a8fd1','purple':'#a77ad8'};
const TASK_COLORS={'none':'#cbd5d7','red':'#de655d','orange':'#e5a343','yellow':'#ddbb4f','green':'#3ca27a','blue':'#4a8fd1','purple':'#a77ad8'};
// Consistent colour groups for both Notes and To Do. Uncoloured items follow the chosen colours.
const COLOR_ORDER=['red','orange','yellow','green','blue','purple','none'];
function colorIndex(value){const i=COLOR_ORDER.indexOf(String(value||'none').toLowerCase());return i<0?COLOR_ORDER.length:i;}
function sortButtons(which,active,defaultName){return `<div class="sort-buttons" role="group" aria-label="Sort ${which}"><span class="sort-label">Sort:</span><button type="button" class="sort-button ${active==='colour'?'':'active'}" data-action="sort-${which}-default" aria-pressed="${active==='colour'?'false':'true'}">${defaultName}</button><button type="button" class="sort-button ${active==='colour'?'active':''}" data-action="sort-${which}-colour" aria-pressed="${active==='colour'?'true':'false'}">By colour</button></div>`;}
const FREQ=['one-time','daily','every 2 days','every 3 days','weekly','every 2 weeks','monthly','every 2 months','every 3 months','every 4 months','2x per year','yearly'];
function sumMacros(entries){const m=Object.fromEntries(MACRO_KEYS.map(k=>[k,0]));for(const e of entries||[])for(const k of MACRO_KEYS)m[k]+=n(e[k]);return m;}
function dailyMacros(){const day=data.foodLogs.filter(d=>d.date===today());return sumMacros(day.flatMap(d=>d.entries||[]));}
function waterToday(){return Math.max(0,n(data.water[today()]));}
function spendingDays(){const d=new Date(today()+'T12:00:00');const target=new Date(d.getFullYear(),d.getMonth(),24,12);if(d.getDate()>24)target.setMonth(target.getMonth()+1);return {days:Math.max(1,Math.round((target-d)/86400000)+1),target:todayISO(target)};}
function todayISO(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function nutrientFor(name){return data.nutrients.find(v=>String(v.name||'').trim().toLocaleLowerCase()===String(name||'').trim().toLocaleLowerCase());}
function recipeMacros(recipe){const result=Object.fromEntries(MACRO_KEYS.map(k=>[k,0]));let incomplete=0;for(const ing of (recipe.ingredients||[])){const ref=nutrientFor(ing.name);if(!ref||!['g','ml'].includes(ing.unit)||!(n(ing.amount)>0)){incomplete++;continue;}for(const k of MACRO_KEYS)result[k]+=n(ref[k])*n(ing.amount)/100;}return {...result,incomplete,complete:incomplete===0&&(recipe.ingredients||[]).length>0};}
function macroTiles(m){return `<div class="macro-grid">${[['calories','Calories','kcal'],['protein','Protein','g'],['carbs','Carbs','g'],['fat','Fat','g'],['fiber','Fiber','g']].map(([key,label,unit])=>`<div class="macro-tile"><span>${label}</span><b>${fmtNumber(m[key],key==='calories'?0:1)}</b><small>${unit}</small></div>`).join('')}</div>`;}
function servingCount(r){return Math.max(1,Math.floor(n(r.servings)||1));}
function recipeMacroLine(r){const m=recipeMacros(r),servings=servingCount(r);return `<div class="recipe-macros"><strong>${m.complete?fmtNumber(m.calories/servings)+' kcal / serving':m.incomplete?'Macros incomplete':fmtNumber(m.calories/servings)+' kcal / serving'}</strong><span>${servings} serving${servings===1?'':'s'} · Per serving: P ${fmtNumber(m.protein/servings,1)}g · C ${fmtNumber(m.carbs/servings,1)}g · F ${fmtNumber(m.fat/servings,1)}g</span><small>Whole recipe: ${fmtNumber(m.calories)} kcal · P ${fmtNumber(m.protein,1)}g · C ${fmtNumber(m.carbs,1)}g · F ${fmtNumber(m.fat,1)}g</small>${m.incomplete?`<small>${m.incomplete} ingredient(s) need measured g/ml amounts or Nutrition values · totals shown are partial</small>`:''}</div>`;}

function saveShoppingChecks(){data.shoppingChecked=[...checkedShop];save();}
function dailyTarget(key){return Math.max(0,n(data.targets?.[key]));}
function goalProgress(label,current,key,unit='g'){
 const goal=dailyTarget(key),pct=goal?Math.max(0,Math.min(100,current/goal*100)):0;
 return `<div class="goal-meter"><div class="meter-head"><span>${esc(label)}</span><b>${fmtNumber(current,key==='calories'||key==='water'?0:1)} ${esc(unit)} <small>${goal?' / '+fmtNumber(goal,0)+' '+esc(unit):'· No target set'}</small></b></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>`;
}
function remainingBills(){const to=spendingDays().target;return (data.budget.bills||[]).filter(b=>!b.paid&&(!safeDate(b.due)||b.due<=to));}
function spendingAccount(){return (data.budget.accounts||[]).find(a=>a.id===data.budget.spendingAccountId)||null;}
function spendingBalance(){const account=spendingAccount();return account?n(account.balance):n(data.budget.balance);}
function budgetAllowance(){const period=spendingDays(),bills=remainingBills(),reserved=bills.reduce((s,b)=>s+Math.max(0,n(b.amount)),0),available=spendingBalance()-reserved;return {...period,bills,reserved,available,perDay:available/period.days};}
function goalsForm(){modal('Your daily targets',[inputField('calories','Calories (kcal)',dailyTarget('calories'),'number',{step:'any'}),inputField('protein','Protein (g)',dailyTarget('protein'),'number',{step:'any'}),inputField('carbs','Carbohydrates (g)',dailyTarget('carbs'),'number',{step:'any'}),inputField('fat','Fat (g)',dailyTarget('fat'),'number',{step:'any'}),inputField('fiber','Fibre (g)',dailyTarget('fiber'),'number',{step:'any'}),inputField('water','Water (ml)',dailyTarget('water'),'number',{step:'any'})],o=>{for(const k of [...MACRO_KEYS,'water']){if(o[k]<0||!Number.isFinite(o[k])){toast('Targets must be zero or positive.');return false;}data.targets[k]=o[k];}toast('Daily targets updated.');});}
function dueCount(){return data.todo.filter(t=>!t.completed&&diffDays(t.due)!==null&&diffDays(t.due)<=0).length;}
function newestNote(){
 // New/edited notes use an ISO timestamp; older backups keep their existing order.
 return data.notes.map((note,index)=>({note,index,stamp:Date.parse(note.updatedAt||'')||0}))
  .sort((a,b)=>b.stamp-a.stamp||b.index-a.index)[0]?.note||null;
}
function oceanCritterStrip(){return `<section class="reef-buddies card"><div class="reef-buddies-head"><div><h2>Ocean buddies</h2><p class="tiny">A little calm, colour and playful company for your day.</p></div><span class="tag accent">Just for fun</span></div><div class="reef-buddy-grid"><div class="reef-buddy"><img src="./manta.svg" alt="Cute manta ray illustration"><strong>Manta</strong><small>Calm glide</small></div><div class="reef-buddy"><img src="./whale-shark.svg" alt="Cute whale shark illustration"><strong>Whale shark</strong><small>Gentle giant</small></div><div class="reef-buddy"><img src="./pufferfish.svg" alt="Cute pufferfish illustration"><strong>Pufferfish</strong><small>Pause & breathe</small></div><div class="reef-buddy"><img src="./boxfish.svg" alt="Cute boxfish illustration"><strong>Boxfish</strong><small>Tiny joy</small></div></div></section>`;}
function compactWaterCard(){const goal=Math.max(1,dailyTarget('water')||2000),current=waterToday(),pct=Math.max(0,Math.min(100,current/goal*100));return `<section class="card compact-water-card"><div class="compact-water-head"><div><h2>Water tracker</h2><p class="tiny">Log your water here whenever you want.</p></div><span class="tag accent">${fmtNumber(current)} / ${fmtNumber(goal)} ml</span></div><div class="compact-water-body"><div class="compact-water-meter"><div class="compact-water-value">${fmtNumber(current)} <small>ml</small></div><div class="progress-track compact-water-track"><span style="width:${pct}%"></span></div></div><div class="compact-water-actions">${btn('+250','water-250','small')}${btn('+500','water-500','small secondary')}${btn('−250','water-minus','small light')}</div></div></section>`;}

function dashboard(withHeading=true){
 const outstanding=data.todo.filter(t=>!t.completed),upcoming=data.events.filter(e=>safeDate(e.date)&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const hasData=data.recipes.length+data.todo.length+data.events.length+data.nutrients.length+data.foodLogs.length+data.notes.length+data.shoppingFoods.length>0;
 const daily=dailyMacros(),allowance=budgetAllowance(),latestNote=newestNote();
 const latestNoteHtml=latestNote?`<button type="button" class="home-recent-note" data-action="open-home-note" data-id="${esc(latestNote.id)}" aria-label="Open note ${esc(latestNote.title)}"><span class="note-home-color" style="background:${NOTE_COLORS[latestNote.color]||NOTE_COLORS.none}"></span><span class="home-recent-note-content"><strong>${esc(latestNote.title||'Untitled note')}</strong><small>${latestNote.updatedAt?'Edited '+new Date(latestNote.updatedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'Latest saved note'}${latestNote.secure?' · Password protected':''}</small></span><span aria-hidden="true" class="note-chevron">›</span></button>`:'<p class="muted">No notes yet. Add a text note or checklist.</p>';
 return `${withHeading?`<div class="home-title"><div><p class="eyebrow">YOUR DAY · ${prettyDate(today())}</p><h1 class="hero-title">Dashboard</h1><p class="tiny">Your detailed records, in one place.</p></div>${btn('⚙ Daily targets','edit-targets','secondary')}</div>`:''}
 ${!hasData?'<p class="tiny ocean-dashboard-empty">Your information will appear here as you use the app. No setup is required.</p>':''}
 <div class="grid four stats" aria-label="Your overview"><a class="card stat stat-link" href="#todo"><div class="label">Tasks due or overdue</div><div class="number">${dueCount()}</div><div class="foot">${outstanding.length} open total</div></a><a class="card stat stat-link" href="#budget"><div class="label">Available per day</div><div class="number money-number">${fmtMoney(allowance.perDay)}</div><div class="foot">After ${fmtMoney(allowance.reserved)} in unpaid bills · until ${prettyDate(allowance.target)}</div></a><a class="card stat stat-link" href="#meals"><div class="label">Recipes</div><div class="number">${data.recipes.length}</div><div class="foot">${data.selectedMeals.length} added to shopping</div></a><a class="card stat stat-link" href="#events"><div class="label">Upcoming events</div><div class="number">${upcoming.length}</div><div class="foot">${upcoming.length?prettyDate(upcoming[0].date):'None planned'}</div></a></div>
 <section class="card home-tasks"><div class="flex-between"><h2>Next tasks</h2><a href="#todo" class="tiny">All tasks →</a></div>${outstanding.length?outstanding.slice().sort((a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||(a.due||'9999').localeCompare(b.due||'9999')).slice(0,4).map(t=>`<div class="shop-line"><span><b>${esc(t.text)}</b><div class="tiny">${prettyDate(t.due)}</div></span>${dueChip(t)}</div>`).join(''):'<p class="muted">No pending tasks.</p>'}</section>
 ${oceanHomeExtras()}<section class="card home-latest-note"><div class="flex-between"><h2>Most recently edited note</h2><a href="#notes" class="tiny">All notes →</a></div>${latestNoteHtml}</section><section class="card home-macros-card"><div class="flex-between"><h2>Today's macros</h2><a class="tiny" href="#logs">Food log →</a></div><p class="tiny compact-card-intro">Moved lower down so your action priorities stay at the top.</p>${goalProgress('Calories',daily.calories,'calories','kcal')}<div class="home-macro-details">${goalProgress('Protein',daily.protein,'protein')}${goalProgress('Carbs',daily.carbs,'carbs')}${goalProgress('Fat',daily.fat,'fat')}${goalProgress('Fibre',daily.fiber,'fiber')}</div></section>${trendSummary()}`;
}
function taskForm(task){
 const t=task||{};
 const current=String(t.frequency||'one-time');
 const customMatch=current.match(/^every (\d+) days?$/i)||current.match(/^(\d+)$/);
 const isCustom=!FREQ.includes(current)&&Boolean(customMatch);
 const chosen=isCustom?'custom-days':current;
 const choices=[...FREQ,'custom-days'];
 if(!choices.includes(chosen))choices.push(chosen); // Keep unusual imported recurrence labels editable.
 const customDays=isCustom?Number(customMatch[1]):7;
 const frequencyField=inputField('frequency','Repeat frequency',chosen,'select',{choices}).replace('>custom-days</option>','>Custom — every N days</option>');
 const customField=`<label class="input-label custom-repeat-field" id="custom-repeat-wrap" ${!isCustom?'hidden':''}>Repeat every (days)<input class="field" type="number" min="1" max="36500" step="1" data-field="repeatDays" value="${esc(customDays)}" aria-label="Custom repetition interval in days"><span class="form-help">For example, enter 10 to repeat every 10 days.</span></label>`;
 modal(task?'Edit task':'New task',[
 inputField('text','Task description',t.text||'','text',{required:true,wide:true}),
 inputField('due','Next due date',t.due||today(),'date'),
 frequencyField,
 customField,
 inputField('color','Colour label',t.color||'none','select',{choices:Object.keys(TASK_COLORS)}),
 inputField('pinned','Pin to top',t.pinned?'Yes':'No','select',{choices:['No','Yes']}),
 inputField('lastCompleted','Last completed',t.lastCompleted||'','date'),
 inputField('notes','Notes',t.notes||'','textarea',{wide:true})
 ],o=>{
  if(!o.text.trim()){toast('Enter a task description.');return false;}
  if(o.frequency==='custom-days'){
   const days=Number(o.repeatDays);
   if(!Number.isInteger(days)||days<1||days>36500){toast('Enter a whole number of days from 1 to 36500.');return false;}
   o.frequency='every '+days+' '+(days===1?'day':'days');
  }
  delete o.repeatDays;o.pinned=o.pinned==='Yes';
  if(task)Object.assign(task,o);else data.todo.unshift({id:id(),...o,completed:false});
  toast('Task saved.');
 });
 const frequencySelect=DIALOG_CONTENT.querySelector('[data-field="frequency"]');
 const customWrap=DIALOG_CONTENT.querySelector('#custom-repeat-wrap');
 const customInput=customWrap.querySelector('[data-field="repeatDays"]');
 const setCustomVisibility=()=>{customWrap.hidden=frequencySelect.value!=='custom-days';customInput.required=!customWrap.hidden;};
 frequencySelect.addEventListener('change',setCustomVisibility);
 setCustomVisibility();
}
function todoView(){const q=filter.taskSearch.toLowerCase();const tasks=data.todo.filter(t=>{const days=diffDays(t.due);if(filter.tasks==='due'&&(t.completed||days===null||days>0))return false;if(filter.tasks==='due7'&&(t.completed||days===null||days>7))return false;return (t.text+' '+(t.notes||'')).toLowerCase().includes(q);}).sort((a,b)=>Number(a.completed)-Number(b.completed)||Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||(filter.taskSort==='colour'?colorIndex(a.color)-colorIndex(b.color):0)||(a.due||'9999').localeCompare(b.due||'9999')||String(a.text||'').localeCompare(String(b.text||'')));return headline('PLANNER','To Do','See your tasks, add a new one, or edit details later.',`<a href="#capture-todo" class="btn">+ Add a task</a>`)+`<section class="card ocean-quick-task ocean-task-bridge"><div class="ocean-task-bridge-inner"><span class="ocean-task-bridge-icon" aria-hidden="true">🎙</span><div><h2>One place to type or speak</h2><p class="tiny">Brain Dump opens with “To Do” selected. Edit your words and save.</p></div><a href="#capture-todo" class="btn secondary">Write or record</a></div></section><div class="toolbar"><input class="search" data-filter="taskSearch" placeholder="Search tasks…" value="${esc(filter.taskSearch)}"><select class="select" aria-label="Task due filter" data-filter="tasks"><option value="due" ${filter.tasks==='due'?'selected':''}>Due & overdue</option><option value="due7" ${filter.tasks==='due7'?'selected':''}>Due + next 7 days</option><option value="all" ${filter.tasks==='all'?'selected':''}>All tasks</option></select>${btn('Import To Do','import-todo','secondary')}${sortButtons('todo',filter.taskSort,'Due date')}</div><p class="tiny">${tasks.length} shown · Undated tasks appear under All tasks. Completed tasks also appear under All tasks.</p>${tasks.length?`<div class="row-list">${tasks.map(t=>`<article class="list-row ${t.completed?'task-done':''} color-task" style="--task-color:${TASK_COLORS[t.color]||TASK_COLORS.none}"><div class="row-actions item-leading-actions">${btn('Edit','edit-task','small light',t.id)}${btn('×','delete-task','small danger',t.id)}</div><div class="grow"><div class="task-heading-line"><div class="item-title"><span class="task-color" style="background:${TASK_COLORS[t.color]||TASK_COLORS.none}" aria-label="${esc(t.color||'none')}"></span><button class="pin-inline" type="button" data-action="pin-task" data-id="${esc(t.id)}" aria-label="${t.pinned?'Unpin':'Pin'} task">${t.pinned?'★':'☆'}</button>${esc(t.text)}</div><div class="task-inline-due">${dueChip(t)}</div></div><div class="item-sub">${prettyDate(t.due)} · ${esc(t.frequency||'one-time')}${t.notes?' · '+esc(t.notes):''}</div></div><button type="button" class="circle-action task-right-check" aria-label="${t.completed?'Reopen':'Complete'} ${esc(t.text)}" data-action="toggle-task" data-id="${esc(t.id)}">${t.completed?'↶':'✓'}</button></article>`).join('')}</div>`:empty('✓','No tasks in this view','Choose All tasks to see future, completed, and undated tasks, or add a new one.',`<a href="#capture-todo" class="btn">+ Add a task</a>`)}`;}
function budgetForm(line){modal(line?'Edit monthly item':'New monthly item',[inputField('name','Description',line?.name||'','text',{wide:true,required:true}),inputField('amount','Monthly amount (positive = income; negative = cost)',line?.amount??0,'number',{step:'any',wide:true})],o=>{if(!o.name.trim()){toast('Add a description.');return false;}if(line)Object.assign(line,o);else data.budget.monthly.push({id:id(),...o});});}
function billForm(bill){modal(bill?'Edit upcoming bill':'Add bill to reserve',[inputField('name','Bill description',bill?.name||'','text',{required:true,wide:true}),inputField('amount','Amount to pay (positive)',bill?.amount??0,'number',{step:'any'}),inputField('due','Due date',bill?.due||today(),'date'),inputField('status','Status',bill?.paid?'Paid':'Unpaid','select',{choices:['Unpaid','Paid']})],o=>{if(!o.name.trim()){toast('Enter a bill name.');return false;}if(!(o.amount>0)||!safeDate(o.due)){toast('Enter a positive amount and a due date.');return false;}const value={name:o.name.trim(),amount:o.amount,due:o.due,paid:o.status==='Paid'};if(bill)Object.assign(bill,value);else data.budget.bills.push({id:id(),...value});});}
function accountForm(account){const selected=spendingAccount();modal(account?'Edit account':'Add an account',[
 inputField('name','Account name',account?.name||'','text',{required:true,wide:true}),
 inputField('type','Account type',account?.type||'Current account','select',{choices:['Current account','Savings','Cash','Investment','Other']}),
 inputField('balance','Current account balance ('+(data.budget.currency||'CHF')+')',account?.balance??0,'number',{step:'any'}),
 inputField('updatedAt','Balance as of',account?.updatedAt||today(),'date'),
 inputField('spending','Use for daily spending allowance?',selected?.id===account?.id?'Yes':'No','select',{choices:['No','Yes'],wide:true,help:'Choose Yes for ONE account only. The daily allowance will use this account, not the combined account total.'})
 ],o=>{
  const name=String(o.name||'').trim();if(!name){toast('Enter an account name.');return false;}
  if(data.budget.accounts.some(a=>a.id!==account?.id&&String(a.name||'').trim().toLowerCase()===name.toLowerCase())){toast('An account with this name already exists.');return false;}
  if(!safeDate(o.updatedAt)){toast('Choose a valid balance date.');return false;}
  const value={name,type:o.type,balance:n(o.balance),updatedAt:o.updatedAt};
  if(account)Object.assign(account,value);else{account={id:id(),...value};data.budget.accounts.push(account);}
  if(o.spending==='Yes')data.budget.spendingAccountId=account.id;
  else if(data.budget.spendingAccountId===account.id)data.budget.spendingAccountId='';
  toast('Account saved. Balances update only when you edit them.');
 });}
function updateSpendingBalance(){const selected=spendingAccount();if(selected){accountForm(selected);return;}modal('Update spending balance',[inputField('balance','Balance',data.budget.balance,'number',{step:'any'}),inputField('balanceDate','As of',data.budget.balanceDate||today(),'date'),inputField('currency','Currency',data.budget.currency||'CHF')],o=>Object.assign(data.budget,o));}
function accountOverview(){const b=data.budget,accounts=b.accounts||[],selected=spendingAccount(),total=accounts.reduce((sum,a)=>sum+n(a.balance),0);
 return `<section class="card budget-accounts"><div class="flex-between budget-accounts-head"><div><h2>Account balances</h2><p class="tiny">Manually track balances across your accounts. No bank connection is required.</p></div><div class="row-actions">${btn('+ Add account','new-account','small secondary')}${btn('Export accounts','export-accounts','small light')}${btn('Import accounts','import-accounts','small light')}</div></div>
 ${accounts.length?`<div class="account-totals"><div class="account-total-box"><span>Total across ${accounts.length} account${accounts.length===1?'':'s'}</span><strong>${fmtMoney(total)}</strong></div><div class="account-total-box"><span>Daily spending source</span><strong>${esc(selected?.name||'Manual spending balance')}</strong><small>${selected?'Only this account is used for the allowance':'Uses the existing balance in Budget'}</small></div></div>
 <div class="account-list">${accounts.slice().sort((a,c)=>a.id===selected?.id?-1:c.id===selected?.id?1:String(a.name).localeCompare(String(c.name))).map(a=>`<div class="account-entry"><div class="account-description"><b>${esc(a.name)}</b>${a.id===selected?.id?'<span class="tag accent">Daily budget</span>':''}<small>${esc(a.type||'Account')} · Updated ${prettyDate(a.updatedAt)}</small></div><div class="account-amount">${fmtMoney(a.balance)}</div><div class="account-actions">${a.id!==selected?.id?btn('Use for daily budget','select-spending-account','small secondary',a.id):btn('Use manual balance','clear-spending-account','small light')}${btn('Edit','edit-account','small light',a.id)}${btn('×','delete-account','small danger',a.id)}</div></div>`).join('')}</div>`:`<div class="account-empty"><p class="muted">No accounts added yet. Add a current account, savings account, cash or other account to see balances side by side.</p>${btn('+ Add your first account','new-account','secondary')}</div>`}
 <p class="tiny account-notice">The total is for your overview only. Daily spending uses ${selected?'the selected account':'your existing manually entered balance'} minus unpaid bills, so money in other accounts is not automatically counted as available to spend. Account balances do not update automatically after expenses.</p></section>`;}
function budgetView(){const b=data.budget,net=b.monthly.reduce((s,v)=>s+n(v.amount),0),income=b.monthly.filter(v=>n(v.amount)>0).reduce((s,v)=>s+n(v.amount),0),costs=b.monthly.filter(v=>n(v.amount)<0).reduce((s,v)=>s+n(v.amount),0),span=budgetAllowance();
 return headline('MONEY','Budget','Track your accounts, unpaid bills and a daily allowance through the next 24th.',`${btn('Record expense','new-expense','secondary')}${btn('Update balance','edit-balance','secondary')}${btn('+ Upcoming bill','new-bill')}`)+`
 ${accountOverview()}
 <div class="grid three stats"><div class="card stat"><div class="label">Current balance</div><div class="balance">${fmtMoney(spendingBalance())}</div><div class="foot">${spendingAccount()?esc(spendingAccount().name)+' · ':''}Last updated ${prettyDate(spendingAccount()?.updatedAt||b.balanceDate)}</div></div><div class="card stat"><div class="label">Reserved for unpaid bills</div><div class="balance">${fmtMoney(span.reserved)}</div><div class="foot">${span.bills.length} due through ${prettyDate(span.target)} (overdue included)</div></div><div class="card stat"><div class="label">Available to spend each day</div><div class="balance ${span.perDay<0?'total-neg':''}">${fmtMoney(span.perDay)}</div><div class="foot">(${fmtMoney(spendingBalance())} − ${fmtMoney(span.reserved)}) ÷ ${span.days} days, including today</div></div></div>
 <section class="card"><div class="flex-between"><h2>Upcoming bills</h2>${btn('+ Add bill','new-bill','small secondary')}</div><p class="tiny">Only unpaid bills due on or before ${prettyDate(span.target)} are reserved. Mark a bill as paid <b>and update your balance</b> after the payment is reflected in your account, to avoid double counting.</p>${b.bills.length?b.bills.slice().sort((x,y)=>Number(x.paid)-Number(y.paid)||(x.due||'').localeCompare(y.due||'')).map(x=>`<div class="shop-line bill-row"><span><b class="${x.paid?'checked-text':''}">${esc(x.name)}</b><div class="tiny">Due ${prettyDate(x.due)} · ${x.paid?'Paid':'Unpaid'}</div></span><strong>${fmtMoney(x.amount)}</strong><div class="row-actions">${btn(x.paid?'Reopen':'Mark paid','toggle-bill','small secondary',x.id)}${btn('Edit','edit-bill','small light',x.id)}${btn('×','delete-bill','small danger',x.id)}</div></div>`).join(''):'<p class="muted">No upcoming bills added. Your allowance currently uses the full balance.</p>'}</section>
 <section class="card"><div class="flex-between"><h2>Monthly income & costs</h2>${btn('+ Monthly item','new-budget','small secondary')}</div><p class="tiny">Monthly items are reference figures. Only the dated unpaid bills above reduce the daily allowance, so costs are not subtracted twice.</p>${b.monthly.length?b.monthly.map(item=>`<div class="shop-line"><span><b>${esc(item.name)}</b></span><strong class="${n(item.amount)<0?'total-neg':'total-pos'}">${fmtMoney(item.amount)}</strong>${btn('Edit','edit-budget','small light',item.id)}${btn('×','delete-budget','small danger',item.id)}</div>`).join(''):'<p class="muted">No monthly entries yet.</p>'}<div class="flex-between" style="padding-top:17px"><strong>Monthly net</strong><strong>${fmtMoney(net)}</strong></div><div class="tiny">Income ${fmtMoney(income)} · Costs ${fmtMoney(Math.abs(costs))}</div></section><section class="card" style="margin-top:18px"><div class="flex-between"><h2>Recorded spending</h2>${btn('+ Expense','new-expense','small secondary')}</div>${data.spendingLog.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(x=>`<div class="shop-line"><span><b>${esc(x.name)}</b><small class="tiny">${prettyDate(x.date)}</small></span><strong>${fmtMoney(x.amount)}</strong>${btn('×','delete-expense','small danger',x.id)}</div>`).join('')||'<p class="tiny">No expenses recorded yet. Daily spending trends start when you add one.</p>'}</section>`;}
function eventForm(item){modal(item?'Edit event':'Add event',[inputField('name','Event title',item?.name||'','text',{required:true,wide:true}),inputField('date','Event date',item?.date||today(),'date'),inputField('location','Location',item?.location||'','text'),inputField('dateNote','Other date label (for older entries)',item?.dateNote||'','text'),inputField('notes','Notes',item?.notes||'','textarea',{wide:true})],o=>{if(!o.name.trim()){toast('Enter event title.');return false;}if(item)Object.assign(item,o);else data.events.push({id:id(),...o});});}
function eventsView(){const q=filter.eventSearch.toLowerCase();const filtered=data.events.filter(e=>(filter.events==='all'||filter.events==='upcoming'&&e.date>=today()||filter.events==='past'&&(!e.date||e.date<today()))&&(e.name+' '+e.location).toLowerCase().includes(q)).sort((a,b)=>(filter.events==='upcoming'?1:-1)*(a.date||'').localeCompare(b.date||''));return headline('CALENDAR','Events','Concerts, shows, plans, and past experiences from your workbook.',btn('+ Add event','new-event'))+`<div class="toolbar"><input class="search" data-filter="eventSearch" value="${esc(filter.eventSearch)}" placeholder="Find an event or place…"><select class="select" data-filter="events"><option value="all" ${filter.events==='all'?'selected':''}>All events</option><option value="upcoming" ${filter.events==='upcoming'?'selected':''}>Upcoming</option><option value="past" ${filter.events==='past'?'selected':''}>Past</option></select></div>${filtered.length?`<div class="row-list">${filtered.map(e=>`<div class="list-row"><div class="grow"><div class="item-title">${esc(e.name)}</div><div class="item-sub">${esc(e.location||'No location')} · ${prettyDate(e.date||e.dateNote)}</div></div><div class="row-actions">${btn('Edit','edit-event','small light',e.id)}${btn('×','delete-event','small danger',e.id)}</div></div>`).join('')}</div>`:empty('▦','No events here','Add a new event, change the filter, or import your personal data file.')}`;}
function recipeForm(recipe){const r=recipe||{};const entries=(r.ingredients||[]).map(v=>({...v,unit:v.unit||'legacy'}));if(!entries.length)entries.push({amount:100,unit:'g',name:''});
const options=data.nutrients.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${esc(x.name)}"></option>`).join('');
const rowHTML=(i,v)=>`<div class="ingredient-row" data-ingredient-row><label class="input-label ingredient-name">Ingredient from Nutrition<input class="field ing-name" list="nutrient-names" placeholder="Search Nutrition by product name…" value="${esc(v.name||'')}"></label><div class="ingredient-quantity-line"><label class="input-label">Amount<input class="field ing-amount" type="number" min="0" step="any" value="${esc(v.amount??'')}"></label><label class="input-label">Unit<select class="field ing-unit"><option value="g" ${v.unit==='g'?'selected':''}>grams (g)</option><option value="ml" ${v.unit==='ml'?'selected':''}>millilitres (ml)</option>${v.unit==='legacy'?'<option selected value="legacy">Unspecified (imported)</option>':''}</select></label><button type="button" class="btn small light remove-ingredient" aria-label="Remove ingredient">×</button></div></div>`;
DIALOG_CONTENT.innerHTML=`<h2>${recipe?'Edit recipe':'New recipe'}</h2><div class="form-grid">${inputField('name','Recipe name',r.name||'','text',{required:true,wide:true})}${inputField('category','Category',r.category||'vegi','select',{choices:[...new Set(['vegi','chicken','meat','fish','breakfast','other',...data.recipes.map(x=>x.category).filter(Boolean)])]})}${inputField('mealType','Meal type',r.mealType||'Dinner','select',{choices:['Breakfast','Lunch','Dinner','Lunch & Dinner','Snack','Any meal']})}${inputField('servings','Servings made by this recipe',r.servings??1,'number',{step:'1'})}</div><div class="section-head"><h2>Ingredients</h2><span class="tiny">Nutrition reference required</span></div><datalist id="nutrient-names">${options}</datalist><div id="ingredient-rows" class="ingredient-editor">${entries.map((v,i)=>rowHTML(i,v)).join('')}</div><p class="tiny">Nutrition values are entered in Nutrition first. They are treated as values per 100 g or 100 ml. Original recipes with unspecified units need updating for reliable macro totals.</p><div class="actions" style="margin-top:10px"><button type="button" class="btn secondary small" id="add-ingredient">+ Ingredient</button><a class="tiny" href="#nutrition" id="recipe-nutrition-link">Add nutrition values first →</a></div><div id="recipe-error" class="form-error" role="alert"></div><div class="dialog-actions"><button class="btn light" type="button" id="modal-cancel">Cancel</button><button class="btn" type="submit">Save recipe</button></div>`;
const rows=DIALOG_CONTENT.querySelector('#ingredient-rows');DIALOG_CONTENT.querySelector('#add-ingredient').onclick=()=>{rows.insertAdjacentHTML('beforeend',rowHTML(0,{amount:100,unit:'g',name:''}));rows.lastElementChild.querySelector('.ing-name').focus();};rows.addEventListener('click',e=>{if(e.target.closest('.remove-ingredient')){e.target.closest('[data-ingredient-row]').remove();}});
DIALOG_CONTENT.querySelector('#recipe-nutrition-link').onclick=()=>{DIALOG.close();};DIALOG_CONTENT.querySelector('#modal-cancel').onclick=()=>DIALOG.close();
EDIT_FORM.onsubmit=e=>{e.preventDefault();const value=k=>DIALOG_CONTENT.querySelector(`[data-field="${k}"]`)?.value?.trim()||'';const name=value('name');const error=DIALOG_CONTENT.querySelector('#recipe-error');if(!name){error.textContent='Enter a recipe name.';return;}const ingredients=[...rows.querySelectorAll('[data-ingredient-row]')].map(row=>({amount:Number(row.querySelector('.ing-amount').value),unit:row.querySelector('.ing-unit').value,name:row.querySelector('.ing-name').value.trim()})).filter(v=>v.name);if(!ingredients.length){error.textContent='Add at least one ingredient.';return;}
for(const ing of ingredients){if(!nutrientFor(ing.name)){error.textContent=`“${ing.name}” is missing from Nutrition. Add its nutritional values in the Nutrition section first, then save the recipe.`;return;}if(ing.unit!=='legacy'&&!(ing.amount>0)){error.textContent=`Enter an amount greater than zero for ${ing.name}.`;return;}}
const servings=Number(value('servings'));if(!Number.isInteger(servings)||servings<1){error.textContent='Enter a whole number of servings (at least 1).';return;}const newName=name;if(recipe){if(recipe.name!==newName)data.selectedMeals=data.selectedMeals.map(x=>x===recipe.name?newName:x);Object.assign(recipe,{name,category:value('category'),mealType:value('mealType'),servings,ingredients});}else data.recipes.push({id:id(),name,category:value('category'),mealType:value('mealType'),servings,ingredients});save();DIALOG.close();render();toast('Recipe saved with nutrition references.');};
DIALOG.showModal();DIALOG_CONTENT.querySelector('[data-field="name"]').focus();}
function mealsView(){const cats=[...new Set(data.recipes.map(r=>r.category).filter(Boolean))].sort();const q=filter.recipes.toLowerCase();const found=data.recipes.filter(r=>{const m=recipeMacros(r);if(filter.recipeCat!=='all'&&!(filter.recipeCat==='selected'&&data.selectedMeals.includes(r.name))&&r.category!==filter.recipeCat)return false;if(filter.recipeMin!==''&&(!m.complete||m.calories/servingCount(r)<n(filter.recipeMin)))return false;if(filter.recipeMax!==''&&(!m.complete||m.calories/servingCount(r)>n(filter.recipeMax)))return false;return (r.name+' '+r.mealType+' '+(r.ingredients||[]).map(i=>i.name).join(' ')).toLowerCase().includes(q);}).sort((a,b)=>a.name.localeCompare(b.name));
const randomCards=randomizedRecipes.map(key=>data.recipes.find(r=>r.id===key)).filter(Boolean);return headline('MEAL PLANNER','Meals & recipes','Choose meals, filter by calories or pick three at random.',btn('+ New recipe','new-recipe'))+`<div class="toolbar"><input class="search" placeholder="Search recipes or ingredients…" data-filter="recipes" value="${esc(filter.recipes)}"><select class="select" data-filter="recipeCat"><option value="all">All categories</option><option value="selected" ${filter.recipeCat==='selected'?'selected':''}>Selected (${data.selectedMeals.length})</option>${cats.map(c=>`<option value="${esc(c)}" ${filter.recipeCat===c?'selected':''}>${esc(c)}</option>`).join('')}</select><label class="filter-number">Min kcal / serving<input class="field" type="number" min="0" step="1" data-filter="recipeMin" value="${esc(filter.recipeMin)}" placeholder="0"></label><label class="filter-number">Max kcal / serving<input class="field" type="number" min="0" step="1" data-filter="recipeMax" value="${esc(filter.recipeMax)}" placeholder="Any"></label>${btn('Weekly planner','nav-planner','secondary')}${btn('Shopping list','nav-shopping','secondary')}</div>
<section class="card random-card"><div class="flex-between"><div><h2>Surprise me with 3 recipes</h2><p class="tiny">Random selections can be added directly to your shopping list.</p></div>${btn('🎲 Pick 3 recipes','random-recipes')}</div>${randomCards.length?`<div class="random-recipes">${randomCards.map(r=>`<div><b>${esc(r.name)}</b>${recipeMacroLine(r)}</div>`).join('')}</div><div class="actions" style="margin-top:12px">${btn('Add these to shopping list','add-random-recipes','secondary')}</div>`:''}</section>
<div class="section-head"><h2>Recipe library</h2><span class="tiny">${found.length} matching recipes</span></div>${found.length?`<div class="recipe-list">${found.map(r=>`<article class="recipe-card ${data.selectedMeals.includes(r.name)?'selected':''}"><span class="tag">${esc(r.category||'Recipe')}</span><h3 class="recipe-title" style="margin-top:11px">${esc(r.name)}</h3><div class="tiny">${esc(r.mealType||'Any meal')} · ${servingCount(r)} serving(s) · ${(r.ingredients||[]).length} ingredients</div>${recipeMacroLine(r)}<details class="recipe-ingredients"><summary>View ingredients</summary><ul>${(r.ingredients||[]).map(i=>`<li>${fmtNumber(i.amount,2)} ${i.unit&&i.unit!=='legacy'?esc(i.unit):'(unit not set)'} ${esc(i.name)}</li>`).join('')}</ul></details><div class="recipe-foot"><button type="button" data-action="toggle-recipe" data-id="${esc(r.id)}" class="check-button ${data.selectedMeals.includes(r.name)?'active':''}">${data.selectedMeals.includes(r.name)?'✓ Selected':'+ Add to shopping'}</button>${btn('Log','log-recipe','small secondary',r.id)}${btn('Edit','edit-recipe','small light',r.id)}${btn('×','delete-recipe','small danger',r.id)}</div></article>`).join('')}</div>`:empty('◉','No matching recipes','Add recipes with Nutrition references, or adjust calorie filters.')}`;}

function mondayOf(date){const d=new Date((safeDate(date)||today())+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return todayISO(d);}
function shiftDate(date,days){const d=new Date((safeDate(date)||today())+'T12:00:00');d.setDate(d.getDate()+days);return todayISO(d);}
function currentPlanWeek(){return mondayOf(filter.planWeek||today());}
function storedPlanWeek(){return mondayOf(data.weeklyShopWeek||today());}
function weeklyRecipes(start){return data.weeklyPlan.filter(x=>safeDate(x.date)&&x.date>=start&&x.date<=shiftDate(start,6));}
function inventoryAmount(name,unit){return data.pantry.filter(p=>String(p.name).toLowerCase()===String(name).toLowerCase()&&p.unit===unit).reduce((sum,p)=>sum+Math.max(0,n(p.amount)),0);}
function pantryForm(item){
 const refs=data.nutrients.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(x=>`<option value="${esc(x.name)}"></option>`).join('');
 modal(item?'Edit pantry stock':'Add pantry item',[
 inputField('name','Product from Nutrition',item?.name||'','text',{wide:true,required:true}).replace('<input class="field"','<input class="field" list="pantry-nutrition-list" autocomplete="off"'),
 `<datalist id="pantry-nutrition-list">${refs}</datalist>`,inputField('amount','Amount at home',item?.amount??100,'number',{step:'any'}),
 inputField('unit','Unit',item?.unit||'g','select',{choices:['g','ml','pcs']}),inputField('lowAt','Low-stock threshold (same unit)',item?.lowAt??0,'number',{step:'any'})
 ],o=>{const ref=nutrientFor(o.name);if(!ref){toast('Create this product in Nutrition first.');return false;}if(!Number.isFinite(o.amount)||o.amount<0||!Number.isFinite(o.lowAt)||o.lowAt<0){toast('Amounts must be zero or greater.');return false;}
 const value={name:ref.name,nutritionId:ref.id||'',amount:o.amount,unit:o.unit,lowAt:o.lowAt};if(item)Object.assign(item,value);else data.pantry.push({id:id(),...value});toast('Pantry updated.');});
}
// Household and non-food stock belongs to the same reusable Other Shopping item.
// Keeping it on extras means older backups keep working and names/categories stay in sync.
const OTHER_STOCK_UNITS=['pcs','packs','bottles','rolls','boxes','g','ml'];
function pantryOtherForm(item){
 if(!item)return;
 const stock=item.stock&&typeof item.stock==='object'?item.stock:{};
 modal('Stock · '+item.name,[
  `<div class="wide notice blue">${esc(item.name)} · ${esc(item.category||'other')}<br>Track how many you own. This does not change the shopping checklist until you choose “To shopping”.</div>`,
  inputField('amount','Amount at home',stock.amount??0,'number',{step:'any'}),
  inputField('unit','Unit',OTHER_STOCK_UNITS.includes(stock.unit)?stock.unit:'pcs','select',{choices:OTHER_STOCK_UNITS}),
  inputField('lowAt','Low-stock reminder at or below',stock.lowAt??0,'number',{step:'any'})
 ],o=>{
  if(!Number.isFinite(o.amount)||o.amount<0||!Number.isFinite(o.lowAt)||o.lowAt<0){toast('Enter amounts of zero or greater.');return false;}
  item.stock={amount:o.amount,unit:o.unit,lowAt:o.lowAt};toast('Other shopping item stock updated.');
 });
}
function newPantryOtherForm(){
 modal('New other shopping item',[inputField('name','Name', '', 'text',{required:true,wide:true}),
 inputField('category','Category','Household'),inputField('amount','Amount at home',0,'number',{step:'any'}),
 inputField('unit','Unit','pcs','select',{choices:OTHER_STOCK_UNITS}),
 inputField('lowAt','Low-stock reminder',0,'number',{step:'any'})],o=>{
 const name=String(o.name||'').trim();if(!name){toast('Enter an item name.');return false;}
 if(data.extras.some(x=>String(x.name||'').trim().toLocaleLowerCase()===name.toLocaleLowerCase())){toast('Item already exists in Other Shopping. Choose Track stock instead.');return false;}
 if(!Number.isFinite(o.amount)||o.amount<0||!Number.isFinite(o.lowAt)||o.lowAt<0){toast('Enter amounts of zero or greater.');return false;}
 data.extras.push({id:id(),name,category:String(o.category||'Other').trim()||'Other',selected:false,stock:{amount:o.amount,unit:o.unit,lowAt:o.lowAt}});
 toast('Item added to Pantry and Other Shopping items.');
 });
}
function pantryOtherView(){
 const all=data.extras.slice().sort((a,b)=>String(a.category||'Other').localeCompare(String(b.category||'Other'))||String(a.name).localeCompare(String(b.name)));
 const tracked=all.filter(x=>x.stock&&typeof x.stock==='object');
 const untracked=all.filter(x=>!x.stock||typeof x.stock!=='object');
 const low=tracked.filter(x=>n(x.stock.amount)<=n(x.stock.lowAt));
 const row=x=>{const stock=x.stock,short=stock&&n(stock.amount)<=n(stock.lowAt),onList=x.selected&&!checkedShop.has('extra:'+x.id);
  return `<div class="list-row pantry-row pantry-other-row"><div class="grow"><div class="item-title">${esc(x.name)} ${stock&&short?'<span class="tag" style="color:#a34434">Low stock</span>':''}</div><div class="item-sub">${esc(x.category||'Other')} · ${stock?`${fmtNumber(stock.amount,1)} ${esc(stock.unit||'pcs')} at home · Refill at ${fmtNumber(stock.lowAt,1)} ${esc(stock.unit||'pcs')}`:'Not tracked yet'}</div></div><div class="row-actions">${onList?'<span class="tag pantry-on-list">On list</span>':btn('To shopping','pantry-other-shop','small secondary',x.id)}${btn(stock?'Edit stock':'Track stock','edit-pantry-other','small light',x.id)}${stock?btn('Untrack','untrack-pantry-other','small danger',x.id):''}</div></div>`;
 };
 return `<section class="pantry-other-section"><div class="section-head pantry-other-head"><div><h2>Other shopping items</h2><p class="tiny">Household and other reusable items from Shopping — no Nutrition record needed.</p></div>${btn('+ New other item','new-pantry-other','secondary')}</div>
 <div class="notice blue" style="margin-bottom:12px">Other items share their names and categories with your Shopping list. Set stock quantities here, then use <b>To shopping</b> when you need to buy more. Checking something off in Shopping does not automatically change stock.</div>
 <div class="grid three stats pantry-other-stats"><div class="card stat"><div class="label">Other items</div><div class="number">${all.length}</div></div><div class="card stat"><div class="label">Tracking stock</div><div class="number">${tracked.length}</div></div><div class="card stat"><div class="label">Low or empty</div><div class="number">${low.length}</div></div></div>
 ${tracked.length?`<div class="row-list">${tracked.slice().sort((a,b)=>Number(n(b.stock.amount)<=n(b.stock.lowAt))-Number(n(a.stock.amount)<=n(a.stock.lowAt))||a.name.localeCompare(b.name)).map(row).join('')}</div>`:'<p class="tiny">No other items tracked yet. Choose an item below to start.</p>'}
 ${untracked.length?`<details class="pantry-untracked" ${tracked.length?'':'open'}><summary>Show ${untracked.length} other shopping item${untracked.length===1?'':'s'} available to track</summary><div class="row-list">${untracked.map(row).join('')}</div></details>`:''}
 ${all.length===0?empty('▣','No other shopping items yet','Add an item here or from Shopping; it will appear in both lists.',btn('+ New other item','new-pantry-other')):''}
 </section>`;
}
function pantryView(){const items=data.pantry.slice().sort((a,b)=>(n(a.amount)<=n(a.lowAt)?-1:1)-(n(b.amount)<=n(b.lowAt)?-1:1)||String(a.name).localeCompare(String(b.name)));
 return headline('AT HOME','Pantry / inventory','Track Nutrition foods and your reusable Other Shopping items in one place.',`${btn('+ Add from Nutrition','new-pantry')}${btn('+ Other item','new-pantry-other','secondary')}`)+
 `<div class="notice blue" style="margin-bottom:18px">Food stock is deducted from matching recipe quantities in Shopping. Other shopping items are tracked by quantity but do not automatically disappear from the shopping checklist. Update stock manually after using or buying items.</div><div class="grid three stats pantry-stats"><div class="card stat"><div class="label">Nutrition foods</div><div class="number">${items.length}</div></div><div class="card stat"><div class="label">Low food stock</div><div class="number">${items.filter(p=>n(p.amount)<=n(p.lowAt)).length}</div></div><div class="card stat"><div class="label">Ready for recipes</div><div class="number">${items.filter(p=>n(p.amount)>0).length}</div></div></div>`+
 `<div class="section-head"><h2>Food from Nutrition</h2>${btn('+ Add food stock','new-pantry','small secondary')}</div>`+
 (items.length?`<div class="row-list">${items.map(p=>{const low=n(p.amount)<=n(p.lowAt);return `<div class="list-row pantry-row"><div class="grow"><div class="item-title">${esc(p.name)} ${low?'<span class="tag" style="color:#a34434">Low stock</span>':''}</div><div class="item-sub">${fmtNumber(p.amount,1)} ${esc(p.unit)} in stock · Refill at ${fmtNumber(p.lowAt,1)} ${esc(p.unit)}</div></div><div class="row-actions">${btn('To shopping','pantry-shop','small secondary',p.id)}${btn('Edit','edit-pantry','small light',p.id)}${btn('×','delete-pantry','small danger',p.id)}</div></div>`;}).join('')}</div>`:empty('▣','No Nutrition foods tracked','Choose a saved Nutrition product to start tracking it.',btn('+ Add food stock','new-pantry')))+pantryOtherView();
}
const MEAL_SLOTS=['Breakfast','Lunch','Dinner','Snack'];
function mealPlanForm(date,slot){const existing=data.weeklyPlan.find(x=>x.date===date&&x.slot===slot);
 const choices=['— None —',...data.recipes.map(r=>r.name).sort((a,b)=>a.localeCompare(b))];
 modal(`${slot} · ${prettyDate(date)}`,[inputField('recipe','Saved recipe',data.recipes.find(r=>r.id===existing?.recipeId)?.name||'— None —','select',{choices}),inputField('servings','Servings to prepare',existing?.servings??1,'number',{step:'any'})],o=>{
  if(o.recipe!=='— None —'){const r=data.recipes.find(x=>x.name===o.recipe);if(!r||!Number.isFinite(o.servings)||o.servings<=0){toast('Choose a recipe and a positive number of servings.');return false;}}data.weeklyPlan=data.weeklyPlan.filter(x=>!(x.date===date&&x.slot===slot));if(o.recipe!=='— None —'){const r=data.recipes.find(x=>x.name===o.recipe);data.weeklyPlan.push({id:existing?.id||id(),date,slot,recipeId:r.id,servings:o.servings});}toast('Weekly plan updated.');});
}
function plannerView(){const start=currentPlanWeek(),end=shiftDate(start,6),entries=weeklyRecipes(start),count=entries.length;const shoppingActive=storedPlanWeek()===start&&Boolean(data.weeklyShopWeek);
 const days=Array.from({length:7},(_,i)=>shiftDate(start,i));
 return headline('WEEKLY PLANNER','Weekly meals','Plan breakfast, lunch, dinner or snacks. Choose serving counts for accurate shopping quantities.',btn('See recipes','nav-meals','secondary'))+
 `<div class="toolbar"><button type="button" class="btn light" data-action="week-prev">← Previous week</button><input class="field week-picker" type="date" data-filter="planWeek" aria-label="Choose week" value="${esc(start)}"><button type="button" class="btn light" data-action="week-next">Next week →</button>${btn(shoppingActive?'✓ This week feeds Shopping':'Add this week to Shopping','week-use-shopping','secondary')}</div><p class="tiny">${prettyDate(start)} – ${prettyDate(end)} · ${count} planned meals. When you activate a week for Shopping, its ingredients are combined with separately selected recipes.</p>`+
 `<div class="week-grid">${days.map(day=>`<section class="card week-day"><div class="flex-between"><h2>${new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short'})}</h2><span class="tiny">${prettyDate(day)}</span></div>${MEAL_SLOTS.map(slot=>{const row=entries.find(x=>x.date===day&&x.slot===slot),recipe=data.recipes.find(x=>x.id===row?.recipeId);return `<button class="week-slot" type="button" data-action="plan-slot" data-id="${esc(day+'::'+slot)}"><small>${esc(slot)}</small><strong>${esc(recipe?.name||'+ Choose recipe')}</strong>${recipe?`<span>${fmtNumber(row.servings,1)} serving(s) · ${recipeMacros(recipe).complete?fmtNumber(recipeMacros(recipe).calories/servingCount(recipe)*n(row.servings))+' kcal':'Macros incomplete'}</span>`:''}</button>`;}).join('')}</section>`).join('')}</div>`;
}
function chartBars(name,series,unit,maxHint=0){const max=Math.max(maxHint,...series.map(x=>n(x.value)),1);return `<section class="card trend-panel"><h3>${esc(name)}</h3><div class="trend-bars">${series.map(x=>`<div class="trend-col"><span class="trend-value">${fmtNumber(x.value,0)}${unit==='CHF'?' CHF':unit?' '+esc(unit):''}</span><div class="trend-bar-outer"><div class="trend-bar-inner" style="height:${Math.max(0,Math.min(100,n(x.value)/max*100))}%"></div></div><span class="trend-date">${esc(x.label)}</span></div>`).join('')}</div></section>`;}
function trendSummary(){const period=Number(filter.trends)||7;const days=Array.from({length:period},(_,i)=>shiftDate(today(),i-period+1));const relevant=new Set(days);const arr=days.map(date=>({date,label:period===7?new Date(date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short'}):date.slice(8),calories:sumMacros(data.foodLogs.filter(x=>x.date===date).flatMap(x=>x.entries||[])).calories,water:n(data.water[date]),tasks:data.taskHistory.filter(h=>h.date===date).length,spending:data.spendingLog.filter(x=>x.date===date).reduce((sum,x)=>sum+n(x.amount),0)}));const sums={calories:arr.reduce((s,v)=>s+v.calories,0),water:arr.reduce((s,v)=>s+v.water,0),tasks:arr.reduce((s,v)=>s+v.tasks,0),spending:arr.reduce((s,v)=>s+v.spending,0)};
 return `<section class="trends-wrap"><div class="flex-between trends-heading"><div><h2>Daily trends</h2><p class="tiny">Only recorded entries are counted; missing days show zero. Task completions are tracked from this update forward, and spending appears when you record an expense.</p></div><div class="sort-buttons"><button type="button" class="sort-button active" data-action="toggle-trends">${filter.showTrends?'Hide charts':'Show charts'}</button><button class="sort-button ${period===7?'active':''}" data-action="trends-7">7 days</button><button class="sort-button ${period===30?'active':''}" data-action="trends-30">30 days</button></div></div><div class="trends-content" ${filter.showTrends?'':'hidden'}><div class="grid four stats"><div class="card stat"><div class="label">Avg calories/day</div><div class="number">${fmtNumber(sums.calories/period)}</div></div><div class="card stat"><div class="label">Avg water/day</div><div class="number">${fmtNumber(sums.water/period)} <small>ml</small></div></div><div class="card stat"><div class="label">Tasks completed</div><div class="number">${sums.tasks}</div></div><div class="card stat"><div class="label">Spending recorded</div><div class="number money-number">${fmtMoney(sums.spending)}</div></div></div><div class="grid two">${chartBars('Calories',arr.map(x=>({label:x.label,value:x.calories})),'kcal')}${chartBars('Water',arr.map(x=>({label:x.label,value:x.water})),'ml')}${chartBars('Tasks completed',arr.map(x=>({label:x.label,value:x.tasks})),'')}${chartBars('Spending',arr.map(x=>({label:x.label,value:x.spending})),'CHF')}</div></div></section>`;
}
function spendingForm(){modal('Record spending',[inputField('name','Description','','text',{required:true,wide:true}),inputField('date','Date',today(),'date'),inputField('amount','Amount spent',0,'number',{step:'any'}),inputField('balanceAdjustment','Reduce current balance?','No — already reflected','select',{choices:['No — already reflected','Yes — deduct now']})],o=>{if(!o.name.trim()||!safeDate(o.date)||o.amount<=0){toast('Enter a name, date and positive amount.');return false;}data.spendingLog.push({id:id(),name:o.name.trim(),date:o.date,amount:o.amount});if(o.balanceAdjustment==='Yes — deduct now')data.budget.balance-=o.amount;toast('Expense recorded.');});}
function searchView(){const q=filter.searchTerm.toLocaleLowerCase().trim();const groups=[['Tasks','todo',data.todo,x=>x.text+' '+(x.notes||''),x=>x.text],['Recipes','meals',data.recipes,x=>x.name+' '+(x.ingredients||[]).map(i=>i.name).join(' '),x=>x.name],['Nutrition','nutrition',data.nutrients,x=>x.name+' '+(x.barcode||'')+' '+(x.category||''),x=>x.name],['Notes (titles only)','notes',data.notes,x=>x.title,x=>(x.secure?'🔒 ':'')+x.title],['Events','events',data.events,x=>x.name+' '+(x.location||''),x=>x.name],['Pantry','pantry',data.pantry,x=>x.name,x=>x.name],['Shopping','shopping',[...data.shoppingFoods,...data.extras],x=>x.name+' '+(x.category||''),x=>x.name]];return headline('FIND ANYTHING','Search Everything','Find tasks, recipes, Nutrition products, notes and more. Protected note contents are never searched.')+`<div class="toolbar"><input autofocus class="search" data-filter="searchTerm" value="${esc(filter.searchTerm)}" placeholder="Search Everything…" aria-label="Search Everything"></div>`+(!q?'<div class="notice blue">Type a word or barcode to search across your local data. Only unlocked note titles are indexed; protected contents stay private.</div>':groups.map(([title,dest,items,match,label])=>{const found=items.filter(x=>match(x).toLocaleLowerCase().includes(q)).slice(0,30);return found.length?`<section class="card search-group"><div class="flex-between"><h2>${esc(title)}</h2><span class="tag">${found.length}${items.filter(x=>match(x).toLocaleLowerCase().includes(q)).length>30?'+':''}</span></div>${found.map(x=>`<button class="search-result" type="button" data-action="search-open" data-id="${esc(dest+'::'+x.id)}">${esc(label(x))}<span>›</span></button>`).join('')}</section>`:'';}).join('')||empty('⌕','No matches','Try another name or barcode.'));
}

function shopList(){
 const m=new Map(),missingNutrition=new Set();
 const collect=(recipe,ratio)=>{for(const ing of recipe.ingredients||[]){const name=String(ing.name||'').trim();if(!name)continue;if(!nutrientFor(name)){missingNutrition.add(name);continue;}const unit=ing.unit||'legacy',key=name.toLocaleLowerCase()+'|'+unit;if(!m.has(key))m.set(key,{key,name,unit,amount:0,count:0});const v=m.get(key);v.amount+=Math.max(0,n(ing.amount))*ratio;v.count++;}};
 for(const name of data.selectedMeals){const r=data.recipes.find(x=>x.name===name);if(r)collect(r,1);}
 if(data.weeklyShopWeek)for(const entry of weeklyRecipes(storedPlanWeek())){const r=data.recipes.find(x=>x.id===entry.recipeId);if(r)collect(r,Math.max(0,n(entry.servings))/servingCount(r));}
 const all=[...m.values()].sort((a,b)=>a.name.localeCompare(b.name));
 const needed=all.map(v=>({...v,atHome:inventoryAmount(v.name,v.unit),amount:Math.max(0,v.amount-inventoryAmount(v.name,v.unit))})).filter(v=>v.amount>0);
 const covered=all.filter(v=>v.amount<=inventoryAmount(v.name,v.unit)).map(v=>({...v,atHome:inventoryAmount(v.name,v.unit)}));
 const foods=data.shoppingFoods.map(x=>({...x,atHome:inventoryAmount(x.name,x.unit||'pcs'),remaining:Math.max(0,n(x.amount)-inventoryAmount(x.name,x.unit||'pcs'))}));
 return {needed,covered,missingNutrition:[...missingNutrition].sort(),foods,extras:data.extras.filter(x=>x.selected).sort((a,b)=>a.name.localeCompare(b.name))};
}

function extraForm(item){modal(item?'Edit other item':'New other shopping item',[inputField('name','Item name',item?.name||'','text',{wide:true,required:true}),inputField('category','Category',item?.category||'other','text')],o=>{if(!o.name.trim())return false;if(item)Object.assign(item,o);else data.extras.push({id:id(),...o,selected:true});});}
function shoppingFoodModal(item=null){
 const nutritionOptions=data.nutrients.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''))).map(v=>`<option value="${esc(v.name)}"></option>`).join('');
 const foodField=inputField('name','Product from Nutrition',item?.name||'','text',{required:true,wide:true}).replace('<input class="field"','<input class="field" list="quick-shopping-nutrition" autocomplete="off"');
 modal(item?'Edit shopping food':'Add food to Shopping',[
  foodField,
  `<datalist id="quick-shopping-nutrition">${nutritionOptions}</datalist>`,
  inputField('amount','Quantity',item?.amount??1,'number',{step:'any'}),
  inputField('unit','Unit',item?.unit||'pcs','select',{choices:['pcs','g','ml']})
 ],o=>{
  const ref=nutrientFor(String(o.name||'').trim());
  if(!ref){toast('Select an existing Nutrition product first.');return false;}
  if(!Number.isFinite(Number(o.amount))||Number(o.amount)<=0){toast('Enter a positive quantity.');return false;}
  if(!['pcs','g','ml'].includes(o.unit)){toast('Choose pieces, grams or millilitres.');return false;}
  if(item)Object.assign(item,{nutritionId:ref.id||'',name:ref.name,amount:Number(o.amount),unit:o.unit});
  else data.shoppingFoods.push({id:id(),nutritionId:ref.id||'',name:ref.name,amount:Number(o.amount),unit:o.unit});
  toast(item?'Shopping food updated.':'Food added from Nutrition.');
 });
}
function shoppingView(){
 const {needed,covered,missingNutrition,foods,extras}=shopList();
 const cats=[...new Set([...data.extras.map(x=>x.category||'other'),'other'])].sort((a,b)=>a.localeCompare(b));
 const byCat=Object.fromEntries(cats.map(c=>[c,data.extras.filter(x=>(x.category||'other')===c).sort((a,b)=>Number(a.selected&&checkedShop.has('extra:'+a.id))-Number(b.selected&&checkedShop.has('extra:'+b.id))||a.name.localeCompare(b.name))]));
 const rows=[
  ...needed.map(v=>{const ref=nutrientFor(v.name);return {...v,category:ref?.category||'Uncategorized ingredients',key:'ing:'+v.key,origin:'recipe'};}),
  ...foods.filter(v=>v.remaining>0).map(v=>{const ref=data.nutrients.find(x=>x.id===v.nutritionId)||nutrientFor(v.name);return {...v,name:ref?.name||v.name,category:ref?.category||'Missing Nutrition reference',key:'food:'+v.id,origin:'nutrition',missingReference:!ref,amount:v.remaining};}),
  ...extras.map(x=>({...x,key:'extra:'+x.id,origin:'extra'}))
 ];
 const pending=rows.filter(x=>!checkedShop.has(x.key)),bought=rows.filter(x=>checkedShop.has(x.key));
 const grouped=(items)=>{
  const groups=items.reduce((obj,x)=>{const key=x.category||'Other';(obj[key]??=[]).push(x);return obj;},{});
  return Object.keys(groups).sort((a,b)=>a.localeCompare(b)).map(cat=>`<div class="shopping-group"><h3>${esc(cat)} <small>${groups[cat].length} item(s)</small></h3>${groups[cat].slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>{
   const editControls=x.origin==='nutrition'?`${btn('Edit','edit-shopping-food','small light',x.id)}${btn('Delete','remove-shopping-food','small danger',x.id)}`:x.origin==='extra'?`${btn('Edit','edit-extra','small light',x.id)}${btn('Delete','delete-extra','small danger',x.id)}`:'';
   const quantity=x.origin==='recipe'?`${fmtNumber(x.amount,2)} ${x.unit==='legacy'?'(unit unspecified)':esc(x.unit)}`:x.origin==='nutrition'?`${fmtNumber(x.amount,2)} ${esc(x.unit||'pcs')}`:'';
   return `<div class="shop-line shop-item-row shop-row-reordered"><div class="row-actions shop-leading-actions">${editControls}</div><div class="shop-row-body"><span class="shop-item-name ${checkedShop.has(x.key)?'checked-text':''}">${esc(x.name)}${x.missingReference?' ⚠ Nutrition reference missing':''}</span>${quantity?`<small class="shop-row-quantity">${quantity}</small>`:''}${x.origin==='recipe'?'<small class="shop-recipe-hint">From selected recipes · change in Meals</small>':''}</div><label class="shop-check-right" title="${checkedShop.has(x.key)?'Buy again':'Mark as bought'}"><input class="plain-check" type="checkbox" data-shop-check="${esc(x.key)}" aria-label="${checkedShop.has(x.key)?'Buy again':'Mark bought'}: ${esc(x.name)}" ${checkedShop.has(x.key)?'checked':''}></label></div>`;
  }).join('')}</div>`).join('');
 };
 const nutritionOptions=data.nutrients.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''))).map(v=>`<option value="${esc(v.name)}"></option>`).join('');
 return headline('LISTS','Shopping','Choose foods from Nutrition. Unchecked items are first; purchased items stay available below.',`${btn('+ Other item','new-extra')}${btn('Choose meals','nav-meals','secondary')}`)+`
 <div class="shopping-vertical-layout">
  <section class="card shopping-food-first" id="food-from-nutrition"><div class="flex-between"><h2>Food from Nutrition</h2><span class="tag accent">Add food</span></div><p class="tiny">Choose an existing Nutrition ingredient or product before shopping. Can't find it? Add it in Nutrition first.</p>
   <form class="shop-food-form" id="shop-food-form"><label class="input-label">Food product<input class="field" id="shopping-food-name" list="shopping-nutrition-names" placeholder="Search saved Nutrition…" required autocomplete="off"></label><datalist id="shopping-nutrition-names">${nutritionOptions}</datalist><div class="shop-food-amount"><label class="input-label">Quantity<input class="field" id="shopping-food-amount" type="number" min="0.01" step="any" value="1" required></label><label class="input-label">Unit<select class="field" id="shopping-food-unit"><option value="pcs">pieces</option><option value="g">grams</option><option value="ml">millilitres</option></select></label></div><button class="btn" type="submit">+ Add food to shopping</button></form><a class="tiny" href="#nutrition">Add a missing product in Nutrition →</a>
  </section>
  <section class="card shopping-main-list"><p class="tiny">Pantry stock is deducted from matching quantity and unit. ${data.weeklyShopWeek?'Weekly plan included: '+prettyDate(storedPlanWeek()):'Activate a weekly plan from Weekly meals to include it.'} ${covered.length?'· '+covered.length+' recipe ingredients already covered by pantry.':''} <a href="#pantry">Edit Pantry →</a> ${data.weeklyShopWeek?btn('Remove planned week','clear-plan-shopping','small light'): ''}</p><div class="flex-between"><h2>Shopping checklist</h2><span class="tag accent">${pending.length} left / ${rows.length} items</span></div><p class="tiny">Use the checkboxes on the right. Purchased items move below and can be unchecked for next time.</p>
   ${pending.length?grouped(pending):empty('✓','All done!','There are no unchecked shopping items.')}
   ${missingNutrition.length?`<div class="notice" role="status">${missingNutrition.length} selected-recipe ingredient(s) aren't in Nutrition yet: <b>${missingNutrition.map(x=>esc(x)).join(', ')}</b>. Add them under Nutrition to include them in the checklist.</div>`:''}
   ${bought.length?`<div class="bought-section"><h3>✓ Already bought (${bought.length})</h3><p class="tiny">Uncheck on the right to move an item to the top again.</p>${grouped(bought)}</div>`:''}
   <div class="actions" style="margin-top:18px">${btn('Uncheck everything','clear-shop-checks','small light')}${btn('Export list','export-shopping','small secondary')}</div>
  </section>
  <section class="card shopping-other-list"><div class="flex-between"><h2>Other shopping items</h2><span class="tag">${extras.length} selected</span></div><p class="tiny">Reusable free-text items by category. Choose which items appear on your checklist using the checkbox on the right.</p>
   ${cats.map(cat=>`<div class="shopping-category"><h3>${esc(cat)}</h3>${byCat[cat].map(x=>`<div class="extra-choice extra-choice-reordered"><div class="row-actions">${btn('Edit','edit-extra','small light',x.id)}${btn('Delete','delete-extra','small danger',x.id)}</div><span class="extra-choice-name">${esc(x.name)}</span><label class="extra-check-right" title="${x.selected?'Remove from checklist':'Include on checklist'}"><input type="checkbox" class="plain-check" data-extra-toggle="${esc(x.id)}" aria-label="Include ${esc(x.name)} in shopping" ${x.selected?'checked':''}></label></div>`).join('')}<div class="add-extra-row"><input class="field" data-category-input="${esc(cat)}" placeholder="Add new ${esc(cat)} item" aria-label="New ${esc(cat)} shopping item"><button type="button" class="btn small secondary" data-action="quick-extra" data-id="${esc(cat)}">Add</button></div></div>`).join('')}
  </section>
  <section class="selected-shopping-meals"><div class="section-head"><h2>Selected recipes</h2><span class="tiny">${data.selectedMeals.length} recipes</span></div><div class="pill-list">${data.selectedMeals.map(name=>`<span class="tag accent">${esc(name)}</span>`).join('')||'<span class="muted">No recipes selected.</span>'}</div></section>
 </div>`;
}

// Optional note encryption: PBKDF2-SHA256 (310,000 iterations) + AES-256-GCM.
// Titles, type and colour are deliberately public; text and checklist entries are encrypted.
const NOTE_CRYPTO_ITERATIONS=310000;
const byteToBase64=(bytes)=>{let str='';for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(str);};
const base64ToByte=(value)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
function secureNotesAvailable(){return Boolean(window.isSecureContext&&window.crypto?.subtle&&window.crypto?.getRandomValues);}
function noteRandom(length){const bytes=new Uint8Array(length);crypto.getRandomValues(bytes);return bytes;}
async function noteKey(password,salt,iterations=NOTE_CRYPTO_ITERATIONS){
 const keyMaterial=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},keyMaterial,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function encryptNoteContent(plain,key,existingSecure=null){
 const salt=existingSecure?existingSecure.salt:byteToBase64(noteRandom(16));
 const iv=noteRandom(12);
 const bytes=new TextEncoder().encode(JSON.stringify({content:String(plain.content||''),items:plain.items||[]}));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('Everything note v1')},key,bytes);
 return {version:1,method:'AES-256-GCM',kdf:'PBKDF2-SHA256',iterations:existingSecure?.iterations||NOTE_CRYPTO_ITERATIONS,salt,iv:byteToBase64(iv),ciphertext:byteToBase64(new Uint8Array(ciphertext))};
}
async function protectNoteContent(plain,password){
 const salt=byteToBase64(noteRandom(16));
 const key=await noteKey(password,base64ToByte(salt));
 const secure=await encryptNoteContent(plain,key,{salt,iterations:NOTE_CRYPTO_ITERATIONS});
 return {secure,key};
}
async function decryptNoteContent(note,password){
 if(!secureNotesAvailable())throw new Error('Secure notes need HTTPS (your GitHub Pages website) and a browser with Web Crypto.');
 const sec=note.secure;
 if(!sec||sec.version!==1||sec.method!=='AES-256-GCM'||sec.kdf!=='PBKDF2-SHA256'||!Number.isInteger(sec.iterations)||sec.iterations<100000||sec.iterations>2000000)throw new Error('Unsupported encrypted note format.');
 if(base64ToByte(sec.salt).length!==16||base64ToByte(sec.iv).length!==12)throw new Error('Invalid encrypted note data.');
 const key=await noteKey(password,base64ToByte(sec.salt),sec.iterations);
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:base64ToByte(sec.iv),additionalData:new TextEncoder().encode('Everything note v1')},key,base64ToByte(sec.ciphertext));
 const plain=JSON.parse(new TextDecoder().decode(bytes));
 if(!plain||typeof plain.content!=='string'||!Array.isArray(plain.items))throw new Error('Invalid note contents.');
 return {content:plain.content,items:plain.items,key};
}
function openSecureNote(note,onSuccess){
 if(!secureNotesAvailable()){toast('Protected notes need HTTPS and a compatible browser.');return;}
 DIALOG_CONTENT.innerHTML=`<h2>Unlock note</h2><p class="tiny">${esc(note.title)} · Enter this note's password. Its title and colour are not encrypted.</p><label class="input-label wide">Note password<input type="password" class="field" id="note-unlock-password" required autocomplete="off" autofocus></label><p class="secure-note-error" role="alert" id="note-unlock-error"></p><div class="dialog-actions"><button type="button" class="btn light" id="modal-cancel">Cancel</button><button class="btn" type="submit" id="note-unlock-submit">Unlock</button></div>`;
 const form=EDIT_FORM;
 document.getElementById('modal-cancel').onclick=()=>DIALOG.close();
 form.onsubmit=async event=>{event.preventDefault();const button=document.getElementById('note-unlock-submit');button.disabled=true;document.getElementById('note-unlock-error').textContent='';try{
  const password=document.getElementById('note-unlock-password').value;
  const decrypted=await decryptNoteContent(note,password);
  unlockedNote={id:note.id,content:decrypted.content,items:decrypted.items,key:decrypted.key};
  activeNoteId=note.id;
  document.getElementById('note-unlock-password').value='';
  DIALOG.close();DIALOG_CONTENT.replaceChildren();render();
  if(onSuccess)onSuccess();
 }catch(err){document.getElementById('note-unlock-error').textContent='Could not unlock. Check the password (or the backup file).';button.disabled=false;}};
 DIALOG.showModal();document.getElementById('note-unlock-password').focus();
}
function noteForm(note){
 if(note?.secure&&unlockedNote?.id!==note.id){openSecureNote(note,()=>noteForm(note));return;}
 const existing=note||{title:'',type:'text',color:'none',content:'',items:[]};
 const plain=note?.secure?unlockedNote:existing;
 const prevItems=plain.items||[];
 DIALOG_CONTENT.innerHTML=`<h2>${note?'Edit note':'Create note or checklist'}</h2><div class="form-grid">
 ${inputField('title','Title',existing.title,'text',{required:true,wide:true})}
 ${inputField('type','Note type',existing.type,'select',{choices:['text','checklist']})}
 ${inputField('color','Colour label',NOTE_COLORS[existing.color]?existing.color:'none','select',{choices:Object.keys(NOTE_COLORS)})}
 ${inputField('content','General text',plain.content||'','textarea',{wide:true,help:'The text appears only when you open the note.'})}
 ${inputField('lines','Checklist items (one per line)',prevItems.map(x=>x.text).join('\n'),'textarea',{wide:true,help:'Items are displayed after opening the note.'})}
 <label class="input-label wide note-security-choice"><span><input id="note-protection" type="checkbox" ${existing.secure?'checked':''}> Password-protect this note</span><span class="form-help">Encrypts the text and checklist, including in JSON backups. Title and colour remain visible.</span></label>
 <div id="note-password-fields" class="note-password-fields wide" hidden>
  <label class="input-label">${existing.secure?'New password (optional)':'Password'}<input id="note-new-password" class="field" type="password" minlength="10" autocomplete="new-password" placeholder="At least 10 characters"></label>
  <label class="input-label">Confirm password<input id="note-confirm-password" class="field" type="password" autocomplete="new-password"></label>
  <span class="form-help">${existing.secure?'Leave both fields empty to keep your existing password.':'There is no password recovery. Store your password somewhere safe.'}</span>
 </div></div><p id="note-save-error" role="alert" class="secure-note-error"></p><div class="dialog-actions"><button type="button" class="btn light" id="modal-cancel">Cancel</button><button type="submit" class="btn" id="note-save-submit">Save note</button></div>`;
 const typeInput=DIALOG_CONTENT.querySelector('[data-field="type"]');
 const txt=DIALOG_CONTENT.querySelector('[data-field="content"]').closest('label');
 const checklist=DIALOG_CONTENT.querySelector('[data-field="lines"]').closest('label');
 const protection=document.getElementById('note-protection');
 const passwordFields=document.getElementById('note-password-fields');
 function sync(){txt.hidden=typeInput.value==='checklist';checklist.hidden=typeInput.value!=='checklist';passwordFields.hidden=!protection.checked;}
 typeInput.addEventListener('change',sync);protection.addEventListener('change',sync);sync();
 document.getElementById('modal-cancel').onclick=()=>DIALOG.close();
 EDIT_FORM.onsubmit=async event=>{
  event.preventDefault();const error=document.getElementById('note-save-error');error.textContent='';
  const submit=document.getElementById('note-save-submit');submit.disabled=true;
  try{
   const get=k=>DIALOG_CONTENT.querySelector(`[data-field="${k}"]`).value;
   const title=get('title').trim();if(!title)throw new Error('Enter a note title.');
   const type=get('type')==='checklist'?'checklist':'text';const color=NOTE_COLORS[get('color')]?get('color'):'none';
   const claimed=new Set();
   const items=get('lines').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(text=>{const oldIndex=prevItems.findIndex((it,i)=>!claimed.has(i)&&it.text===text);if(oldIndex>=0){claimed.add(oldIndex);return {...prevItems[oldIndex]};}return {id:id(),text,checked:false};});
   const contents={content:get('content'),items};
   const record={id:note?.id||id(),title,type,color,updatedAt:new Date().toISOString()};
   if(protection.checked){
    if(!secureNotesAvailable())throw new Error('Protected notes require HTTPS and a browser that supports encryption.');
    const pass=document.getElementById('note-new-password').value;
    const confirmPassword=document.getElementById('note-confirm-password').value;
    if(pass||confirmPassword||!existing.secure){
      if(pass.length<10)throw new Error('Use a password with at least 10 characters.');
      if(pass!==confirmPassword)throw new Error('Passwords do not match.');
      const result=await protectNoteContent(contents,pass);record.secure=result.secure;
    }else{
      if(unlockedNote?.id!==note.id||!unlockedNote.key)throw new Error('Unlock this note before editing.');
      record.secure=await encryptNoteContent(contents,unlockedNote.key,existing.secure);
    }
   }else{
    if(existing.secure&&!confirm('Remove password protection? This note will be stored in plain text and will be readable in future backups.')){submit.disabled=false;return;}
    record.content=contents.content;record.items=contents.items;
   }
   const index=note?data.notes.findIndex(x=>x.id===note.id):-1;
   const original=index>=0?data.notes[index]:null;
   if(index>=0)data.notes[index]=record;else data.notes.push(record);
   if(!save()){if(index>=0)data.notes[index]=original;else data.notes.pop();throw new Error('Could not save the note. Your previous data was kept.');}
   unlockedNote=null;activeNoteId=protection.checked?'':record.id;
   DIALOG.close();DIALOG_CONTENT.replaceChildren();
   if(route!=='notes')navigate('notes');else render();
   toast(protection.checked?'Encrypted note saved.':'Note saved.');
  }catch(err){error.textContent=err.message||'Note could not be saved.';submit.disabled=false;}
 };
 DIALOG.showModal();DIALOG_CONTENT.querySelector('[data-field="title"]').focus();
}
function notesView(){
 const q=filter.notes.toLocaleLowerCase();
 const selected=data.notes.find(x=>x.id===activeNoteId);
 if(selected){
  if(selected.secure&&unlockedNote?.id!==selected.id){lockOpenNote();return notesView();}
  const color=NOTE_COLORS[selected.color]||NOTE_COLORS.none;
  const content=selected.secure?unlockedNote:selected;
  const items=(content.items||[]).slice().sort((a,b)=>Number(Boolean(a.checked))-Number(Boolean(b.checked)));
  const body=selected.type==='checklist'?`<div class="note-checklist">${items.length?items.map(it=>`<label class="note-check"><input type="checkbox" data-note-check="${esc(selected.id+'::'+it.id)}" ${it.checked?'checked':''}><span class="${it.checked?'checked-text':''}">${esc(it.text)}</span></label>`).join(''):'<p class="tiny">No checklist items yet. Select Edit to add some.</p>'}</div><div class="note-checklist-tools"><p class="tiny">${items.filter(x=>x.checked).length} of ${items.length} completed</p><button type="button" class="btn small secondary" data-action="uncheck-all-note" data-id="${esc(selected.id)}" ${items.some(it=>it.checked)?'':'disabled'}>↺ Uncheck all</button></div>`:`<div class="note-body">${esc(content.content||'No text yet.')}</div>`;
  return `<div class="note-detail-toolbar">${btn('← All notes','back-notes','light')}${selected.secure?btn('🔒 Lock','lock-note','light'):''}</div><article class="card note-card note-detail" style="--note-accent:${color}"><div class="note-head"><div><span class="note-type">${esc(selected.type==='checklist'?'Checklist':'Text note')}${selected.secure?' · Protected':''}</span><h2>${esc(selected.title)}</h2></div><span class="note-color-dot" title="${esc(selected.color||'none')}"></span></div>${body}<div class="note-actions">${btn('Edit','edit-note','small secondary',selected.id)}${btn('Delete','delete-note','small light',selected.id)}</div></article>`;
 }
 const notes=data.notes.filter(note=>[note.title,...(note.secure?[]:[note.content,...(note.items||[]).map(x=>x.text)])].join(' ').toLocaleLowerCase().includes(q)).slice().reverse();
 notes.sort((a,b)=>filter.noteSort==='colour'?colorIndex(a.color)-colorIndex(b.color):0);
 const noteHtml=note=>{const color=NOTE_COLORS[note.color]||NOTE_COLORS.none;return `<article class="card note-card note-compact" style="--note-accent:${color}"><button type="button" class="note-open" data-action="open-note" data-id="${esc(note.id)}" aria-label="Open ${esc(note.title)}${note.secure?' (password required)':''}"><span class="note-compact-title">${esc(note.title)}</span><span class="note-compact-trailing"><span class="note-color-dot" title="${esc(note.color||'none')}"></span>${note.secure?'<span class="note-compact-lock" aria-label="Password protected">🔒</span>':''}<span aria-hidden="true" class="note-chevron">›</span></span></button></article>`;};
 return headline('MY SPACE','Notes','Tap a title to open a note. Optional passwords protect the contents.',btn('+ New note','new-note'))+`<div class="toolbar"><input class="search" data-filter="notes" value="${esc(filter.notes)}" placeholder="Search note titles…">${sortButtons('notes',filter.noteSort,'Recent')}</div>${notes.length?`<div class="notes-grid">${notes.map(noteHtml).join('')}</div>`:empty('▤','No notes found','Create a note or checklist. You can set a colour and an optional password.',btn('+ New note','new-note'))}`;
}
// Reset a checklist without deleting entries. Encrypted notes are saved as encrypted
// ciphertext again (with a new IV); decrypted items never enter local storage.
let noteResetInProgress=false;
async function uncheckAllNote(noteId){
 if(noteResetInProgress)return;
 const note=data.notes.find(x=>x.id===noteId);
 if(!note||note.type!=='checklist'||activeNoteId!==noteId)return;
 const plain=note.secure?(unlockedNote?.id===noteId?unlockedNote:null):note;
 if(!plain||!Array.isArray(plain.items)){toast('Unlock the checklist first.');return;}
 const checked=plain.items.filter(x=>x.checked);
 if(!checked.length)return;
 const oldUpdatedAt=note.updatedAt;
 const oldSecure=note.secure;
 noteResetInProgress=true;
 const resetButton=APP.querySelector('[data-action="uncheck-all-note"]');
 if(resetButton)resetButton.disabled=true;
 APP.querySelectorAll('[data-note-check]').forEach(node=>node.disabled=true);
 try{
  for(const item of checked)item.checked=false;
  note.updatedAt=new Date().toISOString();
  if(note.secure){
   if(!unlockedNote?.key)throw new Error('The checklist is locked.');
   note.secure=await encryptNoteContent({content:plain.content,items:plain.items},unlockedNote.key,oldSecure);
  }
  if(!save())throw new Error('Could not store the changes.');
  render();toast('All checklist items are unchecked.');
 }catch(error){
  for(const item of checked)item.checked=true;
  note.updatedAt=oldUpdatedAt;
  if(oldSecure)note.secure=oldSecure;
  render();toast('Could not reset the checklist. Your previous checks were kept.');
 }finally{noteResetInProgress=false;}
}
function nutrientForm(item){modal(item?'Edit nutrition reference':'New nutrition ingredient',[inputField('name','Ingredient name',item?.name||'','text',{required:true,wide:true}),inputField('category','Supermarket category (for shopping list)',item?.category||'Uncategorized ingredients','text',{wide:true}),...['protein','calories','fat','carbs','fiber'].map(k=>inputField(k,k[0].toUpperCase()+k.slice(1)+' per 100 g/ml',item?.[k]??0,'number',{step:'any'}))],o=>{const name=o.name.trim();if(!name)return false;o.category=o.category.trim()||'Uncategorized ingredients';if(data.nutrients.some(x=>x!==item&&x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){toast('An ingredient with that name already exists. Edit the existing entry.');return false;}if(item)Object.assign(item,{...o,name});else data.nutrients.push({id:id(),...o,name});});}
function nutritionView(){const q=filter.nutrients.toLowerCase();const items=data.nutrients.filter(x=>x.name.toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name));return headline('REFERENCE','Nutrition','The ingredient database used to calculate recipe macros.',`${btn('▥ Scan barcode','open-barcode','secondary')}${btn('+ New ingredient','new-nutrient')}`)+`<div class="notice blue" style="margin-bottom:18px">Recipe entries must use a name from this reference list. Values are interpreted <b>per 100 g or 100 ml</b> to calculate recipes. Please confirm the units of imported Excel data, especially for items labeled by pieces or servings.</div><div class="toolbar"><input class="search" placeholder="Search ingredients…" data-filter="nutrients" value="${esc(filter.nutrients)}"></div>${items.length?`<div class="scroll-table"><table class="data-table"><thead><tr><th>Ingredient</th><th>Protein (g)</th><th>Calories</th><th>Fat (g)</th><th>Carbs (g)</th><th>Fiber (g)</th><th></th></tr></thead><tbody>${items.slice(0,150).map(x=>`<tr><td><b>${esc(x.name)}</b></td>${['protein','calories','fat','carbs','fiber'].map(k=>`<td>${fmtNumber(x[k],2)}</td>`).join('')}<td>${btn('Log','log-nutrient','small secondary',x.id)} ${btn('Edit','edit-nutrient','small light',x.id)}</td></tr>`).join('')}</tbody></table></div>${items.length>150?`<p class="tiny">Showing 150 of ${items.length}. Search to narrow results.</p>`:''}`:empty('♡','No ingredient references','Create a nutrient record before using it in a new recipe.')}`;}
// New food log items come from a Nutrition reference, a fully measured recipe, or explicitly entered manual macros.
// Recorded macros are snapshots, so editing a Nutrition reference later does not rewrite past diary entries.
function logEntryForm(day,item,prefill){
 const old=item||{};
 const inferredType=['ingredient','recipe','manual'].includes(old.entryType)?old.entryType:'manual';
 const kind=prefill?.kind||(item?inferredType:'ingredient');
 const referenceName=prefill?.kind==='ingredient'?(data.nutrients.find(v=>v.id===prefill.id)?.name||''):(inferredType==='ingredient'?(data.nutrients.find(v=>v.id===old.nutrientId)?.name||old.ingredient||''):'');
 const recipeId=prefill?.kind==='recipe'?prefill.id:old.recipeId||'';
 const sortedNutrients=data.nutrients.slice().sort((a,b)=>a.name.localeCompare(b.name));
 const sortedRecipes=data.recipes.slice().sort((a,b)=>a.name.localeCompare(b.name));
 const selectedRecipe=sortedRecipes.find(r=>r.id===recipeId);
 const modalChoice=(val,label)=>`<option value="${esc(val)}" ${kind===val?'selected':''}>${esc(label)}</option>`;
 DIALOG_CONTENT.innerHTML=`<h2>${item?'Edit food entry':'Add to Food Log'}</h2>
 <p class="tiny log-intro">Log a Nutrition ingredient, an entire recipe, or a separate manual macro entry. Values added to the diary count toward today's home-screen macros.</p>
 <div class="form-grid">
 ${inputField('date','Date',day?.date||today(),'date')}
 ${inputField('meal','Meal (optional)',old.meal||'','text')}
 <label class="input-label wide">Entry type<select class="field" id="log-entry-kind">${modalChoice('ingredient','Ingredient from Nutrition')}${modalChoice('recipe','Whole recipe')}${modalChoice('manual','Blank manual values')}</select></label>
 </div>
 <section class="log-mode-panel" data-log-panel="ingredient" ${kind!=='ingredient'?'hidden':''}>
 <p class="form-help">Select a name already saved under Nutrition. Ingredients not in Nutrition cannot be logged here.</p>
 <div class="form-grid"><label class="input-label wide">Nutrition ingredient<input class="field" id="log-nutrient-name" type="text" list="log-nutrients" autocomplete="off" placeholder="Search for a saved Nutrition ingredient" value="${esc(referenceName)}"></label>
 <datalist id="log-nutrients">${sortedNutrients.map(v=>`<option value="${esc(v.name)}"></option>`).join('')}</datalist>
 <label class="input-label">Amount<input class="field" id="log-nutrient-amount" type="number" min="0.01" step="any" value="${esc(inferredType==='ingredient'?old.amount||100:100)}"></label>
 <label class="input-label">Unit<select class="field" id="log-nutrient-unit"><option value="g" ${old.unit==='g'||old.unit!=='ml'?'selected':''}>grams (g)</option><option value="ml" ${old.unit==='ml'?'selected':''}>millilitres (ml)</option></select></label></div>
 <a href="#nutrition" class="log-reference-link" id="log-add-nutrition">+ Add a missing ingredient to Nutrition first →</a>
 </section>
 <section class="log-mode-panel" data-log-panel="recipe" ${kind!=='recipe'?'hidden':''}>
 <p class="form-help">Choose the number of servings you ate. Each recipe has an editable serving count in Meals.</p>
 <div class="form-grid"><label class="input-label wide">Search saved recipes<input class="field" id="log-recipe-search" type="search" autocomplete="off" placeholder="Type a recipe name, ingredient or category…" aria-controls="log-recipe-id"></label>
 <label class="input-label wide">Saved recipe<select class="field" id="log-recipe-id"><option value="">Choose a recipe…</option>${sortedRecipes.map(r=>`<option value="${esc(r.id)}" ${r.id===recipeId?'selected':''}>${esc(r.name)}</option>`).join('')}</select><span class="form-help" id="recipe-match-count" role="status">${sortedRecipes.length} recipes available. Search to narrow the list.</span></label>
 <label class="input-label wide">Servings eaten<input class="field" id="log-recipe-amount" type="number" min="0.01" step="any" value="${esc(inferredType==='recipe'?(old.unit==='recipe'?n(old.amount||1)*servingCount(selectedRecipe||{}):old.amount||1):1)}"></label></div>
 <p class="form-help">Only recipes with complete Nutrition references and measured g/ml ingredients can be logged. The saved macros are calculated per serving and multiplied by the portions chosen.</p>
 <a href="#meals" class="log-reference-link" id="log-edit-recipes">Review recipes and ingredients →</a>
 </section>
 <section class="log-mode-panel" data-log-panel="manual" ${kind!=='manual'?'hidden':''}>
 <p class="form-help">Use this separate option for estimates or adjustments when you want to type macro totals yourself. It does not create an ingredient in Nutrition.</p>
 <div class="form-grid">
 ${inputField('manualName','Description',inferredType==='manual'?old.ingredient||'':'','text',{wide:true})}
 ${inputField('manualAmount','Amount (optional)',inferredType==='manual'?old.amount??'':'','number',{step:'any'})}
 ${['calories','protein','carbs','fat','fiber'].map(k=>inputField('manual-'+k,k[0].toUpperCase()+k.slice(1)+(k==='calories'?' (kcal)':' (g)'),inferredType==='manual'?old[k]??0:0,'number',{step:'any'})).join('')}
 </div></section>
 <div id="log-macro-preview" class="log-macro-preview" role="status" aria-live="polite"></div>
 <div id="log-error" class="form-error" role="alert"></div>
 <div class="dialog-actions"><button class="btn light" type="button" id="modal-cancel">Cancel</button><button class="btn" type="submit">${item?'Save entry':'Add to Food Log'}</button></div>`;
 const el=id=>DIALOG_CONTENT.querySelector('#'+id);
 const field=name=>DIALOG_CONTENT.querySelector('[data-field=\"'+name+'\"]');
 const num=id=>Number((el(id)||field(id))?.value);
 const type=()=>el('log-entry-kind').value;
 const showError=message=>{el('log-error').textContent=message;return false;};
 const getSource=()=>{
  if(type()==='ingredient'){
   const ref=nutrientFor(el('log-nutrient-name').value.trim());
   const amount=num('log-nutrient-amount');
   if(!ref)return {error:'Choose an ingredient that exists in Nutrition. To add a new ingredient, open Nutrition first.'};
   if(!Number.isFinite(amount)||amount<=0)return {error:'Enter a positive gram or millilitre amount.'};
   const unit=el('log-nutrient-unit').value;
   if(!['g','ml'].includes(unit))return {error:'Choose grams or millilitres.'};
   const macros=Object.fromEntries(MACRO_KEYS.map(k=>[k,n(ref[k])*amount/100]));
   return {entryType:'ingredient',nutrientId:ref.id,ingredient:ref.name,amount,unit,...macros};
  }
  if(type()==='recipe'){
   const ref=data.recipes.find(r=>r.id===el('log-recipe-id').value);
   const amount=num('log-recipe-amount');
   if(!ref)return {error:'Choose a recipe from Meals.'};
   const totals=recipeMacros(ref);
   if(!totals.complete)return {error:`“${ref.name}” has ${totals.incomplete} ingredient(s) without valid Nutrition references or measured g/ml amounts. Complete the recipe in Meals first.`};
   if(!Number.isFinite(amount)||amount<=0)return {error:'Enter the number of servings you ate.'};
   return {entryType:'recipe',recipeId:ref.id,ingredient:ref.name,amount,unit:'serving',...Object.fromEntries(MACRO_KEYS.map(k=>[k,totals[k]*amount/servingCount(ref)]))};
  }
  const name=field('manualName').value.trim();
  if(!name)return {error:'Enter a description for this manual entry.'};
  const rawAmount=field('manualAmount').value;
  const amount=rawAmount===''?0:num('manualAmount');
  if(!Number.isFinite(amount))return {error:'Enter a valid amount.'};
  const macros={};
  for(const k of MACRO_KEYS){const val=num('manual-'+k);if(!Number.isFinite(val))return {error:`Enter a valid ${k} value.`};macros[k]=val;}
  return {entryType:'manual',ingredient:name,amount,unit:old.unit&&inferredType==='manual'?old.unit:'',...macros};
 };
 function preview(){const kind=type();DIALOG_CONTENT.querySelectorAll('[data-log-panel]').forEach(p=>{p.hidden=p.dataset.logPanel!==kind;});el('log-error').textContent='';const result=getSource();if(result.error){el('log-macro-preview').innerHTML=`<span class="tiny">${esc(result.error)}</span>`;return;}
 el('log-macro-preview').innerHTML=`<strong>Calculated entry macros</strong>${macroTiles(result)}<p class="tiny">These values will be saved as a snapshot in your Food Log.</p>`;
 }
 el('log-entry-kind').addEventListener('change',preview);
 // Filter the recipe dropdown in place: typing never closes the modal or discards chosen portions.
 const recipeSearch=el('log-recipe-search'),recipeSelect=el('log-recipe-id'),recipeMatchCount=el('recipe-match-count');
 function updateRecipeOptions(){
  const query=recipeSearch.value.trim().toLocaleLowerCase();
  const selected=recipeSelect.value;
  const matches=sortedRecipes.filter(r=>(r.name+' '+(r.category||'')+' '+(r.mealType||'')+' '+(r.ingredients||[]).map(i=>i.name||'').join(' ')).toLocaleLowerCase().includes(query));
  recipeSelect.innerHTML=`<option value="">${matches.length?'Choose a recipe…':'No matching recipes'}</option>`+matches.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
  recipeSelect.value=matches.some(r=>r.id===selected)?selected:'';
  recipeMatchCount.textContent=`${matches.length} matching recipe${matches.length===1?'':'s'}${!matches.length?' — try a different search':''}`;
  preview();
 }
 recipeSearch.addEventListener('input',updateRecipeOptions);
 DIALOG_CONTENT.querySelectorAll('input,select').forEach(node=>{if(node.id!=='log-entry-kind'&&node.id!=='log-recipe-search'){node.addEventListener('input',preview);node.addEventListener('change',preview);}});
 el('log-add-nutrition').onclick=()=>{DIALOG.close();location.hash='#nutrition';};
 el('log-edit-recipes').onclick=()=>{DIALOG.close();location.hash='#meals';};
 el('modal-cancel').onclick=()=>DIALOG.close();
 EDIT_FORM.onsubmit=e=>{
  e.preventDefault();const entry=getSource();if(entry.error)return showError(entry.error);
  const date=DIALOG_CONTENT.querySelector('[data-field="date"]')?.value||today();
  if(!safeDate(date))return showError('Choose a valid date.');
  entry.meal=DIALOG_CONTENT.querySelector('[data-field="meal"]').value.trim();
  let target=day;
  if(!target||target.date!==date){target=data.foodLogs.find(v=>v.date===date);if(!target){target={id:id(),date,sheet:'New entries',workout:'',originalTotals:null,entries:[]};data.foodLogs.push(target);}}
  if(!Array.isArray(target.entries))target.entries=[];
  const newEntry={id:item?.id||id(),...entry};
  if(item){const oldIndex=day.entries.findIndex(v=>v.id===item.id);if(day===target){if(oldIndex>=0)day.entries[oldIndex]=newEntry;else target.entries.push(newEntry);}else{if(oldIndex>=0)day.entries.splice(oldIndex,1);target.entries.push(newEntry);}}
  else target.entries.push(newEntry);
  save();DIALOG.close();render();toast(entry.entryType==='ingredient'?'Nutrition ingredient added to Food Log.':entry.entryType==='recipe'?'Whole recipe added to Food Log.':'Manual macros added to Food Log.');
 };
 DIALOG.showModal();preview();
 if(prefill?.kind==='ingredient')el('log-nutrient-amount').focus();else if(prefill?.kind==='recipe')el('log-recipe-amount').focus();else el('log-entry-kind').focus();
}
function favSignature(entry){const type=entry.entryType||'manual';return [type,entry.nutrientId||entry.recipeId||String(entry.ingredient||'').toLowerCase(),n(entry.amount),entry.unit||''].join('|');}
function recentFoods(){const seen=new Set(),recent=[];for(const day of data.foodLogs.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))){for(const entry of (day.entries||[]).slice().reverse()){const sig=favSignature(entry);if(!seen.has(sig)&&entry.ingredient){seen.add(sig);recent.push({entry,day});if(recent.length>=6)return recent;}}}return recent;}
function findFavorite(entry){return data.foodFavorites.find(x=>favSignature(x)===favSignature(entry));}
function logFromSaved(source){let result;
 if(source.entryType==='ingredient'){
  const ref=data.nutrients.find(x=>x.id===source.nutrientId)||nutrientFor(source.ingredient);if(!ref){toast('Ingredient no longer exists in Nutrition. Please add it there first.');return;}
  const amount=n(source.amount);if(!(amount>0)){toast('Saved ingredient amount is invalid.');return;}
  result={entryType:'ingredient',nutrientId:ref.id,ingredient:ref.name,amount,unit:source.unit||'g',...Object.fromEntries(MACRO_KEYS.map(k=>[k,n(ref[k])*amount/100]))};
 }else if(source.entryType==='recipe'){
  const ref=data.recipes.find(x=>x.id===source.recipeId)||data.recipes.find(x=>x.name===source.ingredient);if(!ref){toast('Recipe no longer exists in Meals.');return;}
  const macros=recipeMacros(ref);if(!macros.complete){toast('Complete the recipe’s ingredient quantities in Meals first.');return;}
  const amount=n(source.amount),multiplier=source.unit==='serving'?amount/servingCount(ref):amount;
  if(!(amount>0)){toast('Saved recipe portion is invalid.');return;}
  result={entryType:'recipe',recipeId:ref.id,ingredient:ref.name,amount,unit:source.unit==='serving'?'serving':'recipe',...Object.fromEntries(MACRO_KEYS.map(k=>[k,macros[k]*multiplier]))};
 }else{
  // Old imported and manually entered foods keep their historical macro snapshot.
  result={entryType:'manual',ingredient:source.ingredient,amount:n(source.amount),unit:source.unit||'',...Object.fromEntries(MACRO_KEYS.map(k=>[k,n(source[k])]))};
 }
 result.meal=source.meal||'';result.id=id();let day=data.foodLogs.find(x=>x.date===today());if(!day){day={id:id(),date:today(),sheet:'New entries',workout:'',originalTotals:null,entries:[]};data.foodLogs.push(day);}day.entries.push(result);save();render();toast('Logged '+result.ingredient+' to today.');
}
function favoriteToggle(entry){const old=findFavorite(entry);if(old){data.foodFavorites=data.foodFavorites.filter(x=>x.id!==old.id);toast('Removed from favourites.');}else{const snap={...entry};delete snap.id;data.foodFavorites.unshift({...snap,id:id()});toast('Added to favourite foods.');}save();render();}
function smallFoodRow(entry,action,key,extra=''){
 const type=entry.entryType==='recipe'?'Recipe':entry.entryType==='ingredient'?'Nutrition':entry.entryType==='manual'?'Manual':'Imported';
 const qty=entry.unit==='serving'?`${fmtNumber(entry.amount,2)} serving(s)`:entry.unit==='recipe'?`${fmtNumber(entry.amount,2)} whole recipe(s)`:entry.amount?`${fmtNumber(entry.amount,1)} ${esc(entry.unit||'')}`:'';
 return `<div class="saved-food-row"><div class="saved-food-name"><b>${esc(entry.ingredient||'Food')}</b><small>${esc(type)} · ${qty} · ${fmtNumber(entry.calories)} kcal</small></div><div class="row-actions">${btn('＋ Log',''+action,'small secondary',key)}${extra}</div></div>`;
}
function foodEntryActions(day,entry){
 const kind=entry.entryType==='recipe'?'Recipe':entry.entryType==='ingredient'?'Nutrition':entry.entryType==='manual'?'Manual':'Imported';
 const unit=entry.unit==='recipe'?' × whole recipe':entry.unit==='serving'?' servings':entry.unit?` ${entry.unit}`:'';
 const key=day.id+'::'+entry.id;
 return `<div class="log-entry"><span class="log-entry-name">${esc(entry.meal?entry.meal+' · ':'')}${esc(entry.ingredient||'Food')} <span class="tiny">(${fmtNumber(entry.amount,2)}${esc(unit)})</span> <span class="tag">${kind}</span></span><b>${fmtNumber(entry.calories)} kcal</b><div class="row-actions">${btn(findFavorite(entry)?'★':'☆','toggle-favorite','small light',key)}${btn('Again','log-again','small secondary',key)}${btn('Edit','edit-log','small light',key)}${btn('×','delete-log','small danger',key)}</div></div>`;
}
function monthStats(month){
 const perDate=new Map();
 for(const day of data.foodLogs){
  if(!safeDate(day.date)||!day.date.startsWith(month)||!Array.isArray(day.entries)||!day.entries.length)continue;
  if(!perDate.has(day.date))perDate.set(day.date,[]);
  perDate.get(day.date).push(...day.entries);
 }
 const daily=[...perDate].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,entries])=>({date,entries:entries.length,macros:sumMacros(entries)}));
 const totals=sumMacros(daily.map(d=>d.macros));
 return {daily,totals,days:daily.length,entries:daily.reduce((sum,d)=>sum+d.entries,0)};
}
function monthLabel(month){if(!/^\d{4}-\d{2}$/.test(month))return month;return new Date(month+'-01T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});}
function logsView(){
 const date=today();
 const dayRecords=data.foodLogs.filter(d=>d.date===date);
 const todayEntries=dayRecords.flatMap(day=>(day.entries||[]).map(entry=>({day,entry})));
 const todayMacros=sumMacros(todayEntries.map(x=>x.entry));
 const past=data.foodLogs.filter(d=>safeDate(d.date)&&d.date!==date&&(filter.logMonth==='all'||d.date.startsWith(filter.logMonth))).sort((a,b)=>b.date.localeCompare(a.date));
 const months=[...new Set(data.foodLogs.filter(d=>safeDate(d.date)).map(d=>d.date.slice(0,7)).concat([date.slice(0,7)]))].sort().reverse();
 const selectedStatsMonth=months.includes(filter.statsMonth)?filter.statsMonth:date.slice(0,7);
 const stats=monthStats(selectedStatsMonth);
 const recent=recentFoods();
 const logDay=day=>{const m=sumMacros(day.entries||[]);return `<article class="log-day"><div class="log-summary"><div><b>${prettyDate(day.date)}</b><div class="tiny">${esc(day.sheet||'Food log')} · ${(day.entries||[]).length} entries${day.workout?' · Workout: '+esc(day.workout):''}</div></div><div class="log-metrics"><span><b>${fmtNumber(m.calories)}</b> kcal</span><span><b>${fmtNumber(m.protein,1)}</b> g protein</span>${btn('+ Food','add-log-day','small secondary',day.id)}</div></div><details><summary class="historical-summary">Show food entries (${(day.entries||[]).length})</summary><div class="log-list">${(day.entries||[]).map(e=>foodEntryActions(day,e)).join('')}</div></details></article>`;};
 const maxCalories=Math.max(1,...stats.daily.map(d=>d.macros.calories));
 return headline('YOUR FOOD DIARY','Food log','Today first, your favourite shortcuts, and your full food history.',btn('＋ Add food','new-log'))+`
 <section class="card today-log-card" aria-label="Today's food entries"><div class="flex-between"><div><p class="eyebrow">TODAY · ${prettyDate(date)}</p><h2>Today's logged food</h2><p class="tiny">${todayEntries.length} food entr${todayEntries.length===1?'y':'ies'} today · From Nutrition, recipes and manual entries</p></div>${btn('+ Log food','new-log','secondary')}</div>
 ${macroTiles(todayMacros)}
 ${todayEntries.length?`<div class="log-list today-log-list">${todayEntries.slice().reverse().map(({day,entry})=>foodEntryActions(day,entry)).join('')}</div>`:empty('◴','Nothing logged today','Your logged foods will appear here as soon as you add them.',btn('+ Add your first food','new-log','small secondary'))}
 </section>
 <div class="grid two food-shortcuts"><section class="card"><div class="flex-between"><h2>★ Favourite foods</h2><span class="tiny">One-tap logging</span></div>${data.foodFavorites.length?data.foodFavorites.slice(0,8).map(x=>smallFoodRow(x,'log-favorite',x.id,btn('★ Remove','remove-favorite','small light',x.id))).join(''):'<p class="tiny">Star foods in today’s entries or your history to save them here.</p>'}</section>
 <section class="card"><div class="flex-between"><h2>Recently logged</h2><span class="tiny">Repeat an amount</span></div>${recent.length?recent.map(x=>smallFoodRow(x.entry,'log-again',x.day.id+'::'+x.entry.id,btn(findFavorite(x.entry)?'★':'☆','toggle-favorite','small light',x.day.id+'::'+x.entry.id))).join(''):'<p class="tiny">Log food to see recently recorded items here.</p>'}</section></div>
 <section class="food-history-section"><div class="section-head"><h2>Past logs</h2><span class="tiny">Earlier days</span></div>
 <div class="toolbar"><select class="select" aria-label="Filter past food logs by month" data-filter="logMonth"><option value="all">All months</option>${months.map(m=>`<option value="${esc(m)}" ${filter.logMonth===m?'selected':''}>${esc(monthLabel(m))}</option>`).join('')}</select><span class="tiny">${past.length} past log day${past.length===1?'':'s'}</span></div>
 ${past.length?`${past.slice(0,40).map(logDay).join('')}${past.length>40?'<p class="tiny">Showing 40 latest past log records. Choose a month to find earlier entries.</p>':''}`:empty('◴','No past logs in this view','Try another month, or start a new food log today.')}
 </section>
 <section class="card monthly-stats"><div class="flex-between"><div><h2>Monthly food statistics</h2><p class="tiny">Recorded Food Log entries only · averages use days with at least one food entry.</p></div><label class="stats-month-label">Month<select class="select" aria-label="Statistics month" data-filter="statsMonth">${months.map(m=>`<option value="${esc(m)}" ${selectedStatsMonth===m?'selected':''}>${esc(monthLabel(m))}</option>`).join('')}</select></label></div>
 ${stats.days?`<div class="monthly-stats-grid"><div class="monthly-stat"><small>Days logged</small><b>${stats.days}</b><span>days with food entries</span></div><div class="monthly-stat"><small>Food entries</small><b>${fmtNumber(stats.entries)}</b><span>items logged</span></div><div class="monthly-stat"><small>Total calories</small><b>${fmtNumber(stats.totals.calories)}</b><span>kcal recorded</span></div><div class="monthly-stat"><small>Average calories</small><b>${fmtNumber(stats.totals.calories/stats.days)}</b><span>kcal per logged day</span></div><div class="monthly-stat"><small>Average protein</small><b>${fmtNumber(stats.totals.protein/stats.days,1)} g</b><span>per logged day</span></div><div class="monthly-stat"><small>Average carbs / fat</small><b>${fmtNumber(stats.totals.carbs/stats.days,1)} / ${fmtNumber(stats.totals.fat/stats.days,1)} g</b><span>per logged day</span></div></div>
 <details class="stats-details"><summary>Daily calorie breakdown (${stats.days} logged days)</summary><div class="monthly-bars">${stats.daily.map(d=>`<div class="month-bar-row"><span>${prettyDate(d.date)}</span><div class="month-bar-track"><div class="month-bar-fill" style="width:${Math.max(1,d.macros.calories/maxCalories*100)}%"></div></div><b>${fmtNumber(d.macros.calories)} kcal</b></div>`).join('')}</div></details>`
 :`<p class="muted">No food entries logged in ${esc(monthLabel(selectedStatsMonth))}. Choose another month to view statistics.</p>`}
 </section>`;
}
function archiveView(){const names=Object.keys(data.archive);if(!names.includes(filter.archiveSheet))filter.archiveSheet=names[0]||'';const rows=Array.isArray(data.archive[filter.archiveSheet])?data.archive[filter.archiveSheet]:[];const term=filter.archiveSearch.toLowerCase();const match=rows.filter(row=>!term||Object.values(row.cells||{}).join(' ').toLowerCase().includes(term)||String(row.row).includes(term));const maxPage=Math.max(0,Math.ceil(match.length/50)-1);filter.archivePage=Math.min(filter.archivePage,maxPage);const view=match.slice(filter.archivePage*50,(filter.archivePage+1)*50);const cols=[...new Set(view.flatMap(x=>Object.keys(x.cells||{})))].sort((a,b)=>colIndex(a)-colIndex(b));return headline('WORKBOOK RECORDS','Sheet archive','An editable snapshot of the original source sheets, separate from the main app sections.',btn('+ Add archive row','new-archive-row'))+`<p class="archive-note">These are original workbook cell values (not live Excel formulas or VBA). Editing the archive does not update the separate Meals, Budget, Events, or Nutrition sections.</p><div class="toolbar"><select class="select" data-filter="archiveSheet">${names.map(name=>`<option ${filter.archiveSheet===name?'selected':''} value="${esc(name)}">${esc(name)}</option>`).join('')}</select><input class="search" data-filter="archiveSearch" placeholder="Search sheet values…" value="${esc(filter.archiveSearch)}"></div>${view.length?`<div class="scroll-table"><table class="data-table"><thead><tr><th>Excel row</th>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${view.map(row=>`<tr><th>${row.row}</th>${cols.map(c=>`<td><button class="edit-cell" type="button" data-action="edit-archive" data-id="${esc(row.row+'::'+c)}" title="Edit cell ${esc(c+row.row)}">${esc(row.cells?.[c]??'')||'·'}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="pagination"><button type="button" data-action="prev-archive" ${filter.archivePage===0?'disabled':''}>← Previous</button><span class="tiny">${fmtNumber(filter.archivePage+1)} / ${fmtNumber(maxPage+1)} · ${match.length} rows</span><button type="button" data-action="next-archive" ${filter.archivePage>=maxPage?'disabled':''}>Next →</button></div>`:empty('▥','No sheet data yet','Import your personal-data JSON file to view the original workbook records.')}`;}
function colIndex(col){let i=0;for(const c of col)i=i*26+(c.charCodeAt(0)-64);return i;}
function originalMoreView(){
 const entries=[['focus','◉','Dive In','Just one manageable next step'],['capture','✎','Brain Dump','One place to speak or type'],['study','▣','Study Hub','Open University modules and TMAs'],['fitness','🏋','Fitness','Trainer plan, workout log & spinning'],['activities','✨','Activities & hobbies','Ideas by energy, time and capacity'],['calm','🌊','Calm Waters','Grounding, mindfulness and sleep'],['mood','📖','Check-in & journal','Mood, sleep, reflections and past days'],['calendar','▦','Calendar','Open trusted Google Calendar'],['divebreak','🐠','Dive Break','Fish trivia and a quiet ocean pause'],['thailand','☼','Thailand goal','Save for your year abroad'],['day','◈','Full Today dashboard','Water, macros, tasks and trends'],['search','⌕','Search','Find across Everything'],['nutrition','♡','Nutrition','Ingredient reference values'],['meals','◉','Meals','Recipes and meal selection'],['planner','▦','Weekly planner','Assign recipes to seven days'],['pantry','▣','Pantry','Food & household stock at home'],['budget','◈','Budget','Balance and spending allowance'],['events','▦','Events','Dates, plans and reminders'],['todo','✓','To Do','Tasks and repeating reminders'],['logs','◴','Food Log','Daily meals and macro history'],['shopping','▤','Shopping','Food and reusable checklists'],['notes','✎','Notes','Colour-coded notes and lists'],['settings','⚙','Data & settings','Private backup and preferences']];
 return headline('ALL SECTIONS','Explore Everything','All your tools in one place.')+`<div class="ocean-theme-selector"><b>Appearance</b><button class="btn small" data-ocean-action="theme-ocean" type="button">🌊 Ocean</button><button class="btn small light" data-ocean-action="theme-classic" type="button">Classic</button></div>${oceanCritterStrip()}<div class="more-compact-grid">${entries.map(x=>`<a class="card more-compact-card" href="#${x[0]}"><div class="more-card-top"><h2>${x[2]}</h2><span class="more-card-icon" aria-hidden="true">${x[1]}</span></div><p class="tiny">${x[3]}</p></a>`).join('')}</div>`;
}

function moreView(){return `${headline('EVERYTHING ELSE','More','Money, goals, settings and anything you use less often.')}
 <section class="ocean-hub-section"><h2>Food & home</h2>${oceanHubTiles([['foodhub','◉','Food & home',()=>`Meals, shopping, pantry and food logs`]])}</section>
 <section class="ocean-hub-section"><h2>Money & goals</h2>${oceanHubTiles([['budget','◈','Budget',()=>`Accounts, bills and daily allowance`],['thailand','☼','Thailand goal',()=>`Travel savings and preparation`]])}</section>
 <section class="ocean-hub-section"><h2>Find & manage</h2>${oceanHubTiles([['search','⌕','Search Everything',()=>`Find your records`],['settings','⚙','Data & settings',()=>`Full Backup, restore and privacy`],['day','◈','Detailed dashboard',()=>`All trackers and statistics`]])}</section>
 <details class="ocean-deeper-overview"><summary>Browse every individual page <span>Full list of tools</span></summary>${originalMoreView()}</details>`;}
function settingsView(){return headline('PRIVACY & BACKUP','Data & settings','Your daily targets, private device transfers and backups.')+`<div class="notice" style="margin-bottom:20px"><b>Phone-first workflow:</b> Keep your Samsung as the main copy. Before editing on your laptop, export a <b>Full backup on the phone</b> and restore it on the laptop. Make laptop edits, export a new Full backup, then restore that on the phone. <b>Restore replaces all local records; it does not merge them.</b> Export a safety backup on the phone immediately before restoring. Do not make new phone edits while the laptop has the active copy.</div>
 <section class="card ocean-soft-card" style="margin-bottom:20px"><h2>🌊 Display & capacity preferences</h2><p class="tiny">Keep only what helps you. No streaks or pressure. These settings travel in your Full Backup.</p><div class="ocean-settings-options">${oceanOptionToggles()}</div></section><section class="card" style="margin-bottom:20px"><div class="flex-between"><div><h2>Daily nutrition & water targets</h2><p class="tiny">Customize the progress bars on Home. Zero means no target set. The 2,000 ml starter water reference is editable, not a medical recommendation.</p></div>${btn('Edit daily targets','edit-targets','secondary')}</div><div class="target-summary">${[['calories','kcal'],['protein','g'],['carbs','g'],['fat','g'],['fiber','g'],['water','ml']].map(([k,unit])=>`<span class="tag">${esc(k)}: ${dailyTarget(k)?fmtNumber(dailyTarget(k))+' '+unit:'Not set'}</span>`).join('')}</div></section><section class="card" style="margin-bottom:20px"><h2>Restore a file on your phone or laptop</h2><p class="tiny">Backup transfer fix v5.3.5 — account balances are verified during export and shown before restoring.</p><p class="subtitle">Choose the actual <b>.json</b> backup file saved on this device (usually in <b>Downloads</b> or <b>My Files</b> on Samsung). Everything identifies full backups, To Do files, other-data files, and account-only backups. A ZIP file or HTML preview is not a backup.</p><input id="json-import-direct" type="file" aria-label="Choose private Everything JSON backup" style="display:block;width:100%;max-width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--line,#c6d1dc);border-radius:12px;margin:12px 0"><p class="tiny">This restores locally and does not upload anything. A detailed preview shows the scope, counts, encrypted notes, and backup date before you confirm. <b>Imports replace the corresponding existing data rather than merging it.</b></p></section>${importFeedback?`<div class="notice" role="status" style="margin-bottom:18px">${esc(importFeedback)}</div>`:''}<div class="grid two"><section class="card"><h2>Import private files</h2><div class="setting-row"><div><strong>To Do list</strong><p>Import your private To Do JSON. The GitHub version has zero tasks.</p></div>${btn('Import To Do','import-todo','secondary')}</div><div class="setting-row"><div><strong>Other workbook data</strong><p>Budget, events, notes, recipes, shopping, nutrition, food log, water tracker, pantry, weekly planner, task history and other private data.</p></div>${btn('Import data','import-data','secondary')}</div><div class="setting-row"><div><strong>Restore complete backup</strong><p>Restore all sections including To Do.</p></div>${btn('Restore backup','import-all','light')}</div></section><section class="card"><h2>Export & protect data</h2><div class="setting-row"><div><strong>Private To Do</strong><p>Download To Do tasks without other sections.</p></div>${btn('Export To Do','export-todo','secondary')}</div><div class="setting-row"><div><strong>Other personal data</strong><p>Includes Pantry, weekly meals, trends, daily water and shopping checks.</p></div>${btn('Export data','export-data','secondary')}</div><div class="setting-row"><div><strong>Full backup — ${data.budget.accounts.length} account(s)</strong><p>Download everything, including ${data.budget.accounts.length} account balance(s), tasks, Pantry and weekly plans. Check that the count is correct before transferring the file.</p></div>${btn('Full backup','export-all','')}</div><div class="setting-row"><div><strong>🔐 Encrypted Full Backup</strong><p>Password-protected JSON; encryption happens on this device. Keep the password safe. The ordinary export above remains unencrypted.</p></div><button type="button" class="btn secondary" data-encrypted-action="export">Encrypted backup</button></div></section></div>
<section class="card wellbeing-backup-health"><h2>Backup health & local storage</h2><div class="ocean-backup-readiness"><p><b>Last backup prepared here:</b> ${oceanUi().backupPreparedAt?esc(new Date(oceanUi().backupPreparedAt).toLocaleString('en-GB'))+' ('+esc(oceanUi().backupPreparedKind||'Full Backup')+')':'None yet'}</p><p class="tiny">This records a download request, not proof that the file reached Downloads. Please verify the file yourself.</p><p class="tiny">Current data: ${data.todo.length} tasks · ${data.wellbeing.checkins.length} check-ins · ${data.wellbeing.journal.length} journal days · ${data.fitness.sessions.length} workouts · ${data.ocean.inbox.length} saved thoughts.</p><p class="tiny">Restoring a Full Backup shows a section-by-section comparison before replacing records. Encrypted Full Backup is recommended for private reflections.</p></div><p class="tiny">A backup is safest when you verify the downloaded JSON in your files and keep a private copy outside this browser. Merely preparing a download is not proof it has been saved.</p><p class="tiny" id="wellbeing-storage-status">Browser storage persists on this device only. Try requesting persistent storage to reduce automatic eviction; it does not prevent manual deletion or replace external backups.</p><div class="ocean-actions"><button type="button" class="btn secondary" data-wellbeing-action="persist-storage">Request persistent storage</button><button type="button" class="btn light" data-wellbeing-action="backup-full">Export a new Full Backup</button></div></section><div class="section-head"><h2>Garmin Connect</h2></div><section class="card"><div class="flex-between"><div><h2>Garmin integration is possible</h2><p class="subtitle">Garmin provides a Personal API for your own fitness data. Automatic synchronization is <b>not yet enabled</b> in this static version. A secure connection requires token authentication and suitable handling of your personal API key; do not put keys in GitHub or this app’s public JavaScript.</p></div><a class="btn secondary" href="https://developer.garmin.com/gc-developer-program/personal/personal-api/" target="_blank" rel="noopener noreferrer">Garmin Personal API ↗</a></div></section>
<div class="section-head"><h2>Data on this device</h2></div><div class="grid four"><div class="card stat"><div class="label">Tasks</div><div class="number">${data.todo.length}</div></div><div class="card stat"><div class="label">Recipes</div><div class="number">${data.recipes.length}</div></div><div class="card stat"><div class="label">Food log days</div><div class="number">${data.foodLogs.length}</div></div><div class="card stat"><div class="label">Notes</div><div class="number">${data.notes.length}</div></div><div class="card stat"><div class="label">Accounts</div><div class="number">${data.budget.accounts.length}</div></div></div><div class="section-head"><h2>Privacy & limitations</h2></div><div class="card small-gap"><p class="subtitle">The app does not send your personal records to an external service. Barcode lookups send only the barcode you choose to Open Food Facts. Anyone accessing your unlocked browser profile may read them. Plain JSON exports are <b>not encrypted overall</b>. Use Encrypted Full Backup to protect a transferred file; data stored in this browser, including journal and mood, remains readable to someone with access to your unlocked browser profile. The original Excel macros and formulas are not executed, and backups can include legacy workbook data not shown in the app.</p>${btn('Erase all local app data','reset-all','danger')}</div>`;}

let barcodeStream=null,barcodeAnimation=0,barcodeCandidate=null;
function stopBarcodeScanner(){if(barcodeAnimation)cancelAnimationFrame(barcodeAnimation);barcodeAnimation=0;if(barcodeStream){for(const track of barcodeStream.getTracks())track.stop();barcodeStream=null;}const v=document.getElementById('barcode-video');if(v)v.srcObject=null;}
function openBarcodeDialog(){stopBarcodeScanner();barcodeCandidate=null;
 DIALOG_CONTENT.innerHTML=`<h2>Scan a product barcode</h2><p class="tiny">Look up food on Open Food Facts, or enter a barcode manually. Data is from a community database; check the packaging before saving. Barcode camera support varies by browser and requires HTTPS.</p><div class="form-grid"><label class="input-label wide">Barcode (EAN/UPC)<input id="barcode-input" class="field" inputmode="numeric" pattern="[0-9]{6,18}" placeholder="e.g. 7612345678901" required></label></div><div class="actions" style="margin-top:12px"><button class="btn secondary" type="button" id="barcode-camera">📷 Use camera</button><button class="btn" type="submit">Look up product</button><button class="btn light" type="button" id="barcode-stop" hidden>Stop camera</button></div><div class="camera-box"><video id="barcode-video" autoplay playsinline muted hidden></video></div><div id="barcode-result" class="barcode-result" role="status"></div><div class="dialog-actions"><button type="button" class="btn light" id="barcode-close">Close</button></div>`;
 const input=document.getElementById('barcode-input');document.getElementById('barcode-close').onclick=()=>DIALOG.close();document.getElementById('barcode-camera').onclick=()=>startBarcodeScanner();document.getElementById('barcode-stop').onclick=stopBarcodeScanner;
 EDIT_FORM.onsubmit=e=>{e.preventDefault();lookupBarcode(input.value.trim());};DIALOG.showModal();input.focus();
}
async function lookupBarcode(code){const target=document.getElementById('barcode-result');if(!target)return;if(!/^\d{6,18}$/.test(code)){target.textContent='Enter a barcode with 6–18 digits.';return;}stopBarcodeScanner();target.innerHTML='<p class="tiny">Looking up product…</p>';
 try{const url='https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=code,product_name,product_name_en,brands,categories,nutriments,nutrition_data_per';const result=await fetch(url,{headers:{Accept:'application/json'}});if(!result.ok)throw new Error('Product lookup service returned '+result.status);const json=await result.json();if(!json.product||json.status===0)throw new Error('No product found with that barcode. You can add it manually in Nutrition.');const prod=json.product,m=prod.nutriments||{},name=String(prod.product_name_en||prod.product_name||'').trim();const fields={calories:Number(m['energy-kcal_100g']),protein:Number(m.proteins_100g),carbs:Number(m.carbohydrates_100g),fat:Number(m.fat_100g),fiber:Number(m.fiber_100g)};
 const required=['calories','protein','carbs','fat'];if(!name||required.some(k=>m[k==='calories'?'energy-kcal_100g':k==='protein'?'proteins_100g':k==='carbs'?'carbohydrates_100g':'fat_100g']===undefined||!Number.isFinite(fields[k])||fields[k]<0))throw new Error('This product is missing a name or essential per-100 g/ml nutrition values. Please enter them manually from its packaging.');
 const fiberMissing=m.fiber_100g===undefined||!Number.isFinite(fields.fiber);if(fiberMissing)fields.fiber=0;barcodeCandidate={id:id(),name,category:String(prod.categories||'Packaged food').split(',')[0].slice(0,70)||'Packaged food',barcode:code,source:'Open Food Facts',sourceUrl:'https://world.openfoodfacts.org/product/'+code,fiberMissing,...fields};
 const existing=data.nutrients.find(x=>String(x.barcode||'')===code||String(x.name).toLocaleLowerCase()===name.toLocaleLowerCase());target.innerHTML=`<section class="card" style="margin-top:12px"><h3>${esc(name)}</h3><p class="tiny">${esc(prod.brands||'Brand not supplied')} · Barcode ${esc(code)} · Per 100 g/ml</p>${macroTiles(barcodeCandidate)}${fiberMissing?'<div class="notice">Fibre was not provided. It is set to 0 as a placeholder: verify it on packaging.</div>':''}${existing?'<p class="notice">This product already exists in Nutrition. Edit it there instead of creating a duplicate.</p>':`<button type="button" class="btn" data-action="save-barcode-product">+ Save to Nutrition</button>`}<p class="tiny"><a href="https://world.openfoodfacts.org/product/${esc(code)}" target="_blank" rel="noopener noreferrer">Check source details ↗</a></p></section>`;
 }catch(err){barcodeCandidate=null;target.innerHTML=`<div class="notice">${esc(err.message||'Lookup failed. Check your internet connection, or add the item manually.')}</div>`;}
}
async function startBarcodeScanner(){const target=document.getElementById('barcode-result'),video=document.getElementById('barcode-video');if(!video||!target)return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!('BarcodeDetector' in window)){target.textContent='This browser cannot scan with the camera. Enter the barcode manually, or open the HTTPS GitHub Pages app in Chrome.';return;}
 try{const formats=await BarcodeDetector.getSupportedFormats();const accepted=['ean_13','ean_8','upc_a','upc_e'].filter(x=>formats.includes(x));if(!accepted.length)throw new Error('Barcode recognition is not supported on this device.');const detector=new BarcodeDetector({formats:accepted});barcodeStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});video.srcObject=barcodeStream;video.hidden=false;document.getElementById('barcode-stop').hidden=false;await video.play();let last=0,busy=false;
 const scan=async time=>{if(!barcodeStream||!DIALOG.open)return;barcodeAnimation=requestAnimationFrame(scan);if(time-last<350||busy||video.readyState<2)return;last=time;busy=true;try{const found=await detector.detect(video);const code=found[0]?.rawValue;if(/^\d{6,18}$/.test(code||'')){document.getElementById('barcode-input').value=code;await lookupBarcode(code);}}catch{}finally{busy=false;}};barcodeAnimation=requestAnimationFrame(scan);
 }catch(err){stopBarcodeScanner();target.textContent='Camera unavailable: '+(err.message||'Check browser permissions.')+'. Enter the barcode manually.';}
}

// Everything Ocean additions — all fields live inside data.ocean and the regular private Full Backup.
function oceanLocalDate(d){return todayISO(d)}
function oceanSoonTasks(){return data.todo.filter(t=>!t.completed).sort((a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||(a.due||'9999').localeCompare(b.due||'9999'));}
function oceanNextStudy(){return data.ocean.studyItems.filter(x=>!x.done).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'))[0];}
// Only show genuinely current tasks on Today. A task explicitly selected in Dive In
// takes precedence, provided it is still unfinished; otherwise prefer due today,
// then overdue. Future and undated tasks never masquerade as due today.
function oceanCurrentFocusTask(){
 const open=data.todo.filter(x=>x&&!x.completed);
 const selected=data.ocean.focusTaskSelectedDate===today()?open.find(x=>x.id===data.ocean.focusTask):null;
 if(selected)return {task:selected,chosen:true};
 const due=open.filter(x=>{const d=diffDays(x.due);return d!==null&&d<=0;});
 due.sort((a,b)=>{
  const da=diffDays(a.due),db=diffDays(b.due);
  return Number(da!==0)-Number(db!==0)||Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||(a.due||'').localeCompare(b.due||'')||String(a.text||'').localeCompare(String(b.text||''));
 });
 return {task:due[0]||null,chosen:false};
}

function oceanNextEvent(){return [...data.events.filter(x=>x.date>=today()).map(x=>({title:x.name,date:x.date})),].sort((a,b)=>a.date.localeCompare(b.date))[0];}
function oceanHomeExtras(){const x=oceanSoonTasks()[0],z=oceanNextStudy(),g=data.ocean.thailand;return `<div class="ocean-feature-strip"><div class="ocean-strip-head"><span>✦ Gentle current</span><a href="#focus">Dive in →</a></div><b>${x?esc(x.text):'Choose one small next step'}</b><small>${z?'Study next: '+esc(z.title):'It is okay to start with just five minutes.'}</small><div class="ocean-actions"><a class="btn" href="#focus">Start with one thing</a><a class="btn secondary" href="#inbox">🎙 Brain dump</a></div></div><div class="ocean-home-links"><a href="#study">▣ Study Hub <small>${data.ocean.studyItems.filter(x=>!x.done).length} steps</small></a><a href="#thailand">☼ Thailand <small>${Math.round(100*Math.min(1,Math.max(0,n(g.saved)/Math.max(1,n(g.target)))))}% saved</small></a><a href="#calendar">▦ Calendar <small>Open Google</small></a><a href="#divebreak">🐠 Dive Break <small>Ocean trivia</small></a><a href="#home">◈ At a glance <small>Your new Home</small></a></div>`;}
function oceanBadge(label){return `<span class="ocean-badge">${esc(label)}</span>`;}
function oceanButton(label,action,value='',extra=''){return `<button type="button" class="btn ${extra}" data-ocean-action="${esc(action)}" data-id="${esc(value)}">${esc(label)}</button>`;}
function oceanCard(title,body){return `<section class="card ocean-card"><h2>${esc(title)}</h2>${body}</section>`;}
function oceanFocusView(){const tasks=oceanSoonTasks(),sel=oceanCurrentFocusTask().task||tasks[0],study=oceanNextStudy();return headline('A QUIETER MOMENT','Dive In','You only need to choose one next step, not finish everything.')+`<div class="ocean-focus-layout">${oceanCard('What feels possible today?',`<div class="ocean-capacity">${['low','medium','high'].map(k=>`<button type="button" class="ocean-choice ${data.ocean.capacity===k?'selected':''}" data-ocean-action="capacity" data-id="${k}">${k==='low'?'🌊 Low energy':k==='medium'?'🐠 Some energy':'🤿 Deep focus'}</button>`).join('')}</div><p class="tiny">This changes suggestions, not your task deadlines. You can change it any time.</p>`)}${oceanCard('One thing at a time',sel?`<p class="ocean-big-task">${esc(sel.text)}</p><p class="tiny">${esc(prettyDate(sel.due))}</p><div class="ocean-actions">${oceanButton('✓ Done','complete-task',sel.id)}${oceanButton('Break into steps','break-task',sel.id,'secondary')}${oceanButton('Choose another','next-task','','light')}</div>`:'<p>There are no outstanding tasks. You can enjoy that space.</p>')}${oceanCard('Five minutes counts',`<div class="ocean-timer" id="ocean-timer">05:00</div><div class="ocean-actions">${oceanButton('Ease in · 2 min','timer-2')}${oceanButton('Start 5 min','timer-5')}${oceanButton('Start 25 min','timer-25','secondary')}${oceanButton('Pause','timer-pause','','light')}</div><p class="tiny">A gentle timer. No streaks or punishment if you stop.</p>`)}${oceanCard('Study — next action',study?`<b>${esc(study.title)}</b><p class="tiny">${esc(study.module||'Study')} · ${prettyDate(study.due)}</p><a class="btn secondary" href="#study">Open Study Hub</a>`:'<p>No study steps added yet.</p><a class="btn secondary" href="#study">Plan study</a>')}</div>`;}
// Speech recognition restored from the user's original app. Browser speech may use
// an external recognition service; using it requires a fresh, explicit opt-in.
// Everything never stores microphone recordings. There is no cloud sync.
let oceanSpeech=null,oceanSpeechActive=false,oceanSpeechBase='',oceanSpeechTarget='inbox',oceanPendingSpeech=null,oceanSpeechMode='browser';
const OCEAN_VOICE_CONSENT='everything-ocean-browser-speech-consent-v1';
function oceanVoiceIsAllowed(){try{return localStorage.getItem(OCEAN_VOICE_CONSENT)==='yes';}catch{return false;}}
function oceanVoiceRememberAllowed(){try{localStorage.setItem(OCEAN_VOICE_CONSENT,'yes');}catch{}}
function oceanVoiceRevoke(){try{localStorage.removeItem(OCEAN_VOICE_CONSENT);}catch{}toast('Browser voice permission preference cleared. You will be asked again next time.');}
function voiceEls(target=oceanSpeechTarget){const ids=target==='journal'?['wellbeing-daily-journal','journal-voice-status','journal-voice-toggle']:target==='todo'?['quick-task-text','task-voice-status','task-voice-toggle']:['ocean-inbox-input','ocean-voice-status','ocean-voice-toggle'];return {input:document.getElementById(ids[0]),status:document.getElementById(ids[1]),button:document.getElementById(ids[2])};}
function oceanSpeechUI(message,target=oceanSpeechTarget){const {status,button}=voiceEls(target);if(status)status.textContent=message;if(button){button.innerHTML=oceanSpeechActive&&oceanSpeechTarget===target?'■ <span>Stop</span>':'🎙 <span>'+ (target==='todo'?'Speak':'Record')+'</span>';button.setAttribute('aria-label',oceanSpeechActive&&oceanSpeechTarget===target?'Stop dictation':'Start dictation');button.setAttribute('aria-pressed',String(oceanSpeechActive&&oceanSpeechTarget===target));button.classList.toggle('is-listening',oceanSpeechActive&&oceanSpeechTarget===target);}}
function oceanStopSpeech(){if(!oceanSpeech)return;const rec=oceanSpeech,target=oceanSpeechTarget;oceanSpeech=null;oceanSpeechActive=false;try{rec.stop();}catch(e){}oceanSpeechUI('Stopped. You can edit the transcription or keep typing.',target);if(target==='inbox'){oceanSessionWrite(OCEAN_BRAIN_DRAFT_KEY,voiceEls('inbox').input?.value||'');oceanBrainDumpUpdate();}}
function oceanSpeechLanguage(target){return document.getElementById('ocean-speech-language-'+target)?.value||navigator.language||'en-GB';}
function oceanSpeechConsentDialog(target){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 oceanSpeechTarget=target;
 if(!Speech){oceanSpeechUI('This browser does not support speech recognition. You can type, or use the phone keyboard microphone if its privacy settings work for you.');return;}
 if(oceanVoiceIsAllowed()){oceanStartSpeech('browser');return;}
 const dlg=document.getElementById('ocean-speech-dialog');if(!dlg){oceanSpeechUI('Voice settings are unavailable. Please type instead.');return;}
 const text=document.getElementById('ocean-speech-dialog-context');if(text)text.textContent=target==='journal'?'Dictate into your daily journal. You can edit the words before saving.':target==='todo'?'Create a To Do using your voice.':'Brain Dump using your voice.';
 const local=document.getElementById('ocean-start-local'),install=document.getElementById('ocean-install-local'),localStatus=document.getElementById('ocean-local-status');
 if(local){local.hidden=typeof Speech.available!=='function';local.disabled=false;local.textContent='Check on-device option';}
 if(install)install.hidden=true;
 if(localStatus)localStatus.textContent=typeof Speech.available==='function'?'You can check for a fully on-device language pack first.':'On-device speech recognition is not supported by this browser.';
 oceanPendingSpeech=null;
 if(!dlg.open)dlg.showModal();
}
function oceanStartSpeech(mode='browser'){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const target=oceanSpeechTarget,{input}=voiceEls(target);
 if(!Speech||!input){oceanSpeechUI('Speech recognition or the input field is not available.');return false;}
 if(oceanSpeechActive)oceanStopSpeech();
 const recognition=new Speech();
 if(mode==='local')recognition.processLocally=true;
 else if('processLocally' in recognition)recognition.processLocally=false;
 recognition.lang=oceanSpeechLanguage(target);
 recognition.interimResults=true;
 recognition.continuous=true;
 oceanSpeech=recognition;oceanSpeechActive=true;oceanSpeechMode=mode;oceanSpeechBase=input.value.trim();
 recognition.onresult=event=>{
  if(oceanSpeech!==recognition)return;
  let finalWords='',interim='';
  for(let i=0;i<event.results.length;i++){
   const result=event.results[i],word=(result[0]?.transcript||'').trim();
   if(result.isFinal)finalWords+=(finalWords?' ':'')+word;
   else interim+=(interim?' ':'')+word;
  }
  const prefix=oceanSpeechBase?oceanSpeechBase+' ':'';
  input.value=(prefix+finalWords+(interim?' '+interim:'')).trimStart();
  input.dispatchEvent(new Event('input',{bubbles:true}));
  const live=document.getElementById('ocean-voice-live');if(live){live.hidden=!interim;live.textContent=interim?'Listening: '+interim:'';}
 };
 recognition.onerror=event=>{
  if(oceanSpeech!==recognition)return;
  const reason={
   'not-allowed':'Microphone permission denied. Allow microphone access for this site in your browser settings, or type.',
   'service-not-allowed':'Your browser blocked speech recognition. Try Chrome directly, or type.',
   'no-speech':'No speech detected. Try again closer to the microphone.',
   'network':'The browser speech service could not connect. Your typed text is safe.',
   'language-not-supported':'That speech language is not supported by this browser.',
   'audio-capture':'No working microphone was found.'
  };
  oceanSpeech=null;oceanSpeechActive=false;
  oceanSpeechUI(reason[event.error]||'Dictation stopped ('+(event.error||'unknown error')+'). Your text is still editable.',target);
 };
 recognition.onend=()=>{
  if(oceanSpeech!==recognition)return;
  oceanSpeech=null;oceanSpeechActive=false;
  oceanSpeechUI('Dictation finished. Review the words before saving.',target);
  const live=document.getElementById('ocean-voice-live');if(live)live.hidden=true;
 };
 try{
  // Start directly inside the opt-in click handler for Android user activation.
  recognition.start();
  const dlg=document.getElementById('ocean-speech-dialog');if(dlg?.open)dlg.close();
  oceanSpeechUI(mode==='local'?'Listening with on-device recognition…':'Listening using your browser speech service…',target);
  return true;
 }catch(error){oceanSpeech=null;oceanSpeechActive=false;oceanSpeechUI('Could not start speech recognition ('+(error?.message||'browser error')+'). You can type.',target);return false;}
}
document.addEventListener('click',event=>{
 const voice=event.target.closest('#ocean-voice-toggle,#task-voice-toggle,#journal-voice-toggle');
 if(voice){event.preventDefault();const target=voice.id==='journal-voice-toggle'?'journal':voice.id==='task-voice-toggle'?'todo':'inbox';if(oceanSpeechActive){oceanStopSpeech();return;}oceanSpeechConsentDialog(target);return;}
 const browser=event.target.closest('#ocean-start-browser');
 if(browser){event.preventDefault();oceanVoiceRememberAllowed();oceanStartSpeech('browser');return;}
 const cancel=event.target.closest('#ocean-cancel-speech');if(cancel){event.preventDefault();document.getElementById('ocean-speech-dialog')?.close();voiceEls().input?.focus();return;}
 const revoke=event.target.closest('[data-voice-action="revoke"]');if(revoke){event.preventDefault();oceanVoiceRevoke();return;}
 const local=event.target.closest('#ocean-start-local');
 if(local){event.preventDefault();const Speech=window.SpeechRecognition||window.webkitSpeechRecognition,status=document.getElementById('ocean-local-status'),install=document.getElementById('ocean-install-local');
  if(oceanPendingSpeech?.ready){oceanStartSpeech('local');return;}
  if(typeof Speech?.available!=='function'){if(status)status.textContent='This browser cannot confirm on-device recognition. Choose Browser speech only if you agree to possible online processing.';return;}
  const lang=oceanSpeechLanguage(oceanSpeechTarget);local.disabled=true;
  if(status)status.textContent='Checking for an offline language pack…';
  Promise.resolve(Speech.available({langs:[lang],processLocally:true})).then(result=>{
   local.disabled=false;
   if(result==='available'){oceanPendingSpeech={target:oceanSpeechTarget,lang,ready:true};local.textContent='Start on-device dictation';if(status)status.textContent='On-device recognition is available. Tap Start on-device dictation.';}
   else if(result==='downloadable'&&typeof Speech.install==='function'){oceanPendingSpeech={target:oceanSpeechTarget,lang,ready:false};if(install)install.hidden=false;if(status)status.textContent='An offline language pack is available to install.';}
   else if(status)status.textContent='On-device dictation is unavailable for this language. The browser speech option may send audio online.';
  }).catch(()=>{local.disabled=false;if(status)status.textContent='Could not check offline recognition. Browser speech is optional; typing stays available.';});return;
 }
 const install=event.target.closest('#ocean-install-local,#ocean-speech-install-todo,#ocean-speech-install-inbox');
 if(install){event.preventDefault();const Speech=window.SpeechRecognition||window.webkitSpeechRecognition,status=document.getElementById('ocean-local-status'),lang=oceanPendingSpeech?.lang;
  if(typeof Speech?.install!=='function'||!lang){if(status)status.textContent='Language pack installation unavailable.';return;}
  install.disabled=true;if(status)status.textContent='Downloading an offline language pack. This does not transmit your spoken audio.';
  Promise.resolve(Speech.install({langs:[lang],processLocally:true})).then(ok=>{
   install.disabled=false;
   if(ok){install.hidden=true;oceanPendingSpeech.ready=true;const local=document.getElementById('ocean-start-local');if(local)local.textContent='Start on-device dictation';if(status)status.textContent='Offline pack installed. Tap Start on-device dictation.';}
   else if(status)status.textContent='The offline pack could not be installed.';
  }).catch(()=>{install.disabled=false;if(status)status.textContent='The offline pack could not be installed.';});return;
 }
 const kb=event.target.closest('[data-speech-keyboard]');
 if(kb){event.preventDefault();const target=kb.dataset.speechKeyboard||'todo',{input,status}=voiceEls(target);input?.focus();if(status)status.textContent='The phone keyboard can accept typing. Its microphone may use a separate external service; check its privacy settings before dictating.';}
});

function oceanCaptureOptions(selected='inbox'){return [['inbox','Brain Dump (save for later)'],['todo','To Do'],['shopping','Shopping'],['notes','Note'],['journal','Check-in & journal'],['study','Study step']].map(([k,v])=>`<option value="${k}" ${selected===k?'selected':''}>${v}</option>`).join('');}
function oceanCaptureSave(destination,text,dueDate=''){
 const clean=String(text||'').trim().slice(0,5000);if(!clean)return false;
 const now=new Date().toISOString();
 if(destination==='todo'){data.todo.unshift({id:id(),text:clean.slice(0,500),due:safeDate(dueDate)||'',frequency:'one-time',color:'none',completed:false,pinned:false,notes:''});filter.tasks='all';filter.taskSearch='';}
 else if(destination==='shopping'){data.extras.unshift({id:id(),name:clean.slice(0,180),category:'Other',selected:true});}
 else if(destination==='notes'){data.notes.unshift({id:id(),title:clean.split('\n')[0].slice(0,70),type:'text',content:clean,color:'none',items:[],updatedAt:now});}
 else if(destination==='journal'){const current=data.wellbeing.journal.find(x=>x.date===today());if(current){current.body=(current.body?current.body+'\n\n':'')+clean;current.updatedAt=now;}else data.wellbeing.journal.push({id:id(),date:today(),title:'',body:clean,helped:'',need:'',createdAt:now,updatedAt:now});const draft=data.wellbeing.journalDraft;if(draft?.date===today()){draft.body=(draft.body?draft.body+'\n\n':'')+clean;draft.updatedAt=now;}}
 else if(destination==='study'){data.ocean.studyItems.unshift({id:id(),title:clean.slice(0,500),module:'',kind:'step',due:'',done:false});}
 else {data.ocean.inbox.unshift({id:id(),text:clean,created:now});destination='inbox';}
 if(!save()){toast('Could not save. Export a backup and check storage.');return false;}
 toast('Saved to '+({todo:'To Do',shopping:'Shopping',notes:'Notes',journal:'Check-in & journal',study:'Study Hub',inbox:'Brain Dump'}[destination])+'.');return true;
}
function brainDumpSuggestion(text){
 const input=String(text||'').trim();if(input.length<6)return null;
 const t=input.toLowerCase();let route='inbox',reason='';
 if(/\b(buy|shopping|groceries|supermarket|pick up milk|einkaufen|kaufen|besorgen|shoppingliste)\b/i.test(t)){route='shopping';reason='Looks like something for Shopping.';}
 else if(/\b(tma|assignment|stud(y|ying)|university|uni\b|coursework|vorlesung|hausaufgabe|studium|seminar)\b/i.test(t)){route='study';reason='Looks like a study step.';}
 else if(/\b(journal|diary|today i felt|today was|heute war|i am grateful|ich fühle|i felt)\b/i.test(t)){route='journal';reason='Sounds like a daily reflection.';}
 else if(/\b(remind me|remember to|need to|don't forget|must do|call the|email the|appointment|erinnere|nicht vergessen|muss noch|termin)\b/i.test(t)){route='todo';reason='Looks like a To Do item.';}
 if(route==='inbox')return null;
 return {route,reason,date:route==='todo'?quickTaskSuggestedDate(input):null};
}
function oceanBrainDumpUpdate(){
 const input=document.getElementById('ocean-inbox-input'),hint=document.getElementById('ocean-brain-suggestion'),text=document.getElementById('ocean-brain-suggestion-text'),button=document.getElementById('ocean-brain-use-suggestion'),dueWrap=document.getElementById('ocean-brain-due-wrap'),due=document.getElementById('ocean-brain-due'),select=document.getElementById('ocean-capture-target');
 if(!input||!hint||!select)return;
 const suggested=brainDumpSuggestion(input.value);
 if(suggested){hint.hidden=false;if(text)text.textContent=suggested.reason+(suggested.date?' Suggested date: '+prettyDate(suggested.date)+'.':'');if(button){button.dataset.target=suggested.route;button.dataset.date=suggested.date||'';button.textContent='Use '+({todo:'To Do',shopping:'Shopping',study:'Study',journal:'Check-in & journal'}[suggested.route]||'Brain Dump');}}else{hint.hidden=true;}
 if(dueWrap){dueWrap.hidden=select.value!=='todo';if(due&&select.value==='todo'&&suggested?.date&&!due.value)due.value=suggested.date;}
}
function oceanInboxView(){const taskDefault=oceanCaptureDefaultTarget==='todo',draft=oceanSessionRead(OCEAN_BRAIN_DRAFT_KEY);return headline('ONE PLACE FOR EVERY THOUGHT','Brain Dump',taskDefault?'Your task is ready to write or dictate. You can change its destination.':'Speak or type, edit the words, and save. Sort it later if you like.')+`
 <section class="card ocean-card ocean-capture"><form id="ocean-inbox-form"><div class="ocean-capture-top"><div><h2>What's on your mind?</h2><p class="tiny">You don't have to decide where it belongs first.</p></div></div>
 <label class="input-label" for="ocean-inbox-input">Your words</label>
 <div class="ocean-entry-row"><textarea id="ocean-inbox-input" class="field" rows="5" maxlength="5000" placeholder="Start typing, or tap the microphone…" required>${esc(draft)}</textarea><button class="btn ocean-voice-button" id="ocean-voice-toggle" type="button" aria-pressed="false" aria-label="Start dictation">🎙 <span>Record</span></button></div>
 <p id="ocean-voice-status" role="status" aria-live="polite" class="tiny ocean-voice-status">Speech becomes editable text here. Nothing saves until you tap Save.</p><p class="tiny ocean-voice-live" id="ocean-voice-live" aria-live="off" hidden></p>
 <div id="ocean-brain-suggestion" class="ocean-brain-suggestion" hidden><span aria-hidden="true">✨</span><span id="ocean-brain-suggestion-text"></span><button type="button" class="btn small light" id="ocean-brain-use-suggestion">Use suggestion</button></div>
 <div class="ocean-brain-save"><button class="btn" type="submit">${taskDefault?'Save task':'Save thought'}</button><details class="ocean-brain-destination" id="ocean-brain-destination" ${taskDefault?'open':''}><summary>Save somewhere else (optional)</summary><label class="input-label">Destination<select class="field" id="ocean-capture-target">${oceanCaptureOptions(oceanCaptureDefaultTarget)}</select></label><label class="input-label" id="ocean-brain-due-wrap" ${taskDefault?'':'hidden'}>To Do due date (optional)<input type="date" class="field" id="ocean-brain-due"></label></details></div>
 <p class="tiny">${taskDefault?'The task destination is selected. Change it if you prefer.':'Leaving the destination alone saves it to Brain Dump.'} Suggestions are made on-device and never save automatically.</p></form>
 <details class="ocean-voice-details"><summary>Voice language & privacy</summary><label class="input-label ocean-speech-lang">Recognition language<select id="ocean-speech-language-inbox" class="field"><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="de-DE">Deutsch</option></select></label><p class="tiny">Browser dictation may process spoken audio online. Everything Ocean does not upload your saved thoughts or keep audio. Typing avoids speech processing.</p><button type="button" class="btn small light" data-voice-action="revoke">Forget browser voice permission</button></details>
 </section><section class="ocean-inbox-list"><div class="section-head"><h2>Saved thoughts (${data.ocean.inbox.length})</h2></div><p class="tiny">Unsorted ideas live here until you want to turn them into something else. No streaks or reminders to empty this list.</p><div class="row-list">${data.ocean.inbox.map(x=>`<div class="list-row"><span class="grow">${esc(x.text)}<small class="tiny">${prettyDate(x.created?.slice(0,10))}</small></span><div class="ocean-mini-actions">${oceanButton('To Do','inbox-task',x.id,'small light')}${oceanButton('Note','inbox-note',x.id,'small light')}${oceanButton('Remove','inbox-remove',x.id,'small light')}</div></div>`).join('')||'<p class="muted">Nothing saved yet. There is no obligation to capture everything.</p>'}</div></section>`;}
// Deliberately local, optional classification. This never invokes an online AI service.
document.addEventListener('input',e=>{if(e.target?.id==='ocean-inbox-input'){oceanSessionWrite(OCEAN_BRAIN_DRAFT_KEY,e.target.value);oceanBrainDumpUpdate();}});
document.addEventListener('change',e=>{if(e.target?.id==='ocean-capture-target')oceanBrainDumpUpdate();});
document.addEventListener('click',e=>{const b=e.target.closest('#ocean-brain-use-suggestion');if(!b)return;e.preventDefault();const select=document.getElementById('ocean-capture-target'),box=document.getElementById('ocean-brain-destination'),due=document.getElementById('ocean-brain-due');if(!select)return;select.value=b.dataset.target||'inbox';if(box)box.open=true;if(due&&b.dataset.date)due.value=b.dataset.date;oceanBrainDumpUpdate();toast('Suggestion selected — review the destination before saving.');});

function oceanStudyView(){const ms=data.ocean.modules,items=data.ocean.studyItems,done=items.filter(x=>x.done).length;return headline('OPEN UNIVERSITY','Study Hub','Modules, TMAs, reading and the next smallest step.',oceanButton('+ Module','add-module'))+`<div class="grid three ocean-study-summary"><div class="card stat"><div class="label">Study modules</div><div class="number">${ms.length}</div></div><div class="card stat"><div class="label">Steps done</div><div class="number">${done} / ${items.length}</div></div><div class="card stat"><div class="label">Focus sessions</div><div class="number">${data.ocean.studySessions.length}</div></div></div><section class="card ocean-card"><h2>Modules</h2>${ms.map(m=>`<div class="ocean-row"><div><b>${esc(m.name)}</b><p class="tiny">${esc(m.code||'')} · ${esc(m.link?'Module link saved':'Add your module and assignment steps')}</p></div><div class="ocean-mini-actions">${m.link?`<a href="${esc(m.link)}" target="_blank" rel="noopener noreferrer" class="btn light small">Open OU ↗</a>`:''}${oceanButton('+ Step','add-study-step',m.id,'small')}${oceanButton('×','remove-module',m.id,'small light')}</div></div>`).join('')||'<p class="muted">Add your first module, for example “Psychology — DE100”.</p>'}${ms.length?'':oceanButton('+ Add module','add-module')}</section><section class="card ocean-card"><div class="flex-between"><h2>Assignments & study steps</h2>${oceanButton('+ Step','add-study-step')}</div>${items.slice().sort((a,b)=>Number(a.done)-Number(b.done)||(a.due||'9999').localeCompare(b.due||'9999')).map(x=>`<div class="ocean-row ${x.done?'ocean-done':''}"><div class="ocean-mini-actions">${oceanButton(x.done?'↶':'✓','toggle-study',x.id,'small light')}</div><div class="grow"><b>${esc(x.title)}</b><div class="tiny">${esc(x.module||'Study')} · ${prettyDate(x.due||'')} ${x.kind? '· '+esc(x.kind):''}</div></div>${oceanButton('Break down','break-study',x.id,'small light')}${oceanButton('×','remove-study',x.id,'small light')}</div>`).join('')||'<p class="muted">Use “+ Step” to create readings, a TMA outline, a tutorial or a submission checklist.</p>'}</section><section class="card ocean-card"><h2>Assignment starting steps</h2><p class="tiny">For a TMA: read brief → choose question → outline → sources → first draft → edit → submit. Use “Break down” on a new assignment to add these steps.</p></section>${readerSection()}`;}

// PDF Study Reader: the uploaded PDF is retained in memory only, never written to localStorage/backups.
const readerState={doc:null,fileName:'',page:1,pages:0,text:'',status:'Choose a text-based PDF to begin.',rate:1,voice:'',utterance:null,playing:false,paused:false,token:0};
function readerSection(){return `<section class="card ocean-card reader-card" id="study-reader"><div class="flex-between"><div><h2>🌊 Read along — PDF Study Reader</h2><p class="tiny">Listen and follow the words, one page at a time.</p></div><span class="tag">On-device</span></div>
<label class="reader-upload">Choose PDF from your device<input id="study-reader-file" type="file" accept="application/pdf,.pdf"></label>
<div class="reader-meta"><b id="reader-file-name">${esc(readerState.fileName||'No PDF selected')}</b><span id="reader-page-info">${readerState.pages?`Page ${readerState.page} of ${readerState.pages}`:'PDF not loaded'}</span></div>
<div class="reader-controls"><button class="btn light small" type="button" data-reader-action="prev" ${readerState.page<=1?'disabled':''}>← Page</button><button class="btn small" type="button" data-reader-action="play">▶ Read aloud</button><button class="btn light small" type="button" data-reader-action="pause">⏸ Pause / resume</button><button class="btn light small" type="button" data-reader-action="stop">■ Stop</button><button class="btn light small" type="button" data-reader-action="next" ${readerState.page>=readerState.pages?'disabled':''}>Next →</button></div>
<div class="reader-controls reader-preferences"><label>Reading speed <select class="field" id="reader-rate">${[0.75,0.9,1,1.15,1.3,1.5,1.75].map(v=>`<option value="${v}" ${readerState.rate===v?'selected':''}>${v}×</option>`).join('')}</select></label><label>Voice <select class="field" id="reader-voice"><option value="">Device default</option></select></label></div>
<p id="reader-status" class="tiny" role="status">${esc(readerState.status)}</p>
<div class="reader-text" id="reader-text" tabindex="0" aria-label="Extracted PDF text with reading highlight">${readerState.text?readerHighlightedText(readerState.text,-1):'<p class="muted">Your extracted page text will appear here. You can read and listen at the same time.</p>'}</div>
<p class="tiny">Text-based PDFs work best. Scanned/image-only PDFs need OCR first. Reading voice and precise word highlighting depend on your browser. PDF contents are not included in Everything backups or uploaded to our server. PDF extraction needs an internet connection to load the open-source PDF library.</p></section>`;}
function readerHighlightedText(text,activeIndex){const words=readerWordSpans(text);return words.map((w,i)=>`<span class="reader-word ${i===activeIndex?'reader-active':''}" data-word-index="${i}">${esc(w.text)}</span>`).join('');}
function readerWordSpans(text){const result=[];const re=/\S+\s*/g;let m;while((m=re.exec(text)))result.push({text:m[0],start:m.index});return result;}
function readerSetStatus(message){readerState.status=message;const node=document.getElementById('reader-status');if(node)node.textContent=message;}
function readerStop(){readerState.token++;readerState.playing=false;readerState.paused=false;try{window.speechSynthesis?.cancel();}catch(e){}readerState.utterance=null;}
async function readerLoadPDF(file){if(!file)return;readerStop();readerState.status='Extracting your PDF text…';readerState.fileName=file.name;readerState.doc=null;readerState.pages=0;readerState.page=1;readerState.text='';render();try{
if(file.size>80*1024*1024)throw new Error('This PDF is over 80 MB. Use a smaller copy for smoother phone performance.');
const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build/pdf.min.mjs');
pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build/pdf.worker.min.mjs';
const bytes=await file.arrayBuffer();const doc=await pdfjs.getDocument({data:new Uint8Array(bytes),useSystemFonts:true}).promise;
readerState.doc=doc;readerState.pages=doc.numPages;await readerReadPage(1);readerSetStatus('Ready. Tap Read aloud to begin.');
}catch(e){readerState.status='Unable to open PDF: '+(e?.message||'Unknown error')+'. Check your internet connection and try a text-based PDF.';render();}}
async function readerReadPage(page){if(!readerState.doc)return;readerStop();readerState.page=Math.max(1,Math.min(readerState.pages,page));const p=await readerState.doc.getPage(readerState.page);const result=await p.getTextContent();let text='';for(const item of result.items){if(!item.str)continue;text+=item.str+(item.hasEOL?'\n':' ');}readerState.text=text.replace(/ +/g,' ').replace(/\n\s+/g,'\n').trim();readerState.status=readerState.text?'Page ready.':'No extractable text on this page. It may be a scanned image requiring OCR.';render();readerPopulateVoices();}
function readerPopulateVoices(){const select=document.getElementById('reader-voice');if(!select||!window.speechSynthesis)return;const voices=window.speechSynthesis.getVoices();select.innerHTML='<option value="">Device default</option>'+voices.map((v,i)=>`<option value="${i}" ${readerState.voice===String(i)?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');}
function readerSpeak(){if(!readerState.text.trim()){readerSetStatus('Choose a PDF containing selectable text first.');return;}if(!window.speechSynthesis){readerSetStatus('This browser does not support read-aloud. Try Chrome or Edge.');return;}readerStop();readerState.playing=true;const token=readerState.token;const text=readerState.text;
// Short segments prevent mobile engines from stalling on long utterances.
const segments=[];const pattern=/[^.!?\n]+[.!?]?\s*|\n+/g;let match;while((match=pattern.exec(text))){const str=match[0];if(!str.trim())continue;for(let i=0;i<str.length;i+=240)segments.push({text:str.slice(i,i+240),offset:match.index+i});}
let index=0;function next(){if(token!==readerState.token)return;if(index>=segments.length){readerState.playing=false;readerSetStatus('Finished this page. You can move to the next one.');return;}const segment=segments[index++];const u=new SpeechSynthesisUtterance(segment.text);readerState.utterance=u;u.rate=readerState.rate;const voices=window.speechSynthesis.getVoices();if(readerState.voice!==''&&voices[Number(readerState.voice)])u.voice=voices[Number(readerState.voice)];u.onstart=()=>readerHighlightAt(segment.offset);u.onboundary=e=>{if(Number.isFinite(e.charIndex))readerHighlightAt(segment.offset+e.charIndex);};u.onend=()=>{if(token===readerState.token)next();};u.onerror=e=>{if(token===readerState.token){readerState.playing=false;readerSetStatus('Speech stopped: '+(e.error||'browser speech error'));}};try{window.speechSynthesis.speak(u);}catch(e){readerSetStatus('Cannot start speech: '+e.message);}}readerSetStatus('Reading aloud…');next();}
function readerHighlightAt(character){const words=readerWordSpans(readerState.text);let chosen=0;for(let i=0;i<words.length;i++){if(words[i].start>character)break;chosen=i;}const target=document.querySelector('#reader-text .reader-active');target?.classList.remove('reader-active');const el=document.querySelector('#reader-text [data-word-index="'+chosen+'"]');if(el){el.classList.add('reader-active');const rect=el.getBoundingClientRect(),outer=document.getElementById('reader-text')?.getBoundingClientRect();if(outer&&(rect.top<outer.top+20||rect.bottom>outer.bottom-20))el.scrollIntoView({block:'center',behavior:'smooth'});}}
async function readerAction(action){if(action==='stop'){readerStop();readerSetStatus('Stopped.');return;}if(action==='pause'){if(!readerState.playing)return;if(readerState.paused){speechSynthesis.resume();readerState.paused=false;readerSetStatus('Reading aloud…');}else{speechSynthesis.pause();readerState.paused=true;readerSetStatus('Paused.');}return;}if(action==='play'){readerSpeak();return;}if(action==='prev'||action==='next'){if(readerState.doc)await readerReadPage(readerState.page+(action==='next'?1:-1));return;}}
document.addEventListener('change',e=>{if(e.target?.id==='study-reader-file'){readerLoadPDF(e.target.files?.[0]);}if(e.target?.id==='reader-rate'){readerState.rate=Number(e.target.value)||1;}if(e.target?.id==='reader-voice'){readerState.voice=e.target.value;}});
document.addEventListener('click',e=>{const button=e.target.closest('[data-reader-action]');if(button){e.preventDefault();readerAction(button.dataset.readerAction);}});
if(window.speechSynthesis)window.speechSynthesis.addEventListener?.('voiceschanged',readerPopulateVoices);

function oceanThailandView(){const g=data.ocean.thailand,goal=Math.max(1,n(g.target)),saved=n(g.saved),remaining=Math.max(0,goal-saved),months=Math.max(1,Math.ceil((new Date(g.deadline+'T12:00:00')-new Date(today()+'T12:00:00'))/2629800000)),next=remaining/months;const check=['Research visa and stay rules','Plan health and travel insurance','Estimate accommodation costs','Budget for diving and equipment','Plan flights and emergency fund','Check university study access abroad'];return headline('YOUR HORIZON','Thailand year','A practical plan for a year abroad, with the ocean as the motivation.')+`<div class="ocean-goal-banner"><p class="eyebrow">A YEAR CLOSER TO THE SEA</p><h2>One small step toward Thailand 🌴</h2><div class="ocean-goal-progress"><span style="width:${Math.max(0,Math.min(100,saved/goal*100))}%"></span></div><div class="ocean-goal-numbers"><b>${fmtMoney(saved)} saved</b><b>${fmtMoney(goal)} goal</b></div></div><div class="grid two">${oceanCard('Savings plan',`<form id="ocean-thailand-form"><label class="input-label">Target amount (CHF)<input class="field" name="target" type="number" min="1" value="${esc(g.target)}" required></label><label class="input-label">Saved toward this goal (CHF)<input class="field" name="saved" type="number" min="0" value="${esc(g.saved)}"></label><label class="input-label">Target departure<input class="field" name="deadline" type="date" value="${esc(g.deadline)}"></label><button class="btn" type="submit">Save goal</button></form>`)}${oceanCard('Your next milestone',`<div class="ocean-large-number">${fmtMoney(remaining)}</div><p class="tiny">Remaining until your chosen goal.</p><div class="ocean-large-number">${fmtMoney(next)} <small>/ month</small></div><p class="tiny">Simple planning estimate across approximately ${months} months; excludes investment returns and changing expenses.</p>` )}</div>${oceanCard('Departure checklist',check.map((x,i)=>{const yes=g.items?.includes(x);return `<label class="ocean-check"><input type="checkbox" data-ocean-check="thailand" value="${esc(x)}" ${yes?'checked':''}><span>${esc(x)}</span></label>`;}).join('')+`<p class="tiny">These are planning prompts, not visa or legal advice. Check official rules nearer departure.</p>` )}`;}
function oceanGlanceView(){const s=oceanNextStudy(),ev=oceanNextEvent(),m=dailyMacros(),b=budgetAllowance(),g=data.ocean.thailand, tasks=oceanSoonTasks(),goal=Math.max(1,dailyTarget('water')||2000),water=waterToday();return `<div class="glance-welcome"><div><p class="eyebrow">YOUR DAY · ${prettyDate(today())}</p><h1 class="hero-title">At a glance</h1><p class="tiny">One calm place to see what matters.</p></div><img class="realistic-manta-avatar" src="./icon-192.png" alt="Smiling realistic pufferfish" width="65" height="65"></div>${wellbeingHomeCard()}<div class="ocean-glance home-glance"><section class="ocean-glance-hero"><small>✦ Your next gentle step</small><h2>${tasks[0]?esc(tasks[0].text):s?esc(s.title):'Choose one small thing'}</h2><p>${tasks[0]&&tasks[0].due?'Due '+prettyDate(tasks[0].due)+' · ':''}Just five minutes counts.</p><div class="ocean-actions"><a href="#focus" class="btn">◉ Dive In</a><a href="#inbox" class="btn secondary">🎙 Brain dump</a></div></section><div class="ocean-glance-grid"><a href="#todo"><small>✓ To Do · due</small><b>${dueCount()}</b><span class="glance-card-note">${tasks.length} still open</span></a><a href="#study"><small>▣ Study next</small><b>${s?esc(s.title):'Plan a study step'}</b></a><a href="#budget"><small>◈ Daily budget</small><b>${fmtMoney(b.perDay)}</b></a><a href="#events"><small>▦ App event (not synced)</small><b>${ev?esc(ev.title):'None planned'}</b></a><a href="#shopping"><small>▤ Shopping list</small><b>${data.extras.filter(x=>x.selected).length+data.shoppingFoods.length} items</b></a><a href="#thailand"><small>☼ Thailand savings</small><b>${Math.round(Math.max(0,n(g.saved))/Math.max(1,n(g.target))*100)}%</b></a></div><div class="glance-water"><div><b>💧 Water</b><span>${fmtNumber(water)} / ${fmtNumber(goal)} ml</span></div><div class="compact-water-actions">${btn('+250','water-250','small')}${btn('+500','water-500','small secondary')}</div></div><div class="glance-links"><a href="#activities">✨ Activity ideas <b>By energy</b></a><a href="#calm">🌊 Calm Waters <b>Settle & rest</b></a><a href="#mood">☀ Mood & sleep <b>Check in</b></a><a href="#fitness">🏋 Fitness <b>${data.fitness.sessions.length} sessions</b></a><a href="#logs">♡ Macros <b>${fmtNumber(m.calories)} kcal</b></a><a href="${googleCalendarIsAndroid()?GOOGLE_CALENDAR_ANDROID:GOOGLE_CALENDAR_WEB}" ${googleCalendarIsAndroid()?'':'target="_blank" rel="noopener noreferrer"'}>▦ Google Calendar <b>${googleCalendarIsAndroid()?'Open app ↗':'Open ↗'}</b></a></div><div class="ocean-actions glance-foot-actions"><a href="#dashboard" class="btn light">Full Today dashboard →</a><a href="#divebreak" class="btn light">🐠 Dive Break</a></div></div><p class="tiny glance-disclaimer">Events shown above are local Everything events, not Google Calendar appointments. Your Google Calendar stays the reliable source.</p>`;}

// Optional, screen-reader-friendly ocean trivia. No scores, streaks or punitive reminders.
const OCEAN_TRIVIA=[
 {animal:'🐙',title:'Three hearts!',question:'How many hearts does an octopus have?',options:['One','Two','Three'],correct:2,explanation:'An octopus has three hearts: two move blood to its gills, and one circulates it around its body.',source:'https://www.noaa.gov/stories/love-is-in-air-and-sea-5-facts-about-affections-of-marine-creatures'},
 {animal:'🐢',title:'A breath of fresh air',question:'How do sea turtles breathe?',options:['Through gills','With lungs at the surface','Through their shells'],correct:1,explanation:'Sea turtles are air-breathing reptiles. They come to the surface to breathe with lungs.',source:'https://www.noaa.gov/marine-life-education'},
 {animal:'🪸',title:'A living reef',question:'Coral is primarily made up of…',options:['Animals','Seaweed','Rock crystals'],correct:0,explanation:'Coral polyps are tiny animals. Many species build reefs by secreting hard skeletons.',source:'https://www.noaa.gov/marine-life-education'},
 {animal:'🐠',title:'Clownfish surprise',question:'In a clownfish group, which fish is female?',options:['All clownfish','The dominant one','Always the youngest'],correct:1,explanation:'Clownfish groups have a dominant female. A male can become female if the dominant female disappears.',source:'https://www.visitsealife.com/explore/creatures/clownfish/'},
 {animal:'🐋',title:'Ocean giant',question:'A whale shark is classified as a…',options:['Whale','Shark (fish)','Dolphin'],correct:1,explanation:'Despite its name and enormous size, the whale shark is a filter-feeding fish.',source:'https://www.fisheries.noaa.gov/species/whale-shark'}
];
let diveTriviaIndex=0,diveTriviaChoice=null,diveTriviaRevealed=false;
function diveTriviaView(){const q=OCEAN_TRIVIA[diveTriviaIndex];return headline('OCEAN PAUSE','Dive Break','A tiny marine-life moment, just for fun. No streaks, no pressure.')+`<div class="dive-trivia-layout"><section class="card dive-trivia-card"><div class="dive-trivia-kicker">🐚 Fish & diving trivia · ${diveTriviaIndex+1} of ${OCEAN_TRIVIA.length}</div><div class="dive-trivia-animal" aria-hidden="true">${q.animal}</div><h2>${esc(q.question)}</h2><div class="dive-trivia-answers" role="group" aria-label="Trivia choices">${q.options.map((option,i)=>`<button type="button" data-trivia-choice="${i}" class="dive-trivia-answer ${diveTriviaChoice===i?'selected':''}" aria-pressed="${diveTriviaChoice===i}">${esc(option)}</button>`).join('')}</div><div class="dive-trivia-controls"><button type="button" class="btn" data-trivia-action="reveal">Reveal answer</button><button type="button" class="btn light" data-trivia-action="next">Another fish fact →</button></div>${diveTriviaRevealed?`<div class="dive-trivia-result" role="status"><b>${esc(q.title)}</b><p>${esc(q.explanation)}</p><a target="_blank" rel="noopener noreferrer" href="${esc(q.source)}">Read more about this marine fact ↗</a></div>`:''}</section><section class="card ocean-card dive-breath-card"><h2>Take a sea-sized pause 🌊</h2><p>Look away from your screen, relax your shoulders and notice one thing around you. You don't need to earn a break.</p><a href="#focus" class="btn secondary">Return to Dive In</a></section></div>`;}
document.addEventListener('click',e=>{const selected=e.target.closest('[data-trivia-choice]');if(selected){diveTriviaChoice=Number(selected.dataset.triviaChoice);render();return;}const button=e.target.closest('[data-trivia-action]');if(!button)return;e.preventDefault();if(button.dataset.triviaAction==='next'){let next=Math.floor(Math.random()*OCEAN_TRIVIA.length);if(next===diveTriviaIndex)next=(next+1)%OCEAN_TRIVIA.length;diveTriviaIndex=next;diveTriviaChoice=null;diveTriviaRevealed=false;}else if(button.dataset.triviaAction==='reveal'){diveTriviaRevealed=true;}render();});

const GOOGLE_CALENDAR_WEB='https://calendar.google.com/calendar/u/0/r';
const GOOGLE_CALENDAR_ANDROID='intent://calendar.google.com/calendar/u/0/r#Intent;scheme=https;package=com.google.android.calendar;S.browser_fallback_url=https%3A%2F%2Fcalendar.google.com%2Fcalendar%2Fu%2F0%2Fr;end';
function googleCalendarIsAndroid(){return /Android/i.test(navigator.userAgent||'');}
function googleCalendarLink(label,cssClass='btn'){return googleCalendarIsAndroid()?`<a class="${cssClass}" href="${GOOGLE_CALENDAR_ANDROID}">${label}</a>`:`<a class="${cssClass}" href="${GOOGLE_CALENDAR_WEB}" target="_blank" rel="noopener noreferrer">${label}</a>`;}
function oceanCalendarView(){return headline('YOUR RELIABLE CALENDAR','Google Calendar','Your real appointments and deadlines remain in Google Calendar — Everything does not store or synchronize them.')+`<section class="card ocean-card"><h2>Open your calendar</h2><p>On your Samsung, try opening the installed Google Calendar app directly. On your Lenovo, use the browser.</p><div class="ocean-actions">${googleCalendarLink(googleCalendarIsAndroid()?'📅 Open Google Calendar app':'📅 Open Google Calendar') }<a class="btn secondary" href="${GOOGLE_CALENDAR_WEB}" target="_blank" rel="noopener noreferrer">Open in browser ↗</a></div><p class="tiny">${googleCalendarIsAndroid()?'The first button asks Android/Chrome to open Google Calendar if your device permits it. If it remains in the browser, check Android Settings → Apps → Calendar → Set as default → Open supported links.':'On Android, a separate app-opening button appears; app opening depends on browser and Android link settings.'}</p><p class="tiny">Your calendar stays in Google. Everything doesn’t copy, edit or synchronize its events.</p></section><section class="card ocean-card"><h2>Study and life dates</h2><p>Continue managing OU tutorials, assignment dates and personal appointments in Google Calendar. Everything’s study tasks are planning aids, not a replacement for real calendar reminders.</p><p class="tiny">If you want to verify app launching on your phone, open this GitHub Pages app in Chrome and try the first shortcut. Android may still choose the browser.</p></section>`;}

function oceanRenderAndSave(){save();render();}
function oceanBreakdown(title,module='',date=''){const steps=['Open the assignment or task','Spend 5 minutes identifying the first action','Do one small part','Check what comes next'];for(const label of steps)data.ocean.studyItems.push({id:id(),title:label+' — '+title,module:module||'Small steps',due:date||today(),kind:'step',done:false});save();toast('Four manageable steps added to Study Hub.');navigate('study');}
let oceanTimerEnd=0,oceanTimerInterval=null,oceanTimerRemaining=300;
function oceanUpdateTimer(){const node=document.getElementById('ocean-timer');if(!node)return;const v=Math.max(0,oceanTimerEnd?Math.ceil((oceanTimerEnd-Date.now())/1000):oceanTimerRemaining);node.textContent=String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');if(oceanTimerEnd&&v===0){clearInterval(oceanTimerInterval);oceanTimerInterval=null;oceanTimerEnd=0;data.ocean.studySessions.push({date:new Date().toISOString(),minutes:Math.round(oceanTimerRemaining/60)});save();toast('Focus session complete. A little progress counts.');}}
function oceanModal(title,fields,onSave){modal(title,fields,onSave);}
function oceanAction(action,key){let x;switch(action){case'quick-inbox':navigate('inbox');document.getElementById('ocean-inbox-input')?.focus();break;case'theme-ocean':data.ocean.theme='ocean';document.body.classList.add('ocean-theme');oceanRenderAndSave();break;case'theme-classic':data.ocean.theme='classic';document.body.classList.remove('ocean-theme');oceanRenderAndSave();break;case'capacity':data.ocean.capacity=key;data.wellbeing.preferences.energy=key;oceanRenderAndSave();break;case'complete-task':onAction('toggle-task',key);break;case'next-task':{const ts=oceanSoonTasks();const i=ts.findIndex(x=>x.id===data.ocean.focusTask);data.ocean.focusTask=ts[(i+1)%ts.length]?.id||'';data.ocean.focusTaskSelectedDate=today();oceanRenderAndSave();break;}case'break-task':x=data.todo.find(t=>t.id===key);if(x)oceanBreakdown(x.text,'Personal',x.due);break;case'break-study':x=data.ocean.studyItems.find(t=>t.id===key);if(x)oceanBreakdown(x.title,x.module,x.due);break;case'timer-2':case'timer-5':case'timer-25':clearInterval(oceanTimerInterval);oceanTimerRemaining=(action==='timer-2'?2:action==='timer-5'?5:25)*60;oceanTimerEnd=Date.now()+oceanTimerRemaining*1000;oceanTimerInterval=setInterval(oceanUpdateTimer,300);oceanUpdateTimer();break;case'timer-pause':if(oceanTimerEnd)oceanTimerRemaining=Math.max(0,Math.ceil((oceanTimerEnd-Date.now())/1000));oceanTimerEnd=0;clearInterval(oceanTimerInterval);oceanUpdateTimer();break;
case'inbox-remove':data.ocean.inbox=data.ocean.inbox.filter(x=>x.id!==key);oceanRenderAndSave();break;
case'inbox-task':x=data.ocean.inbox.find(x=>x.id===key);if(x){data.todo.push({id:id(),text:x.text,due:today(),frequency:'one-time',color:'none',completed:false});data.ocean.inbox=data.ocean.inbox.filter(y=>y.id!==key);oceanRenderAndSave();toast('Moved to To Do.');}break;
case'inbox-note':x=data.ocean.inbox.find(x=>x.id===key);if(x){data.notes.push({id:id(),title:x.text.slice(0,70),type:'text',content:x.text,color:'none',items:[],updatedAt:new Date().toISOString()});data.ocean.inbox=data.ocean.inbox.filter(y=>y.id!==key);oceanRenderAndSave();toast('Saved as a note.');}break;
case'add-module':oceanModal('Add Open University module',[inputField('name','Module name','','text',{required:true}),inputField('code','Module code (optional)'),inputField('link','Module website URL (optional)')],o=>{if(!o.name.trim())return false;data.ocean.modules.push({id:id(),name:o.name.trim(),code:o.code.trim(),link:/^https:\/\//.test(o.link)?o.link:''});});break;
case'remove-module':if(confirm('Remove this module? Its study steps will remain.')){data.ocean.modules=data.ocean.modules.filter(x=>x.id!==key);oceanRenderAndSave();}break;
case'add-study-step':{const mod=data.ocean.modules.find(x=>x.id===key);oceanModal('Add study step',[inputField('title','One specific action','','text',{required:true}),inputField('module','Module',mod?.name||''),inputField('kind','Type','reading','select',{choices:['reading','TMA','tutorial','revision','step','other']}),inputField('due','Due date',today(),'date')],o=>{if(!o.title.trim())return false;data.ocean.studyItems.push({id:id(),title:o.title.trim(),module:o.module,kind:o.kind,due:o.due,done:false});});break;}
case'toggle-study':x=data.ocean.studyItems.find(x=>x.id===key);if(x){x.done=!x.done;oceanRenderAndSave();}break;
case'remove-study':if(confirm('Remove this study step?')){data.ocean.studyItems=data.ocean.studyItems.filter(x=>x.id!==key);oceanRenderAndSave();}break;



}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ocean-action]');if(!b)return;e.preventDefault();oceanAction(b.dataset.oceanAction,b.dataset.id||'');});
// Date detection runs locally; the user approves the suggested date before saving.
function quickTaskSuggestedDate(text){const t=String(text||'').toLowerCase();
 const iso=t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);if(iso&&safeDate(iso[0]))return iso[0];
 if(/\b(today|heute)\b/.test(t))return today();
 if(/\b(tomorrow|morgen)\b/.test(t))return shiftDate(today(),1);
 const weekdays={sunday:0,monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6,sonntag:0,montag:1,dienstag:2,mittwoch:3,donnerstag:4,freitag:5,samstag:6};
 const match=t.match(/\b(?:next |nächsten |am )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/);
 if(match){const day=weekdays[match[1]],now=new Date(today()+'T12:00:00'),delta=(day-now.getDay()+7)%7||7;return shiftDate(today(),delta);}
 return null;
}
document.addEventListener('input',e=>{if(e.target?.id!=='quick-task-text')return;const suggestion=quickTaskSuggestedDate(e.target.value);const due=document.getElementById('quick-task-due'),hint=document.getElementById('quick-task-date-hint');if(due&&hint&&suggestion){due.value=suggestion;hint.textContent='Suggested from your words — please confirm or change.';}else if(hint){hint.textContent='No date detected — choose any due date.';}});
document.addEventListener('submit',e=>{if(e.target?.id==='ocean-home-task-form'){e.preventDefault();const text=document.getElementById('ocean-home-task-text')?.value||'';const target=document.getElementById('ocean-home-capture-target')?.value||'inbox';if(oceanCaptureSave(target,text))render();return;}});
document.addEventListener('submit',e=>{if(e.target?.id==='ocean-inbox-form'){e.preventDefault();if(oceanSpeechActive)oceanStopSpeech();const txt=document.getElementById('ocean-inbox-input')?.value||'';const target=document.getElementById('ocean-capture-target')?.value||'inbox';const due=document.getElementById('ocean-brain-due')?.value||'';if(oceanCaptureSave(target,txt,due)){oceanSessionWrite(OCEAN_BRAIN_DRAFT_KEY,'');if(target==='todo'&&oceanCaptureDefaultTarget==='todo'){location.hash='#todo';}else render();}}if(e.target?.id==='ocean-thailand-form'){e.preventDefault();const f=new FormData(e.target),g=data.ocean.thailand;g.target=Math.max(1,n(f.get('target')));g.saved=Math.max(0,n(f.get('saved')));g.deadline=safeDate(f.get('deadline'))||g.deadline;oceanRenderAndSave();toast('Thailand goal saved.');}});
document.addEventListener('change',async e=>{if(e.target?.matches('[data-ocean-check="thailand"]')){const key=e.target.value,items=new Set(data.ocean.thailand.items||[]);e.target.checked?items.add(key):items.delete(key);data.ocean.thailand.items=[...items];save();}});

// Fitness: trainer's screenshot-derived starting targets, all editable.
// Stored in the same private data object and JSON Full Backup as every other section.
const FITNESS_STARTER=[
 ['Climbmill',1,0,0,10,'min'],
 ['Machine Supported Pull Ups Neutral Grip',4,5,37,0,'kg (machine setting)'],
 ['Cable Row Close',4,5,50,0,'kg'],
 ['Kettlebell Shoulder Press',3,5,12,0,'kg'],
 ['Push Ups Close',2,12,0,0,'bodyweight'],
 ['Machine Chest Press',4,5,18,0,'kg'],
 ['Barbell Squats',1,20,20,0,'kg'],
 ['Machine Leg Press',4,5,112,0,'kg'],
 ['Wall Sit',1,0,0,3,'min'],
 ['Plate Loaded Hip Thrusts',4,5,60,0,'kg'],
 ['Plate Loaded Crunch Seated',4,5,10,0,'kg']
];
function fitnessPlan(){
 if(!data.fitness.initialized){
  data.fitness.plan=FITNESS_STARTER.map(([name,sets,reps,weight,minutes,unit])=>({id:id(),name,sets,reps,weight,minutes,unit}));data.fitness.initialized=true;save();
 }
 return data.fitness.plan;
}
function fitnessTarget(e){return e.minutes>0?`${fmtNumber(e.sets)} set${e.sets===1?'':'s'} · ${fmtNumber(e.minutes)} min`:`${fmtNumber(e.sets)} set${e.sets===1?'':'s'} · ${fmtNumber(e.reps)} reps${e.weight?` · ${fmtNumber(e.weight,1)} ${esc(e.unit||'kg')}`:''}`;}
function fitnessDraft(){if(!data.fitness.draft)return null;return data.fitness.draft;}
function fitnessRecent(){return data.fitness.sessions.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.createdAt).localeCompare(String(a.createdAt)));}
let fitnessProgressSelected='';
function fitnessView(){const plan=fitnessPlan(),draft=fitnessDraft(),history=fitnessRecent(),strength=history.filter(x=>x.type==='strength').length,spin=history.filter(x=>x.type==='spinning').length;
 const rows=plan.map((x,i)=>`<div class="fitness-exercise"><div class="fitness-exercise-num">${i+1}</div><div class="fitness-exercise-info"><strong>${esc(x.name)}</strong><small>${fitnessTarget(x)}</small>${fitnessPreviousSummary(x)?`<small class="fitness-last-time">Last time: ${fitnessPreviousSummary(x)}</small>`:''}</div><div class="fitness-exercise-actions"><button type="button" class="btn small light" data-fitness-action="edit-exercise" data-id="${esc(x.id)}">Edit</button><button type="button" class="btn small light" data-fitness-action="remove-exercise" data-id="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">×</button></div></div>`).join('');
 return headline('MOVEMENT & TRAINING','Fitness','Your trainer’s workout, spinning and completed sessions — one place, no pressure.')+`<section class="card fitness-top"><div class="fitness-summary-grid"><div><small>Strength sessions</small><b>${strength}</b></div><div><small>Spinning sessions</small><b>${spin}</b></div><div><small>Last workout</small><b>${history[0]?prettyDate(history[0].date):'Not logged'}</b></div></div><div class="fitness-primary-actions"><button class="btn" type="button" data-fitness-action="${draft?'resume':'start'}">${draft?'▶ Continue workout':'▶ Start strength workout'}</button><button class="btn secondary" type="button" data-fitness-action="log-spinning">🚲 Log spinning</button><button class="btn light" type="button" data-fitness-action="repeat" ${history.some(x=>x.type==='strength')?'':'disabled'}>↻ Repeat last strength</button></div><p class="tiny">Your trainer’s original targets are prefilled from your screenshots. Edit them if your trainer changes the plan. We don’t estimate calories or Activity Points.</p></section>
 ${draft?`<section class="card fitness-draft-banner"><strong>Workout in progress</strong><span>${draft.items.filter(x=>x.done).length} of ${draft.items.length} exercises marked complete</span><button class="btn small" type="button" data-fitness-action="resume">Continue →</button></section>`:''}
 <section class="card fitness-plan"><div class="flex-between fitness-title-row"><div><h2>4×5 Drop Sets · Trainer plan</h2><p class="tiny">11 exercises from your screenshots; adjustable starting targets.</p></div><button class="btn small secondary" type="button" data-fitness-action="add-exercise">+ Exercise</button></div>${rows||'<p class="muted">No exercises in the plan. Add one to get started.</p>'}</section>
 ${fitnessProgressView()}<section class="card fitness-history"><div class="flex-between"><h2>Workout history</h2><span class="tag accent">${history.length} logged</span></div>${history.length?history.slice(0,20).map(x=>`<div class="fitness-history-row"><div><strong>${x.type==='spinning'?'🚲 Spinning':'🏋 Strength workout'}</strong><small>${prettyDate(x.date)} · ${x.type==='spinning'?`${fmtNumber(x.minutes)} min${x.intensity?' · '+esc(x.intensity):''}`:`${x.items.filter(v=>v.done).length}/${x.items.length} exercises`}${x.notes?' · '+esc(x.notes):''}</small></div><button class="btn small light" type="button" data-fitness-action="view-session" data-id="${esc(x.id)}">View</button><button class="btn small light" type="button" data-fitness-action="delete-session" data-id="${esc(x.id)}" aria-label="Delete session">×</button></div>`).join(''):'<p class="muted">No sessions logged yet. Start with a workout or log a spinning class whenever you’re ready.</p>'}</section><p class="notice">Workout entries are saved only on this device until you export a Full Backup. This is a personal log, not a live sync with your trainer or gym app.</p>`;}
function fitnessStart(){const existing=fitnessDraft();if(!existing){const plan=fitnessPlan();if(!plan.length){toast('Add an exercise to your plan first.');return;}data.fitness.draft={date:today(),startedAt:new Date().toISOString(),notes:'',items:plan.map(e=>({...e,done:false}))};save();}fitnessShowSession();}
function fitnessShowSession(){const draft=fitnessDraft();if(!draft)return;DIALOG_CONTENT.innerHTML=`<h2>Log your workout</h2><p class="tiny">Tick what you completed and edit actual numbers. Nothing is logged as complete until you save this session.</p><label class="input-label">Workout date<input class="field" name="fitness-date" type="date" value="${esc(draft.date||today())}"></label><div class="fitness-session-items">${draft.items.map((x,i)=>`<div class="fitness-session-row" data-fitness-item="${i}"><label class="fitness-item-check"><input type="checkbox" name="fitness-done-${i}" ${x.done?'checked':''}><span>${esc(x.name)}</span></label>${fitnessPreviousSummary(x)?`<p class="fitness-last-time tiny">Previous session: ${fitnessPreviousSummary(x)}</p>`:''}<div class="fitness-numbers"><label>Sets<input class="field" name="fitness-sets-${i}" type="number" min="0" step="1" value="${esc(x.sets)}"></label>${x.minutes?`<label>Minutes<input class="field" name="fitness-minutes-${i}" type="number" min="0" step="any" value="${esc(x.minutes)}"></label>`:`<label>Reps<input class="field" name="fitness-reps-${i}" type="number" min="0" step="1" value="${esc(x.reps)}"></label><label>${x.unit==='bodyweight'?'Weight (kg; optional)':x.unit==='kg (machine setting)'?'Machine setting (kg)':'Weight (kg)'}<input class="field" name="fitness-weight-${i}" type="number" min="0" step="any" value="${esc(x.weight||0)}"></label>`}</div></div>`).join('')}</div><label class="input-label">Notes (optional)<textarea class="field" name="fitness-notes" rows="2">${esc(draft.notes||'')}</textarea></label><p class="tiny">The machine-assisted pull-up 37 kg is recorded as a machine setting, not necessarily a lifted weight.</p><div class="dialog-actions fitness-session-actions"><button type="button" class="btn light" id="fitness-save-draft">Save draft</button><button type="button" class="btn light" id="fitness-discard">Discard</button><button type="submit" class="btn" id="fitness-finish">Finish & save session</button></div>`;
 const read=()=>{const date=DIALOG_CONTENT.querySelector('[name="fitness-date"]').value;if(!safeDate(date)){toast('Choose a valid workout date.');return false;}draft.date=date;draft.notes=DIALOG_CONTENT.querySelector('[name="fitness-notes"]').value.trim();draft.items.forEach((x,i)=>{const get=name=>Number(DIALOG_CONTENT.querySelector(`[name="fitness-${name}-${i}"]`)?.value||0);x.done=DIALOG_CONTENT.querySelector(`[name="fitness-done-${i}"]`).checked;x.sets=Math.max(0,Math.round(get('sets')));if(x.minutes)x.minutes=Math.max(0,get('minutes'));else{x.reps=Math.max(0,Math.round(get('reps')));x.weight=Math.max(0,get('weight'));}});return true;};
 EDIT_FORM.onsubmit=e=>{e.preventDefault();if(!read())return;const allDone=draft.items.filter(x=>x.done).length;if(!allDone&&!confirm('No exercises checked. Save this workout anyway?'))return;data.fitness.sessions.push({id:id(),type:'strength',date:draft.date,items:draft.items.map(x=>({...x})),notes:draft.notes,createdAt:new Date().toISOString()});data.fitness.draft=null;save();DIALOG.close();render();toast('Workout saved in Fitness history.');};
 DIALOG_CONTENT.querySelector('#fitness-save-draft').onclick=()=>{if(read()){save();DIALOG.close();render();toast('Workout draft saved.');}};
 DIALOG_CONTENT.querySelector('#fitness-discard').onclick=()=>{if(confirm('Discard this unfinished workout?')){data.fitness.draft=null;save();DIALOG.close();render();}};
 DIALOG.showModal();}
function fitnessEditExercise(x){const prior=x||{id:id(),name:'',sets:3,reps:10,weight:0,minutes:0,unit:'kg'};modal(x?'Edit exercise':'Add exercise',[
 inputField('name','Exercise name',prior.name,'text',{required:true,wide:true}),inputField('sets','Sets',prior.sets,'number'),inputField('reps','Reps per set (0 for timed)',prior.reps,'number'),inputField('weight','Weight / machine setting (kg)',prior.weight,'number',{step:'any'}),inputField('minutes','Minutes for timed exercise',prior.minutes,'number',{step:'any'}),inputField('unit','Type / unit',prior.unit,'select',{choices:['kg','kg (machine setting)','bodyweight','min']})],v=>{if(!v.name.trim()){toast('Enter an exercise name.');return false;}const next={id:prior.id,name:v.name.trim(),sets:Math.max(0,Math.round(v.sets)),reps:Math.max(0,Math.round(v.reps)),weight:Math.max(0,v.weight),minutes:Math.max(0,v.minutes),unit:v.unit};const i=data.fitness.plan.findIndex(y=>y.id===prior.id);if(i>=0)data.fitness.plan[i]=next;else data.fitness.plan.push(next);toast('Exercise saved.');});}
function fitnessSpinning(){modal('Log spinning',[
 inputField('date','Date',today(),'date'),inputField('minutes','Duration (minutes)',45,'number',{step:'any'}),inputField('intensity','How did it feel?','Moderate','select',{choices:['Easy','Moderate','Hard','Very hard']}),inputField('notes','Notes (optional)','','textarea',{wide:true})],v=>{if(!safeDate(v.date)||v.minutes<=0){toast('Choose a valid date and duration.');return false;}data.fitness.sessions.push({id:id(),type:'spinning',date:v.date,minutes:v.minutes,intensity:v.intensity,notes:v.notes.trim(),createdAt:new Date().toISOString()});toast('Spinning session saved.');});}
function fitnessSessionDetails(x){if(!x)return;DIALOG_CONTENT.innerHTML=`<h2>${x.type==='spinning'?'Spinning':'Strength workout'} · ${prettyDate(x.date)}</h2>${x.type==='spinning'?`<p>${fmtNumber(x.minutes)} minutes · ${esc(x.intensity||'Not rated')}</p>`:`<div class="fitness-session-items">${x.items.map(y=>`<p class="fitness-log-line">${y.done?'✓':'○'} <b>${esc(y.name)}</b> — ${fitnessTarget(y)}</p>`).join('')}</div>`}${x.notes?`<p class="tiny">Notes: ${esc(x.notes)}</p>`:''}<div class="dialog-actions"><button type="button" id="fitness-close" class="btn light">Close</button></div>`;EDIT_FORM.onsubmit=e=>e.preventDefault();DIALOG_CONTENT.querySelector('#fitness-close').onclick=()=>DIALOG.close();DIALOG.showModal();}
document.addEventListener('change',e=>{if(e.target?.id==='fitness-progress-select'){fitnessProgressSelected=e.target.value;render();}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fitness-action]');if(!b)return;e.preventDefault();const key=b.dataset.id,act=b.dataset.fitnessAction;if(act==='start'||act==='resume')fitnessStart();if(act==='log-spinning')fitnessSpinning();if(act==='repeat')fitnessRepeatLast();if(act==='add-exercise')fitnessEditExercise();if(act==='edit-exercise')fitnessEditExercise(data.fitness.plan.find(x=>x.id===key));if(act==='remove-exercise'&&confirm('Remove this exercise from the plan? Saved workout history is kept.')){data.fitness.plan=data.fitness.plan.filter(x=>x.id!==key);save();render();}if(act==='view-session')fitnessSessionDetails(data.fitness.sessions.find(x=>x.id===key));if(act==='delete-session'&&confirm('Delete this logged workout?')){data.fitness.sessions=data.fitness.sessions.filter(x=>x.id!==key);save();render();}});

// Everything Ocean v5.7: gentle, opt-in wellbeing tools. No external services or trackers.
const WB_MOODS=[['great','😄','Great'],['good','🙂','Good'],['okay','😐','Okay'],['low','😔','Low'],['uneasy','😟','Uneasy']];
const WB_ACTIVITY_CATALOG=[
 {id:'fantasy',name:'Read a fantasy book',icon:'📖',energy:'low',minutes:15,place:'tram',category:'Cozy'},
 {id:'audiobook',name:'Listen to an audiobook',icon:'🎧',energy:'low',minutes:10,place:'tram',category:'Cozy'},
 {id:'movie',name:'Watch a comforting film',icon:'🎬',energy:'low',minutes:90,place:'home',category:'Rest'},
 {id:'music',name:'Listen to a favourite album',icon:'🎵',energy:'low',minutes:15,place:'any',category:'Rest'},
 {id:'sketch',name:'Sketch or colour for fun',icon:'🎨',energy:'low',minutes:10,place:'home',category:'Creative'},
 {id:'oceanpause',name:'Take a short ocean pause',icon:'🐡',energy:'low',minutes:5,place:'any',category:'Rest'},
 {id:'journal',name:'Write a few lines in a journal',icon:'✍️',energy:'low',minutes:5,place:'tram',category:'Creative'},
 {id:'shortwalk',name:'Go for a gentle walk',icon:'🚶',energy:'medium',minutes:15,place:'outdoors',category:'Movement'},
 {id:'library',name:'Visit the library or a bookshop',icon:'📚',energy:'medium',minutes:45,place:'outdoors',category:'Explore'},
 {id:'yoga',name:'Try some gentle stretching',icon:'🧘',energy:'medium',minutes:10,place:'home',category:'Movement'},
 {id:'cook',name:'Make a simple meal',icon:'🍲',energy:'medium',minutes:30,place:'home',category:'Creative'},
 {id:'photowalk',name:'Go for a photo walk',icon:'📸',energy:'medium',minutes:30,place:'outdoors',category:'Explore'},
 {id:'hobby',name:'Spend time on a hobby project',icon:'🧵',energy:'medium',minutes:25,place:'home',category:'Creative'},
 {id:'gym',name:'Go to the gym',icon:'🏋️',energy:'high',minutes:60,place:'outdoors',category:'Movement'},
 {id:'spinning',name:'Take a spinning class',icon:'🚴',energy:'high',minutes:45,place:'outdoors',category:'Movement'},
 {id:'hike',name:'Try a longer walk or hike',icon:'🥾',energy:'high',minutes:90,place:'outdoors',category:'Movement'},
 {id:'newplace',name:'Explore somewhere new',icon:'🗺️',energy:'high',minutes:60,place:'outdoors',category:'Explore'},
 {id:'dance',name:'Put on music and dance',icon:'💃',energy:'high',minutes:15,place:'home',category:'Movement'}
];
let wbSuggestionShift=0,wbCalmType='orient',wbCalmStep=0,oceanShowAvoidedCalm=false;
const WB_CALM={
 orient:{icon:'🪟',label:'Find your bearings',subtitle:'An easy grounding exercise',steps:['Look around and name three things that tell you where you are right now.','Feel the support of the chair or floor beneath you, if that feels comfortable.','Notice one colour, one shape, and one sound in your surroundings.','You can stop here. Notice whether anything feels even slightly different.']},
 senses:{icon:'🌿',label:'5–4–3–2–1 grounding',subtitle:'Return to your surroundings',steps:['Name five things you can see.','Find four things you can physically feel.','Listen for three sounds.','Notice two smells, or two things you like to smell.','Notice one taste, or name a taste you enjoy. Finish whenever you wish.']},
 breathe:{icon:'🌬️',label:'Gentle breathing',subtitle:'A soft, optional pace',steps:['Settle comfortably. You can keep your eyes open. If focusing on your breath is unpleasant, switch to grounding.','Try breathing in naturally for about four counts and out gently for about six. Never strain or hold your breath.','Continue at your own comfortable pace for a few cycles. Slower is not always better.','Return to ordinary breathing. Choose whether you would like to move on or finish.']},
 meditation:{icon:'🧘',label:'A short mindful pause',subtitle:'Notice without needing to change anything',steps:['Find one point of contact — your feet, the seat, or an object in your hands.','Look at or notice something steady in your environment. Thoughts can come and go.','If you become distracted, kindly return to that point of contact. There is no need to empty your mind.','Notice how you feel now. You can end at any moment.']},
 sleep:{icon:'🌙',label:'Gentle bedtime wind-down',subtitle:'Quiet your evening',steps:['If possible, lower the lights and put away anything that feels too stimulating.','Unclench your jaw and relax your shoulders, only as much as is comfortable.','Notice where the bed or chair supports you. Let your body rest without trying to force sleep.','If your mind is busy, write down one thing for tomorrow. Rest is still worthwhile even if sleep takes time.']},
 release:{icon:'🤲',label:'Release some tension',subtitle:'No breathwork required',steps:['Find a comfortable position and keep your eyes open if you prefer.','Gently press your feet into the floor, then release. Notice the support beneath you.','Slowly roll your shoulders or stretch your hands, without pushing into discomfort.','Look around the room and choose something pleasant or neutral to focus on.']}
};
function wbCheckins(){return data.wellbeing.checkins.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));}
function wbToday(){return data.wellbeing.checkins.find(x=>x.date===today())||null;}
function wbMoodName(m){return WB_MOODS.find(x=>x[0]===m)?.[2]||'Not recorded';}
function wbMoodEmoji(m){return WB_MOODS.find(x=>x[0]===m)?.[1]||'🌊';}
function wbActivityLibrary(){return [...WB_ACTIVITY_CATALOG,...data.wellbeing.customActivities.filter(x=>x&&x.name&&x.id).map(x=>({...x,icon:'✨',category:'My hobbies'}))];}
function wbSuggestions(){const p=data.wellbeing.preferences,all=wbActivityLibrary(),time=p.time==='any'?Infinity:Number(p.time)||30,energy=p.energy||'medium',place=p.place||'any';let matching=all.filter(x=>x.energy===energy&&(x.minutes<=time||time===Infinity)&&(place==='any'||x.place==='any'||x.place===place));if(!matching.length)matching=all.filter(x=>x.energy===energy&&(place==='any'||x.place==='any'||x.place===place));if(!matching.length)matching=all.filter(x=>x.energy===energy);const score=x=>data.wellbeing.activities.filter(a=>a.activityId===x.id).reduce((sum,a)=>sum+(a.felt==='Helped'?2:a.felt==='Less helpful'?-2:0),0);matching.sort((a,b)=>score(b)-score(a));return matching.length?[...matching.slice(wbSuggestionShift%matching.length),...matching.slice(0,wbSuggestionShift%matching.length)]:[];}
function wellbeingHomeCard(){const c=wbToday(),p=data.wellbeing.preferences,options=wbSuggestions(),suggest=options[0];return `<section class="card wb-home"><div class="wb-home-heading"><div><p class="eyebrow">YOUR DAILY TIDE</p><h2>How are you doing today?</h2><p class="tiny">A check-in is an invitation, never a task.</p></div><a href="#mood" class="btn small light">${c?'Edit check-in':'Check in'}</a></div>${c?`<p class="wb-checkin-state"><span>${wbMoodEmoji(c.mood)}</span><b>${wbMoodName(c.mood)}</b><small>· ${esc(c.energy||'medium')} energy</small></p>`:`<p class="tiny">No check-in today. Pick what suits your capacity instead.</p>`}<div class="wb-energy-row" aria-label="Choose current energy">${[['low','🌿 Gentle'],['medium','🐠 Some energy'],['high','🌞 Plenty']].map(([value,label])=>`<button type="button" class="wb-choice ${p.energy===value?'selected':''}" data-wellbeing-action="energy" data-id="${value}" aria-pressed="${p.energy===value}">${label}</button>`).join('')}</div><div class="wb-home-suggest"><span>${suggest?.icon||'🐡'}</span><div><b>${suggest?esc(suggest.name):'Find a little space for yourself'}</b><small>${suggest?`${suggest.minutes} min · ${esc(suggest.category)}`:'It can be a quiet day.'}</small></div><a class="btn small secondary" href="#activities">More ideas →</a></div><div class="wb-home-links"><a href="#calm">🌊 Calm Waters</a><a href="#mood">📖 Check-in & journal</a></div></section>`;}
function wellbeingActivitiesView(){const p=data.wellbeing.preferences,list=wbSuggestions(),recent=data.wellbeing.activities.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5);return headline('LITTLE THINGS THAT FEEL GOOD','Activities & hobbies','Choose something that fits your energy, available time and where you are — doing nothing is also an option.')+`<section class="card wb-filters"><h2>What feels possible?</h2><p class="tiny">These filters only affect suggestions. They never change your deadlines or goals.</p><h3>Energy or capacity</h3><div class="wb-pills">${[['low','🌿 Low'],['medium','🐠 Medium'],['high','🌞 High']].map(([v,l])=>`<button class="wb-choice ${p.energy===v?'selected':''}" aria-pressed="${p.energy===v}" type="button" data-wellbeing-action="energy" data-id="${v}">${l}</button>`).join('')}</div><h3>Available time</h3><div class="wb-pills">${[['10','10 min'],['30','30 min'],['60','1 hour'],['any','Flexible']].map(([v,l])=>`<button class="wb-choice ${p.time===v?'selected':''}" aria-pressed="${p.time===v}" type="button" data-wellbeing-action="time" data-id="${v}">${l}</button>`).join('')}</div><h3>Where you are</h3><div class="wb-pills">${[['any','Anywhere'],['tram','On the tram'],['home','At home'],['outdoors','Out & about']].map(([v,l])=>`<button class="wb-choice ${p.place===v?'selected':''}" aria-pressed="${p.place===v}" type="button" data-wellbeing-action="place" data-id="${v}">${l}</button>`).join('')}</div></section><div class="section-head"><h2>Ideas for right now</h2><div class="ocean-actions"><button class="btn small light" type="button" data-wellbeing-action="shuffle">↻ More ideas</button><button class="btn small secondary" type="button" data-wellbeing-action="add-hobby">+ My hobby</button></div></div><div class="wb-activity-grid">${list.slice(0,6).map(x=>`<article class="card wb-activity"><span class="wb-activity-icon">${x.icon||'✨'}</span><div><h3>${esc(x.name)}</h3><p class="tiny">${esc(x.category||'Hobby')} · ${Math.max(1,Number(x.minutes)||10)} min</p><span class="tag">${esc(x.energy||'medium')} energy</span></div><div class="wb-activity-actions"><button class="btn small" type="button" data-wellbeing-action="log-activity" data-id="${esc(x.id)}">Log this activity</button>${String(x.id).startsWith('custom-')?`<button class="btn small light" type="button" data-wellbeing-action="remove-hobby" data-id="${esc(x.id)}" aria-label="Remove hobby">×</button>`:''}</div></article>`).join('')||'<section class="card">No matches yet. Try a more flexible time or place.</section>'}</div><section class="card wb-section"><h2>Your recent activities</h2>${recent.length?recent.map(x=>`<div class="wb-history-row"><span>${prettyDate(x.date)}</span><b>${esc(x.name)}</b><small>${esc(x.felt||'Not rated')}</small><button type="button" class="btn small light" data-wellbeing-action="delete-activity" data-id="${esc(x.id)}" aria-label="Delete entry">×</button></div>`).join(''):'<p class="tiny">Nothing logged. There are no targets or streaks to keep up.</p>'}<p class="tiny">After an activity, you can note how it felt. Everything uses your own history only to suggest possibilities, not to judge your day.</p></section>`;}
const OCEAN_SUPPORT={overwhelmed:{title:'Too much at once',tip:'You can focus on just one thing in front of you.',exercise:'orient'},disconnected:{title:'Feeling far away',tip:'Try gently identifying a familiar sight, sound, or object.',exercise:'senses'},restless:{title:'Feeling unsettled',tip:'You can try a few easy movements without forcing calm.',exercise:'release'},sleep:{title:'Trouble settling for sleep',tip:'Rest is worthwhile even if sleep does not come immediately.',exercise:'sleep'}};
let oceanSupportChoice='overwhelmed';
function oceanSupportAndComfort(){const choice=OCEAN_SUPPORT[oceanSupportChoice],tools=data.wellbeing.comfortTools||[];
 return `<section class="card wb-section"><h2>💙 What do I need right now?</h2><p class="tiny">Pick what fits, without explaining anything. You may stop at any time.</p><div class="ocean-support-grid">${Object.entries(OCEAN_SUPPORT).map(([key,x])=>`<button type="button" class="wb-choice ${oceanSupportChoice===key?'selected':''}" data-private-action="support" data-id="${key}" aria-pressed="${oceanSupportChoice===key}">${esc(x.title)}</button>`).join('')}</div><p>${esc(choice.tip)}</p><button type="button" class="btn" data-private-action="begin-support">Start a gentle exercise →</button></section>
 <section class="card wb-section"><h2>🧰 My comfort toolkit</h2><p class="tiny">Keep a few personal reminders, favourite grounding ideas, helpful contacts or comforting activities. Saved on this device and included in Full Backup.</p><form id="comfort-tool-form"><label class="input-label">Something that helps me<input class="field" name="name" maxlength="180" placeholder="A warm drink, favourite book, person to call…" required></label><label class="input-label">Optional details<textarea class="field" name="detail" rows="2" maxlength="800" placeholder="What helps, or where to find it…"></textarea></label><button class="btn" type="submit">+ Add to my toolkit</button></form>${tools.length?`<div class="row-list">${tools.map(t=>`<div class="list-row"><div class="grow"><b>${esc(t.name)}</b>${t.detail?`<p class="tiny">${esc(t.detail)}</p>`:''}</div><button type="button" class="btn small light" data-private-action="delete-tool" data-id="${esc(t.id)}" aria-label="Remove comfort item">×</button></div>`).join('')}</div>`:'<p class="tiny">Nothing added yet. You can leave this empty.</p>'}</section>`;
}
document.addEventListener('submit',e=>{if(e.target?.id!=='comfort-tool-form')return;e.preventDefault();const f=new FormData(e.target),name=String(f.get('name')||'').trim().slice(0,180),detail=String(f.get('detail')||'').trim().slice(0,800);if(!name)return;data.wellbeing.comfortTools.push({id:id(),name,detail});save();render();toast('Saved locally.');});
document.addEventListener('click',e=>{const b=e.target.closest('[data-private-action]');if(!b)return;e.preventDefault();const action=b.dataset.privateAction,key=b.dataset.id;if(action==='support'&&OCEAN_SUPPORT[key]){oceanSupportChoice=key;render();}if(action==='begin-support'){wbCalmType=OCEAN_SUPPORT[oceanSupportChoice].exercise;if(data.wellbeing.calmRatings?.[wbCalmType]==='avoid')wbCalmType=(data.wellbeing.calmRatings?.orient==='avoid'?'release':'orient');wbCalmStep=0;render();document.querySelector('.wb-guided')?.scrollIntoView({behavior:'smooth',block:'start'});}if(action==='delete-tool'){data.wellbeing.comfortTools=data.wellbeing.comfortTools.filter(x=>x.id!==key);save();render();}});
function oceanJournalInsights(){const entries=data.wellbeing.journal,checkins=data.wellbeing.checkins,activities=data.wellbeing.activities;const joined=entries.filter(j=>checkins.some(c=>c.date===j.date));const positive=activities.filter(a=>a.felt==='Helped');const positiveNames=[...new Set(positive.map(a=>a.name).filter(Boolean))].slice(0,4);const sleep=joined.map(j=>checkins.find(c=>c.date===j.date)?.sleepHours).filter(x=>x!==null&&x!==undefined&&Number.isFinite(Number(x)));const avg=sleep.length?(sleep.reduce((sum,x)=>sum+Number(x),0)/sleep.length).toFixed(1):null;
 return `<section class="card wb-section"><h2>📊 Gentle journal insights</h2><p class="tiny">Descriptive summaries from your own records, not diagnoses or claims about causes. No data is uploaded.</p><div class="wb-insights"><div class="card"><small>Journal days</small><b>${entries.length}</b></div><div class="card"><small>Days with mood check-ins</small><b>${joined.length}</b></div><div class="card"><small>Sleep on linked days</small><b>${avg?avg+' h':'—'}</b></div></div><p class="tiny">${positiveNames.length?'Activities you previously marked helpful: '+positiveNames.map(esc).join(', ')+'.':'When you log activities and mark them helpful, you can see them here.'}</p><p class="tiny">Different days are not directly comparable. There are no streaks or scores.</p></section>`;
}
function wellbeingCalmView(){const exercise=WB_CALM[wbCalmType],entries=data.wellbeing.calmSessions.slice().reverse().slice(0,4);return headline('GENTLE SUPPORT','Calm Waters','Optional ways to settle, reconnect with the present, meditate or get ready for sleep.')+oceanSupportAndComfort()+`<section class="card wb-section"><h2>Choose what helps right now</h2><p class="tiny">You can mark any exercise as helpful or choose not to see it suggested again. Nothing requires closing your eyes or focusing on your breathing.</p><div class="wb-calm-grid">${Object.entries(WB_CALM).filter(([key])=>oceanShowAvoidedCalm||data.wellbeing.calmRatings?.[key]!=='avoid').map(([key,x])=>`<button type="button" class="wb-calm-option ${wbCalmType===key?'selected':''}" data-wellbeing-action="calm-choose" data-id="${key}" aria-pressed="${wbCalmType===key}"><span>${x.icon}</span><b>${esc(x.label)}</b><small>${esc(x.subtitle)}</small></button>`).join('')}</div><button type="button" class="btn small light" data-adapt-action="show-avoided">${oceanShowAvoidedCalm?'Hide exercises I skipped':'Show skipped exercises'}</button></section><section class="card wb-guided"><p class="eyebrow">NO TIMER · YOUR PACE</p><h2>${exercise.icon} ${esc(exercise.label)}</h2><p class="tiny">Step ${wbCalmStep+1} of ${exercise.steps.length} · Keep your eyes open, change exercises or stop whenever you like.</p><div class="wb-guided-step" role="status" aria-live="polite">${esc(exercise.steps[Math.min(wbCalmStep,exercise.steps.length-1)])}</div><div class="ocean-calm-rating" role="group" aria-label="Personal preference for this exercise"><button type="button" class="btn small ${data.wellbeing.calmRatings?.[wbCalmType]==='helpful'?'secondary':'light'}" data-wellbeing-action="calm-helpful">♡ Helpful to me</button><button type="button" class="btn small ${data.wellbeing.calmRatings?.[wbCalmType]==='avoid'?'secondary':'light'}" data-wellbeing-action="calm-avoid">Not for me</button></div><div class="wb-guided-progress" aria-hidden="true">${exercise.steps.map((_,i)=>`<span class="${i<=wbCalmStep?'filled':''}"></span>`).join('')}</div><div class="ocean-actions"><button type="button" class="btn secondary" data-wellbeing-action="calm-prev" ${wbCalmStep===0?'disabled':''}>← Back</button>${wbCalmStep<exercise.steps.length-1?'<button type="button" class="btn" data-wellbeing-action="calm-next">Next step →</button>':'<button type="button" class="btn" data-wellbeing-action="calm-finish">Finish & optionally log</button>'}<button type="button" class="btn light" data-wellbeing-action="calm-stop">Stop</button></div></section><section class="card wb-section"><h2>For a calmer evening</h2><p class="tiny">A low-stimulation wind-down may be more useful than trying to force sleep. Use the sleep routine above, then optionally record how you slept under <a href="#mood" class="wb-link">Mood & sleep</a>, or write a few lines in your <a href="#mood" class="wb-link">daily check-in & journal</a>.</p><h3>Recent quiet moments</h3>${entries.length?entries.map(x=>`<p class="tiny">${prettyDate(x.date)} · ${esc(WB_CALM[x.type]?.label||x.type)}</p>`).join(''):'<p class="tiny">No sessions recorded. You may use any exercise without logging it.</p>'}<p class="tiny">These are general wellbeing exercises, not clinical treatment. If an exercise makes you uncomfortable, stop and choose something else.</p></section>`;}
// Reflective journal: one entry per date; drafts are stored inside the backup data object.
let journalActiveDate=today();
function journalDateEntry(date){return data.wellbeing.journal.find(x=>x.date===date)||null;}
function journalEditorValue(date){const old=journalDateEntry(date)||{};const draft=data.wellbeing.journalDraft;return draft?.date===date?{...old,...draft}:old;}
function wellbeingJournalView(){
 const date=safeDate(journalActiveDate)||today(),entry=journalEditorValue(date),saved=journalDateEntry(date),draft=data.wellbeing.journalDraft;
 const recent=data.wellbeing.journal.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return headline('YOUR PRIVATE PAGES','Daily journal','Write freely, reflect on a small moment, or leave a day blank. You never need to describe difficult experiences.')+`
 <section class="card wb-section ocean-journal"><div class="flex-between"><div><h2>${saved?'Edit your entry':'A little space for today'}</h2><p class="tiny">One dated entry per day · no streaks and no required prompts</p></div><button class="btn small light" type="button" data-journal-action="today">Today</button></div>
 <div class="journal-date-line"><label class="input-label" for="journal-date">Journal date<input id="journal-date" class="field" type="date" value="${esc(date)}"></label>${draft?.date===date?'<span class="tag accent">Draft saved locally</span>':''}</div>
 <form id="journal-form"><label class="input-label">A title, if you like<input class="field" maxlength="160" data-journal-draft="title" value="${esc(entry.title||'')}" placeholder="A quiet Wednesday, a good book…"></label>
 <label class="input-label">What's on your mind?<textarea class="field journal-body" rows="8" data-journal-draft="body" placeholder="Anything you want to remember about the day…">${esc(entry.body||'')}</textarea></label>
 <div class="journal-reflection-grid"><label class="input-label">What felt supportive today? (optional)<textarea class="field" rows="3" data-journal-draft="helped" placeholder="A walk, a message, being kind to myself…">${esc(entry.helped||'')}</textarea></label>
 <label class="input-label">What might I need tomorrow? (optional)<textarea class="field" rows="3" data-journal-draft="need" placeholder="Rest, a simple plan, more space…">${esc(entry.need||'')}</textarea></label></div>
 <div class="ocean-capture-bottom"><button type="submit" class="btn">${saved?'Save changes':'Save journal entry'}</button>${draft?.date===date?'<button class="btn small light" type="button" data-journal-action="discard">Discard draft</button>':''}${saved?`<button class="btn small danger" type="button" data-journal-action="delete" data-date="${esc(date)}">Delete entry</button>`:''}</div>
 <p class="tiny" role="status">Drafts auto-save on this device while you type. Full Backup includes entries and drafts. Journal text is not encrypted; anyone with access to this device or an exported JSON backup may be able to read it.</p></form></section>
 <div class="ocean-insight-toggle"><button type="button" class="btn light" data-adapt-action="toggle-journal-insights">${oceanUi().showJournalInsights?'Hide journal insights':'Show journal insights (optional)'}</button></div>${oceanUi().showJournalInsights?oceanJournalInsights():''}<section class="card wb-section ocean-journal-history"><div class="flex-between"><h2>Past entries · ${recent.length}</h2><span class="tiny">Choose a date to read or edit</span></div>${recent.length?`<div class="journal-entry-list">${recent.map(x=>`<button class="journal-entry-button" type="button" data-journal-action="open" data-date="${esc(x.date)}"><span>📖</span><span><b>${esc(x.title||prettyDate(x.date))}</b><small>${prettyDate(x.date)} · ${esc(String(x.body||x.helped||x.need||'').slice(0,125))}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>`:'<p class="tiny">Your journal is empty. You can start with just a sentence.</p>'}
 ${draft&&!recent.some(x=>x.date===draft.date)?`<button class="journal-entry-button" type="button" data-journal-action="open" data-date="${esc(draft.date)}"><span>✍</span><span><b>Continue unfinished draft</b><small>${prettyDate(draft.date)}</small></span></button>`:''}</section><div class="ocean-actions"><a href="#calm" class="btn light">🌊 Calm Waters</a><a href="#mood" class="btn light">☀ Mood & sleep</a></div>`;
}
function journalDraftUpdate(input){const date=safeDate(journalActiveDate)||today();const saved=journalDateEntry(date)||{};const existing=data.wellbeing.journalDraft?.date===date?data.wellbeing.journalDraft:{};
 data.wellbeing.journalDraft={date,title:existing.title??saved.title??'',body:existing.body??saved.body??'',helped:existing.helped??saved.helped??'',need:existing.need??saved.need??'',[input.dataset.journalDraft]:input.value,updatedAt:new Date().toISOString()};save();}
document.addEventListener('input',e=>{const input=e.target.closest('[data-journal-draft]');if(input&&(route==='journal'||route==='mood'))journalDraftUpdate(input);});
document.addEventListener('change',e=>{if(e.target?.id==='journal-date'){const chosen=safeDate(e.target.value);if(chosen){journalActiveDate=chosen;render();}}});
document.addEventListener('submit',e=>{if(e.target?.id!=='journal-form')return;e.preventDefault();const date=safeDate(journalActiveDate)||today(),form=e.target;
 const read=name=>form.querySelector(`[data-journal-draft="${name}"]`)?.value.trim()||'';
 const value={title:read('title').slice(0,160),body:read('body').slice(0,50000),helped:read('helped').slice(0,10000),need:read('need').slice(0,10000)};
 if(!Object.values(value).some(Boolean)){toast('Write a little something before saving.');return;}
 const previous=journalDateEntry(date),now=new Date().toISOString();const record={...value,id:previous?.id||id(),date,createdAt:previous?.createdAt||now,updatedAt:now};
 if(previous)Object.assign(previous,record);else data.wellbeing.journal.push(record);
 if(data.wellbeing.journalDraft?.date===date)data.wellbeing.journalDraft=null;
 if(save()){render();toast('Journal entry saved.');}
});
document.addEventListener('click',e=>{const button=e.target.closest('[data-journal-action]');if(!button)return;e.preventDefault();const action=button.dataset.journalAction,date=button.dataset.date;
 if(action==='open'&&safeDate(date)){journalActiveDate=date;render();window.scrollTo({top:0,behavior:'smooth'});return;}
 if(action==='today'){journalActiveDate=today();render();return;}
 if(action==='discard'){if(data.wellbeing.journalDraft?.date===journalActiveDate){data.wellbeing.journalDraft=null;save();render();}return;}
 if(action==='delete'&&safeDate(date)){confirmDelete('Delete this journal entry? It cannot be recovered without a backup.',()=>{data.wellbeing.journal=data.wellbeing.journal.filter(x=>x.date!==date);if(data.wellbeing.journalDraft?.date===date)data.wellbeing.journalDraft=null;});}
});
// v6.4: one dated check-in with an optional daily journal. Historical records are read in place;
// no migration or deletion of the legacy checkins/journal collections is performed.
let dailyPrefillMood='';
function wellbeingCombinedDates(){
 const dates=new Set([...data.wellbeing.checkins,...data.wellbeing.journal].map(x=>x?.date).filter(safeDate));
 if(safeDate(data.wellbeing.journalDraft?.date))dates.add(data.wellbeing.journalDraft.date);
 return [...dates].sort((a,b)=>b.localeCompare(a));
}
function wellbeingMoodView(){
 const date=safeDate(journalActiveDate)||today(),c=data.wellbeing.checkins.find(x=>x.date===date)||null,
 journal=journalEditorValue(date),storedJournal=journalDateEntry(date),draft=data.wellbeing.journalDraft?.date===date,
 p=data.wellbeing.preferences,selectedMood=dailyPrefillMood||c?.mood||'',
 dates=wellbeingCombinedDates(),recentCheckins=wbCheckins().slice(0,14),
 activities=data.wellbeing.activities.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const counts=recentCheckins.reduce((acc,x)=>(acc[x.mood]=(acc[x.mood]||0)+1,acc),{});
 const most=WB_MOODS.slice().sort((a,b)=>(counts[b[0]]||0)-(counts[a[0]]||0))[0];
 const sleepValues=recentCheckins.map(x=>Number(x.sleepHours)).filter(x=>Number.isFinite(x)&&x>0);
 const avgSleep=sleepValues.length?(sleepValues.reduce((a,b)=>a+b,0)/sleepValues.length).toFixed(1):'—';
 const hasSaved=!!(c||storedJournal);
 const moodOptions=[['','〰','Skip mood'],...WB_MOODS];
 return headline('YOUR DAILY TIDE','Daily check-in & journal','Mood and a few words are enough. Add details only when useful.')+`
 <section class="card wb-section ocean-daily-unified"><div class="flex-between"><div><h2>${date===today()?'How are you today?':'Your day · '+prettyDate(date)}</h2><p class="tiny">${hasSaved?'Your existing information is ready to edit.':'There is no obligation to track anything.'} Everything is optional.</p></div><button type="button" class="btn small light" data-daily-action="today">Today</button></div>
 <form id="wellbeing-daily-form">
  <details class="ocean-daily-date-picker" ${date===today()?'':'open'}><summary>${date===today()?'Today · choose a different date':'Editing '+esc(prettyDate(date))+' · change date'}</summary><label class="input-label ocean-daily-date-label" for="wellbeing-day-date">Day<input id="wellbeing-day-date" class="field" type="date" value="${esc(date)}" required></label></details>
  <fieldset class="ocean-daily-mood-field"><legend>How are you feeling? <span class="tiny">(optional)</span></legend>
   <input type="hidden" id="wellbeing-daily-mood" name="mood" value="${esc(selectedMood)}">
   <div class="wb-mood-face-row">${moodOptions.map(([value,emoji,label])=>`<button type="button" class="wb-mood-face ${selectedMood===value?'selected':''}" data-daily-mood="${esc(value)}" aria-pressed="${selectedMood===value}" aria-label="${esc(label)}"><span aria-hidden="true">${emoji}</span><small>${esc(label)}</small></button>`).join('')}</div>
  </fieldset>
  <div class="ocean-daily-journal-main"><div class="ocean-journal-voice-head"><label class="input-label" for="wellbeing-daily-journal">📖 Daily journal <span class="tiny">(optional)</span></label><button class="btn secondary ocean-journal-mic" id="journal-voice-toggle" type="button" aria-pressed="false" aria-label="Start journal dictation">🎙 <span>Record</span></button></div>
  <textarea class="field journal-body" id="wellbeing-daily-journal" data-journal-draft="body" rows="6" maxlength="50000" placeholder="What was today like? Start typing or tap Record…">${esc(journal.body||'')}</textarea>
  <p class="tiny ocean-journal-voice-help" id="journal-voice-status" role="status" aria-live="polite">Speak or type, then edit your words. Drafts save locally; tap Save to finish your entry.</p>
  <details class="ocean-voice-details ocean-journal-voice-details"><summary>Dictation language & privacy</summary><label class="input-label ocean-speech-lang">Language<select id="ocean-speech-language-journal" class="field"><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="de-DE">Deutsch</option></select></label><p class="tiny">Browser speech recognition may send spoken audio to the browser's transcription provider with your permission. The app does not save audio. Typing needs no speech service.</p><button type="button" class="btn small light" data-voice-action="revoke">Forget browser voice permission</button></details></div>
  <details class="ocean-daily-more" ${c?.stress||c?.sleepHours!=null||c?.note||journal.title||journal.helped||journal.need?'open':''}>
   <summary>+ Add details <span class="tiny">Energy, stress, sleep & reflection prompts</span></summary>
  <div class="ocean-daily-tracking-grid">
   <label class="input-label">Energy / capacity<select class="field" name="energy">${['low','medium','high'].map(v=>`<option value="${v}" ${(c?.energy||p.energy||'medium')===v?'selected':''}>${v[0].toUpperCase()+v.slice(1)}</option>`).join('')}</select></label>
   <label class="input-label">Stress (optional)<select class="field" name="stress">${[['','Not recorded'],['Low','Low'],['Medium','Medium'],['High','High']].map(([v,l])=>`<option value="${v}" ${(c?.stress||'')===v?'selected':''}>${l}</option>`).join('')}</select></label>
   <label class="input-label">Sleep last night (hours, optional)<input class="field" type="number" name="sleepHours" min="0" max="24" step="0.5" inputmode="decimal" value="${c?.sleepHours==null?'':esc(c.sleepHours)}" placeholder="Leave empty"></label>
  </div>
  <div class="ocean-daily-extras">
   <div class="ocean-daily-extras-grid"><label class="input-label">Journal title<input class="field" type="text" maxlength="160" data-journal-draft="title" value="${esc(journal.title||'')}" placeholder="A title, if you like"></label>
   <label class="input-label">Additional check-in notes<textarea class="field" name="note" rows="3" maxlength="2000" placeholder="Context, sensory load, body rhythms, or anything else…">${esc(c?.note||'')}</textarea></label>
   <label class="input-label">What felt supportive?<textarea class="field" data-journal-draft="helped" rows="3" maxlength="10000">${esc(journal.helped||'')}</textarea></label>
   <label class="input-label">What might I need next?<textarea class="field" data-journal-draft="need" rows="3" maxlength="10000">${esc(journal.need||'')}</textarea></label></div>
  </div>
  </details>
  <div class="ocean-capture-bottom"><button class="btn" type="submit">${hasSaved?'Save changes':'Save check-in & journal'}</button>${draft?'<span class="tag accent">Journal draft saved</span>':''}</div>
  <p class="tiny">Everything stays in local app storage and in your Full Backup. Regular JSON backups are not encrypted; choose Encrypted Full Backup for sensitive entries.</p>
 </form></section>
 <div class="ocean-daily-insights"><button type="button" class="btn small light" data-adapt-action="toggle-mood-insights">${oceanUi().showMoodInsights?'Hide':'Show'} mood and sleep insights</button><button type="button" class="btn small light" data-adapt-action="toggle-journal-insights">${oceanUi().showJournalInsights?'Hide':'Show'} journal insights</button></div>
 ${oceanUi().showMoodInsights?`<div class="wb-insights"><section class="card"><small>Recent check-ins</small><b>${recentCheckins.length}</b><span>Latest 14 entries</span></section><section class="card"><small>Most common feeling</small><b>${recentCheckins.length?`${most[1]} ${most[2]}`:'—'}</b><span>No judgement attached</span></section><section class="card"><small>Sleep recorded</small><b>${avgSleep}${avgSleep==='—'?'':' h'}</b><span>${sleepValues.length} entries</span></section></div>`:''}
 ${oceanUi().showJournalInsights?oceanJournalInsights():''}
 <section class="card wb-section ocean-daily-history"><div class="flex-between"><div><h2>Recent days</h2><p class="tiny">Check-ins and journal entries together, including older records. Tap a day to review or edit it.</p></div><span class="tag">${dates.length} saved days</span></div>
 ${dates.length?`<div class="journal-entry-list">${dates.map(d=>{const mood=data.wellbeing.checkins.find(x=>x.date===d),j=data.wellbeing.journal.find(x=>x.date===d),dr=data.wellbeing.journalDraft?.date===d?data.wellbeing.journalDraft:null,reading=dr||j;
  const details=mood?[`${mood.energy||'—'} energy`,mood.stress?mood.stress+' stress':'',mood.sleepHours!=null?`${fmtNumber(mood.sleepHours,1)} h sleep`:'' ].filter(Boolean).join(' · '):'';
  const oldNote=mood?.note||'';
  return `<button class="journal-entry-button ocean-day-history-item" type="button" data-daily-action="open" data-date="${esc(d)}" aria-label="Review ${esc(prettyDate(d))}"><span aria-hidden="true">${mood?wbMoodEmoji(mood.mood):'📖'}</span><span><b>${esc(prettyDate(d))} · ${mood?esc(wbMoodName(mood.mood)):'Journal'}</b>${details?`<small>${esc(details)}</small>`:''}${reading?.body?`<small class="ocean-day-excerpt">${esc(String(reading.body).slice(0,180))}</small>`:oldNote?`<small class="ocean-day-excerpt">${esc(String(oldNote).slice(0,180))}</small>`:reading?.title?`<small>${esc(reading.title)}</small>`:dr?'<small>Unfinished journal draft</small>':''}</span><span aria-hidden="true">›</span></button>`;}).join('')}</div>`:'<p class="tiny">Nothing recorded yet. A few words are enough, and skipping days is fine.</p>'}</section>
 <section class="card wb-section"><h2>Things that may have helped</h2>${activities.length?`<p class="tiny">Of your last ${Math.min(activities.length,20)} logged activities, ${activities.slice(0,20).filter(x=>x.felt==='Helped').length} were marked “Helped”. This is a personal observation, not proof of cause and effect.</p>`:'<p class="tiny">When you log an activity, you can optionally note how it felt.</p>'}<div class="ocean-actions"><a class="btn secondary" href="#activities">✨ Activity ideas</a><a class="btn light" href="#calm">🌊 Calm Waters</a></div></section>`;
}
function wellbeingOpenCheckin(prefillMood=''){journalActiveDate=today();dailyPrefillMood=WB_MOODS.some(x=>x[0]===prefillMood)?prefillMood:'';navigate('mood');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-daily-mood]');if(!b)return;e.preventDefault();const v=b.dataset.dailyMood;const hidden=document.getElementById('wellbeing-daily-mood');if(!hidden)return;hidden.value=v;document.querySelectorAll('[data-daily-mood]').forEach(x=>{const chosen=x.dataset.dailyMood===v;x.classList.toggle('selected',chosen);x.setAttribute('aria-pressed',String(chosen));});});
document.addEventListener('click',e=>{const b=e.target.closest('[data-daily-action]');if(!b)return;e.preventDefault();if(oceanSpeechActive)oceanStopSpeech();const a=b.dataset.dailyAction;if(a==='today'){journalActiveDate=today();dailyPrefillMood='';render();}if(a==='open'&&safeDate(b.dataset.date)){journalActiveDate=b.dataset.date;dailyPrefillMood='';render();document.querySelector('.ocean-daily-unified')?.scrollIntoView({block:'start',behavior:'instant'});}});
document.addEventListener('change',e=>{if(e.target?.id==='wellbeing-day-date'&&safeDate(e.target.value)){if(oceanSpeechActive)oceanStopSpeech();journalActiveDate=e.target.value;dailyPrefillMood='';render();}});
document.addEventListener('submit',e=>{if(e.target?.id!=='wellbeing-daily-form')return;e.preventDefault();if(oceanSpeechActive)oceanStopSpeech();
 const f=e.target,date=safeDate(f.querySelector('#wellbeing-day-date')?.value)||today(),mood=f.querySelector('#wellbeing-daily-mood')?.value||'',energy=f.elements.energy.value,
 stress=f.elements.stress.value,note=String(f.elements.note.value||'').trim().slice(0,2000),sleepRaw=f.elements.sleepHours.value.trim();
 if(!WB_MOODS.some(x=>x[0]===mood)&&mood!==''){toast('Choose a valid feeling.');return;}
 if(sleepRaw!==''&&(!Number.isFinite(Number(sleepRaw))||Number(sleepRaw)<0||Number(sleepRaw)>24)){toast('Sleep hours must be between 0 and 24.');return;}
 const read=name=>String(f.querySelector(`[data-journal-draft="${name}"]`)?.value||'').trim();
 const journalValues={title:read('title').slice(0,160),body:read('body').slice(0,50000),helped:read('helped').slice(0,10000),need:read('need').slice(0,10000)};
 const existingCheckin=data.wellbeing.checkins.find(x=>x.date===date),existingJournal=journalDateEntry(date),now=new Date().toISOString();
 const checkinWanted=Boolean(mood||stress||sleepRaw!==''||note||existingCheckin),journalWanted=Boolean(Object.values(journalValues).some(Boolean)||existingJournal);
 if(!checkinWanted&&!journalWanted){toast('Add a feeling, sleep detail, or a few journal words before saving.');return;}
 if(checkinWanted){const item={...(existingCheckin||{}),id:existingCheckin?.id||id(),date,mood,energy,stress,sleepHours:sleepRaw===''?null:Number(sleepRaw),note,createdAt:existingCheckin?.createdAt||now,updatedAt:now};
  if(existingCheckin)Object.assign(existingCheckin,item);else data.wellbeing.checkins.push(item);
  data.wellbeing.preferences.energy=energy;if(date===today())data.ocean.capacity=energy;}
 if(journalWanted){const item={...(existingJournal||{}),...journalValues,id:existingJournal?.id||id(),date,createdAt:existingJournal?.createdAt||now,updatedAt:now};
  if(existingJournal)Object.assign(existingJournal,item);else data.wellbeing.journal.push(item);}
 if(data.wellbeing.journalDraft?.date===date)data.wellbeing.journalDraft=null;
 dailyPrefillMood='';journalActiveDate=date;
 if(save()){render();toast('Your day was saved locally.');}
});
function wellbeingAddHobby(){modal('Add a hobby or activity',[
 inputField('name','What would you like to do?','','text',{required:true,wide:true}),
 inputField('energy','Energy needed','low','select',{choices:['low','medium','high']}),
 inputField('minutes','Minutes (roughly)',20,'number'),
 inputField('place','Where','any','select',{choices:['any','tram','home','outdoors']})
 ],v=>{if(!v.name.trim()||v.minutes<=0||v.minutes>1440){toast('Enter a hobby name and a duration between 1 and 1440 minutes.');return false;}data.wellbeing.customActivities.push({id:'custom-'+id(),name:v.name.trim().slice(0,100),energy:v.energy,minutes:Math.round(v.minutes),place:v.place,category:'My hobbies'});toast('Activity added to your hobby library.');});}
function wellbeingLogActivity(activity){if(!activity)return;modal('Log an activity',[
 inputField('date','Date',today(),'date'),
 inputField('minutes','Duration in minutes',activity.minutes||15,'number'),
 inputField('felt','How did it feel afterward?','Not sure','select',{choices:['Helped','About the same','Less helpful','Not sure']}),
 inputField('note','Optional note','','textarea',{wide:true})
 ],v=>{if(!safeDate(v.date)||v.minutes<=0||v.minutes>1440){toast('Select a valid date and duration.');return false;}data.wellbeing.activities.push({id:id(),activityId:activity.id,name:activity.name,date:v.date,minutes:Math.round(v.minutes),felt:v.felt,note:v.note.trim().slice(0,1000),createdAt:new Date().toISOString()});toast('Activity added to your private history.');});}
function wellbeingChooseCalm(type){if(!WB_CALM[type])return;wbCalmType=type;wbCalmStep=0;render();}
function fitnessExerciseEntries(ex){return fitnessRecent().filter(s=>s.type==='strength').flatMap(s=>(s.items||[]).filter(i=>i.done&&(i.id===ex.id||i.name===ex.name)).map(i=>({date:s.date,exercise:i})));}
function fitnessPreviousSummary(ex){const last=fitnessExerciseEntries(ex)[0];if(!last)return '';const r=last.exercise;return `${fitnessTarget(r)} · ${prettyDate(last.date)}`;}
function fitnessRepeatLast(){if(data.fitness.draft){toast('Finish or discard your current draft before repeating another workout.');return;}const last=fitnessRecent().find(x=>x.type==='strength'&&Array.isArray(x.items));if(!last){toast('Log a strength workout first.');return;}data.fitness.draft={date:today(),startedAt:new Date().toISOString(),notes:'',items:last.items.map(x=>({...x,done:false}))};save();fitnessShowSession();}
function fitnessMiniBars(entries,metricFn){const ordered=entries.slice(0,8).reverse(),nums=ordered.map(x=>Math.max(0,metricFn(x.exercise))),max=Math.max(1,...nums);return `<div class="fitness-mini-bars">${ordered.map((x,i)=>`<div class="fitness-mini-col" title="${esc(prettyDate(x.date))}: ${fmtNumber(nums[i],1)}"><div class="fitness-mini-track"><div class="fitness-mini-fill" style="height:${Math.max(4,nums[i]/max*100)}%"></div></div><small>${esc((x.date||'').slice(5))}</small><b>${fmtNumber(nums[i],1)}</b></div>`).join('')}</div>`;}
function fitnessProgressView(){const plan=fitnessPlan();if(!plan.length)return '';const selected=plan.find(x=>x.id===fitnessProgressSelected)||plan[0];const entries=fitnessExerciseEntries(selected);const timed=selected.minutes>0,bodyweight=selected.unit==='bodyweight',metric=timed?'Minutes':bodyweight?'Reps per set':selected.unit==='kg (machine setting)'?'Machine setting (kg)':'Weight (kg)';const metricFn=x=>timed?n(x.minutes):bodyweight?n(x.reps):n(x.weight);const spins=fitnessRecent().filter(x=>x.type==='spinning'&&x.minutes>0).slice(0,8).reverse();const maxSpin=Math.max(1,...spins.map(x=>n(x.minutes)));return `<section class="card wb-section fitness-progress"><h2>Progress · last time / today</h2><p class="tiny">Previous values are shown while you log a workout. These charts use only completed entries.</p><label class="input-label">Exercise<select class="field" id="fitness-progress-select">${plan.map(x=>`<option value="${esc(x.id)}" ${selected.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><p class="tiny">${esc(metric)} · ${entries.length} logged session${entries.length===1?'':'s'}</p>${entries.length?fitnessMiniBars(entries,metricFn):'<p class="tiny">No completed entries for this exercise yet.</p>'}<div class="fitness-spin-progress"><h3>🚲 Spinning history</h3><p class="tiny">Duration in minutes · ${spins.length} recent session${spins.length===1?'':'s'}</p>${spins.length?`<div class="fitness-mini-bars">${spins.map(x=>`<div class="fitness-mini-col"><div class="fitness-mini-track"><div class="fitness-mini-fill" style="height:${Math.max(4,Math.min(100,n(x.minutes)/maxSpin*100))}%"></div></div><small>${esc((x.date||'').slice(5))}</small><b>${fmtNumber(x.minutes)}m</b></div>`).join('')}</div>`:'<p class="tiny">No spinning sessions logged yet.</p>'}</div></section>`;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-wellbeing-action]');if(!b)return;e.preventDefault();const action=b.dataset.wellbeingAction,key=b.dataset.id||'',p=data.wellbeing.preferences;if(action==='checkin')return wellbeingOpenCheckin();if(action==='quick-mood')return wellbeingOpenCheckin(key);if(action==='suggest'){navigate('activities');return;}if(action==='energy'&&['low','medium','high'].includes(key)){p.energy=key;data.ocean.capacity=key;wbSuggestionShift=0;save();render();return;}if(action==='time'&&['10','30','60','any'].includes(key)){p.time=key;wbSuggestionShift=0;save();render();return;}if(action==='place'&&['any','tram','home','outdoors'].includes(key)){p.place=key;wbSuggestionShift=0;save();render();return;}if(action==='shuffle'){wbSuggestionShift++;render();return;}if(action==='add-hobby')return wellbeingAddHobby();if(action==='log-activity')return wellbeingLogActivity(wbActivityLibrary().find(x=>x.id===key));if(action==='remove-hobby'&&confirm('Remove this hobby from the suggestions? Activity history stays saved.')){data.wellbeing.customActivities=data.wellbeing.customActivities.filter(x=>x.id!==key);save();render();return;}if(action==='delete-activity'&&confirm('Delete this activity record?')){data.wellbeing.activities=data.wellbeing.activities.filter(x=>x.id!==key);save();render();return;}if(action==='delete-checkin'&&confirm('Delete this mood check-in?')){data.wellbeing.checkins=data.wellbeing.checkins.filter(x=>x.id!==key);save();render();return;}if(action==='calm-choose')return wellbeingChooseCalm(key);if(action==='calm-helpful'||action==='calm-avoid'){data.wellbeing.calmRatings[wbCalmType]=action==='calm-helpful'?'helpful':'avoid';if(action==='calm-avoid'){wbCalmType='orient'===wbCalmType?'release':'orient';wbCalmStep=0;}save();render();toast('Your comfort preference was saved.');return;}if(action==='calm-next'){wbCalmStep=Math.min(wbCalmStep+1,WB_CALM[wbCalmType].steps.length-1);render();return;}if(action==='calm-prev'){wbCalmStep=Math.max(0,wbCalmStep-1);render();return;}if(action==='calm-stop'){wbCalmStep=0;render();toast('Exercise stopped. No record saved.');return;}if(action==='calm-finish'){if(confirm('Would you like to log this quiet moment? Cancel to finish without recording.')){data.wellbeing.calmSessions.push({id:id(),type:wbCalmType,date:today(),createdAt:new Date().toISOString()});save();toast('Quiet moment saved.');}wbCalmStep=0;render();return;}if(action==='backup-full'){exportFullBackup();return;}if(action==='persist-storage'){if(!navigator.storage?.persist){toast('Persistent storage request is not supported here. Keep external backups.');return;}try{const granted=await navigator.storage.persist();toast(granted?'Persistent browser storage granted. External backups are still important.':'Browser did not grant persistent storage. Keep external backups.');}catch{toast('Could not check storage persistence on this browser.');}return;}});


// v6.0: progressive-disclosure navigation. All legacy routes and data objects remain intact.
const OCEAN_HUBS={
 plan:{label:'YOUR PLANS',title:'Plan',subtitle:'Capture it, plan it and do it — without switching between long menus.',sections:[['Do & capture',[
 ['capture','✎','Brain Dump',()=>`${data.ocean.inbox.length} thoughts saved for later`],['todo','✓','To Do',()=>`${dueCount()} due or overdue`],['focus','◉','Dive In',()=>`One manageable step`]]],
 ['Study & schedule', [['study','▣','Study Hub',()=>`${data.ocean.studyItems.filter(x=>!x.done).length} study steps`],['calendar','▦','Google Calendar',()=>`Open your calendar`],['events','▦','Events',()=>`${data.events.length} saved events`],['notes','✎','Notes',()=>`${data.notes.length} notes`]]]]},
 you:{label:'WELLBEING & MOVEMENT',title:'You',subtitle:'How you feel, how you move and what might help — all in one place.',sections:[['Rest & reflect',[
 ['calm','🌊','Calm Waters',()=>`Grounding and sleep`],['mood','📖','Check-in & journal',()=>`Mood, sleep & daily writing together`]]],
 ['Energy & enjoyment', [['activities','✨','Activities & hobbies',()=>`Ideas for your energy`],['fitness','🏋','Fitness',()=>`${data.fitness.sessions.length} logged sessions`],['divebreak','🐠','Dive Break',()=>`Take a gentle pause`]]]]},
 foodhub:{label:'MEALS & HOME',title:'Food & home',subtitle:'Plan meals, check the pantry, shop and log food in one place.',sections:[['Planning & shopping',[
 ['meals','◉','Meals & recipes',()=>`${data.recipes.length} recipes`],['planner','▦','Weekly meal planner',()=>`Plan the week`],['shopping','▤','Shopping',()=>`${data.shoppingFoods.length+data.extras.filter(x=>x.selected).length} list items`],['pantry','▣','Pantry',()=>`${data.pantry.length} stock items`]]],
 ['Food & hydration', [['logs','◴','Food log',()=>`Today's food`],['nutrition','♡','Nutrition',()=>`${data.nutrients.length} saved foods`],['day','💧','Water & daily targets',()=>`${fmtNumber(waterToday())} ml today`]]]]}
};
function oceanHubTiles(items){return `<div class="ocean-hub-grid">${items.map(([r,icon,label,detail])=>`<a class="ocean-hub-tile" href="#${r}"><span class="ocean-hub-icon" aria-hidden="true">${icon}</span><span class="ocean-hub-label">${esc(label)}</span><small>${esc(detail())}</small><span class="ocean-hub-arrow" aria-hidden="true">›</span></a>`).join('')}</div>`;}
function oceanHubView(name){const hub=OCEAN_HUBS[name];if(!hub)return '';return `${headline(hub.label,hub.title,hub.subtitle)}<div class="ocean-hub-body">${name==='you'?wellbeingHomeCard():''}${hub.sections.map(([title,items])=>`<section class="ocean-hub-section"><div class="ocean-hub-section-head"><h2>${title}</h2></div>${oceanHubTiles(items)}</section>`).join('')}</div>`;}
const OCEAN_TINY_STEPS=[['💧','Take a sip of water','Something small for your body.'],['📖','Read just one page','Any book counts.'],['🌿','Look outside for a moment','You don’t have to go anywhere.'],['🪴','Move to a more comfortable spot','A change of scenery is enough.'],['💬','Send someone a kind message','Or decide to do it another day.'],['🫖','Make a warm drink','No hurry and no points.'],['🧦','Change into something comfortable','This counts as looking after yourself.'],['🎧','Play a favourite song','Just listen if you want.']];
function oceanUi(){return data.ocean.ui||BLANK().ocean.ui;}
function oceanModeButtons(){const mode=oceanUi().mode;return `<div class="ocean-mode-picker" role="group" aria-label="Choose your daily pace">${[['focus','🎯','Focus'],['gentle','🌿','Gentle'],['rest','🌙','Rest']].map(([k,icon,title])=>`<button type="button" class="ocean-mode-button ${mode===k?'selected':''}" data-adapt-action="mode" data-id="${k}" aria-pressed="${mode===k}">${icon} ${title}</button>`).join('')}</div>`;}
const OCEAN_TODAY_CARDS=[['checkin','📖','Daily check-in & journal'],['brain','🎙','Brain Dump'],['links','🧭','Quick links'],['calm','🌊','Calm Waters'],['ideas','✨','Activity ideas'],['fitness','🏋','Fitness'],['study','📚','Study'],['food','🍲','Food & home'],['budget','◈','Budget'],['numbers','◴','Optional statistics']];
let oceanTodayEditorOpen=false;
function oceanTodayCardHtml(card,mode){
 const task=oceanSoonTasks()[0],study=oceanNextStudy(),c=wbToday(),journal=data.wellbeing.journal.find(x=>x.date===today());
 const calm=(data.wellbeing.comfortTools||[])[0];
 switch(card){
  case 'checkin':return `<section class="card ocean-soft-card ocean-today-checkin"><div class="flex-between"><div><h2>📖 Daily check-in & journal</h2><p class="tiny">${c||journal?'You can add to or edit today’s reflection.':'Mood, energy, sleep or a few lines — all optional.'}</p></div><a class="btn small secondary" href="#mood">${c||journal?'Edit day':'Check in'}</a></div></section>`;
  case 'brain':return `<section class="card ocean-fast-capture ocean-soft-card"><h2>🎙 Something on your mind?</h2><p class="tiny">One tap to record, or simply start typing.</p><a class="btn ocean-home-capture-link" href="#capture">Open Brain Dump <span aria-hidden="true">→</span></a></section>`;
  case 'links':return `<section class="ocean-home-shortcuts"><div class="section-head"><h2>Useful shortcuts</h2></div>${oceanHomeLinks(mode)}</section>`;
  case 'calm':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>🌊 Calm Waters</h2><p class="tiny">Grounding, a quiet moment or settling for sleep — you choose.</p></div><a class="btn small light" href="#calm">Open</a></div>${calm?`<p class="tiny">Your toolkit: ${esc(calm.name||'A comforting idea')}</p>`:''}</section>`;
  case 'ideas':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>✨ What feels enjoyable?</h2><p class="tiny">Books, walks, movement or just resting, matched to your energy.</p></div><a class="btn small light" href="#activities">Find ideas</a></div></section>`;
  case 'fitness':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>🏋 Fitness</h2><p class="tiny">Strength plan, spinning and a simple workout history.</p></div><a class="btn small light" href="#fitness">Open</a></div></section>`;
  case 'study':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>📚 Study</h2><p class="tiny">${study?'Next: '+esc(study.title):'A little progress is progress.'}</p></div><a class="btn small light" href="#study">Study Hub</a></div></section>`;
  case 'food':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>🍲 Food & home</h2><p class="tiny">Meal plan, pantry and shopping together.</p></div><a class="btn small light" href="#foodhub">Open</a></div></section>`;
  case 'budget':return `<section class="card ocean-soft-card"><div class="flex-between"><div><h2>◈ Budget</h2><p class="tiny">Your spending and savings space.</p></div><a class="btn small light" href="#budget">Open</a></div></section>`;
  case 'numbers':return mode!=='rest'?`<section class="ocean-snapshot"><h2>Your numbers (optional)</h2><div class="ocean-snapshot-grid"><a href="#todo"><span>✓ Tasks due</span><strong>${dueCount()}</strong></a><a href="#study"><span>▣ Study steps</span><strong>${data.ocean.studyItems.filter(x=>!x.done).length}</strong></a><a href="#fitness"><span>🏋 Workouts</span><strong>${data.fitness.sessions.length}</strong></a><a href="#mood"><span>📖 Check-in days</span><strong>${data.wellbeing.checkins.length}</strong></a></div></section>`:'';
 }
 return '';
}
function oceanTodayEditCards(){
 const u=oceanUi(),order=u.todayCards.filter(id=>id!=='checkin');
 const visible=order.filter(id=>!u.hiddenTodayCards.includes(id));
 const checkin=OCEAN_TODAY_CARDS.find(c=>c[0]==='checkin');
 const mode=u.mode;
 return `<details class="ocean-display-options ocean-card-editor" ${oceanTodayEditorOpen?'open':''}><summary>⚙ Customize Today</summary><div class="ocean-options-content">
 <p class="tiny">Tick a card to show it in Explore your day. Use ↑ ↓ to change the order of visible cards. Changes are saved on this device.</p>
 <div class="ocean-editor-card-list">
 <div class="ocean-editor-card-row"><label><input type="checkbox" data-today-card-toggle="checkin" ${u.hiddenTodayCards.includes('checkin')?'':'checked'}><span>${checkin[1]} ${esc(checkin[2])}</span></label><small class="ocean-editor-help">Fixed above Explore</small></div>
 ${order.map(id=>{const def=OCEAN_TODAY_CARDS.find(c=>c[0]===id);if(!def)return '';const hidden=u.hiddenTodayCards.includes(id),i=visible.indexOf(id),restHidden=mode==='rest'&&['fitness','study','budget','numbers'].includes(id);return `<div class="ocean-editor-card-row"><label><input type="checkbox" data-today-card-toggle="${id}" ${hidden?'':'checked'}><span>${def[1]} ${esc(def[2])}${restHidden?'<small class="ocean-editor-help">Shown in Focus / Gentle</small>':''}</span></label><div class="ocean-editor-reorder"><button type="button" class="btn small light" data-today-move="up" data-id="${id}" ${hidden||i<=0?'disabled':''} aria-label="Move ${esc(def[2])} up">↑</button><button type="button" class="btn small light" data-today-move="down" data-id="${id}" ${hidden||i===visible.length-1?'disabled':''} aria-label="Move ${esc(def[2])} down">↓</button></div></div>`;}).join('')}
 </div><div class="ocean-actions"><button type="button" class="btn small secondary" id="ocean-show-all-today">Show all cards</button><button type="button" class="btn small light" id="ocean-reset-today">Restore defaults</button></div>
 <div class="ocean-settings-options">${oceanOptionToggles()}</div></div></details>`;
}
function oceanHomeLinks(mode){const items=mode==='rest'?[['calm','🌊 Calm Waters'],['mood','📖 Check-in & journal'],['activities','✨ Gentle ideas'],['dashboard','◈ Dashboard']]:[['todo','✓ To Do'],['study','▣ Study'],['foodhub','◉ Food & home'],['fitness','🏋 Fitness']];return `<nav class="ocean-easy-links" aria-label="Useful shortcuts">${items.map(([link,label])=>`<a href="#${link}">${label}<span aria-hidden="true">›</span></a>`).join('')}</nav>`;}
function oceanTodayView(){
 const ui=oceanUi(),mode=ui.mode,focus=oceanCurrentFocusTask(),task=focus.task;
 const tinyIndex=Math.min(OCEAN_TINY_STEPS.length-1,Math.max(0,Number(ui.tinyIndex)||0));
 const tiny=OCEAN_TINY_STEPS[tinyIndex];
 const tinyDone=ui.tinyDoneDate===today()&&ui.tinyDoneIndex===tinyIndex;
 const recorded=!!(data.wellbeing.checkins.find(x=>x.date===today())||data.wellbeing.journal.find(x=>x.date===today()));
 const visible=ui.todayCards.filter(k=>!ui.hiddenTodayCards.includes(k)&&!(mode==='rest'&&['fitness','study','budget','numbers'].includes(k)));
 const secondary=visible.filter(k=>k!=='checkin');
 return `<header class="ocean-adaptive-hero ocean-v65-hero" aria-label="Everything Ocean home"><div class="ocean-hero-text"><p class="eyebrow">EVERYTHING OCEAN · ${prettyDate(today())}</p><h1>Your day, your pace</h1></div><img src="./icon-192.png" alt="Smiling pufferfish" width="76" height="76"></header>
 <section class="ocean-adaptive-intro ocean-v65-pace"><h2>What kind of day?</h2>${oceanModeButtons()}</section>
 <section class="ocean-adaptive-primary ocean-v65-primary ${mode}" aria-label="One next step">
 <p class="eyebrow">${mode==='focus'?'ONE NEXT STEP':mode==='rest'?'A LITTLE REST':'ONE SMALL THING'}</p>
 ${mode==='focus'?`<h2>${task?esc(task.text):'No tasks due right now'}</h2><p>${task?(focus.chosen?'Your chosen Focus task.':diffDays(task.due)===0?'Due today.':`Overdue since ${prettyDate(task.due)}.`):'You are up to date. Choose a priority in To Do whenever you want.'}</p><a class="btn" href="#todo">${task?'Open To Do':'See your tasks'}</a>`:''}
 ${mode==='gentle'?`<div class="ocean-tiny-step"><span class="ocean-tiny-icon" aria-hidden="true">${tiny[0]}</span><div><h2>${tiny[1]}</h2><p class="tiny">${tiny[2]}</p></div></div><button type="button" class="btn ${tinyDone?'secondary':''}" data-adapt-action="tiny-done">${tinyDone?'✓ Done for now':'✓ I did this'}</button> <button type="button" class="ocean-subtle-link" data-adapt-action="tiny-next">Another idea</button>${tinyDone?'<p class="ocean-gentle-feedback" role="status">A little is enough. 🌊</p>':''}`:''}
 ${mode==='rest'?`<h2>Rest is enough</h2><p>Nothing to finish or track right now. You choose what helps.</p><a class="btn" href="#calm">Open Calm Waters</a>`:''}
 </section>
 ${visible.includes('checkin')?`<a href="#mood" class="ocean-v65-checkin"><span class="ocean-v65-check-icon" aria-hidden="true">📖</span><span><strong>${recorded?'Edit today’s check-in':'Daily check-in & journal'}</strong><small>${recorded?'Your entry is saved. You can add to it.':'Mood and a few words, if you like.'}</small></span><span class="ocean-v65-chevron" aria-hidden="true">›</span></a>`:''}
 <section class="ocean-more-overview ocean-more-overview-always" id="ocean-more-overview" aria-labelledby="ocean-explore-title"><div class="ocean-overview-heading"><h2 id="ocean-explore-title">Explore your day</h2><p>Tools and shortcuts, always within reach</p></div><div class="ocean-today-card-stack">${secondary.map(k=>oceanTodayCardHtml(k,mode)).join('')||'<p class="tiny">No cards selected. Use Customize Today below to choose what you want to see.</p>'}</div></section>
 ${oceanTodayEditCards()}
 <p class="tiny ocean-home-note">All your tools are one tap away in Dashboard. Daily tracking is optional.</p>`;
}

function oceanOptionToggles(){const u=oceanUi();return [['showOverdue','Show overdue date warnings'],['showMoodInsights','Show mood summaries'],['showJournalInsights','Show journal insights'],['reduceMotion','Reduce motion and effects'],['quietTheme','Use extra-quiet colours']].map(([id,label])=>`<label class="ocean-toggle-option"><input type="checkbox" data-adapt-preference="${id}" ${u[id]?'checked':''}><span>${label}</span></label>`).join('');}
// The default experience never requires a streak, diagnosis, daily check-in or explanation.
document.addEventListener('change',e=>{const input=e.target.closest('[data-today-card-toggle]');if(!input)return;const k=input.dataset.todayCardToggle,u=oceanUi();if(!OCEAN_TODAY_CARDS.some(row=>row[0]===k))return;u.hiddenTodayCards=u.hiddenTodayCards.filter(x=>x!==k);if(!input.checked)u.hiddenTodayCards.push(k);oceanTodayEditorOpen=true;save();render();});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-today-move],#ocean-reset-today,#ocean-show-all-today');if(!b)return;
 e.preventDefault();const u=oceanUi();
 if(b.id==='ocean-reset-today'){
  u.todayCards=OCEAN_TODAY_CARDS.map(x=>x[0]);
  u.hiddenTodayCards=['brain','fitness','study','food','budget','numbers'];
 }else if(b.id==='ocean-show-all-today'){
  u.hiddenTodayCards=[];
 }else{
  const key=b.dataset.id;
  if(key==='checkin'||u.hiddenTodayCards.includes(key))return;
  const ordered=u.todayCards.filter(x=>x!=='checkin'&&!u.hiddenTodayCards.includes(x));
  const i=ordered.indexOf(key),j=i+(b.dataset.todayMove==='up'?-1:1);
  if(i<0||j<0||j>=ordered.length)return;
  const other=ordered[j];const a=u.todayCards.indexOf(key),c=u.todayCards.indexOf(other);
  [u.todayCards[a],u.todayCards[c]]=[u.todayCards[c],u.todayCards[a]];
 }
 oceanTodayEditorOpen=true;save();render();
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-adapt-action]');if(!b)return;e.preventDefault();const action=b.dataset.adaptAction,key=b.dataset.id||'',u=oceanUi();if(action==='mode'&&['focus','gentle','rest'].includes(key)){u.mode=key;}else if(action==='tiny-next'){u.tinyIndex=(Number(u.tinyIndex||0)+1)%OCEAN_TINY_STEPS.length;}else if(action==='tiny-done'){u.tinyDoneDate=today();u.tinyDoneIndex=Number(u.tinyIndex)||0;toast('A little is enough. 🌊');}else if(action==='toggle-journal-insights'){u.showJournalInsights=!u.showJournalInsights;}else if(action==='toggle-mood-insights'){u.showMoodInsights=!u.showMoodInsights;}else if(action==='show-avoided'){oceanShowAvoidedCalm=!oceanShowAvoidedCalm;}else return;save();render();});
document.addEventListener('change',e=>{const checkbox=e.target.closest('[data-adapt-preference]');if(!checkbox)return;const key=checkbox.dataset.adaptPreference;if(!['showStats','showOverdue','showMoodInsights','showJournalInsights','reduceMotion','quietTheme'].includes(key))return;data.ocean.ui[key]=checkbox.checked;save();document.body.classList.toggle('ocean-extra-quiet',!!data.ocean.ui.quietTheme);document.body.classList.toggle('ocean-reduced-motion',!!data.ocean.ui.reduceMotion);render();});


// v6.7: the detailed dashboard is the only hub for wellbeing and all secondary sections.
// Today remains a small, optional daily landing page; no parallel You page is needed.
function oceanDashboardView(){
 const overdue=data.todo.filter(t=>!t.completed&&diffDays(t.due)!==null&&diffDays(t.due)<0).length;
 const dueToday=data.todo.filter(t=>!t.completed&&diffDays(t.due)===0).length;
 const allowance=budgetAllowance(),daily=dailyMacros();
 const hasBudget=!!(data.budget.accounts.length||data.budget.balanceDate||data.budget.spendingReferenceDate||data.budget.monthly.length||data.budget.bills.length||data.spendingLog.length||n(data.budget.balance));
 const foodRecorded=data.foodLogs.some(x=>x.date===today()&&(x.entries||[]).length);
 const macros=[['Protein','protein','g'],['Carbs','carbs','g'],['Fat','fat','g'],['Fibre','fiber','g']];
 const macroLine=(label,key,unit)=>{const target=dailyTarget(key),val=daily[key],pct=target?Math.min(100,Math.max(0,val/target*100)):0;
  return `<div class="ocean-dashboard-macro"><div class="ocean-dashboard-macro-label"><span>${label}</span><strong>${fmtNumber(val,1)} ${unit}${target?` <small>/ ${fmtNumber(target)} ${unit}</small>`:''}</strong></div><div class="progress-track"><span class="ocean-dashboard-macro-fill" style="width:${pct}%"></span></div></div>`;};
 const groups=[
  ['Wellbeing & movement',[
    ['mood','📖','Check-in & journal'],['calm','🌊','Calm Waters'],['activities','✨','Hobbies & activities'],['fitness','🏋','Fitness & spinning']
  ]],
  ['Study & planning',[
    ['study','▣','Study Hub'],['focus','◉','Focus timer'],['calendar','▦','Google Calendar'],['events','▦','Events']
  ]],
  ['Food & home',[
    ['meals','◉','Recipes'],['planner','▦','Meal planner'],['pantry','▣','Pantry'],['logs','◴','Food log'],['nutrition','♡','Nutrition']
  ]],
  ['Money & more',[
    ['budget','◈','Budget'],['thailand','☼','Thailand goal'],['stats','▥','Statistics & trends'],['divebreak','🐠','Dive Break'],['search','⌕','Search'],['settings','⚙','Settings & backups']
  ]]
 ];
 return `<header class="ocean-dashboard-header"><div><p class="eyebrow">YOUR OVERVIEW · ${prettyDate(today())}</p><h1 class="hero-title">Dashboard</h1><p class="tiny">Your essentials, then all your tools.</p></div><img src="./icon-192.png" alt="" width="58" height="58"></header>
 ${compactWaterCard()}
 <div class="ocean-dashboard-priorities" aria-label="Tasks and daily budget">
 <a class="card ocean-dashboard-priority" href="#todo"><span class="ocean-priority-caption">Tasks overdue</span><strong class="ocean-priority-value">${overdue}</strong><span class="ocean-priority-foot">${dueToday?`${dueToday} also due today`:'No tasks due today'} · Open To Do ›</span></a>
 <a class="card ocean-dashboard-priority" href="#budget"><span class="ocean-priority-caption">Daily budget</span><strong class="ocean-priority-value ocean-priority-money">${hasBudget?fmtMoney(allowance.perDay):'Not set'}</strong><span class="ocean-priority-foot">${hasBudget?`After unpaid bills · until ${prettyDate(allowance.target)}`:'Add a balance in Budget'} ›</span></a>
 </div>
 <section class="card ocean-dashboard-macros" aria-label="Today's macros"><div class="flex-between"><div><h2>Today's macros</h2><p class="tiny">${foodRecorded?'From your recorded food':'No food logged today yet'}</p></div><a href="#logs" class="ocean-subtle-link">Food log ›</a></div>
 <div class="ocean-dashboard-calories"><span><strong>${fmtNumber(daily.calories)}</strong> kcal${dailyTarget('calories')?` <small>/ ${fmtNumber(dailyTarget('calories'))} kcal target</small>`:''}</span><button class="ocean-subtle-link" type="button" data-action="edit-targets">Edit goals</button></div>
 <div class="ocean-dashboard-macro-grid">${macros.map(([label,key,unit])=>macroLine(label,key,unit)).join('')}</div></section>
 <div class="ocean-dashboard-tool-heading"><div><h2>Explore your tools</h2><p class="tiny">Everything else is here when you need it.</p></div><a href="#stats" class="btn small secondary">▥ Statistics</a></div>
 <div class="ocean-dashboard-groups">${groups.map(([label,links])=>`<section class="ocean-dashboard-group"><h2>${label}</h2><div class="ocean-dashboard-links">${links.map(([dest,icon,text])=>`<a href="#${dest}"><span aria-hidden="true">${icon}</span><span>${text}</span><b aria-hidden="true">›</b></a>`).join('')}</div></section>`).join('')}</div>`;
}

// All statistics are calculated from existing local records. Missing days are not
// interpreted as zero intake, zero sleep, a low mood, or a missed obligation.
function oceanStatsView(){
 const count=filter.statDays===30?30:7;
 const dates=Array.from({length:count},(_,i)=>shiftDate(today(),i-count+1));
 const dateSet=new Set(dates),foodByDay=new Map(),waterByDay=new Map(),checkinByDay=new Map(),journalByDay=new Set();
 for(const day of data.foodLogs){if(!dateSet.has(day.date))continue;const entries=Array.isArray(day.entries)?day.entries:[];if(!entries.length)continue;
  const prev=foodByDay.get(day.date)||[];foodByDay.set(day.date,prev.concat(entries));}
 for(const [date,ml] of Object.entries(data.water||{})){if(dateSet.has(date)&&Number.isFinite(Number(ml)))waterByDay.set(date,Math.max(0,Number(ml)));}
 for(const item of data.wellbeing.checkins){if(dateSet.has(item.date))checkinByDay.set(item.date,item);}
 for(const item of data.wellbeing.journal){if(dateSet.has(item.date))journalByDay.add(item.date);}
 const foodDates=[...foodByDay.keys()],waterDates=[...waterByDay.keys()];
 const summed=foodDates.reduce((m,date)=>{const v=sumMacros(foodByDay.get(date));for(const k of MACRO_KEYS)m[k]+=v[k];return m;},Object.fromEntries(MACRO_KEYS.map(k=>[k,0])));
 const avg=(sum,len,unit='',dec=0)=>len?fmtNumber(sum/len,dec)+(unit?' '+unit:''):'—';
 const metric=(title,value,description)=>`<div class="ocean-stat-metric"><small>${esc(title)}</small><strong>${esc(value)}</strong><span>${esc(description)}</span></div>`;
 const values=days=>dates.map(date=>days.has(date)?Number(days.get(date))||0:null);
 const graph=(title,series,unit)=>{
  const max=Math.max(1,...series.filter(x=>x!==null));
  return `<div class="ocean-stat-chart"><h3>${esc(title)}</h3><div class="ocean-stat-bars" role="img" aria-label="${esc(title)} for the last ${count} days; missing days are shown as gaps.">${dates.map((date,i)=>{const v=series[i],valid=v!==null;return `<div class="ocean-stat-column" title="${esc(prettyDate(date))}: ${valid?fmtNumber(v,1)+' '+unit:'No entry'}"><div class="ocean-stat-bar-slot">${valid?`<div class="ocean-stat-bar" style="height:${Math.max(v?3:2,Math.min(100,v/max*100))}%"></div>`:'<div class="ocean-stat-unlogged"></div>'}</div><small>${count===7||i%5===0||i===count-1?esc(date.slice(8)):''}</small></div>`;}).join('')}</div><p class="tiny">Blank columns mean no entry, not zero.</p></div>`;
 };
 const calories=dates.map(d=>foodByDay.has(d)?sumMacros(foodByDay.get(d)).calories:null);
 const water=values(waterByDay),moodCounts=Object.fromEntries(WB_MOODS.map(x=>[x[0],0]));
 const measured=[...checkinByDay.values()];for(const c of measured)if(c.mood in moodCounts)moodCounts[c.mood]++;
 const moodCount=Object.values(moodCounts).reduce((a,b)=>a+b,0),sleep=measured.map(c=>c.sleepHours).filter(x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x))&&Number(x)>=0&&Number(x)<=24).map(Number);
 const energies={low:0,medium:0,high:0};for(const c of measured)if(c.energy in energies)energies[c.energy]++;
 const recordedDays=new Set([...checkinByDay.keys(),...journalByDay]);
 const periodControls=`<div class="ocean-stat-period" role="group" aria-label="Statistics time range"><button type="button" data-stat-days="7" aria-pressed="${count===7}" class="${count===7?'selected':''}">7 days</button><button type="button" data-stat-days="30" aria-pressed="${count===30}" class="${count===30?'selected':''}">30 days</button></div>`;
 const linked=(dest,text)=>`<a href="#${dest}" class="ocean-subtle-link">${text} ›</a>`;
 const moodLabels=WB_MOODS.map(([key,emoji,label])=>({key,emoji,label,value:moodCounts[key]}));
 const moodBars=moodCount?`<div class="ocean-stat-moods">${moodLabels.map(m=>`<div class="ocean-stat-mood-row"><span>${m.emoji} ${m.label}</span><div class="progress-track"><span style="width:${m.value/moodCount*100}%"></span></div><b>${m.value}</b></div>`).join('')}</div>`:'<p class="tiny">No mood ratings in this period. You can journal without selecting a mood.</p>';
 const sessions=data.fitness.sessions.filter(x=>dateSet.has(x.date)),strength=sessions.filter(x=>x.type==='strength'),spinning=sessions.filter(x=>x.type==='spinning');
 const activities=data.wellbeing.activities.filter(x=>dateSet.has(x.date)),calm=data.wellbeing.calmSessions.filter(x=>dateSet.has(x.date));
 return `${headline('YOUR RECORDS · ON THIS DEVICE','Statistics','Gentle, factual summaries of what you have chosen to record. No streaks or scores.')}
 <div class="ocean-stats-toolbar"><p class="tiny">${prettyDate(dates[0])} – ${prettyDate(dates[dates.length-1])}</p>${periodControls}</div>
 <nav class="ocean-stats-jump" aria-label="Statistics sections"><button type="button" data-stat-jump="nutrition">Nutrition</button><button type="button" data-stat-jump="mood">Check-ins</button><button type="button" data-stat-jump="water">Water</button><button type="button" data-stat-jump="activities">Movement</button></nav>
 <section class="card ocean-stats-panel" id="ocean-stats-nutrition"><div class="flex-between"><div><h2>Nutrition</h2><p class="tiny">Averages only use days with food entries.</p></div>${linked('logs','Food log')}</div>
 <div class="ocean-stat-metric-grid">${metric('Days recorded',String(foodDates.length),`of ${count} days`)}${metric('Average calories',avg(summed.calories,foodDates.length,'kcal'),'Per logged day')}${metric('Average protein',avg(summed.protein,foodDates.length,'g',1),'Per logged day')}${metric('Average fibre',avg(summed.fiber,foodDates.length,'g',1),'Per logged day')}</div>
 ${foodDates.length?`${graph('Calories by day',calories,'kcal')}<details class="ocean-stats-more"><summary>More nutrition averages</summary><div class="ocean-stat-metric-grid">${metric('Carbs',avg(summed.carbs,foodDates.length,'g',1),'Per logged day')}${metric('Fat',avg(summed.fat,foodDates.length,'g',1),'Per logged day')}</div></details>`:'<p class="ocean-stat-empty">Nothing logged here yet. Food entries will appear automatically when you use Food log.</p>'}</section>
 <section class="card ocean-stats-panel" id="ocean-stats-mood"><div class="flex-between"><div><h2>Daily check-ins & journal</h2><p class="tiny">Your feelings are information, not a performance measure.</p></div>${linked('mood','Check-in')}</div>
 <div class="ocean-stat-metric-grid">${metric('Days with entries',String(recordedDays.size),`of ${count} days`)}${metric('Mood ratings',String(moodCount),'Only when chosen')}${metric('Journal days',String(journalByDay.size),'Saved journal entries')}${metric('Average sleep',avg(sleep.reduce((a,b)=>a+b,0),sleep.length,'h',1),`${sleep.length} recorded night${sleep.length===1?'':'s'}`)}</div>
 ${moodBars}<details class="ocean-stats-more"><summary>Energy and stress details</summary><p class="tiny">Energy is shown only for saved check-ins, and stress only when you selected a level.</p><div class="ocean-stat-metric-grid">${metric('Gentle energy',String(energies.low),'Check-ins')}${metric('Some energy',String(energies.medium),'Check-ins')}${metric('High energy',String(energies.high),'Check-ins')}${metric('Stress ratings',String(measured.filter(x=>x.stress).length),'Optional entries')}</div></details></section>
 <section class="card ocean-stats-panel" id="ocean-stats-water"><div class="flex-between"><div><h2>Water</h2><p class="tiny">Unrecorded days are left blank.</p></div><a href="#dashboard" class="ocean-subtle-link">Water tracker ›</a></div>
 <div class="ocean-stat-metric-grid">${metric('Days recorded',String(waterDates.length),`of ${count} days`)}${metric('Average when logged',avg(waterDates.reduce((a,d)=>a+waterByDay.get(d),0),waterDates.length,'ml'),'On recorded days')}${metric('Today',fmtNumber(waterToday())+' ml','Recorded so far')}${metric('Daily goal',fmtNumber(dailyTarget('water')||2000)+' ml','Current goal')}</div>
 ${waterDates.length?graph('Water by day',water,'ml'):'<p class="ocean-stat-empty">Your water history will appear once you use the Dashboard tracker.</p>'}</section>
 <section class="card ocean-stats-panel" id="ocean-stats-activities"><div class="flex-between"><div><h2>Movement & calming activities</h2><p class="tiny">An optional overview, not a target to meet.</p></div>${linked('activities','Activities')}</div><div class="ocean-stat-metric-grid">${metric('Strength',String(strength.length),'Sessions')}${metric('Spinning',String(spinning.length),'Sessions')}${metric('Activities',String(activities.length),'Logged hobbies & movement')}${metric('Calm Waters',String(calm.length),'Sessions saved by choice')}</div></section>
 <p class="tiny ocean-stat-privacy">These statistics stay in this browser. They are derived from existing records and included only through their original data in Full Backup. Missing records do not mean you missed anything.</p>`;
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-stat-days]');if(!el)return;e.preventDefault();filter.statDays=Number(el.dataset.statDays)===30?30:7;render();});
document.addEventListener('click',e=>{const el=e.target.closest('[data-stat-jump]');if(!el)return;e.preventDefault();const key=el.dataset.statJump;if(!['nutrition','mood','water','activities'].includes(key))return;document.getElementById('ocean-stats-'+key)?.scrollIntoView({behavior:data.ocean.ui?.reduceMotion?'instant':'smooth',block:'start'});});

function render(){let html='';switch(route){case'home':html=oceanTodayView();break;case'dashboard':html=oceanDashboardView();break;case'stats':html=oceanStatsView();break;case'plan':html=oceanHubView('plan');break;case'you':html=oceanHubView('you');break;case'foodhub':html=oceanHubView('foodhub');break;case'day':html=dashboard();break;case'todo':html=todoView();break;case'budget':html=budgetView();break;case'events':html=eventsView();break;case'meals':html=mealsView();break;case'shopping':html=shoppingView();break;case'notes':html=notesView();break;case'pantry':html=pantryView();break;case'planner':html=plannerView();break;case'search':html=searchView();break;case'nutrition':html=nutritionView();break;case'logs':html=logsView();break;case'settings':html=settingsView();break;case'more':html=moreView();break;case'focus':html=oceanFocusView();break;case'inbox':case'capture':html=oceanInboxView();break;case'study':html=oceanStudyView();break;case'fitness':html=fitnessView();break;case'activities':html=wellbeingActivitiesView();break;case'calm':html=wellbeingCalmView();break;case'mood':html=wellbeingMoodView();break;case'journal':html=wellbeingJournalView();break;case'thailand':html=oceanThailandView();break;case'glance':html=oceanGlanceView();break;case'calendar':html=oceanCalendarView();break;case'divebreak':html=diveTriviaView();break;}const parent=oceanParentRoute(route);const back=parent?`<nav class="ocean-section-back" aria-label="Return to main area"><a href="#${parent[0]}">← Back to ${parent[1]}</a></nav>`:'';APP.innerHTML=back+html;document.title=(route==='home'?'Today':route==='capture'?'Brain Dump':route[0].toUpperCase()+route.slice(1))+' · Everything Ocean';}
function downloadJSON(name,obj){
 const encoded=JSON.stringify(obj,null,2),reopened=JSON.parse(encoded);
 if(obj.format==='everything-all'||obj.format==='everything-data'||obj.format==='everything-accounts'){
  const expected=(obj.format==='everything-accounts'?obj.accounts:obj.budget?.accounts)||[];
  const actual=(reopened.format==='everything-accounts'?reopened.accounts:reopened.budget?.accounts)||[];
  if(!Array.isArray(actual)||actual.length!==expected.length){toast('Account backup verification failed. Nothing was exported.');return;}if(['everything-all','everything-data'].includes(obj.format)){for(const key of ['fitness','wellbeing']){if(!reopened[key]||JSON.stringify(reopened[key])!==JSON.stringify(obj[key])){toast('Backup '+key+' verification failed. Nothing was exported.');return;}}}
 }
 downloadBlob(name,new Blob([encoded],{type:'application/json;charset=utf-8'}));
 if(['everything-all','everything-data','everything-accounts'].includes(obj.format)){
  const count=(obj.format==='everything-accounts'?obj.accounts:obj.budget?.accounts||[]).length;
  importFeedback=`Export prepared with ${count} account balance(s). Check that the count is correct. If it shows 0 but you expected accounts, export from the device where you can see them in Budget.`;
  toast(`Backup contains ${count} account(s). Keep the JSON private.`);
 }
}
function downloadBlob(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Download requested — confirm the file is in Downloads.');}
function otherData(){const obj={format:'everything-data',version:1,exportedAt:new Date().toISOString()};for(const key of ['budget','events','recipes','extras','shoppingFoods','selectedMeals','nutrients','foodLogs','notes','water','targets','foodFavorites','shoppingChecked','pantry','weeklyPlan','weeklyShopWeek','spendingLog','taskHistory','archive','fitness','wellbeing'])obj[key]=data[key];obj.budget={...data.budget,accounts:(data.budget.accounts||[]).map(x=>({...x}))};obj.backupSummary={accountCount:obj.budget.accounts.length};return obj;}
// The global Export backup shortcut and the Settings Full backup button must
// always use this one function.  Do not change them to section-only exports.
function oceanBackupPrepared(kind){data.ocean.ui.backupPreparedAt=new Date().toISOString();data.ocean.ui.backupPreparedKind=kind;save();}
function exportFullBackup(){
 const snapshot={...data,budget:{...data.budget,accounts:(data.budget.accounts||[]).map(x=>({...x}))},shoppingChecked:[...checkedShop]};
 downloadJSON('Everything_FULL_BACKUP_'+today()+'_PRIVATE.json',{format:'everything-all',version:1,exportedAt:new Date().toISOString(),...snapshot,backupSummary:{accountCount:snapshot.budget.accounts.length}});oceanBackupPrepared('plain JSON');
}
// Optional password-protected Full Backup. Everything never sends this file or password anywhere.
// AES-256-GCM with a fresh 16-byte salt and 12-byte IV, PBKDF2-SHA256 310,000 iterations.
const FULL_BACKUP_ITERATIONS=310000;
function oceanBackupPassphrase(mode){
 return new Promise(resolve=>{
  if(DIALOG.open){toast('Close the current window before opening backup protection.');resolve(null);return;}
  const exporting=mode==='export';let resolved=false;
  const closeHandler=()=>{if(!resolved){resolved=true;resolve(null);}DIALOG.removeEventListener('close',closeHandler);};
  const finish=value=>{resolved=true;DIALOG.removeEventListener('close',closeHandler);DIALOG.close();resolve(value);};
  DIALOG_CONTENT.innerHTML=`<h2>${exporting?'Protect your Full Backup':'Unlock encrypted backup'}</h2><p class="tiny">${exporting?'Create a password of at least 12 characters. Nobody can recover an encrypted backup if you lose its password.':'Enter the password you used when exporting. Your data will not change unless you later approve the restore.'}</p><label class="input-label wide">Backup password<input id="ocean-backup-password" class="field" type="password" autocomplete="off" required minlength="${exporting?12:1}" autofocus></label>${exporting?'<label class="input-label wide">Repeat password<input id="ocean-backup-confirm" class="field" type="password" autocomplete="off" minlength="12" required></label>':''}<p class="tiny">Encryption and decryption happen on this device. Nothing is uploaded by Everything.</p><p class="form-error" id="ocean-backup-pass-error" role="alert"></p><div class="dialog-actions"><button type="button" class="btn light" id="ocean-backup-pass-cancel">Cancel</button><button class="btn" type="submit">${exporting?'Prepare encrypted backup':'Unlock file'}</button></div>`;
  EDIT_FORM.onsubmit=e=>{e.preventDefault();const password=DIALOG_CONTENT.querySelector('#ocean-backup-password').value;const message=DIALOG_CONTENT.querySelector('#ocean-backup-pass-error');if(exporting&&(password.length<12||password!==DIALOG_CONTENT.querySelector('#ocean-backup-confirm').value)){message.textContent='Use at least 12 characters and make sure both passwords match.';return;}if(!password){message.textContent='Enter the backup password.';return;}finish(password);};
  DIALOG_CONTENT.querySelector('#ocean-backup-pass-cancel').onclick=()=>finish(null);
  DIALOG.addEventListener('close',closeHandler);DIALOG.showModal();DIALOG_CONTENT.querySelector('#ocean-backup-password').focus();
 });
}
function oceanBytes64(bytes){let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s);}
function ocean64Bytes(value){return Uint8Array.from(atob(value),c=>c.charCodeAt(0));}
async function oceanBackupKey(password,salt,iterations=FULL_BACKUP_ITERATIONS){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function exportEncryptedFullBackup(){
 if(!window.isSecureContext||!crypto?.subtle){toast('Encrypted backups require HTTPS and a modern browser.');return;}
 const first=await oceanBackupPassphrase('export');if(first===null)return;
 try{
  const snapshot={...data,budget:{...data.budget,accounts:(data.budget.accounts||[]).map(x=>({...x}))},shoppingChecked:[...checkedShop]};
  const original={format:'everything-all',version:1,exportedAt:new Date().toISOString(),...snapshot,backupSummary:{accountCount:snapshot.budget.accounts.length}};
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await oceanBackupKey(first,salt);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('Everything Ocean encrypted backup v1')},key,new TextEncoder().encode(JSON.stringify(original)));
  const sealed={format:'everything-encrypted',version:1,kdf:'PBKDF2-SHA256',iterations:FULL_BACKUP_ITERATIONS,method:'AES-256-GCM',salt:oceanBytes64(salt),iv:oceanBytes64(iv),ciphertext:oceanBytes64(new Uint8Array(ciphertext))};
  downloadJSON('Everything_FULL_BACKUP_'+today()+'_ENCRYPTED.json',sealed);oceanBackupPrepared('encrypted JSON');
  toast('Encrypted backup prepared. Confirm it appears in Downloads and keep your password.');
 }catch(err){toast('Encryption failed; no backup was exported.');}
}
async function decryptEncryptedBackup(obj){
 if(!window.isSecureContext||!crypto?.subtle)throw new Error('Decryption requires HTTPS and a modern browser.');
 if(obj.version!==1||obj.kdf!=='PBKDF2-SHA256'||obj.method!=='AES-256-GCM'||!Number.isInteger(obj.iterations)||obj.iterations<100000||obj.iterations>2000000)throw new Error('Unsupported encrypted backup format.');
 const salt=ocean64Bytes(obj.salt||''),iv=ocean64Bytes(obj.iv||''),cipher=ocean64Bytes(obj.ciphertext||'');
 if(salt.length!==16||iv.length!==12||cipher.length<16)throw new Error('Invalid encrypted backup.');
 const pass=await oceanBackupPassphrase('restore');if(pass===null)throw new Error('Password entry cancelled. Current data is unchanged.');
 try{const key=await oceanBackupKey(pass,salt,obj.iterations);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('Everything Ocean encrypted backup v1')},key,cipher);const restored=JSON.parse(new TextDecoder().decode(plain));if(restored?.format!=='everything-all')throw new Error('Not a Full Backup.');return restored;}
 catch(err){throw new Error('Could not unlock this backup. Check the password and file. No data was changed.');}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-encrypted-action="export"]')){e.preventDefault();exportEncryptedFullBackup();}});
function exportBy(kind){
 if(kind==='todo')return downloadJSON('Everything_ToDo_PRIVATE.json',{format:'everything-todo',version:1,exportedAt:new Date().toISOString(),todo:data.todo});
 if(kind==='accounts')return downloadJSON('Everything_ACCOUNTS_PRIVATE.json',{format:'everything-accounts',version:1,exportedAt:new Date().toISOString(),accounts:(data.budget.accounts||[]).map(x=>({...x})),spendingAccountId:data.budget.spendingAccountId||'',currency:data.budget.currency||'CHF'});
 if(kind==='data')return downloadJSON('Everything_Personal_Data_PRIVATE.json',otherData());
 return exportFullBackup();
}
function importBy(kind){pendingImport=kind;IMPORT_INPUT.value='';try{IMPORT_INPUT.click();}catch(error){importFeedback='The file picker did not open. Please use the visible Choose File control above.';route='settings';render();}}
async function readJSONBackup(file){
 if(!file)throw new Error('No file was selected.');
 if(file.size>20*1024*1024)throw new Error('This JSON is larger than the 20 MB import limit.');
 if(/\.(zip|html?|xlsm?|xlsx?)$/i.test(file.name||''))throw new Error('This is not a JSON backup. Select the Everything_...PRIVATE.json file, not the ZIP, Excel workbook or HTML preview.');
 let contents='';
 if(typeof file.text==='function')try{contents=await file.text();}catch(error){contents='';}
 if(!contents){contents=await new Promise((resolve,reject)=>{try{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('The phone could not read that file. Save it to My Files / Downloads and choose it again.'));reader.readAsText(file,'UTF-8');}catch(e){reject(e);}});}
 if(!contents.trim())throw new Error('The selected file is empty. Select a completed .json backup.');
 let obj;try{obj=JSON.parse(contents.replace(/^\uFEFF/,''));}catch{throw new Error('This file does not contain valid JSON. Make sure you selected the downloaded Everything backup, not the preview page.');}
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw new Error('This is not a valid Everything backup.');
 return obj;
}
async function handleImportFile(file,requestedKind='auto'){
 if(!file)return;
 try{
  let obj=await readJSONBackup(file);
  if(obj.format==='everything-encrypted'){obj=await decryptEncryptedBackup(obj);}
  const types={'everything-todo':'todo','everything-data':'data','everything-all':'all','everything-accounts':'accounts'};
  const kind=types[obj.format];
  if(!kind)throw new Error('Unrecognized file format. Please export the data from Everything using Full backup, Export data, or Export To Do.');
  if(requestedKind!=='auto'&&kind!==requestedKind){const names={todo:'To Do list',data:'Other personal data',all:'Full backup',accounts:'Account balances'};throw new Error(`This is a ${names[kind]} file. Choose the matching import button, or use the visible Choose File control to detect it automatically.`);}
  if(kind==='todo'&&!Array.isArray(obj.todo))throw new Error('The To Do file is missing its task list.');
  if(kind==='accounts'&&(!Array.isArray(obj.accounts)||obj.accounts.length===0))throw new Error('This accounts-only file has no account balances. Export accounts from the device where they appear in Budget.');
  if(kind==='accounts'&&obj.accounts.some(a=>!a||typeof a!=='object'||!a.id||!a.name||!Number.isFinite(Number(a.balance))))throw new Error('The account backup contains incomplete account details. No data was changed.');
  if(kind==='data'&&(!Array.isArray(obj.recipes)||!Array.isArray(obj.events)))throw new Error('The personal-data file is incomplete.');
  if(kind==='all'&&(!Array.isArray(obj.todo)||!Array.isArray(obj.recipes)||!Array.isArray(obj.foodLogs)||!Array.isArray(obj.nutrients)))throw new Error('The full backup is missing required sections. No data was changed.');
  let candidate;
  if(kind==='todo')candidate=normalize({...data,todo:obj.todo});
  else if(kind==='accounts'){
   const accounts=obj.accounts.map(a=>({...a,balance:Number(a.balance)}));
   const selected=accounts.some(a=>a.id===obj.spendingAccountId)?obj.spendingAccountId:'';
   candidate=normalize({...data,budget:{...data.budget,accounts,spendingAccountId:selected}});
  }
  else if(kind==='data'){
   const other=normalize(obj);
   candidate=normalize({...data});
   for(const k of ['budget','events','recipes','extras','shoppingFoods','selectedMeals','nutrients','foodLogs','notes','water','targets','foodFavorites','shoppingChecked','pantry','weeklyPlan','weeklyShopWeek','spendingLog','taskHistory','archive','fitness','wellbeing']){if((k==='notes'||k==='shoppingFoods'||k==='pantry'||k==='weeklyPlan'||k==='weeklyShopWeek'||k==='spendingLog'||k==='taskHistory'||k==='budget'||k==='fitness'||k==='wellbeing')&&!Object.prototype.hasOwnProperty.call(obj,k))continue;candidate[k]=other[k];}
  }else candidate=normalize(obj);
  // An older backup has no fitness section. Like account balances, preserve the device's existing
  // workout log rather than silently wiping it during a legacy Full Backup restore.
  const sourceHasFitness=Object.prototype.hasOwnProperty.call(obj,'fitness')&&obj.fitness&&typeof obj.fitness==='object';
  const legacyFitnessPreserved=(kind==='all'||kind==='data')&&!sourceHasFitness&&(data.fitness.sessions.length>0||data.fitness.plan.length>0||data.fitness.draft);
  if(legacyFitnessPreserved)candidate.fitness=JSON.parse(JSON.stringify(data.fitness));
  const sourceHasWellbeing=Object.prototype.hasOwnProperty.call(obj,'wellbeing')&&obj.wellbeing&&typeof obj.wellbeing==='object';
  const legacyWellbeingPreserved=(kind==='all'||kind==='data')&&!sourceHasWellbeing&&(data.wellbeing.checkins.length>0||data.wellbeing.activities.length>0||data.wellbeing.customActivities.length>0||data.wellbeing.calmSessions.length>0||data.wellbeing.journal.length>0||Boolean(data.wellbeing.journalDraft));
  if(legacyWellbeingPreserved)candidate.wellbeing=JSON.parse(JSON.stringify(data.wellbeing));
  // v5.7 backups have wellbeing records but no journal. Keep the newer journal instead of erasing it.
  const sourceHasJournal=sourceHasWellbeing&&Array.isArray(obj.wellbeing.journal);if(!obj.ocean?.ui&&data.ocean.ui)candidate.ocean.ui=JSON.parse(JSON.stringify(data.ocean.ui));if(!obj.wellbeing?.calmRatings)candidate.wellbeing.calmRatings={...data.wellbeing.calmRatings};
  const sourceHasComfort=sourceHasWellbeing&&Array.isArray(obj.wellbeing.comfortTools);
  const existingComfort=JSON.parse(JSON.stringify(data.wellbeing.comfortTools||[]));
  const legacyJournalPreserved=(kind==='all'||kind==='data')&&!sourceHasJournal&&!legacyWellbeingPreserved&&(data.wellbeing.journal.length>0||Boolean(data.wellbeing.journalDraft));
  if(!sourceHasComfort&&existingComfort.length)candidate.wellbeing.comfortTools=existingComfort;
  if(legacyJournalPreserved){candidate.wellbeing.journal=JSON.parse(JSON.stringify(data.wellbeing.journal));candidate.wellbeing.journalDraft=JSON.parse(JSON.stringify(data.wellbeing.journalDraft));}
  const sourceHasAccounts=kind==='accounts'||Array.isArray(obj.budget?.accounts);
  const legacyAccountsPreserved=(kind==='all'||kind==='data')&&!sourceHasAccounts&&data.budget.accounts.length>0;
  if(legacyAccountsPreserved){
   candidate.budget.accounts=data.budget.accounts.map(a=>({...a}));
   candidate.budget.spendingAccountId=data.budget.spendingAccountId||'';
  }
  const counts=`${candidate.todo.length} tasks, ${candidate.recipes.length} recipes, ${candidate.nutrients.length} nutrition items, ${candidate.foodLogs.length} Food Log days`;
  const scope=kind==='todo'?'To Do only':kind==='accounts'?'Account balances ONLY':kind==='data'?'all sections except To Do':'ALL sections';
  const before={journal:data.wellbeing.journal.length,moods:data.wellbeing.checkins.length,activities:data.wellbeing.activities.length,calm:data.wellbeing.calmSessions.length,workouts:data.fitness.sessions.length,accounts:data.budget.accounts.length,tasks:data.todo.length,recipes:data.recipes.length,nutrition:data.nutrients.length,foodlog:data.foodLogs.length,notes:data.notes.length,pantry:data.pantry.length,plan:data.weeklyPlan.length};
  const after={journal:candidate.wellbeing.journal.length,moods:candidate.wellbeing.checkins.length,activities:candidate.wellbeing.activities.length,calm:candidate.wellbeing.calmSessions.length,workouts:candidate.fitness.sessions.length,accounts:candidate.budget.accounts.length,tasks:candidate.todo.length,recipes:candidate.recipes.length,nutrition:candidate.nutrients.length,foodlog:candidate.foodLogs.length,notes:candidate.notes.length,pantry:candidate.pantry.length,plan:candidate.weeklyPlan.length};
  const secureCount=candidate.notes.filter(x=>x.secure).length;
  const rows=Object.keys(before).map(k=>`<tr><td>${esc(k)}</td><td>${before[k]}</td><td>${after[k]}</td></tr>`).join('');
  const cleanFile=String(file.name||'Everything backup');
  const wellbeingNotice=legacyWellbeingPreserved?'<div class="notice"><b>Older backup:</b> No wellbeing section was included, so this device’s existing mood, activity and calm records will be kept.</div>':'';
  const fitnessNotice=legacyFitnessPreserved?'<div class="notice"><b>Legacy backup:</b> No Fitness section was included, so the existing workouts on this device will be kept.</div>':'';
  const accountNotice=legacyAccountsPreserved?'<div class="notice"><b>Legacy backup:</b> No account list was included, so existing accounts on this device will be retained.</div>':!sourceHasAccounts&&(kind==='all'||kind==='data')?'<div class="notice"><b>No account data in this file.</b> If you expected your accounts, make a new export on the device where they appear in Budget. This file cannot transfer them.</div>':after.accounts===0&&before.accounts>0?'<div class="notice"><b>Warning:</b> This file would remove all '+before.accounts+' existing account balances. Cancel if that is not intended.</div>':'<div class="notice">Account balances in selected file: <b>'+after.accounts+'</b>. Confirm this matches the source device before restoring.</div>';
  DIALOG_CONTENT.innerHTML=`<h2>Review backup before restoring</h2>${accountNotice}${fitnessNotice}${wellbeingNotice}${legacyJournalPreserved?'<div class="notice"><b>Older backup:</b> This file has no daily journal. Your existing journal and draft will be kept.</div>':''}<p class="tiny"><b>${esc(cleanFile)}</b> · ${esc(obj.exportedAt?new Date(obj.exportedAt).toLocaleString('en-GB'):'Export date unavailable')} · ${esc(kind)} file</p><div class="notice"><b>Will replace:</b> ${scope}. Changes made after the backup date will be lost. This is a restore, not a merge.</div><div class="scroll-table"><table class="data-table"><thead><tr><th>Section</th><th>Now</th><th>After</th></tr></thead><tbody>${rows}</tbody></table></div><p class="tiny">Includes ${secureCount} password-encrypted note(s). Their contents remain encrypted; passwords are still required.</p><div class="restore-safety"><button type="button" class="btn secondary" id="restore-download-safety">1. Download current full backup</button><label><input type="checkbox" id="restore-confirm-check"> I have saved a backup and understand this replaces ${scope}.</label></div><p id="restore-error" role="alert" class="form-error"></p><div class="dialog-actions"><button type="button" class="btn light" id="restore-cancel">Cancel</button><button type="submit" class="btn danger" id="restore-apply">Restore selected file</button></div>`;
  EDIT_FORM.onsubmit=e=>{e.preventDefault();const message=DIALOG_CONTENT.querySelector('#restore-error');if(!DIALOG_CONTENT.querySelector('#restore-confirm-check')?.checked){message.textContent='Please download a safety backup and acknowledge the replacement first.';return;}
   const previous=localStorage.getItem(STORE_KEY);let serialized;
   try{serialized=JSON.stringify(candidate);localStorage.setItem(STORE_KEY,serialized);if(localStorage.getItem(STORE_KEY)!==serialized)throw new Error('Storage verification failed');}
   catch(error){try{if(previous===null)localStorage.removeItem(STORE_KEY);else localStorage.setItem(STORE_KEY,previous);}catch{} message.textContent='Could not save the restore. Your previous data was kept. Check device storage.';return;}
   data=candidate;lockOpenNote();checkedShop=new Set(data.shoppingChecked||[]);randomizedRecipes=[];DIALOG.close();
   importFeedback=`Restored ${cleanFile} successfully: ${counts}. Save an updated backup after making changes.`;route='settings';render();toast('Backup imported and verified.');
  };
  DIALOG_CONTENT.querySelector('#restore-download-safety').onclick=()=>exportBy('all');
  DIALOG_CONTENT.querySelector('#restore-cancel').onclick=()=>{DIALOG.close();importFeedback='Restore cancelled. Current data unchanged.';route='settings';render();};
  DIALOG.showModal();

 }catch(error){importFeedback='Import not completed: '+(error?.message||String(error));render();toast('Import failed. See Data & settings for details.');}
}
IMPORT_INPUT.addEventListener('change',()=>{const file=IMPORT_INPUT.files?.[0];if(file)handleImportFile(file,pendingImport||'auto');});
document.addEventListener('change',event=>{if(event.target?.id==='json-import-direct'){const file=event.target.files?.[0];if(file)handleImportFile(file,'auto');}});
function exportShopping(){const list=shopList();const items=[...list.needed.map(v=>{const ref=nutrientFor(v.name),alt=data.extras.find(x=>x.name.toLowerCase()===v.name.toLowerCase());return {category:ref?.category||alt?.category||'Uncategorized ingredients',name:v.name,quantity:`${fmtNumber(v.amount,2)} ${v.unit==='legacy'?'(unit not set)':v.unit}`,key:'ing:'+v.key};}),...list.foods.filter(v=>v.remaining>0).map(v=>{const ref=data.nutrients.find(x=>x.id===v.nutritionId)||nutrientFor(v.name);return {category:ref?.category||'Uncategorized ingredients',name:ref?.name||v.name,quantity:`${fmtNumber(v.remaining,2)} ${v.unit||'pcs'}`,key:'food:'+v.id};}),...list.extras.map(x=>({category:x.category||'Other',name:x.name,quantity:'',key:'extra:'+x.id}))].sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name));const txt=[`Everything shopping list — ${today()}`,'','[x] = already bought',...items.map(x=>`${checkedShop.has(x.key)?'[x]':'[ ]'} ${x.category}: ${x.quantity} ${x.name}`)].join('\n');downloadBlob('Everything_Shopping_List.txt',new Blob([txt],{type:'text/plain;charset=utf-8'}));}
function onAction(act,key){let obj,idx,day,item;const quick=document.getElementById('quick-add-menu');if(act!=='toggle-quick-add'&&quick){quick.hidden=true;document.getElementById('quick-add-button')?.setAttribute('aria-expanded','false');}if(act.startsWith('nav-')){location.hash='#'+act.slice(4);return;}switch(act){
case 'toggle-quick-add':{if(quick){quick.hidden=!quick.hidden;document.getElementById('quick-add-button')?.setAttribute('aria-expanded',String(!quick.hidden));if(!quick.hidden)quick.querySelector('button')?.focus();}break;}
case 'edit-targets':goalsForm();break;
case 'toggle-trends':filter.showTrends=!filter.showTrends;render();break;case 'trends-7':filter.trends='7';render();break;case 'trends-30':filter.trends='30';render();break;
case 'week-prev':filter.planWeek=shiftDate(currentPlanWeek(),-7);render();break;case 'week-next':filter.planWeek=shiftDate(currentPlanWeek(),7);render();break;
case 'clear-plan-shopping':data.weeklyShopWeek='';save();render();toast('Weekly meals removed from Shopping.');break;case 'week-use-shopping':data.weeklyShopWeek=data.weeklyShopWeek===currentPlanWeek()?'':currentPlanWeek();save();render();toast(data.weeklyShopWeek?'Week added to shopping.':'Weekly shopping link removed.');break;
case 'plan-slot':{const parts=key.split('::');if(parts.length===2&&safeDate(parts[0])&&MEAL_SLOTS.includes(parts[1]))mealPlanForm(parts[0],parts[1]);break;}
case 'new-pantry-other':newPantryOtherForm();break;
case 'edit-pantry-other':obj=data.extras.find(x=>x.id===key);if(obj)pantryOtherForm(obj);break;
case 'untrack-pantry-other':obj=data.extras.find(x=>x.id===key);if(obj)confirmDelete('Stop tracking stock for '+obj.name+'? The reusable shopping item will remain.',()=>{delete obj.stock;});break;
case 'pantry-other-shop':obj=data.extras.find(x=>x.id===key);if(obj){obj.selected=true;checkedShop.delete('extra:'+obj.id);data.shoppingChecked=[...checkedShop];save();render();toast('Added to Shopping: '+obj.name);}break;
case 'new-pantry':pantryForm();break;case 'edit-pantry':obj=data.pantry.find(x=>x.id===key);if(obj)pantryForm(obj);break;case 'delete-pantry':confirmDelete('Remove this stock item?',()=>data.pantry=data.pantry.filter(x=>x.id!==key));break;
case 'pantry-shop':obj=data.pantry.find(x=>x.id===key);if(obj){data.shoppingFoods.push({id:id(),name:obj.name,nutritionId:obj.nutritionId,amount:Math.max(1,n(obj.lowAt)||1),unit:obj.unit});save();navigate('shopping');toast('Stock item added to Shopping.');}break;
case 'new-expense':spendingForm();break;case 'delete-expense':confirmDelete('Delete this recorded expense? The current balance is not changed automatically.',()=>data.spendingLog=data.spendingLog.filter(x=>x.id!==key));break;
case 'open-barcode':openBarcodeDialog();break;case 'save-barcode-product':if(barcodeCandidate){if(data.nutrients.some(x=>String(x.barcode||'')===barcodeCandidate.barcode||String(x.name).toLowerCase()===barcodeCandidate.name.toLowerCase())){toast('This product is already in Nutrition.');break;}data.nutrients.push(barcodeCandidate);barcodeCandidate=null;save();DIALOG.close();navigate('nutrition');toast('Product saved to Nutrition.');}break;
case 'search-open':{const at=key.indexOf('::'),dest=key.slice(0,at),rid=key.slice(at+2);let record;if(dest==='notes'){navigate('notes');onAction('open-note',rid);}else{if(dest==='todo'){record=data.todo.find(x=>x.id===rid);filter.tasks='all';filter.taskSearch=record?.text||'';}if(dest==='meals'){record=data.recipes.find(x=>x.id===rid);filter.recipes=record?.name||'';}if(dest==='nutrition'){record=data.nutrients.find(x=>x.id===rid);filter.nutrients=record?.name||'';}if(dest==='events'){record=data.events.find(x=>x.id===rid);filter.events='all';filter.eventSearch=record?.name||'';}navigate(dest);}break;}
case 'log-favorite':obj=data.foodFavorites.find(x=>x.id===key);if(obj)logFromSaved(obj);break;
case 'remove-favorite':data.foodFavorites=data.foodFavorites.filter(x=>x.id!==key);save();render();toast('Removed from favourites.');break;
case 'toggle-favorite':[day,item]=getLogEntry(key);if(item)favoriteToggle(item);break;
case 'log-again':[day,item]=getLogEntry(key);if(item)logFromSaved(item);break;
case 'water-250':case 'water-500':case 'water-minus':{const amount=act==='water-500'?500:act==='water-250'?250:-250;data.water[today()]=Math.max(0,waterToday()+amount);save();render();break;}
case 'sort-todo-default':filter.taskSort='due';render();break;case 'sort-todo-colour':filter.taskSort='colour';render();break;
case 'pin-task':obj=data.todo.find(x=>x.id===key);if(obj){obj.pinned=!obj.pinned;save();render();}break;case 'new-task':taskForm();break;case 'edit-task':taskForm(data.todo.find(x=>x.id===key));break;case 'delete-task':confirmDelete('Delete this task?',()=>data.todo=data.todo.filter(x=>x.id!==key));break;case 'toggle-task':obj=data.todo.find(x=>x.id===key);if(obj){if(obj.completed){obj.completed=false;const pos=data.taskHistory.findLastIndex(x=>x.taskId===obj.id&&x.date===today());if(pos>=0)data.taskHistory.splice(pos,1);}else if(obj.frequency==='one-time'||obj.frequency==='0'||!obj.frequency){obj.completed=true;data.taskHistory.push({id:id(),taskId:obj.id,date:today()});}else{obj.lastCompleted=today();obj.due=addDays(today(),obj.frequency);data.taskHistory.push({id:id(),taskId:obj.id,date:today()});}save();render();}break;
case 'new-bill':billForm();break;case 'edit-bill':billForm(data.budget.bills.find(x=>x.id===key));break;case 'delete-bill':confirmDelete('Delete this upcoming bill?',()=>data.budget.bills=data.budget.bills.filter(x=>x.id!==key));break;case 'toggle-bill':obj=data.budget.bills.find(x=>x.id===key);if(obj){obj.paid=!obj.paid;save();render();toast(obj.paid?'Bill marked paid. Remember to update your balance.':'Bill marked unpaid.');}break;
case 'new-budget':budgetForm();break;case 'edit-budget':budgetForm(data.budget.monthly.find(x=>x.id===key));break;case 'delete-budget':confirmDelete('Delete this budget item?',()=>data.budget.monthly=data.budget.monthly.filter(x=>x.id!==key));break;case 'edit-balance':updateSpendingBalance();break;
case 'new-account':accountForm();break;case 'import-accounts':importBy('accounts');break;case 'export-accounts':exportBy('accounts');break;
case 'edit-account':obj=data.budget.accounts.find(x=>x.id===key);if(obj)accountForm(obj);break;
case 'select-spending-account':obj=data.budget.accounts.find(x=>x.id===key);if(obj){data.budget.spendingAccountId=obj.id;save();render();toast(obj.name+' is now the daily-budget account.');}break;
case 'clear-spending-account':data.budget.spendingAccountId='';save();render();toast('Daily allowance now uses your manual spending balance.');break;
case 'delete-account':obj=data.budget.accounts.find(x=>x.id===key);if(obj)confirmDelete('Delete '+obj.name+' from the account overview? This does not affect your monthly budget items.',()=>{data.budget.accounts=data.budget.accounts.filter(x=>x.id!==key);if(data.budget.spendingAccountId===key)data.budget.spendingAccountId='';});break;
case 'new-event':eventForm();break;case 'edit-event':eventForm(data.events.find(x=>x.id===key));break;case 'delete-event':confirmDelete('Delete this event?',()=>data.events=data.events.filter(x=>x.id!==key));break;
case 'new-recipe':recipeForm();break;case 'edit-recipe':recipeForm(data.recipes.find(x=>x.id===key));break;case 'delete-recipe':obj=data.recipes.find(x=>x.id===key);confirmDelete('Delete this recipe?',()=>{data.recipes=data.recipes.filter(x=>x.id!==key);data.selectedMeals=data.selectedMeals.filter(x=>x!==obj?.name);data.weeklyPlan=data.weeklyPlan.filter(x=>x.recipeId!==key);randomizedRecipes=randomizedRecipes.filter(x=>x!==key);});break;case 'toggle-recipe':obj=data.recipes.find(x=>x.id===key);if(obj){data.selectedMeals=data.selectedMeals.includes(obj.name)?data.selectedMeals.filter(v=>v!==obj.name):[...data.selectedMeals,obj.name];save();render();}break;
case 'random-recipes':{const source=data.recipes.filter(x=>recipeMacros(x).complete);const pool=(source.length>=3?source:data.recipes).slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}randomizedRecipes=pool.slice(0,3).map(x=>x.id);render();toast(randomizedRecipes.length?`${randomizedRecipes.length} random recipe(s) picked.`:'Add recipes first.');break;}
case 'add-random-recipes':for(const rid of randomizedRecipes){const r=data.recipes.find(x=>x.id===rid);if(r&&!data.selectedMeals.includes(r.name))data.selectedMeals.push(r.name);}save();render();toast('Selected recipes added to shopping list.');break;
case 'sort-notes-default':filter.noteSort='recent';render();break;case 'sort-notes-colour':filter.noteSort='colour';render();break;
case 'open-home-note':navigate('notes');onAction('open-note',key);break;
case 'uncheck-all-note':void uncheckAllNote(key);break;
case 'new-note':noteForm();break;case 'open-note':obj=data.notes.find(x=>x.id===key);if(obj){if(obj.secure)openSecureNote(obj);else{activeNoteId=obj.id;unlockedNote=null;render();}}break;case 'back-notes':case 'lock-note':lockOpenNote();render();break;case 'edit-note':obj=data.notes.find(x=>x.id===key);if(obj)noteForm(obj);break;case 'delete-note':confirmDelete('Delete this note?',()=>{data.notes=data.notes.filter(x=>x.id!==key);lockOpenNote();});break;
case 'quick-shopping-food':shoppingFoodModal();break;case 'edit-shopping-food':obj=data.shoppingFoods.find(x=>x.id===key);if(obj)shoppingFoodModal(obj);break;
case 'remove-shopping-food':confirmDelete('Remove this food item from your shopping list?',()=>{data.shoppingFoods=data.shoppingFoods.filter(x=>x.id!==key);checkedShop.delete('food:'+key);data.shoppingChecked=[...checkedShop];});break;
case 'new-extra':extraForm();break;case 'edit-extra':extraForm(data.extras.find(x=>x.id===key));break;case 'delete-extra':confirmDelete('Delete shopping item?',()=>{data.extras=data.extras.filter(x=>x.id!==key);checkedShop.delete('extra:'+key);data.shoppingChecked=[...checkedShop];});break;case 'quick-extra':{const input=[...APP.querySelectorAll('[data-category-input]')].find(el=>el.dataset.categoryInput===key);const name=input?.value.trim();if(!name){toast('Enter a shopping item name.');break;}if(data.extras.some(x=>x.category===key&&x.name.toLowerCase()===name.toLowerCase())){toast('This item already exists in that category.');break;}data.extras.push({id:id(),name,category:key,selected:true});save();render();toast('Shopping item added.');break;}
case 'toggle-extra':obj=data.extras.find(x=>x.id===key);if(obj){obj.selected=!obj.selected;save();render();}break;case 'clear-shop-checks':checkedShop.clear();saveShoppingChecks();render();break;case 'export-shopping':exportShopping();break;
case 'new-nutrient':nutrientForm();break;case 'edit-nutrient':nutrientForm(data.nutrients.find(x=>x.id===key));break;
case 'log-nutrient':logEntryForm(null,null,{kind:'ingredient',id:key});break;case 'log-recipe':logEntryForm(null,null,{kind:'recipe',id:key});break;case 'new-log':logEntryForm();break;case 'add-log-day':logEntryForm(data.foodLogs.find(x=>x.id===key));break;case 'edit-log':[day,item]=getLogEntry(key);if(day&&item)logEntryForm(day,item);break;case 'delete-log':[day,item]=getLogEntry(key);if(day&&item)confirmDelete('Remove this food entry?',()=>{day.entries=day.entries.filter(x=>x.id!==item.id);});break;
case 'prev-archive':filter.archivePage=Math.max(0,filter.archivePage-1);render();break;case 'next-archive':filter.archivePage++;render();break;case 'new-archive-row':if(!filter.archiveSheet){toast('Import data before adding archive rows.');break;}obj=data.archive[filter.archiveSheet]||[];idx=Math.max(0,...obj.map(x=>Number(x.row)||0))+1;obj.push({row:idx,cells:{A:''}});data.archive[filter.archiveSheet]=obj;save();filter.archivePage=Math.max(0,Math.ceil(obj.length/50)-1);filter.archiveSearch='';render();toast('Row added. Click a cell to edit.');break;case 'edit-archive':{const [rowStr,col]=key.split('::');const arr=data.archive[filter.archiveSheet]||[];const record=arr.find(x=>String(x.row)===rowStr);if(!record)return;modal(`Edit ${filter.archiveSheet} · ${col}${rowStr}`,[inputField('value','Cell value',record.cells[col]??'','textarea',{wide:true})],o=>{record.cells[col]=o.value;});break;}
case 'import-todo':importBy('todo');break;case 'import-data':importBy('data');break;case 'import-all':importBy('all');break;case 'export-todo':exportBy('todo');break;case 'export-data':exportBy('data');break;case 'export-all':exportBy('all');break;case 'reset-all':if(confirm('This will permanently erase local app data on THIS device. Export a backup first. Continue?')){data=BLANK();lockOpenNote();checkedShop.clear();randomizedRecipes=[];save();render();toast('Local data erased.');}break;
default:break;}}
function getLogEntry(key){const [d,e]=key.split('::');const day=data.foodLogs.find(x=>x.id===d);return [day,day?.entries.find(x=>x.id===e)];}
document.addEventListener('click',e=>{const button=e.target.closest('[data-action]');if(!button)return;e.preventDefault();onAction(button.dataset.action,button.dataset.id||'');});
document.addEventListener('input',e=>{const fld=e.target.closest('[data-filter]');if(!fld||fld.type==='number'||fld.tagName==='SELECT')return;filter[fld.dataset.filter]=fld.value;const selectionStart=(typeof fld.selectionStart==='number')?fld.selectionStart:null;render();const replacement=APP.querySelector(`[data-filter="${fld.dataset.filter}"]`);replacement?.focus();if(selectionStart!==null&&replacement?.setSelectionRange)replacement.setSelectionRange(selectionStart,selectionStart);});
document.addEventListener('submit',e=>{if(e.target?.id!=='shop-food-form')return;e.preventDefault();const name=document.getElementById('shopping-food-name')?.value?.trim();const ref=nutrientFor(name);if(!ref){toast('This food is not in Nutrition. Add its nutrition values there first.');return;}const amount=Number(document.getElementById('shopping-food-amount')?.value);const unit=document.getElementById('shopping-food-unit')?.value;if(!Number.isFinite(amount)||amount<=0||!['pcs','g','ml'].includes(unit)){toast('Enter a valid positive quantity.');return;}data.shoppingFoods.push({id:id(),nutritionId:ref.id||'',name:ref.name,amount,unit});save();render();toast('Food added from Nutrition.');});
document.addEventListener('change',async e=>{const filterField=e.target.closest('[data-filter]');if(filterField&&(filterField.type==='number'||filterField.tagName==='SELECT')){filter[filterField.dataset.filter]=filterField.value;render();return;}const noteCheck=e.target.closest('[data-note-check]');if(noteCheck){const [noteId,itemId]=noteCheck.dataset.noteCheck.split('::');const note=data.notes.find(x=>x.id===noteId);const plain=note?.secure?(unlockedNote?.id===noteId?unlockedNote:null):note;const item=plain?.items?.find(x=>x.id===itemId);if(item){const wasChecked=item.checked,oldUpdatedAt=note.updatedAt;item.checked=noteCheck.checked;note.updatedAt=new Date().toISOString();if(note.secure){noteCheck.disabled=true;try{const oldSec=note.secure;note.secure=await encryptNoteContent({content:unlockedNote.content,items:unlockedNote.items},unlockedNote.key,oldSec);if(!save()){note.secure=oldSec;note.updatedAt=oldUpdatedAt;item.checked=wasChecked;throw new Error('Storage is full');}}catch(error){note.updatedAt=oldUpdatedAt;item.checked=wasChecked;toast('Checklist change could not be saved.');}}else{if(!save()){note.updatedAt=oldUpdatedAt;item.checked=wasChecked;}}render();}return;}const extra=e.target.closest('[data-extra-toggle]');if(extra){onAction('toggle-extra',extra.dataset.extraToggle);return;}const check=e.target.closest('[data-shop-check]');if(check){if(check.checked)checkedShop.add(check.dataset.shopCheck);else checkedShop.delete(check.dataset.shopCheck);saveShoppingChecks();render();}});
document.addEventListener('click',e=>{if(!e.target.closest('#quick-add-wrap')){const menu=document.getElementById('quick-add-menu');if(menu)menu.hidden=true;document.getElementById('quick-add-button')?.setAttribute('aria-expanded','false');}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const menu=document.getElementById('quick-add-menu');if(menu)menu.hidden=true;}if(e.key==='Enter'&&e.target.matches('[data-category-input]')){e.preventDefault();onAction('quick-extra',e.target.dataset.categoryInput);}});
DIALOG.addEventListener('close',()=>{stopBarcodeScanner();if(!DIALOG.open){DIALOG_CONTENT.replaceChildren();EDIT_FORM.onsubmit=null;}});
document.addEventListener('visibilitychange',()=>{const sensitiveEditor=DIALOG.open&&(DIALOG_CONTENT.querySelector('#note-protection')?.checked||DIALOG_CONTENT.querySelector('#note-unlock-password'));if(document.hidden&&(unlockedNote||sensitiveEditor)){if(DIALOG.open){DIALOG.close();DIALOG_CONTENT.replaceChildren();}lockOpenNote();render();}});
window.addEventListener('pagehide',lockOpenNote);
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));document.getElementById('backup-shortcut').addEventListener('click',exportFullBackup);
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
navigate(location.hash.slice(1)||oceanSessionRead(OCEAN_LAST_ROUTE_KEY)||'home');
})();
