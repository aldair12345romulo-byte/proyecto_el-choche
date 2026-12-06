// ============================================================
//  El Choche · Parte del cliente
//  Carta, carrito, seguimiento, historial y asistente virtual.
// ============================================================
const NAVC=[['carta','🍗 Carta'],['carrito','🛒 Carrito'],['seg','📍 Seguimiento'],['hist','🧾 Historial']];
// ---------- acciones del cliente ----------
Object.assign(A,{
 add(id){S.cart[id]=(S.cart[id]||0)+1;save();draw()},
 sub(id){if(--S.cart[id]<=0)delete S.cart[id];save();draw()},
 del(id){delete S.cart[id];save();draw();toast('Producto retirado del carrito')},
 clear(){S.cart={};save();draw();toast('Carrito vaciado')},
 fld(k,v){S[k]=v;save()},                 // guarda el campo sin redibujar (no pierde el foco)
 canal(v){S.canal=v;save();draw()},
 send(){
  const c=S.canal;
  if(!ncart())return toast('El carrito está vacío');
  if(c=='Salón'&&!S.mesa.trim())return toast('Indica el número de mesa');
  if(c=='Delivery'&&!S.cli.trim())return toast('Indica cliente y dirección');
  const items=Object.entries(S.cart).map(([id,q])=>({id:+id,q}));
  for(const it of items){const p=P.find(x=>x[0]==it.id);for(const[k,v]of Object.entries(p[4]))if(S.ins[k][2]<v*it.q)return toast('Stock insuficiente de '+S.ins[k][0])}
  items.forEach(it=>{const p=P.find(x=>x[0]==it.id);for(const[k,v]of Object.entries(p[4]))S.ins[k][2]=+(S.ins[k][2]-v*it.q).toFixed(2)});
  const d=new Date();
  S.ord.push({n:++S.n,canal:c,mesa:S.mesa.trim(),cli:S.cli.trim(),items,total:tot(),est:'Registrado',pago:null,f:d.toLocaleString(),fecha:iso(d),hist:[{e:'Registrado',t:d.toLocaleString()}]});
  S.cart={};S.mesa='';S.cli='';S.tab.cliente='seg';save();draw();toast('Pedido #'+S.n+' enviado a cocina')
 }
});
// ---------- pantallas ----------
const VC={
 carta(){
  const cats=[...new Set(P.map(p=>p[2]))];
  return `${ncart()?`<div class="card pr" style="background:#fff8e1"><span>🛒 <b>${ncart()}</b> producto(s) en tu carrito · <b>${money(tot())}</b></span><button class="b" onclick="go('carrito')">Ver carrito →</button></div>`:''}
  ${cats.map(c=>`<h3>${c}</h3><div class="grid">${P.filter(p=>p[2]==c).map(p=>`<div class="card"><b>${p[1]}</b><div class="pr"><b>${money(p[3])}</b>${disp(p)?`<button class="b" onclick="A.add(${p[0]})">Agregar</button>`:'<span class="alert">Agotado</span>'}</div></div>`).join('')}</div>`).join('')}
  <p><small>Carta digital con precios y disponibilidad en tiempo real (HU-02 / CUN-01). Agrega productos y arma tu pedido en el carrito. ¿Dudas? Pregúntale al asistente 💬</small></p>`},
 carrito(){
  const ids=Object.entries(S.cart);
  if(!ids.length)return `<div class="card"><p><b>Tu carrito está vacío.</b></p><button class="b" onclick="go('carta')">Ver la carta</button></div>`;
  const sub=tot()/1.18,igv=tot()-sub;
  return `<div class="card"><b>🛒 Tu pedido</b>
  ${ids.map(([id,q])=>`<div class="pr"><span>${q}× ${nom(id)} <small>· ${money(precio(id))} c/u</small></span><span><button class="b g" onclick="A.sub(${id})">−</button> <b>${money(q*precio(id))}</b> <button class="b g" onclick="A.add(${id})">+</button> <button class="b g" onclick="A.del(${id})">✕</button></span></div>`).join('')}
  <hr>
  <div class="pr"><span>Subtotal</span><b>${money(sub)}</b></div>
  <div class="pr"><span>IGV 18%</span><b>${money(igv)}</b></div>
  <div class="pr"><b>Total a pagar</b><b>${money(tot())}</b></div></div>
  <div class="card"><b>📍 Canal y entrega</b>
  <select style="width:100%;margin:6px 0" onchange="A.canal(this.value)">${['Para llevar','Delivery','Salón'].map(c=>`<option ${S.canal==c?'selected':''}>${c}</option>`).join('')}</select>
  ${S.canal=='Salón'?`<input type="number" min="1" style="width:100%;margin:4px 0" placeholder="N.º de mesa" value="${S.mesa}" oninput="A.fld('mesa',this.value)">`:''}
  ${S.canal=='Delivery'?`<input style="width:100%;margin:4px 0" placeholder="Cliente y dirección de entrega" value="${S.cli}" oninput="A.fld('cli',this.value)">`:''}
  ${S.canal=='Para llevar'?`<input style="width:100%;margin:4px 0" placeholder="Nombre del cliente (opcional)" value="${S.cli}" oninput="A.fld('cli',this.value)">`:''}
  <div class="pr"><button class="b s" onclick="A.send()">✔ Confirmar y enviar pedido</button><button class="b g" onclick="A.clear()">Vaciar carrito</button></div>
  <p><small>Al enviar, el pedido queda <b>Registrado</b>, se descuenta el stock según la receta (HU-08) y la comanda llega a la cocina. Síguelo en <b>Seguimiento</b>.</small></p></div>`},
 seg(){
  if(!S.ord.length)return `<div class="card"><p><b>Todavía no tienes pedidos.</b></p><button class="b" onclick="go('carta')">Hacer mi primer pedido</button></div>`;
  const os=[...S.ord].sort((a,b)=>b.n-a.n);
  return `<p><small>Flujo del pedido: <b>Registrado → En preparación → Listo → Servido</b>. Si es delivery verás también el reparto (HU-12 / CUN-08).</small></p>`+
  os.map(o=>{const i=EST.indexOf(o.est);
   const lbl=o.canal=='Delivery'&&o.est=='Listo'?'🛵 En reparto':o.canal=='Delivery'&&o.est=='Servido'?'Entregado':o.est;
   return `<div class="card"><div class="pr"><b>Pedido #${o.n} · ${o.canal}${o.mesa?' · Mesa '+o.mesa:''}</b><span class="pill ${cls(o.est)}">${lbl}</span></div>
   <small>🕐 ${o.f||'—'}${o.canal=='Delivery'&&o.cli?` · 🛵 ${o.cli}`:''}</small>
   <div class="steps">${EST.map((e,k)=>`<div class="st ${k<i?'done':k==i?'on':''}">${k<i?'✔ ':''}${e}</div>`).join('')}</div>
   <small>${(o.hist||[]).map(h=>`${h.e}: ${h.t}`).join(' · ')||'—'}</small>
   <ul>${o.items.map(it=>`<li>${it.q}× ${nom(it.id)}</li>`).join('')}</ul>
   <div class="pr"><b>${money(o.total)}</b><span>${o.pago?`✔ ${o.pago.t} ${o.pago.num} · ${o.pago.m}`:'⏳ Pendiente de pago'}</span></div></div>`}).join('')},
 hist(){
  const os=[...S.ord].sort((a,b)=>b.n-a.n);
  if(!os.length)return `<div class="card"><p>Sin compras registradas aún.</p><button class="b" onclick="go('carta')">Ver la carta</button></div>`;
  const T=os.reduce((a,o)=>a+o.total,0);
  return `<div class="card"><div class="pr"><span><b>📦 Pedidos:</b> ${os.length}</span><span><b>💳 Total comprado:</b> ${money(T)}</span><span><b>🧾 Ticket promedio:</b> ${money(T/os.length)}</span></div></div>
  ${tb(['#','Fecha','Canal','Productos','Total','Estado','Comprobante'],os.map(o=>['#'+o.n,dm(o.fecha),o.canal,o.items.reduce((a,i)=>a+i.q,0),money(o.total),o.est,o.pago?o.pago.num+' · '+o.pago.m:'—']))}
  <p><small>Historial transaccional y consulta de tus compras (RF).</small></p>`}
};
// ============================================================
//  ASISTENTE VIRTUAL · responde preguntas frecuentes (pollo, combos, precios, pedidos…)
//  Funciona sin internet: reconoce palabras clave y lee la carta y el stock reales.
//  Para agregar una respuesta nueva, añade una línea a la lista R más abajo.
// ============================================================
// Completa estos datos y el asistente los dará a los clientes (si están vacíos, dice que no los tiene).
const INFO={horario:'',direccion:'',telefono:''};

