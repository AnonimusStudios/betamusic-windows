# Auditoría técnica de ẞetaMusic 1.9.83

**Propósito:** servir como mapa de referencia para modificar la aplicación sin romper reproducción, biblioteca, preferencias, widgets ni compatibilidad de datos.

**Base examinada:** `BetaMusic-1.9.83-Premium-Fixed.zip`, versión indicada por `package.json` como `1.9.83`.

**Alcance y honestidad de la revisión:** se inventariaron los archivos de la aplicación, se recorrieron los puntos de entrada, los flujos principales, la persistencia, el procesamiento de audio, los temas, los renderizadores de widgets, los canales IPC y los scripts de comprobación. Se ejecutó la suite completa `npm run check`. Esto es una auditoría estática y de regresión; no equivale a ejecutar visualmente todas las pantallas en Windows ni a medir consumo real de CPU en el PC del usuario.

## 1. Mapa del repositorio

| Archivo o carpeta | Responsabilidad | Riesgo al modificar |
|---|---|---|
| `app.js` | Renderer principal: estado, vistas, reproducción, biblioteca, IndexedDB, BPM, letras, EQ/DSP, temas, ajustes y sincronización con el widget. | **Muy alto.** Es un archivo monolítico con muchas funciones que comparten estado. Un cambio pequeño puede afectar varias vistas. |
| `main.js` | Proceso principal Electron: ventanas, widget flotante, pestañas de borde, acoplamiento, geometría multi-monitor, preferencias de escritorio, IPC, red permitida, OAuth y actualizaciones. | **Muy alto.** Un error puede impedir abrir la app o romper el widget y sus posiciones. |
| `preload.js` | Puente seguro entre las páginas y Electron; define `auroOnline`, `auroAuth` y `betaDesktop`. | **Alto.** Los nombres y los argumentos deben coincidir con los handlers de `main.js` y las llamadas de los renderers. |
| `index.html` | DOM del reproductor principal, contenedores, controles, overlays, ajustes, slots de tema y selectores. Carga `styles.css`, el lector de etiquetas externo y `app.js`. | **Alto.** Los IDs se consultan desde `app.js`; renombrarlos sin actualizar ambos rompe funciones. |
| `styles.css` | CSS del reproductor principal y de todos los temas. Incluye reglas históricas y capas de overrides. | **Alto.** La especificidad, el orden de carga y `!important` pueden anular una regla recién añadida. |
| `widget.html` | Renderer autónomo del widget clásico. Tiene CSS y JavaScript propios. | **Alto.** Se debe preservar la compatibilidad del widget clásico; no hereda el CSS del reproductor principal. |
| `premium-widget.html` | Renderer autónomo del widget Premium; incluye sus estilos y lógica, incluida la paleta dinámica de la portada. | **Alto.** Cambiar solo `styles.css` no corrige necesariamente este widget. |
| `edge-tab.html` | Renderer pequeño de la pestaña lateral de borde. | Medio. Debe seguir su contrato de eventos y geometría con `main.js`. |
| `scripts/` | Pruebas de sintaxis, contratos, regresión, geometría, cola, motor de audio y reglas visuales. | Medio. Las pruebas nuevas deben comprobar el comportamiento pedido, no solo buscar texto en CSS. |
| `package.json`, `package-lock.json` | Versión, scripts, Electron, electron-builder y configuración del instalador. | Alto. No cambiar versiones de dependencias sin probar instalación y build. |
| `build/installer.nsh`, `compilar-windows.bat`, iconos | Integración de instalador y marca de Windows. | Medio. Un cambio de empaquetado puede diferir del comportamiento al ejecutar desde el código fuente. |
| `RELEASE-*.txt`, `README.md`, `MARCA.txt` | Historial de cambios, instrucciones, marca y limitaciones conocidas. | Bajo/medio; mantenerlos coherentes con la versión realmente entregada. |
| `google-auth-config.json` | Plantilla para el ID OAuth de Google. La configuración local real se lee desde la carpeta de datos del usuario. | Alto por privacidad/configuración; no introducir secretos en el ZIP. |

## 2. Arquitectura y flujo entre procesos

1. `main.js` inicia Electron y crea la ventana principal (`index.html`) y, bajo demanda, el widget o la pestaña lateral.
2. `preload.js` expone funciones específicas mediante `contextBridge`; no expone `ipcRenderer` ni Node.js a la página.
3. `app.js` inicializa el puente de escritorio, abre IndexedDB, restaura el estado, aplica el tema, carga metadatos y configura los controles de reproducción.
4. Cuando cambia la reproducción, `app.js` actualiza sus elementos de interfaz y publica un estado compacto al proceso principal.
5. `main.js` mantiene una instantánea del estado y la reenvía al renderer de widget activo. Envía la cola completa cuando cambia su composición/orden, y usa actualizaciones más pequeñas para cambios frecuentes.
6. El widget envía comandos —reproducir, pausa, anterior, siguiente, volumen, cola, acoplar, etc.— por el puente `betaDesktop`; el proceso principal los reenvía al renderer principal.

