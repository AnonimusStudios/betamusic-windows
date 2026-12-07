# Informe de pruebas — ẞetaMusic 1.9.89

## Resultado
`npm run check` termina con código 0: todas las pruebas heredadas de 1.9.88 + 4 nuevas.

## Pruebas nuevas (comportamiento sobre el `app.js` real, `scripts/lib/app-harness.js`)
| Archivo | Qué comprueba |
|---|---|
| `check-1-9-89-play-next-queue.js` | A→D→B→C y A→D→C→B con gapless×crossfade (4 combinaciones); precarga obsoleta e invalidación con gapless apagado; precarga en vuelo; carrera de crossfade (D elegido durante la preparación); botón Siguiente; elegir pista durante un crossfade sin deck fantasma; reordenar y limpiar; recuperación tras reiniciar; aleatorio; repetición de pista y de cola; sin duplicados; un solo deck sonando. |
| `check-1-9-89-progress-bars.js` | Huella SHA-256 del CSS/JS de BarDefault/BarPremium de 1.9.88; tres opciones; preferencias antiguas y valor desconocido → BarDefault; clases exclusivas y solo en ẞetaPremium; colores por portada, neutral sin herencia, portadas grises; progreso acotado y arrastre; sin bucles JS, blur ni recursos externos; movimiento seguro. |
| `check-1-9-89-cover-aura.js` | Activar/desactivar sin restos, sin duplicar, independiente de `showCoverGlow`, ausente en otros temas, claro/oscuro, paleta y neutral, sin transformar la imagen, rendimiento/movimiento reducido. |
| `check-1-9-89-immersive-mode.js` | Solo ẞetaPremium, entrar/salir 4+ veces, botones, cambio de canción/portada/colores, sin portada, progreso real y arrastre, Escape con y sin EQ, cambio de tema, archivos protegidos (main, preload, widgets, statistics, .npmrc) intactos por huella, CSS acotado. |

Las pruebas de cola y de Escape se validaron por mutación: fallan sobre el 1.9.88 original (precarga obsoleta con gapless apagado) y al quitar la protección de Escape.

## Verificación adicional en Chromium real (no incluida en `npm run check`)
- Carga del `index.html` real: sin errores de consola; ẞetaPremium activa el botón inmersivo.
- Modo inmersivo: capturas en claro, oscuro, 420×640 y 760×330; portada centrada (590, 380 en 1180×760); EQ se abre/cierra sin salir del modo; Escape; cambio de tema.
- Persistencia con recarga real: BarSamsung + aura se conservan; BarPremium también; ajustes antiguos → BarDefault.
- Audio real (WAV de 9 s), ajustes por defecto: A→D→B→C con crossfade y A→D→B sin él, en 1.9.88 y 1.9.89.
- No pude provocar en Chromium la carrera del crossfade con archivos pequeños (lectura casi instantánea); solo se reproduce en el arnés con lectura lenta.

## No verificado
- `npm install`/`npm ci` y las compilaciones `npm run build`, `build:portable`, `build:all`: no hay red ni Windows en este entorno. **No se generó el EXE** (instalador ni portable).
- Ejecución dentro de Electron 44 en tu equipo (mi entorno fue Chromium + arnés Node 22).
- Rendimiento medido en un PC de bajos recursos: solo se verificó por diseño (animaciones CSS, sin bucles ni blur, detenidas en pausa).
