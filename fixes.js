/* PSN Trophy Tracker - Correcciones: layout fijo, completados, DLC, proximo platino, horas PSN */
(function(){
 const st=document.createElement('style');
 st.textContent=`html,body{height:100%;overflow:hidden;background:#0a0a0c;overscroll-behavior:none}
 body{padding-top:0!important}
 #app{display:flex;flex-direction:column;height:100vh;height:100dvh;background:#0a0a0c}
 #app header{flex:none;background:#0a0a0c;padding-top:calc(env(safe-area-inset-top) + 10px)}
 #app main{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:24px;animation:none}
 #app nav{position:static!important;flex:none;background:#141418;backdrop-filter:none;-webkit-backdrop-filter:none;padding-bottom:calc(8px + env(safe-area-inset-bottom))}
 .modal{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#0a0a0c}`;
 document.head.appendChild(st);
 const app=document.createElement('div');app.id='app';document.body.prepend(app);
 app.append(document.querySelector('header'),document.querySelector('#view'),document.querySelector('#nav'));
 window.scrollTo=function(){const v=document.querySelector('#view');if(v)v.scrollTop=0};
})();

/* ---------- Mis juegos: filtros corregidos ---------- */
const effStatus=g=>isDone(g)?'Completado':g.status;
const XF=[['todos','Todos'],['plat','Con platino conseguido'],['platpend','Platino pendiente'],['dlcpend','DLC pendiente'],['d1','Dificultad 1-4'],['d2','Dificultad 5-6'],['d3','Dificultad 7-10'],['dn','Sin dificultad']];
F.x=F.x||'todos';
games=function(){
 const q=(F.q||'').toLowerCase();
 let r=db.games.filter(g=>(!q||g.name.toLowerCase().includes(q))&&(F.plat=='Todas'||g.plat==F.plat)&&(F.status=='Todos'||effStatus(g)==F.status)&&({todos:1,plat:plDone(g),platpend:hasPl(g)&&!plDone(g),dlcpend:(g.dlc||[]).some(d=>d.e<d.t),d1:g.diff>=1&&g.diff<=4,d2:g.diff>=5&&g.diff<=6,d3:g.diff>=7,dn:!g.diff})[F.x]);
 const S={name:(a,b)=>a.name.localeCompare(b.name),pct:(a,b)=>baseP(b)-baseP(a),last:(a,b)=>(b.last||'').localeCompare(a.last||''),n:(a,b)=>total(b)-total(a),hrs:(a,b)=>(b.psnSecs||0)-(a.psnSecs||0)};
 r.sort(S[F.sort]);
 return `<input placeholder="Buscar juego" value="${esc(F.q)}" oninput="F.q=this.value;partial()">
 <div class="grid2"><select onchange="F.plat=this.value;render()">${['Todas','PS3','PS4','PS5','Vita'].map(x=>`<option ${F.plat==x?'selected':''}>${x}</option>`)}</select>
 <select onchange="F.sort=this.value;render()">${[['name','A-Z'],['pct','% finalización'],['last','Último trofeo'],['n','Nº trofeos'],['hrs','Horas jugadas']].map(x=>`<option value="${x[0]}" ${F.sort==x[0]?'selected':''}>${x[1]}</option>`)}</select>
 <select onchange="F.status=this.value;render()">${['Todos',...ST].map(x=>`<option ${F.status==x?'selected':''}>${x}</option>`)}</select>
 <select onchange="F.x=this.value;render()">${XF.map(x=>`<option value="${x[0]}" ${F.x==x[0]?'selected':''}>${x[1]}</option>`)}</select></div>
 <div class="mu" style="margin:6px 4px">${r.length} juegos · «Completado» = juego base al 100% (sin contar DLC)</div>
 <button class="btn g" onclick="editGame()">+ Añadir juego manualmente</button><div id="gl" style="margin-top:8px">${gameList(r)}</div>`};
partial=function(){const q=(F.q||'').toLowerCase();$('#gl').innerHTML=gameList(db.games.filter(g=>!q||g.name.toLowerCase().includes(q)))};
gameList=function(r){
 return r.map(g=>`<div class="card row" onclick="openGame('${g.id}')">${g.icon?`<img src="${esc(g.icon)}" loading="lazy" style="width:54px;height:54px;border-radius:10px;object-fit:cover;flex:none">`:''}<div style="flex:1;min-width:0"><div class="b">${esc(g.name)} ${g.demo?'<span class="pill demo">DEMO</span>':''}</div><div class="mu">${g.plat} · base ${baseE(g)}/${baseT(g)} (${baseP(g)}%)${dlcLeft(g)}</div><div class="mu">${effStatus(g)} · ${diffLabel(g.diff)}${g.psnSecs?' · ⏱ '+fmtH(g.psnSecs):''}</div></div>${plDone(g)?'🏆':''}</div>`).join('')||'<div class="mu" style="text-align:center;padding:30px">Sin juegos</div>'};

/* ---------- Trofeos: grupos DLC ---------- */
const _mk=mkRows;
mkRows=function(g,list,meta){
 const rows=_mk(g,list,meta);
 rows.forEach(t=>{if(t.grp&&t.grp!='default'){const d=(g.dlc||[]).find(x=>x.id==t.grp);t.gname=g.name+' · DLC: '+(d?d.name:t.grp)}});
 return rows};
