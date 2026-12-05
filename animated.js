'use strict';
// Reference data only; personal progress belongs exclusively to app.js library.
// Episode numbering is original broadcast blocks, not segments or shorts.
const animatedCatalog=[
  {
    "id": "sm1967",
    "title": "Spider-Man",
    "years": "1967–1970",
    "earth": "6799",
    "credits": "Grantray-Lawrence / Krantz Films; Stan Lee (consultor T1), John Romita Sr. (consultor artístico T1), Ralph Bakshi (T2–3), Paul Soles (voz)",
    "seasons": [
      20,
      19,
      13
    ],
    "source": "https://www.epguides.com/SpiderMan_1967/",
    "notes": "52 emisiones, no los 77 segmentos.",
    "premiere": "1967-09-09",
    "ongoing": false,
    "titles": [
      [
        "The Power of Dr. Octopus / Sub-Zero for Spidey",
        "Where Crawls the Lizard / Electro the Human Lightning Bolt",
        "The Menace of Mysterio",
        "The Sky Is Falling / Captured by J. Jonah Jameson",
        "Never Step on a Scorpion / Sands of Crime",
        "Diet of Destruction / The Witching Hour",
        "Kilowatt Kaper / The Peril of Parafino",
        "Horn of the Rhino",
        "The One-Eyed Idol / Fifth Avenue Phantom",
        "The Revenge of Dr. Magneto / The Sinister Prime Minister",
        "The Night of the Villains / Here Comes Trubble",
        "Spider-Man Meets Dr. Noah Boddy / The Fantastic Fakir",
        "Return of the Flying Dutchman / Farewell Performance",
        "The Golden Rhino / Blueprint for Crime",
        "The Spider and the Fly / The Slippery Doctor Von Schlick",
        "The Vulture's Prey / The Dark Terrors",
        "The Terrible Triumph of Dr. Octopus / Magic Malice",
        "Fountain of Terror / Fiddler on the Loose",
        "To Catch a Spider / Double Identity",
        "Sting of the Scorpion / Trick or Treachery"
      ],
      [
        "The Origin of Spiderman",
        "King Pinned",
        "Swing City",
        "Criminals in the Clouds",
        "Menace from the Bottom of the World",
        "Diamond Dust",
        "Spiderman Battles the Molemen",
        "Phantom from the Depths of Time",
        "The Evil Sorcerer",
        "Vine",
        "Pardo Presents",
        "Cloud City of Gold",
        "Neptune's Nose Cone",
        "Home",
        "Blotto",
        "Thunder Rumble",
        "Spiderman Meets Skyboy",
        "Cold Storage",
        "To Cage a Spider"
      ],
      [
        "The Winged Thing / Conner's Reptiles",
        "Trouble with Snow / Spiderman vs. Desperado",
        "Sky Harbor / The Big Brainwasher",
        "The Vanishing Doctor Vespasian / The Scourge of the Scarf",
        "Super Swami / The Birth of Micro Man",
        "Knight Must Fall / The Devious Dr. Dumpty",
        "Up from Nowhere",
        "Rollarama",
        "Rhino / The Madness of Mysterio",
        "Revolt in the Fifth Dimension",
        "Specialists and Slaves",
        "Down to Earth",
        "Trip to Tomorrow"
      ]
    ],
    "dates": [
      [
        "1967-09-09",
        "1967-09-16",
        "1967-09-23",
        "1967-09-30",
        "1967-10-07",
        "1967-10-14",
        "1967-10-21",
        "1967-10-28",
        "1967-11-04",
        "1967-11-11",
        "1967-11-18",
        "1967-11-25",
        "1967-12-02",
        "1967-12-09",
        "1967-12-16",
        "1967-12-23",
        "1967-12-30",
        "1968-01-06",
        "1968-01-13",
        "1968-01-20"
      ],
      [
        "1968-09-14",
        "1968-09-21",
        "1968-09-28",
        "1968-10-05",
        "1968-10-12",
        "1968-10-19",
        "1968-10-26",
        "1968-11-02",
        "1968-11-09",
        "1968-11-16",
        "1968-11-23",
        "1968-11-30",
        "1968-12-07",
        "1968-12-14",
        "1968-12-21",
        "1968-12-28",
        "1969-01-04",
        "1969-01-11",
        "1969-01-18"
      ],
      [
        "1970-03-22",
        "1970-03-29",
        "1970-04-05",
        "1970-04-12",
        "1970-04-19",
        "1970-04-26",
        "1970-05-03",
        "1970-05-10",
        "1970-05-17",
        "1970-05-24",
        "1970-05-31",
        "1970-06-07",
        "1970-06-14"
      ]
    ]
  },
  {
    "id": "sm1981",
    "title": "Spider-Man",
    "years": "1981–1982",
    "earth": "8107",
    "credits": "Marvel Productions; Ted Schwartz (voz)",
    "seasons": [
      26
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-8107",
    "notes": "",
    "premiere": "1981-09-12",
    "ongoing": false
  },
  {
    "id": "friends1981",
    "title": "Spider-Man and His Amazing Friends",
    "years": "1981–1983",
    "earth": "8107",
    "credits": "Marvel Productions; Don Jurwich; Dan Gilvezan (voz)",
    "seasons": [
      13,
      3,
      8
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-8107",
    "notes": "Tierra de la serie televisiva; no confundir con su adaptación impresa Tierra-1983.",
    "premiere": "1981-09-12",
    "ongoing": false
  },
  {
    "id": "sm1994",
    "title": "Spider-Man: The Animated Series",
    "years": "1994–1998",
    "earth": "92131",
    "credits": "John Semper Jr.; Christopher Daniel Barnes (voz)",
    "seasons": [
      13,
      14,
      14,
      11,
      13
    ],
    "source": "https://en.wikipedia.org/wiki/List_of_Spider-Man:_The_Animated_Series_episodes",
    "notes": "",
    "premiere": "1994-11-19",
    "ongoing": false
  },
  {
    "id": "unlimited1999",
    "title": "Spider-Man Unlimited",
    "years": "1999–2001",
    "earth": "751263",
    "credits": "Michael Reaves; Larry Brody; Rino Romano (voz)",
    "seasons": [
      13
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-751263",
    "notes": "",
    "premiere": "1999-10-02",
    "ongoing": false
  },
  {
    "id": "new2003",
    "title": "Spider-Man: The New Animated Series",
    "years": "2003",
    "earth": "760207",
    "credits": "Mainframe Entertainment; Neil Patrick Harris (voz)",
    "seasons": [
      13
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-760207",
    "notes": "",
    "premiere": "2003-07-11",
    "ongoing": false
  },
  {
    "id": "spectacular2008",
    "title": "The Spectacular Spider-Man",
    "years": "2008–2009",
    "earth": "26496",
    "credits": "Greg Weisman; Victor Cook; Josh Keaton (voz)",
    "seasons": [
      13,
      13
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-26496",
    "notes": "",
    "premiere": "2008-03-08",
    "ongoing": false
  },
  {
    "id": "ultimate2012",
    "title": "Ultimate Spider-Man",
    "years": "2012–2017",
    "earth": "12041",
    "credits": "Brian Michael Bendis; Paul Dini; Drake Bell (voz)",
    "seasons": [
      26,
      26,
      26,
      26
    ],
    "source": "https://marvel.fandom.com/wiki/Earth-12041",
    "notes": "",
    "premiere": "2012-04-01",
    "ongoing": false
  },
  {
    "id": "marvel2017",
    "title": "Marvel's Spider-Man",
    "years": "2017–2020",
    "earth": "17628",
    "credits": "Kevin Shinick; Robbie Daymond (voz)",
    "seasons": [
      25,
      26,
      6
    ],
    "source": "https://thetvdb.com/series/marvels-spider-man",
    "notes": "57 episodios regulares; excluye los cortos de origen y el especial Sandman’s Last Stand, clasificado separadamente en algunas guías.",
    "premiere": "2017-08-19",
    "ongoing": false
  },
  {
    "id": "spidey2021",
    "title": "Spidey and His Amazing Friends",
    "years": "2021–actualidad",
    "earth": "21642",
    "credits": "Marvel Studios Animation; Becca Topol; Darren Bachynski; Mitch Stookey",
    "seasons": [
      25,
      29,
      30,
      19,
      6
    ],
    "source": "https://disneynow.com/show/03f2c0d6-967e-4868-929a-8f2089ce7a85",
    "notes": "En emisión: T5 incluye inicialmente seis episodios de 24 minutos verificados en DisneyNOW; total provisional, no exhaustivo.",
    "premiere": "2021-08-06",
    "ongoing": true
  },
  {
    "id": "friendly2025",
    "title": "Your Friendly Neighborhood Spider-Man",
    "years": "2025–actualidad",
    "earth": "86445",
    "credits": "Jeff Trammell; Hudson Thames (voz)",
    "seasons": [
      10
    ],
    "source": "https://www.disneyplus.com/browse/entity-b1417e49-48ad-4827-bfd6-94580ecbecd7",
    "notes": "En emisión. Segunda temporada anunciada para el 13/01/2027; aún no se cuenta.",
    "premiere": "2025-01-29",
    "ongoing": true
  }
];
function seriesEpisodeKey(id,s,e){return id+':'+s+':'+e;}
function cleanSeriesSeen(value){
 const out={};if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(const [k,v] of Object.entries(value))if(/^[a-z0-9-]+:[1-9][0-9]*:[1-9][0-9]*$/.test(k)&&typeof v==='boolean')out[k]=v;
 return out;
}
function seriesCounts(show,marks){
 const total=show.seasons.reduce((a,b)=>a+b,0);
 let seen=0;show.seasons.forEach((n,s)=>{for(let e=1;e<=n;e++)if(marks[seriesEpisodeKey(show.id,s+1,e)]===true)seen++;});
 return {total,seen,status:seen===0?'pending':seen===total&&!show.ongoing?'watched':'progress'};
}
function seriesSeasonKeys(show,s){return Array.from({length:show.seasons[s-1]||0},(_,i)=>seriesEpisodeKey(show.id,s,i+1));}
function renderAnimatedSeries(){
 const root=$('animatedList');if(!root)return;
 const open=new Set([...root.querySelectorAll('details[open]')].map(x=>x.dataset.animOpen));
 const marks=state.seriesSeen||{},q=norm($('animatedSearch').value),filter=$('animatedFilter').value,earth=$('animatedEarth').value;
 const earths=[...new Set(animatedCatalog.map(x=>x.earth))].sort((a,b)=>Number(a)-Number(b));
 $('animatedEarth').innerHTML='<option value="">Todas las Tierras</option>'+earths.map(e=>'<option value="'+esc(e)+'">Tierra-'+esc(e)+'</option>').join('');
 $('animatedEarth').value=earths.includes(earth)?earth:'';
 const all=animatedCatalog.map(show=>({show,...seriesCounts(show,marks)}));
 const totals=all.reduce((a,x)=>({seen:a.seen+x.seen,total:a.total+x.total,complete:a.complete+Number(x.status==='watched')}),{seen:0,total:0,complete:0});
 $('animatedStats').innerHTML=[[all.length,'Series'],[totals.complete,'Completas'],[totals.seen+'/'+totals.total,'Episodios vistos']].map(([v,t])=>'<div class="stat"><strong>'+esc(v)+'</strong><span>'+esc(t)+'</span></div>').join('');
 const visible=all.filter(({show,status})=>(!filter||filter===status)&&(!earth||earth===show.earth)&&(!q||q.split(/\s+/).every(t=>norm([show.title,show.years,'Tierra-'+show.earth,show.credits].join(' ')).includes(t))));
 root.innerHTML=visible.length?visible.map(({show,total,seen,status})=>{
 const key=show.id, label=status==='watched'?'Completa':status==='progress'?'En progreso':'Pendiente';
 const seasons=show.seasons.map((n,i)=>{const s=i+1,k=key+':'+s,keys=seriesSeasonKeys(show,s),done=keys.filter(k=>marks[k]===true).length;
 return '<details class="seriesBlock" data-anim-open="'+esc(k)+'"'+(open.has(k)?' open':'')+'><summary>Temporada '+s+'<small class="mapCounts">'+done+'/'+n+' vistos</small></summary><div class="actions seriesEditActions"><button type="button" class="secondary" data-anim-season="'+esc(key)+':'+s+'">'+(done===n?'Desmarcar temporada':'Marcar temporada')+'</button></div><div class="numberStrip">'+keys.map((ep,j)=>{const watched=marks[ep]===true, title=show.titles?.[i]?.[j], date=show.dates?.[i]?.[j], detail=[title,date].filter(Boolean).join(' · ');return '<button type="button" class="'+(watched?'ownedNumber':'secondary')+'" aria-pressed="'+watched+'" data-anim-episode="'+esc(ep)+'" title="'+esc(detail||'Episodio '+(j+1))+'" aria-label="'+esc('Temporada '+s+', episodio '+(j+1)+(detail?' · '+detail:'')+(watched?' · Visto':' · Pendiente'))+'">'+(j+1)+(watched?' ✓':'')+'</button>';}).join('')+'</div></details>';}).join('');
 return '<details class="panel collectionMap" data-anim-open="'+esc(key)+'"'+(open.has(key)?' open':'')+'><summary>'+esc(show.title+' ('+show.years+')')+'<small class="mapCounts">'+seen+'/'+total+' vistos · '+label+'</small></summary><p>'+esc('Tierra-'+show.earth+' · Estreno: '+show.premiere+' · '+show.seasons.length+' temporadas registradas')+'</p><p>'+esc(show.credits)+'</p><progress style="width:100%" value="'+seen+'" max="'+total+'" aria-label="Progreso de visualización"></progress>'+(show.notes?'<p class="muted">'+esc(show.notes)+'</p>':'')+'<p class="muted"><a href="'+esc(show.source)+'" target="_blank" rel="noopener noreferrer">Fuente de referencia</a></p>'+seasons+'</details>';
 }).join(''):'<div class="empty">No hay series con estos filtros.</div>';
}
function initAnimatedSeries(){
 const root=$('animatedList');if(!root)return;
 for(const id of ['animatedSearch','animatedFilter','animatedEarth'])$(id).addEventListener('input',renderAnimatedSeries);
 $('animatedToggle').onclick=()=>{const d=[...root.querySelectorAll('details')],expand=d.some(x=>!x.open);d.forEach(x=>x.open=expand);};
 root.onclick=async e=>{const b=e.target.closest('button[data-anim-episode],button[data-anim-season]');if(!b||root.dataset.busy==='yes')return;
 const id=b.dataset.animEpisode||b.dataset.animSeason,parts=id.split(':'),show=animatedCatalog.find(x=>x.id===parts[0]);if(!show)return;
 const keys=seriesSeasonKeys(show,Number(parts[1]));if(b.dataset.animEpisode&&!keys.includes(id))return;if(!keys.length)return;
 root.dataset.busy='yes';b.disabled=true;
 try{const next={...(state.seriesSeen||{})};if(b.dataset.animEpisode){next[id]=next[id]!==true;}else{const value=!keys.every(k=>next[k]===true);for(const k of keys)next[k]=value;}
 await save({...state,seriesSeen:next});}catch(err){toast(err.message);}finally{delete root.dataset.busy;b.disabled=false;}
 };
}
