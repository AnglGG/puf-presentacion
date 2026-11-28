# PUF Modeling Attacks · Grupo H

Presentación animada sobre el artículo de Rührmair et al. (IEEE TIFS 2013), con demo en directo.

- **Verla:** https://anglgg.github.io/puf-presentacion/ (→ o clic avanza, ← retrocede, F pantalla completa; la demo en directo está en la diapositiva 18).
- **PDF:** https://anglgg.github.io/puf-presentacion/presentacion.pdf
- **Sin conexión:** descarga `presentacion.html` de este repositorio y ábrelo en el navegador.

La web y el PDF se regeneran solos, en uno o dos minutos, cada vez que se fusiona algo en `main` (pestaña **Actions**, flujo «Publicar»).

## Cambiar un texto

1. Crea una rama desde `main` (por ejemplo `javi/diapositiva-5`). Desde la web de GitHub también vale: abre el fichero, pulsa el lápiz y, al guardar, elige «Create a new branch» y «Propose changes».
2. Abre `fuente/src/slides.html` y busca el texto que quieras cambiar (Ctrl+F). Cada diapositiva empieza con un comentario como `<!-- 17b · Límites de la demo -->`; el número del comentario **no** es el que se ve en pantalla, así que busca por el texto.
3. Cambia solo el texto entre `>` y `<`. No borres las etiquetas (`<span …>`, `</div>`…).
4. Abre un pull request hacia `main` y fusiónalo. Cualquiera del grupo puede fusionar.
5. Espera uno o dos minutos y recarga la web. Si algo falla, aparece en rojo en la pestaña **Actions**.

No subas `presentacion.html` a mano: lo regenera GitHub.

Para ver el cambio en tu ordenador antes de subirlo (opcional; solo necesita Python 3, en Windows, macOS o Linux): abre una terminal en la carpeta del repositorio, ejecuta `python fuente/build.py` (o `python3 fuente/build.py`) y abre `presentacion.html`. La primera vez descarga GSAP y las fuentes, así que necesita Internet.

Otros ficheros de `fuente/src/`: `builders.js` (animaciones y gráficos dibujados con código, como la línea temporal o la leyenda del mapa) y `deck.css` (estilo).
