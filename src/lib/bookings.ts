import { prisma } from "./prisma";

const bookingInclude = {
  seat: {
    include: {
      bus: { include: { route: true } },
    },
  },
} as const;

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

export async function listUserBookings(userId: string, ids?: number[]) {
  const rows = await prisma.booking.findMany({
    where: {
      userId,
      ...(ids && ids.length > 0 ? { id: { in: ids } } : {}),
    },
    include: bookingInclude,
    orderBy: [{ bookingDate: "desc" }, { id: "asc" }],
  });

  return rows.map(toReservation);
}

export function toReservation(
  booking: {
    id: number;
    status: Reservation["status"];
    bookingDate: Date;
    seat: {
      number: string;
      bus: {
        id: number;
        name: string;
        price: number;
        departureDate: Date;
        route: { origin: string; destination: string };
      };
    };
  },
): Reservation {
  return {
    id: booking.id,
    status: booking.status,
    bookingDate: booking.bookingDate.toISOString(),
    seatNumber: booking.seat.number,
    price: booking.seat.bus.price,
    busId: booking.seat.bus.id,
    busName: booking.seat.bus.name,
    from: booking.seat.bus.route.origin,
    to: booking.seat.bus.route.destination,
    departureDate: booking.seat.bus.departureDate.toISOString(),
  };
}

export function parseBookingIds(value: string | undefined) {
  const ids = [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((part) => Number(part))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ];
  return ids.slice(0, 24);
}
