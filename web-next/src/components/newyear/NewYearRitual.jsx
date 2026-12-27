import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, LifeBuoy, Mail, Sparkles, Wind, X } from "lucide-react";
import { useAppData } from "../../lib/AppDataContext";
import { seasonStats } from "../../lib/seasonStats";
import { placesInYear, yearSummary } from "../../lib/years";
import { easeOut } from "../ui/motion";
import MoodFace from "../home/MoodFace";
import DrawsFrom from "../ui/DrawsFrom";
import AddItemModal from "../pursue/AddItemModal";
import { NorthStar } from "../values/Crossroads";
import { SUPPORT_LINK } from "../../constants/questionnaires";
import { latestStars } from "../../constants/northStar";
import {
  NEW_YEAR_QUESTIONNAIRE, NEW_YEAR_STEPS, MOVEMENTS, INTENTION_FIELDS, ARRIVAL_LINES, GROUNDING_LINE,
  VALUE_SLOTS, valueKind, turningYear, yearRange, stepKinds, walkForYear, isFinished, intentionsOf, letterFromLastYear
} from "../../constants/newYear";

const OPEN_VALUE_PROMPT = "What matters most to you, and how would it show up in your days?";

// A night sky turning toward dawn: the year's last evening.
const SKY = "linear-gradient(165deg, #2E2447 0%, #1C2440 45%, #10172A 80%, #3A2A24 120%)";
const GOLD = "#D4AE55";

