'use strict';
// Registros JSON individuales: evita arrays anidados incompatibles con Firestore.
window.AracnotecaDocuments=(()=>{
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':obj(v)?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
 const norm=v=>String(v??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const txt=(v,max=24000)=>{if(typeof v!=='string'||v.length>max)throw Error('Campo documental inválido.');return v.trim();};
 const list=v=>{if(!Array.isArray(v)||v.length>20000)throw Error('Lista documental inválida.');return v;};
 const ref=r=>{if(!Array.isArray(r)||r.length!==4||!['string','number'].includes(typeof r[1])||!Number.isInteger(Number(r[1]))||Number(r[1])<1000||Number(r[1])>9999)throw Error('Referencia documental inválida.');let a=[txt(r[0],180),Number(r[1]),txt(r[2],40),txt(r[3],100)];if(!a[0]||!a[2]||!a[3]||[a[0],a[2],a[3]].some(v=>v.includes('|')))throw Error('Referencia documental incompleta.');return a;};
 const key=r=>window.AracnotecaNarrative.key(r),ik=r=>'i:'+key(r),ck=id=>'c:'+id;
 const unique=(a,fn=canon)=>[...new Map(a.map(x=>[fn(x),x])).values()];
 const sources=v=>unique(list(v??[]).map(x=>{const s=txt(x,1800);if(!/^https?:\/\/[^/\s?#]+(?:[/?#][^\s]*)?$/i.test(s))throw Error('Fuente documental inválida.');return s;}),x=>x);
 const bibFields=['title','year','onSaleDate','onSaleSource','arc','writer','artist','inker','colorist'];
 const charFields=['name','alias','kind','summary','status','debut','relationships','powers'];
 function fields(v,allowed){if(!obj(v))throw Error('Campos documentales inválidos.');let out={};for(const k of allowed)if(Object.hasOwn(v,k)){const s=txt(v[k],4000);if(s)out[k]=s;}return out;}
 function issue(v){
  if(!obj(v))throw Error('Ficha documental inválida.');
  const bibliography=fields(v.bibliography??{},bibFields);
  if(bibliography.onSaleDate){let s=bibliography.onSaleDate,d=new Date(s+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('Fecha documental inválida.');}
  if(bibliography.onSaleSource)sources([bibliography.onSaleSource]);
  if(bibliography.year&&!/^\d{4}$/.test(bibliography.year))throw Error('Año documental inválido.');
  return {ref:ref(v.ref),bibliography,bibliographicNotes:txt(v.bibliographicNotes??''),narrativeNotes:txt(v.narrativeNotes??''),sources:sources(v.sources)};
 }
 function fact(v){if(!obj(v))throw Error('Hecho documental inválido.');const requires=unique(list(v.requires).map(ref),key);if(!requires.length)throw Error('Un hecho debe tener requisitos de lectura.');const patch=fields(v.patch??{},charFields),t=txt(v.text??'');if(!t&&!Object.keys(patch).length)throw Error('Hecho documental vacío.');return {requires,patch,text:t,sources:sources(v.sources)};}
 function character(v){if(!obj(v))throw Error('Personaje documental inválido.');const id=txt(v.id,180),earth=txt(v.earth,100);if(!id||!earth||!/^[a-zA-Z0-9][a-zA-Z0-9:_-]*$/.test(id))throw Error('Identificador de personaje inválido.');if(typeof v.replaceLegacy!=='boolean')throw Error('Falta replaceLegacy en personaje.');const appearances=unique(list(v.appearances).map(ref),key),facts=list(v.facts).map(fact);if(!appearances.length)throw Error('Personaje sin apariciones documentadas.');return {id,earth,replaceLegacy:v.replaceLegacy,appearances,facts};}
 function append(a,b){let parts=[],seen=new Set();for(const p of [a,b].flatMap(s=>String(s??'').split(/\n\s*\n/))){let t=p.trim(),k=norm(t).replace(/\s+/g,' ');if(t&&!seen.has(k)){parts.push(t);seen.add(k);}}return parts.join('\n\n');}
 function mergeIssue(a,b){if(!a)return b;if(!b)return a;return {ref:a.ref,bibliography:{...a.bibliography,...b.bibliography},bibliographicNotes:append(a.bibliographicNotes,b.bibliographicNotes),narrativeNotes:append(a.narrativeNotes,b.narrativeNotes),sources:unique([...a.sources,...b.sources],x=>x)};}
 const factKey=f=>canon([f.requires.map(key).sort(),f.patch||{},f.text||'']);
 function mergeFacts(a,b){const out=a.map(f=>({...f}));let cursor=-1;for(const f of b){let i=out.findIndex(x=>factKey(x)===factKey(f));if(i>=0){out[i]={...out[i],sources:unique([...(out[i].sources||[]),...(f.sources||[])],x=>x)};cursor=i;}else{let at=cursor<0?out.length:cursor+1;out.splice(at,0,f);cursor=at;}}return out;}
 function mergeChar(a,b){if(!a)return b;if(!b)return a;if(norm(a.earth)!==norm(b.earth))throw Error('El identificador de un personaje no puede cambiar de Tierra.');return {id:a.id,earth:a.earth,replaceLegacy:a.replaceLegacy||b.replaceLegacy,appearances:unique([...a.appearances,...b.appearances],key),facts:mergeFacts(a.facts,b.facts)};}
 function mergeEntry(a,b,k){return k.startsWith('i:')?mergeIssue(a,b):mergeChar(a,b);}
 function pack(v){if(!obj(v)||v.schemaVersion!==1||!Array.isArray(v.issues)||!Array.isArray(v.characters))throw Error('Se requiere un JSON documental con schemaVersion 1, issues y characters.');const out={};for(const raw of list(v.issues)){const d=issue(raw),k=ik(d.ref);out[k]=canon(mergeIssue(out[k]?JSON.parse(out[k]):null,d));}for(const raw of list(v.characters)){const d=character(raw),k=ck(d.id);out[k]=canon(mergeChar(out[k]?JSON.parse(out[k]):null,d));}return out;}
 function cleanMap(v){if(v===undefined||v===null)return {};if(!obj(v))throw Error('Mapa documental inválido.');const out={};for(const [k,s] of Object.entries(v)){if(typeof s!=='string')throw Error('Registro documental inválido.');const r=JSON.parse(s),d=k.startsWith('i:')?issue(r):k.startsWith('c:')?character(r):null;if(!d||(k.startsWith('i:')?ik(d.ref):ck(d.id))!==k)throw Error('Clave documental inválida.');out[k]=canon(d);}return out;}
 function mergeMaps(a,b){const out={...a};for(const [k,s] of Object.entries(b||{}))out[k]=out[k]===undefined?s:canon(mergeEntry(JSON.parse(out[k]),JSON.parse(s),k));return out;}
 // Una versión antigua que desconozca el campo no puede borrar la copia local.
 function mergeSync(base,local,remote){let out={};for(const k of new Set([...Object.keys(base||{}),...Object.keys(remote||{}),...Object.keys(local||{})])){const b=base?.[k],l=local?.[k],r=remote?.[k];if(l===r)out[k]=l??b;else if(l===undefined||l===b)out[k]=r??l??b;else if(r===undefined||r===b)out[k]=l;else out[k]=mergeMaps({[k]:r},{[k]:l})[k];if(out[k]===undefined)delete out[k];}return out;}
 function orderFacts(c,issues){
  const dates=c.facts.map(f=>{const ds=f.requires.map(r=>issues.get(key(r))?.bibliography?.onSaleDate);return ds.every(Boolean)?ds.sort().at(-1):null;});
  if(dates.every(Boolean))return {...c,facts:c.facts.map((f,i)=>({f,i,d:dates[i]})).sort((a,b)=>a.d.localeCompare(b.d)||a.i-b.i).map(x=>x.f)};
  const refs=c.facts.flatMap(f=>f.requires);
  if(refs.length&&refs.every(r=>key(r).split('|').slice(0,2).join('|')===key(refs[0]).split('|').slice(0,2).join('|')&&/^\d+$/.test(r[2])))return {...c,facts:c.facts.map((f,i)=>({f,i,n:Math.max(...f.requires.map(r=>Number(r[2])))})).sort((a,b)=>a.n-b.n||a.i-b.i).map(x=>x.f)};
  return c;
 }
 let lastMap,lastBase,lastDB;
 function database(base,map){if(lastMap===map&&lastBase===base&&lastDB)return lastDB;const im=new Map((base.issues||[]).map(d=>[key(d.ref),d])),cm=new Map((base.characters||[]).map(d=>[d.id,d]));for(const [k,s] of Object.entries(map||{})){const d=JSON.parse(s);if(k.startsWith('i:'))im.set(key(d.ref),mergeIssue(im.get(key(d.ref)),d));else cm.set(d.id,mergeChar(cm.get(d.id),d));}lastMap=map;lastBase=base;return lastDB={schemaVersion:1,issues:[...im.values()],characters:[...cm.values()].map(c=>orderFacts(c,im))};}
 function isDocument(v){return obj(v)&&Array.isArray(v.issues)&&v.issues.every(x=>obj(x)&&Array.isArray(x.ref))&&Array.isArray(v.characters)&&v.characters.every(x=>obj(x)&&Array.isArray(x.appearances));}
 function plan(current,raw,base,legacy=[]){
  const input=pack(raw);if(!Object.keys(input).length)throw Error('El archivo documental está vacío.');
  const merged=mergeMaps(current||{},input),db=database(base,merged),known=new Map(legacy.map(c=>[c.id,c]));
  for(const c of db.characters){if(known.has(c.id)&&norm(known.get(c.id).earth)!==norm(c.earth))throw Error('El identificador de un personaje heredado no puede cambiar de Tierra.');if(c.replaceLegacy&&!c.facts.some(f=>f.patch?.name))throw Error('Una ficha migrada necesita un nombre condicionado a la lectura.');if(input[ck(c.id)]&&!known.has(c.id)&&!c.replaceLegacy)throw Error('Los personajes nuevos requieren replaceLegacy y presentación condicionada.');}
  let changed=0,issues=0,characters=0;for(const k of Object.keys(input)){if(merged[k]!==current?.[k])changed++;if(k.startsWith('i:'))issues++;else characters++;}return {map:merged,changed,issues,characters};
 }
 return {pack,cleanMap,mergeMaps,mergeSync,database,isDocument,plan};
})();
