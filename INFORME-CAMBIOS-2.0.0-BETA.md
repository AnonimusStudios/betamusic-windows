# ẞetaMusic 2.0.0 Beta.1 — Informe de cambios

## Base
Se parte del ZIP `BetaMusic-1_9_89-Windows-Source.zip` recibido en esta conversación. Se conservaron el motor de audio, la biblioteca, las barras, los widgets, los procesos Electron, los formatos de metadatos y las rutas de reproducción existentes.

## Experiencia inmersiva
- Reestructuración del escenario para soportar dos estados: reproducción centrada y vista dividida con letras.
- La portada y los metadatos se animan hacia la columna izquierda. El panel de letras ocupa la columna derecha. La barra de progreso ocupa la fila inferior a todo el ancho.
- El Edge de portada es un contorno lineal animado; el borde utiliza `border-radius: inherit` para respetar la silueta de la carátula.
- EQ ya no aparece dentro del modo inmersivo.
- El cierre y la lista aparecen por proximidad del puntero a las zonas superior y esquina inferior derecha, respectivamente. Se conserva Escape y el acceso por teclado.
- Lista de reproducción renderiza `state.queueIds` a partir de `state.currentId`; al seleccionar una pista llama a `playById`, sin crear una cola separada.

## Letras
- Se reutiliza `openLyrics` con un destino UI (`modal` o `immersive`), conservando el orden de fuentes: letras incrustadas/recuperadas, letras externas cacheadas y búsqueda LRCLIB.
- La vista inmersiva representa el resultado de `syncedLyrics`/LRC con botones temporizados que permiten buscar a la marca temporal seleccionada. Para texto plano, presenta párrafos normales sin marcar líneas como sincronizadas.
- `updateLyricsHighlight` actualiza tanto la ventana de letras habitual como la vista inmersiva y desplaza la línea activa solo cuando cambia.
- La carga de la pista nueva se invalida por token para evitar que una búsqueda antigua pinte letras de otra canción. Se añade clave de pista para no repetir la búsqueda en cada render del reproductor.

## No modificado
`main.js`, `preload.js`, `widget.html`, `premium-widget.html`, `edge-tab.html`, `statistics.js`, `.npmrc`, y el esquema IndexedDB no se alteraron. No hay nuevas dependencias.