// The Turning of the Year (constants/newYear.js): Arrive, then three
// movements, one screen at a time, every question skippable. Answers save
// as the Seeker moves on or closes. Opened at /new-year (?year=2026).
export default function NewYearRitual() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reduce = useReducedMotion();
  const data = useAppData();
  const { reflections, reflectionsLoaded, saveReflectionAnswer, releaseReflectionAnswer, awardNewYearXp, readSeason, seasons = [], activeValues = [], chapters = [], highlights = [] } = data;

  const year = Number(params.get("year")) || turningYear() || new Date().getFullYear() - 1;
  const { from, to } = yearRange(year);

  const [sessionId, setSessionId] = useState(null);
  const [step, setStep] = useState(-1); // -1 = Arrive; NEW_YEAR_STEPS.length = the end
  const [answers, setAnswers] = useState({});
  const [grounding, setGrounding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [released, setReleased] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [planting, setPlanting] = useState(null); // the intention being carried into PursYOUts
  const [reading, setReading] = useState(false);
  const [readMessage, setReadMessage] = useState("");
  const yearSaved = useRef(false);
  const ready = useRef(false);

  // Pick up this year's walk once reflections are here: finished walks open
  // at the end, unfinished ones at the first open question.
  useEffect(() => {
    if (ready.current || !reflectionsLoaded) return;
    ready.current = true;
    const walk = walkForYear(reflections, year);
    if (walk) {
      setSessionId(walk.sessionId);
      setAnswers(walk.answers);
      yearSaved.current = true;
      if (isFinished(walk)) setStep(NEW_YEAR_STEPS.length);
      else {
        const open = NEW_YEAR_STEPS.findIndex(s => stepKinds(s).length && !stepKinds(s).some(k => walk.answers[k]));
        setStep(open === -1 ? 0 : open);
      }
    } else {
      setSessionId(crypto.randomUUID());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reflectionsLoaded]);

  const current = step >= 0 && step < NEW_YEAR_STEPS.length ? NEW_YEAR_STEPS[step] : null;
  const atEnd = step >= NEW_YEAR_STEPS.length;
  const kinds = stepKinds(current);
  const hasText = kinds.some(k => (answers[k] || "").trim());
  const movement = current ? MOVEMENTS.find(m => m.key === current.movement) : null;
  const inMovement = current ? NEW_YEAR_STEPS.filter(s => s.movement === current.movement) : [];
  const letter = useMemo(() => letterFromLastYear(reflections, year), [reflections, year]);

  // ── What the year held, from what's already kept ──
  const lived = useMemo(() => {
    const stats = seasonStats(data, from, to);
    const summary = yearSummary(year, data);
    const places = placesInYear(year, data);
    const yearChapters = chapters.filter(c => c.range_start < to && (c.range_end || "9999-12-31") >= from).map(c => c.title);
    const seasonNames = seasons
      .filter(s => s.based_on?.title !== `The year ${year}`)
      .filter(s => (s.based_on?.to || s.created_at || "").slice(0, 4) === String(year))
      .map(s => s.name)
      .filter(Boolean);
    const quiet = !stats.entries && !stats.moments && !stats.habitDays && !stats.xp && stats.moodAvg == null;
    return { stats, dreams: summary.dreams, countries: places.countries, placeCount: Math.max(places.placeCount, stats.places.length), chapters: yearChapters, seasonNames: [...new Set(seasonNames)].slice(0, 4), quiet };
  }, [data, from, to, year, chapters, seasons]);

  // In your own words: kept YOUrnal lines and harvest notes, at most six,
  // spread through the year (as in the Year story).
  const ownWords = useMemo(() => {
    const kept = highlights
      .map(h => ({ date: h.entry_date || (h.created_at || "").slice(0, 10), text: (h.text || "").trim() }))
      .filter(h => h.text && h.date >= from && h.date < to);
    const harvested = yearSummary(year, data).harvests
      .filter(h => (h.note || "").trim())
      .map(h => ({ date: h.week_start, text: h.note.trim() }));
    const all = [...kept, ...harvested].sort((a, b) => a.date.localeCompare(b.date));
    return all.length <= 6 ? all : Array.from({ length: 6 }, (_, i) => all[Math.round((i * (all.length - 1)) / 5)]);
  }, [highlights, data, year, from, to]);

  const stars = latestStars(reflections);
  const valueList = activeValues.slice(0, VALUE_SLOTS);
  const valuePrompt = name => `In my perfect year, ${name} looks like`;
  const yearReading = seasons.find(s => s.based_on?.title === `The year ${year}`) || null;

  async function saveKinds(list) {
    const toSave = list.filter(k => (answers[k] || "").trim());
    if (!toSave.length) return;
    if (!yearSaved.current) {
      await saveReflectionAnswer({ sessionId, questionnaire: NEW_YEAR_QUESTIONNAIRE, kind: "ny_year", body: String(year), prompt: null });
      yearSaved.current = true;
    }
    for (const kind of toSave) {
      const field = INTENTION_FIELDS.find(f => f.kind === kind);
      const vi = /^ny_value_\d$/.test(kind) ? Number(kind.slice(-1)) - 1 : -1;
      const value = vi >= 0 ? valueList[vi] : null;
      const prompt = field ? field.lead : value ? valuePrompt(value.name) : vi >= 0 ? OPEN_VALUE_PROMPT : current?.prompts?.[0] || null;
      await saveReflectionAnswer({ sessionId, questionnaire: NEW_YEAR_QUESTIONNAIRE, kind, body: answers[kind].trim(), prompt, valueName: value?.name || null });
    }
  }

  async function go(delta) {
    setSaving(true);
    setError("");
    setReleased(false);
    try {
      await saveKinds(kinds);
      // After the hardest question, a breath before moving on.
      if (delta > 0 && current?.tender && hasText) { setGrounding(true); setSaving(false); return; }
      const next = Math.max(-1, step + delta);
      if (next >= NEW_YEAR_STEPS.length) await finish();
      setStep(next);
    } catch (e) {
      console.error("[NewYearRitual] save failed:", e);
      setError("Couldn't save that. Check your connection and try again.");
    }
    setSaving(false);
  }

  async function finish() {
    if (answers.ny_done) return;
    const anything = Object.keys(answers).some(k => k !== "ny_year" && (answers[k] || "").trim());
    if (!anything) return;
    await saveReflectionAnswer({ sessionId, questionnaire: NEW_YEAR_QUESTIONNAIRE, kind: "ny_done", body: new Date().toISOString().slice(0, 10), prompt: null });
    setAnswers(a => ({ ...a, ny_done: "yes" }));
    awardNewYearXp?.(year).catch(() => {});
  }

  async function release() {
    setSaving(true);
    setError("");
    try {
      for (const kind of kinds) await releaseReflectionAnswer(sessionId, kind);
      setAnswers(a => { const n = { ...a }; kinds.forEach(k => delete n[k]); return n; });
      setReleased(true);
    } catch (e) {
      console.error("[NewYearRitual] release failed:", e);
      setError("Couldn't let that go just now. Try again in a moment.");
    }
    setSaving(false);
  }

  async function readYear() {
    setReading(true);
    setReadMessage("");
    try {
      const res = await readSeason({ from, to, kind: "equinox", turning: to, title: `The year ${year}` });
      if (res?.empty) setReadMessage(res.message);
    } catch (e) {
      if (e?.code !== "consent_declined") setReadMessage(e?.friendly || "Your year couldn't be read just now. Try again later.");
    }
    setReading(false);
  }

  async function close() {
    try { if (current) await saveKinds(kinds); } catch (e) { console.error("[NewYearRitual] save on close failed:", e); }
    if (window.history.length > 1) navigate(-1); else navigate("/");
  }

  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  });

  const field = "w-full bg-white/10 border border-white/20 rounded-sm px-3.5 py-3 text-body text-[#FFF8EE] placeholder:text-white/40 outline-none focus:border-[#D4AE55]";
  const intentions = intentionsOf({ answers });

  let body;
  if (!sessionId) {
    body = <p className="text-center font-serif italic text-body opacity-85">Gathering your year…</p>;
  } else if (step === -1) {
    body = (
      <div className="text-center">
        <Sparkles size={40} strokeWidth={1.25} className="mx-auto mb-4" style={{ color: GOLD }} />
        <div className="text-label uppercase tracking-[0.2em] opacity-80 mb-2">The turning of the year</div>
        <h1 className="font-serif text-[44px] leading-tight m-0">{year} → {year + 1}</h1>
        <p className="text-body opacity-85 mt-3 max-w-[32ch] mx-auto">
          Look back at what this year held, name it as a chapter of your story, and step into the next with intention.
        </p>
        {ARRIVAL_LINES.map(l => <p key={l} className="text-bodySm opacity-75 mt-3 max-w-[34ch] mx-auto">{l}</p>)}
        {letter && (
          <div className="mt-6 text-left rounded-card bg-black/25 p-4">
            {letterOpen ? (
              <>
                <div className="text-label uppercase tracking-[0.15em] mb-2" style={{ color: GOLD }}>From you, New Year {letter.year}</div>
                <p className="font-serif text-body whitespace-pre-wrap m-0">{letter.text}</p>
              </>
            ) : (
              <button type="button" onClick={() => setLetterOpen(true)} className="w-full flex items-center gap-3 text-left min-h-[44px]">
                <Mail size={22} strokeWidth={1.5} style={{ color: GOLD }} className="flex-none" />
                <span className="flex-1">
                  <span className="block font-serif text-h3">A letter from you, last New Year</span>
                  <span className="block text-caption opacity-80">Sealed until now. Open it when you're ready.</span>
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  } else if (grounding) {
    body = (
      <div>
        <p className="font-serif italic text-h2 leading-snug mb-5">{GROUNDING_LINE}</p>
        <SupportLine />
      </div>
    );
  } else if (current?.mirror === "lived") {
    const { stats } = lived;
    body = (
      <div>
        <Heading current={current} movement={movement} inMovement={inMovement} />
        {lived.quiet ? (
          <p className="text-body opacity-90">This year is still mostly unwritten in YOU, and that's alright. What you write next will be here at the next turning. Your own words matter most, and they come next.</p>
        ) : (
          <>
            <Big n={stats.entries} label={stats.entries === 1 ? "YOUrnal entry" : "YOUrnal entries"} sub={stats.words ? `${stats.words.toLocaleString()} words` : null} />
            <Big n={stats.moments} label={stats.moments === 1 ? "moment kept" : "moments kept"} sub={stats.momentTitles.join(" · ") || null} />
            {stats.habitDays > 0 && <Big n={stats.habitDays} label="days you tended a habit" sub={stats.bestTotal ? `including ${stats.bestTotal.text}` : null} />}
            {stats.completed.length > 0 && <Big n={stats.completed.length} label={stats.completed.length === 1 ? "pursuit completed" : "pursuits completed"} sub={stats.completed.slice(0, 3).join(" · ")} />}
            {lived.dreams.length > 0 && <Big n={lived.dreams.length} label={lived.dreams.length === 1 ? "dream lived" : "dreams lived"} sub={lived.dreams.slice(0, 3).join(" · ")} />}
            {lived.placeCount > 0 && <Big n={lived.placeCount} label={lived.placeCount === 1 ? "place you went" : "places you went"} sub={lived.countries.join(" · ") || null} />}
            {stats.moodAvg != null && (
              <div className="flex items-center gap-3 mb-4">
                <MoodFace score={stats.moodAvg} size={52} />
                <div className="text-bodySm opacity-90">Mostly <span className="font-medium">{stats.moodWord?.toLowerCase()}</span>, across {stats.moodCount} check-ins</div>
              </div>
            )}
            {stats.topPillar && <p className="text-bodySm opacity-85 m-0 mb-2">You grew most in {stats.topPillar.name}.</p>}
            {lived.chapters.length > 0 && <p className="text-bodySm opacity-85 m-0 mb-2">Chapters you lived: {lived.chapters.join(" · ")}</p>}
            {lived.seasonNames.length > 0 && <p className="text-bodySm opacity-85 m-0">Seasons YOU read: {lived.seasonNames.join(" · ")}</p>}
          </>
        )}
      </div>
    );
  } else if (current?.mirror === "words") {
    body = (
      <div>
        <Heading current={current} movement={movement} inMovement={inMovement} />
        {ownWords.length ? (
          <div className="space-y-3">
            {ownWords.map((w, i) => (
              <div key={i} className="border-l-2 pl-3" style={{ borderColor: `${GOLD}99` }}>
                <p className="font-serif text-body m-0">“{w.text}”</p>
                <div className="text-caption opacity-70 mt-0.5">{new Date(w.date + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "long" })}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-body opacity-90">No highlighted lines or harvest notes from this year yet. The questions that follow are where your own words go.</p>
        )}
      </div>
    );
  } else if (current?.mirror === "reading") {
    const r = yearReading;
    const review = r?.based_on?.review || {};
    body = (
      <div>
        <Heading current={current} movement={movement} inMovement={inMovement} />
        {r ? (
          <div>
            <div className="font-serif text-[30px] leading-tight">{r.name}</div>
            {r.blurb && <p className="text-body opacity-90 mt-2">{r.blurb}</p>}
            <Part label="What grew" text={review.grew} />
            <Part label="Light" text={review.light} />
            <Part label="Shadow" text={review.shadow} />
            <Part label="Keep in balance" text={review.balance} />
            <Part label="Carry forward" text={review.carry} />
            <div className="text-caption opacity-75 mt-4">A mirror, not a verdict. Saved to your seasons in YOUrney.</div>
          </div>
        ) : (
          <div>
            <p className="text-body opacity-90">If you'd like, YOU can read the whole year from your harvests, YOUrnal and Moments: what brought light, what asked for care, and what to carry forward. This one is optional.</p>
            <button
              type="button"
              onClick={readYear}
              disabled={reading}
              className="mt-5 inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-white/90 text-[#1C2440] font-medium disabled:opacity-60"
            >
              <Sparkles size={17} strokeWidth={1.75} /> {reading ? "Listening to your year…" : "Read my year"}
            </button>
            {readMessage && <p className="text-bodySm opacity-90 mt-3">{readMessage}</p>}
            <div className="mt-4 opacity-80 [&_*]:!text-inherit">
              <DrawsFrom uses={["harvests", "journal", "moments", "values", "mood"]} />
            </div>
          </div>
        )}
      </div>
    );
  } else if (current?.mirror === "compass") {
    body = (
      <div>
        <Heading current={current} movement={movement} inMovement={inMovement} />
        {stars ? (
          <div className="rounded-card bg-black/25 p-4 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <NorthStar size={16} filled strokeWidth={1.5} />
              <span className="text-label uppercase tracking-[0.1em]" style={{ color: GOLD }}>Your North Star</span>
            </div>
            <p className="font-serif text-h3 m-0">I feel most on course when I am {stars.north}</p>
            {stars.south && <p className="font-serif italic text-bodySm opacity-80 mt-2 mb-0">I drift off course when I {stars.south}</p>}
          </div>
        ) : (
          <p className="text-bodySm opacity-85">You haven't named a North Star yet. You can walk to it from YOU → Values whenever it feels right.</p>
        )}
        {activeValues.length > 0 && (
          <div>
            <div className="text-label uppercase tracking-[0.15em] opacity-75 mb-1.5">The values you live by</div>
            <div className="flex flex-wrap gap-1.5">
              {activeValues.map(v => <span key={v.id || v.name} className="text-caption bg-white/10 px-2.5 py-1 rounded-full">{v.name}</span>)}
            </div>
          </div>
        )}
        {(answers.ny_chapter || answers.ny_release) && (
          <div className="mt-4 text-bodySm opacity-85">
            {answers.ny_chapter && <p className="m-0 mb-1">You named {year} “{answers.ny_chapter}”.</p>}
            {answers.ny_release && <p className="m-0">You're leaving behind: {answers.ny_release}</p>}
          </div>
        )}
        <p className="text-bodySm opacity-85 mt-4 mb-0">Let the year ahead lean toward these. Next, imagine the year you'd love to live.</p>
      </div>
    );
  } else if (current) {
    body = (
      <div>
        <Heading current={current} movement={movement} inMovement={inMovement} />
        {current.hint && <div className="text-bodySm opacity-75 mb-3">{current.hint}</div>}
        {current.values ? (
          valueList.length ? (
            valueList.map((v, i) => (
              <label key={v.id || v.name} className="block mb-3">
                <span className="block font-serif text-h3 mb-1.5">{valuePrompt(v.name)} …</span>
                <textarea
                  autoFocus={i === 0}
                  rows={2}
                  value={answers[valueKind(i)] || ""}
                  onChange={e => setAnswers(a => ({ ...a, [valueKind(i)]: e.target.value }))}
                  className={field}
                />
              </label>
            ))
          ) : (
            <label className="block">
              <span className="block font-serif text-h3 mb-1.5">{OPEN_VALUE_PROMPT}</span>
              <textarea autoFocus rows={5} value={answers[valueKind(0)] || ""} onChange={e => setAnswers(a => ({ ...a, [valueKind(0)]: e.target.value }))} className={field} />
              <span className="block text-caption opacity-75 mt-2">You can choose your values in YOU → Values, and they'll be here next time.</span>
            </label>
          )
        ) : current.intentions ? (
          INTENTION_FIELDS.map((f, i) => (
            <label key={f.kind} className="block mb-3">
              <span className="block font-serif text-h3 mb-1.5">{f.lead} …</span>
              <input
                autoFocus={i === 0}
                value={answers[f.kind] || ""}
                onChange={e => setAnswers(a => ({ ...a, [f.kind]: e.target.value }))}
                className={field}
              />
            </label>
          ))
        ) : (
          <>
            <ul className="space-y-1.5 mb-3 p-0 list-none">
              {current.prompts.map(p => <li key={p} className="font-serif text-h3">{p}</li>)}
            </ul>
            {current.short ? (
              <input autoFocus value={answers[current.kind] || ""} onChange={e => setAnswers(a => ({ ...a, [current.kind]: e.target.value }))} className={field} />
            ) : (
              <textarea
                autoFocus
                rows={current.letter ? 8 : 5}
                value={answers[current.kind] || ""}
                onChange={e => setAnswers(a => ({ ...a, [current.kind]: e.target.value }))}
                className={field}
              />
            )}
          </>
        )}
        {current.tender && <div className="mt-3"><SupportLine /></div>}
        {released && <p className="font-serif italic text-body mt-3 mb-0">Released. It stays in {year}.</p>}
      </div>
    );
  } else if (atEnd) {
    const any = answers.ny_chapter || answers.ny_dream_year || answers.ny_word || intentions.length || answers.ny_letter;
    body = (
      <div>
        <div className="text-label uppercase tracking-[0.2em] opacity-80 mb-2">The year is turned</div>
        {any ? (
          <>
            {answers.ny_chapter && (
              <>
                <div className="text-label uppercase tracking-[0.1em] mt-2 mb-0.5" style={{ color: GOLD }}>{year}, as a chapter</div>
                <p className="font-serif text-[30px] leading-tight m-0">{answers.ny_chapter}</p>
              </>
            )}
            {answers.ny_dream_year && (
              <>
                <div className="text-label uppercase tracking-[0.1em] mt-4 mb-0.5" style={{ color: GOLD }}>The year you imagined</div>
                <p className="font-serif italic text-body m-0 line-clamp-4 whitespace-pre-wrap">{answers.ny_dream_year}</p>
              </>
            )}
            {answers.ny_word && (
              <>
                <div className="text-label uppercase tracking-[0.1em] mt-4 mb-0.5" style={{ color: GOLD }}>Your word for {year + 1}</div>
                <p className="font-serif text-h1 m-0">{answers.ny_word}</p>
              </>
            )}
            {intentions.length > 0 && (
              <div className="mt-4">
                <div className="text-label uppercase tracking-[0.1em] mb-1.5" style={{ color: GOLD }}>Your intentions</div>
                {intentions.map(t => (
                  <div key={t} className="rounded-sm bg-black/25 px-3.5 py-2.5 mb-2">
                    <div className="text-body">{t}</div>
                    <button type="button" onClick={() => setPlanting(t)} className="text-caption underline underline-offset-2 mt-1 min-h-[32px]" style={{ color: GOLD }}>
                      Carry it into PursYOUts
                    </button>
                  </div>
                ))}
              </div>
            )}
            {answers.ny_letter && (
              <p className="text-bodySm opacity-85 mt-3 flex items-center gap-2"><Mail size={15} strokeWidth={1.75} /> Your letter is sealed until December {year + 1}.</p>
            )}
            <p className="text-caption opacity-70 mt-4">Kept just for you, in YOUrney. You can come back and change any of it while the year is turning.</p>
          </>
        ) : (
          <p className="font-serif italic text-body">Thank you for walking this far. Whatever you didn't write can wait; you can come back while the year is turning.</p>
        )}
        <button type="button" onClick={() => { setStep(0); setReleased(false); }} className="mt-3 text-bodySm underline underline-offset-2 opacity-85 min-h-[44px]">
          Walk through it again
        </button>
      </div>
    );
  }

  const onArrive = step === -1 && Boolean(sessionId);
  const total = NEW_YEAR_STEPS.length;
  const nextLabel = onArrive ? "I'm here" : grounding ? "Go on when you're ready" : current?.mirror ? "Next" : saving ? "Saving…" : hasText ? (step === total - 1 ? "Finish" : "Next") : "Skip for now";

  return (
    <div className="fixed inset-0 z-50 text-[#FFF8EE] font-sans flex justify-center" style={{ background: SKY }}>
      <div className="w-full max-w-[520px] flex flex-col px-6" style={{ paddingTop: "max(env(safe-area-inset-top), 14px)", paddingBottom: "max(env(safe-area-inset-bottom), 20px)" }}>
        <div className="flex gap-1 mb-3" aria-hidden="true">
          {NEW_YEAR_STEPS.map((s, i) => (
            <span key={s.kind || s.key} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-white/90" : "bg-white/25"} ${i > 0 && s.movement !== NEW_YEAR_STEPS[i - 1].movement ? "ml-1.5" : ""}`} />
          ))}
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={close} className="flex items-center gap-1 min-h-[40px] px-3 rounded-full bg-black/20 text-bodySm">
            <X size={16} strokeWidth={1.75} /> Save &amp; close
          </button>
        </div>

        <div className="flex-1 flex items-center overflow-y-auto py-4">
          <motion.div
            key={`${step}-${grounding}`}
            className="w-full"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            {body}
          </motion.div>
        </div>

        {error && <div className="text-bodySm text-[#FFB4A8] mb-2">{error}</div>}
        {current && !current.mirror && !grounding && hasText && (
          <button type="button" disabled={saving} onClick={release} className="mb-3 flex items-center gap-1.5 text-caption opacity-80 min-h-[32px]">
            <Wind size={13} strokeWidth={1.75} /> {current.kind === "ny_release" ? "Release it into the year (let it go without keeping it)" : "Release it (let this go without keeping it)"}
          </button>
        )}
        {!atEnd ? (
          <div className="flex gap-2">
            {step >= 0 && !grounding && (
              <button type="button" onClick={() => go(-1)} disabled={saving} aria-label="Back" className="w-12 min-h-[50px] rounded-full bg-black/20 flex items-center justify-center">
                <ArrowLeft size={18} strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              disabled={saving || !sessionId}
              onClick={() => {
                if (onArrive) { setStep(0); return; }
                if (grounding) { setGrounding(false); setStep(s => s + 1); return; }
                go(1);
              }}
              className="flex-1 min-h-[50px] rounded-full bg-white/90 text-[#1C2440] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {nextLabel} <ArrowRight size={17} strokeWidth={2} />
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => navigate("/")} className="w-full min-h-[50px] rounded-full bg-black/25 font-medium">Back to YOU</button>
        )}
      </div>

      <AddItemModal
        open={Boolean(planting)}
        onClose={() => setPlanting(null)}
        defaultType="goal"
        prefill={planting ? { name: planting.slice(0, 80), cat: "Purpose", note: `An intention for ${year + 1}${answers.ny_word ? `, walked with “${answers.ny_word}”` : ""}.` } : undefined}
      />
    </div>
  );
}

function Heading({ current, movement, inMovement }) {
  return (
    <div className="mb-4">
      <div className="text-label uppercase tracking-[0.2em] opacity-75">
        {movement.title} · {inMovement.indexOf(current) + 1} of {inMovement.length}
      </div>
      <h2 className="font-serif text-[30px] leading-tight m-0 mt-1">{current.title}</h2>
    </div>
  );
}

function Big({ n, label, sub }) {
  return (
    <div className="mb-3.5">
      <div className="flex items-baseline gap-2">
        <span className="font-serif text-[38px] leading-none">{n || 0}</span>
        <span className="text-body opacity-90">{label}</span>
      </div>
      {sub && <div className="text-caption opacity-75 mt-0.5 line-clamp-2">{sub}</div>}
    </div>
  );
}

function Part({ label, text }) {
  if (!text) return null;
  return (
    <div className="mt-3">
      <div className="text-label uppercase tracking-[0.15em] opacity-75 mb-0.5">{label}</div>
      <div className="text-body opacity-95">{text}</div>
    </div>
  );
}

function SupportLine() {
  return (
    <div className="text-caption opacity-80 flex items-start gap-1.5">
      <LifeBuoy size={13} strokeWidth={1.75} className="flex-none mt-0.5" />
      <span>
        {SUPPORT_LINK.label}{" "}
        <a href={SUPPORT_LINK.url} target="_blank" rel="noreferrer" className="underline">{SUPPORT_LINK.cta}</a>
      </span>
    </div>
  );
}
