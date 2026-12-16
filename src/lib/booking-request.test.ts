import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BookingError,
  bookingRequestSchema,
  bookingsWhere,
  createBookings,
  type BookingTx,
} from "./booking-request";

describe("booking request", () => {
  it("rejects an empty seat list", () => {
    const parsed = bookingRequestSchema.safeParse({ busId: 1, seatIds: [] });
    assert.equal(parsed.success, false);
  });

  it("rejects more than 24 seats", () => {
    const seatIds = Array.from({ length: 25 }, (_, index) => index + 1);
    const parsed = bookingRequestSchema.safeParse({ busId: 1, seatIds });
    assert.equal(parsed.success, false);
  });

  it("rejects a non-numeric body", () => {
    const parsed = bookingRequestSchema.safeParse({ busId: "1", seatIds: ["2"] });
    assert.equal(parsed.success, false);
  });
});

describe("bookingsWhere", () => {
  it("keeps the query on the signed-in user", () => {
    const where = bookingsWhere("user-a", [4, 9]);
    assert.equal(where.userId, "user-a");
    assert.deepEqual(where.id, { in: [4, 9] });
    assert.notEqual(where.userId, "user-b");
  });
});

describe("createBookings", () => {
  it("stores the bus price and the signed-in user", async () => {
    const tx = fakeTx({ booked: new Set() });
    const bookings = await createBookings(tx, {
      userId: "user-a",
      busId: 7,
      seatIds: [1],
    });
    assert.equal(bookings[0]?.price, 750);
    assert.equal(tx.inserts[0]?.userId, "user-a");
    assert.equal(tx.inserts[0]?.price, 750);
  });

  it("returns 409 when a seat is already taken", async () => {
    const tx = fakeTx({ booked: new Set([1]) });
    await assert.rejects(
      () => createBookings(tx, { userId: "user-b", busId: 7, seatIds: [1] }),
      (error: unknown) => {
        assert.ok(error instanceof BookingError);
        assert.equal(error.status, 409);
        return true;
      },
    );
    assert.equal(tx.inserts.length, 0);
  });
});

function fakeTx(options: { booked: Set<number> }): BookingTx & {
  inserts: { userId: string; seatId: number; price: number }[];
} {
  const inserts: { userId: string; seatId: number; price: number }[] = [];
  const seats = new Map<number, { number: string; isBooked: boolean }>([
    [1, { number: "1", isBooked: options.booked.has(1) }],
    [2, { number: "2", isBooked: options.booked.has(2) }],
  ]);

  const tx: BookingTx = {
    bus: {
      async findUnique() {
        return { id: 7, price: 750 };
      },
    },
    seat: {
      async findMany(args) {
        return args.where.id.in
          .filter((id) => seats.has(id))
          .map((id) => ({ id }));
      },
      async updateMany(args) {
        const seat = seats.get(args.where.id);
        if (!seat || seat.isBooked) return { count: 0 };
        seat.isBooked = true;
        return { count: 1 };
      },
    },
    async $queryRaw<T>(_query: TemplateStringsArray, ...values: unknown[]): Promise<T> {
      const id = inserts.length + 1;
      const userId = values[2];
      const seatId = values[3];
      const price = values[4];
      if (typeof userId !== "string" || typeof seatId !== "number" || typeof price !== "number") {
        throw new Error("unexpected insert values");
      }
      inserts.push({ userId, seatId, price });
      return [{ id }] as T;
    },
    booking: {
      async findMany(args) {
        return args.where.id.in.map((id) => {
          const insert = inserts[id - 1];
          if (!insert) throw new Error("missing insert");
          const seat = seats.get(insert.seatId);
          if (!seat) throw new Error("missing seat");
          return {
            id,
            status: "confirmed" as const,
            bookingDate: new Date("2026-12-16T08:00:00.000Z"),
            price: insert.price,
            seat: {
              number: seat.number,
              bus: {
                id: 7,
                name: "BusGo Morning",
                departureDate: new Date("2026-12-20T08:00:00.000Z"),
                route: { origin: "Istanbul", destination: "Ankara" },
              },
            },
          };
        });
      },
    },
  };

  return Object.assign(tx, { inserts });
}
