export type NewsCategory =
  | 'Operations'
  | 'Peacekeeping'
  | 'Disaster Relief'
  | 'Training'
  | 'Circulars';

export interface NewsArticle {
  id: string;
  referenceCode: string;
  title: string;
  category: NewsCategory;
  publishedDate: string;
  readTime: string;
  summary: string;
  body: string[];
  imageUrl?: string;
  imageCaption?: string;
  source?: 'curated' | 'bulletin';
}

export type RecruitmentPathway = 'Officer Cadets' | 'Technical & Medical' | 'Sainik (Soldiers)';

export interface RecruitmentIntake {
  id: string;
  circularCode: string;
  title: string;
  pathway: RecruitmentPathway;
  educationSummary: string;
  ageRange: string;
  closingDate: string;
  status: 'Open' | 'Upcoming' | 'Closed';
  academy: string;
  highlights: string[];
}

export interface CantonmentInfo {
  name: string;
  division: string;
  formation: string;
  established: string;
  role: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_bd_army_parade_1797651927977.jpg';
export const BRIDGE_IMAGE = '/src/assets/images/corps_infrastructure_bridge_1797651929798.jpg';
export const BRIEFING_IMAGE = '/src/assets/images/recruitment_briefing_hall_1797651930122.jpg';
export const INFANTRY_APC_IMAGE = '/src/assets/images/bd_army_infantry_patrol_1797655696113.jpg';
export const BMA_PARADE_IMAGE = '/src/assets/images/bd_army_bma_parade_1797655696774.jpg';
export const MEDICAL_CMH_IMAGE = '/src/assets/images/bd_army_medical_cmh_1797655696832.jpg';
export const RELIEF_IMAGE = '/src/assets/images/news_relief_engineering_1797651929282.jpg';
export const PEACEKEEPING_IMAGE = '/src/assets/images/news_peacekeeping_ops_1797651929353.jpg';
export const BMA_TRAINING_IMAGE = '/src/assets/images/news_bma_training_1797651929209.jpg';

export const NEWS_CATEGORIES: Array<'All' | NewsCategory> = [
  'All',
  'Operations',
  'Peacekeeping',
  'Disaster Relief',
  'Training',
  'Circulars',
];

export const CURATED_NEWS: NewsArticle[] = [
  {
    id: 'peacekeeping-rotation-2026',
    referenceCode: 'ISPR-2026-118',
    title: 'Bangladesh Peacekeeping Contingent Completes Annual Field Medical Rotation',
    category: 'Peacekeeping',
    publishedDate: '14 Dec 2026',
    readTime: '4 min read',
    summary:
      'Joint infantry and medical personnel concluded a six-month community health and route-security mandate under United Nations peacekeeping operations.',
    body: [
      'A composite contingent from the Bangladesh Army has completed its scheduled rotation providing convoy security, civil-military liaison, and mobile primary healthcare to remote rural settlements.',
      'During the deployment period, field medical teams delivered emergency triage, maternal care, and potable water assessments alongside local humanitarian partners.',
      'Bangladesh remains one of the leading troop-contributing nations globally, upholding disciplined operational standards in complex peacekeeping environments since 1988.',
    ],
    imageUrl: PEACEKEEPING_IMAGE,
    imageCaption: 'Fig. 1 — Peacekeeping officers reviewing sector route logistics during field coordination.',
    source: 'curated',
  },
  {
    id: 'monsoon-pontoon-relief-2026',
    referenceCode: 'ISPR-2026-114',
    title: 'Corps of Engineers Deploys Rapid Pontoon Bridge and Relief Supplies',
    category: 'Disaster Relief',
    publishedDate: '09 Dec 2026',
    readTime: '3 min read',
    summary:
      'Army engineering battalions restored vital river crossings and moved dry rations, water purifiers, and medical kits to flood-affected upazilas.',
    body: [
      'Responding to civil administration requests following heavy seasonal rainfall, the Corps of Engineers erected a modular pontoon crossing within 36 hours to reconnect cut-off agricultural markets and clinics.',
      'Infantry and supply teams coordinated boat-borne relief convoys distributing clean drinking water, baby food, and essential medicines directly to sheltered families.',
      'Post-flood structural assessments of embankments and rural feeder roads continue in partnership with local district authorities.',
    ],
    imageUrl: RELIEF_IMAGE,
    imageCaption: 'Fig. 2 — Engineers inspecting river crossing stability while soldiers unload relief crates.',
    source: 'curated',
  },
  {
    id: 'bma-winter-exercise-2026',
    referenceCode: 'ISPR-2026-109',
    title: 'Officer Cadets Complete Endurance Training at Bangladesh Military Academy',
    category: 'Training',
    publishedDate: '02 Dec 2026',
    readTime: '3 min read',
    summary:
      'Senior-term cadets at Bhatiary completed hill-terrain navigation, tactical obstacle drills, and unit leadership assessments ahead of commissioning.',
    body: [
      'Officer cadets of the Bangladesh Military Academy completed their culminating winter field exercise across the forested ridges of Bhatiary, Chattogram.',
      'Training focused on small-unit command, physical stamina, rapid decision-making under fatigue, and ethical leadership consistent with the academy motto of service and honor.',
      'Successful cadets will join regiments across infantry, artillery, armoured, engineers, signals, and logistic corps following the passing-out parade.',
    ],
    imageUrl: BMA_TRAINING_IMAGE,
    imageCaption: 'Fig. 3 — Cadets navigating a morning tactical obstacle course in the Chattogram hills.',
    source: 'curated',
  },
  {
    id: 'bma-97th-circular-notice',
    referenceCode: 'REC-2026-097',
    title: 'Circular Issued for 97th BMA Long Course Preliminary Selection',
    category: 'Circulars',
    publishedDate: '28 Nov 2026',
    readTime: '2 min read',
    summary:
      'Eligible unmarried Bangladeshi citizens may review academic, height, and age requirements and prepare online applications before the closing deadline.',
    body: [
      'Applications are invited for commissioning as regular officers through the 97th Bangladesh Military Academy (BMA) Long Course.',
      'Preliminary medical and viva examinations will take place at designated cantonment boards across Dhaka, Chattogram, Bogura, Jashore, Cumilla, Sylhet, Rangpur, and Mymensingh.',
      'Candidates may use the Recruitment Eligibility Checker on this portal and submit an applicant record through the Secure Portal.',
    ],
    imageUrl: BMA_PARADE_IMAGE,
    imageCaption: 'Fig. 4 — Officer cadets marching during a passing-out parade at BMA Bhatiary.',
    source: 'curated',
  },
  {
    id: 'infrastructure-bridge-audit',
    referenceCode: 'ISPR-2026-102',
    title: 'Army Special Works Organization Reviews Regional Highway Bridge Links',
    category: 'Operations',
    publishedDate: '20 Nov 2026',
    readTime: '3 min read',
    summary:
      'Field engineers conducted structural load reviews and approach-road inspections supporting national transport corridors.',
    body: [
      'Specialist officers from the Corps of Engineers carried out seasonal structural audits on key river crossings and highway segments built under military engineering supervision.',
      'Modern telemetry checks, drainage maintenance, and embankment slope reinforcement were completed ahead of peak winter freight movement.',
      'These nation-building assignments reflect the army’s enduring commitment to national development alongside territorial defense.',
    ],
    imageUrl: BRIDGE_IMAGE,
    imageCaption: 'Fig. 5 — Combat engineers reviewing structural blueprints overlooking a major river bridge.',
    source: 'curated',
  },
  {
    id: 'amc-medical-intake-notice',
    referenceCode: 'REC-2026-041',
    title: 'Special Purpose Commission Open for Qualified Medical and Engineering Graduates',
    category: 'Circulars',
    publishedDate: '12 Nov 2026',
    readTime: '2 min read',
    summary:
      'MBBS doctors and BSc Engineering graduates are invited to review the Army Medical Corps and Corps of Engineers short-service commission schedule.',
    body: [
      'The Bangladesh Army welcomes applications from qualified doctors, dentists, civil engineers, electrical engineers, and ICT specialists seeking direct short-service commission.',
      'Selected professionals undergo condensed military orientation at the Bangladesh Military Academy before serving in Combined Military Hospitals and technical formations.',
    ],
    imageUrl: MEDICAL_CMH_IMAGE,
    imageCaption: 'Fig. 6 — Army Medical Corps physicians reviewing patient care at a Combined Military Hospital.',
    source: 'curated',
  },
];

export const RECRUITMENT_INTAKES: RecruitmentIntake[] = [
  {
    id: 'bma-97-long-course',
    circularCode: 'CIR-BMA-97',
    title: '97th BMA Long Course (Commissioned Officers)',
    pathway: 'Officer Cadets',
    educationSummary: 'HSC / A-Level (GPA 5.0 in either SSC or HSC; min 4.5 in the other)',
    ageRange: '16.5 – 21 years',
    closingDate: '25 Jan 2027',
    status: 'Open',
    academy: 'Bangladesh Military Academy, Bhatiary',
    highlights: [
      'Three-year integrated military training and honours degree program.',
      'Open to both male and female unmarried Bangladeshi citizens.',
      'Commissioned in the rank of Second Lieutenant upon graduation.',
    ],
  },
  {
    id: 'amc-62-short-service',
    circularCode: 'CIR-AMC-62',
    title: 'Army Medical Corps — Direct Short Service Commission',
    pathway: 'Technical & Medical',
    educationSummary: 'MBBS / BDS from a BMDC-recognized institution with internship',
    ageRange: 'Up to 28 years',
    closingDate: '10 Feb 2027',
    status: 'Open',
    academy: 'Armed Forces Medical Institute & BMA',
    highlights: [
      'Direct commission in the rank of Captain for qualified medical doctors.',
      'Clinical postings across Combined Military Hospitals nationwide.',
      'Opportunities for postgraduate fellowship and UN medical missions.',
    ],
  },
  {
    id: 'eng-sig-eme-special',
    circularCode: 'CIR-TEC-54',
    title: 'Technical Graduate Officers (Engineers, Signals & EME)',
    pathway: 'Technical & Medical',
    educationSummary: 'BSc in Civil, EEE, CSE, Mechanical, or Telecom (min CGPA 3.00)',
    ageRange: '19 – 26 years',
    closingDate: '28 Feb 2027',
    status: 'Upcoming',
    academy: 'Bangladesh Military Academy, Bhatiary',
    highlights: [
      'Serve in national infrastructure, secure defense communications, or fleet engineering.',
      'Six-month focused military orientation followed by corps specialization.',
    ],
  },
  {
    id: 'sainik-gd-2027',
    circularCode: 'CIR-SNK-27',
    title: 'Sainik (Soldier) General Duty & Technical Trade Entry',
    pathway: 'Sainik (Soldiers)',
    educationSummary: 'SSC / Equivalent (min GPA 3.00 for General Duty; 3.50 for Technical)',
    ageRange: '17 – 20 years',
    closingDate: '15 Jan 2027',
    status: 'Open',
    academy: 'Regimental Training Centres Nationwide',
    highlights: [
      'District-based physical, written, and medical selection rallies.',
      'Full accommodation, ration, medical care, and pension benefits.',
      'Clear progression path across infantry, signals, medical, and ordnance trades.',
    ],
  },
];

export const SELECTION_STEPS = [
  {
    index: '01',
    title: 'Portal Application & Verification',
    detail:
      'Register in the Secure Portal, verify your academic and district details, and receive a unique tracking reference code.',
  },
  {
    index: '02',
    title: 'Preliminary Medical & Viva',
    detail:
      'Appear at your assigned cantonment selection board for height, weight, vision screening, and initial oral interview.',
  },
  {
    index: '03',
    title: 'Written Exam & ISSB Assessment',
    detail:
      'Officer candidates complete written aptitude tests followed by the four-day Inter Services Selection Board (ISSB) evaluation.',
  },
  {
    index: '04',
    title: 'Final Medical & Academy Joining',
    detail:
      'Cleared candidates undergo final medical board confirmation before receiving official joining instructions.',
  },
];

export const CORPS_LIST = [
  {
    name: 'Armoured Corps & Infantry',
    role: 'Frontline maneuver, territorial defense, and rapid national response.',
    imageUrl: INFANTRY_APC_IMAGE,
  },
  {
    name: 'Regiment of Artillery & Air Defence',
    role: 'Precision fire support, radar vigilance, and airspace protection.',
    imageUrl: HERO_IMAGE,
  },
  {
    name: 'Corps of Engineers',
    role: 'Bridges, highways, flood control, and combat mobility infrastructure.',
    imageUrl: BRIDGE_IMAGE,
  },
  {
    name: 'Corps of Signals',
    role: 'Encrypted command networks, cyber resilience, and tactical radio links.',
    imageUrl: PEACEKEEPING_IMAGE,
  },
  {
    name: 'Army Medical Corps',
    role: 'Combined Military Hospitals, field triage, and UN humanitarian care.',
    imageUrl: MEDICAL_CMH_IMAGE,
  },
  {
    name: 'Ordnance, ASC & EME',
    role: 'Logistics, supply chains, vehicle readiness, and technical maintenance.',
    imageUrl: RELIEF_IMAGE,
  },
];

export const CANTONMENTS: CantonmentInfo[] = [
  {
    name: 'Dhaka Cantonment',
    division: 'Dhaka',
    formation: 'Army Headquarters & 9th/Logistics Area',
    established: '1950s',
    role: 'Central Command, AHQ, and Combined Military Hospital Dhaka.',
  },
  {
    name: 'Chattogram Cantonment',
    division: 'Chattogram',
    formation: '24th Infantry Division',
    established: '1970s',
    role: 'Southeastern strategic command and proximity to BMA Bhatiary.',
  },
  {
    name: 'Bogura Cantonment',
    division: 'Rajshahi',
    formation: '11th Infantry Division',
    established: '1976',
    role: 'Northern regional defense and Armoured Corps training center.',
  },
  {
    name: 'Jashore Cantonment',
    division: 'Khulna',
    formation: '55th Infantry Division',
    established: '1948',
    role: 'Southwestern operational hub and historic infantry base.',
  },
  {
    name: 'Savar Cantonment',
    division: 'Dhaka',
    formation: '9th Infantry Division',
    established: '1976',
    role: 'Capital ring defense and rapid disaster-relief mobilization.',
  },
  {
    name: 'Cumilla Cantonment',
    division: 'Chattogram',
    formation: '33rd Infantry Division',
    established: '1940s',
    role: 'Eastern flank readiness and military heritage site.',
  },
  {
    name: 'Sylhet Cantonment',
    division: 'Sylhet',
    formation: '17th Infantry Division',
    established: '2013',
    role: 'Northeastern regional security and flood-response command.',
  },
  {
    name: 'Ramu Cantonment',
    division: 'Chattogram',
    formation: '10th Infantry Division',
    established: '2015',
    role: 'Coastal corridor stability and humanitarian logistics.',
  },
  {
    name: 'Ghatail Cantonment',
    division: 'Dhaka',
    formation: '19th Infantry Division',
    established: '1978',
    role: 'Central northern sector operations and training grounds.',
  },
  {
    name: 'Mymensingh Cantonment',
    division: 'Mymensingh',
    formation: 'ARTDOC Hub',
    established: '1975',
    role: 'Army Training and Doctrine Command headquarters.',
  },
];

export const BANGLADESH_DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Khulna',
  'Sylhet',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Cumilla',
  'Bogura',
  'Jashore',
  'Gazipur',
  'Narayanganj',
  'Tangail',
  'Noakhali',
  'Cox’s Bazar',
  'Dinajpur',
  'Pabna',
  'Faridpur',
  'Other District',
];

export const EDUCATION_LEVELS = [
  'SSC / Equivalent',
  'HSC / Equivalent',
  "Bachelor's / Honours",
  'MBBS / Engineering',
  "Master's Degree",
] as const;

export const APPLICATION_STATUS_LABELS: Record<
  string,
  { label: string; className: string }
> = {
  submitted: {
    label: 'Submitted',
    className: 'text-[#0B4F35] bg-[#E8F2ED]',
  },
  under_review: {
    label: 'Under Review',
    className: 'text-[#7C5B16] bg-[#FAF2E1]',
  },
  shortlisted: {
    label: 'Shortlisted',
    className: 'text-[#0B4F35] bg-[#DCEEE5]',
  },
  approved: {
    label: 'Approved',
    className: 'text-[#0B4F35] bg-[#D1EADF]',
  },
  declined: {
    label: 'Declined',
    className: 'text-[#991B22] bg-[#FCEAEA]',
  },
  withdrawn: {
    label: 'Withdrawn',
    className: 'text-[#4B5851] bg-[#ECEFED]',
  },
};
