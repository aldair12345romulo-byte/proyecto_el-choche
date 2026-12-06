// ============================================================
//  El Choche · App única: burbuja de perfil + dibujado
//  La burbuja (arriba a la derecha) pregunta si eres Cliente o parte de El Choche.
//  · Cliente → carta, carrito, seguimiento, historial y asistente virtual
//  · Personal → pide correo y contraseña y abre el panel de administración
// ============================================================
const KR='choche_rol';
const rol=()=>{try{return sessionStorage.getItem(KR)==='staff'?'staff':'cliente'}catch(e){return 'cliente'}};
const setRol=r=>{try{sessionStorage.setItem(KR,r)}catch(e){}};

const pf=document.createElement('div');pf.id='perfil';
pf.innerHTML='<button id="pf-btn" aria-haspopup="true" aria-expanded="false"></button><div id="pf-menu" hidden></div>';
document.body.appendChild(pf);
const pfBtn=$('#pf-btn'),pfMenu=$('#pf-menu');

function pfDraw(){
 const r=rol(),u=sesion(),staff=r=='staff';
 pfBtn.innerHTML=`<span class="av">${staff?'🧑‍🍳':'👤'}</span> ${staff?'Personal':'Cliente'} <small>▾</small>`;
 pfMenu.innerHTML=`<p class="pf-t">¿Quién eres?</p>
  <button class="pf-o ${!staff?'on':''}" data-r="cliente"><span>🍽️</span><b>Soy cliente</b><small>Ver la carta y hacer mi pedido</small></button>
  <button class="pf-o ${staff?'on':''}" data-r="staff"><span>🍗</span><b>Soy parte de El Choche</b><small>${u?'Sesión de '+esc(u.email):'Entrar con correo y contraseña'}</small></button>
  ${u?'<button class="pf-out" data-r="out">🚪 Cerrar sesión</button>':''}`;
}
const pfToggle=v=>{pfMenu.hidden=!v;pfBtn.setAttribute('aria-expanded',v)};
pfBtn.onclick=e=>{e.stopPropagation();pfToggle(pfMenu.hidden)};
pfMenu.onclick=e=>{
 const b=e.target.closest('[data-r]');if(!b)return;
 const r=b.dataset.r;pfToggle(false);
 if(r=='out')return Auth.logout();
 setRol(r);closeA();draw();scrollTo(0,0)};
addEventListener('click',e=>{if(!pf.contains(e.target))pfToggle(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!pfMenu.hidden){pfToggle(false);pfBtn.focus()}});

function draw(){
 const r=rol(),u=sesion();
 document.body.classList.toggle('out',r=='staff'&&!u);   // pantalla de acceso: sin menú lateral
 botWrap.hidden=r!='cliente';                            // el asistente es solo para clientes
 $('aside h1 small').textContent=r=='cliente'?'Carta digital':'Panel de Administración';
 document.title='El Choche · '+(r=='cliente'?'Carta digital':'Administración');
 pfDraw();
 if(r=='cliente'){
  const item=NAVC.find(n=>n[0]==S.tab.cliente)||NAVC[0];
  $('#nav').innerHTML=NAVC.map(n=>`<a class="${n[0]==item[0]?'on':''}" onclick="go('${n[0]}')">${n[1]}${n[0]=='carrito'&&ncart()?`<span class="cnt">${ncart()}</span>`:''}</a>`).join('');
  $('#m').innerHTML=`<h2>${item[1]}</h2>${VC[item[0]]()}<p><small>Prototipo con precios y stock de ejemplo · los datos se guardan en tu navegador.</small></p>`;
 }else if(!u){
  $('#nav').innerHTML='';$('#m').innerHTML=loginHTML();
 }else{
  const item=NAVA.find(n=>n[0]==S.tab.admin)||NAVA[0];
  $('#nav').innerHTML=NAVA.map(n=>`<a class="${n[0]==item[0]?'on':''}" onclick="go('${n[0]}')">${n[1]}</a>`).join('')
   +`<div class="sep">Sesión</div><a style="cursor:default;opacity:.8;font-size:12px">👤 ${esc(u.email)}</a><a onclick="Auth.logout()">🚪 Cerrar sesión</a><a onclick="A.reset()">↺ Reiniciar prototipo</a>`;
  $('#m').innerHTML=`<h2>${item[1]}</h2>${VA[item[0]]()}<p><small>Prototipo con precios y stock de ejemplo · los datos se guardan en tu navegador.</small></p>`;
 }
}
function go(k){S.tab[rol()=='staff'?'admin':'cliente']=k;save();closeA();draw();scrollTo(0,0)}
// Cambios hechos desde otra pestaña: refresca sin borrar lo que se esté escribiendo (login o Cuenta)
function onSync(){
 if(rol()=='staff'&&(!sesion()||S.tab.admin==='cuenta'))return;
 draw();toast('Datos actualizados')}
draw();
