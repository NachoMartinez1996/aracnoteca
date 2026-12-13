'use strict';
// Lista de compras: las historietas aquí NO forman parte de "Mis historietas".
const wishlistStarter = [
 {issue:{series:'Fantastic Four Annual',seriesYear:'1963',number:'1',earth:'616',title:'The Fabulous Fantastic Four Meet Spider-Man',year:'1963',writer:'Stan Lee',artist:'Jack Kirby',inker:'Steve Ditko',colorist:'Stan Goldberg',onSaleDate:'1963-07-02',onSaleSource:'https://www.comics.org/issue/17360/',category:'guest'},editionNumber:'9',editionTitle:'Los Cuatro Fantásticos 4: ¡Un Skrull entre nosotros!',priority:'high',purchaseOrder:'1',status:'pending',appearance:'lead',source:'https://www.comics.org/issue/17360/'},
 {issue:{series:'X-Men',seriesYear:'1963',number:'35',earth:'616',title:'Along Came a Spider...',year:'1967',writer:'Roy Thomas',artist:'Werner Roth',inker:'Dan Adkins',onSaleDate:'1967-06-08',onSaleSource:'https://www.comics.org/issue/21224/',category:'guest'},editionNumber:'75',editionTitle:'X-Men 7: ¡El hombre de cobalto!',priority:'high',purchaseOrder:'2',status:'pending',appearance:'lead',source:'https://www.comics.org/issue/21224/'},
 {issue:{series:'Daredevil',seriesYear:'1964',number:'27',earth:'616',title:'Mike Murdock Must Die!',year:'1967',writer:'Stan Lee',artist:'Gene Colan',inker:'Frank Giacoia',onSaleDate:'1967-02-14',onSaleSource:'https://www.comics.org/issue/20910/',category:'guest'},editionNumber:'66',editionTitle:'Daredevil 6: ¡Stilt-Man ataca de nuevo!',priority:'high',purchaseOrder:'3',status:'pending',appearance:'narrative',source:'https://www.comics.org/issue/20910/'}
];
const classicGapWish={issue:{series:'Amazing Spider-Man',seriesYear:'1963',number:'5',earth:'616',title:'Marked for Destruction by Doctor Doom!',year:'1963',onSaleDate:'1963-07-09',onSaleSource:'https://www.comics.org/issue/17945/',writer:'Stan Lee',artist:'Steve Ditko',inker:'Steve Ditko',colorist:'Stan Goldberg',category:'main'},priority:'high',purchaseOrder:'4',status:'pending',appearance:'unknown',source:'https://www.comics.org/issue/17945/',editionNumber:'',editionTitle:''};
const wishlistStatuses={pending:'Por comprar',ordered:'Encargada'};
const wishlistPriorities={high:'Alta',medium:'Media',low:'Baja'};
const wishlistAppearances={lead:'Invitado protagonista',narrative:'Invitado narrativo',cameo:'Cameo',partial:'Cameo parcial',indirect:'Aparición indirecta',imitation:'Imitación',unknown:'Sin clasificar'};
let editingWish=null,wishlistBusy=false;
function cleanWishlist(w){
 if(!w||typeof w!=='object')throw Error('Pendiente de compra inválido.');
 const i=cleanIssue(w.issue||w);
 i.notes='';i.narrativeNotes=''; // No crear observaciones de historietas no leídas.
 const n=asText(w.editionNumber);if(n&&(!/^\d+$/.test(n)||Number(n)<1||Number(n)>77))throw Error('Brihet: indicá un número de entrega entre 1 y 77.');
 const p=asText(w.priority),s=asText(w.status),a=asText(w.appearance),source=asText(w.source),order=asText(w.purchaseOrder);if(order&&(!/^\d+$/.test(order)||Number(order)<1||Number(order)>999))throw Error('El orden debe estar entre 1 y 999.');
 return {issue:i,editionNumber:n,editionTitle:asText(w.editionTitle),purchaseOrder:order,priority:Object.hasOwn(wishlistPriorities,p)?p:'medium',status:Object.hasOwn(wishlistStatuses,s)?s:'pending',appearance:Object.hasOwn(wishlistAppearances,a)?a:'unknown',source:/^https:\/\/[^\s<>"]+$/i.test(source)?source:''};
}
function wishlistKey(w){return issueKey(w.issue);}
function mergeWishlist(base,incoming){
 const map=new Map(base.map(w=>[wishlistKey(w),w]));
 for(const w of incoming){const k=wishlistKey(w);if(!map.has(k))map.set(k,w);}
 return [...map.values()];
}
function ownedWishlistKeys(){return new Set((state.manualIssues||[]).map(issueKey));}
function renderWishlist(){
 const all=(state.wishlist||[]).filter(w=>!ownedWishlistKeys().has(wishlistKey(w))),query=norm($('wishlistSearch').value),status=$('wishlistStatus').value,sort=$('wishlistSort').value;
 let displayed=all.filter(w=>(!status||w.status===status)&&(!query||norm([issueLabel(w.issue),w.issue.title,w.issue.writer,w.issue.artist,w.editionNumber,w.editionTitle,w.appearance].join(' ')).includes(query)));
 displayed.sort((a,b)=>sort==='edition'?(Number(a.editionNumber)||999)-(Number(b.editionNumber)||999):sort==='series'?issueLabel(a.issue).localeCompare(issueLabel(b.issue),'es'):Number(b.priority==='high')-Number(a.priority==='high')||Number(b.priority==='medium')-Number(a.priority==='medium')||Number(a.purchaseOrder||999)-Number(b.purchaseOrder||999)||Number(a.editionNumber||999)-Number(b.editionNumber||999));
 $('wishlistStats').innerHTML=[[all.length,'Historietas pendientes'],[all.filter(w=>w.status==='ordered').length,'Encargadas'],[new Set(all.filter(w=>w.editionNumber).map(w=>w.editionNumber)).size,'Tomos de Brihet'],[new Set(all.filter(w=>w.status==='pending'&&w.editionNumber).map(w=>w.editionNumber)).size*12900,'ARS sin envío (tomos pendientes)']].map(([n,label])=>'<div class="stat"><strong>'+((label.startsWith('ARS'))?'$'+Number(n).toLocaleString('es-AR'):n)+'</strong><span>'+esc(label)+'</span></div>').join('');
 const missing=wishlistStarter.filter(w=>!ownedWishlistKeys().has(wishlistKey(w))&&!all.some(x=>wishlistKey(x)===wishlistKey(w)));
 $('wishlistSeed').hidden=!missing.length;
 $('wishlistSeed').textContent='＋ Añadir '+missing.length+' prioridad'+(missing.length===1?'':'es')+' investigada'+(missing.length===1?'':'s');
 $('wishlistList').innerHTML=displayed.length?displayed.map(w=>{
  const k=wishlistKey(w),doc=window.AracnotecaNarrative?.entry(w.issue),i=window.AracnotecaNarrative?.issueView(w.issue)||w.issue;
  return '<article class="issueCard wishCard" data-wish="'+esc(k)+'"><div class="wishHead"><div><h3>'+esc(issueLabel(i))+'</h3><p>'+esc(i.title||'Título original pendiente de verificar')+'</p><div class="wishTags">'+tag(wishlistPriorities[w.priority]+' prioridad')+(w.purchaseOrder?tag('Orden '+w.purchaseOrder):'')+tag(wishlistStatuses[w.status])+tag(wishlistAppearances[w.appearance])+'</div></div></div>'+
  (w.editionNumber?'<p><strong>Colección Clásica Marvel · entrega #'+esc(w.editionNumber)+'</strong></p>':'')+
  (w.editionTitle?'<p class="muted">'+esc(w.editionTitle)+'</p>':'')+
  '<details><summary>Ficha bibliográfica (sin spoilers)</summary><dl class="issueDetailRows">'+issueFields.filter(([f])=>!['notes','narrativeNotes'].includes(f)).map(([f,l])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(f==='category'?(issueCategory(i)==='guest'?'Aparición':'Serie arácnida'):(i[f]||'Sin verificar'))+'</dd></div>').join('')+(doc?.bibliographicNotes?'<div><dt>Observaciones bibliográficas</dt><dd>'+esc(doc.bibliographicNotes)+'</dd></div>':'')+'</dl>'+(w.source?'<p><a href="'+esc(w.source)+'" target="_blank" rel="noopener noreferrer">Fuente bibliográfica</a></p>':'')+'</details>'+
  '<div class="issueActions"><button type="button" class="secondary" data-wish-action="edit" data-wish-key="'+esc(k)+'">Editar ficha</button>'+
  '<button type="button" class="secondary" data-wish-action="order" data-wish-key="'+esc(k)+'">'+(w.status==='ordered'?'Volver a pendiente':'Marcar encargada')+'</button>'+
  '<button type="button" data-wish-action="acquire" data-wish-key="'+esc(k)+'">✓ Adquirida</button>'+
  '<button type="button" class="danger" data-wish-action="remove" data-wish-key="'+esc(k)+'">Quitar</button></div></article>';
 }).join(''):'<div class="empty">'+(all.length?'Ninguna historieta coincide con los filtros.':'Tu lista de compras está vacía. Podés cargar las tres prioridades investigadas o agregar una historieta.')+'</div>';
}
function openWishlistEditor(w){
 editingWish=w?wishlistKey(w):null;
 const i=w?.issue||{};
 $('wishlistEditorTitle').textContent=w?'Editar pendiente':'Añadir historieta pendiente';
 $('wishlistFields').innerHTML=issueFields.filter(([f])=>!['notes','narrativeNotes'].includes(f)).map(([f,l])=>{
  const v=i[f]??'';
  if(f==='category')return '<label>'+esc(l)+'<select name="category"><option value="guest" '+(v==='guest'||!v?'selected':'')+'>Aparición en otra serie</option><option value="main" '+(v==='main'?'selected':'')+'>Serie arácnida</option></select></label>';
  return '<label'+(['title','translatedTitle','arc'].includes(f)?' class="wide"':'')+'>'+esc(l)+'<input name="'+f+'" value="'+esc(v)+'" '+(['series','seriesYear','number'].includes(f)?'required':'')+'></label>';
 }).join('')+
 '<label>Entrega Brihet (1–77)<input name="editionNumber" inputmode="numeric" value="'+esc(w?.editionNumber||'')+'"></label>'+
 '<label class="wide">Título del tomo de Brihet<input name="editionTitle" value="'+esc(w?.editionTitle||'')+'"></label>'+
 '<label>Prioridad<select name="priority">'+Object.entries(wishlistPriorities).map(([k,v])=>'<option value="'+k+'" '+((w?.priority||'medium')===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'+
 '<label>Orden de compra<input name="purchaseOrder" inputmode="numeric" placeholder="1, 2, 3…" value="'+esc(w?.purchaseOrder||'')+'"></label>'+ '<label>Estado<select name="status">'+Object.entries(wishlistStatuses).map(([k,v])=>'<option value="'+k+'" '+((w?.status||'pending')===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'+
 '<label>Participación<select name="appearance">'+Object.entries(wishlistAppearances).map(([k,v])=>'<option value="'+k+'" '+((w?.appearance||'unknown')===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'+
 '<label class="wide">Fuente bibliográfica (URL, opcional)<input name="source" type="url" value="'+esc(w?.source||'')+'"></label>';
 $('wishlistMessage').textContent='';
 initCreatorInputs($('wishlistFields'));$('wishlistDialog').showModal();
}
async function runWishlistAction(action,key){
 if(wishlistBusy)return;
 const w=(state.wishlist||[]).find(x=>wishlistKey(x)===key);if(!w)return;
 if(action==='edit'){openWishlistEditor(w);return;}
 if(action==='remove'&&!await window.PWADialogs.confirm('¿Quitar '+issueLabel(w.issue)+' de la lista de compras? No afecta tu colección.'))return;
 if(action==='acquire'&&!await window.PWADialogs.confirm('¿Ya adquiriste '+issueLabel(w.issue)+'? Pasará a Mis historietas, sin marcarla como leída.'))return;
 wishlistBusy=true;
 try{
  let wishlist=(state.wishlist||[]).filter(x=>wishlistKey(x)!==key);
  if(action==='order')wishlist.push({...w,status:w.status==='ordered'?'pending':'ordered'});
  if(action==='acquire'){
   const manualIssues=mergeManual(state.manualIssues||[],[w.issue]);
   await save({...state,wishlist,manualIssues});
   toast('Historieta adquirida y registrada en Mis historietas.');
  }else {await save({...state,wishlist});toast(action==='remove'?'Pendiente quitada.':'Estado de compra actualizado.');}
 }catch(e){toast(e.message);}finally{wishlistBusy=false;}
}
// Se ofrece una sola vez por perfil. Si el usuario lo quita, no vuelve a crearse.
async function ensureClassicGapWish(){
 if(!db||state.wishDefaultsAdded)return;
 const w=cleanWishlist(classicGapWish),key=wishlistKey(w),owned=(state.manualIssues||[]).some(i=>issueKey(i)===key),already=(state.wishlist||[]).some(i=>wishlistKey(i)===key);
 await save({...state,wishlist:owned||already?(state.wishlist||[]):[...(state.wishlist||[]),w],wishDefaultsAdded:true});
}
function initWishlist(){
 $('wishlistSearch').oninput=renderWishlist;
 $('wishlistStatus').onchange=renderWishlist;
 $('wishlistSort').onchange=renderWishlist;
 $('wishlistAdd').onclick=()=>openWishlistEditor(null);
 $('wishlistSeed').onclick=async()=>{
  if(wishlistBusy)return;wishlistBusy=true;
  try{
   const owned=ownedWishlistKeys(),existing=new Set((state.wishlist||[]).map(wishlistKey)),missing=wishlistStarter.filter(w=>!owned.has(wishlistKey(w))&&!existing.has(wishlistKey(w))).map(cleanWishlist);
   await save({...state,wishlist:mergeWishlist(state.wishlist||[],missing)});
   toast(missing.length+' prioridades añadidas.');
  }catch(e){toast(e.message);}finally{wishlistBusy=false;}
 };
 $('wishlistList').onclick=e=>{
  const b=e.target.closest('button[data-wish-action]');if(b)runWishlistAction(b.dataset.wishAction,b.dataset.wishKey);
 };
 $('wishlistClose').onclick=$('wishlistCancel').onclick=()=>{if(!wishlistBusy)$('wishlistDialog').close();};
 $('wishlistForm').onsubmit=async e=>{
  e.preventDefault();if(wishlistBusy)return;
  wishlistBusy=true;
  const btn=$('wishlistForm').querySelector('[type="submit"]');btn.disabled=true;
  try{
   const f=$('wishlistForm').elements,issue=Object.fromEntries(issueFields.map(([key])=>[key,['notes','narrativeNotes'].includes(key)?'':f[key].value]));
   const w=cleanWishlist({issue,editionNumber:f.editionNumber.value,editionTitle:f.editionTitle.value,priority:f.priority.value,purchaseOrder:f.purchaseOrder.value,status:f.status.value,appearance:f.appearance.value,source:f.source.value});
   const key=wishlistKey(w),owned=ownedWishlistKeys();
   if(owned.has(key))throw Error('Esta historieta ya está en Mis historietas. No se duplica como pendiente.');
   if(key!==editingWish&&(state.wishlist||[]).some(x=>wishlistKey(x)===key))throw Error('La historieta ya está en la lista de compras.');
   let wishlist=[...(state.wishlist||[]).filter(x=>wishlistKey(x)!==editingWish),w];
   await save({...state,wishlist});
   $('wishlistDialog').close();
   toast('Pendiente de compra guardada.');
  }catch(err){$('wishlistMessage').textContent=err.message;}finally{wishlistBusy=false;btn.disabled=false;}
 };
}
