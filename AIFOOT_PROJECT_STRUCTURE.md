# AIFOOT - AI视频提示词编辑平台

## 📁 项目结构（Monorepo）

```
aifoot/
├── apps/
│   ├── frontend/                 # Next.js + React 前端
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── [projectId]/
│   │   │   │   │       ├── page.tsx
│   │   │   │   │       └── layout.tsx
│   │   │   │   ├── workflow/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [workflowId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   └── auth/
│   │   │   │       ├── login/page.tsx
│   │   │   │       └── register/page.tsx
│   │   │   ├── components/
│   │   │   │   ├── nodes/
│   │   │   │   │   ├── ScriptInputNode.tsx
│   │   │   │   │   ├── StyleTuningNode.tsx
│   │   │   │   │   ├── SceneEditNode.tsx
│   │   │   │   │   ├── ImagePromptNode.tsx
│   │   │   │   │   └── VideoPromptNode.tsx
│   │   │   │   ├── canvas/
│   │   │   │   │   ├── Canvas.tsx
│   │   │   │   │   ├── NodeEditor.tsx
│   │   │   │   │   └── ControlPanel.tsx
│   │   │   │   ├── prompt/
│   │   │   │   │   ├── PromptEditor.tsx
│   │   │   │   │   ├── PromptPreview.tsx
│   │   │   │   │   └── PromptList.tsx
│   │   │   │   └── common/
│   │   │   │       ├── Button.tsx
│   │   │   │       ├── Modal.tsx
│   │   │   │       ├── Card.tsx
│   │   │   │       └── CopyButton.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useWorkflow.ts
│   │   │   │   ├── usePrompt.ts
│   │   │   │   └── useProject.ts
│   │   │   ├── store/
│   │   │   │   ├── workflowStore.ts
│   │   │   │   ├── projectStore.ts
│   │   │   │   └── uiStore.ts
│   │   │   ├── types/
│   │   │   │   ├── workflow.ts
│   │   │   │   ├── prompt.ts
│   │   │   │   └── project.ts
│   │   │   ├── services/
│   │   │   │   ├── api.ts
│   │   │   │   ├── promptService.ts
│   │   │   │   └── aiService.ts
│   │   │   ├── styles/
│   │   │   │   ├── globals.css
│   │   │   │   └── themes.css
│   │   │   └── utils/
│   │   │       ├── helpers.ts
│   │   │       └── validators.ts
│   │   ├── public/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.ts
│   │   └── .env.local.example
│   │
│   └── backend/                  # NestJS 后端
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── app.controller.ts
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   │   ├── auth.module.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── jwt.strategy.ts
│       │   │   │   └── entities/user.entity.ts
│       │   │   ├── projects/
│       │   │   │   ├── projects.module.ts
│       │   │   │   ├── projects.service.ts
│       │   │   │   ├── projects.controller.ts
│       │   │   │   └── entities/project.entity.ts
│       │   │   ├── workflows/
│       │   │   │   ├── workflows.module.ts
│       │   │   │   ├── workflows.service.ts
│       │   │   │   ├── workflows.controller.ts
│       │   │   │   └── entities/workflow.entity.ts
│       │   │   ├── prompts/
│       │   │   │   ├── prompts.module.ts
│       │   │   │   ├── prompts.service.ts
│       │   │   │   ├── prompts.controller.ts
│       │   │   │   ├── dto/
│       │   │   │   │   ├── create-prompt.dto.ts
│       │   │   │   │   └── update-prompt.dto.ts
│       │   │   │   └── entities/prompt.entity.ts
│       │   │   ├── ai/
│       │   │   │   ├── ai.module.ts
│       │   │   │   ├── ai.service.ts
│       │   │   │   ├── openai.service.ts
│       │   │   │   └── prompt-generator.service.ts
│       │   │   ├── uploads/
│       │   │   │   ├── uploads.module.ts
│       │   │   │   ├── uploads.service.ts
│       │   │   │   ├── uploads.controller.ts
│       │   │   │   └── entities/file.entity.ts
│       │   │   └── history/
│       │   │       ├── history.module.ts
│       │   │       ├── history.service.ts
│       │   │       ├── history.controller.ts
│       │   │       └── entities/history.entity.ts
│       │   ├── common/
│       │   │   ├── decorators/
│       │   │   ├── pipes/
│       │   │   ├── filters/
│       │   │   └── middleware/
│       │   ├── config/
│       │   │   ├── database.config.ts
│       │   │   └── env.validation.ts
│       │   └── utils/
│       │       └── helpers.ts
│       ├── test/
│       ├── package.json
│       ├── tsconfig.json
│       ├── .env.example
│       └── docker-compose.yml
│
├── packages/
│   ├── shared/                   # 共享类型和工具
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── workflow.ts
│   │   │   │   ├── prompt.ts
│   │   │   │   └── api.ts
│   │   │   ├── utils/
│   │   │   └── constants/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── ui/                       # 共享 UI 组件库
│       ├── src/
│       │   ├── components/
│       │   │   ├── Button/
│       │   │   ├── Input/
│       │   │   ├── Card/
│       │   │   └── Modal/
│       │   ├── themes/
│       │   └── styles/
│       ├── package.json
│       └── tsconfig.json
│
├── infra/                        # 基础设施
│   ├── docker/
│   │   ├── Dockerfile.frontend
│   │   ├── Dockerfile.backend
│   │   └── docker-compose.yml
│   ├── kubernetes/
│   └── scripts/
│       └── init-db.sql
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy.yml
│       └── test.yml
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   └── DEPLOYMENT.md
│
├── .gitignore
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── README.md
└── LICENSE
```

