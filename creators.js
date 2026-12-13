'use strict';
// Aracnopedia: créditos editoriales públicos; nunca consulta hechos narrativos ni estados de lectura.
window.AracnotecaCreators=(()=>{
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,]/g,'').replace(/\s+/g,' ').trim();
 const aliases={'john romita':'John Romita Sr.','john romita sr':'John Romita Sr.','john romita jr':'John Romita Jr.','j michael straczynski':'J. Michael Straczynski','patrick scherberger':'Patrick Scherberger','patric scherberger':'Patrick Scherberger','pat scherberger':'Patrick Scherberger','mike esposito':'Mike Esposito','mickey demeo':'Mike Esposito','stephen ditko':'Steve Ditko','stanley lieber':'Stan Lee'};
 const canonical=n=>aliases[norm(n)]||String(n).trim();
 function names(raw){return String(raw||'').split(/;| \/ | & | \+ /).map(x=>canonical(x.replace(/\s*\([^)]*\)/g,'').trim())).filter(x=>x&&!/^(sin verificar|desconocido|no confirmado|varios|various|unknown|[-–—])$/i.test(x));}
 const G='https://www.comics.org/series/1570/details/creators/?display=grid&sort=-issue_count', AF='https://www.comics.org/issue/17099/', ST='https://www.comics.org/issue/17362/', AV='https://www.comics.org/issue/18821/', DD='https://www.comicsvf.com/auteurs/auteur.php?author=John+Romita+Sr.&filter=all&sort=datedown', MK='https://www.comics.org/series/11998/overview/', US='https://comicsalliance.com/ultimate-spider-man-begins-a-new-era/', JR='https://www.johnromitajrjr.com/about', SL='https://icv2.com/articles/news/view/39402/dan-slott-leaving-spider-man';
 const profiles=[
  {name:'Stan Lee',roles:['writer'],years:'1922–2018',bio:'Guionista y editor estadounidense. Con Steve Ditko dio forma a Spider-Man en Amazing Fantasy #15; desarrolló sus primeras aventuras y colaboró con otros dibujantes en la construcción del universo Marvel.',sources:['https://academic.oup.com/american-national-biography/reference/63042/reference-article-abstract/570464596',AF],milestones:[{ref:['Amazing Fantasy',1961,'15','616'],label:'Primera historia publicada de Spider-Man (guion).'}]},
  {name:'Steve Ditko',roles:['artist','writer'],years:'1927–2018',bio:'Historietista estadounidense, cocreador de Spider-Man y Doctor Strange. Dibujó la historia inaugural y los primeros 38 números regulares de Amazing Spider-Man; también recibió créditos de argumento durante esa etapa.',sources:[AF,G,'https://www.comics.org/issue/20185/?issue_detail=2','https://www.loc.gov/item/prn-08-089/'],milestones:[{ref:['Amazing Fantasy',1961,'15','616'],label:'Debut gráfico publicado con Spider-Man: dibujo interior; también entintó la portada.'},{ref:['Amazing Spider-Man',1963,'38','616'],label:'Último número regular de su etapa original.'}]},
  {name:'Jack Kirby',roles:['artist'],years:'1917–1994',bio:'Dibujante estadounidense, conocido por su contribución al desarrollo del universo Marvel. Participó en la concepción inicial de Spider-Man, dibujó su primera portada publicada y realizó relatos interiores con el personaje como invitado.',sources:['https://kirbymuseum.org/biography/',AF,ST,'https://www.comics.org/issue/17099/?issue_detail=2','https://www.loc.gov/item/prn-08-089/'],milestones:[{ref:['Amazing Fantasy',1961,'15','616'],label:'Debut gráfico publicado con Spider-Man: lápices de portada; tintas de Steve Ditko.'},{ref:['Strange Tales Annual',1962,'2','616'],label:'Temprana historia interior con Spider-Man como invitado.'}]},
  {name:'John Romita Sr.',roles:['artist'],years:'1930–2023',bio:'Dibujante estadounidense que trabajó en historietas románticas y de superhéroes. Antes de asumir Amazing Spider-Man, dibujó al personaje en Daredevil. Su etapa regular iniciada en 1966 fue decisiva para la identidad visual de la serie.',sources:[DD,'https://comicbookhistorians.com/the-romita-version-exploring-john-romitas-recollections-of-spider-man-1966-1971/','https://www.comics.org/issue/20261/'],milestones:[{ref:['Daredevil',1964,'16','616'],label:'Debut gráfico publicado con Spider-Man: dibujo interior.'},{ref:['Amazing Spider-Man',1963,'39','616'],label:'Inicio como dibujante regular de Amazing Spider-Man.'}]},
  {name:'Don Heck',roles:['artist'],years:'1929–1995',bio:'Dibujante estadounidense que trabajó en diversos géneros antes de la expansión superheroica de Marvel. Fue dibujante de Iron Man y Avengers; ilustró un encuentro de Spider-Man con los Vengadores y posteriormente colaboró en Amazing Spider-Man.',sources:['https://books.google.com/books/about/The_Avengers.html?hl=en&id=0z-oEAAAQBAJ',AV,'https://www.comics.org/issue/21658/'],milestones:[{ref:['Avengers',1963,'11','616'],label:'Temprana participación de Heck como dibujante de una historia con Spider-Man.'},{ref:['Amazing Spider-Man',1963,'57','616'],label:'Dibujo interior sobre desgloses de Romita.'}]},
  {name:'John Romita Jr.',roles:['artist'],bio:'Dibujante estadounidense, hijo de John Romita Sr. Ha ilustrado distintas etapas de Spider-Man a lo largo de varias décadas, incluida la colaboración con J. Michael Straczynski iniciada en 2001.',sources:[JR],milestones:[{ref:['Amazing Spider-Man',1999,'30','616'],label:'Inicio de su colaboración con Straczynski en Amazing Spider-Man.'}]},
  {name:'J. Michael Straczynski',roles:['writer'],bio:'Guionista de televisión y de historietas. Su etapa de Amazing Spider-Man comenzó en 2001 junto a John Romita Jr. y se prolongó hasta 2007.',sources:[JR,'https://www.comics.org/series/11288/details/timeline/'],milestones:[{ref:['Amazing Spider-Man',1999,'30','616'],label:'Inicio de su etapa en Amazing Spider-Man.'}]},
  {name:'Brian Michael Bendis',roles:['writer'],bio:'Guionista estadounidense que desarrolló Ultimate Spider-Man con Mark Bagley desde 2000, una nueva continuidad del héroe. Fue responsable de una extensa etapa de esa serie.',sources:[US],milestones:[{ref:['Ultimate Spider-Man',2000,'1','1610'],label:'Inicio de Ultimate Spider-Man.'}]},
  {name:'Mark Bagley',roles:['artist'],bio:'Dibujante estadounidense con una extensa trayectoria arácnida. Trabajó con Bendis desde el lanzamiento de Ultimate Spider-Man hasta el relevo de dibujante en el número 111.',sources:[US],milestones:[{ref:['Ultimate Spider-Man',2000,'1','1610'],label:'Inicio de su colaboración con Bendis en Ultimate Spider-Man.'}]},
  {name:'Mark Millar',roles:['writer'],bio:'Guionista escocés. Escribió la etapa inicial de Marvel Knights Spider-Man en 2004 y el evento Civil War de 2006.',sources:[MK,'https://www.comics.org/series/17672/details/'],milestones:[{ref:['Marvel Knights Spider-Man',2004,'1','616'],label:'Comienzo de su etapa en Marvel Knights Spider-Man.'}]},
  {name:'Terry Dodson',roles:['artist'],bio:'Dibujante estadounidense, colaborador habitual de la entintadora Rachel Dodson. Ilustró el lanzamiento de Marvel Knights Spider-Man con guion de Mark Millar.',sources:[MK,'https://my.comics.org/issue/214171/'],milestones:[{ref:['Marvel Knights Spider-Man',2004,'1','616'],label:'Inicio de Marvel Knights Spider-Man.'}]},
  {name:'Dan Slott',roles:['writer'],bio:'Guionista estadounidense. Escribió Amazing Spider-Man desde la etapa compartida de 2008 hasta el número 801 de 2018, y participó en posteriores proyectos del personaje.',sources:[SL],milestones:[]}
 ];
 // Selección pública ampliable. No es una filmografía completa ni copia de una biblioteca personal.
 const seed=[];
 function add(series,seriesYear,number,earth,year,writer,artist,source,extra=[]){seed.push({issue:{series,seriesYear:String(seriesYear),number:String(number),earth,year:String(year),writer,artist},source,extra});}
 function asm(n,artist='John Romita Sr.',source=G,extra=[]){add('Amazing Spider-Man',1963,n,'616',n<=7?1963:n<=19?1964:n<=31?1965:n<=43?1966:n<=55?1967:1968,'Stan Lee',artist,source,extra);}
 for(let n=1;n<=38;n++)asm(n,'Steve Ditko',G,n===8?[{name:'Jack Kirby',role:'artist',detail:'Dibujo interior del segundo relato',source:'https://www.comics.org/issue/18181/'}]:[]);
 for(let n=39;n<=53;n++)asm(n);
 asm(57,'John Romita Sr.; Don Heck','https://www.comics.org/issue/21658/');
 asm(67,'John Romita Sr.','https://www.comics.org/issue/22393/');
 add('Amazing Fantasy',1961,15,'616',1962,'Stan Lee','Steve Ditko',AF,[{name:'Jack Kirby',role:'artist',detail:'Portada',source:AF}]);
 add('Strange Tales Annual',1962,2,'616',1963,'Stan Lee','Jack Kirby',ST);
 add('Fantastic Four Annual',1963,1,'616',1963,'Stan Lee','Jack Kirby','https://www.comics.org/issue/17360/');
 add('Avengers',1963,11,'616',1964,'Stan Lee','Don Heck',AV,[{name:'Jack Kirby',role:'artist',detail:'Portada atribuida; colaboración de Ditko según GCD',source:AV}]);
 for(const n of [16,17])add('Daredevil',1964,n,'616',1966,'Stan Lee','John Romita Sr.',DD);
 add('Amazing Spider-Man Annual',1964,3,'616',1966,'Stan Lee','John Romita Sr.; Don Heck','https://www.comics.org/series/1635/details/timeline/');
 // Fuentes explícitas de tramos, sin inferir créditos de portadas ni entregas no verificadas.
 for(let n=30;n<=35;n++)add('Amazing Spider-Man',1999,n,'616',2001,'J. Michael Straczynski','John Romita Jr.',JR);
 for(let n=1;n<=13;n++)add('Ultimate Spider-Man',2000,n,'1610',n<=2?2000:2001,'Brian Michael Bendis','Mark Bagley',US);
 for(const n of [1,2,3,4,6,7,11])add('Marvel Knights Spider-Man',2004,n,'616',n===11?2005:2004,'Mark Millar','Terry Dodson',MK);
 const key=i=>window.AracnotecaNarrative.key(window.AracnotecaNarrative.ref(i));
 function build({owned=[],wishlist=[],documents=[],read={},view=i=>i,date=i=>i.onSaleDate||''}={}){
  const byIssue=new Map(),profileMap=new Map(profiles.map(p=>[norm(p.name),p]));
  const put=(i,status,source='',extra=[],localKey='')=>{if(!i)return;const k=key(i);if(!k)return;let r=byIssue.get(k);if(!r){r={issue:{},status:'missing',extra:[],source:'',key:''};byIssue.set(k,r);}
   // No se copian títulos ni notas: solo campos estrictamente editoriales necesarios.
   for(const field of ['series','seriesYear','number','earth','year','writer','artist','onSaleDate'])if(String(i[field]??'').trim())r.issue[field]=String(i[field]);
   if(status==='owned'||(status==='wishlist'&&r.status!=='owned'))r.status=status;
   if(localKey&&status==='owned')r.key=localKey;
   if(source)r.source=source;r.extra.push(...extra);
  };
  for(const s of seed)put(s.issue,'missing',s.source,s.extra);
  for(const d of documents){const [series,seriesYear,number,earth]=d.ref||[];put({series,seriesYear,number,earth,...d.bibliography},'missing',d.bibliography?.onSaleSource||d.sources?.[0]||'');}
  for(const w of wishlist)put(view(w.issue),'wishlist',w.source||'');
  for(const g of owned)put(view(g.issue),'owned','',[],g.key);
  const creators=new Map(profiles.map(p=>[norm(p.name),{...p,roles:[...p.roles],works:[]}]));
  const ensure=(name,role)=>{const k=norm(name);if(!creators.has(k))creators.set(k,{name,roles:[],bio:'',sources:[],milestones:[],works:[]});const c=creators.get(k);if(!c.roles.includes(role))c.roles.push(role);return c;};
  for(const r of byIssue.values()){
   const i=r.issue;const credits=[...names(i.writer).map(name=>({name,role:'writer',detail:'Guion'})),...names(i.artist).map(name=>({name,role:'artist',detail:'Dibujo interior'})),...r.extra];
   const grouped=new Map();for(const cr of credits){const k=norm(cr.name)+'|'+cr.role;if(!grouped.has(k))grouped.set(k,{...cr,details:new Set()});grouped.get(k).details.add(cr.detail);}
   for(const cr of grouped.values()){const c=ensure(cr.name,cr.role);c.works.push({issue:i,role:cr.role,detail:[...cr.details].join(' · '),status:r.status,key:r.key,read:r.status==='owned'&&read[r.key]===true,date:date(i)||i.onSaleDate||'',source:cr.source||r.source});}
  }
  const cmp=(a,b)=>(a.date||((a.issue.year||a.issue.seriesYear||'9999')+'-12-31')).localeCompare(b.date||((b.issue.year||b.issue.seriesYear||'9999')+'-12-31'))||a.issue.series.localeCompare(b.issue.series,'es')||a.issue.number.localeCompare(b.issue.number,'es',{numeric:true});
  for(const c of creators.values())c.works.sort(cmp);
  return [...creators.values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
 }
 function identity(name){return norm(canonical(name));}
 function suggest(rows,role,raw=''){const used=new Set(names(raw).map(identity));return rows.filter(p=>p.roles.includes(role)&&!used.has(identity(p.name))).map(p=>p.name).sort((a,b)=>a.localeCompare(b,'es'));}
 function appendCredit(raw,name){const value=String(raw||'').trim();return names(value).some(n=>identity(n)===identity(name))?value:[value,canonical(name)].filter(Boolean).join('; ');}
 return {build,names,profiles,seed,identity,suggest,appendCredit};
})();