**Separación esencial:** `widget.html` y `premium-widget.html` son dos documentos independientes. `main.js:getWidgetRendererPath()` elige cuál abrir basándose en `premiumThemeActive` y `widgetPresentation`. Los estilos del reproductor principal, el widget clásico y el widget Premium son tres ámbitos distintos.

## 3. Persistencia y compatibilidad de biblioteca

### IndexedDB

- Base de datos: `aurora-player-db` (`app.js`, constante `DB_NAME`).
- Versión del esquema: `DB_VERSION` en `app.js`; el `onupgradeneeded` define o actualiza los almacenes.
- Almacenes: `songs` para metadatos (clave `id`), `audio` para los blobs de audio separados, `settings` para estado (`key`), `playlists` para listas y `history` para historial con índices `songId` y `playedAt`.
- La migración a esquema v4 mueve los blobs heredados de `songs` al almacén `audio` dentro de la transacción de actualización. No se debe retirar ni reescribir sin probar una copia de biblioteca antigua.
- El estado del reproductor se guarda con una cola de persistencia retrasada; el código usa IDs de canción estables y las playlists mantienen `songIds`.
- Hay normalización de estructuras antiguas de playlists y de campos de metadatos, deduplicación conservadora y remapeo de referencias.

### Ruta de datos de Electron

`main.js` fuerza deliberadamente `userData` a `%APPDATA%\Auro Music`. Aunque el producto ahora se llame ẞetaMusic, el nombre antiguo se mantiene para que versiones rebrandeadas sigan accediendo a la misma biblioteca, preferencias y configuración OAuth.

**Regla crítica:** no cambiar el nombre de IndexedDB, el `userData`, los IDs de canciones ni las claves de playlists para hacer una mejora visual. No borrar la carpeta de datos para “arreglar” errores de interfaz.

## 4. Reproducción y motor de audio

`app.js` conserva un único sistema de estado/reproducción compartido por todos los temas; las distintas interfaces reubican elementos DOM, no duplican el reproductor.

- Hay un deck principal `<audio>` y un segundo deck para transiciones. Se conectan a Web Audio y el deck activo se refleja en la lógica principal.
- La cadena DSP incluye ganancia por deck, filtros EQ (bandas gráficas de 10/20 y modo paramétrico), filtro de graves, ajustes de loudness, ancho estéreo, balance/pan, ganancia maestra y compresor/limitador; el analizador alimenta la visualización.
- Se implementan crossfade, gapless, ReplayGain, fades, preamp, perfiles EQ, Bass Boost, crossfeed y otras preferencias. Los valores de interfaz deben traducirse al estado y luego a `applyAudioSettings()`; no manipular solo el control visual.
- `setVolume()` actualiza el estado de volumen, controles visibles, ganancia de salida y estado publicado al widget. La etiqueta y el relleno visual tienen que seguir el mismo valor.
- El análisis BPM/energía es separado del dibujo en tiempo real. Analiza de forma secuencial, con cancelación por generación y límites de tamaño/tiempo, para no competir innecesariamente con la reproducción.
- El widget Premium calcula una forma de onda local bajo demanda: decodifica a una frecuencia de muestreo reducida, obtiene 96 puntos de energía y conserva resultados en una caché limitada. El análisis está serializado y con debounce; las pistas online recurren a la forma de onda de reserva.

**Regla crítica:** una mejora de la apariencia del EQ no debe modificar nodos DSP, ganancia, bandas, perfiles, datos de migración o controles que los manejan, salvo que la tarea solicite expresamente un cambio de audio.

## 5. Biblioteca, importación, letras y fuentes online

- `app.js` importa archivos desde selectores, carpetas y arrastre. El audio se guarda como Blob en `audio`; los metadatos se guardan aparte en `songs`.
- Los lotes de importación y la liberación de referencias temporales evitan retener innecesariamente todos los Blobs en memoria.
- Los archivos `.lrc` se emparejan con cautela por nombre/ruta; las letras incrustadas tienen lectores para etiquetas ID3, FLAC, Ogg/Vorbis y átomos MP4. LRCLIB puede buscar letras online con puntuación de coincidencia del título y otros metadatos.
- `jsmediatags` se carga desde un CDN en `index.html`; si la librería no está disponible, el código mantiene una alternativa, pero el análisis de etiquetas puede ser limitado y los títulos pueden basarse en el nombre del archivo.
- El catálogo online usa Jamendo. `main.js` restringe la consulta JSON a HTTPS y a `api.jamendo.com` o `lrclib.net`, y las imágenes de portada a hosts conocidos de Jamendo, con límites de redirecciones, tamaño, MIME y tiempo.
- La música online no se maneja como archivos locales ni se debe escribir al Blob de biblioteca con las mismas suposiciones que los archivos importados.

