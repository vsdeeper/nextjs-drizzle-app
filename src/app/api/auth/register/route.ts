import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { createAndSendVerificationToken } from "@/lib/email-verification";

type RegisterPayload = {
  name?: string;
  email?: string;
  password?: string;
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPassword(password: string): boolean {
  return (
    password.length >= 6 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z\d]/.test(password)
  );
}

export async function POST(req: Request) {
  let body: RegisterPayload;
  try {
    body = (await req.json()) as RegisterPayload;
  } catch {
    return NextResponse.json({ message: "请求体不是合法 JSON" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ message: "邮箱和密码为必填项" }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ message: "邮箱格式不正确" }, { status: 400 });
  }

  if (!isValidPassword(password)) {
    return NextResponse.json(
      { message: "密码至少 6 位，且需包含英文、数字和特殊字符" },
      { status: 400 },
    );
  }

  const existingUser = await db.query.usersTable.findFirst({
    where: eq(usersTable.email, email),
  });

  if (existingUser) {
    return NextResponse.json({ message: "该邮箱已注册" }, { status: 409 });
  }

  const passwordHash = await hash(password, 12);

  await db.insert(usersTable).values({
    name: name || email.split("@")[0],
    email,
    passwordHash,
  });

  const { mailSent, verifyUrl } = await createAndSendVerificationToken(email);

  return NextResponse.json(
    {
      message: mailSent
        ? "注册成功，请检查邮箱并完成验证后再登录"
        : "注册成功，未配置 SMTP，验证链接已输出到服务端日志",
      verifyUrl: process.env.NODE_ENV === "development" ? verifyUrl : undefined,
    },
    { status: 201 },
  );
}
