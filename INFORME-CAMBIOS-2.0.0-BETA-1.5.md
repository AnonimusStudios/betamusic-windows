# ẞetaMusic 2.0.0 Beta 1.5 — Cambios

## Modo inmersivo
- Aro Edge adaptado de la implementación de 1.9.92 (`premium-immersive-art::after`): degradado cónico, máscara interior, sobresale 4 px y mantiene el radio redondeado.
- Interruptor independiente `immersiveCoverEdgeEnabled`, guardado dentro de `premiumSettings` y disponible en Personalizar ẞetaPremium.
- La cola inmersiva renderiza la cola completa (`queueIds`) y centra la pista activa; no recorta las canciones anteriores al índice actual ni modifica la cola principal.
- Cierre de letras con transición de salida; durante la animación se conserva el panel para que la disposición vuelva suavemente a la vista normal.
- Metadatos alineados con la portada en el modo de letras y en la biblioteca. Los nombres largos se limitan a dos líneas con ajuste de palabras y sin invadir controles.
- Nueva biblioteca inmersiva inferior izquierda: recomendaciones locales de canciones y álbumes en tarjetas con perspectiva 3D; el panel es excluyente con letras y cola.

## Atajos
- F10 abre/cierra el modo inmersivo.
- Nueva sección Atajos de teclado para reasignar modo inmersivo, play/pause, aleatorio, siguiente, anterior y repetición.
- Los atajos se guardan en IndexedDB, se detectan conflictos durante la asignación y pueden restablecerse individualmente o todos a la vez.

## Compatibilidad
- No se añaden dependencias. Se conserva la cola de reproducción y el motor de audio existentes.
- El Edge inmersivo respeta Performance Mode, animaciones desactivadas y `prefers-reduced-motion`.
