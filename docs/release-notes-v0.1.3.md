# tuoleX auto v0.1.3 — Security hardening (build output & defaults)

**简体中文** ｜ [English](#english)

安全加固版。清理构建产物里的口令明文，把「默认口令」这类隐式约定全部去掉；新增构建期密钥门禁。无业务功能变更。

## 变更

### 安全

- **移除**随 i18n 字典打进 `dist` 的演示账号与初始口令文案（`demoNote` 死键，全仓无引用）。仓库与构建产物中不再出现账号口令明文。
- `scripts/en-scan.mjs` **不再内置默认口令**：必须由 `EASY_SCAN_PASS` 或 `ADMIN_PASSWORD` 提供，缺失直接 `exit 2`。
- **`SEED_DEMO` 默认改为 `false`**：全新部署不再自动播种演示项目。compose 默认值、`.env.example`、服务端回退值三处已统一（直接用 `docker run` 起 API 镜像、不传该变量，同样不播种）。
  - 需要演示数据：`SEED_DEMO=true docker compose up -d`（或 `.env` 里显式设置）。
  - **已有安装不受影响**：存量项目/需求/危害数据都在你自己的库里，升级不会删除任何数据。

### 新增

- 构建期密钥门禁 `scripts/check-dist-secrets.mjs`（零依赖、不联网）：
  - 规则：硬编码口令赋值、已知开发默认值（`change-me` 一类）、云厂商密钥、私钥块、「口令词 + 数字弱值」（覆盖本次 `初始密码 123456` 的事故形状）。
  - **fail-closed**：目标目录不存在、扫描到 0 个文件、`--allowlist` 不可读或正则非法，一律 `exit 2`，避免 CI 里静默放过。
  - 日志只输出规则名 + 前 6 字符 + 行号，门禁自身不泄漏。
  - `.secret-gate-allowlist` 按**相对路径**白名单（第三方库 base64 误报），只跳文件、不跳规则，便于评审。
- 接线：CI `ci` job 构建后、`deploy/Dockerfile.web.community` 镜像构建期各跑一次，命中即失败。

## 升级说明

- **无数据库 schema 变更、无 API 变更、无配置格式变更。**
- 自托管升级：`docker compose pull && docker compose up -d`（或重新 `docker compose build`）。
- 升级后如果首页看起来「空了」，是因为演示项目不再自动播种（仅限全新库）；老库数据保留。
- 用脚本做 EN 巡检的，请先导出 `EASY_SCAN_PASS`。

## 质量

- 干净 clone 验收：门禁脚本、构建、dist 扫描、compose 双文件校验、空库不播种、v0.1.2 老库升级不变、i18n 中英一致
- 门禁自身用「埋口令 → 必失红」做过反向验证（含 `初始密码 123456` 形状）

## 许可

Apache-2.0。本项目不含也不复制任何标准正文或标准表格；ISO 26262 / GB/T 34590 / VDA Automotive SPICE 等标准文本请自行获取。本项目与 ISO、SAC、VDA 无隶属或认证关系。
名称与标识使用见 [TRADEMARKS.md](../TRADEMARKS.md)。

---

<a name="english"></a>
## English

Security hardening release. Removes plaintext credentials from build output and drops implicit "default password" conventions; adds a build-time secret gate. No product behaviour changes.

### Changed

#### Security

- **Removed** the demo account/initial-password string that reached `dist` through the i18n dictionary (dead `demoNote` key, unreferenced in the codebase). No plaintext account password remains in the repo or build output.
- `scripts/en-scan.mjs` **no longer ships a default password**: `EASY_SCAN_PASS` or `ADMIN_PASSWORD` is required, otherwise it exits with code 2.
- **`SEED_DEMO` now defaults to `false`**: a fresh deployment no longer seeds demo projects automatically. The compose default, `.env.example` and the server fallback are now aligned (running the API image directly with `docker run` and without the variable also seeds nothing).
  - Want demo data: `SEED_DEMO=true docker compose up -d` (or set it explicitly in `.env`).
  - **Existing installations are unaffected**: your projects/requirements/hazards live in your own database; upgrade deletes nothing.

### Added

- Build-time secret gate `scripts/check-dist-secrets.mjs` (zero dependencies, no network):
  - Rules: hardcoded password assignments, known dev defaults (`change-me` and friends), cloud provider keys, private-key blocks, and "password word + weak digits" (the shape of today's `initial password 123456` incident).
  - **Fail-closed**: missing target directory, zero scanned files, unreadable or invalid `--allowlist` all exit 2, so CI can never pass silently.
  - Logs only the rule name, the first 6 characters and the line number; the gate never leaks the secret itself.
  - `.secret-gate-allowlist` matches **relative paths** for third-party base64 false positives; it skips files, never rules, to keep review honest.
- Wired into the CI `ci` job (after build) and `deploy/Dockerfile.web.community` (image build); any hit fails the build.

### Upgrade notes

- **No database schema change, no API change, no config format change.**
- Self-hosted: `docker compose pull && docker compose up -d` (or rebuild).
- If the home page looks empty after upgrade, that is the demo seeding no longer being automatic (fresh databases only); existing data is kept.
- If you run the EN scanning script, export `EASY_SCAN_PASS` first.

### Quality

- Clean-clone acceptance: gate script, build, dist scan, both compose files validated, empty DB seeds nothing, v0.1.2 database upgrade unchanged, i18n zh/en parity
- The gate itself was reverse-tested (planted secret must fail the build), including the `initial password 123456` shape
