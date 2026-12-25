
'use strict';
// The published /app/ version must never share workout storage with the original page.
const separateApp=true;
const DB_NAME=separateApp?'GymLogFamilyDB':'GymTrackerIPhoneDB', STORE='workoutSessions', RECORD='current_workout_v2', LS_KEY=separateApp?'gym_log_family_current_v1':'gym_tracker_iphone_ls_v2', HISTORY='workout_history_v1', HISTORY_LS=separateApp?'gym_log_family_history_v1':'gym_tracker_history_v1', THEME_KEY=separateApp?'gym_log_family_theme':'gym_log_theme', RECOVERY_KEY=separateApp?'gym_log_family_recovery_v1':'gym_tracker_recovery_v1';
const $=id=>document.getElementById(id);
const uid=()=>globalThis.crypto?.randomUUID?.()||('id'+Date.now().toString(36)+Math.random().toString(36).slice(2));
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photoOK=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s);
const icons={
 treadmill:'<path d="M3 19h18l-3-4H6zM17 15V5h-4M5 8l4 2 3-3 3 4M9 10l-2 5M12 7l1-3"/><circle cx="15" cy="3" r="1.5"/>',
 press:'<path d="M4 5v7h16V5M3 5h3M18 5h3M12 12v8M8 20h8M8 7l4 3 4-3"/><circle cx="12" cy="5" r="2"/>',
 pull:'<path d="M3 3h18M5 3v5M19 3v5M5 8l7 3 7-3M12 11v7M8 21l4-3 4 3"/><circle cx="12" cy="7" r="2"/>',
 leg:'<path d="M3 17h5l4-6 6 2 3-7M4 11v10M8 21h7M18 3l4 2M12 11l-2-3"/><circle cx="8" cy="5" r="2"/>',
 row:'<path d="M3 18h18M6 18v-4h7l4-7M13 14l-3-5 8-1M18 5v5M4 21v-3M20 21v-3"/><circle cx="8" cy="5" r="2"/>',
 shoulder:'<path d="M3 5h4M17 5h4M5 3v4M19 3v4M5 7v3l7 2 7-2V7M12 12v7M8 21l4-2 4 2"/><circle cx="12" cy="7" r="2"/>',
 curl:'<path d="M5 12h7l3 6h6M6 12v8M3 20h9M17 15v6M3 9h5"/><circle cx="7" cy="5" r="2"/>',
 core:'<path d="M5 20h15M8 20l3-6-4-5 5-3M11 14l7 2 2 4M4 10l3-1"/><circle cx="15" cy="4" r="2"/>',
 back:'<path d="M3 20h18M6 20l6-9 6-3M12 11l-5-4M12 11l5 7M7 7l2-3"/><circle cx="20" cy="6" r="2"/>',
 triceps:'<path d="M4 4h16M6 4v8l6 3 6-3V4M12 15v6M8 21h8"/><circle cx="12" cy="8" r="2"/>',
 biceps:'<path d="M4 18h16M7 18V9l4 3 4-4M4 8h6M15 6v4M12 18v3"/><circle cx="9" cy="5" r="2"/>',
 fly:'<path d="M3 7v6l9 2 9-2V7M12 15v6M8 21h8M2 7h3M19 7h3"/><circle cx="12" cy="9" r="2"/>',
 out:'<path d="M12 10v5M12 15l-6 6M12 15l6 6M8 12H2m0 0 3-3m-3 3 3 3M16 12h6m0 0-3-3m3 3-3 3"/><circle cx="12" cy="6" r="2"/>',
 in:'<path d="M12 10v5M12 15l-4 6M12 15l4 6M1 12h6m0 0L4 9m3 3-3 3M23 12h-6m0 0 3-3m-3 3 3 3"/><circle cx="12" cy="6" r="2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',chevron:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="m14 5-7 7 7 7M7 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',photo:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="m3 16 5-5 5 5 3-3 5 5M8 5l2-3h4l2 3"/><circle cx="16" cy="9" r="1"/>',print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 10h1"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>'};
icons.trash='<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>';
icons.copy='<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>';
icons.legExtension='<path d="M3 20h18M5 20V9l5 4h5l4-3M10 13v7M15 13l4 5M3 8l4-3M17 18h5"/><circle cx="6" cy="4" r="1.5"/>';
icons.rearDelt='<path d="M5 3h14M5 3v17M19 3v17M5 10l7 4 7-4M12 14v7M9 21h6M3 8h4M17 8h4"/><circle cx="12" cy="8" r="2"/>';
icons.overhead='<path d="M3 4h18M5 2v4M19 2v4M7 5v4l5 3 5-3V5M12 12v8M8 21h8M5 15h4M15 15h4"/><circle cx="12" cy="8" r="1.5"/>';
const T=GymTiming;
// Tile coordinates refer to the latest unmodified white-icon / gold-border sheet (1512 × 2688).
const machines=[
 {name:'Treadmill',kind:'cardio',tile:[65,65]},
 {name:'Bicycle',kind:'cardio',tile:[536,65]},
 {name:'Orbitrack',kind:'cardio',tile:[536,2225]},
 {name:'Chest Press',tile:[1006,65]},
 {name:'Lat Pull Down',tile:[65,497]},
 {name:'Leg Press',tile:[536,497]},
 {name:'Row',tile:[1006,497]},
 {name:'Shoulder Press',tile:[65,929]},
 {name:'Leg Curl',tile:[536,929]},
 {name:'Leg Extension',customIcon:'legExtension',color:'#8a551b'},
 {name:'Abdominal',tile:[1006,929]},
 {name:'Back Extension',tile:[65,1361]},
 {name:'Triceps Press',tile:[536,1361]},
 {name:'Biceps Curl',tile:[1006,1361]},
 {name:'Pec Fly',tile:[65,1793]},
 {name:'Rear Delt',customIcon:'rearDelt',color:'#293d89'},
 {name:'Overhead',customIcon:'overhead',color:'#286556'},
 {name:'Hip Abductor',alias:'Push outside',tile:[536,1793]},
 {name:'Hip Adductor',alias:'Push to close',tile:[1006,1793]},
 {name:'Stair Climb',kind:'cardio',tile:[65,2225]},
 {name:'Other',tile:[1006,2225]}
];
const definition=m=>machines.find(x=>x.name.toLowerCase()===String(m.name).toLowerCase()||x.alias?.toLowerCase()===String(m.name).toLowerCase())||machines.at(-1);
const isCardio=m=>m.kind==='cardio'?true:m.kind==='strength'?false:definition(m).kind==='cardio';
const svg=(key,large=false)=>`<svg class="icon${large?' large':''}" aria-hidden="true" viewBox="0 0 24 24">${icons[key]||icons.press}</svg>`;
function art(m,mini=false){
 const item=definition(m);
 let content,viewBox;
 if(item.customIcon){
  viewBox='0 0 442 402';
  content=`<rect x="3" y="3" width="436" height="396" rx="50" fill="${item.color}" stroke="#ae9232" stroke-width="6"/><rect x="10" y="10" width="422" height="382" rx="43" fill="none" stroke="white" stroke-width="4"/><svg x="109" y="50" width="224" height="224" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${icons[item.customIcon]}</svg><text x="221" y="352" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="32" font-weight="700">${esc(item.name)}</text>`;
 }else{
  const [x,y]=item.tile;viewBox=`${x} ${y} 442 402`;
  content='<image href="assets/machines.png?v=safari-icons-4" x="0" y="0" width="1512" height="2688"/>';
 }
 const tile=`<svg class="machine-artwork" xmlns="http://www.w3.org/2000/svg" width="442" height="402" viewBox="${viewBox}" aria-hidden="true" focusable="false">${content}</svg>`;
 return mini?`<span class="mini-art" aria-hidden="true">${tile}</span>`:tile;
}
const startingWeights={legpress:100,chestpress:40,latpulldown:80,shoulderpress:40,row:50,legcurl:50,legextension:50,hipabductor:70,hipadductor:50,pecfly:40,reardelt:40,overhead:30,tricepspress:70,bicepscurl:20,backextension:60};
const weightAliases={abduction:'hipabductor',abductor:'hipabductor',pushoutside:'hipabductor',adduction:'hipadductor',adductor:'hipadductor',pushtoclose:'hipadductor',peacefly:'pecfly',pecdeck:'pecfly',reardeltoid:'reardelt'};
function startingWeight(name,unit){const key=String(name).toLowerCase().replace(/[^a-z0-9]/g,''),lbs=startingWeights[weightAliases[key]||key];return lbs===undefined?'':String(unit==='kg'?Math.round(lbs/2.2046226218*10)/10:lbs)}
let state={title:'',date:today(),unit:'lbs',updatedAt:0,machines:[]}, db=null, ready=false, loadFailed=false, page='choose', machineId=null, setIndex=0, history=null, saveRevision=0, lastWrite=Promise.resolve(), saveMessage='Opening storage…', saveKind='pending', recoveryCandidates=[], recoveryPending=false, pendingDeleteId=null, pendingDeleteSetId=null;
const newSet=(weight='',reps='12')=>({id:uid(),weight,reps,completed:false,touched:false,autoDraft:true,timing:T.normalize()});
function normalize(raw){
 if(!raw||!Array.isArray(raw.machines))throw Error('This file is not a workout backup.');
 const ids=new Set();
 return {...raw,title:String(raw.title||''),date:/^\d{4}-\d{2}-\d{2}$/.test(raw.date)?raw.date:today(),unit:raw.unit==='kg'||raw.unit==='كجم'?'kg':'lbs',updatedAt:Number(raw.updatedAt)||0,machines:raw.machines.map(m=>{
  if(!m||typeof m!=='object')throw Error('A machine in this backup could not be read.');
  const id=typeof m.id==='string'&&/^[\w-]{4,80}$/.test(m.id)&&!ids.has(m.id)?m.id:uid();ids.add(id);
  const cardio=isCardio(m),oldElapsed=Math.max(0,Number(m.elapsedSec)||0)*1000;
  const timing=T.normalize(m.timing,oldElapsed);
  const sets=(Array.isArray(m.sets)?m.sets:[]).map(s=>{
   if(!s||typeof s!=='object')throw Error('A set in this backup could not be read.');
   return {...s,id:typeof s.id==='string'?s.id:uid(),weight:String(s.weight??''),reps:String(s.reps??''),completed:!!s.completed,touched:!!s.touched||(!s.autoDraft&&(String(s.reps??'')!==''||String(s.weight??'')!=='')),timing:T.normalize(s.timing)};
  });
  return {...m,id,name:String(m.name||'Unnamed machine'),note:String(m.note||''),photo:photoOK(m.photo)?m.photo:null,kind:cardio?'cardio':'strength',mode:m.mode==='quick'?'quick':'sets',sets:sets.length||cardio?sets:[newSet('','')],timing,isRunning:false,startedAt:null};
 })};
}
function openDB(){return new Promise(resolve=>{
 let settled=false;const done=value=>{if(!settled){settled=true;resolve(value)}};
 try{const req=indexedDB.open(DB_NAME,1);const timeout=setTimeout(()=>done(null),4000);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
 req.onsuccess=()=>{clearTimeout(timeout);if(settled){req.result.close();return}req.result.onversionchange=()=>{req.result.close();db=null;setSave('Storage changed. Download a backup before closing.','warning')};done(req.result)};
 req.onerror=req.onblocked=()=>{clearTimeout(timeout);done(null)};
 }catch{done(null)}
})}
function readDB(key){return new Promise(resolve=>{if(!db)return resolve(null);try{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).get(key);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);tx.onabort=()=>resolve(null)}catch{resolve(null)}})}
function writeDB(payload,archive){return new Promise(resolve=>{if(!db)return resolve(false);try{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(payload,RECORD);if(archive)tx.objectStore(STORE).put(archive,HISTORY);tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false)}catch{resolve(false)}})}
function setSave(message,kind='ok'){saveMessage=message;saveKind=kind;document.querySelectorAll('.save-state').forEach(el=>{el.textContent=message;el.dataset.kind=kind})}
function save(){
 if(!ready||loadFailed||recoveryPending)return Promise.resolve(false);
 state.updatedAt=Date.now();const revision=++saveRevision;const payload=JSON.parse(JSON.stringify(state));payload.photosOmitted=false;let localFull=false, localText=false;
 try{localStorage.setItem(LS_KEY,JSON.stringify(payload));localFull=true}catch{try{localStorage.setItem(LS_KEY,JSON.stringify({...payload,machines:payload.machines.map(m=>({...m,photo:null})),photosOmitted:true}));localText=true}catch{}}
 setSave('Saving on this device…','pending');
 lastWrite=lastWrite.catch(()=>false).then(async()=>{const idbOK=await writeDB(payload,history);const complete=idbOK||localFull;
 if(revision===saveRevision)setSave(complete?'Saved on this device':localText?'Workout saved; photos need a backup file.':'Could not save on this device. Download a backup now.',complete?'ok':localText?'warning':'error');return complete});
 return lastWrite;
}
async function init(){
 db=await openDB();const [idb,archive]=await Promise.all([readDB(RECORD),readDB(HISTORY)]);
 const candidates=[];if(idb!==null)candidates.push({source:'IndexedDB',data:idb});
 try{const raw=localStorage.getItem(LS_KEY);if(raw!==null){try{candidates.push({source:'LocalStorage',data:JSON.parse(raw)})}catch{recoveryCandidates.push({source:'LocalStorage',rawText:raw})}}}catch{}
 try{history=archive||JSON.parse(localStorage.getItem(HISTORY_LS))}catch{history=archive}
 candidates.sort((a,b)=>(Number(b.data?.updatedAt)||0)-(Number(a.data?.updatedAt)||0));
 let loaded=false;
 for(const candidate of candidates){
  try{
   const merged=structuredClone(candidate.data);
   if(candidate.source==='LocalStorage'&&merged?.photosOmitted!==false&&Array.isArray(idb?.machines)&&Array.isArray(merged?.machines)){
    const photos=new Map(idb.machines.map(m=>[m.id,m.photo]));merged.machines=merged.machines.map(m=>({...m,photo:m.photo||photos.get(m.id)||null}));
   }
   state=normalize(merged);loaded=true;break;
  }catch{recoveryCandidates.push(candidate)}
 }
 loadFailed=!loaded&&recoveryCandidates.length>0;recoveryPending=loaded&&recoveryCandidates.length>0;
 ready=true;
 if(loadFailed)setSave('Stored workout needs recovery. Your original data has not been replaced.','error');
 else if(recoveryPending)setSave('An older workout copy was recovered. Keep the original recovery file before continuing.','warning');
 else setSave(db?'Ready · stored on this device':'Browser storage may be limited. Keep a backup file.',db?'ok':'warning');
 const showMachines=typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='machines';
 page=showMachines?'choose':state.machines.length?'workout':'choose';render();
}
function recoveryFile(){return new File([JSON.stringify({format:'gym-recovery',exportedAt:new Date().toISOString(),candidates:recoveryCandidates},null,2)],`gym_recovery_${today()}.json`,{type:'application/json'})}
function renderRecovery(){
 $('app').innerHTML=`<div class="intro"><h1>Recover your workout</h1>${status()}</div><div class="panel stack"><p>${recoveryPending?`A readable copy with ${state.machines.length} machines is available. The unreadable original will be kept separately.`:'The saved workout could not be read. Download the original recovery data or restore a backup.'}</p><button class="button primary" data-action="recovery-export">Download original recovery data</button>${recoveryPending?'<button class="button secondary" data-action="recovery-use">Use recovered workout</button>':''}<label class="file-button">Restore a backup<input class="hidden-file" type="file" accept=".json,application/json" data-upload="backup"></label></div>`;
}
async function useRecovered(){
 const raw={format:'gym-recovery',candidates:recoveryCandidates};let preserved=false;
 try{localStorage.setItem(RECOVERY_KEY,JSON.stringify(raw));preserved=true}catch{}
 if(db)preserved=await new Promise(resolve=>{try{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(raw,'recovery_workout_v1');tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false)}catch{resolve(false)}})||preserved;
 if(!preserved){toast('Download the original recovery file first. Browser storage is unavailable.');return}
 recoveryPending=false;loadFailed=false;await save();render();
}
function status(){return `<span class="save-state" data-kind="${saveKind}" role="status">${esc(saveMessage)}</span>`}
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,4000)}
const formatTime=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`:`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const clockTime=ms=>ms===null?'—':new Date(ms).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const hasSetData=s=>!!(s.completed||s.touched||(!s.autoDraft&&(s.weight!==''||s.reps!=='')));
const validSet=s=>s.weight!==''&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&s.reps!==''&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0;
function current(){return state.machines.find(m=>m.id===machineId)}
function activeMachine(){return state.machines.find(m=>T.running(m.timing))}
function finishClock(m,now=Date.now()){
 if(!m)return;
 for(const s of m.sets){if(!s.completed&&hasSetData(s)&&validSet(s)){s.completed=true;T.stop(s.timing,now)}else T.stop(s.timing,now)}
 T.stop(m.timing,now);m.finished=true;
}
function startMachine(m,now=Date.now()){
 for(const other of state.machines)if(other.id!==m.id&&T.running(other.timing))finishClock(other,now);
 T.start(m.timing,now);m.finished=false;
}
function startSet(m,s,now=Date.now()){
 if(s.completed)return;
 startMachine(m,now);
 for(const other of m.sets)if(other!==s)T.stop(other.timing,now);
 T.start(s.timing,now);
}
function commitSet(m,index,advance=false,now=Date.now()){
 if(!m||isCardio(m)||m.mode==='quick')return false;
 const s=m.sets[index];if(!s||!validSet(s))return false;
 // Editing an old set changes its values, not its recorded workout time.
 if(!s.completed){if(T.startedAt(s.timing)===null)T.start(s.timing,now);T.stop(s.timing,now);s.completed=true;s.touched=true}
 if(advance){let next=m.sets.findIndex((x,i)=>i>index&&!x.completed);if(next<0){m.sets.push(newSet(s.weight));next=m.sets.length-1}if(page==='editor'&&machineId===m.id)setIndex=next}
 save();return true;
}
function commitCurrent(advance=false){const m=current();return m?commitSet(m,setIndex,advance):false}
function validateMachine(m){
 if(!m||isCardio(m)||m.mode==='quick')return true;
 const bad=m.sets.findIndex(s=>hasSetData(s)&&!validSet(s));
 if(bad<0)return true;
 setIndex=bad;renderEditor();window.scrollTo(0,0);
 toast('Enter a weight (0 is allowed) and a whole number of reps before finishing.');
 const field=m.sets[bad].weight===''||!Number.isFinite(Number(m.sets[bad].weight))||Number(m.sets[bad].weight)<0?'weight':'reps';
 $('field-'+field)?.focus();return false;
}
function completeMachine(confirmPreset=false){
 const m=current();if(!m)return true;if(!validateMachine(m))return false;
 const s=m.sets[setIndex];if(confirmPreset||(s&&hasSetData(s)))commitCurrent(false);finishClock(m);save();return true;
}
function navigate(next){
 if(next==='choose'&&page!=='editor'){
  const running=activeMachine();if(running){machineId=running.id;page='editor';setIndex=Math.max(0,running.sets.findIndex(s=>!s.completed));}
 }
 if(page==='editor'){
  if(['workout','choose'].includes(next)){if(!completeMachine())return}
  else{const s=current()?.sets[setIndex];if(s&&hasSetData(s))commitCurrent(false);}
 }
 page=next;machineId=null;render();window.scrollTo(0,0);
}
function render(){
 if(loadFailed||recoveryPending){renderRecovery();return}
 for(const tab of ['choose','workout','settings']){const active=page==='editor'||page==='report'?tab==='workout':page==='custom'?tab==='choose':page===tab;$('nav-'+tab).setAttribute('aria-current',active?'page':'false')}
 $('workout-count').hidden=!state.machines.length;$('workout-count').textContent=state.machines.length;
 if(page==='choose')renderChooser();else if(page==='custom')renderCustom();else if(page==='editor')renderEditor();else if(page==='settings')renderSettings();else if(page==='report')renderReport();else renderWorkout();
 tick();
}
function renderChooser(){
 const running=activeMachine();
 $('app').innerHTML=`<div class="intro"><div class="eyebrow">Your next exercise</div><h1>Choose a machine</h1><p class="muted">${running?`${esc(running.name)} is timing. Choose a machine to continue.`:'Tap a machine to start.'}</p></div><div class="grid">${machines.map((m,i)=>`<button class="machine-button" data-action="choose" data-index="${i}" aria-label="${esc(m.name+(m.alias?' · '+m.alias:''))}">${art(m)}<span class="sr-only">${esc(m.name)}${m.alias?' · '+esc(m.alias):''}</span></button>`).join('')}</div>`;
}
function renderCustom(){
 $('app').innerHTML=`<button class="back" data-action="navigate" data-page="choose">${svg('arrow')}Choose a machine</button><div class="intro"><div class="eyebrow">Your own exercise</div><h1>Add a machine</h1><p class="muted">Give this machine a name you will recognize.</p></div><div class="panel"><label class="field">Machine name<input id="custom-name" placeholder="e.g. Cable Raise" maxlength="120" autocomplete="off" enterkeyhint="done"></label><button class="button primary" data-action="create-custom">${svg('plus')}Start logging</button></div>`;
}
function choose(index,name){
 const item=machines[index],cardio=item.kind==='cardio',now=Date.now();
 const m={id:uid(),name:name||item.name,note:'',photo:null,kind:cardio?'cardio':'strength',mode:'sets',sets:cardio?[]:[newSet(startingWeight(name||item.name,state.unit))],timing:T.normalize(),finished:false};
 state.machines.push(m);startMachine(m,now);if(!cardio)startSet(m,m.sets[0],now);save();openMachine(m.id);
}
function openMachine(id){
 machineId=id;page='editor';const m=current();if(!m)return navigate('workout');
 if(!isCardio(m)&&m.mode!=='quick'){
  let draft=m.sets.findIndex(s=>!s.completed);
  setIndex=draft>=0?draft:Math.max(0,m.sets.length-1);
 }
 render();window.scrollTo(0,0);
}
function numberField(label,field,value,step=1,unit='',set=false){
 const integer=['reps','quickSets','quickTotalReps'].includes(field);
 return `<div class="number-field"><label for="field-${field}">${label}${unit?` <span class="unit">${unit}</span>`:''}</label><div class="stepper"><button data-action="step" data-field="${field}" data-delta="-${step}" aria-label="Decrease ${label.toLowerCase()}">−</button><input id="field-${field}" type="number" inputmode="${integer?'numeric':'decimal'}" min="${field==='reps'?1:0}" step="${integer?'1':'any'}" enterkeyhint="${field==='weight'?'next':'done'}" placeholder="0" value="${esc(value)}" data-edit="${set?'set':'machine'}" data-field="${field}" aria-label="${label}${unit?' in '+unit:''}"><button data-action="step" data-field="${field}" data-delta="${step}" aria-label="Increase ${label.toLowerCase()}">+</button></div></div>`;
}
function timerMarkup(clock,label,id,big=false){
 return `<div class="timer-top"><h2>${esc(label)}</h2><span class="compact-label">${T.running(clock)?'<span class="live-dot"></span>Timing':T.startedAt(clock)!==null?'Finished':'Not started'}</span></div><div class="timer-value ${big?'timer-big':''}" id="${id}">${formatTime(T.elapsed(clock))}</div><div class="clock-meta"><span>Start <span id="${id}-start">${clockTime(T.startedAt(clock))}</span></span><span>End <span id="${id}-end">${clockTime(T.endedAt(clock))}</span></span></div>`;
}
function photoControl(m){return `<div class="photo-controls stack">${m.photo?`<img class="photo" src="${esc(m.photo)}" alt="${esc(m.name)} machine"><button class="text-button danger" data-action="remove-photo">Remove photo</button>`:''}<label class="file-button add-photo">${svg('photo')}${m.photo?'Replace Machine Photo':'Add Machine Photo'}<input class="hidden-file" type="file" accept="image/*" data-upload="photo"></label></div>`}
function attachments(m){return `<section class="panel machine-details" aria-label="Machine details"><h2>Machine details</h2><label class="field">Machine name<input value="${esc(m.name)}" data-edit="machine" data-field="name" maxlength="120"></label><label class="field">Notes<textarea rows="2" data-edit="machine" data-field="note" placeholder="Seat position, settings, or reminders…">${esc(m.note)}</textarea></label></section>`}
function openDeleteMachine(id){
 const m=state.machines.find(x=>x.id===id);if(!m)return;
 pendingDeleteId=id;pendingDeleteSetId=null;$('delete-title').textContent='Delete machine?';$('delete-confirm').textContent='Delete Machine';
 $('delete-message').textContent=`Delete ${m.name} and its sets, timer, and photo from this workout?`;$('delete-dialog').showModal();
}
function openDeleteSet(id,setId){
 const m=state.machines.find(x=>x.id===id),index=m?.sets.findIndex(x=>x.id===setId);if(!m||index<0)return;
 pendingDeleteId=id;pendingDeleteSetId=setId;$('delete-title').textContent=`Delete set ${index+1}?`;$('delete-confirm').textContent='Delete Set';
 $('delete-message').textContent=`Delete set ${index+1} from ${m.name}? The machine and its other sets will stay.`;$('delete-dialog').showModal();
}
function cancelDeleteMachine(){$('delete-dialog').close();pendingDeleteId=null;pendingDeleteSetId=null;}
function confirmDeleteMachine(){
 if(!pendingDeleteId)return;
 const id=pendingDeleteId,setId=pendingDeleteSetId;let message='Machine deleted.';
 if(setId!==null){
  const m=state.machines.find(x=>x.id===id);if(m){const selected=m.sets[setIndex]?.id;m.sets=m.sets.filter(x=>x.id!==setId);if(!m.sets.length)m.sets=[newSet()];const kept=m.sets.findIndex(x=>x.id===selected);setIndex=kept>=0?kept:Math.min(setIndex,m.sets.length-1)}message='Set deleted.';
 }else{state.machines=state.machines.filter(m=>m.id!==id);if(machineId===id){machineId=null;page='workout'}}
 cancelDeleteMachine();save();render();toast(message);
}
function legacyCardio(m){return isCardio(m)&&(m.mode==='quick'?[m.quickWeight,m.quickSets,m.quickTotalReps].some(v=>v!==undefined&&v!==''):m.sets.some(x=>x.weight!==''||x.reps!==''))}
function legacyRows(m){
 if(m.mode==='quick')return `<table><thead><tr><th>Weight (${state.unit})</th><th>Sets</th><th>Total reps</th></tr></thead><tbody><tr><td>${esc(m.quickWeight||'—')}</td><td>${esc(m.quickSets||'—')}</td><td>${esc(m.quickTotalReps||'—')}</td></tr></tbody></table>`;
 return `<table><thead><tr><th>Set</th><th>Weight (${state.unit})</th><th>Reps</th></tr></thead><tbody>${m.sets.filter(x=>x.weight!==''||x.reps!=='').map(x=>`<tr><td>${m.sets.indexOf(x)+1}</td><td>${esc(x.weight||'—')}</td><td>${esc(x.reps||'—')}</td></tr>`).join('')}</tbody></table>`;
}
function recordedSets(m){
 const visible=m.sets.map((x,i)=>({x,i})).filter(({x})=>hasSetData(x)||T.startedAt(x.timing)!==null);
 return `<div class="subheading"><h2>Recorded sets</h2><span class="hint">${m.sets.filter(x=>x.completed&&validSet(x)).length} completed</span></div><div class="stack">${visible.length?visible.map(({x,i})=>`<div class="recorded-set"><button class="set-record" data-action="select-set" data-index="${i}"><div><strong>Set ${i+1}${x.completed&&validSet(x)?'':' · draft'}</strong><small>${x.weight!==''?esc(x.weight)+' '+state.unit:'—'} · ${x.reps!==''?esc(x.reps)+' reps':'—'}<br>${clockTime(T.startedAt(x.timing))} → <span data-set-end="${i}">${T.running(x.timing)?'Timing':clockTime(T.endedAt(x.timing))}</span></small></div><span class="record-state"><span data-set-duration="${i}">${formatTime(T.elapsed(x.timing))}</span>${x.completed&&validSet(x)?svg('check'):svg('chevron')}</span></button><button class="delete-icon" data-action="remove-set" data-set-id="${esc(x.id)}" aria-label="Delete set ${i+1} from ${esc(m.name)}" title="Delete set">${svg('trash')}</button></div>`).join(''):'<p class="hint">No sets recorded yet.</p>'}</div>`;
}
function renderEditor(){
 const m=current();if(!m)return navigate('workout');
 const cardio=isCardio(m),running=T.running(m.timing);
 setIndex=Math.max(0,Math.min(setIndex,m.sets.length-1));const s=m.sets[setIndex];
 const doneButtons=`<div class="set-actions"><button class="button primary" data-action="done-machine">${svg('check')}Done</button><button class="button secondary" data-action="next-set">${svg('plus')}Next set</button></div>${photoControl(m)}<button class="button add-another" data-action="navigate" data-page="choose">${svg('plus')}Add another machine</button>`;
 let editor='';
 if(cardio){
  editor=`<div class="panel"><h2>Time-only exercise</h2><p class="hint">${running?'Your timer is running. Done finishes this exercise.':'Resume to continue timing this exercise.'}</p><div class="clock-meta"><span>Start ${clockTime(T.startedAt(m.timing))}</span><span>End ${clockTime(T.endedAt(m.timing))}</span></div><div class="stack section-space"><button class="button primary" data-action="done-machine">${svg('check')}Done</button><button class="button secondary" data-action="${running?'pause-machine':'resume-machine'}">${running?'Pause timer':'Resume timer'}</button>${photoControl(m)}<button class="button" data-action="navigate" data-page="choose">${svg('plus')}Add another machine</button></div>${status()}</div>${legacyCardio(m)?`<details><summary>Imported entries</summary><div class="details-body report"><p class="hint">These values were recorded in the older version and are kept in your reports and AI summary.</p>${legacyRows(m)}</div></details>`:''}`;
 }else if(m.mode==='quick'){
  editor=`<div class="panel"><h2>Imported workout totals</h2>${numberField('Weight','quickWeight',m.quickWeight,5,state.unit)}${numberField('Sets','quickSets',m.quickSets,1)}${numberField('Total reps','quickTotalReps',m.quickTotalReps,1)}<button class="button primary" data-action="done-machine">Done</button>${photoControl(m)}${status()}</div><button class="button" data-action="navigate" data-page="choose">${svg('plus')}Add another machine</button>`;
 }else{
  editor=`<div class="set-switch" aria-label="Select a set">${m.sets.map((x,i)=>`<button data-action="select-set" data-index="${i}" class="${i===setIndex?'selected':''}" aria-pressed="${i===setIndex}">${x.completed&&validSet(x)?'✓ ':''}Set ${i+1}</button>`).join('')}</div><div class="panel entry-panel"><div class="set-heading"><h2 id="set-title">Set ${setIndex+1}</h2><span class="pill">${s.completed&&validSet(s)?'Recorded':'Current set'}</span></div>${numberField('Weight','weight',s.weight,state.unit==='kg'?2.5:5,state.unit,true)}${numberField('Reps','reps',s.reps,1,'',true)}<p id="entry-error" class="input-error" role="alert" hidden></p>${doneButtons}<p class="auto-label">Done saves and returns to Workout. Next set saves and starts another set.</p>${status()}</div>${recordedSets(m)}`;
 }
 $('app').innerHTML=`<button class="back" data-action="navigate" data-page="workout">${svg('arrow')}Your workout</button><div class="editor-title">${art(m,true)}<div class="editor-identity"><h1>${esc(m.name)}</h1><p class="muted">${cardio?'Time only':m.mode==='quick'?'Imported totals':'Weight & reps'}</p></div><div class="title-clock" aria-label="Machine elapsed time"><span class="clock-caption">${running?'Timing':'Time'}</span><strong id="machine-timer">${formatTime(T.elapsed(m.timing))}</strong></div></div>${editor}${attachments(m)}<div class="machine-actions stack"><button class="button danger" data-action="remove-machine">${svg('trash')}Delete Machine</button></div>`;
 markInputErrors();
}
function markInputErrors(){
 const weight=$('field-weight'),reps=$('field-reps'),error=$('entry-error');if(!error)return;
 let message='';for(const field of [weight,reps]){const invalid=field.value!==''&&!field.checkValidity();field.setAttribute('aria-invalid',String(invalid));if(invalid)message=field===reps?'Reps must be a positive whole number.':'Weight must be zero or greater.'}
 error.textContent=message;error.hidden=!message;
}
function tick(){
 if(page!=='editor')return;const m=current();if(!m)return;
 if($('machine-timer'))$('machine-timer').textContent=formatTime(T.elapsed(m.timing));
 document.querySelectorAll('[data-set-duration]').forEach(el=>{const s=m.sets[Number(el.dataset.setDuration)];if(s)el.textContent=formatTime(T.elapsed(s.timing))});
 document.querySelectorAll('[data-set-end]').forEach(el=>{const s=m.sets[Number(el.dataset.setEnd)];if(s)el.textContent=T.running(s.timing)?'Timing':clockTime(T.endedAt(s.timing))});
}
setInterval(tick,1000);

