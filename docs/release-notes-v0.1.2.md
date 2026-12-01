# tuoleX auto v0.1.2 — Compliance remediation

**简体中文** ｜ [English](#english)

合规整改版。移除此前版本中包含的第三方过程评估模型目录内容，改为客户自备导入；不新增业务功能。

## 变更

- **移除**过程库中逐条转录的 VDA Automotive SPICE PAM 派生 BP（基础实践）/ WP（工作产品）目录；过程骨架（编号、名称、目的摘要）保留
- **新增客户自备目录导入（服务端）**：设置 `PAM_CATALOG_PATH`，或把授权副本放到 `server/data/pam-catalog.json`（首次建库时载入；按 `PAM_CATALOG_PATH` → 当前目录 → 包内目录 顺序取第一个存在的文件）。Docker Compose 部署可只读挂载该文件
  - 未导入（或未接入时）界面显示「未导入 PAM 目录」，其余功能不受影响
  - 前端不提供导入路径（仓库不含也不加载任何目录内容；界面数据源为服务端库表）
- **HARA「ASIL 判定表」改为查询器**：选 S / E / C 实时给出 ASIL，不再呈现标准原表版式；判定逻辑按 ISO 26262-3 方法论独立实现
- 文档：`docs/fs-guide`（中英）措辞改为方法引用；README 增加法律声明；`SECURITY.md` 增加历史版本说明
- 安全：`asil.ts` 注释改为方法论口径，不再逐字引用标准表号与注脚

## 升级说明

- **无数据库 schema 变更、无 API 变更、无配置格式变更**
- **升级不会清空旧数据**：过程库只在表为空时灌入种子；已有安装中的 BP/WP 记录仍在，v0.1.2 不会自动删除
- 如需彻底合规：清空 `aspice_processes` 表后，导入你方持有授权的目录（服务端 `PAM_CATALOG_PATH` 或 `server/data/pam-catalog.json`）
- 自托管升级：`docker compose pull && docker compose up -d`（或重新 `docker compose build`）

## 历史版本

v0.1.1 及更早版本的源码与镜像可能包含本版移除的第三方派生目录内容。这些内容不再维护、不再分发，请升级到 v0.1.2 及以上，勿再分发旧版制品。

## 质量

- 干净 clone 验收：lockfile registry guard、前后端 `npm ci`、lint、i18n、单元测试、前端构建、服务端类型检查
- 容器冒烟：compose build / up / `/api/health` / 首页 200 / down -v
- 合规路径：全新库无目录、导入自备目录、v0.1.1 老库升级三种场景
- ASIL 查询器按已知分级样例核对

## 许可

Apache-2.0。本项目不含也不复制任何标准正文或标准表格；ISO 26262 / GB/T 34590 / VDA Automotive SPICE 等标准文本请自行获取。本项目与 ISO、SAC、VDA 无隶属或认证关系。
名称与标识使用见 [TRADEMARKS.md](../TRADEMARKS.md)。

---

<a name="english"></a>
## English

Compliance remediation release. Removes third-party process-assessment catalog content that was included in earlier versions, replaced by customer-supplied import. No new product features.

### Changed

- **Removed** the per-item transcribed VDA Automotive SPICE PAM-derived BP (base practice) / WP (work product) catalogs from the process library; the process skeleton (ID, name, purpose summary) remains
- **Customer-supplied catalog import (server-side)**: set `PAM_CATALOG_PATH`, or place your licensed copy at `server/data/pam-catalog.json` (loaded on first database init; first existing file wins: `PAM_CATALOG_PATH` → working directory → package data dir). Docker Compose deployments can mount that file read-only
  - When no catalog is imported, the UI shows "PAM catalog not imported"; all other features work as before
  - There is no frontend import path: the repo ships and loads no catalog content, and the UI reads from the server database
- **HARA ASIL table replaced by a calculator**: pick S / E / C and get the ASIL instantly; the standard's table layout is no longer rendered. Determination logic is implemented independently per ISO 26262-3 methodology
- Docs: `docs/fs-guide` (zh/en) reworded to methodology references; README legal notice; `SECURITY.md` historical-release note
- Security: `asil.ts` comments rewritten in methodology wording, no verbatim table or footnote reproduction

### Upgrade notes

- **No database schema change, no API change, no config format change**
- **Upgrade does not wipe existing data**: the process library is seeded only when the table is empty; BP/WP records already in your installation remain, and v0.1.2 does not delete them
- For full compliance: clear `aspice_processes`, then import your licensed catalog (server `PAM_CATALOG_PATH` or `server/data/pam-catalog.json`)
- Self-hosted: `docker compose pull && docker compose up -d` (or rebuild with `docker compose build`)

### Historical releases

v0.1.1 and earlier source trees and images may contain the third-party derived catalog content removed in this release. That content is no longer maintained or distributed; please upgrade to v0.1.2 or later and do not redistribute older artifacts.

### Quality

- Clean-clone acceptance: lockfile registry guard, frontend/server `npm ci`, lint, i18n parity, unit tests, frontend build, server typecheck
- Container smoke: compose build / up / `/api/health` / index 200 / down -v
- Compliance paths: fresh DB without catalog, import of customer catalog, upgrade from v0.1.1
- ASIL calculator checked against known classification samples

### License

Apache-2.0. This project does not include or reproduce any standards text or standard tables; obtain ISO 26262 / GB/T 34590 / VDA Automotive SPICE documents from their publishers. No affiliation with or certification by ISO, SAC, or VDA.
Name and mark usage: see [TRADEMARKS.md](../TRADEMARKS.md).
