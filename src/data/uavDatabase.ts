import type { UAVProfile } from '../types/uav';

export const SEED_UAV_PROFILES: UAVProfile[] = [
  {
    id: 'rq-4-global-hawk',
    name: 'Northrop Grumman RQ-4 Global Hawk',
    country: 'ABŞ',
    manufacturer: 'Northrop Grumman',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uav_recon_hale_1796015921225.jpg',
    firstFlight: '1998',
    wingspan: '39.9 m',
    endurance: '32+ sagat',
    ceiling: '18,300 m',
    summary:
      'Ýokary belentlikde uzak möhletli strategik gözegçilik we ylmy-barlag uçuşlary üçin niýetlenen reaktiw UUA.',
    developmentHistory:
      '1990-njy ýyllarda DARPA we ABŞ-nyň Howa Güýçleri üçin "Tier II+" maksatnamasynyň çäginde işlenip düzüldi. Ilkinji synag uçuşy 1998-nji ýylyň fewral aýynda amala aşyryldy.',
    documentedPurpose:
      'Giň meýdanlaryň ýokary durulykly radar (SAR) we elektro-optiki gözegçiligini amala aşyrmak, tebigy betbagtçylyklaryň netijelerine baha bermek we okeanografik maglumatlary ýygnamak.',
    technologyDescription:
      'Uglerod kompozit uzyn ganatly gurluşa, Rolls-Royce AE 3007H turbofan hereketlendirijisine we hemra aragatnaşyk (SATCOM) ulgamyna eýedir.',
    operators: ['ABŞ Howa Güýçleri', 'NATO (AGS maksatnamasy)', 'Ýaponiýa Özünigorama Güýçleri', 'Koreýa Respublikasy'],
    variants: ['RQ-4A', 'RQ-4B', 'EQ-4B', 'MQ-4C Triton'],
    timeline: [
      { year: '1998', event: 'Ilkinji demonstrator uçuşy amala aşyryldy.' },
      { year: '2001', event: 'Ýuwaş ummanyň üstünden ilkinji awtonom trans-okean uçuşy.' },
      { year: '2011', event: 'Block 30 we Block 40 seriýalary ulanyşa girizildi.' },
      { year: '2020', event: 'NATO-nyň AGS ulgamy üçin ýörite warianty tabşyryldy.' },
    ],
    sources: [
      { title: 'RQ-4 Global Hawk Fact Sheet', publisher: 'U.S. Air Force', url: 'https://www.af.mil' },
      { title: 'NATO Alliance Ground Surveillance', publisher: 'NATO', url: 'https://www.nato.int' },
    ],
  },
  {
    id: 'mq-9-reaper',
    name: 'General Atomics MQ-9 Reaper',
    country: 'ABŞ',
    manufacturer: 'General Atomics Aeronautical Systems',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uav_male_turboprop_1796015921076.jpg',
    firstFlight: '2001',
    wingspan: '20.1 m',
    endurance: '27 sagat',
    ceiling: '15,240 m',
    summary:
      'Orta belentlikde uzak möhletli uçuş üçin turboprop hereketlendirijili köp maksatly uçarmansyz uçar.',
    developmentHistory:
      'MQ-1 Predator platformasynyň esasynda has ýokary ýük göterijilik we belentlik gazanmak maksady bilen 2000-nji ýyllaryň başynda döredildi.',
    documentedPurpose:
      'Uzak möhletli howa gözegçiligi, deňiz serhetleriniň monitoringi, meteorologik barlaglar we adatdan daşary ýagdaýlarda maglumat bermek.',
    technologyDescription:
      'Honeywell TPE331-10 turboprop hereketlendirijisi, köp spektrli elektro-optiki sensor toplumy we sintetik apertura radary (SAR) bilen enjamlaşdyrylan.',
    operators: ['ABŞ', 'Beýik Britaniýa', 'Fransiýa', 'Italiýa', 'Ispaniýa', 'Niderlandlar'],
    variants: ['MQ-9A', 'MQ-9B SkyGuardian', 'MQ-9B SeaGuardian', 'Protector RG Mk1'],
    timeline: [
      { year: '2001', event: 'Predator B prototipiniň ilkinji uçuşy.' },
      { year: '2007', event: 'Seriýaly önümçilik we resmi ulanyş başlandy.' },
      { year: '2016', event: 'Raýat howa giňişligine laýyk MQ-9B SkyGuardian tanyşdyryldy.' },
    ],
    sources: [
      { title: 'MQ-9A Technical Overview', publisher: 'GA-ASI', url: 'https://www.ga-asi.com' },
      { title: 'Military Balance Public Records', publisher: 'IISS', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'kronstadt-orion',
    name: 'Kronştadt Orion (Inohodes)',
    country: 'Russiýa',
    manufacturer: 'Kronştadt Topary',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uav_male_turboprop_1796015921076.jpg',
    firstFlight: '2016',
    wingspan: '16.0 m',
    endurance: '24 sagat',
    ceiling: '7,500 m',
    summary:
      'Orta belentlikde uzak wagtlyk gözegçilik we kartalaşdyryş üçin niýetlenen russiýaly MALE klasyndaky UUA.',
    developmentHistory:
      '2011-nji ýylda başlanan "Inohodes" ylmy-tehniki maksatnamasynyň netijesinde döredildi we 2016-njy ýylda synag uçuşyna çykaryldy.',
    documentedPurpose:
      'Ýerüsti obýektleri uzakdan gözegçilik etmek, topografik surat almak we aragatnaşyk retranslyasiýasyny üpjün etmek.',
    technologyDescription:
      'Kompozit materiallardan ýasalan fýuzelýaž, V-şekilli guýruk, itekleýji párwane we burun bölegindäki giro-stabilizirlenen optiki kamera.',
    operators: ['Russiýa Federasiýasy'],
    variants: ['Orion-E (Eksport warianty)', 'Inohodes-RU'],
    timeline: [
      { year: '2011', event: 'Inohodes taslamasy boýunça konstruktorçylyk işleri başlandy.' },
      { year: '2016', event: 'Ilkinji uçuş synaglary geçirildi.' },
      { year: '2020', event: 'Resmi sergi we ulanyş tapgyry yglan edildi.' },
    ],
    sources: [
      { title: 'Orion Unmanned Aerial System', publisher: 'Rosoboronexport / MAKS Public Catalog', url: 'https://roe.ru' },
      { title: 'Jane’s All the World’s Aircraft: Unmanned', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'orlan-10',
    name: 'STC Orlan-10',
    country: 'Russiýa',
    manufacturer: 'Ýörite Tehnologiýalar Merkezi (STC)',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    firstFlight: '2010',
    wingspan: '3.1 m',
    endurance: '16 sagat',
    ceiling: '5,000 m',
    summary:
      'Katapulta arkaly uçurylýan we paraşýut bilen gonýan ýeňil taktiki gözegçilik hem-de monitoring drony.',
    developmentHistory:
      'Sankt-Peterburg şäherinde ýerleşýän STC kärhanasy tarapyndan 2010-njy ýylda döredildi. Modulýar peýdaly ýük gurluşy bilen tanalýar.',
    documentedPurpose:
      'Gözegçilik, tokaý ýangynlarynyň monitoringi, Arktika şertlerinde howa maglumatlaryny ýygnamak we kartalaşdyryş.',
    technologyDescription:
      'Içinden ýanýan kiçi benzin hereketlendirijisi, modullary çalşylýan kamera bölümi we awtopilot nawigasiýa ulgamy.',
    operators: ['Russiýa', 'Gazagystan', 'Özbegistan', 'Gyrgyzystan'],
    variants: ['Orlan-10', 'Orlan-30 (ulaldylan wariant)'],
    timeline: [
      { year: '2010', event: 'Ilkinji prototip synagdan geçirildi.' },
      { year: '2015', event: 'Arktika gözleg işlerinde ulanylyp başlandy.' },
      { year: '2020', event: 'Orlan-30 eksport modeli görkezildi.' },
    ],
    sources: [
      { title: 'Orlan-10 Technical Reference', publisher: 'FAS / SIPRI Public Data', url: 'https://www.sipri.org' },
    ],
  },
  {
    id: 's-70-okhotnik',
    name: 'Suhoý S-70 Ohotnik',
    country: 'Russiýa',
    manufacturer: 'Suhoý / ODK',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    firstFlight: '2019',
    wingspan: '19.0 m',
    endurance: 'Maglumat çäkli',
    ceiling: '18,000 m',
    summary:
      '"Uçýan ganat" aerodinamik shemasynda gurlan agyr reaktiw uçarmansyz uçar.',
    developmentHistory:
      '2012-nji ýyldan bäri işlenip düzülen agyr synag platformasydyr. 2019-njy ýylda ilkinji gezek asmana galdy.',
    documentedPurpose:
      'Täze nesil uçarmansyz awiasiýa ulgamlarynyň aerodinamikasyny, kompozit örtüklerini we awtonom uçuş algoritmlerini synagdan geçirmek.',
    technologyDescription:
      'Guýruksyz uçýan ganat gurluşy, radio-tolkunlary peseldýän kompozit korpus we sanly awtopilot ulgamy.',
    operators: ['Russiýa (Synag tapgyry)'],
    variants: ['S-70 prototipi', 'Ýasy çykaryşly S-70 warianty'],
    timeline: [
      { year: '2012', event: 'Konseptual taslama başlandy.' },
      { year: '2019', event: '20 minutlyk ilkinji synag uçuşy.' },
      { year: '2021', event: 'Ýasy reaktiw çykaryşly ikinji nusga görkezildi.' },
    ],
    sources: [
      { title: 'S-70 Flight Test Reports', publisher: 'TASS / Aviation Week', url: 'https://aviationweek.com' },
    ],
  },
  {
    id: 'zala-lancet',
    name: 'ZALA Lancet',
    country: 'Russiýa',
    manufacturer: 'ZALA Aero Group',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'swept',
    firstFlight: '2019',
    wingspan: '1.0 m (X-ganat)',
    endurance: '40 minut',
    ceiling: '5,000 m',
    summary:
      'Iki sany X-şekilli ganatly elektrik hereketlendirijili ykjam garaşýan uçarmansyz apparat.',
    developmentHistory:
      '2019-njy ýylda Moskwada geçirilen "Army-2019" halkara sergisinde resmi taýdan tanyşdyryldy.',
    documentedPurpose:
      'Açyk maglumat çeşmelerinde ykjam gözegçilik we bir gezeklik taktiki ulgam hökmünde hasaba alnandyr.',
    technologyDescription:
      'Elektrik itekleýji hereketlendiriji, iki sany X-görnüşli durnuklaşdyryjy ganat we elektro-optiki kamera.',
    operators: ['Russiýa'],
    variants: ['Lancet-1', 'Lancet-3 (Izdeliye-52 / 51)'],
    timeline: [
      { year: '2019', event: 'Army-2019 sergisinde tanyşdyryldy.' },
      { year: '2022', event: 'Täzelenen ganat konfigurasiýalary dokumentleşdirildi.' },
    ],
    sources: [
      { title: 'IISS Military Balance', publisher: 'IISS', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'bayraktar-tb2',
    name: 'Baykar Bayraktar TB2',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uav_male_turboprop_1796015921076.jpg',
    firstFlight: '2014',
    wingspan: '12.0 m',
    endurance: '27 sagat',
    ceiling: '7,620 m',
    summary:
      'Üç esse ätiýaçlandyrylan awionika ulgamyna eýe bolan orta belentlikdäki türkiýeli gözegçilik UUA.',
    developmentHistory:
      '2007-nji ýyldaky TB1 prototipinden soň, doly sanly awtopilot we kompozit gurluş bilen 2014-nji ýylda uçuşa başlady.',
    documentedPurpose:
      'Howa gözegçiligi, serhet goragy, tokaý ýangynlaryny irki tapgyrda ýüze çykarmak we kartalaşdyryş.',
    technologyDescription:
      'Rotax 912 içinden ýanýan hereketlendiriji, ters V-şekilli guýruk, üç esse ätiýaçly sensor birleşdirmesi we şifrlenen telemetriýa.',
    operators: ['Türkiýe', 'Azerbaýjan', 'Polşa', 'Ukraina', 'Marokko', 'Katar'],
    variants: ['TB2', 'TB2S (SATCOM)', 'TB2T-AI'],
    timeline: [
      { year: '2014', event: 'Ilkinji uçuş we 24 sagatlyk rekord.' },
      { year: '2019', event: '100,000 uçuş sagady geçildi.' },
      { year: '2021', event: 'Ýewropa bileleşigi ýurtlaryna ilkinji eksport.' },
    ],
    sources: [
      { title: 'Bayraktar TB2 Technical Data', publisher: 'Baykar Tech', url: 'https://baykartech.com' },
      { title: 'SIPRI Arms Transfers Database', publisher: 'SIPRI', url: 'https://www.sipri.org' },
    ],
  },
  {
    id: 'bayraktar-akinci',
    name: 'Baykar Bayraktar Akıncı',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'male',
    firstFlight: '2019',
    wingspan: '20.0 m',
    endurance: '24 sagat',
    ceiling: '12,190 m',
    summary:
      'Iki turboprop hereketlendirijili ýokary belentlikdäki strategik uçarmansyz uçar.',
    developmentHistory:
      'Türkiýäniň awiakosmos senagaty üçin agyr peýdaly ýük göteriji platforma hökmünde 2018-nji ýylda taýýarlanyp başlandy.',
    documentedPurpose:
      'Uzyn aralykly strategik gözegçilik, AESA radar monitoringi we iki kanally hemra aragatnaşygy.',
    technologyDescription:
      'Iki sany AI-450T ýa-da PT6A turboprop hereketlendirijisi, egrilen marty ganat profili we emeli aň goldawly awionika.',
    operators: ['Türkiýe', 'Pakistan', 'Azerbaýjan', 'Saud Arabystany'],
    variants: ['Akıncı-A', 'Akıncı-B', 'Akıncı-C'],
    timeline: [
      { year: '2019', event: 'Ilkinji üstünlikli uçuş (6-njy dekabr).' },
      { year: '2021', event: 'Resmi kabul edişlik tamamlandy.' },
    ],
    sources: [
      { title: 'Bayraktar Akıncı Specifications', publisher: 'Baykar Tech', url: 'https://baykartech.com' },
    ],
  },
  {
    id: 'wing-loong-2',
    name: 'CAIG Wing Loong II',
    country: 'Hytaý',
    manufacturer: 'Chengdu Aircraft Industry Group (AVIC)',
    category: 'MALE UUA',
    silhouette: 'male',
    firstFlight: '2017',
    wingspan: '20.5 m',
    endurance: '20 sagat',
    ceiling: '9,000 m',
    summary:
      'Hytaýyň AVIC korporasiýasy tarapyndan işlenip düzülen turboprop MALE uçarmansyz ulgamy.',
    developmentHistory:
      'Wing Loong I platformasynyň aerodinamik we peýdaly ýük mümkinçiliklerini giňeltmek üçin döredildi.',
    documentedPurpose:
      'Meteorologik modifikasiýa barlaglary, deňiz gözegçiligi, serhet monitoringi we adatdan daşary ýagdaý aragatnaşygy.',
    technologyDescription:
      'WJ-9A turboprop hereketlendirijisi, burun SATCOM antennasy we köp kanally optiki-elektron sensor gümmezi.',
    operators: ['Hytaý', 'BAE', 'Müsür', 'Pakistan', 'Serbiýa'],
    variants: ['Wing Loong II', 'Wing Loong-2H (Adatdan daşary aragatnaşyk)'],
    timeline: [
      { year: '2015', event: 'Maketi ilkinji gezek halkara sergide görkezildi.' },
      { year: '2017', event: 'Ilkinji synag uçuşy geçirildi.' },
    ],
    sources: [
      { title: 'AVIC Wing Loong Series Overview', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'iai-heron-tp',
    name: 'IAI Heron TP (Eitan)',
    country: 'Ysraýyl',
    manufacturer: 'Israel Aerospace Industries',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uav_recon_hale_1796015921225.jpg',
    firstFlight: '2004',
    wingspan: '26.0 m',
    endurance: '30+ sagat',
    ceiling: '14,000 m',
    summary:
      'Ýokary belentlikde awtomatiki uçuş we gonuş ukybyna eýe bolan uly göwrümli ysraýylly UUA.',
    developmentHistory:
      'IAI Heron-1 ulgamynyň ulaldylan we turboprop bilen enjamlaşdyrylan strategik görnüşidir.',
    documentedPurpose:
      'Uzak aralykly howa gözegçiligi, deňiz monitoringi we adatdan daşary aragatnaşyk retranslyasiýasy.',
    technologyDescription:
      'Pratt & Whitney PT6A-67A hereketlendirijisi, üç esse ätiýaçly awtonom uçuş kompýuteri we buzz-garşy (de-icing) ulgamy.',
    operators: ['Ysraýyl', 'Germaniýa (kärende maksatnamasy)', 'Hindistan'],
    variants: ['Heron TP', 'German Heron TP'],
    timeline: [
      { year: '2004', event: 'Ilkinji synag uçuşy.' },
      { year: '2010', event: 'Resmi ulanyşa girizildi.' },
    ],
    sources: [
      { title: 'IAI Heron TP Product Profile', publisher: 'Israel Aerospace Industries', url: 'https://www.iai.co.il' },
    ],
  },
  {
    id: 'shahed-136',
    name: 'HESA Şahed-136',
    country: 'Eýran',
    manufacturer: 'HESA / Shahed Aviation Industries',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'delta',
    firstFlight: '2020 (resmi dokumentleşdirilen)',
    wingspan: '2.5 m',
    endurance: 'Birnäçe sagat (uzyn aralyk)',
    ceiling: '4,000 m',
    summary:
      'Delta-ganat aerodinamik gurluşly, porşenli hereketlendiriji bilen işleýän bir gezeklik uçarmansyz apparat.',
    developmentHistory:
      '2020-nji ýyllaryň başynda açyk maglumat çeşmelerinde we halkara hasabatlarynda giňden dokumentleşdirildi.',
    documentedPurpose:
      'Açyk harby synçylar tarapyndan uzak aralykly bir gezeklik delta-ganat platformasy hökmünde öwrenilýär.',
    technologyDescription:
      'MD-550 dört silindrli itekleýji porşenli hereketlendirijisi, kompozit delta ganat we inertsiýa-hemra nawigasiýa blogy.',
    operators: ['Eýran (dokumentleşdirilen çeşmeler boýunça)'],
    variants: ['Shahed-131', 'Shahed-136'],
    timeline: [
      { year: '2021', event: 'Açyk neşirlerde ilkinji gezek hasaba alyndy.' },
    ],
    sources: [
      { title: 'IISS Military Balance Analysis', publisher: 'IISS', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'watchkeeper-wk450',
    name: 'Thales Watchkeeper WK450',
    country: 'Beýik Britaniýa',
    manufacturer: 'Thales UK / UAV Tactical Systems',
    category: 'Razwedka UUA',
    silhouette: 'male',
    firstFlight: '2010',
    wingspan: '10.5 m',
    endurance: '16 sagat',
    ceiling: '4,875 m',
    summary:
      'Beýik Britaniýanyň ähli howa şertlerinde gözegçilik we radar kartalaşdyryşy üçin döreden taktiki UUA-sy.',
    developmentHistory:
      'Hermes 450 bazasy esasynda britan howa giňişligi howpsuzlyk standartlaryna laýyklykda gaýtadan işlenildi.',
    documentedPurpose:
      'Ýaragly däl gözegçilik, ISTAR maglumat ýygnaýyş we tebigy betbagtçylyk zolaklaryny kartalaşdyrmak.',
    technologyDescription:
      'Wankel rotorly hereketlendiriji, I-Master SAR/GMTI radary we buzlanmadan goraýjy ganat ulgamy.',
    operators: ['Beýik Britaniýa'],
    variants: ['WK450'],
    timeline: [
      { year: '2010', event: 'Beýik Britaniýada ilkinji uçuş.' },
      { year: '2014', event: 'Raýat howa giňişliginde synag sertifikaty.' },
    ],
    sources: [
      { title: 'Watchkeeper WK450 Overview', publisher: 'Thales Group', url: 'https://www.thalesgroup.com' },
    ],
  },
  {
    id: 'safran-patroller',
    name: 'Safran Patroller',
    country: 'Fransiýa',
    manufacturer: 'Safran Electronics & Defense',
    category: 'MALE UUA',
    silhouette: 'male',
    firstFlight: '2009',
    wingspan: '18.0 m',
    endurance: '20 sagat',
    ceiling: '6,000 m',
    summary:
      'Fransiýanyň EASA raýat sertifikasiýa talaplaryna laýyklykda döredilen taktiki we deňiz gözegçilik UUA-sy.',
    developmentHistory:
      'Stemme S15 motorly planeriniň ygtybarly gurluşy esasynda döredildi.',
    documentedPurpose:
      'Deňiz we gury ýer gözegçiligi, köp sensorly monitoring we raýat gorag goldawy.',
    technologyDescription:
      'Euroflir 410 elektro-optiki ulgam, Leonardo PicoSAR radary we iki ýerde gurnalan awionika.',
    operators: ['Fransiýa', 'Gresiýa'],
    variants: ['Patroller Land', 'Patroller Maritime'],
    timeline: [
      { year: '2009', event: 'Ilkinji prototip uçuşy.' },
      { year: '2023', event: 'Fransiýanyň Goşunyna tabşyrylyp başlandy.' },
    ],
    sources: [
      { title: 'Patroller Tactical Drone System', publisher: 'Safran Group', url: 'https://www.safran-group.com' },
    ],
  },
  {
    id: 'eurodrone-male',
    name: 'Eurodrone (European MALE RPAS)',
    country: 'Germaniýa',
    manufacturer: 'Airbus Defence and Space (Germaniýa / Fransiýa / Italiýa / Ispaniýa)',
    category: 'MALE UUA',
    silhouette: 'male',
    firstFlight: '2027 (meýilleşdirilen)',
    wingspan: '26.0 m',
    endurance: '18–40 sagat',
    ceiling: '13,700 m',
    summary:
      'Ýewropa döwletleriniň raýat howa giňişligine doly integrasiýa ediljek iki hereketlendirijili strategik UUA taslamasy.',
    developmentHistory:
      'OCCAR maksatnamasynyň çäginde Germaniýanyň ýolbaşçylygynda Airbus, Dassault we Leonardo tarapyndan işlenip düzülýär.',
    documentedPurpose:
      'Uzak möhletli gözegçilik, deňiz halas ediş utgaşdyryşy we serhet howpsuzlygy.',
    technologyDescription:
      'Iki sany Catalyst turboprop hereketlendirijisi, DAA (Detect and Avoid) çaknyşykdan goraýyş ulgamy.',
    operators: ['Germaniýa', 'Fransiýa', 'Italiýa', 'Ispaniýa (Geljekki)'],
    variants: ['Eurodrone Block 1'],
    timeline: [
      { year: '2016', event: 'OCCAR öwreniş tapgyry başlandy.' },
      { year: '2022', event: 'Resmi öndüriş şertnamasy gol çekildi.' },
    ],
    sources: [
      { title: 'Eurodrone Program Page', publisher: 'Airbus Defence & Space', url: 'https://www.airbus.com' },
    ],
  },
  {
    id: 'fuji-ffos-vtol',
    name: 'Subaru / Fuji RPH-2 & TACOM VTOL',
    country: 'Ýaponiýa',
    manufacturer: 'Subaru Corporation (ozalky Fuji Heavy Industries)',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uav_vtol_tactical_1796015923076.jpg',
    firstFlight: '2004',
    wingspan: '5.2 m (ganat/rotor)',
    endurance: '3 sagat',
    ceiling: '3,000 m',
    summary:
      'Ýaponiýanyň dik uçuş-gonuş (VTOL) we deňiz gämilerinden ulanylyş üçin döredilen uçarmansyz platformalary.',
    developmentHistory:
      'Adalary we daglyk ýerleri gözegçilik etmek üçin uçuş-gonuş zolagyna mätäç bolmadyk ulgam hökmünde işlenip düzüldi.',
    documentedPurpose:
      'Vulkanik işjeňligiň monitoringi, gämi palubasyndan gözegçilik we tebigy betbagtçylykdan soňky barlaglar.',
    technologyDescription:
      'Awtomatiki dik uçuş we gonuş nawigasiýasy, deňiz şemalyna durnukly stabilizasiýa.',
    operators: ['Ýaponiýa'],
    variants: ['RPH-2A', 'FFRS'],
    timeline: [
      { year: '2004', event: 'Ilkinji awtonom synag uçuşlary.' },
      { year: '2018', event: 'Tebigy betbagtçylyk gözleginde ulanyldy.' },
    ],
    sources: [
      { title: 'Japan Defense White Paper', publisher: 'Ministry of Defense Japan', url: 'https://www.mod.go.jp' },
    ],
  },
  {
    id: 'saab-skeldar-v200',
    name: 'Saab Skeldar V-200 & Köp rotorly gözegçilik',
    country: 'Beýlekiler',
    manufacturer: 'UMS Skeldar (Şwesiýa / Şweýsariýa)',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uav_vtol_tactical_1796015923076.jpg',
    firstFlight: '2006',
    wingspan: '4.6 m rotor diametri',
    endurance: '6 sagat',
    ceiling: '3,000 m',
    summary:
      'Gämi palubasyndan we dar meýdançalardan işläp bilýän dik uçuşly (VTOL) deňiz gözegçilik UUA-sy.',
    developmentHistory:
      'Saab we UMS Aero Group tarapyndan deňiz serhet goragy we raýat gözegçiligi üçin öndürildi.',
    documentedPurpose:
      'Deňizde gözleg-halas ediş işleri, gämi hereketiniň monitoringi we köp sensorly kartalaşdyryş.',
    technologyDescription:
      'Agyr ýangyçly (JP-5/Jet-A1) iki taktly hereketlendiriji, takyk paluba gonuş radary.',
    operators: ['Germaniýa Harby Deňiz Güýçleri', 'Ispaniýa', 'Kanada'],
    variants: ['V-200B', 'V-150'],
    timeline: [
      { year: '2006', event: 'Skeldar V-150 ilkinji uçuşy.' },
      { year: '2018', event: 'Germaniýa harby deňiz gämilerinde synagdan geçirildi.' },
    ],
    sources: [
      { title: 'Skeldar V-200 Specifications', publisher: 'UMS Skeldar', url: 'https://umsskeldar.aero' },
    ],
  },
  {
    id: 'sky-ranger-r70',
    name: 'Teledyne FLIR SkyRanger R70 (Köp rotorly)',
    country: 'Beýlekiler',
    manufacturer: 'Teledyne FLIR (Kanada / ABŞ)',
    category: 'Köp rotorly UUA',
    silhouette: 'multirotor',
    imageUrl: '/src/assets/images/academy_lidar_mapping_1796015922593.jpg',
    firstFlight: '2018',
    wingspan: '1.3 m',
    endurance: '50 minut',
    ceiling: '4,500 m',
    summary:
      'Berk korpusly, dürli howa şertlerine çydamly köp rotorly (multirotor) kwadrokopter gözegçilik platformasy.',
    developmentHistory:
      'Aeryon SkyRanger maşgalasynyň täzelenen we emeli aň çipli nesli hökmünde Kanadada işlenip düzüldi.',
    documentedPurpose:
      'Infra-strukturany barlamak, tebigy betbagtçylykda gözleg-halas ediş we termiki monitoring.',
    technologyDescription:
      'IP54 howa goragy, 40 km/sag şemala durnuklylyk, 3.5 kg modully kamera ýüki we bortda obýekt tanamak.',
    operators: ['Kanada', 'Birnäçe Ýewropa halas ediş gulluklary'],
    variants: ['R70', 'R80D SkyRaider'],
    timeline: [
      { year: '2018', event: 'R70 resmi taýdan tanyşdyryldy.' },
      { year: '2021', event: 'Emeli aň sensor integrasiýasy täzelendi.' },
    ],
    sources: [
      { title: 'SkyRanger R70 Datasheet', publisher: 'Teledyne FLIR', url: 'https://www.flir.com' },
    ],
  },
  {
    id: 'aerovironment-puma',
    name: 'AeroVironment RQ-20 Puma (Bütin ganatly)',
    country: 'ABŞ',
    manufacturer: 'AeroVironment',
    category: 'Bütin ganatly UUA',
    silhouette: 'swept',
    firstFlight: '2007',
    wingspan: '2.8 m',
    endurance: '3.5 sagat',
    ceiling: '3,000 m',
    summary:
      'Elden uçurylýan we suwa hem-de gury ýere gonup bilýän ýeňil bütin ganatly elektrik UUA.',
    developmentHistory:
      '2007-nji ýylda ýörite gury ýer we deňiz kenarýaka gözegçiligi üçin öndürildi.',
    documentedPurpose:
      'Kenarýaka ekologiýa gözegçiligi, Arktikada buz monitoringi we ýakyn aralykly kartalaşdyryş.',
    technologyDescription:
      'Suw geçirmeýän Mantis i45 gimballi kamera, Li-ion batareýa we güýçli şemala durnukly bütin ganat profili.',
    operators: ['ABŞ', 'Beýik Britaniýa', 'Daniýa', 'Latwiýa'],
    variants: ['RQ-20A', 'RQ-20B Puma AE', 'Puma LE'],
    timeline: [
      { year: '2008', event: 'Resmi kabul edişlik.' },
      { year: '2013', event: 'NOAA bilen raýat ylmy-barlag uçuşlary.' },
    ],
    sources: [
      { title: 'Puma AE Public Technical Sheet', publisher: 'AeroVironment', url: 'https://www.avinc.com' },
    ],
  },
];
