import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// OpenNext embeds Next.js env files in its deployed bundle.
const nextEnvFiles = [
  ".env", ".env.local", ".env.development", ".env.development.local",
  ".env.production", ".env.production.local", ".env.test", ".env.test.local",
];
if (nextEnvFiles.some(file => existsSync(new URL(`../${file}`, import.meta.url)))) {
  throw new Error("Build Workers from a checkout without .env files. Use Worker secrets in production and .dev.vars for local Worker preview.");
}

const adapter = new URL("../node_modules/@opennextjs/cloudflare/", import.meta.url);
const { bin } = JSON.parse(readFileSync(new URL("package.json", adapter), "utf8"));
const cli = fileURLToPath(new URL(bin["opennextjs-cloudflare"], adapter));
const result = spawnSync(process.execPath, [cli, "build"], {
  env: { ...process.env, CLOUDFLARE_BUILD: "1", NEXT_TELEMETRY_DISABLED: "1" },
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
