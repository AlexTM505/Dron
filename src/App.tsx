import { useCallback, useEffect, useMemo, useState } from 'react';
import { SidebarNav } from './components/SidebarNav';
import { TopBar } from './components/TopBar';
import { SEED_ACADEMY_COURSES } from './data/academyCourses';
import { TRAINING_MISSIONS } from './data/missions';
import { TECH_LIBRARY_TOPICS } from './data/techLibrary';
import { SEED_UAV_PROFILES } from './data/uavDatabase';
import {
  deleteUAVFromSupabase,
  loadLocalCourses,
  loadLocalUAVs,
  loadUserProgress,
  saveLocalCourses,
  saveLocalUAVs,
  saveUserProgress,
  syncUAVToSupabase,
} from './lib/supabase';
import { AcademyPage } from './pages/AcademyPage';
import { AdminPage } from './pages/AdminPage';
import { DatabasePage } from './pages/DatabasePage';
import { HomePage } from './pages/HomePage';
import { MissionsPage } from './pages/MissionsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { TechLibraryPage } from './pages/TechLibraryPage';
import { calculateCourseProgress } from './utils/filtering';
import type { Course, NavSection, UAVProfile, UserProgress } from './types/uav';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'simulator';
      }
    }
    return 'home';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [uavs, setUavs] = useState<UAVProfile[]>(() => loadLocalUAVs(SEED_UAV_PROFILES));
  const [courses, setCourses] = useState<Course[]>(() => loadLocalCourses(SEED_ACADEMY_COURSES));
  const [progress, setProgress] = useState<UserProgress>(() => loadUserProgress());

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedUAVId, setSelectedUAVId] = useState<string | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<string | null>('kamikaze-target-chase');

  useEffect(() => {
    document.body.dataset.state = activeSection === 'simulator' ? 'playing' : 'browsing';
  }, [activeSection]);

  const handleCompleteLesson = useCallback((courseId: string, lessonId: string) => {
    setProgress((prev) => {
      const existing = prev.completedLessons[courseId] ?? [];
      if (existing.includes(lessonId)) return prev;
      const next: UserProgress = {
        ...prev,
        completedLessons: {
          ...prev.completedLessons,
          [courseId]: [...existing, lessonId],
        },
      };
      saveUserProgress(next);
      return next;
    });
  }, []);

  const handleSaveQuizScore = useCallback((courseId: string, percentage: number) => {
    setProgress((prev) => {
      const best = Math.max(prev.quizScores[courseId] ?? 0, percentage);
      const next: UserProgress = {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [courseId]: best,
        },
      };
      saveUserProgress(next);
      return next;
    });
  }, []);

  const handleUpdateAssembledParts = useCallback((parts: string[]) => {
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        assembledParts: parts,
      };
      saveUserProgress(next);
      return next;
    });
  }, []);

  const handleCompleteCodeChallenge = useCallback((challengeId: string) => {
    setProgress((prev) => {
      const existing = prev.completedCodeChallenges ?? [];
      if (existing.includes(challengeId)) return prev;
      const next: UserProgress = {
        ...prev,
        completedCodeChallenges: [...existing, challengeId],
      };
      saveUserProgress(next);
      return next;
    });
  }, []);

  const handleRecordFlight = useCallback(
    (stats: { durationSec: number; missionId?: string; completed: boolean }) => {
      setProgress((prev) => {
        const missionsSet = new Set(prev.completedMissions);
        if (stats.completed && stats.missionId) {
          missionsSet.add(stats.missionId);
        }
        const next: UserProgress = {
          ...prev,
          completedMissions: Array.from(missionsSet),
          totalFlightTimeSec: prev.totalFlightTimeSec + stats.durationSec,
          totalFlights: prev.totalFlights + 1,
        };
        saveUserProgress(next);
        return next;
      });
    },
    []
  );

  const handleLaunchMission = useCallback((missionId: string) => {
    setActiveMissionId(missionId);
    setActiveSection('simulator');
  }, []);

  const handleOpenCourse = useCallback((courseId: string) => {
    setSelectedCourseId(courseId);
    setActiveSection('academy');
  }, []);

  const handleOpenUAV = useCallback((uavId: string) => {
    setSelectedUAVId(uavId);
    setActiveSection('database');
  }, []);

  const handleAddUAV = useCallback((uav: UAVProfile) => {
    setUavs((prev) => {
      const next = [uav, ...prev];
      saveLocalUAVs(next);
      return next;
    });
    void syncUAVToSupabase(uav);
  }, []);

  const handleDeleteUAV = useCallback((id: string) => {
    setUavs((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveLocalUAVs(next);
      return next;
    });
    void deleteUAVFromSupabase(id);
  }, []);

  const handleAddCourse = useCallback((course: Course) => {
    setCourses((prev) => {
      const next = [course, ...prev];
      saveLocalCourses(next);
      return next;
    });
  }, []);

  const handleDeleteCourse = useCallback((id: string) => {
    setCourses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveLocalCourses(next);
      return next;
    });
  }, []);

  const completedCourseCount = useMemo(
    () => courses.filter((c) => calculateCourseProgress(c, progress) >= 80).length,
    [courses, progress]
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <SidebarNav
        activeSection={activeSection}
        onSelect={(section) => {
          if (section !== 'academy') setSelectedCourseId(null);
          if (section !== 'database') setSelectedUAVId(null);
          setActiveSection(section);
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        completedCourseCount={completedCourseCount}
        totalCourses={courses.length}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          onSelect={(section) => {
            if (section !== 'academy') setSelectedCourseId(null);
            if (section !== 'database') setSelectedUAVId(null);
            setActiveSection(section);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {activeSection === 'home' && (
            <HomePage
              onNavigate={setActiveSection}
              onOpenCourse={handleOpenCourse}
              onOpenUAV={handleOpenUAV}
              onLaunchMission={handleLaunchMission}
              featuredUAVs={uavs.slice(0, 3)}
              featuredCourses={courses.slice(0, 3)}
              missions={TRAINING_MISSIONS}
              totalUAVCount={uavs.length}
              totalCountryCount={new Set(uavs.map((u) => u.country)).size}
              totalCourseCount={courses.length}
            />
          )}

          {activeSection === 'simulator' && (
            <SimulatorPage
              missions={TRAINING_MISSIONS}
              initialMissionId={activeMissionId}
              onRecordFlight={handleRecordFlight}
            />
          )}

          {activeSection === 'academy' && (
            <AcademyPage
              courses={courses}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              progress={progress}
              onCompleteLesson={handleCompleteLesson}
              onSaveQuizScore={handleSaveQuizScore}
              onLaunchMission={handleLaunchMission}
              onUpdateAssembledParts={handleUpdateAssembledParts}
              onCompleteCodeChallenge={handleCompleteCodeChallenge}
            />
          )}

          {activeSection === 'database' && (
            <DatabasePage
              uavs={uavs}
              selectedUAVId={selectedUAVId}
              onSelectUAV={setSelectedUAVId}
            />
          )}

          {activeSection === 'technology' && (
            <TechLibraryPage
              topics={TECH_LIBRARY_TOPICS}
              onOpenRelatedCourse={handleOpenCourse}
            />
          )}

          {activeSection === 'missions' && (
            <MissionsPage
              missions={TRAINING_MISSIONS}
              completedMissionIds={progress.completedMissions}
              onLaunchMission={handleLaunchMission}
            />
          )}

          {activeSection === 'admin' && (
            <AdminPage
              uavs={uavs}
              courses={courses}
              progress={progress}
              onAddUAV={handleAddUAV}
              onDeleteUAV={handleDeleteUAV}
              onAddCourse={handleAddCourse}
              onDeleteCourse={handleDeleteCourse}
            />
          )}
        </main>

        {activeSection !== 'simulator' && (
          <footer className="bg-white border-t border-slate-200 px-6 py-5 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4">
            <span>UUA Okuw we Dron Tehnologiýa Platformasy · Bilim we raýat uçuş taýýarlygy</span>
            <span>Açyk maglumat bazasy · Howpsuz 3D simulýasiýa</span>
          </footer>
        )}
      </div>
    </div>
  );
}
