// The checker's content: emergency warning signs, symptoms, conditions and
// follow-up questions. All user-facing wording for the checker lives here, so
// translating the checker means translating this file.
//
// A `flag` on an option only ever RAISES urgency. Nothing in this file is used
// to rule out serious illness.

export interface Choice {
  id: string;
  label: string;
}

export interface FlagOption extends Choice {
  flag?: "emergency" | "urgent";
  /** Shown to the user when this option raises the urgency. */
  reason?: string;
  crisis?: boolean;
}

export interface Question {
  id: string;
  text: string;
  help?: string;
  type: "single" | "multi";
  /** Ask when any of these symptoms is selected. Omit for questions everyone gets. */
  symptoms?: string[];
  /** Ask only for these age ranges. */
  ages?: string[];
  options: FlagOption[];
}

export const NONE = "none";

export const AGE_RANGES: Choice[] = [
  { id: "under1", label: "Under 1 year" },
  { id: "1-4", label: "1 to 4 years" },
  { id: "5-11", label: "5 to 11 years" },
  { id: "12-17", label: "12 to 17 years" },
  { id: "18-39", label: "18 to 39 years" },
  { id: "40-64", label: "40 to 64 years" },
  { id: "65plus", label: "65 years or older" },
];

export const SEXES: Choice[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "unspecified", label: "Prefer not to say" },
];

export const PREGNANCY: Choice[] = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
];

export const CONDITIONS: Choice[] = [
  { id: "heart", label: "Heart disease" },
  { id: "bp", label: "High blood pressure" },
  { id: "diabetes", label: "Diabetes" },
  { id: "lung", label: "Asthma or another lung condition" },
  { id: "kidney", label: "Kidney disease" },
  { id: "liver", label: "Liver disease" },
  {
    id: "immune",
    label:
      "Weakened immune system (for example cancer treatment, HIV, a transplant, or long-term steroids)",
  },
];

/** First screen. Ticking any of these stops the assessment immediately. */
export const RED_FLAGS: FlagOption[] = [
  {
    id: "rf_chest",
    label:
      "Severe chest pain or pressure, or chest pain spreading to the arm, jaw, neck or back",
    reason: "Severe or spreading chest pain can be a sign of a heart attack.",
  },
  {
    id: "rf_breathing",
    label:
      "Serious trouble breathing: fighting for breath, unable to speak a full sentence, or blue or grey lips",
    reason: "Serious difficulty breathing needs emergency care.",
  },
  {
    id: "rf_stroke",
    label:
      "Possible stroke: face drooping, sudden weakness or numbness in an arm or leg, slurred speech, or sudden loss of vision",
    reason: "These can be signs of a stroke, where every minute matters.",
  },
  {
    id: "rf_unconscious",
    label: "Unconscious, fainted and not recovering, or very hard to wake",
    reason: "Loss of consciousness needs emergency care.",
  },
  {
    id: "rf_bleeding",
    label: "Severe bleeding that will not stop",
    reason: "Severe bleeding needs emergency care.",
  },
  {
    id: "rf_allergy",
    label:
      "Severe allergic reaction: swelling of the lips, tongue or throat, or widespread hives with trouble breathing",
    reason: "A severe allergic reaction can become life-threatening quickly.",
  },
  {
    id: "rf_seizure",
    label: "A seizure (fit), especially a first seizure or one lasting more than 5 minutes",
    reason: "A seizure needs emergency assessment.",
  },
  {
    id: "rf_confusion",
    label:
      "Sudden severe confusion, or a sudden severe headache unlike any you have had before",
    reason: "Sudden severe confusion or headache can signal a serious brain problem.",
  },
  {
    id: "rf_injury",
    label: "A serious injury, a serious burn, or possible poisoning or overdose",
    reason: "Serious injury, burns, poisoning or overdose need emergency care.",
  },
  {
    id: "rf_infant",
    label:
      "A baby under 3 months with a fever, or a child who is floppy, unresponsive, or has a rash that does not fade when pressed",
    reason: "These signs in a baby or child need emergency assessment.",
  },
  {
    id: "rf_pregnancy",
    label:
      "Pregnant with heavy bleeding, severe abdominal pain, or a severe headache with vision changes",
    reason: "These symptoms in pregnancy need emergency assessment.",
  },
  {
    id: "rf_selfharm",
    label: "Thoughts of ending your life or harming yourself, or feeling unable to stay safe",
    reason: "Your safety matters most right now.",
    crisis: true,
  },
];

