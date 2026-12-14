/* PSN Trophy Tracker - Extras: buscador RAWG, objetivos, recordatorios, perfil manual, guias */
const SITES=[['PSNProfiles','psnprofiles.com'],['PowerPyx','powerpyx.com'],['TrueTrophies','truetrophies.com'],['PlayStationTrophies','playstationtrophies.org']];
const gq=(name,site)=>'https://www.google.com/search?q='+encodeURIComponent(name+' platinum trophy guide'+(site?' site:'+site:''));
const lnk=(h,t)=>`<a target="_blank" rel="noopener" href="${esc(h)}" style="text-align:center;padding:10px;background:var(--card2);border-radius:12px;color:#fff;text-decoration:none;font-size:13px">${t}</a>`;
const guideLinks=name=>SITES.map(s=>lnk(gq(name,s[1]),s[0])).join('');
const cleanName=n=>(n||'').replace(/[™®©]/g,'').replace(/\s*\((PS\d|PlayStation[^)]*)\)/i,'').trim();
const normN=n=>cleanName(n).toLowerCase().replace(/[^a-z0-9]/g,'');
const todayS=()=>new Date().toISOString().slice(0,10);

/* ---------- RAWG ---------- */
async function rawg(path,params){
 const key=localStorage.getItem('rawg_key');if(!key)throw new Error('Falta la clave de RAWG (⚙️ → RAWG)');
 const u=new URL('https://api.rawg.io/api/'+path);u.searchParams.set('key',key);
 for(const k in params||{})u.searchParams.set(k,params[k]);
 const r=await fetch(u);if(!r.ok)throw new Error('RAWG '+r.status);return r.json()}
async function psParent(){
 let id=localStorage.getItem('rawg_ps');if(id)return id;
 const d=await rawg('platforms/lists/parents');const p=(d.results||[]).find(x=>/playstation/i.test(x.name));
 if(p){localStorage.setItem('rawg_ps',p.id);return p.id}return ''}
const psPlats=g=>(g.platforms||[]).map(p=>p.platform.name).filter(n=>/playstation|vita/i.test(n));
const platCode=n=>/5/.test(n)?'PS5':/4/.test(n)?'PS4':/3/.test(n)?'PS3':/vita/i.test(n)?'Vita':'PS4';
function openSearch(){
 modal(`<h2>Buscar juegos</h2><div class="row"><input id="rs_q" placeholder="Nombre del juego" onkeydown="if(event.key=='Enter')doSearch()"><button class="btn" style="width:90px" onclick="doSearch()">Buscar</button></div>
 <label class="row" style="margin:8px 0;color:#fff;font-size:15px"><input type="checkbox" id="rs_ps" style="width:22px;height:22px;margin:0" checked>Solo PlayStation</label>
 <div id="rs_r" class="mu">${localStorage.getItem('rawg_key')?'':'Necesitas una clave gratuita de RAWG: ⚙️ → «RAWG».'}</div>
 <div class="mu" style="margin-top:14px">Datos e imágenes de <a href="https://rawg.io" target="_blank" rel="noopener">RAWG</a></div>`)}
async function doSearch(){
 const q=$('#rs_q').value.trim(),el=$('#rs_r');if(!q)return;el.textContent='Buscando…';
 try{const p={search:q,page_size:20};if($('#rs_ps').checked){const id=await psParent();if(id)p.parent_platforms=id}
  const d=await rawg('games',p);
  el.innerHTML=(d.results||[]).map(g=>`<div class="card row" onclick="rawgDetail(${g.id})">${g.background_image?`<img src="${esc(g.background_image)}" loading="lazy" style="width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none">`:''}<div style="min-width:0"><div class="b">${esc(g.name)}</div><div class="mu">${g.released||'sin fecha'} · ${esc(psPlats(g).join(', ')||'—')}</div><div class="mu">${esc((g.genres||[]).map(x=>x.name).join(', '))}</div></div></div>`).join('')||'Sin resultados'}
 catch(e){el.textContent='Error: '+e.message+(navigator.onLine?'':' (sin conexión)')}}
