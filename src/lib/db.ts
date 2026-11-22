import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PrismaClient } from "@prisma/client";
import { createPrismaClient } from "./prisma-client";

const globals = globalThis as typeof globalThis & { ayantraPrisma?: PrismaClient };
const requestClients = new WeakMap<object, PrismaClient>();

function workerContext() {
  try {
    return getCloudflareContext();
  } catch {
    return undefined;
  }
}

export function db() {
  const context = workerContext();
  if (context) {
    let client = requestClients.get(context.ctx);
    if (!client) {
      const env = context.env as { DATABASE_URL?: string; HYPERDRIVE?: { connectionString: string } };
      client = createPrismaClient(env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL, true);
      requestClients.set(context.ctx, client);
    }
    return client;
  }
  globals.ayantraPrisma ??= createPrismaClient();
  return globals.ayantraPrisma;
}
