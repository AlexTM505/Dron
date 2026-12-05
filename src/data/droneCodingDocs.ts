export type ApiCategory =
  | 'Dolandyryş we Howpsuzlyk'
  | 'Hereket we Traýektoriýa'
  | 'Sensorlar we Gimbal'
  | 'Telemetriýa we Logika';

export interface DroneApiDoc {
  id: string;
  name: string;
  signature: string;
  category: ApiCategory;
  shortDesc: string;
  params: { name: string; type: string; range: string; desc: string }[];
  physicsNote: string;
  mavsdkEquivalent: string;
  exampleSnippet: string;
}

export interface CodingEngineeringGuide {
  id: string;
  title: string;
  subtitle: string;
  formula?: string;
  keyPoints: string[];
  codeExample: string;
  specs: { label: string; value: string }[];
}

export const DRONE_API_DOCS: DroneApiDoc[] = [
  {
    id: 'api-arm',
    name: 'arm()',
    signature: 'arm()',
    category: 'Dolandyryş we Howpsuzlyk',
    shortDesc: '4 sany ESC we brushless motorlary pre-arm barlagyndan geçirip işe taýýarlaýar.',
    params: [],
    physicsNote: 'Motorlary boş aýlanmada (~10% PWM, ~1100 µs) işledýär. Ýerde howpsuzlyk gulpy açylýar.',
    mavsdkEquivalent: 'await drone.action.arm()',
    exampleSnippet: 'arm()',
  },
  {
    id: 'api-disarm',
    name: 'disarm()',
    signature: 'disarm()',
    category: 'Dolandyryş we Howpsuzlyk',
    shortDesc: 'Gonuşdan soň motorlaryň güýjüni doly kesýär (howada çagyrylsa ýalňyşlyk berýär).',
    params: [],
    physicsNote: 'Uçuş gözegçisinde PWM signaly 1000 µs düşürýär; dine ýerde (landed) rugsat berilýär.',
    mavsdkEquivalent: 'await drone.action.disarm()',
    exampleSnippet: 'disarm()',
  },
  {
    id: 'api-takeoff',
    name: 'takeoff(alt)',
    signature: 'takeoff(alt_m)',
    category: 'Dolandyryş we Howpsuzlyk',
    shortDesc: 'Drony dikligine berlen belentlige (metr) çykarýar.',
    params: [
      { name: 'alt_m', type: 'float', range: '1 – 35 m', desc: 'Maksatlaýyn uçuş belentligi (AGL)' },
    ],
    physicsNote: 'Barometr we LiDAR/ToF aralyk ölçeýji bilen PID dik tizlik halkasyny (3.2 m/s) işleýär.',
    mavsdkEquivalent: 'await drone.action.set_takeoff_altitude(5.0); await drone.action.takeoff()',
    exampleSnippet: 'takeoff(6)',
  },
  {
    id: 'api-land',
    name: 'land()',
    signature: 'land()',
    category: 'Dolandyryş we Howpsuzlyk',
    shortDesc: 'Häzirki (X, Z) nokadynda aşak düşüp ýumşak gonuş ýerine ýetirýär.',
    params: [],
    physicsNote: 'Ýere golaýlaşanda (<1.5 m) düşüş tizligini 2.6 m/s-den azaltýan "ground effect" kompensasiýasyny ulanýar.',
    mavsdkEquivalent: 'await drone.action.land()',
    exampleSnippet: 'land()',
  },
  {
    id: 'api-rth',
    name: 'rth()',
    signature: 'rth()',
    category: 'Dolandyryş we Howpsuzlyk',
    shortDesc: 'Home nokadyna (0, 0) howpsuz kruiz belentliginde (≥5 m) dolanýar.',
    params: [],
    physicsNote: 'Ilki ugruny Home tarapa öwürýär (atan2(x, z)), soňra göni traýektoriýada gaýdýar.',
    mavsdkEquivalent: 'await drone.action.return_to_launch()',
    exampleSnippet: 'rth()',
  },
  {
    id: 'api-forward',
    name: 'forward / backward',
    signature: 'forward(dist_m, [speed_ms])',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Dronyň häzirki öň ugruna (yaw) görä öňe ýa-da yza süýşýär.',
    params: [
      { name: 'dist_m', type: 'float', range: '0.5 – 55 m', desc: 'Geçilmeli aralyk (metr)' },
      { name: 'speed_ms', type: 'float', range: '1.5 – 15 m/s', desc: 'Islege görä kruiz tizligi' },
    ],
    physicsNote: 'Δx = -sin(ψ)·d, Δz = -cos(ψ)·d. Hereket wagty öňe egilme (pitch ≈ +10°) döreýär.',
    mavsdkEquivalent: 'await drone.offboard.set_velocity_body(VelocityBodyYawspeed(4.5, 0, 0, 0))',
    exampleSnippet: 'forward(10, 6)',
  },
  {
    id: 'api-strafe',
    name: 'left / right',
    signature: 'right(dist_m, [speed_ms])',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Dronyň ugruny üýtgetmezden çep ýa-da sag tarapa gapdal uçýar.',
    params: [
      { name: 'dist_m', type: 'float', range: '0.5 – 55 m', desc: 'Gapdal aralyk (metr)' },
      { name: 'speed_ms', type: 'float', range: '1.5 – 15 m/s', desc: 'Tizlik' },
    ],
    physicsNote: 'Kwadrokopteriň roll kanalyny üýtgedip, yaw burçuny üýtgewsiz saklaýar.',
    mavsdkEquivalent: 'await drone.offboard.set_velocity_body(VelocityBodyYawspeed(0, 4.5, 0, 0))',
    exampleSnippet: 'right(6)',
  },
  {
    id: 'api-vertical',
    name: 'ascend / descend',
    signature: 'ascend(delta_m, [speed_ms])',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Howada häzirki belentlikden ýokary galýar ýa-da aşak düşýär.',
    params: [
      { name: 'delta_m', type: 'float', range: '0.5 – 25 m', desc: 'Belentlik üýtgemesi' },
      { name: 'speed_ms', type: 'float', range: '1 – 8 m/s', desc: 'Dik tizlik' },
    ],
    physicsNote: 'Ýokary çykmak üçin 4 motoryň ählisine deň gaz artdyrmasy berilýär.',
    mavsdkEquivalent: 'await drone.offboard.set_velocity_ned(VelocityNedYaw(0, 0, -2.5, yaw))',
    exampleSnippet: 'ascend(3)',
  },
  {
    id: 'api-rotate',
    name: 'rotate(deg)',
    signature: 'rotate(deg)',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Öz okunyň daşynda sagat diliniň ugruna (+) ýa-da tersine (-) öwrülýär.',
    params: [
      { name: 'deg', type: 'float', range: '-360° .. +360°', desc: 'Öwrüliş burçy (gradus)' },
    ],
    physicsNote: 'Garşylykly iki motoryň tizligini artdyryp, beýleki ikisini azaltmak arkaly reaktiw tork döredýär.',
    mavsdkEquivalent: 'await drone.offboard.set_position_ned(PositionNedYaw(n, e, d, yaw_deg))',
    exampleSnippet: 'rotate(90)',
  },
  {
    id: 'api-goto',
    name: 'goto(x, alt, z)',
    signature: 'goto(x, alt_m, z, [speed_ms])',
    category: 'Hereket we Traýektoriýa',
    shortDesc: '3D giňişlikdäki görkezilen (X, Belentlik, Z) nokadyna göni uçýar.',
    params: [
      { name: 'x', type: 'float', range: '-45 .. +45 m', desc: 'Gündogar (+) / Günbatar (-)' },
      { name: 'alt_m', type: 'float', range: '1 – 35 m', desc: 'Ýerden belentlik (AGL)' },
      { name: 'z', type: 'float', range: '-45 .. +45 m', desc: 'Günorta (+) / Demirgazyk (-)' },
      { name: 'speed_ms', type: 'float', range: '2 – 15 m/s', desc: 'Kruiz tizligi' },
    ],
    physicsNote: 'Awtomatiki görä maksada tarap yaw burçuny atan2(-Δx, -Δz) bilen hasaplap öwürýär.',
    mavsdkEquivalent: 'await drone.action.goto_location(lat, lon, abs_alt, yaw_deg)',
    exampleSnippet: 'goto(12, 6, -12)',
  },
  {
    id: 'api-circle',
    name: 'circle(r, deg)',
    signature: 'circle(radius_m, [arc_deg], [speed_ms])',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Öňdäki merkezi nokadyň daşynda POI (Point of Interest) orbital aýlawy ýerine ýetirýär.',
    params: [
      { name: 'radius_m', type: 'float', range: '2 – 25 m', desc: 'Orbita radiusy' },
      { name: 'arc_deg', type: 'float', range: '-360° .. +360°', desc: 'Aýlaw burçy (gaýybana 360°)' },
      { name: 'speed_ms', type: 'float', range: '2 – 12 m/s', desc: 'Orbital tizlik' },
    ],
    physicsNote: 'Merkeze ymtylýan güýç F = m·v²/r üçin dron öwrüm tarapyna ~8° bank (roll) burçy bilen egilýär.',
    mavsdkEquivalent: 'await drone.action.do_orbit(radius_m, velocity_ms, OrbitYawBehavior.HOLD_FRONT_TO_CIRCLE_CENTER, lat, lon, alt)',
    exampleSnippet: 'circle(8, 360, 5)',
  },
  {
    id: 'api-set-speed',
    name: 'set_speed(mps)',
    signature: 'set_speed(speed_ms)',
    category: 'Hereket we Traýektoriýa',
    shortDesc: 'Indiki ähli hereket buýruklary üçin gaýybana kruiz tizligini kesgitleýär.',
    params: [
      { name: 'speed_ms', type: 'float', range: '1.5 – 15 m/s', desc: 'Täze kruiz tizligi' },
    ],
    physicsNote: '5–8 m/s aralygy köp rotorly dronlar üçin iň ýokary aralyk/energiýa netijeliligini berýär.',
    mavsdkEquivalent: 'await drone.action.set_maximum_speed(speed_ms)',
    exampleSnippet: 'set_speed(7)',
  },
  {
    id: 'api-scan',
    name: 'scan(label)',
    signature: 'scan("Obýekt ady")',
    category: 'Sensorlar we Gimbal',
    shortDesc: 'LiDAR we optiki kamera skanini işledip, ýerde skanirlenen zolagy belleýär.',
    params: [
      { name: 'label', type: 'string', range: 'Tekst', desc: 'Skanirlenýän obýektiň ýa-da sektoryň ady' },
    ],
    physicsNote: '1.4 sekunt howada durnukly durup nokat buludyny (point cloud) we geobellik (geotag) ýazýar.',
    mavsdkEquivalent: 'await drone.camera.take_photo()',
    exampleSnippet: 'scan("Sektor A")',
  },
  {
    id: 'api-gimbal',
    name: 'set_gimbal(deg)',
    signature: 'set_gimbal(pitch_deg)',
    category: 'Sensorlar we Gimbal',
    shortDesc: '3-okly kamera gimbalini görkezilen dik burça gönükdirýär (-90° aşak, 0° gorizont).',
    params: [
      { name: 'pitch_deg', type: 'float', range: '-90° .. +20°', desc: 'Kamera eňňit burçy' },
    ],
    physicsNote: 'Nadir fotogrammetriýasy üçin -90°, binalary 3D modellemek üçin -45° ulanylýar.',
    mavsdkEquivalent: 'await drone.gimbal.set_pitch_and_yaw(-45.0, 0.0)',
    exampleSnippet: 'set_gimbal(-45)',
  },
  {
    id: 'api-hover',
    name: 'hover(sec)',
    signature: 'hover(seconds)',
    category: 'Telemetriýa we Logika',
    shortDesc: 'Görkezilen wagt boýunça GPS/Optiki akym stabilizasiýasynda asuda saklaýar.',
    params: [
      { name: 'seconds', type: 'float', range: '0.4 – 10 s', desc: 'Garaşma wagty (sekunt)' },
    ],
    physicsNote: 'GNSS + IMU + Barometr sensor birleşmesi arkaly pozisiýa ýalňyşlygyny ±0.1 m içinde saklaýar.',
    mavsdkEquivalent: 'await asyncio.sleep(seconds)',
    exampleSnippet: 'hover(2)',
  },
  {
    id: 'api-log-mav',
    name: 'log() / mav_status()',
    signature: 'log("tekst") | mav_status()',
    category: 'Telemetriýa we Logika',
    shortDesc: 'Telemetriýa konsolyna maglumat ýa-da häzirki MAVLink pozisiýa hasabatyny çykarýar.',
    params: [
      { name: 'tekst', type: 'string', range: 'Tekst', desc: 'Konsola ýazyljak bellik (log üçin)' },
    ],
    physicsNote: 'Hakyky UUA ulgamlarynda MAVLink STATUSTEXT paketi arkaly ýer bekedine (GCS) iberilýär.',
    mavsdkEquivalent: 'async for pos in drone.telemetry.position(): print(pos)',
    exampleSnippet: 'mav_status()',
  },
];

