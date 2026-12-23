import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowLeft, LifeBuoy, Wind } from "lucide-react";
import { useEscape } from "../ui/useEscape";
import { useAppData } from "../../lib/AppDataContext";
import { fadeIn, sheetIn } from "../ui/motion";
import { Button } from "../ui/Button";
import AddItemModal from "../pursue/AddItemModal";
import { NorthStar } from "../values/Crossroads";
import { SUPPORT_LINK } from "../../constants/questionnaires";
import {
  NORTH_STAR_QUESTIONNAIRE, ARRIVE, NORTH_STAR_STEPS, STAR_FIELDS, GROUNDING_LINES, ARRIVAL_LINE, unfinishedWalk
} from "../../constants/northStar";

// The North Star & South Star journey: Arrive, then five movements, one per
// screen. Every answer is saved when the Seeker moves on or closes, so they
// can stop anywhere. "Release it" lets an answer go without keeping it.
// Nothing here is sent to an AI. See 04-YOU-NORTH-STAR-experience-brief.md.
export default function NorthStarFlow({ open, onClose, fresh = false }) {
  const { reflections, saveReflectionAnswer, releaseReflectionAnswer, awardNorthStarXp } = useAppData();
  const [sessionId, setSessionId] = useState(null);
  const [step, setStep] = useState(-1); // -1 = Arrive; NORTH_STAR_STEPS.length = done
  const [answers, setAnswers] = useState({});
  const [grounding, setGrounding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [planting, setPlanting] = useState(false);

  // On open: pick up an unfinished walk, unless a fresh one was asked for.
  useEffect(() => {
    if (!open) return;
    const resumeId = fresh ? null : unfinishedWalk(reflections);
    if (resumeId) {
      const rows = reflections.filter(r => r.questionnaire === NORTH_STAR_QUESTIONNAIRE && r.session_id === resumeId);
      const a = Object.fromEntries(rows.map(r => [r.kind, r.body]));
      setSessionId(resumeId);
      setAnswers(a);
      const firstOpen = NORTH_STAR_STEPS.findIndex(s => !a[s.kind]);
      setStep(firstOpen === -1 ? NORTH_STAR_STEPS.length - 1 : firstOpen);
    } else {
      setSessionId(crypto.randomUUID());
      setAnswers({});
      setStep(-1);
    }
    setGrounding(false);
    setError("");
    // Only when opening, not on every reflections change while it's open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const current = step >= 0 ? NORTH_STAR_STEPS[step] : null;
  const atEnd = step >= NORTH_STAR_STEPS.length;
  const kinds = current ? (current.stars ? STAR_FIELDS.map(f => f.kind) : [current.kind]) : [];
  const hasText = kinds.some(k => (answers[k] || "").trim());

  async function saveCurrent() {
    for (const kind of kinds) {
      const body = (answers[kind] || "").trim();
      if (!body) continue;
      const prompt = current.stars ? STAR_FIELDS.find(f => f.kind === kind).lead : current.prompts?.[0] || null;
      await saveReflectionAnswer({ sessionId, questionnaire: NORTH_STAR_QUESTIONNAIRE, kind, body, prompt });
    }
  }

  async function go(delta) {
    setSaving(true);
    setError("");
    try {
      await saveCurrent();
      // A South answer gets a grounding line before moving on.
      if (delta > 0 && current?.south && hasText) { setGrounding(true); setSaving(false); return; }
      const next = step + delta;
      if (next >= NORTH_STAR_STEPS.length && (answers.ns_north_star || "").trim()) {
        awardNorthStarXp().catch(() => {});
      }
      setStep(Math.max(-1, next));
    } catch (e) {
      console.error("[NorthStarFlow] save failed:", e);
      setError("Couldn't save that. Check your connection and try again.");
    }
    setSaving(false);
  }

  async function release() {
    setSaving(true);
    setError("");
    try {
      for (const kind of kinds) await releaseReflectionAnswer(sessionId, kind);
      setAnswers(a => { const n = { ...a }; kinds.forEach(k => delete n[k]); return n; });
      setStep(s => s + 1);
    } catch (e) {
      console.error("[NorthStarFlow] release failed:", e);
      setError("Couldn't let that go just now. Try again in a moment.");
    }
    setSaving(false);
  }

  useEscape(open, () => close());
  async function close() {
    try { if (current) await saveCurrent(); } catch (e) { console.error("[NorthStarFlow] save on close failed:", e); }
    onClose();
  }

  const groundingLine = useMemo(() => GROUNDING_LINES[Math.floor(Math.random() * GROUNDING_LINES.length)], [grounding]);
  const plantPrefill = useMemo(() => ({ name: (answers.ns_bearing || "").trim().slice(0, 80), cat: "Purpose", note: answers.ns_north_star ? `Toward my North Star: ${answers.ns_north_star}` : "" }), [answers.ns_bearing, answers.ns_north_star]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div {...fadeIn} className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={close}>
            <motion.div
              {...sheetIn}
              onClick={e => e.stopPropagation()}
              className="w-full sm:w-[460px] max-h-[90vh] overflow-y-auto bg-surface2 rounded-t-card sm:rounded-card shadow-card p-5"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="font-serif text-h2 text-textPrimary flex items-center gap-2">
                    <NorthStar size={20} color="#C9A24D" /> North Star &amp; South Star
                  </div>
                  {current && !grounding && (
                    <div className="text-caption text-textMuted mt-0.5">{step + 1} of {NORTH_STAR_STEPS.length} · {current.title}</div>
                  )}
                </div>
                <button onClick={close} className="flex items-center gap-1 text-bodySm text-textSecondary flex-none mt-1">
                  <X size={16} strokeWidth={1.75} />
                  Save &amp; close
                </button>
              </div>

              {step === -1 && (
                <div>
                  <p className="font-serif italic text-body text-textPrimary mb-4">{ARRIVAL_LINE}</p>
                  <div className="text-label uppercase text-textMuted mb-1">{ARRIVE.title}</div>
                  {ARRIVE.lines.map(l => <p key={l} className="text-bodySm text-textSecondary mb-2">{l}</p>)}
                  <p className="text-caption text-textMuted mb-4">Every question can be skipped, and you can stop anywhere and come back.</p>
                  <Button variant="primary" className="w-full" onClick={() => setStep(0)}>I'm here</Button>
                </div>
              )}

              {grounding && (
                <div>
                  <p className="font-serif italic text-h3 text-textPrimary mb-4">{groundingLine}</p>
                  <SupportLine />
                  <Button variant="primary" className="w-full" onClick={() => { setGrounding(false); setStep(s => s + 1); }}>
                    Go on when you're ready
                  </Button>
                </div>
              )}

              {current && !grounding && (
                <>
                  {current.hint && <div className="text-bodySm text-textMuted mb-3">{current.hint}</div>}

                  {current.showsSouth && answers.ns_south && (
                    <div className="bg-surface1 rounded-sm px-3.5 py-3 mb-3 text-bodySm text-textPrimary whitespace-pre-wrap border-l-2 border-[#8B8E87]">
                      {answers.ns_south}
                    </div>
                  )}

                  {current.stars ? (
                    STAR_FIELDS.map(f => (
                      <label key={f.kind} className="block mb-3">
                        <span className="block font-serif text-h3 text-textPrimary mb-1.5">{f.lead} …</span>
                        <textarea
                          rows={2}
                          value={answers[f.kind] || ""}
                          onChange={e => setAnswers(a => ({ ...a, [f.kind]: e.target.value }))}
                          className="w-full bg-surface1 border border-borderC rounded-sm px-3.5 py-3 text-body text-textPrimary outline-none focus:border-forestAccent shadow-field"
                        />
                      </label>
                    ))
                  ) : (
                    <>
                      <ul className="space-y-1.5 mb-3">
                        {current.prompts.map(p => <li key={p} className="font-serif text-h3 text-textPrimary">{p}</li>)}
                      </ul>
                      <textarea
                        autoFocus
                        rows={5}
                        value={answers[current.kind] || ""}
                        onChange={e => setAnswers(a => ({ ...a, [current.kind]: e.target.value }))}
                        className="w-full bg-surface1 border border-borderC rounded-sm px-3.5 py-3 text-body text-textPrimary outline-none focus:border-forestAccent shadow-field mb-3"
                      />
                    </>
                  )}

                  {current.south && <SupportLine />}
                  {error && <div className="text-bodySm text-red-500 mb-3">{error}</div>}

                  <div className="flex gap-2.5">
                    <Button variant="secondary" className="flex-1" icon={ArrowLeft} disabled={saving} onClick={() => go(-1)}>
                      Back
                    </Button>
                    <Button variant="primary" className="flex-1" disabled={saving} onClick={() => go(1)}>
                      {saving ? "Saving…" : hasText ? (step === NORTH_STAR_STEPS.length - 1 ? "Finish" : "Next") : "Skip for now"}
                    </Button>
                  </div>
                  {hasText && (
                    <button type="button" disabled={saving} onClick={release} className="mt-3 flex items-center gap-1.5 text-caption text-textSecondary">
                      <Wind size={13} strokeWidth={1.75} /> Release it (let this go without keeping it)
                    </button>
                  )}
                </>
              )}

              {atEnd && (
                <div>
                  {answers.ns_north_star ? (
                    <>
                      <div className="text-label uppercase tracking-[0.1em] text-[#C9A24D] mb-1">Your North Star</div>
                      <p className="font-serif text-h2 text-textPrimary mb-3">I feel most on course when I am {answers.ns_north_star}</p>
                      {answers.ns_south_star && (
                        <>
                          <div className="text-label uppercase tracking-[0.1em] text-textMuted mb-1">Your South Star</div>
                          <p className="font-serif italic text-body text-textSecondary mb-3">I drift off course when I {answers.ns_south_star}</p>
                        </>
                      )}
                      {answers.ns_bearing && (
                        <div className="bg-surface1 rounded-card p-3.5 mb-4">
                          <div className="text-label uppercase text-textMuted mb-0.5">This week's bearing</div>
                          <div className="text-bodySm text-textPrimary mb-2">{answers.ns_bearing}</div>
                          <button type="button" onClick={() => setPlanting(true)} className="text-bodySm text-forestAccent underline underline-offset-2">
                            Carry it into PursYOUts
                          </button>
                        </div>
                      )}
                      <p className="text-caption text-textMuted mb-4">Kept just for you. You can walk this again whenever a new chapter begins.</p>
                    </>
                  ) : (
                    <p className="font-serif italic text-body text-textPrimary mb-4">
                      Thank you for walking this far. Your North Star can wait until it's ready to be named; you can come back any time.
                    </p>
                  )}
                  <Button variant="secondary" className="w-full" onClick={onClose}>Close</Button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AddItemModal open={planting} onClose={() => setPlanting(false)} defaultType="goal" prefill={plantPrefill} />
    </>
  );
}

function SupportLine() {
  return (
    <div className="text-caption text-textMuted mb-3 flex items-start gap-1.5">
      <LifeBuoy size={13} strokeWidth={1.75} className="flex-none mt-0.5" />
      <span>
        {SUPPORT_LINK.label}{" "}
        <a href={SUPPORT_LINK.url} target="_blank" rel="noreferrer" className="underline text-textSecondary">
          {SUPPORT_LINK.cta}
        </a>
      </span>
    </div>
  );
}
