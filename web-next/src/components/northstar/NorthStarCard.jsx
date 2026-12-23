import { useState } from "react";
import { useAppData } from "../../lib/AppDataContext";
import { NorthStar } from "../values/Crossroads";
import { latestStars, unfinishedWalk } from "../../constants/northStar";
import NorthStarFlow from "./NorthStarFlow";

// On the YOU screen, under True North, once a Seeker has chosen values
// (decided Dec 23: offered in the first week, after values). An invitation
// until a North Star is named; after that, the Stars themselves.
export default function NorthStarCard() {
  const { activeValues, reflections } = useAppData();
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  if (!activeValues?.length) return null;

  const stars = latestStars(reflections);
  const resume = unfinishedWalk(reflections);

  function walk(isFresh) {
    setFresh(isFresh);
    setOpen(true);
  }

  return (
    <div className="mt-3">
      <div className="rounded-card p-5 flex flex-col gap-3 text-[#F7F5EF] shadow-cardDark" style={{ background: "#0B0F0D" }}>
        {!stars ? (
          <>
            <div className="flex items-center gap-2.5">
              <NorthStar size={26} strokeWidth={1.5} />
              <div className="font-serif text-[22px] font-semibold">Your North Star &amp; South Star</div>
            </div>
            <p className="text-body text-[#B8B3A9] m-0">
              Where does your life feel most like yours, and where do you drift off track? A slow walk, one sitting, every question skippable.
            </p>
            <button
              type="button"
              onClick={() => walk(false)}
              className="self-start min-h-[44px] px-[18px] rounded-sm bg-[#D4AE55] text-[#0B0F0D] font-semibold text-body"
            >
              {resume ? "Pick up where you left off" : "Begin the walk"}
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <NorthStar size={18} filled strokeWidth={1.5} />
              <span className="text-label uppercase tracking-[0.1em] text-[#D4AE55]">Your North Star</span>
            </div>
            <p className="font-serif text-[21px] leading-snug m-0">I feel most on course when I am {stars.north}</p>
            {stars.south && (
              <p className="font-serif italic text-body text-[#B8B3A9] m-0">South Star: I drift off course when I {stars.south}</p>
            )}
            <button type="button" onClick={() => walk(!resume)} className="self-start text-bodySm text-[#D4AE55] underline underline-offset-4 min-h-[44px]">
              {resume ? "Pick up your new walk" : "Walk it again"}
            </button>
          </>
        )}
      </div>
      <NorthStarFlow open={open} onClose={() => setOpen(false)} fresh={fresh} />
    </div>
  );
}
