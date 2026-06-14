# AIFOOT 快速启动指南

## 📋 前置要求

```bash
# Node.js 版本要求
Node >= 18.0.0

# 包管理器
pnpm >= 8.0.0

# 数据库
PostgreSQL >= 14.0

# API Key
OpenAI API Key (ChatGPT/GPT-4)
```

## 🎯 创建新仓库步骤

### 1. 在 GitHub 创建仓库

```bash
# 使用 GitHub CLI
gh repo create aifoot --public --source=. --remote=origin --push

# 或者手动在 GitHub 创建 Fantasy2000/aifoot 仓库
```

### 2. 初始化项目

```bash
# 克隆或创建本地目录
mkdir aifoot && cd aifoot

# 初始化 git
git init
git config user.email "you@example.com"
git config user.name "Fantasy2000"

# 添加 remote
git remote add origin https://github.com/Fantasy2000/aifoot.git
```

### 3. 安装 pnpm

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh -
# 或
npm install -g pnpm
```

### 4. 创建根目录配置

#### 创建 `package.json`

```json
{
  "name": "aifoot",
  "version": "0.1.0",
  "private": true,
  "description": "AI视频提示词编辑平台",
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\"",
    "type-check": "turbo run type-check"
  },
  "devDependencies": {
    "turbo": "^1.10.0",
    "prettier": "^3.0.0",
    "typescript": "^5.2.0"
  },
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  }
}
```

#### 创建 `pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

#### 创建 `turbo.json`

```json
{
  "$schema": "https://turborepo.org/schema.json",
  "globalDependencies": ["**/.env", "**/.env.local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "outputs": []
    },
    "test": {
      "outputs": ["coverage/**"],
      "cache": false
    }
  }
}
```

### 5. 创建 Frontend 应用

```bash
pnpm create next-app@latest apps/frontend --typescript --tailwind
cd apps/frontend

# 安装额外依赖
pnpm add react-flow-renderer zustand axios framer-motion lucide-react
pnpm add -D @types/react-flow-renderer

cd ../..
```

### 6. 创建 Backend 应用

```bash
# 全局安装 NestJS CLI
pnpm add -g @nestjs/cli

# 创建 NestJS 应用
nest new apps/backend

cd apps/backend

# 安装数据库和其他依赖
pnpm add @nestjs/typeorm @nestjs/jwt @nestjs/passport passport passport-jwt bcryptjs
pnpm add typeorm pg dotenv
pnpm add -D @types/bcryptjs

cd ../..
```

### 7. 创建 Shared 包

```bash
mkdir -p packages/shared/src/{types,utils,constants}
cd packages/shared

# 创建 package.json
cat > package.json << 'EOF'
{
  "name": "@aifoot/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "scripts": {
    "build": "tsc",
    "type-check": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.2.0"
  }
}
EOF

# 创建 tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM"],
    "module": "ESNext",
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "moduleResolution": "bundler"
  },
  "include": ["src"],
  "exclude": ["node_modules"]
}
EOF

# 创建入口文件
cat > src/index.ts << 'EOF'
export * from './types';
export * from './utils';
export * from './constants';
EOF

cd ../..
```

### 8. 配置环境变量

#### `.env.example`

```bash
# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME=AIFOOT

# Backend
DATABASE_URL=postgresql://user:password@localhost:5432/aifoot
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=7d
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4
NODE_ENV=development
```

#### 复制到各应用

```bash
cp .env.example apps/frontend/.env.local.example
cp .env.example apps/backend/.env.example
```

### 9. 创建 Docker 配置

#### `infra/docker-compose.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: aifoot-db
    environment:
      POSTGRES_DB: aifoot
      POSTGRES_USER: aifoot_user
      POSTGRES_PASSWORD: aifoot_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U aifoot_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: .
      dockerfile: docker/Dockerfile.backend
    container_name: aifoot-backend
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://aifoot_user:aifoot_password@postgres:5432/aifoot
      NODE_ENV: development
      JWT_SECRET: your-secret-key
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./apps/backend:/app
      - /app/node_modules

  frontend:
    build:
      context: .
      dockerfile: docker/Dockerfile.frontend
    container_name: aifoot-frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL=http://localhost:3001/api
    depends_on:
      - backend
    volumes:
      - ./apps/frontend:/app
      - /app/node_modules

volumes:
  postgres_data:

networks:
  default:
    name: aifoot-network
```

### 10. 安装所有依赖

```bash
pnpm install
```

### 11. 初始化 Git 和提交

```bash
git add .
git commit -m "Initial project setup with monorepo structure"
git branch -M main
git push -u origin main
```

## 🚀 启动开发

### 本地开发（不用 Docker）

```bash
# 1. 启动 PostgreSQL
# 使用 Docker
docker run --name aifoot-postgres -e POSTGRES_DB=aifoot -e POSTGRES_USER=user -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:15-alpine

# 或使用本地 PostgreSQL
# 确保 PostgreSQL 运行中

# 2. 在 apps/backend 中创建 .env
cp .env.example .env
# 编辑 .env，设置正确的数据库 URL 和 API Key

# 3. 运行数据库迁移
cd apps/backend
pnpm run migration:run
cd ../..

# 4. 启动所有服务
pnpm dev

# 或分别启动
# Terminal 1:
pnpm --filter backend dev

# Terminal 2:
pnpm --filter frontend dev
```

### 使用 Docker

```bash
# 构建并启动所有容器
cd infra
docker-compose up --build

# 访问应用
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001/api
```

## 📊 数据库初始化

### 创建数据库

```bash
cd apps/backend

# 使用 TypeORM CLI
pnpm typeorm migration:generate src/migrations/InitialSchema
pnpm typeorm migration:run
```

### 或使用 SQL 脚本

```bash
psql -U user -d aifoot -f infra/scripts/init-db.sql
```

## ✅ 验证安装

```bash
# 检查 Frontend
curl http://localhost:3000
# 应该返回 HTML 页面

# 检查 Backend
curl http://localhost:3001/api/health
# 应该返回 {"status":"ok"}

# 检查数据库连接
pnpm --filter backend run typeorm query "SELECT 1"
```

## 📚 后续步骤

1. **完成 Frontend 组件开发**
   - React Flow 节点编辑器
   - 5个业务节点
   - 提示词编辑器

2. **完成 Backend 业务逻辑**
   - 认证模块
   - OpenAI 集成
   - 提示词生成服务

3. **集成 AI 能力**
   - 风格定调
   - 场景分割
   - 提示词优化

4. **测试和部署**
   - 单元测试
   - E2E 测试
   - Docker 部署

## 🆘 常见问题

### Port 已被占用

```bash
# 找到占用端口的进程
lsof -i :3000  # Frontend
lsof -i :3001  # Backend
lsof -i :5432  # Database

# 杀死进程
kill -9 <PID>
```

### 数据库连接失败

```bash
# 检查 PostgreSQL 是否运行
ps aux | grep postgres

# 检查连接字符串
echo $DATABASE_URL
```

### pnpm 命令找不到

```bash
# 重新安装 pnpm
npm install -g pnpm

# 验证
pnpm --version
```

---

**需要帮助？** 查看 [DEVELOPMENT.md](./docs/DEVELOPMENT.md)
