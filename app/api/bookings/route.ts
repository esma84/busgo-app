import { auth } from "@/src/lib/auth";
import {
  BookingError,
  bookingRequestSchema,
  createBookings,
  type BookingTx,
} from "@/src/lib/booking-request";
import { listUserBookings } from "@/src/lib/bookings";
import { prisma } from "@/src/lib/prisma";
import { headers } from "next/headers";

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

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const parsed = bookingRequestSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "Koltuk seçin" }, { status: 400 });
  }

  try {
    const bookings = await prisma.$transaction((tx) =>
      createBookings(asBookingTx(tx), {
        userId,
        busId: parsed.data.busId,
        seatIds: parsed.data.seatIds,
      }),
    );

    return Response.json({ bookings });
  } catch (error) {
    if (error instanceof BookingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    return Response.json({ error: "Rezervasyon alınamadı." }, { status: 500 });
  }
}

function asBookingTx(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]): BookingTx {
  return {
    bus: {
      findUnique: (args) => tx.bus.findUnique(args),
    },
    seat: {
      findMany: (args) => tx.seat.findMany(args),
      updateMany: (args) => tx.seat.updateMany(args),
    },
    $queryRaw: (query, ...values) => tx.$queryRaw(query, ...values),
    booking: {
      findMany: (args) => tx.booking.findMany(args),
    },
  };
}
