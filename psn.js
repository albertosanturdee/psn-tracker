/* PSN Trophy Tracker - Fase 4: sincronizacion PSN, trofeos, actividad */
const DEFAULT_WORKER='https://psn-proxy.albertosanturder.workers.dev';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TY={bronze:['🥉','Bronce'],silver:['🥈','Plata'],gold:['🥇','Oro'],platinum:['💎','Platino']};
const RARE=['Ultra rara','Muy rara','Rara','Común'];
let TC=null,TROWS=[],TMAP={},BUSY=false,CANCEL=false;
const T={f:'todos',q:'',n:60,s:'rec'},S={per:'12'};
const FIL=[['todos','Todos'],['got','Conseguidos'],['pend','Pendientes'],['plat','Platino'],['hid','Ocultos'],['perd','Perdibles'],['onl','Online'],['col','Coleccionables'],['hard','Dificultad alta'],['prog','En progreso']];

/* ---------- IndexedDB (trofeos y metadatos manuales) ---------- */
const IDB={db:null,
 open(){return new Promise((res,rej)=>{if(this.db)return res(this.db);const r=indexedDB.open('psn_trophies',1);r.onupgradeneeded=()=>r.result.createObjectStore('t');r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)})},
 async get(k){const d=await this.open();return new Promise(res=>{const q=d.transaction('t').objectStore('t').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined)})},
 async set(k,v){const d=await this.open();return new Promise((res,rej)=>{const tx=d.transaction('t','readwrite');tx.objectStore('t').put(v,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})},
 async all(){const d=await this.open();return new Promise(res=>{const o={};const c=d.transaction('t').objectStore('t').openCursor();c.onsuccess=()=>{const x=c.result;if(x){o[x.key]=x.value;x.continue()}else res(o)};c.onerror=()=>res(o)})},
 async clear(){const d=await this.open();return new Promise(res=>{const tx=d.transaction('t','readwrite');tx.objectStore('t').clear();tx.oncomplete=res})}
};

/* ---------- toast ---------- */
function toast(m,ms){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top));background:#26262df0;border-radius:14px;padding:10px 14px;font-size:13px;z-index:99;display:none;backdrop-filter:blur(10px)';document.body.appendChild(e)}
 e.textContent=m;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',ms||3500)}