let RD=null;
async function rawgDetail(id){
 modal('<div class="mu">Cargando…</div>');
 try{RD=await rawg('games/'+id)}catch(e){return modal('<div class="card">Error: '+esc(e.message)+'</div>')}
 const d=RD,pl=psPlats(d),owned=db.games.find(g=>normN(g.name)==normN(d.name));
 const dev=(d.developers||[]).map(x=>x.name).join(', '),gen=(d.genres||[]).map(x=>x.name).join(', ');
 modal(`${d.background_image?`<img src="${esc(d.background_image)}" style="width:100%;border-radius:16px;max-height:200px;object-fit:cover">`:''}
 <h2 style="margin:10px 0 2px">${esc(d.name)}</h2>
 <div class="mu">${d.released||'sin fecha'} · ${esc(pl.join(', ')||'sin plataformas PlayStation')}</div>
 <div class="card mu" style="margin-top:10px">Desarrolladora: ${esc(dev||'sin datos')}<br>Género: ${esc(gen||'sin datos')}<br>Platino: ${owned?(hasPl(owned)?'Sí':'No'):'consúltalo en las guías'}${owned?`<br>En tu cuenta: ${pct(owned)}% completado`:''}</div>
 <label>Plataforma</label><select id="rd_p">${(pl.length?pl:['PlayStation 4']).map(n=>`<option value="${platCode(n)}">${platCode(n)}</option>`).join('')}</select>
 <button class="btn" onclick="rdWish()">⭐ Añadir a mi wishlist</button>
 <button class="btn g" onclick="rdTrack()">📌 Añadir a mis juegos de seguimiento</button>
 ${owned?`<button class="btn g" onclick="gameTrophies('${owned.id}')">🏆 Ver mis trofeos de este juego</button>`:`<div class="mu" style="margin:8px 0">La lista de trofeos de juegos que no tienes no se puede descargar con esta conexión. Consúltala en las guías:</div>`}
 <div class="grid2">${guideLinks(d.name)}</div>
 <div class="mu" style="margin-top:14px">Datos e imágenes de <a href="https://rawg.io" target="_blank" rel="noopener">RAWG</a></div>`)}
function rdMeta(){const d=RD;return{name:cleanName(d.name),plat:$('#rd_p').value,cover:d.background_image||'',rawgId:d.id,genre:((d.genres||[])[0]||{}).name||'',dev:((d.developers||[])[0]||{}).name||'',rel:d.released||''}}
function rdWish(){const m=rdMeta();db.wish.push({id:uid(),added:new Date().toISOString(),prio:1,status:WST[0],diff:null,hours:'',guide:'',notes:'',...m});save();toast('Añadido a la wishlist')}
function rdTrack(){const m=rdMeta();db.games.push({id:uid(),status:'Pendiente',b:0,s:0,g:0,p:0,tb:0,ts:0,tg:0,tp:0,name:m.name,plat:m.plat,icon:m.cover,rawgId:m.rawgId,genre:m.genre,dev:m.dev,rel:m.rel,manual:1});save();toast('Añadido a Mis juegos (edita sus trofeos en la ficha)')}
async function rawgFill(id){
 const g=db.games.find(x=>x.id==id);
 try{const d=await rawg('games',{search:cleanName(g.name),page_size:1,search_precise:'true'});const r=(d.results||[])[0];
  if(!r)return toast('Sin resultados en RAWG');
  if(!confirm('¿Usar «'+r.name+'» ('+(r.released||'?')+') de RAWG?'))return;
  const x=await rawg('games/'+r.id);
  g.rawgId=x.id;g.rel=x.released||g.rel;g.dev=((x.developers||[])[0]||{}).name||g.dev;g.genre=((x.genres||[])[0]||{}).name||g.genre;if(!g.icon)g.icon=x.background_image;
  save();openGame(id);toast('Datos de RAWG añadidos')}catch(e){toast('Error: '+e.message)}}