function counts(m){
 if(isCardio(m))return `${formatTime(T.elapsed(m.timing))} · ${T.running(m.timing)?'Timing':'Time only'}`;
 if(m.mode==='quick')return `${m.quickSets||0} sets · ${m.quickTotalReps||0} reps · ${formatTime(T.elapsed(m.timing))}`;
 const sets=m.sets.filter(hasSetData),reps=sets.reduce((n,s)=>n+(Number(s.reps)||0),0);
 return `${sets.length} ${sets.length===1?'set':'sets'} · ${reps} reps · ${formatTime(T.elapsed(m.timing))}`;
}
function renderWorkout(){
 $('app').innerHTML=`<div class="intro workout-intro"><div class="eyebrow">${esc(state.date)}</div><h1>Your workout</h1></div>${state.machines.length?`<div class="stack">${state.machines.map(m=>`<div class="workout-machine"><button class="session-card" data-action="open-machine" data-id="${m.id}">${m.photo?`<img class="thumb" src="${esc(m.photo)}" alt="">`:art(m,true)}<span class="copy"><strong>${esc(m.name)}</strong><small>${counts(m)}</small></span>${svg('chevron')}</button><button class="delete-icon" data-action="remove-machine" data-id="${m.id}" aria-label="Delete ${esc(m.name)}" title="Delete machine">${svg('trash')}</button></div>`).join('')}</div><div class="stack section-space"><button class="button primary" data-action="navigate" data-page="choose">${svg('plus')}Add another machine</button><button class="button" data-action="navigate" data-page="report">${svg('print')}View / print report</button></div>`:`<div class="empty"><h2>Start with a machine</h2><p>Your exercises and sets will appear here.</p><button class="button primary" data-action="navigate" data-page="choose">${svg('plus')}Choose a machine</button></div>`}`;
}
let themeMode='light';try{const savedTheme=localStorage.getItem(THEME_KEY);if(['light','dark','system'].includes(savedTheme))themeMode=savedTheme}catch{}
function applyTheme(mode=themeMode){
 themeMode=['light','dark','system'].includes(mode)?mode:'light';
 const dark=themeMode==='dark'||(themeMode==='system'&&!!window.matchMedia?.('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',dark?'#111b16':'#f7f8f5');
}
function setTheme(mode){applyTheme(mode);try{localStorage.setItem(THEME_KEY,themeMode)}catch{}document.querySelectorAll('[data-action="theme"]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.theme===themeMode)))}
const themeMedia=window.matchMedia?.('(prefers-color-scheme: dark)');themeMedia?.addEventListener?.('change',()=>{if(themeMode==='system')applyTheme()});
function renderSettings(){
 $('app').innerHTML=`<div class="intro"><div class="eyebrow">Workout & files</div><h1>Settings</h1></div><div class="panel"><h2>Appearance</h2><div class="theme-options" role="group" aria-label="Color theme">${[['light','Light'],['dark','Dark'],['system','System']].map(([key,label])=>`<button data-action="theme" data-theme="${key}" aria-pressed="${themeMode===key}">${label}</button>`).join('')}</div><p class="hint">Choose light, dark, or follow your phone. Photos and machine icons keep their original colors.</p></div><div class="panel"><h2>Report & summary</h2><div class="stack"><button class="button primary" data-action="navigate" data-page="report">${svg('print')}Print Report</button><button class="button secondary" data-action="ai-export">${svg('download')}Export Summary (JSON)</button><button class="button danger" data-action="reset">${svg('trash')}Clear & start new</button></div><p class="hint">Copy or print your report, export a summary, or reset this workout.</p></div><div class="panel"><h2>Workout details</h2><label class="field">Workout name<input data-edit="session" data-field="title" value="${esc(state.title)}" placeholder="My workout" maxlength="120"></label><label class="field">Date<input type="date" data-edit="session" data-field="date" value="${esc(state.date)}"></label><div class="field">Weight unit</div><div class="settings-row"><button data-action="unit" data-unit="lbs" class="${state.unit==='lbs'?'selected':''}" aria-pressed="${state.unit==='lbs'}">Pounds · lbs</button><button data-action="unit" data-unit="kg" class="${state.unit==='kg'?'selected':''}" aria-pressed="${state.unit==='kg'}">Kilograms · kg</button></div>${status()}</div>`;
}
function reportTimes(clock){return `Start: ${clockTime(T.startedAt(clock))} · End: ${T.running(clock)?'Still timing':clockTime(T.endedAt(clock))} · Duration: ${formatTime(T.elapsed(clock))}`}
function reportHTML(){
 return `<h1>${esc(state.title||'Workout report')}</h1><p class="meta">${esc(state.date)} · ${state.machines.length} machines · Weight in ${state.unit}</p>${state.machines.map((m,i)=>`<article><h2>${i+1}. ${esc(m.name)}</h2><p class="times">${reportTimes(m.timing)}</p>${m.photo?`<img class="report-photo" src="${esc(m.photo)}" alt="${esc(m.name)}">`:''}${isCardio(m)?`<p>Time-only exercise</p>${legacyCardio(m)?'<h3>Imported entries</h3>'+legacyRows(m):''}`:m.mode==='quick'?`<table><thead><tr><th>Weight (${state.unit})</th><th>Sets</th><th>Total reps</th></tr></thead><tbody><tr><td>${esc(m.quickWeight||'—')}</td><td>${esc(m.quickSets||'—')}</td><td>${esc(m.quickTotalReps||'—')}</td></tr></tbody></table>`:`<table class="timing-table"><thead><tr><th>Set</th><th>${state.unit}</th><th>Reps</th><th>Start</th><th>End</th><th>Time</th></tr></thead><tbody>${m.sets.filter(hasSetData).map(s=>`<tr><td>${m.sets.indexOf(s)+1}</td><td>${esc(s.weight||'—')}</td><td>${esc(s.reps||'—')}</td><td>${clockTime(T.startedAt(s.timing))}</td><td>${T.running(s.timing)?'Timing':clockTime(T.endedAt(s.timing))}</td><td>${formatTime(T.elapsed(s.timing))}</td></tr>`).join('')}</tbody></table>`}${m.note?`<p><strong>Notes:</strong> ${esc(m.note)}</p>`:''}</article>`).join('')}`;
}
function renderReport(){
 $('app').innerHTML=`<button class="back" data-action="navigate" data-page="workout">${svg('arrow')}Your workout</button><div class="intro"><div class="eyebrow">Report preview</div><h1>Ready to print</h1><p class="hint">Includes your machines, sets, photos, and times.</p></div><div class="print-actions"><button class="button secondary" id="copy-button" data-action="copy-report">${svg('copy')}Copy</button><button class="button primary" id="print-button" data-action="print" disabled>${svg('print')}Preparing photos…</button></div><div class="panel report">${reportHTML()}</div>`;
 $('print-root').innerHTML=reportHTML();Promise.all([...$('print-root').querySelectorAll('img')].map(img=>img.decode?.().catch(()=>{})||Promise.resolve())).then(()=>{const b=$('print-button');if(b){b.disabled=false;b.innerHTML=svg('print')+'Print'}});
}
function reportText(){
 const out=[state.title||'Workout report',`Date: ${state.date}`,`Machines: ${state.machines.length}`,`Weight unit: ${state.unit}`,''];
 const setLines=(m,sets)=>sets.forEach(s=>out.push(`Set ${m.sets.indexOf(s)+1}: Weight ${s.weight!==''?s.weight+' '+state.unit:'—'} | Reps ${s.reps||'—'} | ${reportTimes(s.timing)}`));
 state.machines.forEach((m,i)=>{
  out.push(`${i+1}. ${m.name}`,`Machine: ${reportTimes(m.timing)}`);
  if(isCardio(m))out.push('Time-only exercise');
  if(!isCardio(m)||legacyCardio(m)){
   if(isCardio(m))out.push('Imported entries:');
   if(m.mode==='quick')out.push(`Weight: ${m.quickWeight||'—'} ${state.unit} | Sets: ${m.quickSets||'—'} | Total reps: ${m.quickTotalReps||'—'}`);
   else setLines(m,isCardio(m)?m.sets.filter(x=>x.weight!==''||x.reps!==''):m.sets.filter(hasSetData));
  }
  if(m.note)out.push(`Notes: ${m.note}`);if(m.photo)out.push('Machine photo attached (included in formatted copy where supported).');out.push('');
 });
 return out.join('\n');
}
function selectReportText(){const text=$('copy-report-text');text.focus();text.select();text.setSelectionRange(0,text.value.length)}
function manualReportCopy(text){$('copy-report-text').value=text;$('copy-report-dialog').showModal();selectReportText()}
async function copyReport(){
 const text=reportText(),html=`<html><body><div style="font-family:Arial,sans-serif;color:#172a21;background:white">${reportHTML().replaceAll('<table','<table style="width:100%;border-collapse:collapse"').replaceAll('<td>','<td style="border:1px solid #ccc;padding:7px">').replaceAll('<th>','<th style="border:1px solid #ccc;padding:7px;text-align:left">').replaceAll('<img class="report-photo"','<img style="max-width:220px;max-height:200px;object-fit:contain" class="report-photo"')}</div></body></html>`,b=$('copy-button');if(b){b.disabled=true;b.innerHTML='Copying…'}
 try{
  if(navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'){
   try{await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);toast('Formatted workout report copied.');return}catch{}
  }
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);toast('Workout report text copied.');return}catch{}}
  const field=document.createElement('textarea');field.value=text;field.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(field);field.focus();field.select();field.setSelectionRange(0,text.length);let copied=false;try{copied=document.execCommand('copy')}catch{}field.remove();
  if(copied)toast('Workout report text copied.');else manualReportCopy(text);
 }finally{if(b){b.disabled=false;b.innerHTML=svg('copy')+'Copy'}}
}
function backupFile(){if(loadFailed)return recoveryFile();const data={...state,backupVersion:3,exportedAt:new Date().toISOString(),...(history?{history}: {})};return new File([JSON.stringify(data,null,2)],`gym_backup_${state.date}.json`,{type:'application/json'})}
function download(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
async function backup(share=false){
 const file=backupFile();if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Gym workout backup'});toast('Backup shared');return}catch(e){if(e.name==='AbortError')return}}
 download(file);toast('Backup download started. Check your Files / Downloads.');
}
function aiSummary(now=Date.now()){
 const summary={format:'gym-ai-summary',version:1,exportedAt:new Date(now).toISOString(),workout:{title:state.title||'Workout',date:state.date,weightUnit:state.unit,machines:state.machines.map(m=>{
  const base={name:m.name,type:isCardio(m)?'cardio':'strength',notes:m.note||'',timing:T.summary(m.timing,now)};
  if(isCardio(m)){if(legacyCardio(m))return {...base,legacyRecordedData:m.mode==='quick'?{weight:m.quickWeight,sets:m.quickSets,totalReps:m.quickTotalReps}:{sets:m.sets.filter(x=>x.weight!==''||x.reps!=='').map(x=>({weight:x.weight,reps:x.reps,timing:T.summary(x.timing,now)}))}};return base;}
  if(m.mode==='quick')return {...base,legacyTotals:{weight:m.quickWeight===''?null:Number(m.quickWeight)||0,sets:Number(m.quickSets)||0,totalReps:Number(m.quickTotalReps)||0}};
  return {...base,sets:m.sets.filter(hasSetData).map(s=>({set:m.sets.indexOf(s)+1,weight:s.weight===''?null:Number(s.weight),reps:s.reps===''?null:Number(s.reps),completed:!!s.completed&&validSet(s),timing:T.summary(s.timing,now)}))};
 })}};
 summary.workout.totalMachineSeconds=summary.workout.machines.reduce((n,m)=>n+m.timing.durationSeconds,0);
 return summary;
}
function exportAI(){download(new File([JSON.stringify(aiSummary(),null,2)],`gym_ai_summary_${state.date}.json`,{type:'application/json'}));toast('AI summary download started.');}
async function restore(file){
 try{const raw=JSON.parse(await file.text()),next=normalize(raw);if(!confirm(`Restore ${next.machines.length} machine(s) from ${next.date}? This replaces the current workout. Keep a backup first.`))return;
  // A restored backup is a snapshot, not permission to keep counting time on another device.
  const stopAt=Number.isFinite(Date.parse(raw.exportedAt))?Date.parse(raw.exportedAt):Number(raw.updatedAt)||Date.now();
  next.machines.forEach(m=>{T.stop(m.timing,stopAt);m.sets.forEach(s=>T.stop(s.timing,stopAt))});
  state=next;loadFailed=false;recoveryPending=false;if(raw.history)history=raw.history;await save();navigate('workout');toast('Workout restored. Resume a machine to restart its timer.');
 }catch(e){toast(e.message||'Could not read this backup.')}
}
async function uploadPhoto(file){
 const id=machineId,url=URL.createObjectURL(file),image=new Image();setSave('Preparing photo…','pending');
 try{image.src=url;await image.decode();const ratio=Math.min(1,800/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.round(image.naturalWidth*ratio);canvas.height=Math.round(image.naturalHeight*ratio);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);const m=state.machines.find(m=>m.id===id);if(m){m.photo=canvas.toDataURL('image/jpeg',.78);await save();if(page==='editor'&&machineId===id)renderEditor();toast('Photo added. Include it in your next backup.')}}catch{setSave('Photo could not be read. Try a JPEG or PNG.','error');toast('Could not read this photo.')}finally{URL.revokeObjectURL(url)}
}
function changeUnit(unit){
 if(unit===state.unit)return;
 if(state.machines.some(m=>!isCardio(m)&&(m.sets.some(s=>s.weight!=='')||m.quickWeight))&&!confirm(`Convert entered weights from ${state.unit} to ${unit}?`))return;
 const factor=unit==='kg'?1/2.2046226218:2.2046226218,convert=v=>v===''||v==null?v:String(Math.round(Number(v)*factor*10)/10);
 state.machines.filter(m=>!isCardio(m)).forEach(m=>{m.sets.forEach(s=>s.weight=convert(s.weight));m.quickWeight=convert(m.quickWeight)});state.unit=unit;save();renderSettings();
}
function edit(target){
 const field=target.dataset.field;if(loadFailed||recoveryPending)return;
 if(target.dataset.edit==='session'){if(['title','date'].includes(field))state[field]=target.value}
 else{const m=current();if(!m)return;
  if(target.dataset.edit==='set'){
   if(!['weight','reps'].includes(field))return;const s=m.sets[setIndex];s[field]=target.value;s.touched=true;if(!s.completed)startSet(m,s);
  }else if(['name','note','quickWeight','quickSets','quickTotalReps'].includes(field))m[field]=target.value;
 }
 save();tick();markInputErrors();
}
document.addEventListener('input',e=>{if(e.target.dataset.edit)edit(e.target)});
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.target.dataset.edit!=='set')return;
 e.preventDefault();if(e.target.dataset.field==='weight')$('field-reps').focus();else e.target.blur();
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.upload&&t.files[0]){if(t.dataset.upload==='photo')uploadPhoto(t.files[0]);else restore(t.files[0]);t.value=''}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled||!ready)return;const action=b.dataset.action;
 if((loadFailed||recoveryPending)&&!['navigate','backup','share-backup','reset','cancel-reset','confirm-reset','recovery-export','recovery-use'].includes(action)){toast('Restore a backup before editing.');return}
 if(action==='navigate')navigate(b.dataset.page);
 else if(action==='choose'){const i=Number(b.dataset.index);if(machines[i].name==='Other'){page='custom';render();window.scrollTo(0,0)}else choose(i)}
 else if(action==='create-custom'){const name=$('custom-name').value.trim();if(name)choose(machines.length-1,name.slice(0,120));else{toast('Enter a machine name first.');$('custom-name').focus()}}
 else if(action==='open-machine')openMachine(b.dataset.id);
 else if(action==='select-set'){const m=current(),index=Number(b.dataset.index);if(index!==setIndex&&hasSetData(m.sets[setIndex]))commitSet(m,setIndex,false);setIndex=index;renderEditor();window.scrollTo(0,0)}
 else if(action==='step'){const input=$('field-'+b.dataset.field);input.value=String(Math.max(0,Math.round(((Number(input.value)||0)+Number(b.dataset.delta))*10)/10));edit(input)}
 else if(action==='done-machine'){if(completeMachine(true)){page='workout';machineId=null;render();window.scrollTo(0,0)}}
 else if(action==='next-set'){
  const m=current(),s=m.sets[setIndex];
  if(!validSet(s)){markInputErrors();toast('Enter a weight (0 is allowed) and a whole number of reps.');$('field-reps').focus();return}
  const oldIndex=setIndex;commitCurrent(true);if(setIndex!==oldIndex)startSet(m,m.sets[setIndex]);save();renderEditor();window.scrollTo(0,0);
 }
 else if(action==='pause-machine'){finishClock(current());save();renderEditor()}
 else if(action==='resume-machine'){startMachine(current());save();renderEditor()}
 else if(action==='recovery-export')download(recoveryFile());
 else if(action==='recovery-use')await useRecovered();
 else if(action==='remove-set')openDeleteSet(machineId,b.dataset.setId||current()?.sets[setIndex]?.id);
 else if(action==='remove-machine')openDeleteMachine(b.dataset.id||machineId);
 else if(action==='cancel-delete')cancelDeleteMachine();
 else if(action==='confirm-delete')confirmDeleteMachine();
 else if(action==='remove-photo'){if(confirm('Remove this machine photo?')){current().photo=null;save();renderEditor()}}
 else if(action==='theme')setTheme(b.dataset.theme);
 else if(action==='unit')changeUnit(b.dataset.unit);
 else if(action==='backup')backup();else if(action==='share-backup')backup(true);else if(action==='ai-export')exportAI();
 else if(action==='copy-report')await copyReport();
 else if(action==='select-report-text')selectReportText();
 else if(action==='close-copy-report')$('copy-report-dialog').close();
 else if(action==='print')window.print();
 else if(action==='reset')$('reset-dialog').showModal();
 else if(action==='cancel-reset')$('reset-dialog').close();
 else if(action==='confirm-reset'){
  b.disabled=true;
  const now=Date.now();state.machines.forEach(m=>finishClock(m,now));state={title:'',date:today(),unit:state.unit,updatedAt:0,machines:[]};loadFailed=false;recoveryPending=false;
  await save();$('reset-dialog').close();b.disabled=false;navigate('choose');
 }
});
if(document.documentElement)applyTheme();
window.addEventListener('beforeprint',()=>{$('print-root').innerHTML=reportHTML()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&ready)save();else tick()});
window.addEventListener('pagehide',()=>{if(ready)save()});
init();
