import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "@prisma/client";
import type { PrismaClientOptions } from "@prisma/client/runtime/client";

export function createPrismaClient(connectionString = process.env.DATABASE_URL, perRequest = false) {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const adapter = new PrismaPg({
    connectionString,
    ...(perRequest ? { max: 2, idleTimeoutMillis: 1_000, connectionTimeoutMillis: 8_000 } : {}),
  });
  if (!perRequest) return new PrismaClient({ adapter });

  // Prisma 6's Node client compiles WASM from disk by default. In Workers the
  // entrypoint supplies Wrangler's precompiled module for the same query compiler.
  const compilerKey = Symbol.for("ayantra.prismaQueryCompiler");
  const queryCompiler = (globalThis as typeof globalThis & {
    [compilerKey]?: WebAssembly.Module;
  })[compilerKey];
  if (!queryCompiler) throw new Error("The Cloudflare Worker is missing Prisma's query compiler");
  const options = {
    adapter,
    __internal: {
      configOverride(config) {
        if (!config.compilerWasm) throw new Error("Prisma did not generate a JavaScript query compiler");
        return {
          ...config,
          compilerWasm: { ...config.compilerWasm, getQueryCompilerWasmModule: async () => queryCompiler },
        };
      },
    },
  } satisfies PrismaClientOptions;
  return new PrismaClient(options as Prisma.PrismaClientOptions);
}
