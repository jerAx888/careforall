import test from "node:test";
import assert from "node:assert/strict";
import type { Assessment } from "../lib/types.ts";
import { scanText, triage } from "../lib/triage.ts";
import { QUESTIONS, RED_FLAGS, questionsFor } from "../lib/catalog.ts";

function base(overrides: Partial<Assessment> = {}): Assessment {
  return {
    ageRange: "18-39",
    sex: "unspecified",
    pregnancy: "na",
    conditions: [],
    conditionsOther: "",
    medications: "",
    redFlags: [],
    symptoms: ["runny_nose"],
    description: "",
    answers: {},
    ...overrides,
  };
}

test("a mild cold in a healthy adult raises nothing", () => {
  const result = triage(base({ answers: { q_severity: ["mild"], q_trend: ["better"] } }));
  assert.equal(result.level, "none");
  assert.deepEqual(result.reasons, []);
});

test("every first-screen warning sign is an emergency", () => {
  for (const flag of RED_FLAGS) {
    const result = triage(base({ redFlags: [flag.id] }));
    assert.equal(result.level, "emergency", flag.id);
    assert.ok(result.reasons.length > 0, flag.id);
  }
});

test("every emergency-flagged answer is an emergency when its question applies", () => {
  let checked = 0;
  for (const q of QUESTIONS) {
    for (const option of q.options) {
      if (option.flag !== "emergency") continue;
      const result = triage(
        base({
          ageRange: q.ages ? (q.ages[0] as Assessment["ageRange"]) : "18-39",
          symptoms: q.symptoms ? [q.symptoms[0]] : ["runny_nose"],
          answers: { [q.id]: [option.id] },
        })
      );
      assert.equal(result.level, "emergency", `${q.id}/${option.id}`);
      checked++;
    }
  }
  assert.ok(checked >= 15, `only ${checked} emergency options found`);
});

test("every urgent-flagged answer raises at least urgent", () => {
  for (const q of QUESTIONS) {
    for (const option of q.options) {
      if (option.flag !== "urgent") continue;
      const result = triage(
        base({
          symptoms: q.symptoms ? [q.symptoms[0]] : ["runny_nose"],
          answers: { [q.id]: [option.id] },
        })
      );
      assert.notEqual(result.level, "none", `${q.id}/${option.id}`);
    }
  }
});

test("an emergency answer wins over reassuring answers", () => {
  const result = triage(
    base({
      symptoms: ["chest"],
      answers: { q_chest: ["on_cough", "crushing"], q_severity: ["mild"], q_trend: ["better"] },
    })
  );
  assert.equal(result.level, "emergency");
});

test("answers to questions that do not apply are ignored", () => {
  const result = triage(base({ symptoms: ["runny_nose"], answers: { q_chest: ["crushing"] } }));
  assert.equal(result.level, "none");
});

test("self-harm is an emergency and marked as a crisis", () => {
  const ticked = triage(base({ redFlags: ["rf_selfharm"] }));
  assert.equal(ticked.level, "emergency");
  assert.equal(ticked.crisis, true);

  const answered = triage(base({ symptoms: ["anxiety"], answers: { q_mood: ["selfharm"] } }));
  assert.equal(answered.level, "emergency");
  assert.equal(answered.crisis, true);

  const typed = triage(base({ description: "I feel like I want to die" }));
  assert.equal(typed.level, "emergency");
  assert.equal(typed.crisis, true);
});

test("free text: emergency phrases are caught", () => {
  const phrases = [
    "I can't breathe properly",
    "my dad cannot breathe and his lips are blue",
    "crushing chest pain since this morning",
    "severe pain in my chest",
    "I think my mum is having a stroke",
    "his face is drooping on one side",
    "she passed out and is unresponsive",
    "my son had a seizure",
    "the cut is bleeding heavily",
    "I have been vomiting blood",
    "my throat is closing after eating peanuts",
    "I think he took an overdose",
    "this is the worst headache of my life",
    "I’m struggling to breathe",
  ];
  for (const phrase of phrases) {
    assert.equal(triage(base({ description: phrase })).level, "emergency", phrase);
  }
});

