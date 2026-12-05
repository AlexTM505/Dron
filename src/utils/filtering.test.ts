import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateCourseProgress,
  filterUAVProfiles,
  formatFlightTimer,
  gradeQuiz,
} from './filtering';
import { SEED_UAV_PROFILES } from '../data/uavDatabase';
import type { Course, UAVCountry, UAVProfile, UserProgress } from '../types/uav';

const sampleUAVs: UAVProfile[] = [
  {
    id: 'orion',
    name: 'Kronştadt Orion (Inohodes)',
    country: 'Russiýa',
    manufacturer: 'Kronştadt Topary',
    category: 'MALE UUA',
    silhouette: 'male',
    firstFlight: '2016',
    wingspan: '16.0 m',
    endurance: '24 sag',
    ceiling: '7,500 m',
    summary: 'Orta belentlikdäki uzak möhletli gözegçilik we ylmy-barlag UUA.',
    developmentHistory: '',
    documentedPurpose: '',
    technologyDescription: '',
    operators: ['Russiýa'],
    variants: ['Orion-E'],
    timeline: [],
    sources: [],
  },
  {
    id: 'tb2',
    name: 'Bayraktar TB2',
    country: 'Türkiýe',
    manufacturer: 'Baykar',
    category: 'MALE UUA',
    silhouette: 'male',
    firstFlight: '2014',
    wingspan: '12.0 m',
    endurance: '27 sag',
    ceiling: '7,600 m',
    summary: 'Taktiki gözegçilik üçin döredilen orta belentlikdäki platforma.',
    developmentHistory: '',
    documentedPurpose: '',
    technologyDescription: '',
    operators: ['Türkiýe'],
    variants: ['TB2S'],
    timeline: [],
    sources: [],
  },
];

test('filterUAVProfiles filters by country, category, and search query', () => {
  const byRussia = filterUAVProfiles(sampleUAVs, '', 'Russiýa', 'Ählisi');
  assert.equal(byRussia.length, 1);
  assert.equal(byRussia[0].id, 'orion');

  const bySearch = filterUAVProfiles(sampleUAVs, 'baykar', 'Ählisi', 'MALE UUA');
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'tb2');
});

test('SEED_UAV_PROFILES covers all countries with unique IDs and unique real photos per drone', () => {
  assert.ok(SEED_UAV_PROFILES.length >= 85, `Expected >= 85 UAVs, got ${SEED_UAV_PROFILES.length}`);

  const ids = new Set<string>();
  const imageUrls = new Set<string>();
  const countries = new Set<UAVCountry>();

  for (const uav of SEED_UAV_PROFILES) {
    assert.ok(!ids.has(uav.id), `Duplicate UAV id: ${uav.id}`);
    ids.add(uav.id);
    countries.add(uav.country);

    assert.ok(
      uav.imageUrl && uav.imageUrl.startsWith('/src/assets/images/uavs/'),
      `Missing dedicated photo for ${uav.id}: ${uav.imageUrl}`
    );
    assert.ok(
      !imageUrls.has(uav.imageUrl),
      `Duplicate shared imageUrl detected for ${uav.id}: ${uav.imageUrl}`
    );
    imageUrls.add(uav.imageUrl);

    const diskPath = path.resolve(process.cwd(), uav.imageUrl.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing image asset on disk for ${uav.id}: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 3000, `Suspiciously small image for ${uav.id}: ${diskPath}`);
  }

  const expectedCountries: UAVCountry[] = [
    'ABŞ',
    'Türkiýe',
    'Russiýa',
    'Hytaý',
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

  for (const c of expectedCountries) {
    assert.ok(countries.has(c), `Expected country ${c} in SEED_UAV_PROFILES`);
    const filtered = filterUAVProfiles(SEED_UAV_PROFILES, '', c, 'Ählisi');
    assert.ok(filtered.length >= 3, `Expected at least 3 UAVs for ${c}, got ${filtered.length}`);
  }
});

test('gradeQuiz computes percentage accurately', () => {
  const questions = [
    { id: 'q1', question: 'Q1', options: ['A', 'B'], correctIndex: 0, explanation: '' },
    { id: 'q2', question: 'Q2', options: ['A', 'B'], correctIndex: 1, explanation: '' },
  ];
  assert.deepEqual(gradeQuiz(questions, { q1: 0, q2: 1 }), {
    correct: 2,
    total: 2,
    percentage: 100,
  });
  assert.deepEqual(gradeQuiz(questions, { q1: 0, q2: 0 }), {
    correct: 1,
    total: 2,
    percentage: 50,
  });
});

test('calculateCourseProgress combines lesson completion and passing quiz score', () => {
  const course = {
    id: 'c1',
    lessons: [{ id: 'l1' }, { id: 'l2' }],
  } as unknown as Course;

  const progress: UserProgress = {
    completedLessons: { c1: ['l1'] },
    quizScores: { c1: 80 },
    completedMissions: [],
    totalFlightTimeSec: 0,
    totalFlights: 0,
  };
  // 1/2 lessons = 37.5 -> + 25 = 62.5 -> 63
  assert.equal(calculateCourseProgress(course, progress), 63);
});

test('formatFlightTimer pads minutes and seconds cleanly', () => {
  assert.equal(formatFlightTimer(0), '00:00');
  assert.equal(formatFlightTimer(65), '01:05');
});
