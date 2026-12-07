# Índice navegable del código — ẞetaMusic 1.9.83

Este índice se generó leyendo los archivos de código de esta versión. Los números son líneas de partida para navegar en el editor; cambian si se insertan o quitan líneas. Las funciones flecha declaradas en una sola línea pueden contener varias acciones. No sustituye la documentación de arquitectura en `AUDITORIA-TECNICA-1.9.83.md`.

## `app.js` (4,790 líneas)

| Línea | Símbolo | Tipo |
|---:|---|---|
| 15 | `$` | función flecha |
| 44 | `repositionInterfaceNodes` | función |
| 77 | `normalizePremiumSettings` | función |
| 94 | `applyPremiumSettings` | función |
| 115 | `syncPremiumSettingsUI` | función |
| 138 | `bindPremiumSettings` | función |
| 198 | `openPremiumSettings` | función |
| 209 | `closePremiumSettings` | función |
| 214 | `preparePremiumHome` | función |
| 227 | `applyInterfaceMode` | función |
| 284 | `init` | función |
| 295 | `bindEvents` | función |
| 326 | `clearQueueFileDropMarks` | función flecha |
| 386 | `syncViewTabs` | función |
| 389 | `switchView` | función |
| 411 | `animateLibraryRender` | función |
| 428 | `openDatabase` | función |
| 476 | `tx` | función |
| 477 | `idbRequest` | función |
| 478 | `transactionDone` | función |
| 485 | `readLegacyPlaylistArrays` | función |
| 495 | `normalizePlaylistRecord` | función |
| 515 | `savePlaylistRecords` | función |
| 522 | `loadData` | función |
| 569 | `normalizeDuplicateText` | función |
| 572 | `duplicateFileStem` | función |
| 575 | `duplicateSongSignature` | función |
| 589 | `duplicateSongsCompatible` | función |
| 619 | `findDuplicateSongGroups` | función |
| 640 | `chooseDuplicateKeeper` | función |
| 645 | `mergeDuplicateSongMetadata` | función |
| 683 | `remapPlaylistSongs` | función |
| 696 | `removeDuplicateSongs` | función |
| 814 | `clearLibrary` | función |
| 825 | `restoreState` | función |
| 845 | `persistState` | función |
| 850 | `isDroppableAudioFile` | función |
| 851 | `showQueueDropChoice` | función |
| 857 | `close` | función flecha |
| 858 | `outside` | función flecha |
| 859 | `onKey` | función flecha |
| 868 | `addExternalFilesToQueue` | función |
| 885 | `importFiles` | función |
| 902 | `findSidecarForSong` | función flecha |
| 917 | `flushBatch` | función flecha |
| 997 | `syncLibraryFolderUI` | función |
| 1004 | `readSongMetadata` | función |
| 1023 | `parseLeadingNumber` | función |
| 1024 | `parseReplayGain` | función |
| 1025 | `readTags` | función |
| 1036 | `lyricCandidateToText` | función |
| 1068 | `extractEmbeddedLyrics` | función |
| 1089 | `lyricsSidecarKey` | función |
| 1093 | `collectLyricsSidecars` | función |
| 1104 | `decodeLyricBytes` | función |
| 1114 | `findLyricTerminator` | función |
| 1122 | `formatLrcTimestamp` | función |
| 1126 | `parseId3EmbeddedLyrics` | función |
| 1189 | `parseFlacEmbeddedLyrics` | función |
| 1223 | `readLe32` | función |
| 1227 | `parseVorbisCommentPacket` | función |
| 1254 | `parseOggEmbeddedLyrics` | función |
| 1260 | `packetHas` | función flecha |
| 1300 | `parseMp4EmbeddedLyrics` | función |
| 1304 | `equalAt` | función flecha |
| 1325 | `readEmbeddedLyricsFromBlob` | función |
| 1350 | `pictureToBlob` | función |
| 1351 | `writeSongs` | función |
| 1366 | `getAudioBlob` | función |
| 1376 | `openBetaBpm` | función |
| 1384 | `closeBetaBpm` | función |
| 1388 | `updateBpmUi` | función |
| 1412 | `ensureBpmAnalysisContext` | función |
| 1420 | `estimateBpmAndEnergy` | función |
| 1488 | `analyzeOneBpm` | función |
| 1510 | `analyzeCurrentBpm` | función |
| 1522 | `analyzeLibraryBpm` | función |
| 1546 | `stopBpmAnalysis` | función |
| 1551 | `closeBpmAnalysisContext` | función |
| 1555 | `normalizedTempo` | función |
| 1562 | `tempoDistance` | función |
| 1567 | `getEnergyTarget` | función |
| 1576 | `orderByBpmFlow` | función |
| 1615 | `applyBpmFlow` | función |
| 1629 | `renderAll` | función |
| 1630 | `finishStartupIntro` | función |
| 1638 | `remove` | función flecha |
| 1643 | `updateSeekFill` | función |
| 1649 | `setPlayButtonState` | función |
| 1673 | `syncNowPlaylistButton` | función |
| 1681 | `syncNowActionsButton` | función |
| 1688 | `filteredLibrary` | función |
| 1701 | `smartSearchScore` | función |
| 1737 | `editDistanceAtMostTwo` | función |
| 1752 | `setToolbarActions` | función |
| 1754 | `premiumAlbumMatches` | función |
| 1760 | `premiumAlbumGroups` | función |
| 1778 | `updatePremiumAlbumHeader` | función |
| 1780 | `get` | función flecha |
| 1808 | `refreshPremiumAlbumUi` | función |
| 1814 | `renderLibrary` | función |
| 1853 | `buildRecommendations` | función |
| 1896 | `renderRecommendations` | función |
| 1918 | `flip` | función flecha |
| 1923 | `activate` | función flecha |
| 1928 | `trackRowsHTML` | función |
| 1935 | `renderSongs` | función |
| 1946 | `renderVirtualLibraryWindow` | función |
| 1973 | `handleVirtualLibraryScroll` | función |
| 1977 | `handleVirtualQueueScroll` | función |
| 1982 | `pruneCoverCache` | función |
| 1993 | `bindTrackRows` | función |
| 1998 | `renderPlaylists` | función |
| 2011 | `showPlaylist` | función |
| 2012 | `renderPlaylistDetail` | función |
| 2020 | `sortAlbumSongs` | función |
| 2030 | `renderAlbums` | función |
| 2059 | `renderAlbumDetail` | función |
| 2076 | `playAlbumTrack` | función |
| 2082 | `playAlbum` | función |
| 2088 | `renderArtists` | función |
| 2093 | `sortArtistSongs` | función |
| 2100 | `openAlbumDetail` | función |
| 2106 | `openArtistDetail` | función |
| 2111 | `renderArtistDetail` | función |
| 2123 | `playArtist` | función |
| 2128 | `playArtistTrack` | función |
| 2134 | `closeLyrics` | función |
| 2135 | `lyricTextValue` | función |
| 2136 | `lyricsLinesMarkup` | función |
| 2152 | `updateLyricsHighlight` | función |
| 2168 | `displayLyrics` | función |
| 2174 | `lyricsSearchKey` | función |
| 2180 | `lyricsTitleVariants` | función |
| 2191 | `lyricsTitleFit` | función |
| 2201 | `lyricsCandidateScore` | función |
| 2208 | `wordScore` | función flecha |
| 2227 | `findOnlineLyrics` | función |
| 2230 | `fetchLyricsJson` | función flecha |
| 2241 | `getParams` | función flecha |
| 2265 | `addStructured` | función flecha |
| 2270 | `addQuery` | función flecha |
| 2308 | `openLyrics` | función |
| 2365 | `renderQueue` | función |
| 2374 | `renderItem` | función flecha |
| 2393 | `bindQueueReordering` | función |
| 2406 | `updateTarget` | función flecha |
| 2415 | `frame` | función flecha |
| 2444 | `finish` | función flecha |
| 2463 | `reorderQueueItem` | función |
| 2488 | `moveQueueSongAfterCurrent` | función |
| 2505 | `revealCurrentQueueItem` | función |
| 2532 | `premiumMotionPulse` | función |
| 2537 | `premiumMotionOnTrack` | función |
| 2540 | `updateNowPlaying` | función |
| 2545 | `createSecondaryDeck` | función |
| 2556 | `activeAudio` | función |
| 2557 | `deckForAudio` | función |
| 2558 | `deckGainForAudio` | función |
| 2559 | `setDeckActive` | función |
| 2560 | `clearDeckAudio` | función |
| 2569 | `stopSecondary` | función |
| 2570 | `setCurrentTrack` | función |
| 2625 | `releaseAudioUrl` | función |
| 2628 | `getNextQueueId` | función |
| 2629 | `inactiveAudioDeck` | función |
| 2630 | `findPreloadedDeck` | función |
| 2631 | `preloadNextTrack` | función |
| 2655 | `playLibraryTrack` | función |
| 2674 | `playById` | función |
| 2675 | `togglePlay` | función |
| 2676 | `fadePause` | función |
| 2678 | `playNext` | función |
| 2706 | `playPrevious` | función |
| 2707 | `handleEnded` | función |
| 2708 | `crossfadeTo` | función |
| 2735 | `resumeContext` | función |
| 2736 | `toggleShuffle` | función |
| 2737 | `cycleRepeat` | función |
| 2738 | `updateControls` | función |
| 2739 | `updatePanelVisibility` | función |
| 2830 | `updateStats` | función |
| 2831 | `setVolume` | función |
| 2832 | `toggleFavorite` | función |
| 2833 | `addCurrentSongToPlaylist` | función |
| 2838 | `addToQueue` | función |
| 2839 | `clearQueue` | función |
| 2840 | `saveQueueAsPlaylist` | función |
| 2841 | `openPlaylistModal` | función |
| 2849 | `closePlaylistModal` | función |
| 2850 | `confirmPlaylist` | función |
| 2873 | `openPlaylistPicker` | función |
| 2897 | `closePlaylistPicker` | función |
| 2898 | `addSongToPlaylist` | función |
| 2909 | `deletePlaylist` | función |
| 2918 | `playPlaylistTrack` | función |
| 2924 | `playPlaylist` | función |
| 2926 | `recordPlay` | función |
| 2927 | `trackListeningTime` | función |
| 2943 | `onMetadataLoaded` | función |
| 2944 | `onTimeUpdate` | función |
| 2950 | `migrateEqualizerState` | función |
| 2978 | `createWidthMatrix` | función |
| 2987 | `ensureAudioGraph` | función |
| 3010 | `setAudioParamSmooth` | función |
| 3011 | `applyStereoWidth` | función |
| 3018 | `getEqBandGains` | función |
| 3024 | `getSafeHeadroom` | función |
| 3033 | `getReplayGainDb` | función |
| 3041 | `updateMasterGain` | función |
| 3046 | `applyAudioSettings` | función |
| 3061 | `resumeAudioContextIfNeeded` | función |
| 3062 | `updateBackground` | función |
| 3078 | `updateOnlineBackground` | función |
| 3102 | `extractPalette` | función |
| 3103 | `coverSrc` | función |
| 3105 | `showSongActions` | función |
| 3126 | `close` | función flecha |
| 3143 | `setupSongDropToPlayer` | función |
| 3195 | `editMetadata` | función |
| 3209 | `close` | función flecha |
| 3233 | `chooseCover` | función |
| 3236 | `rateSong` | función |
| 3254 | `updateRating` | función flecha |
| 3263 | `close` | función flecha |
| 3283 | `normalizeDesignSettings` | función |
| 3296 | `bindDesignSettings` | función |
| 3306 | `openDesignSettings` | función |
| 3310 | `closeDesignSettings` | función |
| 3311 | `syncDesignSettingsUI` | función |
| 3319 | `applyDesignSettings` | función |
| 3348 | `syncDesignSidebarLabels` | función |
| 3355 | `syncDesignSettingsVisibility` | función |
| 3356 | `accentColors` | función |
| 3362 | `secondaryFor` | función |
| 3363 | `hexToRgb` | función |
| 3364 | `rgbToHsl` | función |
| 3365 | `hslToHex` | función |
| 3372 | `normalizeSwagSettings` | función |
| 3383 | `swagAccentColors` | función |
| 3389 | `applySwagSettings` | función |
| 3410 | `bindSwagSettings` | función |
| 3443 | `openSwagSettings` | función |
| 3449 | `closeSwagSettings` | función |
| 3453 | `syncSwagSettingsUI` | función |
| 3468 | `normalizeWinSettings` | función |
| 3481 | `winAccentColors` | función |
| 3487 | `applyWinSettings` | función |
| 3507 | `bindWinSettings` | función |
| 3532 | `openWinSettings` | función |
| 3537 | `closeWinSettings` | función |
| 3541 | `syncWinSettingsUI` | función |
| 3557 | `normalizeWinUiSettings` | función |
| 3572 | `winUiAccentColors` | función |
| 3578 | `applyWinUiSettings` | función |
| 3604 | `bindWinUiSettings` | función |
| 3631 | `openWinUiSettings` | función |
| 3636 | `closeWinUiSettings` | función |
| 3640 | `syncWinUiSettingsUI` | función |
| 3651 | `winUiNeedsCoverPalette` | función |
| 3655 | `winUiSecondaryFor` | función |
| 3662 | `applyWinUiCoverAccentIfNeeded` | función |
| 3705 | `normalizeSuprSettings` | función |
| 3717 | `suprAccentColors` | función |
| 3722 | `applySuprSettings` | función |
| 3742 | `bindSuprSettings` | función |
| 3765 | `openSuprSettings` | función |
| 3770 | `closeSuprSettings` | función |
| 3774 | `syncSuprSettingsUI` | función |
| 3783 | `syncWinUiPlayerSummary` | función |
| 3799 | `cssColorToHex` | función |
| 3806 | `readDominantSwagPalette` | función |
| 3826 | `applyPremiumCoverTint` | función |
| 3836 | `parseRgb` | función flecha |
| 3847 | `mixWithWhite` | función flecha |
| 3864 | `extractLocalSwagPalette` | función |
| 3868 | `finish` | función flecha |
| 3876 | `extractRemoteSwagPalette` | función |
| 3879 | `finish` | función flecha |
| 3900 | `applySwagCoverAccentIfNeeded` | función |
| 3947 | `applyWinCoverAccentIfNeeded` | función |
| 3985 | `applyCoverAccentIfNeeded` | función |
| 3995 | `openEqualizer` | función |
| 4002 | `closeModalById` | función |
| 4003 | `createEqualizerModal` | función |
| 4061 | `createEqBandSlider` | función |
| 4067 | `renderEqMode` | función |
| 4080 | `syncEqualizerUI` | función |
| 4084 | `setRange` | función flecha |
| 4085 | `setText` | función flecha |
| 4099 | `renderEqProfileOptions` | función |
| 4104 | `expandEq10` | función |
| 4105 | `applyEqPreset` | función |
| 4112 | `snapshotEqConfig` | función |
| 4113 | `loadEqConfig` | función |
| 4114 | `saveEqProfile` | función |
| 4115 | `exportEqProfile` | función |
| 4116 | `importEqProfile` | función |
| 4117 | `toggleEqAB` | función |
| 4118 | `toggleEqOriginal` | función |
| 4119 | `drawEqGraph` | función |
| 4159 | `startEqAnimation` | función |
| 4160 | `stopEqAnimation` | función |
| 4161 | `toggleMiniPlayer` | función |
| 4162 | `openStatsModal` | función |
| 4163 | `applyTheme` | función |
| 4164 | `showDetailedStats` | función |
| 4165 | `handleEnhancedAction` | función |
| 4166 | `setupMediaSession` | función |
| 4167 | `removeSong` | función |
| 4168 | `emptyStateHTML` | función |
| 4170 | `settingsCategoryForTitle` | función |
| 4182 | `selectSettingsCategory` | función |
| 4194 | `setupSettingsCategories` | función |
| 4218 | `openSettings` | función |
| 4219 | `bindPlaybackSettings` | función |
| 4220 | `bind` | función flecha |
| 4243 | `syncPlaybackSettingsUI` | función |
| 4256 | `applyReplayGain` | función |
| 4258 | `applyPerformanceMode` | función |
| 4271 | `applyUiEffects` | función |
| 4287 | `updateOnlineStatus` | función |
| 4289 | `readStoredGoogleProfile` | función |
| 4295 | `storeGoogleProfile` | función |
| 4307 | `syncGoogleAccountUI` | función |
| 4317 | `runGoogleSignIn` | función |
| 4352 | `handleGoogleAccountButton` | función |
| 4379 | `queueWelcomeExperience` | función |
| 4392 | `openWelcomeExperience` | función |
| 4431 | `profileTitle` | función |
| 4432 | `syncWelcomeProfileCards` | función |
| 4436 | `fillCustomProfileInputsFromState` | función |
| 4449 | `showWelcomeProfileStep` | función |
| 4456 | `returnToWelcomeAccountStep` | función |
| 4461 | `applyWelcomeProfile` | función |
| 4470 | `get` | función flecha |
| 4483 | `finishWelcomeExperience` | función |
| 4508 | `openOnlineSettings` | función |
| 4509 | `closeOnlineSettings` | función |
| 4510 | `saveOnlineSettings` | función |
| 4511 | `disconnectOnline` | función |
| 4512 | `onlineTrackCard` | función |
| 4513 | `renderOnlineHome` | función |
| 4514 | `bindOnlineDynamic` | función |
| 4515 | `searchOnline` | función |
| 4516 | `toggleOnlineFavorite` | función |
| 4517 | `playOnlineIndex` | función |
| 4518 | `playNextOnline` | función |
| 4519 | `playPreviousOnline` | función |
| 4520 | `createWidgetQueueThumbnail` | función |
| 4534 | `sendWidgetQueueThumbnails` | función |
| 4546 | `setupDesktopExperienceBridge` | función |
| 4555 | `readUiPatch` | función flecha |
| 4565 | `sync` | función flecha |
| 4580 | `saveFromUi` | función flecha |
| 4591 | `toggleWidget` | función flecha |
| 4651 | `blobToDataUrl` | función |
| 4669 | `waveHash` | función |
| 4670 | `pseudoWave` | función |
| 4672 | `rnd` | función flecha |
| 4677 | `analyzeWavePeaks` | función |
| 4695 | `ensureWavePeaks` | función |
| 4732 | `currentWavePayload` | función |
| 4741 | `publishDesktopPlayerState` | función |
| 4784 | `formatTime` | función |
| 4785 | `songById` | función |