/* ---------- Ficha de juego: guias y platino ---------- */
const _og=openGame;
openGame=function(id){
 _og(id);const g=db.games.find(x=>x.id==id);if(!g)return;const h3=document.querySelector('#modal h3');
 const html=`<div class="card"><div class="b" style="margin-bottom:6px">Guías y datos del platino</div><div class="mu" id="plrate">Cargando…</div>
 <div class="grid2" style="margin-top:8px">${guideLinks(g.name)}</div>
 <div class="mu" style="margin:6px 0">Son búsquedas en cada web: abre la guía que corresponda y pega su enlace en «URL de guía».</div>
 <div class="grid2"><div><label>Horas medias (guías)</label><input type="number" value="${g.havg||''}" onchange="upd('${id}','havg',this.value)"></div>
 <div><label>Género</label><input value="${esc(g.genre||'')}" onchange="upd('${id}','genre',this.value)"></div>
 <div><label>Desarrolladora</label><input value="${esc(g.dev||'')}" onchange="upd('${id}','dev',this.value)"></div>
 <div><label>Lanzamiento</label><input type="date" value="${g.rel||''}" onchange="upd('${id}','rel',this.value)"></div></div>
 <button class="btn g" onclick="rawgFill('${id}')">Rellenar género, fecha y desarrolladora con RAWG</button>${g.rawgId?'<div class="mu">Datos de <a href="https://rawg.io" target="_blank" rel="noopener">RAWG</a></div>':''}</div>`;
 if(h3)h3.insertAdjacentHTML('beforebegin',html);else document.querySelector('#modal .modal').insertAdjacentHTML('beforeend',html);
 loadPlRate(g)}
async function loadPlRate(g){
 const el=$('#plrate');if(!el)return;
 if(!g.psnId){el.textContent='Juego sin lista de trofeos de PSN.';return}
 const l=await IDB.get('tr:'+g.psnId),meta=(await IDB.get('meta:'+g.psnId))||{};
 if(!l){el.textContent='Descarga los trofeos del juego para ver el % de jugadores con platino y tus etiquetas.';return}
 const pl=l.find(t=>t.type=='platinum'),M=Object.values(meta);
 el.innerHTML=(pl&&pl.rate?`Platino: lo tiene el <b style="color:#fff">${pl.rate}%</b> de los jugadores${RARE[pl.rare]?' ('+RARE[pl.rare]+')':''}.<br>`:'Sin % de platino.<br>')+`Trofeos totales: ${l.length} · ocultos: ${l.filter(t=>t.hid).length}<br>Marcados por ti: ${M.filter(m=>m.perd).length} perdibles · ${M.filter(m=>m.onl).length} online · ${M.filter(m=>m.col).length} coleccionables`}

/* ---------- Wishlist con portada ---------- */
wish=function(){
 let r=db.wish.filter(w=>F.wstat=='Todos'||w.status==F.wstat);
 r.sort(F.wsort=='prio'?(a,b)=>b.prio-a.prio:F.wsort=='diff'?(a,b)=>(b.diff||0)-(a.diff||0):(a,b)=>b.added.localeCompare(a.added));
 return `<div class="grid2"><select onchange="F.wsort=this.value;render()">${[['prio','Prioridad'],['diff','Dificultad'],['date','Fecha añadido']].map(x=>`<option value="${x[0]}" ${F.wsort==x[0]?'selected':''}>${x[1]}</option>`)}</select>
 <select onchange="F.wstat=this.value;render()">${['Todos',...WST].map(x=>`<option ${F.wstat==x?'selected':''}>${x}</option>`)}</select></div>
 <button class="btn" onclick="editWish()">+ Añadir a wishlist</button><button class="btn g" onclick="openSearch()">🔍 Buscar juego (RAWG)</button>
 <div style="margin-top:8px">${r.map(w=>`<div class="card row" onclick="editWish('${w.id}')">${w.cover?`<img src="${esc(w.cover)}" loading="lazy" style="width:56px;height:56px;border-radius:10px;object-fit:cover;flex:none">`:''}<div style="min-width:0"><div class="b">${esc(w.name)}</div><div class="mu">${w.plat} · Prioridad ${PR[w.prio]} · ${w.status}</div><div class="mu">Dificultad ${w.diff?w.diff+'/10':'sin datos'}${w.hours?' · '+esc(w.hours):''}</div></div></div>`).join('')||'<div class="mu" style="text-align:center;padding:30px">Wishlist vacía</div>'}</div>`}

