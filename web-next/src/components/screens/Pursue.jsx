import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Wind, RotateCcw, Plus, Moon, Sprout, Sun, Target, Star } from "lucide-react";
import { useAppData } from "../../lib/AppDataContext";
import { PILLARS } from "../../constants/app.const";
import { DropdownSection } from "../Primitives";
import { Button } from "../ui/Button";
import AddItemModal from "../pursue/AddItemModal";
import { useActivePursuits } from "../../lib/activePursuits";
import { EmptyState } from "../ui/EmptyState";
import ItemCard from "../pursue/ItemCard";
import DreamMap from "../pursue/DreamMap";
import { SegmentedControl } from "../ui/SegmentedControl";
import WanderingsList from "../wandering/WanderingsList";
import { PillarTitle } from "../ui/Pillar";

// Two views: the pursuits themselves, and the Wanderings that grow out of
// Dreams. Open on Wanderings with router state { view: "wanderings" }.
const VIEWS = [
  { value: "pursuits", label: "PursYOUts" },
  { value: "wanderings", label: "Wanderings" }
];

// Filter by kind (Cassidy, Nov 29: keep it, but neater): a quiet row of
// words, the chosen one underlined, each with how many are on the go.
const KINDS = [
  { value: "all", label: "All" },
  { value: "habit", label: "Habits" },
  { value: "goal", label: "Goals" },
  { value: "dream", label: "Dreams" },
  { value: "idea", label: "Ideas" }
];

function KindFilter({ value, onChange, counts }) {
  return (
    <div role="group" aria-label="Show" className="flex gap-1 mb-4 overflow-x-auto overflow-y-hidden [scrollbar-width:none] border-b border-borderC">
      {KINDS.map(k => {
        const on = value === k.value;
        return (
          <button
            key={k.value}
            type="button"
            onClick={() => onChange(k.value)}
            aria-pressed={on}
            className={`flex-none inline-flex items-baseline gap-1 px-2 min-h-[38px] border-b-2 text-bodySm transition-colors duration-150 ${
              on ? "border-gold text-textPrimary font-medium" : "border-transparent text-textMuted hover:text-textSecondary"
            }`}
          >
            {k.label}
            {k.value !== "all" && counts[k.value] > 0 && <span className="text-[11px] text-textMuted font-normal">{counts[k.value]}</span>}
          </button>
        );
      })}
    </div>
  );
}

function pathSegments(item) {
  return (item.subcat || "").split("/").map(s => s.trim()).filter(Boolean);
}

// Splits a list of items into ones that stop at this depth (rendered
// directly) vs ones that continue deeper, bucketed by their next segment
// (e.g. depth 0 on "Music/Songs" buckets under "Music"; depth 1 on what's
// left buckets under "Songs"). Recursing this one level at a time is what
// lets "Creative -> Music -> Songs" nest to arbitrary depth from a single
// free-text field instead of needing fixed subcategory/sub-subcategory
// columns.
function splitByDepth(items, depth) {
  const direct = [];
  const childMap = {};
  for (const item of items) {
    const segs = pathSegments(item);
    if (segs.length <= depth) {
      direct.push(item);
    } else {
      const key = segs[depth];
      (childMap[key] || (childMap[key] = [])).push(item);
    }
  }
  const children = Object.keys(childMap).sort().map(name => ({ name, items: childMap[name] }));
  return { direct, children };
}

function GroupNode({ items, depth }) {
  const { direct, children } = splitByDepth(items, depth);
  return (
    <>
      {direct.map(item => <ItemCard key={item.id} item={item} />)}
      {children.map(({ name, items: childItems }) => (
        <DropdownSection key={name} title={`${name} (${childItems.length})`} level={depth + 1} defaultOpen>
          <GroupNode items={childItems} depth={depth + 1} />
        </DropdownSection>
      ))}
    </>
  );
}

// One time horizon, always open: a quiet heading and a line on what it holds.
function Horizon({ id, icon: Icon, title, note, children }) {
  return (
    <section aria-labelledby={id} className="mb-5">
      <h2 id={id} className="flex items-center gap-2 font-serif text-h3 text-textPrimary m-0">
        <Icon size={16} strokeWidth={1.75} className="text-gold" aria-hidden="true" /> {title}
      </h2>
      <p className="text-caption text-textMuted m-0 mb-2">{note}</p>
      {children}
    </section>
  );
}