test("free text: emergency phrases in the optional fields are caught too", () => {
  assert.equal(triage(base({ medications: "took an overdose of sleeping pills" })).level, "emergency");
  assert.equal(triage(base({ conditionsOther: "had a seizure last night" })).level, "emergency");
});

test("free text: negated phrases and ordinary descriptions are not emergencies", () => {
  const phrases = [
    "no chest pain, just a cough",
    "I have not had a seizure",
    "runny nose and sneezing for two days",
    "mild headache after a long day",
    "my back hurts when I bend",
    "I did not pass out",
  ];
  for (const phrase of phrases) {
    assert.equal(scanText(phrase).reasons.length, 0, phrase);
  }
});

test("free text: self-harm is never skipped because of a nearby negation", () => {
  assert.equal(scanText("I am not okay, I want to die").crisis, true);
  assert.equal(scanText("no reason to live, thinking about suicide").crisis, true);
});

test("children: a baby under 3 months with fever is an emergency", () => {
  const result = triage(
    base({ ageRange: "under1", symptoms: ["fever"], answers: { q_infant_age: ["yes"] } })
  );
  assert.equal(result.level, "emergency");
});

test("children: the baby-age question is only asked for babies with fever", () => {
  assert.ok(questionsFor(["fever"], "under1").some((q) => q.id === "q_infant_age"));
  assert.ok(!questionsFor(["fever"], "18-39").some((q) => q.id === "q_infant_age"));
  assert.ok(!questionsFor(["cough"], "under1").some((q) => q.id === "q_infant_age"));
});

test("children: a baby with fever is at least urgent even with mild answers", () => {
  const result = triage(
    base({
      ageRange: "under1",
      symptoms: ["fever"],
      answers: { q_infant_age: ["no"], q_severity: ["mild"] },
    })
  );
  assert.equal(result.level, "urgent");
});

test("pregnancy with abdominal pain or headache is at least urgent", () => {
  for (const symptom of ["abdominal", "headache", "fever"]) {
    const result = triage(base({ sex: "female", pregnancy: "yes", symptoms: [symptom] }));
    assert.equal(result.level, "urgent", symptom);
  }
});

test("older adults with chest, breathing or dizziness symptoms are at least urgent", () => {
  for (const symptom of ["chest", "breathing", "dizziness"]) {
    assert.equal(triage(base({ ageRange: "65plus", symptoms: [symptom] })).level, "urgent", symptom);
  }
});

test("high-risk conditions raise urgency", () => {
  assert.equal(triage(base({ conditions: ["immune"], symptoms: ["fever"] })).level, "urgent");
  assert.equal(triage(base({ conditions: ["heart"], symptoms: ["chest"] })).level, "urgent");
  assert.equal(triage(base({ conditions: ["diabetes"], symptoms: ["vomiting"] })).level, "urgent");
});

test("conflicting answers: mild severity does not cancel a risk-group rule", () => {
  const result = triage(
    base({
      ageRange: "65plus",
      symptoms: ["chest"],
      answers: { q_chest: ["none"], q_severity: ["mild"], q_trend: ["better"] },
    })
  );
  assert.equal(result.level, "urgent");
});

test("missing information: no answers at all still works and raises nothing by itself", () => {
  const result = triage(base({ symptoms: ["headache"], answers: {} }));
  assert.equal(result.level, "none");
});

test("reasons are not repeated", () => {
  const result = triage(
    base({ redFlags: ["rf_selfharm"], symptoms: ["anxiety"], answers: { q_mood: ["selfharm"] } })
  );
  assert.equal(new Set(result.reasons).size, result.reasons.length);
});

test("catalog: ids are unique and every multi-choice warning question offers 'None of these'", () => {
  const questionIds = QUESTIONS.map((q) => q.id);
  assert.equal(new Set(questionIds).size, questionIds.length);
  for (const q of QUESTIONS) {
    const optionIds = q.options.map((o) => o.id);
    assert.equal(new Set(optionIds).size, optionIds.length, q.id);
    if (q.type === "multi") assert.ok(optionIds.includes("none"), q.id);
  }
});
