import { randomBytes } from "node:crypto";
import nodemailer from "nodemailer";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { usersTable, verificationTokensTable } from "@/db/schema";

const VERIFICATION_EXPIRES_MS = 1000 * 60 * 30;

function getBaseUrl(): string {
  return process.env.AUTH_URL ?? "http://localhost:3000";
}

function buildVerifyUrl(email: string, token: string): string {
  const url = new URL("/api/auth/verify-email", getBaseUrl());
  url.searchParams.set("email", email);
  url.searchParams.set("token", token);
  return url.toString();
}

async function sendMail(to: string, verifyUrl: string): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM ?? "no-reply@example.com";

  if (!host || !port || !user || !pass) {
    console.info(`[auth] verification link for ${to}: ${verifyUrl}`);
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: "请验证你的邮箱",
    text: `请在 30 分钟内点击以下链接完成邮箱验证：\n${verifyUrl}`,
    html: `<p>请在 30 分钟内点击以下链接完成邮箱验证：</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  return true;
}

export async function createAndSendVerificationToken(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + VERIFICATION_EXPIRES_MS);

  await db
    .delete(verificationTokensTable)
    .where(eq(verificationTokensTable.identifier, normalizedEmail));

  await db.insert(verificationTokensTable).values({
    identifier: normalizedEmail,
    token,
    expires,
  });

  const verifyUrl = buildVerifyUrl(normalizedEmail, token);
  const mailSent = await sendMail(normalizedEmail, verifyUrl);

  return { mailSent, verifyUrl };
}

export async function verifyEmailToken(email: string, token: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const now = new Date();

  const existingToken = await db.query.verificationTokensTable.findFirst({
    where: and(
      eq(verificationTokensTable.identifier, normalizedEmail),
      eq(verificationTokensTable.token, token),
      gt(verificationTokensTable.expires, now),
    ),
  });

  if (!existingToken) {
    return false;
  }

  await db
    .update(usersTable)
    .set({ emailVerified: new Date() })
    .where(eq(usersTable.email, normalizedEmail));

  await db
    .delete(verificationTokensTable)
    .where(
      and(
        eq(verificationTokensTable.identifier, normalizedEmail),
        eq(verificationTokensTable.token, token),
      ),
    );

  return true;
}
