'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' '), uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const ranges=[['Amazing Spider-Man (1963)',1,441,0,1963],['Amazing Spider-Man (1999)',1,58,441,1999],['Amazing Spider-Man (1999) · numeración recuperada',500,700,0,1999],['Superior Spider-Man (2013)',1,33,700,2013],['Amazing Spider-Man (2014)',1,18,733,2014],['Amazing Spider-Man: Renew Your Vows (2015)',1,5,751,2015],['Amazing Spider-Man (2015)',1,32,756,2015],['Amazing Spider-Man (2015) · numeración recuperada',789,801,0,2015],['Amazing Spider-Man (2018)',1,93,801,2018],['Amazing Spider-Man (2022)',1,70,894,2022],['Amazing Spider-Man (2025)',1,35,964,2025],['Amazing Spider-Man (2025) · numeración recuperada',1000,1004,0,2025]];
// Independent editorial counters. Ultimate is deliberately limited to the documented first 168 issues.
const ultimateRanges=[['Ultimate Spider-Man (2000)',1,53,0,2000],['Ultimate Six (2003)',1,7,53,2003],['Ultimate Spider-Man (2000)',54,133,7,2000],['Ultimatum: Spider-Man Requiem (2009)',1,2,140,2009],['Ultimate Comics Spider-Man (2009)',1,15,142,2009],['Ultimate Spider-Man (2009)',150,160,8,2009]];
const legacyNames={asm:'Amazing Spider-Man',ultimate:'Ultimate Spider-Man (2000)'};
const legacyRanges=type=>type==='ultimate'?ultimateRanges:ranges;
const legacyLimit=type=>type==='ultimate'?168:1004;
const issueFields=[['series','Serie original*'],['seriesYear','Año de inicio*'],['number','Número original*'],['earth','Tierra'],['title','Título original'],['translatedTitle','Título en este ejemplar'],['year','Año de publicación'],['onSaleDate','Salida a la venta en EE. UU. (AAAA-MM-DD)'],['onSaleSource','Fuente de la fecha'],['legacy','Número Legacy (opcional)'],['arc','Saga'],['writer','Guion'],['artist','Dibujo'],['inker','Tintas'],['colorist','Color'],['notes','Observaciones bibliográficas / personales'],['narrativeNotes','Observaciones narrativas'],['category','Tipo de historieta']];
const bookFields=['title','publisher','country','year','editionNumber','isbn','pages','translator','format','notes'];
function seriesName(s){return norm(s).replace(/^the /,'').replace(/\s*[-–]\s*/g,'-');}
// Classification is a catalogue convention, not a claim of a verified appearance.
function issueCategory(i){if(i.category==='main'||i.category==='guest')return i.category;let s=seriesName(i.series);if(s==='ultimate marvel team-up'||s==='ultimate six')return 'main';return /(?:^|\b)(?:spider[ -]?man|spider[ -]?girl|spider[ -]?gwen|spider[ -]?verse|spider[ -]?geddon|spider[ -]?woman|scarlet spider|amazing fantasy|hombre araña|hombre arana)(?:\b|$)/.test(s)?'main':'guest';}
let issueView='main';
function issueViewMatches(i,view=issueView){return view==='all'||issueCategory(i)===view;}
function selectIssueView(view){issueView=['main','guest','all'].includes(view)?view:'main';for(const b of $('issueViews').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===issueView));$('issueEarth').value='';if(issueView==='guest'&&$('issueOrder').value==='legacy')$('issueOrder').value='seriesChronological';renderIssues();}
function autoLegacy(i){let s=seriesName(i.series),y=Number(i.seriesYear),n=Number(i.number);if(!/^\d+$/.test(String(i.number).trim())||!Number.isSafeInteger(n))return null; if(s==='amazing spider-man'&&[1963,1999].includes(y)&&n>=500&&n<=700)return n;if(s==='amazing spider-man'&&y===2015&&n>=789&&n<=801)return n;if(s==='amazing spider-man'&&y===2025&&n>=1000&&n<=1004)return n;let r=ranges.find(r=>r[4]===y&&seriesName(r[0].split(' (')[0])===s&&n>=r[1]&&n<=r[2]);return r?n+r[3]:null;}
function autoUltimate(i){let s=seriesName(i.series).replace(/:/g,'').replace(/\s+/g,' '),y=Number(i.seriesYear),raw=String(i.number??'').trim(),n=Number(raw);if(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||i.earth&&String(i.earth)!=='1610')return null;if(s==='ultimatum spider-man requiem')s='ultimatum spider-man requiem';if(y===2009&&s==='ultimate comics spider-man'&&n>=150&&n<=160)s='ultimate spider-man';if(y===2000&&s==='ultimate spider-man'&&n>=150&&n<=160)y=2009;if(y===2009&&s==='ultimate spider-man'&&n<=15)s='ultimate comics spider-man';let r=ultimateRanges.find(r=>r[4]===y&&seriesName(r[0].split(' (')[0]).replace(/:/g,'')===s&&n>=r[1]&&n<=r[2]);return r?n+r[3]:null;}
function legacyType(i){if(autoUltimate(i)!==null)return 'ultimate';if(autoLegacy(i)!==null)return 'asm';if(/ultimate/i.test(i.series)||/\bannual\b/.test(seriesName(i.series)))return null;return /^\d+$/.test(String(i.legacy??'').trim())&&Number(i.legacy)>0?'asm':null;}
function legacyLabel(i){let t=legacyType(i),n=issueLegacy(i);return t&&n!==null?legacyNames[t]+' · LGY #'+n:'';}
function issueLegacy(i){let t=legacyType(i);if(t==='ultimate')return autoUltimate(i);if(t==='asm')return autoLegacy(i)??Number(i.legacy);return null;}
// Cover dates, not on-sale dates. Verified against Grand Comics Database (1999 series).
const asmCoverDates={529:[2006,4],530:[2006,5],531:[2006,6],532:[2006,7],533:[2006,8],534:[2006,9]};
function referenceCoverDate(i){let n=autoLegacy(i);return n!==null&&Object.hasOwn(asmCoverDates,n)?asmCoverDates[n]:null;}
function coverDateLabel(date){return date?['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][date[1]-1]+' de '+date[0]:'';}
function fromLegacy(raw,type='asm'){let v=String(raw??'').trim().replace(/^(?:lgy|legacy)\s*/i,'').replace(/^#\s*/,'');if(!/^\d+$/.test(v))return null;let n=Number(v),r=legacyRanges(type).find(r=>n>=r[1]+r[3]&&n<=r[2]+r[3]);if(!r)return null;let series=r[0].split(' (')[0];let seriesYear=r[1]===500?1999:r[4];let i={series,seriesYear:String(seriesYear),number:String(n-r[3]),earth:type==='ultimate'?'1610':r[1]===1&&r[3]===751?'18119':'616',legacy:String(n)};let date=type==='asm'?referenceCoverDate(i):null;if(date)i.year=String(date[0]);return i;}
function matchesIssue(i,raw){const documentary=window.AracnotecaNarrative?.entry(i);i=window.AracnotecaNarrative?.issueView(i)||i;let q=norm(raw);if(!q)return true;let legacy=q.match(/^(?:lgy|legacy)\s*(?:(asm|amazing|ultimate)\s*)?#?\s*(\d+)$/);if(legacy)return (!legacy[1]||legacyType(i)===(legacy[1]==='ultimate'?'ultimate':'asm'))&&issueLegacy(i)===Number(legacy[2]);let issue=q.match(/^#?\s*(\d+(?:\.\d+|[a-z]+)?)$/);if(issue)return norm(i.number)===issue[1]||issueLegacy(i)===Number(issue[1]);let hay=norm([issueLabel(i),i.number,i.year,saleDate(i),saleDate(i)?saleDateLabel(saleDate(i)):'',i.earth,'Tierra-'+i.earth,i.title,i.translatedTitle,i.arc,i.writer,i.artist,i.inker,i.colorist,i.notes,documentary?.bibliographicNotes,state.read?.[issueKey(i)]===true?[i.narrativeNotes,documentary?.narrativeNotes].join(' '):'',issueCategory(i)==='guest'?'aparicion invitado crossover evento':'serie aracnida',issueLegacy(i)!==null?legacyLabel(i)+' Legacy '+issueLegacy(i):''].join(' '));return q.split(/\s+/).every(t=>hay.includes(t));}
function issueKey(i){let l=autoLegacy(i);if(l!==null)return `asm-lgy:${l}`;return `${seriesName(i.series)}|${Number(i.seriesYear)}|${norm(i.number).replace(/^#/,'').replace(/^0+(?=\d)/,'')}`;}
function bookKey(b){return [norm(b.title),norm(b.publisher),norm(b.country),norm(b.year),norm(b.editionNumber),norm(b.isbn)].join('|');}
const template={schemaVersion:1,catalogMode:'issues',wishlist:[],manualIssues:[{series:'Amazing Spider-Man',seriesYear:'2015',number:'1',earth:'616',title:'',translatedTitle:'',year:'2015',legacy:'757',arc:'',writer:'',artist:'',inker:'',colorist:'',notes:''}],games:[],seriesSeen:{}};
let state={schemaVersion:1,catalogMode:'issues',books:[],manualIssues:[],wishlist:[],wishDefaultsAdded:false,games:[],films:[],characters:[],read:{},seriesSeen:{},documentary:{}},db=null,editing=null,cover='',coverJob=Promise.resolve(),installPrompt=null,toastTimer;
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3200);}

const emptyLibrary=()=>({schemaVersion:1,catalogMode:'issues',books:[],manualIssues:[],wishlist:[],wishDefaultsAdded:false,games:[],films:[],characters:[],read:{},seriesSeen:{},documentary:{}});
function syncData(s){const d=emptyLibrary();for(const k of ['books','manualIssues','wishlist','games','films','characters'])d[k]=Array.isArray(s?.[k])?s[k]:[];d.read=s?.read&&typeof s.read==='object'?s.read:{};d.wishDefaultsAdded=s?.wishDefaultsAdded===true;d.seriesSeen=cleanSeriesSeen(s?.seriesSeen);d.documentary=s?.documentary||{};return d;}
function canonical(v){if(v===undefined)return 'undefined';if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';}
const sameSync=(a,b)=>canonical(a)===canonical(b);
function mergeSyncValue(base,local,remote){
 if(sameSync(local,base))return remote;
 if(sameSync(remote,base)||sameSync(local,remote))return local;
 if(local===undefined||remote===undefined)return undefined; // Concurrent deletion takes precedence.
 if(local&&remote&&typeof local==='object'&&typeof remote==='object'&&!Array.isArray(local)&&!Array.isArray(remote)){
  const out={};for(const k of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){
   const v=mergeSyncValue(base?.[k],local[k],remote[k]);if(v!==undefined)Object.defineProperty(out,k,{value:v,writable:true,enumerable:true,configurable:true});
  }return out;
 }
 return local; // Both edited the same field: the committing device wins.
}
function syncRecordMap(rows,key){return new Map(rows.map(r=>[key(r),r]));}
function mergeSyncLibrary(base,local,remote){
 base=syncData(base);local=syncData(local);remote=syncData(remote);const out=emptyLibrary();
 for(const [field,key] of [['manualIssues',issueKey],['games',gameKey],['films',filmKey],['books',b=>b.id||bookKey(b)],['wishlist',wishlistKey],['characters',c=>c.id]]){
  const b=syncRecordMap(base[field],key),l=syncRecordMap(local[field],key),r=syncRecordMap(remote[field],key);
  for(const k of new Set([...r.keys(),...l.keys(),...b.keys()])){
   const v=mergeSyncValue(b.get(k),l.get(k),r.get(k));if(v!==undefined)out[field].push(v);
  }
 }
 for(const k of new Set([...Object.keys(base.read),...Object.keys(local.read),...Object.keys(remote.read)])){
  const v=mergeSyncValue(base.read[k],local.read[k],remote.read[k]);if(v===true||v===false)Object.defineProperty(out.read,k,{value:v,enumerable:true,writable:true,configurable:true});
 }
 for(const k of new Set([...Object.keys(base.seriesSeen),...Object.keys(local.seriesSeen),...Object.keys(remote.seriesSeen)])){const v=mergeSyncValue(base.seriesSeen[k],local.seriesSeen[k],remote.seriesSeen[k]);if(typeof v==='boolean')out.seriesSeen[k]=v;}
 out.documentary=window.AracnotecaDocuments.mergeSync(base.documentary,local.documentary,remote.documentary);
 out.wishDefaultsAdded=base.wishDefaultsAdded||local.wishDefaultsAdded||remote.wishDefaultsAdded;
 const valid=new Set(out.manualIssues.map(issueKey));for(const k of Object.keys(out.read))if(!valid.has(k))delete out.read[k];
 out.wishlist=out.wishlist.filter(w=>!valid.has(wishlistKey(w))); // An acquired story cannot remain pending.
 return out;
}
// First explicit transfer: prefer existing account values, fill missing values, do not infer deletions.
function adoptGuestLibrary(account,guest){
 const a=syncData(account),g=syncData(guest);
 return {...a,books:mergeArchive(a.books,g.books),manualIssues:mergeManual(a.manualIssues,g.manualIssues),wishlist:mergeWishlist(a.wishlist,g.wishlist).filter(w=>![...a.manualIssues,...g.manualIssues].some(i=>issueKey(i)===wishlistKey(w))),wishDefaultsAdded:a.wishDefaultsAdded||g.wishDefaultsAdded,games:mergeGames(a.games,g.games),films:mergeFilms(a.films,g.films),characters:mergeCharacterLists(a.characters,g.characters),read:{...g.read,...a.read},seriesSeen:{...g.seriesSeen,...a.seriesSeen},documentary:window.AracnotecaDocuments.mergeMaps(g.documentary,a.documentary)};
}

function openDB(){return new Promise((resolve,reject)=>{let req=indexedDB.open('aracnoteca',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('data'))req.result.createObjectStore('data');};req.onsuccess=()=>{const connection=req.result;connection.onversionchange=()=>{connection.close();console.warn('Se cerró IndexedDB para permitir una actualización de esquema.');};resolve(connection);};req.onerror=()=>reject(req.error||Error('No se pudo abrir IndexedDB.'));req.onblocked=()=>console.warn('La apertura de IndexedDB está bloqueada por otra ventana de Aracnoteca.');});}

const firebaseConfig={apiKey:"AIzaSyD6iTS0S5e3VumMcikY_wIzQGUafmme2uc",authDomain:"aracnoteca-a1af9.firebaseapp.com",projectId:"aracnoteca-a1af9",storageBucket:"aracnoteca-a1af9.firebasestorage.app",messagingSenderId:"172041044551",appId:"1:172041044551:web:885d954da56f98f0a9e762"};
let activeUid=null,profileBase=emptyLibrary(),profileAdopt=null,profileRevision=0,cloudUser=null,cloudSdk=null,cloudAuth=null,cloudDb=null,cloudLoading=null,cloudBusy=false,cloudAgain=false,cloudTimer=null,cloudError='',cloudReady=false,localQueue=Promise.resolve(),profileSwitching=false,cloudUnsubscribe=null,cloudPersistenceLimited=false,persistentStorage=null,localIntegrityWarning='';
function localTask(fn){const p=localQueue.then(fn);localQueue=p.catch(()=>{});return p;}
function dbGet(key){return new Promise((resolve,reject)=>{let tx,req,result,settled=false;const fail=e=>{if(settled)return;settled=true;reject(e||Error('No se pudo completar la lectura de IndexedDB.'));};try{tx=db.transaction('data','readonly');req=tx.objectStore('data').get(key);req.onsuccess=()=>{result=req.result;};req.onerror=()=>fail(req.error);tx.oncomplete=()=>{if(settled)return;settled=true;resolve(result);};tx.onerror=()=>fail(tx.error||req.error);tx.onabort=()=>fail(tx.error||Error('La lectura de IndexedDB fue cancelada.'));}catch(e){fail(e);}});}
function dbWrite(entries){return new Promise((resolve,reject)=>{const t=db.transaction('data','readwrite'),s=t.objectStore('data');for(const [key,value] of entries)s.put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Guardado cancelado'));});}
const profileKey=uid=>'cloud-profile:'+uid;
const integrityKey=uid=>'aracnoteca-library-integrity-v1:'+(uid||'guest');
function libraryCounts(value){const d=syncData(value);return {books:d.books.length,manualIssues:d.manualIssues.length,wishlist:d.wishlist.length,games:d.games.length,films:d.films.length,characters:d.characters.length,read:Object.keys(d.read).length,seriesSeen:Object.keys(d.seriesSeen).length,documentary:Object.keys(d.documentary).length};}
function readLibraryCounts(uid){try{const raw=localStorage.getItem(integrityKey(uid));if(!raw)return null;const value=JSON.parse(raw);return value&&typeof value==='object'&&!Array.isArray(value)?value:null;}catch(_){return null;}}
function inspectLibrary(uid,value){const expected=readLibraryCounts(uid);if(!expected)return '';const actual=libraryCounts(value),missing=Object.entries(expected).filter(([key,count])=>Number(count)>Number(actual[key]||0));return missing.length?'IndexedDB devolvió menos registros que el último guardado local ('+missing.map(([key,count])=>key+': '+actual[key]+'/'+count).join(', ')+'). No se considera una colección vacía. Conectate y recuperá el perfil antes de continuar.':'';}
function rememberLibraryCounts(uid,value){try{localStorage.setItem(integrityKey(uid),JSON.stringify(libraryCounts(value)));}catch(e){console.warn('No se pudo guardar el control local de integridad.',e);}}
async function requestPersistentStorage(){try{if(!navigator.storage?.persist)return null;if(await navigator.storage.persisted?.())return true;return await navigator.storage.persist();}catch(e){console.warn('No se pudo solicitar almacenamiento persistente.',e);return false;}}
function cloudUI(message){
 const uid=activeUid,connected=!!(uid&&cloudUser?.uid===uid),pending=uid&&(!sameSync(syncData(state),profileBase)||profileAdopt!==null);
 $('cloudAccount').textContent=uid?(connected?(cloudUser.email||'Cuenta de Google'):'Perfil de Google guardado en este dispositivo'):'Biblioteca local (sin cuenta)';
 $('cloudStatus').textContent=message||(cloudError?'Sincronización: '+cloudError:!uid?'Tus datos se guardan solo en este dispositivo.':!navigator.onLine?'Sin conexión · datos guardados localmente':!connected?'Sesión todavía no verificada · datos locales disponibles':cloudBusy?'Sincronizando…':pending?'Cambios locales pendientes de sincronizar':!cloudReady?'Esperando la primera sincronización':'Sincronización al día');
 if(localIntegrityWarning)$('cloudStatus').textContent+=' · ALERTA DE INTEGRIDAD: '+localIntegrityWarning;
 if(persistentStorage===false)$('cloudStatus').textContent+=' · El navegador no concedió almacenamiento persistente. Exportá respaldos fuera del dispositivo.';
 if(cloudPersistenceLimited)$('cloudStatus').textContent+=' · El navegador no permite garantizar que la sesión persista al cerrar.';
 $('cloudLogin').disabled=profileSwitching||!navigator.onLine||!!uid||!db;
 $('cloudLogout').disabled=profileSwitching||!uid||!cloudAuth||!navigator.onLine;
 $('cloudSync').disabled=profileSwitching||!connected||!navigator.onLine||cloudBusy;
 $('cloudAdopt').disabled=profileSwitching||!connected||!navigator.onLine||cloudBusy||!cloudReady;
 window.aracnotecaWrappedUI?.refreshAccess();
}
function profileRecord(){return {library:syncData(state),base:profileBase,adopt:profileAdopt,revision:profileRevision};}
async function loadLocalProfile(uid){
 const rec=uid?await dbGet(profileKey(uid)):null;
 const guest=uid?null:await dbGet('library');
 return {library:migrateCatalog(rec?.library||guest||emptyLibrary()),base:syncData(rec?.base),adopt:rec?.adopt?syncData(rec.adopt):null,revision:Number(rec?.revision)||0,exists:!!rec};
}
async function restoreLocalProfile(){
 const selected=await dbGet('cloud-active');activeUid=typeof selected==='string'&&selected?selected:null;
 const p=await loadLocalProfile(activeUid);state=p.library;profileBase=p.base;profileAdopt=p.adopt;profileRevision=p.revision;
 localIntegrityWarning=inspectLibrary(activeUid,state);
 if(!localIntegrityWarning&&!readLibraryCounts(activeUid))rememberLibraryCounts(activeUid,state);
}
async function switchProfile(uid,offerGuest=false){
 profileSwitching=true;cloudUI();if(cloudUnsubscribe){cloudUnsubscribe();cloudUnsubscribe=null;}
 try{await localTask(async()=>{
  if(activeUid===uid)return;
  // The guest library and each authenticated library are distinct IndexedDB records.
  const p=await loadLocalProfile(uid);let adopt=p.adopt;
  if(uid&&!p.exists&&offerGuest){const guest=syncData(await dbGet('library'));const count=guest.manualIssues.length+guest.games.length+guest.films.length+guest.books.length+Object.values(guest.seriesSeen).filter(v=>v===true).length;
   if(count&&await window.PWADialogs.confirm('¿Incorporar la biblioteca local ('+count+' registros) a esta cuenta de Google? Se conserva una copia local independiente.'))adopt=guest;
  }
  const entries=[['cloud-active',uid]];
  if(uid)entries.push([profileKey(uid),{library:syncData(p.library),base:p.base,adopt,revision:p.revision}]);
  await dbWrite(entries);activeUid=uid;state=p.library;profileBase=p.base;profileAdopt=adopt;profileRevision=p.revision;cloudReady=false;cloudError='';
  localIntegrityWarning=inspectLibrary(uid,state);if(!localIntegrityWarning&&!readLibraryCounts(uid))rememberLibraryCounts(uid,state);
  // Any open editing dialog belongs to the old profile.
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  render();
 });}finally{profileSwitching=false;cloudUI();}
 await ensureClassicGapWish();
}
function scheduleCloud(delay=700){if(!activeUid||cloudUser?.uid!==activeUid)return;clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>syncCloud(),delay);}
async function syncCloud(){
 if(cloudBusy){cloudAgain=true;return;}
 const uid=activeUid;if(!db||!uid||cloudUser?.uid!==uid||!navigator.onLine||profileSwitching||!cloudSdk)return;
 cloudBusy=true;cloudError='';cloudUI();
 try{
  const snap=await localTask(()=>({uid:activeUid,library:syncData(state),base:profileBase,adopt:profileAdopt,revision:profileRevision}));
  if(snap.uid!==uid)return;
  const ref=cloudSdk.doc(cloudDb,'users',uid,'library','snapshot');
  if(localIntegrityWarning){
   // Never propagate a suspiciously incomplete local snapshot as a set of deletions.
   // Recover only from a verified remote snapshot that covers the last known local counts.
   const expected=readLibraryCounts(uid);
   const recovered=await cloudSdk.runTransaction(cloudDb,async tx=>{
    const doc=await tx.get(ref),data=doc.exists()?doc.data():null;
    if(!data)throw Error('No hay una copia completa en Google para recuperar este perfil. No se modificó la biblioteca local ni la copia remota.');
    if(data.schemaVersion!==1)throw Error('Versión de nube incompatible.');
    const library=decodeImport(data.library),actual=libraryCounts(library);
    const missing=Object.entries(expected||{}).filter(([key,count])=>Number(count)>Number(actual[key]||0));
    if(missing.length)throw Error('La copia de Google también parece incompleta ('+missing.map(([key,count])=>key+': '+actual[key]+'/'+count).join(', ')+'). No se modificó ningún dato.');
    return {library,revision:Number(data.revision)||0};
   });
   const restored=adoptGuestLibrary(recovered.library,snap.library);
   const warning=inspectLibrary(uid,restored);
   if(warning)throw Error('La recuperación no superó la comprobación local. No se modificaron los datos: '+warning);
   if(new TextEncoder().encode(JSON.stringify(restored)).length>850000)throw Error('La biblioteca recuperada supera el límite actual. No se modificaron los datos.');
   await localTask(async()=>{
    if(activeUid!==uid||cloudUser?.uid!==uid)return;
    await dbWrite([[profileKey(uid),{library:restored,base:recovered.library,adopt:null,revision:recovered.revision}]]);
    state={...state,...restored};profileBase=recovered.library;profileAdopt=null;profileRevision=recovered.revision;localIntegrityWarning='';rememberLibraryCounts(uid,restored);cloudReady=true;render();
    if(!sameSync(restored,recovered.library))cloudAgain=true;
   });
   return;
  }
  const result=await cloudSdk.runTransaction(cloudDb,async tx=>{
   const doc=await tx.get(ref),data=doc.exists()?doc.data():null;
   if(data&&data.schemaVersion!==1)throw Error('Versión de nube incompatible.');
   const remote=data?decodeImport(data.library):emptyLibrary();
   // Never replace cloud data with an empty profile on a new device.
   let merged=mergeSyncLibrary(snap.base,snap.library,remote);
   if(snap.adopt)merged=adoptGuestLibrary(merged,snap.adopt);
   const revision=Number(data?.revision)||0;
   if(!data||!sameSync(syncData(remote),merged)){
    if(new TextEncoder().encode(JSON.stringify(merged)).length>850000)throw Error('La biblioteca supera el límite de esta versión. Exportá un respaldo; los datos locales siguen intactos.');
    tx.set(ref,{schemaVersion:1,revision:revision+1,library:merged,updatedAt:cloudSdk.serverTimestamp()});
    return {library:merged,revision:revision+1};
   }
   return {library:merged,revision};
  });
  await localTask(async()=>{
   // Ignore late responses from an old account; that profile stays intact on disk.
   if(activeUid!==uid||cloudUser?.uid!==uid)return;
   const latest=syncData(state),merged=mergeSyncLibrary(snap.library,latest,result.library);
   const adopt=profileAdopt===snap.adopt?null:profileAdopt;
   await dbWrite([[profileKey(uid),{library:merged,base:result.library,adopt,revision:result.revision}]]);
   state={...state,...merged};profileBase=result.library;profileAdopt=adopt;profileRevision=result.revision;localIntegrityWarning=inspectLibrary(uid,merged);if(!localIntegrityWarning)rememberLibraryCounts(uid,merged);cloudReady=true;render();
   if(!sameSync(merged,result.library)||adopt)cloudAgain=true;
  });
 }catch(e){cloudError=e.code==='permission-denied'?'Firestore rechazó el acceso. Publicá las reglas de seguridad de Aracnoteca.':(e.message||'No se pudo sincronizar');}
 finally{cloudBusy=false;cloudUI();if(cloudAgain){cloudAgain=false;scheduleCloud(1000);}}
}
async function ensureCloud(){
 if(cloudSdk)return;if(cloudLoading)return cloudLoading;if(!navigator.onLine)throw Error('Necesitás conexión para iniciar sesión.');
 cloudLoading=(async()=>{
  const version='12.11.0',url='https://www.gstatic.com/firebasejs/'+version+'/';
  const [app,auth,fs]=await Promise.all([import(url+'firebase-app.js'),import(url+'firebase-auth.js'),import(url+'firebase-firestore.js')]);
  const instance=app.initializeApp(firebaseConfig);cloudAuth=auth.getAuth(instance);try{await auth.setPersistence(cloudAuth,auth.browserLocalPersistence);}catch(e){cloudPersistenceLimited=true;console.warn('Persistencia de sesión limitada',e);}cloudDb=fs.initializeFirestore(instance,{localCache:fs.memoryLocalCache()});cloudSdk={...auth,...fs};
  auth.onAuthStateChanged(cloudAuth,async user=>{
   cloudUser=user;cloudError='';
   try{
    if(user){await switchProfile(user.uid,true);scheduleCloud(0);
     // Listen only for a server revision change; do not use SDK cache as authority.
     if(cloudUnsubscribe)cloudUnsubscribe();
     cloudUnsubscribe=fs.onSnapshot(fs.doc(cloudDb,'users',user.uid,'library','snapshot'),snap=>{
      if(activeUid===user.uid&&cloudUser?.uid===user.uid&&!snap.metadata.hasPendingWrites&&!snap.metadata.fromCache&&Number(snap.data()?.revision||0)!==profileRevision)scheduleCloud(250);
     },()=>{});
    }else if(activeUid){await switchProfile(null);}
   }catch(e){cloudError=e.message;}finally{cloudUI();}
  },e=>{cloudError=e.message;cloudUI();});
 })().catch(e=>{cloudLoading=null;throw e;});return cloudLoading;
}
function initCloud(){
 cloudUI();
 $('cloudLogin').onclick=async()=>{if(profileSwitching)return;try{await ensureCloud();await cloudSdk.signInWithPopup(cloudAuth,new cloudSdk.GoogleAuthProvider());}catch(e){cloudError=e.message;cloudUI();}};
 $('cloudLogout').onclick=async()=>{if(!activeUid||!cloudAuth)return;if((!sameSync(syncData(state),profileBase)||profileAdopt)&&!await window.PWADialogs.confirm('Hay cambios locales pendientes. Se conservarán en el perfil de esta cuenta y se sincronizarán al volver a entrar. ¿Cerrar sesión?'))return;try{await cloudSdk.signOut(cloudAuth);await switchProfile(null);}catch(e){cloudError=e.message;cloudUI();}};
 $('cloudSync').onclick=()=>syncCloud();
 $('cloudAdopt').onclick=async()=>{if(!activeUid||cloudUser?.uid!==activeUid||!cloudReady||cloudBusy)return;if(!await window.PWADialogs.confirm('¿Incorporar los registros de la biblioteca sin cuenta? Se completarán los datos faltantes sin reemplazar los de la cuenta.'))return;
 try{await localTask(async()=>{if(activeUid!==cloudUser?.uid)throw Error('La cuenta cambió.');const guest=syncData(await dbGet('library'));const next=profileRecord();next.adopt=guest;await dbWrite([[profileKey(activeUid),next]]);profileAdopt=guest;});scheduleCloud(0);cloudUI();}catch(e){cloudError=e.message;cloudUI();}
 };
 window.addEventListener('online',()=>{cloudUI();ensureCloud().then(()=>scheduleCloud(0)).catch(e=>{cloudError=e.message;cloudUI();});});
 window.addEventListener('offline',()=>cloudUI());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine){ensureCloud().then(()=>scheduleCloud(0)).catch(()=>{});}});
 if(navigator.onLine)ensureCloud().catch(e=>{cloudError=e.message;cloudUI();});
}


async function save(next){if(!db)throw Error('Almacenamiento local no disponible.');const uid=activeUid,previous=syncData(state),hadIntegrityWarning=!!localIntegrityWarning;await localTask(async()=>{if(profileSwitching||uid!==activeUid)throw Error('La cuenta cambió. Volvé a abrir la ficha.');const merged=mergeSyncLibrary(previous,syncData(next),syncData(state));const library={...next,...merged};if(uid)await dbWrite([[profileKey(uid),{library:merged,base:profileBase,adopt:profileAdopt,revision:profileRevision}]]);else await dbWrite([['library',library]]);state=library;if(hadIntegrityWarning)localIntegrityWarning=inspectLibrary(uid,library);if(!localIntegrityWarning)rememberLibraryCounts(uid,library);render();});cloudUI();scheduleCloud();}
function asText(v){return typeof v==='string'||typeof v==='number'?String(v).trim():'';}
function cleanIssue(i){if(!i||typeof i!=='object')throw Error('Historieta inválida.');let o={};for(const [f] of issueFields)o[f]=asText(i[f]);o.number=o.number.replace(/^#/,'');if(/^(?:½|1\s*\/\s*2|0\.5)$/.test(o.number))o.number='½';o.category=norm(o.category);if(['aparicion','invitado','crossover','evento'].includes(o.category))o.category='guest';if(['serie aracnida','principal','propia'].includes(o.category))o.category='main';if(!['main','guest'].includes(o.category))o.category='';o.earth=o.earth.replace(/^tierra[ -]*/i,'');if(!o.series||!/^\d{4}$/.test(o.seriesYear)||!o.number)throw Error('Cada historieta necesita serie, año de inicio y número.');if(o.onSaleDate&&!validSaleDate(o.onSaleDate))throw Error('Fecha de salida a la venta inválida. Usá AAAA-MM-DD.');if(o.legacy&&!/^\d+$/.test(o.legacy))throw Error('Legacy debe ser un entero positivo.');if(o.legacy&&Number(o.legacy)<1)throw Error('Legacy debe ser positivo.');let a=autoUltimate(o)??autoLegacy(o);if(a!==null&&o.legacy&&Number(o.legacy)!==a)throw Error(`Legacy inconsistente en ${o.series} #${o.number}: corresponde a #${a}.`);return o;}
function cleanBook(b){if(!b||typeof b!=='object')throw Error('Ejemplar inválido.');let o={};for(const f of bookFields)o[f]=asText(b[f]);if(!o.title)throw Error('Falta el título del ejemplar.');if(!Array.isArray(b.issues??[]))throw Error('issues debe ser una lista.');o.issues=(b.issues??[]).map(cleanIssue);o.id=asText(b.id)||uid();o.createdAt=asText(b.createdAt)||new Date().toISOString();o.cover=typeof b.cover==='string'&&/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(b.cover)&&b.cover.length<3000000?b.cover:'';return o;}
function grouped(){return mergeManual([],state.manualIssues??[]).map(i=>({key:issueKey(i),issue:i}));}
function migrateCatalog(data){let books=Array.isArray(data.books)?data.books:[],manual=Array.isArray(data.manualIssues)?data.manualIssues:[];let issues=data.catalogMode==='issues'?manual:mergeManual(books.flatMap(b=>Array.isArray(b.issues)?b.issues:[]),manual);return {...data,schemaVersion:1,catalogMode:'issues',books,manualIssues:mergeManual([],issues),wishlist:Array.isArray(data.wishlist)?data.wishlist:[],wishDefaultsAdded:data.wishDefaultsAdded===true,games:Array.isArray(data.games)?data.games:[],films:Array.isArray(data.films)?data.films:[],characters:Array.isArray(data.characters)?data.characters.map(cleanCharacter):[],read:data.read&&typeof data.read==='object'?data.read:{},seriesSeen:cleanSeriesSeen(data.seriesSeen),documentary:window.AracnotecaDocuments.cleanMap(data.documentary)};}
function expandNumbers(raw){let out=new Set();for(const token of String(raw).split(/[,;\n]+/)){let t=token.trim().replace(/^#/,'');if(!t)continue;if(/^(?:½|1\s*\/\s*2|0\.5)$/.test(t)){out.add('½');continue;}let m=t.match(/^(\d+)\s*[-–—]\s*#?(\d+)$/);if(m){let a=Number(m[1]),b=Number(m[2]);if(a<1||b<a||b>100000||b-a>=1000)throw Error('Rango inválido o mayor de 1000 números: '+t);for(let n=a;n<=b;n++)out.add(String(n));}else if(/^\d+(?:\.\d+|[A-Za-z]+)?$/.test(t)&&Number(t.match(/^\d+/)[0])>0&&Number(t.match(/^\d+/)[0])<=100000){out.add(t.replace(/^0+(?=\d)/,''));}else throw Error('Número inválido: '+t);if(out.size>1000)throw Error('Registrá hasta 1000 números por vez.');}if(!out.size)throw Error('Ingresá al menos un número.');return [...out];}
function mergeManual(base,incoming){const m=new Map(base.map(i=>[issueKey(i),i]));for(const i of incoming){let k=issueKey(i);if(!m.has(k))m.set(k,i);else{let old=m.get(k),merged={...old};for(const [f] of issueFields)if(!merged[f]&&i[f])merged[f]=i[f];m.set(k,merged);}}return [...m.values()];}
// Series presets are suggestions only: never add issues until the user submits numbers.
const seriesPresets=[["Amazing Spider-Man",1963,"616","main","Amazing y relacionadas"],["Amazing Fantasy",1961,"616","main","Amazing y relacionadas"],["Amazing Spider-Man Annual",1964,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",1999,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",2014,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",2015,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",2018,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",2022,"616","main","Amazing y relacionadas"],["Amazing Spider-Man",2025,"616","main","Amazing y relacionadas"],["Superior Spider-Man",2013,"616","main","Amazing y relacionadas"],["Amazing Spider-Man: Renew Your Vows",2015,"18119","main","Amazing y relacionadas"],["Web of Spider-Man",1985,"616","main","Otras series arácnidas y cruces"],["Web of Spider-Man Annual",1985,"616","main","Otras series arácnidas y cruces"],["Marvel Knights Spider-Man",2004,"616","main","Otras series arácnidas y cruces"],["Daredevil/Spider-Man",2001,"616","main","Otras series arácnidas y cruces"],["Spider-Man/Daredevil",2002,"616","main","Otras series arácnidas y cruces"],["Marvel Team-Up",1972,"616","guest","Otras series arácnidas y cruces"],["Marvel Adventures: Spider-Man",2005,"20051","main","Otros universos"],["Ultimate Spider-Man",2000,"1610","main","Ultimate original"],["Ultimate Marvel Team-Up",2001,"1610","main","Ultimate original"],["Ultimate Six",2003,"1610","main","Ultimate original"],["Ultimatum: Spider-Man Requiem",2009,"1610","main","Ultimate original"],["Ultimate Comics Spider-Man",2009,"1610","main","Ultimate original"],["Ultimate Spider-Man",2009,"1610","main","Ultimate original"],["Ultimate Spider-Man",2024,"6160","main","Otros universos"],["Daredevil",1964,"616","guest","Apariciones en otras series"],["Avengers",1963,"616","guest","Apariciones en otras series"],["New Avengers",2005,"616","guest","Apariciones en otras series"],["Fantastic Four",1961,"616","guest","Apariciones en otras series"],["Fantastic Four Annual",1963,"616","guest","Apariciones en otras series"],["Civil War",2006,"616","guest","Apariciones en otras series"]];
function seriesPresetIndex(series,year,earth){return seriesPresets.findIndex(p=>seriesName(p[0])===seriesName(series)&&String(p[1])===String(year)&&p[2]===String(earth));}
function initQuick(){let form=$('quickForm'),f=form.elements;const preset=(series,seriesYear,earth,numbers,year)=>{f.series.value=series;f.seriesYear.value=seriesYear;f.earth.value=earth;f.numbers.value=numbers;f.year.value=year;f.category.value='';let ix=seriesPresetIndex(series,seriesYear,earth);f.seriesPreset.value=ix<0?'':String(ix);};const groups=[...new Set(seriesPresets.map(p=>p[4]))];f.seriesPreset.innerHTML='<option value="">Elegí una serie o completá los campos manualmente</option>'+groups.map(group=>'<optgroup label="'+esc(group)+'">'+seriesPresets.map((p,i)=>p[4]===group?'<option value="'+i+'">'+esc(seriesDisplay(p[0],p[1])+' · Tierra-'+p[2])+'</option>':'').join('')+'</optgroup>').join('');$('knownSeries').innerHTML=[...new Set(seriesPresets.map(p=>p[0]))].sort((a,b)=>a.localeCompare(b,'es')).map(v=>'<option value="'+esc(v)+'"></option>').join('');f.seriesPreset.onchange=()=>{if(f.seriesPreset.value==='')return;let p=seriesPresets[Number(f.seriesPreset.value)];if(!p)return;let numbers=f.numbers.value; preset(p[0],String(p[1]),p[2],numbers,'');f.category.value=p[3];};for(const field of ['series','seriesYear','earth'])f[field].addEventListener('input',()=>{let ix=seriesPresetIndex(f.series.value,f.seriesYear.value,f.earth.value);f.seriesPreset.value=ix<0?'':String(ix);});$('quickAdd').onclick=()=>{form.reset();$('quickStatus').textContent='';if(issueView==='guest'){preset('','','','','');f.category.value='guest';}else preset('Amazing Spider-Man','1963','616','','');$('quickDialog').showModal();};$('quickClose').onclick=$('quickCancel').onclick=()=>$('quickDialog').close();$('quickClassic').onclick=()=>preset('Amazing Spider-Man','1963','616','','');$('quickFantasy').onclick=()=>preset('Amazing Fantasy','1961','616','15','1962');$('quickAnnual').onclick=()=>preset('Amazing Spider-Man Annual','1964','616','','');$('quickAdventures').onclick=()=>preset('Marvel Adventures: Spider-Man','2005','20051','','');$('quickUltimate').onclick=()=>preset('Ultimate Spider-Man','2000','1610','','');$('quickDaredevil').onclick=()=>preset('Daredevil','1964','616','','');$('quickAvengers').onclick=()=>preset('Avengers','1963','616','','');$('quickCivilWar').onclick=()=>preset('Civil War','2006','616','','');form.onsubmit=async e=>{e.preventDefault();let btn=form.querySelector('[type=submit]');btn.disabled=true;try{let items=expandNumbers(f.numbers.value).map(number=>cleanIssue({series:f.series.value,seriesYear:f.seriesYear.value,earth:f.earth.value,year:f.year.value,category:f.category.value,number}));let before=new Set(grouped().map(g=>g.key)),newCount=items.filter(i=>!before.has(issueKey(i))).length;let manualIssues=mergeManual(state.manualIssues??[],items);await save({...state,manualIssues});if(items.length&&items.every(i=>issueCategory(i)===issueCategory(items[0]))&&!issueViewMatches(items[0]))selectIssueView(issueCategory(items[0]));$('quickDialog').close();toast(newCount+' historietas nuevas · '+(items.length-newCount)+' ya catalogadas.');}catch(err){$('quickStatus').textContent=err.message;}finally{btn.disabled=false;}};}
// Volume labels are derived presentation metadata, not part of stored issue keys.
function amazingVolume(series,year){return seriesName(series)==='amazing spider-man'?({1963:1,1999:2,2014:3,2015:4,2018:5,2022:6,2025:7}[year]??null):null;}
function seriesDisplay(series,year){let v=amazingVolume(series,year);return series+(v?' · Vol. '+v:'')+' ('+year+')';}
function rangeDisplay(r){let series=r[0].split(' (')[0],v=amazingVolume(series,r[4]);return v?r[0].replace(' ('+r[4]+')',' · Vol. '+v+' ('+r[4]+')'):r[0];}
function issueLabel(i){return seriesDisplay(i.series,i.seriesYear)+' #'+i.number;}
function tag(t){return `<span class="tag">${esc(t)}</span>`;}
function render(){window.AracnotecaNarrative.setDocumentary(state.documentary);renderIssues();renderWishlist();renderGames();renderFilms();renderAnimatedSeries();renderCharacters();renderCreators();reverse();window.aracnotecaWrappedUI?.refresh();const preview=$('characterPreview');if(preview?.open){const c=characterRows().find(x=>x.id===preview.dataset.characterId);if(c)$('characterPreviewContent').innerHTML=characterPreviewMarkup(c);else{preview.dataset.fromIssue='no';preview.close();}}if($('issueDetails')?.open&&detailKey){const g=grouped().find(x=>x.key===detailKey);if(g){$('issueDetailBody').innerHTML=issueDetailMarkup(g);$('issueDetailStatus').textContent=state.read?.[g.key]===true?'✓ Leída':'Pendiente de lectura';$('issueDetailRead').textContent=state.read?.[g.key]===true?'Marcar pendiente':'Marcar leída';}}}

// A character is only visible when at least one linked issue is IN the catalogue AND marked as read.
// This avoids unlocking profiles from mere ownership, and prevents spoilers if a reading mark is removed.
function cleanCharacter(raw){
 if(!raw||typeof raw!=='object')throw Error('Personaje inválido.');
 const id=asText(raw.id),name=asText(raw.name),earth=asText(raw.earth).replace(/^tierra[ -]*/i,'');
 if(!id||id.length>180||!name||name.length>180)throw Error('El personaje necesita identificador y nombre.');
 const issueKeys=Array.isArray(raw.issueKeys)?[...new Set(raw.issueKeys.filter(v=>typeof v==='string'&&v.length<250))].slice(0,300):[];
 return {id,name,alias:asText(raw.alias).slice(0,500),kind:asText(raw.kind).slice(0,80),earth:earth.slice(0,80),summary:asText(raw.summary).slice(0,2500),notes:asText(raw.notes).slice(0,6000),issueKeys};
}
function mergeCharacterLists(a,b){const m=new Map((a||[]).map(c=>[c.id,c]));for(const c of b||[])m.set(c.id,c);return [...m.values()];}
function canonCharacterRefs(c,issues){
 return (c.references||[]).flatMap(([series,year,number])=>issues.filter(g=>
  seriesName(g.issue.series)===seriesName(series)&&Number(g.issue.seriesYear)===Number(year)&&String(g.issue.number)===String(number)&&String(g.issue.earth)===(c.earth||'616')
 ).map(g=>g.key));
}
function characterRows(){
 const issues=grouped(),saved=new Map((state.characters||[]).map(c=>[c.id,c]));
 const legacy=new Map((window.ARACNOTECA_CHARACTERS||[]).map(c=>[c.id,c]));
 const N=window.AracnotecaNarrative;
 if(!N)return [];
 const docs=new Map((N.database().characters||[]).map(c=>[c.id,c]));
 const ids=new Set([...legacy.keys(),...docs.keys(),...saved.keys()]);
 return [...ids].map(id=>N.characterProjection(legacy.get(id),docs.get(id),saved.get(id),issues,state.read)).filter(Boolean);
}
function characterDevelopment(c){
 const sections=[];
 for(const [label,value] of [['Estado conocido',c.status],['Debut editorial',c.debut],['Relaciones conocidas',c.relationships],['Poderes conocidos',c.powers]])if(value)sections.push('<p class="muted"><strong>'+esc(label)+':</strong> '+esc(value)+'</p>');
 const N=window.AracnotecaNarrative,byRef=N.index(grouped());
 const events=(c.facts||[]).filter(f=>f.text);
 if(events.length)sections.push('<details class="characterAppearances"><summary>Evolución conocida ('+events.length+')</summary><div class="characterTimeline">'+events.map(f=>'<article><p>'+esc(f.text)+'</p>'+f.requires.map(r=>{const g=byRef.get(N.key(r));return g?'<button type="button" class="secondary" data-character-issue="'+esc(g.key)+'">'+esc(issueLabel(g.issue))+'</button>':'';}).join('')+'</article>').join('')+'</div></details>');
 return sections.join('');
}
// Read-only character links used by both the encyclopedia and the original-story sheet.
// Never infer character presence from a title, alias, unowned issue or unread issue.
function charactersForIssue(key){
 if(state.read?.[key]!==true)return [];
 return characterRows().filter(c=>c.allowed.includes(key)).sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
function characterChronology(a,b){
 const da=saleDate(a),db=saleDate(b);
 return (Number(a.year)||Number(a.seriesYear)||9999)-(Number(b.year)||Number(b.seriesYear)||9999)||(da&&db?da.localeCompare(db):0)||compareIssueSeriesChronological({issue:a},{issue:b});
}
function characterIssueLinks(c){
 const issues=new Map(grouped().map(g=>[g.key,g.issue]));
 return '<div class="issueCharacterLinks">'+c.allowed.filter(k=>issues.has(k)).sort((a,b)=>characterChronology(issues.get(a),issues.get(b))).map(k=>'<button type="button" class="secondary" data-character-issue="'+esc(k)+'">'+esc(issueLabel(issues.get(k)))+'</button>').join('')+'</div>';
}
function characterAppearances(c){return '<details class="characterAppearances"><summary>Apariciones en historietas ('+c.allowed.length+')</summary>'+characterIssueLinks(c)+'</details>';}
function characterPreviewMarkup(c){
 return '<div class="characterPreviewMeta"><span class="eyebrow">'+esc(c.kind||'Personaje')+'</span><span class="tag">Tierra-'+esc(c.earth||'Sin especificar')+'</span></div>'+
 '<h3>'+esc(c.name)+'</h3>'+(c.alias?'<p class="muted">'+esc(c.alias)+'</p>':'')+
 '<p>'+esc(c.summary||'Todavía no hay una descripción.')+'</p>'+
 (c.notes?'<p class="characterNotes">'+esc(c.notes)+'</p>':'')+
 characterDevelopment(c)+characterAppearances(c);
}
function openReadOnlyCharacter(id,fromIssue=false){
 const c=characterRows().find(x=>x.id===id);
 if(!c)return;
 const dialog=$('characterPreview');
 $('characterPreviewContent').innerHTML=characterPreviewMarkup(c);
 $('characterPreviewTitle').textContent='Ficha de personaje';
 dialog.dataset.characterId=id;dialog.dataset.fromIssue=fromIssue?'yes':'no';
 if(fromIssue&&$('issueDetails').open)$('issueDetails').close();
 dialog.showModal();
}
function renderCharacters(){
 const el=$('characterList');if(!el)return;
 const q=norm($('characterSearch').value),earth=$('characterEarth').value;
 const all=characterRows(),earths=[...new Set(all.map(c=>c.earth).filter(Boolean))].sort();
 $('characterEarth').innerHTML='<option value="">Todas las Tierras</option>'+earths.map(e=>'<option value="'+esc(e)+'">Tierra-'+esc(e)+'</option>').join('');
 $('characterEarth').value=earths.includes(earth)?earth:'';
 const kind=$('characterKind').value,order=$('characterOrder').value;
 const kinds=[...new Set(all.map(c=>c.kind||'Personaje'))].sort((a,b)=>a.localeCompare(b,'es'));
 $('characterKind').innerHTML='<option value="">Todos los tipos</option>'+kinds.map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join('');
 $('characterKind').value=kinds.includes(kind)?kind:'';
 const byKey=new Map(grouped().map(g=>[g.key,g.issue]));
 const first=new Map(all.map(c=>[c.id,c.allowed.map(k=>byKey.get(k)).filter(Boolean).sort(characterChronology)[0]]));
 const alpha=(a,b)=>a.name.localeCompare(b.name,'es');
 const filtered=all.filter(c=>(!$('characterEarth').value||c.earth===$('characterEarth').value)&&(!$('characterKind').value||(c.kind||'Personaje')===$('characterKind').value)&&(!q||norm([c.name,c.alias,c.kind,c.summary,c.notes,c.status,c.debut,c.relationships,c.powers,...(c.facts||[]).map(f=>f.text)].join(' ')).includes(q))).sort((a,b)=>order==='first'?characterChronology(first.get(a.id),first.get(b.id))||alpha(a,b):order==='count'?b.allowed.length-a.allowed.length||alpha(a,b):alpha(a,b));
 $('characterCount').textContent=all.length+' personajes disponibles · '+filtered.length+' resultados';
 if(!filtered.length){el.innerHTML='<p class="panel muted">Todavía no hay personajes disponibles para esta búsqueda. Las fichas aparecen a partir de historietas marcadas como leídas.</p>';return;}
 const issues=new Map(grouped().map(g=>[g.key,g.issue]));
 el.innerHTML=filtered.map(c=>'<article class="characterCard"><div class="characterCardTop"><div><span class="eyebrow">'+esc(c.kind||'Personaje')+'</span><h3>'+esc(c.name)+'</h3><p class="muted">'+esc(c.alias||'')+'</p></div><span class="tag">Tierra-'+esc(c.earth||'Sin especificar')+'</span></div><p>'+esc(c.summary||'Sin descripción todavía.')+'</p>'+(c.notes?'<p class="characterNotes">'+esc(c.notes)+'</p>':'')+'<p class="muted">Primera aparición registrada: '+esc(issueLabel(first.get(c.id)))+' · '+esc(first.get(c.id).year||first.get(c.id).seriesYear)+'</p>'+characterDevelopment(c)+characterAppearances(c)+'<button type="button" class="secondary" data-character="'+esc(c.id)+'">Ver ficha</button><button type="button" class="secondary" data-edit-character="'+esc(c.id)+'">Editar ficha</button></article>').join('');
}
function initCharacters(){
 const list=$('characterList'),form=$('characterForm'),editor=$('characterDialog'),preview=$('characterPreview');
 let editingId=null;
 $('characterSearch').oninput=renderCharacters;$('characterEarth').onchange=renderCharacters;$('characterKind').onchange=renderCharacters;$('characterOrder').onchange=renderCharacters;
 function openEditor(c){
  const read=grouped().filter(g=>state.read?.[g.key]===true).sort(compareIssueSeriesChronological);
  if(!read.length){toast('Marcá al menos una historieta como leída.');return;}
  editingId=c?.id||null;form.reset();
  const stored=(state.characters||[]).find(x=>x.id===c?.id),base=(window.ARACNOTECA_CHARACTERS||[]).find(x=>x.id===c?.id);
  const editable=c?.documentary?c:(stored||base||c);
  for(const name of ['name','alias','kind','earth','summary','notes']){
   form.elements[name].value=(name==='notes'?c?.notes:editable?.[name])||'';
   form.elements[name].readOnly=!!c?.documentary&&name!=='notes';
  }
  if(!c)form.elements.earth.value='616';
  $('characterLinked').required=!c?.documentary;
  const keys=new Set(c?.documentary?(stored?.issueKeys||[]):(c?.issueKeys||[]));
  $('characterLinked').innerHTML=read.map(g=>'<option value="'+esc(g.key)+'" '+(keys.has(g.key)?'selected':'')+'>'+esc(issueLabel(g.issue))+' · Tierra-'+esc(g.issue.earth)+'</option>').join('');
  $('characterDialogTitle').textContent=c?.documentary?'Anotaciones y vínculos personales':c?'Editar personaje':'Nuevo personaje';
  $('characterStatus').textContent='';editor.showModal();
 }
 $('characterAdd').onclick=()=>openEditor(null);
 $('characterCancel').onclick=$('characterClose').onclick=()=>editor.close();
 form.onsubmit=async e=>{
  e.preventDefault();const btn=form.querySelector('[type=submit]');btn.disabled=true;
  try{
   const keys=[...$('characterLinked').selectedOptions].map(o=>o.value);
   if(!keys.length&&!characterRows().find(c=>c.id===editingId)?.documentary)throw Error('Seleccioná al menos una historieta leída.');
   const name=form.elements.name.value.trim(),earth=form.elements.earth.value.trim().replace(/^tierra[ -]*/i,'');
   const existing=characterRows().find(c=>c.earth===earth&&norm(c.name)===norm(name));
   const id=editingId||existing?.id||'manual:'+uid();
   const previous=characterRows().find(c=>c.id===id);
   const valid=new Map(grouped().map(g=>[g.key,g.issue]));
   if(keys.some(k=>String(valid.get(k)?.earth)!==earth))throw Error('Las historietas deben pertenecer a la misma Tierra que el personaje.');
   const retained=((state.characters||[]).find(c=>c.id===id)?.issueKeys||[]).filter(k=>state.read?.[k]!==true);
   const entry=cleanCharacter({id,name,alias:form.elements.alias.value,kind:form.elements.kind.value,earth,summary:form.elements.summary.value,notes:form.elements.notes.value,issueKeys:[...keys,...retained]});
   await save({...state,characters:mergeCharacterLists((state.characters||[]).filter(c=>c.id!==id),[entry])});
   editor.close();toast('Ficha guardada.');
  }catch(err){$('characterStatus').textContent=err.message;}finally{btn.disabled=false;}
 };
 function visitIssue(key){
  if(state.read?.[key]!==true)return;
  preview.dataset.fromIssue='no';if(preview.open)preview.close();
  openIssueDetails(key);
 }
 list.onclick=e=>{const issue=e.target.closest('[data-character-issue]');if(issue){visitIssue(issue.dataset.characterIssue);return;}const edit=e.target.closest('[data-edit-character]');if(edit){const c=characterRows().find(x=>x.id===edit.dataset.editCharacter);if(c)openEditor(c);return;}const b=e.target.closest('[data-character]');if(b)openReadOnlyCharacter(b.dataset.character);};
 preview.onclick=e=>{const b=e.target.closest('[data-character-issue]');if(b)visitIssue(b.dataset.characterIssue);};
 $('characterPreviewClose').onclick=$('characterPreviewDone').onclick=()=>preview.close();
 preview.addEventListener('close',()=>{if(preview.dataset.fromIssue==='yes'&&detailKey&&grouped().some(g=>g.key===detailKey))openIssueDetails(detailKey);});
}

function compareIssueSeries(a,b){return seriesName(a.issue.series).localeCompare(seriesName(b.issue.series),'es')||Number(a.issue.seriesYear)-Number(b.issue.seriesYear)||String(a.issue.earth??'').localeCompare(String(b.issue.earth??''),undefined,{numeric:true})||String(a.issue.number).localeCompare(String(b.issue.number),undefined,{numeric:true});}
function compareIssueSeriesChronological(a,b){return (Number(a.issue.seriesYear)||9999)-(Number(b.issue.seriesYear)||9999)||compareIssueSeries(a,b);}
function syncIssueToggle(){let groups=[...document.querySelectorAll('#seriesMap details')],b=$('toggleIssues');b.disabled=!groups.length;b.textContent=groups.length&&groups.every(d=>d.open)?'Plegar todo':'Desplegar todo';}
// Suppress only the non-existent original numbers between documented editorial blocks.
function missingOriginalRanges(i,lo,hi){
 if(lo>hi)return [];
 const name=seriesName(i.series),year=Number(i.seriesYear);
 const blocks=ranges.filter(r=>r[4]===year&&seriesName(r[0].split(' (')[0])===name).map(r=>[r[1],r[2]]).sort((a,b)=>a[0]-b[0]);
 let out=[],cursor=lo;
 for(let j=1;j<blocks.length;j++){
  const a=blocks[j-1][1]+1,b=blocks[j][0]-1;
  if(a>b||b<cursor||a>hi)continue;
  if(cursor<a)out.push([cursor,Math.min(hi,a-1)]);
  cursor=Math.max(cursor,b+1);
 }
 if(cursor<=hi)out.push([cursor,hi]);
 return out;
}

// First US on-sale dates, distinct from the cover year. Reference facts; never create owned issues.
// Sources: Grand Comics Database and Marvel Database; no plot details.
// Each row contains series, starting year, first issue, exact dates, source.
const saleDateGroups=[
 [
  "Amazing Spider-Man",
  1963,
  1,
  "1962-12-10 1963-02-12 1963-04-09 1963-06-11 1963-07-09 1963-08-08 1963-09-10 1963-10-08 1963-11-12 1963-12-09 1964-01-10 1964-02-11 1964-03-10 1964-04-09 1964-05-12 1964-06-09 1964-07-09 1964-08-11 1964-09-08 1964-10-08 1964-11-10 1964-12-10 1965-01-12 1965-02-11 1965-03-11 1965-04-08 1965-05-11 1965-06-08 1965-07-08 1965-08-10 1965-09-09 1965-10-12 1965-11-11 1965-12-09 1966-01-11 1966-02-10 1966-03-10 1966-04-12 1966-05-10 1966-06-09 1966-07-07 1966-08-09 1966-09-08 1966-10-11 1966-11-10 1966-12-06 1967-01-10 1967-02-14 1967-03-14 1967-04-11 1967-05-09 1967-06-08 1967-07-11",
  "https://www.comics.org/series/1570/details/"
 ],
 [
  "Amazing Spider-Man",
  1999,
  30,
  "2001-04-11 2001-05-09 2001-06-13 2001-07-11 2001-08-08 2001-09-12",
  "https://www.comics.org/series/11288/details/timeline/"
 ],
 [
  "Amazing Spider-Man",
  1999,
  529,
  "2006-02-22 2006-03-22 2006-04-26 2006-05-31 2006-06-28",
  "https://www.comics.org/series/11288/details/timeline/"
 ],
 [
  "Ultimate Spider-Man",
  2000,
  1,
  "2000-09-06 2000-10-04 2000-11-01 2000-12-06 2001-01-03 2001-02-07 2001-03-07 2001-04-04 2001-04-25 2001-06-06 2001-07-04 2001-08-01 2001-09-05",
  "https://www.comics.org/series/7825/details/timeline/"
 ],
 [
  "Daredevil/Spider-Man",
  2001,
  1,
  "2000-11-08 2000-12-20 2001-01-10 2001-02-21",
  "https://my.comics.org/series/20675/details/"
 ],
 [
  "Spider-Man/Daredevil",
  2002,
  1,
  "2002-08-07",
  "https://www.comics.org/issue/113207/"
 ],
 [
  "Ultimate Marvel Team-Up",
  2001,
  2,
  "2001-03-28 2001-05-02 2001-05-31 2001-06-27 2001-07-25",
  "https://www.comics.org/series/8115/details/"
 ],
 [
  "Ultimate Marvel Team-Up",
  2001,
  8,
  "2001-11-07",
  "https://www.comics.org/series/8115/details/"
 ],
 [
  "Marvel Knights Spider-Man",
  2004,
  1,
  "2004-04-14 2004-05-12 2004-06-09 2004-07-14 2004-08-11 2004-09-09",
  "https://marvel.fandom.com/wiki/Marvel_Knights:_Spider-Man_Vol_1"
 ],
 [
  "Marvel Adventures: Spider-Man",
  2005,
  5,
  "2005-07-07 2005-08-03 2005-09-08 2005-10-05",
  "https://www.comics.org/series/23629/details/timeline/"
 ],
 [
  "Civil War",
  2006,
  1,
  "2006-05-03 2006-06-14",
  "https://www.comics.org/series/17672/details/"
 ],
 [
  "Amazing Spider-Man",
  2015,
  1,
  "2015-10-07",
  "https://www.comics.org/series/92892/details/"
 ],
 [
  "Daredevil",
  1964,
  16,
  "1966-03-03 1966-04-05",
  "https://www.comics.org/character/6122/series/1636/issues/"
 ],
 [
  "Amazing Fantasy",
  1961,
  15,
  "1962-06-05",
  "https://www.comics.org/issue/17099/"
 ],
 [
  "Strange Tales Annual",
  1962,
  2,
  "1963-06-11",
  "https://www.comics.org/issue/17362/"
 ],
 [
  "Amazing Spider-Man Annual",
  1964,
  1,
  "1964-06-11 1965-06-01 1966-08-02 1967-08-01",
  "https://www.comics.org/series/1635/details/timeline/"
 ],
 [
  "Ultimate Marvel Team-Up",
  2001,
  1,
  "2001-02-28",
  "https://www.comics.org/issue/73877/"
 ],
 [
  "Ultimate Marvel Team-Up",
  2001,
  7,
  "2001-09-19",
  "https://comicvine.gamespot.com/ultimate-marvel-team-up-7-spider-man-the-punisher-/4000-55330/"
 ]
];
function validSaleDate(v){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v??'')))return false;
 const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
}
function saleReferenceKey(i){return [seriesName(i.series).replace(/\s*([/:])\s*/g,'$1').replace(/^marvel knights:/,'marvel knights ').replace(/^marvel adventures:/,'marvel adventures'),Number(i.seriesYear),String(i.number).replace(/^#/,'').replace(/^0+(?=\d)/,'')].join('|');}
const saleDateReference=new Map();
for(const [series,seriesYear,first,dates,source] of saleDateGroups)dates.split(' ').forEach((date,j)=>{
 const i={series,seriesYear,number:String(first+j)};if(validSaleDate(date))saleDateReference.set(saleReferenceKey(i),{date,source});
});
function saleInfo(i){
 i=window.AracnotecaNarrative?.issueView(i)||i;
 if(validSaleDate(i.onSaleDate))return {date:i.onSaleDate,source:i.onSaleSource||'Registro manual'};
 return saleDateReference.get(saleReferenceKey(i))||null;
}
function saleDate(i){return saleInfo(i)?.date||'';}
function saleDateLabel(date){return validSaleDate(date)?date.slice(8,10)+'/'+date.slice(5,7)+'/'+date.slice(0,4):'Sin fecha exacta comprobada';}
function compareSaleDates(a,b){return (saleDate(a.issue)||'9999-99-99').localeCompare(saleDate(b.issue)||'9999-99-99')||compareIssueSeries(a,b);}

function renderIssues(){
let all=grouped(),gs=all.filter(g=>issueViewMatches(g.issue)),q=norm($('issueSearch').value),f=$('issueFilter').value,earth=$('issueEarth').value,order=$('issueOrder').value;
$('mainCount').textContent=all.filter(g=>issueCategory(g.issue)==='main').length;$('guestCount').textContent=all.filter(g=>issueCategory(g.issue)==='guest').length;$('allCount').textContent=all.length;$('viewDescription').textContent=issueView==='guest'?'Historietas de otras colecciones o eventos en las que registraste a Spider-Man. No hace falta completar la serie ajena.':issueView==='main'?'Las aventuras de las series arácnidas.':'Todas tus historietas, sin duplicados, incluidas las apariciones.';$('legacyGapsPanel').hidden=issueView==='guest';
let earths=[...new Set(gs.map(g=>g.issue.earth).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
$('issueEarth').innerHTML='<option value="">Todas las Tierras</option>'+earths.map(e=>'<option value="'+esc(e)+'">Tierra-'+esc(e)+'</option>').join('');$('issueEarth').value=earths.includes(earth)?earth:'';
let lt=$('issueLegacyFilter').value;let list=gs.filter(g=>(!lt||(lt==='none'?legacyType(g.issue)===null:legacyType(g.issue)===lt))&&(!$('issueEarth').value||g.issue.earth===$('issueEarth').value)&&(!q||matchesIssue(g.issue,q))&&(!f||f==='read'&&state.read[g.key]||f==='unread'&&!state.read[g.key]));
const bySeries=compareIssueSeries,bySeriesChronological=compareIssueSeriesChronological;
const byYear=(a,b)=>(Number(a.issue.year)||9999)-(Number(b.issue.year)||9999)||bySeries(a,b);
list.sort(order==='saleDate'?compareSaleDates:order==='timeline'?byYear:order==='legacy'?(a,b)=>(legacyType(a.issue)||'z').localeCompare(legacyType(b.issue)||'z')||(issueLegacy(a.issue)??Infinity)-(issueLegacy(b.issue)??Infinity)||bySeries(a,b):order==='series'?bySeries:bySeriesChronological);
$('issueStats').innerHTML=[[gs.length,'Historietas únicas'],[new Set(gs.map(g=>seriesName(g.issue.series)+'|'+g.issue.seriesYear)).size,'Series'],[earths.length,'Tierras'],[gs.filter(g=>state.read[g.key]).length,'Leídas']].map(([v,t])=>'<div class="stat"><strong>'+v+'</strong><span>'+t+'</span></div>').join('');
$('issueMatches').textContent=list.length+' de '+gs.length+' historietas · búsqueda automática';let oldOpen=new Set([...document.querySelectorAll('#seriesMap details[open]')].map(d=>d.dataset.group));
const seriesKey=bulkSeriesKey;
const seriesHeading=i=>seriesDisplay(i.series,i.seriesYear)+(i.earth?' · Tierra-'+i.earth:' · Tierra sin registrar');
function groups(items,key){let m=new Map();for(const g of items){let k=key(g.issue);if(!m.has(k))m.set(k,[]);m.get(k).push(g);}return m;}
function numberButton(g){let read=!!state.read[g.key];return '<button type="button" class="ownedNumber" data-issue="'+esc(g.key)+'" aria-label="'+esc(issueLabel(g.issue)+(read?' · Leída':' · Pendiente'))+'" title="'+esc(issueLabel(g.issue))+'">#'+esc(g.issue.number)+(read?'<span class="readTick" aria-hidden="true">✓</span>':'')+'</button>';}
function strip(items,showGaps){let sorted=[...items].sort(bySeries),prev=null,html='';for(const g of sorted){let n=/^\d+$/.test(g.issue.number)?Number(g.issue.number):null;if(showGaps&&issueCategory(g.issue)==='main'&&prev!==null&&n!==null&&n>prev+1){for(const [lo,hi] of missingOriginalRanges(g.issue,prev+1,n-1)){html+=hi-lo<5?Array.from({length:hi-lo+1},(_,j)=>'<span class="missingNumber" title="Sin registrar">#'+(lo+j)+'</span>').join(''):'<span class="missingNumber" title="Números sin registrar">#'+lo+'–'+hi+'</span>';}}html+=numberButton(g);if(n!==null)prev=n;}return html;}
function countLabel(items){let n=items.length,r=items.filter(g=>state.read[g.key]).length;return n+' '+(n===1?'historieta':'historietas')+' · '+r+' '+(r===1?'leída':'leídas');}
function seriesBlock(items,prefix='',nested=false){let i=items[0].issue,key='map:'+prefix+seriesKey(i);return '<details class="'+(nested?'seriesBlock':'panel collectionMap')+'" data-group="'+esc(key)+'"'+(oldOpen.has(key)||q?' open':'')+'><summary>'+esc(seriesHeading(i))+'<small class="mapCounts">'+esc(countLabel(items))+'</small></summary><div class="actions seriesEditActions"><button type="button" class="secondary" data-edit-series="'+esc(seriesKey(i))+'">Editar varios números</button></div><div class="numberStrip">'+strip(items,!prefix&&!q&&!f&&!lt)+'</div></details>';}
let html='';
if(order==='saleDate'){
 const dated=list.filter(g=>saleDate(g.issue)).length;
 html='<p class="muted">'+dated+' de '+list.length+' historietas con fecha exacta de venta comprobada. Las demás aparecen al final; no se usa la fecha de portada como sustituto. Las publicaciones del mismo día se agrupan sin presuponer un orden de llegada.</p>';
 for(const [date,items] of groups(list,i=>saleDate(i))){
  const label=saleDateLabel(date),key='sale:'+date;
  html+='<details class="panel collectionMap" data-group="'+esc(key)+'" open><summary>'+esc(label)+'<small class="mapCounts">'+esc(countLabel(items))+'</small></summary><div class="saleDateList">'+items.map(g=>'<button type="button" class="secondary saleIssue" data-issue="'+esc(g.key)+'"><strong>'+esc(issueLabel(g.issue))+(state.read[g.key]?' ✓':'')+'</strong><small>'+esc((g.issue.earth?'Tierra-'+g.issue.earth+' · ':'')+(g.issue.title||''))+'</small></button>').join('')+'</div></details>';
 }
}else if(order==='timeline'||order==='legacy'){
 const heading=i=>order==='timeline'?(i.year||'Año de publicación sin registrar'):(issueLegacy(i)===null?'Sin numeración Legacy':legacyNames[legacyType(i)]+' · LGY #'+(Math.floor((issueLegacy(i)-1)/100)*100+1)+'–'+(Math.floor((issueLegacy(i)-1)/100)*100+100));
 for(const [label,items] of groups(list,heading)){let key='period:'+order+':'+label;html+='<details class="panel collectionMap" data-group="'+esc(key)+'"'+(oldOpen.has(key)||q?' open':'')+'><summary>'+esc(label)+'<small class="mapCounts">'+esc(countLabel(items))+'</small></summary>'+[...groups(items,seriesKey).values()].map(part=>seriesBlock(part,key+':',true)).join('')+'</details>';}
}else html=[...groups(list,seriesKey).values()].map(items=>seriesBlock(items)).join('');
$('seriesMap').innerHTML=list.length?'<div class="mapIntro"><h3>Mapa de mi colección</h3><p class="muted">Tocá un número azul para ver su ficha. ✓ Leída. Contorno discontinuo: número sin registrar entre los que tenés (sin filtros de lectura, Legacy ni búsqueda).</p></div>'+html:'<div class="empty">No hay registros en esta vista. Registrá números o pegá una ficha para empezar.</div>';
$('gaps').innerHTML=Object.keys(legacyNames).filter(t=>!lt||lt===t).map(t=>{let nums=[...new Set(gs.filter(g=>legacyType(g.issue)===t&&(!$('issueEarth').value||g.issue.earth===$('issueEarth').value)).map(g=>issueLegacy(g.issue)).filter(x=>x!==null&&x<=legacyLimit(t)))].sort((a,b)=>a-b),missing=[];for(let j=1;j<nums.length;j++)if(nums[j]-nums[j-1]>1)missing.push(nums[j-1]+1===nums[j]-1?'#'+(nums[j]-1):'#'+(nums[j-1]+1)+'–'+(nums[j]-1));return '<p><strong>'+esc(legacyNames[t])+':</strong> '+esc(nums.length<2?'Necesitás al menos dos números Legacy.':missing.length?missing.join(' · '):'Sin huecos en este rango.')+'</p>';}).join('')||'No corresponde a historietas sin Legacy.';
syncIssueToggle();
}
function gameKey(g){return norm(g.title)+'|'+norm(g.platform)+'|'+norm(g.earth);}
const gameFields=['title','platform','year','earth','status','notes'];
const gameStatuses={pending:'Pendiente',playing:'Jugando',finished:'Completado',platinum:'Platino / 100 %'};
function cleanGame(g){if(!g||typeof g!=='object')throw Error('Videojuego inválido.');let o={};for(const f of gameFields)o[f]=asText(g[f]);if(!o.title)throw Error('Falta el título del videojuego.');if(o.year&&!/^\d{4}$/.test(o.year))throw Error('Año inválido.');o.earth=o.earth.replace(/^tierra[ -]*/i,'');o.status=Object.hasOwn(gameStatuses,o.status)?o.status:'pending';o.id=asText(g.id)||uid();return o;}
function mergeGames(base,incoming){let m=new Map(base.map(g=>[gameKey(g),g]));for(const g of incoming)if(!m.has(gameKey(g)))m.set(gameKey(g),g);return [...m.values()];}
function renderGames(){let games=[...(state.games??[])].sort((a,b)=>(Number(a.year)||9999)-(Number(b.year)||9999)||a.title.localeCompare(b.title,'es'));$('gameStats').innerHTML=[[games.length,'Videojuegos'],[games.filter(g=>['finished','platinum'].includes(g.status)).length,'Completados'],[games.filter(g=>g.status==='platinum').length,'Platino / 100 %']].map(([v,t])=>'<div class="stat"><strong>'+v+'</strong><span>'+t+'</span></div>').join('');$('gameList').innerHTML=games.length?games.map(g=>'<article class="issueCard"><div><h3>'+esc(g.title)+'</h3><p>'+esc([g.platform,g.year,g.earth&&'Tierra-'+g.earth].filter(Boolean).join(' · '))+'</p>'+tag(gameStatuses[g.status]||'Pendiente')+(g.notes?'<p>'+esc(g.notes)+'</p>':'')+'</div><div class="issueActions"><button class="secondary" data-game-edit="'+esc(g.id)+'">Editar</button><button class="danger" data-game-remove="'+esc(g.id)+'">Quitar</button></div></article>').join(''):'<div class="empty">Todavía no registraste videojuegos. Agregá los que tengas, por ejemplo de Tierra-1048.</div>';}
function initGames(){let form=$('gameForm'),editingGame=null;function open(g){editingGame=g||null;form.reset();for(const f of gameFields)form.elements[f].value=g?.[f]??(f==='earth'?'1048':f==='status'?'pending':'');$('gameEditorTitle').textContent=g?'Editar videojuego':'Registrar videojuego';$('gameStatus').textContent='';$('gameDialog').showModal();}$('gameAdd').onclick=()=>open();$('gameClose').onclick=$('gameCancel').onclick=()=>$('gameDialog').close();form.onsubmit=async e=>{e.preventDefault();let btn=form.querySelector('[type=submit]');btn.disabled=true;try{let g=cleanGame({...editingGame,...Object.fromEntries(gameFields.map(f=>[f,form.elements[f].value]))});if((state.games??[]).some(x=>x.id!==g.id&&gameKey(x)===gameKey(g)))throw Error('Ya registraste este videojuego en esa plataforma y Tierra.');await save({...state,games:[...(state.games??[]).filter(x=>x.id!==g.id),g]});$('gameDialog').close();toast('Videojuego guardado.');}catch(err){$('gameStatus').textContent=err.message;}finally{btn.disabled=false;}};$('gameList').onclick=async e=>{let btn=e.target.closest('button');if(!btn)return;let g=(state.games??[]).find(x=>x.id===(btn.dataset.gameEdit||btn.dataset.gameRemove));if(!g)return;if(btn.dataset.gameEdit)open(g);else if(await window.PWADialogs.confirm('¿Quitar «'+g.title+'» de tus videojuegos?'))try{await save({...state,games:state.games.filter(x=>x.id!==g.id)});}catch(err){toast(err.message);}};}

/* Film reference catalogue: bundled metadata, no personal entries until registered. */
const filmFields=['title','year','earth','actor','category','format','status','appearance','release','notes'];
const filmStatuses={pending:'Pendiente',watched:'Vista',wishlist:'Quiero verla'};
const filmCategories={main:'Película arácnida',guest:'Aparición en otra película'};
const filmFormats={live:'Acción real',animated:'Animación'};
const filmAppearances={confirmed:'Participación confirmada',unconfirmed:'Participación sin confirmar'};
const filmReleases={released:'Estrenada',upcoming:'Próximo estreno'};
const filmCatalog=[
 ['Spider-Man','2002','96283','Tobey Maguire','main'],
 ['Spider-Man 2','2004','96283','Tobey Maguire','main'],
 ['Spider-Man 3','2007','96283','Tobey Maguire','main'],
 ['The Amazing Spider-Man','2012','120703','Andrew Garfield','main'],
 ['The Amazing Spider-Man 2','2014','120703','Andrew Garfield','main'],
 ['Captain America: Civil War','2016','616 (MCU) / 199999','Tom Holland','guest'],
 ['Spider-Man: Homecoming','2017','616 (MCU) / 199999','Tom Holland','main'],
 ['Avengers: Infinity War','2018','616 (MCU) / 199999','Tom Holland','guest'],
 ['Avengers: Endgame','2019','616 (MCU) / 199999','Tom Holland','guest'],
 ['Spider-Man: Far From Home','2019','616 (MCU) / 199999','Tom Holland','main'],
 ['Spider-Man: No Way Home','2021','616 (MCU) / 199999; 96283; 120703','Tom Holland; Tobey Maguire; Andrew Garfield','main','live','confirmed','released','Cruce multiversal: realidad principal del MCU y dos universos de origen de los Spider-Man visitantes.'],
 ['Spider-Man: Brand New Day','2026','616 (MCU) / 199999','Tom Holland','main'],
 ['Avengers: Doomsday','2026','','','guest','live','unconfirmed','upcoming','Estreno anunciado en EE. UU.: 18/12/2026. Participación de Spider-Man no confirmada oficialmente al 02/12/2026; Tierras y actor pendientes de verificación.']
].map(([title,year,earth,actor,category,format='live',appearance='confirmed',release='released',notes=''])=>({title,year,earth,actor,category,format,appearance,release,notes,status:'pending'}));
function filmKey(f){return norm(f.title)+'|'+String(f.year);}
function cleanFilm(f){
 if(!f||typeof f!=='object')throw Error('Película inválida.');
 const o=Object.fromEntries(filmFields.map(k=>[k,asText(f[k])]));
 if(!o.title)throw Error('Falta el título de la película.');
 if(o.year&&!/^\d{4}$/.test(o.year))throw Error('Año inválido.');
 for(const [k,options,def] of [['category',filmCategories,'main'],['format',filmFormats,'live'],['status',filmStatuses,'pending'],['appearance',filmAppearances,'unconfirmed'],['release',filmReleases,'released']])if(!Object.hasOwn(options,o[k]))o[k]=def;
 o.id=asText(f.id)||uid();return o;
}
function mergeFilms(base,incoming){
 const m=new Map(base.map(f=>[filmKey(f),f]));
 for(const f of incoming){const k=filmKey(f);if(!m.has(k))m.set(k,f);else{const old=m.get(k),next={...old};for(const field of filmFields)if(!next[field]&&f[field])next[field]=f[field];m.set(k,next);}}
 return [...m.values()];
}
function filmEarths(f){return String(f.earth||'').split(';').map(s=>s.trim()).filter(Boolean);}
function renderFilms(){
 const owned=state.films??[],map=new Map(owned.map(f=>[filmKey(f),f]));
 const items=[...filmCatalog.map(f=>({film:map.get(filmKey(f))||f,saved:map.has(filmKey(f))})),...owned.filter(f=>!filmCatalog.some(p=>filmKey(p)===filmKey(f))).map(f=>({film:f,saved:true}))];
 const q=norm($('filmSearch').value),cat=$('filmCategory').value,wat=$('filmFilter').value,earth=$('filmEarth').value,fmt=$('filmFormat').value;
 const earths=[...new Set(items.flatMap(x=>filmEarths(x.film)))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
 $('filmEarth').innerHTML='<option value="">Todas las Tierras</option>'+earths.map(e=>'<option value="'+esc(e)+'">'+esc('Tierra-'+e)+'</option>').join('');
 $('filmEarth').value=earths.includes(earth)?earth:'';
 const list=items.filter(({film:f,saved})=>(!cat||cat===f.category)&&(!fmt||fmt===f.format)&&(!$('filmEarth').value||filmEarths(f).includes($('filmEarth').value))&&(!wat||(wat==='unregistered'?!saved:saved&&f.status===wat))&&(!q||q.split(/\s+/).every(t=>norm([f.title,f.year,f.earth,f.actor,f.notes].join(' ')).includes(t)))).sort((a,b)=>(Number(a.film.year)||9999)-(Number(b.film.year)||9999)||a.film.title.localeCompare(b.film.title,'es'));
 $('filmStats').innerHTML=[[owned.length,'Registradas'],[owned.filter(f=>f.status==='watched').length,'Vistas'],[owned.filter(f=>f.status==='wishlist').length,'Por ver']].map(([n,t])=>'<div class="stat"><strong>'+n+'</strong><span>'+t+'</span></div>').join('');
 $('filmList').innerHTML=list.length?list.map(({film:f,saved})=>'<article class="issueCard"><div><h3>'+esc(f.title)+'</h3><p>'+esc([f.year,filmFormats[f.format],f.actor].filter(Boolean).join(' · '))+'</p><p>'+esc(filmEarths(f).map(e=>'Tierra-'+e).join(' · ')||'Tierras por determinar')+'</p>'+tag(filmCategories[f.category])+tag(saved?filmStatuses[f.status]:'Sin registrar')+(f.release==='upcoming'?tag('Próximo estreno'):'')+(f.appearance==='unconfirmed'?tag('Participación sin confirmar'):'')+(f.notes?'<p>'+esc(f.notes)+'</p>':'')+'</div><div class="issueActions">'+(saved?'<button class="secondary" data-film-edit="'+esc(f.id)+'">Editar</button><button class="danger" data-film-remove="'+esc(f.id)+'">Quitar</button>':'<button class="secondary" data-film-add="'+esc(filmKey(f))+'">Registrar</button>')+'</div></article>').join(''):'<div class="empty">No hay películas con estos filtros.</div>';
}
function initFilms(){
 const form=$('filmForm');let editing=null;
 function open(f,saved=false){editing=saved?f:null;form.reset();for(const k of filmFields)form.elements[k].value=f?.[k]??({category:'main',format:'live',status:'pending',appearance:'unconfirmed',release:'released'}[k]||'');$('filmEditorTitle').textContent=saved?'Editar película':'Registrar película';$('filmStatus').textContent='';$('filmDialog').showModal();}
 $('filmAdd').onclick=()=>open();$('filmClose').onclick=$('filmCancel').onclick=()=>$('filmDialog').close();
 for(const id of ['filmSearch','filmCategory','filmFilter','filmEarth','filmFormat'])$(id).addEventListener('input',renderFilms);
 form.onsubmit=async e=>{e.preventDefault();const btn=form.querySelector('[type=submit]');btn.disabled=true;try{const f=cleanFilm({...editing,...Object.fromEntries(filmFields.map(k=>[k,form.elements[k].value]))});if((state.films??[]).some(x=>x.id!==f.id&&filmKey(x)===filmKey(f)))throw Error('Ya registraste esa película.');await save({...state,films:[...(state.films??[]).filter(x=>x.id!==f.id),f]});$('filmDialog').close();toast('Película guardada.');}catch(err){$('filmStatus').textContent=err.message;}finally{btn.disabled=false;}};
 $('filmList').onclick=async e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.dataset.filmAdd){const f=filmCatalog.find(x=>filmKey(x)===btn.dataset.filmAdd);if(f)open(f);return;}const f=(state.films??[]).find(x=>x.id===(btn.dataset.filmEdit||btn.dataset.filmRemove));if(!f)return;if(btn.dataset.filmEdit)open(f,true);else if(await window.PWADialogs.confirm('¿Quitar «'+f.title+'» de tus películas registradas?'))try{await save({...state,films:state.films.filter(x=>x.id!==f.id)});}catch(err){toast(err.message);}};
}

let editingIssue=null;
// Bulk edit may change metadata and reading state, never identity or ownership.
const bulkFields=[['writer','Guion'],['artist','Dibujo'],['inker','Tintas'],['colorist','Color'],['year','Año de publicación'],['arc','Saga'],['notes','Observaciones']];
const bulkSeriesKey=i=>seriesName(i.series)+'|'+i.seriesYear+'|'+(i.earth??'');
function planBulkEdit(records,key,raw,all,patch,overwrite=false,read={},readingAction='keep'){
 if(!['keep','read','unread'].includes(readingAction))throw Error('Estado de lectura inválido.');
 const wanted=all?null:new Set(expandNumbers(raw).map(norm));
 const series=records.filter(i=>bulkSeriesKey(i)===key);
 const matched=series.filter(i=>!wanted||wanted.has(norm(i.number).replace(/^0+(?=\d)/,'')));
 const found=new Set(matched.map(i=>norm(i.number).replace(/^0+(?=\d)/,'')));
 const missing=wanted?[...wanted].filter(n=>!found.has(n)):[];
 const values=Object.fromEntries(bulkFields.map(([f])=>[f,asText(patch[f])]).filter(([,v])=>v));
 if(values.year&&!/^\d{4}$/.test(values.year))throw Error('El año de publicación debe tener cuatro cifras.');
 let changed=0,protectedFields=0,overwritten=0,readingChanged=0;
 const nextRead={...read};
 const targets=new Set(matched.map(issueKey));
 const next=records.map(i=>{
   if(bulkSeriesKey(i)!==key||!targets.has(issueKey(i)))return i;
   let copy={...i},dirty=false;
   for(const [f,v] of Object.entries(values)){
     let old=asText(i[f]);if(old===v)continue;
     if(old&&!overwrite){protectedFields++;continue;}
     if(old)overwritten++;copy[f]=v;dirty=true;
   }
   const k=issueKey(i),changeRead=readingAction!=='keep'&&Boolean(read[k])!==(readingAction==='read');
   if(changeRead){nextRead[k]=readingAction==='read';readingChanged++;}
   if(dirty||changeRead)changed++;return dirty?copy:i;
 });
 return {next,nextRead,matched,missing,changed,readingChanged,readingAction,protectedFields,overwritten,fieldCount:Object.keys(values).length};
}
let bulkKey=null,bulkBusy=false;
function openBulkEditor(key){
 let items=grouped().filter(g=>bulkSeriesKey(g.issue)===key).sort(compareIssueSeries);
 if(!items.length)return;
 bulkKey=key;const f=$('bulkForm');f.reset();$('bulkTitle').textContent=seriesDisplay(items[0].issue.series,items[0].issue.seriesYear);
 $('bulkScope').textContent=(items[0].issue.earth?'Tierra-'+items[0].issue.earth:'Tierra sin registrar')+' · '+items.length+' números registrados. Se consideran todos los números de esta serie, aunque haya filtros activos.';
 $('bulkAvailable').textContent=items.map(g=>'#'+g.issue.number).join(', ');
 $('bulkFields').innerHTML=bulkFields.map(([name,label])=>'<label>'+esc(label)+(name==='notes'?'<textarea name="'+name+'" rows="2"></textarea>':'<input name="'+name+'" '+(name==='year'?'inputmode="numeric" maxlength="4"':'')+'>')+'</label>').join('');
 initCreatorInputs($('bulkFields'));$('bulkStatus').textContent='';updateBulkPreview();$('bulkEditor').showModal();
}
function getBulkPlan(){let f=$('bulkForm').elements;return planBulkEdit(state.manualIssues??[],bulkKey,f.numbers.value,f.allNumbers.checked,Object.fromEntries(bulkFields.map(([name])=>[name,f[name].value])),f.overwrite.checked,state.read??{},f.readingAction.value);}
function updateBulkPreview(){
 const f=$('bulkForm').elements;f.numbers.disabled=f.allNumbers.checked;$('bulkSave').disabled=true;
 try{let p=getBulkPlan();$('bulkPreview').textContent=p.matched.length+' historietas seleccionadas · '+p.changed+' con cambios'+(p.readingAction!=='keep'?' · '+p.readingChanged+' pasarán a '+(p.readingAction==='read'?'leídas':'pendientes'):'')+(p.protectedFields?' · '+p.protectedFields+' campos existentes protegidos':'')+(p.overwritten?' · '+p.overwritten+' campos se reemplazarán':'')+(p.missing.length?' · No registrados (se omiten): '+p.missing.map(n=>'#'+n).join(', '):'')+(!p.fieldCount&&p.readingAction==='keep'?' · Completá un campo o elegí un estado de lectura.':'');$('bulkSave').disabled=bulkBusy||!p.changed;return p;}catch(e){$('bulkPreview').textContent=e.message;return null;}
}
function initBulkEditor(){
 const f=$('bulkForm');f.addEventListener('input',()=>{if(!bulkBusy){$('bulkStatus').textContent='';updateBulkPreview();}});
 f.addEventListener('change',()=>{if(!bulkBusy)updateBulkPreview();});
 const close=()=>{if(!bulkBusy)$('bulkEditor').close();};
 $('bulkClose').onclick=$('bulkCancel').onclick=close;$('bulkEditor').addEventListener('cancel',e=>{if(bulkBusy)e.preventDefault();});
 f.onsubmit=async e=>{e.preventDefault();if(bulkBusy)return;let p=updateBulkPreview();if(!p||!p.changed)return;
 if(p.overwritten&&!await window.PWADialogs.confirm('¿Reemplazar '+p.overwritten+' campos existentes en la selección?'))return;
 if(p.readingChanged&&!await window.PWADialogs.confirm('¿Marcar '+p.readingChanged+' historietas como '+(p.readingAction==='read'?'leídas':'pendientes')+'?'))return;
 bulkBusy=true;$('bulkSave').disabled=true;
 try{await save({...state,manualIssues:p.next,read:p.nextRead});$('bulkEditor').close();toast(p.changed+' historietas actualizadas.');}
 catch(err){$('bulkStatus').textContent=err.message;}
 finally{bulkBusy=false;updateBulkPreview();}
 };
}
let detailKey=null,detailBusy=false,detailSequence=[];
// Capture the visible map order when opening a card; keep it stable while marking reading status.
function detailNeighbors(sequence,key){const n=sequence.indexOf(key);return {previous:n>0?sequence[n-1]:null,next:n>=0&&n+1<sequence.length?sequence[n+1]:null,position:n+1,total:sequence.length};}
function syncDetailNav(){const n=detailNeighbors(detailSequence,detailKey);$('issueDetailPrev').disabled=detailBusy||!n.previous;$('issueDetailNext').disabled=detailBusy||!n.next;$('issueDetailPosition').textContent=n.position?n.position+' de '+n.total:'';}
function stepDetail(direction){if(detailBusy)return;const n=detailNeighbors(detailSequence,detailKey),key=direction<0?n.previous:n.next;if(key)openIssueDetails(key);}
function issueDetailMarkup(g){let personal=g.issue;const doc=window.AracnotecaNarrative?.entry(personal);let i=window.AracnotecaNarrative?.issueView(personal)||personal;let rows=[['Tierra',i.earth?'Tierra-'+i.earth:''],['Legacy',legacyLabel(i)],['Tipo',issueCategory(i)==='guest'?'Aparición':'Serie arácnida'],['Título original',i.title],['Título en este ejemplar',i.translatedTitle],['Año de publicación',i.year],['Salida a la venta en EE. UU.',saleDateLabel(saleDate(i))],['Fuente de la fecha',saleInfo(i)?.source||''],['Saga',i.arc],['Guion',i.writer],['Dibujo',i.artist],['Tintas',i.inker],['Color',i.colorist],['Observaciones bibliográficas',doc?.bibliographicNotes],['Fuentes bibliográficas',(doc?.sources||[]).map(x=>typeof x==='string'?x:x?.url||'').filter(Boolean).join('\n')],['Observaciones personales / registro previo',personal.notes],['Observaciones narrativas',state.read?.[g.key]===true?(doc?.narrativeNotes||personal.narrativeNotes):'Disponibles después de marcar la historieta como leída.'],['Observaciones narrativas personales / registro previo',state.read?.[g.key]===true&&doc?.narrativeNotes&&personal.narrativeNotes!==doc.narrativeNotes?personal.narrativeNotes:'']];const linked=charactersForIssue(g.key);
 const characters=state.read?.[g.key]===true?
 '<section class="issueCharacterSection"><h3>Personajes de esta historieta</h3>'+
 (linked.length?'<div class="issueCharacterLinks">'+linked.map(c=>'<button type="button" class="secondary issueCharacterLink" data-issue-character="'+esc(c.id)+'"><span class="issueCharacterName">'+esc(c.name)+'</span><small>'+esc(c.kind||'Personaje')+'</small></button>').join('')+'</div>':'<p class="muted">Todavía no hay personajes vinculados en la enciclopedia para esta historieta. No se deducen apariciones automáticamente.</p>')+
 '</section>':'<section class="issueCharacterSection"><h3>Personajes de esta historieta</h3><p class="muted">Disponibles después de marcar esta historieta como leída, para evitar adelantos.</p></section>';
 return '<dl class="issueDetailRows">'+rows.map(([label,value])=>'<div'+(label.startsWith('Observaciones')?' class="wideNote"':'')+'><dt>'+esc(label)+'</dt><dd>'+(label==='Guion'?creatorCreditLinks(value,'writer'):label==='Dibujo'?creatorCreditLinks(value,'artist'):esc(value||'Sin registrar'))+'</dd></div>').join('')+creatorCoverLinks(i)+'</dl>'+characters;}
function openIssueDetails(key){let g=grouped().find(x=>x.key===key);if(!g)return;if(!$('issueDetails').open){detailSequence=[...new Set([...$('seriesMap').querySelectorAll('[data-issue]')].map(b=>b.dataset.issue))];if(!detailSequence.includes(key))detailSequence=[key];}detailKey=key;$('issueDetailTitle').textContent=issueLabel(g.issue);$('issueDetailBody').innerHTML=issueDetailMarkup(g);$('issueDetailRead').textContent=state.read[key]?'Marcar pendiente':'Marcar leída';$('issueDetailStatus').textContent=state.read[key]?'✓ Leída':'Pendiente de lectura';$('issueDetailMessage').textContent='';syncDetailNav();if(!$('issueDetails').open)$('issueDetails').showModal();}
function initIssueDetails(){$('issueDetailBody').addEventListener('click',e=>{const b=e.target.closest('[data-issue-character]');if(b)openReadOnlyCharacter(b.dataset.issueCharacter,true);});$('issueDetailPrev').onclick=()=>stepDetail(-1);$('issueDetailNext').onclick=()=>stepDetail(1);$('issueDetails').addEventListener('close',()=>{detailSequence=[];});$('seriesMap').onclick=e=>{let edit=e.target.closest('[data-edit-series]');if(edit){openBulkEditor(edit.dataset.editSeries);return;}let b=e.target.closest('[data-issue]');if(b)openIssueDetails(b.dataset.issue);};$('issueDetailClose').onclick=$('issueDetailDone').onclick=()=>{if(!detailBusy)$('issueDetails').close();};$('issueDetails').addEventListener('cancel',e=>{if(detailBusy)e.preventDefault();});$('issueDetailEdit').onclick=()=>{if(detailBusy)return;let g=grouped().find(x=>x.key===detailKey);if(g){$('issueDetails').close();openIssueEditor(g);}};async function change(remove){if(detailBusy||!detailKey)return;let key=detailKey;if(!grouped().some(g=>g.key===key))return;if(remove&&!await window.PWADialogs.confirm('¿Quitar esta historieta de tu colección?'))return;detailBusy=true;syncDetailNav();for(let id of ['issueDetailRead','issueDetailEdit','issueDetailRemove'])$(id).disabled=true;try{let read={...state.read};if(remove){delete read[key];await save({...state,manualIssues:(state.manualIssues??[]).filter(i=>issueKey(i)!==key),read});$('issueDetails').close();toast('Historieta eliminada.');}else{read[key]=!read[key];await save({...state,read});openIssueDetails(key);}}catch(e){$('issueDetailMessage').textContent=e.message;}finally{detailBusy=false;for(let id of ['issueDetailRead','issueDetailEdit','issueDetailRemove'])$(id).disabled=false;syncDetailNav();}}$('issueDetailRead').onclick=()=>change(false);$('issueDetailRemove').onclick=()=>change(true);}
function openIssueEditor(g){editingIssue=g.key;$('issueEditFields').innerHTML=issueFields.map(([f,l])=>['notes','narrativeNotes'].includes(f)?'<label class="wide">'+esc(l)+'<textarea name="'+f+'" rows="4">'+esc(f==='narrativeNotes'&&state.read?.[g.key]!==true?'':g.issue[f]??'')+'</textarea></label>':f==='category'?'<label>'+esc(l)+'<select name="category"><option value="">Automático según la serie</option><option value="main" '+(g.issue.category==='main'?'selected':'')+'>Serie arácnida</option><option value="guest" '+(g.issue.category==='guest'?'selected':'')+'>Aparición en otra serie o evento</option></select></label>':'<label>'+esc(l)+'<input name="'+f+'" value="'+esc(f==='onSaleDate'?saleDate(g.issue):f==='onSaleSource'?(saleInfo(g.issue)?.source||''):(g.issue[f]??''))+'" '+(['series','seriesYear','number'].includes(f)?'required':'')+' '+(f==='earth'?'list="knownEarths"':f==='series'?'list="knownSeries"':'')+'></label>').join('');initCreatorInputs($('issueEditFields'));$('issueEditStatus').textContent='';$('issueEditor').showModal();}
function initIssueEditor(){let form=$('issueEditForm');$('issueEditClose').onclick=$('issueEditCancel').onclick=()=>$('issueEditor').close();form.onsubmit=async e=>{e.preventDefault();let btn=form.querySelector('[type=submit]');btn.disabled=true;try{let values=Object.fromEntries(issueFields.map(([f])=>[f,form.elements[f].value]));if(state.read?.[editingIssue]!==true&&!values.narrativeNotes)values.narrativeNotes=grouped().find(g=>g.key===editingIssue)?.issue.narrativeNotes||'';let i=cleanIssue(values),k=issueKey(i);if(k!==editingIssue&&grouped().some(g=>g.key===k))throw Error('Esa historieta ya está registrada.');let read={...state.read};if(k!==editingIssue){if(read[editingIssue]===true)read[k]=true;delete read[editingIssue];}await save({...state,manualIssues:mergeManual((state.manualIssues??[]).filter(x=>issueKey(x)!==editingIssue),[i]),read});$('issueEditor').close();if(!issueViewMatches(i))selectIssueView(issueCategory(i));toast('Historieta actualizada.');}catch(err){$('issueEditStatus').textContent=err.message;}finally{btn.disabled=false;}};}
function decodeImport(data){if(!data||typeof data!=='object')throw Error('Respaldo inválido.');if(data.schemaVersion!==undefined&&data.schemaVersion!==1)throw Error('Versión de esquema incompatible.');if(window.AracnotecaDocuments.isDocument(data))throw Error('Usá Actualizar información documental para este archivo.');let source=Array.isArray(data)?(data.every(x=>x&&x.series)?{manualIssues:data}:{books:data}):data.series?{manualIssues:[data]}:data.title&&!data.books&&!data.films&&!data.seriesSeen?{books:[data]}:data;if(!['books','manualIssues','wishlist','games','films','issues','characters'].some(k=>Array.isArray(source[k]))&&!(source.seriesSeen&&typeof source.seriesSeen==='object'&&!Array.isArray(source.seriesSeen)))throw Error('No se encontraron datos de la biblioteca.');let books=(source.books??[]).map(cleanBook),manual=(source.manualIssues??source.issues??[]).map(cleanIssue),wishlist=(source.wishlist??[]).map(cleanWishlist),games=(source.games??[]).map(cleanGame),films=(source.films??[]).map(cleanFilm),characters=(source.characters??[]).map(cleanCharacter),read={};if(source.read&&typeof source.read==='object')for(const [k,v] of Object.entries(source.read))if(v===true||v===false)read[k]=v;return migrateCatalog({...source,books,manualIssues:manual,wishlist,games,films:mergeFilms([],films),characters,read,seriesSeen:cleanSeriesSeen(source.seriesSeen)});}
function mergeArchive(base,incoming){let books=[...base];for(const b of incoming)if(!books.some(a=>a.id===b.id||bookKey(a)===bookKey(b)))books.push(b);return books;}

// Safe narrative-only imports never create issues or alter reading marks or other media.
function appendNarrative(oldText,newText){
 const old=String(oldText??''),incoming=String(newText??'').trim();
 if(!incoming)return old;
 const existing=new Set(old.split(/\n\s*\n/).map(x=>norm(x)).filter(Boolean));
 const added=[];
 for(const part of incoming.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)){
  const k=norm(part);if(!existing.has(k)){existing.add(k);added.push(part);}
 }
 return added.length?[old,...added].filter(x=>x.trim()).join('\n\n'):old;
}
function planNarrativePatch(records,read,entries){
 if(!Array.isArray(entries)||!entries.length)throw Error('El archivo no contiene observaciones narrativas.');
 const patches=new Map();
 for(const raw of entries){
  const i=cleanIssue(raw);
  if(!i.narrativeNotes.trim())throw Error('Observación narrativa vacía.');
  const k=issueKey(i),existing=patches.get(k);
  if(existing&&existing.earth!==i.earth)throw Error('Tierras contradictorias para '+i.series+' #'+i.number);
  patches.set(k,{...i,narrativeNotes:appendNarrative(existing?.narrativeNotes,i.narrativeNotes)});
 }
 let updated=0,skippedUnread=0,skippedMissing=0,unchanged=0;
 const next=records.map(i=>{
  const k=issueKey(i),p=patches.get(k);if(!p)return i;
  patches.delete(k);
  if(p.earth&&p.earth!==i.earth){skippedMissing++;return i;}
  if(read[k]!==true){skippedUnread++;return i;}
  const narrativeNotes=appendNarrative(i.narrativeNotes,p.narrativeNotes);
  if(narrativeNotes===String(i.narrativeNotes??'')){unchanged++;return i;}
  updated++;return {...i,narrativeNotes};
 });
 return {next,updated,unchanged,skippedUnread,skippedMissing:skippedMissing+patches.size};
}


let selectedDocumentary=null,documentaryBusy=false;
async function importDocumentary(){
 if(documentaryBusy)return;
 const status=$('importStatus'),btn=$('documentaryImport');documentaryBusy=true;btn.disabled=true;
 try{
  if(!db||profileSwitching)throw Error('La biblioteca todavía no está disponible.');
  const raw=selectedDocumentary||JSON.parse($('importText').value.trim());
  const D=window.AracnotecaDocuments,base=window.ARACNOTECA_DOCUMENTARY,legacy=window.ARACNOTECA_CHARACTERS||[];
  const uid=activeUid;
  let p=D.plan(state.documentary,raw,base,legacy);
  if(!p.changed){status.textContent='Toda la información documental de este archivo ya está incorporada.';return;}
  if(!await window.PWADialogs.confirm('Actualizar información documental de '+p.issues+' historietas y '+p.characters+' personajes. No se modificarán tus compras, lecturas ni notas personales. ¿Continuar?'))return;
  if(uid!==activeUid||profileSwitching)throw Error('La cuenta cambió. Volvé a seleccionar el archivo.');
  p=D.plan(state.documentary,raw,base,legacy);
  if(new TextEncoder().encode(JSON.stringify(syncData({...state,documentary:p.map}))).length>850000)throw Error('La actualización supera el límite actual de almacenamiento sincronizado. No se modificó la biblioteca.');
  await save({...state,documentary:p.map});
  status.textContent='Información documental incorporada: '+p.issues+' historietas · '+p.characters+' personajes · '+p.changed+' registros nuevos o ampliados. Tu progreso se conservó.';
 }catch(e){status.textContent='No se pudo actualizar la documentación: '+(e instanceof SyntaxError?'JSON inválido.':e.message);}
 finally{documentaryBusy=false;btn.disabled=false;}
}

async function importData(replace){let status=$('importStatus');try{if(selectedDocumentary)throw Error('Usá Actualizar información documental para este archivo.');let raw=$('importText').value.trim();if(!raw)throw Error('Pegá un JSON o elegí un archivo.');let data=JSON.parse(raw);if(data&&Object.hasOwn(data,'narrativePatch')){if(data.schemaVersion!==1)throw Error('Versión de esquema incompatible.');if(replace)throw Error('Las observaciones narrativas se importan exclusivamente con Combinar.');const p=planNarrativePatch(state.manualIssues??[],state.read??{},data.narrativePatch);if(p.updated){if(!await window.PWADialogs.confirm('¿Añadir observaciones narrativas a '+p.updated+' historietas leídas? No se modificarán otros datos.'))return;await save({...state,manualIssues:p.next});}status.textContent='Observaciones añadidas: '+p.updated+' · Ya presentes: '+p.unchanged+' · Pendientes omitidas: '+p.skippedUnread+' · No registradas o Tierra distinta: '+p.skippedMissing+'.';return;}let incoming=decodeImport(data);if(replace&&!await window.PWADialogs.confirm('¿Reemplazar todas tus historietas, videojuegos, películas y progreso de series? Exportá un respaldo antes de continuar.'))return;let before=replace?0:grouped().length;let manualIssues=mergeManual(replace?[]:state.manualIssues??[],incoming.manualIssues);await save({...state,catalogMode:'issues',books:mergeArchive(replace?[]:state.books??[],incoming.books),manualIssues,wishlist:mergeWishlist(replace?[]:state.wishlist??[],incoming.wishlist).filter(w=>!manualIssues.some(i=>issueKey(i)===wishlistKey(w))),games:mergeGames(replace?[]:state.games??[],incoming.games),films:mergeFilms(replace?[]:state.films??[],incoming.films),characters:mergeCharacterLists(replace?[]:state.characters??[],incoming.characters),read:replace?incoming.read:{...state.read,...incoming.read},seriesSeen:replace?incoming.seriesSeen:{...state.seriesSeen,...incoming.seriesSeen},documentary:window.AracnotecaDocuments.mergeMaps(state.documentary,incoming.documentary)});status.textContent='Importación completa: '+(manualIssues.length-before)+' historietas nuevas · '+state.games.length+' videojuegos · '+state.films.length+' películas registradas.';}catch(e){status.textContent='Error: '+e.message;}}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copiado.');}catch{let input=document.createElement('textarea');input.value=t;document.body.append(input);input.select();let ok=document.execCommand('copy');input.remove();toast(ok?'Copiado.':'No se pudo copiar.');}}
function convert(){let t=$('legacyType').value,r=legacyRanges(t)[Number($('legacySeries').value)],raw=$('legacyNumber').value,n=Number(raw),ok=raw!==''&&Number.isInteger(n)&&n>=r[1]&&n<=r[2];$('legacyResult').textContent=ok?legacyNames[t]+' · LGY #'+(n+r[3]):`Ingresá un número entre ${r[1]} y ${r[2]}.`;$('copyLegacy').disabled=!ok;$('copyLegacy').onclick=()=>copy(`${rangeDisplay(r)} #${n} · ${legacyNames[t]} · LGY #${n+r[3]}`);}
function reverse(){let t=$('legacyType').value,raw=$('reverse').value,i=fromLegacy(raw,t),g=i?grouped().find(g=>g.key===issueKey(i)):null;let date=i?referenceCoverDate(i):null;let volume=i?amazingVolume(i.series,i.seriesYear):null;$('reverseResult').textContent=!raw.trim()?'':i?issueLabel(i):'Fuera del rango documentado (1–'+legacyLimit(t)+').';$('reverseInfo').textContent=i?[volume?'Volumen '+volume+' · Serie iniciada en '+i.seriesYear:'Serie iniciada en '+i.seriesYear,date?'Fecha de portada: '+coverDateLabel(date):g?.issue.year?'Año de publicación registrado: '+g.issue.year:'Fecha de publicación no disponible',legacyNames[t]+' · LGY #'+i.legacy+' · Tierra-'+i.earth,(g?'Ya está en tu colección':'Todavía no registrada')+(g?.issue.title?' · '+g.issue.title:'')].join('\n'):'';$('reverseAdd').disabled=!i||!!g;$('reverseFind').disabled=!g;return i;}
function initSearch(){$('issueViews').onclick=e=>{let b=e.target.closest('[data-view]');if(b)selectIssueView(b.dataset.view);};for(const [id,run] of [['issueSearch',renderIssues]]){$(id+'Go').onclick=()=>{run();};$(id+'Clear').onclick=()=>{$(id).value='';run();$(id).focus();};$(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});}
$('toggleIssues').onclick=()=>{let groups=[...document.querySelectorAll('#seriesMap details')];let open=!groups.every(d=>d.open);groups.forEach(d=>d.open=open);syncIssueToggle();};$('seriesMap').addEventListener('toggle',syncIssueToggle,true);
$('reverseGo').onclick=reverse;$('reverse').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();reverse();}});$('reverseAdd').onclick=async()=>{let i=reverse();if(!i||grouped().some(g=>g.key===issueKey(i)))return;let btn=$('reverseAdd');btn.disabled=true;try{await save({...state,manualIssues:mergeManual(state.manualIssues??[],[cleanIssue(i)])});toast('Historieta registrada.');}catch(e){toast(e.message);}finally{reverse();}};
$('reverseFind').onclick=()=>{let i=reverse();if(!i)return;document.querySelector('nav button[data-page="issues"]').click();$('issueEarth').value='';$('issueFilter').value='';selectIssueView('all');$('issueLegacyFilter').value=$('legacyType').value;$('issueSearch').value='LGY '+$('legacyType').value+' #'+i.legacy;renderIssues();};
}
// Cuatro accesos visibles: Historietas, Personajes y dos menús de destinos.
// La navegación usa los mismos id de sección para conservar todos los módulos.

function creatorRows(){return window.AracnotecaCreators.build({owned:grouped(),wishlist:state.wishlist||[],documents:window.AracnotecaNarrative.database().issues,read:state.read,view:i=>window.AracnotecaNarrative.issueView(i),date:saleDate});}
function creatorWorkStatus(w){if(w.status==='owned'&&/portada variante/i.test(w.detail))return 'Número en mi colección · variante no comprobada';return w.status==='owned'?(w.read?'En mi colección · Leída':'En mi colección · Pendiente de lectura'):w.status==='wishlist'?'Pendiente de compra':'No adquirida';}
function creatorRoleName(r){return r==='writer'?'Guion':'Dibujo';}
function creatorWorkMarkup(w){const label=esc(issueLabel(w.issue))+' · '+esc(w.issue.year||'Año sin verificar'),detail=esc(w.detail+(w.indexed?' · pendiente de contraste individual':'')),status=creatorWorkStatus(w);
 const contents='<span class="creatorWorkTitle">'+label+'</span><small>'+detail+' · '+esc(status)+'</small>';
 return w.status==='owned'?'<button type="button" class="secondary creatorWork creatorOwned" data-creator-issue="'+esc(w.key)+'">'+contents+'</button>':'<div class="creatorWork '+(w.status==='wishlist'?'creatorWish':'creatorMissing')+'">'+contents+'</div>';
}

function creatorCreditLinks(raw,role){
 const C=window.AracnotecaCreators,names=C.names(raw);
 return names.length?'<div class="creatorCreditLinks">'+names.map(name=>'<button type="button" class="secondary" data-creator-preview="'+esc(name)+'" data-creator-role="'+role+'">'+esc(name)+'</button>').join('')+'</div>':esc(raw||'Sin registrar');
}
function creatorCoverLinks(i){
 const N=window.AracnotecaNarrative,k=N.key(N.ref(i));
 const covers=creatorRows().filter(c=>c.works.some(w=>w.role==='artist'&&N.key(N.ref(w.issue))===k&&/portada/i.test(w.detail)));
 return covers.length?'<div><dt>Portada documentada</dt><dd>'+creatorCreditLinks(covers.map(c=>c.name).join('; '),'artist')+'</dd></div>':'';
}
function openCreatorPreview(name,role){
 const C=window.AracnotecaCreators,c=creatorRows().find(p=>C.identity(p.name)===C.identity(name))||{name,roles:[role],works:[],milestones:[],sources:[],bio:''};
 const works=c.works.filter(w=>w.role===role),owned=works.filter(w=>w.status==='owned'),first=owned[0];
 const milestones=(c.milestones||[]).map(m=>'<div class="creatorMilestone"><strong>'+esc(m.ref[0]+' #'+m.ref[2])+'</strong><p>'+esc(m.label)+'</p></div>').join('');
 const sources=[...new Set([...(c.sources||[]),...works.map(w=>w.source).filter(Boolean)])].filter(u=>/^https?:\/\//i.test(u)).map((u,i)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Fuente '+(i+1)+'</a>').join(' · ');
 $('creatorPreviewTitle').textContent=c.name;
 $('creatorPreviewContent').innerHTML='<p class="muted">'+esc(c.years||'')+'</p><p>'+esc(c.bio||'Reseña biográfica todavía pendiente de investigación.')+'</p>'+(first?'<p><strong>'+(role==='artist'?'Primera obra gráfica documentada de mi colección':'Primer guion documentado de mi colección')+(owned.every(w=>w.date)?' (por fecha)':' (orden orientativo)')+':</strong> '+esc(issueLabel(first.issue))+' · '+esc(first.detail)+'</p>':'')+(milestones?'<h3>Hitos editoriales</h3>'+milestones:'')+'<h3>Bibliografía arácnida · '+works.length+' números</h3><p class="muted">'+owned.length+' números en mi colección. Cobertura parcial.</p>'+(works.length?'<div class="creatorWorks">'+works.map(w=>'<div class="creatorWork '+(w.status==='owned'?'creatorOwned':w.status==='wishlist'?'creatorWish':'creatorMissing')+'"><span class="creatorWorkTitle">'+esc(issueLabel(w.issue))+'</span><small>'+esc(w.detail+(w.indexed?' · pendiente de contraste individual':''))+' · '+esc(creatorWorkStatus(w))+'</small></div>').join('')+'</div>':'<p class="muted">Sin obras individuales documentadas.</p>')+(sources?'<p class="creatorSources muted">'+sources+'</p>':'');
 const dlg=$('creatorPreview');if(!dlg.open)dlg.showModal();
}
function initCreatorInputs(root){
 if(!root)return;const C=window.AracnotecaCreators;
 for(const input of root.querySelectorAll('input[name="writer"],input[name="artist"]')){
  if(input.dataset.creatorEnhanced)continue;input.dataset.creatorEnhanced='true';
  const role=input.name,controls=document.createElement('div');controls.className='creatorInputControls';
  const select=document.createElement('select');select.setAttribute('aria-label',role==='writer'?'Agregar guionista conocido':'Agregar dibujante conocido');
  const preview=document.createElement('div');preview.className='creatorCreditLinks';
  function refresh(){
   const rows=creatorRows(),options=C.suggest(rows,role,input.value);
   select.innerHTML='<option value="">'+(role==='writer'?'Elegir guionista…':'Elegir dibujante…')+'</option>'+options.map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('');
   preview.innerHTML=C.names(input.value).filter(name=>rows.some(p=>C.identity(p.name)===C.identity(name))).map(name=>'<button type="button" class="secondary" data-creator-preview="'+esc(name)+'" data-creator-role="'+role+'">Ver ficha: '+esc(name)+'</button>').join('');
  }
  select.addEventListener('change',()=>{if(!select.value)return;input.value=C.appendCredit(input.value,select.value);input.dispatchEvent(new Event('input',{bubbles:true}));});
  input.addEventListener('input',refresh);controls.append(select,preview);input.after(controls);refresh();
 }
}

function creatorBibliographyMarkup(works){
 const series=new Map();for(const w of works){const k=w.issue.series+' ('+w.issue.seriesYear+')';if(!series.has(k))series.set(k,[]);series.get(k).push(w);}
 return [...series].map(([label,ws])=>'<details><summary>'+esc(label)+' · '+ws.length+' números · '+ws.filter(w=>w.status==='owned').length+' en mi colección</summary><div class="creatorWorks">'+ws.map(creatorWorkMarkup).join('')+'</div></details>').join('');
}
function renderCreators(){
 const all=creatorRows();
 for(const [id,role] of [['writers','writer'],['artists','artist']]){
  const el=$(id+'List');if(!el)continue;const opened=new Set([...el.querySelectorAll('.creatorCard[open]')].map(x=>x.dataset.creator));const query=norm($(id+'Search').value),only=$(id+'Filter').value==='owned',order=$(id+'Order').value;
  const rows=all.filter(c=>c.roles.includes(role)).map(c=>({...c,works:c.works.filter(w=>w.role===role)}));
  const count=c=>c.works.filter(w=>w.status==='owned').length;
  const filtered=rows.filter(c=>(!only||count(c)>0)&&(!query||norm([c.name,c.bio,...c.works.map(w=>issueLabel(w.issue))].join(' ')).includes(query))).sort((a,b)=>(order==='owned'?count(b)-count(a):order==='total'?b.works.length-a.works.length:0)||a.name.localeCompare(b.name,'es'));
  $(id+'Count').textContent=rows.length+' creadores en el índice · '+filtered.length+' resultados';
  el.innerHTML=filtered.map(c=>{
   const identity=norm(c.name),owned=c.works.filter(w=>w.status==='owned'),first=owned[0],allDates=owned.every(w=>w.date);
   const milestones=(c.milestones||[]).map(m=>{const [series,seriesYear,number,earth]=m.ref;const w=c.works.find(w=>window.AracnotecaNarrative.key(window.AracnotecaNarrative.ref(w.issue))===window.AracnotecaNarrative.key(m.ref));return '<div class="creatorMilestone"><strong>'+esc(series+' #'+number)+'</strong><p>'+esc(m.label)+'</p>'+(w?.status==='owned'?'<button type="button" class="secondary" data-creator-issue="'+esc(w.key)+'">Ver mi historieta</button>':'')+'</div>';}).join('');
   const sourceSet=new Set(c.sources||[]);for(const w of c.works)if(w.source)sourceSet.add(w.source);
   const sources=[...sourceSet].filter(url=>/^https?:\/\//i.test(url)).map((url,i)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Fuente '+(i+1)+'</a>').join(' · ');
   const intro=c.bio||'Créditos de '+creatorRoleName(role).toLowerCase()+' registrados en el catálogo. Reseña biográfica todavía pendiente de investigación.';
   return '<details class="panel creatorCard" data-creator="'+esc(identity)+'" '+(opened.has(identity)?'open':'')+'><summary><span>'+esc(c.name)+'</span><small>'+c.works.length+' números indexados · '+owned.length+' en mi colección</small></summary><p class="muted">'+esc(c.years||'')+'</p><p>'+esc(intro)+'</p>'+(first?'<p class="creatorFirst"><strong>'+(role==='artist'?'Primera obra gráfica documentada de mi colección':'Primer guion documentado de mi colección')+(allDates?' (por fecha)':' (orden orientativo)')+':</strong> <button type="button" class="secondary" data-creator-issue="'+esc(first.key)+'">'+esc(issueLabel(first.issue))+'</button> · '+esc(first.detail)+'</p>':'')+(milestones?'<h3>Hitos editoriales</h3>'+milestones:'')+'<h3>Bibliografía arácnida</h3><p class="muted">Índice parcial; los créditos por serie requieren contraste individual.</p>'+(c.works.length?creatorBibliographyMarkup(c.works):'<p class="muted">Todavía no hay créditos individuales documentados para esta sección.</p>')+(sources?'<p class="creatorSources muted">'+sources+'</p>':'')+'</details>';
  }).join('')||'<p class="panel muted">No se encontraron creadores.</p>';
 }
}
function initCreators(){
 $('creatorPreviewClose').onclick=$('creatorPreviewDone').onclick=()=>$('creatorPreview').close();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-creator-preview]');if(b)openCreatorPreview(b.dataset.creatorPreview,b.dataset.creatorRole);});
 for(const id of ['writers','artists']){
  $(id+'Search').oninput=renderCreators;$(id+'Filter').onchange=renderCreators;$(id+'Order').onchange=renderCreators;
  $(id+'List').addEventListener('click',e=>{const b=e.target.closest('[data-creator-issue]');if(b&&grouped().some(g=>g.key===b.dataset.creatorIssue))openIssueDetails(b.dataset.creatorIssue);});
 }
}

function initMainNavigation(){
 const nav=document.querySelector('nav.mainNav');
 if(!nav)return;
 const dropdowns=[...nav.querySelectorAll('.navDropdown')];
 const closeMenus=()=>{
  for(const dropdown of dropdowns){
   dropdown.querySelector('.navDropdownMenu').hidden=true;
   dropdown.querySelector('.navDropdownToggle').setAttribute('aria-expanded','false');
  }
 };
 const activate=page=>{
  const target=document.getElementById(page);
  if(!target||!target.classList.contains('page'))return;
  for(const section of document.querySelectorAll('.page'))section.hidden=section!==target;
  for(const button of nav.querySelectorAll('[data-page]')){
   const isActive=button.dataset.page===page;
   button.classList.toggle('active',isActive);
   if(isActive)button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
  for(const dropdown of dropdowns){
   const inside=!!dropdown.querySelector('[data-page="'+page+'"]');
   dropdown.querySelector('.navDropdownToggle').classList.toggle('active',inside);
  }
  closeMenus();
 };
 nav.addEventListener('click',event=>{
  const pageButton=event.target.closest('[data-page]');
  if(pageButton&&nav.contains(pageButton)){activate(pageButton.dataset.page);return;}
  const toggle=event.target.closest('.navDropdownToggle');
  if(toggle&&nav.contains(toggle)){
   const wasOpen=toggle.getAttribute('aria-expanded')==='true';
   closeMenus();
   if(!wasOpen){
    toggle.setAttribute('aria-expanded','true');
    toggle.parentElement.querySelector('.navDropdownMenu').hidden=false;
   }
  }
 });
 document.addEventListener('pointerdown',event=>{if(!nav.contains(event.target))closeMenus();});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   const opened=dropdowns.find(d=>d.querySelector('.navDropdownToggle').getAttribute('aria-expanded')==='true');
   if(opened){event.preventDefault();closeMenus();opened.querySelector('.navDropdownToggle').focus();}
  }
 });
 activate('issues');
}

async function init(){initPaste();initQuick();initSearch();initWishlist();initGames();initFilms();initAnimatedSeries();initCharacters();initCreators();initIssueEditor();initMainNavigation();initIssueDetails();initBulkEditor();for(const id of ['issueSearch','issueFilter','issueEarth','issueOrder','issueLegacyFilter'])$(id).addEventListener('input',renderIssues);function setLegacyType(){let t=$('legacyType').value,rs=legacyRanges(t);$('legacySeries').innerHTML=rs.map((r,i)=>`<option value="${i}">${esc(rangeDisplay(r))} (#${r[1]}–${r[2]})</option>`).join('');$('legacySeries').value='0';$('legacyNumber').value=rs[0][1];$('legacyTable').innerHTML='<table><thead><tr><th>Serie</th><th>Original</th><th>Legacy</th></tr></thead><tbody>'+rs.map(r=>`<tr><td>${esc(rangeDisplay(r))}</td><td>${r[1]}–${r[2]}</td><td>${r[1]+r[3]}–${r[2]+r[3]}</td></tr>`).join('')+'</tbody></table>';convert();reverse();}$('legacyType').onchange=setLegacyType;$('legacySeries').onchange=()=>{$('legacyNumber').value=legacyRanges($('legacyType').value)[Number($('legacySeries').value)][1];convert();};$('legacyNumber').oninput=convert;$('reverse').oninput=reverse;setLegacyType();$('template').textContent=JSON.stringify(template,null,2);$('copyTemplate').onclick=()=>copy(JSON.stringify(template,null,2));$('export').onclick=()=>{if(localIntegrityWarning){toast('No exportamos una biblioteca que parece incompleta. Conectate y recuperá el perfil o restaurá un respaldo antes.');return;}let blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`aracnoteca-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};$('importText').addEventListener('input',()=>{selectedDocumentary=null;});$('importFile').onchange=async()=>{selectedDocumentary=null;let f=$('importFile').files[0];if(f)try{let raw=await f.text(),parsed=JSON.parse(raw);if(window.AracnotecaDocuments.isDocument(parsed)){selectedDocumentary=parsed;$('importText').value='';$('importStatus').textContent='Archivo documental seleccionado. Su contenido permanece oculto. Pulsá Actualizar información documental.';}else{$('importText').value=raw;$('importStatus').textContent='Archivo de respaldo seleccionado.';}}catch(e){$('importText').value='';$('importStatus').textContent='No se pudo leer el archivo JSON.';}};$('documentaryImport').onclick=importDocumentary;$('merge').onclick=()=>importData(false);$('replace').onclick=()=>importData(true);$('persist').onclick=async()=>{try{persistentStorage=await requestPersistentStorage();$('storageStatus').textContent=persistentStorage===true?'Almacenamiento persistente concedido. Conservá respaldos igualmente.':'El navegador no concedió o no pudo confirmar la persistencia. Conservá respaldos externos.';cloudUI();}catch(e){$('storageStatus').textContent=e.message;}};try{db=await openDB();persistentStorage=await requestPersistentStorage();await restoreLocalProfile();await ensureClassicGapWish();render();initCloud();}catch(e){render();toast('No se pudo abrir IndexedDB. No se guardarán cambios.');}$('offlineStatus').textContent=navigator.onLine?'Modo local · en línea':'Sin conexión';for(let ev of ['online','offline'])window.addEventListener(ev,()=>$('offlineStatus').textContent=navigator.onLine?'Modo local · en línea':'Sin conexión');if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Service worker:',e));}

const plainBookLabels={'titulo':'title','editorial':'publisher','pais':'country','ano de edicion':'year','numero de edicion':'editionNumber','isbn':'isbn','paginas':'pages','traduccion':'translator','formato':'format','observaciones':'notes'};
const plainIssueLabels={'serie':'series','ano de inicio':'seriesYear','numero':'number','tierra':'earth','titulo original':'title','titulo traducido':'translatedTitle','ano de publicacion':'year','fecha de salida a la venta':'onSaleDate','fuente de la fecha':'onSaleSource','legacy':'legacy','saga':'arc','guion':'writer','dibujo':'artist','tintas':'inker','color':'colorist','observaciones':'notes','observaciones narrativas':'narrativeNotes','tipo':'category','tipo de historieta':'category','categoria':'category'};
const plainModel=`HISTORIETA
Serie: Amazing Spider-Man
Año de inicio: 2015
Número: 1
Tierra: 616
Título original:
Título traducido:
Año de publicación: 2015
Legacy: 757
Saga: Worldwide
Guion: Dan Slott
Dibujo: Giuseppe Camuncoli
Tintas: Cam Smith
Color: Marte Gracia
Observaciones:
FIN`;
function parsePlain(raw){
  let books=[],issues=[],b=null,target=null,labels=null,seen=new Set();
  for(const [idx,rawLine] of raw.replace(/^\uFEFF/,'').split(/\r?\n/).entries()){
    let line=rawLine.trim().replace(/^```(?:text|plaintext|txt)?$/i,'').trim();
    if(!line||line==='---')continue;
    line=line.replace(/^#{1,6}\s+/,'').replace(/^\*\*(.*?)\*\*$/,'$1');
    let heading=norm(line.replace(/:$/,''));
    if(heading==='ejemplar'){b={issues:[]};books.push(b);target=b;labels=plainBookLabels;seen=new Set();continue;}
    if(heading==='historieta'||heading==='aparicion'){target=heading==='aparicion'?{category:'guest'}:{};if(b)b.issues.push(target);else issues.push(target);labels=plainIssueLabels;seen=new Set();continue;}
    if(heading==='fin'){b=null;target=null;continue;}
    let match=line.match(/^(?:[-•]\s+)?([^:]+):\s*(.*)$/);
    if(!target||!match)throw Error(`Línea ${idx+1}: usá un encabezado EJEMPLAR/HISTORIETA o un campo «Nombre: valor».`);
    let key=norm(match[1].replace(/\*/g,'').trim()),field=Object.hasOwn(labels,key)?labels[key]:null;
    if(!field)throw Error(`Línea ${idx+1}: campo desconocido «${match[1]}».`);
    if(seen.has(field))throw Error(`Línea ${idx+1}: campo repetido «${match[1]}».`);
    seen.add(field);let value=match[2].trim();if(value.startsWith('**'))value=value.slice(2).trim();
    if(/^(?:—|desconocido|no consta|sin datos|n\/a)$/i.test(value))value='';
    if(field==='legacy')value=value.replace(/^(?:LGY\s*)?#\s*/i,'');
    target[field]=value;
  }
  const all=[...issues,...books.flatMap(b=>b.issues)].map(cleanIssue);if(!all.length)throw Error('No se encontró ninguna HISTORIETA.');return mergeManual([],all);
}
async function mergeIssues(incoming){let before=grouped().length,manualIssues=mergeManual(state.manualIssues??[],incoming);await save({...state,manualIssues});return {added:manualIssues.length-before,skipped:incoming.length-(manualIssues.length-before)};}
function initPaste(){let pending=null,busy=false;const clear=()=>{pending=null;$('pasteSave').disabled=true;$('pastePreview').hidden=true;$('pasteStatus').textContent='';};
  $('pasteAdd').onclick=()=>{$('pasteDialog').showModal();};
  $('pasteClose').onclick=$('pasteCancel').onclick=()=>{if(!busy)$('pasteDialog').close();};
  $('plainText').oninput=clear;$('plainTemplate').onclick=()=>copy(plainModel);
  $('pasteClipboard').onclick=async()=>{
    const button=$('pasteClipboard'),field=$('plainText'),dialog=$('pasteDialog'),status=$('pasteStatus');
    if(busy||button.disabled)return;
    const before=field.value;
    button.disabled=true;
    try{
      if(!navigator.clipboard?.readText)throw Error('Portapapeles no disponible');
      const pasted=await navigator.clipboard.readText();
      if(!dialog.open||busy||field.value!==before)return;
      if(!pasted.trim()){status.textContent='El portapapeles no contiene texto.';return;}
      if(before.trim()&&before!==pasted&&!await window.PWADialogs.confirm('¿Reemplazar el texto de la ficha por el contenido del portapapeles?'))return;
      if(!dialog.open||busy||field.value!==before)return;
      field.value=pasted;clear();
      status.textContent='Texto pegado. Pulsá Revisar ficha para continuar.';
    }catch(e){
      if(dialog.open&&!busy){field.focus();status.textContent='El navegador no permitió leer el portapapeles. Mantené presionado el cuadro y elegí Pegar, o usá Ctrl+V.';}
    }finally{button.disabled=false;}
  };
  $('pasteReview').onclick=()=>{clear();try{pending=parsePlain($('plainText').value);$('pastePreview').innerHTML='<h3>'+pending.length+' historietas</h3><ul>'+pending.map(i=>'<li>'+esc(issueLabel(i))+(i.earth?' · Tierra-'+esc(i.earth):'')+(issueLegacy(i)!==null?' · '+legacyLabel(i):'')+(issueCategory(i)==='guest'?' · Aparición':'')+(grouped().some(g=>g.key===issueKey(i))?' · Ya registrada':'')+'</li>').join('')+'</ul>';$('pastePreview').hidden=false;$('pasteSave').disabled=false;}catch(e){$('pasteStatus').textContent=e.message;}};
  $('pasteSave').onclick=async()=>{if(!pending||busy)return;busy=true;$('pasteSave').disabled=true;$('pasteReview').disabled=true;$('plainText').disabled=true;try{let r=await mergeIssues(pending);if(pending.some(i=>!issueViewMatches(i)))selectIssueView('all');$('plainText').value='';clear();$('pasteDialog').close();toast(`${r.added} incorporados · ${r.skipped} ya existentes.`);}catch(e){$('pasteStatus').textContent=e.message;$('pasteSave').disabled=false;}finally{busy=false;$('pasteReview').disabled=false;$('plainText').disabled=false;}};
  $('repoImport').onclick=async()=>{let btn=$('repoImport'),status=$('repoStatus');btn.disabled=true;try{let res=await fetch('./fichas.json',{cache:'no-store'});if(!res.ok)throw Error('No se pudo consultar el archivo del repositorio.');let incoming=decodeImport(await res.json()).manualIssues;if(!incoming.length){status.textContent='No hay fichas disponibles.';return;}let fresh=incoming.filter(i=>!grouped().some(g=>g.key===issueKey(i)));if(!await window.PWADialogs.confirm('¿Incorporar las fichas del repositorio? '+fresh.length+' historietas nuevas. Las existentes solo completarán campos vacíos.'))return;let r=await mergeIssues(incoming);status.textContent=r.added+' incorporadas · '+r.skipped+' ya registradas.';}catch(e){status.textContent='No se pudo importar: '+e.message;}finally{btn.disabled=false;}};
}

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true;}};window.addEventListener('appinstalled',()=>$('install').hidden=true);init().then(()=>{
 if(!db)return;
 window.aracnotecaWrappedUI=window.AracnotecaWrapped?.init({
  profile:()=>activeUid||'guest',
  ready:()=>!!db&&!profileSwitching,
  notify:toast,
  snapshot:date=>window.AracnotecaWrapped.summarize(grouped().map(g=>({key:g.key,seriesKey:seriesName(g.issue.series)+'|'+g.issue.seriesYear,earth:g.issue.earth,category:issueCategory(g.issue)})),state.read,{
   characters:characterRows().length,
   wishlist:(state.wishlist||[]).length,
   films:(state.films||[]).filter(f=>f.status==='watched').length,
   games:(state.games||[]).filter(g=>['finished','platinum'].includes(g.status)).length,
   episodes:animatedCatalog.reduce((n,show)=>n+seriesCounts(show,state.seriesSeen||{}).seen,0)
  },date)
 });
});
