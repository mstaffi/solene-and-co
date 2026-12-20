"use client";

import { calendarFileName, calendarIcs } from "@/lib/calendar";
import type { InvitationContent } from "@/lib/types";

export function CalendarButton({
  content,
  className,
  style,
}: {
  content: InvitationContent;
  className?: string;
  style?: React.CSSProperties;
}) {
  function download() {
    const blob = new Blob([calendarIcs(content)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = calendarFileName(content);
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={download} className={className} style={style}>
        Add to calendar
      </button>
      <p className="mt-3 max-w-xs font-serif text-sm text-[var(--muted)]">
        Adds a reminder one week before and another the day before.
      </p>
    </div>
  );
}
