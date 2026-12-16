import "dotenv/config";
import { auth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

const email = process.env.SEED_DEMO_EMAIL ?? "demo@busgo.app";
const password = process.env.SEED_DEMO_PASSWORD;
const name = "Demo Rider";

async function main() {
  if (!password || password.length < 12) {
    throw new Error(
      "SEED_DEMO_PASSWORD must be set to a password of at least 12 characters.",
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Demo user already exists: ${email}`);
    return;
  }

  await auth.api.signUpEmail({
    body: { email, password, name },
  });
  console.log(`Created demo user ${email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
