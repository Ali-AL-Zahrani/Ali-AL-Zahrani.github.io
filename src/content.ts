// Single source of truth for every word on the site.
// Rules (see CLAUDE.md §5): no dates, no invented facts, no certificate files,
// no phone number, no GPA. Components only read from this file.

export type Link = { label: string; href: string; external?: boolean }

/** A result. Without a figure it is shown as a plain line, not a big number. */
export type Metric = { figure?: string; label: string }

export type Project = {
  slug: string
  mission: string
  name: string
  nameAr?: string
  badge?: string
  context: string
  description: string
  built: string[]
  builtHeading?: string
  results: Metric[]
  /** Shown instead of metrics when a project has no numbers. */
  resultsLine?: string
  resultsNote?: string
  stack: string[]
  links: Link[]
  /** Natural planet colour, used for the small marker in Log mode. */
  colour: string
}

export type Experience = {
  title: string
  org: string
  kind?: string
  points: string[]
}

export type Club = { slug: string; name: string; role: string; summary: string }

export type Activity = {
  slug: string
  title: string
  titleAr: string
  hours: number
}

export const person = {
  name: 'Ali AlZahrani',
  hudName: 'ALI ALZAHRANI',
  coordinates: '24.71°N 46.68°E',
  city: 'Riyadh',
  role: 'AI ENGINEER — LLMs · RAG · EARTH-OBSERVATION AI',
  intro:
    'Computer Science graduate from IMSIU in Riyadh. I build AI systems that have to be right: retrieval assistants that cite their sources, satellite-change detection that an analyst can check, and health monitors that refuse bad sensor data.',
  email: 'ali.a.alzahrani2000@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ali-ahmed-alzahrani',
  github: 'https://github.com/Ali-AL-Zahrani',
  resume: '/resume.pdf',
}

export type StationGroup = { label: string; entries: Experience[] }

// Three separate groups, in this order: education, work experience, training programmes.
export const station: StationGroup[] = [
  {
    label: 'Education',
    entries: [
      {
        title: 'B.Sc. Computer Science',
        org: 'Imam Mohammad Ibn Saud Islamic University (IMSIU)',
        kind: 'Graduated',
        points: [],
      },
    ],
  },
  {
    label: 'Experience',
    entries: [
      {
        title: 'Agentic AI Engineer Intern',
        org: 'APTWatch, Riyadh',
        kind: 'Co-op training',
        points: [
          'Built a secure, multi-tenant, bilingual (Arabic/English) RAG assistant for two enterprise platforms: IMTITHAL (governance, risk and compliance) and EMDAD (ERP and procurement), with answers that cite their sources.',
          'Designed an 11-stage FastAPI pipeline with two security gates (JWT, RBAC) that enforce tenant and role isolation inside Chroma vector queries: 0 isolation breaches, 14 / 14 evaluation cases passed, 179 automated tests.',
          'Raised the retrieval relevance margin 7× with hybrid search and re-ranking; added multi-LLM fallback for resilience.',
          'Co-authored two published technical white papers: Semantic Retrieval for Enterprise RAG Systems (15 pages) and Hardware Acceleration in Modern AI Infrastructure (11 pages; wrote the TPU and DPU sections).',
        ],
      },
      {
        title: 'Co-founder',
        org: 'Yaqth',
        kind: 'Startup',
        points: [
          'Co-founded a startup that built an Apple Watch safety app for people with epilepsy: it detected seizure-like movement and automatically alerted caregivers with the user’s live location.',
          'Took the idea through a startup accelerator program, from concept to a working prototype.',
        ],
      },
    ],
  },
  {
    label: 'Training programmes',
    entries: [
      {
        title: 'AI Foundation Program',
        org: 'Apple Developer Academy',
        points: [
          'Selected for the first AI-focused cohort. Intensive program on AI and data-driven product development, plus Swift and iOS.',
        ],
      },
      {
        title: 'Full Stack AI Engineering Bootcamp',
        org: 'SAAI, Riyadh',
        points: [],
      },
    ],
  },
]

