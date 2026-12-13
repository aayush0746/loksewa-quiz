export type QuizModuleId = "AHW_4TH" | "HA_5TH";

export interface SyllabusUnit {
  unitNumber: number;
  title: string;
  sharedQuota: number;
  uniqueQuota: number;
  topics: string[];
}

export interface ModuleConfig {
  id: QuizModuleId;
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
    title: "Planning and Management",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Community Health Diagnosis & Health Profile; Micro Health Planning",
      "Supervision, Monitoring and Evaluation of Health Program",
      "Integrated Health Management Information System (IHMIS), eLMIS, DHIS-2",
      "Planning and Management of Health Camps; Cold Chain Management",
      "Health Training Management (community and institutional) & Logistic Management System",
    ],
  },
  {
    unitNumber: 2,
    title: "Public Health Programs in Nepal",
    sharedQuota: 2,
    uniqueQuota: 8,
    topics: [
      "Family Planning and Safe Motherhood",
      "Control of Diarrhoeal Diseases (CDD), Acute Respiratory Diseases (ARI), Nutrition, National Programme on Immunization & IMCI",
      "Malaria, Kala-azar, Japanese Encephalitis, Filaria, Dengue, Scrub Typhus, Leptospirosis",
      "HIV/AIDS and Sexually Transmitted Diseases (STDs) Control",
      "Tuberculosis and Leprosy Elimination; Health Education, Information and Communication (IEC)",
    ],
  },
  {
    unitNumber: 3,
    title: "Organizational Structure and Functions",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "MoHP Gandaki Province, Health Directorate (HD), Health Training Center, Provincial Health Logistic Management Center, Province Public Health Laboratory",
      "Health Office (HO), Provincial and Local Hospitals, District Ayurved Health Center",
      "Local level Health Section, PHCC, Health Post (HP), Basic Health Care Unit, Urban Health Clinic, Community Health Unit",
      "Job Description of Health Assistant (HA) in different settings; Roles of Federal, Provincial and Local Levels",
      "Unit 16 Acts & Regulations: Nepal Health Service Act 2053 & Regulation 2055; NHPC Act 2053 & Regulation 2056",
    ],
  },
  {
    unitNumber: 4,
    title: "Community Mobilization & Local Governance",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Female Community Health Volunteers (FCHV) and Mother's Groups",
      "Primary Health Care Outreach Clinic (PHC-ORC), Expanded Program on Immunization (EPI) Clinics",
      "Mobilization of Local Health Leaders and Committees; Management of Health Services in federal context; Health Promotion & Education",
    ],
  },
  {
    unitNumber: 5,
    title: "Epidemiology and Disease Control",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Definition, terminology and scope of Epidemiology; Causes of Disease and Infection; Epidemiological triad",
      "Types and Management of Disasters; Management of Epidemics",
      "Gastroenteritis, Dysentery, Cholera, Typhoid Fever, Giardiasis, Malaria, Dengue, Filariasis, Encephalitis, Kala-azar",
      "Scabies, Chicken Pox, Influenza, Mumps, Rabies, Hepatitis A, Ring Worm, Leprosy, Pulmonary TB, Helminthiasis, Pertussis, Measles, Diphtheria, HIV/AIDS, COVID-19",
    ],
  },
  {
    unitNumber: 6,
    title: "Non-Communicable Diseases (General Introduction)",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Heart Diseases and Cancer",
      "Diabetes and Thyroid disorders",
      "Kidney Problems and Mental Problems",
    ],
  },
  {
    unitNumber: 7,
    title: "Environmental Sanitation",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Water Purification, Water pollution, Food Hygiene, Sanitation of public places",
      "Waste Management, Sanitary Latrines, Health Hazards, Air Pollution",
      "Controlling Rodents, Medical Importance and Control of Common Vectors & Insect Borne Diseases, Entomology",
    ],
  },
  {
    unitNumber: 8,
    title: "Child Health Problems and Interventions",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Common Neo-natal Problems and Management",
      "Common Childhood illness: CDD, ARI, Malaria, Measles and Malnutrition",
      "Nutritional Interventions, Immunization Services, Common growth and development of under-5 children",
    ],
  },
  {
    unitNumber: 9,
    title: "General Medicine & IPC",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "General History Taking, Simple Physical Examination, Systemic Examination",
      "Diagnosis, Complications & Management of Respiratory, Digestive, Cardiovascular, Urinary, Endocrine, Hematology, Sense Organs and CNS diseases",
      "Infection Prevention and Control (IPC)",
      "Unit 16 Lab Procedures: Urine Sugar & Albumin Test, Hemoglobin Test, Complete Blood Count (CBC)",
    ],
  },
  {
    unitNumber: 10,
    title: "First Aid and Emergency Management",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Shock, Poisoning, Injuries, Hemorrhage, Dehydration",
      "Thermal and Chemical Burns, Fracture and Dislocation, Frost Bite",
      "Insect bite, Animal bite, Snake bite, Drowning, Abscess and Cellulitis, Electrocution",
    ],
  },
  {
    unitNumber: 11,
    title: "Skin Diseases",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Impetigo, Boils, Tinea, Herpes Zoster",
      "Scabies, Eczema, Skin Allergic Conditions and Acute drug reaction",
    ],
  },
  {
    unitNumber: 12,
    title: "Elementary Surgery",
    sharedQuota: 1,
    uniqueQuota: 1,
    topics: [
      "Hemorrhage, Inflammation, Septicemia, Toxemia, Sinus and Fistula, Gangrene, Wound, Tetanus",
      "Acute Pain Abdomen, Hernia, Anal Fissure, Piles, Acute Retention of Urine, Frequent Urination & Nocturia, Rupture of Urethra, Hematuria",
      "Phimosis, Paraphimosis, Hydrocele, Head Injury, Osteomyelitis, Sterilization of Surgical Instruments",
    ],
  },
  {
    unitNumber: 13,
    title: "Eye, Ear, Nose and Throat Diseases",
    sharedQuota: 0,
    uniqueQuota: 2,
    topics: [
      "Eye: Eyelid complications, Red Eyes, Trachoma, Corneal ulcer, Night Blindness, Cataract, Pterygium, Iridocyclitis, Glaucoma, Foreign body",
      "Ear: Removal of wax/foreign bodies, Otitis Media, Otitis Externa, Hearing problem referral",
      "Nose & Throat: Deviated Nasal Septum, Nasal polyps, Epistaxis, Sinusitis, Acute Tonsillitis, Pharyngitis, Laryngitis",
    ],
  },
  {
    unitNumber: 14,
    title: "Oral Health and Mental Health",
    sharedQuota: 1,
    uniqueQuota: 3,
    topics: [
      "Oral Health: Dental plaques and calculus, Dental Caries, Periodontitis, Periodontal pockets and Abscess, Oral Hygiene",
      "Mental Health: Psychosis, Neurosis, Mental Retardation, Conversion Disorder, Epilepsy, Anxiety Disorder",
    ],
  },
  {
    unitNumber: 15,
    title: "Reproductive Health and Interventions",
    sharedQuota: 1,
    uniqueQuota: 1,
    topics: [
      "Male/Female reproductive system, Menstruation, Conception, Ovulation, Vaginal Discharge, PV Bleeding, Post-menopausal bleeding, Uterine Prolapse, PID",
      "Ectopic pregnancy, Breast engorgement, Mastitis, Breast Abscess, Normal Labor, Complicated Pregnancy/Labor/Puerperium referral",
      "Safe Abortions, Family Planning and counseling, Permanent and Temporary Contraceptives and Contraindications",
    ],
  },
  {
    unitNumber: 16,
    title: "Acts, Regulations & Laboratory Procedures",
    sharedQuota: 0,
    uniqueQuota: 0,
    topics: [
      "Nepal Health Service Act, 2053 and Regulation, 2055 (tested via Unit 3)",
      "Nepal Health Professional Council Act, 2053 and Regulation, 2056 (tested via Unit 3)",
      "Laboratory Procedures: Sugar and Albumin Test, Hemoglobin Test, Complete Blood Count (CBC) (tested via Unit 9)",
    ],
  },
];

