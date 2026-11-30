import type { Course } from '../types/uav';

export const SEED_ACADEMY_COURSES: Course[] = [
  {
    id: 'uav-fundamentals',
    slug: 'uav-fundamentals',
    title: '1. UUA Esaslary (UAV Fundamentals)',
    category: 'Esaslar',
    level: 'Başlangyç',
    durationHours: 2.0,
    imageUrl: '/src/assets/images/hero_aerospace_hangar_1796015921589.jpg',
    diagramType: 'uav-anatomy',
    description:
      'Uçarmansyz uçuş apparatlarynyň taryhy, toparlanyşy, aerodinamiki esaslary we raýat ulanyş ugurlary.',
    linkedMissionId: 'basic-flight',
    lessons: [
      {
        id: 'uf-1',
        title: 'UUA näme we nähili toparlara bölünýär?',
        durationMinutes: 15,
        summary: 'Köp rotorly, bütin ganatly we VTOL platformalarynyň esasy tapawutlary.',
        content: [
          'Uçarmansyz Uçuş Apparaty (UUA) — bortunda adam piloty bolmazdan, uzakdan dolandyrylýan ýa-da awtonom uçuş ýerine ýetirýän howa gämisi ulgamydyr.',
          'Aerodinamiki görnüşine görä UUA-lar üç esasy topara bölünýär: köp rotorly (multirotor), bütin ganatly (fixed-wing) we dik uçuş-gonuşly (VTOL) gibrid apparatlar.',
          'Köp rotorly dronlar ýerde asuda durup (hover) we dar meýdançadan uçup bilýär, bütin ganatly apparatlar bolsa uzak aralyga we energiýa tygşytlylygyna niýetlenendir.',
        ],
        keyTakeaways: [
          'Kwadrokopterler manýewr we asuda durmak üçin amatlydyr.',
          'Bütin ganatly dronlar uzak wagtlap uçuş (endurance) üçin ulanylýar.',
          'VTOL ulgamlary ikisiniň artykmaçlyklaryny birleşdirýär.',
        ],
        diagramType: 'uav-anatomy',
        diagramCaption: 'Köp rotorly we bütin ganatly UUA-laryň esasy gurluş deňeşdirmesi.',
      },
      {
        id: 'uf-2',
        title: 'Aerodinamika: Göteriji güýç we dartgynlyk',
        durationMinutes: 20,
        summary: 'Pärwaneleriň aýlanma tizliginiň we hüjüm burçunyň uçuşa täsiri.',
        content: [
          'Kwadrokopterde dört pärwanäniň ikisi sagat diliniň ugruna (CW), ikisi bolsa garşylykly ugra (CCW) aýlanýar. Bu aýlaw momentini (torque) deňagramly saklaýar.',
          'Ähli dört motoryň tizligi deň artdyrylanda apparat ýokary galýar; öňki we yzky motorlaryň tizligini üýtgetmek bilen pitch (öňe-yza) hereketi döredilýär.',
        ],
        keyTakeaways: [
          'CW we CCW pärwaneleri garşylykly aýlanyp, korpusyň öwrülmeginiň öňüni alýar.',
          'Göteriji güýç (Thrust) dronyň agramyndan uly bolanda uçuş başlanýar.',
        ],
        diagramType: 'propulsion-lift',
        diagramCaption: 'Kwadrokopteriň CW/CCW pärwane aýlanyşy we göteriji güýç paýlanyşy.',
      },
      {
        id: 'uf-3',
        title: 'Uçuşdan öňki barlag (Pre-flight Checklist)',
        durationMinutes: 15,
        summary: 'Her uçuşdan öň howpsuzlygy kepillendirýän standart ädimler.',
        content: [
          'Her uçuşdan öň batareýanyň zarýady (100%), pärwaneleriň jaýrykly däldigi, IMU kalibrasiýasy we azyndan 10+ GNSS hemra signallary barlanylmalydyr.',
          'Şemal tizliginiň we uçuş zolagyndaky päsgelçilikleriň (elektrik geçirijiler, binalar) öňünden öwrenilmegi hökmanydyr.',
        ],
        keyTakeaways: [
          'Pärwaneleriň berkidilişini her uçuşdan öň eliňiz bilen barlaň.',
          'GNSS we kompas (magnetometr) sazlaşygyny açyk meýdanda tassyklaň.',
        ],
        diagramType: 'flight-controller',
        diagramCaption: 'Uçuşdan öňki sensor we energiýa barlag aýlawy.',
      },
    ],
    quiz: [
      {
        id: 'uf-q1',
        question: 'Kwadrokopterde näme üçin iki pärwane CW, iki pärwane bolsa CCW ugra aýlanýar?',
        options: [
          'Diňe batareýany tygşytlamak üçin',
          'Aýlaw momentini (torque) deňagramly saklamak üçin',
          'Kamera suratlaryny aýdyňlaşdyrmak üçin',
        ],
        correctIndex: 1,
        explanation: 'Garşylykly aýlanyş dronyň öz okunyň daşynda gözegçiliksiz öwrülmeginiň öňüni alýar.',
      },
      {
        id: 'uf-q2',
        question: 'Haýsy UUA görnüşi uçuş-gonuş zolagy bolmazdan dik galyp, uzak aralyga ganat bilen uçup bilýär?',
        options: ['VTOL (Gibrid)', 'Diňe köp rotorly', 'Planer'],
        correctIndex: 0,
        explanation: 'VTOL platformalary dik uçuş rotorlaryny we gorizontal ganat uçuşyny birleşdirýär.',
      },
      {
        id: 'uf-q3',
        question: 'Uçuşdan öňki barlagda iň möhüm ädim haýsy?',
        options: [
          'Batareýany, pärwaneleri we GNSS signalyny barlamak',
          'Diňe kamera reňkini saýlamak',
          'Şemal tizligini äsgermezlik etmek',
        ],
        correctIndex: 0,
        explanation: 'Howpsuz uçuş üçin mehaniki bitewilik, batareýa we nawigasiýa signallary hökman barlanmalydyr.',
      },
    ],
  },
  {
    id: 'drone-anatomy',
    slug: 'drone-anatomy',
    title: '2. Dronyň Gurluşy (Drone Anatomy)',
    category: 'Esaslar',
    level: 'Başlangyç',
    durationHours: 1.5,
    diagramType: 'uav-anatomy',
    description:
      'Karkas (frame), PDB güýç paýlaýjy platasy, ESC tizlik dolandyryjylary, motorlar we peýdaly ýük modullary.',
    linkedMissionId: 'takeoff-landing',
    lessons: [
      {
        id: 'da-1',
        title: 'Karkas materiallary we geometriýa',
        durationMinutes: 15,
        summary: 'Uglerod süýümi (Carbon Fiber) we kompozit konstruksiýalar.',
        content: [
          'Uglerod süýümi (CF) ýeňilligi we ýokary berkligi sebäpli häzirki zaman kwadrokopter karkaslarynda esasy materialdyr.',
          'X-görnüşli we H-görnüşli karkaslar motorlaryň arasyndaky deňagramlylygy we kamera görnüş burçuny kesgitleýär.',
        ],
        keyTakeaways: [
          'Karkasyň titremäni peseltmegi IMU sensorlarynyň takyk işlemegi üçin möhümdir.',
          'Uglerod süýümi elektrik geçiriji bolup bilýändigi sebäpli izolýasiýa üns berilmelidir.',
        ],
        diagramType: 'uav-anatomy',
        diagramCaption: 'Kwadrokopteriň esasy mehaniki we elektron bölekleri.',
      },
      {
        id: 'da-2',
        title: 'PDB, ESC we Güýç Ulgamy',
        durationMinutes: 20,
        summary: 'Batareýadan motorlara çenli tok akymynyň sazlaşygy.',
        content: [
          'PDB (Power Distribution Board) ýokary tokly batareýa energiýasyny dört sany ESC (Electronic Speed Controller) modulyna paýlaýar.',
          'ESC uçuş dolandyryjysyndan gelýän DShot/PWM signallaryna görä motorlara berilýän üç fazaly toky sazlaýar.',
        ],
        keyTakeaways: [
          'ESC tizligi milli-sekunt derejesinde üýtgedip bilýär.',
          'BEC (Battery Eliminator Circuit) pes woltly (5V/12V) awionikany iýmitlendirýär.',
        ],
        diagramType: 'flight-controller',
        diagramCaption: 'Batareýa → PDB/ESC → Motor energiýa we signal zynjyry.',
      },
    ],
    quiz: [
      {
        id: 'da-q1',
        question: 'ESC (Electronic Speed Controller) näme işi ýerine ýetirýär?',
        options: [
          'GPS hemralaryny gözleýär',
          'Uçuş dolandyryjysynyň buýrugyna görä motoryň aýlanma tizligini sazlaýar',
          'Wideo şekilleri ýazga alýar',
        ],
        correctIndex: 1,
        explanation: 'ESC uçuş dolandyryjysynyň signalyny üç fazaly motor güýjüne öwürýär.',
      },
      {
        id: 'da-q2',
        question: 'Näme üçin karkasda uglerod süýümi giňden ulanylýar?',
        options: ['Agramy ýeňil we gatylygy ýokary', 'Aňsat ereýär', 'Radiotolkunlary güýçlendirýär'],
        correctIndex: 0,
        explanation: 'Uglerod süýümi iň ýokary berklik-agram gatnaşygyny berýär.',
      },
    ],
  },
  {
    id: 'flight-controllers',
    slug: 'flight-controllers',
    title: '3. Uçuş Dolandyryjylary (Flight Controllers)',
    category: 'Awionika',
    level: 'Orta',
    durationHours: 2.5,
    imageUrl: '/src/assets/images/tech_flight_controller_1796015922874.jpg',
    diagramType: 'flight-controller',
    description:
      'PID dolandyryş algoritmleri, PX4/ArduPilot arhitekturasy we real wagtly uçuş stabilizasiýasy.',
    linkedMissionId: 'flight-orientation',
    lessons: [
      {
        id: 'fc-1',
        title: 'PID Dolandyryş Aýlawy',
        durationMinutes: 25,
        summary: 'Proportional, Integral we Derivative koeffisiýentleriniň uçuşa täsiri.',
        content: [
          'PID (Proportional–Integral–Derivative) algoritmi operatoryň islän burçy bilen IMU-nyň ölçeýän hakyky burçunyň arasyndaky ýalňyşlygy nola ýakynlaşdyrýar.',
          'Ýokary P baha drony çalasyn edýär ýöne yrgyldy (oscillation) döredip biler; D bolsa şol yrgyldyny ýumşadýar.',
        ],
        keyTakeaways: [
          'P — dessine reaksiýa güýji.',
          'I — uzak möhletli şemal ýa-da agyrlyk deňsizligini düzediş.',
          'D — aşa öwrülmegiň öňüni alýan tormozlaýjy täsir.',
        ],
        diagramType: 'flight-controller',
        diagramCaption: 'Giriş signaly → PID sazlaýjy → ESC/Motor → IMU yzyna gaýdyş aýlawy.',
      },
      {
        id: 'fc-2',
        title: 'Uçuş Režimleri (Stabilized, AltHold, Loiter, Auto)',
        durationMinutes: 20,
        summary: 'Dürli awtonomlyk derejelerinde uçuş dolandyryjysynyň işi.',
        content: [
          'Stabilized/Angle režiminde stik goýberilende dron gorizontal ýagdaýa gaýdýar. AltHold barometr bilen belentligi saklaýar.',
          'Loiter/Position režiminde GNSS + IMU bilelikde drony ýerde bir nokatda asuda saklaýar.',
        ],
        keyTakeaways: [
          'Öwreniş režimi täze pilotlar üçin belentlik we burç çäklendirmesini berýär.',
        ],
        diagramType: 'imu-axes',
        diagramCaption: 'Pitch, Roll we Yaw burçlarynyň awtomatiki deňagramlaşdyrylyşy.',
      },
    ],
    quiz: [
      {
        id: 'fc-q1',
        question: 'PID sazlamasynda D (Derivative) näme wezipe ýerine ýetirýär?',
        options: [
          'Batareýany zarýadlaýar',
          'P täsirinden döreýän aşa yrgyldyny (overshoot) ýumşadýar',
          'GPS antennasyny öçürýär',
        ],
        correctIndex: 1,
        explanation: 'D komponenti üýtgeýiş tizligine garşy tormozlaýjy güýç döredip, stabilizasiýany ýumşadýar.',
      },
      {
        id: 'fc-q2',
        question: 'AltHold režimi belentligi saklamak üçin esasan haýsy sensora daýanýar?',
        options: ['Barometr', 'Termiki kamera', 'Bluetooth'],
        correctIndex: 0,
        explanation: 'Barometr howa basyşynyň üýtgemegi boýunça belentligi ölçeýär.',
      },
    ],
  },
  {
    id: 'imu-and-sensors',
    slug: 'imu-and-sensors',
    title: '4. IMU we Sensorlar',
    category: 'Awionika',
    level: 'Orta',
    durationHours: 2.0,
    diagramType: 'imu-axes',
    description:
      'Giroskop, akselerometr, magnetometr we barometr sensorlarynyň fizikasy hem-de kalibrasiýasy.',
    linkedMissionId: 'flight-orientation',
    lessons: [
      {
        id: 'imu-1',
        title: '6-DOF IMU: Giroskop we Akselerometr',
        durationMinutes: 20,
        summary: 'Burç tizligini we çyzykly tizlenmäni ölçemek.',
        content: [
          'MEMS giroskop sekuntda näçe gradus öwrülilýändigini ölçeýär, ýöne wagtyň geçmegi bilen azajyk gyşarma (drift) berýär.',
          'Akselerometr Ýeriň dartgynlyk merkezini kesgitläp, giroskopyň gyşarmasyny kompensirlemäge kömek edýär.',
        ],
        keyTakeaways: [
          'Giroskop çalt burç üýtgeşmeleri üçin örän takykdyr.',
          'Akselerometr vibrasiýa duýgur bolany üçin filtrlenýär.',
        ],
        diagramType: 'imu-axes',
        diagramCaption: 'X (Roll), Y (Pitch) we Z (Yaw) okly IMU koordinata ulgamy.',
      },
      {
        id: 'imu-2',
        title: 'Magnetometr we Barometr',
        durationMinutes: 15,
        summary: 'Kompas ugruny we howa basyşyny takyklaşdyrmak.',
        content: [
          'Magnetometr Demirgazyk ugruny tapýar, ýöne ýokary tokly kabellerden daşda gurnalmalydyr.',
          'Barometr her 10 metr belentlikde basyşyň peselmegini ölçäp, dik tizligi sazlaýar.',
        ],
        keyTakeaways: ['Demir gurluşlaryň ýanynda kompas kalibrasiýasyny etmäň.'],
        diagramType: 'flight-controller',
        diagramCaption: 'Kalman filtrinde sensorlaryň birleşdirilişi.',
      },
    ],
    quiz: [
      {
        id: 'imu-q1',
        question: 'Giroskop nämäni ölçeýär?',
        options: ['Howa basyşyny', 'Burç aýlanma tizligini (°/s)', 'Batareýanyň temperaturasyny'],
        correctIndex: 1,
        explanation: 'Giroskop X, Y, Z oklary boýunça burç tizligini ölçeýär.',
      },
    ],
  },
  {
    id: 'gps-fundamentals',
    slug: 'gps-fundamentals',
    title: '5. GPS we GNSS Esaslary',
    category: 'Awionika',
    level: 'Başlangyç',
    durationHours: 1.5,
    diagramType: 'gps-trilateration',
    description:
      'Hemra nawigasiýa ulgamlary (GPS, GLONASS, Galileo), HDOP we RTK santimetr takyklygy.',
    linkedMissionId: 'mapping-survey',
    lessons: [
      {
        id: 'gps-1',
        title: 'Trilaterasiýa we 4 Hemra Kadasy',
        durationMinutes: 20,
        summary: 'Wagt gijikmesi arkaly aralygy hasaplamak.',
        content: [
          'Her GNSS hemrasy takyk atom sagady arkaly radio signal iberýär. Kabul ediji signalyň gelme wagtyna görä aralygy hasaplaýar.',
          '3D giňişlikde (X, Y, Z) we sagat ýalňyşlygyny düzetmek üçin azyndan 4 hemra bilen baglanyşyk zerurdyr.',
        ],
        keyTakeaways: [
          'HDOP pes bolsa (< 1.2), hemra ýerleşişi gowudyr.',
          'Köp zolakly L1/L5 kabul edijiler şäher arasyndaky şöhle gaýtmalaryny azaldýar.',
        ],
        diagramType: 'gps-trilateration',
        diagramCaption: 'Dört hemradan gelýän aralyk sferalarynyň kesişmesi.',
      },
    ],
    quiz: [
      {
        id: 'gps-q1',
        question: '3D pozisiýa we wagt düzedişi üçin iň az näçe GNSS hemrasy gerek?',
        options: ['2 hemra', '4 hemra', '1 hemra'],
        correctIndex: 1,
        explanation: '3 giňişlik koordinatasy we 1 sagat näbelliligi üçin 4 hemra zerur.',
      },
    ],
  },
  {
    id: 'navigation-fundamentals',
    slug: 'navigation-fundamentals',
    title: '6. Nawigasiýa Esaslary (Navigation)',
    category: 'Awionika',
    level: 'Orta',
    durationHours: 2.0,
    diagramType: 'gps-trilateration',
    description:
      'Waypoint marşrutlary, Giňeldilen Kalman Filtri (EKF), Geofencing we RTH (Return to Home) algoritmleri.',
    linkedMissionId: 'basic-flight',
    lessons: [
      {
        id: 'nav-1',
        title: 'EKF we Waypoint Uçuş Meýilnamasy',
        durationMinutes: 25,
        summary: 'Nokatlaryň arasynda tekiz traýektoriýa we şemal kompensasiýasy.',
        content: [
          'Awtopilot berlen geografik nokatlaryň (Lat, Lon, Alt) arasynda ýer tizligini we şemaly hasaba alyp uçýar.',
          'RTH (Başlangyç nokada gaýtmak) işledilende dron ilki howpsuz belentlige galýar, soňra gonuş meýdançasyna dolanýar.',
        ],
        keyTakeaways: ['RTH belentligini töwerekdäki iň beýik binadan ýokary belläň.'],
        diagramType: 'gps-trilateration',
        diagramCaption: 'Waypoint traýektoriýasy we RTH howpsuzlyk belentligi.',
      },
    ],
    quiz: [
      {
        id: 'nav-q1',
        question: 'RTH (Return to Home) işledilende ilki näme üçin dron belentlige galýar?',
        options: [
          'Päsgelçiliklerden (bina, agaç) ýokardan geçmek üçin',
          'Kamerany öçürmek üçin',
          'Şemaly güýçlendirmek üçin',
        ],
        correctIndex: 0,
        explanation: 'Howpsuz gaýdyş belentligi ýoldaky päsgelçiliklere urulmagyň öňüni alýar.',
      },
    ],
  },
  {
    id: 'battery-safety',
    slug: 'battery-safety',
    title: '7. Batareýa Howpsuzlygy (LiPo / Li-Ion)',
    category: 'Howpsuzlyk',
    level: 'Başlangyç',
    durationHours: 1.5,
    diagramType: 'lipo-safety',
    description:
      'LiPo öýjükleriniň woltažy (3.0V–4.2V), C-reýtingi, balansly zarýad we saklaýyş düzgünleri.',
    linkedMissionId: 'emergency-simulation',
    lessons: [
      {
        id: 'bat-1',
        title: 'LiPo Öýjük Woltažy we C-Reýtingi',
        durationMinutes: 20,
        summary: '4S we 6S batareýalaryň energiýa häsiýetnamalary.',
        content: [
          'Bir LiPo öýjüginiň (1S) doly zarýady 4.20V, nominal woltažy 3.70V, howpsuz iň pes çägi bolsa 3.30V–3.50V aralygyndadyr.',
          '6S batareýa yzygider birikdirilen 6 öýjükden durup, doly zarýadda 25.2V berýär. 3.0V-dan aşak düşürmek batareýany zaýalaýar.',
        ],
        keyTakeaways: [
          'Uçuşdan soň batareýany saklamak üçin "Storage" (3.80V–3.85V/öýjük) režimini ulanyň.',
          'Çişen ýa-da deşilen LiPo batareýany hiç haçan ulanmaň.',
        ],
        diagramType: 'lipo-safety',
        diagramCaption: 'LiPo öýjük woltaž zolaklary: Doly (4.2V), Saklaýyş (3.8V), Kritik (<3.3V).',
      },
    ],
    quiz: [
      {
        id: 'bat-q1',
        question: '6S LiPo batareýanyň doly zarýadlanan ýagdaýdaky woltažy näçe?',
        options: ['12.6 V', '25.2 V', '48.0 V'],
        correctIndex: 1,
        explanation: '6 × 4.20 V = 25.2 V.',
      },
    ],
  },
  {
    id: 'motors-propellers',
    slug: 'motors-propellers',
    title: '8. Hereketlendirijiler we Pärwaneler',
    category: 'Esaslar',
    level: 'Orta',
    durationHours: 1.5,
    diagramType: 'propulsion-lift',
    description:
      'Brushless (BLDC) motorlaryň KV görkezijisi, stator/rotor ölçegleri we pärwane ädimi (pitch).',
    linkedMissionId: 'basic-flight',
    lessons: [
      {
        id: 'mp-1',
        title: 'BLDC Motor KV we Pärwane Saýlawy',
        durationMinutes: 20,
        summary: 'Ýokary KV kiçi pärwane, pes KV bolsa uly pärwane bilen nähili işleýär.',
        content: [
          'KV görkezijisi ýüksüz ýagdaýda her 1 wolta düşýän minutdaky aýlaw sanyny (RPM/V) görkezýär.',
          'Uly ýük göteriji we kartalaşdyryş dronlarynda pes KV (300–700 KV) motorlar bilen uly diametrli pärwaneler ýokary netijelilik berýär.',
        ],
        keyTakeaways: [
          'Uly pärwane + pes KV = uzak uçuş wagty.',
          'Pärwane balansy motor podşipniklerini we kamera şekilini goraýar.',
        ],
        diagramType: 'propulsion-lift',
        diagramCaption: 'Pärwane diametri, ädimi we aerodinamiki göteriji profil.',
      },
    ],
    quiz: [
      {
        id: 'mp-q1',
        question: 'Uzak uçuş wagty üçin köplenç haýsy utgaşma saýlanýar?',
        options: [
          'Pes KV motor we uly pärwane',
          'Örän ýokary KV motor we kiçi pärwane',
          'Pärwanesiz motor',
        ],
        correctIndex: 0,
        explanation: 'Uly pärwaneler pes aýlaw tizliginde has köp howa massasyny az energiýa bilen itekleýär.',
      },
    ],
  },
  {
    id: 'drone-maintenance',
    slug: 'drone-maintenance',
    title: '9. Dron Tehniki Hyzmaty',
    category: 'Howpsuzlyk',
    level: 'Başlangyç',
    durationHours: 1.5,
    diagramType: 'uav-anatomy',
    description:
      'Uçuş sagatlaryny hasaba almak, nurbatlary barlamak, motor arassalaýyş we programma üpjünçiligini täzelemek.',
    linkedMissionId: 'takeoff-landing',
    lessons: [
      {
        id: 'dm-1',
        title: 'Meýilnamalaýyn Tehniki Gözegçilik',
        durationMinutes: 20,
        summary: 'Her 10 we 50 uçuş sagadyndan soňky hyzmat tertibi.',
        content: [
          'Dronyň vibrasiýasy sebäpli nurbatlar gowşap biler; şonuň üçin metallara mavi Threadlocker (Loctite 243) ulanylýar.',
          'Motor podşipniklerindäki gum ýa-da tozan gysylan howa bilen arassalanýar, kamera linzasy bolsa mikrofiber bilen süpürilýär.',
        ],
        keyTakeaways: ['Her uçuşdan soň motorlaryň gyzgynlygyny we erkin aýlanyşyny barlaň.'],
        diagramType: 'uav-anatomy',
        diagramCaption: 'Tehniki hyzmatyň esasy barlag nokatlary.',
      },
    ],
    quiz: [
      {
        id: 'dm-q1',
        question: 'Vibrasiýa sebäpli metal nurbatlaryň gowşamazlygy üçin näme ulanylýar?',
        options: ['Ýelimli kagyz', 'Threadlocker (nurbat berkidiji)', 'Suw'],
        correctIndex: 1,
        explanation: 'Ýörite orta berklikdäki threadlocker nurbatlaryň öz-özünden açylmagynyň öňüni alýar.',
      },
    ],
  },
  {
    id: 'aerial-photography',
    slug: 'aerial-photography',
    title: '10. Howa Surata Alyş (Aerial Photography)',
    category: 'Sensorlar',
    level: 'Başlangyç',
    durationHours: 2.0,
    diagramType: 'cv-pipeline',
    description:
      'Ekspozisiýa üçburçlugy, ND filtrler, gimbal hereketleri we kinematografik uçuş traýektoriýalary.',
    linkedMissionId: 'aerial-photography',
    lessons: [
      {
        id: 'ap-1',
        title: 'Gimbal Dolandyryşy we Tekiz Hereket',
        durationMinutes: 20,
        summary: 'Orbit, Reveal we Fly-by uçuş görnüşleri.',
        content: [
          'Ýokary hilli howa wideosynda 180-gradus zatwar kadasy (frame rate-iň iki essesi: 30fps üçin 1/60s) we ND filtrler ulanylýar.',
          'Gözegçilik uçuşlarynda bir wagtda yaw we roll hereketini sazlamak arassa aýlaw (orbit) berýär.',
        ],
        keyTakeaways: ['Ýumşak stik sazlamasy (Expo) kadr titremesini azaldýar.'],
        diagramType: 'cv-pipeline',
        diagramCaption: '3-okly gimbal stabilizasiýa we optiki düşüriş zynjyry.',
      },
    ],
    quiz: [
      {
        id: 'ap-q1',
        question: 'Güneşli günde 1/60s zatwar tizligini saklamak üçin näme ulanylýar?',
        options: ['ND (Neutral Density) filtr', 'GPS antenna', 'Altimetr'],
        correctIndex: 0,
        explanation: 'ND filtr obýektiwe girýän artykmaç ýagtylygy azaldyp, tebigy hereket bulanmagyny berýär.',
      },
    ],
  },
  {
    id: 'mapping-photogrammetry',
    slug: 'mapping-photogrammetry',
    title: '11. Kartalaşdyryş we Fotogrammetriýa',
    category: 'Sensorlar',
    level: 'Orta',
    durationHours: 2.5,
    imageUrl: '/src/assets/images/academy_lidar_mapping_1796015922593.jpg',
    diagramType: 'lidar-scan',
    description:
      'Ortofoto kartalar, GSD ölçegi, surat üstüne düşme (Overlap 75%/70%) we 3D relýef modelleri.',
    linkedMissionId: 'mapping-survey',
    lessons: [
      {
        id: 'map-1',
        title: 'GSD we Overlap Hasaplamalary',
        durationMinutes: 25,
        summary: 'Takyk ortomosaik döretmek üçin uçuş belentligi we suratlaryň kesişmesi.',
        content: [
          'GSD (Ground Sample Distance) — bir piksele düşýän ýer ölçegidir (mysal üçin, 2 sm/piksel).',
          '3D model düzmek üçin öňe 75–80% we gapdala 65–75% surat üstüne düşmesi (overlap) talap edilýär.',
        ],
        keyTakeaways: [
          'Deň belentlikde paralel zolakly uçuş iň takyk netijäni berýär.',
          'GCP ýa-da RTK takyklygy birnäçe santimetre getirýär.',
        ],
        diagramType: 'lidar-scan',
        diagramCaption: 'Parallel zolakly (Grid) kartalaşdyryş we surat kesişmesi.',
      },
    ],
    quiz: [
      {
        id: 'map-q1',
        question: 'Fotogrammetriýada GSD nämäni aňladýar?',
        options: [
          'Batareýanyň agramyny',
          'Suratyň bir pikseline degişli hakyky ýer ölçegini (sm/px)',
          'Motoryň kuwwatyny',
        ],
        correctIndex: 1,
        explanation: 'GSD ýerdäki bir pikseliň näçe santimetr aralygy görkezýändigini kesgitleýär.',
      },
    ],
  },
  {
    id: 'computer-vision',
    slug: 'computer-vision',
    title: '12. Kompýuter Görüşi (Computer Vision)',
    category: 'Emeli Aň',
    level: 'Ýokary',
    durationHours: 3.0,
    diagramType: 'cv-pipeline',
    description:
      'Stereo çuňluk kartalary, optiki akym (Optical Flow), VSLAM we awtonom gonuş nyşanlary.',
    linkedMissionId: 'obstacle-awareness',
    lessons: [
      {
        id: 'cv-1',
        title: 'Stereo Kameralar we Päsgelçilikden Gaçyş',
        durationMinutes: 25,
        summary: 'Iki kameranyň arasyndaky tapawut (disparity) arkaly 3D aralyk ölçegi.',
        content: [
          'Iki sany bir wagtda işleýän kamera adam gözleri ýaly öňdäki obýektleriň arasyndaky aralygy hasaplaýar.',
          'VSLAM algoritmi GPS signallary bolmadyk ýerlerde (bina içi, köpri aşagy) öz ýerleşişini kesgitlemäge mümkinçilik berýär.',
        ],
        keyTakeaways: ['Stereo görüş ýeterlik ýagtylyk we tekstura talap edýär.'],
        diagramType: 'cv-pipeline',
        diagramCaption: 'Stereo kamera → Çuňluk kartasy → Päsgelçilikden gaçyş zynjyry.',
      },
    ],
    quiz: [
      {
        id: 'cv-q1',
        question: 'VSLAM tehnologiýasy haýsy ýagdaýda esasy artykmaçlyk berýär?',
        options: [
          'GPS signallary bolmadyk ýerlerde nawigasiýa etmekde',
          'Diňe batareýany zarýadlamakda',
          'Pärwaneleriň reňkini üýtgetmekde',
        ],
        correctIndex: 0,
        explanation: 'VSLAM kamera kadrlaryny ulanyp, GPS-siz gurşawda kartalaşdyrmak we ýerleşişi tapmak üçin işlenip düzülendir.',
      },
    ],
  },
  {
    id: 'ai-in-uavs',
    slug: 'ai-in-uavs',
    title: '13. UUA-da Emeli Aň (AI in UAVs)',
    category: 'Emeli Aň',
    level: 'Ýokary',
    durationHours: 3.0,
    diagramType: 'cv-pipeline',
    description:
      'Bortdaky neýron torlary, awtonom gözleg-halas ediş tanamasy we energiýa-netijeli marşrutlar.',
    linkedMissionId: 'search-and-rescue',
    lessons: [
      {
        id: 'ai-1',
        title: 'Edge AI: Bortda Real Wagtly Derňew',
        durationMinutes: 25,
        summary: 'Ýük maglumatlaryny ýere ibermän bortda seljermegiň ähmiýeti.',
        content: [
          'Gözleg-halas ediş işlerinde Emeli Aň modelleri termiki we RGB kadrlarda adam suduryny ýa-da kömek signallaryny derrew tapyp bilýär.',
          'Bu aragatnaşyk kanalynyň ýükini azaldýar we operatoryň reaksiýa wagtyny çaltlandyrýar.',
        ],
        keyTakeaways: ['Bortdaky Edge-AI pes gijikme we ýokary ygtybarlylyk berýär.'],
        diagramType: 'cv-pipeline',
        diagramCaption: 'Sensor → Edge NPU Neýron Tory → Operatora Duýduryş.',
      },
    ],
    quiz: [
      {
        id: 'ai-q1',
        question: 'Bortdaky Edge-AI hasaplamalarynyň esasy artykmaçlygy näme?',
        options: [
          'Maglumatlary ýere ibermän pes gijikme bilen netije bermek',
          'Dronyň agramyny iki esse artdyrmak',
          'Motory öçürmek',
        ],
        correctIndex: 0,
        explanation: 'Bortda gaýtadan işlemek aragatnaşyga garaşlylygy we gijikmäni azaldýar.',
      },
    ],
  },
  {
    id: 'thermal-cameras',
    slug: 'thermal-cameras',
    title: '14. Termiki Kameralar',
    category: 'Sensorlar',
    level: 'Orta',
    durationHours: 2.0,
    diagramType: 'thermal-spectrum',
    description:
      'Infra-gyzyl şöhlelenme, emissiýa (Emissivity) koeffisiýenti, radiometriýa we raýat inspeksiýa ulanylyşy.',
    linkedMissionId: 'search-and-rescue',
    lessons: [
      {
        id: 'th-1',
        title: 'LWIR Spektri we Radiometrik Ölçeg',
        durationMinutes: 20,
        summary: 'Gijeki gözlegde we gün elektrik stansiýalarynda ýylylyk anomaliýalary.',
        content: [
          'Termiki kameralar görnüp duran ýagtylygy däl-de, jisimleriň çykarýan ýylylyk şöhlelenmesini (8–14 mkm) kabul edýär.',
          'Ýalpyldawuk metallaryň emissiýa koeffisiýenti pes bolýar, şonuň üçin temperatura ölçeginde materialyň häsiýeti hasaba alynmalydyr.',
        ],
        keyTakeaways: ['Termiki + RGB goşa kamera gijeki gözleg işlerinde iň netijeli guraldyr.'],
        diagramType: 'thermal-spectrum',
        diagramCaption: 'Elektromagnit spektrinde LWIR termiki zolagyň ýerleşişi.',
      },
    ],
    quiz: [
      {
        id: 'th-q1',
        question: 'Termiki kameralar esasan haýsy tolkun uzynlygynda işleýär?',
        options: ['Ultramelewşe', 'Uzyn tolkunly infra-gyzyl (LWIR: 8–14 µm)', 'Ses tolkunlary'],
        correctIndex: 1,
        explanation: 'Ýerüsti obýektleriň ýylylyk şöhlelenmesi esasan 8–14 mikrometr diapazonyndadyr.',
      },
    ],
  },
  {
    id: 'lidar-technology',
    slug: 'lidar-technology',
    title: '15. LiDAR Tehnologiýasy',
    category: 'Sensorlar',
    level: 'Ýokary',
    durationHours: 2.5,
    imageUrl: '/src/assets/images/academy_lidar_mapping_1796015922593.jpg',
    diagramType: 'lidar-scan',
    description:
      'Lazer aralyk ölçegleri, köp gaýdyşly signallar (Multi-return), georeferensirleýiş we DEM/DSM modelleri.',
    linkedMissionId: 'mapping-survey',
    lessons: [
      {
        id: 'lid-1',
        title: 'LiDAR Nokat Buludy we Köp Gaýdyş',
        durationMinutes: 25,
        summary: 'Tokaýlaryň aşagyndaky hakyky ýer relýefini ölçemek.',
        content: [
          'Fotogrammetriýadan tapawutlylykda, LiDAR lazer impulslary ýapraklaryň arasyndan geçip, ýeriň hakyky belentligini (DTM) ölçäp bilýär.',
          'Sekuntda ýüzlerçe müň nokat ýygnaýan skaner IMU we RTK bilen bilelikde takyk 3D model berýär.',
        ],
        keyTakeaways: ['LiDAR gür tokaýlary we inçe elektrik simlerini kartalaşdyrmak üçin deňsiz-taýsyzdyr.'],
        diagramType: 'lidar-scan',
        diagramCaption: 'Birinji (agaç başy) we soňky (ýer) LiDAR lazer gaýdyşlary.',
      },
    ],
    quiz: [
      {
        id: 'lid-q1',
        question: 'LiDAR-yň adaty fotogrammetriýadan esasy tapawudy näme?',
        options: [
          'Gür agaçlaryň aşagyndaky ýer relýefini hem ölçäp bilmegi',
          'Diňe ak-gara surat almagy',
          'GPS talap etmezligi',
        ],
        correctIndex: 0,
        explanation: 'Lazer şöhlesi ösümlik örtügindäki yşlardan geçip, ýer gatlagyny kesgitleýär.',
      },
    ],
  },
  {
    id: 'drone-safety',
    slug: 'drone-safety',
    title: '16. Uçuş Howpsuzlygy (Drone Safety)',
    category: 'Howpsuzlyk',
    level: 'Başlangyç',
    durationHours: 2.0,
    diagramType: 'lipo-safety',
    description:
      'Howa giňişligi düzgünleri (VLOS/BVLOS), şemal çäkleri, töwekgelçilik bahalandyrmasy we gyssagly gonuş.',
    linkedMissionId: 'weather-simulation',
    lessons: [
      {
        id: 'ds-1',
        title: 'VLOS we Howa Giňişligi Zolaklary',
        durationMinutes: 20,
        summary: 'Aeroportlaryň golaýyndaky çäklendirmeler we görüş aralygy.',
        content: [
          'VLOS (Visual Line of Sight) — pilotyň drony binokl ýa-da kamera bolmazdan göni göz bilen görüp bilýän aralygydyr.',
          'Aeroportlardan we adam köp ýygnanýan ýerlerden howpsuz aralyk saklamak raýat awiasiýasynyň esasy talabydyr.',
        ],
        keyTakeaways: ['Uçuşdan öň howa maglumatyny (Kp indeksi, şemal güýji) barlaň.'],
        diagramType: 'uav-anatomy',
        diagramCaption: 'Howpsuz uçuş zolagy we gyssagly gonuş meýdançasynyň saýlanyşy.',
      },
    ],
    quiz: [
      {
        id: 'ds-q1',
        question: 'VLOS nämäni aňladýar?',
        options: [
          'Göni göz görüşi çäginde uçuşy',
          'Iň ýokary uçuş tizligini',
          'Batareýa görnüşini',
        ],
        correctIndex: 0,
        explanation: 'Visual Line of Sight — apparaty göni göz bilen görüp dolandyrmak kadasydyr.',
      },
    ],
  },
  {
    id: 'civilian-emergency',
    slug: 'civilian-emergency',
    title: '17. Raýat Adatdan Daşary Ýagdaýlary',
    category: 'Howpsuzlyk',
    level: 'Orta',
    durationHours: 2.0,
    diagramType: 'thermal-spectrum',
    description:
      'Tokaý ýangynlary, sil joşgunlary we gözleg-halas ediş işlerinde raýat UUA utgaşdyryşy.',
    linkedMissionId: 'search-and-rescue',
    lessons: [
      {
        id: 'ce-1',
        title: 'Gözleg-Halas Ediş (SAR) Protokollary',
        durationMinutes: 25,
        summary: 'Sektorlara bölünen gözleg uçuşlary we halas edijiler bilen aragatnaşyk.',
        content: [
          'Tebigy betbagtçylyk zolaklarynda dronlar ýangyn ojaklaryny termiki kamera bilen tapmaga we ýollaryň ýagdaýyny tiz bahalandyrmaga kömek edýär.',
          'Dik uçarlar (helikopterler) bilen howa giňişliginiň çaknyşmazlygy üçin belentlik düzgünleri berk berjaý edilmelidir.',
        ],
        keyTakeaways: ['Raýat halas ediş toparlary bilen radio aragatnaşygy hemişe açyk saklaň.'],
        diagramType: 'lidar-scan',
        diagramCaption: 'Gözleg-halas ediş sektory boýunça sistematik uçuş çyzgysy.',
      },
    ],
    quiz: [
      {
        id: 'ce-q1',
        question: 'Gözleg-halas ediş uçuşynda halas ediş dikuçary görlende dron näme etmeli?',
        options: [
          'Derrew belentligi peseldip ýere gonmaly',
          'Dikuçara ýakynlaşmaly',
          'Tizligi artdyrmaly',
        ],
        correctIndex: 0,
        explanation: 'Adamly howa gämileri hemişe ileri tutulýar; UUA derrew howpsuz ýere gonmalydyr.',
      },
    ],
  },
  {
    id: 'drone-cybersecurity',
    slug: 'drone-cybersecurity',
    title: '18. Dron Kiberhowpsuzlygy',
    category: 'Howpsuzlyk',
    level: 'Ýokary',
    durationHours: 2.0,
    diagramType: 'cyber-link',
    description:
      'Aragatnaşyk şifrlenmesi, GPS spoofing alamatlaryny tanamak we programma üpjünçiliginiň howpsuzlygy.',
    linkedMissionId: 'obstacle-awareness',
    lessons: [
      {
        id: 'dc-1',
        title: 'Telemetriýa Şifrlenmesi we GNSS Goragy',
        durationMinutes: 25,
        summary: 'AES-256 goragy we IMU-GNSS deňeşdirme barlaglary.',
        content: [
          'Şifrlenmedik telemetriýa kanallary daşardan diňlenip ýa-da bozulyp bilner. AES-256 şifrlenmesi dolandyryş paketlerini goraýar.',
          'Köp konstellýasiýaly GNSS kabul edijileri we IMU tizlenme deňeşdirmesi ýalan signal (spoofing) ýüze çykanda duýduryş berýär.',
        ],
        keyTakeaways: ['Resmi we barlanan firmware täzelenmelerini ulanyň.'],
        diagramType: 'cyber-link',
        diagramCaption: 'Şifrlenen GCS ↔ UUA C2 kanaly we GNSS bitewilik barlagy.',
      },
    ],
    quiz: [
      {
        id: 'dc-q1',
        question: 'Dron bilen dolandyryş stansiýasynyň arasyndaky maglumatlary goramak üçin haýsy standart giňden ulanylýar?',
        options: ['AES-256 şifrlemesi', 'Açyk tekst', 'Diňe parolsyz Wi-Fi'],
        correctIndex: 0,
        explanation: 'AES-256 ýokary derejeli simmetrik şifrleme arkaly dolandyryş we wideo kanallaryny goraýar.',
      },
    ],
  },
];
