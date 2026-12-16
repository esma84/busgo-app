"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Seat = {
  id: number;
  number: string;
  isBooked: boolean;
};

function money(value: number) {
  return `${value.toLocaleString("tr-TR")} ₺`;
}

export function SeatMap({
  busId,
  seats,
  price,
}: {
  busId: number;
  seats: Seat[];
  price: number;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);
  const rows: Seat[][] = [];

  for (let index = 0; index < seats.length; index += 3) {
    rows.push(seats.slice(index, index + 3));
  }

  function toggle(seat: Seat) {
    if (seat.isBooked) return;
    setSelected((current) =>
      current.includes(seat.id)
        ? current.filter((id) => id !== seat.id)
        : [...current, seat.id],
    );
  }

  const chosen = seats.filter((seat) => selected.includes(seat.id));
  const total = chosen.length * price;

  function continueToCheckout() {
    const params = new URLSearchParams({
      seats: chosen.map((seat) => seat.id).join(","),
    });
    router.push(`/buses/${busId}/checkout?${params}`);
  }

  return (
    <div className="pb-28">
      <div className="mx-auto w-full max-w-sm rounded-[2rem] border border-[#2a2a2a] bg-[#141414] px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-medium tracking-[0.2em] text-[#a1a1aa]">
            ÖN
          </span>
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e10600] text-lg text-[#ff3b30]"
          >
            ⌁
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-[1fr_1fr_1.2rem_1fr] gap-3">
              <SeatButton seat={row[0]} selected={selected} onToggle={toggle} />
              <SeatButton seat={row[1]} selected={selected} onToggle={toggle} />
              <span aria-hidden />
              <SeatButton seat={row[2]} selected={selected} onToggle={toggle} />
            </div>
          ))}
        </div>
      </div>
      <ul className="mt-6 flex flex-wrap gap-4 text-sm text-[#a1a1aa]">
        <li className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-md border border-[#2a2a2a] bg-[#0a0a0a]" />
          Boş
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-md bg-[#e10600]" />
          Seçili
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-md bg-[#2a2a2a]" />
          Dolu
        </li>
      </ul>
      <div className="fixed inset-x-0 bottom-0 border-t border-[#2a2a2a] bg-[#0a0a0a]/95">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-sm text-[#a1a1aa]">
              {chosen.length === 0
                ? "Koltuk seçin"
                : `Koltuk ${chosen.map((seat) => seat.number).join(", ")}`}
            </p>
            <p className="text-xl font-semibold text-[#f4f4f5]">{money(total)}</p>
          </div>
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={continueToCheckout}
            className="h-12 rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500] disabled:cursor-not-allowed disabled:bg-[#2a2a2a] disabled:text-[#a1a1aa]"
          >
            Devam et
          </button>
        </div>
      </div>
    </div>
  );
}

function SeatButton({
  seat,
  selected,
  onToggle,
}: {
  seat: Seat | undefined;
  selected: number[];
  onToggle: (seat: Seat) => void;
}) {
  if (!seat) return <span />;
  const isSelected = selected.includes(seat.id);

  return (
    <button
      type="button"
      disabled={seat.isBooked}
      aria-pressed={isSelected}
      onClick={() => onToggle(seat)}
      className={
        seat.isBooked
          ? "flex h-14 flex-col items-center justify-center rounded-xl bg-[#2a2a2a] text-sm text-[#a1a1aa] disabled:cursor-not-allowed"
          : isSelected
            ? "flex h-14 flex-col items-center justify-center rounded-xl bg-[#e10600] text-sm font-medium text-white"
            : "flex h-14 flex-col items-center justify-center rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] text-sm text-[#f4f4f5] hover:border-[#e10600]"
      }
    >
      <span className="mb-1 h-1.5 w-6 rounded-full bg-current opacity-40" />
      {seat.number}
    </button>
  );
}