/* ---------- Objetivos ---------- */
const GF={type:'plat_year'};
const GT={plat_year:'Platinos en un año',trop_month:'Trofeos en un mes',game:'Completar un juego',plat_date:'Platino antes de una fecha'};
const lastDay=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).toISOString().slice(0,10);
function goalInfo(o){
 if(o.type=='plat_year'){const cur=db.games.filter(g=>g.plDate&&g.plDate.startsWith(o.year)).length;return{cur,max:+o.target,txt:`${cur}/${o.target} platinos en ${o.year}`,done:cur>=+o.target,dl:o.year+'-12-31'}}
 if(o.type=='trop_month'){const cur=TROWS.filter(t=>t.earned&&t.date.startsWith(o.month)).length;return{cur,max:+o.target,txt:`${cur}/${o.target} trofeos en ${o.month}`,done:cur>=+o.target,dl:lastDay(o.month)}}
 const g=db.games.find(x=>x.id==o.gid);if(!g)return{cur:0,max:1,txt:'Juego eliminado',done:false,dl:o.deadline||''};
 const done=o.type=='plat_date'?plDone(g):(pct(g)==100||g.status=='Completado');
 return{cur:earned(g),max:total(g)||1,txt:`${g.name}: ${earned(g)}/${total(g)} trofeos`,done,dl:o.deadline||''}}
const daysLeft=dl=>dl?Math.ceil((Date.parse(dl+'T23:59:59')-Date.now())/864e5):null;
function goalRow(o,manage){
 const i=goalInfo(o),dl=daysLeft(i.dl),p=Math.min(100,Math.round(i.cur/Math.max(1,i.max)*100));
 return `<div class="card"><div class="row sp"><div class="b">${i.done?'✅ ':''}${esc(GT[o.type])}</div>${manage?`<span onclick="delGoal('${o.id}')">🗑</span>`:''}</div><div class="mu">${esc(i.txt)}${dl!=null?` · ${dl>=0?'faltan '+dl+' días':'vencido'}`:''}</div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div>${manage&&i.dl?`<button class="btn g" onclick="goalIcs('${o.id}')">📅 Añadir recordatorio al calendario</button>`:''}</div>`}
