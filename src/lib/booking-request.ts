import { z } from "zod";

export const MAX_SEATS_PER_BOOKING = 24;

export class BookingError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const bookingRequestSchema = z.object({
  busId: z.number().int().positive(),
  seatIds: z
    .array(z.number().int().positive())
    .min(1)
    .max(MAX_SEATS_PER_BOOKING)
    .transform((ids) => [...new Set(ids)]),
});

export type Reservation = {
  id: number;
  status: "pending" | "confirmed" | "cancelled";
  bookingDate: string;
  seatNumber: string;
  price: number;
  busId: number;
  busName: string;
  from: string;
  to: string;
  departureDate: string;
};

const bookingInclude = {
  seat: {
    include: {
      bus: { include: { route: true } },
    },
  },
} as const;

type StoredBooking = {
  id: number;
  status: Reservation["status"];
  bookingDate: Date;
  price: number;
  seat: {
    number: string;
    bus: {
      id: number;
      name: string;
      departureDate: Date;
      route: { origin: string; destination: string };
    };
  };
};

export type BookingTx = {
  bus: {
    findUnique(args: {
      where: { id: number };
    }): Promise<{ id: number; price: number } | null>;
  };
  seat: {
    findMany(args: {
      where: { id: { in: number[] }; busId: number };
    }): Promise<{ id: number }[]>;
    updateMany(args: {
      where: { id: number; busId: number; isBooked: false };
      data: { isBooked: true };
    }): Promise<{ count: number }>;
  };
  $queryRaw<T>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>;
  booking: {
    findMany(args: {
      where: { id: { in: number[] } };
      include: typeof bookingInclude;
      orderBy: { id: "asc" };
    }): Promise<StoredBooking[]>;
  };
};

export function bookingsWhere(userId: string, ids?: number[]) {
  return {
    userId,
    ...(ids && ids.length > 0 ? { id: { in: ids } } : {}),
  };
}

export function toReservation(booking: StoredBooking): Reservation {
  return {
    id: booking.id,
    status: booking.status,
    bookingDate: booking.bookingDate.toISOString(),
    seatNumber: booking.seat.number,
    price: booking.price,
    busId: booking.seat.bus.id,
    busName: booking.seat.bus.name,
    from: booking.seat.bus.route.origin,
    to: booking.seat.bus.route.destination,
    departureDate: booking.seat.bus.departureDate.toISOString(),
  };
}

export async function createBookings(
  tx: BookingTx,
  input: { userId: string; busId: number; seatIds: number[] },
): Promise<Reservation[]> {
  const bus = await tx.bus.findUnique({ where: { id: input.busId } });
  if (!bus) {
    throw new BookingError("Sefer bulunamadı.", 404);
  }

  const seats = await tx.seat.findMany({
    where: { id: { in: input.seatIds }, busId: input.busId },
  });
  if (seats.length !== input.seatIds.length) {
    throw new BookingError("Seçilen koltuklar bu sefere ait değil.", 400);
  }

  const price = bus.price;
  const createdIds: number[] = [];
  for (const seat of seats) {
    const reserved = await tx.seat.updateMany({
      where: { id: seat.id, busId: input.busId, isBooked: false },
      data: { isBooked: true },
    });
    if (reserved.count !== 1) {
      throw new BookingError("Bu koltuklardan biri dolu.", 409);
    }

    const now = new Date();
    const inserted = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO "Booking" ("bookingDate", "status", "userId", "seatId", "price", "createdAt", "updatedAt")
      VALUES (${now}, ${"confirmed"}, ${input.userId}, ${seat.id}, ${price}, ${now}, ${now})
      RETURNING id
    `;
    const created = inserted[0];
    if (!created) {
      throw new BookingError("Rezervasyon alınamadı.", 500);
    }
    createdIds.push(created.id);
  }

  const created = await tx.booking.findMany({
    where: { id: { in: createdIds } },
    include: bookingInclude,
    orderBy: { id: "asc" },
  });
  return created.map(toReservation);
}
