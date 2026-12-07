# Pruebas ẞetaMusic 2.0.0 Beta.1

## Resultado automatizado
- `node --check app.js`, `main.js` y `preload.js`: correcto.
- `npm run check`: correcto (todas las comprobaciones preexistentes y la nueva prueba 2.0 Beta).
- Cola inmersiva: muestra desde la canción actual y excluye las anteriores.
- Hotspots: zonas de aparición superior e inferior derecha.
- Letras incrustadas LRC: se procesan timestamps y se reutiliza la lógica actual de lectura de letras.
- Integridad: el nuevo modo usa `playById` y la cola `state.queueIds` de la aplicación.

## Pendiente de validación manual
La batería automatizada no sustituye a la ejecución en Electron/Windows. Antes de considerar estable esta beta, probar en el PC: reproducción de un archivo con LRC sincronizado, letras planas, pista sin letras, avance/retroceso, cambio de canción desde la cola inmersiva, ventana reducida, tema claro/oscuro y salida con Escape.
