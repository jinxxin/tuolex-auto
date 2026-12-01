import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { checkConfig, compareSchema, checkArtifacts, waitForDb, run, EXIT, evaluateSchema } from './preflight.mjs';

/** 截获 stderr，避免测试污染输出，同时用于断言日志内容 */
function capture(fn) {
  const chunks = [];
  const orig = process.stderr.write.bind(process.stderr);
  process.stderr.write = (c) => { chunks.push(String(c)); return true; };
  return Promise.resolve(fn())
    .finally(() => { process.stderr.write = orig; })
    .then((result) => ({ result, out: chunks.join('') }));
}

const baseEnv = {
  NODE_ENV: 'production',
  PORT: '3000',
  PGHOST: 'db', PGPORT: '5432', PGUSER: 'u', PGPASSWORD: 'p', PGDATABASE: 'd',
  JWT_SECRET: 'x'.repeat(40),
};

// ---------- 1 全配齐 ----------
test('1. 配置齐全 → 无错误无警告', () => {
  const r = checkConfig(baseEnv);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

// ---------- 2 缺失 → 只 WARN（应用会随机生成） ----------
test('2. 缺 JWT_SECRET → 只 WARN(generated-random)，不拦启动', () => {
  const { JWT_SECRET, ...env } = baseEnv;
  const r = checkConfig(env);
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings[0]?.key, 'JWT_SECRET');
  assert.equal(r.warnings[0]?.reason, 'generated-random');
});

// ---------- 3 仓库默认值 ----------
test('3. JWT_SECRET 等于仓库默认值 → repository-default', () => {
  const r = checkConfig({ ...baseEnv, JWT_SECRET: 'easyx-dev-secret-change-me' });
  assert.equal(r.errors[0]?.reason, 'repository-default');
});

// ---------- 4 短密钥只 WARN ----------
test('4. 20 位密钥 → 只 WARN 不报错（两段制）', () => {
  const r = checkConfig({ ...baseEnv, JWT_SECRET: 'a'.repeat(20) });
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings[0]?.key, 'JWT_SECRET');
  assert.equal(r.warnings[0]?.reason, 'short');
});

// ---------- 5 严格模式 ----------
test('5. 同 4 + PREFLIGHT_STRICT → 硬失败', () => {
  const r = checkConfig({ ...baseEnv, JWT_SECRET: 'a'.repeat(20) }, { strict: true });
  assert.equal(r.errors[0]?.reason, 'short');
});

// ---------- 6 DB 不可达 ----------
test('6. DB 一直不可达 → ok=false, reason=unreachable', async () => {
  const pool = { query: async () => { throw new Error('ECONNREFUSED'); } };
  const r = await waitForDb(pool, { timeoutMs: 30, intervalMs: 10 });
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'unreachable');
  assert.ok(r.attempts >= 1);
});

// ---------- 7 缺表 ----------
test('7. 缺 projects 表 → missing 含表名', () => {
  const actual = [{ table: 'users', column: 'username' }];
  const baseline = { tables: { users: { columns: ['username'] }, projects: {} } };
  const r = compareSchema(actual, baseline);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['projects']);
});

// ---------- 8 缺列 ----------
test('8. 缺 users.role → missing 含列', () => {
  const actual = [{ table: 'users', column: 'username' }, { table: 'users', column: 'passwordHash' }];
  const baseline = { tables: { users: { columns: ['username', 'passwordHash', 'role'] } } };
  const r = compareSchema(actual, baseline);
  assert.deepEqual(r.missing, ['users.role']);
});

// ---------- 9 基线非法 ----------
test('9. 基线文件内容非法 → baseline-invalid', () => {
  const r = compareSchema([{ table: 'users', column: 'username' }], {});
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'baseline-invalid');
});

// ---------- 10 SKIP 生产必须 WARN ----------
test('10. PREFLIGHT_SKIP=db 且生产 → 必须打 WARN', async () => {
  const { out } = await capture(() => run(['--only=config'], { ...baseEnv, PREFLIGHT_SKIP: 'db' }));
  assert.match(out, /WARN PREFLIGHT_SKIP=db/);
});

// ---------- 11 PREFLIGHT=0 ----------
test('11. PREFLIGHT=0 → 通过且留痕', async () => {
  const { result, out } = await capture(() => run(['--only=config'], { ...baseEnv, PREFLIGHT: '0' }));
  assert.equal(result, EXIT.OK);
  assert.match(out, /disabled by PREFLIGHT=0/);
});

// ---------- 12 产物 ----------
test('12. 产物校验：缺 index.html / 过小 / 正常', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pf-art-'));
  assert.equal(checkArtifacts(dir).reason, 'index.html-missing');

  writeFileSync(join(dir, 'index.html'), 'x'.repeat(100));
  assert.equal(checkArtifacts(dir).reason, 'index.html-too-small');

  writeFileSync(join(dir, 'index.html'), 'x'.repeat(4096));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'assets', 'index-abc.js'), 'console.log(1)');
  assert.equal(checkArtifacts(dir).ok, true);

  // assets 存在但无 js
  const dir2 = mkdtempSync(join(tmpdir(), 'pf-art2-'));
  writeFileSync(join(dir2, 'index.html'), 'x'.repeat(4096));
  mkdirSync(join(dir2, 'assets'));
  writeFileSync(join(dir2, 'assets', 'a.css'), 'body{}');
  assert.equal(checkArtifacts(dir2).reason, 'no-js-assets');
});

// ---------- 13 只锁表不锁列（防误伤） ----------
test('13. 基线只锁 users 三列时，其他表多/少列都不报', () => {
  const actual = [
    { table: 'users', column: 'username' },
    { table: 'users', column: 'passwordHash' },
    { table: 'users', column: 'role' },
    { table: 'projects', column: 'id' }, // 该表基线只要求存在
  ];
  const baseline = { tables: { users: { columns: ['username', 'passwordHash', 'role'] }, projects: {} } };
  assert.equal(compareSchema(actual, baseline).ok, true);
});

