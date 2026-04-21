"use client";

import { GithubOutlined, UserOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Space,
  Tabs,
  Typography,
  message,
} from "antd";
import { useSearchParams } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";

const { Title, Paragraph, Text } = Typography;
const passwordHint = "不少于 6 位，且包含英文、数字和特殊字符";
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{6,}$/;

export function HomeContent({ showSetupHint }: { showSetupHint: boolean }) {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const [loginForm] = Form.useForm<{ email: string; password: string }>();
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);
  const [isRegisterSubmitting, setIsRegisterSubmitting] = useState(false);
  const [isResendingVerifyMail, setIsResendingVerifyMail] = useState(false);

  const verifyStatus = searchParams.get("verify");
  const authError = searchParams.get("error");

  const handleCredentialsLogin = async (values: {
    email: string;
    password: string;
  }) => {
    setIsLoginSubmitting(true);
    try {
      const result = await signIn("credentials", {
        email: values.email.trim().toLowerCase(),
        password: values.password,
        redirect: false,
        callbackUrl: "/",
      });
      if (result?.error) {
        message.error("登录失败，请确认邮箱已验证且账号密码正确");
        return;
      }
      window.location.href = result?.url ?? "/";
    } finally {
      setIsLoginSubmitting(false);
    }
  };

  const handleRegister = async (values: {
    name?: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => {
    setIsRegisterSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name?.trim(),
          email: values.email.trim().toLowerCase(),
          password: values.password,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        verifyUrl?: string;
      };

      if (!response.ok) {
        message.error(data.message ?? "注册失败");
        return;
      }

      message.success(data.message ?? "注册成功，请先验证邮箱");
      if (data.verifyUrl) {
        message.info(`开发模式验证链接: ${data.verifyUrl}`);
      }
    } catch {
      message.error("网络异常，请稍后再试");
    } finally {
      setIsRegisterSubmitting(false);
    }
  };

  const handleResendVerifyMail = async () => {
    try {
      const { email } = await loginForm.validateFields(["email"]);
      setIsResendingVerifyMail(true);
      const response = await fetch("/api/auth/verify-email/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = (await response.json()) as {
        message?: string;
        verifyUrl?: string;
      };
      if (!response.ok) {
        message.error(data.message ?? "发送失败");
        return;
      }
      message.success(data.message ?? "验证邮件已发送");
      if (data.verifyUrl) {
        message.info(`开发模式验证链接: ${data.verifyUrl}`);
      }
    } catch {
      message.error("请先输入合法邮箱");
    } finally {
      setIsResendingVerifyMail(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <Card className="w-full max-w-lg" variant="borderless">
        <Space orientation="vertical" size="large" className="w-full">
          <div>
            <Title level={2} style={{ marginBottom: 8 }}>
              Next.js 全栈骨架
            </Title>
            <Paragraph type="secondary">
              pnpm · Next.js · Drizzle ORM · NextAuth.js · Ant Design
            </Paragraph>
          </div>

          {showSetupHint && (
            <Alert
              type="info"
              showIcon
              title="配置 OAuth"
              description="复制 .env.example 为 .env.local，填写 AUTH_SECRET 与 GitHub OAuth 应用凭据后重启开发服务器。"
            />
          )}
          {verifyStatus === "success" && (
            <Alert
              type="success"
              showIcon
              title="邮箱验证成功"
              description="你现在可以使用邮箱和密码登录。"
            />
          )}
          {verifyStatus === "invalid" && (
            <Alert
              type="error"
              showIcon
              title="验证链接无效或已过期"
              description="请在登录页输入邮箱后点击“重发验证邮件”。"
            />
          )}
          {authError === "OAuthAccountNotLinked" && (
            <Alert
              type="warning"
              showIcon
              title="检测到同邮箱账号"
              description="已启用同邮箱自动关联，请重试一次 GitHub 登录。"
            />
          )}
          {authError === "CredentialsSignin" && (
            <Alert
              type="error"
              showIcon
              title="邮箱登录失败"
              description="请确认邮箱已验证且账号密码正确。"
            />
          )}

          {status === "loading" ? (
            <Text type="secondary">加载会话…</Text>
          ) : session?.user ? (
            <Space orientation="vertical" className="w-full">
              <Space>
                <UserOutlined />
                <Text strong>{session.user.name ?? session.user.email}</Text>
              </Space>
              <Button danger block onClick={() => signOut()}>
                退出登录
              </Button>
            </Space>
          ) : (
            <Space orientation="vertical" size="middle" className="w-full">
              <Button
                type="primary"
                size="large"
                block
                icon={<GithubOutlined />}
                onClick={() => signIn("github")}
              >
                使用 GitHub 登录
              </Button>

              <Tabs
                items={[
                  {
                    key: "login",
                    label: "邮箱登录",
                    children: (
                      <Form
                        form={loginForm}
                        layout="vertical"
                        onFinish={handleCredentialsLogin}
                        autoComplete="off"
                      >
                        <Form.Item
                          name="email"
                          label="邮箱"
                          rules={[
                            { required: true, message: "请输入邮箱" },
                            { type: "email", message: "邮箱格式不正确" },
                          ]}
                        >
                          <Input
                            placeholder="you@example.com"
                            autoComplete="off"
                          />
                        </Form.Item>
                        <Form.Item
                          name="password"
                          label="密码"
                          rules={[
                            { required: true, message: "请输入密码" },
                          ]}
                        >
                          <Input.Password
                            placeholder="请输入密码"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                        <Button
                          type="primary"
                          htmlType="submit"
                          block
                          loading={isLoginSubmitting}
                        >
                          登录
                        </Button>
                        <Button
                          className="mt-2"
                          block
                          onClick={handleResendVerifyMail}
                          loading={isResendingVerifyMail}
                        >
                          重发验证邮件
                        </Button>
                      </Form>
                    ),
                  },
                  {
                    key: "register",
                    label: "邮箱注册",
                    children: (
                      <Form
                        layout="vertical"
                        onFinish={handleRegister}
                        autoComplete="off"
                      >
                        <Form.Item name="name" label="昵称（可选）">
                          <Input placeholder="你的昵称" />
                        </Form.Item>
                        <Form.Item
                          name="email"
                          label="邮箱"
                          rules={[
                            { required: true, message: "请输入邮箱" },
                            { type: "email", message: "邮箱格式不正确" },
                          ]}
                        >
                          <Input
                            placeholder="you@example.com"
                            autoComplete="off"
                          />
                        </Form.Item>
                        <Form.Item
                          name="password"
                          label="密码"
                          rules={[
                            { required: true, message: "请输入密码" },
                            {
                              pattern: passwordPattern,
                              message: passwordHint,
                            },
                          ]}
                        >
                          <Input.Password
                            placeholder="设置密码"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                        <Form.Item
                          name="confirmPassword"
                          label="确认密码"
                          dependencies={["password"]}
                          rules={[
                            { required: true, message: "请再次输入密码" },
                            ({ getFieldValue }) => ({
                              validator(_, value: string | undefined) {
                                if (
                                  !value ||
                                  getFieldValue("password") === value
                                ) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(
                                  new Error("两次输入的密码不一致"),
                                );
                              },
                            }),
                          ]}
                        >
                          <Input.Password
                            placeholder="再次输入密码"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                        <Button
                          type="primary"
                          htmlType="submit"
                          block
                          loading={isRegisterSubmitting}
                        >
                          注册
                        </Button>
                      </Form>
                    ),
                  },
                ]}
              />
            </Space>
          )}
        </Space>
      </Card>
    </main>
  );
}
