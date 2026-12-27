// The Turning of the Year (Cassidy, Dec 27): a New Year ritual in three
// movements. Looking back at the year that's ending, naming it as a chapter
// of your story, and stepping toward the year ahead with a word,
// intentions and a letter to open next New Year.
//
// The look back is a mirror of what the Seeker already kept (YOUrnal,
// Moments, habits, pursuits, places, harvests, mood); nothing is invented.
// YOU's reading of the year is optional AI, through infer-season. Written
// answers are saved in `reflections` under questionnaire "new_year", one
// row per kind, with a "ny_year" row holding which year it turned, so a
// Seeker can stop anywhere and pick up where they left off.

export const NEW_YEAR_QUESTIONNAIRE = "new_year";

// The year a ritual turns: from 1 December it's this year; through
// January and February it's last year. The rest of the year, none.
export function turningYear(date = new Date()) {
  const m = date.getMonth();
  if (m === 11) return date.getFullYear();
  if (m <= 1) return date.getFullYear() - 1;
  return null;
}

// Home shows its invitation from 15 December to 31 January, until it's walked.
export function nudgeWindow(date = new Date()) {
  const m = date.getMonth();
  return (m === 11 && date.getDate() >= 15) || m === 0;
}

// The first and day-after-last days of a year, as date keys.
export const yearRange = year => ({ from: `${year}-01-01`, to: `${year + 1}-01-01` });

// One screen each, in three movements. `prompts` are invitations: the Seeker
// answers whichever speaks to them, in one space. `mirror` screens show
// what was kept instead of asking.
export const MOVEMENTS = [
  { key: "back", title: "Looking back", line: "What this year held" },
  { key: "chapter", title: "This chapter", line: "Who you became" },
  { key: "ahead", title: "The year ahead", line: "Where you're walking" }
];

export const NEW_YEAR_STEPS = [
  { key: "lived", movement: "back", title: "What you lived", mirror: "lived" },
  { key: "words", movement: "back", title: "In your own words", mirror: "words" },
  {
    kind: "ny_proud", movement: "back", title: "What you carried",
    hint: "Big or quiet. The things only you know it took.",
    prompts: ["What are you proudest of from this year?", "What moment would you want to remember?"]
  },
  {
    kind: "ny_lesson", movement: "back", title: "What was hard",
    hint: "Gentler and slower. Take only what feels right today.",
    prompts: ["What was hardest this year?", "What did it teach you, or ask of you?"],
    tender: true
  },
  {
    kind: "ny_grateful", movement: "back", title: "Gratitude",
    hint: "People, places, small things, your own body.",
    prompts: ["Who or what are you grateful for from this year?"]
  },
  {
    kind: "ny_release", movement: "back", title: "Leave it in the year",
    hint: "Naming it is enough. You can release it when you've written it.",
    prompts: ["What are you ready to leave behind in this year?", "A habit, a story about yourself, a weight you no longer need."]
  },
  {
    kind: "ny_chapter", movement: "chapter", title: "Name the chapter",
    hint: "A few words, the way a chapter in a book is named.",
    prompts: ["If this year were a chapter of your story, what would it be called?"],
    short: true
  },
  {
    kind: "ny_became", movement: "chapter", title: "Who you became",
    hint: "Not who you should be. Who you are now.",
    prompts: ["How are you different from who you were at the start of the year?", "What do you know now that you didn't then?"]
  },
  {
    kind: "ny_light", movement: "chapter", title: "Your light",
    hint: "The parts of you that shone, even briefly.",
    prompts: ["Where did your light show this year?", "When did you feel most alive, generous or true to yourself?"]
  },
  {
    kind: "ny_shadow", movement: "chapter", title: "Your shadow",
    hint: "Not to judge it. To understand it, so it no longer steers in secret.",
    prompts: ["What shadow showed itself this year: a fear, a pattern, a reaction?", "What might it have been protecting, and what does it need from you?"],
    tender: true
  },
  { key: "reading", movement: "chapter", title: "YOU's reading of the year", mirror: "reading" },
  { key: "compass", movement: "ahead", title: "Your compass", mirror: "compass" },
  {
    kind: "ny_dream_year", movement: "ahead", title: "Your perfect year",
    hint: "Let yourself imagine it fully, without bargaining it down.",
    prompts: [
      "It's next December, and this was the year you'd dreamed of. What happened?",
      "How did it feel to live it, and who were you being?"
    ]
  },
  {
    kind: "ny_values", movement: "ahead", title: "Values, lived",
    hint: "Your values are the bridge between who you are and the life you're dreaming of.",
    values: true
  },
  {
    kind: "ny_joy", movement: "ahead", title: "Where happiness rises",
    hint: "Happiness tends to follow the small choices, not only the big ones.",
    prompts: [
      "What brings you real happiness, the kind that stays?",
      "Which everyday choices would let more of it rise, and which would you stop making?"
    ]
  },
  {
    kind: "ny_word", movement: "ahead", title: "A word for the year",
    hint: "One word to come back to when the year gets loud.",
    prompts: ["What word would you like to walk the new year with?"],
    short: true
  },
  {
    kind: "ny_intentions", movement: "ahead", title: "Intentions",
    hint: "Directions rather than demands, drawn from the year you imagined and the values you'll live. Up to three, and one is plenty.",
    intentions: true
  },
  {
    kind: "ny_support", movement: "ahead", title: "Holding them",
    hint: "Guidance for the days you drift.",
    prompts: ["What will help you keep these intentions?", "When you drift, what will gently bring you back?"]
  },
  {
    kind: "ny_letter", movement: "ahead", title: "A letter to next New Year",
    hint: "Sealed until next December. YOU will hand it back to you when the year turns again.",
    prompts: ["Write to the you who will read this a year from now."],
    letter: true
  }
];

