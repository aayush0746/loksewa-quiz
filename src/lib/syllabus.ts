import { EXTRA_PROVINCE_MODULES } from "./syllabus-provinces";

export type JurisdictionId =
  | "Gandaki"
  | "Federal"
  | "Koshi"
  | "Madhesh"
  | "Bagmati"
  | "Lumbini"
  | "Karnali"
  | "Sudurpashchim";

export type ExamLevelId = "4TH_AHW" | "5TH_HA";

export type QuizModuleId =
  | "AHW_4TH"
  | "HA_5TH"
  | "FEDERAL_HA_5TH"
  | "KOSHI_HA_5TH"
  | "MADHESH_HA_5TH"
  | "BAGMATI_HA_5TH"
  | "LUMBINI_HA_5TH"
  | "KARNALI_HA_5TH"
  | "SUDURPASHCHIM_HA_5TH"
  | "FEDERAL_AHW_4TH"
  | "KOSHI_AHW_4TH"
  | "MADHESH_AHW_4TH"
  | "LUMBINI_AHW_4TH"
  | "KARNALI_AHW_4TH"
  | "SUDURPASHCHIM_AHW_4TH";

export interface SyllabusUnit {
  unitNumber: number;
  title: string;
  sharedQuota: number;
  uniqueQuota: number;
  topics: string[];
  language?: "ne" | "en" | "mixed";
  partGroup?: 1 | 2;
}

export interface ModuleConfig {
  id: QuizModuleId;
  jurisdiction: JurisdictionId;
  level: ExamLevelId;
  hasPartSplit?: boolean;
  shortLabel: string;
  badgeLabel: string;
  description: string;
  commission: string;
  commissionNp: string;
  service: string;
  serviceNp: string;
  paper: string;
  totalQuestions: number;
  sharedQuestionsCount: number;
  uniqueQuestionsCount: number;
  marksPerQuestion: number;
  fullMarks: number;
  passMarks: number;
  durationMinutes: number;
  negativeMarkingRatio: number;
  negativeMarkPerWrong: number;
  windowOpenHourNpt: number;
  windowCloseHourNpt: number;
  pyqFocus: boolean;
  units: SyllabusUnit[];
}

