# 宝宝时光轴前端 (Anan Diary Frontend)

<div align="center">

[中文](#中文) | [English](#english)

基于 React + TypeScript + Vite 的现代化前端应用

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Latest-3178C6?style=flat&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-Latest-646CFF?style=flat&logo=vite)
![Ant Design](https://img.shields.io/badge/Ant_Design-Latest-1890FF?style=flat&logo=ant-design)

</div>

---

## 中文

### 📖 项目简介

宝宝时光轴前端是一个基于 React 18 + TypeScript 开发的现代化单页应用，采用 Vite 作为构建工具，Ant Design 作为 UI 组件库，为用户提供温馨、流畅的宝宝成长记录体验。

### ✨ 核心特性

- 🎨 **现代化 UI**: 基于 Ant Design 的精美界面设计
- 📱 **响应式布局**: 完美适配手机、平板和电脑
- 🔐 **路由守卫**: 完善的认证和权限控制
- 📝 **富文本记录**: 支持文字、图片、视频多种记录方式
- 📊 **时光轴展示**: 优雅的时间轴记录展示
- 📄 **PDF 导出**: 一键导出精美 PDF 日记
- 🌐 **API 集成**: 基于 Axios 的统一 API 管理
- 🎯 **类型安全**: 全面使用 TypeScript 保证代码质量

### 🛠️ 技术栈

| 组件 | 版本 | 说明 |
|------|------|------|
| React | 18 | UI 框架 |
| TypeScript | Latest | 类型安全 |
| Vite | Latest | 构建工具 |
| Ant Design | Latest | UI 组件库 |
| React Router | v6 | 路由管理 |
| Axios | Latest | HTTP 客户端 |
| dayjs | Latest | 日期处理 |

### 📁 项目结构

```
ad-frontend/
├── public/                    # 静态资源
├── src/
│   ├── components/            # 可复用组件
│   │   ├── LoginForm.tsx      # 登录表单组件
│   │   ├── RegisterForm.tsx   # 注册表单组件
│   │   ├── BabyProfileWizard.tsx  # 宝宝档案创建向导
│   │   ├── RecordForm.tsx     # 成长记录表单
│   │   └── PrivateRoute.tsx   # 路由守卫组件
│   ├── pages/                 # 页面组件
│   │   ├── LoginPage.tsx      # 登录页
│   │   ├── RegisterPage.tsx   # 注册页
│   │   ├── TimelinePage.tsx   # 时光轴页（主页）
│   │   └── BabyProfilePage.tsx # 宝宝档案页
│   ├── context/               # React Context
│   │   └── AuthContext.tsx    # 认证上下文
│   ├── services/              # API 服务
│   │   └── api.ts             # Axios 配置与 API 函数
│   ├── types/                 # TypeScript 类型定义
│   │   └── index.ts           # 全局类型
│   ├── utils/                 # 工具函数
│   │   ├── format.ts          # 格式化工具
│   │   ├── storage.ts         # 本地存储工具
│   │   └── config.ts          # 配置工具
│   ├── resource/              # 静态资源
│   │   └── bgm.mp3            # 背景音乐
│   ├── App.tsx                # 根组件
│   ├── main.tsx               # 入口文件
│   └── index.css              # 全局样式
├── index.html                 # HTML 模板
├── package.json               # 依赖配置
├── tsconfig.json              # TypeScript 配置
├── vite.config.ts             # Vite 配置
└── .env.example               # 环境变量示例
```

### 🚀 快速开始

#### 环境要求

- Node.js 18+
- npm 或 yarn

#### 安装依赖

```bash
cd ad-frontend
npm install
# 或
yarn install
```

#### 启动开发服务器

```bash
# 启动开发模式
npm run dev
# 或
yarn dev
```

访问 `http://localhost:3000`

#### 构建生产版本

```bash
# 生产构建
npm run build
# 或
yarn build
```

构建产物在 `dist/` 目录。

#### 预览构建结果

```bash
# 预览构建产物
npm run preview
# 或
yarn preview
```

### 🔧 开发命令

```bash
npm run dev       # 启动开发服务器
npm run build     # 构建生产版本
npm run preview   # 预览构建结果
npm run lint      # 代码检查
```

### 📁 核心组件说明

#### 认证相关

**LoginForm** - 登录表单组件
- 支持邮箱/密码登录
- 表单验证
- 错误提示
- 记住登录状态

**RegisterForm** - 注册表单组件
- 邮箱注册
- 密码强度验证
- 确认密码验证
- 用户协议同意

**AuthContext** - 认证上下文
- 全局认证状态管理
- 用户信息获取
- Token 刷新
- 登出处理

#### 页面组件

**LoginPage** - 登录页
- 登录表单展示
- 注册跳转
- 忘记密码（待实现）

**RegisterPage** - 注册页
- 注册表单展示
- 登录跳转

**TimelinePage** - 时光轴页（主页）
- 宝宝信息展示
- 成长记录时间轴
- 添加记录入口
- 里程碑标记
- 成员贡献统计

**BabyProfilePage** - 宝宝档案页
- 宝宝信息展示
- 家庭成员管理
- 邀请码生成
- 审批管理

#### 功能组件

**BabyProfileWizard** - 宝宝档案创建向导
- 分步表单
- 出生证编号验证
- 出生日期选择
- 头像上传

**RecordForm** - 成长记录表单
- 文字输入
- 图片/视频上传
- 标签选择
- 日期选择

**PrivateRoute** - 路由守卫
- 认证检查
- 未登录重定向
- 保护需要登录的页面

### 📡 API 集成

#### Axios 配置

```typescript
// services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 30000,
});

// 请求拦截器 - 添加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期，跳转登录
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

#### API 函数使用示例

```typescript
import { authAPI, babyAPI, recordAPI } from './services/api';

// 登录
const handleLogin = async (email: string, password: string) => {
  const response = await authAPI.login({ email, password });
  // 处理响应
};

// 创建宝宝
const handleCreateBaby = async (data: BabyData) => {
  const response = await babyAPI.create(data);
  // 处理响应
};

// 创建成长记录
const handleCreateRecord = async (data: RecordData) => {
  const response = await recordAPI.create(data);
  // 处理响应
};

// 获取时光轴
const fetchTimeline = async (babyId: number) => {
  const response = await recordAPI.getTimeline(babyId);
  // 处理响应
};
```

### 🎨 样式定制

#### 全局样式

```css
/* src/index.css */
:root {
  --primary-color: #ff6b8a;
  --secondary-color: #ffc4d4;
  --background-color: #fff5f5;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

#### Ant Design 主题定制

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      less: {
        modifyVars: {
          '@primary-color': '#ff6b8a',
          '@border-radius-base': '8px',
        },
        javascriptEnabled: true,
      },
    },
  },
});
```

### 🔧 环境变量

创建 `.env.local` 文件：

```env
# API 基础 URL
VITE_API_BASE_URL=http://localhost:8080/api

