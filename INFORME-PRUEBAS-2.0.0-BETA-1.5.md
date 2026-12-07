# Pruebas — ẞetaMusic 2.0.0 Beta 1.5

La batería `npm run check` cubre sintaxis de app/main/preload, HTML y widgets, audio, EQ/DSP, cola, barras, tema Premium, migraciones y la nueva regresión de la beta.

El nuevo test verifica: Edge redondeado y control separado; cola íntegra con canciones anteriores todavía visibles tras cambiar la pista actual; panel de recomendaciones de canciones y álbumes; exclusión entre paneles; F10 abre/cierra; y transición de salida de letras LRC.

La ejecución se realiza con DOM simulado para las funciones internas. No sustituye una prueba de reproducción real en Electron/Windows ni una inspección visual de todos los estados en una pantalla física.
