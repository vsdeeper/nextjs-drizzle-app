import { desc, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { sessionsTable, usersTable } from "@/db/schema";

export async function GET(req: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ message: "Not Found" }, { status: 404 });
  }

  const url = new URL(req.url);
  const verbose = url.searchParams.get("verbose") === "1";
  const session = await auth();
  const now = new Date();
  const cookieStore = await cookies();
  const authCookies = cookieStore
    .getAll()
    .filter((item) => /authjs|next-auth/i.test(item.name))
    .map((item) =>
      verbose
        ? {
            name: item.name,
            value: item.value,
            length: item.value.length,
          }
        : {
            name: item.name,
            // Do not leak full cookie value in non-verbose output.
            valuePreview: `${item.value.slice(0, 8)}...`,
            length: item.value.length,
          },
    );

  const sessionRows = await db
    .select({
      sessionToken: sessionsTable.sessionToken,
      userId: sessionsTable.userId,
      expires: sessionsTable.expires,
      email: usersTable.email,
    })
    .from(sessionsTable)
    .leftJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
    .orderBy(desc(sessionsTable.expires))
    .limit(10);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(sessionsTable);

  return NextResponse.json({
    env: process.env.NODE_ENV,
    now: now.toISOString(),
    verbose,
    authResult: session,
    authCookies,
    sessionTableCount: count,
    recentSessions: sessionRows.map((item) =>
      verbose
        ? {
            ...item,
            expiresAtIso: item.expires ? new Date(item.expires).toISOString() : null,
            isExpired: typeof item.expires === "number" ? item.expires <= now.getTime() : null,
          }
        : item,
    ),
  });
}
