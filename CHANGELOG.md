# 变更记录 · Changelog

**简体中文** ｜ [English](CHANGELOG.en.md)

格式参考 Keep a Changelog；版本号遵循 SemVer。

## [0.1.1] — 2026-11-30

### 安全

- 编辑器依赖 `@tiptap/*` 升级到 3.35.1，清除 `@tiptap/core` moderate 告警（mergeAttributes 原型污染）。
- 关闭 StarterKit 3 默认的 Link / Underline，保持 v0.1.0 行为（粘贴 URL 不自动成链）。

## [0.1.0] — 2026-11-27

首个可自托管版本。

### 包含

- 本地账号体系：首次启动创建管理员，无出厂默认密码；管理员可建/停用用户与重置密码。
- 项目与成员、A-SPICE 过程树与工作产品、需求/追溯矩阵、评审与电子签名。
- 哈希链审计追踪（可校验）、变更请求 / 问题解决 / 配置管理相关视图。
- 基础 FMEA；功能安全域：HARA、安全需求链（SG/FSC/TSC）、FMEDA、FTA、DFA、Safety Case、确认措施、安全计划。
- 导出 CSV / JSON；中英双语。
- Docker Compose 一键自托管（PostgreSQL 16 + Node API + nginx 静态前端）。

### 不包含（商业版能力）

- 标准与法规内容库（本仓库不含任何标准正文）。
- AI 智能搭建与 AI 助手。
- 跨产品协同（BOM / 3D 模型库）。
- 多租户、试用编排、计费。

### 说明

- 演示数据为虚构案例，仅用于试用界面；`SEED_DEMO=false` 可关闭。
- 审计与签名是工程化的可追溯手段，不等同于认证机构结论。
- SheetJS 随仓库内置（`vendor/`），安装与构建不依赖外部 CDN。
