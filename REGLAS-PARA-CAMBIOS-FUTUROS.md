# Reglas de mantenimiento para futuras versiones de ẞetaMusic

Este documento complementa `AUDITORIA-TECNICA-1.9.83.md`. Está pensado como una lista de control antes de modificar, probar y empaquetar el proyecto.

## Antes de escribir código

1. Confirmar la versión de partida y trabajar sobre una copia exacta de ella.
2. Convertir la petición en elementos verificables: archivos/selector implicados, comportamiento actual, comportamiento esperado y temas afectados.
3. Buscar el elemento real del DOM en `index.html`, `widget.html` o `premium-widget.html`; no suponer que todos comparten estructura.
4. Seguir el evento desde el control hasta el estado y la acción. Por ejemplo: control → listener de `app.js` → estado persistente → función de renderizado/audio → publicación al widget.
5. En CSS, encontrar todas las reglas que afectan al selector —especialmente los bloques finales— y revisar especificidad, clase del tema y `!important` antes de añadir otra regla.
6. Si el cambio involucra IPC, comprobar tres extremos: API de `preload.js`, handler de `main.js` y listener/llamada del renderer.

## Invariantes que no deben romperse por una tarea visual

- No cambiar `aurora-player-db`, stores, versión de esquema, carpeta `Auro Music`, IDs de canciones o referencias de playlists sin plan de migración probado.
- No duplicar elementos de audio ni crear una ruta de reproducción separada por tema; los temas deben compartir estado y motor.
- No cambiar ganancias, nodos DSP, filtros, perfiles EQ, migraciones o eventos de audio al mejorar la apariencia del ecualizador.
- No arreglar un problema del widget clásico modificando solamente el CSS de la página principal; tampoco asumir que el widget Premium recibe `styles.css`.
- No emitir la cola completa en cada actualización periódica; conservar las actualizaciones incrementales y la virtualización de listas grandes.
- Respetar las preferencias de modo rendimiento y reducción de movimiento.
- Mantener separación de red y seguridad: páginas renderer no deben recibir Node ni `ipcRenderer` crudo; validaciones de red y archivos permanecen en el proceso principal.
- No meter credenciales OAuth, tokens, rutas personales o secretos de publicación en el repositorio/ZIP.

## Después de escribir código

1. Revisar el diff y confirmar que solo cambió lo esperado.
2. Ejecutar `npm run check` y corregir todas las regresiones antes de empaquetar.
3. Si se cambian IDs, canales, argumentos IPC, selector de renderer o elementos del widget, ampliar las pruebas de contrato/smoke correspondientes.
4. Si se modifica persistencia o biblioteca, probar con una copia de datos antiguos; nunca borrar los datos del usuario para hacer pasar una prueba.
5. Si se toca volumen/progreso/EQ, revisar la lógica funcional y no solo la presentación.
6. Si se toca tema/CSS, verificar al menos: Classic, Modern, Swag, Win, WinUI, Premium claro y Premium oscuro; también rendimiento bajo, reducción de movimiento y diferentes tamaños de ventana.
7. Si se toca un widget, probar clásico y Premium por separado, la cola vacía, la cola grande, el panel EQ, arrastre, acoplamiento, desacoplamiento, rueda de volumen y restauración de geometría.
8. Extraer el ZIP final en una carpeta nueva y repetir `npm run check` allí. Verificar que los archivos del paquete son los que se probaron.
9. Distinguir con honestidad: prueba sintáctica, prueba unitaria/contrato, smoke simulado, prueba de UI real, build del instalador y medición de rendimiento son niveles diferentes.
10. Actualizar `package.json`, README y `RELEASE-*.txt` solo cuando el contenido de la versión de verdad corresponda a ese número y esas afirmaciones.

## Criterio de entrega

Una versión no debe considerarse “lista” solo porque el ZIP se creó o una búsqueda de texto pasó. La entrega debe indicar la base usada, cambios exactos, pruebas ejecutadas, resultados, limitaciones pendientes y si se compiló o no el instalador.
