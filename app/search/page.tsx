"use client";

import { SearchDateField } from "@/components/SearchDateField";
import { SiteHeader } from "@/components/SiteHeader";
import { isSearchDateAllowed, searchDateWindow } from "@/src/lib/search-date";
import { useState } from "react";

const dateHint = "Bugünden itibaren en fazla bir ay.";

type BusResult = {
  id: number;
  name: string;
  from: string;
  to: string;
  departureDate: string;
  price: number;
  seatsLeft: number;
};

function clock(value: string) {
  return new Date(value).toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export default function SearchPage() {
  const [from, setFrom] = useState("Istanbul");
  const [to, setTo] = useState("Ankara");
  const [date, setDate] = useState(() =>
    isSearchDateAllowed("2026-12-20") ? "2026-12-20" : searchDateWindow().min,
  );
  const [buses, setBuses] = useState<BusResult[]>([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [searched, setSearched] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const params = new URLSearchParams({ from, to, date });
    try {
      const response = await fetch(`/api/buses/search?${params}`);
      const body = (await response.json()) as {
        buses?: BusResult[];
        error?: string;
      };
      setSearched(true);
      if (!response.ok) {
        setBuses([]);
        setMessage(body.error ?? "Arama yapılamadı.");
        return;
      }

      setBuses(body.buses ?? []);
      if ((body.buses ?? []).length === 0) {
        setMessage("Bu güzergâh ve tarihte sefer yok.");
      }
    } catch {
      setBuses([]);
      setSearched(true);
      setMessage("Arama yapılamadı.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#ff3b30]">Sefer ara</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#f4f4f5]">
            Nereye gidiyorsunuz?
          </h1>
        </div>
        <form
          onSubmit={onSubmit}
          className="grid gap-4 rounded-3xl border border-[#2a2a2a] bg-[#141414] p-5 shadow-[inset_4px_0_0_0_#e10600] md:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <Field label="Nereden">
            <input
              required
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Nereye">
            <input
              required
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Tarih">
            <SearchDateField value={date} onChange={setDate} />
            <span className="text-xs text-[#a1a1aa]">{dateHint}</span>
          </Field>
          <button
            type="submit"
            disabled={pending}
            className="h-12 self-end rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500] disabled:opacity-60"
          >
            {pending ? "Aranıyor..." : "Sefer ara"}
          </button>
        </form>
        {message ? <p className="text-[#ff3b30]">{message}</p> : null}
        {searched && buses.length > 0 ? (
          <p className="text-sm text-[#a1a1aa]">{buses.length} sefer bulundu</p>
        ) : null}
        <ul className="flex flex-col gap-4">
          {buses.map((bus) => (
            <li
              key={bus.id}
              className="grid gap-6 rounded-3xl border border-[#2a2a2a] bg-[#141414] p-6 md:grid-cols-[1fr_auto] md:items-center"
            >
              <div>
                <p className="text-3xl font-semibold text-[#f4f4f5]">{clock(bus.departureDate)}</p>
                <p className="mt-2 text-[#f4f4f5]">
                  {bus.from}
                  <span className="mx-2 text-[#a1a1aa]">→</span>
                  {bus.to}
                </p>
              </div>
              <div className="flex items-center justify-between gap-6 md:flex-col md:items-end">
                <div className="text-right">
                  <p className="text-2xl font-semibold text-[#ff3b30]">
                    {bus.price.toLocaleString("tr-TR")} ₺
                  </p>
                  <p className="text-sm text-[#a1a1aa]">
                    {bus.name} · {bus.seatsLeft} boş koltuk
                  </p>
                </div>
                <a
                  href={`/buses/${bus.id}`}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500]"
                >
                  Koltuk seç
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const fieldClass =
  "h-12 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-base text-[#f4f4f5] outline-none focus:border-[#e10600]";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-[#a1a1aa]">
      {label}
      {children}
    </label>
  );
}
