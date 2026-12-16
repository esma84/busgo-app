import { prisma } from "@/src/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";
  const date = searchParams.get("date")?.trim() ?? "";

  if (!from || !to || !date) {
    return Response.json(
      { error: "from, to, and date are required" },
      { status: 400 },
    );
  }

  const start = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    return Response.json({ error: "date must be YYYY-MM-DD" }, { status: 400 });
  }
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  const buses = await prisma.bus.findMany({
    where: {
      departureDate: { gte: start, lt: end },
      route: {
        origin: { equals: from, mode: "insensitive" },
        destination: { equals: to, mode: "insensitive" },
      },
    },
    include: { route: true, seats: true },
    orderBy: { departureDate: "asc" },
  });

  return Response.json({
    buses: buses.map((bus) => ({
      id: bus.id,
      name: bus.name,
      from: bus.route.origin,
      to: bus.route.destination,
      departureDate: bus.departureDate,
      price: bus.price,
      seatsLeft: bus.seats.filter((seat) => !seat.isBooked).length,
    })),
  });
}
