import "dotenv/config";
import { prisma } from "../src/lib/prisma";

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
  for (const trip of trips) {
    const existing = await prisma.bus.findFirst({
      where: { name: trip.name, departureDate: trip.departureDate },
    });
    if (existing) {
      console.log(`Already seeded: ${trip.name}`);
      continue;
    }

    let route = await prisma.route.findFirst({
      where: { origin: trip.origin, destination: trip.destination },
    });
    if (!route) {
      route = await prisma.route.create({
        data: { origin: trip.origin, destination: trip.destination },
      });
    }

    await prisma.bus.create({
      data: {
        name: trip.name,
        departureDate: trip.departureDate,
        price: trip.price,
        routeId: route.id,
        seats: {
          create: Array.from({ length: 12 }, (_, index) => {
            const number = String(index + 1);
            return { number, isBooked: trip.booked.includes(number) };
          }),
        },
      },
    });
    console.log(`Seeded ${trip.name}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
