# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 快速开发

```bash
npm run dev       # 开发模式
npm run build     # 构建
```

## API 代理

Vite 代理 `/api` 到 `http://localhost:8080` (vite.config.ts)

## 关键实现

### AuthContext 初始化问题
- **问题**: `initAuth` 没有调用 `refreshUser()`
- **结果**: 用户角色使用默认值，而非服务器返回的真实角色
- **修复**: 在 `initAuth` 中添加 `await refreshUser()` 调用
- **相关文件**: `AuthContext.tsx:36`

### TimelinePage 加载问题
- **问题**: `loading` 为 true 时直接显示"加载中"页面，导致 `babyInfo` 永远无法更新
- **修复**: loading 状态仅在初始加载时显示

### 跨组件导航问题
- **问题**: 从 BabyProfilePage 取消或创建成功后返回 TimelinePage，异步请求 404 会再次显示弹窗
- **原因**: `fetchBabyInfo` 是异步的，导航回来时请求可能已完成
- **解决**: 在 `BabyProfilePage` 导航时设置 `sessionStorage.setItem('babyProfileNavigatingBack', 'true')`
- 在 `TimelinePage` 挂载时检查此标记并跳过 `fetchBabyInfo`

### 路由状态
使用 `navigate('/path', { state: {...} })` 传递路由状态。