// ---------- 15 整张表缺失（覆盖「只锁表存在」） ----------
test('15. 缺整张 trace_links 表 → missing 含表名', () => {
  const actual = [
    { table: 'users', column: 'username' },
    { table: 'users', column: 'passwordHash' },
    { table: 'users', column: 'role' },
  ];
  const baseline = {
    tables: {
      users: { columns: ['username', 'passwordHash', 'role'] },
      trace_links: {},
    },
  };
  const r = compareSchema(actual, baseline);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['trace_links']);
});

// ---------- 16 拷到没有 pg 的目录运行 → rc2 + 人话 ----------
test('16. 脚本被拷到别处（无 node_modules/pg）→ rc2 且提示可读', async () => {
  const { spawnSync } = await import('node:child_process');
  const { copyFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const here = fileURLToPath(new URL('.', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'pf-nopg-'));
  copyFileSync(join(here, 'preflight.mjs'), join(dir, 'preflight.mjs'));

  const r = spawnSync(process.execPath, ['preflight.mjs', '--only=db'], {
    cwd: dir,
    env: { ...baseEnv },
    encoding: 'utf8',
  });
  assert.equal(r.status, EXIT.CONFIG);
  assert.match(r.stderr, /请在 server 目录或 api 镜像内运行/);
  assert.doesNotMatch(r.stderr, /MODULE_NOT_FOUND/); // 不允许把 Node 原生错误抛给运维
});

// ---------- 17 PORT/JWT 全空 + --only=config → rc0 ----------
test('17. 只给 DB 变量、PORT 与 JWT_SECRET 为空 → rc0（不打死默认部署）', async () => {
  const env = { NODE_ENV: 'production', PGHOST: 'db', PGPORT: '5432', PGUSER: 'u', PGPASSWORD: '***', PGDATABASE: 'd' };
  const { result, out } = await capture(() => run(['--only=config'], env));
  assert.equal(result, EXIT.OK);
  assert.match(out, /未设置 —— 本次将随机生成/);
});

// ---------- 18 artifacts 默认关闭、显式才开 ----------
test('18. 没有 dist 的目录里：--only=config → rc0；--only=artifacts → rc5', async () => {
  const { spawnSync } = await import('node:child_process');
  const { copyFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const here = fileURLToPath(new URL('.', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'pf-nodist-'));
  copyFileSync(join(here, 'preflight.mjs'), join(dir, 'preflight.mjs'));

  // 默认不跑 artifacts：即使用默认 distDir（不存在）也不该失败
  const a = spawnSync(process.execPath, ['preflight.mjs', '--only=config'], { cwd: dir, env: { ...baseEnv }, encoding: 'utf8' });
  assert.equal(a.status, EXIT.OK, a.stderr);

  // 显式开启 artifacts：dist 不存在 → rc5
  const b = spawnSync(process.execPath, ['preflight.mjs', '--only=artifacts'], { cwd: dir, env: { ...baseEnv }, encoding: 'utf8' });
  assert.equal(b.status, EXIT.ARTIFACTS, b.stderr);
});

// ---------- 19 空库 = 首次启动 ----------
test('19. 空库（0 张表）→ skip-first-run；完全匹配 → ok', () => {
  assert.deepEqual(evaluateSchema(0, { ok: false, missing: ['users'] }), { action: 'skip-first-run' });
  assert.deepEqual(evaluateSchema(42, { ok: true, missing: [] }), { action: 'ok' });
});

// ---------- 20 缺表 vs 缺列：升级必须能过，列漂移必须拦 ----------
test('20. 缺表默认 WARN 放行 / strict 才 rc4；缺列默认即 fail', () => {
  // 升级路径：少一张表 → 默认 warn（initSchema 会建）
  assert.deepEqual(evaluateSchema(49, { ok: false, missing: ['trace_links'] }),
    { action: 'warn', missing: ['trace_links'], missingTables: ['trace_links'] });

  // 想硬钉缺表 → PREFLIGHT_SCHEMA_STRICT=1
  assert.equal(evaluateSchema(49, { ok: false, missing: ['trace_links'] }, { strict: true }).action, 'fail');

  // 缺列（users.role）→ 默认即 fail，不受 strict 影响
  const col = evaluateSchema(49, { ok: false, missing: ['users.role'] });
  assert.equal(col.action, 'fail');
  assert.deepEqual(col.missingColumns, ['users.role']);

  // 表 + 列同时缺 → 以列为准（fail）
  const both = evaluateSchema(49, { ok: false, missing: ['users.role', 'trace_links'] });
  assert.equal(both.action, 'fail');
  assert.deepEqual(both.missingColumns, ['users.role']);
  assert.deepEqual(both.missingTables, ['trace_links']);
});

// ---------- 14 日志不含密钥值 ----------
test('14. 失败日志不含任何 env 值（含密码与 host）', async () => {
  const secret = 'S3cr3t-Value-Should-Never-Appear';
  const env = { ...baseEnv, JWT_SECRET: secret, PGHOST: 'pg-internal-hostname' };
  delete env.PGDATABASE;
  const { result, out } = await capture(() => run(['--only=config'], env));
  assert.equal(result, EXIT.CONFIG);
  assert.equal(out.includes(secret), false);
  assert.equal(out.includes('pg-internal-hostname'), false);
  const lastLine = out.trim().split('\n').pop();
  const parsed = JSON.parse(lastLine);
  assert.equal(parsed.code, EXIT.CONFIG);
  assert.ok(Array.isArray(parsed.missing));
});
