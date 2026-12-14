/* PSN Trophy Tracker - Diseño: cuadricula de portadas, barra flotante, iconos SVG, importar guia */
const IC={
 home:'<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/>',
 library:'<rect x="3.5" y="4" width="4" height="16" rx="1.2"/><rect x="9.5" y="4" width="4" height="16" rx="1.2"/><path d="M15.5 6.2l4 13.6"/>',
 gamepad:'<path d="M6.5 8h11a3.5 3.5 0 013.5 3.5v2.2a3 3 0 01-5.3 1.9L14.4 14h-4.8l-1.3 1.6A3 3 0 013 13.7v-2.2A3.5 3.5 0 016.5 8z"/><path d="M8 10.6v3M6.5 12.1h3"/><circle cx="15.6" cy="11.4" r=".7"/><circle cx="17.6" cy="13" r=".7"/>',
 trophy:'<path d="M8 4h8v5.2a4 4 0 01-8 0V4z"/><path d="M8 6H5.2a2 2 0 002.4 3.4M16 6h2.8a2 2 0 01-2.4 3.4"/><path d="M12 13.2V17M9 20h6M10 17h4"/>',
 bookmark:'<path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7V4z"/>',
 chart:'<path d="M5 20v-7M12 20V5M19 20v-10"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
 sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 xcircle:'<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
 archive:'<rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5.5 8.5V19h13V8.5M10 12.5h4"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 pause:'<path d="M9 6.5v11M15 6.5v11"/>',
 sort:'<path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3"/>'
};
const ic=(n,s,c)=>`<svg width="${s||20}" height="${s||20}" viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${IC[n]||''}</svg>`;
const NI={home:'home',games:'library',trophies:'trophy',wish:'bookmark',stats:'chart'};
const tyc=(c)=>`<span style="color:${c};display:inline-flex;vertical-align:-2px">${ic('trophy',15)}</span>`;
TY.bronze[0]=tyc('#cd7f32');TY.silver[0]=tyc('#c4c4cc');TY.gold[0]=tyc('#ffcc33');TY.platinum[0]=tyc('#8cd9ff');

(function(){const s=document.createElement('style');s.textContent=`
#app{background:radial-gradient(130% 50% at 50% -6%,rgba(0,112,209,.40),rgba(10,10,12,0) 64%),#0a0a0c}
.noglow #app{background:#0a0a0c}
#app header{background:transparent;padding:calc(env(safe-area-inset-top) + 12px) 20px 6px}
#app h1{font-size:34px;letter-spacing:-.6px}
.hb{display:flex;gap:10px}
.hb button{all:unset;width:46px;height:46px;border-radius:50%;background:rgba(22,22,34,.88);display:grid;place-items:center;color:#fff;border:1px solid rgba(255,255,255,.07)}
#app nav{display:block!important;background:transparent!important;border:0!important;padding:6px 14px calc(8px + env(safe-area-inset-bottom))!important}
.pn{display:flex;background:rgba(12,12,16,.97);border:1px solid rgba(255,255,255,.10);border-radius:34px;padding:6px;box-shadow:0 8px 30px rgba(0,0,0,.65)}
.pn button{flex:1;background:none;border:0;color:#8e8e99;display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 0;border-radius:28px;font-size:10px;font-weight:600}
.pn button.on{background:#fff;color:#000}
.tabs{display:flex;align-items:center;gap:4px;overflow-x:auto;padding:4px 0 2px;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{display:flex;align-items:center;gap:7px;padding:10px 11px;color:#8e8e99;white-space:nowrap;border-bottom:2px solid transparent;font-weight:600;font-size:16px}
.tab.on{color:#fff;border-bottom-color:#fff}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 10px}
.cv{position:relative;aspect-ratio:3/4;border-radius:18px;overflow:hidden;background:#1b1b20}
.cv img{width:100%;height:100%;object-fit:cover;display:block}
.cv .ph{width:100%;height:100%;display:grid;place-items:center;font-size:26px;font-weight:700;color:#4a4a58;background:linear-gradient(160deg,#20202a,#14141a)}
.bd{position:absolute;font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;background:rgba(0,0,0,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;gap:4px}
.cn{font-size:12.5px;font-weight:600;margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cm{font-size:11px;color:#8e8e99;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
.srch{border-radius:99px!important;margin:10px 0 14px!important}
.sortlab{display:flex;align-items:center;gap:4px;color:#8e8e99}
.sortlab select{all:unset;color:#8e8e99;font-size:15px;width:auto;padding:0}
`;document.head.appendChild(s);
 if(db.noGlow)document.body.classList.add('noglow')})();