## `main.js` (1,568 líneas)

| Línea | Símbolo | Tipo |
|---:|---|---|
| 15 | `getGoogleAuthConfigPath` | función |
| 58 | `compareVersions` | función |
| 68 | `requestBuffer` | función |
| 87 | `checkForUpdates` | función |
| 122 | `desktopPrefsPath` | función |
| 123 | `sanitizeDesktopPrefs` | función |
| 168 | `loadDesktopPrefs` | función |
| 197 | `saveDesktopPrefs` | función |
| 201 | `notifyDesktopPrefs` | función |
| 205 | `sendLatestPlayerState` | función |
| 208 | `sanitizeWidgetEqState` | función |
| 219 | `normalizedPlayerState` | función |
| 221 | `safeString` | función flecha |
| 244 | `safelySendMainCommand` | función |
| 256 | `markMainRendererReady` | función |
| 266 | `animateWindowBounds` | función |
| 283 | `getWorkAreaForBounds` | función |
| 287 | `edgeTabBounds` | función |
| 298 | `closeEdgeTab` | función |
| 302 | `createEdgeTab` | función |
| 316 | `tuckMainWindow` | función |
| 340 | `revealMainWindow` | función |
| 366 | `maybeAutoHideMainWindow` | función |
| 384 | `getWidgetInitialBounds` | función |
| 401 | `closeWidgetEdgeTab` | función |
| 407 | `createWidgetEdgeTab` | función |
| 423 | `applyWidgetGeometry` | función |
| 561 | `getWidgetRendererPath` | función |
| 565 | `createWidgetWindow` | función |
| 598 | `persistBounds` | función flecha |
| 637 | `stopWidgetEdgePoll` | función |
| 641 | `cursorNearWidgetEdge` | función |
| 648 | `startWidgetEdgePoll` | función |
| 667 | `tuckWidgetToEdge` | función |
| 682 | `revealWidgetWindow` | función |
| 696 | `scheduleWidgetAutoHide` | función |
| 701 | `saveCurrentWidgetBounds` | función |
| 721 | `autoDockWidgetToNearestEdge` | función |
| 765 | `isWidgetAtDockPosition` | función |
| 770 | `near` | función flecha |
| 788 | `clampWidgetValue` | función |
| 795 | `calculateFloatingWidgetBounds` | función |
| 817 | `resetWidgetManualDragInteraction` | función |
| 826 | `finishWidgetManualDrag` | función |
| 1187 | `fetchJson` | función |
| 1221 | `fetchCoverDataUrl` | función |
| 1260 | `readGoogleAuthConfig` | función |
| 1272 | `postFormJson` | función |
| 1306 | `getJsonWithBearer` | función |
| 1332 | `signInWithGoogle` | función |
| 1346 | `finish` | función flecha |
| 1491 | `createWindow` | función |

