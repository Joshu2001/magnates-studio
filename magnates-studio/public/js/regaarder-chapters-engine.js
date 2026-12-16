/**
 * Regaarder Studio — Documentary Chapters Suite (Phase 2)
 * Unifies:
 *   1. regaarder-minute16-chapter ("Minute 16 · Victory, Ships & Warehouse Accusations", 16:00–17:00)
 *   2. regaarder-minute17-chapter ("Minute 17 · Rain Rivalry, Next Generation & Split Flare", 17:00–18:00)
 *   3. regaarder-pele-pact-chapter ("The Pelé Pact · Chapter 6 (V127)", 18:50–20:14)
 *   4. regaarder-final-chapter ("The Final Chapter · Chapter 7 (V130)", 23:29–26:54)
 *
 * Adapted into Magnates Studio's unified stage, 4-Tab Contextual Inspector
 * (Content, Motion, Look, Effects + Advanced Controls), and Universal Contextual Toolbar.
 */
(function () {
  'use strict';

  const CHAPTER_TEMPLATE_IDS = [
    'regaarder-pele-pact-chapter',
    'regaarder-minute17-chapter',
    'regaarder-final-chapter',
    'regaarder-full-documentary'
  ];

  window.REGAARDER_CHAPTER_TEMPLATE_IDS = CHAPTER_TEMPLATE_IDS;

  // Registry of loaded ES module backends and media caches
  const chapterRuntime = {
    'regaarder-pele-pact-chapter': {
      key: 'pele',
      title: 'The Pelé Pact · Chapter 6',
      subtitle: '18:50–20:14 · V127 Documentary Sequence',
      duration: 84,
      ready: false,
      loading: false,
      mod: null,
      media: {},
      config: null,
      defaults: null,
      scenes: [
        { id: 'chapter', start: 0, end: 10, label: '01 Chapter 6 Intro' },
        { id: 'restaurant', start: 10, end: 22.7, label: '02 Wine & Dine' },
        { id: 'rivals', start: 22.7, end: 37.1, label: '03 Escalating Bids' },
        { id: 'mexico', start: 37.1, end: 44.5, label: '04 Mexico 70 Roll' },
        { id: 'newspapers', start: 44.5, end: 60.5, label: '05 Newspaper Collage' },
        { id: 'pact', start: 60.5, end: 75.3, label: '06 Crossed Brands' },
        { id: 'football', start: 75.3, end: 84, label: '07 Bicycle Kick' }
      ],
      selectedLayer: 'guest0',
      stageObjects: [
        { id: 'chapter_pele_handshake', layerId: 'handshake', name: 'Handshake Clasp', variant: 'media', x: 50, y: 24, w: 36, h: 28 },
        { id: 'chapter_pele_guest0', layerId: 'guest0', name: 'Left Diner (Blue)', variant: 'media', x: 35, y: 58, w: 22, h: 36 },
        { id: 'chapter_pele_guest1', layerId: 'guest1', name: 'Right Diner (Red)', variant: 'media', x: 65, y: 58, w: 22, h: 36 },
        { id: 'chapter_pele_poster', layerId: 'poster', name: 'Mexico 70 Poster', variant: 'media', x: 50, y: 50, w: 26, h: 38 },
        { id: 'chapter_pele_paper1', layerId: 'newspaper1', name: 'Lead Newspaper', variant: 'text', x: 62, y: 46, w: 28, h: 36 },
        { id: 'chapter_pele_player0', layerId: 'player0', name: 'Pelé Bicycle Kick', variant: 'media', x: 56, y: 54, w: 34, h: 42 }
      ]
    },
    'regaarder-minute16-chapter': {
      key: 'minute16',
      title: 'Archival Parting & Pedestal',
      subtitle: '19s · Archival Documentary Sequence',
      duration: 19,
      ready: false,
      loading: false,
      mod: null,
      media: {},
      config: null,
      defaults: null,
      scenes: [
        { id: 'victory', start: 0, end: 3.25, label: '01 Archival Victory' },
        { id: 'showcase', start: 3.25, end: 5.75, label: '02 Shoe Pedestal' },
        { id: 'observer', start: 5.75, end: 7.25, label: '03 Rear Observer' },
        { id: 'rivalry', start: 7.25, end: 11.1, label: '04 Rivalry Ships' },
        { id: 'warehouse', start: 11.1, end: 14.1, label: '05 Warehouse Accusations' },
        { id: 'confrontation', start: 14.1, end: 15, label: '06 Confrontation' }
      ],
      selectedLayer: 'boot',
      stageObjects: [
        { id: 'chapter_m16_group', layerId: 'celebrationGroup', name: 'Celebration Trio', variant: 'media', x: 50, y: 52, w: 46, h: 52 },
        { id: 'chapter_m16_boot', layerId: 'boot', name: 'Pedestal Boot', variant: 'media', x: 50, y: 58, w: 24, h: 28 },
        { id: 'chapter_m16_ship_blue', layerId: 'blue', name: 'Adidas Cargo Ship', variant: 'media', x: 40, y: 50, w: 18, h: 48 },
        { id: 'chapter_m16_ship_orange', layerId: 'orange', name: 'PUMA Cargo Ship', variant: 'media', x: 60, y: 50, w: 18, h: 48 },
        { id: 'chapter_m16_bootpair', layerId: 'bootPair', name: 'Warehouse Boot Pair', variant: 'media', x: 50, y: 48, w: 32, h: 32 }
      ]
    },
    'regaarder-minute17-chapter': {
      key: 'minute17',
      title: 'Minute 17 · Next Generation & Split Flare',
      subtitle: '17:00–18:00 · V125 Documentary Sequence',
      duration: 60,
      ready: false,
      loading: false,
      mod: null,
      media: {},
      config: null,
      defaults: null,
      scenes: [
        { id: 'rivalry', start: 0, end: 13, label: '01 Rain & Products' },
        { id: 'families', start: 13, end: 25.5, label: '02 Next Generation' },
        { id: 'photo', start: 25.5, end: 35.5, label: '03 Archival Retreat' },
        { id: 'split', start: 35.5, end: 41, label: '04 Split & Flare' },
        { id: 'bridge', start: 43, end: 60, label: '05 Motion Bridge' }
      ],
      selectedLayer: 'photo',
      stageObjects: [
        { id: 'chapter_m17_blue', layerId: 'profileBlue', name: 'Blue Portrait', variant: 'media', x: 32, y: 56, w: 26, h: 46 },
        { id: 'chapter_m17_red', layerId: 'profileRed', name: 'Red Portrait', variant: 'media', x: 68, y: 56, w: 26, h: 46 },
        { id: 'chapter_m17_photo', layerId: 'photo', name: 'Archival Family Photo', variant: 'media', x: 50, y: 50, w: 48, h: 52 },
        { id: 'chapter_m17_shoe_blue', layerId: 'shoeBlue', name: 'Floating Blue Boot', variant: 'media', x: 36, y: 24, w: 20, h: 18 },
        { id: 'chapter_m17_shoe_red', layerId: 'shoeRed', name: 'Floating Red Boot', variant: 'media', x: 78, y: 38, w: 20, h: 18 }
      ]
    },
    'regaarder-final-chapter': {
      key: 'finalChapter',
      title: 'The Final Chapter · Legacy & Fire',
      subtitle: '23:29–26:54 · V130 Full Ending Sequence',
      duration: 205.632,
      ready: false,
      loading: false,
      mod: null,
      media: {},
      config: null,
      defaults: null,
      scenes: [
        { id: 'Final Chapter', start: 0, end: 9.65, label: '01 Final Chapter' },
        { id: 'Founders', start: 9.65, end: 18.05, label: '02 Founders' },
        { id: 'Burning shoe', start: 28.2, end: 37.13, label: '03 Burning Shoe' },
        { id: 'Financial distress', start: 37.13, end: 54, label: '04 Distress' },
        { id: 'Nike vortex', start: 58.57, end: 65, label: '05 Nike Vortex' },
        { id: 'Predator', start: 70.5, end: 81.5, label: '06 Predator & Athletes' },
        { id: 'Yeezy', start: 91.2, end: 99.93, label: '07 Yeezy' },
        { id: 'McQueen and Rihanna', start: 132.9, end: 149.3, label: '08 McQueen & Rihanna' },
        { id: 'Final rivalry', start: 183.4, end: 205.6, label: '09 Final Rivalry' }
      ],
      selectedLayer: 'hotShoe',
      stageObjects: [
        { id: 'chapter_final_shoe_tl', layerId: 'chapterShoes', name: 'Floating Boot (Top Left)', variant: 'media', x: 18, y: 38, w: 22, h: 22, sceneId: 'Final Chapter' },
        { id: 'chapter_final_shoe_tr', layerId: 'chapterShoes', name: 'Floating Boot (Top Right)', variant: 'media', x: 82, y: 36, w: 22, h: 22, sceneId: 'Final Chapter' },
        { id: 'chapter_final_shoe_bl', layerId: 'chapterShoes', name: 'Floating Boot (Bottom Left)', variant: 'media', x: 20, y: 84, w: 22, h: 22, sceneId: 'Final Chapter' },
        { id: 'chapter_final_shoe_br', layerId: 'chapterShoes', name: 'Floating Boot (Bottom Right)', variant: 'media', x: 78, y: 82, w: 22, h: 22, sceneId: 'Final Chapter' },
        { id: 'chapter_final_blue_frame', layerId: 'blueTrim', name: 'Adi Dassler Portrait & Blue Trim', variant: 'media', x: 32, y: 44, w: 28, h: 56, sceneId: 'Founders' },
        { id: 'chapter_final_red_frame', layerId: 'redTrim', name: 'Rudolf Dassler Portrait & Red Trim', variant: 'media', x: 68, y: 44, w: 28, h: 56, sceneId: 'Founders' },
        { id: 'chapter_final_sofa', layerId: 'sofa', name: 'Leather Parlor Sofa', variant: 'media', x: 50, y: 88, w: 64, h: 24, sceneId: 'Founders' },
        { id: 'chapter_final_viewer_blue', layerId: 'viewerBlue', name: 'Viewer Silhouette Blue', variant: 'media', x: 20, y: 78, w: 32, h: 44, sceneId: 'Founders' },
        { id: 'chapter_final_viewer_red', layerId: 'viewerRed', name: 'Viewer Silhouette Red', variant: 'media', x: 80, y: 78, w: 32, h: 44, sceneId: 'Founders' },
        { id: 'chapter_final_shoe', layerId: 'hotShoe', name: 'Burning Trainer Mesh', variant: 'media', x: 50, y: 54, w: 46, h: 44, sceneId: 'Burning shoe' },
        { id: 'chapter_final_paper_a', layerId: 'paperA', name: 'Deed of Debt A', variant: 'media', x: 28, y: 38, w: 32, h: 36, sceneId: 'Financial distress' },
        { id: 'chapter_final_paper_b', layerId: 'paperB', name: 'Deed of Debt B', variant: 'media', x: 54, y: 38, w: 32, h: 36, sceneId: 'Financial distress' },
        { id: 'chapter_final_adidas', layerId: 'adidasCard', name: 'Adidas Card', variant: 'media', x: 32, y: 64, w: 28, h: 34, sceneId: 'Financial distress' },
        { id: 'chapter_final_puma', layerId: 'pumaCard', name: 'PUMA Card', variant: 'media', x: 66, y: 64, w: 28, h: 34, sceneId: 'Financial distress' },
        { id: 'chapter_final_robert', layerId: 'robert', name: 'Robert Louis-Dreyfus', variant: 'media', x: 42, y: 52, w: 26, h: 48, sceneId: 'Nike vortex' },
        { id: 'chapter_final_beckham', layerId: 'beckham', name: 'David Beckham Cutout', variant: 'media', x: 26, y: 50, w: 24, h: 48, sceneId: 'Predator' },
        { id: 'chapter_final_kobe', layerId: 'kobe', name: 'Kobe Bryant Cutout', variant: 'media', x: 74, y: 50, w: 24, h: 48, sceneId: 'Predator' },
        { id: 'chapter_final_kanye', layerId: 'kanye', name: 'Kanye West Cutout', variant: 'media', x: 72, y: 50, w: 24, h: 48, sceneId: 'Yeezy' },
        { id: 'chapter_final_mcqueen', layerId: 'mcqueen', name: 'Alexander McQueen', variant: 'media', x: 34, y: 50, w: 26, h: 48, sceneId: 'McQueen and Rihanna' },
        { id: 'chapter_final_rihanna', layerId: 'rihanna', name: 'Rihanna Runway Cutout', variant: 'media', x: 66, y: 50, w: 26, h: 48, sceneId: 'McQueen and Rihanna' }
      ]
    },
    'regaarder-full-documentary': {
      key: 'documentary',
      title: 'Regaarder Documentary · Master Sequence',
      subtitle: '0:00–26:54 · The Complete 7-Chapter Master Documentary Sequence',
      duration: 1614.6,
      ready: false,
      loading: false,
      mod: null,
      media: {},
      config: null,
      defaults: null,
      scenes: [
        { id: 'origins', start: 0, end: 20, label: '01 · 0:00 Origins Slow Reveal' },
        { id: 'early_feud', start: 20, end: 895, label: '02 · 0:20 Early Decades & Archival Feud' },
        { id: 'checkpoint3d', start: 895, end: 960, label: '03 · 14:55 Checkpoint 3D Mannequins' },
        { id: 'minute16', start: 960, end: 1020, label: '04 · 16:00 Minute 16 Victory & Accusations' },
        { id: 'minute17', start: 1020, end: 1080, label: '05 · 17:00 Minute 17 Rain Rivalry & Split Flare' },
        { id: 'pele', start: 1130, end: 1214, label: '06 · 18:50 Chapter 6: The Pelé Pact' },
        { id: 'final', start: 1409, end: 1614.6, label: '07 · 23:29 Chapter 7: The Final Climax' }
      ],
      selectedLayer: 'masterTimeline',
      stageObjects: [
        { id: 'doc_origins_portrait', layerId: 'portrait', name: 'Archival Founder Portrait', variant: 'media', x: 50, y: 50, w: 42, h: 58, sceneId: 'origins' },
        { id: 'doc_act1_adolf', layerId: 'portrait', name: 'Adolf Dassler (Founder)', variant: 'media', x: 24, y: 44, w: 26, h: 48, sceneId: 'early_feud', minTime: 20, maxTime: 180 },
        { id: 'doc_act1_shoe', layerId: 'vintageBoot', name: 'Original Hand-Forged Spikes (1924)', variant: 'media', x: 50, y: 46, w: 32, h: 36, sceneId: 'early_feud', minTime: 55, maxTime: 180 },
        { id: 'doc_act1_rudolf', layerId: 'brother', name: 'Rudolf Dassler (Co-Founder)', variant: 'media', x: 76, y: 44, w: 26, h: 48, sceneId: 'early_feud', minTime: 110, maxTime: 180 },
        { id: 'doc_act2_golden_spikes', layerId: 'goldenSpikes', name: 'Jesse Owens Golden Spikes (1936)', variant: 'media', x: 50, y: 46, w: 34, h: 36, sceneId: 'early_feud', minTime: 180, maxTime: 360 },
        { id: 'doc_act3_adidas_logo', layerId: 'adidasBars', name: 'Adidas 3-Stripes Mark (1948)', variant: 'media', x: 25, y: 45, w: 30, h: 36, sceneId: 'early_feud', minTime: 360, maxTime: 540 },
        { id: 'doc_act3_puma_logo', layerId: 'pumaLockup', name: 'PUMA Formstrip & Cat (1948)', variant: 'media', x: 75, y: 45, w: 30, h: 36, sceneId: 'early_feud', minTime: 360, maxTime: 540 },
        { id: 'doc_act4_bern_boot', layerId: 'bernBoot', name: 'Screw-in Studded Boot (Bern 1954)', variant: 'media', x: 50, y: 46, w: 32, h: 36, sceneId: 'early_feud', minTime: 540, maxTime: 720 },
        { id: 'doc_act5_contract', layerId: 'contract', name: 'Underground Secret Contract', variant: 'media', x: 50, y: 46, w: 32, h: 36, sceneId: 'early_feud', minTime: 720, maxTime: 895 },
        { id: 'doc_checkpoint_figure', layerId: 'mannequinRig', name: 'Checkpoint 3D Mannequin Rig', variant: 'model', x: 50, y: 50, w: 40, h: 60, sceneId: 'checkpoint3d', minTime: 895, maxTime: 960 },
        { id: 'doc_pele_handshake', layerId: 'handshake', name: 'Handshake Clasp', variant: 'media', x: 50, y: 24, w: 36, h: 28, sceneId: 'pele', minTime: 1130, maxTime: 1214 },
        { id: 'doc_final_shoe', layerId: 'hotShoe', name: 'Burning Trainer Mesh', variant: 'media', x: 50, y: 52, w: 42, h: 38, sceneId: 'final', minTime: 1409, maxTime: 1614.6 },
        { id: 'doc_final_adidas', layerId: 'adidasCard', name: 'Adidas Brand Card', variant: 'media', x: 32, y: 52, w: 28, h: 34, sceneId: 'final', minTime: 1409, maxTime: 1614.6 },
        { id: 'doc_final_puma', layerId: 'pumaCard', name: 'PUMA Brand Card', variant: 'media', x: 66, y: 54, w: 28, h: 34, sceneId: 'final', minTime: 1409, maxTime: 1614.6 }
      ]
    }
  };

  window.REGAARDER_CHAPTER_RUNTIME = chapterRuntime;

  function cloneDeep(obj) {
    try {
      return structuredClone(obj);
    } catch (e) {
      return JSON.parse(JSON.stringify(obj));
    }
  }

  // Initialize default configs synchronously so Inspector can read them immediately
  function ensureFallbackConfig(templateId) {
    const rt = chapterRuntime[templateId];
    if (!rt) return {};
    if (rt.config) return rt.config;

    if (templateId === 'regaarder-pele-pact-chapter') {
      const layerKeys = ['room','guest6','guest7','table','chairBlue','chairRed','cash','guest0','guest1','guest2','guest3','guest4','guest5','handshake','portraitBlue','portraitRed','stage','smoke','wood','poster','blueCard','redCard','logoBlue','logoRed','moneyOne','moneyHundred','peleBall','footballBackground','player0','player1','player2','ball','fireAtlas','bootBlue','bootRed','paperEdge','nextInsert','newspaper1','newspaper2','photoPrint'];
      const layers = {};
      layerKeys.forEach((id) => {
        layers[id] = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, flipX: false, useImage: id.startsWith('newspaper'), visible: true };
      });
      rt.defaults = {
        schema: 'regaarder-pele-v1', version: 127, speed: 1, reverse: false, zoom: 1, parallax: 1, exposure: 1,
        glow: 9, fog: 0.16, flameStrength: 0.85, flameSpeed: 8, handStart: 13.5, handSettle: 15.2, handExit: 22.6,
        roomPullback: 0.55, roomPullbackEnd: 22.6, logoSlideStart: 25, logoSlideDuration: 2, logoSlideDirection: 1,
        cashApproach: 3.2, lightStrength: 0.8, grainStrength: 0.16, edgeSoftness: 0.5, peopleMotion: 1,
        cashStart: 29.5, cashStagger: 0.4, cashCount: 3, cameraRoll: 90, posterSize: 245, tableTravel: 1,
        paperAge: 0.85, paperTitle: 'MAKE WAY FOR PELÉ', secondTitle: 'THE PRICE OF RIVALRY',
        chapterTitle: 'THE PELÉ PACT', chapterLabel: 'CHAPTER 6', crossPuma: 68.5, crossAdidas: 69, crossPele: 72.25,
        bootPunch: 80.9, ringStart: 81.2, ringDuration: 1.25, ringRadius: 75, ringWidth: 11, playerFlex: 0.4,
        ballDrift: 8, rampStrength: 0, rampStart: 75.3, rampEnd: 77.6, contactLock: true, bootMark: false,
        occlusion: true, showBounds: false, layers
      };
    } else if (templateId === 'regaarder-minute16-chapter') {
      const layerKeys = ['trophy','celebration','showcase','pedestal','moneyLeft','moneyRight','bankLeft','bankFront','celebrationGroup','celebrationClean','captain','rightPlayer','foregroundFan','pumaSymbol','sea','boot','bootPair','observer','blue','orange','warehouse','boxes','handUpperLeft','handRight','handLowerLeft','handLowerRight','profileBlue','profileOrange','city','crowd'];
      const layers = {};
      layerKeys.forEach((id) => {
        layers[id] = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true };
      });
      rt.defaults = {
        schema: 'regaarder-minute16-v1', version: 123, masterStart: 960, duration: 60, speed: 1, reverse: false,
        cameraDolly: 0.42, parallax: 1, ambientStrength: 1, glow: 0.72, zoomScale: 1, occlusion: true, grain: 0.025,
        showBounds: false, brandLabels: true, brandText: { blue: 'adidas', orange: 'PUMA' }, snow: 0.65,
        waterSpeed: 12, waterStrength: 1, reflection: 1, mist: 0.5, shipBloom: 1.3, shoeTilt: 2.4, handMotion: 1,
        moneyGlow: 0.35, moneyBlur: 0.2, photoParallax: 1, archiveMode: 'exact-video',
        reveals: { moneyLeft: 14.8, moneyRight: 15.8, bankLeft: 16.4, bankFront: 17.4 },
        shoeEntryStart: 46.5, shoeEntryEnd: 48, shoeExitStart: 55.65, shoeExitEnd: 56.85,
        photoStartScale: 1, photoEndScale: 1, photoDebug: 'composite', layers,
        boundaries: rt.scenes.map((s) => ({ id: s.id, start: s.start, end: s.end })),
        hands: [
          { asset: 'handUpperLeft', start: 48.05, x: 38, y: 81, w: 310, angle: 0, fromX: -240, fromY: -90, depth: 0.5 },
          { asset: 'handRight', start: 49.1, x: 930, y: 70, w: 380, angle: 0, fromX: 320, fromY: 10, depth: 0.6 },
          { asset: 'handLowerLeft', start: 49.6, x: 22, y: 405, w: 360, angle: 0, fromX: -300, fromY: 30, depth: 0.7 },
          { asset: 'handLowerRight', start: 50.8, x: 800, y: 480, w: 390, angle: 90, fromX: 320, fromY: 220, depth: 0.3 }
        ],
        fit: { stageRetreat: 4, stageBootWidth: 105, stageAnchorX: 480, stageAnchorY: 322, shipHeight: 350, shipGap: 156, warehousePush: 1.22, observerWidth: 680, profileWidth: 565 }
      };
    } else if (templateId === 'regaarder-minute17-chapter') {
      const layerKeys = ['city','profileBlue','profileRed','logoBlue','logoRed','shortsBlue','shortsRed','shoeBlue','shoeRed','sockBlue','sockRed','panelBlue','panelRed','adultBlue','adultRed','sonBlue','sonRed','photo','paperEdge'];
      const layers = {};
      layerKeys.forEach((id) => {
        layers[id] = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, visible: true, depth: 1 };
      });
      rt.defaults = {
        schema: 'regaarder-minute17-v1', version: 125, speed: 1, reverse: false, zoom: 1, parallax: 1,
        rain: 1, rainSpeed: 0.65, fog: 0.19, glow: 10, reflection: 0.5, productStart: 6.5, productStagger: 0.32,
        panelRedStart: 12.5, panelBlueStart: 13.1, panelRise: 2.3, panelExit: 25.5, panelExitEnd: 27.3,
        photoStartWidth: 590, photoEndWidth: 380, photoRetreat: 1, splitStart: 35.5, splitDuration: 3,
        splitGap: 160, splitTilt: 28, flare: 1.6, flareDuration: 1.7, portraitGap: 80, portraitEndWidth: 218,
        hairWind: 1.8, hairSpeed: 1.3, heat: 1.1, groundSmoke: 0.8, lightDepth: 1, lightBeam: 0.7,
        panelPullback: 0.15, panelPullbackStart: 16, panelPullbackEnd: 24.5, panelSmoke: 0.65,
        photoWear: 0.8, photoAge: 0.65, photoGrain: 0.08, bridgeTitle: 'REGAARDER', bridgeSubtitle: 'MOTION ATELIER',
        layers
      };
    } else if (templateId === 'regaarder-final-chapter') {
      const layerKeys = ['titles','beam','particles','vortex','markers','chapterShoes','hotShoe','clouds','pumaRed','wall','sofa','viewerBlue','viewerRed','hand','crowd','crowdNear','redRoom','wood','adidasCard','pumaCard','paperA','paperB','billA','billB','puma','adidas','nike','gold','amber','robert','warehouse','predator','kobe','beckham','kanye','yeezy','zeitz','mcqueen','rihanna','aerial','rivalBlueLogo','rivalRedLogo'];
      const layers = {};
      layerKeys.forEach((id) => {
        layers[id] = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true };
      });
      rt.defaults = {
        speed: 1, reverse: false, direction: 1, travel: 1, particles: 1, glow: 1, exposure: 1,
        copy: {
          label: 'CHAPTER 7', title: 'THE FINAL CHAPTER', distress: 'BUT REVIVING THEM WOULDN’T BE',
          easy: 'EASY', robert: 'ROBERT LOUIS-DREYFUS', zeitz: 'JOCHEN ZEITZ',
          mcqueen: 'ALEXANDER McQUEEN', profession: 'FASHION DESIGNER', rihanna: 'RIHANNA',
          adidasHQ: 'ADIDAS HEADQUARTERS', pumaHQ: 'PUMA HEADQUARTERS'
        },
        cues: {},
        layers
      };
    } else if (templateId === 'regaarder-full-documentary') {
      rt.defaults = {
        speed: 1, reverse: false, zoom: 1, exposure: 1,
        copy: {
          title: 'REGAARDER MASTER SEQUENCE',
          subtitle: '0:00–26:54 FULL DOCUMENTARY'
        },
        layers: {
          portrait: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          vintageBoot: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          brother: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          goldenSpikes: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          adidasBars: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          pumaLockup: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          bernBoot: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          contract: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          mannequinRig: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          handshake: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          hotShoe: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          adidasCard: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          pumaCard: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true },
          masterTimeline: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true }
        }
      };
    }

    rt.config = cloneDeep(rt.defaults);
    return rt.config;
  }

  CHAPTER_TEMPLATE_IDS.forEach(ensureFallbackConfig);

  const docMediaCache = {};
  function getDocArchivalImage(src) {
    if (docMediaCache[src]) return docMediaCache[src];
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = src;
    docMediaCache[src] = im;
    return im;
  }

  // Capture the current render's layer transforms, not nominal inspector rectangles.
  let activeCapture=null;
  window.RegaarderLayerFrame={
    require(ctx,id){if(activeCapture?.ctx===ctx){activeCapture.required.add(id);const m=ctx.getTransform();activeCapture.parents[id]=[m.a,m.b,m.c,m.d];}},
    bounds(ctx,id,x,y,w,h){if(activeCapture?.ctx!==ctx||ctx.globalAlpha<.015)return;const m=ctx.getTransform(),pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);if(!xs.every(Number.isFinite)||!ys.every(Number.isFinite))return;activeCapture.bounds[id]={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}
  };
  function trackedPaint(ctx,rt,fn){const previous=activeCapture;activeCapture={ctx,required:new Set(),bounds:{},parents:{}};try{fn();rt.drawnLayers=activeCapture.bounds;rt.requiredLayers=[...activeCapture.required];rt.layerParents=activeCapture.parents;}finally{activeCapture=previous;}}
  function chapterForTime(id,t){if(id!=='regaarder-full-documentary')return id;return t>=1409?'regaarder-final-chapter':t>=1130&&t<1214?'regaarder-pele-pact-chapter':t>=1020&&t<1080?'regaarder-minute17-chapter':t>=960&&t<1020?'regaarder-minute16-chapter':null;}
  window.getRegaarderPlaybackReadiness=function(id,t){
    if(id==='regaarder-minute16-chapter')return true;
    if(id==='regaarder-native3d-surface-builder')return !!stateForNative()?.nativeReady;
    const child=chapterForTime(id,t),rt=chapterRuntime[child];
    if(id==='regaarder-full-documentary'&&t<960){const frame=document.querySelector('#tpl-modal-preview-stage [data-documentary-source]');try{return !!frame?.contentWindow.RegaarderDocumentaryBridge?.ready();}catch{return false;}}
    if(!rt)return true;if(rt.error)return true;if(!rt.ready)return false;
    return (rt.requiredLayers||[]).every(key=>{const im=rt.media[key];return !im||im.readyState!==undefined?(!im||im.readyState>=2):im.complete&&im.naturalWidth>0;});
  };
  function stateForNative(){return window.REGAARDER_NATIVE3D_CONFIG;}
  async function ensureChapterModuleLoaded(templateId) {
    const rt = chapterRuntime[templateId];
    if (!rt || rt.ready || rt.loading || rt.error) return rt;
    rt.loading = true;
    try {
      if (templateId === 'regaarder-full-documentary') {
        // The first sixteen minutes belong to the embedded source renderer.
        // Later chapters load only when sought, not as competing 600 MB preloads.
        rt.ready = true;
        return rt;
      }

      if (templateId === 'regaarder-pele-pact-chapter') {
        const mod = await import('./regaarder-chapters/pele-sequence.js');
        rt.mod = mod;
        rt.defaults = cloneDeep(mod.peleDefaults);
        rt.config = { ...cloneDeep(mod.peleDefaults), ...rt.config, layers: { ...cloneDeep(mod.peleDefaults.layers), ...(rt.config?.layers || {}) } };
        const loadedMap = await mod.preloadPele({
          manifest: async () => {
            try {
              const r = await fetch('/js/regaarder-chapters/pele-manifest.json');
              return r.ok ? await r.json() : { assets: [] };
            } catch (e) { return { assets: [] }; }
          },
          image: async (file) => {
            const im = new Image();
            im.crossOrigin = 'anonymous';
            im.addEventListener('load',()=>{document.querySelectorAll(`[data-template-id="${templateId}"] canvas`).forEach(canvas=>paintChapterFrame(canvas,templateId,window.topCustomizerState?.currentTime||1.5));},{once:true});
            im.src = '/assets/pele126/' + file;
            await Promise.race([im.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,15000))]);
            return im;
          }
        });
        loadedMap.forEach((v, k) => { if (!rt.media[k]) rt.media[k] = v; });
      } else if (templateId === 'regaarder-minute16-chapter') {
        const mod = await import('./regaarder-chapters/minute16-sequence.js');
        rt.mod = mod;
        rt.defaults = cloneDeep(mod.minute16Defaults);
        rt.config = { ...cloneDeep(mod.minute16Defaults), ...rt.config, layers: { ...cloneDeep(mod.minute16Defaults.layers), ...(rt.config?.layers || {}) } };
        const loadedMap = mod.preloadMinute16('/assets/minute16/');
        loadedMap.forEach((v, k) => { if (!rt.media[k]) rt.media[k] = v; });
      } else if (templateId === 'regaarder-minute17-chapter') {
        const mod = await import('./regaarder-chapters/minute17-sequence.js');
        rt.mod = mod;
        rt.defaults = cloneDeep(mod.minute17Defaults);
        rt.config = { ...cloneDeep(mod.minute17Defaults), ...rt.config, layers: { ...cloneDeep(mod.minute17Defaults.layers), ...(rt.config?.layers || {}) } };
        const loadedMap = await mod.preloadMinute17({
          manifest: async () => {
            try {
              const r = await fetch('/js/regaarder-chapters/minute17-manifest.json');
              return r.ok ? await r.json() : { assets: [] };
            } catch (e) { return { assets: [] }; }
          },
          image: async (file) => {
            const im = new Image();
            im.crossOrigin = 'anonymous';
            im.addEventListener('load',()=>{document.querySelectorAll(`[data-template-id="${templateId}"] canvas`).forEach(canvas=>paintChapterFrame(canvas,templateId,window.topCustomizerState?.currentTime||1.5));},{once:true});
            im.src = '/assets/minute17/' + file;
            await Promise.race([im.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,15000))]);
            return im;
          }
        });
        loadedMap.forEach((v, k) => { if (!rt.media[k]) rt.media[k] = v; });
      } else if (templateId === 'regaarder-final-chapter') {
        const mod = await import('./regaarder-chapters/chapter-sequence.js');
        rt.mod = mod;
        rt.defaults = cloneDeep(mod.defaults);
        rt.config = {
          ...cloneDeep(mod.defaults),
          ...rt.config,
          copy: { ...cloneDeep(mod.defaults.copy), ...(rt.config?.copy || {}) },
          cues: { ...cloneDeep(mod.defaults.cues), ...(rt.config?.cues || {}) },
          layers: { ...cloneDeep(mod.defaults.layers), ...(rt.config?.layers || {}) }
        };
        const loadPromises = Object.entries(mod.sources).map(([id, file]) => {
          if (rt.media[id]) return Promise.resolve(rt.media[id]);
          const url = '/assets/final-chapter/' + file;
          if (file.endsWith('.mp4')) {
            const v = document.createElement('video');
            v.muted = true;
            v.playsInline = true;
            v.preload = 'auto';
            v.src = url;
            rt.media[id] = v;
            return Promise.resolve(v);
          } else {
            const im = new Image();
            im.crossOrigin = 'anonymous';
            im.addEventListener('load',()=>{document.querySelectorAll(`[data-template-id="${templateId}"] canvas`).forEach(canvas=>paintChapterFrame(canvas,templateId,window.topCustomizerState?.currentTime||1.5));},{once:true});
            im.src = url;
            rt.media[id] = im;
            return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
              const stage = document.getElementById('tpl-modal-preview-stage');
              if (stage?.querySelector(`[data-template-id="${templateId}"]`)) {
                const t = (window.topCustomizerState && window.topCustomizerState.currentTime) || 0;
                window.stepRegaarderChapterAnimation(stage, templateId, t);
              }
              return im;
            });
          }
        });
        await Promise.race([Promise.all(loadPromises),new Promise(resolve=>setTimeout(resolve,15000))]);
      }
      rt.ready = true;
    } catch (err) {
      rt.error = err.message;
      console.error('[RegaarderChapter] Module load failed:', templateId, err);
    } finally {
      rt.loading = false;
      const masterCanvas = document.querySelector('#tpl-modal-preview-stage [data-template-id="regaarder-full-documentary"] canvas');
      if (masterCanvas) paintChapterFrame(masterCanvas, 'regaarder-full-documentary', window.topCustomizerState?.currentTime || 0);
    }
    return rt;
  }

  function renderFallbackPreview(ctx, rt, timeSec) {
    const W = 960, H = 540;
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#121b2d');
    grad.addColorStop(1, '#06080f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const sweepX = ((timeSec * 90) % (W + 400)) - 200;
    const glow = ctx.createRadialGradient(sweepX, H * 0.45, 10, sweepX, H * 0.45, 360);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
    glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.10)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText((rt.subtitle || '').toUpperCase(), W / 2, H / 2 - 28);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 38px Inter, system-ui, sans-serif';
    ctx.fillText((rt.title || '').toUpperCase(), W / 2, H / 2 + 18);
    ctx.restore();
  }

  // Authentic source modules and media. Never substitute cross-chapter collages.
  const sourceRuntime = { ready:false, loading:null, legacy:null, promo:null, promoSync:null, legacyMedia:{}, promoMedia:{} };
  async function loadSourceRuntime() {
    if (sourceRuntime.loading) return sourceRuntime.loading;
    sourceRuntime.loading = (async () => {
      const [legacy,promo,promoMedia] = await Promise.all([
        import('../regaarder-documentary-v4/legacy-sequence.js'),
        import('../regaarder-documentary-v4/promo-sequence.js'),
        import('../regaarder-documentary-v4/promo-media.js')
      ]);
      const image = async url => { const im=new Image(); im.src=url; await im.decode(); return im; };
      const redraw = () => { const cv=document.querySelector('#tpl-modal-preview-stage [data-template-id="regaarder-full-documentary"] canvas'); if(cv) paintChapterFrame(cv,'regaarder-full-documentary',window.topCustomizerState?.currentTime || 0); };
      const video = url => {
        const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
        v.addEventListener('seeked',redraw);v.addEventListener('loadeddata',redraw);return v;
      };
      const media=await legacy.preloadLegacy({
        manifest:async()=>{const r=await fetch('/regaarder-documentary-v4/legacy-manifest.json');return r.json();},
        image:file=>image('/regaarder-documentary-v4/assets/legacy128/'+file)
      });
      sourceRuntime.legacyMedia=Object.fromEntries(media);
      sourceRuntime.legacyMedia.archive=video('/regaarder-documentary-v4/assets/legacy128/archive-reference-excerpt.mp4');
      sourceRuntime.promoMedia=Object.fromEntries(await Promise.all(Object.entries(promo.sources).map(async([id,file])=>[id,['host','flame'].includes(id)?video('/regaarder-documentary-v4/assets/promo129/'+file):await image('/regaarder-documentary-v4/assets/promo129/'+file)])));
      Object.assign(sourceRuntime,{legacy,promo,promoSync:promoMedia.syncPromo,ready:true});redraw();
    })().catch(err=>{console.error('[Documentary source]',err);sourceRuntime.loading=null;});
    return sourceRuntime.loading;
  }
  function clearSourceFrame(ctx) { ctx.fillStyle='#080b10';ctx.fillRect(0,0,960,540); }

  function paintDocumentarySequence(ctx, t) {
    const W = 960, H = 540;
    const needed = t>=1409 ? 'regaarder-final-chapter' : t>=1130 && t<1214 ? 'regaarder-pele-pact-chapter' : t>=1020 && t<1080 ? 'regaarder-minute17-chapter' : t>=960 && t<1020 ? 'regaarder-minute16-chapter' : null;
    if (needed) ensureChapterModuleLoaded(needed);
    if (t>=1214 && t<1405) loadSourceRuntime();
    const viewport=ctx.canvas.closest('.rg-chapter-viewport');
    const frame=viewport?.querySelector('[data-documentary-source]');
    if(frame){
      frame.style.display=t<960?'block':'none';
      if(t<960){
        try {const bridge=frame.contentWindow.RegaarderDocumentaryBridge;if(bridge){const runtime=chapterRuntime['regaarder-full-documentary'];bridge.setLayers(runtime.config.layers);bridge.seek(t);runtime.drawnLayers=bridge.layers();for(const id of Object.keys(runtime.drawnLayers)){runtime.config.layers[id]||={x:0,y:0,scale:1,rotation:0,opacity:1,blur:0,depth:1,visible:true};}}} catch(e) {}
        clearSourceFrame(ctx);return;
      }
    }
    if (t < 960) {
      if(typeof window.renderOriginsSlowRevealFrame==='function'){window.renderOriginsSlowRevealFrame(ctx.canvas,4+(t%6),window.REGAARDER_ORIGINS_CONFIG||{});return;}
      clearSourceFrame(ctx);return;
    } else if (t >= 960 && t < 1020) {
      const rtM16 = chapterRuntime['regaarder-minute16-chapter'];
      if (rtM16 && rtM16.ready && rtM16.mod) {
        trackedPaint(ctx,rtM16,()=>rtM16.mod.paintMinute16(ctx, t - 960, rtM16.media, rtM16.config));
        return;
      }
    } else if (t >= 1020 && t < 1080) {
      const rtM17 = chapterRuntime['regaarder-minute17-chapter'];
      if (rtM17 && rtM17.ready && rtM17.mod) {
        trackedPaint(ctx,rtM17,()=>rtM17.mod.paintMinute17(ctx, t - 1020, rtM17.media, rtM17.config));
        return;
      }
    } else if (t >= 1130 && t < 1214) {
      const rtPele = chapterRuntime['regaarder-pele-pact-chapter'];
      if (rtPele && rtPele.ready && rtPele.mod) {
        trackedPaint(ctx,rtPele,()=>rtPele.mod.paintPele(ctx, t - 1130, rtPele.media, rtPele.config));
        return;
      }
    } else if (t >= 1214 && t < 1285 && sourceRuntime.ready) {
      const q=t-1214,v=sourceRuntime.legacyMedia.archive;
      const at=sourceRuntime.legacy.archiveTime(q,sourceRuntime.legacy.legacyDefaults);
      if(v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-at)>.05)v.currentTime=at;
      sourceRuntime.legacy.paintLegacy(ctx,q,sourceRuntime.legacyMedia,sourceRuntime.legacy.legacyDefaults);return;
    } else if (t >= 1285 && t < 1405 && sourceRuntime.ready) {
      const q=t-1285;
      sourceRuntime.promoSync(sourceRuntime.promoMedia,q,()=>{});
      sourceRuntime.promo.paint(ctx,q,sourceRuntime.promoMedia,sourceRuntime.promo.defaults);return;
    } else if (t >= 1409 && t <= 1614.6) {
      const rtFinal = chapterRuntime['regaarder-final-chapter'];
      if (rtFinal && rtFinal.ready && rtFinal.mod) {
        trackedPaint(ctx,rtFinal,()=>rtFinal.mod.paint(ctx, t - 1409, rtFinal.media, rtFinal.config));
        return;
      }
    }

    // 18:00–18:50 is the source's omitted sponsor interval; 23:25–23:29
    // is its intentional black transition. Loading frames are black, never fake scenes.
    clearSourceFrame(ctx);
    if (needed) {ctx.fillStyle='#cbd5e1';ctx.font='16px Arial';ctx.textAlign='center';ctx.fillText(chapterRuntime[needed].error ? 'Scene error: '+chapterRuntime[needed].error : 'Loading original scene layers…',480,270);}
  }

  function paintChapterFrame(canvas, templateId, timeSec) {
    if (!canvas) return;
    const rt = chapterRuntime[templateId];
    if (!rt) return;
    ensureFallbackConfig(templateId);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t = Math.max(0, Number(timeSec) || 0) % rt.duration;
    if (templateId === 'regaarder-full-documentary') {
      paintDocumentarySequence(ctx, t);
      return;
    }
    if (rt.ready && !rt._beatsRefreshed) { rt._beatsRefreshed = true; setTimeout(() => refreshBeatThumbnails(templateId), 120); }
    if (rt.ready && rt.mod) {
      try {
        if (templateId === 'regaarder-pele-pact-chapter') {
          trackedPaint(ctx,rt,()=>rt.mod.paintPele(ctx, t, rt.media, rt.config));
        } else if (templateId === 'regaarder-minute16-chapter') {
          trackedPaint(ctx,rt,()=>rt.mod.paintMinute16(ctx, t * 4, rt.media, rt.config));
        } else if (templateId === 'regaarder-minute17-chapter') {
          trackedPaint(ctx,rt,()=>rt.mod.paintMinute17(ctx, t, rt.media, rt.config));
        } else if (templateId === 'regaarder-final-chapter') {
          trackedPaint(ctx,rt,()=>rt.mod.paint(ctx, t, rt.media, rt.config));
        }
        return;
      } catch (e) {
        if (rt.error !== e.message) console.error('[RegaarderChapter] Frame failed:', templateId, e);
        rt.error = e.message;
      }
    }
    clearSourceFrame(ctx);ctx.fillStyle='#cbd5e1';ctx.textAlign='center';ctx.font='16px Arial';ctx.fillText(rt.error ? 'Scene error: '+rt.error : 'Loading original scene layers…',480,270);
  }

  function isChapterObjActive(obj, curSceneId, timeSec) {
    if (!obj) return false;
    const t = Number(timeSec) || 0;
    if (obj.sceneId && curSceneId && obj.sceneId !== curSceneId) return false;
    if (typeof obj.minTime === 'number' && t < obj.minTime) return false;
    if (typeof obj.maxTime === 'number' && t > obj.maxTime) return false;
    return true;
  }

  (window.RegaarderDepthAdapters ||= {}).chapter = function (templateId, time) {
    const owner = chapterForTime(templateId, time) || templateId;
    const runtime = chapterRuntime[owner];
    if (!runtime?.config.layers || !runtime.drawnLayers) return null;
    const original = runtime.depthOriginal ||= {};
    const boundsByLayer = {...runtime.depthHiddenBounds, ...runtime.drawnLayers};
    const remember = id => { original[id] ||= {...runtime.config.layers[id]}; };
    const redraw = () => window.stepRegaarderChapterAnimation(document.getElementById('tpl-modal-preview-stage'), templateId, time);
    const layers = Object.entries(boundsByLayer).flatMap(([id, bounds]) => {
      const config = runtime.config.layers[id];
      if (!config) return [];
      const name = runtime.stageObjects.find(object => object.layerId === id)?.name || id;
      const image = runtime.media?.[id]?.img || runtime.media?.[id];
      return [{
        id, name, rotation:config.rotation || 0, visibleInVideo:config.visible !== false, x: bounds.x + bounds.w / 2 - 480, y: bounds.y + bounds.h / 2 - 270,
        z: config.zDepth ?? ((config.depth ?? 1) - 1)*400,
        image: image instanceof HTMLImageElement || image instanceof HTMLCanvasElement || image instanceof HTMLVideoElement ? image : null,
        width: Math.min(44, bounds.w / 24), height: Math.min(75, bounds.h / 7.2)
      }];
    });
    return {
      key: templateId + ':' + owner, layers, unit: 440, yDown: true, rotate:true,
      hasEdits: Object.keys(original).length > 0,
      reset() {
        Object.assign(runtime.config.layers, original);
        runtime.depthOriginal = {};
        runtime.depthHiddenBounds = {};
        redraw();
      },
      setVisible(id, visible) {
        remember(id);
        runtime.depthHiddenBounds ||= {};
        if (visible) delete runtime.depthHiddenBounds[id];
        else runtime.depthHiddenBounds[id] = boundsByLayer[id];
        runtime.config.layers[id].visible = visible;
        redraw();
      },
      move(id, position) {
        const current = layers.find(layer => layer.id === id);
        const config = runtime.config.layers[id];
        remember(id);
        if (position.rotation != null) config.rotation = position.rotation;
        config.x = (config.x || 0) + position.x - current.x;
        config.y = (config.y || 0) + position.y - current.y;
        if (position.z !== Number(current.z.toFixed(3))) {
          config.zDepth = position.z;
          config.depth = Math.max(.2, Math.min(2.5, 1 + position.z / 400));
          if (config.autoScale !== false) {
            config._baseScale ??= config.scale ?? 1;
            config.scale = Math.max(.2, Math.min(3, config._baseScale * (1 - position.z / 1000)));
          }
        }
        window.stepRegaarderChapterAnimation(document.getElementById('tpl-modal-preview-stage'), templateId, time);
      }
    };
  };

  function syncChapterHitOverlay(container,templateId,timeSec){
    const owner=chapterForTime(templateId,timeSec)||(templateId==='regaarder-full-documentary'&&timeSec<960?templateId:null),rt=chapterRuntime[owner],host=container.querySelector('[data-role="chapter-hit-layer"]');if(!host)return;
    const bounds=rt?.drawnLayers||{};
    for(const box of host.querySelectorAll('[data-chapter-obj]'))box.style.display='none';
    if(!rt)return;
    for(const [layerId,actual] of Object.entries(bounds)){
      if(!rt.config.layers?.[layerId]||actual.w<1||actual.h<1)continue;
      let object=rt.stageObjects.find(o=>o.layerId===layerId);
      if(!object){object={id:owner+'_'+layerId,layerId,variant:layerId==='titles'?'text':'media',name:layerId.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').slice(0,24)};rt.stageObjects.push(object);}
      let box=[...host.children].find(el=>el.dataset.chapterObj===object.id);
      if(!box){box=document.createElement('div');box.className='rg-chapter-hit-box';box.dataset.chapterObj=object.id;box.style.cssText='position:absolute;border:1.5px solid transparent;cursor:grab;pointer-events:auto;box-sizing:border-box';host.appendChild(box);}
      box.dataset.chapterLayer=layerId;box.dataset.chapterOwner=owner;box.title=object.name;box.style.display='block';if(!box.querySelector('[data-ch-resize]')){['nw','n','ne','e','se','s','sw','w'].forEach(dir=>{const h=document.createElement('span');h.dataset.chResize=dir;h.className='rg-ch-resize-handle is-'+dir;box.appendChild(h);});}box.style.left=actual.x/960*100+'%';box.style.top=actual.y/540*100+'%';box.style.width=actual.w/960*100+'%';box.style.height=actual.h/540*100+'%';box.style.transform='none';
      if(box.classList.contains('is-selected'))window.RegaarderContextualToolbar?.updatePosition();
    }
    const selected=host.querySelector('.is-selected');if(selected?.style.display==='none')window.RegaarderContextualToolbar?.hide();
  }

  function buildChapterStageHTML(templateId, isHover) {
    const rt = chapterRuntime[templateId];
    if (!rt) return '';
    const suffix = isHover ? `hover-${templateId}` : templateId;
    const activeTime = (window.topCustomizerState && window.topCustomizerState.currentTime) || 0;
    const curScene = (rt.scenes || []).find((s) => activeTime >= s.start && activeTime < s.end) || rt.scenes?.[0];
    const curSceneId = curScene ? curScene.id : null;

    const interactiveOverlayHtml = !isHover ? `
      <div class="rg-chapter-hit-layer" data-role="chapter-hit-layer" style="position:absolute;inset:0;z-index:22;pointer-events:none;">
        ${rt.stageObjects.map((obj) => {
          const isVisible = isChapterObjActive(obj, curSceneId, activeTime);
          return `
          <div class="rg-chapter-hit-box"
               data-chapter-obj="${obj.id}"
               data-chapter-layer="${obj.layerId}"
               data-chapter-variant="${obj.variant}"
               title="${obj.name} (Click to select · Drag to reposition)"
               style="position:absolute;left:${obj.x}%;top:${obj.y}%;width:${obj.w}%;height:${obj.h}%;transform:translate(-50%,-50%);border:1.5px dashed transparent;border-radius:8px;cursor:grab;transition:border-color 0.15s ease, background 0.15s ease;display:${isVisible ? 'block' : 'none'};pointer-events:${isVisible ? 'auto' : 'none'};">
          </div>
        `;}).join('')}
      </div>
    ` : '';

    return `
      <div id="regaarder-chapter-viewport-${suffix}" class="rg-chapter-viewport" data-template-id="${templateId}" style="position:relative;width:100%;height:100%;background:#04060a;overflow:hidden;display:flex;align-items:center;justify-content:center;user-select:none;">
        <canvas id="regaarder-chapter-canvas-${suffix}" width="960" height="540" style="width:100%;height:100%;object-fit:${isHover ? 'cover' : 'contain'};display:block;"></canvas>
        ${templateId === 'regaarder-full-documentary' && !isHover ? '<iframe data-documentary-source title="Documentary sequence" src="/regaarder-documentary/index.html" style="position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:1"></iframe>' : ''}
        ${interactiveOverlayHtml}
      </div>
    `;
  }
  function wireChapterStageInteractions(container, templateId) {
    const rt = chapterRuntime[templateId];
    if (!rt || !container) return;
    const viewport = container.querySelector(`[data-template-id="${templateId}"]`) || container;
    const canvas = viewport.querySelector('canvas');

    ensureChapterModuleLoaded(templateId).then(() => {
      const t = (window.topCustomizerState && window.topCustomizerState.currentTime) || 0;
      if (canvas?.isConnected && viewport.dataset.templateId === templateId) {paintChapterFrame(canvas, templateId, t);syncChapterHitOverlay(container,templateId,t);}
    });

    let drag=null;
    viewport.addEventListener('pointerdown',e=>{
      if(e.target.closest('[data-ch-resize]'))return;
      const box=e.target.closest('[data-chapter-owner]');if(!box)return;e.preventDefault();e.stopPropagation();
      const owner=box.dataset.chapterOwner,rt=chapterRuntime[owner],id=box.dataset.chapterLayer,layer=rt?.config.layers[id];if(!layer)return;
      viewport.querySelectorAll('.is-selected').forEach(el=>{el.classList.remove('is-selected');el.style.borderColor='transparent';});box.classList.add('is-selected');box.style.borderColor='#9B6BFF';rt.selectedLayer=id;
      const object=rt.stageObjects.find(o=>o.id===box.dataset.chapterObj);
      window.RegaarderContextualToolbar?.showForObject({contextType:'template',objectKey:object.id,label:object.name,variant:object.variant,anchorElement:box});
      drag={box,layer,x:e.clientX,y:e.clientY,original:[layer.x||0,layer.y||0],matrix:rt.layerParents?.[id]||[1,0,0,1]};box.setPointerCapture(e.pointerId);
    });
    let resizeDrag=null;
    viewport.addEventListener('pointerdown',e=>{
      const rh=e.target.closest('[data-ch-resize]');
      if(rh){
        e.stopPropagation();e.preventDefault();
        const box=rh.closest('[data-chapter-layer]');
        const lid=box?.dataset.chapterLayer;
        const layer=lid&&rt.config?.layers?.[lid];
        if(layer){resizeDrag={layer,startX:e.clientX,startY:e.clientY,startScale:Number(layer.scale??1)};}
        return;
      }
      if(!e.target.closest('[data-chapter-layer]')&&!e.target.closest('#rg-contextual-toolbar')){
        viewport.querySelectorAll('[data-chapter-layer].is-selected').forEach(b=>b.classList.remove('is-selected'));
        window.RegaarderContextualToolbar?.hide?.();
      }
    });
    window.addEventListener('pointermove',e=>{
      if(!resizeDrag)return;
      const dx=e.clientX-resizeDrag.startX;
      resizeDrag.layer.scale=Math.max(0.15,Math.min(3,Number((resizeDrag.startScale+dx*0.005).toFixed(2))));
      const cv=viewport.querySelector('canvas');
      if(cv)paintChapterFrame(cv,templateId,window.topCustomizerState?.currentTime||0);
    });
    window.addEventListener('pointerup',()=>{resizeDrag=null;});
    viewport.addEventListener('pointermove',e=>{if(!drag)return;const rect=viewport.getBoundingClientRect(),x=(e.clientX-drag.x)*960/rect.width,y=(e.clientY-drag.y)*540/rect.height,[a,b,c,d]=drag.matrix,det=a*d-b*c;if(Math.abs(det)<1e-8)return;drag.layer.x=drag.original[0]+(d*x-c*y)/det;drag.layer.y=drag.original[1]+(-b*x+a*y)/det;const t=window.topCustomizerState?.currentTime||0;paintChapterFrame(canvas,templateId,t);syncChapterHitOverlay(container,templateId,t);});
    const end=()=>{drag=null;};viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
  }

  window.renderRegaarderChapterStage = function (container, templateId, isHover) {
    if (!container) return;
    if(!isHover&&container.querySelector(`[data-template-id="${templateId}"]`)){window.stepRegaarderChapterAnimation(container,templateId,window.topCustomizerState?.currentTime||0);return;}
    container.innerHTML = buildChapterStageHTML(templateId, isHover);
    const canvas = container.querySelector('canvas');
    paintChapterFrame(canvas, templateId, window.topCustomizerState?.currentTime||0.5);
    syncChapterHitOverlay(container,templateId,window.topCustomizerState?.currentTime||0.5);setTimeout(()=>refreshBeatThumbnails(templateId),350);
    if (!isHover) {
      wireChapterStageInteractions(container, templateId);
    } else {
      ensureChapterModuleLoaded(templateId).then(() => {
        paintChapterFrame(canvas, templateId, 1.5);
      });
    }
  };

  window.stepRegaarderChapterAnimation = function (container, templateId, elapsedSec) {
    if (!container) return;
    const viewport = container.querySelector(`[data-template-id="${templateId}"]`);
    const canvas = viewport?.querySelector('canvas');
    if (!canvas) return;
    paintChapterFrame(canvas, templateId, elapsedSec);
    const _now = performance.now();
    if (!container._lastHitSyncAt || _now - container._lastHitSyncAt >= 100) {
      container._lastHitSyncAt = _now;
      syncChapterHitOverlay(container, templateId, elapsedSec);
    }
  };

  // Toolbar action handler for all Chapter objects
  window.applyRegaarderChapterToolbarAction = function (actionType, objectKey, value) {
    for (const tid of CHAPTER_TEMPLATE_IDS) {
      const rt = chapterRuntime[tid];
      const match = rt.stageObjects.find((o) => o.id === objectKey);
      if (!match) continue;
      const cfg = ensureFallbackConfig(tid);
      const layer = cfg.layers && cfg.layers[match.layerId];
      if (!layer) return false;

      if (actionType === 'opacity') {
        layer.opacity = Math.max(0.05, Math.min(1, Number(value) / 100));
      } else if (actionType === 'rotate') {
        layer.rotation = ((layer.rotation || 0) + (Number(value) || 15)) % 360;
      } else if (actionType === 'color') {
        cfg.glow = Math.max(4, cfg.glow || 10);
      } else if (actionType === 'align') {
        layer.x = 0;
        layer.y = 0;
      }
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        const t = (window.topCustomizerState && window.topCustomizerState.currentTime) || 0;
        window.stepRegaarderChapterAnimation(stage, tid, t);
      }
      return true;
    }
    return false;
  };

  // Build standardized 4-Tab Contextual Inspector (Content, Motion, Look, Effects) + Advanced Controls
  const SCENE_THUMB_MAP = {
    origins: '/assets/regaarder-motion/map.png',
    early_feud: '/assets/regaarder-motion/portrait.png',
    checkpoint3d: '/assets/regaarder-motion/standing.png',
    minute16: '/assets/minute16/celebration-group-v123.png',
    minute17: '/assets/minute17/confrontation-city-v120.png',
    pele: '/assets/regaarder-motion/outdoor.png',
    final: '/assets/regaarder-motion/fire.png'
  };
  function refreshBeatThumbnails(templateId) {
    const rt = chapterRuntime[templateId];
    if (!rt || !rt.ready || !rt.mod) return;
    const imgs = document.querySelectorAll(`img[data-ch-beat-tpl="${templateId}"]`);
    if (!imgs.length) return;
    const fullCv = document.createElement('canvas');
    fullCv.width = 960; fullCv.height = 540;
    const thumbCv = document.createElement('canvas');
    thumbCv.width = 240; thumbCv.height = 135;
    const tCtx = thumbCv.getContext('2d');
    imgs.forEach((imgEl) => {
      const startSec = parseFloat(imgEl.getAttribute('data-ch-beat-start')) || 0;
      try {
        paintChapterFrame(fullCv, templateId, startSec + 0.15);
        tCtx.clearRect(0, 0, 240, 135);
        tCtx.drawImage(fullCv, 0, 0, 240, 135);
        const url = thumbCv.toDataURL('image/jpeg', 0.72);
        if (url && url.length > 200) imgEl.src = url;
      } catch (_) {}
    });
  }

  function buildVisualSceneCardsHtml(scenes, fallbackThumb, rt, cfg, templateId) {
    const curT = Number(window.topCustomizerState?.currentTime || 0);
    return `<div class="rg-scene-visual-grid">${(scenes || []).map((scene, idx) => {
      let thumb = SCENE_THUMB_MAP[scene.id] || '';
      if (!thumb && rt?.ready && rt?.mod && typeof document !== 'undefined') {
        try {
          const off = document.createElement('canvas');
          off.width = 240; off.height = 135;
          paintChapterFrame(off, templateId, Number(scene.start || 0) + 0.15);
          thumb = off.toDataURL('image/jpeg', 0.72);
        } catch (_) {}
      }
      if (!thumb) thumb = fallbackThumb || '/assets/regaarder-motion/portrait.png';
      const isActive = curT >= scene.start && curT < (scene.end || scene.start + 999);
      const cleanTitle = String(scene.label || '').replace(/^\d+\s*·\s*\d+:\d+\s*/, '').trim();
      const mins = Math.floor((scene.start || 0) / 60);
      const secs = Math.floor((scene.start || 0) % 60).toString().padStart(2, '0');
      return `<button type="button" class="rg-scene-card${isActive ? ' is-active' : ''}" data-ch-jump-sec="${scene.start}" title="${scene.label}">
        <div class="rg-scene-card-thumb">
          <img src="${thumb}" data-ch-beat-tpl="${templateId || ''}" data-ch-beat-start="${scene.start}" alt="${cleanTitle}" loading="lazy">
          <span class="rg-scene-card-time">${mins}:${secs}</span>
        </div>
        <div class="rg-scene-card-title">${String(idx + 1).padStart(2, '0')} · ${cleanTitle}</div>
      </button>`;
    }).join('')}</div>`;
  }

  let showAllSceneLayers = false;

  function getActiveLayerIdsForTime(rt, layerIds, timeSec) {
    if (showAllSceneLayers || !rt || !Array.isArray(rt.stageObjects) || !rt.stageObjects.length) {
      return layerIds;
    }
    const t = Number(timeSec || 0);
    const activeScene = Array.isArray(rt.scenes)
      ? rt.scenes.find((s) => t >= (s.start || 0) && t < (s.end || s.start + 9999))
      : null;
    const matched = [];
    rt.stageObjects.forEach((o) => {
      const inTime = (o.minTime == null || t >= o.minTime) && (o.maxTime == null || t <= o.maxTime);
      const inScene = !o.sceneId || !activeScene || o.sceneId === activeScene.id;
      if (inTime && inScene && layerIds.includes(o.layerId) && !matched.includes(o.layerId)) {
        matched.push(o.layerId);
      }
    });
    return matched.length ? matched : layerIds;
  }

  function autoCutoutImageUrl(src, cb) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) return cb(src);
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0);
      try {
        const imData = ctx.getImageData(0, 0, w, h);
        const d = imData.data;
        // Sample 4 corners to estimate background color
        const corners = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h * w) - 1) * 4];
        let br = 0, bg = 0, bb = 0;
        corners.forEach((idx) => { br += d[idx]; bg += d[idx + 1]; bb += d[idx + 2]; });
        br /= 4; bg /= 4; bb /= 4;
        const tol = 46;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb);
          if (dist < tol) {
            d[i + 3] = 0;
          } else if (dist < tol + 22) {
            d[i + 3] = Math.round(((dist - tol) / 22) * d[i + 3]);
          }
        }
        ctx.putImageData(imData, 0, 0);
        cb(cv.toDataURL('image/png'));
      } catch (_) {
        cb(src);
      }
    };
    img.onerror = () => cb(src);
    img.src = src;
  }

  window.openInlineRadialLayerEditor = openInlineRadialLayerEditor;
  function openInlineRadialLayerEditor(src, label, layerObj, onApply, onExtractLayer) {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (!stage) return;
    if (window.topCustomizerState) window.topCustomizerState.isPlaying = false;

    const prev = document.getElementById('rg-inline-layer-editor');
    if (prev) prev.remove();

    document.body.classList.add('rg-cutout-editor-active');
    if (window.RegaarderContextualToolbar && typeof window.RegaarderContextualToolbar.hide === 'function') {
      window.RegaarderContextualToolbar.hide();
    }

    const wrap = document.createElement('div');
    wrap.id = 'rg-inline-layer-editor';
    wrap.style.cssText = 'position:absolute;inset:0;z-index:200;background:#090b12;display:flex;align-items:center;justify-content:center;';
    wrap.innerHTML = `
      <canvas data-rle-canvas style="max-width:100%;max-height:100%;cursor:crosshair;display:block;transform-origin:center center;transition:transform 0.15s ease;"></canvas>
      <div style="position:absolute;top:12px;right:12px;display:flex;align-items:center;gap:4px;padding:3px 6px;border-radius:8px;background:rgba(17,19,30,0.88);border:1px solid rgba(255,255,255,0.12);z-index:90;">
        <button type="button" data-rle-zoom="-0.25" class="rg-layer-hdr-btn" title="Zoom Out" style="padding:2px 7px;">-</button>
        <span data-rle-zoom-lbl style="font-size:10.5px;font-weight:600;color:#cbd5e1;min-width:38px;text-align:center;font-variant-numeric:tabular-nums;">100%</span>
        <button type="button" data-rle-zoom="0.25" class="rg-layer-hdr-btn" title="Zoom In" style="padding:2px 7px;">+</button>
      </div>
      <div id="rg-radial-hub" class="rg-radial-hub is-open">
        <button type="button" class="rg-radial-core" data-rle-toggle title="Layer Tools"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></button>
        <button type="button" class="rg-radial-node is-active" data-rle-tool="brush" style="left:73px;top:11px;" title="Brush"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg></button>
        <button type="button" class="rg-radial-node" data-rle-tool="pen" style="left:127px;top:42px;" title="Pen"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg></button>
        <button type="button" class="rg-radial-node" data-rle-tool="pencil" style="left:127px;top:104px;" title="Pencil"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg></button>
        <button type="button" class="rg-radial-node" data-rle-tool="erase" style="left:73px;top:135px;" title="Erase"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/></svg></button>
        <button type="button" class="rg-radial-node" data-rle-tool="lasso" style="left:19px;top:104px;" title="Lasso Cutout"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 22a5 5 0 0 1-2-4"/><path d="M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1"/></svg></button>
        <button type="button" class="rg-radial-node" data-rle-eye style="left:19px;top:42px;" title="Toggle Visibility"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button>
      </div>
      <div style="position:absolute;bottom:12px;right:12px;display:flex;gap:8px;z-index:90;">
        <button type="button" data-rle-lasso-mode class="rg-layer-hdr-btn" title="Toggle Keep Inside / Cut Inside">Lasso: Keep</button>
        <button type="button" data-rle-undo class="rg-layer-hdr-btn">Undo</button>
        <button type="button" data-rle-cancel class="rg-layer-hdr-btn">Cancel</button>
        <button type="button" data-rle-done class="rg-layer-hdr-btn is-primary">Done</button>
      </div>
    `;
    stage.appendChild(wrap);

    const hub = wrap.querySelector('#rg-radial-hub');
    hub.querySelector('[data-rle-toggle]').addEventListener('click', () => {
      hub.classList.toggle('is-open');
    });

    const cv = wrap.querySelector('[data-rle-canvas]');
    const ctx = cv.getContext('2d');
    const history = [];
    const pushHist = () => {
      if (cv.width && cv.height) history.push(ctx.getImageData(0, 0, cv.width, cv.height));
      if (history.length > 15) history.shift();
    };
    let tool = 'brush';
    let lassoCutInside = false;
    let drawing = false;
    let pts = [];
    wrap.querySelector('[data-rle-lasso-mode]')?.addEventListener('click', (e) => {
      lassoCutInside = !lassoCutInside;
      e.currentTarget.textContent = lassoCutInside ? 'Lasso: Cut' : 'Lasso: Keep';
    });

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cv.width = img.naturalWidth || img.width || 640;
      cv.height = img.naturalHeight || img.height || 360;
      ctx.drawImage(img, 0, 0);
      pushHist();
    };
    img.src = src;

    hub.querySelectorAll('[data-rle-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        tool = b.getAttribute('data-rle-tool');
        hub.querySelectorAll('[data-rle-tool]').forEach((x) => x.classList.toggle('is-active', x === b));
      });
    });

    hub.querySelector('[data-rle-eye]')?.addEventListener('click', () => {
      if (layerObj) layerObj.visible = layerObj.visible === false;
      cv.style.opacity = layerObj && layerObj.visible === false ? '0.2' : '1';
    });

    const getPos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    };

    const strokeAt = (p, prevP) => {
      ctx.save();
      if (tool === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 22;
      } else {
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = tool === 'pencil' ? 2 : tool === 'pen' ? 5 : 14;
      }
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prevP.x, prevP.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    };

    let lastP = null;
    cv.addEventListener('pointerdown', (e) => {
      drawing = true;
      lastP = getPos(e);
      if (tool === 'lasso') pts = [lastP];
      else { pushHist(); strokeAt(lastP, lastP); }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      if (tool === 'lasso') pts.push(p);
      else { strokeAt(p, lastP); lastP = p; }
    });
    window.addEventListener('pointerup', () => {
      if (!drawing) return;
      drawing = false;
      if (tool === 'lasso' && pts.length > 2) {
        pushHist();
        const snap = ctx.getImageData(0, 0, cv.width, cv.height);
        const tmp = document.createElement('canvas');
        tmp.width = cv.width; tmp.height = cv.height;
        tmp.getContext('2d').putImageData(snap, 0, 0);
        ctx.save();
        if (lassoCutInside) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(tmp, 0, 0);
        }
        ctx.restore();
        if (typeof onExtractLayer === 'function' && !lassoCutInside) {
          const ext = document.createElement('canvas');
          ext.width = cv.width; ext.height = cv.height;
          const ectx = ext.getContext('2d');
          ectx.beginPath();
          ectx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((pt) => ectx.lineTo(pt.x, pt.y));
          ectx.closePath();
          ectx.clip();
          ectx.drawImage(tmp, 0, 0);
          onExtractLayer(ext.toDataURL('image/png'));
        }
        pts = [];
      }
    });

    let zoom = 1;
    const zoomLbl = wrap.querySelector('[data-rle-zoom-lbl]');
    wrap.querySelectorAll('[data-rle-zoom]').forEach((zb) => {
      zb.addEventListener('click', () => {
        zoom = Math.min(4, Math.max(0.25, zoom + parseFloat(zb.getAttribute('data-rle-zoom'))));
        cv.style.transform = `scale(${zoom})`;
        if (zoomLbl) zoomLbl.textContent = `${Math.round(zoom * 100)}%`;
      });
    });

    wrap.querySelector('[data-rle-undo]').addEventListener('click', () => {
      if (history.length > 1) {
        history.pop();
        ctx.putImageData(history[history.length - 1], 0, 0);
      }
    });
    const closeEditor = () => {
      document.body.classList.remove('rg-cutout-editor-active');
      wrap.remove();
    };
    wrap.querySelector('[data-rle-cancel]').addEventListener('click', closeEditor);
    wrap.querySelector('[data-rle-done]').addEventListener('click', () => {
      onApply(cv.toDataURL('image/png'));
      closeEditor();
    });
  }

  function openLayerCutoutStudio(src, label, onApply) {
    let modal = document.getElementById('rg-layer-cutout-studio');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'rg-layer-cutout-studio';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(6,7,12,0.82);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:20px;';
    modal.innerHTML = `
      <div style="width:min(760px,96vw);background:#121420;border:1px solid rgba(255,255,255,0.12);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.75);display:flex;flex-direction:column;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <span style="font-size:13px;font-weight:700;color:#f8fafc;">Layer Cutout Studio · ${label || 'Layer'}</span>
          <button type="button" data-lcs-close style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;">&times;</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 16px;background:#0d0f18;border-bottom:1px solid rgba(255,255,255,0.07);">
          <button type="button" data-lcs-tool="lasso" class="rg-layer-hdr-btn is-primary">Lasso Cutout</button>
          <button type="button" data-lcs-tool="erase" class="rg-layer-hdr-btn">Eraser</button>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#94a3b8;margin-left:4px;">Size <input type="range" data-lcs-size min="6" max="64" value="24" style="width:70px;"></label>
          <button type="button" data-lcs-auto class="rg-layer-hdr-btn" style="margin-left:auto;border-color:rgba(56,189,248,0.5);color:#bae6fd;">Auto Cutout</button>
          <button type="button" data-lcs-undo class="rg-layer-hdr-btn">Undo</button>
        </div>
        <div style="position:relative;height:380px;display:flex;align-items:center;justify-content:center;background-image:linear-gradient(45deg,#1a1d2b 25%,transparent 25%),linear-gradient(-45deg,#1a1d2b 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#1a1d2b 75%),linear-gradient(-45deg,transparent 75%,#1a1d2b 75%);background-size:20px 20px;background-position:0 0,0 10px,10px -10px,-10px 0;background-color:#11131d;overflow:hidden;">
          <canvas data-lcs-canvas style="max-width:100%;max-height:100%;cursor:crosshair;display:block;"></canvas>
        </div>
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:12px 16px;border-top:1px solid rgba(255,255,255,0.08);">
          <button type="button" data-lcs-close class="rg-layer-hdr-btn">Cancel</button>
          <button type="button" data-lcs-apply style="padding:6px 14px;border-radius:8px;border:none;background:linear-gradient(135deg,#8b5cf6,#a855f7);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Apply to Layer</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const cv = modal.querySelector('[data-lcs-canvas]');
    const ctx = cv.getContext('2d');
    const history = [];
    let tool = 'lasso';
    let drawing = false;
    let pts = [];

    const pushHist = () => {
      if (cv.width && cv.height) history.push(ctx.getImageData(0, 0, cv.width, cv.height));
      if (history.length > 15) history.shift();
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cv.width = img.naturalWidth || img.width || 640;
      cv.height = img.naturalHeight || img.height || 360;
      ctx.drawImage(img, 0, 0);
      pushHist();
    };
    img.src = src;

    modal.querySelectorAll('[data-lcs-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        tool = b.getAttribute('data-lcs-tool');
        modal.querySelectorAll('[data-lcs-tool]').forEach((x) => x.classList.toggle('is-primary', x === b));
      });
    });

    const getPos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    };

    cv.addEventListener('pointerdown', (e) => {
      drawing = true;
      const p = getPos(e);
      if (tool === 'lasso') {
        pts = [p];
      } else {
        pushHist();
        const sz = Number(modal.querySelector('[data-lcs-size]')?.value || 24);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      if (tool === 'lasso') {
        pts.push(p);
      } else {
        const sz = Number(modal.querySelector('[data-lcs-size]')?.value || 24);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    window.addEventListener('pointerup', () => {
      if (!drawing) return;
      drawing = false;
      if (tool === 'lasso' && pts.length > 2) {
        pushHist();
        const snap = ctx.getImageData(0, 0, cv.width, cv.height);
        const tmp = document.createElement('canvas');
        tmp.width = cv.width; tmp.height = cv.height;
        tmp.getContext('2d').putImageData(snap, 0, 0);
        ctx.save();
        if (lassoCutInside) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(tmp, 0, 0);
        }
        ctx.restore();
        pts = [];
      }
    });

    modal.querySelector('[data-lcs-undo]')?.addEventListener('click', () => {
      if (history.length > 1) {
        history.pop();
        ctx.putImageData(history[history.length - 1], 0, 0);
      }
    });

    modal.querySelector('[data-lcs-auto]')?.addEventListener('click', () => {
      autoCutoutImageUrl(cv.toDataURL('image/png'), (out) => {
        const im2 = new Image();
        im2.onload = () => { pushHist(); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im2, 0, 0); };
        im2.src = out;
      });
    });

    modal.querySelectorAll('[data-lcs-close]').forEach((b) => b.addEventListener('click', () => modal.remove()));
    modal.querySelector('[data-lcs-apply]')?.addEventListener('click', () => {
      onApply(cv.toDataURL('image/png'));
      modal.remove();
    });
  }

  function buildVisualLayerCardsHtml(rt, cfg, layerIds, curLayerId) {
    return `<div class="rg-layer-visual-grid">${(layerIds || []).map((id) => {
      const layer = (cfg.layers && cfg.layers[id]) || {};
      const mediaEl = rt.media && rt.media[id];
      let src = layer.customImageSrc || '';
      if (!src && mediaEl) {
        if (typeof mediaEl.src === 'string' && mediaEl.src) src = mediaEl.src;
        else if (mediaEl.img && mediaEl.img.src) src = mediaEl.img.src;
        else if (typeof mediaEl.toDataURL === 'function' && mediaEl.width > 0) {
          try { src = mediaEl.toDataURL('image/png'); } catch (_) {}
        }
      }
      const label = String(id).replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()).trim();
      const isActive = id === curLayerId;
      return `<div class="rg-layer-card${isActive ? ' is-active' : ''}" data-ch-select-layer="${id}">
        <div class="rg-layer-card-thumb">
          ${src ? `<img src="${src}" alt="${label}" loading="lazy">` : `<span class="rg-layer-card-empty">${label}</span>`}
          <button type="button" class="rg-layer-cutout-btn" data-ch-cutout-layer="${id}" title="Remove background">Cutout</button>
          <button type="button" class="rg-layer-replace-btn" data-ch-replace-layer="${id}" title="Replace ${label}">Replace</button>
        </div>
        <div class="rg-layer-card-name">${label}</div>
      </div>`;
    }).join('')}</div>`;
  }

  window.tplBuildRegaarderChapterRegaarderPanes = function (templateId) {
    const rt = chapterRuntime[templateId];
    if (!rt) return null;
    const cfg = ensureFallbackConfig(templateId);
    if(templateId === 'regaarder-full-documentary') {
      return {
        content: `<div class="rg-inspector-section"><div class="rg-section-header"><span class="rg-section-title">Jump to scene</span></div><div class="rg-section-body">
          ${buildVisualSceneCardsHtml(rt.scenes, '/assets/regaarder-motion/portrait.png', rt, cfg, templateId)}
        </div></div>
        <div class="rg-inspector-section" data-rm-always-open="true">
          <div class="rg-section-header"><span class="rg-section-title">Current scene settings</span></div>
          <div class="rg-section-body">
            <button type="button" class="rm-editor-action" data-ch-all-controls>Load scene settings</button>
            <div data-ch-all-settings></div>
          </div>
        </div>`,
        motion:'',look:'',effects:'',advanced:''
      };
    }
    const layerIds = Object.keys(cfg.layers || {});
    const curLayerId = rt.selectedLayer && cfg.layers[rt.selectedLayer] ? rt.selectedLayer : (layerIds[0] || 'guest0');
    const curLayer = (cfg.layers && cfg.layers[curLayerId]) || { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1, visible: true };

    // Copy fields depending on chapter
    let copyInputsHtml = '';
    if (templateId === 'regaarder-pele-pact-chapter') {
      copyInputsHtml = `
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Chapter Title</label><input type="text" class="rg-text-input" data-ch-prop="chapterTitle" value="${cfg.chapterTitle || 'THE PELÉ PACT'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Chapter Label</label><input type="text" class="rg-text-input" data-ch-prop="chapterLabel" value="${cfg.chapterLabel || 'CHAPTER 6'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Lead Headline</label><input type="text" class="rg-text-input" data-ch-prop="paperTitle" value="${cfg.paperTitle || 'MAKE WAY FOR PELÉ'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Second Headline</label><input type="text" class="rg-text-input" data-ch-prop="secondTitle" value="${cfg.secondTitle || 'THE PRICE OF RIVALRY'}"></div>
      `;
    } else if (templateId === 'regaarder-minute16-chapter') {
      copyInputsHtml = `
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Blue Ship Brand</label><input type="text" class="rg-text-input" data-ch-brand="blue" value="${(cfg.brandText && cfg.brandText.blue) || 'adidas'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Orange Ship Brand</label><input type="text" class="rg-text-input" data-ch-brand="orange" value="${(cfg.brandText && cfg.brandText.orange) || 'PUMA'}"></div>
      `;
    } else if (templateId === 'regaarder-minute17-chapter') {
      copyInputsHtml = `
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Bridge Headline</label><input type="text" class="rg-text-input" data-ch-prop="bridgeTitle" value="${cfg.bridgeTitle || 'REGAARDER'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Bridge Subtitle</label><input type="text" class="rg-text-input" data-ch-prop="bridgeSubtitle" value="${cfg.bridgeSubtitle || 'MOTION ATELIER'}"></div>
      `;
    } else if (templateId === 'regaarder-final-chapter') {
      const cp = cfg.copy || {};
      copyInputsHtml = `
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Chapter Label</label><input type="text" class="rg-text-input" data-ch-copy="label" value="${cp.label || 'CHAPTER 7'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Chapter Title</label><input type="text" class="rg-text-input" data-ch-copy="title" value="${cp.title || 'THE FINAL CHAPTER'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Distress Line</label><input type="text" class="rg-text-input" data-ch-copy="distress" value="${cp.distress || 'BUT REVIVING THEM WOULDN’T BE'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Adidas HQ Pin</label><input type="text" class="rg-text-input" data-ch-copy="adidasHQ" value="${cp.adidasHQ || 'ADIDAS HEADQUARTERS'}"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">PUMA HQ Pin</label><input type="text" class="rg-text-input" data-ch-copy="pumaHQ" value="${cp.pumaHQ || 'PUMA HEADQUARTERS'}"></div>
      `;
    } else if (templateId === 'regaarder-full-documentary') {
      copyInputsHtml = `
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Documentary Title</label><input type="text" class="rg-text-input" data-ch-copy="title" value="REGAARDER MASTER SEQUENCE"></div>
        <div class="rg-ctrl-row"><label class="rg-ctrl-label">Documentary Subtitle</label><input type="text" class="rg-text-input" data-ch-copy="subtitle" value="0:00–26:54 FULL DOCUMENTARY"></div>
      `;
    }

    const contentHtml = `
      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Jump to Scene Beat</span></div>
        <div class="rg-section-body">
          ${buildVisualSceneCardsHtml(rt.scenes, '/assets/regaarder-motion/portrait.png', rt, cfg, templateId)}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Titles & Editorial Copy</span></div>
        <div class="rg-section-body">
          ${copyInputsHtml}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Scene Layers (${getActiveLayerIdsForTime(rt, layerIds, window.topCustomizerState?.currentTime || 0).length})</span></div>
        <div class="rg-section-body">
          <div class="rg-layer-actions-row">
            <button type="button" class="rg-layer-hdr-btn" data-ch-toggle-all-layers>${showAllSceneLayers ? 'Current Frame' : `Show All (${layerIds.length})`}</button>
            <button type="button" class="rg-layer-hdr-btn is-primary" data-ch-add-layer>+ Add Layer</button>
          </div>
          ${buildVisualLayerCardsHtml(rt, cfg, getActiveLayerIdsForTime(rt, layerIds, window.topCustomizerState?.currentTime || 0), curLayerId)}
        </div>
      </div>
    `;

    const motionHtml = `
      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Camera & Sequence Pace</span></div>
        <div class="rg-section-body">
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Playback Pace</label><span class="rg-ctrl-val">${Number(cfg.speed ?? 1).toFixed(2)}×</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="0.2" max="2.5" step="0.05" value="${cfg.speed ?? 1}" data-ch-num="speed">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Parallax & Depth Motion</label><span class="rg-ctrl-val">${Number(cfg.parallax ?? cfg.travel ?? 1).toFixed(2)}</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="0" max="2" step="0.05" value="${cfg.parallax ?? cfg.travel ?? 1}" data-ch-num="${'parallax' in cfg ? 'parallax' : 'travel'}">
          </div>
          <div class="rg-ctrl-row">
            <label class="rg-ctrl-label" style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <span>Reverse Sequence Playback</span>
              <span class="rs-switch"><input type="checkbox" data-ch-bool="reverse" ${cfg.reverse ? 'checked' : ''}><span class="rs-switch-track"></span></span>
            </label>
          </div>
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Selected Layer Placement (${curLayerId})</span></div>
        <div class="rg-section-body">
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Offset X (px)</label><span class="rg-ctrl-val">${curLayer.x || 0}</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="-600" max="600" step="2" value="${curLayer.x || 0}" data-ch-layer-num="x">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Offset Y (px)</label><span class="rg-ctrl-val">${curLayer.y || 0}</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="-450" max="450" step="2" value="${curLayer.y || 0}" data-ch-layer-num="y">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Z Translation (2.5D)</label><span class="rg-ctrl-val">${Math.round(curLayer.zDepth || 0)}</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="-500" max="300" step="5" value="${curLayer.zDepth || 0}" data-ch-layer-num="zDepth">
          </div>
          <div class="rg-ctrl-row">
            <label class="rg-ctrl-label" style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <span>Auto-Fill Scale on Z-Depth</span>
              <span class="rs-switch"><input type="checkbox" data-ch-layer-bool="autoScale" ${curLayer.autoScale !== false ? 'checked' : ''}><span class="rs-switch-track"></span></span>
            </label>
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Scale Multiplier</label><span class="rg-ctrl-val">${Number(curLayer.scale ?? 1).toFixed(2)}×</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="0.15" max="3" step="0.02" value="${curLayer.scale ?? 1}" data-ch-layer-num="scale">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Rotation (°)</label><span class="rg-ctrl-val">${curLayer.rotation || 0}°</span></div>
            <input type="range" class="rs-pill-slider rg-range" min="-180" max="180" step="1" value="${curLayer.rotation || 0}" data-ch-layer-num="rotation">
          </div>
        </div>
      </div>
    `;

    const lookHtml = `
      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Lighting & Archival Grade</span></div>
        <div class="rg-section-body">
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Scene Exposure</label><span class="rg-ctrl-val">${Number(cfg.exposure ?? cfg.ambientStrength ?? 1).toFixed(2)}</span></div>
            <input type="range" class="rg-range" min="0.2" max="1.4" step="0.02" value="${cfg.exposure ?? cfg.ambientStrength ?? 1}" data-ch-num="${'exposure' in cfg ? 'exposure' : 'ambientStrength'}">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Accent Rim Glow</label><span class="rg-ctrl-val">${Number(cfg.glow ?? 1).toFixed(1)}</span></div>
            <input type="range" class="rg-range" min="0" max="25" step="0.2" value="${cfg.glow ?? 1}" data-ch-num="glow">
          </div>
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Layer Opacity & Depth (${curLayerId})</span></div>
        <div class="rg-section-body">
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Layer Opacity</label><span class="rg-ctrl-val">${Math.round((curLayer.opacity ?? 1) * 100)}%</span></div>
            <input type="range" class="rg-range" min="0" max="1" step="0.02" value="${curLayer.opacity ?? 1}" data-ch-layer-num="opacity">
          </div>
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Depth Plane</label><span class="rg-ctrl-val">${Number(curLayer.depth ?? 1).toFixed(2)}</span></div>
            <input type="range" class="rg-range" min="0.1" max="3" step="0.05" value="${curLayer.depth ?? 1}" data-ch-layer-num="depth">
          </div>
          <div class="rg-ctrl-row">
            <label class="rg-ctrl-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" data-ch-layer-bool="visible" ${curLayer.visible !== false ? 'checked' : ''}>
              <span>Layer Visible on Stage</span>
            </label>
          </div>
        </div>
      </div>
    `;

    const effectsHtml = `
      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Atmosphere, Flame & Paper Wear</span></div>
        <div class="rg-section-body">
          ${'flameStrength' in cfg ? `
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Flame Atlas Intensity</label><span class="rg-ctrl-val">${Number(cfg.flameStrength).toFixed(2)}</span></div>
              <input type="range" class="rg-range" min="0" max="1.5" step="0.05" value="${cfg.flameStrength}" data-ch-num="flameStrength">
            </div>
          ` : ''}
          ${'rain' in cfg ? `
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Rain & Storm Density</label><span class="rg-ctrl-val">${Number(cfg.rain).toFixed(2)}</span></div>
              <input type="range" class="rg-range" min="0" max="2.5" step="0.05" value="${cfg.rain}" data-ch-num="rain">
            </div>
          ` : ''}
          ${'snow' in cfg ? `
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Atmospheric Particles / Snow</label><span class="rg-ctrl-val">${Number(cfg.snow).toFixed(2)}</span></div>
              <input type="range" class="rg-range" min="0" max="1" step="0.02" value="${cfg.snow}" data-ch-num="snow">
            </div>
          ` : ''}
          ${'particles' in cfg ? `
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Vortex & Ember Particles</label><span class="rg-ctrl-val">${Number(cfg.particles).toFixed(2)}</span></div>
              <input type="range" class="rg-range" min="0" max="2" step="0.05" value="${cfg.particles}" data-ch-num="particles">
            </div>
          ` : ''}
          <div class="rg-ctrl-row">
            <div class="rg-ctrl-top"><label class="rg-ctrl-label">Selected Layer Soft Blur</label><span class="rg-ctrl-val">${Number(curLayer.blur || 0).toFixed(1)}px</span></div>
            <input type="range" class="rg-range" min="0" max="20" step="0.2" value="${curLayer.blur || 0}" data-ch-layer-num="blur">
          </div>
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Preset & Frame Actions</span></div>
        <div class="rg-section-body">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="rg-btn-secondary" data-ch-action="reset-layer" style="flex:1;padding:6px 10px;font-size:11px;">Reset Layer</button>
            <button type="button" class="rg-btn-secondary" data-ch-action="reset-all" style="flex:1;padding:6px 10px;font-size:11px;">Reset Chapter</button>
          </div>
        </div>
      </div>
    `;

    const advancedHtml = `<div class="rg-inspector-section"><div class="rg-section-header"><span class="rg-section-title">All scene settings</span></div><div class="rg-section-body"><button type="button" class="rg-btn-secondary" data-ch-all-controls>Load all editable settings</button><div data-ch-all-settings></div></div></div>

      <div class="rg-inspector-section">
        <div class="rg-section-header"><span class="rg-section-title">Diagnostics & Timing Calibration</span></div>
        <div class="rg-section-body">
          <div class="rg-ctrl-row">
            <label class="rg-ctrl-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" data-ch-bool="showBounds" ${cfg.showBounds ? 'checked' : ''}>
              <span>Show Cutout Bounding Boxes</span>
            </label>
          </div>
        </div>
      </div>
    `;

    return {
      content: contentHtml,
      motion: motionHtml,
      look: lookHtml,
      effects: effectsHtml,
      advanced: advancedHtml
    };
  };

  window.wireRegaarderChapterInspectorEvents = function (modalEl, templateId) {
    if (!modalEl) return;
    const rt = chapterRuntime[templateId];
    if (!rt) return;
    const cfg = ensureFallbackConfig(templateId);

    const refreshStage = () => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        const t = (window.topCustomizerState && window.topCustomizerState.currentTime) || 0;
        window.stepRegaarderChapterAnimation(stage, templateId, t);
      }
    };

    modalEl.querySelector('[data-ch-all-controls]')?.addEventListener('click',()=>{
      const host=modalEl.querySelector('[data-ch-all-settings]');host.replaceChildren();
      const current=window.topCustomizerState?.currentTime||0,child=chapterForTime(templateId,current),runtime=chapterRuntime[child];
      if(templateId==='regaarder-full-documentary'&&current<960){
        const bridge=document.querySelector('#tpl-modal-preview-stage [data-documentary-source]')?.contentWindow.RegaarderDocumentaryBridge;
        const controls=bridge?.controls()||[];if(!controls.length){host.textContent='Original controls are still loading. Try again when the scene appears.';return;}
        for(const control of controls){if(control.type==='file'||control.type==='hidden'||control.type==='submit')continue;const label=document.createElement('label');label.textContent=control.label.slice(0,100);label.className='rm-property';const input=document.createElement(control.type==='button'?'button':control.type==='select'?'select':'input');input.className='rg-input';if(control.type==='select')for(const option of control.options){const o=document.createElement('option');o.textContent=option.label;o.value=option.value;input.appendChild(o);}else input.type=control.type==='button'?'button':control.type;
          if(control.type==='button'){input.textContent=control.label;input.addEventListener('click',()=>bridge.control(control.index));}else{if(control.type==='checkbox')input.checked=control.value;else input.value=control.value;for(const key of ['min','max','step'])if(control[key])input[key]=control[key];input.addEventListener('change',()=>bridge.control(control.index,input.type==='checkbox'?input.checked:input.value));}label.appendChild(input);host.appendChild(label);}
      }else if(runtime){const walk=(object,parent,labelPrefix='')=>{for(const [key,value] of Object.entries(object)){if(value&&typeof value==='object'){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=key.replace(/([a-z])([A-Z])/g,'$1 $2');details.appendChild(summary);parent.appendChild(details);walk(value,details,labelPrefix+key+'.');continue;}if(!['number','string','boolean'].includes(typeof value)||['schema','version'].includes(key))continue;const label=document.createElement('label');label.textContent=key.replace(/([a-z])([A-Z])/g,'$1 $2');label.className='rm-property';const input=document.createElement('input');input.className='rg-input';input.type=typeof value==='boolean'?'checkbox':typeof value==='number'?'number':'text';if(input.type==='checkbox')input.checked=value;else input.value=value;if(input.type==='number')input.step='any';input.addEventListener('change',()=>{const next=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value;if(typeof next==='number'&&!Number.isFinite(next))return;object[key]=next;refreshStage();});label.appendChild(input);parent.appendChild(label);}};walk(runtime.config,host);}else host.textContent='This interval uses its original sequence controls.';
    });
    modalEl.querySelectorAll('[data-ch-prop]').forEach((inp) => {
      inp.addEventListener('input', () => {
        cfg[inp.getAttribute('data-ch-prop')] = inp.value;
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-brand]').forEach((inp) => {
      inp.addEventListener('input', () => {
        cfg.brandText = cfg.brandText || {};
        cfg.brandText[inp.getAttribute('data-ch-brand')] = inp.value;
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-copy]').forEach((inp) => {
      inp.addEventListener('input', () => {
        cfg.copy = cfg.copy || {};
        cfg.copy[inp.getAttribute('data-ch-copy')] = inp.value;
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-num]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.getAttribute('data-ch-num');
        cfg[k] = parseFloat(inp.value);
        const valSpan = inp.parentElement?.querySelector('.rg-ctrl-val');
        if (valSpan) valSpan.textContent = Number(cfg[k]).toFixed(2);
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-bool]').forEach((inp) => {
      inp.addEventListener('change', () => {
        cfg[inp.getAttribute('data-ch-bool')] = inp.checked;
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-layer-num]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.getAttribute('data-ch-layer-num');
        const layer = cfg.layers && cfg.layers[rt.selectedLayer];
        if (!layer) return;
        const val = parseFloat(inp.value);
        layer[k] = val;
        if (k === 'zDepth') {
          if (typeof layer._baseScale !== 'number') layer._baseScale = Number(layer.scale ?? 1);
          layer.depth = Number(Math.max(0.2, Math.min(2.5, 1 + (val / 400))).toFixed(2));
          if (layer.autoScale !== false) {
            layer.scale = Number(Math.max(0.2, Math.min(3, layer._baseScale * ((1000 - val) / 1000))).toFixed(2));
            const scaleInp = modalEl.querySelector('[data-ch-layer-num="scale"]');
            if (scaleInp) {
              scaleInp.value = layer.scale;
              const sVal = scaleInp.parentElement?.querySelector('.rg-ctrl-val');
              if (sVal) sVal.textContent = `${layer.scale.toFixed(2)}×`;
            }
          }
        } else if (k === 'scale') {
          layer._baseScale = val;
        }
        const valSpan = inp.parentElement?.querySelector('.rg-ctrl-val');
        if (valSpan) valSpan.textContent = k === 'opacity' ? `${Math.round(layer[k] * 100)}%` : String(layer[k]);
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-layer-bool]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const k = inp.getAttribute('data-ch-layer-bool');
        const layer = cfg.layers && cfg.layers[rt.selectedLayer];
        if (!layer) return;
        layer[k] = inp.checked;
        refreshStage();
      });
    });

    modalEl.querySelectorAll('[data-ch-jump-sec]').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        const sec = parseFloat(cardBtn.getAttribute('data-ch-jump-sec')) || 0;
        modalEl.querySelectorAll('[data-ch-jump-sec]').forEach((b) => b.classList.remove('is-active'));
        cardBtn.classList.add('is-active');
        if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(sec + 0.1);
        else if (window.topCustomizerState) {
          window.topCustomizerState.currentTime = sec + 0.1;
          window.topCustomizerState.pausedElapsedMs = (sec + 0.1) * 1000;
          window.topCustomizerState.startTime = performance.now() - (sec + 0.1) * 1000;
        }
        refreshStage();
      });
    });

    const jumpSel = modalEl.querySelector('[data-ch-action="jump-scene"]');
    if (jumpSel) {
      jumpSel.addEventListener('change', () => {
        const sec = parseFloat(jumpSel.value) || 0;
        if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(sec + 0.1);
        else if (window.topCustomizerState) {
          window.topCustomizerState.currentTime = sec + 0.1;
          window.topCustomizerState.pausedElapsedMs = (sec + 0.1) * 1000;
          window.topCustomizerState.startTime = performance.now() - (sec + 0.1) * 1000;
        }
        refreshStage();
      });
    }

    modalEl.querySelectorAll('[data-ch-select-layer]').forEach((cardEl) => {
      cardEl.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-ch-replace-layer]')) return;
        rt.selectedLayer = cardEl.getAttribute('data-ch-select-layer');
        if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
      });
    });
    modalEl.querySelectorAll('[data-ch-replace-layer]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const lid = btn.getAttribute('data-ch-replace-layer');
        rt.selectedLayer = lid;
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          if (cfg.layers && cfg.layers[lid]) cfg.layers[lid].customImageSrc = url;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        };
        inp.click();
      });
    });
    modalEl.querySelectorAll('[data-ch-select-layer]').forEach((cardEl) => {
      cardEl.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-ch-replace-layer]')) return;
        rt.selectedLayer = cardEl.getAttribute('data-ch-select-layer');
        if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
      });
    });
    modalEl.querySelectorAll('[data-ch-replace-layer]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const lid = btn.getAttribute('data-ch-replace-layer');
        rt.selectedLayer = lid;
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          if (cfg.layers && cfg.layers[lid]) cfg.layers[lid].customImageSrc = url;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        };
        inp.click();
      });
    });
    modalEl.querySelectorAll('[data-ch-select-layer]').forEach((cardEl) => {
      cardEl.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-ch-replace-layer]')) return;
        rt.selectedLayer = cardEl.getAttribute('data-ch-select-layer');
        if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
      });
    });
    modalEl.querySelectorAll('[data-ch-replace-layer]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const lid = btn.getAttribute('data-ch-replace-layer');
        rt.selectedLayer = lid;
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          if (cfg.layers && cfg.layers[lid]) cfg.layers[lid].customImageSrc = url;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        };
        inp.click();
      });
    });
    modalEl.querySelector('[data-ch-toggle-all-layers]')?.addEventListener('click', () => {
      showAllSceneLayers = !showAllSceneLayers;
      if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
    });
    modalEl.querySelector('[data-ch-add-layer]')?.addEventListener('click', () => {
      const existingPop = document.getElementById('rg-add-layer-popover');
      if (existingPop) { existingPop.remove(); return; }
      const addBtn = modalEl.querySelector('[data-ch-add-layer]');
      const pop = document.createElement('div');
      pop.id = 'rg-add-layer-popover';
      pop.style.cssText = 'position:fixed;z-index:99999;padding:8px;border-radius:10px;background:rgba(17,19,30,0.96);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.14);box-shadow:0 12px 30px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:6px;min-width:190px;';
      const r = addBtn.getBoundingClientRect();
      pop.style.top = (r.bottom + 6) + 'px';
      pop.style.left = Math.min(r.left, window.innerWidth - 210) + 'px';
      pop.innerHTML = '<button type="button" data-rg-place="fg" class="rg-layer-hdr-btn is-primary" style="text-align:left;padding:6px 10px;">Foreground (with Cutout)</button><button type="button" data-rg-place="bg" class="rg-layer-hdr-btn" style="text-align:left;padding:6px 10px;">Background</button>';
      document.body.appendChild(pop);
      pop.querySelectorAll('[data-rg-place]').forEach((pb) => {
        pb.addEventListener('click', () => {
          const isFg = pb.getAttribute('data-rg-place') === 'fg';
          pop.remove();
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
      inp.onchange = () => {
        const f = inp.files?.[0];
        if (!f) return;
        const rawUrl = URL.createObjectURL(f);
        const finalizeAdd = (finalUrl) => {
          const newId = 'custom_' + Date.now();
          if (!cfg.layers) cfg.layers = {};
          cfg.layers[newId] = { x: 0, y: 0, scale: isFg ? 0.75 : 1, rotation: 0, opacity: 1, blur: 0, depth: isFg ? 1.2 : 0.4, visible: true, customImageSrc: finalUrl };
          if (Array.isArray(rt.stageObjects)) {
            const obj = { id: 'obj_' + newId, layerId: newId, name: f.name.replace(/\.[^.]+$/, ''), variant: 'media', x: 50, y: 50, w: isFg ? 34 : 100, h: isFg ? 44 : 100 };
            if (isFg) rt.stageObjects.push(obj); else rt.stageObjects.unshift(obj);
          }
          rt.selectedLayer = newId;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        };
        if (isFg) openLayerCutoutStudio(rawUrl, f.name, finalizeAdd); else finalizeAdd(rawUrl);
      };
      inp.click();
        });
      });
    });
    modalEl.querySelectorAll('[data-ch-cutout-layer]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const lid = btn.getAttribute('data-ch-cutout-layer');
        const layer = cfg.layers && cfg.layers[lid];
        const mediaEl = rt.media && rt.media[lid];
        let src = (layer && layer.customImageSrc) || (mediaEl && (mediaEl.src || mediaEl.img?.src)) || '';
        if (!src && mediaEl && typeof mediaEl.toDataURL === 'function') {
          try { src = mediaEl.toDataURL('image/png'); } catch (_) {}
        }
        if (!src) return;
        openInlineRadialLayerEditor(src, lid, layer, (cutUrl) => {
          if (cfg.layers && cfg.layers[lid]) cfg.layers[lid].customImageSrc = cutUrl;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        }, (extractedUrl) => {
          const newId = 'cutout_' + Date.now();
          if (!cfg.layers) cfg.layers = {};
          cfg.layers[newId] = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, blur: 0, depth: 1.25, visible: true, customImageSrc: extractedUrl };
          if (Array.isArray(rt.stageObjects)) {
            rt.stageObjects.push({ id: 'obj_' + newId, layerId: newId, name: lid + ' Cutout', variant: 'media', x: 50, y: 50, w: 40, h: 45 });
          }
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
          if (typeof window.showTextTimingAlert === 'function') window.showTextTimingAlert('Extracted new cutout layer', 'success');
        });
      });
    });
    modalEl.querySelector('[data-ch-toggle-all-layers]')?.addEventListener('click', () => {
      showAllSceneLayers = !showAllSceneLayers;
      if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
    });
    modalEl.querySelector('[data-ch-add-layer]')?.addEventListener('click', () => {
      const existingPop = document.getElementById('rg-add-layer-popover');
      if (existingPop) { existingPop.remove(); return; }
      const addBtn = modalEl.querySelector('[data-ch-add-layer]');
      const pop = document.createElement('div');
      pop.id = 'rg-add-layer-popover';
      pop.style.cssText = 'position:fixed;z-index:99999;padding:8px;border-radius:10px;background:rgba(17,19,30,0.96);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.14);box-shadow:0 12px 30px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:6px;min-width:190px;';
      const r = addBtn.getBoundingClientRect();
      pop.style.top = (r.bottom + 6) + 'px';
      pop.style.left = Math.min(r.left, window.innerWidth - 210) + 'px';
      pop.innerHTML = '<button type="button" data-rg-place="fg" class="rg-layer-hdr-btn is-primary" style="text-align:left;padding:6px 10px;">Foreground (with Cutout)</button><button type="button" data-rg-place="bg" class="rg-layer-hdr-btn" style="text-align:left;padding:6px 10px;">Background</button>';
      document.body.appendChild(pop);
      pop.querySelectorAll('[data-rg-place]').forEach((pb) => {
        pb.addEventListener('click', () => {
          const isFg = pb.getAttribute('data-rg-place') === 'fg';
          pop.remove();
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
      inp.onchange = () => {
        const f = inp.files?.[0];
        if (!f) return;
        const rawUrl = URL.createObjectURL(f);
        const finalizeAdd = (finalUrl) => {
          const newId = 'custom_' + Date.now();
          if (!cfg.layers) cfg.layers = {};
          cfg.layers[newId] = { x: 0, y: 0, scale: isFg ? 0.75 : 1, rotation: 0, opacity: 1, blur: 0, depth: isFg ? 1.2 : 0.4, visible: true, customImageSrc: finalUrl };
          if (Array.isArray(rt.stageObjects)) {
            const obj = { id: 'obj_' + newId, layerId: newId, name: f.name.replace(/\.[^.]+$/, ''), variant: 'media', x: 50, y: 50, w: isFg ? 34 : 100, h: isFg ? 44 : 100 };
            if (isFg) rt.stageObjects.push(obj); else rt.stageObjects.unshift(obj);
          }
          rt.selectedLayer = newId;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        };
        if (isFg) openLayerCutoutStudio(rawUrl, f.name, finalizeAdd); else finalizeAdd(rawUrl);
      };
      inp.click();
        });
      });
    });
    modalEl.querySelectorAll('[data-ch-cutout-layer]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const lid = btn.getAttribute('data-ch-cutout-layer');
        const layer = cfg.layers && cfg.layers[lid];
        const mediaEl = rt.media && rt.media[lid];
        let src = (layer && layer.customImageSrc) || (mediaEl && (mediaEl.src || mediaEl.img?.src)) || '';
        if (!src && mediaEl && typeof mediaEl.toDataURL === 'function') {
          try { src = mediaEl.toDataURL('image/png'); } catch (_) {}
        }
        if (!src) return;
        openInlineRadialLayerEditor(src, lid, layer, (cutUrl) => {
          if (cfg.layers && cfg.layers[lid]) cfg.layers[lid].customImageSrc = cutUrl;
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') window.organizeUniversalTemplateControls();
        });
      });
    });
    const layerSel = modalEl.querySelector('[data-ch-action="select-layer"]');
    if (layerSel) {
      layerSel.addEventListener('change', () => {
        rt.selectedLayer = layerSel.value;
        if (typeof window.organizeUniversalTemplateControls === 'function') {
          window.organizeUniversalTemplateControls();
        }
      });
    }

    const fileInput = modalEl.querySelector('[data-ch-action="replace-layer-image"]');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const im = new Image();
          im.onload = () => {
            rt.media[rt.selectedLayer] = im;
            refreshStage();
          };
          im.src = reader.result;
        };
        reader.readAsDataURL(f);
      });
    }

    const resetLayerBtn = modalEl.querySelector('[data-ch-action="reset-layer"]');
    if (resetLayerBtn) {
      resetLayerBtn.addEventListener('click', () => {
        if (rt.defaults && rt.defaults.layers && rt.defaults.layers[rt.selectedLayer]) {
          cfg.layers[rt.selectedLayer] = cloneDeep(rt.defaults.layers[rt.selectedLayer]);
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') {
            window.organizeUniversalTemplateControls();
          }
        }
      });
    }

    const resetAllBtn = modalEl.querySelector('[data-ch-action="reset-all"]');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', () => {
        if (rt.defaults) {
          rt.config = cloneDeep(rt.defaults);
          refreshStage();
          if (typeof window.organizeUniversalTemplateControls === 'function') {
            window.organizeUniversalTemplateControls();
          }
        }
      });
    }
  };
})();


if (!window.__rgChapterGlobalResizeAndDeselect) {
  window.__rgChapterGlobalResizeAndDeselect = true;
  let activeResize = null;
  document.addEventListener('pointerdown', (e) => {
    const rh = e.target.closest('[data-ch-resize]');
    if (rh) {
      e.stopPropagation();
      e.preventDefault();
      const box = rh.closest('[data-chapter-layer]');
      const lid = box?.dataset.chapterLayer;
      const owner = box?.dataset.chapterOwner || window.topCustomizerState?.currentTpl?.id;
      const rt = owner && window.REGAARDER_CHAPTER_RUNTIME?.[owner];
      const layer = lid && rt?.config?.layers?.[lid];
      if (layer) {
        activeResize = { layer, owner, dir: rh.getAttribute('data-ch-resize'), sx: e.clientX, sy: e.clientY, startScale: Number(layer.scale ?? 1) };
      }
      return;
    }
    const inStage = e.target.closest('#tpl-modal-preview-stage');
    if (inStage && !e.target.closest('[data-chapter-layer]') && !e.target.closest('#rg-contextual-toolbar') && !e.target.closest('#rg-inline-layer-editor') && !e.target.closest('#rg-dim-transform-stage')) {
      document.querySelectorAll('[data-chapter-layer].is-selected').forEach((b) => b.classList.remove('is-selected'));
      if (window.RegaarderContextualToolbar?.hide) window.RegaarderContextualToolbar.hide();
    }
  }, true);

  window.addEventListener('pointermove', (e) => {
    if (!activeResize) return;
    const dx = e.clientX - activeResize.sx;
    const dy = e.clientY - activeResize.sy;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    activeResize.layer.scale = Math.max(0.15, Math.min(3, Number((activeResize.startScale + delta * 0.006).toFixed(2))));
    if (typeof window.stepRegaarderChapterAnimation === 'function') {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) window.stepRegaarderChapterAnimation(stage, activeResize.owner, window.topCustomizerState?.currentTime || 0);
    }
  });

  window.addEventListener('pointerup', () => { activeResize = null; });
}
