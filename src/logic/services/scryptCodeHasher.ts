import { randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { CodeVerifier } from "../interfaces/codeVerifier.js";

const scryptAsync = promisify(scrypt);
const saltBytes = 16;
const hashBytes = 32;

export class ScryptCodeHasher implements CodeVerifier {
  hash(code: string): string {
    const salt = randomBytes(saltBytes);
    return `${salt.toString("hex")}:${scryptSync(code, salt, hashBytes).toString("hex")}`;
  }

  async matches(code: string, storedHash: string): Promise<boolean> {
    const [salt, hash] = storedHash.split(":");
    if (salt === undefined || hash === undefined) {
      throw new Error("A stored code hash does not have the form salt:hash.");
    }
    const expected = Buffer.from(hash, "hex");
    const actual = await scryptAsync(code, Buffer.from(salt, "hex"), expected.length);
    return Buffer.isBuffer(actual) && timingSafeEqual(actual, expected);
  }
}