## `preload.js` (65 líneas)

| Línea | Símbolo | Tipo |
|---:|---|---|
| 41 | `listener` | función flecha |
| 46 | `listener` | función flecha |
| 51 | `listener` | función flecha |
| 56 | `listener` | función flecha |
| 61 | `listener` | función flecha |

## `widget.html` (930 líneas)

| Línea | Símbolo | Tipo |
|---:|---|---|
| 487 | `$` | función flecha |
| 493 | `queuesDiffer` | función |
| 495 | `time` | función flecha |
| 496 | `hexRgb` | función |
| 497 | `rgbHex` | función |
| 498 | `applyAccent` | función |
| 499 | `applyQueueCoverColor` | función |
| 500 | `sampleImagePalette` | función |
| 501 | `applyPreferences` | función |
| 563 | `normalizeQueueText` | función |
| 564 | `getVisibleQueueEntries` | función |
| 573 | `scrollWidgetQueueToCurrent` | función |
| 583 | `updateCover` | función |
| 584 | `paint` | función |
| 616 | `renderQueue` | función |
| 650 | `requestVisibleQueueCovers` | función |
| 659 | `renderQueueWindow` | función |
| 679 | `receiveQueueCovers` | función |
| 688 | `escapeHTML` | función |
| 691 | `widgetEqState` | función |
| 692 | `buildWidgetEqControls` | función |
| 721 | `syncWidgetEqPanel` | función |
| 732 | `toggleWidgetEq` | función |
| 761 | `resetManualDragState` | función |
| 776 | `stopManualDrag` | función |
| 819 | `toggleWidgetQueue` | función |
| 838 | `bindWidgetQueueReordering` | función |
| 840 | `rowAtPoint` | función flecha |
| 841 | `updateTarget` | función flecha |
| 847 | `frame` | función flecha |
| 865 | `finish` | función flecha |
| 874 | `updateVolumeControl` | función |