export const SYMPTOMS: Choice[] = [
  { id: "headache", label: "Headache" },
  { id: "fever", label: "Fever" },
  { id: "cough", label: "Cough" },
  { id: "sore_throat", label: "Sore throat" },
  { id: "runny_nose", label: "Runny nose" },
  { id: "chest", label: "Chest discomfort" },
  { id: "breathing", label: "Breathing difficulties" },
  { id: "abdominal", label: "Abdominal pain" },
  { id: "nausea", label: "Nausea" },
  { id: "vomiting", label: "Vomiting" },
  { id: "diarrhea", label: "Diarrhea" },
  { id: "dizziness", label: "Dizziness" },
  { id: "fatigue", label: "Fatigue" },
  { id: "back_pain", label: "Back pain" },
  { id: "joint_pain", label: "Joint pain" },
  { id: "skin", label: "Skin irritation" },
  { id: "rash", label: "Rash" },
  { id: "sleep", label: "Sleep problems" },
  { id: "anxiety", label: "Anxiety-related symptoms" },
  { id: "other", label: "Other" },
];

const none: FlagOption = { id: NONE, label: "None of these" };

export const QUESTIONS: Question[] = [
  // ---- Symptom-specific questions come first: they carry the warning signs.
  {
    id: "q_infant_age",
    text: "Is the baby younger than 3 months?",
    type: "single",
    symptoms: ["fever"],
    ages: ["under1"],
    options: [
      {
        id: "yes",
        label: "Yes",
        flag: "emergency",
        reason: "A fever in a baby under 3 months needs emergency assessment.",
      },
      { id: "no", label: "No" },
    ],
  },
  {
    id: "q_chest",
    text: "Does any of this describe the chest discomfort?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["chest"],
    options: [
      {
        id: "crushing",
        label: "Severe, crushing, squeezing or heavy pressure",
        flag: "emergency",
        reason: "Severe or crushing chest pain can be a sign of a heart attack.",
      },
      {
        id: "spreading",
        label: "It spreads to the arm, jaw, neck or back",
        flag: "emergency",
        reason: "Chest pain that spreads can be a sign of a heart attack.",
      },
      {
        id: "with_symptoms",
        label: "It comes with sweating, nausea, or shortness of breath",
        flag: "emergency",
        reason:
          "Chest discomfort with sweating, nausea or breathlessness can be a sign of a heart attack.",
      },
      { id: "on_cough", label: "It only hurts when I cough, move, or press on the area" },
      none,
    ],
  },
  {
    id: "q_breath",
    text: "Does any of this describe the breathing difficulty?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["breathing"],
    options: [
      {
        id: "at_rest",
        label: "Struggling to breathe while resting, or unable to speak a full sentence",
        flag: "emergency",
        reason: "Serious difficulty breathing needs emergency care.",
      },
      {
        id: "blue",
        label: "Lips, face or fingertips look blue or grey",
        flag: "emergency",
        reason: "Blue or grey lips are a sign of low oxygen.",
      },
      {
        id: "light_activity",
        label: "Short of breath with light activity, more than usual",
        flag: "urgent",
        reason: "New breathlessness with light activity should be assessed promptly.",
      },
      {
        id: "wheeze",
        label: "Wheezing or a tight chest",
        flag: "urgent",
        reason: "Wheezing or chest tightness should be assessed promptly.",
      },
      { id: "blocked_nose", label: "It is only a blocked nose" },
      none,
    ],
  },
  {
    id: "q_head",
    text: "Does any of this describe the headache?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["headache"],
    options: [
      {
        id: "thunderclap",
        label: "Sudden and severe, the worst headache of my life",
        flag: "emergency",
        reason: "A sudden, severe headache needs emergency assessment.",
      },
      {
        id: "stiff_neck",
        label: "With a stiff neck and fever",
        flag: "emergency",
        reason: "Headache with a stiff neck and fever can be a sign of meningitis.",
      },
      {
        id: "neuro",
        label: "With confusion, weakness, numbness, trouble speaking, or loss of vision",
        flag: "emergency",
        reason: "Headache with these symptoms can be a sign of a stroke.",
      },
      {
        id: "head_injury",
        label: "It started after a blow to the head",
        flag: "urgent",
        reason: "A headache after a head injury should be assessed promptly.",
      },
      {
        id: "worsening",
        label: "It has been getting steadily worse over days or weeks",
        flag: "urgent",
        reason: "A steadily worsening headache should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_temp",
    text: "What is the highest temperature you have measured?",
    type: "single",
    symptoms: ["fever"],
    options: [
      { id: "lt38", label: "Below 38°C (100.4°F)" },
      { id: "38", label: "38 to 38.9°C (100.4 to 102°F)" },
      { id: "39", label: "39 to 39.9°C (102.2 to 103.8°F)" },
      {
        id: "40",
        label: "40°C (104°F) or higher",
        flag: "urgent",
        reason: "A very high fever should be assessed promptly.",
      },
      { id: "unknown", label: "I have not measured it" },
    ],
  },
  {
    id: "q_fever",
    text: "Does any of this come with the fever?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["fever"],
    options: [
      {
        id: "neck_rash",
        label: "A stiff neck, or a rash that does not fade when pressed",
        flag: "emergency",
        reason:
          "Fever with a stiff neck or a rash that does not fade can be a sign of a serious infection.",
      },
      {
        id: "drowsy",
        label: "Very drowsy, confused, or hard to wake",
        flag: "emergency",
        reason: "Fever with confusion or drowsiness needs emergency assessment.",
      },
      {
        id: "long",
        label: "The fever has lasted more than 3 days",
        flag: "urgent",
        reason: "A fever lasting more than 3 days should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_cough",
    text: "Does any of this describe the cough?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["cough"],
    options: [
      {
        id: "blood_lots",
        label: "Coughing up more than a few streaks of blood",
        flag: "emergency",
        reason: "Coughing up blood needs emergency assessment.",
      },
      {
        id: "blood_streaks",
        label: "A few streaks of blood in what I cough up",
        flag: "urgent",
        reason: "Blood in phlegm should be assessed promptly.",
      },
      {
        id: "long",
        label: "The cough has lasted more than 3 weeks",
        flag: "urgent",
        reason: "A cough lasting more than 3 weeks should be assessed.",
      },
      none,
    ],
  },
  {
    id: "q_throat",
    text: "Does any of this describe the sore throat?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["sore_throat"],
    options: [
      {
        id: "cant_swallow",
        label: "Unable to swallow saliva, drooling, or a muffled voice with trouble breathing",
        flag: "emergency",
        reason: "Being unable to swallow or breathe comfortably needs emergency care.",
      },
      {
        id: "one_sided",
        label: "Severe pain on one side, or unable to open my mouth fully",
        flag: "urgent",
        reason: "Severe one-sided throat pain should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_abdo",
    text: "Does any of this describe the abdominal pain?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["abdominal"],
    options: [
      {
        id: "severe",
        label: "Severe pain, or a belly that is hard and very tender to touch",
        flag: "emergency",
        reason: "Severe abdominal pain with a hard, tender belly needs emergency assessment.",
      },
      {
        id: "vomit_blood",
        label: "Vomiting blood, or vomit that looks like coffee grounds",
        flag: "emergency",
        reason: "Vomiting blood needs emergency care.",
      },
      {
        id: "black_stool",
        label: "Black, tarry, or bloody stools",
        flag: "emergency",
        reason: "Black or bloody stools can be a sign of internal bleeding.",
      },
      {
        id: "lower_right",
        label: "Pain in the lower right side, with fever or vomiting",
        flag: "urgent",
        reason: "Lower right abdominal pain with fever or vomiting should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_gi",
    text: "Does any of this apply?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["nausea", "vomiting", "diarrhea"],
    options: [
      {
        id: "blood",
        label: "Blood in vomit or stool",
        flag: "emergency",
        reason: "Blood in vomit or stool needs emergency assessment.",
      },
      {
        id: "no_fluids",
        label: "Unable to keep any fluids down for many hours",
        flag: "urgent",
        reason: "Being unable to keep fluids down risks dehydration and should be assessed promptly.",
      },
      {
        id: "dehydration",
        label: "Passing very little urine, a very dry mouth, or dizziness when standing",
        flag: "urgent",
        reason: "These can be signs of dehydration and should be assessed promptly.",
      },
      {
        id: "long",
        label: "It has lasted more than a few days",
        flag: "urgent",
        reason: "Vomiting or diarrhea lasting several days should be assessed.",
      },
      none,
    ],
  },
  {
    id: "q_dizzy",
    text: "Does any of this come with the dizziness?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["dizziness"],
    options: [
      {
        id: "stroke_signs",
        label: "Face drooping, arm or leg weakness, or trouble speaking",
        flag: "emergency",
        reason: "Dizziness with these symptoms can be a sign of a stroke.",
      },
      {
        id: "chest",
        label: "Chest pain, or a racing or irregular heartbeat",
        flag: "emergency",
        reason: "Dizziness with chest pain or an irregular heartbeat needs emergency assessment.",
      },
      {
        id: "fainted",
        label: "I fainted or nearly fainted",
        flag: "urgent",
        reason: "Fainting should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_rash",
    text: "Does any of this describe the skin problem?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["rash", "skin"],
    options: [
      {
        id: "swelling",
        label: "Swelling of the lips, tongue, face or throat, or trouble breathing",
        flag: "emergency",
        reason: "Swelling of the face or throat can be a severe allergic reaction.",
      },
      {
        id: "non_blanching",
        label: "Purple or red spots that do not fade when pressed with a glass",
        flag: "emergency",
        reason: "A rash that does not fade when pressed can be a sign of a serious infection.",
      },
      {
        id: "blistering",
        label: "Blistering or peeling over large areas, or a rash with fever",
        flag: "urgent",
        reason: "A widespread blistering rash or a rash with fever should be assessed promptly.",
      },
      {
        id: "spreading",
        label: "Spreading redness that is warm and painful",
        flag: "urgent",
        reason: "Spreading, warm, painful redness can be a skin infection.",
      },
      none,
    ],
  },
  {
    id: "q_back",
    text: "Does any of this come with the back pain?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["back_pain"],
    options: [
      {
        id: "cauda",
        label: "Loss of bladder or bowel control, or numbness around the groin or buttocks",
        flag: "emergency",
        reason: "Back pain with these symptoms needs emergency assessment.",
      },
      {
        id: "weakness",
        label: "New weakness in a leg",
        flag: "urgent",
        reason: "Back pain with new leg weakness should be assessed promptly.",
      },
      {
        id: "trauma",
        label: "It started after a serious fall or accident",
        flag: "urgent",
        reason: "Back pain after a serious fall or accident should be assessed promptly.",
      },
      {
        id: "fever_weight",
        label: "Fever, or weight loss I cannot explain",
        flag: "urgent",
        reason: "Back pain with fever or unexplained weight loss should be assessed.",
      },
      none,
    ],
  },
  {
    id: "q_joint",
    text: "Does any of this describe the joint pain?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["joint_pain"],
    options: [
      {
        id: "hot",
        label: "One joint is hot, swollen and very painful, or I also have a fever",
        flag: "urgent",
        reason: "A hot, swollen joint should be assessed promptly.",
      },
      {
        id: "injury",
        label: "After an injury, and I cannot put weight on it or it looks out of shape",
        flag: "urgent",
        reason: "A joint injury you cannot put weight on should be assessed promptly.",
      },
      none,
    ],
  },
  {
    id: "q_fatigue",
    text: "Does any of this come with the tiredness?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["fatigue"],
    options: [
      {
        id: "breathless",
        label: "Shortness of breath or chest discomfort",
        flag: "urgent",
        reason: "Tiredness with breathlessness or chest discomfort should be assessed promptly.",
      },
      {
        id: "weight",
        label: "Weight loss I cannot explain, or night sweats",
        flag: "urgent",
        reason: "Tiredness with unexplained weight loss or night sweats should be assessed.",
      },
      { id: "weeks", label: "It has lasted more than a few weeks" },
      none,
    ],
  },
  {
    id: "q_sleep",
    text: "Does any of this describe the sleep problem?",
    help: "Select all that apply.",
    type: "multi",
    symptoms: ["sleep"],
    options: [
      { id: "month", label: "It has lasted more than a month" },
      { id: "mood", label: "It comes with low mood or worry" },
      { id: "snoring", label: "Loud snoring, or pauses in breathing during sleep" },
      none,
    ],
  },
  {
    id: "q_mood",
    text: "Does any of this apply to how you have been feeling?",
    help: "Select all that apply. Your answers are not stored.",
    type: "multi",
    symptoms: ["anxiety"],
    options: [
      {
        id: "selfharm",
        label: "Thoughts of harming myself or ending my life",
        flag: "emergency",
        reason: "Your safety matters most right now.",
        crisis: true,
      },
      {
        id: "panic_chest",
        label: "Episodes with chest pain or trouble breathing",
        flag: "urgent",
        reason:
          "Chest pain or trouble breathing should be checked by a professional, even when anxiety seems the likely cause.",
      },
      { id: "daily_life", label: "It has affected my daily life for two weeks or more" },
      none,
    ],
  },

  // ---- Questions everyone gets.
  {
    id: "q_onset",
    text: "When did the symptoms begin?",
    type: "single",
    options: [
      { id: "today", label: "Today" },
      { id: "1-3d", label: "1 to 3 days ago" },
      { id: "4-7d", label: "4 to 7 days ago" },
      { id: "1-4w", label: "1 to 4 weeks ago" },
      { id: "month", label: "More than a month ago" },
    ],
  },
  {
    id: "q_trend",
    text: "Are the symptoms getting better or worse?",
    type: "single",
    options: [
      { id: "better", label: "Getting better" },
      { id: "same", label: "Staying about the same" },
      { id: "worse", label: "Slowly getting worse" },
      {
        id: "rapid",
        label: "Getting worse quickly",
        flag: "urgent",
        reason: "Symptoms that are getting worse quickly should be assessed promptly.",
      },
    ],
  },
  {
    id: "q_severity",
    text: "How severe are the symptoms?",
    type: "single",
    options: [
      { id: "mild", label: "Mild: I can do my normal activities" },
      { id: "moderate", label: "Moderate: they get in the way of normal activities" },
      {
        id: "severe",
        label: "Severe: I cannot do normal activities",
        flag: "urgent",
        reason: "Severe symptoms should be assessed promptly by a professional.",
      },
    ],
  },
  {
    id: "q_pattern",
    text: "Are the symptoms constant or occasional?",
    type: "single",
    options: [
      { id: "constant", label: "Constant" },
      { id: "comes_goes", label: "They come and go" },
    ],
  },
  {
    id: "q_before",
    text: "Have you experienced this before?",
    type: "single",
    options: [
      { id: "yes", label: "Yes" },
      { id: "no", label: "No" },
      { id: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "q_taken",
    text: "Have you taken anything for it?",
    help: "Select all that apply.",
    type: "multi",
    options: [
      { id: "otc", label: "Medicine bought without a prescription" },
      { id: "prescribed", label: "Medicine prescribed for me" },
      { id: "home", label: "Home remedies" },
      { id: NONE, label: "Nothing yet" },
    ],
  },
];

/** The follow-up questions that apply to this person, in the order to ask them. */
export function questionsFor(symptoms: string[], ageRange: string): Question[] {
  return QUESTIONS.filter((q) => {
    if (q.ages && !q.ages.includes(ageRange)) return false;
    if (!q.symptoms) return true;
    return q.symptoms.some((s) => symptoms.includes(s));
  });
}

export function labelOf(list: Choice[], id: string): string {
  return list.find((c) => c.id === id)?.label ?? id;
}
