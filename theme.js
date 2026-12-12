/* Preferencia de apariencia local, independiente del tema del sistema. */
(() => {
 'use strict';
 const KEY='aracnoteca:theme:v1';
 const valid=v=>v==='light'||v==='dark'||v==='system';
 const media=matchMedia('(prefers-color-scheme: dark)');
 let current='dark';
 try{const saved=localStorage.getItem(KEY);if(valid(saved))current=saved;}catch{}
 function apply(value,persist=false){
  if(!valid(value))return;
  current=value;
  const effective=value==='system'?(media.matches?'dark':'light'):value;
  document.documentElement.dataset.theme=effective;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=effective==='light'?'#154b9e':'#075DE2';
  for(const button of document.querySelectorAll('[data-aracnoteca-theme]'))button.setAttribute('aria-pressed',String(button.dataset.aracnotecaTheme===value));
  if(persist)try{localStorage.setItem(KEY,value);}catch{}
 }
 apply(current);
 document.addEventListener('DOMContentLoaded',()=>{
  for(const button of document.querySelectorAll('[data-aracnoteca-theme]'))button.addEventListener('click',()=>apply(button.dataset.aracnotecaTheme,true));
  apply(current);
 });
 media.addEventListener('change',()=>{if(current==='system')apply(current);});
 window.addEventListener('storage',event=>{if(event.key===KEY&&valid(event.newValue))apply(event.newValue);});
})();
