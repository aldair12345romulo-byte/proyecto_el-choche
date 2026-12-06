// ============================================================
//  El Choche · Panel de Administración (solo personal de El Choche)
//  Acceso con correo y contraseña. Reportes, caja, inventario, cocina y cuenta.
//
//  OJO: es un prototipo sin servidor. Las cuentas viven en el navegador (localStorage)
//  y las contraseñas se guardan con hash + sal, nunca en texto plano. Para producción
//  la validación debe hacerse en un servidor (backend) con base de datos.
// ============================================================
const NAVA=[['rep','📊 Reportes'],['caja','💳 Caja'],['inv','📦 Inventario'],['coc','👨‍🍳 Cocina (KDS)'],['cuenta','👤 Cuenta']];

// ---------- SHA-256 (JS puro: funciona también abriendo el archivo sin servidor) ----------
function sha256(str){
 const rr=(v,a)=>(v>>>a)|(v<<(32-a));
 const by=new TextEncoder().encode(str),L=by.length*8,n=(((by.length+8)>>6)+1)*16,W=new Array(n).fill(0);
 by.forEach((x,i)=>W[i>>2]|=x<<(24-(i%4)*8));
 W[by.length>>2]|=0x80<<(24-(by.length%4)*8);W[n-1]=L;
 let H=[],K=[],pr=[];
 for(let c=2;K.length<64;c++)if(pr.every(q=>c%q)){pr.push(c);if(H.length<8)H.push((Math.pow(c,.5)%1)*4294967296|0);K.push((Math.pow(c,1/3)%1)*4294967296|0)}
 for(let o=0;o<n;o+=16){
  const w=W.slice(o,o+16);
  for(let i=16;i<64;i++){const s0=w[i-15],s1=w[i-2];w[i]=(w[i-16]+(rr(s0,7)^rr(s0,18)^(s0>>>3))+w[i-7]+(rr(s1,17)^rr(s1,19)^(s1>>>10)))|0}
  let [a,b,c,d,e,f,g,h]=H;
  for(let i=0;i<64;i++){
   const t1=h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i],t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c));
   h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
  H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)
 }
 return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')
}