export const SYLLABUS_UNITS: SyllabusUnit[] = [
  {
    unitNumber: 1,
    title: "Anatomy and Physiology",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Anatomical structure and function of Digestive system",
      "Anatomical structure and function of Respiratory system",
      "Anatomical structure and function of Cardiovascular system",
      "Anatomical structure and function of Reproductive system",
      "Anatomical structure and function of Endocrine system",
      "Anatomical structure and function of Nervous system",
      "Anatomical structure and function of Musculo-Skeletal system",
      "Anatomical structure and function of Sense organ system",
      "Anatomical structure and function of Excretory system",
    ],
  },
  {
    unitNumber: 2,
    title: "Health Education and Community Diagnosis",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Health Education: definition, importance and methods",
      "Health education program and planning",
      "Communication and barriers of communication",
      "Learning process and Leadership",
      "School Health: purpose and activities of School Health Program",
      "Community Diagnosis: importance, methods and process",
      "Community Development: objectives and methods",
    ],
  },
  {
    unitNumber: 3,
    title: "Community Health (Epidemiology & Environmental Sanitation)",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Epidemiology: definition, terminologies and scope",
      "Vital statistics and Epidemiological investigation",
      "Epidemiological triad and Disease prevention",
      "Basic principles of disease transmission",
      "Immunity: acquired, artificial and herd immunity",
      "Environmental sanitation: scope, Water (sources, purification, pollution)",
      "Excreta disposal and fecal-borne diseases, Types of Latrine, Sanitation barrier",
      "Solid waste management and disposal of wastewater",
      "Health & Disease spectrum, Food sanitation, Air pollution, Milk hygiene & milk-borne diseases",
    ],
  },
  {
    unitNumber: 4,
    title: "Basic Medical Procedures and First Aid Treatment",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "First aid: Shock, Bleeding, Burn/scalds, Fracture",
      "First aid: Ear, Throat, Nose and Eye injuries",
      "First aid: Poisoning, Snake bite, Insect bite, Animal bite and Frost bite",
      "First aid treatment of electrical injury, Drowning, Choking, High fever, Fit and convulsion, Fainting, Trauma",
      "Basic Medical Procedures: Vital signs",
      "Investigation process and importance of Urine, Stool, Blood, Sputum, Pus and Throat swab collection",
      "Bandage and wound dressing (principle, importance, types and application)",
      "Technique of giving injection",
      "Sterilization process, importance, types and methods",
    ],
  },
  {
    unitNumber: 5,
    title: "Vector Borne Diseases (VBDs)",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Mode of transmission, causative agent, host, vector, environment, and life cycle of vectors and parasites/viruses",
      "Tools and techniques for prevention and control of VBDs",
      "Clinical features, diagnosis and case management of VBDs",
      "Nepal's National Goal, objectives, prevention and control strategies, National Treatment Protocol of VBDs",
      "Trends of transmission, geographical distribution and epidemiological situation of VBDs in Nepal",
      "District and periphery planning: Annual Work Plan, Epidemic/Outbreak preparedness and response, Disease Surveillance",
      "Behavior Change Communication (BCC), Recording and Reporting of VBDs, Referral and follow-up",
      "Supervision, monitoring and evaluation of VBDs control programs, roles of health facilities, community mobilization",
    ],
  },
  {
    unitNumber: 6,
    title: "Maternal and Child Health, Family Planning and Nutrition",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Maternal and Child Health: Antenatal care, physiological changes during pregnancy, danger signs of pregnancy, high risk mother",
      "Delivery care, stages of labor, false vs true labour, postnatal care, newborn care",
      "Pregnancy complications: Abortion, Ectopic pregnancy, Toxemia, Malpresentations, APH, PPH, Retained placenta, Pelvic infection, Uterine prolapse",
      "Milestones (growth and development) of under-5 children; ARI and Childhood Diarrheal Diseases (CDD) management",
      "Family Planning: Population pyramids, consequences of population growth, temporary & permanent FP methods, demographic cycle, FP indicators",
      "Nutrition: Micro and macro nutrients, nutritional status measurements, breastfeeding, weaning and supplementary foods",
    ],
  },
  {
    unitNumber: 7,
    title: "Communicable Disease and Microbiology",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Microbiology: Introduction to bacteria, virus, parasites, fungus, protozoa, helminths",
      "PEM (Protein Energy Malnutrition): signs/symptoms, prevention and treatment",
      "Amoebic and bacillary dysentery, giardiasis, Cholera, Gastroenteritis",
      "Tuberculosis, Malaria, Leprosy, Parasitic diseases",
      "Viral diseases: AIDS, Chicken pox, Measles, Influenza, Mumps, Rabies, Hepatitis A & B, Poliomyelitis, Trachoma, Viral Encephalitis, SARS, MERS, Dengue, COVID-19",
      "Pertussis (Whooping Cough), Tetanus, Diphtheria, Enteric fever, Sexually Transmitted Diseases (STDs)",
    ],
  },
  {
    unitNumber: 8,
    title: "Medicine and Surgery",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Medicine: History taking and physical examination",
      "Digestive system: Gastritis, peptic ulcer, cholecystitis, appendicitis, dysentery, gastroenteritis, hepatitis",
      "Respiratory & Cardiovascular: Common cold, tonsillitis, pharyngitis, rhinitis, sinusitis, bronchitis, pneumothorax, hypertension, CCF, rheumatic fever",
      "Genito-Urinary, Endocrine & Nervous: Nephritis, renal colic, UTI, diabetes, hypothyroidism, hyperthyroidism, CVA, convulsion, meningitis, epilepsy, unconsciousness",
      "Skin problems: Scabies, ringworm, impetigo, eczema, allergies",
      "Surgery: Boils, carbuncles, ulcer, piles, wound, burn/scald, fracture, dislocation, sprain, head/spinal cord injuries, bleeding",
      "Surgery: Foreign body in ENT/eye, conjunctivitis, iritis, trachoma, cataract, stye, otitis externa, teeth/mouth problems",
      "Acute abdominal problems: acute appendicitis, acute cholecystitis, intestinal obstruction, hydrocele, hernia, tumor",
    ],
  },
  {
    unitNumber: 9,
    title: "Pharmacy and Pharmacology",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Pharmacy: Terminologies used in pharmacy, inventory management, dispensing",
      "Rational use of drugs, dose and its calculation, narcotic drugs management",
      "Pharmacology: Terms used in pharmacology, meaning and types of antibiotics",
      "Mode of action, rational use, dose, general side effects and contraindications of drugs used in different systems",
    ],
  },
  {
    unitNumber: 10,
    title: "Health Culture, Communication, Counselling & Health Management",
    sharedQuota: 2,
    uniqueQuota: 3,
    topics: [
      "Health Culture & Counselling: Changes, process and barriers in community; mass, group and interpersonal counselling; traditional beliefs and health taboos; health & disease spectrum",
      "Health Management: Health care system in Nepal, Job description of AHW, Malaria Inspector/VCA/Malaria Assistant/Cold Chain Assistant",
      "Primary Health Care (PHC): definition, components and principles",
      "Organogram of MoHP Gandaki Province; Roles and responsibilities of Federal, Provincial and Local level Government",
      "Management of Health Posts, Clinics, Health Camps, Inventory, Meetings, Leaves (Types)",
      "Recording and reporting: IHMIS (HMIS), DHIS-2, eLMIS; Monitoring and Supervision of Health Delivery System",
    ],
  },
];

