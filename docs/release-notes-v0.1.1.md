# tuoleX auto v0.1.1 — Security update (Editor)

**简体中文** ｜ [English](#english)

依赖安全补丁版。只升级编辑器依赖并保持行为不变，不含功能变更。

## 变更

- 编辑器依赖 `@tiptap/*` 从 2.x 升级到 **3.35.1**（core / extensions / pm / react / starter-kit / placeholder）
- 关闭 StarterKit 3 默认内置的 Link / Underline，保持 v0.1.0 的编辑行为（粘贴 URL 不自动成链）
- 清除 Dependabot 的 `@tiptap/core` moderate 告警（mergeAttributes 原型污染）

## 升级说明

- 无数据库迁移、无配置变更、无 API 变化
- 现有文档内容（TipTap JSON）兼容
- 自托管升级：拉取新镜像或重新 `docker compose build` 后 `docker compose up -d`

## 质量

- lint / i18n 一致性 / 功能安全单测 / 前端构建 / 服务端类型检查 / 容器构建与冒烟
- 手工冒烟：粘贴 URL 不自动成链、保存刷新、只读预览、控制台无 duplicate extension

## 说明

- 依赖告警的修复不等同于安全认证；自托管部署的安全加固仍是部署方责任（见 [SECURITY.md](../SECURITY.md)）。

## 许可

Apache-2.0。标准文本不随本仓库分发。
名称与标识使用见 [TRADEMARKS.md](../TRADEMARKS.md)。

---

<a name="english"></a>
## English

Dependency security patch. Editor dependencies only; no functional changes.

### Changed

- Upgraded `@tiptap/*` from 2.x to **3.35.1** (core / extensions / pm / react / starter-kit / placeholder)
- Disabled StarterKit 3's built-in Link / Underline to preserve v0.1.0 behavior (pasted URLs are not auto-linked)
- Clears the Dependabot moderate advisory for `@tiptap/core` (mergeAttributes prototype pollution)

### Upgrade notes

- No database migration, no config change, no API change
- Existing document content (TipTap JSON) remains compatible
- Self-hosted: pull the new image or rebuild with `docker compose build`, then `docker compose up -d`

### Quality

- lint / i18n parity / functional-safety unit tests / frontend build / server typecheck / container build + smoke
- Manual smoke: pasted URL not auto-linked, save & reload, read-only preview, no duplicate extension warnings

## Note

- Clearing a dependency advisory is not a security certification; hardening of a self-hosted deployment
  remains the deployer's responsibility (see [SECURITY.md](../SECURITY.md)).

## License

Apache-2.0. Standard texts are not distributed with this repository.
Name and mark usage: see [TRADEMARKS.md](../TRADEMARKS.md).
