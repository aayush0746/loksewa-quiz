import type { ModuleConfig, QuizModuleId, SyllabusUnit } from "./syllabus";

interface UnitSpec {
  title: string;
  total: number;
  shared: number;
  topics: string[];
  language?: "ne" | "en" | "mixed";
  partGroup?: 1 | 2;
}

function buildUnits(specs: UnitSpec[]): SyllabusUnit[] {
  return specs.map((s, idx) => ({
    unitNumber: idx + 1,
    title: s.title,
    sharedQuota: s.shared,
    uniqueQuota: s.total - s.shared,
    topics: s.topics,
    language: s.language ?? "en",
    partGroup: s.partGroup,
  }));
}

function makePart1Units(opts: {
  provinceFocus: string;
  actsSummary: string;
  gkTotal?: number;
  gkShared?: number;
  pmTotal?: number;
  pmShared?: number;
}): UnitSpec[] {
  return [
    {
      title: "Part I (A): General Awareness (सामान्य ज्ञान)",
      total: opts.gkTotal ?? 10,
      shared: opts.gkShared ?? 2,
      language: "ne",
      partGroup: 1,
      topics: [
        `नेपाल (विशेषतः ${opts.provinceFocus}) को भौगोलिक, ऐतिहासिक, सांस्कृतिक, सामाजिक र आर्थिक अवस्था तथा चालु आवधिक योजना`,
        "जैविक विविधता, दिगो विकास, वातावरण, प्रदूषण, जलवायु परिवर्तन र जनसंख्या व्यवस्थापन",
        "विज्ञान र प्रविधि, जनस्वास्थ्य, रोग, खाद्य र पोषण सम्बन्धी सामान्य जानकारी",
        "नेपालको संविधान (भाग १ देखि ५ र अनुसूचीहरू), संयुक्त राष्ट्रसंघ, क्षेत्रीय संगठन (SAARC, BIMSTEC, ASEAN) तथा समसामयिक गतिविधिहरू",
      ],
    },
    {
      title: "Part I (B): Public Management (सार्वजनिक व्यवस्थापन)",
      total: opts.pmTotal ?? 10,
      shared: opts.pmShared ?? 2,
      language: "ne",
      partGroup: 1,
      topics: [
        "कार्यालय व्यवस्थापन: दर्ता/चलानी, फाइलिङ, टिप्पणी, परिपत्र, अभिलेख व्यवस्थापन र कार्यालय सूचना प्रविधि",
        opts.actsSummary,
        "स्थानीय सरकार सञ्चालन ऐन, २०७४; सार्वजनिक खरिद ऐन, २०६३; सुशासन ऐन, २०६४; आर्थिक कार्यविधि ऐन तथा भ्रष्टाचार निवारण ऐन, २०५९",
        "सार्वजनिक सेवा प्रवाह, नागरिक बडापत्र, संवैधानिक निकाय, सरकारी बजेट तथा लेखा प्रणाली",
      ],
    },
  ];
}

const STANDARD_15_PART2_HA_TITLES: { title: string; topics: string[] }[] = [
  {
    title: "Public Health Programmes in Nepal",
    topics: [
      "Family Planning, Safe Motherhood, Reproductive Health",
      "CDD, ARI, Nutrition, National Immunization Programme & IMCI",
      "Malaria, Kala-azar, Japanese Encephalitis, Filaria, Tuberculosis, Leprosy & HIV/AIDS",
    ],
  },
  {
    title: "Planning and Management",
    topics: [
      "Community Health Diagnosis & Health Profile; Micro Planning of Health Programme",
      "Supervision, Monitoring and Evaluation; HMIS, Logistics & Cold Chain Management",
    ],
  },
  {
    title: "Organizational Structure and Functions",
    topics: [
      "Federal MoHP, DoHS & Central Agencies; Provincial MoHP, Health Offices & Provincial Hospitals",
      "Local Municipal Health Section, PHCC, Health Post, Urban & Basic Health Centers",
    ],
  },
  {
    title: "Community Mobilization & Local Governance",
    topics: [
      "FCHV & Mother's Groups; PHC-ORC; Community Drug Programme & Health Management Committees",
    ],
  },
  {
    title: "Epidemiology and Disease Control",
    topics: [
      "Epidemiology & Outbreak Management; Water/Food-borne, Vector-borne & Zoonotic diseases (Malaria, Dengue, Kala-azar, JE, Scrub typhus, Rabies, COVID-19, High Altitude Sickness)",
    ],
  },
  {
    title: "Environmental Sanitation",
    topics: [
      "Water purification, waste management, food hygiene, sanitary latrines & vector/rodent control",
    ],
  },
  {
    title: "Child Health Problems and Interventions",
    topics: [
      "Neonatal problems, CDD, ARI, Malnutrition, Nutritional interventions & Immunization",
    ],
  },
  {
    title: "General Medicine",
    topics: [
      "History taking, systemic examination & management of Respiratory, Digestive, Cardiovascular, Urinary, Endocrine, Hematology & CNS diseases",
    ],
  },
  {
    title: "First Aid and Emergency Management",
    topics: [
      "Shock, Poisoning, Burns, Fractures, Snake/Animal bites, Drowning, Primary Trauma Care, Triage & CPR (BLS/ACLS)",
    ],
  },
  {
    title: "Skin Diseases",
    topics: [
      "Impetigo, Boils, Tinea, Herpes Zoster, Scabies, Eczema, Allergic & Drug reactions",
    ],
  },
  {
    title: "Elementary Surgery",
    topics: [
      "Hemorrhage, Septicemia, Sinus/Fistula, Gangrene, Acute Abdomen, Hernia, Piles, Urinary retention, Phimosis, Hydrocele, Head injury & Instrument sterilization",
    ],
  },
  {
    title: "Eye, Ear, Nose and Throat (ENT) Diseases",
    topics: [
      "Trachoma, Corneal ulcer, Night blindness, Cataract, Glaucoma; Otitis media/externa; DNS, Epistaxis, Sinusitis, Tonsillitis",
    ],
  },
  {
    title: "Oral Health and Mental Health",
    topics: [
      "Dental plaque, caries, periodontitis, oral hygiene; Psychosis, Neurosis & Mental retardation",
    ],
  },
  {
    title: "Reproductive Health Problems and Interventions",
    topics: [
      "Menstruation, PID, Uterine prolapse, Ectopic pregnancy, Normal/complicated labor, Safe abortion & Contraceptives",
    ],
  },
  {
    title: "Acts and Regulations",
    topics: [
      "National & Provincial Health Policy; Health Service Act 2053, NHPC Act 2053, Local Government Operation Act 2074, Health Insurance Act 2074 & Public Health Service Act 2075",
    ],
  },
];

