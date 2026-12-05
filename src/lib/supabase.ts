import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Course, UAVProfile, UserProgress } from '../types/uav';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')
);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

const STORAGE_KEYS = {
  uavs: 'uav_platform_uavs_v1',
  courses: 'uav_platform_courses_v1',
  progress: 'uav_platform_progress_v1',
};

export const DEFAULT_USER_PROGRESS: UserProgress = {
  completedLessons: {
    'uav-fundamentals': ['uf-1'],
  },
  quizScores: {},
  completedMissions: [],
  totalFlightTimeSec: 0,
  totalFlights: 0,
  assembledParts: [],
  completedCodeChallenges: [],
};

export function loadLocalUAVs(seed: UAVProfile[]): UAVProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.uavs);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed;

    const seedById = new Map(seed.map((item) => [item.id, item]));
    const seenIds = new Set<string>();
    const merged: UAVProfile[] = [];

    for (const item of parsed as UAVProfile[]) {
      if (!item || typeof item.id !== 'string') continue;
      const seedMatch = seedById.get(item.id);
      if (!seedMatch && typeof item.imageUrl === 'string' && item.imageUrl.startsWith('/src/assets/images/uav_')) {
        continue;
      }
      seenIds.add(item.id);
      merged.push(
        seedMatch
          ? {
              ...seedMatch,
              ...item,
              imageUrl: seedMatch.imageUrl ?? item.imageUrl,
            }
          : item
      );
    }

    for (const s of seed) {
      if (!seenIds.has(s.id)) {
        merged.push(s);
      }
    }

    return merged;
  } catch {
    return seed;
  }
}

export function saveLocalUAVs(uavs: UAVProfile[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.uavs, JSON.stringify(uavs));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalCourses(seed: Course[]): Course[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.courses);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed;

    const seedById = new Map(seed.map((c) => [c.id, c]));
    const seenIds = new Set<string>();
    const merged: Course[] = [];

    for (const item of parsed as Course[]) {
      if (!item || typeof item.id !== 'string') continue;
      seenIds.add(item.id);
      const seedMatch = seedById.get(item.id);
      merged.push(seedMatch ? seedMatch : item);
    }

    for (const s of seed) {
      if (!seenIds.has(s.id)) {
        merged.push(s);
      }
    }

    return merged;
  } catch {
    return seed;
  }
}

export function saveLocalCourses(courses: Course[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
  } catch {
    // ignore
  }
}

export function loadUserProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return DEFAULT_USER_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      completedLessons: parsed.completedLessons ?? {},
      quizScores: parsed.quizScores ?? {},
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      totalFlightTimeSec: Number(parsed.totalFlightTimeSec) || 0,
      totalFlights: Number(parsed.totalFlights) || 0,
      assembledParts: Array.isArray(parsed.assembledParts) ? parsed.assembledParts : [],
      completedCodeChallenges: Array.isArray(parsed.completedCodeChallenges)
        ? parsed.completedCodeChallenges
        : [],
    };
  } catch {
    return DEFAULT_USER_PROGRESS;
  }
}

export function saveUserProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export async function syncUAVToSupabase(uav: UAVProfile): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.from('uav_profiles').upsert({
    id: uav.id,
    name: uav.name,
    country: uav.country,
    manufacturer: uav.manufacturer,
    category: uav.category,
    silhouette: uav.silhouette,
    image_url: uav.imageUrl ?? null,
    first_flight: uav.firstFlight,
    wingspan: uav.wingspan,
    endurance: uav.endurance,
    ceiling: uav.ceiling,
    summary: uav.summary,
    development_history: uav.developmentHistory,
    documented_purpose: uav.documentedPurpose,
    technology_description: uav.technologyDescription,
    operators: uav.operators,
    variants: uav.variants,
    timeline: uav.timeline,
    sources: uav.sources,
  });
}

export async function deleteUAVFromSupabase(id: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.from('uav_profiles').delete().eq('id', id);
}
