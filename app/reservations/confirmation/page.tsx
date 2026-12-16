import { TicketReceipt } from "@/components/ReservationCards";
import { SiteHeader } from "@/components/SiteHeader";
import { listUserBookings, parseBookingIds, type Reservation } from "@/src/lib/bookings";
import { auth } from "@/src/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <Suspense fallback={<p className="px-6 py-16 text-[#a1a1aa]">Bilet hazırlanıyor...</p>}>
        <ConfirmationLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function groupByBus(bookings: Reservation[]) {
  const groups = new Map<number, Reservation[]>();
  for (const booking of bookings) {
    const group = groups.get(booking.busId) ?? [];
    group.push(booking);
    groups.set(booking.busId, group);
  }
  return [...groups.values()];
}

async function ConfirmationLoader({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const query = await searchParams;
  const ids = parseBookingIds(query.ids);
  const next = `/reservations/confirmation?ids=${ids.join(",")}`;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  const bookings = ids.length > 0 ? await listUserBookings(session.user.id, ids) : [];
  const groups = groupByBus(bookings);

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-6 py-10">
      <p className="text-sm font-medium tracking-wide text-[#ff3b30]">Rezervasyon tamam</p>
      <h1 className="mt-2 text-4xl font-semibold text-[#f4f4f5]">Biletiniz hazır</h1>
      <p className="mt-3 text-[#a1a1aa]">
        Koltuklarınız sizin adınıza ayrıldı. Bu sayfayı yenilerseniz bilet kayıttan tekrar gelir.
      </p>
      {groups.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#2a2a2a] bg-[#141414] p-6">
          <p className="text-[#f4f4f5]">Bu rezervasyon bulunamadı.</p>
          <a href="/reservations" className="mt-4 inline-block text-[#ff3b30]">
            Rezervasyonlara git
          </a>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {groups.map((group) => (
            <TicketReceipt key={group[0].busId} bookings={group} />
          ))}
          <a
            href="/reservations"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500]"
          >
            Rezervasyonlarım
          </a>
        </div>
      )}
    </main>
  );
}