export const INTENTION_FIELDS = [
  { kind: "ny_intention_1", lead: "This year I'd like to" },
  { kind: "ny_intention_2", lead: "And to" },
  { kind: "ny_intention_3", lead: "And to" }
];

// "Values, lived": one answer per value, up to five (kinds ny_value_1..5,
// each row also carrying its value's name). With no values chosen yet,
// one open answer.
export const VALUE_SLOTS = 5;
export const valueKind = i => `ny_value_${i + 1}`;
export const VALUE_KINDS = Array.from({ length: VALUE_SLOTS }, (_, i) => valueKind(i));

// Every kind a screen saves (a few save more than one).
export const stepKinds = step =>
  step?.intentions ? INTENTION_FIELDS.map(f => f.kind) : step?.values ? VALUE_KINDS : step?.kind ? [step.kind] : [];

export const ARRIVAL_LINES = [
  "Take one slow breath before anything is asked.",
  "This is a slow one. There are no right answers here, only honest ones. Every question can be skipped, and you can stop anywhere and come back."
];

export const GROUNDING_LINE = "Take a slow breath. What was hard is part of the story, not the whole of it.";

// Every walk of a given year, newest first: { sessionId, answers, updated }.
function walksOf(reflections, year) {
  const mine = (reflections || []).filter(r => r.questionnaire === NEW_YEAR_QUESTIONNAIRE);
  const ids = [...new Set(mine.filter(r => r.kind === "ny_year" && Number(r.body) === year).map(r => r.session_id))];
  return ids
    .map(id => {
      const rows = mine.filter(r => r.session_id === id);
      return {
        sessionId: id,
        answers: Object.fromEntries(rows.map(r => [r.kind, r.body])),
        updated: rows.reduce((t, r) => (r.updated_at > t ? r.updated_at : t), "")
      };
    })
    .sort((a, b) => b.updated.localeCompare(a.updated));
}

// The Seeker's walk for a year (the newest), or null.
export function walkForYear(reflections, year) {
  return walksOf(reflections, year)[0] || null;
}

// A walk is finished once it reached the end ("ny_done").
export const isFinished = walk => Boolean(walk?.answers?.ny_done);

// The intentions written in a walk, in order.
export const intentionsOf = walk =>
  INTENTION_FIELDS.map(f => (walk?.answers?.[f.kind] || "").trim()).filter(Boolean);

// The letter written at the last turning, to hand back at this one.
export function letterFromLastYear(reflections, year) {
  const last = walkForYear(reflections, year - 1);
  const text = (last?.answers?.ny_letter || "").trim();
  return text ? { text, year: year - 1 } : null;
}

// Each year a Seeker has turned, newest first, for YOUrney.
export function turnedYears(reflections) {
  const years = (reflections || [])
    .filter(r => r.questionnaire === NEW_YEAR_QUESTIONNAIRE && r.kind === "ny_year")
    .map(r => Number(r.body))
    .filter(Boolean);
  return [...new Set(years)].sort((a, b) => b - a);
}