function makePart2HaUnits(
  counts: number[],
  sharedCounts: number[],
  extraActTopic?: string
): UnitSpec[] {
  return STANDARD_15_PART2_HA_TITLES.map((u, idx) => ({
    title: `Part II - Unit ${idx + 1}: ${u.title}`,
    total: counts[idx],
    shared: sharedCounts[idx],
    language: "en",
    partGroup: 2,
    topics:
      idx === 14 && extraActTopic ? [...u.topics, extraActTopic] : u.topics,
  }));
}

const STANDARD_12_AHW_PART2_TITLES: { title: string; topics: string[] }[] = [
  {
    title: "Anatomy and Physiology",
    topics: [
      "Structure & functions of Digestive, Respiratory, Cardiovascular, Reproductive, Endocrine, Nervous, Skeletal, Muscular, Urinary & Sense Organ systems",
    ],
  },
  {
    title: "Health Promotion, Education & Community Diagnosis",
    topics: [
      "Health education methods/media, communication barriers, learning process, school health program, community diagnosis & community development",
    ],
  },
  {
    title: "Community Health (Epidemiology & Environmental Sanitation)",
    topics: [
      "Epidemiology scope, vital statistics, disease transmission, immunity, water purification, latrines, waste disposal, food hygiene & climate impact",
    ],
  },
  {
    title: "Basic Medical Procedures and First Aid",
    topics: [
      "First aid (shock, bleeding, burns, fractures, poisoning, snake/dog bite, choking, CPR, triage), vital signs, specimen collection, bandaging, injection & sterilization",
    ],
  },
  {
    title: "Vector Borne Diseases (VBDs)",
    topics: [
      "Transmission, vectors, life cycle, clinical features, Nepal National Treatment Protocol & surveillance of Malaria, Kala-azar, JE, Filaria & Dengue",
    ],
  },
  {
    title: "Maternal and Child Health (MCH), Family Planning & Nutrition",
    topics: [
      "ANC/INC/PNC, pregnancy complications, CB-IMNCI, growth milestones, cold chain, temporary & permanent FP methods, PEM, vitamins/minerals & 1000 golden days",
    ],
  },
  {
    title: "Communicable Disease and Microbiology",
    topics: [
      "Bacteria, virus, parasites, fungi; Cholera, Dysentery, Typhoid, TB, Leprosy, Viral Hepatitis, HIV/AIDS, Measles, Polio, Rabies, Scrub Typhus, COVID-19 & outbreak control",
    ],
  },
  {
    title: "Medicine",
    topics: [
      "History taking, physical exam; Gastritis, PUD, Asthma/COPD, Pneumonia, Hypertension, CCF, UTI, Diabetes, Thyroid, CVA, Epilepsy, Scabies, Sickle cell & Thalassemia",
    ],
  },
  {
    title: "Surgery",
    topics: [
      "Boils, Carbuncles, Wounds, Burns, Fractures, Head/spinal injury, ENT/Eye foreign bodies, Conjunctivitis, Trachoma, Intestinal obstruction, Hydrocele & Hernia",
    ],
  },
  {
    title: "Pharmacy and Pharmacology",
    topics: [
      "Pharmaceutical calculations, inventory, dispensing, rational drug use, antibiotics & AMR, analgesics, antipyretics, ORS & parenteral fluids",
    ],
  },
  {
    title: "Health Culture and Communication",
    topics: [
      "Traditional beliefs/taboos, traditional medicine, behavior change communication (BCC), counseling & risk communication",
    ],
  },
  {
    title: "Health Management, Policy & Acts",
    topics: [
      "Nepal health care system, AHW/Cold Chain job description, PHC, HMIS/eLMIS/EWARS, National & Provincial Health Policy, NHPC Act 2053 & Public Health Service Act 2075",
    ],
  },
];