nav=function(){$('#nav').innerHTML=`<div class="pn">${TABS.map(t=>`<button class="${t[0]==tab?'on':''}" onclick="go('${t[0]}')">${ic(NI[t[0]],22)}<span>${t[2]}</span></button>`).join('')}</div>`};
function addCtx(){tab=='wish'?editWish():editGame()}
function hdr(){const h=document.querySelector('header');if(!h)return;
 h.innerHTML=`<h1 id="title">${TABS.find(t=>t[0]==tab)[2]}</h1><div class="hb">${(tab=='games'||tab=='wish')?`<button onclick="addCtx()">${ic('plus',22)}</button>`:''}<button onclick="openSearch()">${ic('search',22)}</button><button onclick="openSettings()">${ic('sliders',22)}</button></div>`}
const _r3=render;
render=function(){hdr();_r3()};

/* ---------- utilidades de tarjeta ---------- */
const initials=n=>(n||'?').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const cover=(url,name,badges)=>`<div class="cv">${url?`<img src="${esc(url)}" loading="lazy" alt="">`:`<div class="ph">${esc(initials(name))}</div>`}${badges||''}</div>`;
function durTxt(g){return g.hmin&&g.hmax?`${g.hmin}-${g.hmax} h`:g.havg?`${g.havg} h`:g.hmax?`${g.hmax} h`:g.hmin?`${g.hmin}+ h`:''}
const metaLine=(d,df)=>[d?'⏱ '+d:'',df?'★ '+df+'/10':''].filter(Boolean).join(' · ');
function ownedOf(w){const k=nn(w.name);const c=db.games.filter(g=>g.psnId&&nn(g.name)==k);return c.find(g=>g.plat==w.plat)||c[0]}

/* ---------- Mis juegos ---------- */
const GTABS=[['all','library','Todos'],['play','gamepad','Jugando'],['back','archive','Pendientes'],['done','check','Completados'],['plat','trophy','Con platino'],['drop','xcircle','Pausa / abandono']];
F.gt=F.gt||'all';F.status='Todos';if(F.sort=='name')F.sort='last';
const TABOK={all:()=>1,play:g=>g.status=='Jugando'&&!isDone(g),back:g=>g.status=='Pendiente'&&!isDone(g),done:g=>isDone(g),plat:g=>plDone(g),drop:g=>g.status=='Pausado'||g.status=='Abandonado'};
function gamesFiltered(){
 const q=(F.q||'').toLowerCase();
 const r=db.games.filter(g=>TABOK[F.gt](g)&&(!q||g.name.toLowerCase().includes(q))&&(F.plat=='Todas'||g.plat==F.plat)&&({todos:1,plat:plDone(g),platpend:hasPl(g)&&!plDone(g),dlcpend:(g.dlc||[]).some(d=>d.e<d.t),d1:g.diff>=1&&g.diff<=4,d2:g.diff>=5&&g.diff<=6,d3:g.diff>=7,dn:!g.diff})[F.x||'todos']);
 const S={name:(a,b)=>a.name.localeCompare(b.name),pct:(a,b)=>baseP(b)-baseP(a),last:(a,b)=>(b.last||'').localeCompare(a.last||''),n:(a,b)=>total(b)-total(a),hrs:(a,b)=>(b.psnSecs||0)-(a.psnSecs||0),diff:(a,b)=>(b.diff||0)-(a.diff||0)};
 return r.sort(S[F.sort]||S.last)}
function gCard(g){
 const b=`${g.demo?'<span class="bd" style="top:8px;left:8px;background:#e08a00;color:#000">DEMO</span>':''}<span class="bd" style="left:8px;bottom:8px">${baseP(g)}%</span>${plDone(g)?`<span class="bd" style="right:8px;top:8px;color:#8cd9ff">${ic('trophy',14)}</span>`:''}`;
 return `<div onclick="openGame('${g.id}')">${cover(g.icon,g.name,b)}<div class="cn">${esc(g.name)}</div><div class="cm">${esc(metaLine(durTxt(g),g.diff))||'&nbsp;'}</div></div>`}
