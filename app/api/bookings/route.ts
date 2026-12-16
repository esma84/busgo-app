import { listUserBookings, toReservation } from "@/src/lib/bookings";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { headers } from "next/headers";

class BookingError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function sessionUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export async function GET() {
  const userId = await sessionUserId();
  if (!userId) {
    return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  const bookings = await listUserBookings(userId);
  return Response.json({ bookings });
}

export async function POST(request: Request) {
  const userId = await sessionUserId();
  if (!userId) {
    return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  const body = (await request.json()) as { busId?: number; seatIds?: number[] };
  const busId = Number(body.busId);
  const seatIds = [
    ...new Set((body.seatIds ?? []).filter((id) => Number.isInteger(id) && id > 0)),
  ];
  if (!Number.isInteger(busId) || seatIds.length === 0) {
    return Response.json({ error: "Koltuk seçin" }, { status: 400 });
  }

  try {
    const bookings = await prisma.$transaction(async (tx) => {
      const seats = await tx.seat.findMany({
        where: { id: { in: seatIds }, busId },
      });
      if (seats.length !== seatIds.length) {
        throw new BookingError("Seçilen koltuklar bu sefere ait değil.", 400);
      }

      const createdIds: number[] = [];
      for (const seat of seats) {
        const reserved = await tx.seat.updateMany({
          where: { id: seat.id, busId, isBooked: false },
          data: { isBooked: true },
        });
        if (reserved.count !== 1) {
          throw new BookingError("Bu koltuklardan biri dolu.", 409);
        }

        // Status is stored as text. Prisma's enum write casts to a BookingStatus
        // type that this database does not have, so the insert is explicit SQL.
        const now = new Date();
        const inserted = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO "Booking" ("bookingDate", "status", "userId", "seatId", "createdAt", "updatedAt")
          VALUES (${now}, ${"confirmed"}, ${userId}, ${seat.id}, ${now}, ${now})
          RETURNING id
        `;
        createdIds.push(inserted[0].id);
      }

      const created = await tx.booking.findMany({
        where: { id: { in: createdIds } },
        include: {
          seat: {
            include: {
              bus: { include: { route: true } },
            },
          },
        },
        orderBy: { id: "asc" },
      });
      return created.map(toReservation);
    });

    return Response.json({ bookings });
  } catch (error) {
    if (error instanceof BookingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    return Response.json({ error: "Rezervasyon alınamadı." }, { status: 500 });
  }
}
