import { bookingsWhere, toReservation } from "./booking-request";
import { prisma } from "./prisma";

export { parseBookingIds } from "./booking-ids";
export type { Reservation } from "./booking-request";

export async function listUserBookings(userId: string, ids?: number[]) {
  const rows = await prisma.booking.findMany({
    where: bookingsWhere(userId, ids),
    include: {
      seat: {
        include: {
          bus: { include: { route: true } },
        },
      },
    },
    orderBy: [{ bookingDate: "desc" }, { id: "asc" }],
  });

  return rows.map(toReservation);
}