export const CODING_ENGINEERING_GUIDES: CodingEngineeringGuide[] = [
  {
    id: 'guide-coords',
    title: '1. Koordinata Ulgamlary we Yaw/Pitch/Roll Geometriýasy',
    subtitle: 'Simulyator ENU/3D giňişligini nähili hasaplaýar',
    formula: 'Δx = -sin(ψ) · d   |   Δz = -cos(ψ) · d   |   ψ_target = atan2(-Δx, -Δz)',
    keyPoints: [
      'Bu 3D simulýatorda +X Gündogary, +Y Belentligi (AGL), -Z bolsa Demirgazygy (0° HDG) aňladýar.',
      'Hakyky PX4/ArduPilot uçuş gözegçileri bolsa NED (North-East-Down) ulgamyny ulanýarlar (aşak +Z, ýokary -Z).',
      'rotate(+90) çagyrylanda dron sagat diliniň ugruna +90° (Demirgazykdan Gündogara) öwrülýär.',
      'Matematika funksiýalary (sin, cos, sqrt, abs, round, pi) gönüden-göni üýtgeýjilerde ulanylyp bilner.',
    ],
    codeExample: `angle = 45 * pi / 180
tx = round(cos(angle) * 14)
tz = round(sin(angle) * 14)
goto(tx, 7, tz)`,
    specs: [
      { label: '0° Heading', value: '-Z (Demirgazyk)' },
      { label: '90° Heading', value: '+X (Gündogar)' },
      { label: 'Max Iş Zogy', value: '±45 m × 35 m' },
    ],
  },
  {
    id: 'guide-photogrammetry',
    title: '2. LiDAR we Fotogrammetriýa Skan Zolak Hasaby',
    subtitle: 'Uçuş belentligi bilen kamera/LiDAR örtüşme giňliginiň baglanyşygy',
    formula: 'W_swath = 2 · h · tan(FOV / 2)   |   GSD = (h · S_w) / (f · I_w)',
    keyPoints: [
      'Uçuş belentligi (h) 2 esse artdyrylanda, bir geçişde skanirlenýän ýer giňligi (W) hem 2 esse ulalýar.',
      'Ortogonal kartografiýa üçin set_gimbal(-90) (nadir), 3D binalary modellemek üçin -45° saýlanýar.',
      'Fotogrammetriýada goňşy uçuş çyzyklarynyň arasynda azyndan 70% öňe we 60% gapdal örtüşme (overlap) gerek.',
    ],
    codeExample: `set_gimbal(-90)
goto(10, 8, -10)
scan("Ortofoto Sektor")`,
    specs: [
      { label: 'h=8m, FOV=84°', value: 'W ≈ 14.4 m' },
      { label: 'Nadir Burç', value: '-90°' },
      { label: '3D Oblik Burç', value: '-45° .. -60°' },
    ],
  },
  {
    id: 'guide-loops-logic',
    title: '3. Aýlawlar (for), Şertler (if/else) we Parametrik Gözleg',
    subtitle: 'Az kod bilen çylşyrymly awtonom missiýalary gurmak',
    formula: 'N_tarap = 360° / Δψ   |   Spiral: L_k = L_0 + k · ΔL',
    keyPoints: [
      'for k in range(start, stop, step): 1, 2 ýa-da 3 argument kabul edýär (mysal: range(2, 10, 2)).',
      'if şert: we else: bloklary <, <=, >, >=, ==, != deňeşdirmelerini goldaýar.',
      'Halas ediş (SAR) gözleglerinde her aýlawda uzynlygy artýan spiral traýektoriýa boşluk galdyrmaýar.',
    ],
    codeExample: `for k in range(5):
  leg = 5 + k * 3
  forward(leg)
  if k % 2 == 0:
    scan("Nokat")
  rotate(90)`,
    specs: [
      { label: 'Max Aýlaw Sany', value: '40 gaýtalama' },
      { label: 'Içki Gatlak', value: '8 çuňluga çenli' },
      { label: 'Max Buýruk', value: '220 ädim' },
    ],
  },
  {
    id: 'guide-power-safety',
    title: '4. Batareýa, Tizlik we Awtonom Howpsuzlyk Düzgünleri',
    subtitle: 'Pre-arm, RTH we optimal kruiz tizligini saýlamak',
    formula: 'E_total ≈ P_hover · t + k_drag · v² · d   |   V_cell ∈ [3.5V, 4.2V]',
    keyPoints: [
      '6S LiPo batareýanyň doly zarýady 25.2 V (4.2 V/öýjük), minimal howpsuz çäk bolsa 21.0 V.',
      'Örän haýal (2 m/s) ýa-da aşa çalt (15 m/s) uçuş energiýany köp sarp edýär; 6–8 m/s optimaldyr.',
      'Howpsuz missiýa elmydama arm() bilen başlap, rth() → land() → disarm() bilen gutarmalydyr.',
    ],
    codeExample: `set_speed(7)
rth()
land()
disarm()`,
    specs: [
      { label: '6S Doly Zarýad', value: '25.2 V' },
      { label: 'Optimal Kruiz', value: '6 – 8 m/s' },
      { label: 'Howpsuz Gonuş', value: '≤ 2.6 m/s dik' },
    ],
  },
];