export const HA_5TH_SYLLABUS_UNITS: SyllabusUnit[] = [
  {
    unitNumber: 1,
    title: "Part I (A): General Awareness (सामान्य ज्ञान)",
    sharedQuota: 2,
    uniqueQuota: 8,
    topics: [
      "Geography, natural resources and historical, cultural & social aspects of Nepal",
      "Economic status, periodic plans of Nepal and Gandaki Province periodic plan",
      "Biodiversity, sustainable development, environment, pollution, climate change & population management",
      "Science & technology achievements affecting human life; general knowledge on public health, disease, food & nutrition",
      "Constitution of Nepal (Parts 1 to 5 and Schedules) & Federal Democratic Republican governance",
      "United Nations & specialized agencies; Regional organizations (SAARC, BIMSTEC, ASEAN, EU)",
      "National & international current affairs; Gender Equality, Disability & Social Inclusion (GEDSI)",
    ],
  },
  {
    unitNumber: 2,
    title: "Part I (B): Public Management (सार्वजनिक व्यवस्थापन)",
    sharedQuota: 2,
    uniqueQuota: 8,
    topics: [
      "Office Management: office intro/types, assistant staff duties, office resources, communication, office procedure (correspondence, Darta/Chalani, circular, filing, Tok Aadesh, Tippani), record management, public procurement, office IT (Windows, Word, Excel, PowerPoint, Email) & innovation",
      "Civil Service Act, Gandaki Province Civil Service Act, Local Service (Formation & Operation) Act & Regulations (structure, recruitment, appointment, transfer, promotion, leave, departmental action, retirement, conduct & duties)",
      "Office of Chief Minister & Council of Ministers; Local Government Operation Act, 2074 (with amendments); Prevention of Corruption Act, 2059",
      "CIAA (अख्तियार), PSC & Province PSC; Government budget, accounting & auditing system",
      "Public service delivery, Citizen Charter (सार्वजनिक बडापत्र), management functions (direction, control, coordination, decision-making, motivation, leadership), human values & civic duties",
    ],
  },
  {
    unitNumber: 3,
    title: "Part II - Unit 1: Public Health Programmes in Nepal",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Family Planning, Safe Motherhood, Reproductive Health",
      "Control of Diarrhoeal Diseases (CDD), ARI, Nutrition, National Programme on Immunization & IMCI",
      "Malaria, Kala-azar, Japanese Encephalitis, Filaria",
      "HIV/AIDS and Sexually Transmitted Diseases (STD) Control; Tuberculosis and Leprosy Control; Health Promotion & IEC",
    ],
  },
  {
    unitNumber: 4,
    title: "Part II - Unit 2: Planning and Management",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Community Health Diagnosis & Health Profile; Micro Planning of Health Programme",
      "Supervision, Monitoring and Evaluation; Health Management Information System (HMIS)",
      "Planning and Management of Camps; Cold Chain Management; Health Training Management & Logistic Management",
    ],
  },
  {
    unitNumber: 5,
    title: "Part II - Unit 3: Organizational Structure and Functions",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Federal Level: Ministry of Health and Population (MoHP), DoHS and Central Level agencies/Hospitals",
      "Provincial Level: MoHP, Provincial Public Health Center, Health Logistics Management Center, Health Training Center, Provincial Disease Control Center, Health Offices (HO), Provincial Hospitals",
      "Local Level: Municipal Health Section, Primary Hospitals, PHCC, Health Post (HP), Urban Health Center, Basic Health Center",
    ],
  },
  {
    unitNumber: 6,
    title: "Part II - Unit 4: Community Mobilization & Local Governance",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Female Community Health Volunteers (FCHV) and Mother's Groups",
      "Primary Health Care Outreach Clinic (PHC-ORC)",
      "Community Drug Programme (CDP); Mobilization of Local Health Leaders and Committees",
    ],
  },
  {
    unitNumber: 7,
    title: "Part II - Unit 5: Epidemiology and Disease Control",
    sharedQuota: 1,
    uniqueQuota: 2,
    topics: [
      "Epidemiology: definition, scope, causes of disease and infection; Types and management of disasters; Management of epidemics",
      "Gastroenteritis, Dysentery, Cholera, Typhoid Fever, Giardiasis, Malaria, Filariasis, Encephalitis, Kala-azar, Parasitic Infestation",
      "Scabies, Chicken Pox, Influenza, Mumps, Rabies, Hepatitis, Ring Worm, Leprosy, Tuberculosis, Helminthiasis, Pertussis, Measles, Diphtheria",
      "COVID-19, Monkeypox, Typhus fever, Brucellosis, Leptospirosis, Dengue fever (DHF/DSS), SHAPU, High Altitude Sickness",
    ],
  },
  {
    unitNumber: 8,
    title: "Part II - Unit 6: Environmental Sanitation",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Water Purification, Waste Management, Food Hygiene, Sanitation of public places",
      "Health Hazards, Sanitary Latrines, Basic Measures in Controlling Rodents",
      "Medical Importance and Measures of Controlling Common Vectors and Insects",
    ],
  },
  {
    unitNumber: 9,
    title: "Part II - Unit 7: Child Health Problems and Interventions",
    sharedQuota: 1,
    uniqueQuota: 1,
    topics: [
      "Common Neo-natal Problems",
      "Common Child Health Problems: CDD, ARI, Malaria and Malnutrition",
      "Nutritional Interventions and Immunization Services",
    ],
  },
  {
    unitNumber: 10,
    title: "Part II - Unit 8: General Medicine",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "General History Taking, Simple Physical Examination, Systemic Examination",
      "Diagnosis, Complications & Management of Diseases in Respiratory, Digestive, Cardiovascular, Urinary, Endocrine, Hematology and Central Nervous System (terminology, etiology, clinical features)",
    ],
  },
  {
    unitNumber: 11,
    title: "Part II - Unit 9: First Aid and Emergency Management",
    sharedQuota: 1,
    uniqueQuota: 1,
    topics: [
      "Shock, Poisoning, Injuries, Haemorrhage, External bleeding, Thermal and Chemical Burns, Fracture and Dislocation, Frost Bite, Heat stroke",
      "Insect bite, Animal bite, Snake bite, Drowning, Abscess and Cellulitis",
      "Primary Trauma Care, Disaster Management and Triaging; Cardiopulmonary resuscitation (BLS and ACLS)",
    ],
  },
  {
    unitNumber: 12,
    title: "Part II - Unit 10: Skin Diseases",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Impetigo, Contagious skin infections, Boils, Tinea Infection",
      "Herpes Zoster, Scabies, Eczema, Allergic Conditions and Acute drug reaction",
    ],
  },
  {
    unitNumber: 13,
    title: "Part II - Unit 11: Elementary Surgery",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Hemorrhage, Management of inflammation, Septicemia, Toxemia, Sinus, Fistula, Gangrene, Wound, Tetanus, Acute Pain Abdomen",
      "Hernia, Anal Fissure, Piles, Acute Retention of Urine, Frequent Urination & Nocturia, Rupture of Urethra, Hematuria, Phimosis, Paraphimosis, Hydrocele",
      "Head Injury, Osteomyelitis, Local Anesthesia, Sterilization of Surgical Instruments",
    ],
  },
  {
    unitNumber: 14,
    title: "Part II - Unit 12: Eye, Ear, Nose and Throat Diseases",
    sharedQuota: 0,
    uniqueQuota: 1,
    topics: [
      "Eye: Examination, Eyelid complications, Red Eyes, Trachoma, Corneal ulcer, Night Blindness, Cataract, Pterygium, Iridocyclitis, Glaucoma, Foreign body",
      "Ear: Examination, Wax/Foreign Bodies removal, Otitis Media, Otitis Externa, Hearing problem referral",
      "Nose & Throat: Deviated nasal septum, Nasal polyps, Epistaxis, Sinusitis, Acute Tonsillitis, Pharyngitis, Laryngitis",
    ],
  },
  {
    unitNumber: 15,
    title: "Part II - Unit 13: Oral Health and Mental Health",
    sharedQuota: 0,
    uniqueQuota: 1,
    topics: [
      "Oral Health: Dental plaques and calculus, Dental Caries, Periodontitis, Periodontal pockets and Abscess, Oral Hygiene",
      "Mental Health: Psychosis, Neurosis and Mental Retardation",
    ],
  },
  {
    unitNumber: 16,
    title: "Part II - Unit 14: Reproductive Health Problems and Interventions",
    sharedQuota: 1,
    uniqueQuota: 1,
    topics: [
      "Male/Female reproductive system, Menstruation, Conception, Ovulation, Vaginal Discharge, PV Bleeding, Post-menopausal bleeding, Uterine Prolapse, PID",
      "Ectopic pregnancy, Breast engorgement/Mastitis/Breast Abscess; Normal Labor & Complicated Pregnancy/Labor/Puerperium referral",
      "Safe Abortions, Medical method of Abortion, Permanent and Temporary Contraceptives",
    ],
  },
  {
    unitNumber: 17,
    title: "Part II - Unit 15: Acts and Regulations",
    sharedQuota: 1,
    uniqueQuota: 0,
    topics: [
      "Current Health Policy (National and Gandaki Province); Health Service Act 2053 and Regulation 2055",
      "Health Professional Council Act 2053 and Regulation 2056; Local Government Operation Act 2074 (Section 1-4 and 11)",
      "Health Insurance Act 2074; Public Health Service Act 2075 and Public Health Service Rule & Regulation 2077",
    ],
  },
];

