# YOU — North Star & South Star Experience Brief

> Companion to `03-YOU-LIVING-BIOGRAPHY-pivot-brief.md`. Designed 23 Dec 2026 with Cassidy. Built (first part, 23 Dec): the journey, the Stars card on YOU → Values, "Release it", grounding lines and Soul XP. Not built yet: compass check-ins, Pillar readings, the Tree, the Mirror and YOUnderstanding drift reflections. Working copy (Claude Doc): https://claude.ai/artifact/JsK7by5UpmkXafhweMtHzU

---

## The heart of it

The North Star is where a Seeker's life compass points with the most sense of purpose and direction. The South Star is where they feel most off track. Exploring both brings the North into focus: knowing what pulls you away shows you more clearly what calls you home.

- **North Star:** a direction, not a destination. It is felt before it is named, in the moments, people and work where life feels most alive and most yours.
- **South Star:** not a failure or a fault, but information. The places that drain the colour from a day, the roles that were never yours. Light as the guide, shadow as the teacher.
- **Why both:** the contrast does the clarifying. A Seeker who can name what drifts them off course can name the course.
- **What it is not:** not a goal to hit, a score or a streak. A North Star can move as a life changes, and every version stays part of the Living Biography.

A line a Seeker might read on arrival:

> Your North Star is where your life feels most like yours. Your South Star is where it doesn't. You don't have to fix anything today. Just notice.

---

## The journey

Offered in the Seeker's **first week, after their values are chosen** (decided). The first exploration runs in six movements, in this order, and takes about one sitting. A Seeker can pause anywhere and pick up where they left off. Each movement offers three or four prompts; they answer one or more, in writing or by voice.

1. **Arrive.** One slow breath with the Seed Being before anything is asked.
    - "This is a slow one. There are no right answers here, only honest ones."
2. **Glimpse the North.** Quick and intuitive, before the thinking mind tidies it up.
    - "When did you last lose track of time in a way that felt good?"
    - "Where in your life does your body feel most awake?"
    - "If no one were watching or measuring, what would you keep doing anyway?"
    - "What do people come to you for?"
3. **Meet the South.** Gentler and slower, with a grounding line after each answer.
    - "Where do you feel like you're playing a role that isn't yours?"
    - "What do you keep saying yes to while your body says no?"
    - "When do you feel furthest from yourself?"
    - "What drains the colour out of a day?"
4. **Turn the compass.** The Seeker's South answers are shown back to them, one at a time.
    - "For this one, what is its opposite? Not in general. For you."
    - "Which of your North moments sits closest to that opposite?"
5. **Name the Stars.** One sentence each, as a direction rather than a destination.
    - "I feel most on course when I am ..."
    - "I drift off course when I ..."
6. **Take a bearing.** One small step toward the North this week. The Seeker can keep it as a note or carry it into PursYOUts as an intention, habit or goal.
    - "What is one small thing that would bring this week a little closer to North?"

```
Arrive → Glimpse the North → Meet the South → Turn the compass
                                                     ↓
   ┌── Compass check-ins ← Take a bearing ← Name the Stars
   └── new Chapter: walk it again → Arrive
```

---

## Holding the South Star safely

The South Star asks a Seeker to look at what hurts, so it is held with the same care as YOU's other shadow work: consent first, the pace theirs, nothing pathologised.

- **Invited, never pushed:** offered in the first week, never in a Seeker's first minutes in the app. Every prompt can be skipped.
- **Grounding after each South answer:** one short line, such as "Take a slow breath. This isn't who you are. It's information." or "You don't have to fix any of this today. Noticing is enough."
- **Release it:** a Seeker can let go of any answer without saving it.
- **Private by default:** South answers never reach CommYOUnity, and AI only reads them after the AI consent moment.
- **Plain language:** "off track" and "drifting", never "broken", "wrong" or "failing".
- **Not crisis care:** support resources stay one tap away, using YOU's existing safety and support copy.

---

## Living with the compass

After the first journey, the compass stays with the Seeker as a light check-in, so they can notice drift without being graded on it.