FIL.push(['dlc','Solo DLC']);
const _tf=trFilter;
trFilter=function(r){if(T.f=='dlc'){const f=T.f;T.f='todos';const o=_tf(r.filter(t=>t.grp&&t.grp!='default'));T.f=f;return o}return _tf(r)};

/* ---------- Ficha: base, DLC, horas, proximo platino ---------- */
const _og2=openGame;
openGame=function(id){
 _og2(id);const g=db.games.find(x=>x.id==id);if(!g)return;
 const first=document.querySelector('#modal button.btn');if(!first)return;
 const dl=(g.dlc||[]).map(d=>`<div class="row sp" style="padding:3px 0"><span>${esc(d.name)}</span><span class="mu">${d.e}/${d.t}</span></div>`).join('');
 const html=`<div class="card"><div class="b">Juego base (cuenta para el platino)</div>
 <div class="row" style="margin:8px 0">${ring(baseP(g))}<div>${baseE(g)} de ${baseT(g)} trofeos<br><span class="mu">Faltan ${baseT(g)-baseE(g)} para el 100% del juego base</span></div></div>
 ${g.base?`<div class="mu">Bronce ${g.base.b}/${g.base.tb} · Plata ${g.base.s}/${g.base.ts} · Oro ${g.base.g}/${g.base.tg} · Platino ${g.base.tp?g.base.p+'/'+g.base.tp:'no tiene'}</div>`:'<div class="mu">Descarga los trofeos para separar base y DLC.</div>'}</div>
 ${dl?`<div class="card"><div class="b" style="margin-bottom:4px">DLC (no cuentan para el platino)</div>${dl}</div>`:''}
 <div class="card"><div class="b">Tiempo de juego (PSN)</div><div class="mu">${g.psnSecs?`<b style="color:#fff">${fmtH(g.psnSecs)}</b> jugadas · ${g.plays||0} veces iniciado${g.firstPlayed?'<br>Primera vez: '+g.firstPlayed.slice(0,10):''}${g.lastPlayed?' · Última: '+g.lastPlayed.slice(0,10):''}`:'Sin datos de PSN (solo PS4/PS5, o aún no sincronizado).'}</div></div>
 ${hasPl(g)&&!plDone(g)?`<button class="btn ${db.nextGid==g.id?'g':''}" onclick="setNext('${g.id}')">${db.nextGid==g.id?'✅ Es tu próximo platino':'🎯 Marcar como próximo platino'}</button>`:''}`;
 first.insertAdjacentHTML('beforebegin',html)};

/* ---------- Proximo platino elegido ---------- */
function pickNext(){
 modal(`<h2>Próximo platino</h2><input placeholder="Buscar juego" oninput="pickList(this.value)"><div id="pk" style="margin-top:8px"></div>${db.nextGid?'<button class="btn g" onclick="setNext(null)">Quitar selección</button>':''}`);pickList('')}
function pickList(q){
 q=(q||'').toLowerCase();
 const r=db.games.filter(g=>(hasPl(g)||g.manual)&&!plDone(g)&&(!q||g.name.toLowerCase().includes(q))).sort((a,b)=>baseP(b)-baseP(a)||a.name.localeCompare(b.name)).slice(0,60);
 $('#pk').innerHTML=r.map(g=>`<div class="card row" onclick="setNext('${g.id}')">${g.icon?`<img src="${esc(g.icon)}" style="width:44px;height:44px;border-radius:8px;flex:none">`:''}<div style="flex:1;min-width:0"><div class="b">${esc(g.name)}</div><div class="mu">${g.plat} · base ${baseE(g)}/${baseT(g)} (${baseP(g)}%)</div></div></div>`).join('')||'<div class="mu">Sin juegos con platino pendiente.</div>'}
function setNext(id){db.nextGid=id;save();closeM()}

/* ---------- Estadisticas: horas PSN ---------- */
const _s3=stats2;
stats2=function(){
 const P=db.games.filter(g=>g.psnSecs>0),tot=P.reduce((a,g)=>a+g.psnSecs,0),top=[...P].sort((a,b)=>b.psnSecs-a.psnSecs);
 const pls=P.filter(plDone).sort((a,b)=>a.psnSecs-b.psnSecs);
 const card=P.length?`<div class="card"><div class="b">Tiempo de juego (PSN)</div>
 <div class="mu" style="margin:6px 0">Total: <b style="color:#fff">${fmtH(tot)}</b> en ${P.length} juegos · media por juego: ${fmtH(tot/P.length)}</div>
 <div class="mu">Más horas: ${esc(top[0].name)} (${fmtH(top[0].psnSecs)})</div>
 ${pls.length?`<div class="mu">Media por platino: ${fmtH(pls.reduce((a,g)=>a+g.psnSecs,0)/pls.length)} · más rápido: ${esc(pls[0].name)} (${fmtH(pls[0].psnSecs)}) · más largo: ${esc(pls[pls.length-1].name)} (${fmtH(pls[pls.length-1].psnSecs)})</div>`:''}
 <div style="margin-top:8px">${bars(top.slice(0,8).map(g=>[g.name.slice(0,10),Math.round(g.psnSecs/3600)]))}</div>
 <div class="mu" style="font-size:11px;margin-top:6px">Horas totales según PSN, incluidas las posteriores al platino. Solo PS4 y PS5.</div></div>`:`<div class="card mu">Tiempo de juego de PSN: sin datos todavía (sincroniza tras actualizar el Worker).</div>`;
 return card+_s3()};
render();