export const MODULE_CONFIGS: Record<QuizModuleId, ModuleConfig> = {
  AHW_4TH: {
    id: "AHW_4TH",
    jurisdiction: "Gandaki",
    level: "4TH_AHW",
    shortLabel: "4th Level · AHW",
    badgeLabel: "4th Level (AHW)",
    description:
      "50 MCQs (20 shared + 30 unique) across 10 units · 100 Full Marks · 45 Mins",
    commission: "Province Public Service Commission, Gandaki Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, गण्डकी प्रदेश",
    service: "Nepal Health Service, Health Inspection Group, 4th Level (AHW)",
    serviceNp:
      "नेपाल स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, चौथो तह अ.हे.व. पद (प्रदेश/स्थानीय तह)",
    paper: "First Paper — Written (Service Related)",
    totalQuestions: 50,
    sharedQuestionsCount: 20,
    uniqueQuestionsCount: 30,
    marksPerQuestion: 2,
    fullMarks: 100,
    passMarks: 40,
    durationMinutes: 45,
    negativeMarkingRatio: 0,
    negativeMarkPerWrong: 0,
    windowOpenHourNpt: 18,
    windowCloseHourNpt: 21,
    pyqFocus: false,
    units: SYLLABUS_UNITS,
  },
  HA_5TH: {
    id: "HA_5TH",
    jurisdiction: "Gandaki",
    level: "5TH_HA",
    hasPartSplit: true,
    shortLabel: "5th Level · HA / Cold Chain",
    badgeLabel: "5th Level (HA / Cold Chain Supervisor)",
    description:
      "50 MCQs (Part I: 20 GK & Public Mgmt + Part II: 30 Job-Based across all 15 units) · 100 Marks · 45 Mins",
    commission: "Province Public Service Commission, Gandaki Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, गण्डकी प्रदेश",
    service:
      "Province/Local Health Service, Health Inspection Group, Assistant 5th Level (Health Assistant / Cold Chain Supervisor)",
    serviceNp:
      "प्रदेश/स्थानीय स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाँचौं तह, हेल्थ असिस्टेन्ट/कोल्डचेन सुपरभाइजर वा सो सरह",
    paper: "First Paper — Part I (General Awareness & Public Management) + Part II (Job-Based Knowledge)",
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
    units: HA_5TH_SYLLABUS_UNITS,
  },
  ...EXTRA_PROVINCE_MODULES,
};