## `premium-widget.html` (1,387 líneas)

| Línea | Símbolo | Tipo |
|---:|---|---|
| 890 | `$` | función flecha |
| 896 | `queuesDiffer` | función |
| 898 | `time` | función flecha |
| 899 | `hexRgb` | función |
| 900 | `rgbHex` | función |
| 901 | `applyAccent` | función |
| 902 | `applyQueueCoverColor` | función |
| 903 | `sampleImagePalette` | función |
| 904 | `applyPreferences` | función |
| 969 | `normalizeQueueText` | función |
| 970 | `getVisibleQueueEntries` | función |
| 979 | `scrollWidgetQueueToCurrent` | función |
| 989 | `updateCover` | función |
| 992 | `renderWave` | función |
| 1011 | `paint` | función |
| 1044 | `renderQueue` | función |
| 1078 | `requestVisibleQueueCovers` | función |
| 1087 | `renderQueueWindow` | función |
| 1107 | `receiveQueueCovers` | función |
| 1116 | `escapeHTML` | función |
| 1119 | `widgetEqState` | función |
| 1120 | `buildWidgetEqControls` | función |
| 1149 | `syncWidgetEqPanel` | función |
| 1160 | `toggleWidgetEq` | función |
| 1189 | `resetManualDragState` | función |
| 1204 | `stopManualDrag` | función |
| 1247 | `toggleWidgetQueue` | función |
| 1266 | `bindWidgetQueueReordering` | función |
| 1268 | `rowAtPoint` | función flecha |
| 1269 | `updateTarget` | función flecha |
| 1275 | `frame` | función flecha |
| 1293 | `finish` | función flecha |
| 1302 | `updateVolumeControl` | función |
| 1350 | `hasFiles` | función flecha |
| 1351 | `clearMarks` | función flecha |
| 1352 | `closeChoice` | función flecha |
| 1366 | `dismiss` | función flecha |

