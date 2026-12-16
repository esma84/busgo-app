import { prisma } from "@/src/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const busId = Number(id);
  if (!Number.isInteger(busId)) {
    return Response.json({ error: "Invalid bus id" }, { status: 400 });
  }

  const bus = await prisma.bus.findUnique({
    where: { id: busId },
    include: {
      route: true,
      seats: { orderBy: { id: "asc" } },
    },
  });

  if (!bus) {
    return Response.json({ error: "Bus not found" }, { status: 404 });
  }

  return Response.json({
    id: bus.id,
    name: bus.name,
    from: bus.route.origin,
    to: bus.route.destination,
    departureDate: bus.departureDate,
    price: bus.price,
    seats: bus.seats.map((seat) => ({
      id: seat.id,
      number: seat.number,
      isBooked: seat.isBooked,
    })),
  });
}
