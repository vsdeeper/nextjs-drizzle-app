import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { createAndSendVerificationToken } from "@/lib/email-verification";

type VerifyRequestPayload = {
  email?: string;
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  let body: VerifyRequestPayload;
  try {
    body = (await req.json()) as VerifyRequestPayload;
  } catch {
    return NextResponse.json({ message: "请求体不是合法 JSON" }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!email || !isValidEmail(email)) {
    return NextResponse.json({ message: "邮箱格式不正确" }, { status: 400 });
  }

  const verifiedUser = await db.query.usersTable.findFirst({
    where: eq(usersTable.email, email),
    columns: { id: true, emailVerified: true },
  });

  if (!verifiedUser) {
    return NextResponse.json({ message: "该邮箱未注册" }, { status: 404 });
  }

  if (verifiedUser.emailVerified) {
    return NextResponse.json({ message: "该邮箱已完成验证" }, { status: 200 });
  }

  const { mailSent, verifyUrl } = await createAndSendVerificationToken(email);
  return NextResponse.json(
    {
      message: mailSent ? "验证邮件已发送" : "未配置 SMTP，验证链接已输出到服务端日志",
      verifyUrl: process.env.NODE_ENV === "development" ? verifyUrl : undefined,
    },
    { status: 200 },
  );
}
