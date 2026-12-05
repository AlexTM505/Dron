import { useState } from 'react';
import { Database, Plus, Trash2 } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { formatFlightTimer } from '../utils/filtering';
import type {
  Course,
  UAVCategory,
  UAVCountry,
  UAVProfile,
  UserProgress,
} from '../types/uav';

interface AdminPageProps {
  uavs: UAVProfile[];
  courses: Course[];
  progress: UserProgress;
  onAddUAV: (uav: UAVProfile) => void;
  onDeleteUAV: (id: string) => void;
  onAddCourse: (course: Course) => void;
  onDeleteCourse: (id: string) => void;
}

const COUNTRIES: UAVCountry[] = [
  'ABŞ',
  'Russiýa',
  'Hytaý',
  'Türkiýe',
  'Ysraýyl',
  'Eýran',
  'Beýik Britaniýa',
  'Fransiýa',
  'Germaniýa',
  'Ýaponiýa',
  'Ukraina',
  'Hindistan',
  'Günorta Koreýa',
  'Beýlekiler',
];

const CATEGORIES: UAVCategory[] = [
  'Razwedka UUA',
  'MALE UUA',
  'HALE UUA',
  'VTOL UUA',
  'Bütin ganatly UUA',
  'Köp rotorly UUA',
  'Garaşýan ok-däri UUA',
  'Söweşjeň uçarmansyz uçar',
];