// A folded section's heading: what it is and how many, nothing more.
function FoldTitle({ icon: Icon, label, n }) {
  return (
    <span className="inline-flex items-center gap-2 font-serif text-h3 font-normal text-textPrimary">
      <Icon size={15} strokeWidth={1.75} className="text-textMuted" aria-hidden="true" /> {label}
      <span className="font-sans text-caption text-textMuted">{n}</span>
    </span>
  );
}

export default function Pursue() {
  const { items, releasedItems, restoreItem } = useAppData();
  const [adding, setAdding] = useState(false);
  const { isActive } = useActivePursuits();
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState(location.state?.view || "pursuits");
  useEffect(() => {
    if (location.state?.view) setView(location.state.view);
  }, [location.key]);
  // From a Pillar on YOU (Nov 5): open the form with that Pillar chosen.
  const [plantIn, setPlantIn] = useState(null);
  useEffect(() => {
    if (!location.state?.plant) return;
    setPlantIn(location.state.plant);
    setAdding(true);
  }, [location.key]);

  // By when they matter (Cassidy, Nov 29: the page felt overwhelming, with
  // twenty active pursuits in one long list, today's habits beside lifelong
  // dreams). Today: active habits. Growing: active goals. Someday: every
  // dream and idea, as a map of Pillars (DreamMap). For later (habits and
  // goals set aside) and finished things fold away below.
  const [kind, setKind] = useState("all");
  const counts = Object.fromEntries(KINDS.map(k => [k.value, items.filter(i => !i.done && i.type === k.value).length]));
  const shown = kind === "all" ? items : items.filter(i => i.type === kind);
  const released = kind === "all" ? releasedItems : releasedItems.filter(i => i.type === kind);
  const open = shown.filter(i => !i.done);
  const live = open.filter(i => isActive(i));
  const today = live.filter(i => i.type === "habit");
  const growing = live.filter(i => !["habit", "dream", "idea"].includes(i.type));
  const someday = open.filter(i => i.type === "dream" || i.type === "idea");
  const rest = open.filter(i => !isActive(i) && i.type !== "dream" && i.type !== "idea");
  const finished = shown.filter(i => i.done);
  const byPillar = list => PILLARS.map(cat => ({ cat, list: list.filter(i => i.cat === cat) })).filter(g => g.list.length);

  return (
    <div className="pt-1 pb-24 px-5">
      {/* A painted header (Cassidy, Nov 2), like YOUrnal's: the three plants
          from the YOU set, the name, and a way to plant something new. A main
          page of its own, so no back link. */}
      <section aria-labelledby="pursue-title" className="relative mt-3 mb-4 rounded-card overflow-hidden shadow-card">
        <img
          src="/images/home/tool-pursuits.webp"
          alt=""
          width="520"
          height="370"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[center_30%] dark:brightness-[0.62] dark:saturate-[0.85]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FBF7F0] via-[#FBF7F0]/70 via-40% to-transparent dark:from-[#0B0B1F] dark:via-[#0B0B1F]/70" />
        <div className="relative flex flex-col justify-end min-h-[168px] p-4 pt-16">
          <h1 id="pursue-title" className="font-serif text-[30px] leading-tight text-textPrimary dark:text-cream m-0">Your PursYOUts</h1>
          <p className="text-bodySm text-textSecondary dark:text-[color-mix(in_srgb,var(--cream)_88%,transparent)] m-0">The habits, goals and dreams you're growing.</p>
          <div className="flex gap-2 mt-3">
            <Button size="sm" icon={Plus} onClick={() => setAdding(true)}>Plant something</Button>
            {/* The week's ritual, kept small (Cassidy, Nov 4): one button to Sow. */}
            <Button size="sm" variant="secondary" icon={Sprout} onClick={() => navigate("/sow")}>Sow your week</Button>
          </div>
        </div>
      </section>

      <div className="mb-4">
        <SegmentedControl options={VIEWS} value={view} onChange={setView} />
      </div>

      {view === "wanderings" ? <WanderingsList /> : (
      <>
      {items.length + releasedItems.length > 0 && <KindFilter value={kind} onChange={setKind} counts={counts} />}
      {shown.length === 0 && released.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          description={kind === "all"
            ? "Your YOUniverse awaits your intentions. Tap Add to plant something."
            : `No ${KINDS.find(k => k.value === kind).label.toLowerCase()} yet. Tap Plant something whenever one's ready.`}
        />
      ) : (
        <>
        {today.length > 0 && (
          <Horizon id="pursue-today" icon={Sun} title="Today" note="Your habits, one day at a time.">
            {today.map(item => <ItemCard key={item.id} item={item} />)}
          </Horizon>
        )}
        {growing.length > 0 && (
          <Horizon id="pursue-growing" icon={Target} title="Growing" note="Goals you're moving, step by step.">
            {growing.map(item => <ItemCard key={item.id} item={item} />)}
          </Horizon>
        )}
        {someday.length > 0 && (
          <DropdownSection key={`someday-${kind}`} defaultOpen title={<FoldTitle icon={Star} label="Someday" n={someday.length} />}>
            <p className="text-caption text-textMuted m-0 mb-2">Your dreams and ideas, by Pillar. Tap one to wander in.</p>
            <DreamMap items={someday} />
          </DropdownSection>
        )}
        {rest.length > 0 && (
          <DropdownSection title={<FoldTitle icon={Moon} label="For later" n={rest.length} />}>
            <p className="text-caption text-textMuted m-0 mb-2">Waiting for their moment. Bring one in whenever you're ready.</p>
            {byPillar(rest).map(({ cat, list }) => (
              <DropdownSection key={cat} title={<PillarTitle pillar={cat} count={list.length} countLabel="for later" />} level={1} defaultOpen>
                <GroupNode items={list} depth={0} />
              </DropdownSection>
            ))}
          </DropdownSection>
        )}
        {finished.length + released.length > 0 && (
          <DropdownSection title={<FoldTitle icon={Check} label="Finished & released" n={finished.length + released.length} />}>
            {byPillar(finished).map(({ cat, list }) => (
              <DropdownSection key={cat} title={<PillarTitle pillar={cat} count={list.length} countLabel="completed" />} level={1}>
                <GroupNode items={list} depth={1} />
              </DropdownSection>
            ))}
            {released.length > 0 && (
              <DropdownSection title={<span className="inline-flex items-center gap-1.5"><Wind size={14} strokeWidth={1.75} aria-hidden="true" /> Released · {released.length}</span>} level={1}>
                <ReleasedList items={released} onRestore={restoreItem} />
              </DropdownSection>
            )}
          </DropdownSection>
        )}
        </>
      )}
      </>
      )}

      <AddItemModal
        open={adding}
        onClose={() => { setAdding(false); setPlantIn(null); }}
        defaultType={kind === "all" ? "habit" : kind}
        prefill={plantIn ? { cat: plantIn } : undefined}
      />
    </div>
  );
}