const botNorm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\/\s]/g,' ').replace(/\s+/g,' ').trim();
const corto=p=>p[1].split(/ \+| \(/)[0];
const linea=p=>`• ${p[1]} — <b>${money(p[3])}</b>${disp(p)?'':' <span class="alert">(agotado)</span>'}`;
const lista=ps=>ps.map(linea).join('<br>');
const btnAdd=ps=>{const b=ps.filter(disp).map(p=>`<button class="b" data-add="${p[0]}">+ ${corto(p)}</button>`).join(' ');return b?`<div class="bot-acts">${b}</div>`:''};
const cat=c=>P.filter(p=>p[2]==c);
const prod=id=>P.find(p=>p[0]==id);
const ayuda=()=>[INFO.horario&&'🕐 '+INFO.horario,INFO.direccion&&'📍 '+INFO.direccion,INFO.telefono&&'📞 '+INFO.telefono].filter(Boolean).join('<br>');

function ansProducto(id){
 const p=prod(id),r=p[4],pollo=r.po==1?'1 pollo entero':(r.po==.5?'1/2':'1/4')+' de pollo';
 return `<b>${p[1]}</b> cuesta <b>${money(p[3])}</b>. Lleva ${pollo}, papas, ${r.en} ${r.en==1?'porción':'porciones'} de ensalada y ${r.cr} de cremas.${disp(p)?'':' <span class="alert">Ahora está agotado.</span>'}${btnAdd([p])}`;
}
// [expresión sobre el texto normalizado, respuesta]. Se usa la primera que coincida.
const R=[
 [/\b(promo|promocion|promociones|oferta|ofertas|descuento|descuentos|rebaja)\b/,()=>`Por ahora no tengo promociones cargadas en la carta digital. La opción pensada para compartir es el <b>Combo familiar</b> (${money(prod(4)[3])}).${btnAdd([prod(4)])}`],
 [/combo|familiar|paquete/,()=>{const p=prod(4),r=p[4];return `<b>${p[1]}</b> — <b>${money(p[3])}</b>.<br>Incluye ${r.po} pollo, papas, ensalada (${r.en} porc.), cremas (${r.cr} porc.) y gaseosa de 1.5 L. Está pensado para compartir en familia.${disp(p)?'':' <span class="alert">Ahora está agotado.</span>'}${btnAdd([p])}`}],
 [/1\/4|cuarto/,()=>ansProducto(1)],
 [/1\/2|\bmedio\b|\bmitad\b/,()=>ansProducto(2)],
 [/\bentero\b|\bcompleto\b/,()=>ansProducto(3)],
 [/seguimiento|\bestado\b|donde esta|cuanto (tarda|demora)|demora|\btarda|cuando llega|ya esta listo/,()=>`Cada pedido pasa por: <b>Registrado → En preparación → Listo → Servido</b> (en delivery, “Listo” significa en reparto). Puedes ver en qué paso va en <b>Seguimiento</b>. No tengo un tiempo estimado exacto.<div class="bot-acts"><button class="b" data-go="seg">Ver seguimiento</button></div>`],
 [/disponib|agotad|stock|quedan?\b|se acabo|tienen pollo|hay pollo/,()=>{const ag=P.filter(p=>!disp(p));return ag.length?`Ahora mismo no hay disponibles:<br>${ag.map(p=>'✖ '+p[1]).join('<br>')}<br>Todo lo demás de la carta sí está disponible.`:'¡Todo lo de la carta está disponible ahora! 🍗'}],
 [/pago|pagar|cobr|yape|plin|tarjeta|efectivo|boleta|factura|\bruc\b|\bdni\b|igv/,()=>`Los precios de la carta ya incluyen IGV (18%). Se puede pagar con <b>Efectivo, Yape, Plin o Tarjeta</b>. El comprobante es <b>Boleta</b> (DNI opcional, 8 dígitos) o <b>Factura</b> (RUC de 11 dígitos).`],
 [/delivery|domicilio|envio|enviar|reparto|repartidor|\bllevar\b|salon|\bmesa\b|recojo|recoger|\bcanal(es)?\b/,()=>`Hay tres formas de pedir: <b>Para llevar</b>, <b>Delivery</b> y <b>Salón</b>. Las eliges en el carrito: Delivery pide tu nombre y dirección, Salón pide el número de mesa y Para llevar solo un nombre (opcional). El costo, las zonas y los tiempos de reparto no los tengo en el sistema${INFO.telefono?`; confírmalos al ${INFO.telefono}`:'; confírmalos con el local'}.`],
 [/como (hago|pido|pedir|ordeno|ordenar|compro|comprar|realizo|puedo)|hacer (un |mi )?pedido|realizar (un |mi )?pedido|quiero (pedir|ordenar|comprar)|\bpedir\b|ordenar/,()=>`Es fácil:<br>1. En <b>Carta</b>, toca <b>Agregar</b> en lo que quieras.<br>2. Abre el <b>Carrito</b> y revisa tu pedido.<br>3. Elige el canal (llevar, delivery o salón).<br>4. Toca <b>Confirmar y enviar pedido</b>.<br>Luego lo sigues en <b>Seguimiento</b>.<div class="bot-acts"><button class="b" data-go="carta">Ir a la carta</button><button class="b" data-go="carrito">Ver carrito</button></div>`],
 [/asesor|humano|persona real|queja|reclamo|hablar con/,()=>ayuda()?`Para hablar con el local:<br>${ayuda()}`:'Para hablar con una persona, acércate al local. En este sistema no tengo un número de contacto cargado.'],
 [/\bhorario\b|\bhoras?\b|abren|abierto|cierran|atienden|direccion|ubicacion|ubicados|donde (estan|queda|quedan|se ubican)|telefono|celular|contacto|whatsapp|llamar|numero/,()=>ayuda()||'No tengo cargados el horario, la dirección ni el teléfono del local en este sistema. Consúltalos directamente en el local.'],
 [/crema|\baji\b|picante|salsa|alerg|ingrediente|vegetarian|gluten|\blleva\b|\btrae\b|incluye|viene con/,()=>`Los platos de pollo vienen con <b>papas, ensalada y cremas</b>. No tengo en el sistema el detalle de ingredientes, alérgenos ni nivel de picante; si tienes una alergia, consúltalo en el local antes de pedir.`],
 [/recomiend|sugier|sugerenc|que pido|que me conviene|\bmejor\b|para \d+|personas|\bgrupo\b|\bfamilia\b|compartir|\bsolo\b|hambre|\bpara (mi|dos|tres|cuatro|cinco)\b/,()=>`Te sugiero:<br>• Para <b>una persona</b>: ${corto(prod(1))} (${money(prod(1)[3])}).<br>• Para <b>dos</b>: ${corto(prod(2))} (${money(prod(2)[3])}).<br>• Para <b>compartir en familia</b>: ${corto(prod(3))} (${money(prod(3)[3])}) o el ${corto(prod(4))} (${money(prod(4)[3])}).${btnAdd([prod(1),prod(2),prod(3),prod(4)])}`],
 [/bebida|gaseosa|chicha|refresco|\bjugo|tomar|beber/,()=>`Nuestras bebidas:<br>${lista(cat('Bebidas'))}<br>El Combo familiar ya trae gaseosa de 1.5 L.${btnAdd(cat('Bebidas'))}`],
 [/\bextras?\b|papas|ensalada|porcion|adicional|acompan|guarnicion/,()=>`Extras para acompañar:<br>${lista(cat('Extras'))}${btnAdd(cat('Extras'))}`],
 [/pollo/,()=>`Nuestras opciones de pollo:<br>${lista(cat('Pollos'))}<br>Todas llevan papas, ensalada y cremas. Si van a compartir, mira también el Combo familiar.${btnAdd(cat('Pollos'))}`],
 [/precio|cuesta|cuanto|\bvale\b|\bcarta\b|\bmenu\b|que (venden|tienen|hay|ofrecen)|productos/,()=>`Esta es la carta (precios con IGV):<br>${[...new Set(P.map(p=>p[2]))].map(c=>`<b>${c}</b><br>${lista(cat(c))}`).join('<br>')}`],
 [/gracia|thank/,()=>'¡De nada! Si necesitas algo más, aquí estoy. 🍗'],
 [/adios|chau|hasta luego|\bbye\b/,()=>'¡Hasta pronto! Gracias por visitar El Choche. 🍗'],
 [/\b(hola|buenas|buenos|hey|ola)\b|buen(os|as) (dias|tardes|noches)/,()=>'¡Hola! 👋 ¿Qué quieres saber? Puedo ayudarte con pollos, combos, precios, pedidos y pagos.']
];
const FALLBACK='No estoy seguro de haber entendido 🤔. Puedo ayudarte con: pollos, combo familiar, bebidas, extras, precios, cómo pedir, delivery, formas de pago y seguimiento del pedido. Prueba con uno de los botones de abajo.';
const botReply=txt=>{const q=botNorm(txt);for(const[re,f]of R)if(re.test(q))return f();return FALLBACK};

const botWrap=document.createElement('div');
(function(){
 const CH=['Ver la carta','Pollos','Combo familiar','¿Cómo hago mi pedido?','Formas de pago','Delivery','¿Qué me recomiendas?'];
 const w=botWrap;
 w.innerHTML=`<button id="bot-fab" aria-label="Abrir asistente virtual">💬 ¿Dudas?</button>
 <section id="bot-box" role="dialog" aria-label="Asistente virtual de El Choche" hidden>
  <header><span>🍗 Asistente El Choche</span><button id="bot-x" aria-label="Cerrar asistente">✕</button></header>
  <div id="bot-log" aria-live="polite"></div>
  <div id="bot-chips">${CH.map(c=>`<button class="chip" data-q="${c}">${c}</button>`).join('')}</div>
  <form id="bot-form" autocomplete="off"><input id="bot-in" placeholder="Escribe tu pregunta…" maxlength="200" aria-label="Tu pregunta"><button class="b" type="submit">Enviar</button></form>
 </section>`;
 document.body.appendChild(w);
 const fab=$('#bot-fab'),box=$('#bot-box'),log=$('#bot-log'),inp=$('#bot-in');
 let started=false;
 const msg=(cls,html,esText)=>{const d=document.createElement('div');d.className='msg '+cls;if(esText)d.textContent=html;else d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d};
 const say=html=>msg('m-bot',html);
 const abrir=()=>{box.hidden=false;fab.hidden=true;if(!started){started=true;say('¡Hola! 👋 Soy el asistente de <b>El Choche</b>. Te ayudo con dudas sobre el pollo, los combos, precios, pedidos y pagos. ¿Qué quieres saber?')}inp.focus()};
 const cerrar=()=>{box.hidden=true;fab.hidden=false;fab.focus()};
 const ask=t=>{t=t.trim();if(!t)return;msg('m-user',t,true);const typing=msg('m-bot typing','Escribiendo…');setTimeout(()=>{typing.remove();say(botReply(t))},350)};
 fab.onclick=abrir;$('#bot-x').onclick=cerrar;
 $('#bot-form').onsubmit=e=>{e.preventDefault();const t=inp.value;inp.value='';ask(t)};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)cerrar()});
 w.addEventListener('click',e=>{
  const q=e.target.closest('[data-q]'),a=e.target.closest('[data-add]'),g=e.target.closest('[data-go]');
  if(q)ask(q.dataset.q);
  if(a){const p=prod(+a.dataset.add);if(!disp(p))return say('Lo siento, <b>'+corto(p)+'</b> se agotó hace un momento.');A.add(p[0]);say(`Agregué <b>${corto(p)}</b> a tu carrito 🛒 (${ncart()} en total).<div class="bot-acts"><button class="b" data-go="carrito">Ver carrito</button></div>`)}
  if(g){go(g.dataset.go);if(matchMedia('(max-width:800px)').matches)cerrar()}
 });
})();
