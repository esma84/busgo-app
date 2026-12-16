import { prisma } from "@/src/lib/prisma";
import { isSearchDateAllowed } from "@/src/lib/search-date";
import { z } from "zod";

const searchQuerySchema = z.object({
  from: z.string().trim().min(1),
  to: z.string().trim().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => isSearchDateAllowed(value), {
      message: "Tarih bugün ile bir ay sonrası arasında olmalı.",
    }),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    date: searchParams.get("date") ?? "",
  });
  if (!parsed.success) {
    const dateError = parsed.error.issues.find((issue) => issue.path[0] === "date");
    return Response.json(
      {
        error:
          dateError?.message ?? "from, to, and date are required",
      },
      { status: 400 },
    );
  }

  const { from, to, date } = parsed.data;
  const start = new Date(`${date}T00:00:00.000Z`);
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
