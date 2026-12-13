# Manual de armado XYST405T

[Abrir la guía en GitHub Pages](https://alejandrog45-svg.github.io/manual-xyst405t/) · [Abrir en Sites](https://manual-xyst405t-movil.alejandrog45.chatgpt.site/)

Empieza con **¿Qué sigue?**. Selecciona hasta seis fotos o indica el estado de las piezas. Confirma en la máquina cada conjunto. La comparación de luminosidad contra 23 referencias solo propone zonas parecidas. No comprueba aprietes, holgura ni seguridad. Es una guía visual del desmontaje, sin certificación del fabricante.

Las fotos de consulta se procesan en el navegador. El progreso se guarda por dispositivo y dirección web. Los dos sitios no comparten el avance.

## Editar desde GitHub

Pages sirve la carpeta **docs** de la rama **main**. La lógica interactiva está en docs/asistente.js y las fotos y clips en docs/assets. Los cambios directos en esos archivos se publican con Pages. El HTML se genera desde build_site.py, asistente.html, revision.html, pasos-publicados.json y guia_taller.py y .js. Si cambias esas fuentes, regenera docs/index.html antes de publicar. Evita editar solo el HTML generado.

## Validar y preparar sin conexión

Con Python 3.11 y Node 22 o posterior, desde la carpeta del repositorio, ejecuta en orden

    python -B build_site.py
    node verify_guide.cjs
    python -B empaquetar_local.py

El último comando crea el manual autónomo y el ZIP en outputs. No se necesitan los originales ni paquetes de Python adicionales. Para probar el sitio local sirve docs con python -m http.server 8080 --directory docs y visita http://localhost:8080. Sites se publica por separado.
