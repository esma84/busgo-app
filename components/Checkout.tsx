"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Seat = { id: number; number: string; isBooked: boolean };
type BusPayload = {
  id: number;
  name: string;
  from: string;
  to: string;
  price: number;
  seats: Seat[];
};

export function Checkout({ busId, seats }: { busId: string; seats: string }) {
  const router = useRouter();
  const [bus, setBus] = useState<BusPayload | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const seatIds = seats
    .split(",")
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value));

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/buses/${busId}/seats`)
      .then(async (response) => {
        if (cancelled) return;
        if (!response.ok) {
          setError("Sefer bulunamadı.");
          return;
        }
        setBus((await response.json()) as BusPayload);
      })
      .catch(() => {
        if (!cancelled) setError("Sefer yüklenemedi.");
      });
    return () => {
      cancelled = true;
    };
  }, [busId]);

  const chosen = bus?.seats.filter((seat) => seatIds.includes(seat.id)) ?? [];
  const total = (bus?.price ?? 0) * chosen.length;
  const next = `/buses/${busId}/checkout?seats=${seatIds.join(",")}`;

  async function confirm() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ busId: Number(busId), seatIds }),
      });
      if (response.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent(next)}`;
        return;
      }
      const body = (await response.json()) as { error?: string; bookings?: { id: number }[] };
      if (!response.ok) {
        setError(body.error ?? "Rezervasyon alınamadı.");
        return;
      }
      const ids = (body.bookings ?? []).map((booking) => booking.id).filter((id) => Number.isInteger(id));
      if (ids.length === 0) {
        setError("Rezervasyon alınamadı.");
        return;
      }
      router.push(`/reservations/confirmation?ids=${ids.join(",")}`);
    } catch {
      setError("Rezervasyon alınamadı.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-6 py-10">
      <p className="text-sm font-medium tracking-wide text-[#ff3b30]">Ödeme özeti</p>
      <h1 className="mt-2 text-4xl font-semibold text-[#f4f4f5]">Seçtiğiniz koltuklar</h1>
      {!bus && !error ? <p className="mt-8 text-[#a1a1aa]">Yükleniyor...</p> : null}
      {error ? <p className="mt-6 text-[#ff3b30]">{error}</p> : null}
      {bus ? (
        <div className="mt-8 rounded-3xl border border-[#2a2a2a] bg-[#141414] p-6 shadow-[inset_4px_0_0_0_#e10600]">
          <p className="text-[#a1a1aa]">{bus.name}</p>
          <p className="mt-2 text-2xl font-semibold text-[#f4f4f5]">
            {bus.from} → {bus.to}
          </p>
          <p className="mt-6 text-sm text-[#a1a1aa]">Koltuklar</p>
          <p className="text-lg text-[#f4f4f5]">
            {chosen.map((seat) => seat.number).join(", ") || "Koltuk seçilmedi"}
          </p>
          <p className="mt-6 text-3xl font-semibold text-[#ff3b30]">
            {total.toLocaleString("tr-TR")} ₺
          </p>
          <button
            type="button"
            disabled={chosen.length === 0 || pending}
            onClick={confirm}
            className="mt-8 h-12 rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500] disabled:opacity-60"
          >
            {pending ? "Kaydediliyor..." : "Rezervasyonu tamamla"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
