import type { UAVProfile } from '../types/uav';

export const SEED_UAV_PROFILES: UAVProfile[] = [
  // ===================== ABŞ (15) =====================
  {
    id: 'rq-4-global-hawk',
    name: 'Northrop Grumman RQ-4 Global Hawk',
    country: 'ABŞ',
    manufacturer: 'Northrop Grumman',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uavs/rq-4-global-hawk.jpg',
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
    variants: ['RQ-4A', 'RQ-4B', 'EQ-4B', 'RQ-4D Phoenix'],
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
    imageUrl: '/src/assets/images/uavs/mq-9-reaper.jpg',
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
    id: 'rq-170-sentinel',
    name: 'Lockheed Martin RQ-170 Sentinel',
    country: 'ABŞ',
    manufacturer: 'Lockheed Martin (Skunk Works)',
    category: 'Razwedka UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/rq-170-sentinel.webp',
    firstFlight: '2007',
    wingspan: '20.0 m',
    endurance: '6–10 sagat',
    ceiling: '15,000 m',
    summary:
      'Radar tolkunlaryna görä pes görnümli ("uçýan ganat") gurluşly ýokary tehnologiýaly razwedka UUA-sy.',
    developmentHistory:
      'Lockheed Martin kärhanasynyň Skunk Works bölümi tarapyndan 2000-nji ýyllarda ýokary howply howa giňişliginde gözegçilik geçirmek üçin işlenip düzüldi.',
    documentedPurpose:
      'Ýokary belentlikdäki elektro-optiki, termiki we elektron gözegçilik maglumatlaryny ýygnamak.',
    technologyDescription:
      'Guýruksyz uçýan ganat aerodinamikasy, radar siňdiriji kompozit örtük we arka tarapdaky bir reaktiw hereketlendiriji.',
    operators: ['ABŞ Howa Güýçleri'],
    variants: ['RQ-170 Sentinel'],
    timeline: [
      { year: '2007', event: 'Ilkinji resmi dokumentleşdirilen uçuş.' },
      { year: '2009', event: 'ABŞ Howa Güýçleri tarapyndan barlygy tassyklandy.' },
    ],
    sources: [
      { title: 'RQ-170 Sentinel Public Fact Sheet', publisher: 'U.S. Air Force', url: 'https://www.af.mil' },
    ],
  },
  {
    id: 'mq-8c-fire-scout',
    name: 'Northrop Grumman MQ-8C Fire Scout',
    country: 'ABŞ',
    manufacturer: 'Northrop Grumman / Bell',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/mq-8c-fire-scout.jpg',
    firstFlight: '2013',
    wingspan: '10.1 m rotor diametri',
    endurance: '12 sagat',
    ceiling: '6,100 m',
    summary:
      'Harby deňiz gämileriniň palubasyndan awtonom uçup we gonup bilýän dik uçuşly dikuçar UUA-sy.',
    developmentHistory:
      'Bell 407 raýat dikuçarynyň ygtybarly korpusy esasynda ABŞ Harby Deňiz Güýçleri üçin işlenip düzüldi.',
    documentedPurpose:
      'Deňiz üstündäki gözegçilik, gözleg-halas ediş we gämi palubasynyň daşynda radar maglumatlaryny bermek.',
    technologyDescription:
      'Rolls-Royce 250-C47B turboshaft hereketlendirijisi, Leonardo Osprey AESA radary we awtomatiki gämi gonuş ulgamy.',
    operators: ['ABŞ Harby Deňiz Güýçleri'],
    variants: ['MQ-8B', 'MQ-8C Fire Scout'],
    timeline: [
      { year: '2013', event: 'Ilkinji synag uçuşy.' },
      { year: '2019', event: 'Operasion taýýarlyk derejesine ýetdi.' },
    ],
    sources: [
      { title: 'MQ-8C Fire Scout Naval Factsheet', publisher: 'U.S. Navy', url: 'https://www.navy.mil' },
    ],
  },
  {
    id: 'switchblade-600',
    name: 'AeroVironment Switchblade 300 / 600',
    country: 'ABŞ',
    manufacturer: 'AeroVironment',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/switchblade-600.jpg',
    firstFlight: '2011 / 2020',
    wingspan: '1.3 m',
    endurance: '40+ minut',
    ceiling: '4,500 m',
    summary:
      'Turbadan pnewmatik usulda uçurylýan, açylýan ganatly we uly aralykly taktiki garaşýan UUA.',
    developmentHistory:
      'Kiçi Switchblade 300 ulgamynyň esasynda has uzak uçuş möhleti we güýçli sensorlar bilen Switchblade 600 2020-nji ýylda döredildi.',
    documentedPurpose:
      'Göçme konteýnerden uçup, 40 km çenli aralykda gözegçilik we takyk bir gezeklik taktiki wezipeleri ýerine ýetirmek.',
    technologyDescription:
      'Sessiz elektrik itekleýji hereketlendiriji, iki jübüt açylýan ganat we elektro-optiki/termiki kamera.',
    operators: ['ABŞ', 'Beýik Britaniýa', 'Ukraina'],
    variants: ['Switchblade 300', 'Switchblade 600'],
    timeline: [
      { year: '2011', event: 'Switchblade 300 ilkinji gezek ulanyşa girdi.' },
      { year: '2020', event: 'Switchblade 600 tanyşdyryldy.' },
    ],
    sources: [
      { title: 'Switchblade Loitering Munition', publisher: 'AeroVironment', url: 'https://www.avinc.com' },
    ],
  },
  {
    id: 'aerovironment-puma',
    name: 'AeroVironment RQ-20 Puma (Bütin ganatly)',
    country: 'ABŞ',
    manufacturer: 'AeroVironment',
    category: 'Bütin ganatly UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/aerovironment-puma.jpg',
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
  {
    id: 'mq-1-predator',
    name: 'General Atomics MQ-1 Predator',
    country: 'ABŞ',
    manufacturer: 'General Atomics Aeronautical Systems',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/mq-1-predator.jpg',
    firstFlight: '1994',
    wingspan: '14.8 m',
    endurance: '24+ sagat',
    ceiling: '7,620 m',
    summary:
      'Dünýäde MALE klasyndaky hemra aragatnaşykly uçarmansyz uçarlaryň ilkinji meşhur wekili.',
    developmentHistory:
      '1990-njy ýyllaryň başynda GNAT-750 taslamasy esasynda öndürilip, 1995-nji ýyldan 2018-nji ýyla çenli ulanyldy.',
    documentedPurpose:
      'Orta belentlikden uzak möhletli howa gözegçiligi, razwedka we hemra arkaly aragatnaşyk.',
    technologyDescription:
      'Rotax 914 porşenli itekleýji hereketlendiriji, ters V-şekilli guýruk we AN/AAS-52 optiki-elektron sensor gümmezi.',
    operators: ['ABŞ', 'Italiýa', 'Türkiýe (öňki)', 'BAE'],
    variants: ['RQ-1A/B', 'MQ-1A/B Predator'],
    timeline: [
      { year: '1994', event: 'Ilkinji uçuş.' },
      { year: '2018', event: 'ABŞ Howa Güýçlerinde MQ-9 Reaper bilen çalşyryldy.' },
    ],
    sources: [
      { title: 'MQ-1B Predator Fact Sheet', publisher: 'U.S. Air Force', url: 'https://www.af.mil' },
    ],
  },
  {
    id: 'mq-1c-gray-eagle',
    name: 'General Atomics MQ-1C Gray Eagle',
    country: 'ABŞ',
    manufacturer: 'General Atomics Aeronautical Systems',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/mq-1c-gray-eagle.jpg',
    firstFlight: '2004',
    wingspan: '17.0 m',
    endurance: '25–42 sagat',
    ceiling: '8,840 m',
    summary:
      'ABŞ Gury ýer goşunlary üçin döredilen agyr ýangyçly (dizel/Jet-A) uzak möhletli razwedka UUA-sy.',
    developmentHistory:
      'Warrior maksatnamasy esasynda meýdan şertlerinde gysga uçuş-gonuş zolaklaryndan işlemek üçin öndürildi.',
    documentedPurpose:
      'Gury ýer goşunlary üçin takyk razwedka, aragatnaşyk retranslyasiýasy we SAR radar monitoringi.',
    technologyDescription:
      'Thielert Centurion 1.7 agyr ýangyçly hereketlendirijisi, awtomatiki uçuş-gonuş ulgamy we STARLite radary.',
    operators: ['ABŞ Goşuny'],
    variants: ['MQ-1C Gray Eagle', 'Gray Eagle ER (Extended Range)'],
    timeline: [
      { year: '2004', event: 'Ilkinji uçuş synagy.' },
      { year: '2016', event: 'Extended Range (ER) warianty ulanyşa girizildi.' },
    ],
    sources: [
      { title: 'MQ-1C Gray Eagle Profile', publisher: 'GA-ASI', url: 'https://www.ga-asi.com' },
    ],
  },
  {
    id: 'mq-4c-triton',
    name: 'Northrop Grumman MQ-4C Triton',
    country: 'ABŞ',
    manufacturer: 'Northrop Grumman',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uavs/mq-4c-triton.jpg',
    firstFlight: '2013',
    wingspan: '39.9 m',
    endurance: '30 sagat',
    ceiling: '17,000 m',
    summary:
      'Giň okean we deňiz zolaklaryny 360 dereje radar bilen gözegçilik etmek üçin niýetlenen deňiz HALE UUA-sy.',
    developmentHistory:
      'RQ-4 Global Hawk gurluşy esasynda buzlanma we ýyldyryma garşy güýçlendirilen ganatlar bilen ABŞ Deňiz Güýçleri üçin döredildi.',
    documentedPurpose:
      'Deňiz üstündäki gämileriň AIS arkaly tanalmagy, kenarýaka howpsuzlygy we uzak okean gözegçiligi.',
    technologyDescription:
      'AN/ZPY-3 MFAS 360-derejeli AESA deňiz radary, elektro-optiki kamera we Rolls-Royce AE 3007 turbofan hereketlendirijisi.',
    operators: ['ABŞ Harby Deňiz Güýçleri', 'Awstraliýa (RAAF)'],
    variants: ['MQ-4C Triton IFC-4'],
    timeline: [
      { year: '2013', event: 'Palmdale howa bazasynda ilkinji uçuş.' },
      { year: '2023', event: 'Köp-razwedka (IFC-4) taýýarlyk derejesine ýetdi.' },
    ],
    sources: [
      { title: 'MQ-4C Triton Naval Aviation', publisher: 'U.S. Navy', url: 'https://www.navy.mil' },
    ],
  },
  {
    id: 'rq-7-shadow',
    name: 'AAI RQ-7B Shadow 200',
    country: 'ABŞ',
    manufacturer: 'Textron Systems (AAI Corporation)',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/rq-7-shadow.jpg',
    firstFlight: '1991',
    wingspan: '6.2 m',
    endurance: '9 sagat',
    ceiling: '4,572 m',
    summary:
      'Pnewmatik katapultadan uçurylýan we tormoz tory arkaly gonýan meşhur taktiki gözegçilik UUA-sy.',
    developmentHistory:
      '1990-njy ýyllardan bäri ABŞ Goşuny we Deňiz Pyýada Goşunlary üçin esasy brigada derejeli taktiki razwedka drony hökmünde öndürildi.',
    documentedPurpose:
      'Gündiz-gije elektro-optiki gözegçilik, koordinat kesgitlemek we topografik kartalaşdyryş.',
    technologyDescription:
      'Wankel UEL AR-741 rotorly hereketlendirijisi, POP-300 stabilizirlenen kamera we iki balkaly guýruk.',
    operators: ['ABŞ', 'Awstraliýa', 'Şwesiýa', 'Italiýa'],
    variants: ['RQ-7A', 'RQ-7B', 'RQ-7Bv2'],
    timeline: [
      { year: '2002', event: 'Resmi harby ulanyşa girizildi.' },
      { year: '2016', event: '1,000,000 uçuş sagady geçildi.' },
    ],
    sources: [
      { title: 'Shadow Tactical UAS', publisher: 'Textron Systems', url: 'https://www.textronsystems.com' },
    ],
  },
  {
    id: 'x-47b',
    name: 'Northrop Grumman X-47B',
    country: 'ABŞ',
    manufacturer: 'Northrop Grumman',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/x-47b.jpg',
    firstFlight: '2011',
    wingspan: '18.9 m (epilenýän)',
    endurance: '6+ sagat',
    ceiling: '12,800 m',
    summary:
      'Awianosets (uçar göteriji gämi) palubasyndan doly awtonom uçup we gonup bilen ilkinji reaktiw UCAV demonstratory.',
    developmentHistory:
      'ABŞ Harby Deňiz Güýçleriniň UCAS-D maksatnamasynyň çäginde gämi palubasyna awtonom gonuş we howada ýangyç guýmak tehnologiýalaryny synamak üçin döredildi.',
    documentedPurpose:
      'Gämi bazaly gizlin uçýan ganat tehnologiýalaryny we awtonom howada ýangyç guýmagy synagdan geçirmek.',
    technologyDescription:
      'Pratt & Whitney F100-PW-220U turbofan hereketlendirijisi, epilenýän gizlin ganat we GPS/INS esasly takyk gämi gonuş ulgamy.',
    operators: ['ABŞ Harby Deňiz Güýçleri (Barlag maksatnamasy)'],
    variants: ['X-47B AV-1 / AV-2'],
    timeline: [
      { year: '2011', event: 'Edwards bazasynda ilkinji uçuş.' },
      { year: '2013', event: 'USS George H.W. Bush gämisine ilkinji awtonom gonuş.' },
      { year: '2015', event: 'Dünýäde ilkinji awtonom howada ýangyç guýma synagy.' },
    ],
    sources: [
      { title: 'X-47B UCAS-D Historical Fact Sheet', publisher: 'U.S. Navy', url: 'https://www.navy.mil' },
    ],
  },
  {
    id: 'mq-25-stingray',
    name: 'Boeing MQ-25 Stingray',
    country: 'ABŞ',
    manufacturer: 'Boeing Defense, Space & Security',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/mq-25-stingray.jpg',
    firstFlight: '2019',
    wingspan: '22.9 m',
    endurance: '900+ km ýangyç daşaýyş',
    ceiling: '12,000 m',
    summary:
      'Uçar göteriji gämilerden uçup, F/A-18 we F-35C uçarlaryna howada ýangyç guýýan dünýädäki ilkinji gämi bazaly UUA.',
    developmentHistory:
      'CBARS maksatnamasynyň netijesinde Boeing T1 prototipi 2019-njy ýylda uçdy we 2021-nji ýylda howada üstünlikli ýangyç guýdy.',
    documentedPurpose:
      'Gämi awiasiýa toparlarynyň uçuş aralygyny uzaltmak üçin awtonom howa tankeri we gözegçilik wezipeleri.',
    technologyDescription:
      'Rolls-Royce AE 3007N turbofan hereketlendirijisi, Cobham ýangyç guýuş konteýneri we V-şekilli guýruk.',
    operators: ['ABŞ Harby Deňiz Güýçleri'],
    variants: ['MQ-25A Stingray'],
    timeline: [
      { year: '2019', event: 'T1 prototipiniň ilkinji uçuşy.' },
      { year: '2021', event: 'Ilkinji gezek F/A-18 we F-35C uçarlaryna howada ýangyç guýdy.' },
    ],
    sources: [
      { title: 'MQ-25 Stingray Overview', publisher: 'Boeing / U.S. Navy', url: 'https://www.boeing.com' },
    ],
  },
  {
    id: 'xq-58-valkyrie',
    name: 'Kratos XQ-58A Valkyrie',
    country: 'ABŞ',
    manufacturer: 'Kratos Defense & Security Solutions',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/xq-58-valkyrie.jpg',
    firstFlight: '2019',
    wingspan: '6.7 m',
    endurance: '5,500+ km aralyk',
    ceiling: '13,700 m',
    summary:
      'Uçuş-gonuş zolagyna mätäç bolmazdan raketa tizlendirijisi bilen uçup bilýän ýokary ses tizlikli pes bahaly UCAV.',
    developmentHistory:
      'ABŞ Howa Güýçleriniň Barlag Laboratoriýasy (AFRL) bilen bilelikde "Loyal Wingman" maksatnamasy üçin 2.5 ýylda döredildi.',
    documentedPurpose:
      'Emeli aň algoritmlerini, elektron gorag ulgamlaryny we pilotly uçarlar bilen toparlaýyn uçuşy synamak.',
    technologyDescription:
      'Williams FJ33 turbofan hereketlendirijisi, trapez görnüşli gizlin göwre we paraşýut bilen gonuş ulgamy.',
    operators: ['ABŞ Howa Güýçleri (AFRL)', 'ABŞ Deňiz Pyýada Goşunlary'],
    variants: ['XQ-58A Block 1/2'],
    timeline: [
      { year: '2019', event: 'Yuma poligonynda ilkinji uçuş.' },
      { year: '2023', event: 'Emeli aň pilotly awtonom uçuş synaglary geçirildi.' },
    ],
    sources: [
      { title: 'XQ-58A Valkyrie Fact Sheet', publisher: 'AFRL / Kratos', url: 'https://www.kratosdefense.com' },
    ],
  },
  {
    id: 'mq-20-avenger',
    name: 'General Atomics MQ-20 Avenger (Predator C)',
    country: 'ABŞ',
    manufacturer: 'General Atomics Aeronautical Systems',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/mq-20-avenger.jpg',
    firstFlight: '2009',
    wingspan: '20.1 m',
    endurance: '18 sagat',
    ceiling: '15,240 m',
    summary:
      'Reaktiw hereketlendirijisi we radar görnümliligini peseldýän S-şekilli howa sorujysy bolan ýokary tizlikli UUA.',
    developmentHistory:
      'Predator maşgalasynyň reaktiw görnüşi hökmünde döredilip, häzirki wagtda esasan awtonomiýa we AI synag platformasy hökmünde ulanylýar.',
    documentedPurpose:
      'Ýokary tizlikli strategik gözegçilik, IRST sensor synaglary we awtonom toparlaýyn dolandyryş.',
    technologyDescription:
      'Pratt & Whitney PW545B turbofan hereketlendirijisi, içerki ýük bölümi we V-şekilli guýruk.',
    operators: ['ABŞ (Synag we barlag maksatly)'],
    variants: ['Avenger', 'Avenger ER'],
    timeline: [
      { year: '2009', event: 'Ilkinji prototip uçuşy.' },
      { year: '2016', event: 'Uzaldylan ganatly Avenger ER synagy.' },
    ],
    sources: [
      { title: 'MQ-20 Avenger Technical Data', publisher: 'GA-ASI', url: 'https://www.ga-asi.com' },
    ],
  },
  {
    id: 'rq-21-blackjack',
    name: 'Boeing Insitu RQ-21A Blackjack',
    country: 'ABŞ',
    manufacturer: 'Insitu (Boeing)',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/rq-21-blackjack.jpg',
    firstFlight: '2012',
    wingspan: '4.9 m',
    endurance: '16 sagat',
    ceiling: '5,900 m',
    summary:
      'Gämi palubasyndan katapulta arkaly uçurylýan we dik tros (SkyHook) bilen tutulýan deňiz razwedka UUA-sy.',
    developmentHistory:
      'ScanEagle platformasynyň uly we köp sensorly görnüşi hökmünde ABŞ Harby Deňiz Güýçleri üçin döredildi.',
    documentedPurpose:
      'Deňiz üstünde we kenarýakada uçuş-gonuş zolagy bolmazdan üznüksiz razwedka we gözegçilik.',
    technologyDescription:
      'Iki balkaly guýruk, 17 kg çenli modully sensor bölümi we SkyHook tros gonuş ulgamy.',
    operators: ['ABŞ Deňiz Pyýada Goşunlary', 'Kanada', 'Niderlandlar', 'Polşa'],
    variants: ['RQ-21A', 'Integrator'],
    timeline: [
      { year: '2012', event: 'Ilkinji synag uçuşy.' },
      { year: '2016', event: 'Başlangyç operasion taýýarlyk yglan edildi.' },
    ],
    sources: [
      { title: 'RQ-21A Blackjack Program', publisher: 'U.S. Navy / Insitu', url: 'https://www.insitu.com' },
    ],
  },

  // ===================== TÜRKIÝE (10) =====================
  {
    id: 'bayraktar-tb2',
    name: 'Baykar Bayraktar TB2',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/bayraktar-tb2.jpg',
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
    id: 'bayraktar-tb3',
    name: 'Baykar Bayraktar TB3',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/bayraktar-tb3.jpg',
    firstFlight: '2023',
    wingspan: '14.0 m (epilenýän)',
    endurance: '21+ sagat',
    ceiling: '9,100 m+',
    summary:
      'Gysga uçuş-gonuş palubaly gämilerden (TCG Anadolu ýaly) uçup we gonup bilýän epilenýän ganatly türkiýeli UUA.',
    developmentHistory:
      'TB2 tejribesi esasynda deňiz awiasiýasy üçin TEI PD170 dizel hereketlendirijisi bilen işlenip düzüldi.',
    documentedPurpose:
      'Deňiz gämileriniň palubasyndan uzak aralykly gözegçilik we hemra aragatnaşykly deňiz patruly.',
    technologyDescription:
      'TEI-PD170 turbodizel hereketlendirijisi, gämi hangarlary üçin epilenýän ganat mehanizmi we SATCOM antennasy.',
    operators: ['Türkiýe Harby Deňiz Güýçleri'],
    variants: ['TB3 PT-1 / PT-2'],
    timeline: [
      { year: '2023', event: '27-nji oktýabrda ilkinji resmi uçuş.' },
      { year: '2024', event: 'TCG Anadolu gämisiniň gysga palubasyndan ilkinji uçuş we gonuş.' },
    ],
    sources: [
      { title: 'Bayraktar TB3 Technical Overview', publisher: 'Baykar Tech', url: 'https://baykartech.com' },
    ],
  },
  {
    id: 'bayraktar-akinci',
    name: 'Baykar Bayraktar Akıncı',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/bayraktar-akinci.jpg',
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
    id: 'bayraktar-kizilelma',
    name: 'Baykar Bayraktar Kızılelma',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/bayraktar-kizilelma.jpg',
    firstFlight: '2022',
    wingspan: '10.0 m',
    endurance: '5+ sagat',
    ceiling: '10,600 m+',
    summary:
      'Gysga palubaly gämilerden hem uçup bilýän turbofan reaktiw hereketlendirijili uçarmansyz söweş uçary.',
    developmentHistory:
      'MIUS maksatnamasynyň çäginde 2021-nji ýylda işlenip düzülip, 2022-nji ýylyň dekabrynda ilkinji gezek uçdy.',
    documentedPurpose:
      'Ýokary tizlikli howa patruly, radar görnümliligi pes awtonom manýewr we pilotly uçarlar bilen bilelikde uçuş.',
    technologyDescription:
      'AI-25TLT/AI-322F reaktiw hereketlendirijisi, AESA radar burun konusi we kanard-ganat aerodinamik gurluşy.',
    operators: ['Türkiýe (Synag we taýýarlyk tapgyry)'],
    variants: ['Kızılelma PT1', 'Kızılelma PT3 (Forsajly)'],
    timeline: [
      { year: '2022', event: 'Ilkinji uçuş (14-nji dekabr).' },
      { year: '2024', event: 'Täzelenen reaktiw prototipi synagdan geçirildi.' },
    ],
    sources: [
      { title: 'Bayraktar Kızılelma Overview', publisher: 'Baykar Tech', url: 'https://baykartech.com' },
    ],
  },
  {
    id: 'tai-anka-3',
    name: 'TUSAŞ Anka-3 (Stealth Uçýan Ganat)',
    country: 'Türkiýe',
    manufacturer: 'Turkish Aerospace Industries (TUSAŞ)',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/tai-anka-3.jpg',
    firstFlight: '2023',
    wingspan: '17.5 m',
    endurance: '10 sagat',
    ceiling: '12,200 m',
    summary:
      'Radar tolkunlaryna garşy pes görnümli guýruksyz delta-ganat shemaly reaktiw türkiýeli UUA.',
    developmentHistory:
      'TUSAŞ tarapyndan Anka we Aksungur tejribesiniň esasynda täze nesil gizlin (stealth) platforma hökmünde öndürildi.',
    documentedPurpose:
      'Uzak aralykly howa gözegçiligi, elektron gözleg we içerki bölekde ýük daşamak.',
    technologyDescription:
      'V-şekilli delta ganat, içerki bölekli kompozit korpus we ýokary tarapda ýerleşdirilen reaktiw howa sorujy.',
    operators: ['Türkiýe (Synag tapgyry)'],
    variants: ['Anka-3 MİUS'],
    timeline: [
      { year: '2023', event: 'Dekabr aýynda ilkinji synag uçuşy üstünlikli geçdi.' },
    ],
    sources: [
      { title: 'Anka-3 Program Announcement', publisher: 'TUSAŞ', url: 'https://www.tusas.com' },
    ],
  },
  {
    id: 'tai-aksungur',
    name: 'TUSAŞ Aksungur',
    country: 'Türkiýe',
    manufacturer: 'Turkish Aerospace Industries (TUSAŞ)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/tai-aksungur.jpg',
    firstFlight: '2019',
    wingspan: '24.0 m',
    endurance: '50 sagat',
    ceiling: '12,190 m',
    summary:
      'Iki turbodizel hereketlendirijisi bilen 50 sagada çenli howada galyp bilýän agyr gözegçilik we deňiz patrul UUA-sy.',
    developmentHistory:
      'TUSAŞ Anka platformasynyň awionika we ýer dolandyryş ulgamlary esasynda bary-ýogy 18 aýda taslandy.',
    documentedPurpose:
      'Uzak dowamlylykly deňiz gözegçiligi, tokaý ýangynlaryny gözlemek, SIGINT we aragatnaşyk retranslyasiýasy.',
    technologyDescription:
      'Iki sany TEI PD-170 turbodizel hereketlendirijisi, 750 kg ýük göterijilik we sonobuoý/SAR modullary.',
    operators: ['Türkiýe', 'Alžir', 'Gyrgyzystan', 'Angola'],
    variants: ['Aksungur MALE'],
    timeline: [
      { year: '2019', event: 'Ilkinji uçuş (20-nji mart).' },
      { year: '2021', event: 'Türkiýäniň Harby Deňiz Güýçlerine gowşuryldy.' },
    ],
    sources: [
      { title: 'TUSAŞ Aksungur Product Sheet', publisher: 'TUSAŞ', url: 'https://www.tusas.com' },
    ],
  },
  {
    id: 'tai-anka',
    name: 'TUSAŞ Anka-S',
    country: 'Türkiýe',
    manufacturer: 'Turkish Aerospace Industries (TUSAŞ)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/tai-anka.jpg',
    firstFlight: '2010',
    wingspan: '17.5 m',
    endurance: '30 sagat',
    ceiling: '9,140 m',
    summary:
      'Hemra aragatnaşygy (SATCOM) we ýerli TEI PD-170 dizel hereketlendirijisi bilen enjamlaşdyrylan ilkinji uly türkiýeli MALE UUA.',
    developmentHistory:
      '2004-nji ýylda başlanan TIHA maksatnamasynyň esasy önümi bolup, 2018-nji ýyldan bäri Anka-S seriýasy giňden ulanylýar.',
    documentedPurpose:
      'Uzak aralykly elektro-optiki gözegçilik, SAR/GMTI radar kartalaşdyryşy we serhet monitoringi.',
    technologyDescription:
      'ASELFLIR-300T / CATS kamera ulgamy, buzlanmadan goraýjy ganat we Milli awtopilot kompýuteri.',
    operators: ['Türkiýe', 'Tunis', 'Gazagystan', 'Malaýziýa', 'Indoneziýa'],
    variants: ['Anka-A', 'Anka-B', 'Anka-S (SATCOM)', 'Anka-I'],
    timeline: [
      { year: '2010', event: 'Ilkinji prototip uçuşy.' },
      { year: '2017', event: 'SATCOM antennaly Anka-S ilkinji gezek uçdy.' },
    ],
    sources: [
      { title: 'Anka Unmanned Aerial System', publisher: 'TUSAŞ', url: 'https://www.tusas.com' },
    ],
  },
  {
    id: 'vestel-karayel',
    name: 'Lentatek (Vestel) Karayel-SU',
    country: 'Türkiýe',
    manufacturer: 'Lentatek / Vestel Savunma',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/vestel-karayel.jpg',
    firstFlight: '2014',
    wingspan: '13.0 m',
    endurance: '20 sagat',
    ceiling: '6,850 m',
    summary:
      'NATO STANAG 4671 uçuş howpsuzlygy standartyna laýyklykda taslanan, ýyldyrymdan we buzlanmadan goralan taktiki UUA.',
    developmentHistory:
      '2009-njy ýylda başlanan taslama esasynda täzelenen Karayel-SU warianty has uly ganat gerimi bilen öndürildi.',
    documentedPurpose:
      'Serhet we deňiz gözegçiligi, tokaý ýangynlarynyň irki tapylyşy we taktiki monitoring.',
    technologyDescription:
      'Üç esse ätiýaçly awionika, göwräniň daşynda buz eritme ulgamy we alýumin/kompozit faradey göwresi.',
    operators: ['Türkiýe', 'Saud Arabystany'],
    variants: ['Karayel', 'Karayel-SU'],
    timeline: [
      { year: '2014', event: 'Taktiki Karayel seriýasy ulanyşa başlady.' },
      { year: '2017', event: 'Karayel-SU ulaldylan warianty tanyşdyryldy.' },
    ],
    sources: [
      { title: 'Karayel-SU Specifications', publisher: 'Lentatek', url: 'https://www.lentatek.com' },
    ],
  },
  {
    id: 'stm-kargu',
    name: 'STM Kargu-2',
    country: 'Türkiýe',
    manufacturer: 'STM Savunma Teknolojileri',
    category: 'Köp rotorly UUA',
    silhouette: 'multirotor',
    imageUrl: '/src/assets/images/uavs/stm-kargu.png',
    firstFlight: '2017',
    wingspan: '0.6 m (epilenýän kwadrokopter)',
    endurance: '30 minut',
    ceiling: '2,800 m',
    summary:
      'Şäher we daglyk şertlerde gözegçilik hem-de sürüli uçuş algoritmleri üçin niýetlenen ykjam köp rotorly UUA.',
    developmentHistory:
      '2017-nji ýyldan bäri dürli tehniki täzelemeler bilen öndürilýän göçme taktiki kwadrokopterdir.',
    documentedPurpose:
      'Ýakyn aralykdan elektro-optiki/termiki gözegçilik we topografik maglumat ýygnamak.',
    technologyDescription:
      'Dört sany elektrik rotor, emeli aň esasly wideo-gözegçilik we bir adam tarapyndan daşalýan ykjam korpus.',
    operators: ['Türkiýe', 'Azerbaýjan'],
    variants: ['Kargu-1', 'Kargu-2'],
    timeline: [
      { year: '2017', event: 'Ilkinji göçme ulgam tanyşdyryldy.' },
      { year: '2020', event: 'Sürüli koordinasiýa synaglary geçirildi.' },
    ],
    sources: [
      { title: 'STM Kargu System Datasheet', publisher: 'STM', url: 'https://www.stm.com.tr' },
    ],
  },
  {
    id: 'bayraktar-mini',
    name: 'Baykar Bayraktar Mini UUA',
    country: 'Türkiýe',
    manufacturer: 'Baykar Teknoloji',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/bayraktar-mini.jpg',
    firstFlight: '2006',
    wingspan: '1.9 m',
    endurance: '60–80 minut',
    ceiling: '3,600 m',
    summary:
      'Türkiýäniň ilkinji milli öndürilen, elden uçurylýan we goşun bölümleri üçin döredilen ýeňil gözegçilik drony.',
    developmentHistory:
      '2005-nji ýyldan bäri Baykar tarapyndan işlenip düzüldi we 2007-nji ýylda Türkiýäniň Ýaragly Güýçleriniň hataryna kabul edildi.',
    documentedPurpose:
      'Ýakyn aralykly päiv-gece gözegçiligi, daglyk ýerlerde maglumat bermek.',
    technologyDescription:
      'Elektrik hereketlendiriji, iki eksenli gimballi elektro-optiki/IR kamera we awtomatiki paraşýut/göwre gonuşy.',
    operators: ['Türkiýe', 'Katar', 'Liwiýa', 'Ukraina'],
    variants: ['Bayraktar Mini Block A', 'Bayraktar Mini D'],
    timeline: [
      { year: '2007', event: 'Türkiýede resmi ulanyşa kabul edilen ilkinji milli UUA.' },
      { year: '2012', event: 'Katar döwletine ilkinji harby UUA eksporty.' },
    ],
    sources: [
      { title: 'Bayraktar Mini UAV Factsheet', publisher: 'Baykar Tech', url: 'https://baykartech.com' },
    ],
  },

  // ===================== RUSSIÝA (10) =====================
  {
    id: 'kronstadt-orion',
    name: 'Kronştadt Orion (Inohodes)',
    country: 'Russiýa',
    manufacturer: 'Kronştadt Topary',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/kronstadt-orion.jpg',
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
    imageUrl: '/src/assets/images/uavs/orlan-10.jpg',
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
    imageUrl: '/src/assets/images/uavs/s-70-okhotnik.png',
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
    imageUrl: '/src/assets/images/uavs/zala-lancet.jpg',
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
    id: 'altius-u',
    name: 'Altius-U (Altair)',
    country: 'Russiýa',
    manufacturer: 'UZGA (Ural Raýat Awiasiýa Zawody)',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uavs/altius-u.jpg',
    firstFlight: '2016',
    wingspan: '28.5 m',
    endurance: '24–48 sagat',
    ceiling: '12,000 m',
    summary:
      'Iki turboprop/dizel hereketlendirijili uzak aralykly russiýaly gözegçilik UUA-sy.',
    developmentHistory:
      '2011-nji ýyldan bäri uzak möhletli gözegçilik we Arktika monitoringi üçin işlenip düzülen agyr platformadyr.',
    documentedPurpose:
      'Deňiz we gury ýer serhetleriniň gözegçiligi, uzak aralykly radar kartalaşdyryşy.',
    technologyDescription:
      'Iki sany ganat asty turboprop/dizel hereketlendirijisi, V-şekilli guýruk we hemra aragatnaşyk antennasy.',
    operators: ['Russiýa'],
    variants: ['Altair prototipi', 'Altius-U'],
    timeline: [
      { year: '2016', event: 'Ilkinji uçuş synagy.' },
      { year: '2019', event: 'Altius-U warianty doly awtonom uçuşy tamamlady.' },
    ],
    sources: [
      { title: 'Altius-U Technical Profile', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'kronstadt-sirius',
    name: 'Kronştadt Sirius (Inohodes-RU)',
    country: 'Russiýa',
    manufacturer: 'Kronştadt Topary',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/kronstadt-sirius.jpg',
    firstFlight: '2023',
    wingspan: '23.0 m',
    endurance: '20 sagat',
    ceiling: '7,000 m',
    summary:
      'Orion platformasynyň iki turboprop hereketlendirijili we has ýokary ýük göterijilikli ulaldylan ösüşi.',
    developmentHistory:
      '2019-njy ýylda MAKS awiasergisinde maketi görkezildi we 2023-nji ýylda ilkinji synag uçuşyny amala aşyrdy.',
    documentedPurpose:
      'Uzak möhletli gözegçilik, deňiz patruly we SATCOM arkaly uzak aralykly dolandyryş.',
    technologyDescription:
      'Iki sany TPD-500 turboprop hereketlendirijisi, SATCOM burun gümmezi we radar gözegçilik ulgamy.',
    operators: ['Russiýa'],
    variants: ['Sirius'],
    timeline: [
      { year: '2019', event: 'MAKS-2019 sergisinde ilkinji maket görkezildi.' },
      { year: '2023', event: 'Maý aýynda ilkinji uçuş synagy geçirildi.' },
    ],
    sources: [
      { title: 'Sirius MALE UAV Reports', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'forpost-r',
    name: 'UZGA Forpost-R',
    country: 'Russiýa',
    manufacturer: 'UZGA (Ural Raýat Awiasiýa Zawody)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/forpost-r.jpg',
    firstFlight: '2019 (Forpost-R)',
    wingspan: '8.55 m',
    endurance: '18 sagat',
    ceiling: '6,000 m',
    summary:
      'Iki balkaly guýrukly, itekleýji hereketlendirijili we ýerli awionika bilen täzelenen gözegçilik UUA-sy.',
    developmentHistory:
      '2010-njy ýyllaryň başynda IAI Searcher II platformasynyň ygtyýarnamaly gurluşy esasynda başlanyp, 2019-njy ýylda Forpost-R warianty döredildi.',
    documentedPurpose:
      'Gündiz-gije elektro-optiki gözegçilik, radar monitoringi we serhet patruly.',
    technologyDescription:
      'APD-85 porşenli hereketlendirijisi, kompozit göwre we stabilizirlenen kamera toplumy.',
    operators: ['Russiýa'],
    variants: ['Forpost', 'Forpost-R'],
    timeline: [
      { year: '2012', event: 'Ilkinji Forpost önümçiligi.' },
      { year: '2019', event: 'Täzelenen Forpost-R ilkinji uçuşy.' },
    ],
    sources: [
      { title: 'Forpost-R Technical Overview', publisher: 'IISS / SIPRI', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'zala-kub',
    name: 'ZALA KUB-BLA (KUB-E)',
    country: 'Russiýa',
    manufacturer: 'ZALA Aero Group',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/zala-kub.jpg',
    firstFlight: '2019',
    wingspan: '1.21 m',
    endurance: '30 minut',
    ceiling: '3,000 m',
    summary:
      'Üçburç delta ganatly, elektrik hereketlendirijili we ses derejesi pes garaşýan uçarmansyz apparat.',
    developmentHistory:
      '2019-njy ýylda Abu-Dabide geçirilen IDEX sergisinde eksport warianty KUB-E görnüşinde tanyşdyryldy.',
    documentedPurpose:
      'Katapultadan uçurylýan ykjam garaşýan bir gezeklik taktiki apparat hökmünde öwrenilýär.',
    technologyDescription:
      'Kompozit delta ganat, yzky elektrik párwane we awtonom koordinat nawigasiýasy.',
    operators: ['Russiýa'],
    variants: ['KUB-BLA', 'KUB-E (Eksport)'],
    timeline: [
      { year: '2019', event: 'IDEX-2019 sergisinde resmi tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'KUB-E System Overview', publisher: 'Rosoboronexport / IDEX', url: 'https://roe.ru' },
    ],
  },
  {
    id: 'enics-eleron-3',
    name: 'ENICS Eleron-3',
    country: 'Russiýa',
    manufacturer: 'ENICS (Kazan)',
    category: 'Bütin ganatly UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/enics-eleron-3.jpg',
    firstFlight: '2012',
    wingspan: '1.47 m',
    endurance: '1.6 sagat',
    ceiling: '4,000 m',
    summary:
      'Bütin ganatly, rezin katapulta bilen uçurylýan we paraşýut bilen gonýan ýeňil elektrik razwedka drony.',
    developmentHistory:
      'Eleron ulgamynyň täzelenen nesli bolup, ýakyn aralykly taktiki gözegçilik üçin işlenip düzüldi.',
    documentedPurpose:
      'Gury ýerde ýakyn aralykdan elektro-optiki we termiki monitoring.',
    technologyDescription:
      'Sessiz elektrik motor, epilenýän uçýan ganat göwresi we Glonass/GPS awtopiloti.',
    operators: ['Russiýa'],
    variants: ['Eleron-3SW', 'Eleron-10'],
    timeline: [
      { year: '2013', event: 'Seriýaly önümçilik başlandy.' },
    ],
    sources: [
      { title: 'Eleron-3 Technical Data', publisher: 'FAS / SIPRI', url: 'https://www.sipri.org' },
    ],
  },
  {
    id: 'luch-korsar',
    name: 'KB Luç Korsar',
    country: 'Russiýa',
    manufacturer: 'KB Luç (Rybinsk / Roselektronika)',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/luch-korsar.jpg',
    firstFlight: '2015',
    wingspan: '6.5 m',
    endurance: '8–10 sagat',
    ceiling: '5,000 m+',
    summary:
      'Iki balkaly guýrukly, itekleýji párwaneli ýeňil taktiki gözegçilik we kartalaşdyryş UUA-sy.',
    developmentHistory:
      '2015-nji ýylda ilkinji uçuşyny amala aşyrdy we 2018-nji ýylda resmi görkezilişlerde tanyşdyryldy.',
    documentedPurpose:
      'Ekologiýa monitoringi, ýol-infrastruktura gözegçiligi we taktiki howa suraty.',
    technologyDescription:
      '50 at güýçli porşenli hereketlendiriji, modully kamera bölümi we sanly maglumat geçiriji.',
    operators: ['Russiýa'],
    variants: ['Korsar'],
    timeline: [
      { year: '2015', event: 'Ilkinji uçuş synagy.' },
      { year: '2018', event: 'Resmi köpçülikleýin görkeziliş.' },
    ],
    sources: [
      { title: 'Korsar UAV Reference', publisher: 'TASS / Janes', url: 'https://www.janes.com' },
    ],
  },

  // ===================== HYTAÝ (7) =====================
  {
    id: 'wing-loong-1',
    name: 'CAIG Wing Loong I (GJ-1)',
    country: 'Hytaý',
    manufacturer: 'Chengdu Aircraft Industry Group (AVIC)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/wing-loong-1.jpg',
    firstFlight: '2007',
    wingspan: '14.0 m',
    endurance: '20 sagat',
    ceiling: '5,000 m',
    summary:
      'Hytaýyň halkara bazara çykarylan ilkinji meşhur orta belentlikdäki MALE uçarmansyz uçary.',
    developmentHistory:
      '2005-nji ýylda taslanyp, 2007-nji ýylda ilkinji gezek uçdy we köp ýurda eksport edildi.',
    documentedPurpose:
      'Uzak möhletli gözegçilik, tebigy betbagtçylyklara gözegçilik we serhet patruly.',
    technologyDescription:
      'Porşenli itekleýji hereketlendiriji, V-şekilli guýruk we elektro-optiki/IR sensor gümmezi.',
    operators: ['Hytaý', 'Müsür', 'Gazagystan', 'Özbegistan', 'BAE', 'Nigeriýa'],
    variants: ['Wing Loong I', 'Wing Loong I-D (kompozit)'],
    timeline: [
      { year: '2007', event: 'Ilkinji uçuş synagy.' },
      { year: '2012', event: 'Žuhaý awiasergisinde halkara tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'Wing Loong I Specifications', publisher: 'SIPRI / Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'wing-loong-2',
    name: 'CAIG Wing Loong II (GJ-2)',
    country: 'Hytaý',
    manufacturer: 'Chengdu Aircraft Industry Group (AVIC)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/wing-loong-2.jpg',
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
    id: 'casc-ch-4-rainbow',
    name: 'CASC CH-4 Rainbow (Caihong-4)',
    country: 'Hytaý',
    manufacturer: 'China Aerospace Science and Technology Corp.',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/casc-ch-4-rainbow.jpg',
    firstFlight: '2011',
    wingspan: '18.0 m',
    endurance: '30–40 sagat',
    ceiling: '7,200 m',
    summary:
      'Uzak aralykly gözegçilik we kartalaşdyryş üçin giňden eksport edilen hytaýly MALE UUA-sy.',
    developmentHistory:
      'CASC tarapyndan CH-3 modeliniň esasynda has uzak möhletli we SATCOM goldawly görnüşde öndürildi.',
    documentedPurpose:
      'Gury ýer we deňiz serhetleriniň monitoringi, geologik gözleg we kartalaşdyryş.',
    technologyDescription:
      'V-şekilli guýruk, SATCOM burun konusi we sintetik apertura radary (SAR).',
    operators: ['Hytaý', 'Alžir', 'Irak', 'Iordaniýa', 'Indoneziýa', 'Saud Arabystany'],
    variants: ['CH-4A', 'CH-4B'],
    timeline: [
      { year: '2011', event: 'Ilkinji synag uçuşy.' },
      { year: '2014', event: 'Halkara bazara giňden eksport başlandy.' },
    ],
    sources: [
      { title: 'CASC CH-4 Technical Data', publisher: 'IISS', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'casc-ch-5-rainbow',
    name: 'CASC CH-5 Rainbow (Caihong-5)',
    country: 'Hytaý',
    manufacturer: 'China Aerospace Science and Technology Corp.',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/casc-ch-5-rainbow.jpg',
    firstFlight: '2015',
    wingspan: '21.0 m',
    endurance: '40–60 sagat',
    ceiling: '9,000 m',
    summary:
      'Uzak dowamlylykly gözegçilik we köp maksatly wezipeler üçin döredilen hytaýly agyr UUA.',
    developmentHistory:
      'CH-4 modelinden has uly göwrümde bolup, birnäçe gün üznüksiz howada galmak üçin döredildi.',
    documentedPurpose:
      'Deňiz giňişliginiň gözegçiligi, serhet patruly we tokaý ýangynlarynyň gözlegi.',
    technologyDescription:
      'Uly ýük göterijilikli kompozit ganatlar, hemra aragatnaşygy we köp zolakly radar toplumy.',
    operators: ['Hytaý', 'Birnäçe eksport hyzmatdaşlary'],
    variants: ['CH-5', 'CH-5 Maritime'],
    timeline: [
      { year: '2015', event: 'Ilkinji uçuş Gansu welaýatynda geçirildi.' },
      { year: '2017', event: 'Resmi seriýa nusgasy görkezildi.' },
    ],
    sources: [
      { title: 'CH-5 Rainbow Specifications', publisher: 'IISS', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'gj-11-sharp-sword',
    name: 'AVIC GJ-11 Sharp Sword',
    country: 'Hytaý',
    manufacturer: 'Hongdu / Shenyang Aircraft Corp.',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/gj-11-sharp-sword.jpg',
    firstFlight: '2013',
    wingspan: '14.0 m',
    endurance: '6+ sagat',
    ceiling: '12,500 m',
    summary:
      'Gizlin "uçýan ganat" shemaly reaktiw hytaýly söweşjeň we gözegçilik UUA-sy.',
    developmentHistory:
      'Lijian taslamasy ady bilen 2013-nji ýylda uçdy we 2019-njy ýylda Pekinde resmi dabarada görkezildi.',
    documentedPurpose:
      'Radar pes görnümli howa gözegçiligi we awtonom uçuş synaglary.',
    technologyDescription:
      'Guýruksyz uçýan ganat profili, gizlin reaktiw çykaryş kanaly we iki sany içerki bölüm.',
    operators: ['Hytaý'],
    variants: ['Lijian (Prototip)', 'GJ-11'],
    timeline: [
      { year: '2013', event: 'Ilkinji synag uçuşy.' },
      { year: '2019', event: 'Resmi taýdan halk köpçüligine görkezildi.' },
    ],
    sources: [
      { title: 'GJ-11 Sharp Sword Profile', publisher: 'Aviation Week', url: 'https://aviationweek.com' },
    ],
  },
  {
    id: 'wz-7-soaring-dragon',
    name: 'Guizhou WZ-7 Soaring Dragon',
    country: 'Hytaý',
    manufacturer: 'Guizhou Aircraft Industry Corp. (GAIC)',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uavs/wz-7-soaring-dragon.jpg',
    firstFlight: '2011',
    wingspan: '24.8 m',
    endurance: '10+ sagat',
    ceiling: '18,000 m',
    summary:
      'Özboluşly birleşdirilen iki ganatly ("joined-wing") ýokary belentlikdäki reaktiw gözegçilik UUA-sy.',
    developmentHistory:
      'Ýokary belentlikde durnuklylygy we ganat berkligini artdyrmak üçin romb-şekilli ganat gurluşy bilen öndürildi.',
    documentedPurpose:
      'Uzak aralykly strategik howa we deňiz gözegçiligi.',
    technologyDescription:
      'WP-13 turbojet hereketlendirijisi, birleşdirilen tandem ganatlar we ýokary belentlik sensor toplumy.',
    operators: ['Hytaý'],
    variants: ['EA-03', 'WZ-7'],
    timeline: [
      { year: '2011', event: 'Ilkinji uçuş synagy.' },
      { year: '2021', event: 'Žuhaý awiasergisinde resmi görkeziliş.' },
    ],
    sources: [
      { title: 'WZ-7 Soaring Dragon Analysis', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'avic-wz-8',
    name: 'AVIC WZ-8 (Sesden çalt razwedka UUA)',
    country: 'Hytaý',
    manufacturer: 'AVIC',
    category: 'Razwedka UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/avic-wz-8.jpg',
    firstFlight: '2019 (resmi görkeziliş)',
    wingspan: '6.7 m',
    endurance: 'Ýokary tizlikli uçuş',
    ceiling: '30,000+ m',
    summary:
      'Daşyjy uçardan howadan goýberilýän, sesden birnäçe esse çalt stratosfera gözegçilik UUA-sy.',
    developmentHistory:
      '2019-njy ýylda Pekinde geçirilen sergide görkezildi we 2022-nji ýylda Žuhaý awiasergisinde ýakyndan tanyşdyryldy.',
    documentedPurpose:
      'Stratosfera belentliklerinden ýokary tizlikli elektron we elektro-optiki gözegçilik.',
    technologyDescription:
      'Iki raketa hereketlendirijisi, delta-ganat gurluşy we H-6N daşyjy uçarynyň aşagyna berkidilýän uçuş ulgamy.',
    operators: ['Hytaý'],
    variants: ['WZ-8'],
    timeline: [
      { year: '2019', event: 'Ilkinji gezek köpçülige görkezildi.' },
      { year: '2022', event: 'Žuhaý awiasergisinde jikme-jik tanyşdyryldy.' },
    ],
    sources: [
      { title: 'WZ-8 High-Speed Reconnaissance UAV', publisher: 'Janes / Aviation Week', url: 'https://aviationweek.com' },
    ],
  },

  // ===================== YSRAÝYL (7) =====================
  {
    id: 'iai-heron',
    name: 'IAI Heron-1 (Machatz-1)',
    country: 'Ysraýyl',
    manufacturer: 'Israel Aerospace Industries',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/iai-heron.jpg',
    firstFlight: '1994',
    wingspan: '16.6 m',
    endurance: '45–52 sagat',
    ceiling: '10,000 m',
    summary:
      'Dünýäniň 20-den gowrak ýurdunda raýat we harby gözegçilik üçin ulanylýan meşhur MALE UUA.',
    developmentHistory:
      '1990-njy ýyllarda IAI Malat bölümi tarapyndan iki balkaly guýrukly we uly ýük göterijilikli görnüşde öndürildi.',
    documentedPurpose:
      'Uzak möhletli serhet gözegçiligi, deňiz patruly we tebigy betbagtçylyklaryň monitoringi.',
    technologyDescription:
      'Rotax 914 turbo hereketlendirijisi, SATCOM antennasy we birnäçe sensor modulyny bir wagtda göterme ukyby.',
    operators: ['Ysraýyl', 'Hindistan', 'Germaniýa', 'Kanada', 'Awstraliýa', 'Azerbaýjan'],
    variants: ['Heron-1', 'Super Heron'],
    timeline: [
      { year: '1994', event: 'Ilkinji prototip uçuşy.' },
      { year: '2005', event: 'Halkara hyzmatdaşlaryna giňden eksport başlandy.' },
    ],
    sources: [
      { title: 'IAI Heron Family', publisher: 'Israel Aerospace Industries', url: 'https://www.iai.co.il' },
    ],
  },
  {
    id: 'iai-heron-tp',
    name: 'IAI Heron TP (Eitan)',
    country: 'Ysraýyl',
    manufacturer: 'Israel Aerospace Industries',
    category: 'HALE UUA',
    silhouette: 'hale',
    imageUrl: '/src/assets/images/uavs/iai-heron-tp.jpg',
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
    id: 'elbit-hermes-450',
    name: 'Elbit Systems Hermes 450',
    country: 'Ysraýyl',
    manufacturer: 'Elbit Systems',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/elbit-hermes-450.jpg',
    firstFlight: '1994',
    wingspan: '10.5 m',
    endurance: '17–20 sagat',
    ceiling: '5,500 m',
    summary:
      'Wankel rotorly hereketlendirijisi we V-şekilli guýrugy bilen tanalýan iň köp ulanylan taktiki-MALE UUA-laryň biri.',
    developmentHistory:
      '1990-njy ýyllarda Silver Arrow tarapyndan işlenip düzülip, soňra Beýik Britaniýanyň Watchkeeper maksatnamasyna hem esas boldy.',
    documentedPurpose:
      'Üznüksiz taktiki gözegçilik, elektron monitoring we kartalaşdyryş.',
    technologyDescription:
      'UEL AR-8010 Wankel rotorly hereketlendirijisi, iki kanally elektro-optiki kamera we awtonom uçuş.',
    operators: ['Ysraýyl', 'Singapur', 'Braziliýa', 'Azerbaýjan', 'Meksika'],
    variants: ['Hermes 450', 'Hermes 450B'],
    timeline: [
      { year: '1994', event: 'Ilkinji uçuş.' },
      { year: '2003', event: 'Uzak möhletli harby we raýat ulanyş başlandy.' },
    ],
    sources: [
      { title: 'Hermes 450 Product Overview', publisher: 'Elbit Systems', url: 'https://elbitsystems.com' },
    ],
  },
  {
    id: 'elbit-hermes-900',
    name: 'Elbit Systems Hermes 900 Kochav',
    country: 'Ysraýyl',
    manufacturer: 'Elbit Systems',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/elbit-hermes-900.jpg',
    firstFlight: '2009',
    wingspan: '15.0 m',
    endurance: '36 sagat',
    ceiling: '9,140 m',
    summary:
      'Dünýäniň onlarça ýurdunda deňiz we gury ýer gözegçiligi üçin ulanylýan köp sensorly MALE UUA.',
    developmentHistory:
      'Hermes 450 platformasynyň giňeldilen we iki esse köp ýük göterýän neslidir.',
    documentedPurpose:
      'Serhet we deňiz patruly, gözleg-halas ediş işleri we köp spektrli kartalaşdyryş.',
    technologyDescription:
      'Rotax 914 turbosowadyjyly hereketlendiriji, SATCOM antennasy we çalt çalşylýan sensor modullary.',
    operators: ['Ysraýyl', 'Şweýsariýa', 'Braziliýa', 'Kanada', 'Filippinler'],
    variants: ['Hermes 900', 'Hermes 900 StarLiner'],
    timeline: [
      { year: '2009', event: 'Ilkinji synag uçuşy.' },
      { year: '2018', event: 'Raýat howa giňişligi üçin StarLiner warianty çykaryldy.' },
    ],
    sources: [
      { title: 'Hermes 900 Technical Sheet', publisher: 'Elbit Systems', url: 'https://elbitsystems.com' },
    ],
  },
  {
    id: 'iai-harop',
    name: 'IAI Harop (Harpy-2)',
    country: 'Ysraýyl',
    manufacturer: 'Israel Aerospace Industries',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/iai-harop.jpg',
    firstFlight: '2003',
    wingspan: '3.0 m',
    endurance: '6 sagat',
    ceiling: '4,600 m',
    summary:
      'Konteýnerden uçurylýan we howada birnäçe sagatlap patrul edip bilýän delta-ganatly garaşýan UUA.',
    developmentHistory:
      'IAI Harpy ulgamynyň täzelenen we operator tarapyndan wideo arkaly dolandyrylyp bilinýän görnüşidir.',
    documentedPurpose:
      'Uzak möhletli garaşýan gözegçilik we bir gezeklik taktiki ulgam hökmünde ulanylmak.',
    technologyDescription:
      'Epilenýän delta ganatlar, Wankel rotorly hereketlendiriji we 360 derejeli elektro-optiki kamera.',
    operators: ['Ysraýyl', 'Azerbaýjan', 'Hindistan'],
    variants: ['Harop', 'Mini Harop'],
    timeline: [
      { year: '2009', event: 'Aero India sergisinde halkara tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'IAI Harop System Profile', publisher: 'IAI', url: 'https://www.iai.co.il' },
    ],
  },
  {
    id: 'elbit-skylark',
    name: 'Elbit Systems Skylark I-LEX',
    country: 'Ysraýyl',
    manufacturer: 'Elbit Systems',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/elbit-skylark.jpg',
    firstFlight: '2006',
    wingspan: '3.0 m',
    endurance: '3 sagat',
    ceiling: '4,500 m',
    summary:
      'Elden uçurylýan we howa ýassygy (airbag) bilen gonýan sessiz elektrik batalýon razwedka drony.',
    developmentHistory:
      'Ýeňil pyýada bölümleri üçin göçme görnüşde işlenip düzüldi we 20-den gowrak ýurda eksport edildi.',
    documentedPurpose:
      'Ýakyn aralykdan sessiz gündiz-gije gözegçiligi we halas ediş işleri.',
    technologyDescription:
      'Elektrik hereketlendiriji, durnuklaşdyrylan gimballi kamera we awtonom uçuş.',
    operators: ['Ysraýyl', 'Awstraliýa', 'Kanada', 'Polşa', 'Wengriýa'],
    variants: ['Skylark I-LE', 'Skylark I-LEX', 'Skylark 3'],
    timeline: [
      { year: '2006', event: 'Skylark I ulanyşa girizildi.' },
      { year: '2016', event: 'Skylark 3 has uly aralykly warianty çykaryldy.' },
    ],
    sources: [
      { title: 'Skylark Tactical Mini-UAS', publisher: 'Elbit Systems', url: 'https://elbitsystems.com' },
    ],
  },
  {
    id: 'iai-searcher',
    name: 'IAI Searcher II',
    country: 'Ysraýyl',
    manufacturer: 'Israel Aerospace Industries',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/iai-searcher.jpg',
    firstFlight: '1992',
    wingspan: '8.55 m',
    endurance: '18 sagat',
    ceiling: '6,100 m',
    summary:
      'Dünýäniň köp ýurdunda ulanylan, iki balkaly guýrukly ygtybarly taktiki gözegçilik platformasy.',
    developmentHistory:
      'Scout we Pioneer dronlarynyň tejribesinden soň has uly we durnukly görnüşde öndürildi.',
    documentedPurpose:
      'Gündiz-gije howa gözegçiligi, kartalaşdyryş we deňiz patruly.',
    technologyDescription:
      'Limbach L550 porşenli hereketlendirijisi, buzdan goraýjy ganat we elektro-optiki kamera.',
    operators: ['Ysraýyl', 'Hindistan', 'Singapur', 'Ispaniýa', 'Azerbaýjan'],
    variants: ['Searcher I', 'Searcher II', 'Searcher Mk III'],
    timeline: [
      { year: '1992', event: 'Ilkinji synag uçuşy.' },
      { year: '1998', event: 'Searcher II eksport seriýasy.' },
    ],
    sources: [
      { title: 'IAI Searcher Technical Data', publisher: 'IAI', url: 'https://www.iai.co.il' },
    ],
  },

  // ===================== EÝRAN (6) =====================
  {
    id: 'shahed-136',
    name: 'HESA Şahed-136',
    country: 'Eýran',
    manufacturer: 'HESA / Shahed Aviation Industries',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/shahed-136.jpg',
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
    id: 'qods-mohajer-6',
    name: 'Qods Mohajer-6',
    country: 'Eýran',
    manufacturer: 'Qods Aviation Industry',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/qods-mohajer-6.jpg',
    firstFlight: '2017',
    wingspan: '10.0 m',
    endurance: '12 sagat',
    ceiling: '5,400 m',
    summary:
      'Iki guýrukly we ýokary ganatly eýranly orta belentlikdäki gözegçilik UUA-sy.',
    developmentHistory:
      'Mohajer maşgalasynyň täze nesli hökmünde 2018-nji ýyldan bäri seriýalaşdyryldy.',
    documentedPurpose:
      'Gury ýer we deňiz kenarýaka gözegçiligi, elektro-optiki monitoring.',
    technologyDescription:
      'Rotax 912 kysymly dört taktly hereketlendiriji, iki balkaly guýruk we üç tekerli uçuş-gonuş şassisi.',
    operators: ['Eýran'],
    variants: ['Mohajer-6'],
    timeline: [
      { year: '2018', event: 'Resmi tanyşdyrylyş we önümçilik.' },
    ],
    sources: [
      { title: 'Mohajer-6 Technical Assessment', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'shahed-129',
    name: 'HESA Şahed-129',
    country: 'Eýran',
    manufacturer: 'Shahed Aviation Industries / HESA',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/shahed-129.jpg',
    firstFlight: '2012',
    wingspan: '16.0 m',
    endurance: '24 sagat',
    ceiling: '7,300 m',
    summary:
      'Uzak aralykly patrul we gözegçilik wezipeleri üçin niýetlenen V-guýrukly MALE UUA.',
    developmentHistory:
      '2012-nji ýylda döredildi we 2017-nji ýylda SATCOM burun gümmezli täze warianty görkezildi.',
    documentedPurpose:
      'Serhet monitoringi we uzak möhletli howa gözegçiligi.',
    technologyDescription:
      'Rotax 914 porşenli hereketlendirijisi, kompozit fýuzelýaž we Oghab elektro-optiki kamerasy.',
    operators: ['Eýran'],
    variants: ['Shahed-129A', 'Shahed-129B (SATCOM)'],
    timeline: [
      { year: '2012', event: 'Ilkinji prototip synagy.' },
      { year: '2017', event: 'SATCOM antennaly warianty görkezildi.' },
    ],
    sources: [
      { title: 'Shahed-129 Public Overview', publisher: 'FAS / SIPRI', url: 'https://www.sipri.org' },
    ],
  },
  {
    id: 'shahed-171',
    name: 'HESA Şahed-171 Simorgh',
    country: 'Eýran',
    manufacturer: 'Shahed Aviation Industries',
    category: 'Razwedka UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/shahed-171.jpg',
    firstFlight: '2014',
    wingspan: '16.0 m',
    endurance: '10 sagat',
    ceiling: '15,000 m',
    summary:
      'Reaktiw hereketlendirijili uçýan ganat gurluşly eýranly gizlin görnüşli gözegçilik platformasy.',
    developmentHistory:
      '2014-nji ýylda ilkinji gezek köpçülige görkezildi we Şahed-191 kiçeldilen warianty bilen bilelikde öwrenildi.',
    documentedPurpose:
      'Ýokary belentlikdäki reaktiw uçýan ganat gözegçiligi.',
    technologyDescription:
      'Guýruksyz uçýan ganat profili, arka tarapda howa sorujy we turbojet hereketlendirijisi.',
    operators: ['Eýran'],
    variants: ['Shahed-171 Simorgh', 'Shahed-191 Saegheh-2'],
    timeline: [
      { year: '2014', event: 'Resmi sergi tanyşdyrylyşy.' },
    ],
    sources: [
      { title: 'Shahed-171 Flight Documentation', publisher: 'Janes', url: 'https://www.janes.com' },
    ],
  },
  {
    id: 'hesa-karrar',
    name: 'HESA Karrar',
    country: 'Eýran',
    manufacturer: 'HESA (Eýran Awiasiýa Senagaty)',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/hesa-karrar.jpg',
    firstFlight: '2010',
    wingspan: '2.5 m',
    endurance: '1,000 km aralyk',
    ceiling: '9,000–14,000 m',
    summary:
      'Raketa tizlendirijisi bilen uçýan we paraşýut bilen gonýan reaktiw nyşana/söweşjeň UUA.',
    developmentHistory:
      '2010-njy ýylda tanyşdyrylan turbojet hereketlendirijili ilkinji eýranly reaktiw UUA-laryň biridir.',
    documentedPurpose:
      'Howa nyşanasy, howa patruly we ýokary tizlikli synag uçuşlary.',
    technologyDescription:
      'Toloo-4 turbojet hereketlendirijisi, delta görnüşli ganatlar we raketa katapultasy.',
    operators: ['Eýran'],
    variants: ['Karrar-1', 'Karrar-3'],
    timeline: [
      { year: '2010', event: 'Tähranda resmi tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'HESA Karrar Reference', publisher: 'IISS Military Balance', url: 'https://www.iiss.org' },
    ],
  },
  {
    id: 'hesa-ababil',
    name: 'HESA Ababil-3',
    country: 'Eýran',
    manufacturer: 'HESA',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/hesa-ababil.jpg',
    firstFlight: '2008',
    wingspan: '5.0 m',
    endurance: '4 sagat',
    ceiling: '5,000 m',
    summary:
      'Ýeňil taktiki gözegçilik we kartalaşdyryş üçin giňden ulanylýan porşenli UUA.',
    developmentHistory:
      'Ababil maşgalasynyň üçünji nesli bolup, 2008-nji ýyldan bäri dürli şertlerde synagdan geçirilýär.',
    documentedPurpose:
      'Ýakyn we orta aralykly gündiz-gije howa gözegçiligi.',
    technologyDescription:
      '4-silindrli itekleýji hereketlendiriji, silindrik göwre we gimbal kamerasy.',
    operators: ['Eýran'],
    variants: ['Ababil-2', 'Ababil-3', 'Ababil-5'],
    timeline: [
      { year: '2008', event: 'Ilkinji önümçilik tapgyry.' },
      { year: '2022', event: 'Täzelenen Ababil-5 görkezildi.' },
    ],
    sources: [
      { title: 'Ababil Series Overview', publisher: 'FAS / Janes', url: 'https://www.janes.com' },
    ],
  },

  // ===================== BEÝIK BRITANIÝA (3) =====================
  {
    id: 'watchkeeper-wk450',
    name: 'Thales Watchkeeper WK450',
    country: 'Beýik Britaniýa',
    manufacturer: 'Thales UK / UAV Tactical Systems',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/watchkeeper-wk450.jpg',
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
    id: 'bae-taranis',
    name: 'BAE Systems Taranis',
    country: 'Beýik Britaniýa',
    manufacturer: 'BAE Systems / Rolls-Royce / QinetiQ',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/bae-taranis.jpg',
    firstFlight: '2013',
    wingspan: '10.0 m',
    endurance: 'Synag maksatly',
    ceiling: '15,000 m',
    summary:
      'Beýik Britaniýanyň gizlin delta-ganat tehnologiýalaryny we awtonom uçuşy öwrenmek üçin döreden demonstratory.',
    developmentHistory:
      '2006-njy ýylda başlanan ylmy-tehniki demonstrator taslamasy bolup, 2013-nji ýylda ilkinji gezek uçdy.',
    documentedPurpose:
      'Geljekki reaktiw uçarmansyz uçarlar üçin awtonom nawigasiýa we radar görnümliligini peseltmek boýunça barlaglar.',
    technologyDescription:
      'Rolls-Royce Adour reaktiw hereketlendirijisi, guýruksyz uglerod-kompozit delta ganat.',
    operators: ['Beýik Britaniýa (Barlag maksatnamasy)'],
    variants: ['Taranis Demonstrator'],
    timeline: [
      { year: '2010', event: 'Warton zawodynda resmi görkeziliş.' },
      { year: '2013', event: 'Ilkinji üstünlikli synag uçuşy.' },
    ],
    sources: [
      { title: 'Taranis Technology Demonstrator', publisher: 'BAE Systems', url: 'https://www.baesystems.com' },
    ],
  },
  {
    id: 'bae-mantis',
    name: 'BAE Systems Mantis',
    country: 'Beýik Britaniýa',
    manufacturer: 'BAE Systems / QinetiQ / Rolls-Royce',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/bae-mantis.jpg',
    firstFlight: '2009',
    wingspan: '20.0 m',
    endurance: '24 sagat (taslama)',
    ceiling: '16,700 m',
    summary:
      'Beýik Britaniýanyň iki turboprop hereketlendirijili awtonom MALE UUA konsept demonstratory.',
    developmentHistory:
      '2008-nji ýylda Farnborough awiasergisinde görkezilip, 2009-njy ýylda Awstraliýanyň Woomera poligonynda uçdy.',
    documentedPurpose:
      'Iki hereketlendirijili uzak möhletli awtonom gözegçilik we sensor birleşdirmesini barlamak.',
    technologyDescription:
      'Iki sany Rolls-Royce Model 250 turboprop hereketlendirijisi, modully peýdaly ýük bölümi we V-guýruk.',
    operators: ['Beýik Britaniýa (Barlag maksatnamasy)'],
    variants: ['Mantis Phase 1'],
    timeline: [
      { year: '2008', event: 'Farnborough awiasergisinde tanyşdyrylyş.' },
      { year: '2009', event: 'Woomera poligonynda ilkinji synag uçuşy.' },
    ],
    sources: [
      { title: 'BAE Mantis UAS Demonstrator', publisher: 'BAE Systems', url: 'https://www.baesystems.com' },
    ],
  },

  // ===================== FRANSIÝA (4) =====================
  {
    id: 'safran-patroller',
    name: 'Safran Patroller',
    country: 'Fransiýa',
    manufacturer: 'Safran Electronics & Defense',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/safran-patroller.jpg',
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
    id: 'dassault-neuron',
    name: 'Dassault nEUROn (Ýewropa UCAV)',
    country: 'Fransiýa',
    manufacturer: 'Dassault Aviation (Fransiýa / Ýewropa konsorsiumy)',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/dassault-neuron.jpg',
    firstFlight: '2012',
    wingspan: '12.5 m',
    endurance: '3 sagat (synag)',
    ceiling: '14,000 m',
    summary:
      'Fransiýanyň ýolbaşçylygynda 6 ýewropa ýurdunyň bilelikde döreden gizlin uçýan ganat demonstratory.',
    developmentHistory:
      'Dassault Aviation, Saab, Leonardo we Airbus kärhanalarynyň gatnaşmagynda 2012-nji ýylda uçdy.',
    documentedPurpose:
      'Radar pes görnümli reaktiw uçarlaryň awtonom formatda Rafale uçarlary bilen bilelikdäki uçuşyny synamak.',
    technologyDescription:
      'Rolls-Royce Turbomeca Adour hereketlendirijisi, kompozit W-şekilli uçýan ganat.',
    operators: ['Fransiýa (DGA synag maksatnamasy)'],
    variants: ['nEUROn Demonstrator'],
    timeline: [
      { year: '2012', event: 'Istres bazasynda ilkinji uçuş.' },
      { year: '2015', event: 'Italiýa we Şwesiýada bilelikdäki synaglar.' },
    ],
    sources: [
      { title: 'nEUROn UCAV Program', publisher: 'Dassault Aviation', url: 'https://www.dassault-aviation.com' },
    ],
  },
  {
    id: 'airbus-vsr700',
    name: 'Airbus Helicopters VSR700',
    country: 'Fransiýa',
    manufacturer: 'Airbus Helicopters / Naval Group',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/airbus-vsr700.jpg',
    firstFlight: '2019',
    wingspan: '7.2 m rotor diametri',
    endurance: '8–10 sagat',
    ceiling: '6,000 m',
    summary:
      'Fransiýa Harby Deňiz Güýçleriniň fregatlary üçin döredilen dik uçuşly deňiz dikuçar drony.',
    developmentHistory:
      'Guimbal Cabri G2 ýeňil dikuçarynyň bazasy esasynda deňiz palubasyna awtonom gonuş üçin döredildi.',
    documentedPurpose:
      'Deňiz üstündäki gözegçilik, suwasty gämilerden gorag goldawy we gözleg-halas ediş.',
    technologyDescription:
      'Thielert dizel hereketlendirijisi, DeckFinder takyk gonuş ulgamy we köp rejimli deňiz radary.',
    operators: ['Fransiýa Harby Deňiz Güýçleri'],
    variants: ['VSR700'],
    timeline: [
      { year: '2019', event: 'Ilkinji awtonom dik uçuş.' },
      { year: '2023', event: 'Fregat palubasyndan açyk deňiz synaglary tamamlandy.' },
    ],
    sources: [
      { title: 'VSR700 Naval Unmanned Aerial System', publisher: 'Airbus', url: 'https://www.airbus.com' },
    ],
  },
  {
    id: 'sagem-sperwer',
    name: 'Safran (SAGEM) Sperwer',
    country: 'Fransiýa',
    manufacturer: 'Safran Electronics & Defense',
    category: 'Razwedka UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/sagem-sperwer.jpg',
    firstFlight: '1999',
    wingspan: '4.2 m',
    endurance: '6 sagat',
    ceiling: '5,200 m',
    summary:
      'Pnewmatik katapultadan uçurylýan we howa ýassygy bilen gonýan delta-ganatly ýewropa taktiki UUA-sy.',
    developmentHistory:
      'Fransiýa, Kanada, Niderlandlar we Gresiýa goşunlary tarapyndan uzak ýyllar bäri ulanylýan taktiki platformadyr.',
    documentedPurpose:
      'Gündiz-gije elektro-optiki gözegçilik, serhet patruly we topografik surata alyş.',
    technologyDescription:
      'Iki taktly itekleýji hereketlendiriji, Euroflir optiki toplumy we paraşýutly gonuş ulgamy.',
    operators: ['Fransiýa', 'Gresiýa', 'Kanada (öňki)', 'Şwesiýa'],
    variants: ['Sperwer Mk I', 'Sperwer Mk II / B'],
    timeline: [
      { year: '1999', event: 'Ilkinji synag uçuşy.' },
      { year: '2003', event: 'NATO halkara operasiýalarynda ulanyldy.' },
    ],
    sources: [
      { title: 'Sperwer Tactical UAV', publisher: 'Safran Group', url: 'https://www.safran-group.com' },
    ],
  },

  // ===================== GERMANIÝA (4) =====================
  {
    id: 'eurodrone-male',
    name: 'Eurodrone (European MALE RPAS)',
    country: 'Germaniýa',
    manufacturer: 'Airbus Defence and Space (Germaniýa / Fransiýa / Italiýa / Ispaniýa)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/eurodrone-male.jpg',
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
    id: 'quantum-vector',
    name: 'Quantum Systems Vector (eVTOL)',
    country: 'Germaniýa',
    manufacturer: 'Quantum Systems GmbH',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/quantum-vector.jpg',
    firstFlight: '2020',
    wingspan: '2.8 m',
    endurance: '3 sagat',
    ceiling: '3,500 m',
    summary:
      'Gural gerekmezden 2 minutda ýygnalýan, dik uçuşly (eVTOL) germaniýaly taktiki razwedka drony.',
    developmentHistory:
      'Mýunhen şäherinde döredilen Quantum Systems kärhanasy tarapyndan daglyk we tokaýlyk meýdanlar üçin öndürildi.',
    documentedPurpose:
      'Real wagtda ýokary durulykly wideo/IR kartalaşdyryş, serhet we infrastrukturanyň gözegçiligi.',
    technologyDescription:
      'Tilt-rotor eVTOL geçiş ulgamy, şifrlenen mesh aragatnaşygy we emeli aň çipli sensor blogy.',
    operators: ['Germaniýa', 'Ukraina', 'Birnäçe NATO ýurtlary'],
    variants: ['Vector (Fixed-wing eVTOL)', 'Vector AI'],
    timeline: [
      { year: '2020', event: 'Resmi seriýa önümçiligine başlandy.' },
      { year: '2024', event: 'Vector AI warianty tanyşdyryldy.' },
    ],
    sources: [
      { title: 'Vector Tactical eVTOL Datasheet', publisher: 'Quantum Systems', url: 'https://quantum-systems.com' },
    ],
  },
  {
    id: 'emt-luna',
    name: 'Rheinmetall / EMT Luna X-2000',
    country: 'Germaniýa',
    manufacturer: 'EMT Ingenieurgesellschaft / Rheinmetall',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/emt-luna.jpg',
    firstFlight: '2000',
    wingspan: '4.17 m',
    endurance: '6–8 sagat',
    ceiling: '5,000 m',
    summary:
      'Germaniýa Bundesweriniň iň uzak wagtlyk ulanan ýeňil taktiki gözegçilik we kartalaşdyryş drony.',
    developmentHistory:
      'Bawariýanyň EMT kärhanasy tarapyndan 1990-njy ýyllaryň ahyrynda döredilip, soňra Rheinmetall Luna NG nesline öwrüldi.',
    documentedPurpose:
      'Ýakyn aralykly gündiz-gije howa gözegçiligi, şäher we daglyk ýerleri kartalaşdyrmak.',
    technologyDescription:
      'Iki taktly itekleýji motor, planer tipindäki uzyn ganat we paraşýutly gonuş.',
    operators: ['Germaniýa (Bundeswehr)', 'Ukraina (Luna NG)'],
    variants: ['Luna X-2000', 'Luna NG'],
    timeline: [
      { year: '2000', event: 'Bundeswer tarapyndan ilkinji synag ulanyşy.' },
      { year: '2023', event: 'Täze nesil Luna NG ulgamlary tabşyryldy.' },
    ],
    sources: [
      { title: 'Luna NG Tactical UAS', publisher: 'Rheinmetall', url: 'https://www.rheinmetall.com' },
    ],
  },
  {
    id: 'rheinmetall-kzo',
    name: 'Rheinmetall KZO (Kleinfluggerät Zielortung)',
    country: 'Germaniýa',
    manufacturer: 'Rheinmetall Defence Electronics',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/rheinmetall-kzo.jpg',
    firstFlight: '2001',
    wingspan: '3.42 m',
    endurance: '4+ sagat',
    ceiling: '3,500 m',
    summary:
      'Ähli howa şertlerinde işläp bilýän, raketa bilen konteýnerden uçurylýan germaniýaly taktiki UUA.',
    developmentHistory:
      'STN Atlas / Rheinmetall tarapyndan Germaniýa Goşunynyň artilleriýa we taktiki razwedka bölümleri üçin işlenip düzüldi.',
    documentedPurpose:
      'Taktiki koordinat kesgitlemek, termiki gözegçilik we topografik monitoring.',
    technologyDescription:
      'Kompozit radar pes görnümli korpus, iki silindrli hereketlendiriji we paraşýut-howa ýassygy gonuşy.',
    operators: ['Germaniýa'],
    variants: ['KZO'],
    timeline: [
      { year: '2005', event: 'Bundeswere resmi tabşyryş başlandy.' },
    ],
    sources: [
      { title: 'Rheinmetall KZO Fact Sheet', publisher: 'Rheinmetall', url: 'https://www.rheinmetall.com' },
    ],
  },

  // ===================== ÝAPONIÝA (4) =====================
  {
    id: 'fuji-ffos-vtol',
    name: 'Subaru / Fuji FFOS (JGSDF Dik Uçuş Ulgamy)',
    country: 'Ýaponiýa',
    manufacturer: 'Subaru Corporation (ozalky Fuji Heavy Industries)',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/fuji-ffos-vtol.jpg',
    firstFlight: '2004',
    wingspan: '4.8 m rotor diametri',
    endurance: '3 sagat',
    ceiling: '2,500 m',
    summary:
      'Ýaponiýanyň Ýerüsti Özünigorama Güýçleriniň (JGSDF) uzakdan dolandyrylýan VTOL gözegçilik dikuçary.',
    developmentHistory:
      'Adalary we daglyk ýerleri gözegçilik etmek üçin uçuş-gonuş zolagyna mätäç bolmadyk harby ulgam hökmünde işlenip düzüldi.',
    documentedPurpose:
      'Vulkanik işjeňligiň monitoringi, daglyk we kenarýaka gözegçiligi hem-de tebigy betbagtçylyk barlaglary.',
    technologyDescription:
      'Awtomatiki dik uçuş we gonuş nawigasiýasy, deňiz şemalyna durnukly stabilizasiýa we burun optiki gümmezi.',
    operators: ['Ýaponiýa (JGSDF)'],
    variants: ['FFOS', 'FFRS'],
    timeline: [
      { year: '2004', event: 'Ilkinji awtonom synag uçuşlary.' },
      { year: '2013', event: 'Täzelenen FFRS warianty kabul edildi.' },
    ],
    sources: [
      { title: 'Japan Defense White Paper', publisher: 'Ministry of Defense Japan', url: 'https://www.mod.go.jp' },
    ],
  },
  {
    id: 'kawasaki-k-racer',
    name: 'Kawasaki K-RACER-X1 (VTOL)',
    country: 'Ýaponiýa',
    manufacturer: 'Kawasaki Heavy Industries',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/kawasaki-k-racer.jpg',
    firstFlight: '2020',
    wingspan: '4.0 m rotor diametri',
    endurance: '2+ sagat',
    ceiling: '3,000 m+',
    summary:
      'Daglyk we ada garnizonlaryna ýük daşamak hem-de gözegçilik üçin ýaponiýaly ýokary tizlikli VTOL platformasy.',
    developmentHistory:
      'Kawasaki tarapyndan motosikl turbo hereketlendirijisi bilen ganatly gibrid dikuçar görnüşinde işlenip düzüldi.',
    documentedPurpose:
      'Awtonom logistika üpjünçiligi we deňiz-ada zolaklarynda gözegçilik.',
    technologyDescription:
      'Ninja H2R supercharged hereketlendirijisi, gapdal kömekçi ganatlar we 200 kg çenli ýük göterijilik.',
    operators: ['Ýaponiýa (Synag maksatnamasy)'],
    variants: ['K-RACER-X1', 'K-RACER-X2'],
    timeline: [
      { year: '2020', event: 'Ilkinji awtonom uçuş synagy.' },
      { year: '2023', event: 'K-RACER-X2 200 kg ýük synagyny tamamlady.' },
    ],
    sources: [
      { title: 'K-RACER Unmanned VTOL Test', publisher: 'Kawasaki Heavy Industries', url: 'https://global.kawasaki.com' },
    ],
  },
  {
    id: 'fuji-tacom',
    name: 'Subaru / Fuji TACOM (Reaktiw Razwedka UUA)',
    country: 'Ýaponiýa',
    manufacturer: 'Fuji Heavy Industries (Subaru)',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/fuji-tacom.jpg',
    firstFlight: '2004',
    wingspan: '2.5 m',
    endurance: 'Ýokary tizlikli synag',
    ceiling: '10,000+ m',
    summary:
      'F-15J ýa-da P-3C ýaly pilotly uçarlardan howadan goýberilýän reaktiw ýapon gözegçilik drony.',
    developmentHistory:
      'Ýaponiýanyň Goranmak Ministrliginiň TRDI instituty bilen bilelikde ýokary tizlikli howa gözegçiligini öwrenmek üçin döredildi.',
    documentedPurpose:
      'Pilotly uçarlar üçin howply zolaklara öňünden girip gözegçilik maglumatlaryny ýygnamak.',
    technologyDescription:
      'Kiçi turbojet hereketlendirijisi, epilenýän ganatlar we howadan goýberilýän göwre.',
    operators: ['Ýaponiýa (TRDI / ATLA barlag maksatnamasy)'],
    variants: ['TACOM'],
    timeline: [
      { year: '2004', event: 'Ilkinji synag uçuşlary geçirildi.' },
    ],
    sources: [
      { title: 'ATLA Unmanned Systems Research', publisher: 'Ministry of Defense Japan', url: 'https://www.mod.go.jp' },
    ],
  },
  {
    id: 'yamaha-r-max',
    name: 'Yamaha R-MAX (Dik Uçuş UUA)',
    country: 'Ýaponiýa',
    manufacturer: 'Yamaha Motor Co.',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/yamaha-r-max.jpg',
    firstFlight: '1997',
    wingspan: '3.1 m rotor diametri',
    endurance: '1 sagat',
    ceiling: '2,000 m',
    summary:
      'Tebigy betbagtçylyk zolaklaryny, wulkanlary we deňiz kenarlaryny öwrenmekde giňden ulanylan dünýä belli ýapon dikuçar UUA-sy.',
    developmentHistory:
      '1990-njy ýyllardan bäri Ýaponiýanyň iň köp öndürilen raýat we adatdan daşary ýagdaý dikuçar platformasydyr.',
    documentedPurpose:
      'Vulkanik monitoring (Usu, Sakurajima), radiasiýa ölçegi we halas ediş kartalaşdyryşy.',
    technologyDescription:
      '2-silindrli 246 cc benzin hereketlendirijisi, Yamaha YACS durnuklaşdyryjy awtopilot ulgamy.',
    operators: ['Ýaponiýa', 'Awstraliýa', 'ABŞ (NASA/NOAA barlaglary)'],
    variants: ['R-MAX', 'R-MAX Type II G', 'Fazer R'],
    timeline: [
      { year: '1997', event: 'Seriýaly önümçilik başlandy.' },
      { year: '2000', event: 'Usu wulkanynyň atylyşynda awtonom monitoring.' },
    ],
    sources: [
      { title: 'Yamaha Unmanned Helicopter History', publisher: 'Yamaha Motor', url: 'https://global.yamaha-motor.com' },
    ],
  },

  // ===================== UKRAINA (6) =====================
  {
    id: 'ukrspecsystems-pd2',
    name: 'Ukrspecsystems PD-2 (VTOL / Fixed-Wing)',
    country: 'Ukraina',
    manufacturer: 'Ukrspecsystems',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/ukrspecsystems-pd2.jpg',
    firstFlight: '2020',
    wingspan: '5.0 m',
    endurance: '10 sagat',
    ceiling: '5,000 m',
    summary:
      'Dik uçuş-gonuş moduly ýa-da uçuş zolagy bilen işläp bilýän modulýar ukrain razwedka drony.',
    developmentHistory:
      'PD-1 modeliniň esasynda has uzak uçuş aralygy (1,000 km çenli) we termiki kamera bilen döredildi.',
    documentedPurpose:
      'Uzak aralykly elektro-optiki gözegçilik, koordinat kesgitlemek we topografik kartalaşdyryş.',
    technologyDescription:
      '4-taktly benzin hereketlendirijisi + 4 sany elektrik VTOL motory we şifrlenen telemetriýa.',
    operators: ['Ukraina'],
    variants: ['PD-2 Fixed-wing', 'PD-2 VTOL'],
    timeline: [
      { year: '2020', event: 'Resmi tanyşdyrylyş we kabul edişlik.' },
    ],
    sources: [
      { title: 'PD-2 Unmanned Aerial System', publisher: 'Ukrspecsystems', url: 'https://ukrspecsystems.com' },
    ],
  },
  {
    id: 'leleka-100',
    name: 'DeViRo Leleka-100',
    country: 'Ukraina',
    manufacturer: 'DeViRo (Production-Innovative Company)',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/leleka-100.jpg',
    firstFlight: '2016',
    wingspan: '1.98 m',
    endurance: '2.5 sagat',
    ceiling: '1,500–2,000 m',
    summary:
      'Radio-elektron päsgelçilik şertlerinde hem durnukly işläp bilýän ykjam ukrain taktiki razwedka drony.',
    developmentHistory:
      'Dnepr şäherinde döredilen bu ulgam ýeňil kompozit gurluşy we awtomatiki uçuş durnuklylygy bilen tapawutlanýar.',
    documentedPurpose:
      'Gündizki we gijeki taktiki howa gözegçiligi hem-de aerofotosýomka.',
    technologyDescription:
      'Elektrik itekleýji párwane, inertsiýa rezerw nawigasiýasy we iki kanally wideo-stabilizator.',
    operators: ['Ukraina'],
    variants: ['Leleka-100', 'Leleka LR'],
    timeline: [
      { year: '2016', event: 'Ilkinji önümçilik seriýasy.' },
      { year: '2021', event: 'Resmi harby ulanyşa kabul edildi.' },
    ],
    sources: [
      { title: 'Leleka-100 Technical Reference', publisher: 'DeViRo', url: 'https://deviro.ua' },
    ],
  },
  {
    id: 'ukrspecsystems-shark',
    name: 'Ukrspecsystems SHARK',
    country: 'Ukraina',
    manufacturer: 'Ukrspecsystems',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/ukrspecsystems-shark.jpg',
    firstFlight: '2022',
    wingspan: '3.4 m',
    endurance: '4 sagat',
    ceiling: '3,000 m',
    summary:
      '30 esse optiki ýakynlaşdyryşly Full HD kamera we şifrlenen aragatnaşyk bilen üpjün edilen ukrain gözegçilik UUA-sy.',
    developmentHistory:
      '2022-nji ýylda gysga möhletde işlenip düzüldi we katapulta bilen uçup, paraşýut bilen gonýar.',
    documentedPurpose:
      '60–80 km aralyga çenli güýçli päsgelçilik şertlerinde ýokary durulykly howa gözegçiligi.',
    technologyDescription:
      'Sessiz elektrik itekleýji motor, USG-231 gimballi kamera we awtonom yza gaýdyş algoritmi.',
    operators: ['Ukraina'],
    variants: ['SHARK', 'MINI SHARK'],
    timeline: [
      { year: '2022', event: 'Oktýabr aýynda resmi tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'SHARK UAS Specifications', publisher: 'Ukrspecsystems', url: 'https://ukrspecsystems.com' },
    ],
  },
  {
    id: 'athlon-furia',
    name: 'Athlon Avia A1-CM Furia',
    country: 'Ukraina',
    manufacturer: 'Athlon Avia',
    category: 'Bütin ganatly UUA',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/athlon-furia.jpg',
    firstFlight: '2014',
    wingspan: '2.05 m',
    endurance: '3 sagat',
    ceiling: '2,500 m',
    summary:
      'Ukrainanyň Ýaragly Güýçleri tarapyndan 2020-nji ýylda resmi kabul edilen ilkinji milli bütin ganatly gözegçilik UUA-sy.',
    developmentHistory:
      '2014-nji ýyldan bäri birnäçe tapgyr döwrebaplaşdyrylyp, gündiz-gije gözegçiligi üçin seriýalaşdyryldy.',
    documentedPurpose:
      'Taktiki razwedka, aerofotosýomka we artilleriýa koordinasiýasy.',
    technologyDescription:
      'Elektrik hereketlendiriji, kompozit bütin ganat profili we gündiz/IR modulýar kamera.',
    operators: ['Ukraina'],
    variants: ['A1-C', 'A1-CM Furia'],
    timeline: [
      { year: '2014', event: 'Ilkinji uçuş.' },
      { year: '2020', event: 'Resmi harby kabul edişlik tamamlandy.' },
    ],
    sources: [
      { title: 'A1-CM Furia Technical Sheet', publisher: 'Athlon Avia', url: 'https://athlonavia.com' },
    ],
  },
  {
    id: 'ua-dynamics-punisher',
    name: 'UA Dynamics Punisher',
    country: 'Ukraina',
    manufacturer: 'UA Dynamics',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/ua-dynamics-punisher.jpg',
    firstFlight: '2016',
    wingspan: '2.25 m',
    endurance: '45+ km uçuş aralygy',
    ceiling: '400 m (taktiki)',
    summary:
      'Katapultadan uçýan we ses derejesi örän pes elektrik hereketlendirijili köp gezek ulanylýan ukrain UUA-sy.',
    developmentHistory:
      '2016-njy ýylda weteran inženerler topary tarapyndan döredildi we ýeňil logistika üçin niýetlendi.',
    documentedPurpose:
      'Ykjam taktiki gözegçilik we kiçi konteýner ýüklerini daşamak.',
    technologyDescription:
      'Sessiz elektrik hereketlendiriji, radar bilen görünmeýän kiçi ölçeg we ýeňil kompozit korpus.',
    operators: ['Ukraina'],
    variants: ['Punisher'],
    timeline: [
      { year: '2016', event: 'Ilkinji prototip synaglary.' },
    ],
    sources: [
      { title: 'UA Dynamics Punisher Overview', publisher: 'UA Dynamics', url: 'https://uadynamics.com' },
    ],
  },
  {
    id: 'uj-22-airborne',
    name: 'Ukrjet UJ-22 Airborne',
    country: 'Ukraina',
    manufacturer: 'Ukrjet',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/uj-22-airborne.jpg',
    firstFlight: '2020',
    wingspan: '4.6 m',
    endurance: '7 sagat (800 km çenli)',
    ceiling: '6,000 m',
    summary:
      'Uly aralykly uçuş üçin porşenli hereketlendirijili köp maksatly ukrain uçarmansyz uçary.',
    developmentHistory:
      'Kiýewdäki "Arms and Security 2021" sergisinde resmi taýdan köpçülige tanyşdyryldy.',
    documentedPurpose:
      'Uzak aralykly howa gözegçiligi we köp maksatly taktiki wezipeler.',
    technologyDescription:
      'Ýokary ganatly klassiki aerodinamiki shema, benzin hereketlendirijisi we 20 kg peýdaly ýük.',
    operators: ['Ukraina'],
    variants: ['UJ-22 Airborne'],
    timeline: [
      { year: '2021', event: 'Kiýew harby sergisinde tanyşdyrylyş.' },
    ],
    sources: [
      { title: 'UJ-22 Airborne Specifications', publisher: 'Ukrjet', url: 'https://ukrjet.ua' },
    ],
  },

  // ===================== HINDISTAN (4) =====================
  {
    id: 'drdo-tapas-bh-201',
    name: 'DRDO Tapas-BH-201 (Rustom-II)',
    country: 'Hindistan',
    manufacturer: 'ADE / DRDO & HAL',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/drdo-tapas-bh-201.jpg',
    firstFlight: '2016',
    wingspan: '20.6 m',
    endurance: '18–24 sagat',
    ceiling: '9,100 m',
    summary:
      'Hindistanyň Goranmak Barlaglar Guramasy (DRDO) tarapyndan döredilen iki hereketlendirijili MALE UUA-sy.',
    developmentHistory:
      'Ýerli awionika we gözegçilik sensorlaryny birleşdirmek maksady bilen Rustom maksatnamasynyň esasynda işlenip düzüldi.',
    documentedPurpose:
      'Uzyn serhetleriň we Hindistan ummanynyň üznüksiz gözegçiligi.',
    technologyDescription:
      'Ganatlarda ýerleşdirilen iki sany turboprop/porşen hereketlendirijisi we ýerli hemra aragatnaşygy.',
    operators: ['Hindistan'],
    variants: ['Rustom-II / Tapas-BH-201'],
    timeline: [
      { year: '2016', event: 'Çitradurga poligonynda ilkinji uçuş.' },
      { year: '2023', event: '28,000 fut belentlikde 18 sagatlyk synagy tamamlady.' },
    ],
    sources: [
      { title: 'TAPAS-BH-201 Program Report', publisher: 'DRDO India', url: 'https://www.drdo.gov.in' },
    ],
  },
  {
    id: 'drdo-ghatak',
    name: 'DRDO Ghatak / SWiFT',
    country: 'Hindistan',
    manufacturer: 'ADE / DRDO (Hindistan)',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'delta',
    imageUrl: '/src/assets/images/uavs/drdo-ghatak.jpg',
    firstFlight: '2022 (SWiFT demonstrator)',
    wingspan: '5.0 m (demonstrator)',
    endurance: 'Synag maksatly',
    ceiling: '12,000 m',
    summary:
      'Hindistanyň gizlin reaktiw "uçýan ganat" konseptual söweşjeň uçarmansyz uçar taslamasy.',
    developmentHistory:
      'SWiFT kiçi demonstratory 2022-nji ýylda awtonom uçuş-gonuş synaglaryny üstünlikli geçirdi.',
    documentedPurpose:
      'Guýruksyz uçýan ganat aerodinamikasyny we ýokary tizlikli awtonom dolandyryşy öwrenmek.',
    technologyDescription:
      'Kaveri reaktiw hereketlendirijisi (taslama üçin), kompozit gizlin profil we sanly uçuş kompýuteri.',
    operators: ['Hindistan (Barlag tapgyry)'],
    variants: ['SWiFT Demonstrator', 'Ghatak Full-Scale'],
    timeline: [
      { year: '2022', event: 'SWiFT demonstratory ilkinji awtonom uçuşyny amala aşyrdy.' },
    ],
    sources: [
      { title: 'DRDO Autonomous Flying Wing Test', publisher: 'Press Information Bureau India', url: 'https://pib.gov.in' },
    ],
  },
  {
    id: 'drdo-nishant',
    name: 'DRDO Nishant',
    country: 'Hindistan',
    manufacturer: 'ADE / DRDO',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/drdo-nishant.jpg',
    firstFlight: '1996',
    wingspan: '6.6 m',
    endurance: '4.5 sagat',
    ceiling: '3,600 m',
    summary:
      'Gidropnewmatik katapultadan uçýan we uçuş-gonuş zolagyna mätäç bolmadyk hindi taktiki razwedka drony.',
    developmentHistory:
      'Hindistan Goşuny üçin ýerli gurluşda işlenip düzüldi we paraşýut hem-de howa ýassygy bilen gonýar.',
    documentedPurpose:
      'Gury ýer meýdanlarynyň gözegçiligi, artilleriýa korrektsiýasy we deňiz-kenarýaka monitoringi.',
    technologyDescription:
      '55 at güýçli Wankel hereketlendirijisi, elektro-optiki/IR sensor we katapulta uçuşy.',
    operators: ['Hindistan Goşuny'],
    variants: ['Nishant', 'Panchi (tekerli wariant)'],
    timeline: [
      { year: '1996', event: 'Ilkinji synag uçuşy.' },
      { year: '2011', event: 'Hindistan Goşunyna resmi tabşyryldy.' },
    ],
    sources: [
      { title: 'DRDO Nishant Profile', publisher: 'DRDO India', url: 'https://www.drdo.gov.in' },
    ],
  },
  {
    id: 'drdo-lakshya',
    name: 'DRDO Lakshya (Reaktiw Nyşana UUA)',
    country: 'Hindistan',
    manufacturer: 'ADE / DRDO & HAL',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/drdo-lakshya.jpg',
    firstFlight: '1985',
    wingspan: '3.0 m',
    endurance: '45+ minut',
    ceiling: '9,000 m',
    summary:
      'Howa gorag we raketa ulgamlaryny türgenleşdirmek üçin döredilen ýokary tizlikli reaktiw nyşana UUA-sy.',
    developmentHistory:
      'Hindistanyň Ýaragly Güýçleri üçin HAL kärhanasy tarapyndan seriýalaşdyrylan köp gezek ulanylýan platforma.',
    documentedPurpose:
      'Howadan-howa we ýerden-howa gorag türgenleşiginde haýsy-da bolsa bir nyşana uçar roluny ýerine ýetirmek.',
    technologyDescription:
      'PTAE-7 turbojet hereketlendirijisi, iki sany tirkelýän nyşana kapsulasy we deňze paraşýutly gonuş.',
    operators: ['Hindistan (Harby Howa, Deňiz we Gury ýer güýçleri)'],
    variants: ['Lakshya-1', 'Lakshya-2 (pes belentlik)'],
    timeline: [
      { year: '1985', event: 'Ilkinji uçuş.' },
      { year: '2000', event: 'Lakshya-1 resmi ulanyşa girizildi.' },
    ],
    sources: [
      { title: 'Lakshya Target Drone Datasheet', publisher: 'DRDO India', url: 'https://www.drdo.gov.in' },
    ],
  },

  // ===================== GÜNORTA KOREÝA (3) =====================
  {
    id: 'kai-kus-fs',
    name: 'Korean Air KUS-FS (MUAV)',
    country: 'Günorta Koreýa',
    manufacturer: 'Korean Air Aerospace Division / ADD',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/kai-kus-fs.jpg',
    firstFlight: '2012',
    wingspan: '25.0 m',
    endurance: '24+ sagat',
    ceiling: '13,000 m',
    summary:
      'Ýokary belentlikde gözegçilik we SAR radar monitoringi üçin döredilen günorta koreýaly MALE UUA-sy.',
    developmentHistory:
      'Koreýanyň Goranmak Ösüş Agentligi (ADD) bilen bilelikde 2006-njy ýyldan bäri işlenip düzüldi.',
    documentedPurpose:
      'Koreýa ýarymadasynda uzak aralykly elektron we optiki gözegçilik.',
    technologyDescription:
      '1,200 at güýçli turboprop hereketlendirijisi, SAR radary we uzyn kompozit ganatlar.',
    operators: ['Günorta Koreýa'],
    variants: ['KUS-FS (MUAV)'],
    timeline: [
      { year: '2012', event: 'Ilkinji prototip synagy.' },
      { year: '2024', event: 'Seriýaly önümçilik şertnamasy başlandy.' },
    ],
    sources: [
      { title: 'KUS-FS MUAV Overview', publisher: 'Korean Air Aerospace', url: 'https://aerospace.koreanair.com' },
    ],
  },
  {
    id: 'kai-rq-101',
    name: 'KAI RQ-101 Songgolmae (Night Intruder 300)',
    country: 'Günorta Koreýa',
    manufacturer: 'Korea Aerospace Industries (KAI) / ADD',
    category: 'Razwedka UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/kai-rq-101.jpg',
    firstFlight: '1997',
    wingspan: '6.4 m',
    endurance: '6 sagat',
    ceiling: '4,500 m',
    summary:
      'Günorta Koreýa tarapyndan doly öz içinde taslanyp döredilen ilkinji operasion korpus derejeli harby gözegçilik UUA-sy.',
    developmentHistory:
      '1990-njy ýyllarda ADD we KAI tarapyndan işlenip düzülip, 2002-nji ýyldan bäri Günorta Koreýa Goşunynda ulanylýar.',
    documentedPurpose:
      'Demilitarizirlenen zolagyň töwereginde gündiz-gije howa gözegçiligi we kartalaşdyryş.',
    technologyDescription:
      'Porşenli itekleýji hereketlendiriji, iki balkaly guýruk we FLIR termiki kamera.',
    operators: ['Günorta Koreýa Goşuny'],
    variants: ['RQ-101 Songgolmae'],
    timeline: [
      { year: '2002', event: 'Resmi harby ulanyşa kabul edildi.' },
    ],
    sources: [
      { title: 'RQ-101 Songgolmae Technical Profile', publisher: 'KAI / DAPA', url: 'https://www.koreaaero.com' },
    ],
  },
  {
    id: 'ucon-remoeye',
    name: 'UCON System RemoEye-002B',
    country: 'Günorta Koreýa',
    manufacturer: 'UCON System',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/ucon-remoeye.jpg',
    firstFlight: '2011',
    wingspan: '1.8 m',
    endurance: '60 minut',
    ceiling: '2,000 m',
    summary:
      'Elden ýa-da katapultadan uçup bilýän, günorta koreýaly batalýon derejeli ykjam elektrik razwedka drony.',
    developmentHistory:
      'UCON System tarapyndan gury ýer we deňiz pyýada bölümleri üçin işlenip düzüldi.',
    documentedPurpose:
      'Ýakyn aralykdan taktiki gözegçilik we halas ediş işlerine goldaw.',
    technologyDescription:
      'Sessiz elektrik motor, çalşylýan batareýa we awtomatiki gonuş howa ýassygy.',
    operators: ['Günorta Koreýa', 'BAE'],
    variants: ['RemoEye-002B', 'RemoEye-006'],
    timeline: [
      { year: '2012', event: 'Günorta Koreýa goşunyna tabşyryldy.' },
    ],
    sources: [
      { title: 'RemoEye-002B Tactical UAV', publisher: 'UCON System', url: 'https://www.uconsystem.com' },
    ],
  },

  // ===================== BEÝLEKILER (7: Şwesiýa, Kanada, Awstraliýa, Awstriýa, Polşa, Italiýa) =====================
  {
    id: 'saab-skeldar-v200',
    name: 'Saab Skeldar V-200 (Şwesiýa)',
    country: 'Beýlekiler',
    manufacturer: 'UMS Skeldar (Şwesiýa / Şweýsariýa)',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/saab-skeldar-v200.jpg',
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
    name: 'Teledyne FLIR SkyRanger R60 / R70 (Kanada)',
    country: 'Beýlekiler',
    manufacturer: 'Teledyne FLIR / Aeryon (Kanada)',
    category: 'Köp rotorly UUA',
    silhouette: 'multirotor',
    imageUrl: '/src/assets/images/uavs/sky-ranger-r70.jpg',
    firstFlight: '2013 / 2018',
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
      'IP54 howa goragy, 40 km/sag şemala durnuklylyk, modully kamera ýüki we bortda obýekt tanamak.',
    operators: ['Kanada', 'Ýaponiýa (JGSDF)', 'Birnäçe Ýewropa halas ediş gulluklary'],
    variants: ['R60', 'R70', 'R80D SkyRaider'],
    timeline: [
      { year: '2013', event: 'SkyRanger R60 resmi tanyşdyrylyşy.' },
      { year: '2018', event: 'R70 täzelenen warianty çykaryldy.' },
    ],
    sources: [
      { title: 'SkyRanger R70 Datasheet', publisher: 'Teledyne FLIR', url: 'https://www.flir.com' },
    ],
  },
  {
    id: 'mq-28-ghost-bat',
    name: 'Boeing MQ-28 Ghost Bat (Awstraliýa)',
    country: 'Beýlekiler',
    manufacturer: 'Boeing Australia / RAAF',
    category: 'Söweşjeň uçarmansyz uçar',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/mq-28-ghost-bat.jpg',
    firstFlight: '2021',
    wingspan: '7.3 m',
    endurance: '3,700 km aralyk',
    ceiling: '12,000 m+',
    summary:
      'Awstraliýa Patyşa Howa Güýçleri (RAAF) üçin döredilen reaktiw emeli aň goldawly kömekçi söweşjeň UUA.',
    developmentHistory:
      'Awstraliýanyň 50 ýyldan gowrak wagt bäri ýurduň içinde taslanan we öndürilen ilkinji söweşjeň harby uçarydyr.',
    documentedPurpose:
      'Pilotly E-7A Wedgetail we F/A-18 uçarlarynyň öňünde gözegçilik hem-de elektron gorag üpjün etmek.',
    technologyDescription:
      'Çalşylýan modulýar burun bölümi, reaktiw hereketlendiriji we emeli aň esasly toparlaýyn nawigasiýa.',
    operators: ['Awstraliýa (RAAF)'],
    variants: ['MQ-28A Block 1', 'MQ-28A Block 2'],
    timeline: [
      { year: '2021', event: 'Woomera poligonynda ilkinji synag uçuşy.' },
      { year: '2024', event: 'Block 2 täzelenen prototipler tabşyryldy.' },
    ],
    sources: [
      { title: 'MQ-28 Ghost Bat Factsheet', publisher: 'Royal Australian Air Force', url: 'https://www.airforce.gov.au' },
    ],
  },
  {
    id: 'schiebel-camcopter',
    name: 'Schiebel Camcopter S-100 (Awstriýa)',
    country: 'Beýlekiler',
    manufacturer: 'Schiebel Elektronische Geräte GmbH (Awstriýa)',
    category: 'VTOL UUA',
    silhouette: 'vtol',
    imageUrl: '/src/assets/images/uavs/schiebel-camcopter.jpg',
    firstFlight: '2005',
    wingspan: '3.4 m rotor diametri',
    endurance: '6–10 sagat',
    ceiling: '5,500 m',
    summary:
      'Dünýäniň onlarça deňiz güýçleri we EMSA tarapyndan gämilerden uçurylýan meşhur awstriýaly dikuçar UUA-sy.',
    developmentHistory:
      '2003–2005-nji ýyllarda Wenada işlenip düzülip, deňiz gämi palubalary üçin halkara standarta öwrüldi.',
    documentedPurpose:
      'Deňiz üstünde gözegçilik, nebit dökülmelerini anyklamak, gözleg-halas ediş we serhet goragy.',
    technologyDescription:
      'Diamond Wankel 55 at güýçli hereketlendirijisi, karbon-titan rotorly korpus we takyk harpun/tros gonuş ulgamy.',
    operators: ['Awstraliýa', 'Fransiýa', 'Germaniýa', 'Italiýa', 'BAE', 'EMSA (ÝB)'],
    variants: ['S-100', 'S-100 Heavy Fuel'],
    timeline: [
      { year: '2005', event: 'Ilkinji awtonom synag uçuşy.' },
      { year: '2018', event: 'Ýewropa Deňiz Howpsuzlygy Agentligi (EMSA) bilen giňden ulanyldy.' },
    ],
    sources: [
      { title: 'Camcopter S-100 Product Datasheet', publisher: 'Schiebel', url: 'https://schiebel.net' },
    ],
  },
  {
    id: 'wb-flyeye',
    name: 'WB Electronics FlyEye (Polşa)',
    country: 'Beýlekiler',
    manufacturer: 'WB Group (Polşa)',
    category: 'Razwedka UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/wb-flyeye.jpg',
    firstFlight: '2010',
    wingspan: '3.6 m',
    endurance: '2.5–3 sagat',
    ceiling: '3,500 m',
    summary:
      'Elden uçurylýan we ýokary berk göwreli polşaly elektrik taktiki gözegçilik UUA-sy.',
    developmentHistory:
      'Polşanyň WB Group kärhanasy tarapyndan Flytronic bilen bilelikde işlenip düzülip, Polşa we Ukraina goşunlarynda giňden ulanylýar.',
    documentedPurpose:
      'Çylşyrymly radio-elektron şertlerde gündiz-gije howa gözegçiligi we artilleriýa korrektsiýasy.',
    technologyDescription:
      'Ses derejesi pes elektrik motor, göwräniň aşagyndaky iki kanally EO/IR kamera we epilenýän ganat.',
    operators: ['Polşa', 'Ukraina'],
    variants: ['FlyEye v3.0', 'FlyEye v3.6'],
    timeline: [
      { year: '2010', event: 'Polşa goşunyna resmi tabşyryldy.' },
      { year: '2023', event: 'Täzelenen FlyEye 3.6 warianty tanyşdyryldy.' },
    ],
    sources: [
      { title: 'FlyEye Mini UAV System', publisher: 'WB Group', url: 'https://www.wbgroup.pl' },
    ],
  },
  {
    id: 'wb-warmate',
    name: 'WB Electronics Warmate (Polşa)',
    country: 'Beýlekiler',
    manufacturer: 'WB Group (Polşa)',
    category: 'Garaşýan ok-däri UUA',
    silhouette: 'swept',
    imageUrl: '/src/assets/images/uavs/wb-warmate.jpg',
    firstFlight: '2014',
    wingspan: '1.6 m',
    endurance: '70 minut',
    ceiling: '3,000 m',
    summary:
      'Pnewmatik turbadan uçurylýan we awtomatiki gözleg režimli polşaly garaşýan uçarmansyz apparat.',
    developmentHistory:
      'WB Group tarapyndan 2014-nji ýyldan bäri öndürilip, NATO ýurtlaryna we eksport hyzmatdaşlaryna satylýar.',
    documentedPurpose:
      'Taktiki gözegçilik we bir gezeklik takyk ulgam hökmünde öwrenilýär.',
    technologyDescription:
      'Elektrik itekleýji motor, çalşylýan burun moduly we gündiz/termiki kamera.',
    operators: ['Polşa', 'Ukraina', 'BAE', 'Hindistan'],
    variants: ['Warmate 1', 'Warmate 3'],
    timeline: [
      { year: '2016', event: 'MSPO sergisinde resmi görkeziliş.' },
      { year: '2017', event: 'Polşa goşuny tarapyndan resmi kabul edildi.' },
    ],
    sources: [
      { title: 'Warmate Loitering System', publisher: 'WB Group', url: 'https://www.wbgroup.pl' },
    ],
  },
  {
    id: 'selex-falco',
    name: 'Leonardo / Selex ES Falco (Italiýa)',
    country: 'Beýlekiler',
    manufacturer: 'Leonardo (ozalky Selex ES, Italiýa)',
    category: 'MALE UUA',
    silhouette: 'male',
    imageUrl: '/src/assets/images/uavs/selex-falco.jpg',
    firstFlight: '2003',
    wingspan: '7.2 m (Falco EVO: 12.5 m)',
    endurance: '14–20 sagat',
    ceiling: '6,000 m',
    summary:
      'BMG-niň parahatçylygy goraýjy missiýalarynda we deňiz patrulynda giňden ulanylan italýan orta belentlik UUA-sy.',
    developmentHistory:
      'Italiýanyň Galileo Avionica / Leonardo kärhanasy tarapyndan döredildi we Falco EVO ulaldylan görnüşine ösdürildi.',
    documentedPurpose:
      'Gumanitar we parahatçylygy goraýjy gözegçilik (BMG MONUSCO), serhet we deňiz monitoringi.',
    technologyDescription:
      'Iki balkaly guýruk, PicoSAR radary, EOST-46 elektro-optiki kamera we awtonom uçuş-gonuş ulgamy.',
    operators: ['Italiýa', 'BMG (MONUSCO)', 'Iordaniýa', 'Pakistan', 'Saud Arabystany'],
    variants: ['Falco', 'Falco EVO', 'Falco Xplorer'],
    timeline: [
      { year: '2003', event: 'Ilkinji synag uçuşy.' },
      { year: '2013', event: 'BMG tarapyndan Afrika parahatçylyk missiýasynda ulanyldy.' },
    ],
    sources: [
      { title: 'Falco EVO Tactical RPAS', publisher: 'Leonardo', url: 'https://www.leonardo.com' },
    ],
  },
];
