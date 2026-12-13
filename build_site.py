from __future__ import annotations

import html
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DIST = HERE / ('docs' if (HERE / 'docs').is_dir() else 'dist')
ASSETS = DIST / 'assets'

def prepare_steps():
    return json.loads((HERE / 'pasos-publicados.json').read_text(encoding='utf8'))

def render(steps: list[dict]) -> str:
    encoded = json.dumps(steps, ensure_ascii=False).replace("</", "<\\/")
    first = steps[0]
    first_title = html.escape(first["titulo"])
    first_src = html.escape(first["src"])
    return f'''<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#17281f">
  <meta name="description" content="Manual móvil de armado paso a paso de la cuatrimoto XYST405T">
  <title>Armado XYST405T</title>
  <link rel="preload" as="image" href="{first_src}" fetchpriority="high">
  <style>
    :root{{--ink:#17221c;--muted:#5d685f;--paper:#f5f3ea;--card:#fff;--green:#1c6b45;--green2:#dff2e7;--red:#8b2424;--line:#d7ddd7}}
    *{{box-sizing:border-box}} html{{scroll-behavior:smooth}} body{{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}}
    button,select,input{{font:inherit}} button,select{{min-height:48px}} button{{cursor:pointer}}
    .safety{{position:sticky;top:0;z-index:5;padding:9px 14px;background:var(--red);color:#fff;text-align:center;font-size:.82rem;font-weight:800}}
    header,main,footer{{width:min(760px,100%);margin:auto}} header{{padding:22px 16px 12px}} h1{{margin:0;font-size:clamp(1.65rem,7vw,2.4rem);line-height:1.1}} .sub{{color:var(--muted);margin:.5rem 0 1rem}}
    .progress-wrap{{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}} progress{{width:100%;height:14px;accent-color:var(--green)}}
    nav{{display:grid;grid-template-columns:1fr 56px;gap:8px;margin-top:14px}} select{{width:100%;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff}} .go{{border:0;border-radius:10px;background:var(--green);color:white;font-weight:800}}
    main{{padding:0 12px 90px}} article{{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 8px 28px #17332112}}
    .content{{padding:18px}} .kicker{{color:var(--green);font-weight:800;text-transform:uppercase;font-size:.78rem;letter-spacing:.08em}} h2{{font-size:1.5rem;line-height:1.18;margin:.35rem 0 .55rem}} h3{{font-size:1rem;margin:1.25rem 0 .45rem}} ol{{padding-left:1.35rem}} li+li{{margin-top:.45rem}}
    figure{{margin:0;background:#e9ece8}} img{{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain}} figcaption{{padding:7px 12px;color:var(--muted);font-size:.78rem;background:#fff}}
    .alert{{border-left:4px solid var(--red);background:#fff0ef;padding:10px 12px;border-radius:6px;margin:15px 0}}
    fieldset{{border:1px solid var(--line);border-radius:12px;padding:10px;margin:18px 0 0}} legend{{font-weight:800}} label.check{{display:flex;gap:10px;align-items:flex-start;padding:9px 4px}} input[type=checkbox]{{width:22px;height:22px;flex:none;accent-color:var(--green)}}
    .actions{{position:fixed;bottom:0;left:0;right:0;z-index:4;display:grid;grid-template-columns:1fr 1.4fr;gap:8px;padding:10px max(12px,calc((100% - 736px)/2));background:#ffffffed;border-top:1px solid var(--line);backdrop-filter:blur(8px)}} .actions button{{border:1px solid var(--green);border-radius:10px;background:#fff;color:var(--green);font-weight:800}} .actions .next{{background:var(--green);color:#fff}}
    footer{{padding:20px;text-align:center;color:var(--muted);font-size:.8rem}}
    @media(min-width:620px){{article{{display:grid;grid-template-columns:1.05fr .95fr}} figure{{grid-column:2;grid-row:1}} .content{{grid-column:1;grid-row:1}}}}
    @media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
  </style>
</head>
<body>
  <div class="safety">SEGURIDAD: batería desconectada · combustible cerrado · motor frío · vehículo estable</div>
  <header>
    <h1>Armado XYST405T</h1>
    <p class="sub">Guía móvil basada en las fotos originales de tu cuatrimoto.</p>
    <div class="progress-wrap"><progress id="progress" value="0" max="100" aria-label="Progreso del armado"></progress><strong id="progressText">0%</strong></div>
    <nav aria-label="Ir directamente a un paso"><select id="stepSelect" aria-label="Seleccionar paso"></select><button class="go" id="go" type="button" aria-label="Abrir paso">Ir</button></nav>
  </header>
  <main><article aria-live="polite">
    <div class="content">
      <div class="kicker" id="kicker">Paso 1 de {len(steps)}</div><h2 id="title">{first_title}</h2><p id="objective"></p>
      <h3>Qué hacer</h3><ol id="actions"></ol><p class="alert" id="alert"></p>
      <fieldset><legend>Confirmar antes de seguir</legend><div id="checks"></div></fieldset>
    </div>
    <figure><img id="photo" src="{first_src}" width="{first['width']}" height="{first['height']}" fetchpriority="high" alt="{first_title}"><figcaption>Foto original XYST405T — toca para ampliar</figcaption></figure>
  </article></main>
  <div class="actions"><button id="prev" type="button">← Anterior</button><button class="next" id="next" type="button">Siguiente →</button></div>
  <footer>El progreso se guarda solo en este dispositivo. Los torques deben confirmarse con documentación del componente.</footer>
  <script>
    const STEPS={encoded};
    const KEY='xyst405t-mobile-progress-v1';
    let state={{step:0,checks:{{}}}};try{{const old=JSON.parse(localStorage.getItem(KEY));if(old?.checks)state=old}}catch{{}}
    const $=id=>document.getElementById(id); let current=Math.min(Math.max(Number(state.step)||0,0),STEPS.length-1);
    function save(){{state.step=current;try{{localStorage.setItem(KEY,JSON.stringify(state))}}catch{{document.querySelector("footer").textContent="Progreso solo en memoria. Confirma los torques del componente."}}}}
    function allChecks(){{return STEPS.reduce((n,s)=>n+s.verificar.length,0)}}
    function updateProgress(){{const done=Object.values(state.checks).filter(Boolean).length,pct=Math.round(done/allChecks()*100);$('progress').value=pct;$('progressText').textContent=pct+'%'}}
    function render(){{const s=STEPS[current];$('kicker').textContent=`Paso ${{current+1}} de ${{STEPS.length}}`;$('title').textContent=s.titulo;$('objective').textContent=s.objetivo;$('alert').textContent='Atención: '+s.alerta;$('actions').replaceChildren(...s.acciones.map(x=>{{const li=document.createElement('li');li.textContent=x;return li}}));
      const checks=s.verificar.map((x,i)=>{{const label=document.createElement('label');label.className='check';const input=document.createElement('input');input.type='checkbox';const key=current+'-'+i;input.checked=Boolean(state.checks[key]);input.addEventListener('change',()=>{{state.checks[key]=input.checked;save();updateProgress()}});const span=document.createElement('span');span.textContent=x;label.append(input,span);return label}});$('checks').replaceChildren(...checks);
      const img=$('photo');img.src=s.src;img.width=s.width;img.height=s.height;img.alt='Paso '+(current+1)+': '+s.titulo;img.loading=current===0?'eager':'lazy';$('stepSelect').value=String(current);$('prev').disabled=current===0;$('next').textContent=current===STEPS.length-1?'Revisar desde inicio':'Siguiente →';save();updateProgress();scrollTo({{top:0,behavior:'smooth'}})}}
    STEPS.forEach((s,i)=>{{const o=document.createElement('option');o.value=i;o.textContent=String(i+1).padStart(2,'0')+'. '+s.titulo;$('stepSelect').append(o)}});
    $('go').addEventListener('click',()=>{{current=Number($('stepSelect').value);render()}});$('stepSelect').addEventListener('change',()=>{{current=Number($('stepSelect').value);render()}});$('prev').addEventListener('click',()=>{{if(current>0){{current--;render()}}}});$('next').addEventListener('click',()=>{{current=current<STEPS.length-1?current+1:0;render()}});$('photo').addEventListener('click',()=>window.open($('photo').src,'_blank','noopener'));
    render();
  </script>
</body>
</html>'''