/* ---------- PSN: tokens y peticiones ---------- */
const WURL=()=>(localStorage.getItem('psn_worker')||DEFAULT_WORKER).replace(/\/$/,'');
async function psnToken(force){
 const exp=+sessionStorage.getItem('psn_exp')||0,a=sessionStorage.getItem('psn_access');
 if(!force&&a&&Date.now()<exp-60000)return a;
 const rt=localStorage.getItem('psn_refresh');if(!rt)throw new Error('No conectado: pega el NPSSO en ⚙️');
 const r=await fetch(WURL()+'/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:rt})});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error('Sesión caducada: vuelve a pegar el NPSSO en ⚙️');
 localStorage.setItem('psn_refresh',d.refreshToken||rt);sessionStorage.setItem('psn_access',d.accessToken);
 sessionStorage.setItem('psn_exp',Date.now()+(d.expiresIn||3600)*1000);return d.accessToken}
async function psnGet(path,svc){
 for(let i=0;i<4;i++){
  const a=await psnToken(i==1);
  const r=await fetch(WURL()+'/'+(svc||'trophy')+'/'+path,{headers:{Authorization:'Bearer '+a}});
  if(r.status==401&&i<2){sessionStorage.removeItem('psn_exp');continue}
  if(r.status==429){plog('PSN pide esperar… reintentando');await sleep(8000*(i+1));continue}
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error('PSN '+r.status+' '+((d.error&&d.error.message)||d.message||''));
  return d}
 throw new Error('PSN: demasiadas peticiones. Espera unos minutos y pulsa Sincronizar otra vez (continúa donde se quedó).')}
async function psnConnect(){
 const u=($('#p_url').value.trim()||DEFAULT_WORKER).replace(/\/$/,''),n=$('#p_npsso').value.trim();
 if(n.length!==64)return plog('El NPSSO debe tener 64 caracteres.');
 localStorage.setItem('psn_worker',u);plog('Conectando…');
 try{const r=await fetch(u+'/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({npsso:n})});
  const d=await r.json();if(!r.ok)return plog('Error '+r.status+': '+JSON.stringify(d));
  localStorage.setItem('psn_refresh',d.refreshToken);sessionStorage.setItem('psn_access',d.accessToken);
  sessionStorage.setItem('psn_exp',Date.now()+(d.expiresIn||3600)*1000);
  localStorage.setItem('psn_refresh_exp',Date.now()+(d.refreshTokenExpiresIn||0)*1000);
  $('#p_npsso').value='';plog('Conectado. Pulsa «Sincronizar ahora».')}
 catch(e){plog('Fallo de red: '+e.message)}}

/* ---------- Sincronizacion ---------- */
function plat(s){s=(s||'').toUpperCase();return s.includes('PS5')?'PS5':s.includes('PS4')?'PS4':s.includes('PS3')?'PS3':s.includes('VITA')?'Vita':(s||'PS4')}
function plog(m){const e=$('#p_out');if(e)e.textContent=m;toast(m,4000)}
async function syncProfile(){
 const s=await psnGet('users/me/trophySummary');
 db.profile={level:s.trophyLevel,progress:s.progress,tier:s.tier,e:s.earnedTrophies||{},at:new Date().toISOString()};
 const tot=Object.values(db.profile.e).reduce((a,b)=>a+b,0),day=db.profile.at.slice(0,10);
 db.hist=db.hist||[];const row={d:day,level:s.trophyLevel,total:tot,p:db.profile.e.platinum||0};
 const h=db.hist.find(x=>x.d==day);h?Object.assign(h,row):db.hist.push(row);save()}
async function syncTitles(){
 let off=0,all=[],total=0;
 while(true){
  const d=await psnGet('users/me/trophyTitles?limit=100&offset='+off);
  const part=d.trophyTitles||[];all.push(...part);total=d.totalItemCount||all.length;
  plog('Juegos: '+all.length+'/'+total);
  if(!part.length||d.nextOffset==null||all.length>=total)break;
  off=d.nextOffset;await sleep(300)}
 for(const t of all){
  const e=t.earnedTrophies||{},df=t.definedTrophies||{};let g=db.games.find(x=>x.psnId==t.npCommunicationId);
  const base={psnId:t.npCommunicationId,svc:t.npServiceName,name:t.trophyTitleName,plat:plat(t.trophyTitlePlatform),icon:t.trophyTitleIconUrl,
   b:e.bronze||0,s:e.silver||0,g:e.gold||0,p:e.platinum||0,tb:df.bronze||0,ts:df.silver||0,tg:df.gold||0,tp:df.platinum||0,
   lastUp:t.lastUpdatedDateTime||''};
  const any=(e.bronze||0)+(e.silver||0)+(e.gold||0)+(e.platinum||0)>0;
  base.last=any?(t.lastUpdatedDateTime||'').slice(0,10):'';
  if(g)Object.assign(g,base);else db.games.push({id:t.npCommunicationId,status:t.progress==100?'Completado':'Pendiente',...base})}
 for(const g of db.games)if(g.psnId&&isDone(g)&&g.status!='Abandonado')g.status='Completado';
 save();return all.length}
async function syncGameTrophies(g){
 const q='?npServiceName='+(g.svc||'trophy');
 const def=await psnGet('npCommunicationIds/'+g.psnId+'/trophyGroups/all/trophies'+q);
 const usr=await psnGet('users/me/npCommunicationIds/'+g.psnId+'/trophyGroups/all/trophies'+q);
 const um={};(usr.trophies||[]).forEach(t=>um[t.trophyId]=t);
 const list=(def.trophies||[]).map(t=>{const u=um[t.trophyId]||{};
  return{id:t.trophyId,n:t.trophyName||'',d:t.trophyDetail||'',type:t.trophyType,icon:t.trophyIconUrl,hid:!!t.trophyHidden,grp:t.trophyGroupId||'default',
   earned:!!u.earned,date:u.earnedDateTime||'',rare:u.trophyRare,rate:u.trophyEarnedRate}});
 await IDB.set('tr:'+g.psnId,list);
 const cnt=(a,ty)=>a.filter(t=>t.type==ty).length,cnE=(a,ty)=>a.filter(t=>t.type==ty&&t.earned).length;
 const bs=list.filter(t=>t.grp=='default');
 g.base={tb:cnt(bs,'bronze'),ts:cnt(bs,'silver'),tg:cnt(bs,'gold'),tp:cnt(bs,'platinum'),b:cnE(bs,'bronze'),s:cnE(bs,'silver'),g:cnE(bs,'gold'),p:cnE(bs,'platinum')};
 const ids=[...new Set(list.map(t=>t.grp))].filter(k=>k!='default').sort(),names={};
 if(ids.length){try{const gg=await psnGet('npCommunicationIds/'+g.psnId+'/trophyGroups'+q);(gg.trophyGroups||[]).forEach(x=>names[x.trophyGroupId]=x.trophyGroupName)}catch(e){}}
 g.dlc=ids.map(k=>{const a=list.filter(t=>t.grp==k);return{id:k,name:names[k]||('DLC '+k),e:a.filter(t=>t.earned).length,t:a.length,
  b:cnE(a,'bronze'),s:cnE(a,'silver'),g:cnE(a,'gold'),tb:cnt(a,'bronze'),ts:cnt(a,'silver'),tg:cnt(a,'gold')}});
 const pl=list.find(t=>t.type=='platinum'&&t.earned);if(pl)g.plDate=pl.date.slice(0,10);
 const pp=list.find(t=>t.type=='platinum');if(pp&&pp.rate){g.plRate=parseFloat(pp.rate);g.plRare=pp.rare}
 const ds=list.filter(t=>t.earned&&t.date).map(t=>t.date).sort();if(ds.length&&!g.startManual)g.start=ds[0].slice(0,10);
 g.nHidden=list.filter(t=>t.hid).length;g.trUp=g.lastUp||'x';g.v=2;
 if(isDone(g)&&g.status!='Abandonado')g.status='Completado';
 save();TC=null;return list}
const nn=s=>(s||'').replace(/[™®©]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function parseDur(s){const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(s||'');return m?(+(m[1]||0)*3600+ +(m[2]||0)*60+ +(m[3]||0)):0}
async function syncPlaytime(){
 let off=0,all=[];
 while(true){
  const d=await psnGet('users/me/titles?limit=200&offset='+off,'gamelist');const part=d.titles||[];all.push(...part);
  plog('Tiempo de juego: '+all.length+(d.totalItemCount?'/'+d.totalItemCount:''));
  if(!part.length||d.nextOffset==null||all.length>=(d.totalItemCount||0))break;off=d.nextOffset;await sleep(300)}
 const pc=t=>{const c=(t.category||'').toLowerCase();return c.includes('ps5')?'PS5':c.includes('ps4')?'PS4':''};
 let matched=0;
 for(const g of db.games){
  if(!g.psnId)continue;
  let ms=all.filter(t=>nn(t.name)==nn(g.name)&&pc(t)==g.plat);
  if(!ms.length){const x=all.filter(t=>nn(t.name)==nn(g.name));if(x.length==1&&(g.plat=='PS4'||g.plat=='PS5'))ms=x}
  if(!ms.length)continue;matched++;
  g.psnSecs=ms.reduce((a,t)=>a+parseDur(t.playDuration),0);g.plays=ms.reduce((a,t)=>a+(+t.playCount||0),0);
  g.firstPlayed=ms.map(t=>t.firstPlayedDateTime||'').filter(Boolean).sort()[0]||'';g.lastPlayed=ms.map(t=>t.lastPlayedDateTime||'').filter(Boolean).sort().pop()||''}
 db.playSync={at:new Date().toISOString(),total:all.length,matched};save()}
async function doSync(auto){
 if(BUSY)return;BUSY=true;CANCEL=false;
 try{
  plog('Sincronizando perfil…');await syncProfile();
  plog('Sincronizando juegos…');await syncTitles();
  try{plog('Sincronizando tiempo de juego…');await syncPlaytime()}catch(e){plog('Tiempo de juego no disponible: '+e.message);await sleep(1500)}
  const todo=db.games.filter(g=>g.psnId&&earned(g)>0&&(g.trUp!==(g.lastUp||'x')||g.v!==2));
  let i=0;
  for(const g of todo){
   if(CANCEL){plog('Cancelado. Pulsa Sincronizar para continuar.');break}
   i++;plog('Trofeos '+i+'/'+todo.length+': '+g.name);await syncGameTrophies(g);await sleep(350)}
  if(!CANCEL){db.lastSync=new Date().toISOString();save();plog('Sincronizado: '+db.games.filter(g=>g.psnId).length+' juegos.')}
 }catch(e){plog('Error: '+(navigator.onLine?e.message:'sin conexión; se muestran los datos guardados'))}
 BUSY=false;if(!$('#modal').innerHTML)render()}
function autoSync(){
 if(!localStorage.getItem('psn_refresh')||db.autoOff||!db.lastSync)return;
 if(Date.now()-new Date(db.lastSync).getTime()<30*60*1000)return;
 if(!navigator.onLine)return;doSync(true)}

/* ---------- Trofeos: filas, filtros, detalle ---------- */
function mkRows(g,list,meta){
 return list.map(t=>{const m=(meta&&meta[t.id])||{};const r={...t,gid:g.psnId,gname:g.name,plat:g.plat,key:g.psnId+':'+t.id,m};TMAP[r.key]=r;return r})}
async function allTrophies(force){
 if(TC&&!force)return TC;const o=await IDB.all();TROWS=[];TMAP={};
 for(const g of db.games){if(!g.psnId)continue;const l=o['tr:'+g.psnId];if(l)TROWS.push(...mkRows(g,l,o['meta:'+g.psnId]))}
 TC=true;return TROWS}
async function setMeta(gid,tid,patch){
 const k='meta:'+gid,m=(await IDB.get(k))||{};m[tid]=Object.assign(m[tid]||{},patch);await IDB.set(k,m);
 const r=TMAP[gid+':'+tid];if(r)r.m=m[tid]}
function trRow(t){
 const tags=(t.m.perd?' ⚠️perdible':'')+(t.m.onl?' 🌐online':'')+(t.m.col?' 🧩coleccionable':'')+(t.m.st&&t.m.st!='Pendiente'?' · '+t.m.st:'');
 const name=(t.hid&&!t.earned&&!t.n)?'Trofeo oculto':t.n;
 return `<div class="card row" onclick="trDetail('${t.key}')">${t.icon?`<img src="${esc(t.icon)}" loading="lazy" style="width:48px;height:48px;border-radius:8px;flex:none">`:''}<div style="flex:1;min-width:0"><div class="b">${TY[t.type]?TY[t.type][0]:''} ${esc(name)}${t.hid?' 🔒':''}</div><div class="mu" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.gname)}</div><div class="mu">${t.earned?'✅ '+t.date.slice(0,10):'⏳ Pendiente'}${t.rate?' · '+t.rate+'%'+(RARE[t.rare]?' ('+RARE[t.rare]+')':''):''}${tags}</div></div></div>`}
function trFilter(r){
 const q=T.q.toLowerCase();
 r=r.filter(t=>(!q||(t.n+' '+t.gname).toLowerCase().includes(q))&&({todos:1,got:t.earned,pend:!t.earned,plat:t.type=='platinum',hid:t.hid,perd:t.m.perd,onl:t.m.onl,col:t.m.col,hard:t.m.st=='Dificultad personal alta',prog:t.m.st=='En progreso'})[T.f]);
 if(T.s=='rec')r.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||a.gname.localeCompare(b.gname));
 else if(T.s=='rare')r.sort((a,b)=>(parseFloat(a.rate)||999)-(parseFloat(b.rate)||999));
 else r.sort((a,b)=>a.gname.localeCompare(b.gname)||a.id-b.id);
 return r}
function trophies2(){
 return counts()+`<input placeholder="Buscar trofeo o juego" value="${esc(T.q)}" oninput="T.q=this.value;T.n=60;drawTrophies()">
 <div class="chips">${FIL.map(f=>`<button class="${T.f==f[0]?'on':''}" onclick="T.f='${f[0]}';T.n=60;render()">${f[1]}</button>`).join('')}</div>
 <select onchange="T.s=this.value;drawTrophies()"><option value="rec" ${T.s=='rec'?'selected':''}>Más recientes</option><option value="rare" ${T.s=='rare'?'selected':''}>Más raros primero</option><option value="game" ${T.s=='game'?'selected':''}>Por juego</option></select>
 <div id="tl" class="mu" style="margin-top:8px">Cargando…</div>`}
async function loadTrophies(){await allTrophies();drawTrophies()}
function drawTrophies(){
 const el=$('#tl');if(!el)return;
 if(!TROWS.length){el.innerHTML='<div class="card">Aún no hay trofeos descargados. Ve a ⚙️ → «Sincronizar ahora», o abre un juego importado y pulsa «Descargar trofeos».</div>';return}
 const r=trFilter(TROWS);
 el.innerHTML=`<div class="mu" style="margin:0 4px 8px">${r.length} trofeos</div>`+r.slice(0,T.n).map(trRow).join('')+(r.length>T.n?`<button class="btn g" onclick="T.n+=60;drawTrophies()">Mostrar más</button>`:'')}
function trDetail(key){
 const t=TMAP[key];if(!t)return;const m=t.m||{};
 const st=t.earned?['Conseguido']:['Pendiente','En progreso','Dificultad personal alta'];
 modal(`<div class="row">${t.icon?`<img src="${esc(t.icon)}" style="width:72px;height:72px;border-radius:12px">`:''}<div><h2 style="margin:0">${TY[t.type]?TY[t.type][0]:''} ${esc(t.n||'Trofeo oculto')}</h2><div class="mu">${esc(t.gname)} · ${t.plat}</div></div></div>
 <div class="card">${esc(t.d||'Sin descripción')}</div>
 <div class="card mu">Categoría: ${TY[t.type]?TY[t.type][1]:t.type}<br>Estado: ${t.earned?'Conseguido el '+t.date.slice(0,10):'Pendiente'}<br>Oculto: ${t.hid?'Sí':'No'}<br>Rareza: ${t.rate?t.rate+'% de jugadores'+(RARE[t.rare]?' · '+RARE[t.rare]:''):'sin datos'}</div>
 <label>Seguimiento</label><select onchange="setMeta('${t.gid}',${t.id},{st:this.value})">${st.map(x=>`<option ${m.st==x?'selected':''}>${x}</option>`).join('')}</select>
 ${[['perd','⚠️ Perdible'],['onl','🌐 Online / requiere otros jugadores'],['col','🧩 Requiere coleccionables']].map(x=>`<label class="row" style="margin:8px 0;color:#fff;font-size:15px"><input type="checkbox" style="width:22px;height:22px;margin:0" ${m[x[0]]?'checked':''} onchange="setMeta('${t.gid}',${t.id},{${x[0]}:this.checked})">${x[1]}</label>`).join('')}
 <label>Notas personales</label><textarea onchange="setMeta('${t.gid}',${t.id},{note:this.value})">${esc(m.note||'')}</textarea>`)}
async function gameTrophies(id){
 const g=db.games.find(x=>x.id==id);
 if(!g.psnId)return modal(`<h2>${esc(g.name)}</h2><div class="card mu">Juego añadido a mano: no tiene lista de trofeos de PSN.</div>`);
 modal(`<h2>${esc(g.name)}</h2><button class="btn" onclick="dlGame('${id}')">Descargar / actualizar trofeos</button><div id="gt" style="margin-top:8px" class="mu">Cargando…</div>`);await showGT(g)}
async function showGT(g){
 const l=await IDB.get('tr:'+g.psnId),meta=await IDB.get('meta:'+g.psnId),el=$('#gt');if(!el)return;
 if(!l){el.textContent='Aún no descargados. Pulsa el botón de arriba.';return}
 const r=mkRows(g,l,meta);el.innerHTML=r.map(trRow).join('')}
async function dlGame(id){
 const g=db.games.find(x=>x.id==id);toast('Descargando trofeos…');
 try{await syncGameTrophies(g);await showGT(g);toast('Listo')}catch(e){toast('Error: '+e.message)}}

/* ---------- Inicio ---------- */
function home2(){
 const p=db.profile;
 const prof=p?`<div class="card"><div class="row"><div><div class="mu">Nivel de trofeos</div><div style="font-size:36px;font-weight:700">${p.level}</div></div><div style="flex:1;margin-left:14px"><div class="mu">Progreso al siguiente nivel: ${p.progress}%</div><div class="bar" style="margin-top:6px"><i style="width:${p.progress}%"></i></div><div class="mu" style="margin-top:6px">${db.lastSync?'Sincronizado: '+new Date(db.lastSync).toLocaleString('es-ES'):''}</div></div></div></div>`:'';
 return prof+home()+`<div class="card"><div class="b" style="margin-bottom:8px">Últimos trofeos</div><div id="lt" class="mu">Cargando…</div></div>`}
async function loadHome(){
 await allTrophies();const el=$('#lt');if(!el)return;
 const r=TROWS.filter(t=>t.earned&&t.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 el.innerHTML=r.length?r.map(trRow).join(''):'Sin trofeos descargados todavía.'}

/* ---------- Mis juegos ---------- */
function gameList(r){
 return r.map(g=>`<div class="card row" onclick="openGame('${g.id}')">${g.icon?`<img src="${esc(g.icon)}" loading="lazy" style="width:54px;height:54px;border-radius:10px;object-fit:cover;flex:none">`:''}<div style="flex:1;min-width:0"><div class="b">${esc(g.name)} ${g.demo?'<span class="pill demo">DEMO</span>':''}</div><div class="mu">${g.plat} · ${earned(g)}/${total(g)} · faltan ${total(g)-earned(g)} · ${pct(g)}%</div><div class="mu">${g.status} · ${diffLabel(g.diff)}${g.hmin||g.hmax?` · ${g.hmin||'?'}-${g.hmax||'?'} h`:''}</div></div>${plDone(g)?'🏆':''}</div>`).join('')||'<div class="mu" style="text-align:center;padding:30px">Sin juegos</div>'}
function openGame(id){
 const g=db.games.find(x=>x.id==id);
 modal(`<div class="row">${g.icon?`<img src="${esc(g.icon)}" style="width:84px;height:84px;border-radius:14px">`:''}<div><h2 style="margin:0">${esc(g.name)} ${g.demo?'<span class="pill demo">DEMO</span>':''}</h2><div class="mu">${g.plat} · ${hasPl(g)?'Con platino':'Sin platino'}${g.nHidden!=null?' · '+g.nHidden+' ocultos':''}</div></div></div>
 <div class="card row" style="margin-top:12px">${ring(pct(g))}<div>${earned(g)} de ${total(g)} trofeos<br><span class="mu">Pendientes: ${total(g)-earned(g)}</span></div></div>
 <div class="card"><div class="mu">Bronce ${g.b||0}/${g.tb||0} · Plata ${g.s||0}/${g.ts||0} · Oro ${g.g||0}/${g.tg||0} · Platino ${hasPl(g)?(g.p||0)+'/'+g.tp:'no tiene'}</div></div>
 <button class="btn" onclick="gameTrophies('${id}')">🏆 Ver trofeos del juego</button>
 <label>Estado</label><select onchange="upd('${id}','status',this.value)">${ST.map(x=>`<option ${g.status==x?'selected':''}>${x}</option>`)}</select>
 <label>Dificultad del platino (1-10): ${diffLabel(g.diff)}</label><input type="number" min="1" max="10" value="${g.diff||''}" placeholder="sin datos" onchange="upd('${id}','diff',this.value?+this.value:null)">
 <div class="grid2"><div><label>Horas mín. (guías)</label><input type="number" value="${g.hmin||''}" onchange="upd('${id}','hmin',this.value)"></div><div><label>Horas máx. (guías)</label><input type="number" value="${g.hmax||''}" onchange="upd('${id}','hmax',this.value)"></div>
 <div><label>Mis horas reales</label><input type="number" value="${g.myHours||''}" onchange="upd('${id}','myHours',this.value)"></div><div><label>Nº partidas</label><input type="number" value="${g.runs||''}" onchange="upd('${id}','runs',this.value)"></div>
 <div><label>Fecha de inicio</label><input type="date" value="${g.start||''}" onchange="upd('${id}','start',this.value);upd('${id}','startManual',1)"></div><div><label>Último trofeo</label><input type="date" value="${g.last||''}" onchange="upd('${id}','last',this.value)"></div>
 <div><label>Fecha platino</label><input type="date" value="${g.plDate||''}" onchange="upd('${id}','plDate',this.value)"></div></div>
 <label>Notas</label><textarea onchange="upd('${id}','notes',this.value)">${esc(g.notes||'')}</textarea>
 <label>URL de guía (la tuya)</label><input value="${esc(g.guide||'')}" onchange="upd('${id}','guide',this.value)">
 <div class="grid2"><a target="_blank" href="${guide(g.name)}" style="text-align:center;text-decoration:none;padding:10px;background:var(--card2);border-radius:12px;color:#fff">Buscar guía</a>${g.guide?`<a target="_blank" href="${esc(g.guide)}" style="text-align:center;padding:10px;background:var(--card2);border-radius:12px;color:#fff;text-decoration:none">Abrir mi guía</a>`:''}</div>
 <h3>Planificador</h3>${(g.phases||[]).map((p,i)=>`<div class="card row"><input type="checkbox" style="width:24px" ${p.done?'checked':''} onchange="togglePhase('${id}',${i})"><span style="flex:1;${p.done?'text-decoration:line-through;color:var(--mu)':''}">${esc(p.t)}</span><span onclick="delPhase('${id}',${i})">🗑</span></div>`).join('')}
 <button class="btn g" onclick="addPhase('${id}')">+ Añadir fase</button><br><br>
 ${g.psnId?'':`<button class="btn g" onclick="editGame('${id}')">Editar trofeos / datos</button>`}<button class="btn r" onclick="delGame('${id}')">Eliminar juego</button>`)}

/* ---------- Estadisticas: actividad ---------- */
function stats2(){return `<div class="card" id="act"><div class="mu">Cargando actividad…</div></div>`+stats()}
async function loadStats(){
 await allTrophies();const el=$('#act');if(!el)return;
 const got=TROWS.filter(t=>t.earned&&t.date);
 const lvl=db.profile?`<div class="b">Nivel PSN: ${db.profile.level}</div>`:'';
 const hist=(db.hist&&db.hist.length>1)?`<div class="mu" style="margin-top:6px">Evolución del nivel</div>${bars(db.hist.slice(-8).map(h=>[h.d.slice(5),h.level]))}`:'';
 if(!got.length){el.innerHTML=lvl+hist+'<div class="mu">Actividad: descarga los trofeos (⚙️ → Sincronizar) para ver estadísticas temporales.</div>';return}
 const days={},months={},years={};
 got.forEach(t=>{const d=t.date.slice(0,10);days[d]=(days[d]||0)+1;const m=d.slice(0,7);months[m]=(months[m]||0)+1;years[d.slice(0,4)]=(years[d.slice(0,4)]||0)+1});
 const now=new Date().toISOString(),mo=now.slice(0,7),yr=now.slice(0,4);
 const bm=Object.entries(months).sort((a,b)=>b[1]-a[1])[0],bd=Object.entries(days).sort((a,b)=>b[1]-a[1])[0];
 const ks=Object.keys(days).sort();let best=1,cur=1;
 for(let i=1;i<ks.length;i++){const diff=(Date.parse(ks[i])-Date.parse(ks[i-1]))/864e5;cur=diff==1?cur+1:1;if(cur>best)best=cur}
 const first=ks[0].slice(0,7);let ml=[];let y=+first.slice(0,4),m=+first.slice(5);
 while(true){const k=y+'-'+String(m).padStart(2,'0');ml.push([k,months[k]||0]);if(k>=mo)break;m++;if(m>12){m=1;y++}}
 if(S.per!='all')ml=ml.slice(-(+S.per));
 const mx=Math.max(1,...ml.map(x=>x[1]));
 el.innerHTML=lvl+`<div class="mu" style="margin:6px 0">Este mes: <b style="color:#fff">${months[mo]||0}</b> · Este año: <b style="color:#fff">${got.filter(t=>t.date.startsWith(yr)).length}</b></div>
 <div class="mu">Mes más activo: ${bm[0]} (${bm[1]})</div><div class="mu">Día con más trofeos: ${bd[0]} (${bd[1]})</div><div class="mu">Mayor racha de días seguidos: ${best}</div>
 <div class="row sp" style="margin-top:10px"><div class="b">Trofeos por mes</div><select style="width:110px" onchange="S.per=this.value;loadStats()">${[['6','6 meses'],['12','12 meses'],['all','Todo']].map(x=>`<option value="${x[0]}" ${S.per==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>
 <div style="display:flex;align-items:flex-end;gap:3px;height:90px;margin-top:6px">${ml.map(x=>`<div title="${x[0]}: ${x[1]}" style="flex:1;background:var(--blue);border-radius:3px 3px 0 0;height:${Math.max(2,x[1]/mx*100)}%"></div>`).join('')}</div>
 <div class="mu" style="font-size:10px;display:flex;justify-content:space-between"><span>${ml[0][0]}</span><span>${ml[ml.length-1][0]}</span></div>
 <div class="b" style="margin-top:10px">Comparación entre años</div>${bars(Object.entries(years).sort())}${hist}
 <div class="mu" style="margin-top:6px;font-size:11px">Basado en los trofeos descargados (${got.length}).</div>`}

/* ---------- Ajustes ---------- */
function openSettings(){
 const conn=!!localStorage.getItem('psn_refresh'),exp=+localStorage.getItem('psn_refresh_exp')||0;
 modal(`<h2>Perfil y ajustes</h2>
 <div class="card"><div class="b">Cuenta PSN</div>
 <div class="mu">${conn?'Conectado'+(exp?' · el token de renovación caduca el '+new Date(exp).toLocaleDateString('es-ES'):''):'No conectado'}${db.lastSync?'<br>Última sincronización: '+new Date(db.lastSync).toLocaleString('es-ES'):''}</div>
 <label>URL del Worker</label><input id="p_url" value="${esc(localStorage.getItem('psn_worker')||DEFAULT_WORKER)}">
 <label>NPSSO (64 caracteres; no se guarda)</label><input id="p_npsso" type="password" autocomplete="off">
 <button class="btn g" onclick="psnConnect()">Conectar / renovar sesión</button>
 <button class="btn" onclick="doSync(false)">Sincronizar ahora</button>
 <button class="btn g" onclick="CANCEL=true">Cancelar sincronización</button>
 <label class="row" style="margin:8px 0;color:#fff;font-size:15px"><input type="checkbox" style="width:22px;height:22px;margin:0" ${db.autoOff?'':'checked'} onchange="db.autoOff=!this.checked;save()">Sincronizar al abrir la app (cada 30 min)</label>
 <button class="btn g" onclick="localStorage.removeItem('psn_refresh');sessionStorage.clear();openSettings()">Desconectar</button>
 <pre id="p_out" class="mu" style="white-space:pre-wrap"></pre></div>
 <div class="card"><div class="b">Datos de demostración</div><div class="mu">Juegos ficticios marcados DEMO.</div><button class="btn g" onclick="loadDemo()">Cargar datos DEMO</button><button class="btn g" onclick="clearDemo()">Borrar datos DEMO</button></div>
 <div class="card"><div class="b">Copia de seguridad</div><div class="mu">Incluye juegos, wishlist, sesiones y tus notas/etiquetas de trofeos. Nunca incluye el NPSSO ni los tokens.</div><button class="btn" onclick="exportJSON()">Exportar JSON</button><label>Importar JSON (reemplaza los datos)</label><input type="file" accept=".json" onchange="importJSON(this.files[0])"></div>
 <div class="card"><button class="btn r" onclick="wipeAll()">Borrar todos los datos</button></div>`)}
async function wipeAll(){if(!confirm('¿Borrar TODOS los datos (juegos, trofeos, notas)?'))return;db=fresh();save();await IDB.clear();TC=null;closeM()}
async function exportJSON(){
 const o=await IDB.all(),tmeta={};for(const k in o)if(k.startsWith('meta:'))tmeta[k.slice(5)]=o[k];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...db,tmeta},null,1)],{type:'application/json'}));
 a.download='psn-tracker-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}
function importJSON(f){
 if(!f)return;const r=new FileReader();
 r.onload=async()=>{try{const d=JSON.parse(r.result);if(!d.games)throw 0;const tm=d.tmeta||{};delete d.tmeta;db={...fresh(),...d};save();
  for(const k in tm)await IDB.set('meta:'+k,tm[k]);TC=null;closeM();alert('Importado')}catch(e){alert('Archivo no válido')}};
 r.readAsText(f)}

/* ---------- render ---------- */
const AFTER={home:loadHome,trophies:loadTrophies,stats:loadStats};
function render(){
 nav();$('#title').textContent=TABS.find(t=>t[0]==tab)[2];
 $('#view').innerHTML=({home:home2,games,trophies:trophies2,wish,stats:stats2})[tab]();
 window.scrollTo(0,0);const a=AFTER[tab];if(a)a()}
render();autoSync();