## 6. Temas, estructura visual y ajustes

`state.interfaceMode` permite `classic`, `modern` (`ßetaDesing`), `swag`, `win`, `winui` y `premium`; el modo guardado inválido se normaliza. Existen estructuras antiguas `suprSettings`/`interface-supr` residuales en el código, pero `supr` ya no está en la lista válida de temas activos. No eliminar restos de migración sin comprobar si son necesarios para abrir preferencias antiguas.

- `repositionInterfaceNodes()` mueve nodos reales a los contenedores/slots del layout elegido; el cambio de tema no debería crear nuevos reproductores, audio tags o controles con lógica duplicada.
- `applyInterfaceMode()` aplica clases del tema, sincroniza `color-scheme`, cierra configuraciones pertenecientes a otros temas y comunica el tema activo al widget.
- Cada tema mantiene sus ajustes y acentos; Premium conserva `premiumSettings` como estado propio, con modo claro/oscuro, fondo, halo de portada, animación del buscador y miniaturas de canciones.
- `styles.css` es acumulativo: contiene capas históricas de reglas y overrides posteriores. Antes de añadir CSS hay que localizar la regla final que gana por orden, especificidad y `!important`. Una regla temprana aparentemente correcta puede quedar anulada.
- La regla de búsqueda animada tiene interferencias históricas: el estado se aplica desde `app.js` mediante clase de cuerpo y el CSS final vuelve a habilitar/deshabilitar el movimiento. Deben probarse los seis temas, el modo rendimiento y `prefers-reduced-motion`.
- La configuración de la ventana principal vive en `index.html` + `styles.css` + `app.js`; los paneles del widget tienen CSS separado dentro de su propio HTML. Un cambio en un archivo no es una prueba de que se haya corregido el otro.

## 7. Widget clásico, widget Premium y geometría de ventana

- `widget.html` es el widget clásico y debe seguir siendo el camino por defecto salvo que preferencias explícitas y el tema permitan el Premium.
- `premium-widget.html` implementa su propia interfaz, paleta extraída de la portada, cola con fondos dinámicos, controles y EQ separado. El modo oscuro utiliza gradientes derivados de colores de portada sobre una base opaca; no debe utilizar la propia imagen como fondo de toda la lista.
- `main.js` controla los límites y posición de `BrowserWindow`, acoplamiento a los bordes, pestaña oculta, arrastre manual, auto-hide y la geometría temporal al abrir EQ/cola. Los cambios de anchura/altura deben diferenciar el rectángulo lógico del reproductor del contenedor expandido.
- Hay un protocolo explícito de arrastre y liberación del estado para evitar que la ventana quede bloqueada en modo cursor/mano después de acoplar/desacoplar.
- Para listas grandes, se mandan cambios incrementales en lugar de reconstruir copias completas en cada tick. Hay comprobación sintética para 25.050 entradas.

## 8. Puente de seguridad e IPC

`preload.js` publica APIs acotadas:

- `auroOnline`: JSON autorizado y descarga de portada mediante validación en proceso principal.
- `auroAuth`: estado de OAuth, inicio de sesión Google y datos de capacidad del equipo.
- `betaDesktop`: preferencias, lectura controlada de ficheros soltados, estado del reproductor, comandos del widget, arrastre, portadas de cola y suscripciones con función para desuscribirse.

`main.js` establece `contextIsolation: true` y `nodeIntegration: false` para la ventana principal y utiliza el preload. La lectura de ficheros soltados valida extensiones, cantidad y tamaño total. OAuth usa PKCE, un `state` aleatorio y escucha de retorno en `127.0.0.1`; el token no se persiste como token de aplicación.

Puntos a revisar en una futura auditoría de seguridad (no son motivo para alterar ahora el funcionamiento):

1. No todos los handlers IPC comprueban expresamente el origen/remitente del evento; revisar una política uniforme de validación antes de endurecerlos.
2. `index.html` carga `jsmediatags` desde CDN sin política CSP/SRI mostrada. Evaluar fijación/verificación de dependencia y comportamiento totalmente offline.
3. `UPDATE_CONFIG.owner` y `UPDATE_CONFIG.repo` están vacíos; el actualizador no consulta releases hasta configurarlos.
4. `google-auth-config.json` en el proyecto es una plantilla (`YOUR_GOOGLE_DESKTOP_OAUTH_CLIENT_ID...`). Inicio de sesión real requiere un ID válido en `%APPDATA%\Auro Music\google-auth-config.json`.
5. `main.js` conserva texto antiguo `ẞetaMusic 1.9.16` en el título y en algunos `User-Agent`; es deuda menor de rotulación, no se debe mezclar con cambios visuales sensibles.