// ---------- cuentas y sesión ----------
const KU='choche_users',KS='choche_sesion',KL='choche_lock';
const hashPw=(pw,salt)=>{let h=sha256(salt+':'+pw);for(let i=0;i<2000;i++)h=sha256(h+salt);return h};
const salt=()=>{const a=new Uint8Array(12);try{crypto.getRandomValues(a)}catch(e){for(let i=0;i<12;i++)a[i]=Math.random()*256}return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const getUsers=()=>{
 try{const u=JSON.parse(localStorage.getItem(KU));if(Array.isArray(u)&&u.length)return u}catch(e){}
 const s=salt(),u=[{nombre:'Administrador',email:'admin@elchoche.com',salt:s,hash:hashPw('Choche2026!',s)}];setUsers(u);return u};
const setUsers=u=>{try{localStorage.setItem(KU,JSON.stringify(u))}catch(e){}};
const sesion=()=>{try{const e=sessionStorage.getItem(KS);return e&&getUsers().find(u=>u.email==e)||null}catch(e){return null}};
const okMail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=id=>$('#'+id).value;

const Auth={
 login(ev){
  ev.preventDefault();
  const err=$('#lerr'),lk=JSON.parse(localStorage.getItem(KL)||'{"n":0,"t":0}');
  if(Date.now()<lk.t){err.textContent='Demasiados intentos. Espera '+Math.ceil((lk.t-Date.now())/1000)+' s.';return false}
  const mail=val('lm').trim().toLowerCase(),pw=val('lp');
  const u=getUsers().find(x=>x.email==mail);
  const ok=u&&hashPw(pw,u.salt)===u.hash;
  if(!ok){
   lk.n=(lk.n||0)+1;if(lk.n>=5){lk.t=Date.now()+30000;lk.n=0}
   localStorage.setItem(KL,JSON.stringify(lk));
   err.textContent='Correo o contraseña incorrectos.';$('#lp').value='';$('#lp').focus();return false}
  localStorage.removeItem(KL);sessionStorage.setItem(KS,u.email);S.tab.admin=S.tab.admin||'rep';draw();return false},
 logout(){sessionStorage.removeItem(KS);setRol('cliente');draw();scrollTo(0,0)},
 clave(){
  const u=sesion(),a=val('c0'),b=val('c1'),c=val('c2');
  if(hashPw(a,u.salt)!==u.hash)return toast('La contraseña actual no es correcta');
  if(b.length<8)return toast('La nueva contraseña debe tener al menos 8 caracteres');
  if(b!==c)return toast('Las contraseñas nuevas no coinciden');
  const us=getUsers(),x=us.find(z=>z.email==u.email);x.salt=salt();x.hash=hashPw(b,x.salt);setUsers(us);draw();toast('Contraseña actualizada')},
 nuevo(){
  const n=val('un').trim(),m=val('um').trim().toLowerCase(),p=val('up'),us=getUsers();
  if(!n)return toast('Escribe el nombre');
  if(!okMail(m))return toast('Escribe un correo válido');
  if(us.some(x=>x.email==m))return toast('Ese correo ya tiene cuenta');
  if(p.length<8)return toast('La contraseña debe tener al menos 8 caracteres');
  const s=salt();us.push({nombre:n,email:m,salt:s,hash:hashPw(p,s)});setUsers(us);draw();toast('Administrador agregado')},
 quitar(m){
  const us=getUsers();
  if(m==sesion().email)return toast('No puedes eliminar tu propia cuenta');
  if(us.length<2)return toast('Debe quedar al menos un administrador');
  if(!confirm('¿Eliminar el acceso de '+m+'?'))return;
  setUsers(us.filter(x=>x.email!=m));draw();toast('Cuenta eliminada')}
};

// ---------- acciones del negocio ----------
Object.assign(A,{
 next(n){const o=S.ord.find(x=>x.n==n),i=EST.indexOf(o.est);if(i<0||i>=EST.length-1)return;o.est=EST[i+1];o.hist=o.hist||[];o.hist.push({e:o.est,t:new Date().toLocaleString()});save();draw();toast('#'+n+' → '+o.est)},
 pay(n){const o=S.ord.find(x=>x.n==n),t=$('#tc'+n).value,d=$('#dc'+n).value.trim();
  if(t=='Factura'&&!/^\d{11}$/.test(d))return toast('La factura requiere un RUC de 11 dígitos');
  if(t=='Boleta'&&d&&!/^\d{8}$/.test(d))return toast('El DNI debe tener 8 dígitos');
  o.pago={m:$('#mp'+n).value,t,d,num:(t=='Boleta'?'B001-':'F001-')+String(n).padStart(6,'0')};save();draw();toast('Pago registrado · '+o.pago.num)},
 cierre(){S.cerrado={f:new Date().toLocaleString(),total:S.ord.filter(o=>o.pago).reduce((a,o)=>a+o.total,0)};save();draw();toast('Caja cerrada y arqueo registrado')},
 compra(k){const q=+prompt('Cantidad comprada de '+S.ins[k][0]+' ('+S.ins[k][1]+')');if(q>0){S.ins[k][2]+=q;save();draw();toast('Compra registrada')}},
 reset(){if(confirm('¿Reiniciar el prototipo? (borra pedidos, carrito, caja e inventario; las cuentas de administrador se conservan)')){S=mk();save();draw();toast('Prototipo reiniciado')}}
});

// ---------- pantallas ----------
const VA={
 rep(){
  const os=S.ord,byC={},byP={},byD={};
  os.forEach(o=>{byC[o.canal]=(byC[o.canal]||0)+o.total;o.items.forEach(i=>byP[nom(i.id)]=(byP[nom(i.id)]||0)+i.q);const d=o.fecha||'sin fecha';byD[d]=(byD[d]||0)+o.total});
  const bars=(d,f)=>{const m=Math.max(1,...Object.values(d));const ks=Object.keys(d).sort().reverse();return ks.length?ks.map(k=>`<div class="pr"><span style="width:200px">${k}</span><div class="bar" style="width:${d[k]/m*100}%"></div><b>${f(d[k])}</b></div>`).join(''):'<p>Aún no hay ventas.</p>'};
  const T=os.reduce((a,o)=>a+o.total,0),pg=os.filter(o=>o.pago);
  return `<div class="card"><div class="pr"><span><b>Pedidos:</b> ${os.length}</span><span><b>Vendido:</b> ${money(T)}</span><span><b>IGV 18%:</b> ${money(T-T/1.18)}</span><span><b>Ticket promedio:</b> ${os.length?money(T/os.length):money(0)}</span><span><b>Cobrados:</b> ${pg.length}/${os.length}</span></div></div>
  <h3>Ventas por día</h3>${bars(byD,money)}
  <h3>Ventas por canal</h3>${bars(byC,money)}
  <h3>Unidades por producto</h3>${bars(byP,v=>v)}
  <p><small>HU-11 / CUN-07: reportes de ventas por día, producto y canal. Los importes incluyen IGV.</small></p>`},
 caja(){
  const pe=S.ord.filter(o=>!o.pago),pg=S.ord.filter(o=>o.pago),T=pg.reduce((a,o)=>a+o.total,0);
  return `<h3>Pedidos por cobrar</h3>${pe.map(o=>`<div class="card pr" style="flex-wrap:wrap"><span><b>#${o.n}</b> ${o.canal}${o.mesa?' · Mesa '+o.mesa:''} · ${money(o.total)}</span><span><select id="mp${o.n}">${['Efectivo','Yape','Plin','Tarjeta'].map(x=>`<option>${x}</option>`).join('')}</select> <select id="tc${o.n}"><option>Boleta</option><option>Factura</option></select> <input id="dc${o.n}" placeholder="DNI / RUC" size="12"> <button class="b" onclick="A.pay(${o.n})">Cobrar</button></span></div>`).join('')||'<p>Sin pendientes.</p>'}
  <h3>Cierre de caja y arqueo</h3>${tb(['Comprobante','Pedido','Medio','Total','IGV 18%'],pg.map(o=>[o.pago.num,'#'+o.n,o.pago.m,money(o.total),money(o.total-o.total/1.18)]))}
  <p><b>Total del turno: ${money(T)}</b> ${['Efectivo','Yape','Plin','Tarjeta'].map(m=>`· ${m}: ${money(pg.filter(o=>o.pago.m==m).reduce((a,o)=>a+o.total,0))}`).join(' ')}</p>
  <button class="b" onclick="A.cierre()" ${pe.length||!pg.length?'disabled':''}>Cerrar caja</button> ${S.cerrado?`<p>✔ Turno cerrado ${S.cerrado.f} · ${money(S.cerrado.total)}</p>`:'<small>Cobra todos los pedidos para cerrar el turno.</small>'}
  <p><small>HU-06 / HU-07 / HU-10 · CUN-04 y CUN-07. Los pedidos llegan desde la carta digital de los clientes.</small></p>`},
 inv(){return tb(['Insumo','Stock','Mínimo','Estado',''],Object.entries(S.ins).map(([k,v])=>[v[0],v[2]+' '+v[1],v[3],v[2]<=v[3]?'<span class="alert">⚠ Stock mínimo</span>':'OK',`<button class="b g" onclick="A.compra('${k}')">Registrar compra</button>`]))+'<p><small>HU-08 / HU-09 · CUN-06: el stock se descuenta automáticamente según la receta de cada plato y alerta al llegar al mínimo.</small></p>'},
 coc(){
  const card=o=>`<div class="card"><b>#${o.n} · ${o.canal}${o.mesa?' · Mesa '+o.mesa:''}</b>${o.cli?'<br><small>'+esc(o.cli)+'</small>':''}<br><small>🕐 ${o.f||'—'}</small><ul>${o.items.map(i=>`<li>${i.q}× ${nom(i.id)}</li>`).join('')}</ul>${o.est!='Servido'?`<button class="b s" onclick="A.next(${o.n})">${o.est=='Registrado'?'Iniciar preparación':o.est=='En preparación'?'Marcar listo':(o.canal=='Delivery'?'Marcar entregado':'Marcar servido')}</button>`:`<span class="pill ok">✔ ${o.canal=='Delivery'?'Entregado':'Servido'}</span>`}</div>`;
  const col=e=>S.ord.filter(o=>o.est==e).map(card).join('')||'<small>—</small>';
  return `<p>Pantalla KDS: flujo <b>Registrado → En preparación → Listo → Servido</b> (HU-05 / CUN-05). Cada cambio se refleja al instante en el <b>Seguimiento</b> del cliente.</p><div class="kds">${EST.map(e=>`<div><h3 style="margin-top:0">${e}</h3>${col(e)}</div>`).join('')}</div>`},
 cuenta(){
  const me=sesion(),us=getUsers();
  return `<div class="card"><b>Mi cuenta</b><p>${esc(me.nombre)} · ${esc(me.email)}</p>
  <b>Cambiar contraseña</b>
  <div class="frm"><input id="c0" type="password" placeholder="Contraseña actual" autocomplete="current-password"><input id="c1" type="password" placeholder="Nueva contraseña (mín. 8 caracteres)" autocomplete="new-password"><input id="c2" type="password" placeholder="Repite la nueva contraseña" autocomplete="new-password"><button class="b" onclick="Auth.clave()">Guardar contraseña</button></div></div>
  <h3>Administradores con acceso</h3>
  ${tb(['Nombre','Correo',''],us.map(u=>[esc(u.nombre),esc(u.email),u.email==me.email?'<small>(tú)</small>':`<button class="b g" data-q="${esc(u.email)}" onclick="Auth.quitar(this.dataset.q)">Eliminar</button>`]))}
  <div class="card"><b>Agregar administrador</b>
  <div class="frm"><input id="un" placeholder="Nombre"><input id="um" type="email" placeholder="Correo" autocomplete="off"><input id="up" type="password" placeholder="Contraseña (mín. 8 caracteres)" autocomplete="new-password"><button class="b" onclick="Auth.nuevo()">Agregar</button></div></div>
  <p><small>Las cuentas se guardan en este navegador. Para uso real, conéctalas a un servidor.</small></p>`}
};

// ---------- pantalla de acceso ----------
const loginHTML=()=>`<div class="login-wrap"><form class="card login" onsubmit="return Auth.login(event)">
 <h1>🍗 El Choche</h1><p class="lsub">Panel de administración</p>
 <label for="lm">Correo</label><input id="lm" type="email" autocomplete="username" required autofocus>
 <label for="lp">Contraseña</label><input id="lp" type="password" autocomplete="current-password" required>
 <label class="chk"><input type="checkbox" onchange="$('#lp').type=this.checked?'text':'password'"> Mostrar contraseña</label>
 <button class="b" type="submit">Ingresar</button>
 <p id="lerr" class="alert" role="alert"></p>
 <button type="button" class="b g" onclick="setRol('cliente');draw()">Volver a la carta</button>
 <small>Acceso solo para el personal autorizado.</small></form></div>`;