function goalsCard(){return `<div class="card"><div class="row sp"><div class="b">🎯 Objetivos</div><span style="color:var(--blue)" onclick="openGoals()">Gestionar</span></div><div id="goalsL" class="mu" style="margin-top:6px">…</div></div>`}
function fillGoals(){const el=$('#goalsL');if(!el)return;const gs=db.goals||[];el.innerHTML=gs.length?gs.map(o=>{const i=goalInfo(o),p=Math.min(100,Math.round(i.cur/Math.max(1,i.max)*100));return `<div style="margin:8px 0"><div>${i.done?'✅ ':''}${esc(i.txt)}</div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join(''):'Sin objetivos. Pulsa «Gestionar» para crear uno.'}
async function openGoals(){
 await allTrophies();const t=GF.type,now=new Date().toISOString();
 const opts=db.games.filter(g=>!plDone(g)).sort((a,b)=>a.name.localeCompare(b.name)).map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('');
 const fields=t=='plat_year'?`<label>Nº de platinos</label><input type="number" id="go_t" value="5"><label>Año</label><input type="number" id="go_y" value="${now.slice(0,4)}">`
 :t=='trop_month'?`<label>Nº de trofeos</label><input type="number" id="go_t" value="100"><label>Mes</label><input type="month" id="go_m" value="${now.slice(0,7)}">`
 :`<label>Juego</label><select id="go_g">${opts}</select><label>Fecha límite${t=='game'?' (opcional)':''}</label><input type="date" id="go_d">`;
 modal(`<h2>Objetivos</h2>${(db.goals||[]).map(o=>goalRow(o,true)).join('')||'<div class="mu">Aún no tienes objetivos.</div>'}
 <h3>Nuevo objetivo</h3><select onchange="GF.type=this.value;openGoals()">${Object.entries(GT).map(x=>`<option value="${x[0]}" ${t==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>${fields}
 <button class="btn" onclick="addGoal()">Crear objetivo</button>`)}
function addGoal(){
 const t=GF.type,o={id:uid(),type:t};
 if(t=='plat_year'){o.target=+$('#go_t').value;o.year=$('#go_y').value}
 else if(t=='trop_month'){o.target=+$('#go_t').value;o.month=$('#go_m').value}
 else{o.gid=$('#go_g').value;o.deadline=$('#go_d').value;if(!o.gid)return alert('Elige un juego');if(t=='plat_date'&&!o.deadline)return alert('Pon una fecha límite')}
 if((t=='plat_year'||t=='trop_month')&&!o.target)return alert('Pon un número');
 db.goals=db.goals||[];db.goals.push(o);save();openGoals()}
function delGoal(id){db.goals=db.goals.filter(x=>x.id!=id);save();openGoals()}
function goalIcs(id){
 const o=db.goals.find(x=>x.id==id),i=goalInfo(o),d=i.dl.replace(/-/g,'');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PSN Trophy Tracker//ES','BEGIN:VEVENT','UID:'+o.id+'@psn-tracker','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+d,'SUMMARY:🎯 '+i.txt.replace(/[,;]/g,' '),
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Objetivo de trofeos','TRIGGER:-P1DT0H','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Objetivo de trofeos','TRIGGER:PT9H','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='objetivo.ics';a.click()}

/* ---------- Recordatorios ---------- */
function remItems(){
 const out=[];(db.goals||[]).forEach(o=>{const i=goalInfo(o),d=daysLeft(i.dl);if(!i.done&&d!=null&&d>=0&&d<=7)out.push(`🎯 ${i.txt} · faltan ${d} días`)});
 db.games.filter(g=>g.status=='Jugando'&&g.last).forEach(g=>{const d=Math.floor((Date.now()-Date.parse(g.last))/864e5);if(d>=21)out.push(`🎮 ${g.name}: ${d} días sin trofeos`)});
 return out.slice(0,5)}
function remBanner(){const r=remItems();return r.length?`<div class="card"><div class="b" style="margin-bottom:6px">🔔 Recordatorios</div>${r.map(x=>`<div class="mu">${esc(x)}</div>`).join('')}</div>`:''}
async function enableRem(){
 if(!('Notification' in window))return alert('Este navegador no admite notificaciones. Instala la app desde Safari en la pantalla de inicio (iOS 16.4+).');
 const p=await Notification.requestPermission();db.remind=db.remind||{};db.remind.on=p==='granted';save();openSettings();toast(p==='granted'?'Recordatorios activados':'Permiso denegado')}
function maybeNotify(){
 if(!db.remind||!db.remind.on||!('Notification' in window)||Notification.permission!=='granted'||db.remind.last==todayS())return;
 const r=remItems();if(!r.length||!navigator.serviceWorker)return;
 navigator.serviceWorker.ready.then(reg=>reg.showNotification('PSN Trophy Tracker',{body:r.join('\n'),icon:'icon-180.png'}));db.remind.last=todayS();save()}

/* ---------- Perfil manual ---------- */
function setAvatar(f){
 if(!f)return;const img=new Image();
 img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const s=Math.min(img.width,img.height);
  c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,128,128);db.me=db.me||{};db.me.avatar=c.toDataURL('image/jpeg',.8);save();openSettings()};
 img.src=URL.createObjectURL(f)}
const _os=openSettings;
openSettings=function(){
 _os();const h=document.querySelector('#modal h2');if(!h)return;const m=db.me||{},rem=db.remind||{};
 h.insertAdjacentHTML('afterend',`<div class="card"><div class="b">Mi perfil PSN (manual)</div><div class="mu">El ID y el avatar no se descargan de PSN (no hay endpoint verificado en el proxy). Ponlos a mano.</div>
 ${m.avatar?`<img src="${m.avatar}" style="width:64px;height:64px;border-radius:50%;margin-top:8px">`:''}
 <label>ID de PSN</label><input value="${esc(m.id||'')}" onchange="db.me=db.me||{};db.me.id=this.value;save()">
 <label>Avatar (foto o captura)</label><input type="file" accept="image/*" onchange="setAvatar(this.files[0])"></div>
 <div class="card"><div class="b">RAWG (buscador de juegos)</div><div class="mu">Clave gratuita en <a href="https://rawg.io/apidocs" target="_blank" rel="noopener">rawg.io/apidocs</a> (hasta 20.000 peticiones al mes; uso personal con atribución a RAWG). Se guarda solo en este iPhone.</div>
 <label>API key</label><input value="${esc(localStorage.getItem('rawg_key')||'')}" onchange="localStorage.setItem('rawg_key',this.value.trim());localStorage.removeItem('rawg_ps')"></div>
 <div class="card"><div class="b">Recordatorios</div><div class="mu">iOS no permite programar notificaciones desde una web: los avisos salen al abrir la app (una vez al día). Para alertas exactas usa «Añadir recordatorio al calendario» en cada objetivo.</div>
 <button class="btn ${rem.on?'g':''}" onclick="enableRem()">${rem.on?'Recordatorios activados (pulsa para revisar permiso)':'Activar notificaciones'}</button>
 ${rem.on?`<button class="btn g" onclick="db.remind.on=false;save();openSettings()">Desactivar</button>`:''}</div>`)}

/* ---------- Inicio y estadisticas ---------- */
const _h2=home2;
home2=function(){
 const m=db.me,card=m&&(m.id||m.avatar)?`<div class="card row">${m.avatar?`<img src="${m.avatar}" style="width:56px;height:56px;border-radius:50%">`:''}<div><div class="b" style="font-size:18px">${esc(m.id||'')}</div><div class="mu">Perfil PSN</div></div></div>`:'';
 return remBanner()+card+_h2()+goalsCard()}
const _lh=AFTER.home;AFTER.home=async()=>{await _lh();fillGoals()};
const _s2=stats2;
stats2=function(){
 const gen={};db.games.forEach(g=>{if(g.genre)gen[g.genre]=(gen[g.genre]||0)+1});
 const hs=db.games.filter(g=>+g.havg>0).sort((a,b)=>b.havg-a.havg).slice(0,8),hr=db.games.filter(g=>+g.myHours>0).sort((a,b)=>b.myHours-a.myHours).slice(0,8);
 return _s2()+`<div class="card"><div class="b">Juegos por género</div>${Object.keys(gen).length?bars(Object.entries(gen).sort((a,b)=>b[1]-a[1]).slice(0,8)):'<div class="mu">Sin datos: usa «Rellenar con RAWG» en la ficha de cada juego.</div>'}</div>
 <div class="card"><div class="b">Horas estimadas por juego (guías)</div>${hs.length?bars(hs.map(g=>[g.name.slice(0,10),+g.havg])):'<div class="mu">Sin datos: rellena «Horas medias» en cada juego.</div>'}
 <div class="b" style="margin-top:10px">Mis horas reales</div>${hr.length?bars(hr.map(g=>[g.name.slice(0,10),+g.myHours])):'<div class="mu">Sin datos.</div>'}</div>`}

/* ---------- arranque ---------- */

;(function(){const gear=document.querySelector('header button');if(!gear||document.getElementById('sbtn'))return;
 const d=document.createElement('div');d.style.cssText='display:flex;gap:16px;align-items:center';gear.before(d);
 const b=document.createElement('button');b.id='sbtn';b.textContent='🔍';b.style.cssText='all:unset;font-size:24px';b.onclick=openSearch;d.append(b,gear)})();
render();maybeNotify();
