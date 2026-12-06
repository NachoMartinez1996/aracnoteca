/* Aracnoteca Wrapped — experimental, local-only, read-only. */
(() => {
'use strict';
function summarize(rows, read, extra, date) {
  const unique = new Map(rows.map(r=>[r.key,r]));
  const all=[...unique.values()], done=all.filter(r=>read?.[r.key]===true);
  const count=(key)=>new Set(all.map(key).filter(Boolean)).size;
  const series=count(r=>r.seriesKey), earths=count(r=>r.earth);
  const year=date.getMonth()===0&&date.getDate()===1?date.getFullYear()-1:date.getFullYear();
  return {total:all.length,read:done.length,pending:all.length-done.length,percent:all.length?Math.round(100*done.length/all.length):0,series,earths,main:all.filter(r=>r.category==='main').length,guest:all.filter(r=>r.category==='guest').length,...extra,year,date:date.toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric'})};
}
const nf=new Intl.NumberFormat('es-AR');
function draw(canvas,s){
 canvas.width=1080;canvas.height=1440;
 const c=canvas.getContext('2d');if(!c)throw Error('No se pudo crear la imagen.');
 const W=1080,H=1440;
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#101a32');bg.addColorStop(.58,'#182a4e');bg.addColorStop(1,'#471a31');c.fillStyle=bg;c.fillRect(0,0,W,H);
 // Original geometric comic-book motifs, no external images or fonts.
 c.save();c.translate(950,55);c.strokeStyle='#ffb0ba';c.globalAlpha=.20;c.lineWidth=3;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*700,Math.sin(a)*700);c.stroke();}
 for(const radius of [70,120,190,280,390,510,650]){c.beginPath();for(let i=0;i<=12;i++){const a=i*Math.PI/6;const x=Math.cos(a)*radius,y=Math.sin(a)*radius;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.restore();
 c.fillStyle='#ef4760';c.fillRect(0,0,20,H);c.fillRect(64,66,110,10);
 const txt=(str,x,y,size,weight=700,color='#fff',max=950)=>{c.fillStyle=color;c.font=weight+' '+size+'px system-ui, sans-serif';c.textBaseline='alphabetic';c.fillText(String(str),x,y,max);};
 const panel=(x,y,w,h)=>{c.fillStyle='#10182eea';c.fillRect(x,y,w,h);c.strokeStyle='#667a9d';c.lineWidth=2;c.strokeRect(x+.5,y+.5,w-1,h-1);};
 txt('ARACNOTECA  /  WRAPPED',65,130,33,800,'#ff9dac');
 txt(s.year,65,275,145,900);
 txt('UN AÑO ENTRE',65,352,64,900);txt('TELARAÑAS',65,421,73,900,'#ff687d');
 txt('Mi colección al '+s.date,65,475,33,600,'#dbe5f7');
 panel(64,518,952,322);
 txt(nf.format(s.total),92,650,108,900);txt('HISTORIETAS ÚNICAS',96,697,32,800,'#dbe5f7');
 c.fillStyle='#32435f';c.fillRect(96,728,888,19);c.fillStyle='#ff687d';c.fillRect(96,728,888*s.percent/100,19);
 txt(nf.format(s.read)+' leídas',96,799,37,800,'#fff',400);
 c.textAlign='right';txt(nf.format(s.pending)+' pendientes · '+s.percent+' %',984,799,34,700,'#dbe5f7',470);c.textAlign='left';
 const metrics=[[s.main,'De series arácnidas'],[s.guest,'Apariciones'],[s.series,'Series originales'],[s.earths,'Tierras registradas'],[s.characters,'Personajes conocidos'],[s.wishlist,'Compras pendientes'],[s.films,'Películas vistas'],[s.games,'Videojuegos completados'],[s.episodes,'Episodios vistos']];
 // 3 × 3 grid; roomy enough for the longest labels on small screens.
 metrics.forEach(([n,label],i)=>{const x=64+(i%3)*320,y=864+Math.floor(i/3)*142;panel(x,y,312,132);txt(nf.format(n),x+20,y+68,52,850,'#ff9dac',270);txt(label,x+20,y+108,24,650,'#e8eefb',272);});
 txt('Colección acumulada · no son lecturas fechadas en el año',64,1340,28,550,'#dbe5f7');
 txt('ARACNOTECA  •  TU UNIVERSO ARÁCNIDO',64,1398,25,800,'#ff9dac');
}
function init(api){
 const menu=document.getElementById('moreNavMenu');if(!menu)return;
 const button=document.createElement('button');button.type='button';button.textContent='Mi Wrapped · prueba';button.hidden=true;menu.append(button);
 const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','wrappedTitle');
 dialog.innerHTML='<div class="dialogHead"><h2 id="wrappedTitle">Aracnoteca Wrapped</h2><button type="button" class="iconBtn" data-close aria-label="Cerrar">✕</button></div><p class="muted">Balance acumulado del perfil actual. Revisá los datos antes de compartir; no se atribuyen fechas de lectura ni adquisición.</p><div data-summary class="stats"></div><div class="wrapped-preview"><canvas aria-label="Vista previa de la tarjeta Aracnoteca Wrapped" role="img" style="display:block;width:100%;height:auto;max-width:420px;margin:12px auto;border-radius:12px"></canvas></div><p data-status role="status" class="muted"></p><div class="dialogFoot" style="flex-wrap:wrap"><button type="button" class="secondary" data-refresh>Actualizar</button><button type="button" class="secondary" data-download>Descargar PNG</button><button type="button" data-share>Compartir tarjeta</button></div><p><button type="button" class="secondary" data-disable>Ocultar función de prueba</button></p>';
 document.body.append(dialog);
 const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[data-status]'),summary=dialog.querySelector('[data-summary]');
 let enabledFor=null;
 const key=()=> 'aracnoteca:wrapped-preview:'+api.profile();
 const hasAccess=()=>{try{return localStorage.getItem(key())==='1'||enabledFor===api.profile();}catch{return enabledFor===api.profile();}};
 function refreshAccess(){button.hidden=!api.ready()||!hasAccess();if(button.hidden&&dialog.open)dialog.close();}
 function enable(){if(location.hash!=='#wrapped-preview'||!api.ready())return;enabledFor=api.profile();try{localStorage.setItem(key(),'1');}catch{}refreshAccess();history.replaceState(null,'',location.pathname+location.search);}
 function current(){
  if(!api.ready()||!hasAccess())throw Error('La biblioteca no está disponible.');
  const s=api.snapshot(new Date());
  summary.replaceChildren();
  for(const [n,label] of [[s.total,'Historietas únicas'],[s.read,'Leídas'],[s.pending,'Pendientes'],[s.characters,'Personajes'],[s.wishlist,'Por comprar'],[s.episodes,'Episodios vistos']]){
   const box=document.createElement('div');box.className='stat';const strong=document.createElement('strong'),span=document.createElement('span');strong.textContent=nf.format(n);span.textContent=label;box.append(strong,span);summary.append(box);
  }
  draw(canvas,s);return s;
 }
 function show(){try{current();status.textContent='';if(!dialog.open)dialog.showModal();}catch(e){api.notify(e.message);}}
 function png(){const s=current();const raw=atob(canvas.toDataURL('image/png').split(',')[1]);const bytes=Uint8Array.from(raw,x=>x.charCodeAt(0));const blob=new Blob([bytes],{type:'image/png'});return {blob,name:'aracnoteca-wrapped-'+s.date.split('/').reverse().join('-')+'.png'};}
 function download(data){const url=URL.createObjectURL(data.blob),a=document.createElement('a');a.href=url;a.download=data.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='Imagen preparada para descargar.';}
 button.onclick=()=>{const toggle=menu.parentElement.querySelector('.navDropdownToggle');menu.hidden=true;toggle?.setAttribute('aria-expanded','false');show();};
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.querySelector('[data-refresh]').onclick=()=>{try{current();status.textContent='Datos actualizados.';}catch(e){status.textContent=e.message;}};
 dialog.querySelector('[data-download]').onclick=()=>{try{download(png());}catch(e){status.textContent=e.message;}};
 dialog.querySelector('[data-share]').onclick=async()=>{try{const data=png();const file=new File([data.blob],data.name,{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Aracnoteca Wrapped'});}else{download(data);}}catch(e){if(e.name!=='AbortError')status.textContent='No se pudo compartir: '+e.message+'. Podés descargar el PNG.';}};
 dialog.querySelector('[data-disable]').onclick=()=>{enabledFor=null;try{localStorage.removeItem(key());}catch{}dialog.close();refreshAccess();};
 window.addEventListener('hashchange',enable);
 enable();refreshAccess();
 return {refreshAccess,refresh:()=>{refreshAccess();if(dialog.open)try{current();}catch(e){status.textContent=e.message;}}};
}
window.AracnotecaWrapped={init,summarize};
})();
