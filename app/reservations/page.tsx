import { ReservationRow } from "@/components/ReservationCards";
import { SiteHeader } from "@/components/SiteHeader";
import { listUserBookings } from "@/src/lib/bookings";
import { auth } from "@/src/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default function ReservationsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <Suspense fallback={<p className="px-6 py-16 text-[#a1a1aa]">Rezervasyonlar yükleniyor...</p>}>
        <ReservationsLoader />
      </Suspense>
    </div>
  );
}

async function ReservationsLoader() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/reservations");

  const bookings = await listUserBookings(session.user.id);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <p className="text-sm font-medium tracking-wide text-[#ff3b30]">Hesabınız</p>
      <h1 className="mt-2 text-4xl font-semibold text-[#f4f4f5]">Rezervasyonlar</h1>
      {bookings.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#2a2a2a] bg-[#141414] p-8">
          <p className="text-lg text-[#f4f4f5]">Henüz rezervasyonunuz yok.</p>
          <p className="mt-2 text-[#a1a1aa]">Bir sefer seçip koltuk ayırdığınızda biletiniz burada görünür.</p>
          <a
            href="/search"
            className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500]"
          >
            Sefer ara
          </a>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {bookings.map((booking) => (
            <ReservationRow key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </main>
  );
}
