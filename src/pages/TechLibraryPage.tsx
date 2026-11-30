import { useMemo, useState } from 'react';
import { BookOpen, Cpu } from 'lucide-react';
import { MediaVisual } from '../components/MediaVisual';
import { TechnicalDiagram } from '../components/TechnicalDiagram';
import type { TechTopic } from '../types/uav';

interface TechLibraryPageProps {
  topics: TechTopic[];
  onOpenRelatedCourse: (courseId: string) => void;
}

export function TechLibraryPage({ topics, onOpenRelatedCourse }: TechLibraryPageProps) {
  const [activeId, setActiveId] = useState<string>(topics[0]?.id ?? '');

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeId) ?? topics[0],
    [topics, activeId]
  );

  if (!activeTopic) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900">
          UUA Tehnologiýa Kitaphanasy
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Awionika, nawigasiýa, sensorlar, emeli aň we howpsuzlyk ulgamlary boýunça 15 sany ýöriteleşdirilen tehniki bölüm.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Topic Index */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 space-y-1 max-h-[680px] overflow-y-auto">
          {topics.map((topic, idx) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveId(topic.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex items-start gap-2.5 ${
                  active
                    ? 'bg-sky-50 text-sky-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="font-mono-tabular text-xs text-slate-400 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="leading-snug">{topic.title}</span>
              </button>
            );
          })}
        </div>

        {/* Dedicated Tech Detail View */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="text-xs text-sky-700 font-semibold">{activeTopic.category}</div>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                {activeTopic.title}
              </h2>
              <p className="text-sm text-slate-600">{activeTopic.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenRelatedCourse(activeTopic.relatedCourseId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Degişli Kursy Aç
            </button>
          </div>

          {activeTopic.imageUrl && (
            <MediaVisual
              imageUrl={activeTopic.imageUrl}
              alt={activeTopic.title}
              className="w-full h-56 rounded-xl border border-slate-200"
            />
          )}

          <p className="text-base text-slate-700 leading-relaxed">{activeTopic.overview}</p>

          <TechnicalDiagram
            type={activeTopic.diagramType}
            caption={`${activeTopic.title} — Ulgamlaýyn arhitektura çyzgysy`}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <h3 className="font-display font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-sky-600" /> Arhitektura Aýratynlyklary
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                {activeTopic.architecturePoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <h3 className="font-display font-semibold text-sm text-slate-900">
                Esasy Tehniki Görkezijiler
              </h3>
              <dl className="divide-y divide-slate-200 text-sm">
                {activeTopic.specs.map((sp, i) => (
                  <div key={i} className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-slate-600">{sp.label}</dt>
                    <dd className="font-mono-tabular font-semibold text-slate-900">{sp.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
