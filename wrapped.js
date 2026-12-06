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
 const W=1080,H=1440,red='#E31824',blue='#075DE2',deep='#0045B8',ink='#101820',paper='#FFFFFF';
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const poly=(points,fill,stroke=ink,line=5)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.lineJoin='round';c.stroke();}};
 const dots=(x,y,w,h,step,r,color)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=color;for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){c.beginPath();c.arc(x+i+(j/step%2)*step/2,y+j,r,0,Math.PI*2);c.fill();}c.restore();};
 const txt=(value,x,y,size,weight=800,color=paper,max=950,outline=0,italic=false)=>{
  const t=String(value);c.textBaseline='alphabetic';c.font=(italic?'italic ':'')+weight+' '+size+'px system-ui, sans-serif';
  while(c.measureText(t).width>max&&size>12){size--;c.font=(italic?'italic ':'')+weight+' '+size+'px system-ui, sans-serif';}
  if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.lineJoin='round';c.strokeText(t,x,y,max);}
  c.fillStyle=color;c.fillText(t,x,y,max);
 };
 const panel=(x,y,w,h,fill)=>{rect(x+7,y+8,w,h,ink);rect(x,y,w,h,fill);c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(x,y,w,h);};
 // Saturated classic costume colors, original ink web and offset-print dots.
 rect(0,0,W,H,blue);
 dots(0,0,W,H,21,2.5,'#003E9F');
 poly([[0,0],[W,0],[W,388],[0,490]],red,null);
 c.save();c.beginPath();c.rect(0,0,W,485);c.clip();
 c.translate(1010,12);c.strokeStyle=ink;c.globalAlpha=.32;c.lineWidth=4;
 for(let i=0;i<16;i++){const a=i*Math.PI/8;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*800,Math.sin(a)*800);c.stroke();}
 for(const radius of [55,108,178,265,375,510,660]){c.beginPath();for(let i=0;i<=16;i++){const a=i*Math.PI/8,x=Math.cos(a)*radius,y=Math.sin(a)*radius;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
 c.restore();
 // White cover masthead, year badge and bold two-line headline.
 panel(48,45,535,66,paper);txt('ARACNOTECA / WRAPPED',68,90,31,900,ink,495);
 poly([[829,42],[1030,42],[1030,122],[818,122]],paper);txt(s.year,845,100,53,900,blue,163);
 c.save();c.translate(60,211);c.rotate(-.045);
 txt('UN AÑO ENTRE',4,3,83,950,ink,915,13,true);
 txt('UN AÑO ENTRE',0,0,83,950,paper,915,8,true);
 txt('TELARAÑAS',4,109,126,950,ink,950,15,true);
 txt('TELARAÑAS',0,102,126,950,paper,950,8,true);
 c.restore();
 panel(55,368,770,66,deep);txt('Mi colección al '+s.date,76,411,34,750,paper,727);
 // The primary reading panel is deliberately the largest statistic.
 panel(55,482,970,306,paper);
 rect(55,482,970,54,ink);txt('MI UNIVERSO EN NÚMEROS',80,519,30,900,paper,918);
 txt(nf.format(s.total),80,649,115,950,red,570,0,true);
 txt('HISTORIETAS ÚNICAS',86,692,31,900,ink,590);
 // Read progress, with both text values kept visible even at zero or 100%.
 panel(758,555,239,135,blue);
 c.textAlign='center';txt(s.percent+' %',877,624,52,900,paper,212);txt('LEÍDAS',877,665,26,850,paper,205);c.textAlign='left';
 rect(85,711,910,19,blue);rect(85,711,910*s.percent/100,19,red);
 c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(85,711,910,19);
 txt(nf.format(s.read)+' leídas',85,765,35,850,ink,425);
 c.textAlign='right';txt(nf.format(s.pending)+' pendientes',995,765,35,850,ink,440);c.textAlign='left';
 // Comic-panel grid: short labels on two lines preserve mobile readability.
 const metrics=[[s.main,'De series','arácnidas'],[s.guest,'Apariciones',''],[s.series,'Series','originales'],[s.earths,'Tierras','registradas'],[s.characters,'Personajes','conocidos'],[s.wishlist,'Compras','pendientes'],[s.films,'Películas','vistas'],[s.games,'Videojuegos','completados'],[s.episodes,'Episodios','vistos']];
 metrics.forEach(([n,a,b],i)=>{
  const x=55+(i%3)*326,y=819+Math.floor(i/3)*157,fill=(Math.floor(i/3)+i%3)%2===0?red:deep;
  panel(x,y,310,142,fill);dots(x+217,y+7,85,55,14,2,fill===red?'#A60F18':'#00358C');
  txt(nf.format(n),x+19,y+66,57,900,paper,268,3,true);
  txt(a,x+20,y+101,29,750,paper,267);
  if(b)txt(b,x+20,y+132,29,750,paper,267);
 });
 rect(0,1306,W,134,ink);
 txt('Colección acumulada · no son lecturas fechadas en el año',55,1347,27,600,paper,970);
 rect(55,1364,970,4,red);
 txt('ARACNOTECA  /  TU UNIVERSO ARÁCNIDO',55,1410,29,900,paper,970);
 // Printed-cover edge, without changing the exported 1080 × 1440 dimensions.
 c.strokeStyle=ink;c.lineWidth=12;c.strokeRect(6,6,W-12,H-12);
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