# 其他配置
VITE_APP_TITLE=宝宝时光轴
VITE_MAX_UPLOAD_SIZE=10485760
```

### 📱 响应式设计

项目使用 Ant Design 的栅格系统实现响应式布局：

```typescript
import { Row, Col } from 'antd';

<Row gutter={[16, 16]}>
  <Col xs={24} sm={12} md={8} lg={6}>
    {/* 内容在不同屏幕宽度下占据不同列数 */}
  </Col>
</Row>
```

断点说明：
- `xs`: < 576px (手机)
- `sm`: ≥ 576px (大手机)
- `md`: ≥ 768px (平板)
- `lg`: ≥ 992px (小屏电脑)
- `xl`: ≥ 1200px (大屏电脑)

### 📄 PDF 导出功能

前端调用后端 API 实现 PDF 导出：

```typescript
const exportPDF = async (babyId: number) => {
  try {
    const response = await api.get('/export/pdf', {
      params: { baby_id: babyId },
      responseType: 'blob',
    });

    // 创建下载链接
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `宝宝成长日记-${babyId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error('导出 PDF 失败', error);
  }
};
```

### 🔒 安全特性

- **Token 存储**: JWT Token 存储在 localStorage
- **请求拦截**: 所有请求自动添加 Token
- **响应拦截**: 统一处理 401 错误
- **路由守卫**: 未登录用户自动重定向
- **XSS 防护**: 用户输入自动转义

### 📸 界面展示

#### 登录注册

<div align="center">
  <img src="./images/login-page.jpg" alt="登录页面" width="400"/>
  <p><em>登录页面</em></p>
</div>

<div align="center">
  <img src="./images/register-page.jpg" alt="注册页面" width="400"/>
  <p><em>注册页面</em></p>
</div>

#### 核心功能

<div align="center">
  <img src="./images/timeline-home.jpg" alt="时光轴首页" width="400"/>
  <p><em>时光轴首页 - 展示宝宝成长记录时间轴</em></p>
</div>

<div align="center">
  <img src="./images/add-baby.jpg" alt="添加宝宝" width="400"/>
  <p><em>创建宝宝档案</em></p>
</div>

<div align="center">
  <img src="./images/add-record.jpg" alt="添加记录" width="400"/>
  <p><em>添加成长记录</em></p>
</div>

<div align="center">
  <img src="./images/media-upload.jpg" alt="多媒体记录" width="400"/>
  <p><em>支持图片和视频上传</em></p>
</div>

### 📋 开发计划

- [ ] 图片/视频上传优化
- [ ] 离线支持（PWA）
- [ ] 深色模式
- [ ] 多语言支持
- [ ] 成长数据可视化
- [ ] 消息通知
- [ ] 分享功能

### 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

### 📄 许可证

MIT License

---

## English

### 📖 Introduction

Anan Diary Frontend is a modern single-page application built with React 18 + TypeScript, using Vite as the build tool and Ant Design as the UI component library, providing users with a warm and smooth baby growth recording experience.

### ✨ Key Features

- 🎨 **Modern UI**: Beautiful interface based on Ant Design
- 📱 **Responsive Design**: Perfect adaptation for mobile, tablet, and desktop
- 🔐 **Route Guards**: Complete authentication and access control
- 📝 **Rich Text Records**: Support for text, images, and videos
- 📊 **Timeline Display**: Elegant timeline record display
- 📄 **PDF Export**: One-click export to beautiful PDF diary
- 🌐 **API Integration**: Unified API management based on Axios
- 🎯 **Type Safety**: Full TypeScript usage for code quality

### 🛠️ Technology Stack

| Component | Version | Description |
|------|------|------|
| React | 18 | UI framework |
| TypeScript | Latest | Type safety |
| Vite | Latest | Build tool |
| Ant Design | Latest | UI component library |
| React Router | v6 | Routing management |
| Axios | Latest | HTTP client |
| dayjs | Latest | Date handling |

### 📁 Project Structure

```
ad-frontend/
├── public/                    # Static assets
├── src/
│   ├── components/            # Reusable components
│   ├── pages/                 # Page components
│   ├── context/               # React Context
│   ├── services/              # API services
│   ├── types/                 # TypeScript type definitions
│   ├── utils/                 # Utility functions
│   ├── resource/              # Static resources
│   ├── App.tsx                # Root component
│   ├── main.tsx               # Entry file
│   └── index.css              # Global styles
├── index.html                 # HTML template
├── package.json               # Dependencies configuration
├── tsconfig.json              # TypeScript configuration
├── vite.config.ts             # Vite configuration
└── .env.example               # Environment variables example
```

### 🚀 Quick Start

#### Prerequisites

- Node.js 18+
- npm or yarn

#### Install Dependencies

```bash
cd ad-frontend
npm install
# or
yarn install
```

#### Start Development Server

```bash
# Start development mode
npm run dev
# or
yarn dev
```

Visit `http://localhost:3000`

#### Build for Production

```bash
# Production build
npm run build
# or
yarn build
```

Build artifacts will be in the `dist/` directory.

#### Preview Build Result

```bash
# Preview build artifacts
npm run preview
# or
yarn preview
```

### 🔧 Development Commands

```bash
npm run dev       # Start development server
npm run build     # Build production version
npm run preview   # Preview build result
npm run lint      # Code linting
```

### 📁 Core Components

See the Chinese section above for detailed component descriptions.

### 📡 API Integration

See the Chinese section above for Axios configuration and API usage examples.

### 🎨 Style Customization

See the Chinese section above for global styles and Ant Design theme customization.

### 🔧 Environment Variables

Create `.env.local` file:

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:8080/api

# Other configurations
VITE_APP_TITLE=Anan Diary
VITE_MAX_UPLOAD_SIZE=10485760
```

### 📱 Responsive Design

The project uses Ant Design's grid system for responsive layout. See the Chinese section above for breakpoint details.

### 📄 PDF Export

Frontend calls backend API to implement PDF export. See the Chinese section above for implementation details.

### 🔒 Security Features

- **Token Storage**: JWT Token stored in localStorage
- **Request Interception**: Token automatically added to all requests
- **Response Interception**: Unified 401 error handling
- **Route Guards**: Unauthenticated users automatically redirected
- **XSS Protection**: User input automatically escaped

### 📸 UI Screenshots

#### Login & Register

<div align="center">
  <img src="./images/login-page.jpg" alt="Login Page" width="400"/>
  <img src="./images/register-page.jpg" alt="Register Page" width="400"/>
  <p><em>Login Page | Register Page</em></p>
</div>

#### Core Features

<div align="center">
  <img src="./images/timeline-home.jpg" alt="Timeline" width="400"/>
  <img src="./images/add-baby.jpg" alt="Baby Profile" width="400"/>
  <p><em>Timeline Homepage | Create Baby Profile</em></p>
</div>

<div align="center">
  <img src="./images/add-record.jpg" alt="Add Record" width="400"/>
  <img src="./images/media-upload.jpg" alt="Media" width="400"/>
  <p><em>Add Growth Record | Image & Video Upload</em></p>
</div>

### 📋 Roadmap

- [ ] Image/video upload optimization
- [ ] Offline support (PWA)
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Growth data visualization
- [ ] Notifications
- [ ] Sharing functionality

### 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 🚀 部署指南

### 生产构建

```bash
cd /path/to/ad-frontend

# 安装依赖
npm install

# 构建生产版本
npm run build

# 构建产物在 dist/ 目录
ls -la dist/
```

### Nginx 部署

#### 1. 安装 Nginx

```bash
# Ubuntu/Debian
sudo apt-get install -y nginx

# CentOS/RHEL
sudo yum install -y nginx
```

#### 2. 配置 Nginx

```nginx
# /etc/nginx/sites-available/anan-diary
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/ad-frontend/dist;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 上传文件
    location /uploads {
        alias /path/to/ad-backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. 启用站点

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/anan-diary /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### SSL 证书配置

```bash
# 安装 Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# 获取并安装证书
sudo certbot --nginx -d your-domain.com

# 自动续期（已自动配置）
sudo crontab -l | grep certbot
```

### Docker 部署

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# 构建镜像
docker build -t anan-diary-frontend .

# 运行容器
docker run -d \
  -p 80:80 \
  -v ./nginx.conf:/etc/nginx/conf.d/default.conf \
  anan-diary-frontend
```

### 性能优化

- **Gzip 压缩**: 启用 Gzip 压缩文本文件
- **浏览器缓存**: 静态资源缓存 1 年
- **CDN**: 可将静态资源部署到 CDN
- **HTTP/2**: 启用 HTTP/2 提升性能

### 故障排查

```bash
# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log

# 查看访问日志
sudo tail -f /var/log/nginx/access.log

# 测试 Nginx 配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

---

## English

### 🚀 Deployment Guide

#### Production Build

```bash
npm install
npm run build
```

#### Nginx Configuration

See the Chinese section above for detailed Nginx configuration.

#### SSL Certificate

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### Docker Deployment

```bash
docker build -t anan-diary-frontend .
docker run -d -p 80:80 anan-diary-frontend
```

### 📄 License

MIT License
