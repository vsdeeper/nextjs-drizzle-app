"use client";

import { UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Card, Descriptions, Space, Typography } from "antd";
import { signOut, useSession } from "next-auth/react";
import { useAuthUserStore } from "@/lib/stores/auth-user-store";
import { useEffect } from "react";

const { Title, Paragraph, Text } = Typography;

export function HomeContent({ showSetupHint }: { showSetupHint: boolean }) {
  const { data: session, status } = useSession();
  const cachedUser = useAuthUserStore((state) => state.user);

  const displayName =
    cachedUser?.name ?? session?.user?.name ?? session?.user?.email ?? "用户";
  const email = cachedUser?.email ?? session?.user?.email ?? "--";
  const avatar = cachedUser?.image ?? session?.user?.image;

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <Card className="w-full max-w-lg" variant="borderless">
        <Space orientation="vertical" size="large" className="w-full">
          <div>
            <Title level={2} style={{ marginBottom: 8 }}>
              欢迎回来，{displayName}
            </Title>
            <Paragraph type="secondary">
              你已成功登录，以下是当前账号信息。
            </Paragraph>
          </div>

          {status === "loading" ? (
            <Text type="secondary">加载会话…</Text>
          ) : (
            <Space orientation="vertical" className="w-full">
              <Space align="center">
                <Avatar
                  src={avatar}
                  icon={!avatar ? <UserOutlined /> : undefined}
                />
                <Text strong>{displayName}</Text>
              </Space>
              <Descriptions size="small" column={1} bordered>
                <Descriptions.Item label="昵称">
                  {displayName}
                </Descriptions.Item>
                <Descriptions.Item label="邮箱">{email}</Descriptions.Item>
              </Descriptions>
              {showSetupHint ? (
                <Text type="warning">当前 OAuth 环境变量未完整配置。</Text>
              ) : null}
              <Button danger block onClick={() => signOut()}>
                退出登录
              </Button>
            </Space>
          )}
        </Space>
      </Card>
    </main>
  );
}
