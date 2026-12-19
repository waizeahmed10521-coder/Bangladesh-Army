import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import {
  BMA_PARADE_IMAGE,
  BRIEFING_IMAGE,
  EDUCATION_LEVELS,
  INFANTRY_APC_IMAGE,
  MEDICAL_CMH_IMAGE,
  RECRUITMENT_INTAKES,
  RecruitmentIntake,
  RecruitmentPathway,
  SELECTION_STEPS,
} from '../data/armyData';
import { SafeImage } from './SafeImage';

interface RecruitmentViewProps {
  onApplyIntake: (intake: RecruitmentIntake) => void;
}

const PATHWAY_FILTERS: Array<'All Pathways' | RecruitmentPathway> = [
  'All Pathways',
  'Officer Cadets',
  'Technical & Medical',
  'Sainik (Soldiers)',
];

export function RecruitmentView({ onApplyIntake }: RecruitmentViewProps) {
  const [pathwayFilter, setPathwayFilter] = useState<'All Pathways' | RecruitmentPathway>(
    'All Pathways'
  );

  // Eligibility checker state
  const [checkerPathway, setCheckerPathway] = useState<RecruitmentPathway>('Officer Cadets');
  const [age, setAge] = useState('19');
  const [education, setEducation] = useState<string>('HSC / Equivalent');
  const [heightCm, setHeightCm] = useState('165');
  const [maritalStatus, setMaritalStatus] = useState<'unmarried' | 'married'>('unmarried');
  const [checked, setChecked] = useState(false);

  const visibleIntakes = useMemo(
    () =>
      pathwayFilter === 'All Pathways'
        ? RECRUITMENT_INTAKES
        : RECRUITMENT_INTAKES.filter((item) => item.pathway === pathwayFilter),
    [pathwayFilter]
  );

  const eligibilityResult = useMemo(() => {
    const parsedAge = Number(age);
    const parsedHeight = Number(heightCm);
    const notes: string[] = [];
    let eligible = true;

    if (Number.isNaN(parsedAge) || parsedAge < 15 || parsedAge > 45) {
      return {
        eligible: false,
        headline: 'Enter a valid age between 15 and 45 years.',
        notes: [],
      };
    }

    if (checkerPathway === 'Officer Cadets') {
      if (parsedAge < 16.5 || parsedAge > 21) {
        eligible = false;
        notes.push('BMA Long Course age requirement is typically 16.5 to 21 years.');
      }
      if (education === 'SSC / Equivalent') {
        eligible = false;
        notes.push('Officer Cadet entry requires at least HSC / A-Level or equivalent.');
      }
      if (maritalStatus !== 'unmarried') {
        eligible = false;
        notes.push('BMA Long Course applicants must be unmarried.');
      }
      if (parsedHeight < 157) {
        eligible = false;
        notes.push('Minimum height starts at 157 cm (female) / 163 cm (male) subject to board rules.');
      }
    } else if (checkerPathway === 'Technical & Medical') {
      if (parsedAge < 19 || parsedAge > 28) {
        eligible = false;
        notes.push('Technical and Medical short-service entry accepts ages 19 to 28 years.');
      }
      if (education !== 'MBBS / Engineering' && education !== "Master's Degree" && education !== "Bachelor's / Honours") {
        eligible = false;
        notes.push('Requires a relevant MBBS, BDS, BSc Engineering, or Honours degree.');
      }
      if (parsedHeight < 152) {
        eligible = false;
        notes.push('Height must meet minimum medical board thresholds (typically 152–163 cm).');
      }
    } else {
      if (parsedAge < 17 || parsedAge > 20) {
        eligible = false;
        notes.push('Sainik (Soldier) entry generally accepts ages 17 to 20 years.');
      }
      if (maritalStatus !== 'unmarried') {
        eligible = false;
        notes.push('Sainik candidates must be unmarried at initial enrolment.');
      }
      if (parsedHeight < 160) {
        eligible = false;
        notes.push('Minimum height guidance for Sainik entry starts around 160 cm (male 168 cm / female 160 cm).');
      }
    }

    if (eligible) {
      notes.push(
        `Your entries align with general preliminary guidelines for ${checkerPathway}. Final verification occurs at the official cantonment medical and selection board.`
      );
    }

    return {
      eligible,
      headline: eligible
        ? `Preliminarily Aligned — ${checkerPathway}`
        : `Review Requirements — ${checkerPathway}`,
      notes,
    };
  }, [age, checkerPathway, education, heightCm, maritalStatus]);

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-16">
      {/* Header split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-12 border-b border-[#DCE2DD]">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#526058] mb-2">
            Join Bangladesh Army · Careers & Entry Standards
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#14201A] leading-tight mb-4">
            Recruitment & Entry Pathways
          </h1>
          <p className="text-sm sm:text-base text-[#526058] leading-relaxed max-w-2xl mb-6">
            Explore current commissioned officer, specialist medical/engineering, and Sainik
            enlistment intakes. Candidates can prepare eligibility checks here and submit tracked
            applications through the Secure Portal.
          </p>
          <div className="text-xs text-[#526058] flex flex-wrap gap-x-4 gap-y-1">
            <span>Fair Merit-Based Selection</span>
            <span aria-hidden="true">·</span>
            <span>No Unofficial Agents</span>
            <span aria-hidden="true">·</span>
            <span>Nationwide Cantonment Boards</span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[4/3] lg:aspect-auto lg:h-full bg-[#13221C] overflow-hidden">
            <SafeImage
              src={BRIEFING_IMAGE}
              alt="Officer candidates attending an admission briefing inside the academy auditorium"
              className="w-full h-full object-cover"
              fallbackTitle="Candidate Orientation Briefing"
            />
          </div>
        </div>
      </section>

      {/* Visual Recruitment Pathway Selector */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              pathway: 'Officer Cadets' as RecruitmentPathway,
              src: BMA_PARADE_IMAGE,
              title: 'Officer Cadets (BMA Long Course)',
              detail: 'Train at Bangladesh Military Academy and earn commission as Second Lieutenant.',
            },
            {
              pathway: 'Technical & Medical' as RecruitmentPathway,
              src: MEDICAL_CMH_IMAGE,
              title: 'Technical & Medical Officers',
              detail: 'Direct short-service commission for MBBS doctors and qualified engineers.',
            },
            {
              pathway: 'Sainik (Soldiers)' as RecruitmentPathway,
              src: INFANTRY_APC_IMAGE,
              title: 'Sainik (Soldier) Entry',
              detail: 'Serve across infantry, signals, ordnance, and logistics trades nationwide.',
            },
          ].map((card) => {
            const active = pathwayFilter === card.pathway;
            return (
              <button
                key={card.pathway}
                type="button"
                onClick={() => setPathwayFilter(active ? 'All Pathways' : card.pathway)}
                className={`text-left bg-white border transition-colors flex flex-col overflow-hidden ${
                  active ? 'border-[#0B4F35] ring-1 ring-[#0B4F35]' : 'border-[#DCE2DD] hover:border-[#0B4F35]/60'
                }`}
              >
                <div className="w-full aspect-[4/3] bg-[#13221C] overflow-hidden">
                  <SafeImage
                    src={card.src}
                    alt={card.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={card.title}
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-[#14201A] mb-1">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#526058] leading-relaxed">{card.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Open Intake Schedule Table */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A]">
              Open & Upcoming Intakes
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter intakes by pathway"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EAEFED]"
          >
            {PATHWAY_FILTERS.map((filter) => {
              const active = pathwayFilter === filter;
              return (
                <button
                  key={filter}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPathwayFilter(filter)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#0B4F35] font-semibold shadow-sm'
                      : 'text-[#526058] hover:text-[#14201A]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#DCE2DD] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#DCE2DD] bg-[#F3F6F4] text-xs font-semibold text-[#526058]">
                <th className="py-3.5 px-5">Circular</th>
                <th className="py-3.5 px-5">Intake & Academy</th>
                <th className="py-3.5 px-5">Qualification & Age</th>
                <th className="py-3.5 px-5">Closing Date</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-sm">
              {visibleIntakes.map((intake) => (
                <tr key={intake.id} className="hover:bg-[#FAFBF9] transition-colors align-top">
                  <td className="py-5 px-5 font-mono text-xs text-[#0B4F35] whitespace-nowrap">
                    {intake.circularCode}
                  </td>
                  <td className="py-5 px-5">
                    <div className="font-semibold text-[#14201A] mb-1">{intake.title}</div>
                    <div className="text-xs text-[#526058]">{intake.academy}</div>
                  </td>
                  <td className="py-5 px-5 max-w-xs">
                    <div className="text-[#14201A] text-xs sm:text-sm leading-snug mb-1">
                      {intake.educationSummary}
                    </div>
                    <div className="text-xs text-[#526058] font-mono tabular-nums">
                      Age: {intake.ageRange}
                    </div>
                  </td>
                  <td className="py-5 px-5 font-mono text-xs sm:text-sm text-[#14201A] whitespace-nowrap tabular-nums">
                    {intake.closingDate}
                  </td>
                  <td className="py-5 px-5 whitespace-nowrap">
                    <span
                      className={`inline-block text-xs font-semibold px-2 py-0.5 ${
                        intake.status === 'Open'
                          ? 'text-[#0B4F35] bg-[#E8F2ED]'
                          : 'text-[#7C5B16] bg-[#FAF2E1]'
                      }`}
                    >
                      {intake.status}
                    </span>
                  </td>
                  <td className="py-5 px-5 text-right whitespace-nowrap">
                    <button
                      onClick={() => onApplyIntake(intake)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B4F35] hover:text-[#083D29]"
                    >
                      Apply via Portal
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-column: Eligibility Checker + Selection Process */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 bg-white border border-[#DCE2DD] p-6 sm:p-8">
          <p className="text-xs font-medium text-[#526058] mb-1.5">Interactive Guidance</p>
          <h2 className="font-display text-2xl font-bold text-[#14201A] mb-5">
            Preliminary Eligibility Checker
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setChecked(true);
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="checker-pathway"
                className="block text-xs font-semibold text-[#14201A] mb-1.5"
              >
                Preferred Pathway
              </label>
              <select
                id="checker-pathway"
                value={checkerPathway}
                onChange={(e) => {
                  setCheckerPathway(e.target.value as RecruitmentPathway);
                  setChecked(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] focus:border-[#0B4F35] focus:outline-none"
              >
                <option value="Officer Cadets">Officer Cadets (BMA Long Course)</option>
                <option value="Technical & Medical">Technical & Medical Officers</option>
                <option value="Sainik (Soldiers)">Sainik (Soldiers)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checker-age"
                  className="block text-xs font-semibold text-[#14201A] mb-1.5"
                >
                  Age (Years)
                </label>
                <input
                  id="checker-age"
                  type="number"
                  min={15}
                  max={45}
                  step="0.5"
                  value={age}
                  onChange={(e) => {
                    setAge(e.target.value);
                    setChecked(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] tabular-nums focus:border-[#0B4F35] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checker-height"
                  className="block text-xs font-semibold text-[#14201A] mb-1.5"
                >
                  Height (cm)
                </label>
                <input
                  id="checker-height"
                  type="number"
                  min={130}
                  max={220}
                  value={heightCm}
                  onChange={(e) => {
                    setHeightCm(e.target.value);
                    setChecked(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] tabular-nums focus:border-[#0B4F35] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checker-edu"
                  className="block text-xs font-semibold text-[#14201A] mb-1.5"
                >
                  Highest Qualification
                </label>
                <select
                  id="checker-edu"
                  value={education}
                  onChange={(e) => {
                    setEducation(e.target.value);
                    setChecked(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] focus:border-[#0B4F35] focus:outline-none"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checker-marital"
                  className="block text-xs font-semibold text-[#14201A] mb-1.5"
                >
                  Marital Status
                </label>
                <select
                  id="checker-marital"
                  value={maritalStatus}
                  onChange={(e) => {
                    setMaritalStatus(e.target.value as 'unmarried' | 'married');
                    setChecked(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] focus:border-[#0B4F35] focus:outline-none"
                >
                  <option value="unmarried">Unmarried</option>
                  <option value="married">Married</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold transition-colors"
            >
              Check Preliminary Eligibility
            </button>
          </form>

          {checked && (
            <div
              className={`mt-6 p-4 border text-sm ${
                eligibilityResult.eligible
                  ? 'bg-[#F0F7F4] border-[#B6D6C6] text-[#14201A]'
                  : 'bg-[#FDF5F5] border-[#EAC6C8] text-[#14201A]'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-2">
                {eligibilityResult.eligible ? (
                  <CheckCircle2 className="w-4 h-4 text-[#0B4F35] shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-[#B91C26] shrink-0 mt-0.5" />
                )}
                <span className="font-semibold">{eligibilityResult.headline}</span>
              </div>
              <ul className="space-y-1.5 pl-6 text-xs sm:text-sm text-[#394740] list-disc">
                {eligibilityResult.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Selection Process Steps */}
        <div className="lg:col-span-6">
          <p className="text-xs font-medium text-[#526058] mb-1.5">Step-by-Step Guide</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A] mb-6">
            Selection Process
          </h2>

          <div className="space-y-6">
            {SELECTION_STEPS.map((step) => (
              <div key={step.index} className="pb-6 border-b border-[#DCE2DD] last:border-b-0 flex gap-5">
                <div className="font-mono text-lg font-semibold text-[#9E782B] tabular-nums shrink-0 w-8">
                  {step.index}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#14201A] mb-1.5">{step.title}</h3>
                  <p className="text-sm text-[#526058] leading-relaxed">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
