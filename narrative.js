'use strict';
// Base documental independiente de los datos personales. Referencias: [serie, año de inicio, número, Tierra].
window.ARACNOTECA_DOCUMENTARY = {
  "schemaVersion": 1,
  "issues": [
    {
      "ref": [
        "Amazing Spider-Man",
        1963,
        "52",
        "616"
      ],
      "bibliography": {},
      "bibliographicNotes": "",
      "narrativeNotes": "Frederick Foswell muere al proteger a J. Jonah Jameson durante el conflicto con Kingpin.",
      "sources": []
    }
  ],
  "characters": [
    {
      "id": "canon:frederick-foswell",
      "earth": "616",
      "replaceLegacy": true,
      "appearances": [
        [
          "Amazing Spider-Man",
          1963,
          "10",
          "616"
        ],
        [
          "Amazing Spider-Man",
          1963,
          "23",
          "616"
        ],
        [
          "Amazing Spider-Man",
          1963,
          "26",
          "616"
        ],
        [
          "Amazing Spider-Man",
          1963,
          "27",
          "616"
        ],
        [
          "Amazing Spider-Man",
          1963,
          "51",
          "616"
        ],
        [
          "Amazing Spider-Man",
          1963,
          "52",
          "616"
        ]
      ],
      "facts": [
        {
          "requires": [
            [
              "Amazing Spider-Man",
              1963,
              "10",
              "616"
            ]
          ],
          "patch": {
            "name": "Frederick Foswell",
            "alias": "Gran Hombre, Big Man",
            "kind": "Secundario",
            "summary": "Periodista del Daily Bugle que también actuó como el Gran Hombre.",
            "debut": "Amazing Spider-Man #10 (1964)"
          },
          "text": "Se descubre su identidad como el Gran Hombre."
        },
        {
          "requires": [
            [
              "Amazing Spider-Man",
              1963,
              "27",
              "616"
            ]
          ],
          "patch": {
            "name": "Frederick Foswell",
            "alias": "Gran Hombre, Big Man, Patch",
            "kind": "Secundario"
          },
          "text": "Se revela que el informante Patch es Foswell."
        },
        {
          "requires": [
            [
              "Amazing Spider-Man",
              1963,
              "51",
              "616"
            ]
          ],
          "patch": {
            "name": "Frederick Foswell",
            "kind": "Secundario"
          },
          "text": "Se une a Kingpin."
        },
        {
          "requires": [
            [
              "Amazing Spider-Man",
              1963,
              "52",
              "616"
            ]
          ],
          "patch": {
            "name": "Frederick Foswell",
            "kind": "Secundario",
            "status": "Fallecido"
          },
          "text": "Muere protegiendo a J. Jonah Jameson."
        }
      ]
    }
  ]
};
// Motor puro: no almacena progreso, ni deduce lecturas por números o fechas.
window.AracnotecaNarrative = (()=>{
 const clean=v=>String(v??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const key=r=>Array.isArray(r)&&r.length===4&&r.every(v=>String(v??'').trim())?[clean(r[0]).replace(/^the /,'').replace(/\s*[-–]\s*/g,'-').replace(/\s*([/:])\s*/g,'$1'),String(Number(r[1])),clean(r[2]).replace(/^#/,'').replace(/^0+(?=\d)/,''),clean(r[3])].join('|'):'';
 const ref=i=>[i.series,i.seriesYear,i.number,i.earth];
 const database=()=>window.ARACNOTECA_DOCUMENTARY?.schemaVersion===1?window.ARACNOTECA_DOCUMENTARY:{issues:[],characters:[]};
 const index=issues=>new Map(issues.map(g=>[key(ref(g.issue)),g]).filter(([k])=>k));
 const entry=(i,db=database())=>(db.issues||[]).find(d=>key(d.ref)&&key(d.ref)===key(ref(i)))||null;
 const isRead=(r,byRef,read)=>{const k=key(r);const g=k?byRef.get(k):null;return !!g&&read?.[g.key]===true;};
 const unlocked=(f,byRef,read)=>Array.isArray(f.requires)&&f.requires.length>0&&f.requires.every(r=>isRead(r,byRef,read));
 const fields=['name','alias','kind','summary','status','debut','relationships','powers'];
 const bibliographyFields=['title','year','onSaleDate','onSaleSource','arc','writer','artist','inker','colorist'];
 function issueView(i,db=database()){
  const d=entry(i,db),out={...i};
  for(const f of bibliographyFields)if(typeof d?.bibliography?.[f]==='string'&&d.bibliography[f].trim())out[f]=d.bibliography[f];
  return out;
 }
 function characterProjection(base,doc,saved,issues,read){
  const byRef=index(issues),byKey=new Map(issues.map(g=>[g.key,g]));
  const earth=String(doc?.earth||base?.earth||saved?.earth||'');
  if(!earth)return null;
  const sameEarth=k=>String(byKey.get(k)?.issue.earth)===earth;
  const legacy=doc?.replaceLegacy?[]:(base?.references||[]).map(r=>[...r.slice(0,3),earth]);
  const refs=[...legacy,...(doc?.appearances||[])];
  const canonical=refs.map(r=>key(r)).filter(Boolean).map(k=>byRef.get(k)?.key).filter(k=>k&&sameEarth(k));
  const manual=(saved?.issueKeys||base?.issueKeys||[]).filter(k=>sameEarth(k));
  const issueKeys=[...new Set([...canonical,...manual])];
  const allowed=issueKeys.filter(k=>read?.[k]===true);
  if(!allowed.length)return null;
  // Los perfiles migrados no heredan identidades ni descripciones sin condición.
  const p=doc?.replaceLegacy?{}:{...(base||{}),...(saved||{})};
  const facts=(doc?.facts||[]).filter(f=>unlocked(f,byRef,read));
  for(const f of facts)for(const field of fields)if(typeof f.patch?.[field]==='string')p[field]=f.patch[field];
  if(!p.name)return null;
  return {...p,id:doc?.id||base?.id||saved?.id,earth,notes:saved?.notes||(!doc?.replaceLegacy?base?.notes:'')||'',issueKeys,allowed,facts,documentary:!!doc?.replaceLegacy};
 }
 return {key,ref,index,entry,isRead,unlocked,issueView,characterProjection,database};
})();
