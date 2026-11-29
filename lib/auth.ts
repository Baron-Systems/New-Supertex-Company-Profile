import "server-only";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "nst_admin";
const SESSION_DAYS = 7;
const MAX_FAILED = 5;
const WINDOW_MS = 15 * 60 * 1000;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters).");
  return new TextEncoder().encode(s);
}

/** ADMIN_PASSWORD_HASH holds a base64-encoded bcrypt hash (base64 avoids `$` expansion in .env files). */
function passwordHash() {
  const b64 = process.env.ADMIN_PASSWORD_HASH;
  if (!b64) throw new Error("ADMIN_PASSWORD_HASH is not set. Run: npm run hash-password -- \"<password>\"");
  return Buffer.from(b64, "base64").toString("utf8");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function isRateLimited(ip: string) {
  const since = new Date(Date.now() - WINDOW_MS);
  const n = await db.loginAttempt.count({ where: { ip, createdAt: { gt: since } } });
  return n >= MAX_FAILED;
}

export async function recordFailure(ip: string) {
  await db.loginAttempt.create({ data: { ip } });
  // keep the table small
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } });
}

export async function clearFailures(ip: string) {
  await db.loginAttempt.deleteMany({ where: { ip } });
}

export async function checkCredentials(user: string, password: string) {
  const expectedUser = process.env.ADMIN_USER || "admin";
  const passOk = await bcrypt.compare(password, passwordHash()); // always run, to keep timing uniform
  return safeEqual(user, expectedUser) && passOk;
}

export async function startSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