export const JURISDICTIONS: {
  id: JurisdictionId;
  label: string;
  ahwModuleId: QuizModuleId | null;
  haModuleId: QuizModuleId;
}[] = [
  { id: "Gandaki", label: "Gandaki Province", ahwModuleId: "AHW_4TH", haModuleId: "HA_5TH" },
  { id: "Federal", label: "Federal (Nepal)", ahwModuleId: "FEDERAL_AHW_4TH", haModuleId: "FEDERAL_HA_5TH" },
  { id: "Koshi", label: "Koshi Province", ahwModuleId: "KOSHI_AHW_4TH", haModuleId: "KOSHI_HA_5TH" },
  { id: "Madhesh", label: "Madhesh Province", ahwModuleId: "MADHESH_AHW_4TH", haModuleId: "MADHESH_HA_5TH" },
  { id: "Bagmati", label: "Bagmati Province", ahwModuleId: null, haModuleId: "BAGMATI_HA_5TH" },
  { id: "Lumbini", label: "Lumbini Province", ahwModuleId: "LUMBINI_AHW_4TH", haModuleId: "LUMBINI_HA_5TH" },
  { id: "Karnali", label: "Karnali Province", ahwModuleId: "KARNALI_AHW_4TH", haModuleId: "KARNALI_HA_5TH" },
  { id: "Sudurpashchim", label: "Sudurpashchim Province", ahwModuleId: "SUDURPASHCHIM_AHW_4TH", haModuleId: "SUDURPASHCHIM_HA_5TH" },
];

// Backward-compatible default export used by shared helpers
export const EXAM_METADATA = MODULE_CONFIGS.AHW_4TH;

export function parseQuizModule(raw?: string | null): QuizModuleId {
  if (raw && raw in MODULE_CONFIGS) {
    return raw as QuizModuleId;
  }
  return "AHW_4TH";
}

export function getModuleConfig(quizModule: QuizModuleId = "AHW_4TH"): ModuleConfig {
  return MODULE_CONFIGS[quizModule] ?? MODULE_CONFIGS.AHW_4TH;
}

export function getUnitByNumber(
  unitNumber: number,
  quizModule: QuizModuleId = "AHW_4TH"
): SyllabusUnit {
  const units = getModuleConfig(quizModule).units;
  return units.find((u) => u.unitNumber === unitNumber) ?? units[0];
}
