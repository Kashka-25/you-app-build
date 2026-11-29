// A Pillar's own categories as small pills, the same on YOU and PursYOUts
// (Cassidy, Nov 29: "neaten the sub category pills"). One line that scrolls
// sideways rather than wrapping into ragged rows; soft fills, no outlines;
// the chosen one wears its Pillar's colour. Counts sit quietly after the name.
//
// `options`: [{ value, label, count }]; `value` null means All.
export function CategoryPills({ options, value, onChange, color = "var(--gold)", label = "Categories" }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5 mb-2.5 -mx-0.5 px-0.5 overflow-x-auto [scrollbar-width:none]">
      {options.map(o => {
        const on = value === o.value;
        return (
          <button
            key={o.label}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? null : o.value)}
            className={`flex-none inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-caption whitespace-nowrap transition-colors duration-150 ${
              on ? "font-medium text-textPrimary" : "bg-surface3 text-textSecondary hover:text-textPrimary"
            }`}
            style={on ? { background: `color-mix(in srgb, ${color} 22%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 45%, transparent)` } : undefined}
          >
            {o.label}
            {o.count != null && (
              <span className={`text-[10.5px] tabular-nums ${on ? "text-textSecondary" : "text-textMuted"}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
