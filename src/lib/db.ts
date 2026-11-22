import { PrismaClient } from "@prisma/client";
const globals = globalThis as typeof globalThis & { ayantraPrisma?: PrismaClient };
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  globals.ayantraPrisma ??= new PrismaClient();
  return globals.ayantraPrisma;
}
