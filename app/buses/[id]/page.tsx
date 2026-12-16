import { SeatMap } from "@/components/SeatMap";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default function BusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <Suspense
        fallback={<p className="px-6 py-16 text-[#a1a1aa]">Koltuklar yükleniyor...</p>}
      >
        <BusSeats params={params} />
      </Suspense>
    </div>
  );
}

async function BusSeats({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const busId = Number(id);
  if (!Number.isInteger(busId)) notFound();

  const bus = await prisma.bus.findUnique({
    where: { id: busId },
    include: {
      route: true,
      seats: { orderBy: { id: "asc" } },
    },
  });

  if (!bus) notFound();

  const when = bus.departureDate.toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-10 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit rounded-3xl border border-[#2a2a2a] bg-[#141414] p-6 shadow-[inset_4px_0_0_0_#e10600]">
        <p className="text-sm text-[#ff3b30]">{bus.name}</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#f4f4f5]">
          {bus.route.origin}
          <span className="mx-2 text-[#a1a1aa]">→</span>
          {bus.route.destination}
        </h1>
        <p className="mt-3 text-[#a1a1aa]">{when} UTC</p>
        <p className="mt-6 text-sm text-[#a1a1aa]">Koltuk başı</p>
        <p className="text-3xl font-semibold text-[#f4f4f5]">
          {bus.price.toLocaleString("tr-TR")} ₺
        </p>
      </aside>
      <SeatMap
        busId={bus.id}
        price={bus.price}
        seats={bus.seats.map((seat) => ({
          id: seat.id,
          number: seat.number,
          isBooked: seat.isBooked,
        }))}
      />
    </div>
  );
}