export const projects: Project[] = [
  {
    slug: 'mirsad',
    mission: 'MISSION 01',
    name: 'Mirsad',
    nameAr: 'مرصاد',
    badge: '3RD PLACE — GEOSPACE HACKATHON',
    context: 'Solo project · GeoSpace Hackathon, IMSIU (AI & Defense Data Analytics track)',
    description:
      'An AI early-warning system that detects change at sites from free satellite imagery (Sentinel-2 and Sentinel-1) and writes the alert report in Arabic for an analyst.',
    built: [
      'Change-detection pipeline: spectral filter (NDBI with cloud mask), then an FC-Siam-diff model in PyTorch trained on the OSCD dataset, then severity ranking of the changed areas.',
      'Sentinel-1 radar cross-check that confirms optical alerts and still finds change under clouds.',
      'Arabic reports written by ALLaM-7B (SDAIA) running locally through Ollama. The model writes only the narrative; every number is written by code and automatically checked against the detection output.',
      'Human in the loop: the system takes no action on its own; an analyst confirms or rejects every alert in a right-to-left Arabic Streamlit app.',
    ],
    results: [
      { figure: '3rd place', label: 'at the GeoSpace Hackathon, IMSIU (solo entry)' },
      { figure: '88.3%', label: 'object-level recall on the OSCD test set (574 of 650 real changes)' },
      { figure: '75%', label: 'precision on the top 10 alerts after severity ranking' },
      { figure: '0', label: 'wrong numbers in the generated Arabic reports (every figure computed in code and checked automatically)' },
    ],
    resultsNote: 'Demo sites are public civilian construction sites, used only as a simulation.',
    stack: ['Python', 'PyTorch', 'Sentinel-1/2 (Copernicus)', 'ALLaM-7B', 'Ollama', 'Streamlit'],
    links: [{ label: 'Code', href: 'https://github.com/Ali-AL-Zahrani/mirsad', external: true }],
    colour: '#B8935E',
  },
  {
    slug: 'terra-sentinel-x',
    mission: 'MISSION 02',
    name: 'TERRA-SENTINEL X',
    badge: '1ST PLACE — RIYADH',
    context:
      'NASA Space Apps Challenge 2026 (Riyadh, Saudi Space Community) · Team ORBION (6 members) · Team lead & NISAR data engineer · Challenge: Dancing with the SARs',
    description:
      'A web platform that maps floods through clouds by comparing NISAR L-band radar images from before and after a flood, and shows the evidence behind every detection.',
    builtHeading: 'What I built / led',
    built: [
      'Led a cross-disciplinary team of six (Computer Science, Electrical and Telecommunications Engineering).',
      'Owned the NISAR data pipeline: scene search, download and co-registration of before/after radar scenes from ASF and NASA Earthdata.',
      'The app: before/after slider, “Reveal Changes”, an Evidence Card for every flagged area, and “Smart Doubt”, which tests how stable each detection is across thresholds and marks areas that need review.',
    ],
    results: [
      { figure: '1st place', label: 'at the NASA Space Apps Challenge 2026, Riyadh local event' },
      { label: 'Advanced to NASA’s global judging' },
    ],
    stack: ['Python', 'rasterio', 'GDAL', 'NISAR L-band SAR', 'GeoTIFF / GeoJSON', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://4mohammedalqahtani-svg.github.io/terra-sentinel-x/', external: true },
      { label: 'Code', href: 'https://github.com/4mohammedalqahtani-svg/terra-sentinel-x', external: true },
    ],
    colour: '#3E7C83',
  },
  {
    slug: 'pcps',
    mission: 'MISSION 03',
    name: 'PCPS',
    badge: '1ST PLACE — CS DEPARTMENT EXHIBITION',
    context:
      'Pancreatic Cancer Prediction System · Graduation project · Team lead (team of 4) · IMSIU College of Computer and Information Sciences',
    description:
      'An iOS and watchOS app that reads health indicators from the Apple Watch and estimates pancreatic cancer risk on the device, without sending health data anywhere.',
    builtHeading: 'What I built / led',
    built: [
      'Led a team of four from requirements to a working app.',
      'On-device Core ML model (boosted tree classifier) that reads 6 HealthKit indicators from the Apple Watch.',
      'Trained on 20K records; all inference runs on the device, so health data stays on the phone and watch.',
    ],
    results: [
      { figure: '1st place', label: 'at the IMSIU Computer Science department exhibition (by student vote)' },
      { figure: '97%', label: 'validation accuracy' },
      { figure: '6', label: 'HealthKit indicators read on-device' },
    ],
    stack: ['Swift', 'iOS', 'watchOS', 'HealthKit', 'Core ML', 'pandas', 'NumPy'],
    links: [],
    colour: '#C98472',
  },
  {
    slug: 'wheelchair-monitor',
    mission: 'MISSION 04',
    name: 'Wheelchair Armrest Vital-Signs Monitor',
    context:
      'AI in Disability Hackathon · Team with King Abdulaziz City for Science and Technology (KACST) · My part: the AI rehabilitation model and the link from the vital-sign readings into it',
    description:
      'A wheelchair armrest that reads the user’s vital signs, with an AI model that turns those readings into a rehabilitation programme made for that user instead of one generic plan.',
    built: [
      'The rehabilitation model: a random-forest classifier (scikit-learn) that recommends a personalised programme and shows which indicators drove each recommendation, so a clinician can check its reasoning.',
      'The link from the armrest sensors to the model: heart rate, SpO₂, skin temperature and movement are read, and only validated readings are fed in, so the model never learns from sensor noise.',
      'Model inputs built from each user’s own data: resting baselines, longest immobile stretch and how quickly they respond to movement prompts.',
    ],
    results: [
      { figure: '4', label: 'vital signs read live and fed into the model' },
      { label: 'Every recommendation comes with the indicators behind it (explainable, not a bare label)' },
    ],
    stack: ['Python', 'scikit-learn', 'random forest', 'I²C sensors'],
    links: [{ label: 'Code', href: 'https://github.com/Ali-AL-Zahrani/wheelchair-vitals-monitor', external: true }],
    colour: '#E2D6C2',
  },
  {
    slug: 'yaqth',
    mission: 'MISSION 05',
    name: 'Yaqth',
    nameAr: 'يقظ',
    context: 'Startup · Co-founder · Completed a startup accelerator program · Reached prototype stage',
    description:
      'An Apple Watch safety app for people with epilepsy that detected seizure-like movement and automatically alerted caregivers with the user’s live location.',
    built: [
      'Built the watchOS and iOS app that monitored motion continuously in the background with CoreMotion.',
      'Automatic emergency alert with real-time GPS location, so help could arrive even when the user could not touch the device.',
      'Took the idea through a startup accelerator as co-founder, from concept to a working prototype.',
    ],
    results: [],
    resultsLine: 'Accelerator program — completed',
    stack: ['Swift', 'watchOS', 'iOS', 'CoreMotion', 'CoreLocation'],
    links: [{ label: 'Code', href: 'https://github.com/Ali-AL-Zahrani/YaqthApp', external: true }],
    colour: '#3B3F6B',
  },
  {
    slug: 'galaxy-hunters',
    mission: 'MISSION 06',
    name: 'Galaxy Hunters',
    context: 'NASA Space Apps Challenge · Team STARS beyond Galaxies · Led the AI component',
    description:
      'An educational machine-learning project that classifies exoplanet candidates from real NASA Kepler, K2 and TESS data.',
    built: [
      'End-to-end pipeline: raw NASA catalogues to cleaned features, training, batch prediction and analysis reports.',
      'The classification model and its evaluation.',
    ],
    results: [
      { figure: '86.2%', label: 'accuracy' },
      { figure: '0.93', label: 'ROC-AUC' },
    ],
    stack: ['Python', 'scikit-learn', 'pandas', 'NASA Exoplanet Archive data'],
    links: [{ label: 'Code', href: 'https://github.com/Ali-AL-Zahrani/GalaxyHunters', external: true }],
    colour: '#C8A472',
  },
]

