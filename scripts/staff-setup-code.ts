import "dotenv/config";
import { randomBytes } from "node:crypto";
import { createPrismaClient } from "../src/lib/prisma-client";
import { setupCodeDigest, setupCodeLifetime, setupSettingKey } from "../src/lib/staff-setup";

const db = createPrismaClient();
async function main() {
  if (await db.staff.count({ where: { role: "ADMIN" } })) {
    console.error("An administrator already exists. Use Settings → Staff accounts for additional users.");
    process.exitCode = 1;
    return;
  }
  const code = randomBytes(24).toString("base64url");
  const value = `${setupCodeDigest(code)}:${Date.now() + setupCodeLifetime}`;
  await db.setting.upsert({ where: { key: setupSettingKey }, create: { key: setupSettingKey, value }, update: { value } });
  console.log("Open /admin/setup on the AYANTRA website and enter this one-time code.");
  console.log(`Setup code (expires in 20 minutes): ${code}`);
}

main().catch(() => {
  console.error("Could not generate the setup code. Check the database configuration.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
