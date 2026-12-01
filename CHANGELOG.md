# 变更记录 · Changelog

**简体中文** ｜ [English](CHANGELOG.en.md)

格式参考 Keep a Changelog；版本号遵循 SemVer。

## [0.1.3] — 2026-12-01

### 安全

- 移除随 i18n 字典打进构建产物的演示账号与初始口令文案（`demoNote` 死键）；仓库不再包含任何账号口令明文。
- `scripts/en-scan.mjs` 不再内置默认口令：必须由 `EASY_SCAN_PASS` 或 `ADMIN_PASSWORD` 环境变量提供，缺失直接退出。
- 社区版 `SEED_DEMO` 默认改为 `false`：首次部署不再自动播种演示项目；需要演示数据请显式 `SEED_DEMO=true`（已有安装的存量数据不受影响）。

### 新增

- 构建期密钥门禁 `scripts/check-dist-secrets.mjs`：扫描 `dist` 中的硬编码口令赋值、已知开发默认值、云厂商密钥、私钥块、「口令词 + 数字弱值」；fail-closed（目标不存在、产物为空、白名单不可读、白名单正则非法均判失败）；日志只输出规则名与打码片段；支持 `.secret-gate-allowlist` 按相对路径白名单（第三方库 base64 误报用）。
- CI（`ci` job 构建后）与 `deploy/Dockerfile.web.community`（镜像构建期）均已接入该门禁，命中即构建失败。

## [0.1.2] — 2026-11-30

### 移除

- 过程库中逐条转录的 VDA Automotive SPICE PAM 派生 BP/WP 目录（受版权保护）；过程骨架（编号/名称/目的摘要）保留。

### 新增

- 客户自备 PAM 目录导入（服务端）：`PAM_CATALOG_PATH` 或 `server/data/pam-catalog.json`（首建库时载入，取第一个存在的文件；Compose 可只读挂载）。仓库不含也不加载任何目录内容，界面数据源为服务端库表。

### 变更

- HARA「ASIL 判定表」改为按 S/E/C 实时计算的查询器，不再呈现标准原表；判定逻辑按 ISO 26262-3 方法论独立实现。
- README 增加法律声明；SECURITY.md 增加历史版本说明；`asil.ts` 注释改为方法论口径。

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
