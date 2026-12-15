import Link from "next/link";

/**
 * Compact Current / Archive switch for director and scorekeeper lists.
 * No counts, no explainer text.
 * With onCurrent / onArchive it renders buttons instead of links (the public
 * tournaments list switches in place); without them it is the same links as before.
 */
export default function TournamentArchiveTabs({
  archive = false,
  currentHref,
  archiveHref,
  onCurrent,
  onArchive,
}) {
  const buttons = typeof onCurrent === "function" || typeof onArchive === "function";
  const Current = buttons ? "button" : Link;
  const Archive = buttons ? "button" : Link;
  const currentProps = buttons ? { type: "button", onClick: onCurrent } : { href: currentHref };
  const archiveProps = buttons ? { type: "button", onClick: onArchive } : { href: archiveHref };
  return (
    <div className="seg-view" role="tablist" aria-label="Tournament list">
      <Current
        {...currentProps}
        role="tab"
        aria-selected={!archive}
        className={archive ? "btn-transient" : "btn-info"}
      >
        Current
      </Current>
      <Archive
        {...archiveProps}
        role="tab"
        aria-selected={!!archive}
        className={archive ? "btn-info" : "btn-transient"}
      >
        Archive
      </Archive>
    </div>
  );
}
