import { ArrowRight } from 'lucide-react';
import {
  BMA_PARADE_IMAGE,
  BRIDGE_IMAGE,
  BRIEFING_IMAGE,
  HERO_IMAGE,
  INFANTRY_APC_IMAGE,
  MEDICAL_CMH_IMAGE,
  NewsArticle,
} from '../data/armyData';
import { ArmyEmblem } from './ArmyEmblem';
import { SafeImage } from './SafeImage';
import { PageId } from './Navbar';

interface HomeViewProps {
  articles: NewsArticle[];
  onNavigate: (page: PageId) => void;
  onSelectArticle: (article: NewsArticle) => void;
}

const INSTITUTIONAL_FACTS = [
  { value: '1971', label: 'Year Raised in Liberation War' },
  { value: '60+', label: 'UN Peacekeeping Missions Served' },
  { value: '10+', label: 'Regional Operational Divisions' },
  { value: '24/7', label: 'National Readiness & Relief' },
];

const MANDATE_PILLARS = [
  {
    index: '01',
    title: 'Territorial Sovereignty',
    description:
      'Safeguarding the independence and borders of the People’s Republic of Bangladesh through disciplined readiness.',
  },
  {
    index: '02',
    title: 'Disaster Response & Civil Aid',
    description:
      'Rapid flood relief, emergency medical care, and modular bridge restoration alongside civil administration.',
  },
  {
    index: '03',
    title: 'National Infrastructure',
    description:
      'Engineering highways, cantonment corridors, and strategic river crossings supporting economic development.',
  },
  {
    index: '04',
    title: 'Global Peacekeeping',
    description:
      'Contributing trained infantry, medical, and engineering contingents under United Nations peace mandates.',
  },
];

