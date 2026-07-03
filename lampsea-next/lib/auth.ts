import crypto from "crypto";
import { JWTPayload } from "@/types";

const JWT_SECRET =
  process.env.JWT_SECRET || "lampsea-forum-secret-key-2024-fixed-v1";
const TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7天

function base64urlEncode(data: object): string {
  return Buffer.from(JSON.stringify(data)).toString("base64url");
}

function base64urlDecode(str: string): unknown {
  return JSON.parse(Buffer.from(str, "base64url").toString());
}

export function generateToken(userId: string, username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload: JWTPayload = {
    userId,
    username,
    iat: now,
    exp: now + TOKEN_EXPIRY,
  };

  const encodedHeader = base64urlEncode(header);
  const encodedPayload = base64urlEncode(payload);
  const signingInput = encodedHeader + "." + encodedPayload;
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(signingInput)
    .digest("base64url");

  return signingInput + "." + signature;
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const signingInput = encodedHeader + "." + encodedPayload;
    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(signingInput)
      .digest("base64url");

    if (signature !== expectedSignature) return null;

    const payload = base64urlDecode(encodedPayload) as JWTPayload;

    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha256")
    .toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    const verifyHash = crypto
      .pbkdf2Sync(password, salt, 100000, 64, "sha256")
      .toString("hex");
    return hash === verifyHash;
  } catch {
    return false;
  }
}

export function generateId(): string {
  return crypto.randomUUID();
}
