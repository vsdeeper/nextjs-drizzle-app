import { NextResponse } from "next/server";
import { verifyEmailToken } from "@/lib/email-verification";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const email = url.searchParams.get("email") ?? "";
  const token = url.searchParams.get("token") ?? "";

  if (!email || !token) {
    return NextResponse.redirect(new URL("/?verify=invalid", url.origin));
  }

  const success = await verifyEmailToken(email, token);
  return NextResponse.redirect(
    new URL(success ? "/?verify=success" : "/?verify=invalid", url.origin),
  );
}
