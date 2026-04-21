"use client";

import { GithubOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Space, Typography } from "antd";
import { signIn, signOut, useSession } from "next-auth/react";

const { Title, Paragraph, Text } = Typography;

export function HomeContent({ showSetupHint }: { showSetupHint: boolean }) {
  const { data: session, status } = useSession();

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
              message="配置 OAuth"
              description="复制 .env.example 为 .env.local，填写 AUTH_SECRET 与 GitHub OAuth 应用凭据后重启开发服务器。"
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
            <Button
              type="primary"
              size="large"
              block
              icon={<GithubOutlined />}
              onClick={() => signIn("github")}
            >
              使用 GitHub 登录
            </Button>
          )}
        </Space>
      </Card>
    </main>
  );
}
