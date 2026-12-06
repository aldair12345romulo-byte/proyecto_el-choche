// ============================================================
//  El Choche · núcleo compartido (datos y utilidades)
//  Una sola web (index.html) con 3 partes:
//   · cliente.js → carta, carrito, seguimiento, asistente virtual
//   · admin.js   → login + reportes, caja, inventario, cocina, cuenta
//   · app.js     → burbuja de perfil (Cliente / Personal de El Choche) y dibujado
//  Los datos del negocio se guardan en localStorage (clave "choche").
// ============================================================
const $=s=>document.querySelector(s);
const tb=(h,r,x)=>`<div class="tw"><table><tr>${h.map(a=>`<th>${a}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map((c,i)=>`<td>${x&&x[i]?`<span class="tag ${c}">${c}</span>`:c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const money=n=>'S/ '+n.toFixed(2);
const EST=['Registrado','En preparación','Listo','Servido']; // flujo de estados del pedido
// ---------- carta (productos) y recetas ----------
const P=[[1,'1/4 Pollo + papas + ensalada','Pollos',28,{po:.25,pa:.3,en:1,cr:2}],[2,'1/2 Pollo + papas + ensalada','Pollos',48,{po:.5,pa:.5,en:2,cr:3}],[3,'Pollo entero + papas + ensalada','Pollos',85,{po:1,pa:1,en:3,cr:5}],[4,'Combo familiar (pollo + gaseosa 1.5L)','Combos',95,{po:1,pa:1,en:3,cr:5,be:1}],[5,'Chicha morada (jarra)','Bebidas',14,{be:1}],[6,'Gaseosa personal','Bebidas',5,{be:1}],[7,'Porción de papas','Extras',10,{pa:.4,cr:1}],[8,'Ensalada extra','Extras',8,{en:1}]];
// insumo: [nombre, unidad, stock_actual, stock_minimo]
const INS0={po:['Pollo','unid',20,5],pa:['Papa','kg',25,8],en:['Ensalada','porc',40,10],cr:['Cremas','porc',120,30],be:['Bebidas','unid',50,10]};
// ---------- estado compartido (se guarda en el navegador) ----------
const mk=()=>({tab:{cliente:'carta',admin:'rep'},cart:{},ord:[],ins:JSON.parse(JSON.stringify(INS0)),n:0,cerrado:null,canal:'Para llevar',mesa:'',cli:''});
let S=mk();
try{const x=localStorage.getItem('choche');if(x)S=Object.assign(mk(),JSON.parse(x))}catch(e){}
if(!S.tab||typeof S.tab!=='object')S.tab=mk().tab;
const save=()=>{try{localStorage.setItem('choche',JSON.stringify(S))}catch(e){}};
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',2200)};
const nom=id=>P.find(p=>p[0]==id)[1];
const precio=id=>P.find(p=>p[0]==id)[3];
const disp=p=>Object.entries(p[4]).every(([k,v])=>S.ins[k][2]>=v);
const tot=()=>Object.entries(S.cart).reduce((a,[id,q])=>a+q*precio(id),0);
const ncart=()=>Object.values(S.cart).reduce((a,q)=>a+q,0);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dm=t=>t?t.split('-').reverse().slice(0,2).join('/'):'—';
const cls=e=>e=='Servido'?'ok':e=='Registrado'?'wait':'warn';
const A={}; // acciones: las agregan cliente.js y admin.js
const closeA=()=>document.querySelector('aside').classList.remove('o');
// Si la otra página cambia los datos (dos pestañas abiertas), cada página decide cómo reaccionar en onSync()
addEventListener('storage',e=>{
 if(e.key!=='choche'||!e.newValue)return;
 try{S=Object.assign(mk(),JSON.parse(e.newValue));if(!S.tab||typeof S.tab!=='object')S.tab=mk().tab;if(typeof onSync==='function')onSync()}catch(_){}
});