export const community = {
  label: 'COMMUNITY — 63 VOLUNTEER HOURS',
  core: '63 certified volunteer hours · 6 activities · 2 student clubs',
  certifiedBy: 'Certified by the National Volunteering Platform (Saudi Arabia)',
  activitiesOrg: 'College of Computer and Information Sciences, IMSIU',
  clubs: [
    {
      slug: 'cybersec-club',
      name: 'CyberSecClub (Information Security Club), IMSIU',
      role: 'Organizer, events & operations committee',
      summary:
        'Planned and ran hackathons and technical workshops, delivered student training sessions, joined school outreach visits that teach students about cybersecurity, and helped secure sponsorships.',
    },
    {
      slug: 'tuwaiq-club',
      name: 'Tuwaiq Club, IMSIU',
      role: 'Public Relations, Operations & Quality department',
      summary: 'Handled communication with the club’s sponsors.',
    },
  ] satisfies Club[],
  activities: [
    { slug: 'bug-bounty', title: 'Organised the Introduction to Bug Bounty bootcamp', titleAr: 'تنظيم معسكر Introduction to Bug Bounty', hours: 20 },
    { slug: 'volunteer-day', title: 'Private-school visits for International Volunteer Day, through technology', titleAr: 'زيارة مدارس الأهلية وتفعيل يوم التطوع العالمي عن طريق التقنية', hours: 5 },
    { slug: 'clubs-day', title: 'Student Clubs Introduction Day', titleAr: 'يوم التعريف بالأندية الطلابية', hours: 8 },
    { slug: 'national-day', title: 'Organised the Saudi National Day 95 corner, “Our Pride is in Our Nature” (Student Affairs)', titleAr: 'تنظيم ركن احتفاء اليوم الوطني 95 "عزنا بطبعنا"', hours: 10 },
    { slug: 'cyber-awareness', title: 'Organised the Cybersecurity Awareness Month booth', titleAr: 'تنظيم بوث التوعية بشهر الأمن السيبراني', hours: 10 },
    { slug: 'councils-day', title: 'Organised the Student Clubs & Advisory Councils Introduction Day', titleAr: 'تنظيم يوم التعريف بالأندية الطلابية والمجالس الاستشارية', hours: 10 },
  ] satisfies Activity[],
}

export const skills: { group: string; items: string[] }[] = [
  { group: 'AI / ML & computer vision', items: ['Python', 'PyTorch', 'TensorFlow / Keras', 'scikit-learn', 'YOLOv8', 'transfer learning', 'change detection', 'pandas', 'NumPy'] },
  { group: 'LLMs & agents', items: ['RAG (hybrid retrieval, re-ranking, citations)', 'LangChain (tool calling)', 'CrewAI (multi-agent)', 'Ollama', 'ChromaDB'] },
  { group: 'Engineering', items: ['FastAPI', 'REST APIs', 'JWT / RBAC', 'SQL', 'Docker', 'Git', 'Streamlit', 'Java', 'AWS (foundational)'] },
  { group: 'Earth observation', items: ['Sentinel-1/2', 'SAR / NISAR', 'rasterio', 'GDAL'] },
  { group: 'Apple platforms', items: ['Swift', 'iOS', 'watchOS', 'HealthKit', 'Core ML', 'CoreMotion'] },
  { group: 'Languages', items: ['Arabic (native)', 'English (fluent)'] },
]

export const transmission = {
  line: 'Building something that has to be right? Send a transmission.',
}
