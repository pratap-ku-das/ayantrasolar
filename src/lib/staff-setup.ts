import { createHash } from "node:crypto";

export const setupSettingKey = "firstStaffSetup";
export const setupCodeLifetime = 20 * 60 * 1000;

export function setupCodeDigest(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

export function isSetupCodeCurrent(value?: string) {
  if (!value) return false;
  const [hash, expiration] = value.split(":");
  return /^[a-f0-9]{64}$/.test(hash) && Number(expiration) > Date.now();
}
