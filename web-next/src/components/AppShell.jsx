import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import AddItemModal from "./pursue/AddItemModal";
import AddMomentModal from "./journey/AddMomentModal";
import AddActionSheet from "./AddActionSheet";
import SavePlaceSheet from "./wandering/SavePlaceSheet";
import TopBar from "./TopBar";
import SidebarMenu, { MenuContents } from "./SidebarMenu";
import AiConsentModal from "./AiConsentModal";
import FeedbackSheet from "./FeedbackSheet";
import LevelUpCelebration from "./pillars/LevelUpCelebration";
import { BetaBadge } from "./SignIn";
import OfflineBanner from "./OfflineBanner";
import UpdateBanner from "./UpdateBanner";
import { useNavigation } from "../lib/navigation";
import { useSimpleStart } from "../lib/simpleStart";

export default function AppShell() {
  // Remembered on this device; index.html applies it before the first paint.
  const [mode, setMode] = useState(() => (document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light"));
  const [addOpen, setAddOpen] = useState(false);
  const [addType, setAddType] = useState("habit");
  const [momentOpen, setMomentOpen] = useState(false);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  // The bar's two middle spots are the Seeker's to choose (lib/navigation.js).
  const { bar } = useNavigation();
  useSimpleStart();
  const [feedbackKind, setFeedbackKind] = useState("problem");
  const openFeedback = (kind = "problem") => { setFeedbackKind(kind); setFeedbackOpen(true); };
  // Home spreads out into a grid on a laptop; every other screen keeps its
  // readable column.
  const wide = useLocation().pathname === "/";

  function toggleMode() {
    const next = mode === "light" ? "dark" : "light";
    setMode(next);
    document.documentElement.setAttribute("data-mode", next);
    try { localStorage.setItem("you.mode", next); } catch { /* private mode: just this visit */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0B0B1F" : "#3A2618");
  }

  return (
    // Fills the real device viewport edge to edge on phones. On wider
    // screens it stays a single readable column (no full-bleed stretch of a
    // nav bar designed for 4-5 items) but never boxes the app in a
    // phone-shaped mockup — no fixed device width/height, no border, no
    // rounded "bezel", no black backdrop.
    // Phones: the real viewport edge to edge, top bar and bottom tabs.
    // Laptops (lg): a fixed sidebar with the full menu, and no phone chrome.
    // Never boxed in a phone-shaped mockup.
    <div className="h-dvh you-sky flex font-sans">
      <aside className="hidden lg:flex w-[248px] flex-none flex-col h-dvh py-5 bg-[color-mix(in_srgb,var(--surface-2)_85%,transparent)] backdrop-blur-md border-r border-borderC">
        <NavLink to="/" className="block px-5 mb-5" aria-label="YOU, home">
          <img src="/logo-wordmark.png" alt="YOU — Your Own Universe" className="h-16 w-auto" />
          <BetaBadge className="mt-1 inline-block" />
        </NavLink>
        <div className="px-5 mb-4">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-forestAccent text-onAccent text-bodySm font-medium hover:bg-forest"
          >
            <Plus size={17} strokeWidth={2} /> Add
          </button>
        </div>
        <MenuContents mode={mode} onToggleMode={toggleMode} onFeedback={() => openFeedback()} />
      </aside>

      <div className="flex-1 min-w-0 flex justify-center">
      <div className={`w-full max-w-[640px] ${wide ? "lg:max-w-[1160px]" : ""} h-dvh relative flex flex-col overflow-hidden`}>
        <div style={{ paddingTop: "env(safe-area-inset-top)" }} className="lg:hidden flex-none relative z-20 bg-[color-mix(in_srgb,var(--surface-2)_80%,transparent)] backdrop-blur-md">
          <TopBar onMenuClick={() => setMenuOpen(true)} />
        </div>
        <div className="flex-none">
          <OfflineBanner />
          <UpdateBanner />
        </div>

        <div className="flex-1 overflow-y-auto lg:pt-6 lg:px-4">
          <Outlet context={{ openFeedback }} />
        </div>

        <div
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          className="lg:hidden absolute bottom-0 left-0 right-0 min-h-[76px] bg-[color-mix(in_srgb,var(--surface-2)_80%,transparent)] backdrop-blur-md border-t border-borderC flex items-center"
        >
          <NavLink to="/" end className={({ isActive }) => tabClass(isActive)}>
            <TabEmblem icon="home" />
            Home
          </NavLink>
          <BarTab place={bar[0]} />
          <button onClick={() => setSheetOpen(true)} className="flex-1 text-center text-label text-textMuted pt-1.5">
            <div className="w-9 h-9 rounded-full bg-forestAccent mx-auto -mt-4 mb-1.5 flex items-center justify-center">
              <Plus size={18} strokeWidth={2} className="text-onAccent" />
            </div>
            Add
          </button>
          {/* Home, Add and YOU stay put; the spots either side of Add are
              YOUrney and YOUrnal until the Seeker picks others in Extras. */}
          <BarTab place={bar[1]} />
          <NavLink to="/you" className={({ isActive }) => tabClass(isActive)}>
            <TabEmblem icon="you" />
            YOU
          </NavLink>
        </div>

        <SidebarMenu open={menuOpen} onClose={() => setMenuOpen(false)} mode={mode} onToggleMode={toggleMode} onFeedback={() => openFeedback()} />
      </div>
      </div>

      <AddItemModal open={addOpen} onClose={() => setAddOpen(false)} defaultType={addType} />
      <AddMomentModal open={momentOpen} onClose={() => setMomentOpen(false)} />
      <AiConsentModal />
      <LevelUpCelebration />
      <FeedbackSheet open={feedbackOpen} initialKind={feedbackKind} onClose={() => setFeedbackOpen(false)} />
      <AddActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSelectPursue={type => { setAddType(type); setAddOpen(true); }}
        onSelectMoment={() => setMomentOpen(true)}
        onSelectPlace={() => setPlaceOpen(true)}
      />
      <SavePlaceSheet open={placeOpen} onClose={() => setPlaceOpen(false)} />
    </div>
  );
}

function BarTab({ place }) {
  return (
    <NavLink to={place.to} end={place.end} className={({ isActive }) => tabClass(isActive)}>
      <TabEmblem icon={place.icon} />
      <span className="block truncate px-0.5">{place.label}</span>
    </NavLink>
  );
}

// The same emblem each place wears in the side menu, so the two read as one
// map. Resting tabs sit a little quieter; the one you're on is full colour.
function TabEmblem({ icon }) {
  return (
    <img
      src={`/images/icons/${icon}.png`}
      alt=""
      width="30"
      height="30"
      className="w-[30px] h-[30px] mx-auto mb-0.5 transition-opacity opacity-80 group-aria-[current=page]:opacity-100"
    />
  );
}

function tabClass(isActive) {
  return `group flex-1 min-w-0 text-center text-label pt-1.5 ${isActive ? "text-element" : "text-textMuted"}`;
}
