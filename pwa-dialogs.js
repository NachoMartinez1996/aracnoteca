/* Dialogos propios de la PWA, sin confirm/alert/prompt nativos. */
(() => {
 'use strict';
 if (window.PWADialogs) return;
 const css = document.createElement('style');
 css.textContent = `
 .pwa-native-dialog { position:fixed;max-width:min(430px,calc(100vw - 28px));width:calc(100% - 28px);border:1px solid #a1a9bd;border-radius:16px;padding:0;background:#fff;color:#182238;box-shadow:0 20px 70px #0007;font:15px/1.5 system-ui,sans-serif;max-height:calc(100dvh - 32px);overflow:auto;z-index:2147483640 }
 .pwa-native-dialog::backdrop {background:#080e20b9;backdrop-filter:blur(2px)}
 .pwa-native-dialog .pwa-dialog-content {padding:23px}
 .pwa-native-dialog h2 {font-size:1.17rem;line-height:1.3;margin:0 0 13px;font-weight:750}
 .pwa-native-dialog p {white-space:pre-line;overflow-wrap:anywhere;margin:0 0 15px;color:#343f53}
 .pwa-native-dialog .pwa-dialog-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:21px;flex-wrap:wrap}
 .pwa-native-dialog button{padding:10px 15px;border-radius:9px;border:1px solid #b3bdca;background:#fff;color:#172238;font:inherit;font-weight:650;cursor:pointer}
 .pwa-native-dialog button[data-confirm]{background:#164e9b;color:white;border-color:#164e9b}
 .pwa-native-dialog input {box-sizing:border-box;width:100%;padding:11px 12px;font:inherit;border:1px solid #929cae;border-radius:9px;background:#fff;color:#172238}
 :root[data-theme="dark"] .pwa-native-dialog{background:var(--surface);color:var(--ink);border-color:var(--line)}
 :root[data-theme="dark"] .pwa-native-dialog p{color:var(--muted)}
 :root[data-theme="dark"] .pwa-native-dialog input{background:var(--soft);color:var(--ink);border-color:var(--line)}
 :root[data-theme="dark"] .pwa-native-dialog button:not([data-confirm]){background:var(--soft);color:var(--ink);border-color:var(--line)}
 :root[data-theme="dark"] .pwa-native-dialog button[data-confirm]{background:var(--action);color:#fff;border-color:var(--action)}
 `;
 document.head.appendChild(css);
 const dialog = document.createElement('dialog');
 dialog.className='pwa-native-dialog';
 dialog.setAttribute('aria-label','Confirmación de la aplicación');
 dialog.innerHTML='<div class="pwa-dialog-content"><h2 id="pwa-dialog-title"></h2><p id="pwa-dialog-message"></p><div id="pwa-dialog-input-holder" hidden><input id="pwa-dialog-input"></div><div class="pwa-dialog-actions"><button type="button" id="pwa-dialog-cancel">Cancelar</button><button type="button" data-confirm id="pwa-dialog-accept">Aceptar</button></div></div>';
 let queue=Promise.resolve();
 function present(message,opts={}){
  const run=()=>new Promise(resolve=>{
   if(!document.body){resolve(opts.mode==='input'?null:false);return;}
   if(!dialog.isConnected)document.body.appendChild(dialog);
   const title=dialog.querySelector('#pwa-dialog-title'),msg=dialog.querySelector('#pwa-dialog-message'),field=dialog.querySelector('#pwa-dialog-input'),holder=dialog.querySelector('#pwa-dialog-input-holder'),cancel=dialog.querySelector('#pwa-dialog-cancel'),accept=dialog.querySelector('#pwa-dialog-accept');
   title.textContent=opts.title||(opts.mode==='input'?'Ingresar dato':opts.mode==='info'?'Aviso':'Confirmar acción');
   msg.textContent=String(message??'');
   holder.hidden=opts.mode!=='input';cancel.hidden=opts.mode==='info';
   field.value=String(opts.value??'');
   accept.textContent=opts.accept||'Aceptar';
   cancel.textContent=opts.cancel||'Cancelar';
   const previous=document.activeElement;
   const finish=(value)=>{dialog.removeEventListener('cancel',onCancel);accept.removeEventListener('click',onAccept);cancel.removeEventListener('click',onCancelClick);field.removeEventListener('keydown',onEnter);if(dialog.open)dialog.close();try{previous?.focus?.({preventScroll:true})}catch{}resolve(value);};
   const onAccept=()=>finish(opts.mode==='input'?field.value:true),onCancel=ev=>{ev?.preventDefault?.();finish(opts.mode==='input'?null:false)},onCancelClick=()=>onCancel(),onEnter=ev=>{if(ev.key==='Enter'){ev.preventDefault();onAccept();}};
   dialog.addEventListener('cancel',onCancel);accept.addEventListener('click',onAccept);cancel.addEventListener('click',onCancelClick);field.addEventListener('keydown',onEnter);
   if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
   requestAnimationFrame(()=>{try{(opts.mode==='input'?field:opts.mode==='info'?accept:cancel).focus()}catch{}});
  });
  const p=queue.then(run,run);queue=p.then(()=>{},()=>{});return p;
 }
 window.PWADialogs={
  confirm:(msg,opts)=>present(msg,{...opts,mode:'confirm'}),
  alert:(msg,opts)=>present(msg,{...opts,mode:'info'}),
  prompt:(msg,value='',opts)=>present(msg,{...opts,value,mode:'input'})
 };
})();