function makePart2AwhUnits(
  counts: number[],
  sharedCounts: number[],
  extraActTopic?: string
): UnitSpec[] {
  return STANDARD_12_AHW_PART2_TITLES.map((u, idx) => ({
    title: `Part II - Unit ${idx + 1}: ${u.title}`,
    total: counts[idx],
    shared: sharedCounts[idx],
    language: "en",
    partGroup: 2,
    topics:
      idx === 11 && extraActTopic ? [...u.topics, extraActTopic] : u.topics,
  }));
}

function makeHaBaseConfig(params: {
  id: QuizModuleId;
  jurisdiction: ModuleConfig["jurisdiction"];
  shortLabel: string;
  badgeLabel: string;
  description: string;
  commission: string;
  commissionNp: string;
  service: string;
  serviceNp: string;
  paper: string;
  hasPartSplit: boolean;
  units: SyllabusUnit[];
}): ModuleConfig {
  return {
    ...params,
    level: "5TH_HA",
    totalQuestions: 50,
    sharedQuestionsCount: 10,
    uniqueQuestionsCount: 40,
    marksPerQuestion: 2,
    fullMarks: 100,
    passMarks: 40,
    durationMinutes: 45,
    negativeMarkingRatio: 0.2,
    negativeMarkPerWrong: 0.4,
    windowOpenHourNpt: 18,
    windowCloseHourNpt: 21,
    pyqFocus: true,
  };
}

function makeAwhBaseConfig(params: {
  id: QuizModuleId;
  jurisdiction: ModuleConfig["jurisdiction"];
  shortLabel: string;
  badgeLabel: string;
  description: string;
  commission: string;
  commissionNp: string;
  service: string;
  serviceNp: string;
  paper: string;
  hasPartSplit: boolean;
  units: SyllabusUnit[];
}): ModuleConfig {
  return {
    ...params,
    level: "4TH_AHW",
    totalQuestions: 50,
    sharedQuestionsCount: 10,
    uniqueQuestionsCount: 40,
    marksPerQuestion: 2,
    fullMarks: 100,
    passMarks: 40,
    durationMinutes: 45,
    negativeMarkingRatio: 0.2,
    negativeMarkPerWrong: 0.4,
    windowOpenHourNpt: 18,
    windowCloseHourNpt: 21,
    pyqFocus: true,
  };
}

export const EXTRA_PROVINCE_MODULES: Record<
  Exclude<QuizModuleId, "AHW_4TH" | "HA_5TH">,
  ModuleConfig
