import { useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Search } from 'lucide-react';
import { MediaVisual } from '../components/MediaVisual';
import { filterUAVProfiles } from '../utils/filtering';
import type { UAVCategory, UAVCountry, UAVProfile } from '../types/uav';

interface DatabasePageProps {
  uavs: UAVProfile[];
  selectedUAVId: string | null;
  onSelectUAV: (id: string | null) => void;
}

const COUNTRIES: (UAVCountry | 'Ählisi')[] = [
  'Ählisi',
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

const CATEGORIES: (UAVCategory | 'Ählisi')[] = [
  'Ählisi',
  'Razwedka UUA',
  'MALE UUA',
  'HALE UUA',
  'VTOL UUA',
  'Bütin ganatly UUA',
  'Köp rotorly UUA',
  'Garaşýan ok-däri UUA',
  'Söweşjeň uçarmansyz uçar',
];

export function DatabasePage({ uavs, selectedUAVId, onSelectUAV }: DatabasePageProps) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState<UAVCountry | 'Ählisi'>('Ählisi');
  const [category, setCategory] = useState<UAVCategory | 'Ählisi'>('Ählisi');
  const [groupByCountry, setGroupByCountry] = useState(false);

  const selectedUAV = useMemo(
    () => uavs.find((u) => u.id === selectedUAVId) ?? null,
    [uavs, selectedUAVId]
  );

  const countryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of uavs) {
      counts.set(u.country, (counts.get(u.country) ?? 0) + 1);
    }
    return counts;
  }, [uavs]);

  const filtered = useMemo(
    () => filterUAVProfiles(uavs, search, country, category),
    [uavs, search, country, category]
  );

  const groupedByCountry = useMemo(() => {
    const map = new Map<UAVCountry, UAVProfile[]>();
    for (const u of filtered) {
      const list = map.get(u.country);
      if (list) list.push(u);
      else map.set(u.country, [u]);
    }
    return COUNTRIES.filter((c): c is UAVCountry => c !== 'Ählisi' && map.has(c)).map((c) => ({
      country: c,
      items: map.get(c) ?? [],
    }));
  }, [filtered]);

  if (selectedUAV) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          type="button"
          onClick={() => onSelectUAV(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-700"
        >
          <ArrowLeft className="w-4 h-4" />
          UUA bazasyna gaýt
        </button>

        {/* Detail Header */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 min-h-[240px] border-b md:border-b-0 md:border-r border-slate-200">
              <MediaVisual
                imageUrl={selectedUAV.imageUrl}
                alt={selectedUAV.name}
                silhouette={selectedUAV.silhouette}
                subtitle={`${selectedUAV.country} · ${selectedUAV.category}`}
                className="w-full h-full min-h-[240px]"
              />
            </div>

            <div className="md:col-span-7 p-6 space-y-4">
              <div>
                <div className="text-xs text-slate-500">
                  {selectedUAV.country} · {selectedUAV.manufacturer} · {selectedUAV.category}
                </div>
                <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900">
                  {selectedUAV.name}
                </h1>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{selectedUAV.summary}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Ilkinji uçuş</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {selectedUAV.firstFlight}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Ganat gerimi</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {selectedUAV.wingspan}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Uçuş dowamlylygy</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {selectedUAV.endurance}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Iň ýokary belentlik</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {selectedUAV.ceiling}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Educational Content Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <h2 className="font-display font-bold text-base text-slate-900">Dörediliş Taryhy</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedUAV.developmentHistory}
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <h2 className="font-display font-bold text-base text-slate-900">
              Açyk Dokumentleşdirilen Maksady
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedUAV.documentedPurpose}
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 md:col-span-2">
            <h2 className="font-display font-bold text-base text-slate-900">
              Umumy Tehnologiki Aýratynlyklary
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedUAV.technologyDescription}
            </p>
          </section>
        </div>

        {/* Operators, Variants, Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900">
              Resmi Ulanyjy Ýurtlar
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
              {selectedUAV.operators.map((op, i) => (
                <li key={i}>{op}</li>
              ))}
            </ul>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900">
              Esasy Wariantlary
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
              {selectedUAV.variants.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900">Wagt Çyzgysy</h2>
            <div className="space-y-2.5">
              {selectedUAV.timeline.map((t, i) => (
                <div key={i} className="text-sm">
                  <span className="font-mono-tabular font-bold text-sky-700">{t.year}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="text-slate-700">{t.event}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Public References */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-slate-900">
            Ygtybarly Açyk Çeşmeler we Salgylanmalar
          </h2>
          <div className="flex flex-wrap gap-4">
            {selectedUAV.sources.map((src, i) => (
              <a
                key={i}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-800 hover:underline"
              >
                <span>
                  {src.title} ({src.publisher})
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
          <p className="text-xs text-slate-500 pt-1">
            Bellik: Bu maglumatlar diňe bilim we açyk ensiklopedik öwreniş maksatlary üçindir;
            operasion ýa-da taktiki görkezmeleri öz içine almaýar.
          </p>
        </section>
      </div>
    );
  }

  const renderCard = (uav: UAVProfile) => (
    <button
      key={uav.id}
      type="button"
      onClick={() => onSelectUAV(uav.id)}
      className="text-left bg-white border border-slate-200 hover:border-sky-300 rounded-xl overflow-hidden transition-colors flex flex-col justify-between"
    >
      <div>
        <MediaVisual
          imageUrl={uav.imageUrl}
          alt={uav.name}
          silhouette={uav.silhouette}
          subtitle={uav.country}
          className="w-full h-48 border-b border-slate-200"
        />
        <div className="p-5 space-y-2">
          <div className="text-xs text-slate-500">
            {uav.country} · {uav.category} · {uav.firstFlight}
          </div>
          <h2 className="font-display font-semibold text-base text-slate-900">
            {uav.name}
          </h2>
          <p className="text-sm text-slate-600 line-clamp-2">{uav.summary}</p>
        </div>
      </div>
      <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
        <span className="truncate max-w-[65%]">{uav.manufacturer}</span>
        <span className="shrink-0">{uav.wingspan}</span>
      </div>
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900">
            Harby UUA-laryň Açyk Maglumat Bazasy
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Dünýä döwletleriniň açyk dokumentleşdirilen uçarmansyz uçuş apparatlarynyň taryhy we tehniki synlary.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Model ýa-da öndüriji gözle..."
            aria-label="UUA gözle"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="country-filter" className="text-xs font-semibold text-slate-600">
              Döwlet:
            </label>
            <select
              id="country-filter"
              value={country}
              onChange={(e) => setCountry(e.target.value as UAVCountry | 'Ählisi')}
              className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'Ählisi' ? `Ählisi (${uavs.length})` : `${c} (${countryCounts.get(c) ?? 0})`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="category-filter" className="text-xs font-semibold text-slate-600">
              Kategoriýa:
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value as UAVCategory | 'Ählisi')}
              className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setGroupByCountry(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !groupByCountry
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ähli sanaw
            </button>
            <button
              type="button"
              onClick={() => setGroupByCountry(true)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                groupByCountry
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ýurtlar boýunça
            </button>
          </div>

          <span className="text-xs text-slate-500 ml-auto font-mono-tabular">
            Jemi tapylan: {filtered.length}
          </span>
        </div>

        {/* Country Quick Filter Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
          {COUNTRIES.map((c) => {
            const count = c === 'Ählisi' ? uavs.length : countryCounts.get(c) ?? 0;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCountry(c)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 font-mono-tabular ${
                  country === c
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c} · {count}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          Saýlanan süzgüçler boýunça UUA tapylmady.
        </div>
      ) : groupByCountry ? (
        <div className="space-y-8">
          {groupedByCountry.map((group) => (
            <section key={group.country} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
                <h2 className="font-display font-bold text-xl text-slate-900">
                  {group.country}
                </h2>
                <span className="text-xs text-slate-500 font-mono-tabular">
                  {group.items.length} model
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map(renderCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(renderCard)}
        </div>
      )}
    </div>
  );
}
