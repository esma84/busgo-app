"use client";

import { addCalendarMonths, searchDateWindow } from "@/src/lib/search-date";
import { useEffect, useRef, useState } from "react";

const weekdays = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

export function SearchDateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const bounds = searchDateWindow();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const months = monthsBetween(bounds.min, bounds.max);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !rootRef.current?.contains(target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="h-12 w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-left text-base text-[#f4f4f5] outline-none focus:border-[#e10600]"
      >
        {formatDay(value)}
      </button>
      {open ? (
        <div className="absolute left-0 z-30 mt-2 w-[18rem] rounded-2xl border border-[#2a2a2a] bg-[#141414] p-4 shadow-[inset_4px_0_0_0_#e10600]">
          <div className="flex flex-col gap-5">
            {months.map((month) => (
              <MonthGrid
                key={month}
                month={month}
                min={bounds.min}
                max={bounds.max}
                value={value}
                onPick={(next) => {
                  onChange(next);
                  setOpen(false);
                }}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MonthGrid({
  month,
  min,
  max,
  value,
  onPick,
}: {
  month: string;
  min: string;
  max: string;
  value: string;
  onPick: (value: string) => void;
}) {
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  const cells = monthCells(year, monthNumber);

  return (
    <div>
      <p className="text-sm font-medium text-[#f4f4f5]">{monthTitle(year, monthNumber)}</p>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-[#a1a1aa]">
        {weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`empty-${index}`} />;
          const allowed = iso >= min && iso <= max;
          const selected = iso === value;
          return (
            <button
              key={iso}
              type="button"
              disabled={!allowed}
              onClick={() => onPick(iso)}
              className={
                selected
                  ? "h-8 rounded-lg bg-[#e10600] text-sm text-white"
                  : allowed
                    ? "h-8 rounded-lg text-sm text-[#f4f4f5] hover:border hover:border-[#e10600]"
                    : "h-8 cursor-not-allowed rounded-lg text-sm text-[#2a2a2a]"
              }
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function monthsBetween(min: string, max: string) {
  const months: string[] = [];
  let cursor = min.slice(0, 7);
  const end = max.slice(0, 7);
  while (cursor <= end) {
    months.push(cursor);
    cursor = addCalendarMonths(`${cursor}-01`, 1).slice(0, 7);
  }
  return months;
}

function monthCells(year: number, month: number) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leading = (firstWeekday + 6) % 7;
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push(
      `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );
  }
  return cells;
}

function monthTitle(year: number, month: number) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDay(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
