import { useState } from "react";
import { Sparkles } from "lucide-react";
import { applyUpdate, useAppUpdate } from "../lib/appUpdate";

// One quiet line under the top bar when a newer YOU is live. No urgency:
// "Later" hides it until the next time the app opens fresh, which brings
// the new version anyway.
export default function UpdateBanner() {
  const ready = useAppUpdate();
  const [later, setLater] = useState(false);
  if (!ready || later) return null;
  return (
    <div role="status" className="flex items-start gap-2 px-4 py-2 text-caption leading-snug border-b border-borderC bg-surface2 text-textSecondary">
      <Sparkles size={14} strokeWidth={1.75} className="flex-none mt-0.5" aria-hidden="true" />
      <span>
        A fresh version of YOU is ready.
        <button type="button" onClick={applyUpdate} className="underline underline-offset-2 ml-1 text-textPrimary">Refresh</button>
        <button type="button" onClick={() => setLater(true)} className="underline underline-offset-2 ml-2">Later</button>
      </span>
    </div>
  );
}