export function HomeView({ articles, onNavigate, onSelectArticle }: HomeViewProps) {
  const leadStory = articles[0];
  const secondaryStories = articles.slice(1, 3);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative min-h-[560px] lg:min-h-[640px] flex items-end bg-[#102019] overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Bangladesh Army ceremonial parade formation beneath the waving national flag in Dhaka at dawn"
            className="w-full h-full object-cover object-center"
            fallbackTitle="Bangladesh Army Parade Ground"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D1A14]/92 via-[#0D1A14]/55 to-[#0D1A14]/25"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-14 lg:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-5">
              <ArmyEmblem className="w-12 h-12 shrink-0" />
              <div className="text-xs sm:text-sm font-medium tracking-wide text-[#E6ECE8]">
                <span>People’s Republic of Bangladesh</span>
                <span aria-hidden="true" className="mx-2 text-[#D8B968]">
                  ·
                </span>
                <span className="font-bengali">বাংলাদেশ সেনাবাহিনী</span>
              </div>
            </div>

            <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.08] tracking-tight text-white mb-4">
              Bangladesh Army
            </h1>

            <p className="font-bengali text-base sm:text-lg text-[#F0DFAB] mb-2">
              সমরে আমরা শান্তিতে আমরা সর্বত্র আমরা দেশের তরে
            </p>
            <p className="text-base sm:text-lg text-[#DCE4DF] leading-relaxed max-w-2xl mb-8">
              In War, In Peace, We are Everywhere for our Country. Stay informed with official-style
              news dispatches, review recruitment intakes, and manage applications through the secure
              portal.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                onClick={() => onNavigate('recruitment')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold border border-[#C5A049]/45 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Recruitment
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('portal')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-white underline underline-offset-4 decoration-[#D8B968]/80 hover:text-[#F0DFAB] transition-colors whitespace-nowrap shrink-0"
              >
                Open Secure Portal
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Key Institutional Facts Strip */}
      <section className="bg-white border-b border-[#DCE2DD]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {INSTITUTIONAL_FACTS.map((fact) => (
              <div key={fact.label} className="lg:border-r lg:last:border-r-0 border-[#E5EAE6] lg:pr-6">
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0B4F35] tabular-nums mb-1">
                  {fact.value}
                </div>
                <div className="text-xs sm:text-sm text-[#526058] leading-snug">
                  {fact.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured News Updates — 3-Tier Editorial Layout */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-10 border-b border-[#DCE2DD]">
          <div>
            <p className="text-xs font-medium text-[#526058] mb-2">
              Press Dispatches & Announcements
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14201A]">
              Latest News Updates
            </h2>
          </div>
          <button
            onClick={() => onNavigate('news')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4F35] hover:text-[#083D29] whitespace-nowrap shrink-0"
          >
            View All Dispatches
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Lead Story */}
          {leadStory && (
            <article
              onClick={() => onSelectArticle(leadStory)}
              className="lg:col-span-7 group cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] lg:aspect-[16/10] bg-[#13221C] overflow-hidden mb-5">
                {leadStory.imageUrl ? (
                  <SafeImage
                    src={leadStory.imageUrl}
                    alt={leadStory.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    fallbackTitle={leadStory.title}
                  />
                ) : (
                  <div className="w-full h-full flex items-end p-8 bg-gradient-to-br from-[#0B4F35] to-[#102019] text-white">
                    <span className="font-mono text-xs text-[#E6C97A]">
                      {leadStory.referenceCode}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-[#526058] mb-2.5">
                <span className="font-medium text-[#0B4F35]">{leadStory.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{leadStory.publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{leadStory.readTime}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A] group-hover:text-[#0B4F35] transition-colors leading-tight mb-3">
                {leadStory.title}
              </h3>
              <p className="text-sm sm:text-base text-[#526058] leading-relaxed max-w-2xl">
                {leadStory.summary}
              </p>
            </article>
          )}

          {/* Secondary Features */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:border-l border-[#DCE2DD] lg:pl-8">
            {secondaryStories.map((story) => (
              <article
                key={story.id}
                onClick={() => onSelectArticle(story)}
                className="group cursor-pointer pb-8 last:pb-0 border-b last:border-b-0 border-[#E5EAE6]"
              >
                <div className="grid grid-cols-12 gap-4 items-start">
                  <div className="col-span-5 aspect-[4/3] bg-[#13221C] overflow-hidden">
                    {story.imageUrl ? (
                      <SafeImage
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        fallbackTitle={story.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#0B4F35] text-white font-mono text-xs p-2 text-center">
                        {story.referenceCode}
                      </div>
                    )}
                  </div>
                  <div className="col-span-7">
                    <div className="flex items-center gap-1.5 text-xs text-[#526058] mb-1.5">
                      <span className="font-medium text-[#0B4F35]">{story.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{story.publishedDate}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#14201A] group-hover:text-[#0B4F35] transition-colors leading-snug mb-2">
                      {story.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526058] line-clamp-2 leading-relaxed">
                      {story.summary}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            <div className="pt-2">
              <button
                onClick={() => onNavigate('about')}
                className="text-sm font-medium text-[#14201A] hover:text-[#0B4F35] underline underline-offset-4 decoration-[#B8C4BC] transition-colors"
              >
                Read about Bangladesh Army Corps & Heritage
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Mandate & Infrastructure Impact Band */}
      <section className="bg-white border-y border-[#DCE2DD]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#526058] mb-2">National Mandate</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14201A] mb-6 leading-tight">
                Dedicated to Defense, Relief, and Nation Building
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {MANDATE_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="pt-4 border-t border-[#DCE2DD]">
                    <div className="font-mono text-xs text-[#9E782B] mb-1.5">{pillar.index}.</div>
                    <h3 className="text-base font-semibold text-[#14201A] mb-1.5">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#526058] leading-relaxed">{pillar.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="h-full flex flex-col">
                <div className="aspect-[16/10] lg:aspect-auto lg:flex-1 bg-[#13221C] overflow-hidden">
                  <SafeImage
                    src={BRIDGE_IMAGE}
                    alt="Bangladesh Army combat engineers surveying a wide river bridge infrastructure project"
                    className="w-full h-full object-cover"
                    fallbackTitle="Corps of Engineers Bridge Project"
                  />
                </div>
                <figcaption className="text-xs text-[#526058] mt-3">
                  Corps of Engineers reviewing highway bridge structural links across Bangladesh’s
                  river network.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Field Readiness & Institutional Gallery */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 lg:pt-20">
        <div className="pb-6 mb-8 border-b border-[#DCE2DD]">
          <p className="text-xs font-medium text-[#526058] mb-1.5">Across the Forces</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A]">
            Service, Training & Medical Excellence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              src: INFANTRY_APC_IMAGE,
              title: 'Infantry & Armoured Readiness',
              caption: 'Mechanized infantry units training beside Bangladesh Army armored carriers.',
            },
            {
              src: BMA_PARADE_IMAGE,
              title: 'Bangladesh Military Academy',
              caption: 'Officer cadets marching in ceremonial formation beneath the Chattogram hills.',
            },
            {
              src: MEDICAL_CMH_IMAGE,
              title: 'Combined Military Hospitals',
              caption: 'Army Medical Corps physicians providing specialized care nationwide.',
            },
          ].map((item) => (
            <figure key={item.title} className="bg-white border border-[#DCE2DD] flex flex-col">
              <div className="aspect-[4/3] bg-[#13221C] overflow-hidden">
                <SafeImage
                  src={item.src}
                  alt={item.caption}
                  className="w-full h-full object-cover"
                  fallbackTitle={item.title}
                />
              </div>
              <figcaption className="p-4">
                <div className="text-sm font-semibold text-[#14201A] mb-1">{item.title}</div>
                <div className="text-xs text-[#526058] leading-relaxed">{item.caption}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Recruitment & Secure Portal Callout */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="bg-[#102019] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden">
          <div className="lg:col-span-5 min-h-[260px]">
            <SafeImage
              src={BRIEFING_IMAGE}
              alt="Young Bangladeshi officer candidates seated inside a military academy briefing auditorium"
              className="w-full h-full object-cover"
              fallbackTitle="Officer Candidate Briefing"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#E6C97A] mb-3">
              Join Bangladesh Army · Current 2026–2027 Intakes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-4">
              Begin Your Service Through the Official Recruitment Pathways
            </h2>
            <p className="text-sm sm:text-base text-[#D3DDD7] leading-relaxed max-w-xl mb-8">
              Check your eligibility for the 97th BMA Long Course, Direct Short Service Commission,
              or Sainik Soldier entry. Sign in to the Secure Portal to submit and track your
              application status online.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                onClick={() => onNavigate('recruitment')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B4F35] hover:bg-[#116846] text-white text-sm font-semibold border border-[#C5A049]/50 transition-colors whitespace-nowrap shrink-0"
              >
                View Open Intakes
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('portal')}
                className="text-sm font-medium text-[#F0DFAB] hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Access Applicant Portal
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