if __name__ == "__main__":
    import sys
    sys.path.insert(0,str(HERE))
    from guia_taller import enhance
    steps = prepare_steps()
    for step in steps:
        if not (DIST / step['src']).is_file():
            raise FileNotFoundError(step['src'])
    for stem in ('bastidor','suspension','motor','ramal'):
        for ext in ('.mp4','.jpg'):
            if not (ASSETS/(stem+ext)).is_file():
                raise FileNotFoundError(stem+ext)
    assistant = (HERE / "asistente.html").read_text("utf-8-sig").replace("__REVISION__", (HERE / "revision.html").read_text("utf-8"))
    page = enhance(render(steps), mobile=True).replace("  <header>",assistant+'<details id="manual"><summary>Consultar el manual completo · 11 pasos</summary><header>').replace("</head>",'<link rel="stylesheet" href="retomar.css"></head>')
    page = page.replace("scrollTo({top:0,behavior:'smooth'})", "if(document.readyState!=='loading')document.querySelector('header').scrollIntoView({block:'start'})")

    page = page.replace("</footer>", "</footer></details>")
    (DIST / "index.html").write_bytes(page.encode("utf-8"))
    total = sum(path.stat().st_size for path in DIST.rglob("*") if path.is_file())
    print(f"OK: {len(steps)} pasos, {len(list(ASSETS.glob('*.webp')))} imágenes, {total / 1024:.0f} KB")