> = {
  FEDERAL_HA_5TH: makeHaBaseConfig({
    id: "FEDERAL_HA_5TH",
    jurisdiction: "Federal",
    shortLabel: "Federal · 5th Level HA",
    badgeLabel: "Federal 5th Level (HA / Health Inspection)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 15 units) · 20% Negative Marking",
    commission: "Public Service Commission, Nepal (Federal)",
    commissionNp: "लोक सेवा आयोग, केन्द्रीय कार्यालय",
    service:
      "Nepal Health Service, Health Inspection Group, Non-Gazetted First Class (HA / Sr. AHW)",
    serviceNp:
      "नेपाल स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, रा.प.अनं. प्रथम श्रेणी (हेल्थ असिस्टेन्ट वा सो सरह)",
    paper: "First Paper — Part I (GK & Public Mgmt in Nepali) + Part II (Job-Based in English)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "संघीय नेपाल",
        actsSummary:
          "नेपाल स्वास्थ्य सेवा ऐन, २०५३ र नियमावली, २०५५; निजामती सेवा ऐन, २०४९ र नियमावली, २०५०",
      }),
      ...makePart2HaUnits(
        [5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1],
        [1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0]
      ),
    ]),
  }),

  KOSHI_HA_5TH: makeHaBaseConfig({
    id: "KOSHI_HA_5TH",
    jurisdiction: "Koshi",
    shortLabel: "Koshi · 5th Level HA",
    badgeLabel: "Koshi Province 5th Level (HA / Health Inspection)",
    description:
      "50 Job-Based English MCQs across all 16 syllabus units (Section A & B) · 20% Negative Marking",
    commission: "Province Public Service Commission, Koshi Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, कोशी प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, 5th Level (Health Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह (हेल्थ असिस्टेन्ट)",
    paper: "First Paper — Job-Based Knowledge (50 English MCQs across 16 Units)",
    hasPartSplit: false,
    units: buildUnits([
      { title: "Unit 1: Applied Anatomy & Physiology", total: 4, shared: 1, topics: ["Anatomical structure & physiological functions of major body systems"] },
      { title: "Unit 2: Health Programmes in Nepal", total: 6, shared: 2, topics: ["FP, Safe Motherhood, CDD/ARI/IMCI, Immunization, Nutrition, Malaria, Kala-azar, TB, Leprosy, HIV/AIDS & Health Promotion"] },
      { title: "Unit 3: Planning and Management", total: 4, shared: 1, topics: ["Community diagnosis, micro-planning, HMIS/LMIS, cold chain, supervision & monitoring"] },
      { title: "Unit 4: Organizational Structure & Functions", total: 2, shared: 0, topics: ["Federal MoHP/DoHS, Koshi Provincial health structure & Local health institutions"] },
      { title: "Unit 5: Community Mobilization & Local Governance", total: 2, shared: 0, topics: ["FCHV, Mother's groups, PHC-ORC, CDP & local health committees"] },
      { title: "Unit 6: Epidemiology and Disease Control", total: 4, shared: 1, topics: ["Epidemiology, disasters, epidemics & communicable/vector-borne diseases (Malaria, Dengue, COVID-19, Rabies, TB)"] },
      { title: "Unit 7: Environmental Sanitation", total: 2, shared: 0, topics: ["Water purification, waste disposal, food hygiene, sanitary latrines & vector control"] },
      { title: "Unit 8: Child Health Problems & Interventions", total: 4, shared: 1, topics: ["Neonatal problems, CDD, ARI, malnutrition & immunization"] },
      { title: "Unit 9: General Medicine", total: 4, shared: 1, topics: ["History taking, physical exam & systemic medical diseases (Respiratory, GI, CVS, Renal, Endocrine, CNS)"] },
      { title: "Unit 10: First Aid & Emergency Management", total: 2, shared: 0, topics: ["Shock, burns, fractures, poisoning, snake bite, trauma care, triage & CPR"] },
      { title: "Unit 11: Skin Diseases", total: 2, shared: 0, topics: ["Impetigo, tinea, herpes zoster, scabies, eczema & drug reactions"] },
      { title: "Unit 12: Elementary Surgery", total: 4, shared: 1, topics: ["Hemorrhage, septicemia, acute abdomen, hernia, piles, urinary retention, hydrocele & sterilization"] },
      { title: "Unit 13: Eye, Ear, Nose & Throat Diseases", total: 2, shared: 0, topics: ["Trachoma, corneal ulcer, cataract, glaucoma, otitis media, sinusitis & tonsillitis"] },
      { title: "Unit 14: Oral Health & Mental Health", total: 2, shared: 0, topics: ["Dental caries, periodontitis, oral hygiene, psychosis & neurosis"] },
      { title: "Unit 15: Reproductive Health Problems", total: 4, shared: 1, topics: ["PID, uterine prolapse, ectopic pregnancy, obstetric emergencies, safe abortion & contraceptives"] },
      { title: "Unit 16: Acts and Regulations", total: 2, shared: 1, topics: ["National Health Policy, Health Service Act 2053, NHPC Act 2053, Local Gov Operation Act 2074, Health Insurance Act 2074, Public Health Service Act 2075 & Koshi Civil Service Act"] },
    ]),
  }),

  MADHESH_HA_5TH: makeHaBaseConfig({
    id: "MADHESH_HA_5TH",
    jurisdiction: "Madhesh",
    shortLabel: "Madhesh · 5th Level HA",
    badgeLabel: "Madhesh Province 5th Level (HA / Health Inspection)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 15 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Madhesh Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, मधेश प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, 5th Level (Health Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह (हेल्थ असिस्टेन्ट वा सो सरह)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "मधेश प्रदेश",
        actsSummary:
          "मधेश प्रदेश निजामती सेवा ऐन, २०७७ र नियमावली, २०७९; प्रदेश लोक सेवा आयोग ऐन, २०७६; मधेश प्रदेश सरकारका मन्त्रालयहरू",
      }),
      ...makePart2HaUnits(
        [4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2],
        [1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1],
        "Madhesh Province Health Policy & Provincial Public Health Acts"
      ),
    ]),
  }),

  BAGMATI_HA_5TH: makeHaBaseConfig({
    id: "BAGMATI_HA_5TH",
    jurisdiction: "Bagmati",
    shortLabel: "Bagmati · 5th Level HA",
    badgeLabel: "Bagmati Province 5th Level (HA / Health Inspection)",
    description:
      "50 MCQs (Part I: 25 Qs GK, Public Mgmt, IQ & Grammar + Part II: 25 English Job-Based across 15 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Bagmati Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, बागमती प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, 5th Level (Health Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय सेवा, स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह (हेल्थ असिस्टेन्ट)",
    paper: "First Paper — Part I (25 Qs: GK, Public Mgmt, IQ & Grammar) + Part II (25 Job-Based Qs)",
    hasPartSplit: true,
    units: buildUnits([
      {
        title: "Part I (1): General Awareness (सामान्य ज्ञान)",
        total: 8,
        shared: 1,
        language: "ne",
        partGroup: 1,
        topics: [
          "नेपाल (विशेषतः बागमती प्रदेश) को भौगोलिक, ऐतिहासिक, सांस्कृतिक, सामाजिक, आर्थिक अवस्था तथा चालु आवधिक योजना",
          "नेपालको संविधान, दिगो विकास, जनस्वास्थ्य, विज्ञान प्रविधि, संयुक्त राष्ट्रसंघ, सार्क/बिमस्टेक र समसामयिक घटना",
        ],
      },
      {
        title: "Part I (2): Public Management (सार्वजनिक व्यवस्थापन)",
        total: 8,
        shared: 1,
        language: "ne",
        partGroup: 1,
        topics: [
          "कार्यालय व्यवस्थापन, दर्ता/चलानी, फाइलिङ, टिप्पणी, अभिलेख र कार्यालय प्रविधि",
          "बागमती प्रदेश निजामती सेवा ऐन, स्थानीय सेवा ऐन, प्रदेश लोक सेवा आयोग ऐन, सुशासन तथा भ्रष्टाचार निवारण ऐन",
        ],
      },
      {
        title: "Part I (3): General Aptitude Test / IQ (सामान्य अभिरुचि परीक्षण)",
        total: 5,
        shared: 1,
        language: "ne",
        partGroup: 1,
        topics: [
          "शाब्दिक तथा संख्यात्मक तार्किक परीक्षण (Verbal & Numerical Reasoning, Series, Analogy, Percentage, Ratio)",
          "अशाब्दिक तथा विश्लेषणात्मक तार्किक परीक्षण, रुजु गर्ने (Verification) र फाइलिङ क्षमता",
        ],
      },
      {
        title: "Part I (4): English & Nepali Grammar (अंग्रेजी र नेपाली व्याकरण)",
        total: 4,
        shared: 1,
        language: "mixed",
        partGroup: 1,
        topics: [
          "English (2 Qs): Parts of Speech, Tenses, Prepositions, Articles, Subject-Verb Agreement, Voice & Narration",
          "नेपाली (2 Qs): वर्णविन्यास, शब्दवर्ग, काल, वाक्य संरचना, पर्यायवाची/विपरीतार्थक र उखान टुक्का",
        ],
      },
      ...makePart2HaUnits(
        [5, 2, 1, 1, 2, 1, 2, 2, 1, 1, 2, 1, 1, 2, 1],
        [1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0],
        "Bagmati Province Health Policy & Provincial Health Organization"
      ),
    ]),
  }),

  LUMBINI_HA_5TH: makeHaBaseConfig({
    id: "LUMBINI_HA_5TH",
    jurisdiction: "Lumbini",
    shortLabel: "Lumbini · 5th Level HA",
    badgeLabel: "Lumbini Province 5th Level (HA / Cold Chain Supervisor)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 15 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Lumbini Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, लुम्बिनी प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, 5th Level (HA / Cold Chain Supervisor)",
    serviceNp:
      "प्रदेश/स्थानीय निजामती सेवा, हेल्थ इन्सपेक्सन समूह, पाँचौं तह (हेल्थ असिस्टेन्ट / कोल्डचेन सुपरभाइजर)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "लुम्बिनी प्रदेश",
        actsSummary:
          "लुम्बिनी प्रदेश निजामती सेवा ऐन र नियमावली; स्थानीय सेवा ऐन; प्रदेश लोक सेवा आयोग ऐन र प्रदेश मन्त्रालयहरू",
      }),
      ...makePart2HaUnits(
        [5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1],
        [1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0],
        "Lumbini Province Health Policy & Local Health Management"
      ),
    ]),
  }),

  KARNALI_HA_5TH: makeHaBaseConfig({
    id: "KARNALI_HA_5TH",
    jurisdiction: "Karnali",
    shortLabel: "Karnali · 5th Level HA",
    badgeLabel: "Karnali Province 5th Level (HA / Health Inspection)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 15 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Karnali Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, कर्णाली प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 5th Level (Health Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह (हेल्थ असिस्टेन्ट वा सो सरह)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "कर्णाली प्रदेश",
        actsSummary:
          "कर्णाली प्रदेश निजामती सेवा ऐन, स्थानीय सेवा ऐन, प्रदेश लोक सेवा आयोग ऐन र कर्णाली प्रदेशका मन्त्रालयहरू",
      }),
      ...makePart2HaUnits(
        [2, 1, 1, 2, 3, 1, 2, 5, 3, 1, 3, 2, 1, 2, 1],
        [1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0],
        "Karnali Province Health Structure, Health Policy & High Altitude Sickness"
      ),
    ]),
  }),

  SUDURPASHCHIM_HA_5TH: makeHaBaseConfig({
    id: "SUDURPASHCHIM_HA_5TH",
    jurisdiction: "Sudurpashchim",
    shortLabel: "Sudurpashchim · 5th Level HA",
    badgeLabel: "Sudurpashchim Province 5th Level (HA / Health Inspection)",
    description:
      "50 Job-Based MCQs across all 17 units (6,4,2,2,4,2,2,4,2,4,2,4,2,4,2,2,2) · 20% Negative Marking",
    commission: "Province Public Service Commission, Sudurpashchim Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, सुदूरपश्चिम प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 5th Level (HA)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह (हेल्थ असिस्टेन्ट)",
    paper: "First Paper — Service Related Objective MCQs (50 Questions across 17 Units)",
    hasPartSplit: false,
    units: buildUnits([
      { title: "Unit 1: Applied Anatomy & Physiology", total: 6, shared: 2, topics: ["Anatomical structure & physiological functions of human body systems"] },
      { title: "Unit 2: Health Programmes in Nepal", total: 4, shared: 2, topics: ["FP, Safe Motherhood, CDD, ARI, IMCI, Nutrition, Immunization, TB, Leprosy & HIV/AIDS"] },
      { title: "Unit 3: Planning and Management", total: 2, shared: 0, topics: ["Community diagnosis, health profile, micro-planning, HMIS/LMIS & supervision"] },
      { title: "Unit 4: Organizational Structure & Functions", total: 2, shared: 0, topics: ["Federal MoHP/DoHS, Sudurpashchim Province health offices & local health institutions"] },
      { title: "Unit 5: Community Mobilization & Local Governance", total: 4, shared: 1, topics: ["FCHV, Mother's groups, PHC-ORC, CDP & local health governance"] },
      { title: "Unit 6: Epidemiology & Disease Control", total: 2, shared: 0, topics: ["Epidemiology, outbreak control, Malaria, Dengue, Kala-azar, JE, COVID-19 & Scrub Typhus"] },
      { title: "Unit 7: Environmental Sanitation", total: 2, shared: 0, topics: ["Water purification, waste disposal, food hygiene & sanitary latrines"] },
      { title: "Unit 8: Child Health Problems & Interventions", total: 4, shared: 1, topics: ["Neonatal conditions, CDD, ARI, malnutrition & immunization"] },
      { title: "Unit 9: General Medicine", total: 2, shared: 0, topics: ["Systemic medicine diagnosis & management (Respiratory, GI, CVS, Endocrine, Renal, CNS, Sickle cell)"] },
      { title: "Unit 10: First Aid & Emergency Management", total: 4, shared: 1, topics: ["Shock, poisoning, burns, fractures, snake bites, triage & CPR"] },
      { title: "Unit 11: Skin Diseases", total: 2, shared: 0, topics: ["Impetigo, tinea, herpes zoster, scabies, eczema & allergic reactions"] },
      { title: "Unit 12: Elementary Surgery", total: 4, shared: 1, topics: ["Hemorrhage, septicemia, acute abdomen, hernia, piles, hydrocele & sterilization"] },
      { title: "Unit 13: Eye, Ear, Nose & Throat Diseases", total: 2, shared: 0, topics: ["Trachoma, corneal ulcer, cataract, glaucoma, otitis media, sinusitis & tonsillitis"] },
      { title: "Unit 14: Oral Health & Mental Health", total: 4, shared: 1, topics: ["Dental caries, periodontitis, oral hygiene, psychosis & neurosis"] },
      { title: "Unit 15: Reproductive Health Problems", total: 2, shared: 0, topics: ["PID, uterine prolapse, ectopic pregnancy, obstetric emergencies & family planning"] },
      { title: "Unit 16: Health Culture & Communication", total: 2, shared: 0, topics: ["Health culture, traditional beliefs, BCC, counseling & risk communication"] },
      { title: "Unit 17: Health Management, Acts & Regulations", total: 2, shared: 1, language: "mixed", topics: ["National Health Policy, Health Service Act 2053, NHPC Act 2053, सुदूरपश्चिम प्रदेश जनस्वास्थ्य ऐन, २०७६, स्थानीय सरकार सञ्चालन ऐन, २०७४ & जनस्वास्थ्य सेवा ऐन, २०७५"] },
    ]),
  }),

  FEDERAL_AHW_4TH: makeAwhBaseConfig({
    id: "FEDERAL_AHW_4TH",
    jurisdiction: "Federal",
    shortLabel: "Federal · 4th Level AHW",
    badgeLabel: "Federal 4th Level (AHW / Health Inspection)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 12 units) · 20% Negative Marking",
    commission: "Public Service Commission, Nepal (Federal)",
    commissionNp: "लोक सेवा आयोग, केन्द्रीय कार्यालय",
    service:
      "Nepal Health Service, Health Inspection Group, Non-Gazetted Second Class (AHW)",
    serviceNp:
      "नेपाल स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, रा.प.अनं. द्वितीय श्रेणी (अ.हे.व.)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "संघीय नेपाल",
        actsSummary:
          "नेपाल स्वास्थ्य सेवा ऐन, २०५३ र नियमावली, २०५५; निजामती सेवा ऐन, २०४९ र नियमावली, २०५०",
      }),
      ...makePart2AwhUnits(
        [3, 2, 2, 2, 4, 2, 2, 5, 2, 2, 2, 2],
        [1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1]
      ),
    ]),
  }),

  KOSHI_AHW_4TH: makeAwhBaseConfig({
    id: "KOSHI_AHW_4TH",
    jurisdiction: "Koshi",
    shortLabel: "Koshi · 4th Level AHW",
    badgeLabel: "Koshi Province 4th Level (AHW / Cold Chain Assistant)",
    description:
      "50 MCQs (Section A & B: 40 English Job-Based + Section C: 10 Nepali Koshi Acts & Constitution) · 20% Negative Marking",
    commission: "Province Public Service Commission, Koshi Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, कोशी प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, 4th Level (AHW / Cold Chain Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक चौथो तह (अ.हे.व. / कोल्डचेन असिस्टेन्ट)",
    paper: "First Paper — Section A & B (40 English Job-Based) + Section C (10 Nepali Acts)",
    hasPartSplit: true,
    units: buildUnits([
      { title: "Section A - Unit 1: Anatomy and Physiology", total: 2, shared: 0, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[0].topics },
      { title: "Section A - Unit 2: Health Promotion, Education & Community Diagnosis", total: 2, shared: 0, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[1].topics },
      { title: "Section A - Unit 3: Community Health (Epidemiology & Sanitation)", total: 3, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[2].topics },
      { title: "Section A - Unit 4: Basic Medical Procedures & First Aid", total: 2, shared: 0, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[3].topics },
      { title: "Section A - Unit 5: Vector Borne Diseases (VBDs)", total: 2, shared: 0, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[4].topics },
      { title: "Section A - Unit 6: MCH, Family Planning & Nutrition", total: 3, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[5].topics },
      { title: "Section A - Unit 7: Communicable Disease & Microbiology", total: 6, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[6].topics },
      { title: "Section B - Unit 8: Sustainable Health, Social Security & Gender", total: 2, shared: 0, partGroup: 1, topics: ["Health Sector SDG3, Social security & Health insurance, GBV & Psychosocial counseling"] },
      { title: "Section B - Unit 9: Medicine", total: 5, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[7].topics },
      { title: "Section B - Unit 10: Surgery", total: 3, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[8].topics },
      { title: "Section B - Unit 11: Pharmacy and Pharmacology", total: 4, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[9].topics },
      { title: "Section B - Unit 12: Health Culture and Communication", total: 2, shared: 0, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[10].topics },
      { title: "Section B - Unit 13: Health Management", total: 4, shared: 1, partGroup: 1, topics: STANDARD_12_AHW_PART2_TITLES[11].topics },
      { title: "Section C (1): नेपालको संविधान (भाग १–५ र १३–२२)", total: 2, shared: 1, language: "ne", partGroup: 2, topics: ["नेपालको संविधानको भाग १ देखि ५, भाग १३ देखि २२ तथा अनुसूचीहरू"] },
      { title: "Section C (2-3): कोशी प्रदेश निजामती सेवा ऐन, २०७९ र नियमावली, २०८१", total: 2, shared: 1, language: "ne", partGroup: 2, topics: ["कोशी प्रदेश निजामती सेवा ऐन, २०७९ र नियमावली, २०८१ सम्बन्धी जानकारी"] },
      { title: "Section C (4): कोशी स्थानीय सरकारी सेवा ऐन, २०८०", total: 2, shared: 1, language: "ne", partGroup: 2, topics: ["स्थानीय सरकारी सेवा (गठन तथा सञ्चालन) ऐन, २०८० (कोशी प्रदेश)"] },
      { title: "Section C (5-6): कोशी प्रदेश सुशासन ऐन, २०७६ र नियमावली, २०७७", total: 2, shared: 0, language: "ne", partGroup: 2, topics: ["प्रदेश सुशासन (व्यवस्थापन तथा सञ्चालन) ऐन, २०७६ र नियमावली, २०७७"] },
      { title: "Section C (7-8): कोशी प्रदेश लोक सेवा आयोग ऐन र आर्थिक कार्यविधि ऐन", total: 1, shared: 0, language: "ne", partGroup: 2, topics: ["प्रदेश लोक सेवा आयोग ऐन, २०७६ र प्रदेश आर्थिक कार्यविधि ऐन, २०७८"] },
      { title: "Section C (9): कोशी प्रदेश योजनावद्ध विकास र चालु आवधिक योजना", total: 1, shared: 0, language: "ne", partGroup: 2, topics: ["कोशी प्रदेशको योजनावद्ध विकास तथा चालु आवधिक योजनासम्बन्धी सामान्य जानकारी"] },
    ]),
  }),

  MADHESH_AHW_4TH: makeAwhBaseConfig({
    id: "MADHESH_AHW_4TH",
    jurisdiction: "Madhesh",
    shortLabel: "Madhesh · 4th Level AHW",
    badgeLabel: "Madhesh Province 4th Level (AHW / Cold Chain Assistant)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 12 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Madhesh Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, मधेश प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 4th Level (AHW / Cold Chain Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक चौथो तह (अ.हे.व./कोल्डचेन असिस्टेन्ट)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "मधेश प्रदेश",
        actsSummary:
          "मधेश प्रदेश निजामती सेवा ऐन, २०७७ र नियमावली, २०७९; स्थानीय सेवा ऐन, २०८१; प्रदेश लोक सेवा आयोग ऐन, २०७६",
      }),
      ...makePart2AwhUnits(
        [3, 2, 2, 2, 4, 2, 2, 5, 2, 2, 2, 2],
        [1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1],
        "Madhesh Province Health Structure & Local Health Services"
      ),
    ]),
  }),

  LUMBINI_AHW_4TH: makeAwhBaseConfig({
    id: "LUMBINI_AHW_4TH",
    jurisdiction: "Lumbini",
    shortLabel: "Lumbini · 4th Level AHW",
    badgeLabel: "Lumbini Province 4th Level (AHW / Cold Chain Assistant)",
    description:
      "50 MCQs (Section A: 20 Nepali GK & Public Mgmt + Section B: 30 English Job-Based across 12 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Lumbini Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, लुम्बिनी प्रदेश",
    service:
      "Province/Local Civil Service, Health Inspection Group, 4th Level (AHW / Cold Chain Assistant)",
    serviceNp:
      "प्रदेश/स्थानीय निजामती सेवा, हेल्थ इन्सपेक्सन समूह, चौथो तह (कोल्ड चेन असिष्टेण्ट तथा अ.हे.व.)",
    paper: "First Paper — Section A (Nepali GK & Public Mgmt) + Section B (English Job-Based)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "लुम्बिनी प्रदेश",
        actsSummary:
          "लुम्बिनी प्रदेश निजामती सेवा ऐन, स्थानीय सेवा ऐन, प्रदेश लोक सेवा आयोग ऐन र लुम्बिनी प्रदेशका निकायहरू",
      }),
      ...makePart2AwhUnits(
        [3, 2, 2, 2, 4, 2, 2, 5, 2, 2, 2, 2],
        [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1],
        "Lumbini Province Health Policy & Immunization Act 2072"
      ),
    ]),
  }),

  KARNALI_AHW_4TH: makeAwhBaseConfig({
    id: "KARNALI_AHW_4TH",
    jurisdiction: "Karnali",
    shortLabel: "Karnali · 4th Level AHW",
    badgeLabel: "Karnali Province 4th Level (AHW / Health Inspection)",
    description:
      "50 MCQs (Part I: 20 Nepali GK & Public Mgmt + Part II: 30 English Job-Based across 11 units) · 20% Negative Marking",
    commission: "Province Public Service Commission, Karnali Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, कर्णाली प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 4th Level (AHW)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक चौथो तह (अ.हे.व. वा सो सरह)",
    paper: "First Paper — Part I (Nepali GK & Public Mgmt) + Part II (English Job-Based across 11 Units)",
    hasPartSplit: true,
    units: buildUnits([
      ...makePart1Units({
        provinceFocus: "कर्णाली प्रदेश",
        actsSummary:
          "कर्णाली प्रदेश निजामती सेवा ऐन, स्थानीय सेवा ऐन, प्रदेश लोक सेवा आयोग ऐन र कर्णाली प्रदेशका मन्त्रालयहरू",
      }),
      { title: "Part II - Unit 1: Anatomy and Physiology", total: 2, shared: 0, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[0].topics },
      { title: "Part II - Unit 2: Health Education & Community Diagnosis", total: 2, shared: 0, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[1].topics },
      { title: "Part II - Unit 3: Community Health (Epidemiology & Sanitation)", total: 3, shared: 1, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[2].topics },
      { title: "Part II - Unit 4: Basic Medical Procedures & First Aid", total: 3, shared: 1, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[3].topics },
      { title: "Part II - Unit 5: Vector Borne Diseases (VBDs)", total: 3, shared: 0, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[4].topics },
      { title: "Part II - Unit 6: MCH, Family Planning & Nutrition", total: 4, shared: 1, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[5].topics },
      { title: "Part II - Unit 7: Communicable Disease & Microbiology", total: 3, shared: 1, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[6].topics },
      { title: "Part II - Unit 8: Medicine and Surgery", total: 4, shared: 1, partGroup: 2, topics: [...STANDARD_12_AHW_PART2_TITLES[7].topics, ...STANDARD_12_AHW_PART2_TITLES[8].topics] },
      { title: "Part II - Unit 9: Pharmacy and Pharmacology", total: 2, shared: 0, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[9].topics },
      { title: "Part II - Unit 10: Health Culture & Communication", total: 2, shared: 0, partGroup: 2, topics: STANDARD_12_AHW_PART2_TITLES[10].topics },
      { title: "Part II - Unit 11: Health Management & Karnali Health System", total: 2, shared: 1, partGroup: 2, topics: ["Health care system, Karnali Provincial & Local health organogram, AHW/Cold Chain JD, PHC, HMIS & Health insurance"] },
    ]),
  }),

  SUDURPASHCHIM_AHW_4TH: makeAwhBaseConfig({
    id: "SUDURPASHCHIM_AHW_4TH",
    jurisdiction: "Sudurpashchim",
    shortLabel: "Sudurpashchim · 4th Level AHW",
    badgeLabel: "Sudurpashchim Province 4th Level (AHW / Malaria Inspector / Cold Chain)",
    description:
      "50 Service-Related MCQs across all 11 units (A–K: 3,3,5,8,3,4,6,8,4,3,3) · 20% Negative Marking",
    commission: "Province Public Service Commission, Sudurpashchim Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, सुदूरपश्चिम प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 4th Level (AHW / Malaria Inspector / Cold Chain)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक चौथो तह (अ.हे.व./मलेरिया इन्सपेक्टर/कोल्डचेन)",
    paper: "First Paper — Service Related Objective MCQs (50 Questions across Units A–K)",
    hasPartSplit: false,
    units: buildUnits([
      { title: "Unit A: Anatomy and Physiology", total: 3, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[0].topics },
      { title: "Unit B: Health Promotion, Education & Community Diagnosis", total: 3, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[1].topics },
      { title: "Unit C: Community Health (Epidemiology & Sanitation)", total: 5, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[2].topics },
      { title: "Unit D: Basic Medical Procedures & First Aid", total: 8, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[3].topics },
      { title: "Unit E: Vector Borne Diseases (VBDs)", total: 3, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[4].topics },
      { title: "Unit F: MCH, Family Planning & Nutrition", total: 4, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[5].topics },
      { title: "Unit G: Communicable Disease & Microbiology", total: 6, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[6].topics },
      { title: "Unit H: Medicine and Surgery", total: 8, shared: 1, topics: [...STANDARD_12_AHW_PART2_TITLES[7].topics, ...STANDARD_12_AHW_PART2_TITLES[8].topics] },
      { title: "Unit I: Pharmacy and Pharmacology", total: 4, shared: 1, topics: STANDARD_12_AHW_PART2_TITLES[9].topics },
      { title: "Unit J: Health Culture, Communication & Management", total: 3, shared: 1, topics: ["Health culture, BCC, risk communication, Sudurpashchim Provincial health structure, AHW/Cold Chain JD & PHC"] },
      { title: "Unit K: Miscellaneous & Health Acts", total: 3, shared: 0, language: "mixed", topics: ["Health Sector SDG3, GBV, Health insurance, Psychosocial counseling, नेपाल स्वास्थ्य व्यवसायी परिषद ऐन, २०५३, स्थानीय सरकार सञ्चालन ऐन, २०७४ र सुदूरपश्चिम जनस्वास्थ्य ऐन, २०७६"] },
    ]),
  }),
};
