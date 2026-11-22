import handler from "./.open-next/worker.js";
import prismaQueryCompiler from "./node_modules/.prisma/client/query_compiler_bg.wasm";

// Wrangler imports this as a WebAssembly.Module before the Next.js handler runs.
globalThis[Symbol.for("ayantra.prismaQueryCompiler")] = prismaQueryCompiler;

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
export default handler;
