# 宝宝时光轴前端 (Anan Diary Frontend)

基于 React + TypeScript + Vite 的前端应用。

## 项目结构

```
ad-frontend/
├── src/
│   ├── components/      # 可复用组件
│   │   ├── LoginForm.tsx          # 登录表单
│   │   ├── RegisterForm.tsx       # 注册表单
│   │   ├── BabyProfileWizard.tsx  # 宝宝档案向导
│   │   └── RecordForm.tsx         # 记录表单
│   ├── pages/           # 页面组件
│   │   ├── LoginPage.tsx          # 登录页
│   │   ├── RegisterPage.tsx       # 注册页
│   │   └── TimelinePage.tsx       # 时光轴页
│   ├── context/         # React Context
│   │   └── AuthContext.tsx        # 认证上下文
│   ├── services/        # API服务
│   │   └── api.ts             # Axios配置
│   ├── types/           # TypeScript类型
│   │   └── index.ts
│   ├── utils/           # 工具函数
│   │   ├── format.ts            # 格式化工具
│   │   └── storage.ts           # 本地存储工具
│   ├── App.tsx          # 根组件
│   ├── main.tsx         # 入口文件
│   └── index.css        # 全局样式
├── package.json         # 依赖配置
├── tsconfig.json        # TypeScript配置
├── vite.config.ts       # Vite配置
└── index.html           # HTML模板
```

## 快速开始

### 环境准备

- Node.js 18+
- npm 或 yarn

### 安装

```bash
# 安装依赖
npm install
# 或
yarn install
```

### 开发

```bash
# 启动开发服务器
npm run dev
# 或
yarn dev
```

访问 `http://localhost:3000`

### 构建

```bash
# 生产构建
npm run build
# 或
yarn build
```

构建产物在 `dist/` 目录。

### 预览

```bash
# 预览构建产物
npm run preview
# 或
yarn preview
```

## 技术栈

- React 18 - UI框架
- TypeScript - 类型安全
- Vite - 构建工具
- Ant Design - UI组件库
- React Router - 路由管理
- Axios - HTTP客户端
- dayjs - 日期处理

## 开发说明

### 启动开发服务器

```bash
npm run dev
```

默认访问 `http://localhost:3000`

### 端口配置

在 `vite.config.ts` 中修改 `server.port`

### API代理

在 `vite.config.ts` 中配置 `proxy`，默认代理 `/api` 到 `http://localhost:8080`

### 环境变量

创建 `.env.local` 文件：

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

## 组件说明

### LoginForm
登录表单组件，支持邮箱/密码登录。

### RegisterPage
注册页面，包含表单验证。

### BabyProfileWizard
宝宝档案创建向导，需填写宝宝信息。

### TimelinePage
时光轴页面，展示所有成长记录。

### RecordForm
成长记录提交表单，支持标签选择。

## API集成

使用 `src/services/api.ts` 中的 API 函数：

```typescript
import { authAPI, babyAPI, recordAPI } from './services/api';

// 登录
const login = async () => {
  const response = await authAPI.login({ email, password });
  // 处理响应
};

// 创建宝宝
const createBaby = async () => {
  const response = await babyAPI.create({ name, birth_date, baby_id });
  // 处理响应
};

// 创建记录
const createRecord = async () => {
  const response = await recordAPI.create({ baby_id, content, tags });
  // 处理响应
};
```

## 样式定制

全局样式在 `src/index.css` 中定义。

组件样式在各自的 `.css` 文件中定义。

## TypeScript

项目使用 TypeScript，类型定义在 `src/types/index.ts`

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 开发工具

推荐 VSCode，安装以下扩展：

- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Tailwind CSS IntelliSense (如使用 Tailwind)

## 许可证

MIT
