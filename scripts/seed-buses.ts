import "dotenv/config";
import { createBookings } from "../src/lib/booking-request";
import { prisma } from "../src/lib/prisma";
import type { Prisma } from "../src/generated/prisma/client";

const trips = [
  {
    name: "BusGo Morning",
    origin: "Istanbul",
    destination: "Ankara",
    departureDate: new Date("2026-12-20T08:00:00.000Z"),
    price: 750,
    booked: ["1", "2", "5"],
  },
  {
    name: "BusGo Evening",
    origin: "Istanbul",
    destination: "Ankara",
    departureDate: new Date("2026-12-20T18:30:00.000Z"),
    price: 620,
    booked: ["3"],
  },
];

async function main() {
  const email = process.env.SEED_DEMO_EMAIL ?? "demo@busgo.app";
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(
      `Demo user ${email} is missing. Set SEED_DEMO_PASSWORD and run npm run seed:demo first.`,
    );
  }

  for (const trip of trips) {
    const existing = await prisma.bus.findFirst({
      where: { name: trip.name, departureDate: trip.departureDate },
    });
    const bus =
      existing ??
      (await (async () => {
        let route = await prisma.route.findFirst({
          where: { origin: trip.origin, destination: trip.destination },
        });
        if (!route) {
          route = await prisma.route.create({
            data: { origin: trip.origin, destination: trip.destination },
          });
        }

        const created = await prisma.bus.create({
          data: {
            name: trip.name,
            departureDate: trip.departureDate,
            price: trip.price,
            routeId: route.id,
            seats: {
              create: Array.from({ length: 12 }, (_, index) => ({
                number: String(index + 1),
                isBooked: false,
              })),
            },
          },
        });
        console.log(`Seeded ${trip.name}`);
        return created;
      })());

    await ensureBookedSeats(bus.id, trip.booked, trip.price, user.id);
  }
}

async function ensureBookedSeats(
  busId: number,
  numbers: string[],
  price: number,
  userId: string,
) {
  const seats = await prisma.seat.findMany({
    where: { busId, number: { in: numbers } },
  });
  if (seats.length !== numbers.length) {
    throw new Error(`Bus ${busId} is missing one of the seeded seats.`);
  }

  const seatIds: number[] = [];
  for (const seat of seats) {
    const booking = await prisma.booking.findFirst({
      where: { seatId: seat.id, status: { not: "cancelled" } },
    });
    if (booking) continue;
    if (seat.isBooked) {
      await prisma.seat.update({
        where: { id: seat.id },
        data: { isBooked: false },
      });
    }
    seatIds.push(seat.id);
  }

  if (seatIds.length === 0) return;

  await prisma.bus.update({ where: { id: busId }, data: { price } });
  await prisma.$transaction((tx) =>
    createBookings(asBookingTx(tx), { userId, busId, seatIds }),
  );
  console.log(`Reserved ${seatIds.length} seats on bus ${busId}`);
}

function asBookingTx(tx: Prisma.TransactionClient) {
  return {
    bus: {
      findUnique: (args: { where: { id: number } }) => tx.bus.findUnique(args),
    },
    seat: {
      findMany: (args: { where: { id: { in: number[] }; busId: number } }) =>
        tx.seat.findMany(args),
      updateMany: (args: {
        where: { id: number; busId: number; isBooked: false };
        data: { isBooked: true };
      }) => tx.seat.updateMany(args),
    },
    $queryRaw: <T>(query: TemplateStringsArray, ...values: unknown[]) =>
      tx.$queryRaw<T>(query, ...values),
    booking: {
      findMany: (args: {
        where: { id: { in: number[] } };
        include: {
          seat: { include: { bus: { include: { route: true } } } };
        };
        orderBy: { id: "asc" };
      }) => tx.booking.findMany(args),
    },
  };
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