## `edge-tab.html` (10 líneas)

No contiene declaraciones capturadas por el índice (o usa handlers inline).

## Scripts de regresión

| Script | Zona principal cubierta por el nombre/contrato del test |
|---|---|
| `check-1-9-14-improvements.js` | Regresiones de mejoras incorporadas en 1.9.14. |
| `check-1-9-15-refinements.js` | Regresiones de refinamientos 1.9.15. |
| `check-1-9-16-visual-refinements.js` | Regresiones visuales 1.9.16. |
| `check-1-9-17-premium-theme.js` | Regresión del tema Premium. |
| `check-1-9-18-premium-refinements.js` | Ajustes visuales/funcionales Premium. |
| `check-1-9-19-theme-isolation.js` | Aislamiento de temas y condiciones de widget. |
| `check-1-9-20-premium-upgrades.js` | Regresiones Premium / configuración dinámica. |
| `check-1-9-80-upgrades.js` | Contratos base del ciclo 1.9.80. |
| `check-1-9-81-performance-ui.js` | Rendimiento y UI de 1.9.81. |
| `check-1-9-83-corrective-ui.js` | Regresiones correctivas de UI 1.9.83. |
| `check-beta-audio-engine.js` | EQ, DSP, perfiles, migración y analizador. |
| `check-beta-polish.js` | Ajustes de interfaz y refinamientos de reproductor. |
| `check-html-scripts.js` | Sintaxis de scripts inline en los HTML de widget y pestaña de borde. |
| `check-queue-cleanup.js` | Deduplicación, referencias de cola, BPM Flow y limpieza/scroll. |
| `check-widget-1-9-14.js` | Contrato/regresiones históricas del widget. |
| `check-widget-contract.js` | Coherencia de IDs, comandos y canales IPC del widget. |
| `check-widget-drag-volume.js` | Arrastre manual, liberación del estado y volumen con rueda. |
| `check-widget-full-queue.js` | Cola grande, preservación y actualización incremental. |
| `check-widget-geometry.js` | Geometría compacta/acoplada, cola expandida y desacoplamiento. |
| `smoke-widget-renderer.js` | Smoke test con DOM y puente simulados para ambos widgets. |
