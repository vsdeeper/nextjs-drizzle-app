# Next.js + Drizzle + NextAuth + Ant Design

这是一个基于 `Next.js` 的全栈模板项目，95% 以上的代码使用 cursor 完成，集成了以下技术栈：

- `Next.js`（App Router）
- `NextAuth.js`（认证与会话）
- `Drizzle ORM` + `SQLite`
- `Ant Design`
- `pnpm`

## 快速开始

### 1) 安装依赖

```bash
pnpm install
```

### 2) 配置环境变量

复制环境变量模板：

```bash
cp .env.example .env.local
```

根据实际情况填写 `.env.local`，至少需要：

- `AUTH_SECRET`
- `AUTH_URL`
- GitHub OAuth 配置（如需 GitHub 登录）：
  - `AUTH_GITHUB_ID`
  - `AUTH_GITHUB_SECRET`

### 3) 初始化数据库

```bash
pnpm db:push
```

### 4) 启动开发服务

```bash
pnpm dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

## 常用脚本

```bash
pnpm dev         # 启动开发环境
pnpm build       # 构建生产包
pnpm start       # 启动生产服务
pnpm lint        # 运行 ESLint
pnpm db:generate # 生成 Drizzle 迁移文件
pnpm db:push     # 推送 schema 到数据库
pnpm db:studio   # 打开 Drizzle Studio
```

## 认证与路由说明

- 登录页：`/login`
- 未登录访问受保护页面时，会自动跳转到登录页
- 登录成功后会自动回跳到原始访问页面（`callbackUrl`）

## 项目结构（简要）

- `src/app`：页面与 API 路由
- `src/auth.ts`：NextAuth 配置
- `src/proxy.ts`：全局登录拦截与重定向
- `src/db`：Drizzle 数据库与 schema
- `src/components`：通用组件
- `src/lib`：工具函数与全局状态

## 部署

可部署到任意支持 Node.js 的平台（如 Vercel、Railway、自建服务器等）。
部署前请确保生产环境变量与数据库可用。