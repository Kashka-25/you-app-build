// The North Star & South Star journey (04-YOU-NORTH-STAR-experience-brief.md,
// Dec 23). Six movements, one sitting, every prompt skippable. Answers are
// saved in `reflections` under questionnaire "north_star", one row per kind,
// so a Seeker can stop anywhere and pick up where they left off. Nothing
// here is sent to an AI.

export const NORTH_STAR_QUESTIONNAIRE = "north_star";

export const ARRIVE = {
  title: "Arrive",
  lines: [
    "Take one slow breath with your Seed Being before anything is asked.",
    "This is a slow one. There are no right answers here, only honest ones."
  ]
};

// One screen each. `prompts` are invitations: the Seeker answers whichever
// one speaks to them, in one space.
export const NORTH_STAR_STEPS = [
  {
    kind: "ns_north",
    title: "Glimpse the North",
    hint: "Quick and intuitive, before the thinking mind tidies it up.",
    prompts: [
      "When did you last lose track of time in a way that felt good?",
      "Where in your life does your body feel most awake?",
      "If no one were watching or measuring, what would you keep doing anyway?",
      "What do people come to you for?"
    ]
  },
  {
    kind: "ns_south",
    title: "Meet the South",
    hint: "Gentler and slower. Take only what feels right today.",
    prompts: [
      "Where do you feel like you're playing a role that isn't yours?",
      "What do you keep saying yes to while your body says no?",
      "When do you feel furthest from yourself?",
      "What drains the colour out of a day?"
    ],
    south: true
  },
  {
    kind: "ns_turn",
    title: "Turn the compass",
    hint: "Here is what you named as off track.",
    prompts: [
      "For this one, what is its opposite? Not in general. For you.",
      "Which of your North moments sits closest to that opposite?"
    ],
    showsSouth: true
  },
  {
    kind: "ns_north_star",
    title: "Name the Stars",
    hint: "One sentence each, as a direction rather than a destination.",
    stars: true
  },
  {
    kind: "ns_bearing",
    title: "Take a bearing",
    hint: "One small step toward the North this week.",
    prompts: ["What is one small thing that would bring this week a little closer to North?"],
    bearing: true
  }
];

export const STAR_FIELDS = [
  { kind: "ns_north_star", lead: "I feel most on course when I am", placeholder: "…" },
  { kind: "ns_south_star", lead: "I drift off course when I", placeholder: "…" }
];

// Shown after a South answer, one at a time.
export const GROUNDING_LINES = [
  "Take a slow breath. This isn't who you are. It's information.",
  "You don't have to fix any of this today. Noticing is enough."
];

export const ARRIVAL_LINE =
  "Your North Star is where your life feels most like yours. Your South Star is where it doesn't. You don't have to fix anything today. Just notice.";

// The newest walk that named a North Star, as { sessionId, north, south, bearing, date }.
export function latestStars(reflections) {
  const mine = (reflections || []).filter(r => r.questionnaire === NORTH_STAR_QUESTIONNAIRE);
  const named = mine.filter(r => r.kind === "ns_north_star").sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  if (!named.length) return null;
  const sessionId = named[0].session_id;
  const pick = kind => mine.find(r => r.session_id === sessionId && r.kind === kind)?.body || "";
  return { sessionId, north: named[0].body, south: pick("ns_south_star"), bearing: pick("ns_bearing"), date: named[0].updated_at };
}

// A walk started but not yet named, to pick up again.
export function unfinishedWalk(reflections) {
  const mine = (reflections || []).filter(r => r.questionnaire === NORTH_STAR_QUESTIONNAIRE);
  const sessions = [...new Set(mine.map(r => r.session_id))];
  return sessions.reverse().find(id => !mine.some(r => r.session_id === id && r.kind === "ns_north_star")) || null;
}
