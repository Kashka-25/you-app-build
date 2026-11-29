import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon } from "lucide-react";
import { PILLARS } from "../../constants/app.const";
import { PillarSymbol, pillarColor } from "../ui/Pillar";
import { useActivePursuits } from "../../lib/activePursuits";
import { easeOut } from "../ui/motion";
import ItemCard from "./ItemCard";

// PursYOUts browsed by Pillar (Cassidy, Nov 29: "if I upload 20 dreams, I
// don't want to see them all in an overwhelming list. I would like the
// pleasure of being able to navigate it in categories", and then the same
// for habits and goals). A small map of the Pillars that hold any, each with
// its count; tap one to wander in. Inside, they gather by your own
// categories (the sub-category), and the ones set aside for now sit quietly
// at the bottom, so a pursuit lives in one place whether it's in or out.
//
// `showAllWhenNone` (Today): with no Pillar chosen, every one that's in is
// listed below the map, so ticking a habit stays one tap.

const NOUNS = { habit: ["habit", "habits"], goal: ["goal", "goals"], dream: ["dream", "dreams"], idea: ["idea", "ideas"] };

function countLine(list) {
  return Object.entries(NOUNS)
    .map(([type, [one, many]]) => {
      const n = list.filter(i => i.type === type).length;
      return n ? `${n} ${n === 1 ? one : many}` : "";
    })
    .filter(Boolean)
    .join(" · ");
}

// First part of the sub-category ("Travel/Asia" → "Travel"); none → "".
const categoryOf = item => (item.subcat || "").split("/").map(s => s.trim()).filter(Boolean)[0] || "";

export default function PillarMap({ items, label = "PursYOUts", showAllWhenNone = false }) {
  const { isActive } = useActivePursuits();
  const reduce = useReducedMotion();
  const pillars = PILLARS.map(cat => ({ cat, list: items.filter(i => i.cat === cat) })).filter(p => p.list.length);
  const [chosen, setChosen] = useState(null);
  const open = pillars.find(p => p.cat === chosen);

  return (
    <div>
      <div role="group" aria-label={`${label} by Pillar`} className="grid grid-cols-2 gap-2 mb-3">
        {pillars.map(({ cat, list }) => {
          const on = chosen === cat;
          const color = pillarColor(cat);
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={on}
              onClick={() => setChosen(on ? null : cat)}
              className="flex items-center gap-2.5 text-left rounded-xl border px-3 py-2.5 min-h-[56px] transition-colors duration-200"
              style={{
                borderColor: on ? color : "color-mix(in srgb, var(--border) 70%, transparent)",
                background: `color-mix(in srgb, ${color} ${on ? 16 : 7}%, transparent)`
              }}
            >
              <PillarSymbol pillar={cat} size={30} />
              <span className="min-w-0">
                <span className="block text-bodySm font-semibold text-textPrimary truncate">{cat}</span>
                <span className="block text-caption text-textMuted truncate">{countLine(list)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {open && (
          <motion.div
            key={open.cat}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: easeOut }}
          >
            <PillarList cat={open.cat} list={open.list} isActive={isActive} label={label} />
          </motion.div>
        )}
      </AnimatePresence>
      {!open && showAllWhenNone && <Grouped items={items.filter(i => isActive(i))} />}
    </div>
  );
}

function PillarList({ cat, list, isActive, label }) {
  const now = list.filter(i => isActive(i));
  const later = list.filter(i => !isActive(i));
  return (
    <section aria-label={`${cat} ${label}`} className="mb-2">
      <Grouped items={now} />
      {later.length > 0 && (
        <>
          <h3 className="flex items-center gap-1.5 text-caption font-medium uppercase tracking-wider text-textMuted m-0 mt-3 mb-1.5">
            <Moon size={12} strokeWidth={1.75} aria-hidden="true" /> For later · {later.length}
          </h3>
          <Grouped items={later} />
        </>
      )}
    </section>
  );
}

// Your own categories inside a Pillar: uncategorised first, then each
// category under a small heading.
function Grouped({ items }) {
  const loose = items.filter(i => !categoryOf(i));
  const names = [...new Set(items.map(categoryOf).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return (
    <>
      {loose.map(item => <ItemCard key={item.id} item={item} />)}
      {names.map(name => (
        <div key={name} className="mt-2.5">
          <div className="text-caption font-semibold text-textSecondary mb-1.5 pl-1">{name}</div>
          {items.filter(i => categoryOf(i) === name).map(item => <ItemCard key={item.id} item={item} />)}
        </div>
      ))}
    </>
  );
}
