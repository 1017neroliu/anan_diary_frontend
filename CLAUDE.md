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

### 时光轴循环问题
- TimelinePage 中从 BabyProfilePage 取消时，通过 `location.state?.fromBabyProfile` 防止循环获取
- 状态清理使用 `window.history.replaceState({}, '')`

### 路由状态
使用 `navigate('/path', { state: {...} })` 传递路由状态。