export function AdminPage({
  uavs,
  courses,
  progress,
  onAddUAV,
  onDeleteUAV,
  onAddCourse,
  onDeleteCourse,
}: AdminPageProps) {
  const [tab, setTab] = useState<'uavs' | 'courses' | 'supabase'>('uavs');

  // UAV Form state
  const [uavName, setUavName] = useState('');
  const [uavCountry, setUavCountry] = useState<UAVCountry>('Türkiýe');
  const [uavManufacturer, setUavManufacturer] = useState('');
  const [uavCategory, setUavCategory] = useState<UAVCategory>('MALE UUA');
  const [uavSummary, setUavSummary] = useState('');
  const [uavError, setUavError] = useState('');

  // Course Form state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState<Course['category']>('Esaslar');
  const [courseLevel, setCourseLevel] = useState<Course['level']>('Başlangyç');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseError, setCourseError] = useState('');

  const handleCreateUAV = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uavName.trim() || !uavManufacturer.trim() || !uavSummary.trim()) {
      setUavError('Ähli hökmany meýdanlary (Ady, Öndüriji, Gysgaça beýan) dolduryň.');
      return;
    }
    setUavError('');
    const newUAV: UAVProfile = {
      id: `custom-${Date.now()}`,
      name: uavName.trim(),
      country: uavCountry,
      manufacturer: uavManufacturer.trim(),
      category: uavCategory,
      silhouette: uavCategory === 'VTOL UUA' ? 'vtol' : uavCategory === 'Köp rotorly UUA' ? 'multirotor' : 'male',
      firstFlight: '2024',
      wingspan: '12.0 m',
      endurance: '18 sagat',
      ceiling: '7,000 m',
      summary: uavSummary.trim(),
      developmentHistory: 'Admin paneli arkaly goşulan açyk maglumat ýazgysy.',
      documentedPurpose: 'Bilim we gözegçilik maksatly dokumentleşdirilen UUA profili.',
      technologyDescription: 'Kompozit korpus we sanly awtopilot nawigasiýa ulgamy.',
      operators: [uavCountry],
      variants: ['Standart wariant'],
      timeline: [{ year: '2024', event: 'Maglumat bazasyna goşuldy.' }],
      sources: [{ title: 'Açyk Tehniki Arhiw', publisher: 'Admin Girişi', url: 'https://www.sipri.org' }],
    };
    onAddUAV(newUAV);
    setUavName('');
    setUavManufacturer('');
    setUavSummary('');
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDesc.trim()) {
      setCourseError('Kursyň adyny we beýanyny dolduryň.');
      return;
    }
    setCourseError('');
    const id = `course-${Date.now()}`;
    const newCourse: Course = {
      id,
      slug: id,
      title: courseTitle.trim(),
      category: courseCategory,
      level: courseLevel,
      durationHours: 1.5,
      diagramType: 'uav-anatomy',
      description: courseDesc.trim(),
      linkedMissionId: 'basic-flight',
      lessons: [
        {
          id: `${id}-l1`,
          title: 'Giriş we esasy düşünjeler',
          durationMinutes: 15,
          summary: courseDesc.trim(),
          content: [courseDesc.trim()],
          keyTakeaways: ['Nazary bilimleri simulyatorda berkidiň.'],
          diagramType: 'uav-anatomy',
          diagramCaption: 'Kurs boýunça esasy shema.',
        },
      ],
      quiz: [
        {
          id: `${id}-q1`,
          question: `${courseTitle.trim()} kursynyň esasy maksady näme?`,
          options: ['Howpsuz we netijeli UUA bilimini bermek', 'Diňe reňk saýlamak'],
          correctIndex: 0,
          explanation: 'Ähli akademiýa kurslary howpsuz awiasiýa taýýarlygyna gönükdirilendir.',
        },
      ],
    };
    onAddCourse(newCourse);
    setCourseTitle('');
    setCourseDesc('');
  };

  const totalCompletedLessons = Object.values(progress.completedLessons).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900">
            Dolandyryş Paneli we Supabase Arhitekturasy
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Maglumat bazasyny, akademiýa kurslaryny dolandyryň we ulanyjy ösüşini yzarlaň.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-700 flex items-center gap-2">
          <Database className="w-4 h-4 text-sky-600" />
          <span>
            {isSupabaseConfigured
              ? 'Supabase bagly (Canly PostgreSQL)'
              : 'Ýerli saklaýyş işjeň (Supabase taýýar)'}
          </span>
        </div>
      </div>

      {/* User Progress Analytics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Tamamlanan sapaklar</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
            {totalCompletedLessons}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Tabşyrylan synaglar</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
            {Object.keys(progress.quizScores).length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Tamamlanan missiýalar</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
            {progress.completedMissions.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Jemi uçuş wagty</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
            {formatFlightTimer(progress.totalFlightTimeSec)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setTab('uavs')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'uavs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          UUA Maglumat Dolandyryşy ({uavs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('courses')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'courses' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Kurs Dolandyryşy ({courses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('supabase')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'supabase' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Supabase SQL Gurluşy
        </button>
      </div>

      {tab === 'uavs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateUAV}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-sky-600" /> Täze UUA Profilini Goş
            </h2>

            {uavError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {uavError}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <div>
                <label htmlFor="admin-uav-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  UUA Ady *
                </label>
                <input
                  id="admin-uav-name"
                  type="text"
                  value={uavName}
                  onChange={(e) => setUavName(e.target.value)}
                  placeholder="Mysal: Aksungur MALE"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-uav-country" className="block text-xs font-semibold text-slate-700 mb-1">
                    Döwlet
                  </label>
                  <select
                    id="admin-uav-country"
                    value={uavCountry}
                    onChange={(e) => setUavCountry(e.target.value as UAVCountry)}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-slate-50"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-uav-cat" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategoriýa
                  </label>
                  <select
                    id="admin-uav-cat"
                    value={uavCategory}
                    onChange={(e) => setUavCategory(e.target.value as UAVCategory)}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-slate-50"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-uav-mfg" className="block text-xs font-semibold text-slate-700 mb-1">
                  Öndüriji *
                </label>
                <input
                  id="admin-uav-mfg"
                  type="text"
                  value={uavManufacturer}
                  onChange={(e) => setUavManufacturer(e.target.value)}
                  placeholder="Mysal: TAI"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="admin-uav-sum" className="block text-xs font-semibold text-slate-700 mb-1">
                  Gysgaça beýan *
                </label>
                <textarea
                  id="admin-uav-sum"
                  rows={3}
                  value={uavSummary}
                  onChange={(e) => setUavSummary(e.target.value)}
                  placeholder="Faktiki bilim beýany..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
            >
              Maglumat Bazasyna Goş
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display font-bold text-sm text-slate-900">
              Bar bolan UUA Ýazgylary ({uavs.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {uavs.map((u) => (
                <div key={u.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{u.name}</div>
                    <div className="text-xs text-slate-500">
                      {u.country} · {u.category} · {u.manufacturer}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteUAV(u.id)}
                    aria-label={`Poz: ${u.name}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateCourse}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-sky-600" /> Täze Okuw Kursyny Goş
            </h2>

            {courseError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {courseError}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <div>
                <label htmlFor="admin-course-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Kursyň ady *
                </label>
                <input
                  id="admin-course-title"
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Mysal: 19. RTK Geodeziýa"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-course-cat" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategoriýa
                  </label>
                  <select
                    id="admin-course-cat"
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value as Course['category'])}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-slate-50"
                  >
                    <option value="Esaslar">Esaslar</option>
                    <option value="Awionika">Awionika</option>
                    <option value="Sensorlar">Sensorlar</option>
                    <option value="Howpsuzlyk">Howpsuzlyk</option>
                    <option value="Emeli Aň">Emeli Aň</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-course-lvl" className="block text-xs font-semibold text-slate-700 mb-1">
                    Dereje
                  </label>
                  <select
                    id="admin-course-lvl"
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value as Course['level'])}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-slate-50"
                  >
                    <option value="Başlangyç">Başlangyç</option>
                    <option value="Orta">Orta</option>
                    <option value="Ýokary">Ýokary</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-course-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Beýan *
                </label>
                <textarea
                  id="admin-course-desc"
                  rows={3}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="Kursda öwreniljek temalar..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
            >
              Akademiýa Goş
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display font-bold text-sm text-slate-900">
              Akademiýa Kurslary ({courses.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {courses.map((c) => (
                <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{c.title}</div>
                    <div className="text-xs text-slate-500">
                      {c.category} · {c.level} · {c.lessons.length} sapak
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCourse(c.id)}
                    aria-label={`Poz: ${c.title}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'supabase' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Supabase PostgreSQL Integrasiýa Arhitekturasy
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Taslamanyň <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">supabase/schema.sql</code> faýlynda{' '}
              <code>uav_profiles</code>, <code>courses</code>, <code>missions</code>,{' '}
              <code>user_progress</code> we <code>flight_logs</code> tablisalary hem-de RLS syýasatlary taýýarlanan.
              <code>VITE_SUPABASE_URL</code> we <code>VITE_SUPABASE_ANON_KEY</code> girizilende awtomatiki birikýär.
            </p>
          </div>

          <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
{`-- Esasy tablisalar (supabase/schema.sql)
uav_profiles (id, name, country, manufacturer, category, timeline, sources, ...)
courses      (id, slug, title, category, level, lessons, quiz, linked_mission_id)
missions     (id, title, category, difficulty, environment, weather, waypoints)
user_progress(user_id, completed_lessons, quiz_scores, completed_missions, total_flight_time_sec)
flight_logs  (id, user_id, mission_id, environment, duration_sec, max_altitude_m, completed)`}
          </pre>
        </div>
      )}
    </div>
  );
}
