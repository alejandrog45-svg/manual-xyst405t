function startWorkshop([guide,pics,mobile]){
 const css=document.createElement('style')
 css.textContent=`
 .workshop{background:#f0f7f6;color:#123936;border-left:4px solid #087469;border-radius:10px;padding:16px;margin:16px 0;line-height:1.5;min-width:0;font-size:17px}
 .workshop strong{display:block;font-size:19px;line-height:1.32;margin:.5em 0}
 .workshop small{font-weight:800;letter-spacing:.07em;color:#14635b}
 .workshop select,.workshop textarea{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;background:white;color:#123936;font:inherit;border:1px solid #769692;border-radius:8px;padding:10px;margin:8px 0}
 .workshop label{display:block;font-weight:600;margin-top:12px}
 .workshop summary{cursor:pointer;font-weight:700;padding:10px 0}
 .workshop a{color:#07566d;text-decoration:underline}
 .workshop img{display:block;position:static;width:100%;height:auto;max-height:360px;object-fit:contain;background:#17322f;border-radius:8px;margin:10px 0 4px}
 .workshop output{display:block;background:white;border-radius:8px;padding:12px;margin:10px 0}
 .workshop [hidden]{display:none}
 .wk-jump{display:inline-block;color:#fff;background:#116459;border:1px solid #fff;border-radius:9px;font-size:16px;padding:10px 14px;margin:6px 0;cursor:pointer}
 `
 document.head.append(css)
 const key='xyst405t-taller-1'
 let data={}
 try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const selector=mobile?'#objective':'.step-panel .objective'
 const jump=document.createElement('button')
 jump.className='wk-jump'
 jump.textContent='Consultar paso 07 · Cadena'
 document.querySelector(mobile?'header nav':'[data-index]').closest(mobile?'nav':'ul,ol,nav,aside').before(jump)
 jump.onclick=()=>{
  if(mobile){const sel=document.querySelector('#stepSelect');sel.value='6';sel.dispatchEvent(new Event('change'))}
  else document.querySelector('[data-index="6"]').click()
  requestAnimationFrame(()=>document.querySelector('#wk6').scrollIntoView({block:'center'}))
 }
 function draw(el,i){
  const [name,q,yes,no]=guide[i],chain=i===6
  const box=document.createElement('section')
  box.className='workshop';box.id='wk'+i
  el.nextElementSibling?.classList.contains('workshop')&&el.nextElementSibling.remove()
  el.after(box)
  box.innerHTML=`<small>GUÍA DE TALLER · ${name.toUpperCase()}</small>
  ${chain?`<p>13 dic 2026 · Volviste a colocar el piñón anterior, marcado 420 / 14T. Corona y cadena originales. Mantén la cadena remachada cerrada.</p>
  <b>Motor apagado y chasis estable. No uses la prensa ni gires la rueda para obligar a la cadena a subir.</b>`:''}
  <label><strong>${q}</strong><select><option>Por comprobar</option><option>${chain?'Sí, asentó en ambos':'Sí, coincide'}</option><option>${chain?'No alcanza o queda encima':'No coincide'}</option></select></label>
  <output aria-live="polite"></output>
  ${chain?`<div class="sym" hidden><label>¿Dónde se detiene?<select><option>Ubicar el punto</option><option>Abajo de la corona</option><option>En el rodillo o la pletina</option><option>Queda tirante o no llega</option><option>Se desvía hacia un lado</option></select></label><output></output></div>
  <details open><summary>Comparar con el desmontaje · 5 fotos</summary>
  __PHOTOS__</details>
  <details><summary>Qué falta verificar y fuentes</summary>El espacio de una ranura no confirma recorrido útil del portaeje. La función del perno con resorte, el par de apriete y la holgura siguen sin confirmar. No ajustes por ensayo. Verifica la retención del piñón y solicita revisión mecánica antes de usarlo.
  <p><a href="https://www.didchain.com/blogs/news/d-i-d-chain-maintenance" target="_blank" rel="noopener">D.I.D · alineación y desgaste</a> (criterios generales).</p>
  <a href="https://skybike.ua/cep-privoda-sadnego-kolesa-420-94/" target="_blank" rel="noopener">Skybike · catálogo Panda 110</a>. La ficha de venta no determina la longitud de tu cadena. El PDF Tao G125 es de otro modelo.</details>`:''}
  <details><summary>Mis notas de este paso</summary><textarea rows="3" aria-label="Observaciones del paso" placeholder="Qué vi, qué falta y qué pieza comparé"></textarea><span></span></details>
  <small class="status"></small>`
  const [answer,sym]=box.querySelectorAll('select'),[out,tip]=box.querySelectorAll('output'),note=box.querySelector('textarea')
  const saved=data[i]||{}
  answer.selectedIndex=saved.a||0
  if(sym)sym.selectedIndex=saved.s||0
  note.value=saved.n||''
  function update(save){
   const a=answer.selectedIndex
   out.textContent=[chain?'Mira de lado, sin mover la transmisión. Comprueba si los rodillos quedan entre los dientes en la parte inferior de la corona o si la cadena pasa por delante.':'Primero compara la foto con tu montaje. Si no puedes verlo, deja la comprobación abierta.',yes,no][a]
   if(sym){
    box.querySelector('.sym').hidden=a!==2
    tip.textContent=['Compara el punto de contacto con las fotos inferiores.','Distingue si los rodillos descansan sobre las puntas o si la cadena pasa por fuera de la corona. No hagas palanca.','Busca contacto con el borde de la pletina y compara la ruta con las dos vistas del rodillo. No retires la guía.','No deduzcas que faltan eslabones. Hace falta identificar la regulación y el límite real del portaeje antes de soltar fijaciones.','Observa desde atrás si el tramo recto se desvía al entrar en la corona. Comprueba orientación y separadores con un mecánico antes de ajustar.'][sym.selectedIndex]
   }
   if(save){
    data[i]={a,s:sym?.selectedIndex||0,n:note.value}
    const status=box.querySelector('.status')
    try{localStorage.setItem(key,JSON.stringify(data));status.textContent='Guardado en este dispositivo'}catch{status.textContent='Solo en esta sesión'}
   }
  }
  box.onchange=()=>update(true);note.oninput=()=>update(true);update(false)
 }
 if(mobile){
  const el=document.querySelector(selector),refresh=()=>draw(el,Number(document.querySelector('#stepSelect').value))
  new MutationObserver(refresh).observe(el,{childList:true});refresh()
 }else document.querySelectorAll(selector).forEach(draw)
 const next=document.getElementById(mobile?'next':'nextBtn')
 next.addEventListener('click',e=>{
  const host=mobile?document.querySelector('article'):document.querySelector('.step-panel:not([hidden])')
  const answer=host.querySelector('.workshop select')
  const missing=mobile&&host.querySelector('input[type=checkbox]:not(:checked)')
  if(answer.selectedIndex===2||(answer.closest('#wk6')&&answer.selectedIndex!==1)||missing){
   e.stopImmediatePropagation()
   const target=answer.selectedIndex!==1&&(answer.closest('#wk6')||answer.selectedIndex===2)?answer:missing
   target.focus();target.scrollIntoView({block:'center'})
   host.querySelector('.workshop .status').textContent=target===answer?'Resuelve la comprobación antes de avanzar.':'Faltan casillas de verificación.'
  }
 },true)
}
