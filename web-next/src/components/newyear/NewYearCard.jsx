import { Link } from "react-router-dom";
import { ChevronRight, Mail, Sparkles } from "lucide-react";
import { useAppData } from "../../lib/AppDataContext";
import { turningYear, nudgeWindow, walkForYear, isFinished, intentionsOf, turnedYears } from "../../constants/newYear";

const SKY = "linear-gradient(120deg, #2E2447 0%, #1C2440 55%, #10172A 100%)";
const GOLD = "#D4AE55";

// On Home, from 15 December to 31 January, until the year is turned.
export function NewYearNudge() {
  const { reflections, reflectionsLoaded } = useAppData();
  const year = turningYear();
  if (!reflectionsLoaded || !year || !nudgeWindow()) return null;
  const walk = walkForYear(reflections, year);
  if (isFinished(walk)) return null;
  return (
    <div className="lg:col-span-12 lg:order-2">
      <Link to={`/new-year?year=${year}`} className="flex items-center gap-3 rounded-card px-4 py-3 text-[#FFF8EE] shadow-card" style={{ background: SKY }}>
        <Sparkles size={20} strokeWidth={1.5} className="flex-none" style={{ color: GOLD }} />
        <span className="flex-1 min-w-0">
          <span className="block font-serif text-h3 leading-tight">The year is turning</span>
          <span className="block text-caption opacity-85">
            {walk ? "Pick up your turning of the year where you left off." : `Look back at ${year}, name it, and step into ${year + 1} with intention.`}
          </span>
        </span>
        <ChevronRight size={18} strokeWidth={1.75} className="flex-none opacity-80" />
      </Link>
    </div>
  );
}

// In YOUrney → Memories: the door while a year is turning, and every year
// already turned, with its chapter name, word and intentions. A letter
// stays sealed until the next year turns.
export default function NewYearCard() {
  const { reflections, reflectionsLoaded } = useAppData();
  if (!reflectionsLoaded) return null;
  const year = turningYear();
  const walk = year ? walkForYear(reflections, year) : null;
  const years = turnedYears(reflections).filter(y => y !== year || isFinished(walk));
  if (!year && !years.length) return null;

  return (
    <section aria-labelledby="turnings-title" className="rounded-card p-4 mb-5 text-[#FFF8EE] shadow-card" style={{ background: SKY }}>
      <h3 id="turnings-title" className="font-serif text-h3 m-0 flex items-center gap-2">
        <Sparkles size={18} strokeWidth={1.5} style={{ color: GOLD }} /> The turning of the year
      </h3>

      {year && !isFinished(walk) && (
        <Link to={`/new-year?year=${year}`} className="mt-3 flex items-center gap-2 rounded-sm bg-white/10 hover:bg-white/15 px-3.5 py-3 min-h-[44px]">
          <span className="flex-1 text-bodySm">
            {walk ? `Pick up your turning of ${year}` : `Turn ${year} into ${year + 1}: look back, name the chapter, set your intentions`}
          </span>
          <ChevronRight size={16} strokeWidth={1.75} className="opacity-80" />
        </Link>
      )}

      {years.map(y => {
        const w = walkForYear(reflections, y);
        const intentions = intentionsOf(w);
        const sealed = w?.answers?.ny_letter && (turningYear() ?? 0) <= y;
        return (
          <Link key={y} to={`/new-year?year=${y}`} className="block mt-3 rounded-sm bg-black/20 hover:bg-black/30 px-3.5 py-3">
            <div className="text-label uppercase tracking-[0.12em]" style={{ color: GOLD }}>{y} → {y + 1}</div>
            {w?.answers?.ny_chapter && <div className="font-serif text-h3 leading-snug">{w.answers.ny_chapter}</div>}
            {w?.answers?.ny_word && <div className="text-bodySm opacity-90">Word for {y + 1}: {w.answers.ny_word}</div>}
            {intentions.length > 0 && <div className="text-caption opacity-80 mt-1 line-clamp-2">{intentions.join(" · ")}</div>}
            {sealed && <div className="text-caption opacity-75 mt-1 flex items-center gap-1.5"><Mail size={12} strokeWidth={1.75} /> Letter sealed until December {y + 1}</div>}
          </Link>
        );
      })}
    </section>
  );
}
