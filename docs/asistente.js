(()=>{
const el=id=>document.getElementById(id)
const names=['','Mando del manillar','Ajustador del cable','Interruptor','Abrazadera','Bocina y luces','Soporte del tanque','Mazo bajo el asiento','Amortiguador trasero','Culata y cilindro','Piñón y pedal','Rótula','Carburador y escape','Conector','Suspensión y cableado','Cadena y motor']
const clips={bastidor:'Bastidor sin carrocería',suspension:'Vista del tren trasero',motor:'Motor y chasis desde arriba',ramal:'Recorrido del mazo eléctrico'}
const entries=[
['Chasis y pernos','chasis bastidor tornillos pernos sueltos fijaciones arandela separador desarmada desde cero soporte', [14,6],'bastidor','¿Qué fijación puedes ubicar con certeza?','Separa por zona e identifica los puntos de apoyo en la vista general. No aprietes por semejanza.'],
['Suspensión','amortiguador rojo suspension basculante buje resorte trasero',[8,14],'suspension','¿Coinciden los extremos y separadores del amortiguador?','Compara los anclajes sin comprimir el resorte ni liberar piezas bajo carga.'],
['Tanque y asiento','tanque estanque asiento plastico goma soporte gasolina bencina depósito',[6,7],'bastidor','¿El asiento apoya sin aplastar el mazo?','Localiza los apoyos y el espacio para las mangueras. Mantén el combustible cerrado.'],
['Dirección y rótulas','rotula direccion bandeja terminal rueda delantera doblar juego rueda volante',[11,4],'bastidor','¿Hay juego o falta algún seguro?','Compara ambos lados sin soltar la dirección. Si hay juego, no uses la máquina.'],
['Manillar y acelerador','manubrio manillar acelerador no vuelve puño guaya chicote cable acelerador abrazadera',[2,4,1],'bastidor','¿Vuelve solo el acelerador con el motor apagado?','Observa la funda junto a la abrazadera. Si se traba, no arranques.'],
['Motor y anclajes','motor anclaje pernos motor soporte motor culata cilindro fuga aceite torque apriete',[9,15],'motor','¿Los anclajes apoyan sin huecos?','Compara la ubicación general. La foto del cilindro no acredita el apriete de los pernos.'],
['Cadena, piñón y corona','cadena no alcanza no da queda corta tirante no entra no calza piñon corona eje trasero portaeje tensor rodillo pedal transmision eslabon remachada',[10,15],'suspension','Con el piñón anterior, ¿asentó abajo en la corona?','Mira de lado si los rodillos quedan entre los dientes. Mantén la cadena cerrada. No hagas palanca ni uses la prensa.'],
['Admisión y escape','carburador manguera admision escape filtro aire ahogador combustible',[12,9],'motor','¿Puedes seguir cada manguera hasta su destino?','No conectes por descarte. Ante olor o fuga de combustible, no arranques.'],
['Cableado','cable cables sueltos enchufe ficha conector electrico ramal mazo bajo asiento bateria polaridad fusible cdi corriente chispa',[7,13,14],'ramal','¿Dónde empieza y termina el ramal suelto?','Compara carcasa, cantidad de pines y recorrido. Deja la batería desconectada. No unas cables por color.'],
['Mandos y luces','mando luces bocina interruptor boton partida encendido manillar baja alta horn low',[1,3,5],'ramal','¿Coinciden las fichas y la función de cada mando?','Observa el paso de cables junto al manillar sin energizar el circuito.'],
['Antes de arrancar','arranque arrancar no parte no enciende encender probar revision final armado completo listo circular',[14,7],'motor','¿Quedó algún sistema sin verificar?','No arranques con dudas de frenos, dirección, combustible o transmisión. El registro no sustituye la revisión mecánica.'],
['Frenos y ruedas','freno frenos no frena disco pastilla caliper mordaza liquido purgar tambor neumatico ruedas',[11,14],'suspension','¿Hay pérdidas, piezas sueltas o falta de frenado?','Detén el uso. Estas vistas solo ubican el tren rodante. Falta un procedimiento de frenos verificado para esta unidad. Solicita revisión mecánica.']]
const chain=[['20250922_221437','Corona original'],['20250923_153220','Rodillo inferior'],['20250923_153223','Rodillo de lado'],['20250927_202105','Piñón anterior'],['20250928_133350','Basculante desmontado']]
// Clasificador local de centroide más cercano con términos y trigramas TF-IDF.
function features(text){
 const w=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]+/g)||[]
 const x=new Map()
 for(const a of w.filter(a=>a.length>2&&!['con','una','del','que','los','las','para','como','tengo','esta','por','donde','puedo','hay','sin','del'].includes(a))){
  x.set(a,3)
  for(let i=0;i<a.length-2;i++)x.set('#'+a.slice(i,i+3),1)
 }
 return x
}
const train=entries.map(e=>features(e[1]))
function vector(x){
 let norm=0
 for(const [t,n] of x){const v=n*Math.log(1+train.length/(1+train.filter(y=>y.has(t)).length));x.set(t,v);norm+=v*v}
 for(const [t,v] of x)x.set(t,v/Math.sqrt(norm||1))
 return x
}
const model=train.map(vector)
function classify(q){
 const x=vector(features(q))
 return model.map((m,i)=>({i,v:[...x].reduce((r,[t,v])=>r+v*(m.get(t)||0),0)})).sort((a,b)=>b.v-a.v)
}
const zone=el('azona'),res=el('ares'),form=el('ayform'),key='xyst405t-ayuda-1'
const states=['Por montar','Ya instalado','No encaja','Revisión']
let currentZone=6,phase=2,preview='',saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{};if(entries[saved.i])currentZone=saved.i;if(states[saved.p])phase=saved.p}catch{}
zone.add(new Option('Elige una pieza o sistema',''))
entries.forEach(([name],i)=>zone.add(new Option(name,i)))
const memoryKey='xyst405t-dudas-1', doubts=new Map()
let temporary=false
try{
 for(const item of JSON.parse(localStorage.getItem(memoryKey)||'[]')){
  if(Array.isArray(item)&&item.length===3&&item.every(Number.isInteger)&&entries[item[0]]&&states[item[1]]&&item[2]>=0&&item[2]<12)doubts.set(item.join('-'),item)
 }
}catch{}
function showDoubts(){
 const list=el('dudas')
 list.replaceChildren()
 el('abrirDudas').textContent='Mis dudas ('+doubts.size+')'
 if(!doubts.size)list.textContent='Aquí aparecerán los puntos que marques con dudas.'
 for(const [i,p,n] of doubts.values()){
  const b=document.createElement('button')
  b.textContent=entries[i][0]+' · '+states[p]+' · Revisión '+(n+1)
  b.onclick=()=>{paint(i,p,'Retomaste una duda. Vuelve a comprobar este punto.',n);el('abrirDudas').click();res.scrollIntoView({block:'start'})}
  list.append(b)
 }
}
el('abrirDudas').onclick=()=>{const d=el('dudas');d.hidden=!d.hidden;el('abrirDudas').setAttribute('aria-expanded',String(!d.hidden))}
el('seguir').onclick=()=>{if(!res.querySelector('h3'))paint(currentZone,phase);res.scrollIntoView({block:'start'})}
const viewer=el('visor'), frame=viewer.querySelector('div')
function zoomPhoto(){const z=frame.classList.toggle('zoom');el('zoomFoto').textContent=z?'Ver completa':'Ampliar 2×';frame.scrollTo(0,0)}
el('cerrarFoto').onclick=()=>viewer.close()
el('zoomFoto').onclick=zoomPhoto
frame.ondblclick=zoomPhoto
res.addEventListener('click',e=>{
 const a=e.target.closest('a.lead,.media a')
 if(!a||!viewer.showModal||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 if(frame.classList.contains('zoom'))zoomPhoto()
 const pic=a.querySelector('img')
 viewer.querySelector('img').src=pic.src
 viewer.querySelector('img').alt=pic.alt
 viewer.querySelector('p').textContent=pic.alt
 viewer.showModal()
})
function paint(i,p=0,msg='',requested){
 const priorPhoto=el("mine")
 currentZone=i;phase=p;zone.value=i
 try{localStorage.setItem(key,JSON.stringify({i,p}))}catch{temporary=true}
 const [name,,ids,video,question,help]=entries[i]
 const step=i===11?10:i
 const pics=ids.map(n=>['assets/detalle-'+String(n).padStart(2,'0')+'.webp',names[n]])
 if(i===6)pics.unshift(...chain.map(([s,t])=>['assets/taller-'+s+'.webp',t]))
 const checks=i===11?['¿Hay pérdidas, piezas sueltas o falta de frenado?','¿Hay una revisión mecánica documentada de ambos frenos?']:[question,...STEPS[step].verificar.map(t=>'Comprueba lo siguiente. '+t)]
 if(i===11)checks[0]='¿Está libre de pérdidas y piezas sueltas, con ambos frenos operativos?'
 const storeKey='xyst405t-punto-'+i+'-'+p
 let cursor=0
 try{cursor=Number(localStorage.getItem(storeKey))||0}catch{}
 if(!Number.isInteger(cursor)||cursor<0||cursor>=checks.length)cursor=0
 if(Number.isInteger(requested)&&checks[requested]){
  cursor=requested
  try{localStorage.setItem(storeKey,String(cursor))}catch{temporary=true}
 }
 const item=[i,p,cursor],id=item.join('-')
 function updateSummary(){
  el('recuerdo').textContent=name+' · '+states[p]+' · '+(cursor+1)+' de '+checks.length+(doubts.has(id)?' · Con dudas':'')+(temporary?' · Solo en esta sesión':'')
  showDoubts()
 }
 updateSummary()
 const focusPics=i===6?[0,3,1,2]:[0,1,0,1,0]
 const [photo,caption]=pics[focusPics[cursor]||0]||pics[0]
 const intro=[i===11?help:STEPS[step].acciones[0],help,help,'Compara esta referencia con tu montaje. Si algo no coincide, detente.'][p]
 res.innerHTML=`<div class="arow modes">${states.map((s,n)=>`<button data-state="${n}" aria-pressed="${p===n}">${s}</button>`).join('')}</div>
 ${msg?'<p>'+msg+'</p>':''}
 <small>REVISIÓN ${cursor+1} DE ${checks.length} · ${name.toUpperCase()}</small>
 <h3>${checks[cursor]}</h3>
 <a class="lead" href="${photo}" target="_blank" rel="noopener"><img src="${photo}" alt="${caption}">${caption} · Ampliar ↗</a>
 <p>${cursor===0?intro:'Usa la foto para ubicar el conjunto. Confirma este punto en la máquina.'}</p>
 <div class="choice">${i===6&&cursor===0?'<button data-answer="1">Sí, asentó</button><button data-answer="2">No alcanza</button><button data-answer="3">Roza de lado</button>':'<button data-choice="yes">Lo comprobé</button><button data-choice="no">Tengo dudas</button>'}</div>
 <div id="orient" role="status"></div>
 <div class="choice">${cursor?'<button id="prevcheck">← Anterior</button>':''}<button id="nextcheck" hidden>Siguiente revisión →</button></div>
 <p class="stop">${i===11?'Las imágenes no muestran el ajuste de frenos.':STEPS[step].alerta}</p>
 <details id="gallery"><summary>Ver fotos y comparar · ${pics.length} vistas</summary>
 <div class="media" id="apics">${pics.map(([url,t])=>`<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${t}" loading="lazy">${t} ↗</a>`).join('')}</div>
 <label class="afile">Comparar con mi foto<input type="file" accept="image/*" id="aimage"></label><button id="clearphoto" hidden>Quitar foto</button>
 <p id="afail"></p></details><details id="aclips"><summary>Ver video · ${clips[video]}</summary>
 <p>Desmontaje original, sin audio. Vista de contexto. No demuestra el procedimiento ni el apriete.</p>
 <select id="aclip" aria-label="Cambiar video">${Object.entries(clips).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
 <video controls playsinline preload="none"></video></details>
 <details><summary>Mi nota sobre esta pieza</summary><textarea id="pieceNote" rows="3" aria-label="Nota sobre la pieza"></textarea><p id="noteState"></p></details><button id="ago">Consultar paso ${String(step+1).padStart(2,'0')} del manual ↓</button>`
 function move(n){
   try{localStorage.setItem(storeKey,String(n))}catch{}
   paint(i,p,"",n);res.scrollIntoView({block:'start'})
 }
 const next=el('nextcheck'),out=el('orient')
 if(cursor)el('prevcheck').onclick=()=>move(cursor-1)
 next.onclick=()=>move(cursor+1)
 const noteKey='xyst405t-nota-'+i
 try{el('pieceNote').value=localStorage.getItem(noteKey)||''}catch{}
 el('pieceNote').oninput=e=>{try{localStorage.setItem(noteKey,e.target.value);el('noteState').textContent='Guardada en este dispositivo'}catch{el('noteState').textContent='Solo en esta pantalla'}}
 res.querySelectorAll('[data-choice],[data-answer]').forEach(btn=>btn.onclick=()=>{
   const ok=btn.dataset.choice==='yes'||btn.dataset.answer==='1'
   if(ok)doubts.delete(id)
   else doubts.set(id,item)
   try{localStorage.setItem(memoryKey,JSON.stringify([...doubts.values()]))}catch{temporary=true}
   updateSummary()
   next.hidden=!ok||cursor===checks.length-1
   if(!btn.dataset.answer)out.textContent=ok?(next.hidden?'Fin de estas comprobaciones. Revisa la lista completa antes de dar por terminado el montaje.':'Punto revisado. Continúa con la siguiente comprobación.'):'Detente aquí. '+help
   if(!ok){el('gallery').open=true}
   requestAnimationFrame(()=>out.scrollIntoView({block:'center'}))
 })
 const player=res.querySelector('video')
 function loadVideo(){const path='assets/'+el('aclip').value;player.poster=path+'.jpg';player.src=path+'.mp4'}
 el('aclip').value=video;loadVideo();el('aclip').onchange=loadVideo
 el('aclips').ontoggle=()=>{if(!el('aclips').open)player.pause()}
 el('ago').onclick=()=>{player.pause();el('manual').open=true;const s=el('stepSelect');s.value=step;s.dispatchEvent(new Event('change'));requestAnimationFrame(()=>el('title').scrollIntoView({block:'center'}))}
 if(priorPhoto){el('apics').prepend(priorPhoto);el('clearphoto').hidden=false}
 el('aimage').onchange=e=>{
 const f=e.target.files[0];if(!f)return
 if(preview)URL.revokeObjectURL(preview)
 const a=document.createElement('a'),img=new Image()
 preview=URL.createObjectURL(f);a.href=preview;a.target='_blank';a.rel='noopener';a.id='mine'
 img.alt='Tu foto';img.onerror=()=>{el('afail').textContent='No se pudo mostrar la foto. Prueba JPG o PNG.'}
 img.src=preview;a.append(img,'Tu foto ↗');el('mine')?.remove();el('apics').prepend(a);el('clearphoto').hidden=false
 el('apics').scrollIntoView({block:'center'})
 }
 el('clearphoto').onclick=()=>{el('mine')?.remove();URL.revokeObjectURL(preview);preview='';el('aimage').value='';el('clearphoto').hidden=true;el('afail').textContent=''}
}
res.onclick=e=>{
 const d=e.target.dataset
 if(d.state!==undefined)paint(currentZone,+d.state)
 if(d.answer)el('orient').textContent=['','Compara los dos piñones por marcado, dientes y posición lateral. Que asiente con el anterior no confirma desgaste, holgura ni retención.','Compara el tramo inferior con el rodillo en ambas vistas. La ranura visible no demuestra recorrido libre. No ajustes el portaeje sin identificar el mecanismo.','Observa si el tramo recto se desvía antes de entrar en la corona. No muevas separadores ni anclajes sin verificar la alineación.'][+d.answer]
}
function ask(q){
 if(/^(no da|no entra|no calza|no alcanza|no encaja|roza|se traba)[.! ]*$/i.test(q.trim())){
   paint(currentZone,2,'Sigo en la zona anterior. Si cambiaste de pieza, selecciónala arriba.')
   return
 }
 const [a,b]=classify(q)
 if(a.v<.115){if(preview){URL.revokeObjectURL(preview);preview=''}zone.value='';res.textContent='No pude ubicar esa pieza con seguridad. Elige el conjunto en la lista o escribe su nombre.';return}
 paint(a.i,/no |roza|tirante|atasc|traba|corta|suelto/i.test(q)?2:0,a.v-b.v<.055?'También podría ser '+entries[b.i][0]+'. Confirma el conjunto en la lista.':'Confirma que esta es la zona que buscas.')
}
form.onsubmit=e=>{e.preventDefault();ask(form.elements[0].value);res.scrollIntoView({block:"start"})}
el('atajos').onclick=e=>{if(e.target.dataset.q){form.elements[0].value=e.target.dataset.q;ask(e.target.dataset.q);res.scrollIntoView({block:"start"})}}
zone.onchange=()=>{if(zone.value!=='')paint(+zone.value)}
paint(currentZone,phase)
const visionSamples=[["lateral",[157,150,148,144,205,196,187,225,228,250,224,202,130,131,133,133,221,243,172,152,189,238,189,155,120,106,117,110,122,102,119,177,229,207,170,155,98,100,103,93,166,96,75,88,111,90,99,140,124,104,162,114,140,71,51,58,69,53,91,116,120,65,120,147,130,76,51,94,89,96,114,96,59,68,100,106,91,72,83,159,97,79,120,97,90,70,63,68,60,78,112,159,181,187,162,127,114,83,87,104,126,161,171,157,140,126,92,80,108,138,147,132,123,116,95,87,105,101,67,99,102,96,99,108,112,91,70,92,77,84,100,124,121,138,135,121,118,117,138,120,93,93,100,148]],["motor",[156,198,180,177,192,178,165,166,183,195,191,187,135,180,173,172,175,169,174,176,178,176,170,161,132,169,171,170,163,172,170,154,151,134,103,88,104,142,144,125,131,145,123,118,99,105,68,84,196,174,115,83,128,165,172,133,125,120,97,134,152,127,88,71,105,140,189,120,117,81,71,115,177,87,69,78,64,127,137,92,88,75,92,94,157,172,184,140,127,103,107,80,140,119,142,186,140,106,129,149,184,202,187,157,161,134,163,198,194,101,108,122,164,157,168,196,221,213,209,204,171,105,120,132,147,183,170,129,133,172,217,230,188,170,160,156,155,146,156,142,119,128,132,159]],["trasera",[255,253,252,253,250,247,230,198,159,141,113,110,191,226,212,182,153,144,113,119,118,110,111,125,148,126,122,142,105,118,108,117,97,54,92,136,141,118,122,78,61,85,81,90,80,75,120,113,117,109,106,149,82,111,120,129,98,103,88,92,77,54,62,153,104,93,66,95,119,92,57,71,129,91,102,133,53,53,59,110,104,135,78,63,111,86,106,180,163,129,105,144,145,165,99,34,144,143,163,209,177,134,109,101,153,165,161,52,144,145,125,125,95,103,91,86,92,102,108,105,149,131,104,79,78,117,121,93,104,89,121,123,128,109,97,66,64,81,91,96,99,88,107,112]],["mandos",[213,210,209,152,89,84,104,118,144,143,102,93,222,211,206,182,153,96,105,108,206,115,80,85,189,152,169,204,178,156,118,94,177,107,160,117,137,113,124,134,116,188,155,106,163,131,94,110,89,105,117,166,61,65,74,124,123,149,177,167,189,160,169,142,46,28,65,185,81,110,135,142,190,176,149,183,123,114,132,178,59,29,53,54,167,126,206,148,89,178,85,125,80,141,117,123,143,169,210,155,146,167,109,118,162,219,211,196,142,195,180,108,160,147,150,158,187,222,213,198,147,183,169,88,180,142,162,75,156,150,185,209,160,145,169,83,183,176,149,15,125,55,13,40]],["manillar",[106,86,85,93,74,58,90,111,151,150,166,151,182,151,133,93,30,112,128,118,114,103,112,133,165,161,166,75,23,55,80,38,43,61,69,41,167,178,170,65,18,149,140,28,104,189,166,133,31,33,37,37,15,104,122,87,115,131,137,164,134,118,129,56,30,95,112,85,66,117,112,90,29,44,69,85,97,40,116,122,97,201,200,149,144,120,168,190,136,15,16,78,155,165,189,143,104,115,128,72,26,31,32,27,83,128,144,159,87,74,31,114,139,40,77,122,100,69,49,80,115,82,125,175,198,108,38,33,121,200,165,25,175,197,190,173,194,190,90,49,32,51,54,12]],["mandos",[218,235,225,115,85,78,72,60,41,56,58,77,135,158,169,112,82,65,61,51,53,44,54,93,142,148,138,119,88,65,76,103,84,94,96,123,119,181,202,159,117,105,105,88,98,149,113,139,111,150,182,156,163,181,59,49,102,88,16,27,92,125,171,160,143,106,19,36,130,163,162,123,148,131,131,120,130,110,13,50,88,94,129,178,94,77,15,14,17,23,35,50,104,99,70,91,31,57,136,101,76,48,37,50,146,94,49,110,49,70,72,81,116,136,149,23,85,142,196,198,64,77,41,123,142,177,98,20,21,104,154,167,106,81,31,102,95,75,77,35,32,48,124,145]],["manillar",[128,156,192,233,239,179,132,110,114,103,76,81,91,64,68,104,155,168,130,98,92,89,87,75,139,131,90,60,40,53,111,153,170,145,108,117,157,143,137,167,111,30,29,47,124,161,192,196,131,138,98,119,163,81,26,35,112,143,85,171,193,92,34,28,86,192,70,34,39,38,81,188,86,43,30,25,149,128,74,39,32,71,105,127,40,66,68,99,77,26,28,30,39,38,43,112,43,72,111,90,57,85,91,50,89,121,119,82,34,53,142,104,89,111,104,116,83,115,122,90,67,51,124,132,110,97,98,90,59,99,139,93,136,124,147,141,168,79,98,84,44,127,179,138]],["mandos",[194,172,182,189,175,130,121,120,105,89,185,155,157,181,146,155,180,117,82,131,96,110,182,97,97,131,160,133,146,64,44,50,54,125,129,115,162,138,99,81,99,101,26,57,78,127,112,114,139,143,149,148,159,141,37,149,162,130,112,102,157,136,113,120,172,105,150,218,201,172,132,170,165,112,112,101,111,140,142,198,202,202,197,140,205,140,100,124,123,147,132,132,194,193,162,159,168,121,101,77,150,117,128,142,162,142,166,163,109,206,164,90,54,62,25,29,36,155,164,88,117,185,168,56,19,11,14,20,30,150,151,107,101,82,75,44,15,17,33,27,105,163,99,172]],["tanque",[47,38,37,40,44,49,53,67,59,66,69,69,82,69,74,74,86,85,147,116,126,108,82,120,152,138,114,112,123,111,118,132,88,147,165,166,46,146,162,169,122,60,111,91,159,180,187,188,32,174,158,140,108,58,152,130,157,200,207,207,76,142,126,125,185,157,172,171,154,129,137,139,77,130,157,118,97,114,205,197,157,162,111,89,52,82,118,80,77,76,191,159,129,110,93,106,62,25,44,60,61,41,11,46,30,113,172,112,83,68,72,108,155,179,153,117,120,153,169,177,169,168,176,127,121,143,151,139,167,186,194,174,21,58,182,181,159,136,131,133,127,111,97,93]],["cables",[76,78,76,157,206,186,164,104,135,115,114,138,90,90,92,122,165,85,169,148,140,171,169,139,107,125,131,139,125,53,122,155,132,86,69,84,186,187,186,170,109,73,119,102,109,111,19,75,28,40,74,85,116,151,52,35,61,147,112,160,97,86,115,111,89,110,93,128,144,137,182,210,148,144,156,97,81,85,120,106,154,167,155,152,50,53,61,65,66,69,59,82,37,53,87,145,29,43,63,80,17,22,23,37,41,39,52,97,16,22,101,152,80,32,40,22,27,28,37,75,21,31,107,73,52,103,120,25,16,24,41,64,75,87,98,124,140,139,119,109,23,17,15,24]],["trasera",[94,92,95,124,150,173,139,54,106,163,89,59,129,93,92,131,138,129,114,97,142,163,57,57,175,92,98,129,108,98,132,132,169,108,77,41,134,87,143,109,94,104,114,127,174,130,119,99,164,147,120,84,75,121,102,130,172,129,62,116,170,191,159,132,127,77,50,53,114,119,28,96,190,158,159,173,166,137,118,118,99,102,108,107,156,152,152,137,146,175,157,140,112,126,168,80,136,106,138,176,160,153,179,152,117,118,127,134,151,141,192,163,154,151,148,134,128,123,111,105,161,196,175,176,158,158,153,142,132,128,120,107,102,119,196,187,160,153,150,143,140,133,117,103]],["motor",[24,48,42,56,66,82,75,121,124,29,63,136,39,61,120,148,151,161,171,162,199,126,46,131,35,61,148,177,181,180,158,125,188,135,86,75,51,31,139,175,174,172,147,114,138,163,80,68,52,90,112,139,157,151,123,105,181,119,75,66,102,80,115,157,164,149,146,153,187,90,57,25,45,7,45,64,110,101,209,206,151,80,62,65,148,126,82,30,12,29,121,131,75,43,46,45,128,98,188,205,170,95,36,48,68,52,43,86,82,49,83,120,175,207,193,146,81,55,81,76,109,142,146,133,120,121,136,175,176,143,126,82,56,58,48,52,61,72,72,66,79,117,148,114]],["cadena",[197,179,204,165,145,205,221,237,240,201,156,164,218,205,195,168,179,208,148,149,200,190,131,134,230,213,204,199,155,194,152,156,178,167,143,132,239,221,197,194,151,146,146,159,176,171,143,132,230,214,187,167,188,148,131,114,120,129,110,118,102,108,116,83,153,165,154,132,127,90,58,119,82,64,65,76,88,101,133,141,143,125,112,76,130,107,91,106,100,63,27,39,64,77,111,104,31,31,38,57,141,149,135,107,65,70,82,81,33,33,33,31,92,156,146,136,120,112,97,97,46,47,47,44,40,72,114,136,139,149,122,106,119,95,79,71,60,53,64,115,160,153,134,120]],["direccion",[110,103,108,98,95,82,75,56,50,73,77,78,128,106,105,93,102,97,79,108,98,58,53,74,104,132,138,118,119,108,94,99,38,65,114,130,156,166,170,170,171,162,137,78,125,130,68,32,194,179,158,152,112,91,96,143,175,135,89,67,173,134,96,110,188,241,205,171,207,218,216,208,123,47,71,52,75,106,103,78,112,135,161,177,72,145,129,92,110,113,134,118,124,105,103,103,99,83,123,104,142,165,128,63,56,73,79,86,193,165,99,108,91,98,76,47,30,18,40,82,128,93,72,68,66,73,88,136,177,215,221,222,198,155,128,148,148,195,175,162,173,92,63,57]],["admision",[175,156,183,203,203,193,120,175,137,76,58,104,229,218,177,26,67,136,193,204,143,54,103,143,110,71,46,65,37,122,132,139,54,95,139,133,34,47,35,66,101,104,88,48,161,158,127,145,34,31,41,51,148,174,88,174,189,60,167,208,66,62,40,36,108,80,128,156,65,35,91,145,63,62,49,105,141,149,182,183,122,102,102,118,74,53,114,155,140,187,233,197,150,117,97,115,75,93,140,169,179,162,233,149,154,162,174,165,98,81,110,134,143,107,174,127,114,83,112,117,114,45,44,85,94,100,133,103,82,106,68,108,75,85,38,41,32,51,73,80,40,31,39,147]],["cables",[73,69,107,85,81,121,174,217,246,249,240,214,100,103,84,47,107,62,78,44,69,148,174,231,107,96,102,77,90,68,81,60,95,135,93,76,126,163,105,84,151,119,109,110,100,121,140,170,112,171,112,120,134,55,72,61,57,113,215,233,82,160,76,93,144,75,45,77,79,116,220,231,91,157,128,61,135,120,99,76,49,119,138,118,82,136,147,102,143,79,94,66,133,214,199,157,108,89,155,54,116,113,106,188,215,226,193,211,67,75,138,125,129,124,201,212,216,221,193,219,86,84,136,159,160,149,196,211,234,249,223,203,128,117,136,185,161,61,151,181,209,218,208,170]],["trasera",[92,62,101,61,66,60,106,65,151,168,123,40,84,100,137,182,177,178,167,132,120,145,92,49,121,115,156,149,177,141,185,206,117,90,67,44,199,208,157,196,147,103,115,99,86,54,31,48,234,249,195,165,135,125,136,122,89,105,86,78,247,227,217,177,159,116,96,86,119,107,86,74,255,236,182,199,154,138,127,101,89,73,58,69,243,243,174,165,78,50,96,95,99,89,69,62,176,196,198,139,68,73,89,75,67,57,69,66,120,135,116,69,67,73,45,92,100,70,122,104,115,135,158,172,115,109,136,125,78,82,140,133,113,63,95,158,178,242,235,248,206,93,40,48]],["cadena",[37,36,52,45,29,51,62,47,51,47,90,86,87,68,57,123,79,48,60,99,70,85,114,164,133,109,108,133,119,76,51,61,61,54,154,121,183,154,143,137,98,113,95,133,87,106,105,132,122,97,78,80,68,66,93,134,126,139,187,181,71,58,97,113,122,135,159,181,188,187,210,140,102,56,105,129,151,157,174,184,204,205,125,103,39,84,76,108,168,171,86,56,143,174,173,65,8,42,21,14,74,89,10,7,71,123,138,93,8,18,12,7,7,7,7,7,7,7,7,8,9,12,14,11,11,11,11,45,9,9,8,10,21,38,47,38,36,16,14,18,11,11,10,15]],["cadena",[82,66,49,34,49,72,59,199,185,52,91,74,87,131,99,80,38,100,75,163,148,96,115,148,130,165,131,119,44,107,154,184,189,163,127,148,149,177,167,156,73,90,173,226,198,211,167,158,162,156,143,138,90,104,174,210,205,219,213,219,191,179,164,130,91,88,173,208,181,205,174,214,189,187,192,145,94,74,161,180,182,189,131,209,207,208,208,207,200,203,168,157,174,210,221,222,212,217,217,216,216,216,219,216,216,225,227,232,213,219,220,222,222,223,214,218,221,224,228,235,210,215,221,222,220,226,222,217,218,218,230,230,207,210,214,213,220,215,212,209,210,213,221,226]],["cadena",[5,5,5,21,35,60,55,44,49,70,94,111,18,9,10,33,48,50,40,51,62,70,91,113,41,18,24,32,22,42,66,63,76,109,134,150,14,17,27,35,49,39,83,125,141,136,139,162,25,49,38,74,123,130,146,147,143,93,53,72,14,38,53,150,186,98,122,68,43,40,88,129,21,9,56,66,90,12,41,81,132,162,153,145,56,16,24,52,135,55,133,167,185,165,151,140,67,68,88,152,240,142,170,215,191,133,126,125,71,62,112,158,244,231,245,248,164,115,120,120,29,44,70,142,228,246,244,185,129,116,119,121,77,62,45,126,218,238,167,122,111,110,111,114]],["cadena",[2,26,62,76,69,60,50,28,27,30,45,53,27,83,155,154,133,118,101,59,25,34,48,58,64,146,253,254,253,249,237,151,68,42,60,61,34,199,254,253,252,248,200,153,109,97,75,64,6,106,161,183,225,191,178,175,140,195,154,70,58,72,80,58,77,42,38,66,82,111,139,132,198,119,100,25,62,93,44,20,17,12,18,54,252,232,143,40,97,137,132,126,95,87,114,102,237,190,178,100,109,126,124,122,117,114,127,146,146,138,223,141,125,125,126,127,114,113,127,166,130,143,236,138,127,139,148,141,124,112,127,220,127,168,235,141,131,142,155,158,141,126,120,167]],["cadena",[217,218,198,164,165,142,102,97,101,149,122,81,185,150,125,95,96,133,132,108,59,42,15,36,114,82,121,177,126,47,22,51,72,43,23,69,56,102,105,23,10,17,23,33,64,36,40,52,19,35,7,12,16,17,6,13,26,48,87,45,1,50,77,25,4,18,14,9,22,33,24,43,38,92,104,26,1,11,21,32,31,15,41,58,172,252,240,80,36,35,34,26,33,21,78,162,144,237,252,80,94,58,24,30,127,61,104,137,205,140,194,42,21,1,4,44,75,39,109,64,152,20,11,8,12,124,55,34,50,25,127,187,1,7,71,0,21,67,62,1,2,10,82,164]],["cadena",[231,206,190,195,186,180,158,151,149,144,150,150,241,214,178,192,180,206,186,170,180,178,161,164,250,248,208,226,143,173,209,141,155,187,164,162,249,247,229,208,190,196,143,125,143,144,168,161,235,214,224,203,185,168,120,138,134,109,144,183,227,181,162,152,144,133,119,122,99,126,157,168,174,204,147,176,154,194,142,142,103,164,167,167,226,231,238,237,171,161,191,215,214,168,136,219,235,241,223,213,198,168,157,111,120,162,224,245,222,219,166,204,226,233,208,155,237,251,251,252,170,128,116,138,213,237,226,199,169,211,247,251,159,201,183,117,120,218,238,192,171,142,177,191]]]

// Vecino más próximo sobre luminancia normalizada. Una coincidencia nunca verifica piezas.
const zones={
 lateral:['Vista lateral del conjunto', [0,1,5,6]], motor:['Zona del motor',[5]],trasera:['Suspensión trasera',[1]],cadena:['Transmisión',[6]],mandos:['Mandos',[9]],manillar:['Manillar',[4]],tanque:['Soportes del tanque',[2]],cables:['Cableado',[8]],direccion:['Dirección',[3]],admision:['Admisión',[7]]
}
const order=[0,1,5,6,3,4,11,7,8,9,2]
const hints=[
 'Identifica los apoyos del bastidor y las fijaciones antes de añadir peso.',
 'Ubica los anclajes y separadores del amortiguador trasero.',
 'Deja libres los cables y mangueras. Presenta el asiento solo después de revisar el recorrido bajo él.',
 'Prepara el tren delantero. Separa las piezas de cada lado y localiza los anclajes de las rótulas en la foto original. Deja el acceso libre, sin tanque ni asiento.',
 'Identifica el recorrido del acelerador y los mandos antes de cubrir el manillar.',
 'Compara los puntos de apoyo del motor con el bastidor y revisa que no falten separadores.',
 'Comprueba la placa de retención del piñón y sus dos pernos. Revisa alineación, holgura y aprietes con datos aplicables. Una foto general no basta.',
 'Identifica admisión, filtro, escape y mangueras con el combustible cerrado.',
 'Presenta el mazo principal bajo el asiento, lejos de la cadena y del escape, con batería desconectada.',
 'Identifica las fichas del manillar por su función y pines antes de conectar.',
 'Haz la revisión final en frío. Solicita una revisión mecánica antes del primer arranque.',
 'Identifica ruedas, frenos y sus fijaciones. Para el montaje y ajuste hace falta documentación específica o revisión mecánica.'
]
const planKey='xyst405t-ruta-1', statesPlan=['Sin confirmar','Por montar','Montado, falta revisar','Revisado en la máquina']
let record={}, photos=[], busy=false, planSaved=true
try{const d=JSON.parse(localStorage.getItem(planKey));for(const i of order)if([1,2,3].includes(d?.[i]))record[i]=d[i]}catch{}
function predict(c){
 const data=c.getContext('2d').getImageData(0,0,12,12).data
 const v=Array.from({length:144},(_,i)=>(data[i*4]+data[i*4+1]+data[i*4+2])/3)
 function norm(a){
 const mean=a.reduce((x,y)=>x+y,0)/a.length
 const b=a.map(x=>x-mean),n=Math.hypot(...b)
 return b.map(x=>x/Math.max(1,n))
 }
 const x=norm(v)
 const scores=visionSamples.map(([k,t])=>[k,norm(t).reduce((a,b,i)=>a+b*x[i],0)]).sort((a,b)=>b[1]-a[1])
 const [k,score]=scores[0]
 return score>.76&&score-scores.find(t=>t[0]!==k)[1]>.045?k:null
}
function showPhotos(){
 const grid=el('shots'),offer=el('proposal')
 grid.replaceChildren();offer.replaceChildren()
 for(const photo of photos){
 const card=document.createElement('div'),img=new Image(),caption=document.createElement('div'),remove=document.createElement('button')
 img.src=photo.thumb;img.alt='Foto de consulta'
 caption.textContent=photo.k?'Posible vista · '+zones[photo.k][0]:'Sin coincidencia clara'
 remove.textContent='Quitar'
 remove.onclick=()=>{photos=photos.filter(x=>x!==photo);showPhotos()}
 card.append(img,caption,remove);grid.append(card)
 }
 const ids=[...new Set(photos.flatMap(x=>x.k?zones[x.k][1]:[]))]
 if(ids.length){
 const title=document.createElement('p')
 title.textContent='¿Qué está montado? Marca solo lo que reconoces. La similitud de la foto no confirma el montaje.'
 offer.append(title)
 for(const id of ids){
 const l=document.createElement('label'),box=document.createElement('input')
 box.type='checkbox';box.value=id;box.checked=record[id]>=2
 l.style.display='flex';l.style.alignItems='center';l.style.gap='10px';box.style.width='25px'
 l.append(box,entries[id][0]);offer.append(l)
 }
 const apply=document.createElement('button');apply.className='primary';apply.textContent='Usar lo marcado y ver qué sigue'
 apply.onclick=()=>{
 for(const b of offer.querySelectorAll('input'))if(b.checked&&record[b.value]!==3)record[b.value]=2
 persistPlan();el('plan').scrollIntoView({block:'start'})
 }
 offer.append(apply)
 }else if(photos.length){offer.textContent='No reconozco la zona con suficiente seguridad. Elige los conjuntos manualmente.';el('inventory').open=true}
}
async function readPhotos(e){
 if(busy)return
 busy=true
 const files=Array.from(e.target.files);e.target.value=''
 let errors=0,skipped=0
 el('vmsg').textContent='Comparando en este dispositivo…'
 for(const file of files){
 if(photos.length>=6){skipped++;continue}
 const u=URL.createObjectURL(file)
 try{
 const im=new Image();im.src=u;await im.decode()
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 const scale=Math.min(1,480/Math.max(im.width,im.height))
 c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale))
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height)
 const thumb=c.toDataURL('image/jpeg',.84)
 const tiny=document.createElement('canvas');tiny.width=tiny.height=12
 const t=tiny.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(c,0,0,12,12)
 photos.push({thumb,k:predict(tiny)})
 }catch{errors++}finally{URL.revokeObjectURL(u)}
 }
 busy=false
 el('vmsg').textContent=(errors?'Alguna imagen no se pudo leer. Usa JPG o PNG. ':'')+(skipped?'Máximo 6 fotos. ':'')+'Comparación local. Las imágenes se descartan al recargar.'
 showPhotos()
}
el('snap').onchange=el('album').onchange=readPhotos
function persistPlan(){
 try{localStorage.setItem(planKey,JSON.stringify(record));planSaved=true}catch{planSaved=false}
 drawPlan()
}
function openTopic(i,review){
 paint(i,review?3:0)
 res.scrollIntoView({block:'start'})
}
function drawPlan(){
 const list=el('parts'),plan=el('plan')
 list.replaceChildren()
 for(const i of order){
 const l=document.createElement('label'),s=document.createElement('select')
 l.append(entries[i][0]);statesPlan.forEach((t,n)=>s.add(new Option(t,n)))
 s.value=record[i]||0;s.dataset.part=i
 s.onchange=()=>{record[i]=Number(s.value);persistPlan();showPhotos();el('parts').querySelector('[data-part="'+i+'"]').focus({preventScroll:true})}
 l.append(s);list.append(l)
 }
 const first=order.find(i=>!(record[i]>=2)),waiting=order.filter(i=>record[i]===2)
 const review=waiting.includes(6)?6:waiting[0]
 const target=first??review??10
 const count=order.filter(i=>record[i]>=2).length
 plan.innerHTML=`<small>${count} DE 11 CONJUNTOS MONTADOS · ${waiting.length} POR REVISAR</small>
 <h3>${first!==undefined?'Prepara':review!==undefined?'Revisa':'Revisión final'} · ${entries[target][0]}</h3>
 <p>${hints[target]}</p>${record[target]===undefined&&target!==10?'<p>Falta confirmar si ya lo montaste. Si está listo, regístralo abajo.</p>':''}
 ${review!==undefined?'<div class="stop"><b>Antes de seguir · '+entries[review][0]+'</b><p>'+hints[review]+'</p><button id="checkNow">Ver comprobaciones</button></div>':''}
 <button id="topicNow" class="primary">Ver guía de ${entries[target][0].toLowerCase()}</button>
 ${first!==undefined?'<button id="already">Ya está montado · falta revisar</button>':''}
 <button id="changePlan">Cambiar estado de las piezas</button>
 <p>${planSaved?'Orden orientativo. Elige el estado real de cada conjunto.':'Sin almacenamiento. El avance solo dura en esta pantalla.'} No arranques ni circules por completar esta lista.</p>`
 el('topicNow').onclick=()=>openTopic(target,first===undefined)
 if(el('checkNow'))el('checkNow').onclick=()=>openTopic(review,true)
 if(el('already'))el('already').onclick=()=>{record[first]=2;persistPlan();showPhotos();plan.scrollIntoView({block:'start'})}
 el('changePlan').onclick=()=>{el('inventory').open=true;el('inventory').scrollIntoView({block:'center'})}
}
drawPlan()

})()