## 🎯 核心功能模块

### Frontend 模块
1. **Canvas/NodeEditor** - 节点编辑器核心
2. **Nodes** - 5个业务节点
3. **PromptEditor** - 结构化提示词编辑器
4. **ProjectManager** - 项目和历史记录管理
5. **Authentication** - 用户认证

### Backend API 路由

```
POST   /api/auth/register          注册
POST   /api/auth/login             登录
GET    /api/auth/profile           获取用户信息

GET    /api/projects               项目列表
POST   /api/projects               创建项目
GET    /api/projects/:id           项目详情
DELETE /api/projects/:id           删除项目

GET    /api/workflows/:id          工作流详情
POST   /api/workflows              创建工作流
PUT    /api/workflows/:id          更新工作流

POST   /api/prompts/style-tune     风格定调
POST   /api/prompts/scene-split    场景分割
POST   /api/prompts/image-gen      生成图片提示词
POST   /api/prompts/video-gen      生成视频提示词
GET    /api/prompts/:id            获取提示词

POST   /api/ai/analyze-script      分析剧本
POST   /api/ai/generate-scenes     生成分镜
POST   /api/ai/refine-prompt       润色提示词

POST   /api/uploads                上传文件
GET    /api/uploads/:id            获取文件

GET    /api/history                历史记录列表
POST   /api/history                保存历史记录
GET    /api/history/:id            历史记录详情
```

## 🗄️ 数据库设计

### 核心表
- `users` - 用户表
- `projects` - 项目表
- `workflows` - 工作流表
- `nodes` - 节点配置表
- `prompts` - 提示词表
- `prompt_history` - 提示词历史
- `style_tunings` - 风格定调记录
- `scene_configs` - 场景配置
- `files` - 文件上传记录
- `submissions` - 提交记录

## 🎨 UI 设计规范

### 颜色方案（暗色主题）
- 背景：`#0f172a` (Slate 950)
- 卡片：`#1e293b` (Slate 800)
- 边框：`#334155` (Slate 700)
- 文字：`#e2e8f0` (Slate 200)
- 主色：`#3b82f6` (Blue 500)
- 强调色：`#8b5cf6` (Purple 500)

### 交互设计
- 拖拽：流畅、实时反馈
- 缩放：支持滚轮和触摸手势
- 节点编辑：双击进入编辑模式
- 提示词：一键复制、格式化显示

## 📦 技术栈版本

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-flow-renderer": "^12.0.0",
    "zustand": "^4.4.0",
    "tailwindcss": "^3.3.0",
    "nestjs/core": "^10.0.0",
    "typeorm": "^0.3.0",
    "pg": "^8.10.0",
    "openai": "^4.26.0"
  }
}
```

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/Fantasy2000/aifoot.git
cd aifoot

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env.local

# 启动开发环境
pnpm dev

# 启动前端
pnpm --filter frontend dev

# 启动后端
pnpm --filter backend dev
```

## 📝 开发计划

### Phase 1: 基础架构（第1-2周）
- [ ] 项目初始化和 monorepo 配置
- [ ] 数据库设计和迁移
- [ ] 用户认证模块
- [ ] API 基础框架

### Phase 2: 前端核心（第3-4周）
- [ ] React Flow 节点编辑器集成
- [ ] 5个业务节点 UI
- [ ] Canvas 画布交互
- [ ] 提示词编辑器

### Phase 3: 后端业务逻辑（第5-6周）
- [ ] AI 模型集成（OpenAI）
- [ ] 提示词生成服务
- [ ] 文件上传处理
- [ ] 业务逻辑实现

### Phase 4: 项目管理（第7周）
- [ ] 项目 CRUD
- [ ] 历史记录管理
- [ ] 版本控制
- [ ] 数据导出

### Phase 5: 优化和部署（第8周）
- [ ] 性能优化
- [ ] 测试完善
- [ ] Docker 容器化
- [ ] CI/CD 配置
- [ ] 文档完善

## 🔗 相关资源

- [React Flow 文档](https://reactflow.dev/)
- [NestJS 文档](https://docs.nestjs.com/)
- [OpenAI API](https://platform.openai.com/docs)
- [Next.js 文档](https://nextjs.org/docs)

---

**项目开发者**: Fantasy2000  
**创建时间**: 2026-06-14  
**版本**: v0.1.0 (初始规划)
