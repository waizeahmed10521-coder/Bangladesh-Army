import { useMemo, useState } from 'react';
import { BRIDGE_IMAGE, CANTONMENTS, CORPS_LIST } from '../data/armyData';
import { ArmyEmblem } from './ArmyEmblem';
import { SafeImage } from './SafeImage';

export function AboutView() {
  const [divisionFilter, setDivisionFilter] = useState('All');

  const divisions = useMemo(
    () => ['All', ...Array.from(new Set(CANTONMENTS.map((c) => c.division)))],
    []
  );

  const visibleCantonments = useMemo(
    () =>
      divisionFilter === 'All'
        ? CANTONMENTS
        : CANTONMENTS.filter((c) => c.division === divisionFilter),
    [divisionFilter]
  );

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-16">
      {/* Intro & Heritage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-12 border-b border-[#DCE2DD]">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
            <ArmyEmblem className="w-12 h-12 shrink-0" />
            <span className="font-bengali text-sm font-medium text-[#0B4F35]">
              বাংলাদেশ সেনাবাহিনী · প্রতিষ্ঠা ১৯৭১
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#14201A] leading-tight mb-5">
            Heritage, Mandate & Structure
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-[#394740] leading-[1.75] max-w-2xl">
            <p>
              Born during the historic 1971 Liberation War of Bangladesh, the Bangladesh Army is the
              largest branch and land warfare force of the Bangladesh Armed Forces. Guided by its
              constitutional duty, it protects national sovereignty while standing beside citizens in
              emergencies.
            </p>
            <p>
              Beyond territorial defense, Bangladesh Army formations regularly assist civil
              authorities in flood rescue, infrastructure development, medical outreach, and
              international peacekeeping under the United Nations flag.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <figure className="h-full flex flex-col">
            <div className="aspect-[16/10] lg:aspect-auto lg:flex-1 bg-[#13221C] overflow-hidden">
              <SafeImage
                src={BRIDGE_IMAGE}
                alt="Bangladesh Army engineers surveying a concrete highway bridge over a wide river"
                className="w-full h-full object-cover"
                fallbackTitle="Bangladesh Army Engineering Corps"
              />
            </div>
            <figcaption className="text-xs text-[#526058] mt-2.5">
              Military engineering teams supporting national connectivity and delta infrastructure.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Major Arms & Corps */}
      <section>
        <div className="mb-8">
          <p className="text-xs font-medium text-[#526058] mb-1.5">Organizational Capabilities</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A]">
            Principal Arms & Services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORPS_LIST.map((corps, index) => (
            <div key={corps.name} className="bg-white border border-[#DCE2DD] flex flex-col">
              <div className="aspect-[4/3] bg-[#13221C] overflow-hidden">
                <SafeImage
                  src={corps.imageUrl}
                  alt={corps.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={corps.name}
                />
              </div>
              <div className="p-6">
                <div className="font-mono text-xs text-[#9E782B] mb-1.5">
                  {String(index + 1).padStart(2, '0')}.
                </div>
                <h3 className="text-base font-semibold text-[#14201A] mb-2">{corps.name}</h3>
                <p className="text-sm text-[#526058] leading-relaxed">{corps.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Major Cantonments Directory */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[#526058] mb-1.5">Regional Presence</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A]">
              Major Cantonments Across Bangladesh
            </h2>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-[#EAEFED]">
            {divisions.map((div) => {
              const active = divisionFilter === div;
              return (
                <button
                  key={div}
                  onClick={() => setDivisionFilter(div)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#0B4F35] font-semibold shadow-sm'
                      : 'text-[#526058] hover:text-[#14201A]'
                  }`}
                >
                  {div}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#DCE2DD] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DCE2DD] bg-[#F3F6F4] text-xs font-semibold text-[#526058]">
                <th className="py-3 px-5">Cantonment</th>
                <th className="py-3 px-5">Division</th>
                <th className="py-3 px-5">Key Formation</th>
                <th className="py-3 px-5">Primary Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-sm">
              {visibleCantonments.map((c) => (
                <tr key={c.name} className="hover:bg-[#FAFBF9] transition-colors">
                  <td className="py-4 px-5 font-semibold text-[#14201A] whitespace-nowrap">
                    {c.name}
                  </td>
                  <td className="py-4 px-5 text-[#526058] whitespace-nowrap">{c.division}</td>
                  <td className="py-4 px-5 text-[#14201A]">{c.formation}</td>
                  <td className="py-4 px-5 text-[#526058]">{c.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