const gridG=r=>r.map(gCard).join('')||'<div class="mu" style="grid-column:1/-1;text-align:center;padding:40px">Sin juegos</div>';
games=function(){
 const r=gamesFiltered();
 return `<div class="tabs">${GTABS.map(t=>`<div class="tab ${F.gt==t[0]?'on':''}" onclick="F.gt='${t[0]}';render()">${ic(t[1],22)}${F.gt==t[0]?`<span>${t[2]}</span>`:''}</div>`).join('')}</div>
 <div class="row sp" style="margin:16px 2px 4px"><div><span class="b" style="font-size:21px">Juegos</span> <span class="mu" id="gc" style="font-size:21px;margin-left:6px">${r.length}</span></div>
 <div class="row" style="gap:16px"><span class="sortlab" onclick="gFilters()">${ic('sliders',16)} Filtros</span><label class="sortlab">${ic('sort',16)}<select onchange="F.sort=this.value;render()">${[['last','Reciente'],['name','A-Z'],['pct','% base'],['n','Nº trofeos'],['hrs','Horas'],['diff','Dificultad (guía)'],['rar','Platino más raro'],['plong','Platino más largo (horas PSN)']].map(x=>`<option value="${x[0]}" ${F.sort==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label></div></div>
 <input class="srch" placeholder="Buscar en tu biblioteca" value="${esc(F.q||'')}" oninput="F.q=this.value;drawGames()">
 <div id="gg" class="grid3">${gridG(r)}</div>
 <div class="mu" style="margin:14px 2px;font-size:11px">«Completado» = juego base al 100% (sin DLC). Las portadas de PSN son cuadradas y se recortan.</div>`};
function drawGames(){const r=gamesFiltered();const e=$('#gg');if(e)e.innerHTML=gridG(r);const c=$('#gc');if(c)c.textContent=r.length}
partial=drawGames;
function gFilters(){
 modal(`<h2>Filtros</h2><label>Plataforma</label><select onchange="F.plat=this.value">${['Todas','PS3','PS4','PS5','Vita'].map(x=>`<option ${F.plat==x?'selected':''}>${x}</option>`).join('')}</select>
 <label>Otros filtros</label><select onchange="F.x=this.value">${XF.map(x=>`<option value="${x[0]}" ${(F.x||'todos')==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>
 <button class="btn g" style="margin-top:12px" onclick="F.plat='Todas';F.x='todos';F.q='';closeM()">Quitar filtros</button>`)}

/* ---------- Wishlist ---------- */
const WTABS=[['Todos','library','Todos'],['Quiero platinar','bookmark','Quiero'],['Próximamente','clock','Próximamente'],['Actualmente jugando','gamepad','Jugando'],['En pausa','pause','En pausa'],['Platino conseguido','trophy','Platino'],['Descartado','xcircle','Descartado']];
if(!WTABS.some(t=>t[0]==F.wstat))F.wstat='Todos';
const hoursNum=t=>{const m=String(t||'').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:0};
function wFiltered(){
 const r=db.wish.filter(w=>F.wstat=='Todos'||w.status==F.wstat);
 const S={prio:(a,b)=>b.prio-a.prio,diff:(a,b)=>(b.diff||0)-(a.diff||0),dur:(a,b)=>hoursNum(b.hours)-hoursNum(a.hours),date:(a,b)=>b.added.localeCompare(a.added)};
 return r.sort(S[F.wsort]||S.prio)}
const PC=['#8e8e99','#ffb020','#ff5a5f'];
function wCard(w){
 const o=ownedOf(w);
 const b=`${o?`<span class="bd" style="left:8px;top:8px;color:#5dd68a">${ic('check',13)} Tuyo</span>`:''}<span class="bd" style="right:8px;top:8px;color:${PC[w.prio]}">${PR[w.prio]}</span>`;
 return `<div onclick="editWish('${w.id}')">${cover(w.cover,w.name,b)}<div class="cn">${esc(w.name)}</div><div class="cm">${esc(metaLine(w.hours,w.diff))||'&nbsp;'}</div></div>`}
wish=function(){
 const r=wFiltered();
 return `<div class="tabs">${WTABS.map(t=>`<div class="tab ${F.wstat==t[0]?'on':''}" onclick="F.wstat='${t[0]}';render()">${ic(t[1],22)}${F.wstat==t[0]?`<span>${t[2]}</span>`:''}</div>`).join('')}</div>
 <div class="row sp" style="margin:16px 2px 12px"><div><span class="b" style="font-size:21px">Juegos</span> <span class="mu" style="font-size:21px;margin-left:6px">${r.length}</span></div>
 <label class="sortlab">${ic('sort',16)}<select onchange="F.wsort=this.value;render()">${[['prio','Prioridad'],['diff','Dificultad'],['dur','Duración'],['date','Reciente']].map(x=>`<option value="${x[0]}" ${(F.wsort||'prio')==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label></div>
 <div class="grid3">${r.map(wCard).join('')||'<div class="mu" style="grid-column:1/-1;text-align:center;padding:40px">Wishlist vacía. Pulsa + o usa la lupa para buscar juegos.</div>'}</div>`};

/* ---------- Importar resumen de guia (texto pegado por ti) ---------- */
function parseGuide(t){
 const o={};let m;
 m=t.match(/difficulty\W{0,6}?(?:[^\d\n]{0,25})?(\d{1,2})\s*\/\s*10/i);if(m)o.diff=Math.min(10,+m[1]);
 m=t.match(/time to platinum\W*?(\d+(?:[.,]\d+)?)\s*(?:-|–|—|to)?\s*(\d+(?:[.,]\d+)?)?\s*(\+)?\s*(hours?|hrs?|h\b|minutes?|mins?)?\s*(\+)?/i);
 if(m){let a=+m[1].replace(',','.'),b=m[2]?+m[2].replace(',','.'):null;const mins=/^min/i.test(m[4]||'');if(mins){a=Math.round(a/6)/10;if(b)b=Math.round(b/6)/10}
  const plus=(m[3]||m[5])?'+':'';
  o.hmin=a;o.hmax=b||a;o.hours=b?`${a}-${b}${plus} h`:`${a}${plus} h`}
 m=t.match(/(?:minimum\s+(?:number\s+of\s+)?)?playthroughs?\W*?(\d+)/i);if(m)o.runs=+m[1];
 m=t.match(/missable trophies\W*?(\d+)/i);if(m)o.miss=+m[1];
 m=t.match(/online trophies\W*?(\d+)/i);if(m)o.online=+m[1];
 /* formato en español (p. ej. «Información General» de LaPS4) */
 if(o.diff==null){m=t.match(/dificultad(?:\s+del\s+platino)?\W*?(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*(?:sobre|\/|de)\s*10/i);
  if(m)o.diff=Math.min(10,m[2]?Math.round((+m[1]+ +m[2])/2):+m[1])}
 if(o.hmin==null){m=t.match(/duraci[oó]n(?:\s+estimada)?(?:\s+para\s+el\s+platino)?\W*?(\+)?\s*(\d+(?:[.,]\d+)?)\s*(?:-|–|—|a)?\s*(\d+(?:[.,]\d+)?)?\s*(\+)?\s*(horas?|h\b|minutos?|min\b)/i);
  if(m){let a=+m[2].replace(',','.'),b=m[3]?+m[3].replace(',','.'):null;if(/^min/i.test(m[5])){a=Math.round(a/6)/10;if(b)b=Math.round(b/6)/10}
   const plus=(m[1]||m[4])?'+':'';o.hmin=a;o.hmax=b||a;o.hours=b?`${a}-${b}${plus} h`:`${a}${plus} h`}}
 if(o.runs==null){m=t.match(/m[ií]nimo\s+de\s+partidas[^0-9\n]*?(\d+)/i);if(m)o.runs=+m[1]}
 if(o.miss==null&&/trofeos\s+perdibles\W*?no\b/i.test(t))o.miss=0;
 if(o.online==null&&/trofeos\s+online\W*?no\b/i.test(t))o.online=0;
 return o}
function guideCard(kind,id,name){
 const a='display:block;text-align:center;padding:10px;background:var(--card2);border-radius:12px;color:#fff;text-decoration:none;font-size:13px';
 return `<div class="card"><div class="b">Importar datos de una guía</div><div class="mu" style="margin:4px 0 8px">Abre la guía (PowerPyx, PSNProfiles u otra), copia las líneas de dificultad y duración («Estimated trophy difficulty / time to platinum», o «Dificultad del Platino / Duración estimada» en LaPS4) y pégalas aquí. No se descarga nada automáticamente.</div>
 <div class="grid2"><a target="_blank" rel="noopener" href="${gq(name,'powerpyx.com')}" style="${a}">Buscar en PowerPyx</a><a target="_blank" rel="noopener" href="${gq(name,'psnprofiles.com')}" style="${a}">Buscar en PSNProfiles</a></div>
 <a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(name+' guía trofeos site:laps4.com')}" style="${a};margin-top:8px">Buscar en LaPS4 (español)</a>
 <textarea id="gi_t" placeholder="Estimated trophy difficulty: 5/10&#10;Approximate amount of time to platinum: 20-25 hours"></textarea>
 <button class="btn" onclick="guideImport('${kind}','${id}')">Rellenar dificultad y duración</button></div>`}
function guideImport(kind,id){
 const o=parseGuide($('#gi_t').value||'');
 if(o.diff==null&&o.hmin==null)return alert('No encuentro dificultad ni horas en ese texto. Copia el bloque con «Estimated trophy difficulty» y «Approximate amount of time to platinum».');
 if(kind=='w'){const w=db.wish.find(x=>x.id==id);if(o.diff!=null)w.diff=o.diff;if(o.hours)w.hours=o.hours;if(o.runs!=null)w.runs=o.runs;if(o.miss!=null)w.miss=o.miss;if(o.online!=null)w.online=o.online;save();editWish(id)}
 else{const g=db.games.find(x=>x.id==id);if(o.diff!=null)g.diff=o.diff;if(o.hmin!=null){g.hmin=o.hmin;g.hmax=o.hmax}if(o.runs!=null)g.runs=o.runs;save();openGame(id)}
 toast('Datos de la guía aplicados')}
const _ew=editWish;
editWish=function(id){
 _ew(id);if(!id)return;const w=db.wish.find(x=>x.id==id),h=document.querySelector('#modal h2');if(!w||!h)return;
 const o=ownedOf(w);let html='';
 if(o)html+=`<div class="card"><div class="b" style="color:#5dd68a">✓ Ya lo tienes en tu biblioteca de PSN</div><div class="mu" style="margin:4px 0">${o.plat} · base ${baseE(o)}/${baseT(o)} (${baseP(o)}%)${dlcLeft(o)}</div><button class="btn" onclick="gameTrophies('${o.id}')">Ver lista de trofeos</button><button class="btn g" onclick="openGame('${o.id}')">Abrir ficha del juego</button></div>`;
 html+=guideCard('w',id,w.name)+((w.runs!=null||w.miss!=null||w.online!=null)?`<div class="card mu">Partidas mínimas: ${w.runs??'—'} · Perdibles: ${w.miss??'—'} · Online: ${w.online??'—'}</div>`:'');
 h.insertAdjacentHTML('afterend',html)};
const _og3=openGame;
openGame=function(id){
 _og3(id);const h3=document.querySelector('#modal h3'),g=db.games.find(x=>x.id==id);if(!h3||!g)return;
 h3.insertAdjacentHTML('beforebegin',guideCard('g',id,g.name)+((g.runs||g.miss)?'':''))};

/* ---------- Ajustes: degradado ---------- */
const _os3=openSettings;
openSettings=function(){
 _os3();const h=document.querySelector('#modal h2');if(!h)return;
 h.insertAdjacentHTML('afterend',`<div class="card"><div class="b">Aspecto</div><label class="row" style="margin:8px 0;color:#fff;font-size:15px"><input type="checkbox" style="width:22px;height:22px;margin:0" ${db.noGlow?'':'checked'} onchange="db.noGlow=!this.checked;save();document.body.classList.toggle('noglow',db.noGlow)">Degradado azul en el fondo</label></div>`)};

/* ---------- Datos automaticos de PSN: rareza del platino y horas reales ---------- */
async function loadRates(){
 try{const o=await IDB.all();let ch=0;
  db.games.forEach(g=>{const l=g.psnId&&o['tr:'+g.psnId];if(!l)return;const p=l.find(t=>t.type=='platinum');
   if(p&&p.rate&&g.plRate==null){g.plRate=parseFloat(p.rate);g.plRare=p.rare;ch++}});
  if(ch){save();render()}}catch(e){}}
const fmtRate=r=>r<10?r.toFixed(1).replace(/\.0$/,''):Math.round(r);
function gMeta(g){
 const a=durTxt(g)?'⏱ '+durTxt(g):(g.psnSecs?'▶ '+fmtH(g.psnSecs):'');
 const b=g.diff?'★ '+g.diff+'/10':(g.plRate!=null&&hasPl(g)?'◆ '+fmtRate(g.plRate)+'%':'');
 return [a,b].filter(Boolean).join(' · ')}
gCard=function(g){
 const b=`${g.demo?'<span class="bd" style="top:8px;left:8px;background:#e08a00;color:#000">DEMO</span>':''}<span class="bd" style="left:8px;bottom:8px">${baseP(g)}%</span>${plDone(g)?`<span class="bd" style="right:8px;top:8px;color:#8cd9ff">${ic('trophy',14)}</span>`:''}`;
 return `<div onclick="openGame('${g.id}')">${cover(g.icon,g.name,b)}<div class="cn">${esc(g.name)}</div><div class="cm">${esc(gMeta(g))||'&nbsp;'}</div></div>`};
const _gf=gamesFiltered;
gamesFiltered=function(){
 let r=_gf();
 if(F.sort=='rar')r=r.filter(g=>g.plRate!=null).sort((a,b)=>a.plRate-b.plRate);
 else if(F.sort=='plong')r=r.filter(g=>plDone(g)&&g.psnSecs).sort((a,b)=>b.psnSecs-a.psnSecs);
 return r};
const _g2=games;
games=function(){
 let h=_g2();
 return h.replace('Las portadas de PSN son cuadradas y se recortan.','◆ = % de jugadores con el platino (PSN) · ▶ = horas jugadas (PSN) · ⏱ y ★ = datos de guía que tú importas.')};
const _gfl=gFilters;
gFilters=function(){_gfl();const n=db.games.filter(g=>hasPl(g)&&!g.diff).length;
 document.querySelector('#modal h2').insertAdjacentHTML('afterend',`<button class="btn g" onclick="guideQueue()">Rellenar guías en cola (${n} sin dificultad)</button>`)};

/* ---------- Cola de guias (modo rapido, importacion manual) ---------- */
let GQ=0;
function guideQueue(){
 const list=db.games.filter(g=>hasPl(g)&&!g.diff).sort((a,b)=>(plDone(b)?1:0)-(plDone(a)?1:0)||a.name.localeCompare(b.name));
 if(!list.length)return modal('<h2>Cola de guías</h2><div class="card">No quedan juegos con platino sin dificultad.</div>');
 if(GQ>=list.length)GQ=0;const g=list[GQ];
 modal(`<h2>Cola de guías · ${GQ+1}/${list.length}</h2><div class="card row">${g.icon?`<img src="${esc(g.icon)}" style="width:56px;height:56px;border-radius:10px">`:''}<div><div class="b">${esc(g.name)}</div><div class="mu">${g.plat}${plDone(g)?' · platino conseguido':''}</div></div></div>`+guideCard('q',g.id,g.name)+`<button class="btn g" onclick="GQ++;guideQueue()">Saltar</button>`)}
const _gi=guideImport;
guideImport=function(kind,id){
 if(kind!='q')return _gi(kind,id);
 const o=parseGuide($('#gi_t').value||'');
 if(o.diff==null&&o.hmin==null)return alert('No encuentro dificultad ni horas en ese texto.');
 const g=db.games.find(x=>x.id==id);if(o.diff!=null)g.diff=o.diff;if(o.hmin!=null){g.hmin=o.hmin;g.hmax=o.hmax}if(o.runs!=null)g.runs=o.runs;save();guideQueue()};

/* ---------- Estadisticas: mis platinos ---------- */
const _s4=stats2;
stats2=function(){
 const P=db.games.filter(g=>plDone(g)),rar=P.filter(g=>g.plRate!=null).sort((a,b)=>a.plRate-b.plRate).slice(0,5),lon=P.filter(g=>g.psnSecs).sort((a,b)=>b.psnSecs-a.psnSecs).slice(0,5);
 const gd=P.filter(g=>g.diff).sort((a,b)=>b.diff-a.diff).slice(0,5);
 const li=(a,f)=>a.length?a.map((g,i)=>`<div class="row sp" style="padding:3px 0"><span>${i+1}. ${esc(g.name)}</span><span class="mu">${f(g)}</span></div>`).join(''):'<div class="mu">Sin datos todavía.</div>';
 return `<div class="card"><div class="b" style="margin-bottom:6px">Mis platinos más difíciles (rareza, PSN)</div>${li(rar,g=>fmtRate(g.plRate)+'% lo tiene')}
 <div class="b" style="margin:12px 0 6px">Mis platinos más largos (horas, PSN)</div>${li(lon,g=>fmtH(g.psnSecs))}
 ${gd.length?`<div class="b" style="margin:12px 0 6px">Más difíciles según guías importadas</div>${li(gd,g=>g.diff+'/10')}`:''}</div>`+_s4()};
loadRates();

render();