export const MODULE_CONFIGS: Record<QuizModuleId, ModuleConfig> = {
  AHW_4TH: {
    id: "AHW_4TH",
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
    shortLabel: "5th Level · HA",
    badgeLabel: "5th Level (HA) · PYQ & Important",
    description:
      "50 PYQ & High-Yield MCQs (10 shared + 40 unique) matching exact PDF unit counts · 100 Full Marks · 45 Mins",
    commission: "Province Public Service Commission, Gandaki Province",
    commissionNp: "प्रदेश लोक सेवा आयोग, गण्डकी प्रदेश",
    service:
      "Nepal Health Service, Health Inspection Group, Assistant 5th Level (Health Assistant)",
    serviceNp:
      "नेपाल स्वास्थ्य सेवा, हेल्थ इन्सपेक्सन समूह, सहायक पाचौँ तह, हेल्थ असिस्टेन्ट पद (प्रदेश/स्थानीय तह)",
    paper: "First Paper — PYQ & Important Questions Set",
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
};

// Backward-compatible default export used by shared helpers
export const EXAM_METADATA = MODULE_CONFIGS.AHW_4TH;

export function parseQuizModule(raw?: string | null): QuizModuleId {
  return raw === "HA_5TH" ? "HA_5TH" : "AHW_4TH";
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