// Pursuits let go at Harvest — archived, not deleted. Their history and XP
// stay; bringing one back returns it to Pursue, Sow and Home as it was.
function ReleasedList({ items, onRestore }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  async function restore(id) {
    setBusy(id);
    setError("");
    try {
      await onRestore(id);
    } catch (e) {
      console.error("[Pursue] restore failed:", e);
      setError("Couldn't bring that back. Check your connection and try again.");
    }
    setBusy(null);
  }

  return (
    <div className="mb-4">
      <p className="text-bodySm text-textSecondary mb-3">Let go with thanks. Bring any of them back whenever you like.</p>
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-3 py-2 border-b border-borderC last:border-b-0">
          <Wind size={15} strokeWidth={1.75} className="text-textMuted flex-none" />
          <div className="flex-1 min-w-0">
            <div className="text-body text-textPrimary">{item.name}</div>
            <div className="text-caption text-textMuted capitalize">
              {item.type} · {item.cat} · released {new Date(item.releasedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
            </div>
          </div>
          <button
            onClick={() => restore(item.id)}
            disabled={busy === item.id}
            className="flex-none inline-flex items-center gap-1 text-caption text-forestAccent font-medium disabled:opacity-50"
          >
            <RotateCcw size={13} strokeWidth={1.75} />
            {busy === item.id ? "Restoring…" : "Bring back"}
          </button>
        </div>
      ))}
      {error && <div className="text-caption text-error mt-2">{error}</div>}
    </div>
  );
}
