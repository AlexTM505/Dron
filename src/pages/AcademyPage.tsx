import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Gamepad2, Search } from 'lucide-react';
import { MediaVisual } from '../components/MediaVisual';
import { TechnicalDiagram } from '../components/TechnicalDiagram';
import { calculateCourseProgress, gradeQuiz } from '../utils/filtering';
import type { Course, UserProgress } from '../types/uav';

interface AcademyPageProps {
  courses: Course[];
  selectedCourseId: string | null;
  onSelectCourse: (id: string | null) => void;
  progress: UserProgress;
  onCompleteLesson: (courseId: string, lessonId: string) => void;
  onSaveQuizScore: (courseId: string, percentage: number) => void;
  onLaunchMission: (missionId: string) => void;
}

const CATEGORIES = ['Ählisi', 'Esaslar', 'Awionika', 'Sensorlar', 'Howpsuzlyk', 'Emeli Aň'] as const;

export function AcademyPage({
  courses,
  selectedCourseId,
  onSelectCourse,
  progress,
  onCompleteLesson,
  onSaveQuizScore,
  onLaunchMission,
}: AcademyPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Ählisi');
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== 'Ählisi' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [courses, search, category]);

  if (selectedCourse) {
    const coursePct = calculateCourseProgress(selectedCourse, progress);
    const completedList = progress.completedLessons[selectedCourse.id] ?? [];
    const lesson = selectedCourse.lessons[activeLessonIndex] ?? selectedCourse.lessons[0];
    const quizResult = gradeQuiz(selectedCourse.quiz, quizAnswers);
    const savedQuizScore = progress.quizScores[selectedCourse.id];

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onSelectCourse(null);
              setActiveLessonIndex(0);
              setShowQuiz(false);
              setQuizSubmitted(false);
              setQuizAnswers({});
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Ähli kurslara gaýt
          </button>

          <button
            type="button"
            onClick={() => onLaunchMission(selectedCourse.linkedMissionId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-4 h-4" />
            Simulyatorda Amaly Ýumuş
          </button>
        </div>

        {/* Course Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="text-xs text-slate-500">
                {selectedCourse.category} · {selectedCourse.level} · {selectedCourse.durationHours} sagat
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                {selectedCourse.title}
              </h1>
              <p className="text-sm text-slate-600">{selectedCourse.description}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-[160px]">
              <div className="text-xs text-slate-500">Kurs ösüşi</div>
              <div className="text-xl font-bold text-slate-900 font-mono-tabular mt-0.5">
                {coursePct}%
              </div>
              <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600" style={{ width: `${coursePct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Lesson & Quiz Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lesson Navigation */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <h2 className="font-display font-bold text-sm text-slate-900 px-2 pb-1">
              Sapaklar ({selectedCourse.lessons.length})
            </h2>
            {selectedCourse.lessons.map((l, idx) => {
              const isDone = completedList.includes(l.id);
              const isActive = !showQuiz && activeLessonIndex === idx;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setShowQuiz(false);
                    setActiveLessonIndex(idx);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-start justify-between gap-2 transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="leading-snug">
                    {idx + 1}. {l.title}
                  </span>
                  {isDone && <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />}
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowQuiz(true)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between transition-colors ${
                  showQuiz
                    ? 'bg-teal-50 text-teal-800'
                    : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>Bilim Synagy (Quiz)</span>
                {savedQuizScore !== undefined && (
                  <span className="text-xs font-mono-tabular text-teal-700">{savedQuizScore}%</span>
                )}
              </button>
            </div>
          </div>

          {/* Active Lesson or Quiz Content */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            {!showQuiz && lesson ? (
              <>
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    Sapak {activeLessonIndex + 1} / {selectedCourse.lessons.length} ·{' '}
                    {lesson.durationMinutes} min
                  </div>
                  <h2 className="font-display font-bold text-xl text-slate-900">{lesson.title}</h2>
                  <p className="text-sm text-slate-600">{lesson.summary}</p>
                </div>

                {selectedCourse.imageUrl && activeLessonIndex === 0 && (
                  <MediaVisual
                    imageUrl={selectedCourse.imageUrl}
                    alt={selectedCourse.title}
                    className="w-full h-56 rounded-xl border border-slate-200"
                  />
                )}

                <TechnicalDiagram type={lesson.diagramType} caption={lesson.diagramCaption} />

                <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {lesson.content.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h3 className="font-display font-semibold text-sm text-slate-900">
                    Esasy Netijeler
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {lesson.keyTakeaways.map((kt, i) => (
                      <li key={i}>{kt}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onCompleteLesson(selectedCourse.id, lesson.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      completedList.includes(lesson.id)
                        ? 'bg-teal-50 text-teal-800 border border-teal-200'
                        : 'bg-sky-600 hover:bg-sky-700 text-white'
                    }`}
                  >
                    {completedList.includes(lesson.id)
                      ? 'Sapak Tamamlandy ✓'
                      : 'Sapagy Tamamladym'}
                  </button>

                  {activeLessonIndex < selectedCourse.lessons.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveLessonIndex((i) => i + 1)}
                      className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-800"
                    >
                      Indiki sapak →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowQuiz(true)}
                      className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                    >
                      Bilim Synagyna Geç →
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display font-bold text-xl text-slate-900">
                    Kurs Boýunça Bilim Synagy
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Jogaplary saýlaň we netijäňizi barlaň. Geçiş çägi: 60%.
                  </p>
                </div>

                <div className="space-y-5">
                  {selectedCourse.quiz.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50"
                    >
                      <div className="font-semibold text-sm text-slate-900">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const chosen = quizAnswers[q.id] === optIdx;
                          const isCorrect = q.correctIndex === optIdx;
                          let style = 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
                          if (quizSubmitted) {
                            if (isCorrect) style = 'bg-teal-50 border-teal-400 text-teal-900';
                            else if (chosen) style = 'bg-red-50 border-red-300 text-red-900';
                          } else if (chosen) {
                            style = 'bg-sky-50 border-sky-500 text-sky-900';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                }
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div className="text-xs text-slate-600 pt-1">
                          <span className="font-semibold text-slate-800">Düşündiriş:</span>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizSubmitted(true);
                        onSaveQuizScore(selectedCourse.id, quizResult.percentage);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
                    >
                      Jogaplary Barla
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                        Netije: {quizResult.correct} / {quizResult.total} ({quizResult.percentage}%)
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted(false);
                          setQuizAnswers({});
                        }}
                        className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                      >
                        Synagy Täzeden Tabşyr
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900">
            UUA Akademiýasy
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Uçarmansyz awiasiýa ulgamlary boýunça {courses.length} sany gurluşly okuw kursy.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kurs gözle..."
            aria-label="Kurs gözle"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 flex-wrap bg-slate-100 p-1 rounded-xl w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          Gözleg boýunça kurs tapylmady. Başga söz bilen synanyşyň.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const pct = calculateCourseProgress(course, progress);
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => {
                  setActiveLessonIndex(0);
                  setShowQuiz(false);
                  setQuizSubmitted(false);
                  onSelectCourse(course.id);
                }}
                className="text-left bg-white border border-slate-200 hover:border-sky-300 rounded-xl overflow-hidden transition-colors flex flex-col justify-between"
              >
                <div>
                  <MediaVisual
                    imageUrl={course.imageUrl}
                    alt={course.title}
                    silhouette="multirotor"
                    subtitle={course.category}
                    className="w-full h-36 border-b border-slate-200"
                  />
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-slate-500">
                      {course.category} · {course.level} · {course.durationHours} sag
                    </div>
                    <h2 className="font-display font-semibold text-base text-slate-900">
                      {course.title}
                    </h2>
                    <p className="text-sm text-slate-600 line-clamp-2">{course.description}</p>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-2 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> {course.lessons.length} sapak
                    </span>
                    <span className="font-semibold text-teal-700">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