- **Compass check-in:** one tap on a three-point dial: closer to North, somewhere between, drifting South. A note and a Pillar are optional.
- **Their rhythm:** the Seeker chooses how often, or only when they feel like it. No streaks, no missed-day reminders (calm-design rules in `web-next/BUILD-BACKLOG.md`).
- **Drift is information:** a run of South readings brings a gentle invitation to revisit the journey, never a warning.
- **Re-charting:** when a new Life Chapter or Season begins, the Seeker can walk the journey again. Earlier Stars are kept, so a life's changing direction becomes part of its story.
- **The Mirror:** "A year ago your North Star was ..." sits alongside the other one-year reflections.

---

## How it weaves into YOU

The compass adds no new world. It gives the parts YOU already has a direction to grow toward.

| Part of YOU | How the compass shows up |
|---|---|
| Living Biography | Record holds the journey answers and check-ins. Reflect, through YOUnderstanding, notices patterns such as "Play has sat closer to North for three months." |
| 8 Pillars | A compass reading for each of Body, Heart, Mind, Spirit, Connection, Purpose, Play and Home & Earth: where each feels most North and most South. A Seeker who picks another pillar model gets the same reading on that model's areas. |
| Values and the ValYOU's Codex | The North often lives where a value is expressed in its Light. The South often marks a value in its Shadow or Void, which points the Seeker to that value's challenges. |
| Tree of YOU | The North Star sits in the sky above the canopy, and the branches lean toward it. Check-ins nearer North bring more light to the Tree. The South Star sits low on the horizon, and the roots on that side reach toward it: shadow as the teacher that feeds growth. It never makes the Tree wilt or lose leaves. |
| Seed Being | Holds the compass and walks the journey with the Seeker. The prompts are spoken in its voice. |
| PursYOUts | The bearing from step 6 can become an intention, habit or goal, so a step toward North is something the Seeker lives. |
| Empatherapy (later) | A Seeker can choose to share their Stars with a practitioner they book, so a session starts from what matters to them. |

---

## For the build

The whole experience stays free, because it is part of the floor; only AI depth that costs money per use is premium, as the Monetisation strategy sets out.

| Piece | What it holds | Free or premium |
|---|---|---|
| Stars | North and South statements, the date named, the Chapter it belongs to, whether it is current. Earlier versions kept. Built as rows in `reflections` (questionnaire `north_star`, kinds `ns_north_star` / `ns_south_star`). | Free |
| Journey answers | Prompt, answer (text or voice), North or South, saved or released. Private, behind RLS. | Free |
| Compass check-ins | Date, North / between / South, optional Pillar and note. | Free |
| Prompt library | One Markdown file per movement, like the ValYOU's Codex, so prompts can be edited without code. | Free |
| Drift reflections | YOUnderstanding reads Stars and check-ins and names patterns. Needs the AI consent moment. | Premium |

**XP (decided):** a small amount of Soul XP for completing the first journey, and none for check-ins or South answers, so honesty is never something to game.

---

## Decisions (23 Dec 2026)

- The journey first appears in the Seeker's first week, after their values are chosen.
- One North Star for the whole life (marked in the working doc).
- The South Star appears on the Tree of YOU: low on the horizon, roots reaching toward it.
- Completing the first journey earns a small amount of Soul XP.
- **Alchemist** keeps all three meanings (practitioners, Seed Being stage 5, an ongoing practice), joined by one motif: *Alchemists are the transmuters of life into soul.*
- **Pillars:** the 8 Pillars of life are YOU's chosen pillar path. New idea: a Seeker can also choose a pillar model drawn from common frameworks (for example the Wheel of Life or the Eight Dimensions of Wellness). Which frameworks to offer is still open.
- Habit tracking and astrology stay in YOU as part of the Living Biography. Habits, goals, streaks and XP stay free (Monetisation strategy).

## Still open

- Which pillar frameworks to offer beside the 8 Pillars.
- Astrology pricing. Suggested: chart and moon phases free (no per-use cost), AI-written daily readings premium. Earlier notes planned all of astrology as a paid opt-in.
- "Gamified": older briefs still call YOU gamified; this experience deliberately has no score.
