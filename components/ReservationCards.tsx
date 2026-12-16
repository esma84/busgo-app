import type { Reservation } from "@/src/lib/bookings";

export function formatWhen(value: string) {
  return new Date(value).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function statusLabel(status: Reservation["status"]) {
  if (status === "confirmed") return "Onaylandı";
  if (status === "cancelled") return "İptal";
  return "Beklemede";
}

function money(value: number) {
  return `${value.toLocaleString("tr-TR")} ₺`;
}

export function TicketReceipt({ bookings }: { bookings: Reservation[] }) {
  const first = bookings[0];
  if (!first) return null;
  const seats = [...bookings].sort(
    (a, b) => Number(a.seatNumber) - Number(b.seatNumber) || a.seatNumber.localeCompare(b.seatNumber),
  );
  const total = seats.reduce((sum, booking) => sum + booking.price, 0);

  return (
    <article className="overflow-hidden rounded-3xl border border-[#2a2a2a] bg-[#141414] shadow-[inset_4px_0_0_0_#e10600]">
      <div className="border-b border-dashed border-[#2a2a2a] px-6 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#ff3b30]">BUSGO BİLET</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#f4f4f5]">
              {first.from}
              <span className="mx-2 text-[#a1a1aa]">→</span>
              {first.to}
            </h2>
          </div>
          <p className="rounded-full border border-[#e10600] px-3 py-1 text-xs font-medium text-[#ff3b30]">
            {statusLabel(first.status)}
          </p>
        </div>
        <p className="mt-4 text-[#a1a1aa]">{formatWhen(first.departureDate)} UTC</p>
        <p className="mt-1 text-[#f4f4f5]">{first.busName}</p>
      </div>
      <dl className="grid gap-5 px-6 py-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-[#a1a1aa]">Koltuklar</dt>
          <dd className="mt-1 text-2xl font-semibold text-[#f4f4f5]">
            {seats.map((booking) => booking.seatNumber).join(", ")}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-[#a1a1aa]">Yolcu</dt>
          <dd className="mt-1 text-2xl font-semibold text-[#f4f4f5]">{seats.length}</dd>
        </div>
        <div>
          <dt className="text-sm text-[#a1a1aa]">Rezervasyon no</dt>
          <dd className="mt-1 text-[#f4f4f5]">{seats.map((booking) => `#${booking.id}`).join(", ")}</dd>
        </div>
        <div>
          <dt className="text-sm text-[#a1a1aa]">Düzenlenme</dt>
          <dd className="mt-1 text-[#f4f4f5]">{formatWhen(first.bookingDate)}</dd>
        </div>
      </dl>
      <div className="flex items-end justify-between border-t border-[#2a2a2a] px-6 py-6">
        <p className="text-sm text-[#a1a1aa]">Toplam</p>
        <p className="text-3xl font-semibold text-[#ff3b30]">{money(total)}</p>
      </div>
    </article>
  );
}

export function ReservationRow({ booking }: { booking: Reservation }) {
  return (
    <article className="rounded-3xl border border-[#2a2a2a] bg-[#141414] p-5 shadow-[inset_4px_0_0_0_#e10600]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#ff3b30]">{booking.busName}</p>
          <h2 className="mt-1 text-xl font-semibold text-[#f4f4f5]">
            {booking.from}
            <span className="mx-2 text-[#a1a1aa]">→</span>
            {booking.to}
          </h2>
        </div>
        <p className="rounded-full border border-[#e10600] px-3 py-1 text-xs font-medium text-[#ff3b30]">
          {statusLabel(booking.status)}
        </p>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-[#a1a1aa]">Koltuk</dt>
          <dd className="mt-1 text-lg font-medium text-[#f4f4f5]">{booking.seatNumber}</dd>
        </div>
        <div>
          <dt className="text-[#a1a1aa]">Tarih</dt>
          <dd className="mt-1 text-[#f4f4f5]">{formatWhen(booking.departureDate)} UTC</dd>
        </div>
        <div>
          <dt className="text-[#a1a1aa]">Ücret</dt>
          <dd className="mt-1 text-[#f4f4f5]">{money(booking.price)}</dd>
        </div>
        <div>
          <dt className="text-[#a1a1aa]">Kayıt</dt>
          <dd className="mt-1 text-[#f4f4f5]">#{booking.id}</dd>
        </div>
      </dl>
    </article>
  );
}
