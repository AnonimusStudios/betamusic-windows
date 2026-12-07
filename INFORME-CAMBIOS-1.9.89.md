# Informe de cambios — ẞetaMusic 1.9.89

Base real: 1.9.88 (sin reescrituras). Archivos modificados: `app.js`, `index.html`, `styles.css`, `package.json`, `package-lock.json` (solo versión), `README.md`, `compilar-windows.bat` (solo rótulo), 17 pruebas antiguas (solo versión esperada). Archivos nuevos: `scripts/lib/*`, 4 pruebas `check-1-9-89-*`, `RELEASE-1.9.89.txt` y estos informes. **No se tocan** `main.js`, `preload.js`, `widget.html`, `premium-widget.html`, `statistics.js`, `.npmrc`, IndexedDB ni dependencias.

## 1. Documentación técnica (auditoría)
- **Cola:** la verdad es `state.queueIds` + `state.currentId` (+ `queueIndex`, recalculable). `state.playNextIds` solo recuerda el tramo consecutivo de pistas pedidas tras la actual.
- **Decks:** `els.audio` es el deck activo (primario o secundario); `inactiveAudioDeck()` es el de precarga/entrada. Gapless (`playNext`) intercambia al deck precargado; crossfade (`crossfadeTo`) mezcla con gains y limpia el deck saliente con un temporizador.
- **Preferencias:** `state.premiumSettings` → `normalizePremiumSettings` / `applyPremiumSettings` / `syncPremiumSettingsUI`, persistidas con `persistState` en IndexedDB.
- **Colores:** `applyPremiumCoverTint` calcula la paleta de la portada una vez por canción y es el único punto del que cuelgan BarSamsung, el aura y el fondo inmersivo.
- **Riesgos de regresión vigilados:** pruebas antiguas que extraen `playSongNext`, `reorderQueueItem` y `updateNowPlaying` por texto (por eso `playSongNext` sigue autocontenida y `updateNowPlaying` conserva su firma).

## 2. Reproducir siguiente — causas encontradas
Se reprodujo con el `app.js` real bajo un arnés (decks y Web Audio simulados) y se confirmó con audio real en Chromium:
1. **Destino de crossfade obsoleto (reproducido):** `crossfadeTo(nextId)` recibía el destino antes de `await ensureAudioGraph/resumeContext`, la lectura del audio (`getAudioBlob`) y `play()`. Si “Reproducir siguiente” ocurría en ese intervalo, la mezcla iba a la pista antigua (A→B con cola A,D,B,C) y D quedaba saltada porque el índice avanzaba más allá. Es más probable con archivos grandes o disco lento.
2. **Precarga no invalidada:** reordenar, limpiar, activar aleatorio o desactivar gapless dejaban el deck con la pista antigua; con gapless desactivado nunca se vaciaba.
3. **Deck fantasma:** al elegir una canción durante un crossfade se cancelaba el temporizador que vaciaba el deck saliente; ese deck seguía en marcha en silencio y su evento `ended` (sin comprobar que fuera el deck activo) podía avanzar la cola.
4. **Dos fuentes de verdad:** `playNextIds` quedaba desfasada tras reordenar, y activar aleatorio la borraba.
5. La precarga solo se programaba tras cambios de cola o swaps, no tras empezar una pista con `setCurrentTrack`.

**Importante:** el escenario simple (elegir D y esperar) ya funcionaba en 1.9.88 tanto en el arnés como en Chromium real con archivos pequeños; no pude reproducir esa variante. Los fallos 1–3 se corrigen y se prueban; si en tu equipo persiste un caso distinto, necesito los pasos exactos (ajustes de crossfade/gapless, tamaño de archivos, desde qué vista se eligió).

Correcciones: `getNextQueueId` único + `syncQueueIndex`; `invalidateStalePreload`; revalidación en `crossfadeTo`/`playNext`; limpieza del deck inactivo en `setCurrentTrack`; `ended` y listeners del deck primario condicionados a ser el activo; `reconcilePlayNextIds`; aleatorio conserva prioridades.

## 3. BarSamsung
Tercera opción (`progressBarStyle: 'samsung'`). Capa DOM estática (7 elementos) con onda por máscara SVG + degradado de 3 colores de la portada, raíl recto tras el indicador y círculo de posición. Avance real vía `--seek-progress` (ya alimentado por `updateSeekFill`), arrastre con el `<input range>` existente. Animación solo CSS y solo reproduciendo; sin `requestAnimationFrame`, blur, AudioContext ni recursos externos. Sin portada: paleta neutral sin herencia. BarDefault/BarPremium: código CSS/JS idéntico a 1.9.88 (verificado por huella SHA-256).
Limitación: las referencias de One UI 9 solo estuvieron disponibles como texto; el aspecto es una reproducción propia aproximada, no una copia pixel a pixel.

## 4. Animación de portada
`coverAuraEnabled` (por defecto desactivada). El elemento `.cover-aura` se crea solo al activarla y se elimina al desactivarla. Anillo cónico + resplandor suave por `box-shadow`, detrás de la imagen (no la gira ni la deforma), colores de la portada, anima solo reproduciendo y fuera del modo rendimiento/reducción de movimiento. Independiente de `showCoverGlow`.

## 5. Modo inmersivo
Capa fija en la ventana principal (`#immersiveLayer`); el reproductor original se oculta con `visibility` (no se destruye). Botón `#immersiveToggle` justo después de `#toggleEq`, solo en ẞetaPremium. Portada centrada y ampliada, fondo ambiental con los colores de la portada, título/artista, barra de progreso real, anterior/reproducir/siguiente, EQ, salida con ✕ y Escape (si hay EQ/ajustes abiertos, Escape cierra primero esos y el modo se mantiene). Se actualiza al cambiar de canción (teclado incluido) y se cierra al salir de ẞetaPremium. Diseños para ventana pequeña y baja.

## 6. Preferencias
`progressBarStyle` admite `default|premium|samsung` (desconocido → default) y `coverAuraEnabled` (booleano). Verificado en Chromium con reinicio real; las preferencias de 1.9.88 se conservan.
