import type { TechTopic } from '../types/uav';

export const TECH_LIBRARY_TOPICS: TechTopic[] = [
  {
    id: 'tech-flight-controllers',
    slug: 'flight-controllers',
    title: 'Uçuş Dolandyryjylary (Flight Controllers)',
    subtitle: 'UUA-nyň merkezi hasaplaýyş we PID durnuklaşdyryş beýnisi',
    category: 'Awionika we Dolandyryş',
    diagramType: 'flight-controller',
    imageUrl: '/src/assets/images/tech_flight_controller_1796015922874.jpg',
    overview:
      'Uçuş dolandyryjysy (FC) dronyň ähli sensorlaryndan gelýän maglumatlary real wagtda (400 Hz – 8 kHz ýygylykda) gaýtadan işläp, motor tizliklerini sazlaýan ýöriteleşdirilen mikrokontroller ulgamydyr.',
    architecturePoints: [
      'ARM Cortex-M7 / H7 esasly ýokary ýygylykly prosessorlar',
      'PID (Proportional-Integral-Derivative) burç durnuklaşdyryş aýlawy',
      'PX4 we ArduPilot ýaly açyk kodly uçuş düzümleri',
      'Ätiýaçly sensor şinalary (SPI, I2C, CAN/DroneCAN)',
    ],
    specs: [
      { label: 'Dolandyryş ýygylygy', value: '1,000 – 8,000 Hz' },
      { label: 'Işleýiş temperaturasy', value: '-40°C ... +85°C' },
      { label: 'Protokollar', value: 'MAVLink, DShot, PWM' },
    ],
    relatedCourseId: 'flight-controllers',
  },
  {
    id: 'tech-navigation',
    slug: 'navigation',
    title: 'Nawigasiýa Ulgamlary',
    subtitle: 'GNSS, barometr we inertsiýa maglumatlarynyň birleşdirilmesi',
    category: 'Awtonom Uçuş',
    diagramType: 'gps-trilateration',
    overview:
      'Uçarmansyz apparatyň giňişlikdäki takyk ýerleşişini kesgitlemek üçin Giňeldilen Kalman Filtrini (EKF2/EKF3) ulanýan köp sensorly nawigasiýa arhitekturasy.',
    architecturePoints: [
      'GNSS + IMU + Barometr + Magnetometr maglumat birleşdirmesi (Sensor Fusion)',
      'RTK (Real-Time Kinematic) santimetr derejesindäki takyklyk',
      'GPS signally ýok şertlerde optiki akym (Optical Flow) we VIO',
    ],
    specs: [
      { label: 'Standart GNSS takyklygy', value: '1.5 – 2.5 m' },
      { label: 'RTK takyklygy', value: '0.01 – 0.03 m' },
      { label: 'EKF täzelenme tizligi', value: '200 – 400 Hz' },
    ],
    relatedCourseId: 'navigation-fundamentals',
  },
  {
    id: 'tech-sensors',
    slug: 'sensors',
    title: 'Bort Sensorlary',
    subtitle: 'Daşky gurşawy we uçuş parametrlerini ölçemek',
    category: 'Sensor Tehnologiýalary',
    diagramType: 'uav-anatomy',
    overview:
      'Döwrebap UUA-lar howa basyşyny, tizligini, päsgelçilik aralygyny we magnit meýdanyny ölçemek üçin köp sanly MEMS we optiki sensorlar bilen enjamlaşdyrylýar.',
    architecturePoints: [
      'Barometrik altimetr: Howa basyşy boýunça belentligi kesgitlemek',
      'Pitot turbasy: Bütin ganatly dronlarda howa tizligini ölçemek',
      'Ultrases we ToF (Time-of-Flight) aralyk ölçeýjiler',
    ],
    specs: [
      { label: 'Barometr duýgurlygy', value: '±10 sm' },
      { label: 'Pitot tizlik diapazony', value: '5 – 80 m/s' },
      { label: 'ToF aralyk', value: '0.1 – 12 m' },
    ],
    relatedCourseId: 'imu-and-sensors',
  },
  {
    id: 'tech-imu',
    slug: 'imu',
    title: 'IMU (Inertsiýa Ölçeg Blogy)',
    subtitle: 'Üç okly giroskop we üç okly akselerometr tehnologiýasy',
    category: 'Awionika we Dolandyryş',
    diagramType: 'imu-axes',
    overview:
      'IMU dronyň Pitch (öňe-yza eňmek), Roll (gapdala eňmek) we Yaw (öz okunyň daşynda öwrülmek) burç tizliklerini hem-de çyzykly tizlenmelerini ölçäp berýär.',
    architecturePoints: [
      '3-okly MEMS Giroskop: Burç tizligini (°/s) ölçeýär',
      '3-okly Akselerometr: Çyzykly tizlenmäni we agyrlyk vektoryny kesgitleýär',
      'Vibrasiýadan goraýjy silikon amortizatorlar we temperatura kompensasiýasy',
    ],
    specs: [
      { label: 'Erkinlik derejesi', value: '6-DOF / 9-DOF' },
      { label: 'Okama ýygylygy', value: '1 – 32 kHz' },
      { label: 'Ätiýaçlyk (Redundancy)', value: '2x – 3x IMU' },
    ],
    relatedCourseId: 'imu-and-sensors',
  },
  {
    id: 'tech-gps',
    slug: 'gps',
    title: 'GPS we GNSS Hemra Nawigasiýasy',
    subtitle: 'Köp ýygylykly hemra signallary arkaly global ýerleşiş',
    category: 'Awtonom Uçuş',
    diagramType: 'gps-trilateration',
    overview:
      'GPS, GLONASS, Galileo we BeiDou hemra toparlaryndan gelýän wagt signallarynyň esasynda dronyň giňişlikdäki koordinatalaryny hasaplaýan ulgam.',
    architecturePoints: [
      'Trilaterasiýa: Azyndan 4 hemradan wagt tapawudyny ölçemek',
      'L1 / L2 / L5 köp zolakly kabul edijiler',
      'HDOP we hemra sany arkaly signal hiline baha bermek',
    ],
    specs: [
      { label: 'Ýygylyk zolaklary', value: 'L1 / L2 / L5' },
      { label: 'Täzelenme tizligi', value: '5 – 25 Hz' },
      { label: 'Sowuk başlama wagty', value: '< 28 sekunt' },
    ],
    relatedCourseId: 'gps-fundamentals',
  },
  {
    id: 'tech-cameras',
    slug: 'cameras',
    title: 'Elektro-Optiki Kameralar we Gimballar',
    subtitle: '3-okly stabilizirlenen ýokary durulykly şekil alyş',
    category: 'Peýdaly Ýük',
    diagramType: 'cv-pipeline',
    overview:
      'Fotogrammetriýa, inspeksiýa we howa surata alşy üçin mehaniki zatwardan (global shutter) we 3-okly brushess gimbaldan ybarat optiki ulgamlar.',
    architecturePoints: [
      '3-okly Brushless Gimbal: Titremeleri we uçuş burçlaryny kompensirleýär',
      'Global Shutter vs Rolling Shutter sensor tapawudy',
      'Optiki zum we köp spektrli (NDVI) obýektiwler',
    ],
    specs: [
      { label: 'Sensor ölçegi', value: '1" – Full Frame CMOS' },
      { label: 'Gimbal takyklygy', value: '±0.01°' },
      { label: 'Durulyk', value: '20 – 61 MP' },
    ],
    relatedCourseId: 'aerial-photography',
  },
  {
    id: 'tech-thermal',
    slug: 'thermal-imaging',
    title: 'Termiki (Infra-gyzyl) Görüji Ulgamlar',
    subtitle: 'Ýylylyk şöhlelenmesiniň radiometrik derňewi',
    category: 'Sensor Tehnologiýalary',
    diagramType: 'thermal-spectrum',
    overview:
      'Uzyn tolkunly infra-gyzyl (LWIR: 8–14 mkm) diapazonda işleýän termiki kameralar garaňkyda, tüssede we ýangyn gözleginde ýylylyk tapawutlaryny görkezýär.',
    architecturePoints: [
      'Sowadylmaýan VOx mikrobolometr matrisalary',
      'Radiometrik ölçeg: Her piksel üçin takyk temperatura (°C) maglumaty',
      'Gün panelleriniň näsazlygyny we gözleg-halas ediş nokatlaryny tapmak',
    ],
    specs: [
      { label: 'Spektr diapazony', value: '7.5 – 13.5 µm (LWIR)' },
      { label: 'Matrisa ölçegi', value: '640 × 512 px' },
      { label: 'Ýylylyk duýgurlygy (NETD)', value: '< 30 mK' },
    ],
    relatedCourseId: 'thermal-cameras',
  },
  {
    id: 'tech-lidar',
    slug: 'lidar',
    title: 'LiDAR Lazer Skaner Tehnologiýasy',
    subtitle: 'Agaç örtüginiň aşagyny hem ölçäp bilýän 3D nokat bulutlary',
    category: 'Sensor Tehnologiýalary',
    diagramType: 'lidar-scan',
    imageUrl: '/src/assets/images/academy_lidar_mapping_1796015922593.jpg',
    overview:
      'Lazer impulslarynyň gidip-gelme wagtyny ölçäp, sekundda ýüzlerçe müň 3D nokat döredýän we tokaýlaryň aşagyndaky relýefi kartalaşdyrýan ulgam.',
    architecturePoints: [
      'Köp gezekli gaýdyş (Multi-return): Agaç başyndan we ýerden aýry signallar',
      'IMU + RTK bilen georeferensirlenen 3D nokat buludy',
      'Inženerçilik, elektrik geçirijiler we topografiýa üçin takyk modeller',
    ],
    specs: [
      { label: 'Nokat tizligi', value: '240,000 – 1,000,000 pt/s' },
      { label: 'Aralyk takyklygy', value: '2 – 5 sm' },
      { label: 'Skaner burçy', value: '70° – 360°' },
    ],
    relatedCourseId: 'lidar-technology',
  },
  {
    id: 'tech-cv',
    slug: 'computer-vision',
    title: 'Kompýuter Görüşi (Computer Vision)',
    subtitle: 'Bortdaky kameralar arkaly giňişligi düşünmek',
    category: 'Emeli Aň',
    diagramType: 'cv-pipeline',
    overview:
      'Stereo kameralar we VSLAM (Visual Simultaneous Localization and Mapping) algoritmleri arkaly GPS-siz giňişlikde dronyň öz ýoluny tapmagy.',
    architecturePoints: [
      'Stereo çuňluk kartasy (Depth Map) arkaly päsgelçilikleri tanamak',
      'Visual Odometry we SLAM giňişlik kartalaşdyryşy',
      'Awtomatiki gonuş nyşanlaryny (AprilTag / ArUco) tanamak',
    ],
    specs: [
      { label: 'Gijikme wagty', value: '< 20 ms' },
      { label: 'Çuňluk aralygy', value: '0.5 – 40 m' },
      { label: 'Kadr tizligi', value: '30 – 90 FPS' },
    ],
    relatedCourseId: 'computer-vision',
  },
  {
    id: 'tech-ai',
    slug: 'artificial-intelligence',
    title: 'UUA-larda Emeli Aň we Bortda Gaýtadan İşleýiş',
    subtitle: 'Neýron torlary arkaly awtonom gözegçilik we anomaliýa tapyş',
    category: 'Emeli Aň',
    diagramType: 'cv-pipeline',
    overview:
      'Edge-AI prosessorlary (Jetson, NPU) arkaly dronyň içinde real wagtda infrastukturadaky jaýryklary, ýangyn ojaklaryny ýa-da ekin kesellerini seljermek.',
    architecturePoints: [
      'Bortdaky ýeňil neýron torlary (YOLO, MobileNet, TensorRT)',
      'Awtonom traýektoriýa meýilnamalaşdyryş (Path Planning)',
      'Sürü (Swarm) algoritmleri bilen koordinirlenen halas ediş uçuşlary',
    ],
    specs: [
      { label: 'Hasaplaýyş kuwwaty', value: '20 – 100 TOPS (INT8)' },
      { label: 'Energiýa sarp edilişi', value: '10 – 25 W' },
      { label: 'Model formaty', value: 'ONNX / TensorRT' },
    ],
    relatedCourseId: 'ai-in-uavs',
  },
  {
    id: 'tech-comms',
    slug: 'communications',
    title: 'Aragatnaşyk we Telemetriýa Kanallary',
    subtitle: 'Dolandyryş (C2) we ýokary tizlikli wideo geçiriş ulgamlary',
    category: 'Aragatnaşyk',
    diagramType: 'cyber-link',
    overview:
      'Ýerüsti dolandyryş stansiýasy bilen uçýan apparatyň arasynda ygtybarly, şifrlenen we päsgelçilige durnukly radio aragatnaşygy.',
    architecturePoints: [
      'FHSS (Frequency-Hopping Spread Spectrum) ýygylyk böküşli aragatnaşyk',
      'COFDM sanly HD wideo we telemetriýa kanallary',
      '4G/5G LTE we SATCOM gözýetimden daşary (BVLOS) aragatnaşyk',
    ],
    specs: [
      { label: 'Ýygylyk zolaklary', value: '900 MHz / 2.4 GHz / 5.8 GHz' },
      { label: 'Şifrleme', value: 'AES-256' },
      { label: 'Gijikme', value: '15 – 40 ms' },
    ],
    relatedCourseId: 'drone-cybersecurity',
  },
  {
    id: 'tech-gcs',
    slug: 'ground-control-stations',
    title: 'Ýerüsti Dolandyryş Stansiýalary (GCS)',
    subtitle: 'Uçuş meýilnamalaşdyryş, telemetriýa we missiýa gözegçiligi',
    category: 'Aragatnaşyk',
    diagramType: 'flight-controller',
    overview:
      'Operatoryň uçuş nokatlaryny (waypoints) bellemegine, batareýa we howa maglumatlaryny yzarlamagyna mümkinçilik berýän programma we enjam toplumy.',
    architecturePoints: [
      'QGroundControl / Mission Planner interfeýs arhitekturasy',
      'Ikileýin joýstik we sensor ekran dolandyryşy',
      'Real wagtda 3D kartada uçuş traýektoriýasynyň gözegçiligi',
    ],
    specs: [
      { label: 'Protokol', value: 'MAVLink v2' },
      { label: 'Ekran ýagtylygy', value: '1,000+ nits' },
      { label: 'Iş wagty', value: '4 – 8 sagat' },
    ],
    relatedCourseId: 'navigation-fundamentals',
  },
  {
    id: 'tech-simulation',
    slug: 'flight-simulation',
    title: 'Uçuş Simulyasiýa Tehnologiýalary (SIL / HIL)',
    subtitle: 'Fiziki howpsuzlyk we algoritm synagy üçin wirtual gurşawlar',
    category: 'Awionika we Dolandyryş',
    diagramType: 'propulsion-lift',
    overview:
      'Software-in-the-Loop (SIL) we Hardware-in-the-Loop (HIL) simulýatorlary hakyky uçuşdan öň täze pilotlary taýýarlamak we awtopilot koduny barlamak üçin ulanylýar.',
    architecturePoints: [
      '6-DOF aerodinamik fizika modelleriniň hasaplamalary',
      'Wirtual şemal, duman we batareýa tükelme ssenarileri',
      'Gazebo, AirSim we brauzer esasly WebGL/Three.js simulýatorlary',
    ],
    specs: [
      { label: 'Fizika ädimi', value: '60 – 400 Hz' },
      { label: 'Modeller', value: '6-DOF Rigid Body' },
      { label: 'Enjam goldawy', value: 'Klawiatura / RC Gamepad' },
    ],
    relatedCourseId: 'uav-fundamentals',
  },
  {
    id: 'tech-cybersecurity',
    slug: 'cybersecurity',
    title: 'UUA Kiberhowpsuzlygy we Maglumat Goragy',
    subtitle: 'Telemetriýany şifrlemek we GNSS spoofing garşy gorag',
    category: 'Howpsuzlyk',
    diagramType: 'cyber-link',
    overview:
      'Uçarmansyz ulgamlary rugsat edilmedik aralaşmadan, signal kesilmesinden we ýalan GPS signallaryndan (spoofing) goramak boýunça inženerçilik çäreleri.',
    architecturePoints: [
      'C2 dolandyryş we SD-kart maglumatlarynyň AES-256 şifrlenmesi',
      'Köp konstellýasiýaly GNSS + IMU deňeşdirmesi arkaly spoofing-i ýüze çykarmak',
      'Signal ýiten halatynda awtonom RTH (Başlangyç nokada gaýtmak) goragy',
    ],
    specs: [
      { label: 'Şifrleme standarty', value: 'AES-256 / TLS 1.3' },
      { label: 'Açar çalşygy', value: 'Dinamiki sessiýa açarlary' },
      { label: 'Failsafe wagty', value: '1.5 – 3.0 sekunt' },
    ],
    relatedCourseId: 'drone-cybersecurity',
  },
  {
    id: 'tech-safety-systems',
    slug: 'safety-systems',
    title: 'Howpsuzlyk we Adatdan Daşary Gorag Ulgamlary',
    subtitle: 'Paraşýutlar, geofencing we iki esse ätiýaçly energiýa',
    category: 'Howpsuzlyk',
    diagramType: 'lipo-safety',
    overview:
      'Raýat howa giňişliginde adamlaryň we infrastrukturanyň howpsuzlygyny üpjün etmek üçin hökmany bolan enjam we programma gorag gatlaklary.',
    architecturePoints: [
      'Geofencing: Gadagan zolaklara (aeroportlar) girmegiň öňüni alýan çäkler',
      'Pirotehnik ýa-da pružinaly gyssagly paraşýut ulgamlary (ASTM F3322)',
      'Batareýa BMS (Battery Management System) we RTH howpsuzlyk algoritmi',
    ],
    specs: [
      { label: 'Paraşýut açylyş wagty', value: '< 0.8 sekunt' },
      { label: 'Iň pes açylyş belentligi', value: '15 – 20 m' },
      { label: 'Standartlar', value: 'FAA Part 107 / EASA C0-C6' },
    ],
    relatedCourseId: 'drone-safety',
  },
];
