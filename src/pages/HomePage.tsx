import { ArrowRight, BookOpen, Compass, Cpu, Database, Gamepad2 } from 'lucide-react';
import { MediaVisual } from '../components/MediaVisual';
import { TurkmenGolBorder } from '../components/TurkmenGolBorder';
import type { Course, MissionConfig, NavSection, UAVProfile } from '../types/uav';

interface HomePageProps {
  onNavigate: (section: NavSection) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenUAV: (uavId: string) => void;
  onLaunchMission: (missionId: string) => void;
  featuredUAVs: UAVProfile[];
  featuredCourses: Course[];
  missions: MissionConfig[];
  totalUAVCount: number;
  totalCountryCount: number;
  totalCourseCount: number;
}

export function HomePage({
  onNavigate,
  onOpenCourse,
  onOpenUAV,
  onLaunchMission,
  featuredUAVs,
  featuredCourses,
  missions,
  totalUAVCount,
  totalCountryCount,
  totalCourseCount,
}: HomePageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero Split Section — Turkmenistan Ak Şäher & Kopetdag Visual Identity */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <TurkmenGolBorder />
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="text-xs font-semibold text-emerald-700 tracking-wide uppercase">
                Türkmenistan · Sanly Awiasiýa we UUA Bilim Giňişligi
              </div>

              <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-slate-900 text-balance leading-[1.12]">
                Türkmenistanyň UUA Okuw we Awiasiýa Platformasy
              </h1>

              <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
                Ak mermerli paýtagtymyz Aşgabadyň häzirki zaman inženerçilik ruhundan ylham
                alýan bu platforma — brauzerda işleýän 3D kwadrokopter simulyatoryny,
                türkmen dilindäki UUA Akademiýasyny, tehniki kitaphanany we harby
                uçarmansyz ulgamlaryň açyk maglumat bazasyny bir ýerde jemleýär.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => onNavigate('simulator')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Simulyatory Başlat
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('academy')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50/60 hover:border-emerald-300 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Akademiýa Geç
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Paýtagt Giňişligi</div>
                <div className="mt-0.5 font-semibold text-slate-900">Aşgabat · Köpetdag</div>
              </div>
              <div>
                <div className="text-slate-500">Okuw Dili</div>
                <div className="mt-0.5 font-semibold text-slate-900">Türkmençe Dolandyryş</div>
              </div>
              <div>
                <div className="text-slate-500">3D Türgenleşik</div>
                <div className="mt-0.5 font-semibold text-slate-900">Şäher we Açyk Meýdan</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-[450px] bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 overflow-hidden">
            <img
              src="/src/assets/images/turkmenistan_ashgabat_skyline_1796455162481.jpg"
              alt="Aşgabat, Türkmenistan — ak mermerli binagärlik we Köpetdag gerşi"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold tracking-wider uppercase text-amber-300">
                  Aşgabat · Türkmenistan
                </div>
                <div className="mt-1 font-display font-semibold text-base text-white leading-snug">
                  Ak Mermerli Paýtagt we Ýokary Tehnologiýa Bilimi
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics Row */}
      <section aria-label="Platforma statistikasy" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">UUA Akademiýasy</div>
          <div className="mt-1.5 font-display font-bold text-2xl text-emerald-800 font-mono-tabular">
            {totalCourseCount} Kurs
          </div>
          <div className="mt-1 text-xs text-slate-500">Sapaklar, çyzgylar we synaglar</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Harby UUA Bazasy</div>
          <div className="mt-1.5 font-display font-bold text-2xl text-emerald-800 font-mono-tabular">
            {totalUAVCount} Apparat
          </div>
          <div className="mt-1 text-xs text-slate-500">{totalCountryCount} döwlet · 8 kategoriýa</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Tehnologiýa Kitaphanasy</div>
          <div className="mt-1.5 font-display font-bold text-2xl text-emerald-800 font-mono-tabular">
            15 Bölüm
          </div>
          <div className="mt-1 text-xs text-slate-500">Awionika, sensorlar we AI</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Okuw Missiýalary</div>
          <div className="mt-1.5 font-display font-bold text-2xl text-emerald-800 font-mono-tabular">
            {missions.length} Ssenariý
          </div>
          <div className="mt-1 text-xs text-slate-500">Howpsuz raýat simulýasiýasy</div>
        </div>
      </section>

      {/* Core Modules Bento */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900">Esasy Modullar</h2>
            <p className="text-sm text-slate-600 mt-1">
              Nazary bilimleri amaly 3D uçuş tejribesi bilen utgaşdyryň.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('academy')}
            className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <BookOpen className="w-5 h-5 text-emerald-700" />
              <h3 className="mt-3 font-display font-semibold text-base text-slate-900">
                UUA Akademiýasy
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Uçuş fizikasydan LiDAR we kiberhowpsuzlyga çenli {totalCourseCount} sany gurluşly okuw kursy.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Kurslara seret <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('database')}
            className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Database className="w-5 h-5 text-teal-700" />
              <h3 className="mt-3 font-display font-semibold text-base text-slate-900">
                Harby UUA Bazasy
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                ABŞ, Russiýa, Hytaý, Türkiýe we beýleki döwletleriň açyk dokumentleşdirilen UUA profilleri.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              Bazany gözle <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('technology')}
            className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Cpu className="w-5 h-5 text-amber-700" />
              <h3 className="mt-3 font-display font-semibold text-base text-slate-900">
                Tehnologiýa Kitaphanasy
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Uçuş dolandyryjylary, IMU, GNSS, termiki kameralar we aragatnaşyk ulgamlary.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              Kitaphanany aç <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('missions')}
            className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Compass className="w-5 h-5 text-emerald-700" />
              <h3 className="mt-3 font-display font-semibold text-base text-slate-900">
                Okuw Missiýalary
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Takyk gonuş, şemal durnuklylygy, fotogrammetriýa we gözleg-halas ediş tapşyryklary.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Missiýa saýla <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Featured Drone Profiles */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Saýlanan UUA Profilleri
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Açyk maglumat çeşmelerine esaslanýan tehniki we taryhy synlar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('database')}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
          >
            Ählisini gör
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredUAVs.map((uav) => (
            <button
              key={uav.id}
              type="button"
              onClick={() => onOpenUAV(uav.id)}
              className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl overflow-hidden transition-colors flex flex-col"
            >
              <MediaVisual
                imageUrl={uav.imageUrl}
                alt={uav.name}
                silhouette={uav.silhouette}
                className="w-full h-44 border-b border-slate-200"
              />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs text-slate-500">
                    {uav.country} · {uav.category} · {uav.firstFlight}
                  </div>
                  <h3 className="mt-1.5 font-display font-semibold text-base text-slate-900">
                    {uav.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{uav.summary}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
                  <span>Ganat: {uav.wingspan}</span>
                  <span>Uçuş: {uav.endurance}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Courses & Quick Mission Launch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Saýlanan Okuw Kurslary
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
            >
              {totalCourseCount} kursyň ählisi
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {featuredCourses.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenCourse(course.id)}
                className="text-left bg-white border border-slate-200 hover:border-emerald-300 rounded-xl overflow-hidden transition-colors flex flex-col"
              >
                <MediaVisual
                  imageUrl={course.imageUrl}
                  alt={course.title}
                  silhouette="multirotor"
                  subtitle={course.category}
                  className="w-full h-32 border-b border-slate-200"
                />
                <div className="p-4 space-y-1.5">
                  <div className="text-xs text-slate-500">
                    {course.level} · {course.durationHours} sag
                  </div>
                  <h3 className="font-display font-semibold text-sm text-slate-900">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{course.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900">
              Tiz Okuw Missiýalary
            </h2>
            <p className="text-sm text-slate-600">
              Saýlanan türgenleşik ssenariýasyny göni 3D simulyatorda açyň:
            </p>
            <div className="divide-y divide-slate-100">
              {missions.slice(0, 4).map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{m.title}</div>
                    <div className="text-xs text-slate-500">
                      {m.difficulty} · {m.waypoints.length} nokat
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchMission(m.id)}
                    className="px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    Başlat
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('missions')}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-200 hover:bg-emerald-50/50 hover:border-emerald-300 text-slate-700 text-xs font-semibold transition-colors"
          >
            Ähli {missions.length} missiýany gör
          </button>
        </div>
      </section>
    </div>
  );
}
