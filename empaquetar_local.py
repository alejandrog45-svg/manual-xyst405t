"""Empaqueta la guía móvil para uso sin red, sin alterar la configuración de Sites."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from base64 import b64encode
import json
root=Path(__file__).resolve().parent
dist=root/('docs' if (root/'docs').is_dir() else 'dist')
out=root/'outputs'
out.mkdir(exist_ok=True)
media={}
for f in (dist/'assets').iterdir():
    if f.suffix in ('.mp4','.webp','.jpg'):
        media['assets/'+f.name]=[{'jpg':'image/jpeg','webp':'image/webp','mp4':'video/mp4'}[f.suffix[1:]],b64encode(f.read_bytes()).decode()]
html=(dist/'index.html').read_text('utf8')
html=html.replace('<link rel="stylesheet" href="retomar.css">','<style>'+(dist/'retomar.css').read_text('utf8')+'</style>')
html=html.replace('<head>',"""<head><script>
const localFiles=Object.fromEntries(Object.entries("""+json.dumps(media)+""").map(([key,[type,data]])=>[key,URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type}))]))
const offlineSrc=s=>localFiles[s]||s
</script>""")
for name in ['asistente','retomar']:
    js=(dist/(name+'.js')).read_text('utf8')
    if name=='asistente':
        js=js.replace(' const checks=i===11',' pics.forEach(pic=>pic[0]=offlineSrc(pic[0]))\n const checks=i===11').replace("player.poster=path+'.jpg';player.src=path+'.mp4'","player.poster=offlineSrc(path+'.jpg');player.src=offlineSrc(path+'.mp4')")
    html=html.replace('<script defer src="'+name+'.js"></script>',"<script>document.addEventListener('DOMContentLoaded',()=>{\n"+js+"\n})</script>")
html=html.replace('src="assets/foto-01.webp"','').replace('img.src=s.src','img.src=offlineSrc(s.src)')
html=html.replace('<link rel="preload" as="image" href="assets/foto-01.webp" fetchpriority="high">','')
for key in media:
    if 'taller-' in key:
        html=html.replace('src="'+key+'"','src="${offlineSrc(\''+key+'\')}"').replace('href="'+key+'"','href="${offlineSrc(\''+key+'\')}"')
(out/'Manual_XYST405T.html').write_text(html,'utf8')
with ZipFile(out/'manual-movil-sin-conexion.zip','w',ZIP_DEFLATED) as z:
    for key in [*media,'asistente.js','retomar.js','retomar.css','index.html']:
        z.write(dist/key,key)
with ZipFile(out/'manual-movil-sin-conexion.zip') as z: assert z.testzip() is None
print(len(media),len(html))
