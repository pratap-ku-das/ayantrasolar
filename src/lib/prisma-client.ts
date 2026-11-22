import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createPrismaClient(connectionString = process.env.DATABASE_URL, perRequest = false) {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const adapter = new PrismaPg({
    connectionString,
    ...(perRequest ? { max: 2, idleTimeoutMillis: 1_000, connectionTimeoutMillis: 8_000 } : {}),
  });
  return new PrismaClient({ adapter });
}
