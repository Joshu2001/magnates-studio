(() => {
  const base = '/assets/editorial-motion/';
  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const impactCutouts = ['impactSubject', 'impactSubjectTwo', 'impactSubjectThree'];
  const impactEntrances = ['Scale and drift', 'Slide', 'Fade', 'Zoom out', 'Pop',
    'Spin', 'Swing', 'Bounce', 'Flip', 'Wipe', 'Glitch', 'Orbit'];
  function impactCutoutFields(key,index) {
    const label = index === 0 ? 'Main cutout' : 'Cutout '+(index+1);
    return [
      photo(key,label+' image'),
      [key+'Motion',label+' animation',impactEntrances],
      [key+'Direction',label+' direction',['Top to bottom','Bottom to top','Left to right','Right to left']],
      range(key+'Start',label+' start',0,.95,index*.12),
      range(key+'Duration',label+' duration',.05,1,.65),
      range(key+'Strength',label+' motion strength',0,1,.65),
      range(key+'X',label+' horizontal position',0,1,[.64,.23,.82][index]),
      range(key+'Y',label+' vertical position',0,1,[.63,.70,.73][index]),
      range(index===0?'impactScale':key+'Scale',label+' scale',.15,1.5,index===0?.70:.46)
    ];
  }
  const documentAssets='/assets/document-highlight/';
  const documentMotions=['Slide up','Slide down','Slide left','Slide right','Fade','Scale'];
  const routeMotions=['Glide','Direct','Horizontal swing','High arc'];
  const mapCountries = [
    "Ukraine",
    "None",
    "Afghanistan",
    "Albania",
    "Algeria",
    "Angola",
    "Argentina",
    "Armenia",
    "Australia",
    "Austria",
    "Azerbaijan",
    "Bangladesh",
    "Belarus",
    "Belgium",
    "Belize",
    "Benin",
    "Bhutan",
    "Bolivia",
    "Bosnia and Herzegovina",
    "Botswana",
    "Brazil",
    "Brunei",
    "Bulgaria",
    "Burkina Faso",
    "Burundi",
    "Cambodia",
    "Cameroon",
    "Canada",
    "Central African Republic",
    "Chad",
    "Chile",
    "China",
    "Colombia",
    "Costa Rica",
    "Croatia",
    "Cuba",
    "Cyprus",
    "Czechia",
    "Democratic Republic of the Congo",
    "Denmark",
    "Djibouti",
    "Dominican Republic",
    "East Timor",
    "Ecuador",
    "Egypt",
    "El Salvador",
    "Equatorial Guinea",
    "Eritrea",
    "Estonia",
    "Ethiopia",
    "Falkland Islands",
    "Fiji",
    "Finland",
    "France",
    "French Southern and Antarctic Lands",
    "Gabon",
    "Gambia",
    "Georgia",
    "Germany",
    "Ghana",
    "Greece",
    "Greenland",
    "Guatemala",
    "Guinea",
    "Guinea-Bissau",
    "Guyana",
    "Haiti",
    "Honduras",
    "Hungary",
    "Iceland",
    "India",
    "Indonesia",
    "Iran",
    "Iraq",
    "Ireland",
    "Israel",
    "Italy",
    "Ivory Coast",
    "Jamaica",
    "Japan",
    "Jordan",
    "Kazakhstan",
    "Kenya",
    "Kosovo",
    "Kuwait",
    "Kyrgyzstan",
    "Laos",
    "Latvia",
    "Lebanon",
    "Lesotho",
    "Liberia",
    "Libya",
    "Lithuania",
    "Luxembourg",
    "Madagascar",
    "Malawi",
    "Malaysia",
    "Mali",
    "Mauritania",
    "Mexico",
    "Moldova",
    "Mongolia",
    "Montenegro",
    "Morocco",
    "Mozambique",
    "Myanmar",
    "Namibia",
    "Nepal",
    "Netherlands",
    "New Caledonia",
    "New Zealand",
    "Nicaragua",
    "Niger",
    "Nigeria",
    "North Korea",
    "North Macedonia",
    "Northern Cyprus",
    "Norway",
    "Oman",
    "Pakistan",
    "Palestine",
    "Panama",
    "Papua New Guinea",
    "Paraguay",
    "Peru",
    "Philippines",
    "Poland",
    "Portugal",
    "Puerto Rico",
    "Qatar",
    "Republic of Serbia",
    "Republic of the Congo",
    "Romania",
    "Russia",
    "Rwanda",
    "Saudi Arabia",
    "Senegal",
    "Sierra Leone",
    "Slovakia",
    "Slovenia",
    "Solomon Islands",
    "Somalia",
    "Somaliland",
    "South Africa",
    "South Korea",
    "South Sudan",
    "Spain",
    "Sri Lanka",
    "Sudan",
    "Suriname",
    "Sweden",
    "Switzerland",
    "Syria",
    "Taiwan",
    "Tajikistan",
    "Thailand",
    "The Bahamas",
    "Togo",
    "Trinidad and Tobago",
    "Tunisia",
    "Turkey",
    "Turkmenistan",
    "Uganda",
    "United Arab Emirates",
    "United Kingdom",
    "United Republic of Tanzania",
    "United States of America",
    "Uruguay",
    "Uzbekistan",
    "Vanuatu",
    "Venezuela",
    "Vietnam",
    "Western Sahara",
    "Yemen",
    "Zambia",
    "Zimbabwe",
    "eSwatini"
];
  const range = (key, label, min, max, value, step = .01) => [key, label, min, max, step, value];
  const opacity = (key, label, value = 1) => range(key, label, 0, 1, value);
  const paperStock = {
    'Photographic stationery':'paper-stationery.webp','Photographic white sheet':'paper-corner.webp',
    'Bowed paper':'paper-bow.webp','Parchment scroll':'paper-scroll.webp','Clipped document photo':'paper-clip.webp',
    'Flying paper photo':'paper-wave.webp','Punched binder paper':'paper-holes.webp','Fabric fold paper':'paper-folds.webp'
  };
  const receiptPhotos = {...paperStock,'Rolled thermal photo':'receipt-rolled.webp','Curled invoice photo':'receipt-invoice.webp'};
  // Machine cutouts are independent of the paper stock and scene backdrop.
  const typewriterPoses = {
    'Front view': {asset:'typewriter-front.webp', paperWidth:.36, paperHeight:.54, paperTop:.07, roller:.43, curl:.5},
    'Close angle': {asset:'typewriter-angle.webp', paperWidth:.35, paperHeight:.54, paperTop:.09, roller:.46, curl:.65, skew:.09},
    'Ivory front · upward feed': {asset:'typewriter-front-ivory.webp', paperWidth:.36, paperHeight:.52, paperTop:.11, roller:.43, curl:.45, feed:'up'},
    'Bronze close-up · roller curl': {asset:'typewriter-angle-bronze.webp', paperWidth:.35, paperHeight:.54, paperTop:.09, roller:.46, curl:1, skew:.09, feed:'roll'}
  };
  const typewriterVariants = {
    'typewriter-ivory-feed':'Ivory front · upward feed',
    'typewriter-bronze-roll':'Bronze close-up · roller curl'
  };
  const isTypewriter = id => id === 'typewriter' || Object.hasOwn(typewriterVariants, id);
  const backdropPhotos = {
    'Archive desk':'/assets/cinematic-motion/desk.webp',
    'Research room':'/assets/letterbox/documentary-research-room.webp',
    'Library':base+'testimony-library.webp',
    'Night street':base+'rain-street.webp'
  };
  const backdropFields = [
    ['sceneBackdrop','Scene backdrop',['Studio','Black preview','Paper only','Archive desk','Research room','Library','Night street','Transparent']],
    photo('sceneImage','Custom backdrop'),range('backdropBlur','Backdrop blur',0,18,3),
    ['lightColor','Back light color','#596683'],range('lightOpacity','Back light intensity',0,1,.5),
    range('viewZoom','Preview zoom',.4,3,1),range('viewX','Preview horizontal position',-.8,.8,0),
    range('viewY','Preview vertical position',-.8,.8,0)
  ];
  const paperCuts = {
    'Torn opening': ['burst', 4],
    'Crumpled sheet': ['crumple', 2],
    'Horizontal tear': ['strip', 2],
    'Layered strips': ['strips', 3],
    'Rolling peel': ['peel', 2],
    'Black paper rip': ['black-rip', 2],
    'Diagonal rip': ['diagonal', 2],
    'Rough torn gap': ['rough-gap', 2],
    'Deckled opening': ['deckle', 2],
    'Circular burst hole': ['hole-burst', 1],
    'Center puncture': ['puncture-tear', 1],
    'Torn heart cutout': ['heart-tear', 1]
  };
  const paperHoleCutouts = new Set(['hole-burst', 'puncture-tear', 'heart-tear']);
  const paperMotions = {
    burst:'Split and scatter', crumple:'Crumple and lift', strip:'Horizontal tear',
    strips:'Staggered strips', peel:'Rolling peel', 'black-rip':'Jagged sweep',
    diagonal:'Diagonal tear', 'rough-gap':'Spreading reveal', deckle:'Lift and peel',
    'hole-burst':'Rolling peel', 'puncture-tear':'Lift and peel', 'heart-tear':'Lift and peel'
  };
  function paperTiming(c) {
    const span=c.width/Math.max(.35,Number(c.paperSpeed)||1);
    const start=Math.max(0,c.cutAt-span/2);
    const end=start+span;
    const scale=Math.max(1,end);
    return {start:start/scale,end:end/scale,scale};
  }
  const paperPath = (name, part) => `/assets/paper-cutout-transitions/${name}-${part}.webp`;
  const classifiedPapers = {
    'Worn case file': '/assets/classified-stamp/worn-case-file.webp',
    'Folded intelligence memo': '/assets/classified-stamp/folded-intelligence-memo.webp',
    'Paperclip report': '/assets/classified-stamp/paperclip-report.webp',
    'Curled office sheet': '/assets/classified-stamp/curled-office-sheet.webp'
  };
  const classifiedDesks = {
    'Dark wood': '/assets/classified-stamp/archive-walnut.webp',
    'Archive desk': '/assets/cinematic-motion/desk.webp',
    'Plain cream': ''
  };
  function inkPreviewSvg(body) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 86">${body}</svg>`);
  }
  const grungeAssets='/assets/grunge-text/';
  const grungeLooks={
    'Antique bronze': {font:'Cinzel',color:'#b4703e',background:'black-paper',fill:'bronze',wear:'flecks',relief:true},
    'Old ink': {font:'Oswald',color:'#24201a',background:'folded-paper',wear:'flecks'},
    'Rubber stamp': {font:'Georgia',color:'#241e1a',background:'plaster',wear:'stamp'},
    'Handwritten archive': {font:'Caveat',color:'#442819',background:'manuscript',wear:'flecks'},
    'Chalk noise': {font:'Impact',color:'#ede8db',background:'black-paper',wear:'stamp'},
    'Split stencil': {font:'Impact',color:'#272419',background:'folded-paper',wear:'stencil'},
    'Scratch print': {font:'Oswald',color:'#2c2219',background:'plaster',wear:'scratches'},
    'Washed concrete': {font:'Montserrat',color:'#1b2730',background:'concrete',wear:'stamp'},
    'Oxidized copper': {font:'Cinzel',color:'#62b9a5',background:'concrete',fill:'copper',wear:'flecks',relief:true},
    'Letterpress': {font:'Georgia',color:'#57271e',background:'parchment',wear:'flecks',relief:true},
    'Carbon transfer': {font:'Courier New',color:'#e1ddd4',background:'charcoal',wear:'scratches'},
    'Ink bleed': {font:'Caveat',color:'#211c1a',background:'washed-paper',wear:'stamp',bleed:true}
  };
  const grungeBackdrops={
    'Folded paper':'folded-paper','Grey concrete':'concrete','Aged manuscript':'manuscript',
    'Distressed plaster':'plaster','Black paper':'black-paper','Brushed bronze':'bronze',
    'Oxidized copper':'copper','Warm parchment':'parchment','Charcoal': 'charcoal',
    'Washed paper':'washed-paper'
  };

  function previewImage(id,key,choice,style) {
    if(id==='heavy-elliptical-vignette' && key==='thrillerBackdrop') return thrillerBackgrounds[choice] || '';
    if(id==='grunge-text' && key==='grungeLook') return grungeAssets+'look-'+Object.keys(grungeLooks).indexOf(choice)+'.webp';
    if(id==='grunge-text' && key==='grungeBackdrop' && grungeBackdrops[choice]) return grungeAssets+grungeBackdrops[choice]+'.webp';
    if(id==='archival-highlight' && key==='documentMotion') return documentAssets+'reveal-'+documentMotions.indexOf(choice)+'.webp';
    if(id==='map-pin-drop' && key.startsWith('mapLeg')) return documentAssets+'route-'+routeMotions.indexOf(choice)+'.webp';
    if (id==='ink-recede') {
      if (key==='inkPreset') {
        const [c0,c1]=inkPalettes[choice] || ['#0b0a0c','#4a3228'];
        return inkPreviewSvg(`<rect width="180" height="86" rx="8" fill="#182032"/><path d="M0,0 H112 Q92,42 128,86 H0 Z" fill="${c0}"/><path d="M108,0 Q88,42 124,86" fill="none" stroke="${c1}" stroke-width="6" opacity=".9"/>`);
      }
      if (key==='inkOverlay') {
        if (choice==='None') return inkPreviewSvg('<rect width="180" height="86" rx="8" fill="#10131d"/><text x="90" y="48" fill="#64748b" font-family="sans-serif" font-size="11" text-anchor="middle">No overlay</text>');
        if (choice==='Clouds') return inkPreviewSvg('<rect width="180" height="86" rx="8" fill="#111827"/><ellipse cx="64" cy="38" rx="34" ry="18" fill="#e2e8f0" opacity=".55"/><ellipse cx="112" cy="46" rx="38" ry="20" fill="#cbd5e1" opacity=".45"/>');
        if (choice==='Raining clouds') return inkPreviewSvg('<rect width="180" height="86" rx="8" fill="#0f172a"/><ellipse cx="68" cy="24" rx="36" ry="16" fill="#475569" opacity=".8"/><ellipse cx="114" cy="26" rx="34" ry="15" fill="#334155" opacity=".8"/><g stroke="#93c5fd" stroke-width="2" stroke-linecap="round"><line x1="48" y1="42" x2="42" y2="66"/><line x1="76" y1="46" x2="70" y2="70"/><line x1="104" y1="42" x2="98" y2="66"/><line x1="130" y1="46" x2="124" y2="70"/></g>');
        return inkPreviewSvg('<rect width="180" height="86" rx="8" fill="#111827"/><ellipse cx="70" cy="54" rx="64" ry="22" fill="#cbd5e1" opacity=".32"/><ellipse cx="118" cy="62" rx="58" ry="18" fill="#e2e8f0" opacity=".28"/>');
      }
      if (key==='inkDirection') {
        const arrows={Bottom:'M90,18 V66 M78,54 L90,66 L102,54',Top:'M90,68 V20 M78,32 L90,20 L102,32',Left:'M135,43 H45 M57,31 L45,43 L57,55',Right:'M45,43 H135 M123,31 L135,43 L123,55'};
        return inkPreviewSvg(`<rect width="180" height="86" rx="8" fill="#182032"/><path d="${arrows[choice]||arrows.Bottom}" fill="none" stroke="#a78bfa" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
      }
      if (key==='inkRetreat') {
        const shapes={
          'Broken pools':'<rect width="180" height="86" rx="8" fill="#334155"/><circle cx="44" cy="28" r="22" fill="#0b0a0c"/><circle cx="132" cy="54" r="26" fill="#0b0a0c"/><circle cx="92" cy="20" r="14" fill="#0b0a0c"/>',
          'Center pull':'<rect width="180" height="86" rx="8" fill="#0b0a0c"/><circle cx="90" cy="43" r="24" fill="#38bdf8" opacity=".85"/>',
          'Drain to one side':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M0,48 Q50,36 96,46 T180,42 V86 H0 Z" fill="#0b0a0c"/>',
          'Middle to left':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M0,0 H72 Q58,43 74,86 H0 Z" fill="#0b0a0c"/><path d="M84,43 H54 M64,34 L54,43 L64,52" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linecap="round"/>',
          'Middle to right':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M108,0 H180 V86 H106 Q122,43 108,0 Z" fill="#0b0a0c"/><path d="M96,43 H126 M116,34 L126,43 L116,52" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linecap="round"/>',
          'Both sides recede':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M0,0 H42 Q32,43 44,86 H0 Z M138,0 H180 V86 H136 Q148,43 138,0 Z" fill="#0b0a0c"/><path d="M74,43 H50 M106,43 H130" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linecap="round"/>',
          'Edges inward':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M58,0 H122 Q132,43 120,86 H60 Q48,43 58,0 Z" fill="#0b0a0c"/>',
          'Top & bottom split':'<rect width="180" height="86" rx="8" fill="#334155"/><path d="M0,0 H180 V22 Q90,28 0,22 Z M0,64 Q90,58 180,64 V86 H0 Z" fill="#0b0a0c"/>'
        };
        return inkPreviewSvg(shapes[choice] || shapes['Broken pools']);
      }
    }
    if (id==='classified-stamp') {
      if (key==='paperStyle') return classifiedPapers[choice];
      if (key==='backdrop') return classifiedDesks[choice];
    }
    if (id==='paper-cutout-transitions' && key==='paperMotion') {
      const selected=choice==='Match paper style'?paperMotions[paperCuts[style]?.[0] || 'burst']:choice;
      if (selected==='Paper recede') return inkPreviewSvg('<rect width="180" height="86" rx="8" fill="#1e293b"/><path d="M0,0 H180 V30 Q120,44 74,34 T0,42 Z" fill="#f4efe6"/><path d="M0,42 Q40,32 74,34 Q120,44 180,30 V0 H0 Z" fill="#334155" opacity=".75"/><path d="M90,38 V62 M80,52 L90,62 L100,52" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linecap="round"/>');
      return `/assets/paper-cutout-transitions/motion-${selected.toLowerCase().replaceAll(' ','-')}.webp`;
    }
    if (id==='paper-cutout-transitions' && key==='style' && paperCuts[choice]) {
      return choice==='Torn heart cutout'
        ? '/assets/paper-cutout-transitions/heart-preview.webp'
        : paperPath(paperCuts[choice][0],0);
    }
    if (isTypewriter(id) && key==='look' && typewriterPoses[choice]) return base+typewriterPoses[choice].asset;
    if (key==='sceneBackdrop') return backdropPhotos[choice];
    if (id==='static-transition' && key==='backdrop') return staticBackdrops[choice];
    const file = (id==='receipt' && key==='style') ? receiptPhotos[choice] : key==='paperStyle' ? paperStock[choice] : '';
    return file ? base+file : '';
  }
  const documentaryAssets = '/assets/documentary-previews/';
  const scatterPhotos = ['city','night','street'].map(name => documentaryAssets+'photo-'+name+'.webp');
  const countdownLooks = ['Film leader','Crimson ring','Digital LED','Minimal clock'];
  const staticBackdrops = {
    'Rainy city':'/assets/documentary-previews/photo-night.webp',
    'Archive desk':'/assets/cinematic-motion/desk.webp',
    'Research library':'/assets/letterbox/documentary-research-room.webp',
    'Vault corridor':'/cctv_surveillance_scene.jpg',
    'City at dusk':'/assets/documentary-previews/photo-city.webp'
  };
  const thrillerBackgrounds = {
    'Night trading district':'/assets/documentary-previews/photo-night.webp',
    'Neon exchange':'/assets/minute17/confrontation-city-v120.png',
    'Financial towers':'/assets/cinematic-motion/architecture.webp',
    'Market skyline':'/assets/luckin-coffee-storyboard/plates/city_night_plate.webp',
    'Records room':'/assets/cinematic-motion/desk.webp',
    'City at dawn':'/assets/documentary-previews/photo-city.webp'
  };
  const skyDirections = ['Down', 'Up', 'Left', 'Right', 'Down left', 'Down right', 'Up left', 'Up right', 'None'];
  const skyMotionFields = (key, label, direction, start, length, blur) => [
    [key+'Direction',label+' direction',[direction,...skyDirections.filter(item=>item!==direction)]],
    [key+'Curve',label+' motion',['Ease out','Linear','Ease in','Ease in and out']],
    range(key+'Start',label+' starts',0,.98,start),
    range(key+'Length',label+' duration',.03,1,length),
    range(key+'Travel',label+' travel',0,2,1),
    range(key+'Blur',label+' whip blur',0,1,blur)
  ];
  const skyParcels = [
    [.232,.342,0,.102], [.352,.769,.009,.098], [.646,.410,.005,.096], [.785,.739,0,.108]
  ];
  const skyStoryAssets = '/assets/sky-drop/scenarios/';
  const skyScenarios = {
    'Sky Drop Report': {},
    'The 6 A.M. Recall': {
      skyBackdrop: skyStoryAssets+'fog.webp', skyReader: skyStoryAssets+'investigator.webp',
      skyParcel: skyStoryAssets+'notice.webp', skyTitle:'THE 6 A.M.', skyBrand:'RECALL',
      skyPaperHeadline:'SAFETY NOTICE | HALT SHIPMENTS', skyCounterLabel:'UNITS RECALLED',
      skyCountFrom:0, skyCountTo:84000, skyLabelA:'RECALL', skyLabelB:'CLEARED',
      skyColorA:'#d96b41', skyColorB:'#5d9697', skyValueA:68, skyValueB:32,
      skyReaderX:.72, skyReaderY:.59, skyReaderSize:.86,
      skyInDirection:'Right', skyOutDirection:'Left', skyInBlur:.75
    },
    'The Storage Breakthrough': {
      skyBackdrop: skyStoryAssets+'lab.webp', skyReader: skyStoryAssets+'engineer.webp',
      skyParcel: skyStoryAssets+'cell.webp', skyTitle:'THE STORAGE', skyBrand:'BREAKTHROUGH',
      skyPaperHeadline:'FIELD TEST | CAPACITY DOUBLED', skyCounterLabel:'HOURS TESTED',
      skyCountFrom:0, skyCountTo:12000, skyLabelA:'PROTOTYPE', skyLabelB:'BASELINE',
      skyColorA:'#168cb9', skyColorB:'#657191', skyValueA:72, skyValueB:36,
      skyReaderX:.72, skyReaderY:.64, skyReaderSize:.78,
      skyInDirection:'Up', skyOutDirection:'Right', skyInBlur:.55
    },
    'The Last Dance Hall': {
      skyBackdrop:skyStoryAssets+'hall.webp', skyReader:skyStoryAssets+'accordionist.webp',
      skyParcel:skyStoryAssets+'ticket.webp', skyTitle:'THE LAST', skyBrand:'DANCE HALL',
      skyPaperHeadline:'ONE MORE NIGHT | THE MUSIC RETURNS', skyCounterLabel:'TICKETS SOLD',
      skyCountFrom:0, skyCountTo:1240, skyLabelA:'THIS SEASON', skyLabelB:'LAST SEASON',
      skyColorA:'#eaa95b', skyColorB:'#843e62', skyTextColor:'#fff2d7', skyValueA:68, skyValueB:40,
      skyReaderX:.70, skyReaderY:.57, skyReaderSize:.83, skyPaperStart:.29, skyPaperLength:.10,
      skyInDirection:'Up left', skyOutDirection:'Down right', skyInBlur:.44
    }
  };
  const skyStoryNotes = {
    'The Midnight Call':'A car establishes the location before the caller delivers the story beat.',
    'Market Before Dawn':'Tumbling fruit connects the opening motion to the grocer preparing for market.',
    'The Dinner Rush':'A clear opening gives the chef’s prep pose room, then a sharp punch focuses on the action.',
    'The Empty Platform':'The train wipes across the frame to reveal the seated traveler, then the camera punches in.',
    'The Quiet Interview':'An empty opening and a slow character reveal leave room for the quote.'
  };
  Object.assign(skyScenarios, {
    'The Midnight Call': {
      skyBackdrop:skyStoryAssets+'street.webp', skyReader:skyStoryAssets+'phone.webp',
      skyVehicle:skyStoryAssets+'car.webp', skyOpeningProp:'Vehicle pass', skyTitle:'THE MIDNIGHT', skyBrand:'CALL',
      skyPaperHeadline:'THE PHONE RANG | AT 12:07 A.M.', skyEndCard:'SOME CALLS CHANGE EVERYTHING',
      skyTextColor:'#fff2db', skyAccentText:'#ffc275', skyColorA:'#dd8a37',
      skyReaderX:.73, skyReaderY:.60, skyReaderSize:.88, skyInDirection:'Right', skyOutDirection:'Left'
    },
    'Market Before Dawn': {
      skyBackdrop:skyStoryAssets+'marketbg.webp', skyReader:skyStoryAssets+'market.webp',
      skyParcel:skyStoryAssets+'orange.webp', skyTitle:'MARKET', skyBrand:'BEFORE DAWN',
      skyPaperHeadline:'FIRST DELIVERY | BEFORE SUNRISE', skyEndCard:'FRESH BY FIRST LIGHT',
      skyTextColor:'#fff7d7', skyAccentText:'#ffc56a', skyColorA:'#e48331',
      skyReaderX:.73, skyReaderY:.61, skyReaderSize:.85, skyInDirection:'Up left', skyOutDirection:'Down',
      ...Object.fromEntries([0,1,2,3].map(i=>['skyParcel'+i+'Size',.15]))
    },
    'The Dinner Rush': {
      skyBackdrop:skyStoryAssets+'kitchen.webp', skyReader:skyStoryAssets+'cook.webp',
      skyOpeningProp:'None', skyTitle:'THE DINNER', skyBrand:'RUSH',
      skyPaperHeadline:'FINAL PREP | SERVICE IN FIVE', skyEndCard:'SERVICE IS ON',
      skyTextColor:'#fff8eb', skyAccentText:'#aee077', skyColorA:'#92b25d',
      skyReaderX:.72, skyReaderY:.60, skyReaderSize:.83, skyInDirection:'Left', skyOutDirection:'Up',
      skyPunchMode:'On', skyZoom:1.23
    },
    'The Empty Platform': {
      skyBackdrop:skyStoryAssets+'station.webp', skyReader:skyStoryAssets+'platform.webp',
      skyVehicle:skyStoryAssets+'train.webp', skyOpeningProp:'Vehicle pass', skyVehicleSize:1.12,
      skyVehicleDirection:'Left', skyTitle:'THE EMPTY', skyBrand:'PLATFORM',
      skyPaperHeadline:'LAST TRAIN | 11:58 P.M.', skyEndCard:'THE WAIT CONTINUES',
      skyTextColor:'#eef5ff', skyAccentText:'#a8caff', skyColorA:'#84a2d1',
      skyReaderX:.73, skyReaderY:.63, skyReaderSize:.77, skyInDirection:'None', skyOutDirection:'None',
      skyInStart:.13, skyInLength:.10, skyInSpeed:1, skyInBlur:0, skyOutBlur:0, skyOutLength:.08,
      skyZoom:1.24, skyPunchStart:.32
    },
    'The Quiet Interview': {
      skyBackdrop:skyStoryAssets+'interviewbg.webp', skyReader:skyStoryAssets+'interview.webp',
      skyOpeningProp:'None', skyTitle:'THE QUIET', skyBrand:'INTERVIEW',
      skyPaperHeadline:'“I STILL REMEMBER | THE SILENCE.”', skyEndCard:'THE STORY STAYS WITH YOU',
      skyTextColor:'#f1e8dc', skyAccentText:'#c8b6dc', skyColorA:'#a892ba',
      skyReaderX:.73, skyReaderY:.62, skyReaderSize:.76, skyReaderLook:'Dark silhouette',
      skyInDirection:'None', skyInBlur:0, skyInLength:.13, skyOutDirection:'None', skyOutBlur:0, skyOutLength:.10
    }
  });
  // Target coordinates are normalized within each character cutout.
  const skyCameraBeats = {
    'The 6 A.M. Recall':        [.50,.45,.29,.014,1.36,.315], // Clipboard
    'The Storage Breakthrough':[.50,.76,.31,.012,1.34,.335], // Battery
    'The Last Dance Hall':      [.50,.34,.28,.010,1.38,.305], // Accordion keys and bellows
    'The Midnight Call':        [.67,.13,.26,.009,1.38,.305], // Face and handset
    'Market Before Dawn':       [.66,.59,.34,.016,1.33,.365], // Hands over the fruit crate
    'The Dinner Rush':          [.50,.48,.27,.009,1.32,.300], // Hands at the chopping board
    'The Empty Platform':       [.54,.33,.34,.013,1.40,.370], // The traveler’s wrist
    'The Quiet Interview':      [.49,.45,.40,.019,1.24,.435]  // Clasped hands
  };
  for (const [name,[x,y,start,length,zoom,captionStart]] of Object.entries(skyCameraBeats)) {
    Object.assign(skyScenarios[name],{
      skyFocusX:x, skyFocusY:y, skyPunchStart:start, skyPunchLength:length,
      skyZoom:zoom, skyPaperStart:captionStart
    });
  }
  const skyPalettes = {
    'Amber and burgundy': {skyColorA:'#eaa95b',skyColorB:'#843e62',skyTextColor:'#fff2d7', grade:'sepia(.28) saturate(1.15)'},
    'Teal and copper': {skyColorA:'#f19664',skyColorB:'#42bcb2',skyTextColor:'#e9fffa', grade:'hue-rotate(12deg) saturate(.85)'},
    'Violet and lime': {skyColorA:'#b792ff',skyColorB:'#b3dc6a',skyTextColor:'#f4efff', grade:'hue-rotate(28deg) saturate(.80)'},
    'Silver and charcoal': {skyColorA:'#cbd5e1',skyColorB:'#62728a',skyTextColor:'#fafafa', grade:'grayscale(1)'}
  };
  const skyDropFields = [
    ['skyScenario','Story scenario',Object.keys(skyScenarios)],
    ['skyOpeningProp','Opening motion',['Falling props','Vehicle pass','None']],
    photo('skyVehicle','Replace passing vehicle'),
    ['skyVehicleDirection','Vehicle direction',['Right','Left']],
    range('skyVehicleSize','Vehicle width',.2,1.8,.56,.01),
    range('skyVehicleStart','Vehicle pass starts',0,.8,0,.005),
    range('skyVehicleLength','Vehicle pass duration',.04,.8,.19,.005),
    ['skyEndMode','Ending',['Story default','Closing text','Comparison chart']],
    ['skyEndCard','Closing text',''],
    ['skyAccentText','Opening accent color','#ffffff'],
    ['skyPalette','Color palette',['Scenario colors',...Object.keys(skyPalettes)]],
    ['skyReaderLook','Character look',['Natural','Dark silhouette']],
    ['skyPunchMode','Zoom punch',['On','Off']],
    range('skyPunchStart','Zoom punch starts',0,.95,.306,.001),
    range('skyPunchLength','Zoom punch duration',.004,.12,.009,.001),
    range('skyFocusX','Story zoom target X',0,1,.5,.01),
    range('skyFocusY','Story zoom target Y',0,1,.5,.01),

    ['skyTitle','Opening headline','WHAT HAPPENED'], ['skyBrand','Brand line','TO TEMU?'],
    ['skyPaperHeadline','Newspaper headline','THE MOST | DOWNLOADED APP | ON EARTH'],
    ['skyCounterLabel','Counter label','MONTHLY USERS'],
    range('skyCountFrom','Counter starting value',0,999999999,273522161,1),
    range('skyCountTo','Counter final value',0,999999999,467000000,1),
    ['skyRevenueLabel','Revenue stat','BILLION+'],
    range('skyRevenueFrom','Revenue starting value',0,999,25,1),
    range('skyRevenueTo','Revenue final value',0,999,62,1),
    ['skyTextColor','Headline and counter color','#ffffff'],
    photo('skyBackdrop','Replace background'), photo('skyReader','Replace character'), photo('skyParcel','Replace falling prop'),
    photo('skyNewspaperLogo','Replace newspaper logo'),
    ['skyNewspaperBrand','Newspaper logo',['Default','Custom','Hidden']],
    photo('skyLogoA','Replace first company logo'), photo('skyLogoB','Replace second company logo'),
    ['skyLabelA','First company','TEMU'], ['skyLabelB','Second company','Amazon'],
    ['skyColorA','First bar color','#eb8a05'], ['skyColorB','Second bar color','#10acd4'],
    range('skyValueA','First bar height',0,100,64.5,.5), range('skyValueB','Second bar height',0,100,26.9,.5),
    opacity('skyGrid','Sky grid opacity',0), range('skyGridSize','Sky grid spacing',2,15,4,1),
    range('skyDrift','Background drift',0,1,.18), range('skyFocus','Final background blur',0,12,4.5),
    range('skyShadow','Reader shadow opacity',0,1,.52), range('skyShadowBlur','Reader shadow softness',0,100,32),
    range('skyShadowSpread','Reader contour shadow spread',0,60,12,1),
    range('skyShadowX','Reader shadow horizontal offset',-80,80,18,1),
    range('skyShadowY','Reader shadow vertical offset',-80,80,10,1),
    ['skyShadowColor','Reader shadow color','#0c1322'],
    range('skyReaderMotionBlur','Reader motion blur amount',0,2,1.0,.05),
    range('skyReaderX','Reader horizontal position',0,1,.542),range('skyReaderY','Reader vertical position',0,1,.763),
    range('skyReaderSize','Reader scale',.35,1.8,1.13), range('skyZoom','Newspaper camera punch',1,2.5,1.56),
    range('skySway','Character sway',0,12,0,.2),
    range('skyPaperX','Headline position on paper X',0,1,.49), range('skyPaperY','Headline position on paper Y',0,1,.30),
    range('skyPaperSize','Newspaper text size',.015,.09,.027), range('skyPaperAngle','Newspaper text angle',-45,45,-16,1),
    ...skyMotionFields('skyOpening','Opening text','None',.02,.11,.10),
    ...skyMotionFields('skyIn','Reader entrance','Left',.173,.060,.85),
    range('skyInSpeed','Reader entrance speed',.4,3,1.35,.05),
    range('skyInStreak','Reader entrance streak length',0,2,1.15,.05),
    ...skyMotionFields('skyOut','Reader exit','Down',.558,.040,.80),
    ...skyMotionFields('skyPaper','Newspaper text','None',.335,.055,.05),
    ...skyMotionFields('skyBarA','First bar entrance','Up',.520,.045,.25),
    ...skyMotionFields('skyBarB','Second bar entrance','Up',.524,.045,.25),
    ...skyMotionFields('skyCounter','Counter reveal','Down',.625,.117,.15),
    ...skyParcels.flatMap(([x,y,start,length],i) => {
      const key = 'skyParcel'+i, label = 'Parcel '+(i+1);
      return [range(key+'X',label+' horizontal position',0,1,x), range(key+'Y',label+' settle height',0,1,y),
        range(key+'Size',label+' scale',.06,.4,[.171,.189,.203,.129][i]),
        ...skyMotionFields(key,label,'Down',start,length,.55)];
    })
  ];

  const archive = window.CarnivalArchive;
  const phoenixRise = window.PhoenixRise;
  const bigTopQuote = window.BigTopQuote;
  const bethelOriginReveal = window.BethelOriginReveal;
  const sideshowScroll = window.SideshowArchiveScroll;
  const empireHall = window.EmpireHallTraverse;
  const dualBars = window.DualComparisonBars;
  const gridTimeline = window.GridTimelineCallout;
  const sunburstTrain = window.SunburstMapTrain;
  const handsPortal = window.HandsPortalDossier;
  const priceTagPersuasion = window.PriceTagPersuasion;
  const dollarCarousel = window.FramedDollarCarousel;
  const splitPartners = window.DiagonalSplitPartners;
  const storefrontSky = window.StorefrontSkyDrop;
  const storefrontCloud = window.StorefrontCloudWipe;
  const ponziZoomPunch = window.PonziZoomPunch;
  const ponziDeskCollapse = window.PonziDeskCollapse;
  const ponziRoutePinMap = window.PonziRoutePinMap;
  const ponziVoyageItaly = window.PonziVoyageItaly;
  const untoldTruthScam = window.UntoldTruthScam;
  const tentCrowdParallax = window.TentCrowdParallax;
  const freakShowFields = [
    ['freakScene', 'Scene', ['Circus Stage', archive.scene, ...(phoenixRise ? [phoenixRise.scene] : [])]],
    ['freakPreset', 'Stage Preset', ['Circus Stage', 'Wall Street Crash', 'Political Rally']],
    ['freakTitle','Impact word','LIES'],
    ['freakTextColor','Impact word color','#f5f0e6'],
    photo('freakStageEmpty','Replace empty wooden stage'),
    photo('freakBarnumCutout','Replace Ringmaster cutout'),
    photo('freakTentCeiling','Replace tent ceiling cutout'),
    photo('freakCrowdFar','Replace far crowd cutout'),
    photo('freakCrowdMid','Replace midground crowd cutout'),
    photo('freakCrowdFront','Replace foreground crowd cutout'),
    photo('freakCrowdMacroFg','Replace macro foreground hand'),
    ['freakCrowdFrontColor','Front crowd silhouette color','#120e0d'],
    ['freakCrowdMidColor','Mid crowd silhouette color','#2b1610'],
    ['freakCrowdFarColor','Far crowd silhouette color','#522315'],
    ['freakCrowdTintStrength','Silhouette tint blend',0,1,0.50,.02],
    photo('freakCurtainArch','Replace curtain arch frame'),
    photo('freakCurtainLeft','Replace left curtain'),
    photo('freakCurtainRight','Replace right curtain'),
    photo('freakLightsDouble','Replace double string lights'),
    photo('freakLightsSingle','Replace single string lights'),
    photo('freakDarkBackdrop','Replace sinister circus backdrop'),
    photo('freakDarkShowman','Replace dark showman cutout'),
    range('freakDepth','2.5D parallax depth',0,2,1.0,.05),
    range('freakStopMotionFps','Stop-motion step FPS (0=smooth)',0,24,0,1),
    range('freakBurnIntensity','Stage burn & fire intensity',0,1.5,1.0,.05),
    range('freakLights','String lights & spotlight glow',0,1.5,1.0,.05),
    range('freakEmbers','Floating embers',0,1.5,1.0,.05)
  ];

  const fields = {
    'alpine-scale-story': [
      photo('mountainAsset','Mountain landscape'),
      photo('houseAsset','House'),
      photo('meadowAsset','Additional foreground grass'),
      photo('treeAsset','Trees'),
      photo('personAsset','First person'),
      photo('personTwoAsset','Second person'),
      photo('personThreeAsset','Third person'),
      ['alpineMotion','Camera motion',['Horizontal journey','Top to bottom','Bottom to top','Right to left','Slow push in']],
      range('alpineSpeed','Camera speed',.5,2,1,.05),
      range('alpineCameraStart','Camera start height',0,.8,.40,.01),
      range('alpineCameraEnd','Camera end height',.4,1.5,.78,.01),
      range('alpineZoomStart','Starting zoom',.6,2,1.05,.01),
      range('alpineZoomEnd','Ending zoom',1,3,1.25,.01),
      range('alpineDrift','Horizontal camera travel',.2,1.5,.82,.01),
      range('alpineDepth','Parallax depth',0,2,1,.05),
      range('alpinePeopleStart','People enter',.25,.8,.48,.01),
      range('alpinePeopleScale','Nearby people size',1,6,4,.1)
    ],
    'sky-drop-report': skyDropFields,
    'freak-show-circus-25d': [...freakShowFields, ...archive.fields, ...(phoenixRise?.fields || [])],
    'freak-show-phoenix-rise': [...(phoenixRise?.fields || [])],
    'circus-bigtop-quote': [...(bigTopQuote?.fields || [])],
    'bethel-origin-reveal': [...(bethelOriginReveal?.fields || [])],
    'sideshow-archive-scroll': [...(sideshowScroll?.fields || [])],
    'empire-hall-traverse': [...(empireHall?.fields || [])],
    'dual-comparison-bars': [...(dualBars?.fields || [])],
    'grid-timeline-callout': [...(gridTimeline?.fields || [])],
    'sunburst-map-train': [...(sunburstTrain?.fields || [])],
    'hands-portal-dossier': [...(handsPortal?.fields || [])],
    'price-tag-persuasion': [...(priceTagPersuasion?.fields || [])],
    'framed-dollar-carousel': [...(dollarCarousel?.fields || [])],
    'diagonal-split-partners': [...(splitPartners?.fields || [])],
    'storefront-sky-drop': [...(storefrontSky?.fields || [])],
    'storefront-cloud-wipe': [...(storefrontCloud?.fields || [])],
    'ponzi-zoom-punch': [...(ponziZoomPunch?.fields || [])],
    'ponzi-desk-collapse': [...(ponziDeskCollapse?.fields || [])],
    'ponzi-route-pin-map': [...(ponziRoutePinMap?.fields || [])],
    'ponzi-voyage-italy': [...(ponziVoyageItaly?.fields || [])],
    'untold-truth-scam': [...(untoldTruthScam?.fields || [])],
    'tent-crowd-parallax': [...(tentCrowdParallax?.fields || [])],
    'carnival-archive-reveal': [...archive.fields],
    'cinematic-parallax-reveal': [...(window.CinematicParallaxReveal?.fields || [])],
    'whoosh-slide': [
      photo('subject','Subject cutout'),photo('outgoing','Outgoing scene'),photo('incoming','Incoming scene'),
      ['direction','Direction',['Left','Right','Up','Down']], ['accent','Sweep color','#f66b3d'],
      range('subjectScale','Subject size',.4,1.4,1),range('trail','Motion trail',0,1,.45),
      range('hold','Opening hold',0,.45,.12),range('travel','Travel duration',.2,.85,.58),
      ['sound','Whoosh sound',['On','Off']]
    ],
    'kinetic-type': [
      ['headline','Words','THE STORY MOVES FORWARD'],['direction','Word movement',['Forward','From left','From right','From below']],
      ['font','Typeface',['Inter','Georgia','Courier New']],['ink','Text color','#fff7e9'],
      ['accent','Last word color','#ff885e'],['background','Background color','#121421'],photo('plate','Background image'),
      range('size','Type size',.04,.2,.12),range('stagger','Word stagger',.03,.25,.11),
      range('distance','Travel distance',.05,1,.45),range('spacing','Word spacing',.5,2,1),
      ['wordOffsets','Word vertical offsets in px, separated by commas','']
    ],
    'static-transition': [
      ['look','Signal style',['CRT snow','VHS tracking','Film dirt','Signal dropout']],
      ['backdrop','Default scene pair',Object.keys(staticBackdrops)],
      photo('outgoing','Outgoing scene'),photo('incoming','Incoming scene'),photo('texture','Custom texture'),
      ['textureMode','Texture blend',['Light on black','Dark on white','Transparent']],
      range('speed','Static speed',.25,3,1,.05),range('cutAt','Channel change',.15,.85,.5),range('width','Interference duration',.08,1,.65),
      range('noise','Noise intensity',0,1,.65),range('tracking','Tracking displacement',0,1,.38),
      range('scanlines','Scanline strength',0,1,.32),range('textureOpacity','Texture opacity',0,1,.52),
      ['handoff','Next shot transition',['Light leak','White flash','Hard cut']],
      ['handoffColor','Light leak color','#ffbd72'],range('handoffStrength','Handoff intensity',0,1,.65),
      ['sound','Channel change sound',['On','Off']]
    ],
    'polaroid-scatter': [
      photo('firstPhoto','First snapshot'), photo('secondPhoto','Second snapshot'), photo('thirdPhoto','Third snapshot'),
      ['firstTitle','First caption','Exhibit 01 · Skyline'],['secondTitle','Second caption','Exhibit 02 · Nightfall'],
      ['thirdTitle','Third caption','Exhibit 03 · After dark'],
      ['crop','Photo fit',['Fill frame','Fit entire photo']],['paper','Print color','#efe7d9'],['ink','Caption color','#30251e'],
      range('size','Print size',.55,1.3,1),range('rotation','Rotation',0,1.8,1),range('shadow','Shadow',0,1,.65),
      photo('deskPhoto','Desk backdrop'), range('scatter','Scatter distance',.1,1,.7),
      range('cadence','Time between snapshots',.1,.85,.42)
    ],
    'countdown-timer': [
      ['look','Countdown style',countdownLooks],range('start','Starting number',2,30,5,1),
      ['endText','Text at zero',''],['accent','Accent override','#ff655c'],
      ['customAccent','Accent source',['Style preset','Custom color']],range('digitSize','Digit size',.12,.38,.25),
      range('zeroHold','Hold at zero',0,.3,.07),range('ringWidth','Line thickness',.002,.02,.005),photo('plate','Background image'),opacity('plateOpacity','Background visibility',.35)
    ],
    'color-impact': [
      photo('impactBackground','Scene image'),
      ...impactCutouts.flatMap(impactCutoutFields),
      ['impactTitle','Impact text','EXPOSED'],
      ['impactMode','Tint coverage',['Full subject','Behind head and neck']],
      ['impactMotion','Tint animation',['Sweep','Fade in','Fade out','Fade in and out','Scale']],
      ['impactDirection','Tint direction',['Left to right','Right to left','Top to bottom','Bottom to top']],
      ['impactColor','Shift color','#eb4779'],
      range('impactSpeed','Tint speed',.55,2.5,1,.05),
      range('impactStart','Tint start',0,1,0),
      range('impactEnd','Tint end',0,1,1),
      ['titleMotion','Title animation',['Sweep','Slide','Glitch','Fade and slide','Scale and slide']],
      ['titleDirection','Title direction',['Left to right','Right to left','Top to bottom','Bottom to top']],
      range('titleSpeed','Title speed',.55,2.5,1,.05),
      range('titleStart','Title start time',0,1,0),
      range('titleEnd','Title end time',0,1,1),
      range('titleFrom','Title start position',0,1,.24),
      range('titleTo','Title end position',0,1,.84),
      range('titleLane','Title cross-axis position',0,1,.50),
      range('titleSize','Title size',.025,.22,.115),
      range('neckLine','Neck mask height',.28,.86,.69),
      range('impactAmount','Tint strength',0,1,.49)
    ],
    'archival-highlight': [
      ['documentTitle','Headline','Attention Is All You Need'],
      ['documentMeta','Source line','arXiv:1706.03762  ·  Google Brain / Google Research'],
      ['documentAuthors','Authors','Ashish Vaswani · Noam Shazeer · Niki Parmar · Jakob Uszkoreit · Llion Jones · Aidan N. Gomez · Łukasz Kaiser · Illia Polosukhin'],
      ['documentBody','Paper abstract','The Transformer architecture relies on attention to model relationships across a sequence. This paper introduces the approach and evaluates it on machine translation tasks.'],
      ['documentTypeface','Typeface',['Times New Roman','Georgia','Arial']],
      ['documentInk','Text color','#161411'],['documentAccent','Source color','#283e77'],
      ['documentHighlight','Highlight color','#ffe516'],
      ['documentHighlightDirection','Highlight direction',['Left to right','Right to left']],
      photo('documentPaper','Replacement paper image'),photo('documentTexture','Replacement grain texture'),
      ['documentMotion','Paper reveal',documentMotions],
      range('documentHighlightStart','Highlight start',0,.9,.16),
      range('documentHighlightDuration','Highlight duration',.05,.9,.27),
      range('documentRevealStart','Paper and blur start',0,.95,.52),
      range('documentRevealDuration','Paper and blur duration',.05,.9,.31),
      range('documentBlur','Blur radius',0,80,9,.5),
      ['documentBlurTiming','Blur timing',['With paper','Independent']],
      ['documentBlurCurve','Blur ramp',['Smooth','Linear','Fast start','Hold then blur']],
      range('documentBlurStart','Independent blur start',0,1,.52),
      range('documentBlurDuration','Independent blur duration',.01,1,.31),
      range('documentClearAt','Return to sharp at',0,1,1),
      range('documentClearDuration','Return to sharp duration',.01,1,.18),['documentBlurColor','Blur tint','#ffffff'],
      range('documentBlurOpacity','Blur opacity',0,1,.85),
      range('documentTintOpacity','Blur tint opacity',0,1,.16),
      range('documentGrain','Grain visibility',0,1,.65),
      range('documentGrainSpeed','Film movement speed',0,3,1),
      ['documentVignetteColor','Vignette color','#544b3f'],
      range('documentVignette','Vignette opacity',0,1,.42),
      range('documentVignetteReach','Vignette reach',.05,.95,.66)
    ],
    'speaker-quote-card': [
      photo('quoteBackdrop','Background image'),photo('quotePortrait','Speaker portrait'),
      ['speakerName','Speaker name','Alex Morgan'],['speakerRole','Speaker title','Documentary producer'],
      ['speakerQuote','Quote','The details that seem small at first often tell the whole story.'],
      ['speakerTyping','Text reveal',['Typewriter','Word by word','Fade']],
      ['quoteColor','Text color','#f5f5f5'],['quoteVignetteColor','Vignette color','#000000'],
      ['quoteFontFamily','Typeface',['Montserrat','Inter','Arial','Georgia']],
      ['quoteBackdropStyle','Backdrop',['Charcoal gradient','Custom color','Image']],
      ['quoteBackdropColor','Backdrop color','#343434'],
      ['quoteShape','Portrait shape',['Circle','Rounded square','Square','Diamond']],
      ['quoteRingStyle','Portrait ring',['Glow','Steady','Shimmer','Pulse','Off']],
      ['quoteRingColor','Ring color','#ffffff'],
      range('quoteRingBrightness','Ring brightness',0,1,.9),
      range('quoteRingGlow','Ring glow',0,1,.65),
      range('quoteRingSpeed','Ring animation speed',0,3,1),
      range('quoteStart','Quote start',0,.95,.18),range('quoteDuration','Quote duration',.05,1,.64),
      range('quoteFont','Quote size',.024,.075,.042),
      range('quoteBackdropOpacity','Background image visibility',0,1,.36),
      range('quoteVignette','Vignette opacity',0,1,.88),range('quoteReach','Vignette reach',.05,.95,.70)
    ],
    'heavy-elliptical-vignette': [
      ['thrillerBackdrop','Background look',Object.keys(thrillerBackgrounds)],
      photo('thrillerImage','Replace background image'),
      ['thrillerMotion','Camera motion',['Slow push','Lateral drift','Handheld drift','Focus pulse','Still']],
      ['thrillerDirection','Drift direction',['Left to right','Right to left']],
      range('thrillerSpeed','Motion speed',.1,3,.72,.05),
      range('thrillerZoom','Camera zoom',1,1.5,1.12,.01),
      range('thrillerFocusX','Focus center X',0,1,.5),range('thrillerFocusY','Focus center Y',0,1,.48),
      range('thrillerFocusSize','Clear focus area',.12,.95,.48),
      range('thrillerFeather','Vignette feather',.05,.95,.52),
      ['thrillerTint','Shadow tint','#030711'],
      range('thrillerDarkness','Edge darkness',0,1,.84),
      range('thrillerGrain','Film grain',0,.5,.08),
      ['thrillerTitle','Optional headline',''],['thrillerCaption','Optional caption',''],
      ['thrillerTextColor','Overlay text color','#f5f0e6']
    ],
    'background-handoff': [
      photo('firstBackground','Opening background'),photo('nextBackground','Revealed background'),
      photo('handoffSubject','Foreground cutout'),
      ['revealStyle','Background transition',['Wipe','Ink spread','Crossfade','Slide','Iris']],
      ['revealDirection','Reveal direction',['Top to bottom','Bottom to top','Left to right','Right to left']],
      range('revealStart','Reveal start',0,.9,.32),range('revealLength','Reveal duration',.05,.9,.42),
      range('handoffZoom','Zoom amount',0,.35,.08),
      ['handoffZoomTarget','Zoom layer',['Background','Cutout','Both']],
      ['handoffZoomDirection','Zoom direction',['In','Out']],
      range('handoffZoomStart','Zoom start',0,.95,0),range('handoffZoomLength','Zoom duration',.05,1,1),
      ['handoffDust','Dust overlay',['On','Off']],photo('handoffDustTexture','Custom dust texture'),
      ['handoffDustMotion','Dust motion',['Float','Fall','Rise','Flicker']],
      range('handoffDustSpeed','Dust speed',0,3,.65),range('handoffDustAmount','Dust visibility',0,1,.22),
      range('handoffDustStart','Dust appears at',0,.95,0),
      ['handoffVignetteColor','Vignette color','#000000'],
      range('handoffVignette','Vignette opacity',0,1,.32),range('handoffVignetteReach','Vignette reach',.05,.95,.38),
      range('handoffSubjectOpacity','Foreground opacity',0,1,1),
      range('handoffSubjectScale','Foreground scale',.15,1.5,.74),
      range('handoffSubjectX','Foreground horizontal position',0,1,.50),
      range('handoffSubjectY','Foreground vertical position',0,1,.60)
    ],
    'grunge-text': [
      ['grungeTitle','Text','BRONZE'],
      ['grungeLook','Text style',Object.keys(grungeLooks)],
      ['grungeTypeface','Typeface',['Match style','Caveat','Cinzel','Oswald','Impact','Georgia','Montserrat','Courier New']],
      ['grungeBackdrop','Background',['Match style',...Object.keys(grungeBackdrops),'Solid color','Custom image','Transparent']],
      photo('grungeBackgroundImage','Custom background image'),
      ['grungeBackgroundColor','Background color','#161313'],
      ['grungeFill','Letter fill',['Match style','Solid color','Image or video','Moving light']],
      ['grungeMedia','Image or video clipped inside text','media',null,null,''],
      ['grungeTextColor','Custom text color','#bd8149'],
      ['grungeMotion','Text entrance',['Fade','Scale','Wipe','Press','Static']],
      range('grungeEntrance','Entrance duration',.15,2,.65),
      range('grungeSize','Text size',.10,.58,.29),
      range('grungeAngle','Text angle',-45,45,0,1),
      range('grungeX','Text center X',0,1,.5),range('grungeY','Text center Y',0,1,.5),
      range('grungeWear','Distress',0,1,.58),range('grungeRelief','Relief depth',0,1,.55),
      range('grungeMediaZoom','Fill zoom',1,3,1),
      range('grungeMediaX','Fill horizontal offset',-.5,.5,0),
      range('grungeMediaY','Fill vertical offset',-.5,.5,0),
      range('grungeMediaSpeed','Fill motion speed',0,3,1),
      range('grungeVignette','Background vignette',0,1,.32)
    ],
    'newspaper-3d': [
      ['clippingsLayout','Composition',['Torn clippings','Folded newspaper','Evidence spread','Front-page feature','Diagonal stack']],
      photo('clippingBackdrop','Scene background'),photo('clippingOne','First clipping image'),
      photo('clippingTwo','Second clipping image'),photo('clippingThree','Third clipping image'),
      photo('foldedEdition','Folded newspaper image'),
      ['clippingEntrance','Entrance animation',['One by one','All simultaneously','Tilted cascade','Already visible']],
      ['clippingMotion','Clipping motion',['Camera glide','3D tilt & push','Scatter and settle','Flutter','Turntable','Stack fan','Still']],
      range('clippingStagger','Stagger delay',.04,.45,.18,.01),
      range('clippingSpeed','Motion speed',.1,3,1,.05),
      range('clippingStrength','Motion strength',0,1,.75),
      range('clippingTilt','3D tilt angle (deg)',-40,40,8,1),
      range('clippingBend','Paper bend',0,1,.55),
      range('clippingSpread','Clipping spread',.3,1.6,1),
      range('clippingScale','Paper size',.5,1.4,1),
      range('clippingZoom','Camera zoom',.7,1.5,1.06),
      range('clippingShadow','3D drop shadow',0,1,.65),
      range('clippingYaw','Camera yaw',-.65,.65,-.15),
      range('clippingPitch','Camera pitch',-.5,.5,.12)
    ],
    'mask-reveal': [
      photo('irisStreet','Opening image'),photo('irisLandscape','Revealed image'),
      ['irisShape','Mask shape',['Circle','Star','Diamond','Rounded square','Hexagon','Oval']],
      ['irisEasing','Opening motion',['Smooth','Linear','Ease in','Ease out']],
      range('irisDuration','Clip duration (seconds)',2,12,4,.1),
      range('irisStart','Opening starts (%)',0,70,8,1),
      range('irisEnd','Opening finishes (%)',15,100,88,1),
      range('irisInitial','Initial opening (%)',0,35,0,1),
      range('irisCenterX','Mask center X',0,1,.5),
      range('irisCenterY','Mask center Y',0,1,.5),
      range('irisRotation','Shape rotation (degrees)',-180,180,0,1),
      range('irisStarPoints','Star points',3,12,5,1),
      range('irisEdge','Edge width',0,12,0,1),
      ['irisEdgeColor','Edge color','#ffffff']
    ],
    'screen-blur': [
      ['recording','Screen image or video','media',null,null,''],
      ['recordingFrame','Window frame',['On','Off']],
      ['recordingHud','Recording indicator',['On','Off']],
      ['focusLens','Focus lens',['On','Off']],
      ['screenMotion','Window motion',['3D drift','Push in','Pull back','Slide across','Static']],
      range('screenMotionAmount','Window motion strength',0,1,.42),
      range('screenMotionSpeed','Window motion speed',.1,3,.85),
      ['focusShape','Focus shape',['Rounded rectangle','Rectangle','Circle','Oval','Diamond']],
      ['focusMotion','Focus motion',['Static','Horizontal scan','Vertical scan','Orbit','Pulse']],
      range('focusTravel','Focus movement distance',0,.4,.16),
      range('focusSpeed','Focus motion speed',.1,4,1),
      range('focusAspect','Focus height / width',.25,1.5,.55),
      range('focusCorner','Focus corner radius',0,.1,.012),
      range('focusBlur','Focus area blur',0,30,0,.25),
      ['focusOutline','Focus outline color','#75d8ff'],
      range('focusOutlineWidth','Focus outline width',0,.02,.0025,.0005),
      ['screenBlurMotion','Blur animation',['Constant','Blur in','Blur out','Pulse']],
      range('screenBlurSpeed','Blur animation speed',.1,4,1),
      range('screenBlurOpacity','Background blur opacity',0,1,1),
      range('focusX','Focus position X',.15,.85,.62),
      range('focusY','Focus position Y',.16,.84,.52),
      range('focusSize','Focus size',.13,.5,.3),
      range('focusZoom','Focus magnification',1,2.5,1.32,.05),
      range('screenBlur','Background blur radius',0,60,6,.25)
    ],
    'map-pin-drop': [
      ['mapLook','Map look',['Terrain green','Blueprint blue','Political graphite','Atlas grid']],
      ['mapCountry','Destination country',mapCountries],
      ['mapOrigin','Origin country',['Default location',...mapCountries.filter(name=>name!=='None')]],
      ['mapOriginHighlight','Highlight origin',['Off','On']],
      ['mapOriginFill','Origin highlight color','#54d8c9'],
      ['mapRouteMode','Route setup',['Country stops','Manual coordinates']],
      ['mapStopCount','Number of intermediate stops',['0','1','2','3','4']],
      ...[1,2,3,4].map(index=>['mapVia'+index,'Intermediate country '+index,['None',...mapCountries.filter(name=>name!=='None')]]),
      ...[1,2,3,4,5].map(index=>['mapLeg'+index,'Leg '+index+' transition',routeMotions]),
      ['mapSceneMotion','Map scene motion',['None','Glide to another map','Backdrop zoom out','Opposing parallax']],
      ['mapNextLook','Second map look',['Blueprint blue','Terrain green','Political graphite','Atlas grid']],
      ['mapNextCountry','Second map highlight',mapCountries],
      ['mapGlideDirection','Motion direction',['Right to left','Left to right','Top to bottom','Bottom to top']],
      range('mapMotionStart','Motion start',0,.95,.56),
      range('mapMotionLength','Motion duration',.05,1,.38),
      range('mapMotionAmount','Parallax strength',0,1,.32),
      ['countryFill','Country fill','#e98c48'],['countryBorder','Country outline','#ffd299'],
      ['mapBorders','Country borders',['On','Off']],['mapLabels','Place labels',['On','Off']],
      ['mapWater','Ocean motion',['On','Off']],['mapClouds','Drifting clouds',['Off','On']],
      ['pinLook','3D pin style',['Glass ball','Map marker','Brass tack']],['pinTint','Pin color','#eb412d'],
      ['pinAction','Pin motion',['Drop and travel','Drop at destination','Stay at destination']],
      range('mapPinSize','Pin size',.05,.23,.14),
      range('mapTravelSpeed','Travel speed',.55,2.5,1,.05),
      ['mapStops','Route waypoints (lat, lon; …)','40.713, -74.006; 51.507, -0.128; 50.450, 30.523'],
      ['mapDestinationMode','Pin destination',['Selected country','Manual waypoints']],
      ['mapDestination','Manual destination label','Kyiv, Ukraine'],
      ['mapRouteStyle','Route line',['Dashed','Solid','Dotted','Off']],['mapRouteColor','Route color','#ffc075'],
      range('mapRouteCurve','Route arch',0,.2,.07),
      range('mapZoom','Map zoom',1,3,1,.05),range('mapCenterX','Map center X',0,1,.5),range('mapCenterY','Map center Y',0,1,.45)
    ],
    'classified-stamp': [
      ['paperStyle','Document paper',Object.keys(classifiedPapers)],
      ['backdrop','Desk background',Object.keys(classifiedDesks)],
      photo('deskImage','Custom desk image'),photo('filePhoto','Evidence photo'),
      ['fileHeading','Document title','INTELLIGENCE BRIEF'],
      ['fileReference','File reference','CASE FILE 04 / ARCHIVE COPY'],
      ['redactions','Document redactions',['On','Off']],
      ['stampText','Stamp label',['CLASSIFIED','TOP SECRET','REDACTED','CONFIDENTIAL','Custom']],
      ['customStamp','Custom stamp text',''],
      ['stampStyle','Stamp impression',['Distressed ink','Clean classic']],
      ['stampColor','Ink color','#b52323'],
      ['stampMotion','Stamp motion',['Horizontal glide','Vertical glide','Diagonal glide','Stamp press']],
      ['stampDirection','Entry direction',['Forward','Opposite']],
      range('stampSpeed','Motion speed',.55,2.5,1,.05),
      range('stampAngle','Stamp angle',-35,35,-12,1),
      range('stampSize','Stamp size',.32,.92,.75),
      range('stampX','Stamp position X',.25,.75,.5),
      range('stampY','Stamp position Y',.25,.8,.61),
      range('stampOpacity','Ink opacity',.25,1,.9)
    ],
    'ink-recede': [
      photo('incoming','Image revealed underneath'),
      ['inkPreset','Ink palette',['Custom','Sumi Black','Sepia Wash','Crimson Ink','Midnight Indigo','Toxic Emerald','Royal Violet']],
      ['inkColor','Ink color','#0b0a0c'],
      ['inkEdgeColor','Wet edge color','#4a3228'],
      ['inkRetreat','Retreat pattern',['Broken pools','Center pull','Drain to one side','Middle to left','Middle to right','Both sides recede','Edges inward','Top & bottom split']],
      ['inkDirection','Drain toward',['Bottom','Top','Left','Right']],
      ['inkPlayback','Playback',['Recede out','Bleed in']],
      ['inkEase','Motion curve',['Smooth','Snap out','Slow drift','Linear']],
      range('inkStart','Start hold',0,.35,.1),
      range('inkSpeed','Retreat speed',.25,3,1,.05),
      range('inkOpacity','Ink opacity',.2,1,1,.02),
      range('inkBreakup','Edge breakup',0,1,.68),
      range('inkGrain','Pigment grain',0,1,.35),
      range('inkWetEdge','Wet edge strength',0,1,.55),
      ['inkOverlay','Overlay effect',['None','Clouds','Raining clouds','Fog']],
      range('inkOverlayAmount','Overlay intensity',0,1,.65)
    ],
    'paper-cutout-transitions': [
      ['style','Paper cutout',Object.keys(paperCuts)],
      photo('outgoing','Outgoing image on paper'),photo('incoming','Image revealed underneath'),
      ['direction','Direction',['As designed','Opposite','Quarter turn']],
      ['tone','Paper tone',['Original','Warm cream','Cool gray']],
      ['paperMotion','Paper motion',['Match paper style',...new Set([...Object.values(paperMotions),'Procedural curl','Procedural spread','Rolling scroll','Paper recede'])]],
      range('paperSpeed','Motion speed',.35,2.5,1,.05),
      ['paperPlayback','Playback direction',['Forward','Reverse']],
      ['peelFrom','Peel starts at',['Top','Bottom','Left','Right']],
      range('paperCurl','Curl size',.02,.23,.105),
      range('paperLift','Corner lift',0,1,.65),
      range('growthX','Spread origin X',0,1,.5),
      range('growthY','Spread origin Y',0,1,.5),
      range('paperRoughness','Edge irregularity',0,1,.65),
      range('cutAt','Reveal point',.28,.72,.48),
      range('width','Paper motion duration',.24,1,.74),
      range('shadow','Edge shadow',0,1,.55)
    ],
    'teleport-glitch': [
      photo('subject','Subject cutout'),photo('outgoing','Outgoing scene'),photo('incoming','Incoming scene'),
      ['headline','Optional title',''],['font','Title font',['Inter','Georgia','Courier New']],['textColor','Title color','#ffffff'],
      ['direction','Teleport direction',['Center pop','From left','From right','From above','From below']],
      range('speed','Teleport speed',.4,3,1,.05),range('scale','Subject scale',.35,1.5,.9),
      range('x','Subject position X',.1,.9,.5),range('y','Subject position Y',.1,.9,.52),
      range('glitch','Glitch intensity',0,1,.65),range('split','RGB separation',0,.08,.025),
      ['flashStyle','Impact flash',['White','Accent','Off']],['accent','Flash color','#56e8ff'],
      range('hold','Settle hold',0,1,.45),range('grain','Digital noise',0,1,.35),['sound','Impact sound',['On','Off']]
    ],
    split: [
      ['comparisonStyle','Comparison style',['Split Reveal','Side by side','Crossfade']],
      ['handle','Divider chevrons',['Off','On']], ['dragTarget','On-stage drag edits',['Start','End']],
      photo('left', 'First image'), photo('right', 'Second image'),
      ['direction','Divider direction',['Left to right','Right to left','Top to bottom','Bottom to top','Diagonal']],
      range('angle','Diagonal angle',-85,85,35,1), range('start','Start position',0,1,.13),range('end','End position',0,1,.87),
      range('delay','Sweep delay',0,.9,.08),range('speed','Sweep speed',.15,4,1),
      range('leftContrast','First image contrast',.3,2,1.15),range('rightContrast','Second image contrast',.3,2,1.04),
      opacity('gray','First image monochrome',1), opacity('shade','Vignette strength',.25),
      ['shadeColor','Vignette color','#03050a'],['lineColor','Divider color','#bce8ff'],range('line','Divider width',0,8,2,1)
    ],
    receipt: [
      ['style','Paper style',['Rolled thermal photo','Curled invoice photo',...Object.keys(paperStock),'Receipt','Document','Invoice']], photo('paperImage','Receipt or document screenshot'),
      ['textMotion','Text entrance',['Line by line','Type on','Fade in','Static']], range('printSpeed','Print speed',.25,4,1), range('textSize','Text size',.035,.09,.055), ['font','Paper font',['Courier New','Arial','Georgia']],
      ['heading','Paper heading','GROCERY MART'], ['body','Lines separated by |','Organic milk  $6.99 | Avocados  $4.50 | Sourdough  $7.25 | TOTAL  $18.74'],
      ['paperColor','Paper color','#f5e9d2'], ['ink','Ink color','#241e1b'],
      ['motion','Paper motion',['Match paper style','Static','Flutter','Float','Curl','Wind gust','Still']], range('wind','Wind direction',-1,1,.35), range('travel','Motion distance',0,1,.5),
      range('speed','Motion speed',0,4,1),range('bend','Paper bend',0,1,.58),range('grain','Paper grain',0,1,.42),range('size','Paper size',.4,1.35,.88)
    ],
    imessage: [
      ['layout','Layout',['Floating phone','Flat thread']], range('phoneZoom','Phone zoom',.7,1.55,1), range('phoneYaw','Phone Y rotation',-40,40,18,1),range('punchStrength','Screen punch zoom',0,1,.45),range('punchAt','Screen punch timing',0,1,.58), ['motion','Phone motion',['Straighten and descend','Full spin','Slanted hold','Zoom punch','Still'], range('turns','Spin turns',-3,3,1,1)],
      ['environment','Outside the phone',['Dark fog','Transparent']], range('slant','Phone slant',-30,30,-15,1),
      ['name','Contact name','Insider Source'], ['initial','Avatar letter','I'],photo('avatar','Avatar photo'), ['avatarMode','Contact avatar',['Portrait','Initials']],
      ['messages','Messages separated by |','hey, are you up? | look at institutional inflow right now | already positioned before the announcement | send me the filing PDF'],
      ['bgColor','Background color','#f3f3f6'],['avatarColor','Avatar color','#5365ef'],
      ['incoming','Incoming bubble color','#e4e4e9'],['outgoing','Outgoing bubble color','#067cff'],
      ['font','Message font',['Arial','Helvetica','Courier New','Georgia']],['textColor','Incoming text color','#17202d'],['replyColor','Outgoing text color','#ffffff'],
      ['pill','Bubble style',['Rounded','Compact','Square']],range('speed','Message speed',.25,4,1),range('size','Text size',.025,.06,.033)
    ],
    typewriter: [
      photo('paperImage','Document image'), ['paperStyle','Sheet style',[...Object.keys(paperStock),'Warm stock','White stock','Aged letter','Document image']], range('keyMotion','Key movement',0,1,.75),
      ['text','Text','The letter arrived at midnight…'],['look','Typewriter view',[...Object.keys(typewriterPoses),'Typing card','Black fog','Transparent']],
      ['direction','Typing direction',['Left to right','Right to left','Word by word']], ['cursor','Cursor',['On','Off']],
      ['font','Font',['Courier New','Georgia','IBM Plex Mono','Arial']], range('size','Type size',.023,.09,.045),
      range('speed','Typing speed',.25,4,1),range('bend','Paper curl',0,1,.45),range('grain','Paper grain',0,1,.45),
      ['paperColor','Paper color','#efe3c6'], ['progressColor','Progress bar color','#e0ad68'], ['cardProgress','Progress bar',['Show','Hide']],['ink','Ink color','#29231e'], ['paperMotion','Paper motion',['Carriage feed','Static','Match paper style','Feed and zoom','Wind lift','Corner uncurl','Soft ripple','Hold']],
      range('feedAt','Paper feed start',.35,.9,.7)
    ],
    hormozi: [
      photo('image','Replace speaker image'),['text','Caption text','NEVER TRADE YOUR TIME FOR MONEY'],
      ['look','Backdrop',['Nature image','Speaker image','Black fog','Transparent']],
      ['entrance','Caption entrance',['Rise and zoom','Fade in','Slide left','Static']], ['silhouette','Cutout appearance',['Photo','Silhouette']], ['silhouetteColor','Silhouette color','#101521'],
      ['subject','Foreground effect',['Worried subject','Money burst','None']],photo('cutout','Replace foreground cutout'),
      ['color','Caption color','#ffffff'],['accent','Active word color','#ffe047'],['highlight','Highlight style',['Text','Block','Underline','Off']],
      range('size','Caption size',.03,.1,.066),range('speed','Highlight speed',.25,3,1),range('y','Caption height',.15,.92,.76)
    ],
    'subject-25d-parallax': [
      ['scenario','Scene preset',['Rainy street','Testimony reveal']],
      photo('subjectImage', 'Subject cutout'), ['silhouette','Cutout appearance',['Photo','Silhouette']], ['silhouetteColor','Silhouette color','#101521'], photo('backdropImage', 'Backdrop image'), photo('handoffImage','Second subject backdrop'), ['handoffBackdrop','Second backdrop transition',['Crossfade','Cut','Keep first backdrop']], photo('nextImage', 'Next scene image'),
      ['title', 'First background title', 'MAGNATES'], ['subtitle', 'Second background title', 'EXPOSED'],
      ['stamp', 'Chest stamp', 'THE SUBJECT'], range('stampSize','Chest stamp size',.05,.18,.125), ['stampColor', 'Stamp color', '#ff443e'],
      ['titleMotion', 'Title entrance', ['Slide down', 'Fade in', 'Word by word']],
      range('overlap', 'Title overlap', 0, .5, .16), range('stampAt', 'Stamp timing', .15, .75, .39),
      opacity('subjectOpacity', 'Subject opacity'), range('glow', 'Cutout glow radius', 0, 50, 0, 1),
      ['glowColor', 'Cutout glow color', '#7addff'], range('shimmer', 'Cutout shimmer speed', 0, 8, 0),
      range('titleGlow', 'Title glow radius', 0, 35, 0, 1), ['titleGlowColor', 'Title glow color', '#82c9ff'], opacity('backdropOpacity', 'Backdrop opacity'),
      opacity('fog', 'Fog around subject', .72), range('fogDepth', 'Fog depth', 0, 1, .48),
      range('fogSpeed', 'Fog speed', 0, 4, .65), ['fogColor', 'Fog color', '#7191a6'],
      range('exitAt', 'Reverse exit timing', .55, .9, .74)
    ],
    zoom: [
      photo('device', 'Replace product image'), ['stageColor', 'Stage light color', '#3273b5'],
      ['motion', 'Product movement', ['Orbit', 'Rock', 'Turntable', 'Still']],
      range('speed', 'Spin speed', 0, 4, 1), range('angle', 'Spin angle', 0, 180, 50, 1),
      range('tilt', 'Product roll', -40, 40, 0, 1), range('size', 'Product size', .4, 1.4, .85),
      range('push', 'Zoom amount', 0, .65, .23), opacity('productOpacity', 'Product opacity'),
      opacity('depth', 'Stage layer depth', .55)
    ],
    'kinetic-decode-typewriter': [
      ['title', 'Decode text', 'THE TRUTH IS IN THE DETAILS'],
      ['backdrop', 'Backdrop', ['Black fog', 'Archival dossier', 'Solid black']],
      ['motion', 'Text animation', ['Scramble', 'Typewriter', 'Slide up', 'Focus pull']],
      range('size', 'Text size', .035, .17, .086), range('speed', 'Decode speed', .25, 3, 1),
      opacity('fog', 'Fog strength', .5), range('fogSpeed', 'Fog speed', 0, 3, .55),
      ['color', 'Text color', '#f4f7fb'], ['fogColor', 'Fog color', '#536687']
    ],
    'cyber-glitch-pass': [
      photo('image', 'Replace glitch image'), ['motion', 'Glitch motion', ['Burst', 'Wave', 'Scan', 'Stutter']],
      range('speed', 'Glitch speed', .1, 4, 1), range('split', 'Channel separation', 0, .1, .025),
      opacity('strength', 'Glitch opacity', .55), ['red', 'First channel color', '#ff204b'], ['blue', 'Second channel color', '#28dbff'],
      opacity('imageOpacity', 'Image opacity')
    ],
    'light-rays-lens-leaks': [
      ['lightType', 'Light type', ['Lens leak & rays', 'Laser', 'Laser fan', 'Projector', 'Window sunlight', 'Stage spotlight', 'Soft daylight']],
      ['scenePreset', 'Scene image', ['Auto (by light type)', 'Twilight sailboat', 'Foggy castle', 'Coastal lighthouse']],
      photo('image', 'Replace scene image'), ['beamOnly', 'Transparent light overlay', ['Off', 'On']],
      opacity('seaMotion', 'Sea motion strength', .65), opacity('skyMotion', 'Sky motion strength', .45),
      ['motion', 'Beam motion', ['Classic sweep', 'Still', 'Sweep', 'Orbit', 'Pulse', 'Rotate clockwise', 'Rotate counterclockwise']],
      ['aim', 'Beam direction', ['Custom angle', 'Right', 'Down right', 'Down', 'Down left', 'Left', 'Up left', 'Up', 'Up right']],
      range('sweepRange', 'Sweep range (degrees)', 0, 180, 28, 1),
      ['projectorProp', 'Projector cutout', ['Off', 'On']],
      ['windowCoverage', 'Window illumination', ['Shafts and cast', 'Shafts only', 'Cast only']],
      ['windowPanes', 'Lit window panes', ['All panes', 'Left panes', 'Right panes', 'Upper panes', 'Lower panes', 'Single pane']],
      opacity('windowCast', 'Window cast strength', .65),
      range('windowCastDistance', 'Window cast distance', .07, 1.4, .28),
      range('windowCastSize', 'Window cast size', .1, 1.6, .55),
      ['color', 'Orb / beam color', '#fb923c'], ['orbMidColor', 'Orb mid color', '#f43f5e'], ['orbOuterColor', 'Orb outer color', '#a855f7'],
      opacity('orbIntensity', 'Orb intensity', .92), range('orbSize', 'Orb size', .3, 1.8, .85),
      ['ray1Color', 'Conic ray 1', '#fde047'], ['ray2Color', 'Conic ray 2', '#f97316'], ['ray3Color', 'Conic ray 3', '#a855f7'],
      opacity('conicIntensity', 'Conic rays intensity', .65), range('conicSpeed', 'Conic rotation speed', 0, 4, 1),
      ['flare', 'Streak glow color', '#22d3ee'], ['streakCoreColor', 'Streak core color', '#ffffff'],
      opacity('streakIntensity', 'Streak intensity', .9), range('streakThickness', 'Streak thickness', .3, 3, 1),
      range('speed', 'Beam speed', 0, 5, 1), opacity('strength', 'Master intensity', .85),
      range('angle', 'Beam angle', -180, 180, 0, 1), range('span', 'Beam spread', .04, 1.5, .45),
      range('count', 'Laser fan beam count', 1, 20, 5, 1), range('reach', 'Beam reach', .1, 2, 1.1),
      range('x', 'Light origin X', 0, 1, .5), range('y', 'Light origin Y', 0, 1, .35),
      opacity('flareOpacity', 'Source glow', .72), opacity('imageOpacity', 'Image opacity')
    ],
    'magnates-media-printer-glitch-card': [
      ['room', 'Room preset', ['Original studio', 'Cool warehouse', 'Warm showroom', 'Gray cyclorama']],
      ['roomTint', 'Room tint', '#627d99'], opacity('tintAmount', 'Tint strength', 0),
      opacity('darkness', 'Room darkness', .12), opacity('keyLight', 'Key light', .35),
      opacity('vignette', 'Room vignette', .35),
      ['atmosphere', 'Room atmosphere', ['Clean', 'Soft haze', 'Overhead pool']],
      ['glitch', 'White glitch', ['Off', 'On']], opacity('glitchStrength', 'Glitch intensity', .55),
      ['card', 'Product card', ['On', 'Off']],
      ['productName', 'Product name', 'Wireless Color Printer', 'text'],
      ['productPrice', 'Product price', '$99.99', 'text'],
      photo('roomImage', 'Replace room plate'), photo('printerImage', 'Replace printer layer')
    ]
  };
  fields['split-reveal'] = fields.split.map(field => [...field]);
  for (const id of ['receipt','typewriter']) fields[id].push(...backdropFields);
  for (const [id, pose] of Object.entries(typewriterVariants)) {
    fields[id] = fields.typewriter.map(([key,label,spec,...rest]) =>
      key === 'look' ? [key,label,[pose,...spec.filter(value => value !== pose)],...rest] :
      key === 'sceneBackdrop' && id === 'typewriter-bronze-roll'
        ? [key,label,['Archive desk',...spec.filter(value => value !== 'Archive desk')],...rest]
        : [key,label,spec,...rest]);
  }
  fields.imessage.push(...backdropFields.map(([key,label,choices,...rest])=>
    key==='sceneBackdrop' ? [key,label,choices.filter(choice=>!['Black preview','Paper only'].includes(choice))] : [key,label,choices,...rest]));
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x*x*(3-2*x); };
  const cache = new Map();
  function loadImage(url) {
    if (!url) return;
    if (!cache.has(url)) {
      const asset = new Image();
      cache.set(url, asset);
      asset.addEventListener('load', () => {
        const tpl = window.topCustomizerState?.currentTpl;
        if (!tpl || !fields[tpl.id] || (window.topCustomizerState.isPlaying && tpl.id!=='newspaper-3d')) return;
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        if (root) window.MotionTemplateEffects?.step(stage, tpl.id, Number(root.dataset.time || 0));
      }, {once:true});
      asset.src = url;
    }
    return cache.get(url);
  }
  function image(ctx, url, w, h, {contain = false, scale = 1} = {}) {
    const asset = loadImage(url);
    if (!asset?.naturalWidth) return;
    const fit = (contain ? Math.min : Math.max)(w / asset.naturalWidth, h / asset.naturalHeight) * scale;
    const width = asset.naturalWidth * fit, height = asset.naturalHeight * fit;
    ctx.drawImage(asset, (w-width)/2, (h-height)/2, width, height);
  }
  let subjectLayer;
  function cutout(ctx, url, w, h, {scale, y = 0, color = ''}) {
    subjectLayer ||= document.createElement('canvas');
    subjectLayer.width = w; subjectLayer.height = h;
    const layer = subjectLayer.getContext('2d');
    layer.translate(0, y);
    image(layer, url, w, h, {contain: true, scale});
    layer.resetTransform();
    if (color) {
      layer.globalCompositeOperation = 'source-in';
      layer.fillStyle = color;
      layer.fillRect(0, 0, w, h);
    }
    layer.globalCompositeOperation = 'destination-in';
    const fade = layer.createLinearGradient(0, h*.67, 0, h*.91);
    fade.addColorStop(0, '#000'); fade.addColorStop(1, 'transparent');
    layer.fillStyle = fade;
    layer.fillRect(0, 0, w, h);
    ctx.drawImage(subjectLayer, 0, 0);
  }
  function glow(ctx, x, y, radius, color, strength) {
    if (strength <= 0) return;
    ctx.save(); ctx.globalAlpha *= strength;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
    ctx.restore();
  }
  function title(ctx, text, x, y, size, color, width) {
    ctx.fillStyle = color; ctx.font = `900 ${size}px Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y, width);
  }
  let sheet;
  function paper(ctx, w, h, c, seconds, paint) {
    sheet ||= document.createElement('canvas');
    sheet.width = Math.ceil(w); sheet.height = Math.ceil(h);
    const ink = sheet.getContext('2d');
    const stock = loadImage(c.stockImage);
    if (stock?.naturalWidth) ink.drawImage(stock,0,0,w,h);
    else {
      ink.fillStyle = c.paperColor; ink.fillRect(0,0,w,h);
      ink.fillStyle = '#322619'; ink.globalAlpha = c.grain * .25;
      for (let i=0;i<850;i++) ink.fillRect((i*.6180339%1)*w,(i*.83929%1)*h,1.25,1);
      ink.globalAlpha = 1;
    }
    paint(ink);
    if (stock?.naturalWidth) {
      ink.globalCompositeOperation = 'destination-in';
      ink.drawImage(stock,0,0,w,h);
      ink.globalCompositeOperation = 'source-over';
    }
    const clock = seconds * (c.speed ?? 1);
    const curve = c.bend * ((c.motion === 'Still' || c.motion === 'Static') ? 0 : .55+.45*Math.sin(clock*(c.motion==='Wind gust'?4.8:2)));
    const drift = c.motion==='Wind gust' ? (c.wind ?? .35)*w*curve*.25 : 0;
    const warp = u => {
      const y = h*u-(c.motion==='Curl'?h*curve*u*u*.11:0);
      const roller = c.roller;
      const depth = roller ? clamp((y - roller.y + roller.band) / roller.band) : 0;
      const squeeze = roller ? roller.curl * depth * depth : 0;
      return {
        x:drift*u*u+w*curve*(c.motion==='Curl'?u*u*.19:Math.sin(u*4+clock)*.085) + w*squeeze*.015,
        y:y-(roller ? roller.band*squeeze*.28 : 0),
        width:w*(1-squeeze*.03),
        shade:squeeze*.25
      };
    };
    const steps=64;
    ctx.save(); ctx.beginPath();
    for (let i=0;i<=steps;i++) {const p=warp(i/steps); ctx.lineTo(p.x,p.y);}
    for (let i=steps;i>=0;i--) {const p=warp(i/steps); ctx.lineTo(p.x+p.width,p.y);}
    ctx.closePath(); ctx.clip();
    for (let i=0;i<steps;i++) {
      const start=warp(i/steps),end=warp((i+1)/steps);
      ctx.drawImage(sheet,0,i*sheet.height/steps,sheet.width,sheet.height/steps,start.x,start.y,start.width,end.y-start.y+.8);
      if (start.shade > 0) {
        ctx.fillStyle = `rgba(46,33,24,${start.shade})`;
        ctx.fillRect(start.x,start.y,start.width,end.y-start.y+.3);
      }
      if (!stock?.naturalWidth) {
        ctx.fillStyle='rgba(62,49,28,'+(curve*(.06+.06*Math.cos(i/steps*5+clock)))+')';
        ctx.fillRect(start.x,start.y,w,end.y-start.y+.3);
      }
    }
    ctx.restore();
  }
  function frameForeground(ctx,w,h,c) {
    ctx.translate(w*(.5+c.viewX),h*(.5+c.viewY));
    ctx.scale(c.viewZoom,c.viewZoom);
    ctx.translate(-w*.5,-h*.5);
  }
  const paperOnly = c => c.paperOverlay || ['Black preview','Paper only'].includes(c.sceneBackdrop);
  function drawBackdrop(ctx,w,h,c,defaultImage) {
    if (paperOnly(c) || c.foregroundPass) return;
    const url=c.sceneImage || backdropPhotos[c.sceneBackdrop] || defaultImage;
    if (url) {
      ctx.save(); ctx.filter=`blur(${c.backdropBlur}px)`;
      image(ctx,url,w,h,{scale:1.06}); ctx.restore();
      ctx.fillStyle='rgba(4,5,9,.38)'; ctx.fillRect(0,0,w,h);
    }
    if (c.sceneBackdrop!=='Transparent') glow(ctx,w*.50,h*.49,w*.63,c.lightColor,c.lightOpacity);
  }
  function stockMotion(style) {
    if (/scroll|rolled|curled/i.test(style)) return 'Curl';
    if (/fold|flying|bowed/i.test(style)) return 'Wind gust';
    if (/binder|clipped/i.test(style)) return 'Flutter';
    return 'Float';
  }
  function drawDocumentScene(ctx,w,h,tpl,c,seconds,time,stage) {
    if ((tpl.id === 'split' || tpl.id === 'split-reveal')) {
      const srcLeft = c.left || c.right || '/cinematic_split_scene.jpg';
      const srcRight = c.right || c.left || '/cinematic_split_scene.jpg';
      const comparisonStyle = c.comparisonStyle || 'Split Reveal';
      const angle = ({'Left to right':0,'Right to left':180,'Top to bottom':90,'Bottom to top':-90,Diagonal:c.angle})[c.direction] * Math.PI/180;
      const nx=Math.cos(angle), ny=Math.sin(angle), r=Math.hypot(w,h);
      const span=Math.abs(nx)*w+Math.abs(ny)*h;
      const p=c.start+(c.end-c.start)*smooth((time-c.delay)*c.speed*1.5);
      const x=w/2+(p-.5)*span*nx, y=h/2+(p-.5)*span*ny;
      if (comparisonStyle === 'Side by side') {
        ctx.save(); ctx.beginPath(); ctx.rect(0,0,w/2,h); ctx.clip();
        ctx.filter=`contrast(${c.leftContrast}) grayscale(${c.gray})`; image(ctx,srcLeft,w/2,h);
        ctx.restore();
        ctx.save(); ctx.translate(w/2,0); ctx.beginPath(); ctx.rect(0,0,w/2,h); ctx.clip();
        ctx.filter=`contrast(${c.rightContrast})`; image(ctx,srcRight,w/2,h);
        ctx.restore();
        if (c.line>0) {
          ctx.strokeStyle=c.lineColor; ctx.lineWidth=c.line;
          ctx.beginPath(); ctx.moveTo(w/2,0); ctx.lineTo(w/2,h); ctx.stroke();
        }
      } else if (comparisonStyle === 'Crossfade') {
        ctx.save(); ctx.filter=`contrast(${c.leftContrast}) grayscale(${c.gray})`; stage(srcLeft); ctx.restore();
        ctx.save(); ctx.globalAlpha=smooth((time-c.delay)*c.speed*1.5);
        ctx.filter=`contrast(${c.rightContrast})`; stage(srcRight); ctx.restore();
      } else {
        ctx.save(); ctx.filter = `contrast(${c.rightContrast})`; stage(srcRight); ctx.restore();
        ctx.save(); ctx.beginPath();
        ctx.moveTo(x-ny*r,y+nx*r); ctx.lineTo(x+ny*r,y-nx*r);
        ctx.lineTo(x+ny*r-nx*r*2,y-nx*r-ny*r*2); ctx.lineTo(x-ny*r-nx*r*2,y+nx*r-ny*r*2);
        ctx.closePath(); ctx.clip();
        ctx.filter=`contrast(${c.leftContrast}) grayscale(${c.gray})`; stage(srcLeft);
        ctx.restore();
        if (c.line>0) {
          ctx.strokeStyle=c.lineColor; ctx.lineWidth=c.line;
          ctx.beginPath(); ctx.moveTo(x-ny*r,y+nx*r); ctx.lineTo(x+ny*r,y-nx*r); ctx.stroke();
        }
        if (c.handle === 'On') {
          const handleRadius = h*.027;
          ctx.beginPath(); ctx.arc(x,y,handleRadius,0,2*Math.PI); ctx.fillStyle='#17283e'; ctx.fill();
          ctx.strokeStyle=c.lineColor; ctx.lineWidth=1.4; ctx.stroke();
          ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
          for (const sign of [-1,1]) {
            ctx.beginPath(); ctx.moveTo(sign*handleRadius*.23,-handleRadius*.29); ctx.lineTo(sign*handleRadius*.51,0);
            ctx.lineTo(sign*handleRadius*.23,handleRadius*.29); ctx.stroke();
          }
          ctx.restore();
        }
      }
      const vignette=ctx.createRadialGradient(w/2,h/2,h*.14,w/2,h/2,w*.64);
      vignette.addColorStop(0,'transparent'); vignette.addColorStop(1,c.shadeColor);
      ctx.globalAlpha=c.shade; ctx.fillStyle=vignette; ctx.fillRect(0,0,w,h);
    } else if (tpl.id === 'receipt') {
      drawBackdrop(ctx,w,h,c);
      if (c.backdropPass) return;
      frameForeground(ctx,w,h,c);
      if (c.motion==='Match paper style') c={...c,motion:stockMotion(c.style)};
      const photo = receiptPhotos[c.style];
      for (const file of Object.values(receiptPhotos)) loadImage(base+file);
      const receiptImage = c.paperImage || (photo && base+photo);
      const asset = loadImage(receiptImage);
      if (asset?.naturalWidth) {
        const isStatic = c.motion === 'Static';
        const clock = seconds*c.speed;
        const strength = (isStatic || c.motion==='Still')?0:Math.max(0.35, c.travel);
        const frequency = c.motion==='Wind gust'?4.2:c.motion==='Flutter'?3.1:1.9;
        const sway = Math.sin(clock*frequency)*strength;
        const bob = Math.cos(clock*1.4)*strength;
        const enter = isStatic ? 1 : smooth(time * 2.2);
        const zoom = (isStatic ? 1.0 : (0.94 + enter * 0.08 + time * 0.06)) * c.size;
        const fit = Math.min(w*.82/asset.width,h*.94/asset.height)*zoom;
        const pw = asset.width*fit, ph = asset.height*fit;
        ctx.translate(w*.5+h*.18*c.wind*sway,h*(.5+(isStatic ? 0 : .05*bob+(1-enter)*.06)));
        ctx.rotate(isStatic ? 0 : (sway*(c.motion==='Wind gust'?.32:.14) + (1-enter)*-.05));
        ctx.translate(-pw/2,-ph/2);
        paper(ctx,pw,ph,{...c,stockImage:receiptImage},seconds,ink=>{
          if (c.paperImage || !photo.startsWith('paper-')) return;
          const lines = [c.heading,...c.body.split('|')].slice(0,7);
          ink.font = `600 ${pw*c.textSize}px "${c.font}", monospace`;
          ink.textAlign = 'center'; ink.fillStyle = c.ink;
          lines.forEach((line,i) => {
            const p = c.textMotion==='Static' ? 1 : clamp(time*c.printSpeed*1.9*lines.length-i);
            ink.globalAlpha = c.textMotion==='Fade in' ? p : Number(p>0);
            ink.fillText(c.textMotion==='Type on' ? Array.from(line).slice(0,Math.ceil(p*line.length)).join('') : line.trim(),pw*.5,ph*(.28+i*.071),pw*.68);
          });
          ink.globalAlpha = 1;
        });
        return;
      }
      const pw=h*(c.style==='Receipt'?.51:.78)*c.size, ph=h*.91*c.size;
      const move=(c.motion==='Still'||c.motion==='Static')?0:Math.sin(seconds*c.speed*(c.motion==='Wind gust'?4:1.7))*c.travel*2;
      ctx.translate((w-pw)/2,(h-ph)/2+move*h*.035);
      ctx.rotate(move*.045);
      paper(ctx,pw,ph,c,seconds,ink=>{
        ink.font=`700 ${pw*.077}px monospace`; ink.fillStyle=c.ink; ink.textAlign='center';
        ink.fillText(c.heading,pw/2,ph*.14,pw*.88);
        if (c.style==='Invoice') {
          ink.fillRect(pw*.08,ph*.21,pw*.84,2);
          ink.font = `600 ${pw*.065}px sans-serif`;
          ink.fillText('INVOICE',pw/2,ph*.30,pw*.84);
        } else if (c.style==='Document') {
          ink.fillRect(pw*.08,ph*.20,pw*.84,2);
        }
        ink.textAlign='left'; ink.font=(pw*c.textSize)+'px '+c.font+', monospace';
        const lines=c.body.split('|').map(s=>s.trim());
        const phase = clamp(time*c.printSpeed*1.65);
        lines.forEach((line,i)=>{
          const p=c.textMotion==='Static'?1:clamp(phase*lines.length-i);
          if (p<=0) return;
          ink.globalAlpha=c.textMotion==='Fade in'?p:1;
          const text=c.textMotion==='Type on'?Array.from(line).slice(0,Math.ceil(p*line.length)).join(''):line;
          const y=ph*(c.style==='Invoice' ? .39+i*.105 : .29+i*.092);
          if (c.style==='Invoice') {
            ink.fillRect(pw*.08,y+ph*.022,pw*.84,1);
          }
          if (i===lines.length-1 && c.style!=='Document') ink.fillRect(pw*.08,y-ph*.06,pw*.84,1);
          ink.fillText(text,pw*.08,y,pw*.84);
        });
        ink.globalAlpha=1;
      });
    } else if (tpl.id === 'imessage') {
      drawBackdrop(ctx,w,h,c);
      frameForeground(ctx,w,h,c);
      const fullWidth=w, fullHeight=h;
      if (c.layout==='Floating phone') {
        if (c.environment==='Dark fog') glow(ctx,w*.5,h*.65,w*.62,'#364454',.75);
        const p=smooth(time*2.5);
        const tilt=c.motion==='Still'?0:c.motion==='Slanted hold'?c.slant:c.slant*(1-p);
        const punch=Math.exp(-((time-c.punchAt)**2)/.012);
        const scale=c.phoneZoom*(c.motion==='Zoom punch'?1+c.punchStrength*punch:1);
        w=h*.43; h*=.86;
        ctx.translate(fullWidth/2,fullHeight*(.5-(c.motion==='Straighten and descend'?(1-p)*.055:0)));
        ctx.rotate(tilt*Math.PI/180);
        const spinning = c.motion==='Full spin';
        const yaw = spinning ? 2*Math.PI*c.turns*smooth(time) : c.phoneYaw*Math.PI/180*(c.motion==='Straighten and descend'?1-p:1);
        ctx.transform(scale*Math.cos(yaw),scale*Math.sin(yaw)*.18,0,scale,0,0);
        ctx.translate(-w/2,-h/2);
        const depth = Math.sin(yaw)*18;
        ctx.fillStyle='#181b21';
        ctx.beginPath(); ctx.roundRect(-8+Math.min(0,depth),-8,w+16+Math.abs(depth),h+18,26); ctx.fill();
        const rim = ctx.createLinearGradient(0,0,w,0);
        rim.addColorStop(0,'#9b9ea3'); rim.addColorStop(.055,'#30343a');
        rim.addColorStop(.91,'#12151a'); rim.addColorStop(1,'#8b8e93');
        ctx.fillStyle=rim; ctx.beginPath(); ctx.roundRect(-8,-8,w+16,h+16,25); ctx.fill();
        if (spinning && Math.cos(yaw)<0) {
          ctx.fillStyle='#414854'; ctx.beginPath(); ctx.roundRect(0,0,w,h,18); ctx.fill();
          ctx.fillStyle='#23262f'; ctx.beginPath(); ctx.roundRect(w*.74,h*.036,w*.19,w*.19,8); ctx.fill();
          for (const y of [.073,.115]) {
            ctx.fillStyle='#080b10'; ctx.beginPath(); ctx.arc(w*.835,h*y,w*.045,0,7); ctx.fill();
          }
          return;
        }
        ctx.fillStyle='#060708'; ctx.beginPath(); ctx.roundRect(-4,-4,w+8,h+8,22); ctx.fill();
        ctx.beginPath(); ctx.roundRect(0,0,w,h,18); ctx.clip();
      }
      ctx.fillStyle=c.bgColor; ctx.fillRect(0,0,w,h);
      const phone = c.layout==='Floating phone';
      const ax = w*(phone ? .5 : .075);
      const ay = h*(phone ? .15 : .11);
      const radius = h*(phone ? .05 : .045);
      if (phone) {
        ctx.fillStyle='#08090b'; ctx.beginPath();
        ctx.roundRect(w*.33,h*.025,w*.34,h*.035,10); ctx.fill();
        ctx.font=`700 ${h*.022}px sans-serif`; ctx.textAlign='center';
        ctx.fillText('9:41',w*.15,h*.051);
        ctx.fillText('▰',w*.85,h*.051);
        ctx.fillText('‹',w*.085,h*.16);
        ctx.fillStyle='#15171b'; ctx.beginPath();
        ctx.roundRect(w*.33,h*.961,w*.34,h*.01,4); ctx.fill();
      }
      ctx.fillStyle=c.avatarColor; ctx.beginPath(); ctx.arc(ax,ay,radius,0,7); ctx.fill();
      const avatar = c.avatar || (c.avatarMode==='Portrait' ? base+'portrait.webp' : '');
      if (avatar) {
        ctx.save(); ctx.clip(); ctx.translate(ax-radius,ay-radius);
        image(ctx,avatar,radius*2,radius*2); ctx.restore();
      } else title(ctx,c.initial.slice(0,3),ax,ay,h*.039,'#fff',radius*2);
      ctx.font=`600 ${h*.033}px "${c.font||'Arial'}"`; ctx.fillStyle=c.textColor;
      ctx.textAlign=phone?'center':'left'; ctx.textBaseline='middle';
      ctx.fillText(c.name,phone ? ax : ax+radius+h*.013,phone ? h*.225 : ay,w*.74);
      const messages=c.messages.split('|').slice(0,6);
      messages.forEach((message,i)=>{
        const enter=smooth((time*c.speed-i*.14-.1)*9);
        if (!enter) return;
        ctx.save(); ctx.globalAlpha=enter;
        const out=i%2, size=c.size*h*(phone?.83:1);
        ctx.font=`${size}px "${c.font||'Arial'}"`;
        const words = message.trim().split(/\s+/);
        const rows = [];
        let line = '';
        for (const word of words) {
          const candidate = line ? line+' '+word : word;
          if (line && ctx.measureText(candidate).width>w*.7) { rows.push(line); line=word; }
          else line=candidate;
        }
        if (line) rows.push(line);
        const shown = rows.slice(0,2);
        const bw=Math.min(w*.85,Math.max(0,...shown.map(row=>ctx.measureText(row).width))+w*.1);
        const x=out?w*.95-bw:w*.05,y=h*((phone?.30:.25)+i*.104+.035*(1-enter));
        ctx.fillStyle=out?c.outgoing:c.incoming; ctx.beginPath();
        ctx.roundRect(x,y,bw,h*.095,c.pill==='Square'?3:c.pill==='Compact'?h*.018:h*.043);
        ctx.fill(); ctx.fillStyle=out?c.replyColor:c.textColor;
        ctx.textAlign='left'; ctx.textBaseline='middle';
        shown.forEach((row,index)=>ctx.fillText(row,x+w*.05,y+h*.048+(index-(shown.length-1)/2)*size*1.22,bw-w*.1));
        ctx.restore();
      });
    } else if (tpl.id === 'typewriter') {
      const overlay = c.paperOverlay || c.sceneBackdrop === 'Paper only';
      const pose = typewriterPoses[c.look];
      const machine = !overlay && !!pose;
      const card = overlay || c.look === 'Typing card';
      drawBackdrop(ctx,w,h,c,card && c.sceneBackdrop==='Studio' ? backdropPhotos['Archive desk'] : '');
      if (c.backdropPass) {
        if (machine) glow(ctx,w*.45,h*.45,w*.7,'#35404f',.65);
        return;
      }
      frameForeground(ctx,w,h,c);
      if (card) {
        const pw=w*.66, ph=h*.57;
        ctx.translate((w-pw)/2,(h-ph)/2);
        ctx.fillStyle=c.paperColor; ctx.fillRect(0,0,pw,ph);
        const cardStock = c.paperStyle==='Document image' ? c.paperImage : paperStock[c.paperStyle] && base+paperStock[c.paperStyle];
        if (cardStock) image(ctx,cardStock,pw,ph,{scale:1.02});
        paintTyping(ctx,pw,ph,c,time,seconds,true,true);
        if (c.cardProgress==='Show') {
          ctx.fillStyle='rgba(26,22,20,.20)'; ctx.fillRect(pw*.09,ph*.86,pw*.82,4);
          ctx.fillStyle=c.progressColor; ctx.fillRect(pw*.09,ph*.86,pw*.82*clamp(time*c.speed*1.8),4);
        }
        return;
      }
      if (c.paperMotion==='Match paper style') {
        const defaultMotion={
          'Photographic white sheet':'Corner uncurl','Bowed paper':'Soft ripple','Fabric fold paper':'Soft ripple',
          'Flying paper photo':'Wind lift','Parchment scroll':'Feed and zoom','Punched binder paper':'Carriage feed'
        };
        c={...c,paperMotion:defaultMotion[c.paperStyle] || 'Carriage feed'};
      }
      if (machine) {
        loadImage(base+'paper-stationery.webp');
        loadImage(base+'paper-corner.webp');
        loadImage(base+'typewriter-front.webp');
        loadImage(base+'typewriter-angle.webp');
      }
      if (!c.foregroundPass && c.look !== 'Transparent' && !(tpl.id==='imessage' && c.layout==='Floating phone' && c.environment==='Transparent')) glow(ctx,w*.45,h*.45,w*.7,'#35404f',.65);
      const isTypeStatic = (c.paperMotion==='Hold' || c.paperMotion==='Static');
      const lift=isTypeStatic?0:smooth((time-Math.min(c.feedAt,.45))/(1-Math.min(c.feedAt,.45)));
      const feed=c.paperMotion==='Feed and zoom'?lift:0;
      if (machine) {
        const pw=w*(pose.paperWidth+.43*feed),ph=h*(pose.paperHeight+.38*feed);
        ctx.save();
        const carriage = c.paperMotion === 'Carriage feed' ? typewriterCarriage(ctx, pw, ph, c, time) : null;
        const advance = carriage && pose.feed ? smooth(time * .95) * h * (pose.feed === 'roll' ? .12 : .075) : 0;
        const paperTop = h*(pose.paperTop-.04*feed)+(carriage?.y ?? 0)-advance
          -(c.paperMotion==='Wind lift'?lift*h*.24:0);
        ctx.translate((w-pw)/2+(carriage?.x ?? 0), paperTop);
        if (pose.skew) {
          ctx.translate(pw/2,0);
          ctx.transform(1, pose.skew, -.10, 1, 0, 0);
          ctx.translate(-pw/2,0);
        }
        if (c.paperMotion==='Wind lift') ctx.rotate(lift*.22);
        const paperColor=c.paperStyle==='White stock'?'#f8f8f2':c.paperStyle==='Aged letter'?'#d9c29a':c.paperColor;
        const stockImage = c.paperStyle==='Document image' ? c.paperImage : paperStock[c.paperStyle] && base+paperStock[c.paperStyle];
        const motion = c.paperMotion==='Soft ripple'?'Wind gust':c.paperMotion==='Wind lift'?'Flutter':(carriage || isTypeStatic)?'Still':'Curl';
        const bend=c.paperMotion==='Corner uncurl'?c.bend*(1-.9*smooth(time*1.7)):c.bend;
        const roller = {y:h*pose.roller-paperTop, band:h*.105, curl:pose.curl};
        paper(ctx,pw,ph,{...c,paperColor,stockImage,motion,bend,roller},seconds,ink=>{
          if (carriage) carriage.paint(ink, seconds);
          else paintTyping(ink,pw,ph,c,time,seconds,true);
        });
        ctx.restore();
        ctx.save(); ctx.translate(0,h*.265);
        const front = base+'typewriter-front.webp';
        const angle = base+'typewriter-angle.webp';
        const preferred = base+pose.asset;
        const alternative = pose.skew ? angle : front;
        const fallback = loadImage(preferred)?.naturalWidth ? preferred : alternative;
        if (loadImage(fallback)?.naturalWidth) {
          image(ctx,fallback,w,h,{contain:true,scale:.73});
        }
        const down = carriage ? carriage.strike : Math.sin((clamp(time*c.speed*1.25)*Array.from(c.text).length%1)*Math.PI)**8 * c.keyMotion;
        if (down > .01 && loadImage(fallback)?.naturalWidth) {
          const keyIndex = carriage ? carriage.keyIndex : Math.ceil(clamp(time*c.speed*1.25)*Array.from(c.text).length);
          const x=w*(.31+keyIndex%9*.042);
          ctx.globalAlpha *= down*.8;
          ctx.fillStyle='#160e0b'; ctx.beginPath(); ctx.ellipse(x,h*.803+down*3,w*.012,h*.007,0,0,7); ctx.fill();
        }
        ctx.restore();
      } else paintTyping(ctx,w,h,c,time,seconds,false);
    } else {
      if(c.look==='Nature image') stage('/assets/cinematic-motion/film-landscape.webp',.88,1+.12*smooth(time));
      if(c.look==='Speaker image') stage(c.image || base+'interview-depth-close.webp',.83);
      if(c.look==='Black fog') glow(ctx,w*.52,h*.45,w*.62,'#333d50',.7);
      const drawSubject = () => {
        cutout(ctx,c.cutout || base+'worried-cutout.webp',w,h,{y:h*.28,scale:.8+.52*smooth(time*1.8),color:c.silhouette==='Silhouette'?c.silhouetteColor:''});
      };
      if(c.subject==='Worried subject' && time>=.24) drawSubject();
      if(c.subject==='Money burst') {
        for(let i=0;i<13;i++) {
          ctx.save(); ctx.translate(w*.5+(i*.61%1-.5)*w*time,h*(.46+(i*.83%1-.5)*time));
          ctx.rotate(time*(i-6)); ctx.fillStyle='#70a47a'; ctx.fillRect(-w*.028,-h*.013,w*.056,h*.026); ctx.restore();
        }
      }
      const words=c.text.trim().split(/\s+/);
      ctx.font=`900 ${h*c.size}px Impact, sans-serif`;
      const widths=words.map(word=>ctx.measureText(word+' ').width);
      const fit=Math.min(1,w*.92/(widths.reduce((a,b)=>a+b,0)||1));
      const reveal=c.entrance==='Static'?1:smooth(time*4.2);
      ctx.save();
      ctx.globalAlpha=.15+.85*reveal;
      const rise = c.entrance==='Rise and zoom';
      ctx.translate(w*(.5-(c.entrance==='Slide left'?(1-reveal)*.35:0)),h*(c.y+(rise?.15*(1-reveal):0)));
      const zoom = fit*(rise?.62+.38*reveal:1);
      ctx.scale(zoom,zoom);
      let x=-widths.reduce((a,b)=>a+b,0)/2;
      const selected=Math.min(words.length-1,Math.floor(time*c.speed*words.length));
      ctx.textAlign='left'; ctx.textBaseline='middle';
      words.forEach((word,i)=>{
        const active=i===selected && c.highlight!=='Off';
        if(active && c.highlight!=='Text') {
          ctx.fillStyle=c.accent;
          ctx.fillRect(x-3,c.highlight==='Block'?-h*c.size*.57:h*c.size*.56,widths[i]-2,c.highlight==='Block'?h*c.size*1.14:4);
        }
        ctx.fillStyle=active && c.highlight==='Text'?c.accent:active && c.highlight==='Block'?'#15151b':c.color;
        ctx.fillText(word,x,0); x+=widths[i];
      });
      ctx.restore();
      if(c.subject==='Worried subject' && time<.24) drawSubject();
    }
  }
  function typewriterCarriage(ctx, w, h, c, time) {
    const size = h * c.size * 1.12;
    const font = `700 ${size}px "${c.font}", monospace`;
    ctx.save();
    ctx.font = font;
    const pitch = ctx.measureText('M').width || size * .6;
    ctx.restore();
    const columns = Math.max(1, Math.floor(w * .8 / pitch));
    const rows = c.text.split(/\r?\n/).flatMap(line => {
      const chars = Array.from(line);
      const wrapped = [];
      while (chars.length > columns) {
        const space = chars.slice(0, columns + 1).lastIndexOf(' ');
        wrapped.push(chars.splice(0, space > 0 ? space + 1 : columns).join('').trimEnd());
      }
      wrapped.push(chars.join(''));
      return wrapped;
    });
    const reverse = c.direction === 'Right to left';
    const units = rows.map(row => c.direction === 'Word by word' ? row.match(/\S+\s*/g) || [] : Array.from(row));
    const returnBeats = 6;
    const endHoldBeats = 3;
    const finalReturnBeats = 8;
    const lineTail = (i) => (i < units.length - 1 ? returnBeats : endHoldBeats + finalReturnBeats);
    const total = Math.max(1, units.reduce((sum, line, i) => sum + line.length + lineTail(i), 0));
    let beat = clamp(time * c.speed * 1.15) * total;
    let rowIndex = 0;
    while (rowIndex < units.length - 1 && beat >= units[rowIndex].length + returnBeats) {
      beat -= units[rowIndex].length + returnBeats;
      rowIndex++;
    }
    const row = units[rowIndex];
    const isLast = rowIndex === units.length - 1;
    const count = Math.min(row.length, Math.floor(beat));
    const shown = count ? (reverse ? row.slice(-count) : row.slice(0, count)).join('') : '';
    const maxColumns = rows.reduce((max, line) => Math.max(max, Array.from(line).length), 1);
    // Keep the sheet seated on the photographed roller with a fixed left-margin stop.
    const maxTravel = w * .12;
    const stepWidth = Math.min(pitch, maxTravel / maxColumns);
    const marginOffset = Math.min(maxTravel * .5, maxColumns * stepWidth * .5);
    const travel = Array.from(shown).length * stepWidth;
    const startX = marginOffset - travel;
    let feedProgress = 0;
    let glideProgress = 0;
    let targetX = marginOffset;
    if (!isLast) {
      const rp = clamp((beat - row.length) / returnBeats);
      feedProgress = smooth(rp / .6);
      glideProgress = smooth(rp);
    } else {
      const rp = clamp((beat - row.length - endHoldBeats) / finalReturnBeats);
      feedProgress = smooth(rp);
      glideProgress = smooth(rp);
      targetX = 0;
    }
    const strike = beat < row.length ? Math.sin((beat % 1) * Math.PI) ** 8 * c.keyMotion : 0;
    const lineHeight = size * 1.6;
    const typingBaseline = h * .64;
    const dir = reverse ? -1 : 1;
    return {
      x: dir * (startX * (1 - glideProgress) + targetX * glideProgress),
      y: -(rowIndex + feedProgress) * lineHeight - strike * h * .003,
      strike,
      keyIndex: count,
      paint(ink, seconds) {
        ink.font = font;
        ink.fillStyle = c.ink;
        ink.textBaseline = 'middle';
        ink.textAlign = reverse ? 'right' : 'left';
        const x = w * (reverse ? .91 : .09);
        rows.slice(0, rowIndex).forEach((line, index) => ink.fillText(line, x, typingBaseline + index * lineHeight));
        const cursor = c.cursor === 'On' && Math.floor(seconds * 3) % 2 === 0 ? '▌' : '';
        ink.fillText(reverse ? cursor + shown : shown + cursor, x, typingBaseline + rowIndex * lineHeight);
      }
    };
  }

  function paintTyping(ctx,w,h,c,time,seconds,onPaper,wrap=false) {
    const progress=clamp(time*c.speed*1.8);
    const glyphs=Array.from(c.text), words=c.text.split(/\s+/);
    const count=Math.ceil(progress*glyphs.length);
    const reverse=c.direction==='Right to left';
    const typed=c.direction==='Word by word'?words.slice(0,Math.ceil(progress*words.length)).join(' '):reverse?glyphs.slice(glyphs.length-count).join(''):glyphs.slice(0,count).join('');
    const text=typed+(c.cursor==='On' && Math.floor(seconds*3)%2===0?'▌':'');
    ctx.textBaseline='middle'; ctx.textAlign=reverse?'right':'left'; ctx.font=`700 ${h*c.size*(onPaper?1.12:1)}px "${c.font}", monospace`;
    ctx.fillStyle=onPaper?c.ink:'#f4f1e7';
    const x=w*(reverse?.91:.09);
    if (wrap) {
      ctx.font=`600 ${h*c.size*1.4}px "${c.font}", monospace`;
      const lines=[];
      let row='';
      for (const word of text.split(/\s+/)) {
        const next = row ? row+' '+word : word;
        if (row && ctx.measureText(next).width>w*.80) { lines.push(row); row=word; }
        else row=next;
      }
      lines.push(row);
      lines.slice(0,5).forEach((line,i)=>ctx.fillText(line,x,h*(.31+i*c.size*1.8),w*.82));
    } else ctx.fillText(text,x,h*(onPaper?.25:.48),w*.82);
  }
  function drawWhoosh(ctx,w,h,c,time) {
    const t=clamp((time-c.hold)/c.travel);
    const p=t*t*(3-2*t);
    const vector={Left:[-1,0],Right:[1,0],Up:[0,-1],Down:[0,1]}[c.direction];
    const dx=w*vector[0],dy=h*vector[1];
    const outgoing=c.outgoing || documentaryAssets+'photo-night.webp';
    const incoming=c.incoming || documentaryAssets+'photo-city.webp';
    for (const [src,position] of [[outgoing,p],[incoming,p-1]]) {
      ctx.save();
      ctx.translate(dx*position,dy*position);
      image(ctx,src,w,h,{scale:1.003});
      ctx.restore();
    }
    const energy=Math.sin(t*Math.PI);
    ctx.fillStyle=c.accent;
    ctx.globalAlpha=energy*.62;
    if (dx) ctx.fillRect((dx<0?1-p:p)*w-w*.016,0,w*.032,h);
    else ctx.fillRect(0,(dy<0?1-p:p)*h-h*.016,w,h*.032);
    ctx.globalAlpha=1;
    const src=c.subject || base+'worried-cutout.webp';
    const travel=(p-1)*.85;
    for (let i=4;i>=0;i--) {
      if (i && !c.trail) continue;
      ctx.save();
      ctx.globalAlpha=i ? energy*c.trail*(5-i)*.063 : smooth(t/.38);
      ctx.translate(dx*(travel-i*.035),dy*(travel-i*.035));
      image(ctx,src,w,h,{contain:true,scale:c.subjectScale*.92});
      ctx.restore();
    }
  }

  function drawKinetic(ctx,w,h,c,time) {
    ctx.fillStyle=c.background;ctx.fillRect(0,0,w,h);
    if (c.plate) {
      image(ctx,c.plate,w,h);
      ctx.fillStyle='rgba(0,0,0,.53)';ctx.fillRect(0,0,w,h);
    }
    const words=c.headline.trim().split(/\s+/).filter(Boolean);
    const fontSize=h*c.size;
    ctx.font=`800 ${fontSize}px "${c.font}", sans-serif`;
    const widths=words.map(word=>ctx.measureText(word).width);
    const gap=fontSize*.25*c.spacing;
    const span=widths.reduce((sum,value)=>sum+value,0)+gap*Math.max(0,words.length-1);
    const fit=Math.min(1,w*.85/Math.max(1,span));
    ctx.translate((w-span*fit)/2,h*.5);ctx.scale(fit,fit);
    ctx.textBaseline='middle';
    let x=0;
    const offsets=c.wordOffsets.split(',').map(value=>Math.max(-h*.35,Math.min(h*.35,Number(value)||0)));
    const stagger=Math.min(c.stagger,.68/Math.max(1,words.length-1));
    words.forEach((word,i)=>{
      const p=smooth((time-i*stagger)/.28);
      const shift=(1-p)*fontSize*c.distance;
      const dx=c.direction==='From left'?-shift:c.direction==='From right'?shift:0;
      ctx.save();
      ctx.globalAlpha=p;ctx.fillStyle=i===words.length-1?c.accent:c.ink;
      ctx.translate(x+widths[i]/2+dx,(offsets[i] || 0)+(c.direction==='From below'?shift:0));
      if (c.direction==='Forward') ctx.scale(.4+.6*p,.4+.6*p);
      ctx.textAlign='center';ctx.fillText(word,0,0);ctx.restore();
      x+=widths[i]+gap;
    });
  }

  function drawStatic(ctx,w,h,c,time,seconds) {
    const effectTime=clamp(time*c.speed);
    const signed=(effectTime-c.cutAt)*2/c.width;
    const pulse=1-smooth(Math.abs(signed));
    const tick=Math.floor(seconds*c.speed*30);
    const noise=(n)=>{const x=Math.sin((n+tick*139)*437.12)*43853.7;return x-Math.floor(x);};
    const selectedBackdrop=staticBackdrops[c.backdrop] || staticBackdrops['Rainy city'];
    const source=effectTime<c.cutAt?(c.outgoing || selectedBackdrop):(c.incoming || selectedBackdrop);
    ctx.save();
    ctx.translate((noise(1)-.5)*w*.06*pulse*c.tracking,0);
    image(ctx,source,w,h,{scale:1.06});
    ctx.restore();
    if (pulse>0) {
    if (c.look==='Signal dropout') {
      ctx.fillStyle=`rgba(2,4,9,${pulse*.8})`;ctx.fillRect(0,0,w,h);
    }
    if (c.look==='VHS tracking') {
      for(let row=0;row<14;row++){
        const y=(noise(row)*h);
        ctx.save();ctx.beginPath();ctx.rect(0,y,w,h*.016);ctx.clip();
        ctx.translate((noise(row+38)-.5)*w*c.tracking*pulse*.25,0);
        image(ctx,source,w,h,{scale:1.15});ctx.restore();
      }
    }
    ctx.save();
    ctx.globalCompositeOperation=!c.texture
      ? (c.look==='Film dirt'?'source-over':'screen')
      : (c.textureMode==='Dark on white'?'multiply':c.textureMode==='Transparent'?'source-over':'screen');
    ctx.globalAlpha=pulse*c.textureOpacity;
    image(ctx,c.texture || documentaryAssets+(c.look==='Film dirt'?'film-dirt.webp':'tracking-noise.webp'),w,h,{scale:1.08});
    ctx.restore();
    ctx.globalAlpha=c.noise*pulse;
    for (let i=0;i<390;i++){
      ctx.fillStyle=i%2?'rgba(240,248,255,.38)':'rgba(0,0,0,.65)';
      ctx.fillRect(noise(i*3+6)*w,noise(i*3+7)*h,w*(.001+noise(i*3+8)*.035),Math.max(1,h*.003));
    }
    ctx.globalAlpha=c.scanlines*pulse;
    ctx.fillStyle='#030609';
    for (let y=0;y<h;y+=Math.max(3,h/150)) ctx.fillRect(0,y,w,1);
    ctx.globalAlpha=1;
    }
    // A finishing handoff gives editors a clear, intentional bridge into the
    // incoming shot: a warm light leak, a white exposure flash, or a clean cut.
    const handoffTime=c.cutAt+c.width*.58;
    const handoffPulse=Math.max(0,1-Math.abs(effectTime-handoffTime)/Math.max(.018,c.width*.30))*c.handoffStrength;
    if (handoffPulse>0 && c.handoff==='White flash') {
      ctx.save();ctx.globalAlpha=handoffPulse;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.restore();
    } else if (handoffPulse>0 && c.handoff==='Light leak') {
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=handoffPulse;
      const leak=ctx.createRadialGradient(w*.08,h*.5,0,w*.08,h*.5,w*.95);
      leak.addColorStop(0,c.handoffColor);leak.addColorStop(.26,c.handoffColor+'a6');leak.addColorStop(1,'transparent');
      ctx.fillStyle=leak;ctx.fillRect(0,0,w,h);ctx.restore();
    }
  }

  // Unified top-left documentary key light matching cast shadow direction across all pieces and flaps.
  const PAPER_LIGHT = { x: 0.58, y: 0.81 };

  function paperShadowRGB(tone) {
    return tone === 'Cool gray' ? '14,17,22' : '18,12,8';
  }

  // Deterministic PRNG for procedural cotton fiber wisps (zero per-frame strobe).
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) >>> 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Draw hair-thin anisotropic cellulose micro-fibrils breaking out past the torn edge silhouette.
  function drawCottonEdgeWisps(ctx, edgeMask, w, h, seedKey, tone) {
    const sw = Math.max(160, Math.round(w * 0.35));
    const sh = Math.max(90, Math.round(h * 0.35));
    const probe = document.createElement('canvas');
    probe.width = sw; probe.height = sh;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    pctx.drawImage(edgeMask, 0, 0, sw, sh);
    const data = pctx.getImageData(0, 0, sw, sh).data;
    const rng = hashSeed(seedKey);
    const scaleX = w / sw, scaleY = h / sh;
    const unit = Math.min(w, h) / 540;
    const rgb = tone === 'Cool gray' ? '228,230,234' : tone === 'Warm cream' ? '240,229,207' : '244,239,230';

    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.lineCap = 'round';
    for (let y = 1; y < sh - 1; y += 2) {
      for (let x = 1; x < sw - 1; x += 2) {
        const a = data[(y * sw + x) * 4 + 3];
        if (a < 105 || a > 246) continue;
        const gx = data[(y * sw + (x + 1)) * 4 + 3] - data[(y * sw + (x - 1)) * 4 + 3];
        const gy = data[((y + 1) * sw + x) * 4 + 3] - data[((y - 1) * sw + x) * 4 + 3];
        const mag = Math.hypot(gx, gy);
        if (mag < 26 || rng() > 0.42) continue;
        const nx = -gx / mag, ny = -gy / mag;
        const baseAng = Math.atan2(ny, nx);
        const wisps = rng() > 0.45 ? 2 : 1;
        for (let k = 0; k < wisps; k++) {
          const ang = baseAng + (rng() - 0.5) * 1.15;
          const len = (2.8 + rng() * (k === 0 ? 11.5 : 5.4)) * unit;
          const sx = (x + (rng() - 0.5) * 0.9) * scaleX;
          const sy = (y + (rng() - 0.5) * 0.9) * scaleY;
          const bend = (rng() - 0.5) * len * 0.45;
          const cx = sx + Math.cos(ang) * len * 0.52 - Math.sin(ang) * bend;
          const cy = sy + Math.sin(ang) * len * 0.52 + Math.cos(ang) * bend;
          const ex = sx + Math.cos(ang) * len;
          const ey = sy + Math.sin(ang) * len;
          ctx.strokeStyle = `rgba(${rgb},${(0.32 + rng() * 0.44).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.38, (0.38 + rng() * 0.54) * unit);
          ctx.beginPath();
          ctx.moveTo(sx - nx * 0.9 * unit, sy - ny * 0.9 * unit);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // 3-tier physically grounded contact + elevation shadow (~0.55 compound peak; tighter cap for holes).
  function drawPaperContact(ctx, surface, x, y, w, h, amount, opts = {}) {
    const s = Math.min(w, h);
    const strength = Math.max(0, amount);
    if (strength < 0.01) {
      ctx.drawImage(surface, x, y, w, h);
      return;
    }
    const lift = clamp(opts.lift ?? 0.35, opts.minLift ?? 0, 1);
    const isHole = Boolean(opts.isHole);
    const rgb = paperShadowRGB(opts.tone);
    const lx = PAPER_LIGHT.x;
    const ly = PAPER_LIGHT.y;

    // Tier 1: Airy ambient lift penumbra (capped tightly for hole cutouts to prevent sky smudges).
    if (lift > 0.08) {
      const penDist = s * (isHole ? (0.005 + lift * 0.010) : (0.009 + lift * 0.022));
      const penBlur = s * (isHole ? (0.008 + lift * 0.014) : (0.015 + lift * 0.032));
      const penAlpha = strength * (isHole ? 0.11 : (0.09 + 0.08 * (1 - lift * 0.5)));
      ctx.save();
      ctx.shadowColor = `rgba(${rgb},${penAlpha.toFixed(3)})`;
      ctx.shadowBlur = penBlur;
      ctx.shadowOffsetX = lx * penDist;
      ctx.shadowOffsetY = ly * penDist;
      ctx.drawImage(surface, x, y, w, h);
      ctx.restore();
    }

    // Tier 2: Directional cast shadow (balanced for bright overcast sky).
    const castDist = s * (isHole ? (0.003 + lift * 0.006) : (0.004 + lift * 0.011));
    const castBlur = s * (isHole ? (0.005 + lift * 0.008) : (0.007 + lift * 0.013));
    const castAlpha = strength * (isHole ? 0.24 : (0.24 + 0.10 * (1 - lift * 0.35)));
    ctx.save();
    ctx.shadowColor = `rgba(${rgb},${castAlpha.toFixed(3)})`;
    ctx.shadowBlur = castBlur;
    ctx.shadowOffsetX = lx * castDist;
    ctx.shadowOffsetY = ly * castDist;
    ctx.drawImage(surface, x, y, w, h);
    ctx.restore();

    // Tier 3: Razor-tight micro-AO contact hairline (separates white cotton fibers on all angles).
    const aoDist = s * 0.0012;
    const aoBlur = Math.max(0.85, s * 0.0022);
    const aoAlpha = strength * 0.40;
    ctx.save();
    ctx.shadowColor = `rgba(${rgb},${aoAlpha.toFixed(3)})`;
    ctx.shadowBlur = aoBlur;
    ctx.shadowOffsetX = lx * aoDist * 0.65;
    ctx.shadowOffsetY = ly * aoDist * 0.85;
    ctx.drawImage(surface, x, y, w, h);
    ctx.restore();
  }

  // Directional inner bevel AO (multiply) + cotton micro-bevel key-light rim (screen).
  function shadePrintEdge(ctx, mask, w, h, opts = {}) {
    const rw = Math.max(1, Math.round(w));
    const rh = Math.max(1, Math.round(h));
    const s = Math.min(rw, rh);
    const shift = Math.max(1, s * 0.0028);
    const blurPx = Math.max(0.8, s * 0.004);
    const tone = opts.tone || '';

    const rim = document.createElement('canvas');
    rim.width = rw;
    rim.height = rh;
    const rctx = rim.getContext('2d');

    // Pass 1: Shadow-facing bevel AO (multiply), strictly masked to the printed face silhouette.
    rctx.fillStyle = tone === 'Cool gray' ? 'rgba(18,22,30,.58)' : 'rgba(34,21,13,.62)';
    rctx.fillRect(0, 0, rw, rh);
    rctx.globalCompositeOperation = 'destination-out';
    rctx.filter = `blur(${blurPx.toFixed(2)}px)`;
    rctx.drawImage(mask, -PAPER_LIGHT.x * shift, -PAPER_LIGHT.y * shift, rw, rh);
    rctx.filter = 'none';
    rctx.globalCompositeOperation = 'destination-in';
    rctx.drawImage(mask, 0, 0, rw, rh);

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.64;
    ctx.drawImage(rim, 0, 0, w, h);
    ctx.restore();

    // Pass 2: Key-lit cotton micro-bevel rim (screen), strictly masked to the printed face silhouette.
    rctx.globalCompositeOperation = 'source-over';
    rctx.filter = 'none';
    rctx.clearRect(0, 0, rw, rh);
    rctx.fillStyle = tone === 'Cool gray' ? 'rgba(238,245,255,.50)' : 'rgba(255,248,232,.54)';
    rctx.fillRect(0, 0, rw, rh);
    rctx.globalCompositeOperation = 'destination-out';
    rctx.filter = `blur(${Math.max(0.6, blurPx * 0.42).toFixed(2)}px)`;
    rctx.drawImage(mask, PAPER_LIGHT.x * shift * 0.85, PAPER_LIGHT.y * shift * 0.85, rw, rh);
    rctx.filter = 'none';
    rctx.globalCompositeOperation = 'destination-in';
    rctx.drawImage(mask, 0, 0, rw, rh);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.62;
    ctx.drawImage(rim, 0, 0, w, h);
    ctx.restore();
  }

  // Cache the assembled pieces so playback only moves the cutouts.
  const paperCompositeCache = new Map();
  function paperPiece(style,part,outgoing,w,h,angle,tone,paperPieces) {
    const path=paperPath(style,part);
    const edge=loadImage(path);
    const mask=loadImage(path.replace('.webp','-face.webp'));
    if (![edge,mask,loadImage(outgoing)].every(asset=>asset?.naturalWidth)) return;
    if (paperPieces.has(part)) return paperPieces.get(part);
    const slab=document.createElement('canvas');
    slab.width=Math.round(w); slab.height=Math.round(h);
    const layer=slab.getContext('2d');
    layer.drawImage(mask,0,0,w,h);
    layer.globalCompositeOperation='source-in';
    layer.save();
    layer.translate(w/2,h/2);
    layer.rotate(-angle);
    const quarterTurn=Math.abs(Math.sin(angle))>.5;
    const frameW=quarterTurn?h:w, frameH=quarterTurn?w:h;
    layer.translate(-frameW/2,-frameH/2);
    image(layer,outgoing,frameW,frameH);
    layer.restore();
    shadePrintEdge(layer,mask,w,h,{tone});
    layer.globalCompositeOperation='destination-over';
    if (tone==='Warm cream') layer.filter='sepia(.16) saturate(.92) brightness(.99)';
    else if (tone==='Cool gray') layer.filter='saturate(.25) brightness(.91) contrast(1.04)';
    else layer.filter='saturate(.72) brightness(1.02) contrast(1.03)';
    layer.drawImage(edge,0,0,w,h);
    layer.filter='none';
    drawCottonEdgeWisps(layer,edge,w,h,`${style}:${part}:${tone}`,tone);
    paperPieces.set(part,slab);
    return slab;
  }

  function paperBite(angle) {
    return Math.sin(angle*7+.8)*.45 + Math.sin(angle*19)*.27 + Math.cos(angle*43+.4)*.2;
  }

  const holeContours = new WeakMap();
  function holeContour(mask) {
    if (holeContours.has(mask)) return holeContours.get(mask);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=192;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(mask,0,0,192,192);
    const pixels=ctx.getImageData(0,0,192,192).data;
    const N=120;
    const radii=new Array(N);
    for(let i=0;i<N;i++) {
      const angle=2*Math.PI*i/N;
      const dx=Math.cos(angle), dy=Math.sin(angle);
      let found=84;
      // Require 3 consecutive opaque pixels to reject stray fiber dust islands.
      for(let r=10;r<92;r++) {
        const a0=pixels[(Math.round(96+r*dy)*192+Math.round(96+r*dx))*4+3];
        const a1=pixels[(Math.round(96+(r+1)*dy)*192+Math.round(96+(r+1)*dx))*4+3];
        const a2=pixels[(Math.round(96+(r+2)*dy)*192+Math.round(96+(r+2)*dx))*4+3];
        if(a0>144 && a1>144 && a2>144) { found=r; break; }
      }
      radii[i]=clamp(found/192, 0.06, 0.49);
    }
    // Circular 5-tap median filter kills isolated radial spikes.
    let smoothR=radii.map((_,i)=>{
      const win=[];
      for(let k=-2;k<=2;k++) win.push(radii[(i+k+N)%N]);
      win.sort((a,b)=>a-b);
      return win[2];
    });
    // 2 passes of circular Gaussian smoothing for continuous hinge curves.
    for(let p=0;p<2;p++) {
      smoothR=smoothR.map((r,i)=>0.25*smoothR[(i-1+N)%N]+0.5*r+0.25*smoothR[(i+1)%N]);
    }
    const contour=smoothR.map((r,i)=>{
      const angle=2*Math.PI*i/N;
      const dx=Math.cos(angle), dy=Math.sin(angle);
      return {x:dx*r, y:dy*r, dx, dy};
    });
    holeContours.set(mask,contour);
    return contour;
  }

  function drawHoleFlaps(ctx,mask,cx,cy,mw,mh,c,progress,motion,style,outgoing,w,h) {
    const contour=holeContour(mask);
    const texture=loadImage('/assets/paper-cutout-transitions/peel-stock.webp');
    const count=style==='heart-tear'?6:style==='puncture-tear'?5:8;
    const order={Right:0,Bottom:1,Left:2,Top:3}[c.peelFrom] ?? 3;
    const curl=Math.min(mw,mh)*c.paperCurl;
    const rgb=paperShadowRGB(c.tone);
    for(let flap=0;flap<count;flap++) {
      const from=Math.round(flap*120/count)+30*order;
      const end=Math.round((flap+1)*120/count)+30*order;
      const points=[];
      for(let i=from;i<=end;i++) {
        const point=contour[i%120];
        points.push([cx+point.x*mw,cy+point.y*mh]);
      }
      const [sx,sy]=points[0], [ex,ey]=points.at(-1);
      const chordX=ex-sx, chordY=ey-sy;
      const chordLen=Math.hypot(chordX,chordY);
      if (chordLen<3) continue;
      // Compute true chord tangent and outward normal away from hole center.
      const tx=chordX/chordLen, ty=chordY/chordLen;
      let nx=ty, ny=-tx;
      const midX=(sx+ex)*0.5, midY=(sy+ey)*0.5;
      if (nx*(midX-cx)+ny*(midY-cy)<0) { nx=-nx; ny=-ny; }

      const delay=motion==='Rolling scroll'?flap*.055:motion==='Rolling peel'?flap*.026:flap*.043;
      const turn=smooth((progress-delay)/.34);
      if (!turn) continue;
      const foldAngle=turn*(Math.PI*.82+c.paperLift*.36);
      // Cap flap length strictly so large hole scales never project white spikes across viewport.
      const maxFlapLen=Math.min(chordLen*0.78, Math.min(w,h)*0.21);
      const length=Math.min(curl*(0.76+0.24*Math.sin(flap*2.31+1)), maxFlapLen)*smooth(turn*3.5);
      const projected=-Math.cos(foldAngle)*length;
      const elevation=Math.sin(foldAngle)*length;
      const depth=Math.abs(projected);
      if (depth<2.2) continue;

      const tipX=midX+nx*projected, tipY=midY+ny*projected;
      const cpShift=chordLen*0.24;
      const nOff=projected*0.55;

      const drawPetalPath=()=>{
        ctx.beginPath();
        ctx.moveTo(sx+nx*1.2,sy+ny*1.2);
        points.slice(1).forEach(([px,py])=>ctx.lineTo(px+nx*1.2,py+ny*1.2));
        ctx.bezierCurveTo(
          ex+nx*nOff, ey+ny*nOff,
          tipX+tx*cpShift, tipY+ty*cpShift,
          tipX, tipY
        );
        ctx.bezierCurveTo(
          tipX-tx*cpShift, tipY-ty*cpShift,
          sx+nx*nOff, sy+ny*nOff,
          sx+nx*1.2, sy+ny*1.2
        );
        ctx.closePath();
      };

      // Fade cast shadow smoothly on nearly edge-on petals so zero detached smudges appear over sky.
      const depthRatio=Math.min(1, depth/Math.max(10, length*0.42));
      ctx.save();
      drawPetalPath();
      const sDist=Math.min(depth*0.42, Math.max(1.0, elevation*0.24));
      ctx.shadowColor=`rgba(${rgb},${(c.shadow*0.46*depthRatio).toFixed(3)})`;
      ctx.shadowBlur=Math.max(1.6, Math.min(depth*0.52, elevation*0.24));
      ctx.shadowOffsetX=PAPER_LIGHT.x*sDist;
      ctx.shadowOffsetY=PAPER_LIGHT.y*sDist;
      ctx.fillStyle=c.tone==='Cool gray'?'#d4d7dc':'#dfd0b8';
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawPetalPath();
      ctx.clip();
      // Always render the cotton underside aligned to the chord tangent — never stamp static
      // untransformed world-space background image which causes white sky streaks on folded flaps.
      const chordAng=Math.atan2(ty,tx);
      if(texture?.naturalWidth) {
        ctx.save();
        ctx.translate(midX,midY);
        ctx.rotate(chordAng);
        const tw=Math.max(40, chordLen*1.45);
        const th=Math.max(40, maxFlapLen*1.45);
        if (c.tone==='Cool gray') ctx.filter='saturate(.25) brightness(.94)';
        else if (c.tone==='Warm cream') ctx.filter='sepia(.16) brightness(.97)';
        ctx.drawImage(texture, -tw*0.5, -th*0.5, tw, th);
        ctx.filter='none';
        ctx.restore();
      }
      // Broad Lambertian matte cotton shading with crisp crease valley and restrained crest.
      const shade=ctx.createLinearGradient(midX,midY,tipX,tipY);
      shade.addColorStop(0.00,'rgba(26,16,10,.70)');
      shade.addColorStop(0.16,'rgba(56,38,24,.36)');
      shade.addColorStop(0.34,'rgba(92,68,44,.12)');
      shade.addColorStop(0.52,'rgba(255,248,232,.20)');
      shade.addColorStop(0.72,'rgba(215,196,166,.06)');
      shade.addColorStop(1.00,'rgba(38,25,15,.36)');
      ctx.fillStyle=shade;
      const pad=Math.max(chordLen, maxFlapLen)*1.8;
      ctx.fillRect(midX-pad, midY-pad, pad*2, pad*2);
      ctx.restore();
    }
  }

  let holeSlab, holeRim;
  function drawHoleCutout(ctx,w,h,c,outgoing,progress,style,motion) {
    const path=paperPath(style,0);
    const edge=loadImage(path);
    const mask=loadImage(path.replace('.webp','-face.webp'));
    if (![edge,mask,loadImage(outgoing)].every(asset=>asset?.naturalWidth)) {
      image(ctx,outgoing,w,h);
      return;
    }
    const rolling=['Rolling peel','Rolling scroll'].includes(motion);
    const peeling=rolling || ['Lift and peel','Procedural curl'].includes(motion);
    const spreading=['Spreading reveal','Procedural spread'].includes(motion);
    const exponent=motion==='Crumple and lift'?1.9:rolling?1.22:peeling?1.48:1.65;
    const size=.025+smooth(progress)**exponent*3.65;
    const cx=w*c.growthX, cy=h*c.growthY;
    const fit=Math.min(w/mask.naturalWidth,h/mask.naturalHeight);
    const mw=mask.naturalWidth*fit*size, mh=mask.naturalHeight*fit*size;
    const mx=cx-mw/2, my=cy-mh/2;

    const rw=Math.round(w), rh=Math.round(h);
    holeSlab ||= document.createElement('canvas');
    if (holeSlab.width!==rw || holeSlab.height!==rh) {
      holeSlab.width=rw; holeSlab.height=rh;
    }
    const layer=holeSlab.getContext('2d');
    layer.clearRect(0,0,w,h);
    layer.fillStyle='#fff';
    layer.fillRect(0,0,w,h);
    // Punch out only the scaled hole area using the real face mask.
    layer.globalCompositeOperation='destination-out';
    layer.fillRect(mx,my,mw,mh);
    layer.globalCompositeOperation='source-over';
    layer.drawImage(mask,mx,my,mw,mh);
    layer.globalCompositeOperation='source-in';
    image(layer,outgoing,w,h);

    // Fast 0.5x directional inner AO rim (multiply, crisp lip falloff without muddy haze).
    holeRim ||= document.createElement('canvas');
    const qw=Math.max(1,Math.round(rw*0.5)), qh=Math.max(1,Math.round(rh*0.5));
    if (holeRim.width!==qw || holeRim.height!==qh) {
      holeRim.width=qw; holeRim.height=qh;
    }
    const hr=holeRim.getContext('2d');
    hr.clearRect(0,0,qw,qh);
    hr.globalCompositeOperation='source-over';
    hr.fillStyle=c.tone==='Cool gray'?'rgba(18,22,30,.50)':'rgba(32,20,12,.52)';
    hr.fillRect(0,0,qw,qh);
    hr.globalCompositeOperation='destination-out';
    const qShift=Math.max(0.7,Math.min(qw,qh)*0.0048);
    hr.drawImage(mask,mx*0.5-PAPER_LIGHT.x*qShift,my*0.5-PAPER_LIGHT.y*qShift,mw*0.5,mh*0.5);
    layer.save();
    layer.globalCompositeOperation='source-atop';
    layer.globalAlpha=0.72;
    layer.drawImage(holeRim,0,0,w,h);
    layer.restore();
    layer.globalCompositeOperation='source-over';

    if (spreading) {
      const contour=holeContour(mask);
      ctx.save();
      ctx.lineCap='round';
      ctx.lineJoin='round';
      ctx.shadowColor=`rgba(${paperShadowRGB(c.tone)},${(c.shadow*.68).toFixed(3)})`;
      ctx.shadowBlur=h*.011*c.shadow;
      ctx.shadowOffsetX=PAPER_LIGHT.x*h*.005*c.shadow;
      ctx.shadowOffsetY=PAPER_LIGHT.y*h*.005*c.shadow;
      ctx.strokeStyle=c.tone==='Warm cream'?'#e7d5bb':'#eae7df';
      for(let i=0;i<contour.length;i+=3) {
        const fiber=Math.max(0,paperBite(i*.39)+.22);
        if(fiber<.08) continue;
        ctx.lineWidth=h*(.0015+fiber*.008);
        ctx.beginPath();
        for(let j=0;j<=3;j++) {
          const point=contour[(i+j)%contour.length];
          const px=cx+point.x*mw, py=cy+point.y*mh;
          if(j===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.stroke();
      }
      ctx.restore();
      drawPaperContact(ctx,holeSlab,0,0,w,h,c.shadow*Math.min(1,progress*7),{lift:clamp(0.22+smooth(progress)*0.54,0,1),tone:c.tone,isHole:true});
      return;
    }
    const holeLift=clamp(0.24+smooth(progress)*0.56,0,1);
    const holeShadow=c.shadow*Math.min(1,progress*7);
    drawPaperContact(ctx,holeSlab,0,0,w,h,holeShadow,{lift:holeLift,tone:c.tone,isHole:true});

    // Always draw the continuous torn cotton rim so gaps between flaps are never bare alpha cuts.
    ctx.save();
    ctx.shadowColor=`rgba(${paperShadowRGB(c.tone)},${(c.shadow*.52*Math.min(1,progress*8)).toFixed(3)})`;
    ctx.shadowBlur=h*.014*c.shadow;
    ctx.shadowOffsetX=PAPER_LIGHT.x*h*.006*c.shadow;
    ctx.shadowOffsetY=PAPER_LIGHT.y*h*.006*c.shadow;
    if (c.tone==='Warm cream') ctx.filter='sepia(.14) brightness(1.01) contrast(1.03)';
    else if (c.tone==='Cool gray') ctx.filter='saturate(.22) brightness(.94) contrast(1.04)';
    else ctx.filter='saturate(.68) brightness(1.02) contrast(1.02)';
    ctx.translate(cx,cy);
    ctx.drawImage(edge,-mw/2,-mh/2,mw,mh);
    ctx.filter='none';
    ctx.restore();

    if (peeling || style==='puncture-tear') {
      drawHoleFlaps(ctx,mask,cx,cy,mw,mh,c,progress,motion,style,outgoing,w,h);
    }
  }

  function smoothEdgePoints(raw, passes = 3) {
    if (raw.length < 3) return raw;
    // 5-tap median clamp removes isolated torn fiber spikes so the rolled crest never sawtooths.
    let pts = raw.map((p, i) => {
      const win = [];
      for (let k = -2; k <= 2; k++) win.push(raw[Math.max(0, Math.min(raw.length - 1, i + k))][1]);
      win.sort((a, b) => a - b);
      return [p[0], win[2]];
    });
    // Gaussian smoothing [0.25, 0.5, 0.25] keeping endpoints anchored.
    for (let pass = 0; pass < passes; pass++) {
      pts = pts.map((p, i) => {
        if (i === 0 || i === pts.length - 1) return p;
        const prev = pts[i - 1], next = pts[i + 1];
        return [prev[0] * 0.25 + p[0] * 0.5 + next[0] * 0.25, prev[1] * 0.25 + p[1] * 0.5 + next[1] * 0.25];
      });
    }
    return pts;
  }

  const curlEdges=new WeakMap();
  function drawPieceCurl(ctx,piece,w,h,dx,dy,c,progress,motion,curlScale=1) {
    const horizontal=Math.abs(dx)>Math.abs(dy);
    const sign=Math.sign(horizontal?dx:dy) || 1;
    const cross=horizontal?h:w, depth=horizontal?w:h;
    if (!curlEdges.has(piece)) curlEdges.set(piece,new Map());
    const cache=curlEdges.get(piece), key=`${horizontal}:${sign}`;
    if (!cache.has(key)) {
      const pixels=piece.getContext('2d').getImageData(0,0,piece.width,piece.height).data;
      const raw=[];
      const samples=96;
      for(let i=1;i<samples;i++) {
        const across=i/samples;
        for(let j=1;j<128;j++) {
          const along=sign<0?1-j/128:j/128;
          const x=Math.floor((horizontal?along:across)*piece.width);
          const y=Math.floor((horizontal?across:along)*piece.height);
          if(pixels[(y*piece.width+x)*4+3]>96) {
            if(along>.015&&along<.985) raw.push([across,along]);
            break;
          }
        }
      }
      // 1-sided morphological envelope seats the roll base lip flush over the outermost deckle teeth.
      const lipRaw = raw.map((p, i) => {
        let ext = p[1];
        for (let k = -2; k <= 2; k++) {
          const v = raw[Math.max(0, Math.min(raw.length - 1, i + k))][1];
          ext = sign < 0 ? Math.max(ext, v) : Math.min(ext, v);
        }
        return [p[0], ext];
      });
      const smoothed=smoothEdgePoints(lipRaw, 3);
      // Precompute cumulative arc-length u in [0,1] for uniform cylindrical roll envelope.
      let totalS=0;
      const arcS=[0];
      for(let i=1;i<smoothed.length;i++) {
        totalS+=Math.hypot((smoothed[i][0]-smoothed[i-1][0])*cross,(smoothed[i][1]-smoothed[i-1][1])*depth);
        arcS.push(totalS);
      }
      const packed=smoothed.map((p,i)=>({
        x:(p[0]-.5)*cross,
        y:(p[1]-.5)*depth,
        u:totalS>1e-3?arcS[i]/totalS:i/Math.max(1,smoothed.length-1)
      }));
      cache.set(key,packed);
    }
    const edge=cache.get(key);
    if(edge.length<3) return;
    const curl=c.paperCurl*curlScale*depth*Math.sin(Math.PI*clamp(progress,0,1))**.62;
    if (curl<1.2) return;
    const profile=motion==='Rolling scroll'?.35:motion==='Rolling peel'?.58:.88;

    // Project rolled outer crest strictly along local curve normals (zero gap / zero shear).
    const outer=edge.map((pt,i)=>{
      const prev=edge[Math.max(0,i-1)], next=edge[Math.min(edge.length-1,i+1)];
      const tx=next.x-prev.x, ty=next.y-prev.y;
      const tlen=Math.hypot(tx,ty) || 1;
      let nx=-ty/tlen, ny=tx/tlen;
      if (ny*sign<0) { nx=-nx; ny=-ny; }
      const env=0.18+0.82*Math.sin(Math.PI*pt.u)**profile;
      const rad=curl*env;
      return {x:pt.x+nx*rad, y:pt.y+ny*rad, nx, ny};
    });

    const first=edge[0], last=edge.at(-1);
    const tangentAng=Math.atan2(last.y-first.y, last.x-first.x);
    let avgNx=-Math.sin(tangentAng), avgNy=Math.cos(tangentAng);
    if (avgNy*sign<0) { avgNx=-avgNx; avgNy=-avgNy; }
    const mid=edge[Math.floor(edge.length/2)];
    const rgb=paperShadowRGB(c.tone);

    const drawRollPath=()=>{
      ctx.beginPath();
      edge.forEach((pt,i)=>{ if(i) ctx.lineTo(pt.x,pt.y); else ctx.moveTo(pt.x,pt.y); });
      for(let i=outer.length-1;i>=0;i--) ctx.lineTo(outer[i].x,outer[i].y);
      ctx.closePath();
    };

    ctx.save();
    if(horizontal) ctx.transform(0,1,1,0,0,0);

    // Cast soft cylindrical shadow behind roll onto the sheet/scene below.
    ctx.save();
    drawRollPath();
    const sDist=Math.min(depth*0.02, curl*0.38)*c.shadow;
    ctx.shadowColor=`rgba(${rgb},${(c.shadow*0.58).toFixed(3)})`;
    ctx.shadowBlur=Math.max(2, Math.min(depth*.022, curl*.42)*c.shadow);
    ctx.shadowOffsetX=PAPER_LIGHT.x*sDist;
    ctx.shadowOffsetY=PAPER_LIGHT.y*sDist;
    ctx.fillStyle=c.tone==='Cool gray'?'#cfd2d6':'#c5b296';
    ctx.fill();
    ctx.restore();

    drawRollPath();
    ctx.clip();

    // Tiled CanvasPattern ensures 100% of V-shaped & sloped roll arms receive real cotton grain.
    const texture=motion!=='Procedural curl' && loadImage('/assets/paper-cutout-transitions/peel-stock.webp');
    if(texture?.naturalWidth) {
      ctx.save();
      const pat=ctx.createPattern(texture,'repeat');
      if(pat) {
        ctx.translate(mid.x,mid.y);
        ctx.rotate(tangentAng);
        if (c.tone==='Cool gray') ctx.filter='saturate(.25) brightness(.94)';
        else if (c.tone==='Warm cream') ctx.filter='sepia(.16) brightness(.97)';
        ctx.fillStyle=pat;
        const pad=Math.max(cross,depth)*1.2;
        ctx.fillRect(-pad,-pad,pad*2,pad*2);
        ctx.filter='none';
      }
      ctx.restore();
    }

    // Per-quad local-normal cylindrical shading so diagonal V-arms never flood flat tan/brown.
    for(let i=0;i<edge.length-1;i++) {
      const a=edge[i], b=edge[i+1];
      const oa=outer[i], ob=outer[i+1];
      const g=ctx.createLinearGradient(
        (a.x+b.x)*0.5,(a.y+b.y)*0.5,
        (oa.x+ob.x)*0.5,(oa.y+ob.y)*0.5
      );
      g.addColorStop(0.00,'rgba(28,18,11,.68)');
      g.addColorStop(0.20,'rgba(68,48,30,.22)');
      g.addColorStop(0.50,'rgba(255,248,230,.26)');
      g.addColorStop(0.80,'rgba(195,175,145,.06)');
      g.addColorStop(1.00,'rgba(42,28,18,.40)');
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.lineTo(ob.x,ob.y);
      ctx.lineTo(oa.x,oa.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  const upgradedAssets='/assets/editorial-upgrades/';
  let impactLayer, impactTint;
  function impactProgress(time,start,end,speed) {
    return clamp((time-start)*speed/Math.max(.01,end-start),0,1);
  }

  function impactAxis(direction) {
    return {
      vertical: direction==='Top to bottom' || direction==='Bottom to top',
      reverse: direction==='Right to left' || direction==='Bottom to top'
    };
  }

  function drawImpactTitle(ctx,w,h,c,time) {
    if (!c.impactTitle) return;
    const progress=impactProgress(time,c.titleStart,c.titleEnd,c.titleSpeed);
    const {vertical,reverse}=impactAxis(c.titleDirection);
    const moving=c.titleMotion==='Sweep' ? progress : smooth(progress);
    const position=c.titleFrom+(c.titleTo-c.titleFrom)*moving;
    const along=reverse ? 1-position : position;
    ctx.save();
    ctx.translate(w*(vertical?c.titleLane:along),h*(vertical?along:c.titleLane));
    ctx.fillStyle=c.impactColor;
    ctx.font='900 '+(h*c.titleSize)+'px Arial,sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const width=Math.min(ctx.measureText(c.impactTitle).width,w*.55);
    if (c.titleMotion==='Fade and slide') ctx.globalAlpha=smooth(progress*3);
    if (c.titleMotion==='Scale and slide') ctx.scale(.35+.65*moving,.35+.65*moving);
    if (c.titleMotion==='Glitch' && progress>0 && progress<1) {
      const tick=Math.floor(progress*27);
      for(let band=0;band<3;band++) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w,-h*c.titleSize+band*h*c.titleSize*2/3,w*2,h*c.titleSize*2/3);
        ctx.clip();
        ctx.fillText(c.impactTitle,Math.sin(tick*2.3+band*4)*w*.023,0,width);
        ctx.restore();
      }
    } else {
      ctx.fillText(c.impactTitle,0,0,width);
    }
    ctx.restore();
  }

  function drawImpactCutout(ctx,w,h,c,time,key,index) {
    if (c.handoffRemovedLayers?.includes(key)) return;
    const url=c[key] || (index===0 ? upgradedAssets+'impact-full-body.webp' : '');
    if (!url || (time<c[key+'Start'] && !c.captureImpactLayer)) return;

    const progress=clamp((time-c[key+'Start'])/c[key+'Duration']);
    const remaining=1-smooth(progress);
    const amount=c[key+'Strength'];
    const motion=c[key+'Motion'];
    const {vertical,reverse}=impactAxis(c[key+'Direction']);
    const direction=reverse ? -1 : 1;
    const travel=-direction*remaining*amount;
    const x=w*c[key+'X'], y=h*c[key+'Y'];
    const baseScale=(index===0 ? c.impactScale : c[key+'Scale'])*(c.impactLayers?.[key]?.scale || 1);
    let offset=0, cross=0, scale=1, rotation=0, flip=1;
    let alpha=smooth(progress*6);
    switch(motion) {
      case 'Scale and drift': offset=travel*.4; scale=1-remaining*amount*.85; break;
      case 'Slide': offset=travel; break;
      case 'Fade': alpha=Math.pow(smooth(progress),.35+2*amount); break;
      case 'Zoom out': scale=1+remaining*amount; break;
      case 'Pop': scale=1-remaining*amount+Math.sin(progress*Math.PI)*amount*.65; break;
      case 'Spin': rotation=travel*Math.PI*2; scale=1-remaining*amount*.45; break;
      case 'Swing': rotation=travel*Math.PI*.55; offset=travel*.35; break;
      case 'Bounce': offset=-direction*amount*(1-progress)*Math.abs(Math.cos(progress*Math.PI*3)); break;
      case 'Flip': flip=Math.cos(travel*Math.PI*.5); break;
      case 'Glitch': offset=travel*Math.sin(Math.floor(progress*28)*5)*.16; break;
      case 'Orbit':
        offset=travel*Math.cos(progress*Math.PI*2)*.65;
        cross=travel*Math.sin(progress*Math.PI*2)*.65;
        break;
    }
    const edit = c.impactLayers?.[key] || {};
    offset *= edit.parallaxGain ?? 1;
    cross *= edit.parallaxGain ?? 1;
    const cx = x + w*((vertical?cross:offset) + (edit.x || 0));
    const cy = y + h*((vertical?offset:cross) + (edit.y || 0));
    const asset = handoffMedia(url, time);
    const aw = asset instanceof HTMLVideoElement ? asset.videoWidth : asset?.naturalWidth;
    const ah = asset instanceof HTMLVideoElement ? asset.videoHeight : asset?.naturalHeight;
    rotation += (edit.rotation || 0) * Math.PI / 180;
    if (c.captureImpactLayer && aw && ah) {
      const fit = Math.min(w/aw,h/ah)*baseScale*scale;
      const width = aw*fit*Math.abs(vertical?1:flip);
      const height = ah*fit*Math.abs(vertical?flip:1);
      c.captureImpactLayer({id:key, name:index ? 'Cutout ' + (index + 1) : 'Main cutout', image:asset,
        x:cx, y:cy, z:edit.z ?? index*20, visible:alpha > .01 && !edit.hidden, visibleInVideo:!edit.hidden, rotation:edit.rotation || 0,
        width:Math.abs(Math.cos(rotation))*width + Math.abs(Math.sin(rotation))*height,
        height:Math.abs(Math.sin(rotation))*width + Math.abs(Math.cos(rotation))*height});
    }
    if (edit.hidden || !aw || !ah) return;
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(cx,cy);
    ctx.rotate(rotation);
    ctx.scale(vertical?1:flip,vertical?flip:1);
    if (motion==='Wipe') {
      const fit=Math.min(w/aw,h/ah)*baseScale*scale;
      const width=aw*fit, height=ah*fit;
      const visible=1-remaining*amount;
      const length=vertical?height:width;
      const edge=reverse ? length/2-length*visible : -length/2;
      ctx.beginPath();
      if (vertical) ctx.rect(-width/2,edge,width,length*visible);
      else ctx.rect(edge,-height/2,length*visible,height);
      ctx.clip();
    }
    const fit = Math.min(w/aw,h/ah)*baseScale*scale;
    ctx.drawImage(asset,-aw*fit/2,-ah*fit/2,aw*fit,ah*fit);
    ctx.restore();
  }

  function drawColorImpact(ctx,w,h,c,time) {
    if (!c.foregroundPass) image(ctx,c.impactBackground || documentaryAssets+'photo-night.webp',w,h,{scale:1.04});
    impactLayer ||= document.createElement('canvas');
    if (impactLayer.width!==w || impactLayer.height!==h) {
      impactLayer.width=w; impactLayer.height=h;
    }
    const layer=impactLayer.getContext('2d');
    layer.clearRect(0,0,w,h);
    const cutouts = impactCutouts.map((key,index)=>({
      z:c.impactLayers?.[key]?.z ?? index*20,
      draw:()=>drawImpactCutout(layer,w,h,c,time,key,index)
    }));
    for (const item of c.handoffExtraLayers || []) {
      cutouts.push({
        z:c.impactLayers?.[item.id]?.z ?? item.z,
        draw:()=>paintDepthMedia(layer,w,h,c,time,{...item,contain:true,capture:true})
      });
    }
    cutouts.sort((a,b)=>a.z-b.z).forEach(item=>item.draw());
    const progress=impactProgress(time,c.impactStart,c.impactEnd,c.impactSpeed);
    const phase=smooth(progress);
    const {vertical,reverse}=impactAxis(c.impactDirection);
    const held=c.impactMode==='Behind head and neck';
    drawImpactTitle(ctx,w,h,c,time);

    let alpha=1;
    if (c.impactMotion==='Fade in') alpha=phase;
    if (c.impactMotion==='Fade out') alpha=1-phase;
    if (c.impactMotion==='Fade in and out') alpha=smooth(Math.min(progress,1-progress)*2);
    if (alpha>0 && (progress>0 || c.impactMotion==='Fade out')) {
      impactTint ||= document.createElement('canvas');
      if(impactTint.width!==w || impactTint.height!==h) {
        impactTint.width=w; impactTint.height=h;
      }
      const tint=impactTint.getContext('2d');
      tint.clearRect(0,0,w,h);
      tint.save();
      tint.fillStyle=c.impactColor;
      if (c.impactMotion==='Sweep' && progress<1) {
        const length=vertical?h:w;
        const feather=length*.06;
        const edge=(reverse?1-phase:phase)*(length+2*feather)-feather;
        const color=vertical
          ? tint.createLinearGradient(0,edge-feather,0,edge+feather)
          : tint.createLinearGradient(edge-feather,0,edge+feather,0);
        color.addColorStop(reverse?1:0,c.impactColor);
        color.addColorStop(reverse?0:1,'transparent');
        tint.fillStyle=color;
      }
      if (c.impactMotion==='Scale') {
        const span=(vertical?h:w)*phase;
        if(vertical) tint.fillRect(0,reverse?h-span:0,w,span);
        else tint.fillRect(reverse?w-span:0,0,span,h);
      } else {
        tint.fillRect(0,0,w,h);
      }
      if (held) {
        tint.globalCompositeOperation='destination-in';
        const neck=tint.createLinearGradient(0,h*(c.neckLine-.055),0,h*(c.neckLine+.055));
        neck.addColorStop(0,'transparent');neck.addColorStop(1,'#000');
        tint.fillStyle=neck;tint.fillRect(0,0,w,h);
      }
      tint.restore();
      layer.save();
      layer.globalCompositeOperation='source-atop';
      layer.globalAlpha=c.impactAmount*alpha;
      layer.drawImage(impactTint,0,0);
      layer.restore();
    }
    ctx.drawImage(impactLayer,0,0);
  }

  const handoffVideos = new Map();
  function handoffMedia(url, time) {
    if (!/^data:video\//i.test(url || '') && !/\.(mp4|webm|mov)(?:[?#]|$)/i.test(url || '')) return loadImage(url);
    if (!handoffVideos.has(url)) {
      const video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.preload = 'auto'; video.src = url;
      const refresh = () => {
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        if (root && ['background-handoff', 'color-impact'].includes(root.dataset.effect)) window.MotionTemplateEffects?.step(stage, root.dataset.effect, Number(root.dataset.time || 0));
      };
      video.addEventListener('loadeddata', refresh);
      video.addEventListener('seeked', refresh);
      handoffVideos.set(url, video);
    }
    const video = handoffVideos.get(url);
    if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
      const target = Math.max(0, time % video.duration);
      if (Math.abs(video.currentTime - target) > .12 && !video.seeking) video.currentTime = target;
    }
    return video;
  }
  function paintDepthMedia(ctx,w,h,c,time,layer) {
    const edit = c.impactLayers?.[layer.id] || {};
    const asset = handoffMedia(layer.url,time);
    const aw = asset instanceof HTMLVideoElement ? asset.videoWidth : asset?.naturalWidth;
    const ah = asset instanceof HTMLVideoElement ? asset.videoHeight : asset?.naturalHeight;
    const fit = aw && ah ? (layer.contain ? Math.min : Math.max)(w/aw,h/ah)*(layer.scale || 1)*(edit.scale || 1) : 0;
    const x = w*(.5+(layer.x || 0)+(edit.x || 0));
    const y = h*(.5+(layer.y || 0)+(edit.y || 0));
    if (layer.capture) c.captureImpactLayer?.({
      ...layer, image:asset, x, y, width:aw*fit || w, height:ah*fit || h,
      z:edit.z ?? layer.z, visible:!!fit && !edit.hidden, visibleInVideo:!edit.hidden, rotation:edit.rotation || 0
    });
    if (!fit || edit.hidden) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate((edit.rotation || 0)*Math.PI/180);
    ctx.drawImage(asset,-aw*fit/2,-ah*fit/2,aw*fit,ah*fit);
    ctx.restore();
  }
  function drawBackgroundHandoff(ctx,w,h,c,time) {
    const first=c.firstBackground || documentaryAssets+'photo-street.webp';
    const next=c.nextBackground || documentaryAssets+'photo-city.webp';
    const subject=c.handoffSubject || upgradedAssets+'impact-full-body.webp';
    const reveal=smooth((time-c.revealStart)/c.revealLength);
    const {vertical,reverse}=impactAxis(c.revealDirection);
    const sign=reverse ? -1 : 1;
    const zoomProgress=smooth((time-c.handoffZoomStart)/c.handoffZoomLength);
    const zoom=1+c.handoffZoom*(c.handoffZoomDirection==='Out'?1-zoomProgress:zoomProgress);
    const backdropZoom=c.handoffZoomTarget==='Cutout'?1:zoom;
    const subjectZoom=c.handoffZoomTarget==='Background'?1:zoom;
    const layerZoom = (id, value) => 1+(value-1)*(c.impactLayers?.[id]?.parallaxGain ?? 1);
    const opening = {id:'opening',name:'Opening background',url:first,scale:layerZoom('opening',backdropZoom),z:0,visible:reveal<1 || c.revealStyle==='Slide'};
    const nextLayer = {id:'revealed',name:'Revealed background · transition',url:next,scale:layerZoom('revealed',backdropZoom),z:20,visible:reveal>0};
    const cutoutLayer = {id:'foreground',name:'Foreground cutout',url:subject,scale:c.handoffSubjectScale*layerZoom('foreground',subjectZoom),z:40,
      x:c.handoffSubjectX-.5,y:c.handoffSubjectY-.5,contain:true,visible:c.handoffSubjectOpacity>0};
    nextLayer.hit = (x,y) => {
      const along = vertical ? y/h : x/w;
      if (c.revealStyle==='Iris') return Math.hypot(x-w/2,y-h/2)<=Math.hypot(w,h)*reveal/2;
      if (c.revealStyle==='Crossfade') return reveal>=.5;
      const reverseHit = c.revealStyle==='Slide' ? !reverse : reverse;
      return (reverseHit ? 1-along : along)<=reveal;
    };
    function drawReveal() {
      if (reveal<=0) return;
      ctx.save();
      if (reveal<1) {
        if (c.revealStyle==='Crossfade') {
          ctx.globalAlpha=reveal;
        } else if (c.revealStyle==='Slide') {
          ctx.translate(vertical?0:-sign*w*(1-reveal),vertical?-sign*h*(1-reveal):0);
        } else {
          ctx.beginPath();
          if (c.revealStyle==='Iris') {
            ctx.arc(w/2,h/2,Math.hypot(w,h)*reveal/2,0,Math.PI*2);
          } else {
            // Sample a fixed noise field along the advancing edge so the ink stays coherent.
            const ink=c.revealStyle==='Ink spread';
            const start=reverse?1:0;
            const point=(along,cross)=>vertical?[cross*w,along*h]:[along*w,cross*h];
            ctx.moveTo(...point(start,0));
            for(let column=0;column<=80;column++) {
              const cross=column/80;
              const fringe=ink ? (inkNoise(cross*11,0)*.25+inkNoise(cross*31,1)*.11-.18)*Math.sin(reveal*Math.PI) : 0;
              ctx.lineTo(...point(start+sign*clamp(reveal+fringe),cross));
            }
            ctx.lineTo(...point(start,1));
            ctx.closePath();
          }
          ctx.clip();
        }
      }
      paintDepthMedia(ctx,w,h,c,time,nextLayer);
      ctx.restore();
    }
    const layers = [opening,nextLayer,cutoutLayer, ...(c.handoffExtraLayers || []).map(item => ({...item, scale: item.scale || 1, contain:true, visible:true}))].filter(layer => !(c.handoffRemovedLayers || []).includes(layer.id));
    const depth = layer => c.impactLayers?.[layer.id]?.z ?? layer.z;
    layers.sort((a,b)=>depth(a)-depth(b));
    for (const layer of layers) {
      const edit = c.impactLayers?.[layer.id] || {};
      if (c.captureImpactLayer) {
        const asset = handoffMedia(layer.url, time);
        const aw = asset instanceof HTMLVideoElement ? asset.videoWidth : asset?.naturalWidth;
        const ah = asset instanceof HTMLVideoElement ? asset.videoHeight : asset?.naturalHeight;
        const fit = aw && ah ? (layer.contain ? Math.min : Math.max)(w/aw,h/ah)*layer.scale*(edit.scale || 1) : 0;
        const slide = layer === nextLayer && c.revealStyle==='Slide' ? -sign*(1-reveal) : 0;
        c.captureImpactLayer({id:layer.id,name:layer.name,image:asset,z:depth(layer),visible:layer.visible && !!fit && !edit.hidden,visibleInVideo:!edit.hidden,rotation:edit.rotation || 0,hit:layer.hit,
          x:w*(.5+(layer.x || 0)+(edit.x || 0)+(vertical?0:slide)),
          y:h*(.5+(layer.y || 0)+(edit.y || 0)+(vertical?slide:0)),
          width:fit ? aw*fit : w,height:fit ? ah*fit : h});
      }
      if (edit.hidden) continue;
      if (layer === nextLayer) drawReveal();
      else {
        ctx.save();
        if (layer === cutoutLayer) ctx.globalAlpha=c.handoffSubjectOpacity;
        paintDepthMedia(ctx,w,h,c,time,layer);
        ctx.restore();
      }
    }
    if (c.handoffDust==='On') drawHandoffDust(ctx,w,h,c,time);
    editorialVignette(ctx,w,h,c.handoffVignette,c.handoffVignetteReach,c.handoffVignetteColor);
  }

  let documentSurface;
  function drawDocumentLines(ctx,text,x,y,width,lineHeight,maxLines) {
    let line='', rows=0;
    for(const word of String(text).trim().split(/\s+/)) {
      const next=line?line+' '+word:word;
      if(line && ctx.measureText(next).width>width) {
        ctx.fillText(line,x,y+rows*lineHeight,width);
        if(++rows>=maxLines) return;
        line=word;
      } else line=next;
    }
    if(line) ctx.fillText(line,x,y+rows*lineHeight,width);
  }

  function drawArchivalHighlight(ctx,w,h,c,time) {
    documentSurface ||= document.createElement('canvas');
    if(documentSurface.width!==w || documentSurface.height!==h) {
      documentSurface.width=w;
      documentSurface.height=h;
    }
    const page=documentSurface.getContext('2d');
    const highlight=smooth((time-c.documentHighlightStart)/c.documentHighlightDuration);
    const reveal=smooth((time-c.documentRevealStart)/c.documentRevealDuration);
    const family=c.documentTypeface+', serif';
    const left=w*.15, baseline=h*.405;
    page.fillStyle='#fcfbf7';
    page.fillRect(0,0,w,h);
    page.font='bold '+h*.078+'px '+family;
    const width=Math.min(w*.73,page.measureText(c.documentTitle).width);
    const markerWidth=(width+w*.014)*highlight;
    page.fillStyle=c.documentHighlight;
    const markerLeft=left-w*.007+(c.documentHighlightDirection==='Right to left'?width+w*.014-markerWidth:0);
    page.fillRect(markerLeft,baseline-h*.063,markerWidth,h*.078);
    page.fillStyle=c.documentInk;
    page.fillText(c.documentTitle,left,baseline,w*.73);
    page.font=h*.026+'px Arial';
    page.fillStyle=c.documentAccent;
    page.fillText(c.documentMeta,left,h*.48,w*.73);
    page.font=h*.037+'px '+family;
    page.fillStyle=c.documentInk;
    drawDocumentLines(page,c.documentAuthors,left,h*.58,w*.69,h*.077,3);
    ctx.drawImage(documentSurface,0,0);
    const blurStart=c.documentBlurTiming==='With paper'?c.documentRevealStart:c.documentBlurStart;
    const blurDuration=c.documentBlurTiming==='With paper'?c.documentRevealDuration:c.documentBlurDuration;
    let blurProgress=clamp((time-blurStart)/blurDuration);
    if(c.documentBlurCurve==='Smooth') blurProgress=smooth(blurProgress);
    if(c.documentBlurCurve==='Fast start') blurProgress=1-(1-blurProgress)**3;
    if(c.documentBlurCurve==='Hold then blur') blurProgress=smooth((blurProgress-.6)/.4);
    if(c.documentClearAt<1) blurProgress*=1-smooth((time-c.documentClearAt)/c.documentClearDuration);
    if(blurProgress>0 && c.documentBlur>0 && c.documentBlurOpacity>0) {
      ctx.save();
      ctx.globalAlpha=blurProgress*c.documentBlurOpacity;
      ctx.filter='blur('+c.documentBlur*blurProgress*h/540+'px)';
      ctx.drawImage(documentSurface,0,0);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha=blurProgress*c.documentTintOpacity;
    ctx.fillStyle=c.documentBlurColor;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
    if(reveal>0) {
      const pw=Math.min(w*.48,h*.63), ph=h*.91;
      const remaining=1-reveal;
      const dx=c.documentMotion==='Slide left'?w*remaining:c.documentMotion==='Slide right'?-w*remaining:0;
      const dy=c.documentMotion==='Slide up'?h*remaining:c.documentMotion==='Slide down'?-h*remaining:0;
      ctx.save();
      ctx.translate(w/2+dx,h/2+dy);
      if(c.documentMotion==='Fade') ctx.globalAlpha=reveal;
      if(c.documentMotion==='Scale') ctx.scale(.5+.5*reveal,.5+.5*reveal);
      ctx.translate(-pw/2,-ph/2);
      const stock=loadImage(c.documentPaper || documentAssets+'archival-page.webp');
      ctx.save();
      ctx.shadowColor='#0006';
      ctx.shadowBlur=h*.033;
      ctx.shadowOffsetY=h*.009;
      if(stock?.naturalWidth) ctx.drawImage(stock,0,0,pw,ph);
      else {ctx.fillStyle='#eeece6';ctx.fillRect(0,0,pw,ph);}
      ctx.restore();
      if(!c.documentPaper) {
        ctx.textAlign='center';
        ctx.fillStyle=c.documentAccent;
        ctx.font=pw*.029+'px Arial';
        ctx.fillText(c.documentMeta,pw/2,ph*.09,pw*.84);
        ctx.fillStyle=c.documentInk;
        ctx.fillRect(pw*.06,ph*.118,pw*.88,ph*.005);
        ctx.font='bold '+pw*.057+'px '+family;
        ctx.fillText(c.documentTitle,pw/2,ph*.18,pw*.87);
        ctx.fillRect(pw*.06,ph*.205,pw*.88,ph*.002);
        ctx.font=pw*.032+'px '+family;
        drawDocumentLines(ctx,c.documentAuthors,pw/2,ph*.29,pw*.78,ph*.031,5);
        ctx.font='bold '+pw*.038+'px '+family;
        ctx.fillText('Abstract',pw/2,ph*.56);
        ctx.textAlign='left';
        ctx.font=pw*.032+'px '+family;
        drawDocumentLines(ctx,c.documentBody,pw*.12,ph*.60,pw*.76,ph*.024,12);
      }
      ctx.restore();
    }
    ctx.save();
    const tick=Math.floor(time*75*c.documentGrainSpeed);
    ctx.globalAlpha=c.documentGrain;
    ctx.translate(Math.sin(tick*13)*w*.028,Math.cos(tick*7)*h*.028);
    image(ctx,c.documentTexture || documentAssets+'film-dust.webp',w,h,{scale:1.08});
    ctx.restore();
    editorialVignette(ctx,w,h,c.documentVignette,c.documentVignetteReach,c.documentVignetteColor);
  }

  function drawSpeakerQuote(ctx,w,h,c,time) {
    ctx.fillStyle=c.quoteBackdropColor;
    ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.globalAlpha=c.quoteBackdropOpacity;
    if(c.quoteBackdropStyle==='Image' || c.quoteBackdrop) image(ctx,c.quoteBackdrop || documentaryAssets+'photo-night.webp',w,h,{scale:1.03+time*.04});
    ctx.restore();
    editorialVignette(ctx,w,h,c.quoteVignette,c.quoteReach,c.quoteVignetteColor);
    const x=w*.12, y=h*.31, radius=h*.115;
    const portrait=loadImage(c.quotePortrait || base+'portrait.webp');
    ctx.save();
    ctx.beginPath();
    const outline=()=>{
      ctx.beginPath();
      if(c.quoteShape==='Circle') ctx.arc(x+radius,y,radius,0,Math.PI*2);
      else if(c.quoteShape==='Diamond') {
        ctx.moveTo(x+radius,y-radius);ctx.lineTo(x+2*radius,y);ctx.lineTo(x+radius,y+radius);ctx.lineTo(x,y);ctx.closePath();
      } else ctx.roundRect(x,y-radius,radius*2,radius*2,c.quoteShape==='Square'?0:radius*.34);
    };
    outline();
    ctx.fillStyle='#656063';
    ctx.fill();
    ctx.clip();
    if(portrait?.naturalWidth) {
      ctx.translate(x,y-radius);
      image(ctx,c.quotePortrait || base+'portrait.webp',radius*2,radius*2);
    }
    ctx.restore();
    if(c.quoteRingStyle!=='Off') {
      ctx.save();
      const pulse=.65+.35*Math.sin(time*c.quoteRingSpeed*Math.PI*4);
      ctx.globalAlpha=c.quoteRingBrightness*(c.quoteRingStyle==='Pulse'?pulse:1);
      ctx.strokeStyle=c.quoteRingColor;
      ctx.lineWidth=h*.005;
      ctx.shadowColor=c.quoteRingColor;
      ctx.shadowBlur=c.quoteRingStyle==='Steady'?0:h*.025*c.quoteRingGlow;
      if(c.quoteRingStyle==='Shimmer') {
        const gradient=ctx.createConicGradient(time*c.quoteRingSpeed*6,x+radius,y);
        gradient.addColorStop(0,'transparent');
        gradient.addColorStop(.36,c.quoteRingColor);
        gradient.addColorStop(.56,'transparent');
        gradient.addColorStop(1,'transparent');
        ctx.strokeStyle=gradient;
      }
      outline();
      ctx.stroke();
      ctx.restore();
    }
    const family=c.quoteFontFamily+', sans-serif';
    const textX=x+radius*2+w*.055;
    ctx.fillStyle=c.quoteColor;
    ctx.font='500 '+h*.073+'px '+family;
    ctx.fillText(c.speakerName,textX,y-h*.01,w*.6);
    ctx.font='400 '+h*.047+'px '+family;
    ctx.fillText(c.speakerRole,textX,y+h*.055,w*.6);
    const phase=clamp((time-c.quoteStart)/c.quoteDuration);
    const quote='“'+c.speakerQuote+'”';
    const words=quote.split(/\s+/);
    const chars=Array.from(quote);
    const count=c.speakerTyping==='Fade'?chars.length:c.speakerTyping==='Word by word'
      ? Array.from(words.slice(0,Math.floor(words.length*phase)).join(' ')).length
      : Math.floor(chars.length*phase);
    ctx.save();
    if(c.speakerTyping==='Fade') ctx.globalAlpha=smooth(phase);
    ctx.font='300 '+h*c.quoteFont+'px '+family;
    // Wrap the full quote first so the typewriter never moves previously drawn words.
    let row='', used=0, baseline=h*.55;
    for(const word of [...words,'']) {
      const candidate=row?row+' '+word:word;
      if(row && (!word || ctx.measureText(candidate).width>w*.76)) {
        ctx.fillText(Array.from(row).slice(0,Math.max(0,count-used)).join(''),x,baseline,w*.76);
        used+=Array.from(row).length+1;
        baseline+=h*c.quoteFont*1.34;
        row=word;
      } else row=candidate;
    }
    ctx.restore();
  }

  function editorialVignette(ctx,w,h,opacity,reach,color="#000000") {
    ctx.save();
    ctx.globalAlpha*=opacity;
    const edge=Math.hypot(w,h)/2;
    const gradient=ctx.createRadialGradient(w/2,h/2,edge*(1-reach),w/2,h/2,edge);
    gradient.addColorStop(0,'transparent');
    gradient.addColorStop(1,color);
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
  }

  function drawHandoffDust(ctx,w,h,c,time) {
    const age=Math.max(0,time-c.handoffDustStart);
    const drift=age*c.handoffDustSpeed;
    const motion=c.handoffDustMotion;
    const wrap=value=>value-Math.floor(value);
    ctx.save();
    const texture=c.handoffDustTexture && loadImage(c.handoffDustTexture);
    if(texture?.naturalWidth) {
      const direction=motion==='Fall'?1:motion==='Rise'?-1:0;
      const flicker=motion==='Flicker'?.7+.3*Math.sin(drift*22):1;
      ctx.globalAlpha=c.handoffDustAmount*smooth(age*12)*flicker;
      ctx.globalCompositeOperation='multiply';
      ctx.translate(motion==='Float'?Math.sin(drift*3)*w*.025:0,Math.sin(drift*2)*h*.035*direction);
      image(ctx,c.handoffDustTexture,w,h,{scale:1.12});
      ctx.restore();
      return;
    }
    for(let index=1;index<=120;index++) {
      const x=wrap(index*.61803399+(motion==='Float'?Math.sin(index+drift*3)*.035:0));
      const direction=motion==='Fall'?1:motion==='Flicker'?0:-1;
      const y=wrap(index*.75487766+direction*drift*(.12+index%7*.012));
      const flicker=.62+.38*Math.sin(index*3+drift*(motion==='Flicker'?22:4));
      ctx.globalAlpha=c.handoffDustAmount*smooth(age*12)*flicker;
      ctx.fillStyle=index%3?'#fff4db':'#30261d';
      ctx.beginPath();
      ctx.ellipse(x*w,y*h,h*(.0007+index%5*.00054),h*.0012,index,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  const screenVideos=new Map();
  function screenSource(url,seconds,id='screen-blur') {
    if (!/\.(mp4|mov|webm|mkv|m4v)(?:[?#]|$)/i.test(url)) return loadImage(url);
    const key=id+'|'+url;
    if (!screenVideos.has(key)) {
      if (screenVideos.size>=4) {
        const oldest=screenVideos.keys().next().value;
        screenVideos.get(oldest).removeAttribute('src');
        screenVideos.get(oldest).load();
        screenVideos.delete(oldest);
      }
      const video=document.createElement('video');
      video.muted=true; video.playsInline=true; video.preload='auto';
      video.addEventListener('seeked',()=>{
        const stage=document.getElementById('tpl-modal-preview-stage');
        const root=stage?.querySelector('[data-effect="'+id+'"]');
        if(root && !window.topCustomizerState?.isPlaying)
          window.MotionTemplateEffects?.step(stage,id,Number(root.dataset.time || 0));
      });
      video.addEventListener('loadeddata',()=>redrawEditorial(id),{once:true});
      video.src=url;
      screenVideos.set(key,video);
    }
    const video=screenVideos.get(key);
    if(Number.isFinite(video.duration) && !video.seeking) {
      const seek=Math.min(Math.max(0,video.duration-.033),Math.max(0,seconds));
      if(Math.abs(video.currentTime-seek)>.065) video.currentTime=seek;
    }
    return video.readyState>=2?video:null;
  }

  let grungeSurface;
  const grungeFontLoads=new Set();
  function drawGrungeText(ctx,w,h,c,seconds) {
    const look=grungeLooks[c.grungeLook] || grungeLooks['Antique bronze'];
    const background=c.grungeBackdrop==='Match style'?look.background:grungeBackdrops[c.grungeBackdrop];
    if(c.grungeBackdrop!=='Transparent' && !c.foregroundPass) {
      ctx.fillStyle=c.grungeBackgroundColor;
      ctx.fillRect(0,0,w,h);
      if(c.grungeBackdrop==='Custom image') image(ctx,c.grungeBackgroundImage,w,h);
      else if(background) image(ctx,grungeAssets+background+'.webp',w,h);
      editorialVignette(ctx,w,h,c.grungeVignette,.72);
    }
    grungeSurface ||= document.createElement('canvas');
    if(grungeSurface.width!==w || grungeSurface.height!==h) {
      grungeSurface.width=w;
      grungeSurface.height=h;
    }
    const layer=grungeSurface.getContext('2d');
    layer.clearRect(0,0,w,h);
    const motion=c.grungeMotion;
    const progress=motion==='Static'?1:smooth(seconds/c.grungeEntrance);
    const family=c.grungeTypeface==='Match style'?look.font:c.grungeTypeface;
    const lines=String(c.grungeTitle || '').split(/\r?\n/).slice(0,4);
    const size=Math.min(h*c.grungeSize,h*.82/lines.length);
    const textColor=c.grungeFill==='Solid color'?c.grungeTextColor:look.color;
    layer.save();
    layer.translate(w*c.grungeX,h*c.grungeY);
    layer.rotate(c.grungeAngle*Math.PI/180);
    const scale=motion==='Scale'?.62+.38*progress:motion==='Press'?1.22-.22*progress:1;
    layer.scale(scale,scale);
    layer.textAlign='center';
    layer.textBaseline='middle';
    const localFaces={Oswald:'Grunge Oswald',Cinzel:'Grunge Cinzel',Impact:'Grunge Anton'};
    const font=localFaces[family] || family;
    const generic=['Georgia','Cinzel'].includes(family)?'serif':'sans-serif';
    layer.font=(family==='Impact'?'400':'700')+' '+size+'px "'+font+'", '+generic;
    if(document.fonts && !grungeFontLoads.has(font)) {
      grungeFontLoads.add(font);
      document.fonts.load(layer.font).then(()=>redrawEditorial('grunge-text')).catch(()=>{});
    }
    layer.fillStyle=textColor;
    if(look.bleed) {
      layer.shadowColor=textColor;
      layer.shadowBlur=h*.006;
    }
    lines.forEach((line,i)=>layer.fillText(line,0,(i-(lines.length-1)/2)*size*1.1,w*.9));
    layer.restore();
    layer.save();
    layer.globalCompositeOperation='source-atop';
    const useMedia=c.grungeFill==='Image or video' && c.grungeMedia;
    const material=c.grungeFill==='Match style' && look.fill;
    const fill=useMedia?screenSource(c.grungeMedia,seconds*c.grungeMediaSpeed,'grunge-text'):
      material?loadImage(grungeAssets+material+'.webp'):null;
    if(fill) {
      const fw=fill.videoWidth || fill.naturalWidth, fh=fill.videoHeight || fill.naturalHeight;
      if(fw && fh) {
        const zoom=Math.max(w/fw,h/fh)*c.grungeMediaZoom;
        layer.drawImage(fill,(w-fw*zoom)/2+w*c.grungeMediaX,(h-fh*zoom)/2+h*c.grungeMediaY,fw*zoom,fh*zoom);
      }
    }
    if(material || c.grungeFill==='Moving light') {
      const sweep=(seconds*c.grungeMediaSpeed*.23)%1.5-.25;
      const light=layer.createLinearGradient(w*(sweep-.25),0,w*(sweep+.25),h);
      light.addColorStop(0,'transparent');
      light.addColorStop(.44,'rgba(255,241,202,.46)');
      light.addColorStop(.65,'rgba(32,12,5,.30)');
      light.addColorStop(1,'transparent');
      layer.fillStyle=light;
      layer.fillRect(0,0,w,h);
    }
    layer.globalCompositeOperation='destination-out';
    layer.globalAlpha=look.wear==='stencil'?clamp(c.grungeWear*1.85):c.grungeWear;
    image(layer,grungeAssets+'wear-'+look.wear+'.webp',w,h);
    layer.restore();
    ctx.save();
    ctx.globalAlpha=progress;
    if(motion==='Wipe') {
      ctx.beginPath();ctx.rect(0,0,w*progress,h);ctx.clip();
    }
    if(look.relief && c.grungeRelief>0) {
      ctx.shadowColor='rgba(0,0,0,'+c.grungeRelief+')';
      ctx.shadowBlur=h*.018*c.grungeRelief;
      ctx.shadowOffsetY=h*.022*c.grungeRelief;
    }
    ctx.drawImage(grungeSurface,0,0);
    ctx.restore();
  }

  function drawFinancialThriller(ctx,w,h,c,seconds) {
    const source=c.thrillerImage || thrillerBackgrounds[c.thrillerBackdrop] || thrillerBackgrounds['Night trading district'];
    const speed=Number(c.thrillerSpeed)||.72;
    const phase=seconds*speed;
    const direction=c.thrillerDirection==='Right to left'?-1:1;
    const motion=c.thrillerMotion || 'Slow push';
    let zoom=Number(c.thrillerZoom)||1.12,driftX=0,driftY=0;
    if(motion==='Slow push') zoom*=1+.035*(.5+.5*Math.sin(phase*.8));
    if(motion==='Lateral drift') driftX=Math.sin(phase*.7)*w*.035*direction;
    if(motion==='Handheld drift') {
      driftX=(Math.sin(phase*3.1)+.45*Math.sin(phase*7.7))*w*.006;
      driftY=(Math.cos(phase*2.6)+.35*Math.sin(phase*6.2))*h*.008;
    }
    const focusSize=c.thrillerFocusSize == null ? .48 : Number(c.thrillerFocusSize);
    const fx=w*(c.thrillerFocusX == null ? .5 : Number(c.thrillerFocusX));
    const fy=h*(c.thrillerFocusY == null ? .48 : Number(c.thrillerFocusY));
    const activeFocusSize=motion==='Focus pulse'?focusSize+.045*Math.sin(phase*1.7):focusSize;
    ctx.save();
    ctx.translate(w/2+driftX,h/2+driftY);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h/2);
    ctx.filter='brightness(.78) contrast(1.13) saturate(.82)';
    image(ctx,source,w,h);
    ctx.restore();

    const tint=String(c.thrillerTint||'#030711').match(/^#([\da-f]{6})$/i);
    const rgb=tint?[parseInt(tint[1].slice(0,2),16),parseInt(tint[1].slice(2,4),16),parseInt(tint[1].slice(4,6),16)]:[3,7,17];
    ctx.save();
    ctx.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},.12)`;ctx.fillRect(0,0,w,h);
    const darkness=Math.max(0,Math.min(1,Number(c.thrillerDarkness)||0));
    if(darkness>0) {
      ctx.save();ctx.translate(fx,fy);ctx.scale(1,h/w);ctx.translate(-fx,-fy);
      const radius=w*.74;
      const focusRadius=radius*Math.max(.08,Math.min(.95,activeFocusSize));
      const feather=Math.max(.05,Math.min(.95,c.thrillerFeather == null ? .52 : Number(c.thrillerFeather)));
      const gradient=ctx.createRadialGradient(fx,fy,focusRadius*(1-feather),fx,fy,radius);
      gradient.addColorStop(0,`rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      gradient.addColorStop(Math.max(.05,Math.min(.95,1-feather*.45)),`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${darkness*.34})`);
      gradient.addColorStop(1,`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${darkness})`);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);ctx.restore();
    }
    const grain=Math.max(0,Math.min(.5,Number(c.thrillerGrain)||0));
    if(grain>0) {
      ctx.globalAlpha=grain*.22;ctx.fillStyle='#fff';
      for(let i=0;i<125;i++) {
        const x=(i*97.31+Math.sin(phase+i)*13.7)%w;
        const y=(i*53.77+Math.cos(phase*.7+i)*17.3)%h;
        ctx.fillRect((x+w)%w,(y+h)%h,1.2,1.2);
      }
    }
    if(c.thrillerTitle || c.thrillerCaption) {
      ctx.save();ctx.globalAlpha=.96;ctx.shadowColor='rgba(0,0,0,.82)';ctx.shadowBlur=h*.018;
      if(c.thrillerTitle) title(ctx,String(c.thrillerTitle).toUpperCase(),w/2,h*.78,h*.055,c.thrillerTextColor,w*.84);
      if(c.thrillerCaption) {
        ctx.font='600 '+Math.max(10,h*.021)+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle=c.thrillerTextColor;ctx.globalAlpha=.78;ctx.fillText(c.thrillerCaption,w/2,h*.85,w*.78);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  const clippingAssets='/assets/newspaper-clippings/';
  function projectNewsprint(ctx,img,width,height,yaw,pitch,bend) {
    const sy=Math.sin(yaw), cy=Math.cos(yaw), sp=Math.sin(pitch), cp=Math.cos(pitch);
    const focal=width*2.9;
    const project=(u,v)=>{
      const x=(u-.5)*width, y=(v-.5)*height;
      const z=width*bend*(.18*Math.sin(Math.PI*u)+.085*Math.abs(2*u-1));
      const turnX=x*cy+z*sy, turnZ=z*cy-x*sy;
      const perspective=focal/(focal-(y*sp+turnZ*cp));
      return [turnX*perspective,(y*cp-turnZ*sp)*perspective];
    };
    const strips=32;
    for(let i=0;i<strips;i++) {
      const u=i/strips, next=(i+1)/strips;
      const a=project(u,0), b=project(next,0), d=project(u,1);
      const dx=b[0]-a[0], dy=b[1]-a[1];
      ctx.save();
      ctx.transform(dx,dy,d[0]-a[0],d[1]-a[1],a[0],a[1]);
      // Adjacent strips overlap slightly to cover antialiasing at the crease.
      const stripWidth=img.naturalWidth/strips;
      const left=i?stripWidth*.17:0;
      const right=i+1<strips?stripWidth*.17:0;
      ctx.drawImage(img,u*img.naturalWidth-left,0,stripWidth+left+right,img.naturalHeight,
        -left/stripWidth,0,1+(left+right)/stripWidth,1);
      ctx.restore();
    }
  }

  function drawNewspaperClippings(ctx,w,h,c,time,seconds) {
    const layout=c.clippingsLayout || 'Torn clippings';
    const shade=ctx.createRadialGradient(w*.49,h*.44,h*.12,w*.49,h*.44,w*.68);
    if (layout==='Evidence spread') {
      shade.addColorStop(0,'#2b241d'); shade.addColorStop(1,'#0d0b09');
    } else if (layout==='Front-page feature') {
      shade.addColorStop(0,'#1f2937'); shade.addColorStop(1,'#07090f');
    } else if (layout==='Folded newspaper') {
      shade.addColorStop(0,'#27272a'); shade.addColorStop(1,'#09090b');
    } else {
      shade.addColorStop(0,'#262521'); shade.addColorStop(1,'#0c0e14');
    }
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,w,h);
    if(c.clippingBackdrop) image(ctx,c.clippingBackdrop,w,h);
    const clippingUrls=[c.clippingOne,c.clippingTwo,c.clippingThree];
    const foldedUrl=clippingAssets+'folded-edition.webp';
    const edition=loadImage(c.foldedEdition)?.naturalWidth?loadImage(c.foldedEdition):loadImage(foldedUrl);
    for (let s=1;s<=3;s++) loadImage(clippingAssets+'clipping-'+s+'.webp');
    const layouts={
      'Torn clippings': [[0,.28,.56,-.24,.46],[2,.74,.59,.21,.43],[1,.52,.43,-.08,.48]],
      'Folded newspaper': [[3,.50,.50,-.05,.82]],
      'Evidence spread': [[0,.21,.49,-.12,.34],[1,.50,.52,.04,.35],[2,.79,.48,.14,.34]],
      'Front-page feature': [[0,.23,.62,-.28,.36],[2,.77,.58,.24,.35],[3,.50,.47,-.04,.74]],
      'Diagonal stack': [[0,.32,.34,-.16,.40],[1,.50,.50,.04,.44],[2,.68,.66,.18,.40]]
    };
    const placements=layouts[layout] || layouts['Torn clippings'];
    const clock=seconds*(c.clippingSpeed ?? 1), amount=c.clippingStrength ?? .75, spread=c.clippingSpread ?? 1;
    const entrance=c.clippingEntrance || 'One by one';
    const stagger=c.clippingStagger ?? .18;
    const tiltRad=((c.clippingTilt ?? 8)*Math.PI)/180;
    const camZoom=(c.clippingZoom ?? 1.06)+(c.clippingMotion==='Camera glide'?Math.sin(clock*.75)*.06*amount:c.clippingMotion==='3D tilt & push'?smooth(time)*.14*amount:0);

    ctx.save();
    ctx.translate(w*.5,h*.5);
    ctx.scale(camZoom,camZoom);
    ctx.translate(-w*.5,-h*.5);

    placements.forEach(([slot,x,y,angle,size],index)=>{
      const folded=slot===3;
      const custom=folded?null:loadImage(clippingUrls[slot]);
      const fallbackPaper=loadImage(clippingAssets+'clipping-'+((slot%3)+1)+'.webp');
      const paper=folded?(edition?.naturalWidth?edition:fallbackPaper):custom?.naturalWidth?custom:fallbackPaper;
      if(!paper?.naturalWidth) return;

      const phase=clock*2.15+index*1.7;
      const motion=c.clippingMotion || 'Camera glide';
      const delay=entrance==='One by one' || entrance==='Tilted cascade'?index*stagger:0;
      const enterProg=entrance==='Already visible'?1:smooth((time*(c.clippingSpeed ?? 1)-delay)/.38);
      if (enterProg<=.001) return;

      const depth=0.65+index*0.32;
      const arrival=smooth((time*(c.clippingSpeed ?? 1)-index*.10)/.57);
      const scatter=motion==='Scatter and settle'?1-arrival:0;
      const fan=motion==='Stack fan'?arrival:1;
      const drift=motion==='Camera glide'?Math.sin(clock*.95)*amount:0;
      const driftY=motion==='Camera glide'?Math.cos(clock*.75)*amount:0;
      const push=motion==='3D tilt & push'?Math.sin(clock*1.1+index*.5)*amount:0;
      const flutter=motion==='Flutter'?Math.sin(phase)*amount:0;
      const spin=motion==='Turntable'?Math.sin(clock*1.8)*amount:0;

      const tiltBoost=entrance==='Tilted cascade'?(1-enterProg)*.55*(index%2===0?-1:1):0;
      const enterScale=entrance==='Already visible'?1:.72+.28*enterProg;
      const enterY=(entrance==='One by one'||entrance==='Tilted cascade')?(1-enterProg)*.18:0;

      const width=Math.min(w*size,h*(folded?1.16:.79))*(c.clippingScale ?? 1)*enterScale;
      const height=width*paper.naturalHeight/paper.naturalWidth;
      const sh=c.clippingShadow ?? .65;

      ctx.save();
      ctx.globalAlpha*=Math.min(1,enterProg*1.4);
      ctx.translate(
        w*(.5+(x-.5)*spread*fan+drift*.09*depth+(index-1)*scatter*amount*.28),
        h*(y+enterY+driftY*.04*depth+flutter*.06-scatter*amount*.40)
      );
      ctx.rotate(angle*fan+tiltRad*(index-1)*.35+tiltBoost+flutter*.18+push*.12+scatter*(index-1)*amount*.55);
      ctx.shadowColor=`rgba(0,0,0,${(.65*sh).toFixed(2)})`;
      ctx.shadowBlur=h*.035*sh;
      ctx.shadowOffsetX=w*.012*sh;
      ctx.shadowOffsetY=h*.022*sh;
      projectNewsprint(
        ctx,paper,width,height,
        (c.clippingYaw ?? -.15)+spin*.92+drift*.35+push*.42+flutter*.28,
        (c.clippingPitch ?? .12)+tiltRad*.45+push*.28+flutter*.28,
        c.clippingBend ?? .55
      );
      ctx.restore();
    });
    ctx.restore();
  }

  function drawCircleReveal(ctx,w,h,c,time) {
    const assets='/assets/cinematic-motion/';
    const incoming=c.irisLandscape || assets+'film-landscape.webp';
    const start=c.irisStart/100;
    const end=Math.max(start+.01,c.irisEnd/100);
    let progress=clamp((time-start)/(end-start));
    if(c.irisEasing==='Smooth') progress=smooth(progress);
    if(c.irisEasing==='Ease in') progress=progress**2;
    if(c.irisEasing==='Ease out') progress=1-(1-progress)**2;
    if(progress>=1) {
      image(ctx,incoming,w,h);
      return;
    }
    image(ctx,c.irisStreet || assets+'next.webp',w,h);
    const x=w*c.irisCenterX,y=h*c.irisCenterY;
    const cover=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
    const opening=c.irisInitial/100+(1-c.irisInitial/100)*progress;
    if(opening<=0) return;
    const shape=c.irisShape;
    const rotation=c.irisRotation*Math.PI/180;
    const path=new Path2D();
    if(shape==='Circle' || shape==='Oval') {
      const ratio=shape==='Oval'?.63:1;
      const radius=cover*opening/ratio;
      path.ellipse(x,y,radius,radius*ratio,rotation,0,2*Math.PI);
    } else if(shape==='Rounded square') {
      const radius=cover*opening*1.12;
      const square=new Path2D();
      square.roundRect(-radius,-radius,radius*2,radius*2,radius*.28);
      path.addPath(square,new DOMMatrix().translate(x,y).rotate(c.irisRotation));
    } else {
      const star=shape==='Star';
      const count=star?c.irisStarPoints*2:shape==='Hexagon'?6:4;
      const inner=star?.49:1;
      // Use the shortest distance from center to an edge so corners fully clear.
      const angle=2*Math.PI/count;
      const edgeDistance=inner*Math.sin(angle)/Math.hypot(1-inner*Math.cos(angle),inner*Math.sin(angle));
      const radius=cover*opening/edgeDistance;
      for(let i=0;i<count;i++) {
        const theta=rotation-Math.PI/2+i*angle;
        const length=radius*(star && i%2?inner:1);
        path[i?'lineTo':'moveTo'](x+Math.cos(theta)*length,y+Math.sin(theta)*length);
      }
      path.closePath();
    }
    ctx.save();
    ctx.clip(path);
    image(ctx,incoming,w,h);
    ctx.restore();
    if(c.irisEdge>0) {
      ctx.save();
      ctx.strokeStyle=c.irisEdgeColor;
      ctx.lineWidth=c.irisEdge*h/540;
      ctx.stroke(path);
      ctx.restore();
    }
  }

  function drawScreenRecording(ctx,w,h,c,seconds) {
    const url=c.recording || upgradedAssets+'sample-screen.jpg';
    const media=screenSource(url,seconds);
    const framed=c.recordingFrame==='On';
    const sw=framed?w*.86:w, sh=framed?h*.8:h;
    const x=(w-sw)/2,y=(h-sh)/2+(framed?h*.025:0);
    const phase=seconds*c.focusSpeed*2.1;
    const dx=['Horizontal scan','Orbit'].includes(c.focusMotion)?Math.sin(phase)*c.focusTravel:0;
    const dy=['Vertical scan','Orbit'].includes(c.focusMotion)?Math.cos(phase)*c.focusTravel:0;
    const fx=x+sw*clamp(c.focusX+dx), fy=y+sh*clamp(c.focusY+dy);
    const pulse=c.focusMotion==='Pulse'?1+Math.sin(phase)*c.focusTravel:1;
    const fw=sw*c.focusSize*pulse, fh=fw*c.focusAspect;
    const focusPath=()=>{
      ctx.beginPath();
      if(c.focusShape==='Circle') ctx.arc(fx,fy,fw/2,0,2*Math.PI);
      else if(c.focusShape==='Oval') ctx.ellipse(fx,fy,fw/2,fh/2,0,0,2*Math.PI);
      else if(c.focusShape==='Diamond') {
        ctx.moveTo(fx,fy-fh/2);ctx.lineTo(fx+fw/2,fy);
        ctx.lineTo(fx,fy+fh/2);ctx.lineTo(fx-fw/2,fy);ctx.closePath();
      } else ctx.roundRect(fx-fw/2,fy-fh/2,fw,fh,c.focusShape==='Rectangle'?0:h*c.focusCorner);
    };
    const paint=()=>{
      const mw=media?.videoWidth || media?.naturalWidth, mh=media?.videoHeight || media?.naturalHeight;
      if(!mw || !mh) return;
      const scale=Math.max(sw/mw,sh/mh);
      ctx.drawImage(media,x+(sw-mw*scale)/2,y+(sh-mh*scale)/2,mw*scale,mh*scale);
    };
    ctx.save();
    ctx.fillStyle='#0e1621';ctx.fillRect(0,0,w,h);
    const motion=smooth(seconds*c.screenMotionSpeed);
    const amount=c.screenMotionAmount;
    ctx.translate(w/2,h/2);
    if(c.screenMotion==='3D drift') {
      const tilt=Math.cos(seconds*c.screenMotionSpeed*1.6)*amount;
      ctx.transform(1-Math.abs(tilt)*.22,tilt*.13,tilt*.19,1,tilt*w*.055,0);
    } else if(c.screenMotion==='Slide across') {
      ctx.translate(w*(motion-.5)*amount*.24,0);
    } else if(c.screenMotion==='Push in' || c.screenMotion==='Pull back') {
      const scale=1+(c.screenMotion==='Push in'?motion:1-motion)*amount*.21;
      ctx.scale(scale,scale);
    }
    ctx.translate(-w/2,-h/2);
    if(framed) {
      ctx.fillStyle='#202b39';ctx.beginPath();ctx.roundRect(x-2,y-h*.052,sw+4,sh+h*.052+2,h*.012);ctx.fill();
      ['#f27273','#f3c36a','#68ca9c'].forEach((color,i)=>{
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(x+h*(.026+i*.022),y-h*.025,h*.005,0,Math.PI*2);ctx.fill();
      });
    }
    ctx.save();
    ctx.beginPath();ctx.rect(x,y,sw,sh);ctx.clip();
    const blurTime=seconds*c.screenBlurSpeed;
    let blurRamp=1;
    if(c.screenBlurMotion==='Blur in') blurRamp=smooth(blurTime);
    if(c.screenBlurMotion==='Blur out') blurRamp=1-smooth(blurTime);
    if(c.screenBlurMotion==='Pulse') blurRamp=.5+.5*Math.cos(blurTime*3);
    if(c.screenBlurOpacity<1) paint();
    ctx.save();
    ctx.globalAlpha=c.screenBlurOpacity;
    ctx.filter='blur('+c.screenBlur*blurRamp*h/540+'px)';
    paint();
    ctx.restore();
    if(c.focusLens==='On') {
      ctx.save();
      focusPath();ctx.clip();
      ctx.filter='blur('+c.focusBlur*h/540+'px)';
      ctx.translate(fx,fy);ctx.scale(c.focusZoom,c.focusZoom);ctx.translate(-fx,-fy);paint();ctx.restore();
      if(c.focusOutlineWidth>0) {
        ctx.strokeStyle=c.focusOutline;ctx.lineWidth=h*c.focusOutlineWidth;
        focusPath();ctx.stroke();
      }
    }
    ctx.restore();
    if(c.recordingHud==='On') {
      const mins=Math.floor(seconds/60), secs=Math.floor(seconds)%60;
      ctx.fillStyle='rgba(8,13,20,.86)';ctx.fillRect(x+h*.017,y+h*.017,h*.173,h*.042);
      ctx.fillStyle=Math.floor(seconds*2)%2?'#a7484c':'#ff5f61';
      ctx.beginPath();ctx.arc(x+h*.034,y+h*.038,h*.006,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#f1f5f9';ctx.font=`700 ${h*.018}px monospace`;
      ctx.fillText(`REC ${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`,x+h*.049,y+h*.044);
    }
    ctx.restore();
  }

  const mapPalettes={
    'Terrain green':['#123044','#557359','#8ea78c'],
    'Blueprint blue':['#142c48','#507b96','#b2d0de'],
    'Political graphite':['#18222c','#555d64','#a5bac3'],
    'Atlas grid':['#232e42','#65758e','#b7c2d0']
  };
  let countryPaths, landMask, mapLoading, pinScene, pinLoading;
  function redrawEditorial(id) {
    const stage=document.getElementById('tpl-modal-preview-stage');
    const root=stage?.querySelector(`[data-effect="${id}"]`);
    if(root) window.MotionTemplateEffects?.step(stage,id,Number(root.dataset.time || 0));
  }

  function loadCountryPaths() {
    if (mapLoading) return;
    mapLoading=fetch(upgradedAssets+'countries.json').then(response=>{
      if(!response.ok) throw new Error('Map geometry unavailable');
      return response.json();
    }).then(countries=>{
      landMask=new Path2D();
      countryPaths=countries.map(([name,code,polygons])=>{
        const path=new Path2D();
        for(const polygon of polygons) for(const ring of polygon) {
          ring.forEach(([lon,lat],i)=>path[i?'lineTo':'moveTo']((lon+180)/360,(78-lat)/138));
          path.closePath();
        }
        landMask.addPath(path);
        const ring=polygons.map(polygon=>polygon[0]).sort((a,b)=>b.length-a.length)[0];
        const center=ring?.reduce(([lat,lon],[x,y])=>[lat+y/ring.length,lon+x/ring.length],[0,0]);
        return {name,code,path,center};
      });
      redrawEditorial('map-pin-drop');
    }).catch(()=>{countryPaths=[];});
  }

  function loadMapPin() {
    if(pinLoading) return;
    pinLoading=import('/vendor/three.module.js').then(T=>{
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(176,176);
      const scene=new T.Scene();
      const camera=new T.PerspectiveCamera(29,1,.1,30);
      camera.position.set(2.15,1.35,5.7);camera.lookAt(0,.1,0);
      scene.add(new T.HemisphereLight(0xffffff,0x475061,2.1));
      const light=new T.DirectionalLight(0xffffff,3.3);light.position.set(-2,4,4);scene.add(light);
      const material=new T.MeshStandardMaterial({color:0xeb412d,roughness:.22,metalness:.17});
      const shaftMaterial=new T.MeshStandardMaterial({color:0xadb9ca,roughness:.24,metalness:.82});
      const ball=new T.Mesh(new T.SphereGeometry(.43,30,24),material);ball.position.y=.43;
      const shaft=new T.Mesh(new T.ConeGeometry(.065,.95,20),shaftMaterial);shaft.rotation.z=Math.PI;shaft.position.y=-.28;
      const tack=new T.Mesh(new T.CylinderGeometry(.38,.32,.21,32),material);tack.position.y=.48;
      const marker=new T.Mesh(new T.TorusGeometry(.31,.126,18,36),material);marker.position.y=.33;
      const point=new T.Mesh(new T.ConeGeometry(.22,.76,30),material);point.rotation.z=Math.PI;point.position.y=-.19;
      scene.add(ball,shaft,tack,marker,point);
      pinScene={renderer,scene,camera,material,ball,shaft,tack,marker,point,anchor:new T.Vector3()};
      redrawEditorial('map-pin-drop');
    }).catch(()=>{pinScene=null;});
  }

  function renderMapPin(ctx,x,y,size,c) {
    loadMapPin();
    if(pinScene) {
      const {renderer,scene,camera,material,ball,shaft,tack,marker,point}=pinScene;
      const markerStyle=c.pinLook==='Map marker';
      material.color.set(c.pinLook==='Brass tack' && c.pinTint==='#eb412d'?'#ce963f':c.pinTint);
      ball.visible=c.pinLook==='Glass ball';
      tack.visible=c.pinLook==='Brass tack';
      shaft.visible=!markerStyle;
      marker.visible=point.visible=markerStyle;
      const key=c.pinLook+':'+c.pinTint;
      if(pinScene.renderedKey!==key) {
        renderer.render(scene,camera);
        pinScene.anchor.set(0,markerStyle?-.57:-.755,0).project(camera);
        pinScene.renderedKey=key;
      }
      ctx.drawImage(renderer.domElement,x-size*(pinScene.anchor.x+1)/2,y-size*(1-pinScene.anchor.y)/2,size,size);
      return;
    }
    ctx.fillStyle=c.pinTint;ctx.beginPath();ctx.arc(x,y-size*.35,size*.16,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#cad2dc';ctx.lineWidth=Math.max(1,size*.026);ctx.beginPath();ctx.moveTo(x,y-size*.21);ctx.lineTo(x,y);ctx.stroke();
  }

  function mapWaypoints(value) {
    const points=String(value).split(';').slice(0,16).map(pair=>pair.trim().split(/[,\s]+/).map(Number))
      .filter(([lat,lon])=>Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=-90&&lat<=90&&lon>=-180&&lon<=180);
    return points.length?points:[[50.45,30.523]];
  }

  function drawMapDrop(ctx,w,h,c,time,seconds) {
    const motion=smooth((time-c.mapMotionStart)/c.mapMotionLength);
    const {vertical,reverse}=impactAxis(c.mapGlideDirection);
    const sign=reverse?-1:1;
    const dx=vertical?0:sign*w;
    const dy=vertical?sign*h:0;
    if (c.mapSceneMotion==='Glide to another map' && motion>0) {
      ctx.save();
      ctx.translate(dx*motion,dy*motion);
      drawMapScene(ctx,w,h,c,time,seconds);
      ctx.translate(-dx,-dy);
      drawMapScene(ctx,w,h,{...c,mapLook:c.mapNextLook,mapCountry:c.mapNextCountry,
        mapRouteStyle:'Off'},time,seconds,0,0,0,true);
      ctx.restore();
      return;
    }
    const parallax=c.mapSceneMotion==='Opposing parallax'?motion*c.mapMotionAmount:0;
    const oceanZoom=c.mapSceneMotion==='Backdrop zoom out'?(1-motion)*c.mapMotionAmount:0;
    drawMapScene(ctx,w,h,c,time,seconds,dx*parallax*.32,dy*parallax*.32,oceanZoom);
  }

  function drawMapScene(ctx,w,h,c,time,seconds,shiftX=0,shiftY=0,oceanZoom=0,hideRoute=false) {
    loadCountryPaths();
    const [ocean,land,border]=mapPalettes[c.mapLook] || mapPalettes['Terrain green'];
    const zw=w*c.mapZoom, zh=h*c.mapZoom;
    const ox=w/2-zw*c.mapCenterX+shiftX, oy=h/2-zh*c.mapCenterY+shiftY;
    const project=([lat,lon])=>[ox+(lon+180)/360*zw,oy+(78-lat)/138*zh];
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    ctx.fillStyle=ocean;ctx.fillRect(0,0,w,h);
    if(c.mapWater==='On' || oceanZoom>0 || c.mapSceneMotion==='Backdrop zoom out' || c.mapSceneMotion==='Opposing parallax') {
      ctx.save();ctx.globalAlpha=.2;
      const waterTime=c.mapWater==='On'?seconds:0;
      ctx.translate(Math.sin(waterTime*.42)*w*.045-shiftX,Math.cos(waterTime*.29)*h*.03-shiftY);
      image(ctx,base+'water.webp',w,h,{scale:1.13+oceanZoom+2*Math.max(Math.abs(shiftX/w),Math.abs(shiftY/h))});ctx.restore();
    }
    if(c.mapLook==='Atlas grid') {
      ctx.strokeStyle='rgba(200,219,233,.17)';ctx.lineWidth=1;ctx.beginPath();
      for(let lon=-180;lon<=180;lon+=30){const [x]=project([0,lon]);ctx.moveTo(x,0);ctx.lineTo(x,h);}
      for(let lat=-60;lat<=75;lat+=15){const [,y]=project([lat,0]);ctx.moveTo(0,y);ctx.lineTo(w,y);}
      ctx.stroke();
    }
    const selected=String(c.mapCountry).trim().toLowerCase();
    const active=countryPaths?.filter(({name,code})=>[name,code].some(value=>String(value).toLowerCase()===selected)) || [];
    const origin=countryPaths?.find(country=>country.name===c.mapOrigin);
    ctx.save();
    ctx.translate(ox,oy);ctx.scale(zw,zh);
    ctx.fillStyle=land;ctx.strokeStyle=border;ctx.lineWidth=.00065;
    for(const {path} of countryPaths || []) {
      ctx.fill(path,'evenodd');
    }
    const relief=c.mapLook==='Terrain green' && loadImage(upgradedAssets+'map-relief.webp');
    if(relief?.naturalWidth && landMask) {
      ctx.save();ctx.clip(landMask,'evenodd');ctx.globalAlpha=.9;ctx.drawImage(relief,0,0,1,1);ctx.restore();
    }
    if(c.mapBorders==='On') for(const {path} of countryPaths || []) ctx.stroke(path);
    ctx.globalAlpha=smooth((time-.14)*3);
    ctx.fillStyle=c.countryFill;ctx.strokeStyle=c.countryBorder;ctx.lineWidth=.00165;
    for(const {path} of active){ctx.fill(path,'evenodd');ctx.stroke(path);}
    if(!hideRoute && origin && c.mapOriginHighlight==='On') {
      ctx.fillStyle=c.mapOriginFill;
      ctx.fill(origin.path,'evenodd');
      ctx.stroke(origin.path);
    }
    ctx.restore();
    if(c.mapClouds==='On') {
      for(let i=0;i<5;i++) {
        const cx=((i*.29+seconds*.024)%1.36-.18)*w, cy=h*(.13+(i*17%41)/65);
        const cloud=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.12);
        cloud.addColorStop(0,'rgba(218,235,246,.19)');cloud.addColorStop(1,'transparent');
        ctx.fillStyle=cloud;ctx.fillRect(cx-w*.12,cy-w*.12,w*.24,w*.24);
      }
    }
    if(hideRoute) {
      ctx.restore();
      return;
    }
    const waypoints=mapWaypoints(c.mapStops);
    const automatic=c.mapDestinationMode==='Selected country' && active[0]?.center;
    const defaultRoute=c.mapStops==='40.713, -74.006; 51.507, -0.128; 50.450, 30.523';
    if (automatic && active[0].name!=='Ukraine') {
      if (defaultRoute) waypoints.splice(1);
      waypoints[waypoints.length===1?1:waypoints.length-1]=automatic;
    }
    if(c.mapRouteMode==='Country stops' && c.mapDestinationMode!=='Manual waypoints') {
      const destination=active[0]?.name==='Ukraine'? [50.45,30.523] : automatic;
      const via=Array.from({length:Number(c.mapStopCount)},(_,index)=>
        countryPaths?.find(country=>country.name===c['mapVia'+(index+1)])?.center).filter(Boolean);
      const start=origin?.center || waypoints[0];
      const end=destination || waypoints.at(-1);
      waypoints.splice(0,waypoints.length,start,...via,end);
    }
    const stops=waypoints.map(project);
    if(c.mapLabels==='On') {
      const cities=[['New York',40.713,-74.006],['London',51.507,-.128],['Cairo',30.044,31.236],
        ['São Paulo',-23.55,-46.63],['Tokyo',35.676,139.65],['Sydney',-33.87,151.21]];
      ctx.font=`600 ${Math.max(9,h*.018)}px Arial,sans-serif`;
      ctx.fillStyle='#e1eaf2';
      for(const [name,lat,lon] of cities) {
        const [x,y]=project([lat,lon]);
        if(x<0 || x>w || y<0 || y>h) continue;
        ctx.beginPath();ctx.arc(x,y,h*.003,0,Math.PI*2);ctx.fill();
        ctx.fillText(name,x+5,y-5);
      }
    }
    const segments=[];
    let previousX=stops[0][0];
    for(let i=1;i<stops.length;i++) {
      const x0=previousX, y0=stops[i-1][1], y1=stops[i][1];
      let x1=stops[i][0];
      x1+=Math.round((x0-x1)/zw)*zw;
      previousX=x1;
      const style=c['mapLeg'+i] || 'Glide';
      for(let j=0;j<=48;j++) {
        const t=j/48;
        const arch=4*t*(1-t);
        const bend=style==='Direct'?0:style==='High arc'?-.19:
          style==='Horizontal swing'?.14*Math.sin(t*Math.PI*2):-c.mapRouteCurve/2;
        const along=style==='Horizontal swing'?smooth(t):t;
        segments.push([x0+(x1-x0)*along,y0+(y1-y0)*t+h*arch*bend]);
      }
    }
    const travel=smooth((time-.18)*c.mapTravelSpeed/.44);
    const visible=Math.max(1,Math.ceil(segments.length*travel));
    if(c.mapRouteStyle!=='Off'&&segments.length) {
      ctx.save();ctx.strokeStyle=c.mapRouteColor;ctx.lineWidth=Math.max(2,w*.0025);ctx.lineCap='round';
      if(c.mapRouteStyle==='Dashed')ctx.setLineDash([w*.009,w*.006]);
      if(c.mapRouteStyle==='Dotted')ctx.setLineDash([1,w*.008]);
      // Draw wrapped copies so Pacific crossings take the short route and
      // leave one side of the map before reappearing on the opposite side.
      for(const offset of [-zw,0,zw]) {
        ctx.beginPath();
        for(let i=0;i<visible;i++) {
          const [x,y]=segments[i];
          if(i)ctx.lineTo(x+offset,y);else ctx.moveTo(x+offset,y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    const traveling=c.pinAction==='Drop and travel';
    const pinIndex=travel*(segments.length-1);
    const before=segments[Math.floor(pinIndex)];
    const after=segments[Math.ceil(pinIndex)];
    const mix=pinIndex-Math.floor(pinIndex);
    const [routeX,py]=traveling&&before&&after
      ? before.map((position,index)=>position+(after[index]-position)*mix)
      : stops.at(-1);
    const px=ox+((routeX-ox)%zw+zw)%zw;
    const drop=c.pinAction==='Stay at destination'?0:(1-smooth(time*c.mapTravelSpeed/.22))*h*.29;
    ctx.fillStyle=`rgba(8,15,19,${.40*(1-drop/(h*.31))})`;
    ctx.beginPath();ctx.ellipse(px,py,h*c.mapPinSize*.16,h*c.mapPinSize*.045,0,0,Math.PI*2);ctx.fill();
    renderMapPin(ctx,px,py-drop,h*c.mapPinSize,c);
    if(c.mapLabels==='On') {
      ctx.font=`700 ${Math.max(10,h*.024)}px Arial,sans-serif`;ctx.textBaseline='middle';
      const label=(automatic ? (active[0].name==='Ukraine' && defaultRoute ? 'Kyiv, Ukraine' : active[0].name) : c.mapDestination || '').slice(0,48);
      const [lx,ly]=stops.at(-1);
      if(label) {
        const measured=ctx.measureText(label).width;
        const left=Math.max(4,Math.min(w-measured-16,lx+9));
        ctx.fillStyle='rgba(9,16,22,.87)';ctx.fillRect(left,ly-12,measured+12,24);
        ctx.fillStyle='#fff';ctx.fillText(label,left+6,ly,w-22);
      }
    }
    ctx.restore();
  }

  const stampCache=new Map();
  function classifiedImpression(label,color,distressed) {
    const key=JSON.stringify([label,color,distressed]);
    if (stampCache.has(key)) return stampCache.get(key);
    if (stampCache.size>=12) stampCache.delete(stampCache.keys().next().value);
    const stamp=document.createElement('canvas');
    stamp.width=720; stamp.height=184;
    const ink=stamp.getContext('2d');
    ink.strokeStyle=ink.fillStyle=color;
    ink.lineWidth=12;
    ink.beginPath();
    ink.roundRect(12,12,696,160,13);
    ink.stroke();
    ink.font='900 117px Impact, "Arial Black", sans-serif';
    ink.textAlign='center';
    ink.textBaseline='middle';
    ink.fillText(label,360,99,650);
    if (distressed) {
      ink.globalCompositeOperation='destination-out';
      for(let i=0;i<5200;i++) {
        const x=(i*73.621)%720, y=(i*37.319)%184;
        ink.globalAlpha=.25+(i%7)*.10;
        ink.fillRect(x,y,.9+(i%5)*.61,.55+(i%3)*.45);
      }
    }
    stampCache.set(key,stamp);
    return stamp;
  }

  function drawClassified(ctx,w,h,c,time) {
    const desk=c.deskImage || classifiedDesks[c.backdrop];
    ctx.fillStyle=desk?'#241b15':'#eee4c8';
    ctx.fillRect(0,0,w,h);
    if (desk) image(ctx,desk,w,h);
    const paperAsset=loadImage(classifiedPapers[c.paperStyle] || classifiedPapers['Worn case file']);
    const ratio=paperAsset?.naturalWidth?paperAsset.naturalWidth/paperAsset.naturalHeight:.73;
    const ph=Math.min(h*.94,w*.88/ratio), pw=ph*ratio;
    const edge=pw*.115;
    ctx.save();
    ctx.translate(w*.5,h*.5);
    ctx.rotate(-.035);
    ctx.translate(-pw/2,-ph/2);
    ctx.shadowColor='rgba(0,0,0,.59)';
    ctx.shadowBlur=ph*.035;
    ctx.shadowOffsetY=ph*.019;
    if (paperAsset?.naturalWidth) ctx.drawImage(paperAsset,0,0,pw,ph);
    else {
      ctx.fillStyle='#e7d6ae';
      ctx.fillRect(0,0,pw,ph);
    }
    ctx.shadowColor='transparent';
    ctx.beginPath();
    ctx.rect(edge*.53,ph*.045,pw-edge*1.06,ph*.91);
    ctx.clip();

    ctx.fillStyle='#362d23';
    ctx.font=`700 ${ph*.035}px "Courier New", monospace`;
    ctx.fillText(c.fileHeading,edge,ph*.131,pw-edge*2);
    ctx.font=`${ph*.021}px "Courier New", monospace`;
    ctx.fillText(c.fileReference,edge,ph*.171,pw-edge*2);
    ctx.fillRect(edge,ph*.191,pw-edge*2,Math.max(1,ph*.0025));

    const portrait=loadImage(c.filePhoto || '/portrait_cutout_clean.png');
    const photoW=pw*.275, photoH=ph*.205, photoY=ph*.219;
    ctx.fillStyle='#b8ae99';
    ctx.fillRect(edge,photoY,photoW,photoH);
    if (portrait?.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge,photoY,photoW,photoH);
      ctx.clip();
      ctx.translate(edge,photoY);
      ctx.filter='grayscale(1) sepia(.18) contrast(.9)';
      ctx.drawImage(portrait,0,0,portrait.naturalWidth,portrait.naturalHeight*.73,0,0,photoW,photoH);
      ctx.restore();
    }
    const facts=['SUBJECT DOSSIER','SOURCE: FIELD NOTES','STATUS: UNDER REVIEW','DISTRIBUTION: LIMITED'];
    ctx.font=`${ph*.018}px "Courier New", monospace`;
    facts.forEach((line,i)=>ctx.fillText(line,edge+photoW+pw*.058,ph*(.25+i*.039),pw*.44));
    const notes=[
      'DATE OF REVIEW: 19 OCTOBER',
      'The field office received the attached',
      'memorandum and corroborating records.',
      'Names and locations are withheld.',
      'Retain this copy in the case archive.',
      'No further distribution authorized.',
      'RECORD ENDS / ARCHIVE SECTION 04'
    ];
    notes.forEach((line,i)=>{
      const y=ph*(.486+i*.054);
      ctx.globalAlpha=.83;
      ctx.fillStyle='#362d23';
      ctx.fillText(line,edge,y,pw-edge*2);
      if (c.redactions==='On' && [1,3,4].includes(i)) {
        ctx.globalAlpha=.94;
        ctx.fillStyle='#242322';
        const length=Math.min(ctx.measureText(line).width,pw-edge*2);
        ctx.fillRect(edge-ph*.003,y-ph*.019,length*(i===4?.64:1),ph*.022);
      }
    });
    ctx.globalAlpha=1;

    const press=c.stampMotion==='Stamp press';
    const progress=clamp((time-.07)*c.stampSpeed/(press?.16:.46));
    if (progress>0) {
      const settle=1-(1-progress)**3;
      const remaining=1-settle;
      const direction=c.stampDirection==='Opposite'?-1:1;
      const dx=['Horizontal glide','Diagonal glide'].includes(c.stampMotion)?-pw*1.04*direction*remaining:0;
      const dy=['Vertical glide','Diagonal glide'].includes(c.stampMotion)?-ph*.61*direction*remaining:0;
      const scale=press?1+remaining*.55-Math.sin(progress*Math.PI)*.10:1;
      const sw=pw*c.stampSize, sh=sw*184/720;
      const label=(c.stampText==='Custom'?c.customStamp:c.stampText).trim().slice(0,32).toUpperCase() || 'CLASSIFIED';
      ctx.translate(pw*c.stampX+dx,ph*c.stampY+dy);
      ctx.rotate(c.stampAngle*Math.PI/180);
      ctx.scale(scale,scale);
      ctx.globalCompositeOperation='multiply';
      ctx.globalAlpha=c.stampOpacity*smooth(progress*5);
      ctx.drawImage(classifiedImpression(label,c.stampColor,c.stampStyle==='Distressed ink'),-sw/2,-sh/2,sw,sh);
    }
    ctx.restore();
  }

  let inkSlab, inkField;
  function inkNoise(x,y) {
    const ix=Math.floor(x), iy=Math.floor(y);
    const sx=smooth(x-ix), sy=smooth(y-iy);
    const hash=(a,b)=>{
      const n=Math.sin(a*127.1+b*311.7)*43758.5453;
      return n-Math.floor(n);
    };
    const top=hash(ix,iy)*(1-sx)+hash(ix+1,iy)*sx;
    const bottom=hash(ix,iy+1)*(1-sx)+hash(ix+1,iy+1)*sx;
    return top*(1-sy)+bottom*sy;
  }

  const inkPalettes = {
    'Sumi Black': ['#0b0a0c', '#3c2e26'],
    'Sepia Wash': ['#2c1c12', '#7c5338'],
    'Crimson Ink': ['#26060b', '#8f1d2c'],
    'Midnight Indigo': ['#090f24', '#2c4682'],
    'Toxic Emerald': ['#071e16', '#1e6e50'],
    'Royal Violet': ['#190b28', '#68309e']
  };

  function drawInkAtmosphere(ctx, w, h, c, time) {
    const mode = c.inkOverlay;
    const amt = clamp(c.inkOverlayAmount ?? .65);
    if (!mode || mode === 'None' || amt <= .01) return;
    ctx.save();
    if (mode === 'Clouds' || mode === 'Raining clouds') {
      const dark = mode === 'Raining clouds';
      const count = 7;
      for (let i = 0; i < count; i++) {
        const cx = ((i * .22 + time * (.08 + (i % 3) * .025)) % 1.35 - .18) * w;
        const cy = (dark ? .08 + (i % 3) * .06 : .14 + (i % 4) * .16) * h;
        const rx = w * (.18 + (i % 3) * .06);
        const ry = h * (.09 + (i % 2) * .04);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
        grad.addColorStop(0, dark ? `rgba(38,44,58,${.52 * amt})` : `rgba(235,240,248,${.42 * amt})`);
        grad.addColorStop(.55, dark ? `rgba(28,33,44,${.28 * amt})` : `rgba(210,220,235,${.2 * amt})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (dark) {
        ctx.strokeStyle = `rgba(186,210,240,${.42 * amt})`;
        ctx.lineWidth = Math.max(1, w * .0014);
        ctx.lineCap = 'round';
        for (let i = 0; i < 65; i++) {
          const rx = ((i * .173 + time * .12) % 1) * w;
          const ry = ((i * .291 + time * (1.35 + (i % 4) * .18)) % 1.15 - .08) * h;
          const len = h * (.035 + (i % 3) * .014);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - len * .18, ry + len);
          ctx.stroke();
        }
      }
    } else if (mode === 'Fog') {
      for (let i = 0; i < 6; i++) {
        const cx = ((i * .26 + time * (.05 + (i % 2) * .02)) % 1.4 - .2) * w;
        const cy = h * (.42 + (i % 3) * .18);
        const rx = w * .38;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
        grad.addColorStop(0, `rgba(218,226,238,${.32 * amt})`);
        grad.addColorStop(.6, `rgba(190,202,218,${.14 * amt})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, h * .22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawInkRecede(ctx,w,h,c,time) {
    if (!c.foregroundPass) image(ctx,c.incoming || documentaryAssets+'photo-city.webp',w,h);
    const playhead=c.inkPlayback==='Bleed in'?1-time:time;
    const rawProgress=clamp((playhead-c.inkStart)/Math.min(1-c.inkStart,.62/Math.max(.2,c.inkSpeed)));
    if (rawProgress>=1) {
      drawInkAtmosphere(ctx,w,h,c,time);
      return;
    }
    const palette=inkPalettes[c.inkPreset];
    const color=palette?palette[0]:(/^#[0-9a-f]{6}$/i.test(c.inkColor)?c.inkColor:'#0b0a0c');
    const edgeHex=palette?palette[1]:(/^#[0-9a-f]{6}$/i.test(c.inkEdgeColor)?c.inkEdgeColor:'#4a3228');
    const inkAlpha=clamp(c.inkOpacity ?? 1, .1, 1);
    ctx.save();
    if (rawProgress===0) {
      ctx.globalAlpha*=inkAlpha;
      ctx.fillStyle=color;
      ctx.fillRect(0,0,w,h);
      ctx.restore();
      drawInkAtmosphere(ctx,w,h,c,time);
      return;
    }
    inkSlab ||= document.createElement('canvas');
    const cols=360, rows=Math.max(64,Math.min(360,Math.round(cols*h/w)));
    const grainAmt=clamp(c.inkGrain ?? .35);
    const key=[rows,c.inkRetreat,c.inkDirection,c.inkBreakup,grainAmt].join(':');
    if (inkField?.key!==key) {
      inkSlab.width=cols;
      inkSlab.height=rows;
      const layer=inkSlab.getContext('2d');
      const values=new Float32Array(cols*rows);
      let min=Infinity, max=-Infinity;
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
        const x=i/(cols-1), y=j/(rows-1);
        const broad=inkNoise(x*6,y*5), grain=inkNoise(x*58,y*49);
        const breakup=(broad-.5)*.74+(inkNoise(x*19,y*17)-.5)*.3+(grain-.5)*(.08+.24*grainAmt);
        let drain;
        if(c.inkRetreat==='Center pull') drain=1-Math.hypot((x-.5)*1.6,y-.5);
        else if(c.inkRetreat==='Middle to left') drain=x>.5?(x-.5)*.35:(.5-x)*2;
        else if(c.inkRetreat==='Middle to right') drain=x<.5?(.5-x)*.35:(x-.5)*2;
        else if(c.inkRetreat==='Both sides recede') drain=Math.abs(x-.5)*2;
        else if(c.inkRetreat==='Edges inward') drain=1-Math.abs(x-.5)*2;
        else if(c.inkRetreat==='Top & bottom split') drain=Math.abs(y-.5)*2;
        else if(c.inkRetreat==='Drain to one side') {
          drain=c.inkDirection==='Top'?1-y:c.inkDirection==='Left'?1-x:c.inkDirection==='Right'?x:y;
        } else drain=broad*.65+inkNoise(x*3+11,y*3)*.35;
        const value=drain+breakup*c.inkBreakup;
        values[j*cols+i]=value;
        min=Math.min(min,value); max=Math.max(max,value);
      }
      inkField={key,values,min,max,layer,frame:layer.createImageData(cols,rows)};
    }
    const {values,min,max,layer,frame}=inkField;
    const eased=c.inkEase==='Linear'?rawProgress:c.inkEase==='Snap out'?1-(1-rawProgress)**3:c.inkEase==='Slow drift'?rawProgress**1.8:smooth(rawProgress);
    const threshold=min+(max-min)*eased;
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    const ergb=[1,3,5].map(i=>parseInt(edgeHex.slice(i,i+2),16));
    for(let i=0;i<values.length;i++) {
      const edge=values[i]-threshold;
      const wet=Math.max(0,1-Math.abs(edge-.022)/.036)*c.inkWetEdge;
      frame.data[i*4]=Math.round(rgb[0]*(1-wet)+ergb[0]*wet);
      frame.data[i*4+1]=Math.round(rgb[1]*(1-wet)+ergb[1]*wet);
      frame.data[i*4+2]=Math.round(rgb[2]*(1-wet)+ergb[2]*wet);
      frame.data[i*4+3]=Math.round(255*inkAlpha*clamp((edge+.011)/.023));
    }
    layer.putImageData(frame,0,0);
    ctx.drawImage(inkSlab,0,0,w,h);
    ctx.restore();
    drawInkAtmosphere(ctx,w,h,c,time);
  }

  function drawPaperCut(ctx,w,h,c,time) {
    const [style,count]=paperCuts[c.style] || paperCuts['Torn opening'];
    const outgoing=c.outgoing || documentaryAssets+'photo-night.webp';
    const incoming=c.incoming || documentaryAssets+'photo-city.webp';
    const {start,end}=paperTiming(c);
    const playhead=c.paperPlayback==='Reverse'?1-time:time;
    const progress=clamp((playhead-start)/Math.max(.01,end-start));
    if (progress===0) {
      // Load both scenes and the silhouettes before the tear starts moving.
      loadImage(incoming);
      for(let part=0;part<count;part++) {
        const path=paperPath(style,part);
        loadImage(path);
        loadImage(path.replace('.webp','-face.webp'));
      }
      image(ctx,outgoing,w,h);
      return;
    }
    if (!c.foregroundPass) {
      image(ctx,incoming,w,h);
      // Brief crevice AO while opposing halves are narrowly separated.
      if (progress < 0.32) {
        const crevice = (1 - smooth(progress / 0.32)) * Math.min(1, progress * 10);
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgba(${paperShadowRGB(c.tone)},${(crevice * 0.28 * c.shadow).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
    if (progress===1) {
      loadImage(outgoing);
      return;
    }

    const motion=c.paperMotion==='Match paper style'
      ? paperMotions[style]
      : c.paperMotion;
    if (paperHoleCutouts.has(style)) {
      ctx.save();
      ctx.globalAlpha*=1-smooth((progress-.89)/.11);
      drawHoleCutout(ctx,w,h,c,outgoing,progress,style,motion);
      ctx.restore();
      return;
    }
    const curling=['Rolling peel','Lift and peel','Rolling scroll','Procedural curl'].includes(motion);
    const turn=c.direction==='Quarter turn';
    const angle=turn?Math.PI/2:c.direction==='Opposite'?Math.PI:0;
    const dw=turn?h:w, dh=turn?w:h;
    const key=JSON.stringify([style,outgoing,dw,dh,angle,c.tone]);
    if (!paperCompositeCache.has(key)) {
      if (paperCompositeCache.size>=4) paperCompositeCache.delete(paperCompositeCache.keys().next().value);
      paperCompositeCache.set(key,new Map());
    }
    const cache=paperCompositeCache.get(key);
    const pieces=Array.from({length:count},(_,part)=>paperPiece(style,part,outgoing,dw,dh,angle,c.tone,cache));
    if (pieces.some(piece=>!piece)) {
      image(ctx,outgoing,w,h);
      return;
    }

    const burst=[[0,-1],[1,0],[0,1],[-1,0]];
    const isBurst = count===4 && !curling && motion!=='Staggered strips';
    const burstDelays=[0.0, 0.045, 0.022, 0.072];
    const burstAngles=[-0.082, 0.068, 0.092, -0.060];
    const burstSpeeds=[1.04, 0.96, 1.08, 0.93];
    const peelOrder={Top:0,Right:1,Bottom:2,Left:3}[c.peelFrom] ?? 0;
    pieces.forEach((piece,part)=>{
      const side=part%2===0?-1:1;
      const peelRank=(part-peelOrder%count+count)%count;
      const delay=motion==='Staggered strips'?part*.13
        : curling?peelRank*(motion==='Rolling scroll'?.12:.06)
        : isBurst?burstDelays[part%4]
        : ['Spreading reveal','Procedural spread'].includes(motion)?part*.09
        : motion==='Jagged sweep'&&part===0?.18:0;
      const localT=clamp((progress-delay)/Math.max(.01,1-delay));
      const spread=smooth(localT) ** (isBurst?1.28:1.45);
      let [dx,dy]=count===4?burst[part]:[0,side];
      if (motion==='Staggered strips') [dx,dy]=[side,0];
      if (motion==='Jagged sweep') [dx,dy]=[side*.74,side*.62];
      if (motion==='Diagonal tear') dx=dy*.65;
      const speedMul=isBurst?burstSpeeds[part%4]:1;
      const clearance=motion==='Staggered strips'?1.09:.98;
      ctx.save();
      ctx.translate(w/2,h/2);
      ctx.rotate(angle);
      if (motion==='Paper recede') {
        const rec=smooth((progress-part*.06)/(1-part*.06));
        const recScale=Math.max(.02, 1-rec*.92);
        ctx.translate(dx*dw*rec*.14, dy*dh*rec*.14);
        ctx.scale(recScale, recScale);
        ctx.globalAlpha*=1-smooth((progress-.82)/.18);
      } else {
        ctx.translate(dx*dw*spread*clearance*speedMul,dy*dh*spread*clearance*speedMul);
      }
      if (motion==='Rolling scroll') {
        const compression=1-.34*Math.sin(Math.PI*spread);
        if (Math.abs(dx)>Math.abs(dy)) ctx.scale(compression,1);
        else ctx.scale(1,compression);
      }
      if (motion==='Crumple and lift') {
        ctx.rotate(side*spread*.48);
        ctx.scale(1-spread*.52,1-spread*.65);
        ctx.translate(side*dw*spread*.19,0);
      } else if (isBurst) {
        ctx.rotate(burstAngles[part%4]*smooth(localT));
        const liftScale=1+0.042*Math.sin(Math.PI*Math.min(1,localT*1.12));
        ctx.scale(liftScale,liftScale);
      } else if (motion==='Split and scatter') {
        ctx.rotate(side*spread*.16);
      }
      const lift=clamp(0.18+spread*0.72+(curling?0.14:0),0,1);
      drawPaperContact(ctx,piece,-dw/2,-dh/2,dw,dh,c.shadow*Math.min(1,progress*7),{lift,tone:c.tone});
      if (curling) drawPieceCurl(ctx,piece,dw,dh,dx,dy,c,spread,motion);
      else if (isBurst) drawPieceCurl(ctx,piece,dw,dh,dx,dy,c,spread,'Lift and peel',0.24);
      ctx.restore();
    });
  }

  const subjectBounds = new WeakMap();
  function teleportSubject(ctx,url,w,h,scale,tint) {
    const asset=loadImage(url);
    if (!asset?.naturalWidth) return;
    if (!subjectBounds.has(asset)) {
      const sample=document.createElement('canvas');
      sample.width=128; sample.height=128;
      const scan=sample.getContext('2d',{willReadFrequently:true});
      scan.drawImage(asset,0,0,128,128);
      let bounds=[0,0,128,128];
      try {
        const pixels=scan.getImageData(0,0,128,128).data;
        let left=128,top=128,right=-1,bottom=-1;
        for (let y=0;y<128;y++) for (let x=0;x<128;x++) {
          if (pixels[(y*128+x)*4+3]<32) continue;
          left=Math.min(left,x); top=Math.min(top,y);
          right=Math.max(right,x); bottom=Math.max(bottom,y);
        }
        if (right>=left) bounds=[left,top,right-left+1,bottom-top+1];
      } catch (_) { /* Cross-origin images use their original bounds. */ }
      subjectBounds.set(asset,bounds);
    }
    const [x,y,width,height]=subjectBounds.get(asset);
    const sw=width*asset.naturalWidth/128, sh=height*asset.naturalHeight/128;
    const fit=Math.min(w/sw,h/sh)*scale*.86;
    if (tint) ctx.filter=tint;
    ctx.drawImage(asset,x*asset.naturalWidth/128,y*asset.naturalHeight/128,sw,sh,-sw*fit/2,-sh*fit/2,sw*fit,sh*fit);
  }

  function drawTeleportGlitch(ctx,w,h,c,time,seconds) {
    const incoming=c.incoming || '/assets/documentary-previews/photo-city.webp';
    const outgoing=c.outgoing || '/assets/documentary-previews/photo-night.webp';
    const phase=time*(Number(c.speed)||1);
    const arrival=smooth(phase/.36);
    if (!c.foregroundPass) image(ctx,phase<.12?outgoing:incoming,w,h,{scale:1.04});
    const subject=c.subject || '/portrait_cutout_clean.png';
    const direction=c.direction;
    const travel=1-arrival;
    const dx=direction==='From left'?-travel*w*.48:direction==='From right'?travel*w*.48:0;
    const dy=direction==='From above'?-travel*h*.38:direction==='From below'?travel*h*.38:0;
    const punch=1+Math.sin(arrival*Math.PI)*.13;
    const x=w*c.x+dx, y=h*c.y+dy;
    const band=Math.max(0,1-Math.abs(phase-.12)/.16)*c.glitch;
    const gap=c.split*w*band;
    for (const [shift,tint] of [[-gap,'sepia(1) saturate(5) hue-rotate(304deg)'],[gap,'sepia(1) saturate(5) hue-rotate(135deg)']]) {
      if (gap<.5) continue;
      ctx.save();ctx.globalAlpha=band*.72;ctx.globalCompositeOperation='screen';
      ctx.translate(x+shift,y);teleportSubject(ctx,subject,w,h,c.scale,tint);ctx.restore();
    }
    ctx.save();ctx.globalAlpha=arrival;ctx.translate(x,y);ctx.scale(punch,punch);
    teleportSubject(ctx,subject,w,h,c.scale);ctx.restore();
    if (c.headline) {
      ctx.save();ctx.globalAlpha=smooth((phase-.12)/(.1+c.hold*.18));ctx.fillStyle=c.textColor;ctx.font=`800 ${h*.065}px "${c.font}", sans-serif`;
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c.headline,w*.5,h*.84,w*.86);ctx.restore();
    }
    if (c.flashStyle!=='Off') {
      const flash=Math.max(0,1-Math.abs(phase-.12)/.12)*c.glitch*.68;
      ctx.save();ctx.globalAlpha=flash;ctx.fillStyle=c.flashStyle==='Accent'?c.accent:'#fff';ctx.fillRect(0,0,w,h);ctx.restore();
    }
    const staticAmt=c.grain*Math.max(0,1-arrival)*.16;
    if (staticAmt>0) {
      const tick=Math.floor(seconds*42);
      for(let i=0;i<90;i++) { const n=Math.sin((i+tick*139)*437.12)*43853.7;const x=(n-Math.floor(n))*w;
        ctx.fillStyle=`rgba(255,255,255,${staticAmt})`;ctx.fillRect(x,(i*71+tick*19)%h,w*.025,h*.003); }
    }
  }

  function drawPolaroids(ctx, w, h, c, time) {
    ctx.fillStyle = '#211918';
    ctx.fillRect(0,0,w,h);
    image(ctx,c.deskPhoto || '/assets/cinematic-motion/desk.webp',w,h);
    ctx.fillStyle = 'rgba(20,15,15,.66)';
    ctx.fillRect(0,0,w,h);
    const photos = [c.firstPhoto,c.secondPhoto,c.thirdPhoto];
    const captions=[c.firstTitle,c.secondTitle,c.thirdTitle];
    const landings = [[.27,.5,-.28],[.51,.45,.13],[.73,.55,.27]];
    const width = Math.min(w*.27,h*.49)*c.size;
    landings.forEach(([x,y,angle], index) => {
      const arrival = clamp((time-index*c.cadence*.37)/.48);
      const settle = 1-Math.pow(1-arrival,3)*Math.cos(arrival*Math.PI*1.5);
      const direction = index===1 ? 1 : -1;
      ctx.save();
      ctx.translate(w*x + (1-settle)*direction*w*c.scatter*.44,h*y - (1-settle)*h*.88);
      ctx.rotate(angle*c.rotation+(1-settle)*direction*.9);
      ctx.scale(.82+.18*settle,.82+.18*settle);
      ctx.shadowColor=`rgba(0,0,0,${c.shadow})`;
      ctx.shadowBlur=width*.055;
      ctx.shadowOffsetY=width*.055;
      ctx.fillStyle=c.paper;
      ctx.beginPath();ctx.roundRect(-width/2,-width*.58,width,width*1.16,width*.022);ctx.fill();
      ctx.shadowColor='transparent';
      ctx.save();
      ctx.translate(-width*.44,-width*.52);
      const aperture=width*.88;
      ctx.beginPath();ctx.rect(0,0,aperture,aperture);ctx.clip();
      ctx.fillStyle='#26211f';ctx.fillRect(0,0,aperture,aperture);
      image(ctx,photos[index] || scatterPhotos[index],aperture,aperture,{contain:c.crop==='Fit entire photo'});
      ctx.restore();
      ctx.fillStyle=c.ink;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`600 ${width*.055}px "Courier New", monospace`;
      ctx.fillText(captions[index],0,width*.47,width*.87);
      ctx.restore();
    });
  }

  function drawCountdown(ctx, w, h, c, time) {
    const look = c.look;
    const colors = {
      'Crimson ring':['#200914','#ff655c'],
      'Film leader':['#38342b','#ffefd1'],
      'Digital LED':['#050e12','#67f5c6'],
      'Minimal clock':['#0b111c','#e1eaf9']
    };
    const [back, presetAccent] = colors[look] || colors['Crimson ring'];
    const accent=c.customAccent==='Custom color'?c.accent:presetAccent;
    ctx.fillStyle=back;
    ctx.fillRect(0,0,w,h);
    if (c.plate) {
      ctx.save();
      ctx.globalAlpha=c.plateOpacity;
      image(ctx,c.plate,w,h);
      ctx.restore();
    }
    const progress = clamp(time / (1-c.zeroHold));
    const number = Math.max(0,Math.ceil(c.start*(1-progress)));
    const label = number === 0 && c.endText ? c.endText : String(number).padStart(look==='Film leader'?1:2,'0');
    const radius=h*.315;
    ctx.translate(w/2,h/2);
    ctx.strokeStyle=accent;
    ctx.lineWidth=Math.max(1,h*c.ringWidth);
    if (look==='Crimson ring' || look==='Film leader') {
      if (look==='Film leader') {
        ctx.globalAlpha=.28;
        ctx.beginPath(); ctx.moveTo(-w/2,0); ctx.lineTo(w/2,0); ctx.moveTo(0,-h/2); ctx.lineTo(0,h/2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0,0,radius*.86,0,Math.PI*2); ctx.stroke();
        ctx.globalAlpha=1;
      }
      ctx.globalAlpha=.34;
      ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
      ctx.globalAlpha=1;
      const sweep=look==='Film leader' ? (progress*c.start)%1 : 1-progress;
      ctx.beginPath();ctx.arc(0,0,radius,-Math.PI/2,(-.5+2*sweep)*Math.PI);ctx.stroke();
    } else if (look==='Minimal clock') {
      ctx.fillStyle=accent;
      ctx.fillRect(-radius,h*.25,radius*2*(1-progress),Math.max(1,h*.004));
    } else {
      ctx.shadowColor=accent;
      ctx.shadowBlur=h*.036;
    }
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font=`700 ${h*c.digitSize}px ${look==='Film leader'?'Georgia':'monospace'}`;
    ctx.fillStyle=look==='Crimson ring'?'#fff1ec':accent;
    ctx.fillText(label,0,h*.012,w*.84);
  }

  // Draw beams over the current scene or into an empty alpha canvas.
  const lighthouseUrl = '/assets/lighthouse-scene.jpg';
  const lighthouseLight = {
    x: .359, y: .177, color: '#ffc580', lightType: 'Projector',
    motion: 'Sweep', aim: 'Custom angle', angle: 5, span: .42, reach: 1.25, projectorProp: 'Off'
  };
  const lightSceneUrl = (tpl, c) => c.image || (
    c.scenePreset === 'Coastal lighthouse' ? lighthouseUrl :
    c.scenePreset === 'Twilight sailboat' || (c.scenePreset !== 'Foggy castle' && c.lightType === 'Lens leak & rays')
      ? tpl.secondaryImage || tpl.defaultImage : tpl.defaultImage
  );

  function sampleLight(tpl, c, w, h, x, y) {
    const source = loadImage(lightSceneUrl(tpl, c));
    if (!source?.naturalWidth) return;
    const scale = Math.max(w / source.naturalWidth, h / source.naturalHeight) * 1.04;
    const sx = (x * w - (w - source.naturalWidth * scale) / 2) / scale;
    const sy = (y * h - (h - source.naturalHeight * scale) / 2) / scale;
    const sample = document.createElement('canvas');
    sample.width = sample.height = 11;
    const ctx = sample.getContext('2d');
    ctx.drawImage(source, sx - 5, sy - 5, 11, 11, 0, 0, 11, 11);
    try {
      const pixels = ctx.getImageData(0, 0, 11, 11).data;
      const rgb = [0, 0, 0];
      let total = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const brightness = Math.max(...pixels.subarray(i, i + 3));
        const chroma = brightness - Math.min(...pixels.subarray(i, i + 3));
        const weight = (brightness / 255) ** 2 * (1 + chroma / 60) * pixels[i + 3] / 255;
        for (let k = 0; k < 3; k++) rgb[k] += pixels[i + k] * weight;
        total += weight;
      }
      if (total) return '#' + rgb.map(value => Math.round(value / total).toString(16).padStart(2, '0')).join('');
    } catch (_) { /* External images can prevent pixel access. */ }
  }

  let coastLayer;
  function animateCoast(ctx, w, h, seconds, duration, c) {
    const plate = loadImage(lighthouseUrl);
    if (!plate?.naturalWidth) return;
    coastLayer ||= document.createElement('canvas');
    const width = 688, height = 384;
    if (coastLayer.width !== width) { coastLayer.width = width; coastLayer.height = height; }
    const layer = coastLayer.getContext('2d');
    const fit = Math.max(w / width, h / height) * 1.04;
    const phase = Math.PI * 2 * seconds / Math.max(.1, duration);
    for (const [name, strength] of [['sky', c.skyMotion], ['sea', c.seaMotion]]) {
      if (!strength) continue;
      const mask = loadImage('/assets/light-rays/lighthouse-' + name + '-mask.png');
      if (!mask?.naturalWidth) continue;
      layer.clearRect(0, 0, width, height);
      layer.drawImage(plate, 0, 0, width, height);
      if (name === 'sky') {
        for (let y = 0; y < 250; y++) {
          const depth = y / 250;
          const dx = (Math.sin(phase - depth) * (3 + depth * 8) + Math.sin(phase * 2 + depth * 4) * 1.4) * strength;
          layer.drawImage(plate, 0, y * 2, plate.naturalWidth, 2, dx, y, width, 1);
        }
      } else {
        for (let y = 245; y < height; y++) {
          const depth = (y - 245) / (height - 245);
          const wave = .72 * Math.sin(phase * 2 - depth * 17) + .28 * Math.sin(phase * 3 - depth * 31);
          const dx = wave * (2 + depth * 10) * strength;
          const sy = Math.max(0, Math.min(height - 2, y + wave * depth * 5 * strength));
          layer.drawImage(plate, 0, sy * 2, plate.naturalWidth, 2, dx, y, width, 1);
        }
      }
      layer.globalCompositeOperation = 'destination-in';
      layer.drawImage(mask, 0, 0, width, height);
      layer.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.globalAlpha = c.imageOpacity;
      ctx.drawImage(coastLayer, (w - width * fit) / 2, (h - height * fit) / 2, width * fit, height * fit);
      ctx.restore();
    }
  }

  const directions = {Right: 0, 'Down right': 45, Down: 90, 'Down left': 135,
    Left: 180, 'Up left': -135, Up: -90, 'Up right': -45};
  const lightAngle = c => directions[c.aim] ?? c.angle;

  let windowLayer;
  function drawWindowLight(ctx, w, h, c, x, y, angle, length, strength) {
    const span = Math.min(w, h) * c.span;
    const panes = [0, 1, 2, 3].filter(i => ({
      'Left panes': i % 2 === 0, 'Right panes': i % 2 === 1, 'Upper panes': i < 2,
      'Lower panes': i >= 2, 'Single pane': i === 0
    })[c.windowPanes] ?? true);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (c.windowCoverage !== 'Cast only') {
      const fade = ctx.createLinearGradient(0, 0, length, 0);
      fade.addColorStop(0, c.color);
      fade.addColorStop(.17, c.color);
      fade.addColorStop(1, 'transparent');
      ctx.fillStyle = fade;
      ctx.filter = `blur(${Math.max(1, h * .007)}px)`;
      for (const i of panes) {
        const edge = (i % 2 ? .08 : -.54) * span;
        const end = length * (i < 2 ? .78 : 1);
        ctx.globalAlpha = strength * (i < 2 ? .15 : .22);
        ctx.beginPath();
        ctx.moveTo(i < 2 ? 0 : span * .12, edge);
        ctx.lineTo(end, edge * 1.66);
        ctx.lineTo(end, (edge + .46 * span) * 1.66);
        ctx.lineTo(i < 2 ? 0 : span * .12, edge + .46 * span);
        ctx.closePath();
        ctx.fill();
      }
      ctx.filter = 'none';
    }
    if (c.windowCoverage !== 'Shafts only' && c.windowCast > 0) {
      const mask = loadImage('/assets/light-rays/window-panes.png');
      if (mask?.naturalWidth) {
        windowLayer ||= document.createElement('canvas');
        if (windowLayer.width !== 256) windowLayer.width = windowLayer.height = 256;
        const layer = windowLayer.getContext('2d');
        layer.clearRect(0, 0, 256, 256);
        for (const i of panes) {
          const px = (i % 2) * 128, py = Math.floor(i / 2) * 128;
          layer.drawImage(mask, px, py, 128, 128, px, py, 128, 128);
        }
        layer.globalCompositeOperation = 'source-in';
        layer.fillStyle = c.color;
        layer.fillRect(0, 0, 256, 256);
        layer.globalCompositeOperation = 'source-over';
        const size = span * c.windowCastSize * 2.7;
        ctx.translate(w * c.windowCastDistance, 0);
        ctx.transform(.7, .19, -.23, 1, 0, 0);
        ctx.globalAlpha = strength * c.windowCast * .65;
        ctx.drawImage(windowLayer, -size / 2, -size / 2, size, size);
      }
    }
    ctx.restore();
  }

  function drawLightBeams(ctx, w, h, c, seconds) {
    const phase = seconds * c.speed;
    const isClassicSweep = c.motion === 'Classic sweep';
    const xRatio = isClassicSweep
      ? clamp(c.x + Math.sin(phase * 1.8) * .35)
      : (c.x + (c.motion === 'Orbit' ? Math.sin(phase) * .07 : 0));
    const yRatio = isClassicSweep
      ? clamp(c.y + Math.cos(phase * 1.2) * .25)
      : (c.y + (c.motion === 'Orbit' ? Math.cos(phase) * .07 : 0));
    const x = w * xRatio;
    const y = h * yRatio;
    const rotation = c.motion === 'Rotate clockwise' ? phase * 180 : c.motion === 'Rotate counterclockwise' ? -phase * 180
      : isClassicSweep ? phase * 45 : c.motion === 'Sweep' ? Math.sin(phase) * c.sweepRange / 2 : 0;
    const angle = (lightAngle(c) + rotation) * Math.PI / 180;
    const strength = c.strength * (c.motion === 'Pulse' ? .62 + .38 * Math.sin(phase) ** 2 : 1);
    const length = w * c.reach;
    const profiles = {
      Projector: { near: .004, far: .26, feather: .83, power: .68 },
      'Window sunlight': { near: .042, far: .19, feather: .51, power: .7 },
      'Stage spotlight': { near: .005, far: .34, feather: .57, power: .75 },
      'Soft daylight': { near: .055, far: .49, feather: .23, power: .45 }
    };
    ctx.save();
    if (c.lightType === 'Lens leak & rays') {
      const hexRgba = (hex, a) => {
        const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex || '').trim());
        return m ? `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})` : hex;
      };
      const orbScale = c.orbSize ?? .85;
      const leakRadius = Math.max(w, h) * (.62 + c.span * .28) * Math.max(.35, c.reach * orbScale);
      // 1. Dynamic Ambient Light Leak Orb (customizable 3-stop radial gradient)
      ctx.globalCompositeOperation = 'screen';
      const orb = ctx.createRadialGradient(x, y, 0, x, y, leakRadius);
      orb.addColorStop(0, c.color);
      orb.addColorStop(.32, hexRgba(c.orbMidColor || '#f43f5e', 0.42));
      orb.addColorStop(.62, hexRgba(c.orbOuterColor || '#a855f7', 0.18));
      orb.addColorStop(1, 'transparent');
      ctx.globalAlpha = Math.min(1, strength * (c.orbIntensity ?? .92));
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, w, h);

      // 2. Volumetric Conic Ray Beams (exact match to original CSS conic-gradient)
      if (typeof ctx.createConicGradient === 'function') {
        ctx.save();
        ctx.globalCompositeOperation = 'color-dodge';
        ctx.globalAlpha = Math.min(1, (c.conicIntensity ?? .65) * strength);
        const conicAngle = isClassicSweep ? (lightAngle(c) + phase * 45 * (c.conicSpeed ?? 1)) * Math.PI / 180 : angle;
        const conic = ctx.createConicGradient(conicAngle - Math.PI / 2, x, y);
        conic.addColorStop(0.0, hexRgba(c.ray1Color || '#fde047', 0.5));
        conic.addColorStop(0.15, 'transparent');
        conic.addColorStop(0.30, hexRgba(c.ray2Color || '#f97316', 0.4));
        conic.addColorStop(0.45, 'transparent');
        conic.addColorStop(0.60, hexRgba(c.ray3Color || '#a855f7', 0.5));
        conic.addColorStop(0.75, 'transparent');
        conic.addColorStop(1.0, 'transparent');
        ctx.fillStyle = conic;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // 3. Horizontal Anamorphic Lens Flare Streak at y
      ctx.globalCompositeOperation = 'screen';
      const streakAlpha = Math.min(1, strength * (c.streakIntensity ?? .9) * (.45 + c.flareOpacity * .65));
      const streakH = Math.max(2.5, h * .0065 * (c.streakThickness ?? 1));
      const streakGrad = ctx.createLinearGradient(0, y, w, y);
      streakGrad.addColorStop(0, 'transparent');
      streakGrad.addColorStop(Math.max(.08, xRatio - .38), c.flare);
      streakGrad.addColorStop(Math.min(.92, Math.max(.08, xRatio)), c.streakCoreColor || '#ffffff');
      streakGrad.addColorStop(Math.min(.96, xRatio + .38), c.flare);
      streakGrad.addColorStop(1, 'transparent');

      ctx.save();
      ctx.globalAlpha = streakAlpha * .65;
      ctx.filter = 'blur(' + (h * .0085 * (c.streakThickness ?? 1)).toFixed(2) + 'px)';
      ctx.fillStyle = streakGrad;
      ctx.fillRect(0, y - streakH * 2.4, w, streakH * 4.8);
      ctx.filter = 'none';
      ctx.globalAlpha = streakAlpha * .92;
      ctx.fillRect(0, y - streakH * .55, w, streakH * 1.1);
      ctx.restore();

      glow(ctx, x, y, h * .11, c.streakCoreColor || '#ffffff', c.flareOpacity * strength * .85);
      glow(ctx, x, y, h * .22, c.color, c.flareOpacity * strength * .65);
      ctx.restore();
      return;
    }
    if (c.lightType === 'Projector' && c.projectorProp === 'On') {
      const prop = loadImage('/assets/light-rays/projector-cutout.webp');
      if (prop?.naturalWidth) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        const height = h * .24, width = height * prop.naturalWidth / prop.naturalHeight;
        ctx.drawImage(prop, -width * .96, -height * .53, width, height);
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'screen';
    if (c.lightType === 'Window sunlight') {
      drawWindowLight(ctx, w, h, c, x, y, angle, length, strength);
      ctx.restore();
      return;
    }
    const laser = c.lightType === 'Laser' || c.lightType === 'Laser fan';
    if (laser) {
      const count = c.lightType === 'Laser' ? 1 : c.count;
      for (let i = 0; i < count; i++) {
        const offset = count === 1 ? 0 : (i / (count - 1) - .5) * c.span;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + offset);
        const fade = ctx.createLinearGradient(0, 0, length, 0);
        fade.addColorStop(0, c.color);
        fade.addColorStop(.62, c.color);
        fade.addColorStop(1, 'transparent');
        ctx.fillStyle = fade;
        const core = Math.max(.8, h * .003 * (.6 + c.span));
        ctx.globalAlpha = strength * .68;
        ctx.filter = 'blur(' + (h * .009).toFixed(2) + 'px)';
        ctx.fillRect(0, -core * 2.8, length, core * 5.6);
        ctx.filter = 'none';
        ctx.globalAlpha = strength;
        ctx.fillRect(0, -core / 2, length, core);
        const whiteCore = ctx.createLinearGradient(0, 0, length, 0);
        whiteCore.addColorStop(0, '#fff');
        whiteCore.addColorStop(.22, c.color);
        whiteCore.addColorStop(1, 'transparent');
        ctx.fillStyle = whiteCore;
        ctx.fillRect(0, -core * .18, length, core * .36);
        ctx.restore();
      }
    } else {
      const profile = profiles[c.lightType] || profiles.Projector;
      ctx.translate(x, y);
      ctx.rotate(angle);
      // Stack feathered bands inside one beam silhouette, with continuous axial falloff.
      const axial = ctx.createLinearGradient(0, 0, length, 0);
      axial.addColorStop(0, c.color);
      axial.addColorStop(.28, c.color);
      axial.addColorStop(1, 'transparent');
      ctx.fillStyle = axial;
      const spread = w * c.span;
      for (let band = 0; band < 12; band++) {
        const width = 1 - band / 12 * (1 - profile.feather);
        const near = profile.near * spread * width;
        const far = profile.far * spread * width;
        ctx.globalAlpha = strength * profile.power / 14;
        ctx.filter = `blur(${Math.max(.5, h * (.013 - band * .00085))}px)`;
        ctx.beginPath();
        ctx.moveTo(0, -near);
        ctx.lineTo(length, -far);
        ctx.lineTo(length, far);
        ctx.lineTo(0, near);
        ctx.closePath();
        ctx.fill();
      }
      ctx.filter = 'none';
      if (c.lightType === 'Projector') {
        for (let i = 0; i < 19; i++) {
          const ray = (i / 18 - .5) * spread * .48;
          const flutter = .55 + .45 * Math.sin(phase * 3 + i * 2.7);
          ctx.globalAlpha = strength * .07 * flutter;
          ctx.beginPath();
          ctx.moveTo(0, -h * .0008);
          ctx.lineTo(length, ray - h * .003);
          ctx.lineTo(length, ray + h * .003);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.rotate(-angle);
      ctx.translate(-x, -y);
    }
    glow(ctx, x, y, h * (laser ? .055 : .085), c.color, c.flareOpacity * strength);
    if (laser) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        const radius = h * (i % 2 ? .031 : .055);
        const flare = ctx.createLinearGradient(-radius, 0, radius, 0);
        flare.addColorStop(0, 'transparent');
        flare.addColorStop(.45, c.color);
        flare.addColorStop(.5, '#fff');
        flare.addColorStop(.55, c.color);
        flare.addColorStop(1, 'transparent');
        ctx.fillStyle = flare;
        ctx.globalAlpha = strength * c.flareOpacity;
        ctx.fillRect(-radius, -h * .0013, radius * 2, h * .0026);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPrinterRoom(ctx, w, h, c, time) {
    const palettes = {
      'Original studio': '#627d99', 'Cool warehouse': '#6c9dbf',
      'Warm showroom': '#da9a65', 'Gray cyclorama': '#a7adbc'
    };
    const tint = c.tintAmount > 0 ? c.roomTint : palettes[c.room];
    const tintAmount = c.tintAmount || (c.room === 'Original studio' ? 0 : .36);
    const push = 1 + smooth((time - .18) / .66) * .16;
    const age = time * 12;
    const burst = c.glitch === 'On' ? Math.max(0, 1 - Math.abs(time - .19) / .07) * c.glitchStrength : 0;
    ctx.save();
    ctx.filter = 'brightness(' + (1 - c.darkness * .8) + ')';
    image(ctx, c.roomImage || '/printer_table_empty_920x516.png', w, h, {scale: push});
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = tintAmount;
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 1;
    glow(ctx, w * .52, h * .57, w * .38, tint, c.keyLight * .33);
    if (c.atmosphere === 'Soft haze') glow(ctx, w * .56, h * .52, w * .61, tint, .21);
    if (c.atmosphere === 'Overhead pool') glow(ctx, w * .52, h * .29, h * .35, '#e1d7c6', .34);
    ctx.globalCompositeOperation = 'source-over';
    if (c.vignette > 0) {
      const edge = ctx.createRadialGradient(w/2,h/2,h*.24,w/2,h/2,w*.62);
      edge.addColorStop(0,'transparent');
      edge.addColorStop(1,'rgba(0,0,0,' + c.vignette + ')');
      ctx.fillStyle = edge; ctx.fillRect(0,0,w,h);
    }
    image(ctx, '/printer_accessories_920x516.png', w, h, {scale: push});
    ctx.save();
    ctx.translate(Math.sin(age * 27) * burst * w * .008, 0);
    ctx.filter = 'brightness(' + (1 + burst * 1.8) + ')';
    image(ctx, c.printerImage || '/printer_hero_920x516.png', w, h, {scale: push});
    ctx.restore();
    if (burst > 0) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = '#ffffff';
      for (let line = 0; line < 5; line++) {
        ctx.globalAlpha = burst * (.22 + .15 * Math.cos(age * 15 + line));
        ctx.fillRect(w*.17,h*(.43 + line*.04),w*.66,h*.004);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    const reveal = smooth((time - .52) / .27);
    if (c.card === 'On' && reveal > 0) {
      const width = w * .29, height = h * .14;
      const x = w * .51 - width / 2, y = h * .29 - height / 2;
      ctx.globalAlpha = reveal;
      ctx.translate(0, (1 - reveal) * h * .035);
      ctx.shadowColor = '#0009'; ctx.shadowBlur = h*.014; ctx.shadowOffsetY = h*.009;
      ctx.fillStyle = '#f9fafc';
      ctx.beginPath(); ctx.roundRect(x,y,width,height,h*.009); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#192234';
      ctx.font = '700 ' + (h*.026) + 'px Arial';
      ctx.fillText(c.productName,x+w*.017,y+h*.052,width-w*.034);
      ctx.font = '800 ' + (h*.042) + 'px Arial';
      ctx.fillText(c.productPrice,x+w*.017,y+h*.108,width-w*.034);
    }
    ctx.restore();
  }

  function skyProgress(key,c,time) {
    const speed = key === 'skyIn' ? c.skyInSpeed : 1;
    return clamp((time-c[key+'Start'])*speed/c[key+'Length']);
  }

  function skyMotion(key,c,time,w,h,exiting=false) {
    const p=skyProgress(key,c,time);
    const curve=c[key+'Curve'];
    const eased=curve==='Linear'?p:curve==='Ease in'?p*p:curve==='Ease in and out'?smooth(p):1-(1-p)**3;
    const direction=c[key+'Direction'];
    const x=(Number(direction.includes('Right')||direction.includes('right'))-Number(direction.includes('Left')||direction.includes('left')))*w;
    const y=(Number(direction.includes('Down'))-Number(direction.includes('Up')))*h;
    const amount=(exiting?eased:eased-1)*c[key+'Travel'];
    const speed = curve === 'Linear' ? 1 : curve === 'Ease in' ? 2*p : curve === 'Ease in and out' ? 6*p*(1-p) : 3*(1-p)**2;
    const blur = key === 'skyIn'
      ? (p > 0 && p < 1 ? Math.min(2.2,speed*c.skyInSpeed)*c.skyInStreak*c[key+'Travel'] : 0)*c[key+'Blur']
      : (exiting?smooth(p*1.7):1-eased)*c[key+'Blur'];
    return {x:x*amount,y:y*amount,dx:x*blur*.095,dy:y*blur*.095,p};
  }

  function skyWhip(ctx,m,paint,motionBlurMul=0) {
    ctx.save();
    ctx.translate(m.x,m.y);
    const streak = Math.hypot(m.dx,m.dy);
    if (m.soft) {
      if (streak > 1) {
        const blurPx = motionBlurMul > 0 ? Math.min(18, streak * 0.14 * motionBlurMul) : 0;
        if (blurPx > 0.4) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
        for (let i=0;i<10;i++) {
          ctx.save();
          ctx.globalAlpha *= .14;
          ctx.translate(-m.dx*i/9,-m.dy*i/9);
          paint(ctx, true);
          ctx.restore();
        }
        ctx.globalAlpha *= Math.max(.35,1-streak/150);
      }
    } else if (streak > 1) {
      const blurPx = motionBlurMul > 0 ? Math.min(18, streak * 0.18 * motionBlurMul) : 0;
      if (blurPx > 0.4) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      for (let i=6;i>=1;i--) {
        ctx.save(); ctx.globalAlpha*=.15;
        ctx.translate(-m.dx*i/6,-m.dy*i/6);
        paint(ctx, true); ctx.restore();
      }
      if (blurPx > 0.4) ctx.globalAlpha *= 0.85;
    }
    paint(ctx, false);
    ctx.restore();
  }

  function skyPicture(ctx,url,x,y,w,h) {
    const plate=loadImage(url);
    if (plate?.naturalWidth) ctx.drawImage(plate,x,y,w,h);
  }

  function skyTyped(text,p) {
    return Array.from(text).slice(0,Math.ceil(Array.from(text).length*p)).join('');
  }

  function skyBadge(ctx,url,label,x,y,size,color) {
    const plate=loadImage(url);
    if (plate?.naturalWidth) {
      ctx.drawImage(plate,x,y,size,size);
      return;
    }
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.roundRect(x,y,size,size,size*.19); ctx.fill();
    title(ctx,label,x+size/2,y+size*.53,size*.22,'#fff',size*.85);
  }

  function skyWordsFade(ctx, text, anchorX, cy, size, color, targetWidth, p, align = 'center', fitExact = false) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length || p <= 0) return;
    ctx.save();
    ctx.font = `900 ${size}px "Montserrat", "Inter", sans-serif`;
    ctx.textBaseline = 'middle';
    const spaceW = ctx.measureText(' ').width * 0.95;
    const widths = words.map(w => ctx.measureText(w).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, words.length - 1);
    const ratio = targetWidth ? (targetWidth / Math.max(1, totalW)) : 1;
    const scaleX = fitExact ? clamp(ratio, 0.72, 1.30) : Math.min(1, ratio);
    ctx.translate(anchorX, cy);
    ctx.scale(scaleX, 1);
    let x = align === 'left' ? 0 : align === 'right' ? -totalW : -totalW / 2;
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = size * 0.13;
    ctx.shadowOffsetY = size * 0.035;
    ctx.fillStyle = color;
    const span = 1 / Math.max(1, words.length);
    for (let i = 0; i < words.length; i++) {
      const wp = clamp((p - i * span * 0.72) / Math.max(0.22, span * 0.9));
      if (wp > 0) {
        ctx.save();
        ctx.globalAlpha *= smooth(wp);
        ctx.fillText(words[i], x, 0);
        ctx.restore();
      }
      x += widths[i] + spaceW;
    }
    ctx.restore();
  }

  function skyDrawLine(ctx, text, anchorX, y, size, color, targetWidth, align = 'left', fitExact = false) {
    ctx.save();
    ctx.font = `900 ${size}px "Montserrat", "Inter", sans-serif`;
    const tw = ctx.measureText(text).width;
    const ratio = targetWidth ? (targetWidth / Math.max(1, tw)) : 1;
    const scaleX = fitExact ? clamp(ratio, 0.72, 1.30) : Math.min(1, ratio);
    ctx.translate(anchorX, y);
    ctx.scale(scaleX, 1);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = size * 0.13;
    ctx.shadowOffsetY = size * 0.035;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawSkyParcelItem(ctx, w, h, c, seconds, time, i, isForeground) {
    if (c.skyOpeningProp && c.skyOpeningProp !== 'Falling props') return;
    const key = 'skyParcel' + i;
    const startT = [0.000, 0.009, 0.005, 0.000][i];
    const durT = [0.102, 0.098, 0.096, 0.108][i];
    const pIn = clamp((time - startT) / durT);
    if (pIn <= 0) return;
    const exitStart = [0.178, 0.170, 0.158, 0.166][i];
    const exitDur = [0.055, 0.062, 0.068, 0.056][i];
    const pOut = clamp((time - exitStart) / exitDur);
    if (pOut >= 1) return;

    const easedIn = 1 - Math.pow(1 - pIn, 2.5);
    const startY = [-0.22, -0.16, -0.24, -0.14][i];
    const settleY = c[key + 'Y'];
    const driftY = Math.sin(seconds * 1.9 + i * 1.4) * 0.006 + (pIn >= 1 ? (time - startT - durT) * (isForeground ? 0.045 : 0.022) : 0);
    const curY = startY + (settleY - startY) * easedIn + driftY + Math.pow(pOut, 2.1) * 0.72;

    const height = h * c[key + 'Size'] * 1.85;
    const marketFruit = c.skyScenario === 'Market Before Dawn';
    const width = height * (marketFruit ? 1 : .7714);
    const speedBlur = (pIn < 1 ? Math.pow(1 - pIn, 1.7) * 0.42 : 0) + (pOut > 0 ? smooth(pOut * 1.4) * 0.48 : 0);

    ctx.save();
    ctx.translate(w * c[key + 'X'], h * curY);
    const tumbling = marketFruit ? (i % 2 ? -1 : 1) * (easedIn + pOut) * Math.PI : 0;
    ctx.rotate(tumbling + Math.sin(seconds * 2.6 + i * 1.3) * (isForeground ? .055 : .038));
    if (!isForeground) {
      ctx.globalAlpha *= 0.94;
      const dBlur = 0.65 * h / 540;
      if (dBlur > 0.25) ctx.filter = `blur(${dBlur.toFixed(2)}px)`;
    } else {
      ctx.shadowColor = 'rgba(8, 18, 34, 0.34)';
      ctx.shadowBlur = 10 * h / 540;
      ctx.shadowOffsetY = 4 * h / 540;
    }
    const whipM = { x: 0, y: 0, dx: 0, dy: h * speedBlur * 0.11, soft: false };
    skyWhip(ctx, whipM, layer => {
      skyPicture(layer, c.skyParcel || '/assets/sky-drop/parcel.webp', -width / 2, -height / 2, width, height);
      if (!c.skyParcel && c.skyLabelA) title(layer, c.skyLabelA, 0, height * 0.35, height * 0.068, '#fff', width * 0.45);
    });
    ctx.restore();
  }

  let _skyGrainPattern = null;
  function getSkyGrainPattern(ctx) {
    if (_skyGrainPattern) return _skyGrainPattern;
    if (typeof document === 'undefined') return null;
    const gc = document.createElement('canvas');
    gc.width = 128; gc.height = 128;
    const gctx = gc.getContext('2d');
    const img = gctx.createImageData(128, 128);
    let seed = 1337;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 255;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 16;
    }
    gctx.putImageData(img, 0, 0);
    _skyGrainPattern = ctx.createPattern(gc, 'repeat');
    return _skyGrainPattern;
  }

  function drawSkyTypedLine(ctx,text,x,y,size,color,maxWidth,progress) {
    ctx.save();
    ctx.font = `900 ${size}px "Montserrat", "Inter", sans-serif`;
    const fullWidth = Math.max(1,ctx.measureText(text).width);
    const scale = Math.min(1,maxWidth/fullWidth);
    ctx.translate(x-fullWidth*scale/2,y);
    ctx.scale(scale,1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(skyTyped(text,progress),0,0);
    ctx.restore();
  }

  function drawSkyVehicle(ctx,w,h,c,time) {
    if (c.skyOpeningProp !== 'Vehicle pass') return;
    const p = (time - c.skyVehicleStart) / c.skyVehicleLength;
    if (p <= 0 || p >= 1) return;
    const vehicle = loadImage(c.skyVehicle || skyStoryAssets+'car.webp');
    if (!vehicle?.naturalWidth) return;
    const width = w*c.skyVehicleSize;
    const height = width*vehicle.naturalHeight/vehicle.naturalWidth;
    const direction = c.skyVehicleDirection === 'Left' ? -1 : 1;
    const travel = w + width*1.3;
    const x = w/2 + (p-.5)*travel*direction;
    const y = h*.89-height;
    ctx.save();
    for (let trail=4; trail>=1; trail--) {
      ctx.globalAlpha = .13/trail;
      ctx.drawImage(vehicle,x-width/2-direction*trail*w*.013,y,width,height);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(vehicle,x-width/2,y,width,height);
    ctx.restore();
  }

  function drawSkyDrop(ctx,w,h,c,seconds,time) {
    const palette = skyPalettes[c.skyPalette];
    if (palette) c = {...c,...palette};
    const brand=c.skyLogoA || (c.skyLabelA==='TEMU'?'/assets/sky-drop/temu-orange.webp':'');
    const readerIn=skyMotion('skyIn',c,time,w,h);
    const readerOut=skyMotion('skyOut',c,time,w,h,true);
    const counter=skyMotion('skyCounter',c,time,w,h);
    const statsFocus=smooth(clamp((time - 0.635) / 0.028));
    const alternateStory = Boolean(c.skyScenario && c.skyScenario !== 'Sky Drop Report');
    const narrativeStory = Object.hasOwn(skyStoryNotes,c.skyScenario);
    const textEnding = c.skyEndMode === 'Closing text' ||
      (c.skyEndMode !== 'Comparison chart' && Boolean(c.skyEndCard));
    const platformWipe = c.skyScenario === 'The Empty Platform' && c.skyOpeningProp === 'Vehicle pass';
    const fadeCharacter = c.skyScenario === 'The Quiet Interview' || c.skyScenario === 'The Empty Platform';
    const punch = c.skyPunchMode !== 'Off'
      ? smooth(clamp((time - (c.skyPunchStart ?? .306)) / (c.skyPunchLength ?? .009))) : 0;
    const src = c.skyReader || '/assets/sky-drop/reader-neutral.webp';
    const asset = loadImage(src);
    const aspect = asset?.naturalWidth ? asset.naturalWidth / asset.naturalHeight : .8087;
    const readerHeight = h*c.skyReaderSize;
    const focusX = w*c.skyReaderX + (c.skyFocusX ?? .5)*readerHeight*aspect - readerHeight*aspect/2;
    const focusY = h*c.skyReaderY + ((c.skyFocusY ?? .5)-.51)*readerHeight;
    const zoom = 1 + (c.skyZoom - 1)*punch;
    const skyWhipT=smooth(clamp((time - 0.562) / 0.058));
    const skyZoom = alternateStory
      ? 1 + (zoom-1)*(1-skyWhipT)
      : 1 + .14*punch*(1-skyWhipT);
    const skyPivotX = alternateStory ? Math.max(0,Math.min(w,focusX)) : w/2;
    const skyPivotY = alternateStory ? Math.max(0,Math.min(h,focusY)) : h/2;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#1e4b70');
    skyGrad.addColorStop(0.55, '#2b618c');
    skyGrad.addColorStop(1, '#1d486c');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(skyPivotX,skyPivotY);
    ctx.scale(skyZoom,skyZoom);
    ctx.translate(-skyPivotX,-skyPivotY);
    const whipBlur = (skyWhipT > 0 && skyWhipT < 1) ? Math.sin(skyWhipT * Math.PI) * 4.5 * h / 540 : 0;
    const bgBlur = statsFocus * c.skyFocus * h / 540 + whipBlur;
    const baseFilter = 'contrast(1.05) brightness(0.95) saturate(0.88)' + (palette ? ' '+palette.grade : '');
    ctx.filter = bgBlur > 0.2 ? `${baseFilter} blur(${bgBlur.toFixed(1)}px)` : baseFilter;

    if (c.skyBackdrop) {
      const skyImg = loadImage(c.skyBackdrop);
      if (skyImg?.naturalWidth) {
        if (alternateStory) {
          const drift = clamp(c.skyDrift ?? .18);
          const direction = c.skyOpeningProp === 'Vehicle pass' && c.skyVehicleDirection === 'Left' ? 1 : -1;
          const panX = direction * w * drift * .32 * (time - .5);
          const panY = h * (drift * .13 * (.5 - time) + .025 * skyWhipT);
          // Cover the drift and blur margins without tiling the location image.
          const margin = bgBlur * 2 + 2;
          const scale = Math.max(
            (w + 2 * (w * drift * .16 + margin)) / skyImg.naturalWidth,
            (h + 2 * (h * (drift * .065 + .025) + margin)) / skyImg.naturalHeight
          );
          const bw = skyImg.naturalWidth * scale, bh = skyImg.naturalHeight * scale;
          ctx.drawImage(skyImg,(w-bw)/2+panX,(h-bh)/2+panY,bw,bh);
        } else {
        const tileH = w * (skyImg.naturalHeight / skyImg.naturalWidth);
        const scrollY = h * (c.skyDrift * time * 0.12 + skyWhipT * 0.78);
        const offY = ((scrollY % tileH) + tileH) % tileH;
        ctx.drawImage(skyImg, 0, offY - tileH, w, tileH);
        ctx.drawImage(skyImg, 0, offY, w, tileH);
        }
      }
    } else {
      const layers = [
        ['/assets/sky-drop/cloud-layer-back.webp',  0.012, 0.008, 0.55, 0.85],
        ['/assets/sky-drop/cloud-layer-mid.webp',  0.026, 0.016, 0.88, 0.95],
        ['/assets/sky-drop/cloud-layer-front.webp', 0.044, 0.024, 1.18, 0.88]
      ];
      for (const [idx, [url, sx, sy, whipMul, alpha]] of layers.entries()) {
        const im = loadImage(url);
        if (!im?.naturalWidth) continue;
        const breathe = 1.04 + 0.025 * Math.sin(seconds * 0.35 + idx * 1.7);
        const lw = w * breathe, lh = h * breathe;
        const dx = (((seconds * sx * (0.7 + c.skyDrift * 2.2) + idx * 0.31) % 1) + 1) % 1;
        const dy = (((seconds * sy + skyWhipT * whipMul) % 1) + 1) % 1;
        ctx.save();
        ctx.globalAlpha *= alpha;
        for (const ox of [-lw, 0, lw]) {
          for (const oy of [-lh, 0, lh]) {
            const px = dx * lw + ox - (lw - w) * 0.5;
            const py = dy * lh + oy - (lh - h) * 0.5;
            if (px < w && px + lw > 0 && py < h && py + lh > 0) {
              ctx.drawImage(im, px, py, lw, lh);
            }
          }
        }
        ctx.restore();
      }
    }
    const grain = getSkyGrainPattern(ctx);
    if (grain) {
      ctx.save();
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    ctx.restore();
    if (c.skyGrid>0) {
      ctx.strokeStyle='rgba(6,25,44,'+c.skyGrid*.45+')';
      ctx.lineWidth=.55*h/540;
      const gap=Math.max(2,c.skyGridSize*h/540);
      ctx.beginPath();
      for (let x=0;x<w;x+=gap) {ctx.moveTo(x,0);ctx.lineTo(x,h);}
      for (let y=0;y<h;y+=gap) {ctx.moveTo(0,y);ctx.lineTo(w,y);}
      ctx.stroke();
    }

    // 1. Background parachutes (Parcel 0 behind 'WHAT', Parcel 3 behind 'ED' and '?')
    drawSkyParcelItem(ctx, w, h, c, seconds, time, 0, false);
    drawSkyParcelItem(ctx, w, h, c, seconds, time, 3, false);

    if (!platformWipe) drawSkyVehicle(ctx,w,h,c,time);

    // 2. Midground opening text ('WHAT HAPPENED' / 'TO TEMU?')
    const openingFade = 1 - smooth(clamp((time - 0.20) / 0.038));
    const titleP = clamp((time - 0.015) / 0.042);
    const brandP = clamp((time - 0.086) / 0.042);
    if ((titleP > 0 || brandP > 0) && openingFade > 0) {
      ctx.save(); ctx.globalAlpha = openingFade;
      const accent = c.skyAccentText === '#ffffff' ? c.skyTextColor : c.skyAccentText;
      if (narrativeStory) {
        ctx.shadowColor = 'rgba(0,0,0,.7)';
        ctx.shadowBlur = h*.018;
        ctx.shadowOffsetY = h*.004;
        drawSkyTypedLine(ctx,c.skyTitle,w*.5,h*.42,h*.15,c.skyTextColor,w*.82,titleP);
        drawSkyTypedLine(ctx,c.skyBrand,w*.5,h*.60,h*.19,accent,w*.76,brandP);
      } else {
        skyWordsFade(ctx,c.skyTitle,w*.5,h*.436,h*.186,c.skyTextColor,w*.818,titleP,'center',true);
        skyWordsFade(ctx,c.skyBrand,w*.498,h*.596,h*.232,accent,w*.694,brandP,'center',true);
      }
      ctx.restore();
    }

    // 3. Foreground parachutes (Parcel 1 in front of 'WHAT'/'TO', Parcel 2 in front of 'HAPPENED'/'TEMU?')
    drawSkyParcelItem(ctx, w, h, c, seconds, time, 1, true);
    drawSkyParcelItem(ctx, w, h, c, seconds, time, 2, true);

    // 4. Seated reader (wide settled shot 2.6s-3.7s -> snappy camera punch 3.7s-3.9s -> stays zoomed until 6.74s exit)
    if (readerIn.p && readerOut.p<1) {
      const size = readerHeight*zoom;
      const width = size*aspect;
      const readerCenterX = alternateStory
        ? focusX + (w*c.skyReaderX-focusX)*zoom : w*(c.skyReaderX-.077*punch);
      const readerCenterY = alternateStory
        ? focusY + (h*c.skyReaderY-focusY)*zoom : h*(c.skyReaderY+.055*punch);
      const combined = { x: readerIn.x + readerOut.x, y: readerIn.y + readerOut.y, dx: readerIn.dx + readerOut.dx, dy: readerIn.dy + readerOut.dy, soft: readerIn.p < 1 };
      ctx.save();
      ctx.translate(readerCenterX, readerCenterY);
      skyWhip(ctx,combined,(layer, isTrail)=>{
        layer.save();
        if (fadeCharacter) {
          layer.globalAlpha *= smooth(readerIn.p) * (1-smooth(readerOut.p));
        }
        layer.rotate(Math.sin(seconds*2.15)*c.skySway*Math.PI/180);
        if (c.skyShadow && !isTrail) {
          if (c.skyReaderLook === 'Dark silhouette') layer.filter = 'brightness(.045)';
          const spread = (c.skyShadowSpread ?? 12) * h / 540;
          const sx = c.skyShadowX * h / 540;
          const sy = c.skyShadowY * h / 540;
          layer.shadowColor=c.skyShadowColor;
          layer.shadowBlur=c.skyShadowBlur*h/540;
          layer.globalAlpha*=c.skyShadow;
          const offsets = spread > 0
            ? [[sx, sy], [sx + spread * 0.55, sy]]
            : [[sx, sy]];
          for (const [ox, oy] of offsets) {
            layer.shadowOffsetX = ox;
            layer.shadowOffsetY = oy;
            skyPicture(layer,src,-width/2,-size*.51,width,size);
          }
        }
        layer.restore();
        layer.save();
        if (fadeCharacter) {
          layer.globalAlpha *= smooth(readerIn.p) * (1-smooth(readerOut.p));
        }
        layer.rotate(Math.sin(seconds*2.15)*c.skySway*Math.PI/180);
        layer.save();
        if (c.skyReaderLook === 'Dark silhouette') {
          layer.filter = (layer.filter === 'none' ? '' : layer.filter + ' ') + 'brightness(.045)';
        }
        skyPicture(layer,src,-width/2,-size*.51,width,size);
        layer.restore();
        if (alternateStory) {
          layer.restore();
          return;
        }
        const paper=skyMotion('skyPaper',c,time,w,h);
        const newspaperLogo = c.skyNewspaperBrand === 'Hidden' ? '' :
          c.skyNewspaperLogo || (c.skyNewspaperBrand === 'Custom' ? '' : brand);
        if (newspaperLogo) {
          const logo = loadImage(newspaperLogo);
          if (logo?.naturalWidth && logo.naturalHeight) {
            const scale = size*.068 / Math.max(logo.naturalWidth, logo.naturalHeight);
            layer.save();
            layer.translate((.438-.5)*width,(.325-.50)*size);
            layer.rotate(-7.5*Math.PI/180);
            layer.transform(1, -0.02, 0.26, 0.94, 0, 0);
            layer.globalCompositeOperation = 'multiply';
            layer.globalAlpha *= 0.90;
            const logoWidth = logo.naturalWidth*scale;
            const logoHeight = logo.naturalHeight*scale;
            layer.drawImage(logo,-logoWidth/2,-logoHeight/2,logoWidth,logoHeight);
            layer.restore();
          }
        }
        if (!c.skyReader) {
          layer.beginPath();
          [[.31,.225],[.538,.205],[.562,.306],[.335,.316]].forEach(([x,y],i)=>{
            const px=(x-.5)*width, py=(y-.50)*size;
            if (i===0) layer.moveTo(px,py); else layer.lineTo(px,py);
          });
          layer.closePath();
          layer.clip();
        }
        layer.translate((c.skyPaperX-.5-(c.skyReader?0:.152))*width,(c.skyPaperY-.50-(c.skyReader?0:.063))*size);
        layer.rotate((c.skyPaperAngle+(c.skyReader?0:8.5))*Math.PI/180);
        if (!c.skyReader) layer.transform(1, -0.02, 0.24, 0.94, 0, 0);
        const lines=c.skyPaperHeadline.split('|').map(line=>line.trim());
        const allWords = lines.map(l => l.split(/\s+/).filter(Boolean));
        const totalWords = allWords.reduce((a, b) => a + b.length, 0);
        const wordsToShow = Math.ceil(totalWords * paper.p);
        const columnWidth=width*.176;
        const headlineHeight=size*.074;
        const fontSize=Math.min(size*c.skyPaperSize*.68,headlineHeight/Math.max(1,lines.length)/1.12);
        layer.beginPath(); layer.rect(0,0,columnWidth,headlineHeight); layer.clip();
        skyWhip(layer,paper,ink=>{
          ink.fillStyle='#25201a'; ink.font='900 '+fontSize+'px Georgia, serif';
          ink.textAlign='left'; ink.textBaseline='top';
          let count = 0;
          for (const [index, wList] of allWords.entries()) {
            const take = Math.max(0, Math.min(wList.length, wordsToShow - count));
            count += wList.length;
            if (!take) continue;
            const lineText = wList.slice(0, take).join(' ');
            const fullWidth=ink.measureText(lines[index] || lineText).width;
            ink.save();
            ink.translate(0,index*fontSize*1.09);
            ink.scale(Math.min(1,columnWidth/Math.max(1,fullWidth)),1);
            ink.fillText(lineText,0,0);
            ink.restore();
          }
        });
        layer.restore();
      }, c.skyReaderMotionBlur ?? 1.0);
      ctx.restore();
    }

    if (platformWipe) drawSkyVehicle(ctx,w,h,c,time);

    if (alternateStory && readerIn.p > .98 && readerOut.p < .15) {
      const reveal = skyMotion('skyPaper',c,time,w,h).p;
      const lines = c.skyPaperHeadline.split('|');
      ctx.save();
      ctx.globalAlpha = smooth(clamp(reveal*3)) * (1-readerOut.p/.15);
      ctx.fillStyle = c.skyColorA;
      ctx.fillRect(w*.09,h*.36,w*.055,h*.007);
      ctx.shadowColor = 'rgba(0,0,0,.9)';
      ctx.shadowBlur = h*.024;
      ctx.shadowOffsetY = h*.005;
      lines.forEach((line,i) => {
        skyWordsFade(ctx,line.trim(),w*.09,h*(.43+i*.105),h*.065,c.skyTextColor,w*.36,reveal,'left',false);
      });
      ctx.restore();
    }

    if (textEnding) {
      if (counter.p && c.skyEndCard) {
        ctx.save();
        ctx.globalAlpha = smooth(counter.p);
        ctx.shadowColor = 'rgba(0,0,0,.8)';
        ctx.shadowBlur = h*.018;
        ctx.shadowOffsetY = h*.004;
        drawSkyTypedLine(ctx,c.skyEndCard,w*.5,h*.50,h*.13,c.skyTextColor,w*.85,counter.p);
        ctx.restore();
      }
      return;
    }

    // 5. Two-stage comparison bars (rise 6.2s-6.85s -> camera tilt pushes Amazon down 6.85s-7.4s -> settle & DOF blur 7.5s-7.85s)
    const camFollowIn = smooth(clamp((time - 0.568) / 0.032));
    const camFollowOut = smooth(clamp((time - 0.618) / 0.032));
    const camDip = camFollowIn * (1 - camFollowOut);

    for (const [i, suffix] of ['A','B'].entries()) {
      const motion=skyMotion('skyBar'+suffix,c,time,w,h);
      if (!motion.p) continue;
      const baseH = h * (c['skyValue' + suffix] / 100) * smooth(motion.p);
      const dipOffset = i === 0 ? -h * 0.018 * camDip : h * 0.268 * camDip;
      const height = Math.max(0, baseH - dipOffset);
      const width = i === 0 ? w * 0.114 : w * 0.098;
      const x = i === 0 ? w * 0.058 : w * 0.222;
      const y = h - height;
      const badgeSize = i === 0 ? h * 0.193 : h * 0.194;
      const badgeGap = h * 0.046;

      ctx.save();
      const barBlur = statsFocus * c.skyFocus * 1.15 * h / 540;
      if (barBlur > 0.25) ctx.filter = `blur(${barBlur.toFixed(1)}px)`;
      skyWhip(ctx,motion,layer=>{
        const url=i===0?brand:c.skyLogoB || (c.skyLabelB==='Amazon'?'/assets/sky-drop/marketplace.webp':'');
        if (height > 1) {
          layer.fillStyle=c['skyColor'+suffix];
          layer.beginPath();
          layer.roundRect(x,y,width,height,[w*.007,w*.007,0,0]);
          layer.fill();
        }
        skyBadge(layer,url,c['skyLabel'+suffix],x+(width-badgeSize)/2,y-badgeSize-badgeGap,badgeSize,c['skyColor'+suffix]);
      });
      ctx.restore();
    }

    // 6. Sharp foreground right-aligned stats column overlapping blurred bars (x_right = 0.889 * w)
    if (counter.p) {
      const rawP = clamp((time - 0.625) / 0.117);
      const countP = 1 - Math.pow(1 - rawP, 3);
      const value=Math.round(c.skyCountFrom+(c.skyCountTo-c.skyCountFrom)*countP);
      const shown=value.toLocaleString('en-US');
      const labelP = clamp((time - 0.742) / 0.078);
      const revStart = 0.968;
      const revP = clamp((time - revStart) / 0.032);

      ctx.save();
      ctx.globalAlpha = smooth(clamp((time - 0.625) / 0.018));
      skyDrawLine(ctx, shown, w * 0.889, h * 0.270, h * 0.148, c.skyTextColor, w * 0.674, 'right', true);
      if (labelP > 0) {
        skyWordsFade(ctx, c.skyCounterLabel, w * 0.890, h * 0.405, h * 0.152, c.skyTextColor, w * 0.774, labelP, 'right', true);
      }
      if (!alternateStory && revP > 0) {
        const revVal = Math.round((c.skyRevenueFrom ?? 25) + ((c.skyRevenueTo ?? 62) - (c.skyRevenueFrom ?? 25)) * smooth(revP));
        const revText = `$${revVal} ${c.skyRevenueLabel || 'BILLION+'}`;
        ctx.save();
        ctx.globalAlpha *= smooth(clamp(revP * 2.2));
        skyDrawLine(ctx, revText, w * 0.889, h * 0.550, h * 0.174, c.skyTextColor, w * 0.717, 'right', true);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  const fireVideos = new Map();
  function loadFireVideo(url) {
    if (!url || typeof document === 'undefined') return null;
    if (!fireVideos.has(url)) {
      const vid = document.createElement('video');
      vid.src = url;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.addEventListener('loadeddata', () => { try { vid.play().catch(() => {}); } catch (_) {} }, { once: true });
      fireVideos.set(url, vid);
    }
    const v = fireVideos.get(url);
    if (v && v.paused && v.readyState >= 2) { try { v.play().catch(() => {}); } catch (_) {} }
    return v;
  }

  function drawRealFireLayer(ctx, w, h, sTime, burnP, burnMul, frontPass = false) {
    if (burnP <= 0 || burnMul <= 0) return;
    const vidAmber = loadFireVideo('/assets/final-chapter/realFlameAmber.mp4');
    const vidRed = loadFireVideo('/assets/final-chapter/realFlameRed.mp4');
    const texInferno = loadImage('/assets/fire-inferno.jpg?v=2');
    const texFlameA = loadImage('/assets/fire-flames-a.jpg?v=3');
    const texFlameB = loadImage('/assets/fire-flames-b.jpg?v=3');

    // Dark charred smoke / burn holes consuming the backdrop behind the showman
    if (!frontPass) {
      ctx.save();
      ctx.globalAlpha = clamp(burnP * 0.92 * burnMul);
      const smoke = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.08, w * 0.5, h * 0.5, w * 0.68);
      smoke.addColorStop(0, 'rgba(18, 8, 5, 0.42)');
      smoke.addColorStop(0.55, 'rgba(12, 6, 4, 0.86)');
      smoke.addColorStop(1, 'rgba(6, 3, 2, 0.96)');
      ctx.fillStyle = smoke;
      ctx.fillRect(0, 0, w, h);

      // Organic charred burn-through pockets on left & right of stage
      const pockets = [
        [0.14, 0.42, 0.24], [0.86, 0.40, 0.25], [0.28, 0.22, 0.20],
        [0.72, 0.24, 0.22], [0.18, 0.72, 0.22], [0.82, 0.70, 0.24]
      ];
      for (let i = 0; i < pockets.length; i++) {
        const [px, py, pr] = pockets[i];
        const rx = w * (px + Math.sin(sTime * 2.2 + i) * 0.025);
        const ry = h * (py - burnP * 0.08 + Math.cos(sTime * 1.9 + i) * 0.02);
        const rad = w * pr * (0.55 + 0.75 * burnP);
        const pg = ctx.createRadialGradient(rx, ry, 0, rx, ry, rad);
        pg.addColorStop(0, 'rgba(6, 3, 2, 0.94)');
        pg.addColorStop(0.6, 'rgba(32, 10, 4, 0.72)');
        pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }

    // Real photographic / video fire layer (zero polygon triangles)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const baseOp = frontPass ? clamp((burnP - 0.65) / 0.35) * 0.92 : clamp(burnP * 1.05);
    ctx.globalAlpha = clamp(baseOp * burnMul);
    const scrollY = (sTime * 0.22) % 1;
    const drawTex = (asset, alpha, scaleX, scaleY, xOff, yOff) => {
      if (!asset) return;
      const aw = asset.videoWidth || asset.naturalWidth;
      const ah = asset.videoHeight || asset.naturalHeight;
      if (!aw || !ah) return;
      const fit = Math.max(w / aw, h / ah);
      const dw = aw * fit * scaleX;
      const dh = ah * fit * scaleY;
      ctx.save();
      ctx.globalAlpha = clamp(alpha * baseOp * burnMul);
      ctx.drawImage(asset, (w - dw) / 2 + xOff, h - dh + yOff, dw, dh);
      ctx.restore();
    };

    if (vidAmber && vidAmber.readyState >= 2) {
      drawTex(vidAmber, 0.95, 1.08, 1.08, 0, 0);
      if (vidRed && vidRed.readyState >= 2) drawTex(vidRed, 0.65, 1.15, 1.12, Math.sin(sTime * 2) * w * 0.03, 0);
    } else {
      // Synchronous real fire photo textures for instant scrub/export parity
      drawTex(texInferno, 0.88, 1.06, 1.14, Math.sin(sTime * 1.8) * w * 0.02, h * (0.18 * (1 - burnP) - scrollY * 0.06));
      drawTex(texFlameA, 0.72, 1.12, 1.18, -w * 0.04 + Math.cos(sTime * 2.4) * w * 0.02, h * (0.12 * (1 - burnP)));
      drawTex(texFlameB, 0.58, 1.18, 1.16, w * 0.05, h * (0.14 * (1 - burnP)));
    }
    ctx.restore();
  }

  const fsMix = (a, b, p) => a + (b - a) * p;
  // Monotone cubic Hermite (PCHIP) interpolation for zero-overshoot continuous camera motion
  function fsPchip(keys, t) {
    const n = keys.length;
    if (n === 0) return 0;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    const h = [], d = [];
    for (let i = 0; i < n - 1; i++) {
      const hi = Math.max(1e-6, keys[i + 1][0] - keys[i][0]);
      h.push(hi);
      d.push((keys[i + 1][1] - keys[i][1]) / hi);
    }
    const m = new Array(n).fill(0);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] > 0) {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    let idx = 0;
    for (let i = 0; i < n - 1; i++) {
      if (t >= keys[i][0] && t <= keys[i + 1][0]) { idx = i; break; }
    }
    const u = (t - keys[idx][0]) / h[idx];
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * keys[idx][1]
      + (u3 - 2 * u2 + u) * h[idx] * m[idx]
      + (-2 * u3 + 3 * u2) * keys[idx + 1][1]
      + (u3 - u2) * h[idx] * m[idx + 1];
  }

  // OpenCV-measured continuous 3D push-in camera calibrated for sw = w * 1.18 * zoom
  // Pivot is Barnum's true eyes inside stage-empty.webp: (0.493, 0.204)
  const FS_ZOOM_KEYS = [
    [0.00, 0.360], [0.40, 0.400], [0.80, 0.480], [1.00, 0.550], [1.25, 0.620],
    [1.75, 0.705], [2.50, 0.804], [3.50, 0.847], [4.00, 0.892], [4.25, 1.042],
    [4.50, 1.300], [4.75, 1.615], [5.00, 1.975], [5.25, 2.290], [5.50, 2.585],
    [5.90, 3.020], [6.25, 3.340], [6.75, 3.680], [7.25, 4.110], [7.75, 4.270],
    [8.60, 4.450]
  ];
  const FS_SY_KEYS = [
    [0.00, 0.285], [0.80, 0.262], [1.00, 0.250], [1.25, 0.242], [1.75, 0.230],
    [2.50, 0.217], [3.50, 0.214], [4.00, 0.214], [4.25, 0.219], [4.50, 0.229],
    [4.75, 0.244], [5.00, 0.257], [5.50, 0.279], [6.25, 0.308], [6.75, 0.319],
    [7.25, 0.332], [7.75, 0.336], [8.60, 0.342]
  ];
  // Inner gap = 0.5 +/- 0.52 * partP (REF: slit 0.75s, [0.26..0.74]@1.25s, [0.19..0.81]@1.75s, [0.08..0.92]@2.50s)
  const FS_CURTAIN_KEYS = [
    [0.00, 0.00], [0.35, 0.00], [0.60, 0.09], [0.75, 0.18], [0.95, 0.30],
    [1.25, 0.46], [1.75, 0.60], [2.25, 0.72], [2.50, 0.80], [2.75, 0.90],
    [3.35, 1.14], [4.00, 1.38]
  ];
  // PhD-measured PCHIP exposure & vignette arcs (peaks at 4.25s, dims into chiaroscuro on close-up!)
  const FS_STAGE_BRI_KEYS = [
    [0.25, 0.30], [0.75, 0.54], [1.25, 0.76], [2.50, 0.82], [3.50, 0.90],
    [4.25, 0.94], [4.75, 0.78], [5.50, 0.64], [6.75, 0.58], [8.25, 0.48]
  ];
  const FS_BARNUM_BRI_KEYS = [
    [0.25, 0.32], [0.75, 0.56], [1.25, 0.78], [2.50, 0.82], [3.50, 0.88],
    [4.25, 0.90], [4.75, 0.78], [5.50, 0.66], [6.75, 0.68], [8.25, 0.58]
  ];
  const FS_VIG_KEYS = [
    [0.00, 0.70], [0.75, 0.66], [1.25, 0.68], [2.50, 0.68],
    [3.50, 0.56], [4.25, 0.50], [5.50, 0.68], [6.75, 0.64], [8.25, 0.58]
  ];
  const FS_BARNUM_PAN_KEYS = [
    [7.65, 0.00], [7.90, -0.05], [8.00, -0.09], [8.10, -0.15],
    [8.20, -0.23], [8.35, -0.34], [8.50, -0.45]
  ];
  const FS_WIPE_IN_KEYS = [[8.72, 0.00], [8.80, 0.62], [8.85, 1.00]];
  const FS_WIPE_CLIP_KEYS = [[8.85, 1.00], [8.90, 0.863], [9.00, 0.556], [9.10, 0.350], [9.20, 0.197], [9.30, 0.00]];
  const FS_S2_PAN_KEYS = [[8.85, 0.20], [9.00, 0.145], [9.10, 0.075], [9.20, 0.00]];

  // Precomputed marbled fBM burn noise field (160x90) for crisp organic liquid-burn cutouts & amber rims!
  let fsBurnNoise = null;
  let fsBurnCanvas = null;
  function getFsBurnMask(burnP, sTime, burnMul) {
    const bw = 160, bh = 90;
    if (!fsBurnNoise) {
      fsBurnNoise = new Float32Array(bw * bh);
      for (let y = 0; y < bh; y++) {
        for (let x = 0; x < bw; x++) {
          const u = x / bw, v = y / bh;
          // Domain-warped organic marbling via layered low/mid/high sinusoids
          const warpX = u + 0.12 * Math.sin(v * 9.5 + u * 4.2) + 0.05 * Math.cos(v * 18.0 - u * 11.0);
          const warpY = v + 0.10 * Math.cos(u * 8.4 - v * 5.1) + 0.04 * Math.sin(u * 19.0 + v * 13.0);
          let n = 0.50
            + 0.26 * Math.sin(warpX * 14.5 + Math.cos(warpY * 11.2) * 1.4)
            + 0.15 * Math.sin(warpY * 22.0 - warpX * 15.3)
            + 0.09 * Math.cos((warpX + warpY) * 34.0);
          // Eat LEFT flank first, keep RIGHT flank hotter for longer (matches REF 6.75s & 8.25s!)
          const leftBias = u < 0.36 ? 0.22 * (1 - u / 0.36) : 0;
          const rightHold = u > 0.56 ? -0.14 * ((u - 0.56) / 0.44) : 0;
          const botBias = v > 0.55 ? 0.08 * ((v - 0.55) / 0.45) : 0;
          fsBurnNoise[y * bw + x] = clamp(n + leftBias + rightHold + botBias);
        }
      }
      fsBurnCanvas = document.createElement('canvas');
      fsBurnCanvas.width = bw;
      fsBurnCanvas.height = bh;
    }
    const bctx = fsBurnCanvas.getContext('2d');
    const img = bctx.createImageData(bw, bh);
    const d = img.data;
    const thresh = 1.08 - Math.pow(burnP, 0.72) * 0.74;
    const drift = sTime * 0.035;
    for (let y = 0; y < bh; y++) {
      const row = y * bw;
      for (let x = 0; x < bw; x++) {
        const i = row + x;
        const n = clamp(fsBurnNoise[i] + 0.05 * Math.sin(y * 0.24 - drift * 36 + x * 0.09));
        const p = i * 4;
        const delta = n - thresh;
        if (delta > 0.05) {
          // Soft smoky char (not harsh razor cutout holes)
          const a = clamp((delta - 0.05) / 0.22) * 195;
          d[p] = 16; d[p + 1] = 8; d[p + 2] = 6; d[p + 3] = Math.round(a);
        } else if (delta > -0.16 && burnMul > 0.05) {
          // Broad smoky orange-amber glow instead of thin hard yellow noodles
          const rim = clamp(1 - Math.abs(delta + 0.04) / 0.12);
          const rA = rim * rim * Math.min(1, burnMul) * 168;
          d[p] = 224; d[p + 1] = Math.round(76 + 52 * rim); d[p + 2] = Math.round(16 + 18 * rim); d[p + 3] = Math.round(rA);
        }
      }
    }
    bctx.putImageData(img, 0, 0);
    return fsBurnCanvas;
  }

  const fsTintCache = new WeakMap();
  function fsTintSilhouette(img, hex, strength = 0.78) {
    if (!img?.naturalWidth || !hex || strength <= 0.01) return img;
    const key = `${hex.toLowerCase()}|${Math.round(strength * 50)}`;
    let cached = fsTintCache.get(img);
    if (cached && cached.key === key) return cached.canvas;
    const off = document.createElement('canvas');
    off.width = img.naturalWidth;
    off.height = img.naturalHeight;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);
    octx.globalCompositeOperation = 'source-atop';
    octx.globalAlpha = clamp(strength);
    octx.fillStyle = hex;
    octx.fillRect(0, 0, off.width, off.height);
    fsTintCache.set(img, { key, canvas: off });
    return off;
  }

  function drawFreakShow(ctx, w, h, c, seconds, time) {
    const stepFps = Number(c.freakStopMotionFps ?? 0);
    const dur = Math.max(0.01, (seconds > 0 && time > 0 ? seconds / time : 12));
    const sTime = stepFps > 0 ? Math.floor(seconds * stepFps) / stepFps : seconds;
    const t = clamp(sTime / dur);
    const depth = Number(c.freakDepth ?? 1.0);
    const burnMul = Number(c.freakBurnIntensity ?? 1.0);
    const lightMul = Number(c.freakLights ?? 1.0);
    const emberMul = Number(c.freakEmbers ?? 1.0);

    const isWS = c.freakPreset === 'Wall Street Crash';
    const isPR = c.freakPreset === 'Political Rally';
    const isCustomStage = isWS || isPR;
    const tentUrl = c.freakTentCeiling || (isWS ? '/assets/wall-street/dome-ceiling.webp' : isPR ? '/assets/political-rally/bunting-ceiling.webp' : '/assets/freak-show/tent-ceiling.webp');
    const stageEmptyUrl = c.freakStageEmpty || (isWS ? '/assets/wall-street/stage-podium.webp' : isPR ? '/assets/political-rally/stage-podium.webp' : '/assets/freak-show/stage-empty.webp');
    const barnumUrl = c.freakBarnumCutout || (isWS ? '/assets/wall-street/financier-hero.webp' : isPR ? '/assets/political-rally/speaker-hero.webp' : '/assets/freak-show/barnum-cutout.webp');
    const crowdFarUrl = c.freakCrowdFar || (isWS ? '/assets/wall-street/crowd-traders.webp' : isPR ? '/assets/political-rally/crowd-rally.webp' : '/assets/freak-show/crowd-far.webp');
    const crowdMidUrl = c.freakCrowdMid || (isWS ? '/assets/wall-street/crowd-traders.webp' : isPR ? '/assets/political-rally/crowd-rally.webp' : '/assets/freak-show/crowd-mid.webp');
    const crowdFrontUrl = c.freakCrowdFront || (isWS ? '/assets/wall-street/crowd-traders.webp' : isPR ? '/assets/political-rally/crowd-rally.webp' : '/assets/freak-show/crowd-front.webp');
    const crowdMacroFgUrl = c.freakCrowdMacroFg || (isCustomStage ? '' : '/assets/freak-show/crowd-macro-fg.webp');
    const crowdFrontColor = c.freakCrowdFrontColor || (isWS ? '#110d0b' : isPR ? '#0e1118' : '#120e0d');
    const crowdMidColor = c.freakCrowdMidColor || (isWS ? '#261812' : isPR ? '#1a2030' : '#2b1610');
    const crowdFarColor = c.freakCrowdFarColor || (isWS ? '#4f2f1b' : isPR ? '#3a2220' : '#522315');
    const crowdTintStr = clamp(Number(c.freakCrowdTintStrength ?? (isWS ? 0.42 : isPR ? 0.08 : 0.50)));
    const curtainArchUrl = c.freakCurtainArch || (isCustomStage ? '' : '/assets/freak-show/curtain-arch.webp');
    const curtainLeftUrl = c.freakCurtainLeft || (isWS ? '/assets/wall-street/vault-left.webp' : isPR ? '/assets/political-rally/curtain-left.webp' : '/assets/freak-show/curtain-left.webp');
    const curtainRightUrl = c.freakCurtainRight || (isWS ? '/assets/wall-street/vault-right.webp' : isPR ? '/assets/political-rally/curtain-right.webp' : '/assets/freak-show/curtain-right.webp');
    const lightsDoubleUrl = c.freakLightsDouble || (isCustomStage ? '' : '/assets/freak-show/lights-double.webp');
    const lightsSingleUrl = c.freakLightsSingle || (isCustomStage ? '' : '/assets/freak-show/lights-single.webp');
    const darkBgUrl = c.freakDarkBackdrop || (isWS ? '/assets/wall-street/dark-ticker.webp' : isPR ? '/assets/political-rally/dark-courthouse.webp' : '/assets/freak-show/sinister-circus.webp');
    const darkManUrl = c.freakDarkShowman || (isWS ? '/assets/wall-street/financier-hero.webp' : isPR ? '/assets/political-rally/dark-speaker.webp' : '/assets/freak-show/showman-dark.webp');
    const impactTitle = (c.freakTitle && c.freakTitle !== 'LIES') ? c.freakTitle : (isWS ? 'CRASH' : isPR ? 'GUILTY' : (c.freakTitle || 'LIES'));

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const impactEdits = c.impactLayers || {};
    const editOf = id => {
      const e = impactEdits[id] || {};
      return {
        hidden: !!e.hidden,
        dx: (e.x || 0) * w,
        dy: (e.y || 0) * h,
        sc: e.scale ?? 1
      };
    };
    const emit = (id, name, kind, cx, cy, lw, lh, z) => {
      if (!capture || lw < 2 || lh < 2) return;
      const e = impactEdits[id] || {};
      capture({ id, name, label: name, kind, x: cx, y: cy, width: lw, height: lh, z, visible: !e.hidden, editScale: e.scale ?? 1 });
    };

    ctx.fillStyle = '#090605';
    ctx.fillRect(0, 0, w, h);

    // 2-phase plum-velvet curtain wipe (OpenCV PCHIP: 8.72->8.85 cover R->L, 8.85->9.30 uncover R->L)
    const wipeIn = clamp(fsPchip(FS_WIPE_IN_KEYS, sTime));
    const clipFrac = fsPchip(FS_WIPE_CLIP_KEYS, sTime);
    const showScene1 = sTime < 8.87;
    const showScene2 = sTime >= 8.85;

    // --- SCENE 1 (0.00s - 8.87s): Separated 11-layer Circus Stage Rig ---
    if (showScene1) {
      const lightsUp = smooth(clamp((sTime - 0.15) / 0.95));
      const roomReveal = smooth(clamp((sTime - 0.35) / 1.00));
      const burnP = smooth(clamp((sTime - 5.95) / 2.65)); // earlier organic burn start matching REF 6.75s
      const closeMood = smooth(clamp((sTime - 4.30) / 2.20));
      const stageBri = fsPchip(FS_STAGE_BRI_KEYS, sTime);
      const barnumBri = fsPchip(FS_BARNUM_BRI_KEYS, sTime);
      const vigAlpha = fsPchip(FS_VIG_KEYS, sTime);
      const barnumPan = fsPchip(FS_BARNUM_PAN_KEYS, sTime);

      // Coupled PCHIP camera transform calibrated for sw = w * 1.18 * zoom (pivot = true eyes 0.493, 0.204)
      const baseZoom = fsPchip(FS_ZOOM_KEYS, sTime);
      const zoom = 1 + (baseZoom - 1) * depth;
      const pivotX = 0.493;
      const pivotY = 0.204;
      const screenY = fsPchip(FS_SY_KEYS, sTime);
      const sx = w * 0.5;
      const sy = h * screenY;

      // Subtle warm dark hall atmosphere bridging upper canopy/dome & floor
      const hallGrad = ctx.createRadialGradient(w * 0.5, h * 0.28, w * 0.04, w * 0.5, h * 0.45, w * 0.72);
      if (isWS) {
        hallGrad.addColorStop(0, `rgba(128, 92, 52, ${(0.52 * roomReveal * (1 - 0.50 * closeMood)).toFixed(3)})`);
        hallGrad.addColorStop(0.45, `rgba(48, 32, 20, ${(0.88 * Math.max(0.32, roomReveal)).toFixed(3)})`);
        hallGrad.addColorStop(1, '#0d0907');
      } else if (isPR) {
        hallGrad.addColorStop(0, `rgba(92, 108, 148, ${(0.54 * roomReveal * (1 - 0.45 * closeMood)).toFixed(3)})`);
        hallGrad.addColorStop(0.48, `rgba(28, 34, 52, ${(0.90 * Math.max(0.35, roomReveal)).toFixed(3)})`);
        hallGrad.addColorStop(1, '#090b12');
      } else {
        hallGrad.addColorStop(0, `rgba(98, 52, 22, ${(0.34 * roomReveal * (1 - 0.45 * closeMood)).toFixed(3)})`);
        hallGrad.addColorStop(0.55, `rgba(26, 13, 10, ${(0.88 * Math.max(0.25, roomReveal)).toFixed(3)})`);
        hallGrad.addColorStop(1, '#090606');
      }
      ctx.fillStyle = hallGrad;
      ctx.fillRect(0, 0, w, h);

      if (isPR) {
        const bwImg = loadImage('/assets/political-rally/back-wall.webp');
        if (bwImg?.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = 0.35 + 0.65 * roomReveal;
          ctx.filter = `brightness(${(stageBri * 0.92).toFixed(2)}) contrast(1.06)`;
          image(ctx, '/assets/political-rally/back-wall.webp', w, h, { scale: 1.02 + 0.14 * clamp((zoom - 0.5) / 2.5) * depth });
          ctx.restore();
        }
      }

      // Plane 0: Striped Big-Top Tent Ceiling (exact PhD linear Y fit, zero overshoot gap!)
      const tentImg = loadImage(tentUrl);
      if (tentImg?.naturalWidth) {
        const te = editOf('tent-ceiling');
        const tZoom = Math.max(0.85, fsMix(1.02, zoom, 0.72));
        const tw = w * 1.18 * tZoom * te.sc;
        const th = tw * (tentImg.naturalHeight / tentImg.naturalWidth);
        const tx = sx - tw * 0.5 + te.dx;
        const ty = h * Math.min(0.0, 0.130 - 0.158 * zoom) + te.dy;
        if (!te.hidden) {
          ctx.save();
          ctx.globalAlpha = 0.08 + 0.92 * roomReveal;
          ctx.filter = `brightness(${(stageBri * 0.96).toFixed(2)}) saturate(${(0.76 - 0.14 * closeMood).toFixed(2)})`;
          ctx.drawImage(tentImg, tx, ty, tw, th);
          ctx.restore();
        }
        emit('tent-ceiling', isWS ? 'Marble Dome & Ticker' : isPR ? 'Rally Bunting & Chandeliers' : 'Big-Top Tent Ceiling', 'media', tx + tw * 0.5, ty + th * 0.30, tw, th * 0.56, 1);
      }

      // Warm central golden stage spotlight bloom behind Barnum
      if (lightMul > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sg = ctx.createRadialGradient(w * 0.5, h * 0.22, w * 0.02, w * 0.5, h * 0.36, w * 0.52);
        const spAlpha = 0.24 * roomReveal * lightMul * (1 - 0.65 * closeMood);
        sg.addColorStop(0, `rgba(255, 206, 138, ${spAlpha.toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(210, 118, 48, ${(spAlpha * 0.38).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Plane 1: SEPARATED Full-Width Empty Wooden Stage with seamless floor-wing extension!
      const stageImg = loadImage(stageEmptyUrl);
      let stageDrawBox = { dx: 0, dy: 0, sw: w, sh: h };
      if (stageImg?.naturalWidth) {
        const se = editOf('stage-empty');
        const sw = w * 1.18 * zoom * se.sc;
        const sh = sw * (stageImg.naturalHeight / stageImg.naturalWidth);
        const dx = sx - sw * pivotX + se.dx;
        const dy = sy - sh * pivotY + se.dy;
        stageDrawBox = { dx, dy, sw, sh };
        if (!se.hidden) {
          ctx.save();
          ctx.globalAlpha = Math.max(0.06, roomReveal) * (1 - smooth(clamp((burnP - 0.65) / 0.35)) * 0.72);
          ctx.filter = `brightness(${stageBri.toFixed(2)}) saturate(0.76) contrast(${(1.04 + 0.14 * burnP).toFixed(2)})`;
          const iw = stageImg.naturalWidth, ih = stageImg.naturalHeight;
          const fySrc = ih * 0.61, fhSrc = ih - fySrc;
          const fyDst = dy + sh * 0.61, fhDst = sh * 0.39;
          if (dx > 0) ctx.drawImage(stageImg, 0, fySrc, 20, fhSrc, 0, fyDst, dx + 2, fhDst);
          if (dx + sw < w) ctx.drawImage(stageImg, iw - 20, fySrc, 20, fhSrc, dx + sw - 2, fyDst, w - (dx + sw) + 2, fhDst);
          if (dy + sh < h) ctx.drawImage(stageImg, 0, ih - 14, iw, 14, Math.min(0, dx), dy + sh - 2, Math.max(w, sw), h - (dy + sh) + 2);
          ctx.drawImage(stageImg, dx, dy, sw, sh);
          ctx.restore();
        }
        emit('stage-empty', isWS ? 'Trading Floor & Podium' : isPR ? 'Rally Stage & Podium' : 'Wooden Stage & Arch', 'media', dx + sw * 0.5, dy + sh * 0.62, sw * 0.92, sh * 0.68, 2);
      }

      // TRUE INTER-LAYER SOFT VOLUMETRIC BURN & RIGHT-BIASED FIRE PASS (between stage-empty & Barnum!)
      if (burnP > 0.01) {
        const burnMask = getFsBurnMask(burnP, sTime, burnMul);
        ctx.save();
        ctx.filter = `blur(${(10 * h / 720).toFixed(1)}px)`;
        ctx.globalAlpha = 0.82;
        ctx.drawImage(burnMask, 0, 0, w, h);
        ctx.restore();

        // Warm smoky crimson-amber wash matching REF 6.75s & 8.25s ember colorimetry!
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const wg = ctx.createRadialGradient(w * 0.62, h * 0.68, w * 0.06, w * 0.54, h * 0.58, w * 0.62);
        const wA = Math.min(0.46, burnP * 0.54 * burnMul);
        wg.addColorStop(0, `rgba(218, 72, 20, ${wA.toFixed(3)})`);
        wg.addColorStop(0.52, `rgba(156, 40, 14, ${(wA * 0.54).toFixed(3)})`);
        wg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // Soft diffused screen fire pass (no hard spark lines or blown-out white!)
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const fireOp = Math.min(0.56, burnP * 0.74 * burnMul);
        ctx.globalAlpha = fireOp;
        ctx.filter = `brightness(0.78) saturate(0.92) hue-rotate(-6deg) blur(${(4 * h / 720).toFixed(1)}px)`;
        const fTex = loadImage('/assets/fire-inferno.jpg?v=3');
        if (fTex?.naturalWidth) {
          const fw = w * 1.04, fh = h * 1.12;
          ctx.drawImage(fTex, w * 0.14 + Math.sin(sTime * 2.1) * w * 0.02, h - fh * (0.64 + 0.30 * burnP), fw, fh);
        }
        const fA = loadImage('/assets/fire-flames-a.jpg?v=3');
        if (fA?.naturalWidth && burnP > 0.20) {
          ctx.globalAlpha = fireOp * 0.52 * clamp((burnP - 0.20) / 0.55);
          ctx.drawImage(fA, w * 0.26, h * 0.18, w * 0.84, h * 0.94);
        }
        ctx.restore();
      }

      // Plane 2: SEPARATED Razor-Sharp Hero Cutout (exact eye-pivot anchoring + REF exit pan!)
      const barnumImg = loadImage(barnumUrl);
      if (barnumImg?.naturalWidth) {
        const be = editOf('barnum-cutout');
        const bParallax = 1 + 0.06 * smooth(clamp((sTime - 4.0) / 1.0)) * depth;
        const prClose = isPR ? smooth(clamp((sTime - 4.2) / 1.8)) : 0;
        const bBaseH = stageDrawBox.sh * (isWS ? 0.62 : isPR ? fsMix(0.56, 0.60, prClose) : 0.535) * bParallax * be.sc;
        const bBaseW = bBaseH * (barnumImg.naturalWidth / barnumImg.naturalHeight);
        const eyeX = stageDrawBox.dx + stageDrawBox.sw * (isCustomStage ? 0.500 : 0.496);
        const eyeY = stageDrawBox.dy + stageDrawBox.sh * (isWS ? 0.215 : isPR ? fsMix(0.388, 0.222, prClose) : 0.204);
        const bx = eyeX - bBaseW * (isWS ? 0.500 : isPR ? 0.489 : 0.503) + barnumPan * w + be.dx;
        const by = eyeY - bBaseH * (isWS ? 0.124 : isPR ? 0.226 : 0.110) + be.dy;
        if (!be.hidden) {
          const heroAlpha = Math.max(0.06, roomReveal) * (1 - smooth(clamp((sTime - 8.28) / 0.26)));
          const hdSwap = (isPR && !c.freakBarnumCutout) ? smooth(clamp((sTime - 4.00) / 0.65)) : 0;
          const hdImg = hdSwap > 0.005 ? loadImage('/assets/political-rally/speaker-hero-hd.webp') : null;
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.filter = `contrast(${(1.06 + 0.08 * burnP).toFixed(2)}) brightness(${barnumBri.toFixed(2)}) saturate(${isCustomStage ? '0.92' : '0.78'})`;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
          ctx.shadowBlur = (burnP > 0.1 ? 6 : 14) * h / 540;
          ctx.shadowOffsetY = 4 * h / 540;
          if (!hdImg?.naturalWidth || hdSwap < 0.995) {
            ctx.globalAlpha = heroAlpha * (hdImg?.naturalWidth ? (1 - hdSwap) : 1);
            ctx.drawImage(barnumImg, bx, by, bBaseW, bBaseH);
          }
          if (hdImg?.naturalWidth && hdSwap > 0.005) {
            const hdH = bBaseH * 0.4070;
            const hdW = hdH * (hdImg.naturalWidth / hdImg.naturalHeight);
            const hdX = (bx + bBaseW * 0.5020) - hdW * 0.5098;
            const hdY = (by + bBaseH * 0.2934) - hdH * 0.3542;
            ctx.globalAlpha = heroAlpha * hdSwap;
            ctx.filter = `contrast(${(1.08 + 0.08 * burnP).toFixed(2)}) brightness(${barnumBri.toFixed(2)}) saturate(0.92)`;
            ctx.drawImage(hdImg, hdX, hdY, hdW, hdH);
          }
          ctx.restore();
        }
        // Wall Street & Political Rally: composite podium (+ teleprompters) IN FRONT of hero's lower legs!
        if (isCustomStage && stageImg?.naturalWidth && !editOf('stage-empty').hidden) {
          const iw = stageImg.naturalWidth, ih = stageImg.naturalHeight;
          const px0 = isPR ? 0.355 : 0.425, pw0 = isPR ? 0.280 : 0.150;
          const py0 = isPR ? 0.455 : 0.490, ph0 = isPR ? 0.415 : 0.330;
          ctx.save();
          ctx.globalAlpha = Math.max(0.06, roomReveal) * (1 - smooth(clamp((burnP - 0.65) / 0.35)) * 0.72);
          ctx.filter = `brightness(${stageBri.toFixed(2)}) saturate(${isPR ? '0.92' : '0.84'}) contrast(${(1.04 + 0.14 * burnP).toFixed(2)})`;
          ctx.drawImage(stageImg, iw * px0, ih * py0, iw * pw0, ih * ph0,
            stageDrawBox.dx + stageDrawBox.sw * px0, stageDrawBox.dy + stageDrawBox.sh * py0,
            stageDrawBox.sw * pw0, stageDrawBox.sh * ph0);
          ctx.restore();
        }
        emit('barnum-cutout', isWS ? 'Financier (Hero)' : isPR ? 'Speaker (Hero)' : 'Ringmaster (Barnum)', 'media', bx + bBaseW * 0.503, by + bBaseH * 0.37, bBaseW * 0.44, bBaseH * 0.66, 3);
      }

      // Single controlled bottom-up foreground fire sweep strictly after 8.15s
      if (sTime > 8.15) {
        const fgP = smooth(clamp((sTime - 8.15) / 0.52));
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.42 * fgP * burnMul;
        ctx.filter = 'sepia(22%) brightness(0.78)';
        const fB = loadImage('/assets/fire-flames-b.jpg?v=3');
        if (fB?.naturalWidth) {
          ctx.drawImage(fB, -w * 0.05, h * (0.48 - 0.38 * fgP), w * 1.10, h * 0.96);
        }
        ctx.restore();
      }

      // Plane 3: Red Velvet Top Valance & Side Curtain Arch Frame (skipped on Wall Street unless overridden)
      const archZoom = clamp((sTime - 0.45) / 2.95);
      if (archZoom < 1 && curtainArchUrl) {
        const archImg = loadImage(curtainArchUrl);
        if (archImg?.naturalWidth) {
          const ae = editOf('curtain-arch');
          const aScale = (1.02 + 0.75 * smooth(archZoom) * depth) * ae.sc;
          const aw = w * aScale;
          const ah = aw * (archImg.naturalHeight / archImg.naturalWidth);
          const ax = (w - aw) * 0.5 + ae.dx;
          const ay = -h * 0.04 - h * 0.22 * smooth(archZoom) + ae.dy;
          if (!ae.hidden) {
            ctx.save();
            ctx.globalAlpha = (0.18 + 0.82 * roomReveal) * (1 - smooth(clamp((archZoom - 0.72) / 0.28)));
            ctx.filter = 'saturate(0.74) brightness(0.68)';
            ctx.drawImage(archImg, ax, ay, aw, ah);
            ctx.restore();
          }
          emit('curtain-arch', 'Curtain Arch Frame', 'media', ax + aw * 0.5, ay + ah * 0.14, aw * 0.85, ah * 0.28, 4);
        }
      }

      // Plane 4a & 4b: Parting Left & Right Vertical Velvet Curtains (BEHIND ALL 3 CROWD ROWS!)
      const partP = fsPchip(FS_CURTAIN_KEYS, sTime);
      if (partP < 1.25) {
        const clImg = loadImage(curtainLeftUrl);
        const crImg = loadImage(curtainRightUrl);
        const cBri = 0.22 + 0.40 * smooth(clamp((sTime - 0.30) / 1.15)); // capped at 0.62 to kill +23R overshoot!
        const cAlpha = (0.45 + 0.55 * Math.max(0.20, lightsUp)) * (1 - smooth(clamp((partP - 0.92) / 0.30)));
        const panelW = w * (0.56 + 0.14 * clamp(partP) * depth);
        const panelH = h * (1.04 + 0.16 * clamp(partP) * depth);
        const gapX = w * 0.52 * partP;
        const py = (h - panelH) * 0.5;
        if (clImg?.naturalWidth) {
          const le = editOf('curtain-left');
          const lw = panelW * le.sc;
          const lh = panelH * le.sc;
          const lx = w * 0.5 - gapX - lw + le.dx;
          if (!le.hidden) {
            ctx.save();
            ctx.globalAlpha = cAlpha;
            ctx.filter = `brightness(${cBri.toFixed(2)}) saturate(${isCustomStage ? '0.90' : '0.74'})`;
            if (isWS && !c.freakCurtainLeft) {
              ctx.drawImage(clImg, 0, clImg.naturalHeight * 0.032, clImg.naturalWidth, clImg.naturalHeight * 0.936, lx, py + le.dy, lw, lh);
            } else if (isPR && !c.freakCurtainLeft) {
              ctx.drawImage(clImg, 0, 0, clImg.naturalWidth, clImg.naturalHeight, lx, py + le.dy, lw, lh);
            } else {
              ctx.drawImage(clImg, clImg.naturalWidth * 0.155, 0, clImg.naturalWidth * 0.211, clImg.naturalHeight, lx, py + le.dy, lw, lh);
            }
            ctx.restore();
          }
          emit('curtain-left', isWS ? 'Left Vault Door' : isPR ? 'Left Navy Curtain' : 'Left Velvet Curtain', 'media', lx + lw * 0.5, py + lh * 0.5 + le.dy, lw * 0.55, lh * 0.88, 5);
        }
        if (crImg?.naturalWidth) {
          const re = editOf('curtain-right');
          const rw = panelW * re.sc;
          const rh = panelH * re.sc;
          const rx = w * 0.5 + gapX + re.dx;
          if (!re.hidden) {
            ctx.save();
            ctx.globalAlpha = cAlpha;
            ctx.filter = `brightness(${cBri.toFixed(2)}) saturate(${isCustomStage ? '0.90' : '0.74'})`;
            if (isWS && !c.freakCurtainRight) {
              ctx.drawImage(crImg, 0, crImg.naturalHeight * 0.032, crImg.naturalWidth, crImg.naturalHeight * 0.936, rx, py + re.dy, rw, rh);
            } else if (isPR && !c.freakCurtainRight) {
              ctx.drawImage(crImg, 0, 0, crImg.naturalWidth, crImg.naturalHeight, rx, py + re.dy, rw, rh);
            } else {
              ctx.drawImage(crImg, crImg.naturalWidth * 0.631, 0, crImg.naturalWidth * 0.200, crImg.naturalHeight, rx, py + re.dy, rw, rh);
            }
            ctx.restore();
          }
          emit('curtain-right', isWS ? 'Right Vault Door' : isPR ? 'Right Navy Curtain' : 'Right Velvet Curtain', 'media', rx + rw * 0.5, py + rh * 0.5 + re.dy, rw * 0.55, rh * 0.88, 6);
        }
      }

      // Soft warm golden stage-floor haze behind the crowd rows matching REF 0.75s..1.75s atmospheric lift
      if (sTime < 4.55) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const hz = ctx.createRadialGradient(w * 0.5, h * 0.62, w * 0.05, w * 0.5, h * 0.64, w * 0.52);
        const hA = 0.20 * roomReveal * (1 - smooth(clamp((sTime - 3.6) / 0.9)));
        hz.addColorStop(0, `rgba(182, 92, 42, ${hA.toFixed(3)})`);
        hz.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hz;
        ctx.fillRect(0, h * 0.38, w, h * 0.62);
        ctx.restore();
      }

      // --- ALL 3 CROWD SILHOUETTE ROWS NOW SIT PROPERLY IN FRONT OF THE PARTING CURTAINS! ---
      // Plane 5a: FAR Backlit Crowd Silhouette (dedicated crowd-far.webp with deep center dip!)
      const crowdFlyFar = smooth(clamp((sTime - 4.05) / 0.67));
      if (crowdFlyFar < 1) {
        const cfImg = loadImage(crowdFarUrl);
        if (cfImg?.naturalWidth) {
          const cfe = editOf('crowd-far');
          const s = (1.06 + 0.16 * clamp((sTime - 0.6) / 3.4) * depth) * cfe.sc;
          const cw = w * s;
          const ch = cw * (cfImg.naturalHeight / cfImg.naturalWidth);
          const bob = Math.sin(sTime * 7.8 + 0.6) * h * 0.004;
          const cx = (w - cw) * 0.5 + cfe.dx;
          const cy = h - ch * (isPR ? fsMix(0.80, 0.62, clamp((sTime - 0.75) / 2.75)) : fsMix(0.92, 0.72, clamp((sTime - 0.75) / 2.75))) + h * 0.44 * crowdFlyFar * crowdFlyFar + bob + cfe.dy;
          if (!cfe.hidden) {
            ctx.save();
            ctx.globalAlpha = 0.84 * (1 - smooth(clamp((crowdFlyFar - 0.70) / 0.30)));
            ctx.filter = `blur(${(0.7 * (h / 720)).toFixed(1)}px)`;
            const tinted = fsTintSilhouette(cfImg, crowdFarColor, clamp(crowdTintStr * (0.45 + 0.55 * roomReveal)));
            ctx.drawImage(tinted, cx, cy, cw, ch);
            ctx.restore();
          }
          emit('crowd-far', isWS ? 'Far Traders' : isPR ? 'Far Rally Crowd' : 'Far Crowd Silhouettes', 'media', cx + cw * 0.5, cy + ch * 0.55, cw * 0.90, ch * 0.82, 7);
        }
      }

      // Plane 5b: MIDGROUND Crowd Silhouette (dark warm umber #2b1610)
      const crowdFlyMid = smooth(clamp((sTime - 3.88) / 0.67));
      if (crowdFlyMid < 1) {
        const cmImg = loadImage(crowdMidUrl);
        if (cmImg?.naturalWidth) {
          const ce = editOf('crowd-mid');
          const cmScale = (1.08 + 0.24 * clamp((sTime - 0.5) / 3.4) * depth) * ce.sc;
          const cw = w * cmScale;
          const ch = cw * (cmImg.naturalHeight / cmImg.naturalWidth);
          const bob = Math.sin(sTime * 7.0) * h * 0.005;
          const cx = (w - cw) * 0.5 + ce.dx;
          const cy = h - ch * (isPR ? fsMix(0.70, 0.58, clamp((sTime - 0.75) / 2.75)) : fsMix(0.80, 0.68, clamp((sTime - 0.75) / 2.75))) + h * 0.48 * crowdFlyMid * crowdFlyMid + bob + ce.dy;
          if (!ce.hidden) {
            ctx.save();
            ctx.globalAlpha = 0.92 * (1 - smooth(clamp((crowdFlyMid - 0.70) / 0.30)));
            const tinted = fsTintSilhouette(cmImg, crowdMidColor, crowdTintStr);
            ctx.drawImage(tinted, cx, cy, cw, ch);
            ctx.restore();
          }
          emit('crowd-mid', isWS ? 'Midground Traders' : isPR ? 'Rally Supporters' : 'Midground Crowd', 'media', cx + cw * 0.5, cy + ch * 0.72, cw * 0.90, ch * 0.48, 8);
        }
      }

      // Plane 5c: FOREGROUND Crowd Silhouette (deep charcoal #120e0d, fastest fly-past parallax!)
      const crowdFlyFront = smooth(clamp((sTime - 3.65) / 0.73));
      if (crowdFlyFront < 1) {
        const cfImg = loadImage(crowdFrontUrl);
        if (cfImg?.naturalWidth) {
          const fe = editOf('crowd-front');
          const cfScale = (1.02 + 0.34 * clamp((sTime - 0.3) / 3.5) * depth) * fe.sc;
          const fw = w * cfScale;
          const fh = fw * (cfImg.naturalHeight / cfImg.naturalWidth);
          const bob = Math.sin(sTime * 6.4 + 1.1) * h * 0.006;
          const fx = (w - fw) * 0.5 + fe.dx;
          const fy = h - fh * (isPR ? fsMix(0.56, 0.48, clamp((sTime - 0.75) / 2.75)) : fsMix(0.60, 0.54, clamp((sTime - 0.75) / 2.75))) + bob + h * 0.56 * crowdFlyFront * crowdFlyFront + fe.dy;
          if (!fe.hidden) {
            ctx.save();
            ctx.globalAlpha = 0.96 * (1 - smooth(clamp((crowdFlyFront - 0.72) / 0.28)));
            ctx.filter = `blur(${(1.1 * (h / 720)).toFixed(1)}px)`;
            const tinted = fsTintSilhouette(cfImg, crowdFrontColor, Math.min(0.9, crowdTintStr + 0.22));
            ctx.drawImage(tinted, fx, fy, fw, fh);
            ctx.restore();
          }
          emit('crowd-front', isWS ? 'Foreground Traders' : isPR ? 'Press Cameras & Crowd' : 'Foreground Crowd', 'media', fx + fw * 0.5, fy + fh * 0.66, fw * 0.88, fh * 0.48, 9);
        }
      }

      // Plane 5d: HERO MACRO FOREGROUND Lens Fly-Past (0.00s - 1.16s, peak 0.55-0.78s)
      if (sTime < 1.16 && crowdMacroFgUrl) {
        const mfImg = loadImage(crowdMacroFgUrl);
        if (mfImg?.naturalWidth) {
          const me = editOf('crowd-macro-fg');
          const mfFly = smooth(clamp((sTime - 0.36) / 0.80));
          const mScale = (1.02 + 0.22 * mfFly * depth) * me.sc;
          const mw = w * mScale;
          const mh = mw * (mfImg.naturalHeight / mfImg.naturalWidth);
          const mx = (w - mw) * 0.16 + me.dx;
          const my = h - mh * (1.02 - 0.18 * mfFly) + Math.sin(sTime * 5.2) * h * 0.004 + me.dy;
          const mAlpha = 0.92 * (1 - smooth(clamp((sTime - 0.78) / 0.36)));
          if (!me.hidden && mAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = mAlpha;
            ctx.filter = `blur(${(2.4 * (h / 720)).toFixed(1)}px)`;
            const tinted = fsTintSilhouette(mfImg, crowdFrontColor, Math.min(0.92, crowdTintStr + 0.25));
            ctx.drawImage(tinted, mx, my, mw, mh);
            ctx.restore();
          }
          emit('crowd-macro-fg', 'Macro Foreground Hand', 'media', mx + mw * 0.36, my + mh * 0.58, mw * 0.62, mh * 0.72, 10);
        }
      }

      // Always-on dynamic chiaroscuro vignette framing the stage + bottom apron silhouette shadow
      {
        ctx.save();
        const vg = ctx.createRadialGradient(w * 0.5, h * 0.38, w * 0.12, w * 0.5, h * 0.48, w * 0.58);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, `rgba(8,5,5,${vigAlpha.toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
        const bg = ctx.createLinearGradient(0, h * 0.68, 0, h);
        bg.addColorStop(0, 'rgba(8,5,5,0)');
        bg.addColorStop(1, `rgba(8,5,5,${(0.44 * (1 - closeMood)).toFixed(3)})`);
        ctx.fillStyle = bg;
        ctx.fillRect(0, h * 0.68, w, h * 0.32);
        ctx.restore();
      }

      // Plane 6a & 6b: Glowing V-Draped String Lights (skipped on Wall Street unless overridden)
      if (lightMul > 0 && (lightsSingleUrl || lightsDoubleUrl)) {
        const lSingleImg = lightsSingleUrl ? loadImage(lightsSingleUrl) : null;
        const lSingleLift = smooth(clamp((sTime - 2.65) / 1.65));
        const lDoubleImg = lightsDoubleUrl ? loadImage(lightsDoubleUrl) : null;
        const lDoubleLift = smooth(clamp((sTime - 0.65) / 1.85));
        if (lDoubleLift < 1 || lSingleLift < 1) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const hz = ctx.createLinearGradient(0, 0, 0, h * 0.28);
          hz.addColorStop(0, `rgba(255, 206, 148, ${(0.16 * lightMul * (1 - lSingleLift * 0.6)).toFixed(3)})`);
          hz.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = hz;
          ctx.fillRect(0, 0, w, h * 0.28);
          ctx.restore();
        }
        if (lSingleImg?.naturalWidth && lSingleLift < 1) {
          const lse = editOf('lights-single');
          const sw = w * (1.02 + 0.22 * lSingleLift * depth) * lse.sc;
          const sh = sw * (lSingleImg.naturalHeight / lSingleImg.naturalWidth);
          const lx = (w - sw) * 0.5 + lse.dx;
          const ly = -h * 0.055 - h * 0.22 * lSingleLift + lse.dy;
          if (!lse.hidden) {
            ctx.save();
            ctx.globalAlpha = clamp((0.45 + 0.55 * roomReveal) * (1 - lSingleLift) * lightMul);
            ctx.filter = 'saturate(0.72) brightness(1.06)';
            ctx.drawImage(lSingleImg, lx, ly, sw, sh);
            ctx.restore();
          }
          emit('lights-single', 'Single String Lights', 'shape', lx + sw * 0.5, ly + sh * 0.11, sw * 0.9, sh * 0.22, 11);
        }
        if (lDoubleImg?.naturalWidth && lDoubleLift < 1) {
          const lde = editOf('lights-double');
          const dw = w * (1.02 + 0.28 * lDoubleLift * depth) * lde.sc;
          const dh = dw * (lDoubleImg.naturalHeight / lDoubleImg.naturalWidth);
          const lx = (w - dw) * 0.5 + lde.dx;
          const ly = -h * 0.01 - h * 0.28 * lDoubleLift + lde.dy;
          if (!lde.hidden) {
            ctx.save();
            ctx.globalAlpha = clamp((0.92 + 0.08 * lightsUp) * (1 - lDoubleLift) * lightMul);
            ctx.filter = 'saturate(0.72) brightness(1.06)';
            ctx.drawImage(lDoubleImg, lx, ly, dw, dh);
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = 0.26 * (1 - lDoubleLift) * lightMul;
            ctx.filter = `blur(${(10 * h / 720).toFixed(1)}px) saturate(0.72)`;
            ctx.drawImage(lDoubleImg, lx, ly, dw, dh);
            ctx.restore();
          }
          emit('lights-double', 'Double String Lights', 'shape', lx + dw * 0.5, ly + dh * 0.14, dw * 0.9, dh * 0.26, 12);
        }
      }

      // Dusty warm-charcoal filmic black-floor lift (matches REF's subtle shadow floor & tames saturation!)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(22, 18, 22, 0.14)';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // --- SCENE 2 (8.85s - 12.0s): Sinister Circus + Dark Showman + "LIES" ---
    if (showScene2) {
      const s2P = smooth(clamp((sTime - 8.85) / 3.15));
      const clipX = w * clipFrac;
      const s2PanX = fsPchip(FS_S2_PAN_KEYS, sTime) * w;
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, 0, w - clipX, h);
      ctx.clip();

      ctx.save();
      ctx.translate(s2PanX * 0.5, 0);
      ctx.filter = `sepia(24%) contrast(102%) brightness(86%) saturate(72%) blur(${(1.6 * (h / 720)).toFixed(1)}px)`;
      image(ctx, darkBgUrl, w, h, { scale: 1.08 + 0.14 * s2P * depth });
      ctx.restore();

      const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.18, w * 0.5, h * 0.5, w * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(8,6,8,0.48)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      const dAsset = loadImage(darkManUrl);
      const de = editOf('dark-showman');
      const wsFallbackHero = isWS && !c.freakDarkShowman;
      const prPortrait = isPR && !c.freakDarkShowman;
      const dH = h * (wsFallbackHero ? 1.85 + 0.22 * s2P * depth : prPortrait ? 0.96 + 0.10 * s2P * depth : 1.14 + 0.14 * s2P * depth) * de.sc;
      const dW = dH * (dAsset?.naturalWidth / dAsset?.naturalHeight || 0.55);
      const dCx = w * 0.5 + s2PanX + de.dx;
      const dCy = (prPortrait ? h - dH + h * 0.02 : h * (wsFallbackHero ? 0.04 : 0.08)) + de.dy;
      if (!de.hidden && dAsset?.naturalWidth) {
        ctx.save();
        ctx.filter = wsFallbackHero
          ? 'contrast(118%) brightness(58%) saturate(52%) sepia(18%)'
          : prPortrait
            ? 'contrast(116%) brightness(82%) saturate(78%)'
            : 'sepia(34%) contrast(104%) brightness(62%) saturate(66%)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
        ctx.shadowBlur = 24 * h / 540;
        ctx.shadowOffsetY = 6 * h / 540;
        ctx.drawImage(dAsset, dCx - dW / 2, dCy, dW, dH);
        ctx.restore();
      }
      if (clipFrac < 0.75) emit('dark-showman', isWS ? 'Dark Financier' : isPR ? 'Dark Speaker' : 'Dark Showman', 'media', dCx, dCy + dH * (wsFallbackHero ? 0.25 : prPortrait ? 0.45 : 0.35), dW * (wsFallbackHero ? 0.38 : prPortrait ? 0.52 : 0.65), dH * (wsFallbackHero ? 0.42 : prPortrait ? 0.80 : 0.65), 13);

      const liesP = smooth(clamp((sTime - 11.1) / 0.55));
      if (liesP > 0 && impactTitle) {
        const te = editOf('impact-word');
        const txtScale = (0.88 + 0.12 * liesP) * te.sc;
        const tx = w * 0.19 + te.dx;
        const ty = h * 0.79 + te.dy;
        if (!te.hidden) {
          ctx.save();
          ctx.globalAlpha = liesP;
          ctx.translate(tx, ty);
          ctx.scale(txtScale, txtScale);
          ctx.font = `900 ${Math.round(h * 0.125)}px Georgia, "Times New Roman", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.94)';
          ctx.shadowBlur = 18 * h / 540;
          ctx.fillStyle = c.freakTextColor || '#f5f0e6';
          ctx.fillText(impactTitle, 0, 0);
          ctx.restore();
        }
        emit('impact-word', 'Impact Word', 'text', tx, ty, w * 0.24 * te.sc, h * 0.14 * te.sc, 14);
      }
      ctx.restore();
    }

    // 2-phase plum-velvet wipe curtain with feathered trailing right edge (8.72s..9.30s)
    if (wipeIn > 0.01 && clipFrac > 0.005) {
      const cImg = loadImage(curtainLeftUrl);
      const coverLeft = sTime < 8.85 ? w * (1 - wipeIn) : 0;
      const coverRight = sTime < 8.85 ? w : w * clipFrac;
      const coverWidth = Math.max(0, coverRight - coverLeft);
      const feath = Math.min(w * 0.025, coverWidth * 0.45);
      if (coverWidth > 1) {
        ctx.save();
        const cg = ctx.createLinearGradient(coverRight - feath, 0, coverRight, 0);
        cg.addColorStop(0, 'rgba(30, 18, 22, 0.94)');
        cg.addColorStop(1, 'rgba(30, 18, 22, 0)');
        ctx.fillStyle = 'rgba(30, 18, 22, 0.94)';
        ctx.fillRect(coverLeft, 0, Math.max(0, coverWidth - feath), h);
        ctx.fillStyle = cg;
        ctx.fillRect(coverRight - feath, 0, feath, h);
        if (cImg?.naturalWidth) {
          ctx.globalAlpha = 0.72;
          ctx.filter = 'brightness(52%) saturate(58%) hue-rotate(-14deg) contrast(105%)';
          if (isWS && !c.freakCurtainLeft) {
            ctx.drawImage(cImg, 0, cImg.naturalHeight * 0.032, cImg.naturalWidth, cImg.naturalHeight * 0.936, coverLeft, 0, Math.max(0, coverWidth - feath * 0.3), h);
          } else if (isPR && !c.freakCurtainLeft) {
            ctx.drawImage(cImg, 0, 0, cImg.naturalWidth, cImg.naturalHeight, coverLeft, 0, Math.max(0, coverWidth - feath * 0.3), h);
          } else {
            ctx.drawImage(cImg, cImg.naturalWidth * 0.155, 0, cImg.naturalWidth * 0.211, cImg.naturalHeight, coverLeft, 0, Math.max(0, coverWidth - feath * 0.3), h);
          }
        }
        ctx.restore();
      }
    }

    // Floating Golden Embers across both scenes
    if (emberMul > 0) {
      ctx.save();
      for (let e = 0; e < 22; e++) {
        const ex = w * (((e * 0.173 + sTime * (0.02 + (e % 3) * 0.01)) % 1 + 1) % 1);
        const ey = h * (((1 - (e * 0.231 + sTime * (0.05 + (e % 4) * 0.02))) % 1 + 1) % 1);
        const er = (1.5 + (e % 3) * 1.2) * h / 540;
        ctx.fillStyle = `rgba(255, 195, 90, ${(0.35 + 0.45 * Math.sin(sTime * 5 + e)) * Math.min(1, emberMul)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawAlpineScale(ctx, w, h, c, time) {
    const root = '/assets/alpine-scale/';
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#192737');
    gradient.addColorStop(.58, '#b8a795');
    gradient.addColorStop(1, '#344044');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Objects keep fixed world coordinates. The camera moves through the scene.
    const items = [
      {id:'mountain',name:'Mountain and valley',url:c.mountainAsset || root+'landscape.png',x:.92,y:1.02,width:2.65,height:2.65,z:0,depth:.05},
      {id:'meadow',name:'Foreground grass',url:c.meadowAsset || root+'meadow.png',x:.96,y:.89,width:2.30,height:2.30,z:30,depth:.35},
      {id:'house',name:'House',url:c.houseAsset || root+'chalet.png',x:1.03,y:.77,width:.28,height:.28,z:20,depth:.45},
      {id:'tree-left',name:'Left tree',url:c.treeAsset || root+'fir.png',x:.55,y:.92,width:.24,height:.48,z:40,depth:.86},
      {id:'tree-right',name:'Right tree',url:c.treeAsset || root+'fir.png',x:1.46,y:.94,width:.24,height:.48,z:42,depth:.94},
      {id:'person',name:'First person',url:c.personAsset || root+'person.png',x:.88,y:1.02,width:.10,height:.23,z:60,depth:.68},
      {id:'person-left',name:'Person left',url:c.personTwoAsset || root+'person-woman.png',x:1.05,y:1.04,width:.08,height:.20,z:62,depth:.70},
      {id:'person-right',name:'Person right',url:c.personThreeAsset || root+'person-older.png',x:1.22,y:1.02,width:.09,height:.21,z:64,depth:.72},
      {id:'person-front',name:'Foreground person',url:c.personTwoAsset || root+'person-woman.png',x:1.36,y:1.06,width:.08,height:.20,z:66,depth:.74}
    ];
    const progress = smooth(time * (c.alpineSpeed ?? 1));
    // Every preset moves a single camera through the same editable scene.
    const motion = c.alpineMotion || 'Horizontal journey';
    const startY = c.alpineCameraStart ?? .40;
    const endY = c.alpineCameraEnd ?? .78;
    const travel = c.alpineDrift ?? .82;
    const slope = endY-startY;
    const verticalWave = -.085*Math.sin(progress*Math.PI*2) + .035*Math.sin(progress*Math.PI*4);
    let cameraX = .40 + travel*progress;
    let cameraY = startY + slope*progress + verticalWave;
    if (motion === 'Top to bottom') {
      cameraX = .80;
      cameraY = startY + slope*progress;
    } else if (motion === 'Bottom to top') {
      cameraX = .80;
      cameraY = endY - slope*progress;
    } else if (motion === 'Right to left') {
      cameraX = .40 + travel*(1-progress);
      cameraY = endY - slope*progress - verticalWave;
    } else if (motion === 'Slow push in') {
      cameraX = .80;
      cameraY = (startY+endY)/2;
    }
    const zoom = (c.alpineZoomStart ?? 1.05) + ((c.alpineZoomEnd ?? 1.25)-(c.alpineZoomStart ?? 1.05))*progress;
    items.sort((a,b) => (c.impactLayers?.[a.id]?.z ?? a.z) - (c.impactLayers?.[b.id]?.z ?? b.z));
    for (const item of items) {
      const edit = c.impactLayers?.[item.id] || {};
      const asset = loadImage(item.url);
      if (!asset?.naturalWidth || !asset.naturalHeight) continue;
      const gain = edit.parallaxGain ?? 1;
      const depth = c.alpineDepth ?? 1;
      const perspective = 1 + progress*item.depth*.52*gain*depth;
      const worldScale = zoom*perspective;
      const personIndex = ['person','person-left','person-right','person-front'].indexOf(item.id);
      const entrance = (c.alpinePeopleStart ?? .48) + Math.max(0,personIndex)*.055;
      // Enter from the edge at full near-camera size, then settle into the scene.
      const recede = personIndex < 0 ? 1 : smooth((time-entrance)/.24);
      const nearScale = personIndex < 0 ? 1 : 1 + (1-recede)*((c.alpinePeopleScale ?? 4)-1);
      const targetWidth = w*item.width*(edit.scale || 1)*worldScale*nearScale;
      const targetHeight = h*item.height*(edit.scale || 1)*worldScale*nearScale;
      const fit = Math.min(targetWidth/asset.naturalWidth,targetHeight/asset.naturalHeight);
      const width = asset.naturalWidth*fit;
      const height = asset.naturalHeight*fit;
      const baseX = .5+(item.x+(edit.x || 0)-cameraX)*worldScale;
      const edgeX = personIndex % 2 === 0 ? .06 : .94;
      const x = w*(personIndex < 0 ? baseX : edgeX*(1-recede)+baseX*recede);
      const baseY = .5+(item.y+(edit.y || 0)-cameraY)*worldScale;
      const y = h*(personIndex < 0 ? baseY : .58*(1-recede)+baseY*recede);
      c.captureImpactLayer?.({
        id:item.id,name:item.name,image:asset,x,y,z:edit.z ?? item.z,worldScale,
        width,height,rotation:edit.rotation || 0,
        visible:!edit.hidden && (personIndex < 0 || time >= entrance),visibleInVideo:!edit.hidden
      });
      if (edit.hidden || c.handoffRemovedLayers?.includes(item.id) || (personIndex >= 0 && time < entrance)) continue;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate((edit.rotation || 0)*Math.PI/180);
      if (item.id === 'house' || item.id.startsWith('tree') || personIndex >= 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(13, 22, 17, .28)';
        ctx.filter = 'blur(' + Math.max(2, h*.006) + 'px)';
        ctx.beginPath();
        ctx.ellipse(0, height*.46, width*.38, Math.max(2, height*.035), 0, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
      }
      ctx.drawImage(asset,-width/2,-height/2,width,height);
      ctx.restore();
    }
  }

  function draw(ctx, w, h, tpl, c, seconds, duration) {
    if (isTypewriter(tpl.id) && tpl.id !== 'typewriter') tpl = {...tpl, id:'typewriter'};
    const time = clamp(seconds / Math.max(.01, duration));
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    if (tpl.id!=='grunge-text' && !(tpl.id==='light-rays-lens-leaks' && c.beamOnly==='On') && !c.foregroundPass && !paperOnly(c) && c.look !== 'Transparent' && c.sceneBackdrop!=='Transparent' && !(tpl.id==='imessage' && c.environment==='Transparent' && c.sceneBackdrop==='Studio')) { ctx.fillStyle = '#040509'; ctx.fillRect(0,0,w,h); }
    const stage = (src, alpha = 1, scale = 1) => {
      ctx.save(); ctx.globalAlpha = alpha; image(ctx, src, w,h,{scale}); ctx.restore();
    };
    if (tpl.id === 'alpine-scale-story') {
      drawAlpineScale(ctx,w,h,c,time);
    } else if (tpl.id === 'sky-drop-report') {
      drawSkyDrop(ctx,w,h,c,seconds,time);
    } else if (tpl.id === 'carnival-archive-reveal' || (tpl.id === 'freak-show-circus-25d' && c.freakScene === archive.scene)) {
      archive.draw(ctx, w, h, c, time, loadImage);
    } else if (phoenixRise && (tpl.id === 'freak-show-phoenix-rise' || (tpl.id === 'freak-show-circus-25d' && c.freakScene === phoenixRise.scene))) {
      phoenixRise.draw(ctx, w, h, c, time, loadImage);
    } else if (bigTopQuote && tpl.id === 'circus-bigtop-quote') {
      bigTopQuote.draw(ctx, w, h, c, time, loadImage);
    } else if (bethelOriginReveal && tpl.id === 'bethel-origin-reveal') {
      bethelOriginReveal.draw(ctx, w, h, c, time, loadImage);
    } else if (sideshowScroll && tpl.id === 'sideshow-archive-scroll') {
      sideshowScroll.draw(ctx, w, h, c, time, loadImage);
    } else if (empireHall && tpl.id === 'empire-hall-traverse') {
      empireHall.draw(ctx, w, h, c, time, loadImage);
    } else if (dualBars && tpl.id === 'dual-comparison-bars') {
      dualBars.draw(ctx, w, h, c, time, loadImage);
    } else if (gridTimeline && tpl.id === 'grid-timeline-callout') {
      gridTimeline.draw(ctx, w, h, c, time, loadImage);
    } else if (sunburstTrain && tpl.id === 'sunburst-map-train') {
      sunburstTrain.draw(ctx, w, h, c, time, loadImage);
    } else if (handsPortal && tpl.id === 'hands-portal-dossier') {
      handsPortal.draw(ctx, w, h, c, time, loadImage);
    } else if (priceTagPersuasion && tpl.id === 'price-tag-persuasion') {
      priceTagPersuasion.draw(ctx, w, h, c, time, loadImage);
    } else if (dollarCarousel && tpl.id === 'framed-dollar-carousel') {
      dollarCarousel.draw(ctx, w, h, c, time, loadImage);
    } else if (splitPartners && tpl.id === 'diagonal-split-partners') {
      splitPartners.draw(ctx, w, h, c, time, loadImage);
    } else if (storefrontSky && tpl.id === 'storefront-sky-drop') {
      storefrontSky.draw(ctx, w, h, c, time, loadImage);
    } else if (ponziZoomPunch && tpl.id === 'ponzi-zoom-punch') {
      ponziZoomPunch.draw(ctx, w, h, c, time, loadImage);
    } else if (ponziDeskCollapse && tpl.id === 'ponzi-desk-collapse') {
      ponziDeskCollapse.draw(ctx, w, h, c, time, loadImage);
    } else if (ponziRoutePinMap && tpl.id === 'ponzi-route-pin-map') {
      ponziRoutePinMap.draw(ctx, w, h, c, time, loadImage);
    } else if (ponziVoyageItaly && tpl.id === 'ponzi-voyage-italy') {
      ponziVoyageItaly.draw(ctx, w, h, c, time, loadImage);
    } else if (untoldTruthScam && tpl.id === 'untold-truth-scam') {
      untoldTruthScam.draw(ctx, w, h, c, time, loadImage);
    } else if (storefrontCloud && tpl.id === 'storefront-cloud-wipe') {
      storefrontCloud.draw(ctx, w, h, c, time, loadImage);
    } else if (tentCrowdParallax && tpl.id === 'tent-crowd-parallax') {
      tentCrowdParallax.draw(ctx, w, h, c, time, loadImage);
    } else if (tpl.id === 'cinematic-parallax-reveal' && window.CinematicParallaxReveal) {
      window.CinematicParallaxReveal.draw(ctx, w, h, c, time, loadImage);
    } else if (tpl.id === 'freak-show-circus-25d') {
      drawFreakShow(ctx,w,h,c,seconds,time);
    } else if (tpl.id === 'grunge-text') {
      drawGrungeText(ctx,w,h,c,seconds);
    } else if (tpl.id === 'heavy-elliptical-vignette') {
      drawFinancialThriller(ctx,w,h,c,seconds);
    } else if (tpl.id === 'whoosh-slide') {
      drawWhoosh(ctx,w,h,c,time);
    } else if (tpl.id === 'kinetic-type') {
      drawKinetic(ctx,w,h,c,time);
    } else if (tpl.id === 'static-transition') {
      drawStatic(ctx,w,h,c,time,seconds);
    } else if (tpl.id === 'color-impact') {
      drawColorImpact(ctx,w,h,c,time);
    } else if (tpl.id === 'archival-highlight') {
      drawArchivalHighlight(ctx,w,h,c,time);
    } else if (tpl.id === 'speaker-quote-card') {
      drawSpeakerQuote(ctx,w,h,c,time);
    } else if (tpl.id === 'background-handoff') {
      drawBackgroundHandoff(ctx,w,h,c,time);
    } else if (tpl.id === 'newspaper-3d') {
      drawNewspaperClippings(ctx,w,h,c,time,seconds);
    } else if (tpl.id === 'mask-reveal') {
      drawCircleReveal(ctx,w,h,c,time);
    } else if (tpl.id === 'screen-blur') {
      drawScreenRecording(ctx,w,h,c,seconds);
    } else if (tpl.id === 'map-pin-drop') {
      drawMapDrop(ctx,w,h,c,time,seconds);
    } else if (tpl.id === 'classified-stamp') {
      drawClassified(ctx,w,h,c,time);
    } else if (tpl.id === 'ink-recede') {
      drawInkRecede(ctx,w,h,c,time);
    } else if (tpl.id === 'paper-cutout-transitions') {
      drawPaperCut(ctx,w,h,c,time);
    } else if (tpl.id === 'teleport-glitch') {
      drawTeleportGlitch(ctx,w,h,c,time,seconds);
    } else if (tpl.id === 'polaroid-scatter') {
      drawPolaroids(ctx,w,h,c,time);
    } else if (tpl.id === 'countdown-timer') {
      drawCountdown(ctx,w,h,c,time);
    } else if (['split','split-reveal','receipt','imessage','typewriter','hormozi'].includes(tpl.id)) {
      drawDocumentScene(ctx,w,h,tpl,c,seconds,time,stage);
    } else if (tpl.id === 'subject-25d-parallax') {
      const exit = smooth((time-c.exitAt)/Math.max(.02, .9-c.exitAt));
      const wipe = smooth((time-.88)/.12);
      ctx.save();
      ctx.translate(w/2,h/2); ctx.scale(1+wipe*.48,1+wipe*.48); ctx.translate(-w/2,-h/2);
      const testimony = c.scenario==='Testimony reveal';
      const handoff = testimony ? smooth((time-.44)/.22) : 0;
      stage(c.backdropImage || (testimony?base+'testimony-library.webp':tpl.secondaryImage) || base+'rain-street.webp', c.backdropOpacity, 1.08+time*.1);
      if (testimony && c.handoffBackdrop!=='Keep first backdrop') {
        const blend = c.handoffBackdrop==='Cut' ? Number(handoff>=.5) : handoff;
        if (blend) stage(c.handoffImage || base+'rain-street.webp',blend*c.backdropOpacity,1.04+time*.08);
      }
      const line = (text, y, p, color) => {
        ctx.save(); ctx.globalAlpha = p * (1-exit);
        ctx.shadowBlur = c.titleGlow; ctx.shadowColor = c.titleGlowColor;
        const visible = c.titleMotion === 'Word by word' ? text.split(/\s+/).slice(0,Math.ceil(p*text.split(/\s+/).length)).join(' ') : text;
        title(ctx, visible, w/2, h*y-(c.titleMotion==='Slide down'?(1-p+exit)*h*.09:0),h*.115,color,w*.88); ctx.restore();
      };
      line(c.title,.42,smooth(time/.22),'#f7f7ff');
      line(c.subtitle,.53,smooth((time-.31+c.overlap)/.21),'#62a8db');
      const fogX = w*(.46+Math.sin(seconds*c.fogSpeed)*.17);
      glow(ctx,fogX,h*.59,w*.43,c.fogColor,c.fog*c.fogDepth);
      ctx.save(); ctx.globalAlpha = c.subjectOpacity * (1-exit) * (1-handoff);
      ctx.shadowColor = c.glowColor;
      ctx.shadowBlur = c.glow * (c.shimmer ? .62 + .38*Math.sin(seconds*c.shimmer)**2 : 1);
      cutout(ctx,c.subjectImage || (testimony?base+'worried-cutout.webp':'/portrait_cutout_clean.png'),w,h,{
        y:h*.19, scale:1.04+.15*smooth(time/.5)-exit*.1, color:c.silhouette==='Silhouette'?c.silhouetteColor:''
      });
      ctx.restore();
      if (testimony && handoff > 0) {
        const speaker = base+'interview-depth-cutout.webp';
        ctx.save();
        ctx.globalAlpha = c.subjectOpacity * (1-wipe) * handoff;
        cutout(ctx,speaker,w,h,{y:h*.17,scale:1.15,color:c.silhouetteColor});
        if (c.silhouette !== 'Silhouette') {
          ctx.globalAlpha *= smooth((time-.58)/.22);
          cutout(ctx,speaker,w,h,{y:h*.17,scale:1.15});
        }
        ctx.restore();
      }
      for (let i=0;i<5;i++) {
        glow(ctx,w*(.16+i*.17+.08*Math.sin(seconds*c.fogSpeed+i*1.3)),h*(.89+.05*Math.sin(seconds*.7+i)),w*.33,c.fogColor,c.fog*(.34-c.fogDepth*.12));
      }
      const ground = ctx.createLinearGradient(0,h*.75,0,h);
      ground.addColorStop(0,'transparent'); ground.addColorStop(1,c.fogColor);
      ctx.save(); ctx.globalAlpha=c.fog*.83; ctx.fillStyle=ground; ctx.fillRect(0,h*.75,w,h*.25); ctx.restore();
      const stamp = smooth((time-c.stampAt)/.16);
      ctx.save(); ctx.globalAlpha = stamp*(1-exit);
      title(ctx,c.stamp,w/2,h*(.72-(1-stamp+exit)*.15),h*c.stampSize*(1+(1-stamp+exit)*.85),c.stampColor,w*.68);
      ctx.restore(); ctx.restore();
      if (wipe > 0) {
        stage(c.nextImage || '/paper_tear_revealed_city.jpg',wipe,1+.26*(1-wipe));
        glow(ctx,w/2,h/2,w*.7,'#dbeaff',Math.sin(Math.PI*wipe)*.6);
      }
    } else if (tpl.id === 'zoom') {
      const depth = c.depth;
      glow(ctx,w*.52,h*.39,w*.68,c.stageColor,.8);
      const phase = seconds*c.speed*2;
      const yaw = c.motion === 'Still' ? 0 : c.motion === 'Turntable' ? seconds*c.speed*c.angle*Math.PI/180 : Math.sin(phase)*(c.angle*Math.PI/180);
      for (let i=1;i<=7;i++) {
        ctx.strokeStyle = c.stageColor; ctx.globalAlpha = depth*.17;
        ctx.beginPath(); ctx.ellipse(w*.5,h*.78+i*3,w*(.12+i*.035),h*(.025+i*.014),0,0,2*Math.PI); ctx.stroke();
      }
      ctx.globalAlpha = c.productOpacity;
      ctx.translate(w/2,h*.47); ctx.rotate((c.tilt+(c.motion==='Rock'?Math.sin(phase)*8:0))*Math.PI/180);
      ctx.scale(Math.max(.035,Math.abs(Math.cos(yaw))),1);
      const size = c.size*(1+c.push*smooth(time));
      if (c.device) {
        ctx.translate(-w/2,-h/2); image(ctx,c.device,w,h,{contain:true,scale:size});
      } else {
        const height = h*.75*size, width = height*.49, bevel = Math.max(2,Math.abs(Math.sin(yaw))*width*.10);
        ctx.fillStyle = '#394759'; ctx.beginPath(); ctx.roundRect(-width/2+bevel,-height/2,width,height,width*.1); ctx.fill();
        ctx.fillStyle = '#0a101a'; ctx.beginPath(); ctx.roundRect(-width/2,-height/2,width,height,width*.1); ctx.fill();
        const screen = ctx.createLinearGradient(-width/2,-height/2,width/2,height/2);
        screen.addColorStop(0,'#142136'); screen.addColorStop(.47,c.stageColor); screen.addColorStop(1,'#0b152c');
        ctx.fillStyle = screen; ctx.beginPath(); ctx.roundRect(-width*.46,-height*.477,width*.92,height*.954,width*.075); ctx.fill();
      }
    } else if (tpl.id === 'kinetic-decode-typewriter') {
      if (c.backdrop === 'Archival dossier') stage('/clean_terminal_warroom_plate.png',.42);
      if (c.backdrop !== 'Solid black') for (let i=0;i<5;i++) {
        glow(ctx,w*(.24+i*.13+Math.sin(seconds*c.fogSpeed+i)*.14),h*(.48+.17*Math.cos(i)),w*.35,c.fogColor,c.fog*.34);
      }
      const p = clamp(time*c.speed*1.48);
      const symbols = '0123456789/×#';
      const text = c.motion==='Scramble' ? Array.from(c.title,(char,i)=>i<c.title.length*p||char===' '?char:symbols[(Math.floor(seconds*22)+i*7)%symbols.length]).join('')
        : c.motion==='Typewriter' ? c.title.slice(0,Math.ceil(p*c.title.length)) : c.title;
      ctx.globalAlpha = c.motion==='Slide up'||c.motion==='Focus pull' ? smooth(p) : 1;
      if (c.motion==='Focus pull') ctx.filter = `blur(${10*(1-p)}px)`;
      title(ctx,text,w/2,h*(.5+(c.motion==='Slide up'?.19*(1-smooth(p)):0)),w*c.size,c.color,w*.9);
    } else if (tpl.id === 'cyber-glitch-pass') {
      const url = c.image || tpl.defaultImage;
      stage(url,c.imageOpacity,1.06);
      const tick = seconds*c.speed;
      const pulse = c.motion==='Burst' ? Math.max(0,Math.sin(tick*7))**9 : c.motion==='Stutter' ? (Math.floor(tick*15)%4===0?1:.05) : .5+.5*Math.sin(tick*6);
      const band = c.motion==='Scan' ? (tick*.55)%1 : .5;
      for (const direction of [-1,1]) {
        ctx.save(); ctx.beginPath(); ctx.rect(0,c.motion==='Scan'?h*band-h*.09:0,w,c.motion==='Scan'?h*.18:h); ctx.clip();
        ctx.translate(direction*w*c.split*pulse,0); ctx.globalAlpha = c.strength*pulse;
        ctx.globalCompositeOperation = 'screen'; image(ctx,url,w,h,{scale:1.06});
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = direction<0?c.red:c.blue; ctx.fillRect(0,0,w,h);
        ctx.restore();
      }
    } else if (tpl.id === 'magnates-media-printer-glitch-card') {
      drawPrinterRoom(ctx,w,h,c,time);
    } else if (tpl.id === 'light-rays-lens-leaks') {
      const bgUrl = lightSceneUrl(tpl, c);
      if (c.beamOnly !== 'On') {
        stage(bgUrl, c.imageOpacity, 1.04);
        if (bgUrl === lighthouseUrl) animateCoast(ctx, w, h, seconds, duration, c);
      }
      const legacyOrigin = bgUrl === lighthouseUrl && c.x === .36 && c.y === .20;
      drawLightBeams(ctx,w,h,legacyOrigin ? {
        ...c, x: lighthouseLight.x, y: lighthouseLight.y,
        color: c.color === '#fb923c' ? lighthouseLight.color : c.color
      } : c,seconds);
    }
    ctx.restore();
  }
  async function prepareArchive(settings) {
    const urls = Object.keys(archive.media).map(key => archive.mediaSource(key,settings)).filter(Boolean);
    await Promise.allSettled(urls.map(url => loadImage(url).decode()));
  }

  async function prepareCinematicParallax(settings) {
    const template = window.CinematicParallaxReveal;
    if (!template) return;
    const urls = template.activeMedia(settings).map(key => template.mediaSource(key, settings)).filter(Boolean);
    await Promise.allSettled(urls.map(url => loadImage(url).decode()));
  }

  window.EditorialStage = {fields, prepareArchive, prepareCinematicParallax, draw, previewImage, isTypewriter, paperTiming, sampleLight, lighthouseLight, lightAngle, skyScenarios, skyStoryNotes};
})();