## 9. Suite de pruebas y alcance real

Ejecutado: `npm run check` — **completó sin errores** en la copia examinada.

La suite incluye, entre otros:

- `node --check` para `app.js`, `main.js` y `preload.js`;
- compilación sintáctica de los scripts inline de `widget.html`, `premium-widget.html` y `edge-tab.html`;
- verificación de contrato entre IDs, canales IPC y renderers;
- smoke tests con DOM/bridge simulado de ambos widgets;
- geometría, arrastre, volumen con rueda y liberación de interacción;
- cola sintética de 25.050 pistas y saneamiento del EQ;
- regresiones de motor de audio, migración de perfiles EQ, temas y selectores de interfaz.

**Lo que las pruebas no demuestran:** no son una ejecución de Electron completa; no miden FPS/CPU/RAM de hardware real, no prueban todos los controladores de audio, monitores y escalados de Windows, y no validan OAuth o actualización real porque la configuración no está completa. Las comprobaciones de UI que buscan selectores/reglas por texto no sustituyen una comprobación visual.

## 10. Deuda técnica y prioridades

1. **CSS acumulativo:** riesgo recurrente de que nuevas reglas queden anuladas. Priorizar una reorganización incremental y con pruebas, no borrar bloques históricos a ciegas.
2. **`app.js` monolítico:** reproducción, almacenamiento, visualización y temas están en un mismo archivo. Una futura modularización debe hacerse por etapas y con pruebas de regresión.
3. **Versión y cabeceras antiguas:** actualizar title/User-Agent cuando sea una tarea deliberada, manteniendo los endpoints y la identidad de datos.
4. **Actualizador desconfigurado y OAuth plantilla:** requieren configuración de publicación/credenciales fuera del ZIP de código.
5. **Dependencia de CDN para metadatos:** documentar un modo sin red y evaluar empaquetar la dependencia si se requiere funcionamiento totalmente offline.
6. **Validación visual/medición:** cada cambio de animaciones, blur y geometría debe comprobarse en la app real, preferiblemente con un perfil de rendimiento bajo y una biblioteca grande.

## 11. Referencia rápida de puntos de entrada

| Tarea futura | Punto de partida que revisar primero |
|---|---|
| Tema principal, slots o apertura de ajustes | `index.html`, `app.js:repositionInterfaceNodes`, `app.js:applyInterfaceMode`, `styles.css` |
| Configuración Premium / movimiento del buscador | `app.js:normalizePremiumSettings`, `applyPremiumSettings`, `bindPremiumSettings`; IDs del overlay en `index.html`; bloque final Premium en `styles.css` |
| Volumen, progreso y botones del reproductor | `app.js:setVolume`, `updateSeekFill`, `setPlayButtonState`; DOM en `index.html`; selector final correspondiente en `styles.css` |
| Widget clásico | `widget.html`, luego contrato en `preload.js` y `main.js` |
| Widget Premium | `premium-widget.html`, `main.js:getWidgetRendererPath`, ajustes `widgetPremiumTheme` y `widgetPresentation` |
| Dock/undock/posicionamiento/edge tab/EQ lateral | `main.js` geometría de `BrowserWindow` + protocolo `desktop-widget-drag`, luego callbacks del renderer |
| Biblioteca/importación/duplicados/playlists | `app.js:openDatabase`, `loadData`, `importFiles`, `writeSongs`, `removeDuplicateSongs` |
| Reproducción/crossfade/gapless | `app.js` `setCurrentTrack`, `playById`, `playNext`, `playPrevious`, `ensureAudioGraph`, `applyAudioSettings` |
| EQ/DSP/perfiles/migración | `app.js` secciones del motor de audio; `scripts/check-beta-audio-engine.js` |
| Letras incrustadas/`.lrc`/LRCLIB | `app.js:parseId3EmbeddedLyrics`, `parseFlacEmbeddedLyrics`, `parseOggEmbeddedLyrics`, `parseMp4EmbeddedLyrics`, `findOnlineLyrics` |
| Forma de onda del widget | `app.js` bloques comentados de análisis serializado y caché cerca del final; `premium-widget.html` canvas/renderizado |
| Preferencias escritorio / canales IPC | `preload.js` + el handler con el mismo nombre en `main.js` + listeners del renderer |
| Build del instalador | `package.json`, `package-lock.json`, `build/installer.nsh`, `compilar-windows.bat` |

---

**Regla de trabajo para futuras versiones:** partir de una copia de esta base, realizar cambios focalizados, comparar contra el estado anterior, ejecutar `npm run check`, verificar el ZIP extraído y documentar explícitamente qué no se ha podido probar. No declarar una interfaz “corregida” solo porque una regla CSS aparece en el archivo: comprobar que apunta al elemento real y que no existe otra regla posterior que la anule.
