// Health library content. Each article is a short, original plain-language
// summary with links to the public sources it is based on.
//
// IMPORTANT BEFORE LAUNCH: these summaries were drafted for this project and
// have NOT yet been reviewed by a clinician. `updated` is the drafting date.
// Set `reviewedBy` only after a qualified health professional has checked the
// article; the page shows "Clinical review pending" until then.

export interface Source {
  publisher: string;
  title: string;
  url: string;
}

export interface Section {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Article {
  slug: string;
  title: string;
  category: string;
  summary: string;
  /** ISO date the text was last changed. */
  updated: string;
  /** Name and role of the clinician who reviewed it, when that has happened. */
  reviewedBy?: string;
  sections: Section[];
  sources: Source[];
}

export const CATEGORIES = [
  "Common health conditions",
  "Mental wellbeing",
  "Nutrition",
  "Physical activity",
  "Sleep",
  "First aid",
  "Women's health",
  "Children's health",
  "Preventive healthcare",
  "General wellness",
];

const UPDATED = "2026-12-15";

export const ARTICLES: Article[] = [
  {
    slug: "common-cold",
    title: "The common cold",
    category: "Common health conditions",
    summary:
      "Colds are caused by viruses and usually get better without treatment in one to two weeks.",
    updated: UPDATED,
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "A cold is a mild infection of the nose and throat caused by a virus. Common symptoms are a runny or blocked nose, sneezing, a sore throat, a cough, and feeling tired. Most people start to feel better within a week or two.",
        ],
      },
      {
        heading: "What you can do",
        bullets: [
          "Rest and drink plenty of fluids.",
          "Warm drinks may soothe a sore throat.",
          "Wash your hands often and cover coughs and sneezes to protect others.",
          "Antibiotics do not work against colds, because colds are caused by viruses.",
          "If you use a cold medicine, follow the label and ask a pharmacist before giving any medicine to a child.",
        ],
      },
      {
        heading: "When to seek medical care",
        bullets: [
          "Trouble breathing or chest pain.",
          "A fever that is very high or lasts more than three days.",
          "Symptoms that last more than about ten days or get worse after starting to improve.",
          "Any cold symptoms with fever in a baby under 3 months.",
          "You have a long-term condition or a weakened immune system and feel worse.",
        ],
      },
    ],
    sources: [
      { publisher: "MedlinePlus", title: "Common Cold", url: "https://medlineplus.gov/commoncold.html" },
      { publisher: "NHS", title: "Common cold", url: "https://www.nhs.uk/conditions/common-cold/" },
    ],
  },
  {
    slug: "fever",
    title: "Fever in adults and children",
    category: "Common health conditions",
    summary:
      "A fever is a raised body temperature, most often caused by an infection. How urgent it is depends on age and other symptoms.",
    updated: UPDATED,
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "A fever is usually taken to mean a temperature of 38°C (100.4°F) or higher. It is a sign that the body is responding to something, most often an infection. The number on the thermometer matters less than how the person looks and behaves.",
        ],
      },
      {
        heading: "What you can do",
        bullets: [
          "Drink plenty of fluids and rest.",
          "Wear light clothing and keep the room comfortably cool.",
          "Medicines that lower fever can help with discomfort. Follow the label for the person's age and weight, or ask a pharmacist.",
          "Check on a child with a fever regularly, including at night.",
        ],
      },
      {
        heading: "When to seek medical care",
        bullets: [
          "A baby under 3 months with a temperature of 38°C or higher: seek urgent care.",
          "A stiff neck, a rash that does not fade when pressed, confusion, or unusual drowsiness: this is an emergency.",
          "Trouble breathing, a seizure, or signs of dehydration such as very little urine.",
          "A fever that lasts more than three days, or keeps coming back.",
          "A fever in someone who is pregnant, older, or has a weakened immune system or a long-term condition.",
        ],
      },
    ],
    sources: [
      { publisher: "MedlinePlus", title: "Fever", url: "https://medlineplus.gov/fever.html" },
      { publisher: "NHS", title: "High temperature (fever) in children", url: "https://www.nhs.uk/conditions/fever-in-children/" },
    ],
  },
  {
    slug: "diarrhea-and-dehydration",
    title: "Diarrhea and dehydration",
    category: "Common health conditions",
    summary:
      "Most diarrhea passes in a few days. The main danger is losing too much fluid, especially for young children and older adults.",
    updated: UPDATED,
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Diarrhea means passing loose or watery stools three or more times in a day. It is usually caused by an infection from contaminated food or water. The body loses water and salts, which can lead to dehydration.",
        ],
      },
      {
        heading: "What you can do",
        bullets: [
          "Drink more fluids than usual. Oral rehydration solution (a mix of clean water, salts and sugar sold in sachets) replaces what is lost.",
          "Keep eating when you can. Continue breastfeeding babies.",
          "Wash hands with soap after using the toilet and before handling food.",
          "Use safe drinking water.",
        ],
      },
      {
        heading: "Signs of dehydration",
        bullets: [
          "Passing very little urine, or dark urine.",
          "A very dry mouth, sunken eyes, or no tears when crying.",
          "Dizziness, unusual sleepiness, or confusion.",
        ],
      },
      {
        heading: "When to seek medical care",
        bullets: [
          "Any signs of dehydration, especially in a baby, young child, or older adult.",
          "Blood in the stool, or black stools.",
          "A high fever or severe abdominal pain.",
          "Unable to keep fluids down.",
          "Diarrhea that lasts more than a few days.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Diarrhoeal disease", url: "https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease" },
      { publisher: "MedlinePlus", title: "Diarrhea", url: "https://medlineplus.gov/diarrhea.html" },
      { publisher: "MedlinePlus", title: "Dehydration", url: "https://medlineplus.gov/dehydration.html" },
    ],
  },
  {
    slug: "mental-wellbeing",
    title: "Looking after your mental wellbeing",
    category: "Mental wellbeing",
    summary:
      "Mental health is part of health. Small daily habits help, and support is worth seeking when feelings last or get in the way of life.",
    updated: UPDATED,
    sections: [
      {
        heading: "Why it matters",
        paragraphs: [
          "Everyone feels stressed, sad, or worried at times. Mental health conditions are common and treatable. Looking after your mind is as reasonable as looking after your body.",
        ],
      },
      {
        heading: "What can help",
        bullets: [
          "Stay in touch with people you trust, and tell someone how you are feeling.",
          "Move your body regularly. Even a short walk can help mood.",
          "Keep regular sleep and meal times where you can.",
          "Limit alcohol and avoid using drugs to cope.",
          "Make time for things you enjoy or find meaningful.",
        ],
      },
      {
        heading: "When to seek support",
        bullets: [
          "Low mood, worry, or loss of interest lasting two weeks or more.",
          "Feelings that stop you working, studying, sleeping, or caring for yourself or others.",
          "Using alcohol or drugs to get through the day.",
          "Thoughts of harming yourself or ending your life: contact your local emergency service or a crisis line now, and tell someone you trust.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Mental health", url: "https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response" },
      { publisher: "MedlinePlus", title: "Mental Health", url: "https://medlineplus.gov/mentalhealth.html" },
    ],
  },
  {
    slug: "healthy-eating",
    title: "Healthy eating basics",
    category: "Nutrition",
    summary:
      "A healthy diet is mostly vegetables, fruit, legumes, whole grains and nuts, with less salt, sugar and unhealthy fat.",
    updated: UPDATED,
    sections: [
      {
        heading: "The main ideas",
        bullets: [
          "Eat a variety of foods, with plenty of vegetables and fruit. The World Health Organization suggests at least 400 g, about five portions, a day for adults.",
          "Choose whole grains, beans, lentils and nuts often.",
          "Keep salt low: less than 5 g a day, about one teaspoon, for adults.",
          "Keep added sugars low, including sugary drinks.",
          "Prefer unsaturated fats, such as those in fish, nuts and vegetable oils, over saturated and trans fats.",
        ],
      },
      {
        heading: "On a small budget",
        bullets: [
          "Beans, lentils, eggs, and seasonal or frozen vegetables are often low-cost and nutritious.",
          "Water is the healthiest everyday drink.",
          "Cooking at home usually means less salt, sugar and fat than processed food.",
        ],
      },
      {
        heading: "When to ask a health professional",
        bullets: [
          "You have a condition such as diabetes, kidney disease or high blood pressure.",
          "You are pregnant or breastfeeding.",
          "You are losing weight without trying, or a child is not growing as expected.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Healthy diet", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
      { publisher: "MedlinePlus", title: "Nutrition", url: "https://medlineplus.gov/nutrition.html" },
    ],
  },
  {
    slug: "staying-active",
    title: "Staying active",
    category: "Physical activity",
    summary:
      "Regular movement lowers the risk of many diseases and helps mood and sleep. Any amount is better than none.",
    updated: UPDATED,
    sections: [
      {
        heading: "How much",
        bullets: [
          "Adults: at least 150 to 300 minutes of moderate activity a week, such as brisk walking, or 75 to 150 minutes of vigorous activity.",
          "Adults should also do muscle-strengthening activity on two or more days a week.",
          "Children and teenagers: an average of 60 minutes a day of moderate to vigorous activity.",
          "Sit less. Break up long periods of sitting when you can.",
        ],
      },
      {
        heading: "Getting started",
        bullets: [
          "Start small and build up slowly. Ten minutes counts.",
          "Choose something you enjoy and can fit into your day, such as walking, cycling, dancing, or housework.",
          "Activity does not need a gym or special equipment.",
        ],
      },
      {
        heading: "When to check first",
        bullets: [
          "You have a heart condition, or get chest pain, dizziness, or severe breathlessness with effort.",
          "You are pregnant or have a long-term condition and are unsure what is safe.",
          "Stop and seek urgent care if you get chest pain or feel faint while exercising.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Physical activity", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
      { publisher: "MedlinePlus", title: "Exercise and Physical Fitness", url: "https://medlineplus.gov/exerciseandphysicalfitness.html" },
    ],
  },
  {
    slug: "better-sleep",
    title: "Getting better sleep",
    category: "Sleep",
    summary:
      "Most adults need seven or more hours of sleep a night. Regular habits make good sleep more likely.",
    updated: UPDATED,
    sections: [
      {
        heading: "Why it matters",
        paragraphs: [
          "Sleep affects mood, concentration, and long-term health. Children and teenagers need more sleep than adults.",
        ],
      },
      {
        heading: "Habits that help",
        bullets: [
          "Go to bed and get up at about the same time every day.",
          "Keep the bedroom dark, quiet and comfortably cool.",
          "Avoid caffeine, nicotine and alcohol in the hours before bed.",
          "Put screens away before bedtime.",
          "Be active during the day, but not right before bed.",
          "If you cannot sleep, get up and do something calm until you feel sleepy.",
        ],
      },
      {
        heading: "When to seek medical care",
        bullets: [
          "Trouble sleeping most nights for more than a month.",
          "Loud snoring with pauses in breathing, or waking up gasping.",
          "Falling asleep during the day in ways that are unsafe, such as while driving.",
          "Sleep problems together with low mood or anxiety.",
        ],
      },
    ],
    sources: [
      { publisher: "MedlinePlus", title: "Healthy Sleep", url: "https://medlineplus.gov/healthysleep.html" },
      { publisher: "NHS", title: "Sleep and tiredness", url: "https://www.nhs.uk/live-well/sleep-and-tiredness/" },
    ],
  },
  {
    slug: "first-aid-cuts-and-burns",
    title: "First aid for cuts and burns",
    category: "First aid",
    summary:
      "Simple steps in the first minutes can limit harm from minor cuts and burns. Serious injuries need emergency care.",
    updated: UPDATED,
    sections: [
      {
        heading: "Cuts and grazes",
        bullets: [
          "Press firmly on the wound with a clean cloth to stop the bleeding. Raise the injured part if you can.",
          "When bleeding has stopped, rinse the wound under clean running water.",
          "Pat dry and cover with a clean dressing.",
        ],
      },
      {
        heading: "Burns and scalds",
        bullets: [
          "Cool the burn under cool or lukewarm running water for 20 minutes as soon as possible.",
          "Remove clothing or jewellery near the burn, unless it is stuck to the skin.",
          "Do not use ice, butter, creams or toothpaste.",
          "Cover the burn loosely with cling film or a clean, non-fluffy cloth.",
          "Do not burst blisters.",
        ],
      },
      {
        heading: "Get emergency help when",
        bullets: [
          "Bleeding is heavy or will not stop after 10 minutes of firm pressure.",
          "A wound is deep, gaping, or has something stuck in it.",
          "A burn is large, deep, white or charred, or caused by chemicals or electricity.",
          "A burn is on the face, hands, feet, genitals or over a joint.",
          "The injured person is a baby, or is pale, confused or faint.",
        ],
      },
    ],
    sources: [
      { publisher: "NHS", title: "Burns and scalds", url: "https://www.nhs.uk/conditions/burns-and-scalds/" },
      { publisher: "NHS", title: "Cuts and grazes", url: "https://www.nhs.uk/conditions/cuts-and-grazes/" },
      { publisher: "MedlinePlus", title: "First Aid", url: "https://medlineplus.gov/firstaid.html" },
    ],
  },
  {
    slug: "pregnancy-warning-signs",
    title: "Pregnancy: care and warning signs",
    category: "Women's health",
    summary:
      "Regular check-ups during pregnancy protect mother and baby. Some symptoms should never wait.",
    updated: UPDATED,
    sections: [
      {
        heading: "Care during pregnancy",
        paragraphs: [
          "Check-ups during pregnancy, called antenatal or prenatal care, look for problems early and give advice on nutrition, vaccines and birth. The World Health Organization recommends at least eight contacts with a health provider during pregnancy. Start as early as you can.",
        ],
      },
      {
        heading: "Seek care straight away if you have",
        bullets: [
          "Bleeding from the vagina.",
          "Severe abdominal pain.",
          "A severe headache, blurred vision, or sudden swelling of the face or hands.",
          "A fever.",
          "The baby moving much less than usual.",
          "Fluid leaking from the vagina before labour is due.",
          "A seizure or trouble breathing: this is an emergency.",
        ],
      },
      {
        heading: "Everyday care",
        bullets: [
          "Do not start or stop any medicine without asking a health professional.",
          "Avoid alcohol and tobacco.",
          "Eat a varied diet and ask about supplements such as folic acid and iron.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Maternal health", url: "https://www.who.int/health-topics/maternal-health" },
      { publisher: "MedlinePlus", title: "Prenatal Care", url: "https://medlineplus.gov/prenatalcare.html" },
    ],
  },
  {
    slug: "when-a-child-is-unwell",
    title: "When a child is unwell: signs to act on",
    category: "Children's health",
    summary:
      "Children can get sick quickly. Knowing the danger signs helps you decide when to get help fast.",
    updated: UPDATED,
    sections: [
      {
        heading: "Danger signs: get emergency help",
        bullets: [
          "Unable to drink or breastfeed, or vomiting everything.",
          "A seizure (fit).",
          "Very sleepy, floppy, or hard to wake.",
          "Fast or difficult breathing, or the chest pulling in with each breath.",
          "A rash that does not fade when pressed.",
          "A fever in a baby under 3 months.",
        ],
      },
      {
        heading: "See a health worker soon when",
        bullets: [
          "A fever lasts more than three days.",
          "Diarrhea or vomiting comes with signs of dehydration, such as fewer wet nappies or no tears.",
          "The child is not eating or drinking well.",
          "You are worried. You know your child best.",
        ],
      },
      {
        heading: "Caring at home",
        bullets: [
          "Offer fluids often. Continue breastfeeding.",
          "Let the child rest.",
          "Only give medicines made for children, and follow the label for age and weight.",
          "Keep vaccinations up to date.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Child health", url: "https://www.who.int/health-topics/child-health" },
      { publisher: "MedlinePlus", title: "Children's Health", url: "https://medlineplus.gov/childrenshealth.html" },
    ],
  },
  {
    slug: "preventing-illness",
    title: "Preventing illness: vaccines, hand washing and check-ups",
    category: "Preventive healthcare",
    summary:
      "A few low-cost habits prevent a large share of serious illness.",
    updated: UPDATED,
    sections: [
      {
        heading: "Vaccines",
        paragraphs: [
          "Vaccines protect against diseases such as measles, polio and tetanus. Follow your country's schedule for children, and ask which vaccines adults, pregnant women and older people need.",
        ],
      },
      {
        heading: "Hand washing",
        bullets: [
          "Wash with soap and water for about 20 seconds.",
          "Wash before preparing food or eating, after using the toilet, and after coughing or sneezing.",
        ],
      },
      {
        heading: "Check-ups",
        bullets: [
          "Regular check-ups can find problems such as high blood pressure or diabetes before they cause symptoms.",
          "Ask a health worker which checks are recommended for your age and situation.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Vaccines and immunization", url: "https://www.who.int/health-topics/vaccines-and-immunization" },
      { publisher: "MedlinePlus", title: "Germs and Hygiene", url: "https://medlineplus.gov/germsandhygiene.html" },
      { publisher: "MedlinePlus", title: "Health Checkup", url: "https://medlineplus.gov/healthcheckup.html" },
    ],
  },
  {
    slug: "everyday-wellness",
    title: "Everyday habits for long-term health",
    category: "General wellness",
    summary:
      "Not smoking, drinking less alcohol, moving more, eating well and sleeping enough add up over a lifetime.",
    updated: UPDATED,
    sections: [
      {
        heading: "Habits with the biggest effect",
        bullets: [
          "Do not use tobacco. Stopping at any age improves health, and help is available in many places.",
          "Drink less alcohol. Less is better for health.",
          "Be active most days.",
          "Eat plenty of vegetables and fruit and less salt and sugar.",
          "Get enough sleep.",
          "Keep in touch with family, friends and community.",
        ],
      },
      {
        heading: "Small steps",
        paragraphs: [
          "Change is easier one step at a time. Pick one habit, set a small goal, and build from there.",
        ],
      },
      {
        heading: "When to ask for help",
        bullets: [
          "You want to stop smoking or cut down on alcohol and find it hard.",
          "You have symptoms that worry you or do not go away.",
        ],
      },
    ],
    sources: [
      { publisher: "World Health Organization", title: "Tobacco", url: "https://www.who.int/news-room/fact-sheets/detail/tobacco" },
      { publisher: "World Health Organization", title: "Alcohol", url: "https://www.who.int/news-room/fact-sheets/detail/alcohol" },
      { publisher: "MedlinePlus", title: "Healthy Living", url: "https://medlineplus.gov/healthyliving.html" },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
