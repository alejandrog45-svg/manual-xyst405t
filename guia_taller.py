"""Guía compartida por el manual de escritorio y el móvil."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
GUIDE = [
("Chasis y fijaciones","¿Puedes ubicar cada perno y separador en su conjunto original?","Compara ambos lados del bastidor y registra el orden de las arandelas por punto de montaje.","Separa las piezas dudosas por zona. No uses un perno solo porque entra en la rosca."),
("Suspensión","¿Los dos extremos del amortiguador coinciden con las fotos, incluidos los separadores?","Comprueba visualmente que el resorte no toca cables ni mangueras.","Detente si hay una oreja doblada o un espacio lateral sin explicar. No comprimas el resorte para corregirlo."),
("Tanque y asiento","¿Se reconocen las gomas de apoyo y el paso de las mangueras?","Revisa debajo del asiento que el mazo quede libre de los puntos de apoyo.","Mantén el tanque sin combustible. Localiza la goma o el soporte faltante antes de apretar."),
("Dirección","¿Coinciden las fijaciones y seguros de cada lado con el desmontaje?","Revisa que los fuelles estén íntegros y las líneas de freno queden libres.","Si falta un seguro o una rótula tiene juego, deja la dirección fuera de servicio hasta revisión mecánica."),
("Manillar","¿Los cables quedan libres en ambos extremos del giro?","Con el motor apagado, comprueba que el acelerador vuelva solo al soltarlo.","Identifica dónde se tensa la funda. No arranques si el mando se traba."),
("Motor","¿Cada anclaje apoya sin huecos ni soportes deformados?","Registra qué aprietes cuentan con valor documentado. Un perno apretado sigue sin verificar si falta ese dato.","No uses los pernos para acercar soportes separados. Compara casquillos y orientación con el desmontaje."),
("Transmisión","Con el piñón viejo puesto, ¿la cadena cerrada alcanzó y asentó en ambos engranajes?","Mantén el motor apagado. Compara el marcado, los dientes y la posición lateral de ambos piñones. Que alcance con el viejo orienta la revisión hacia el repuesto o su montaje. No demuestra que el viejo sea apto para circular.","No fuerces el último tramo. Revisa abajo dónde queda la cadena respecto de la corona y del rodillo. Si tampoco alcanza con el original, la diferencia entre piñones por sí sola no explica el problema."),
("Admisión y escape","¿Puedes seguir cada manguera desde su origen hasta su destino?","Comprueba visualmente que las uniones y abrazaderas estén completas y lejos del escape.","No tapes ni conectes una manguera por descarte. Identifica si es alimentación, ventilación o drenaje con documentación del carburador."),
("Bajo el asiento","¿Cada ramal conserva su recorrido sin quedar atrapado por el asiento?","Revisa los puntos de roce con el amortiguador y las aristas del chasis.","Deja la batería desconectada. Identifica el primer cruce dudoso y compara el ramal con la foto antes de fijarlo."),
("Mandos eléctricos","¿Coinciden la llave del conector, el número de pines y la función documentada?","Comprueba que los terminales no estén hundidos y que el mazo no tire al girar.","Aísla el conector dudoso sin energizarlo. El color por sí solo no identifica la función."),
("Revisión en frío","¿Se verificaron frenos, dirección, ruedas, transmisión y aprietes con datos aplicables?","Revisa los registros de los pasos anteriores con un mecánico antes del primer arranque. Completar la lista no certifica el armado.","Vuelve al primer punto sin comprobar. Mantén el vehículo fuera de servicio y sin alimentación hasta resolverlo.")
]
PHOTOS = [
("20250927_202105","Piñón original · compara la cara exterior y la placa de dos pernos."),
("20250922_221437","Corona · observa cómo se apoyaba la cadena antes de desmontar."),
("20250923_153220","Tramo inferior · localiza el rodillo respecto del bastidor."),
("20250923_153223","Segundo ángulo del rodillo · la foto no determina su regulación."),
("20250928_133350","Vista general del basculante durante el desmontaje. La cadena ya está suelta.")
]

def enhance(page, mobile=False):
    pics=[]
    for stamp,caption in PHOTOS:
        url=f'assets/taller-{stamp}.webp'
        folder=ROOT/('docs' if (ROOT/'docs').is_dir() else 'dist')
        if not (folder/url).is_file():
            raise FileNotFoundError(url)
        pics.append((url,caption))
    script=(ROOT/'guia_taller.js').read_text(encoding='utf-8')
    script=script.replace('__PHOTOS__',''.join(f'<a href="{url}" target="_blank" rel="noopener"><img loading="lazy" src="{url}" alt="{caption}">{caption}</a>' for url,caption in pics))
    return page.replace('</body>','<script>\n'+script+'\nstartWorkshop('+json.dumps([GUIDE,pics,mobile],ensure_ascii=False)+');</script></body>')
