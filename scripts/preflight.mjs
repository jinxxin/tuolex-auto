#!/usr/bin/env node
/**
 * 启动自检 preflight（v0.1.4）
 *
 * 在进程对外服务之前跑一次，把「配置 / 依赖 / schema 基线 / 构建产物」四类硬前提验掉，
 * 失败带明确原因退出，避免「服务起来了但残废」。
 *
 * 设计：docs 里 preflight v0.3（review 通过版本）。
 *
 * 退出码（对外接口，写进 v0.1.4 release notes 与 README 排障一节）：
 *   0 通过 / 2 配置 / 3 DB 不可达 / 4 schema 基线 / 5 构建产物
 *
 * 日志红线：只打键名与判定原因，任何情况下不打 env 值（含打码值、长度等信息）。
 */
import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { createRequire } from 'module';
import { existsSync } from 'fs';
import { dirname, basename, join as joinPath } from 'path';
import { fileURLToPath } from 'url';

/**
 * 单一入口契约：pg 只从「自身所在目录向上找到的、含 node_modules/pg 的那一层」加载。
 * - 镜像里：/app/server/scripts → 向上命中 /app/server/node_modules/pg
 * - 仓库里：<repo>/scripts → 向上命中 <repo>/server/node_modules/pg
 * 找不到就明确报错（exit 2），不做「猜别的目录」的魔法回退。
 */
export function resolvePgBase() {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i++) {
    for (const cand of [joinPath(dir, 'server', 'node_modules', 'pg'), joinPath(dir, 'node_modules', 'pg')]) {
      if (existsSync(joinPath(cand, 'package.json'))) return { anchor: joinPath(dirname(cand), 'index.js') };
    }
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return null;
}

export function loadPg() {
  const base = resolvePgBase();
  if (!base) {
    const err = new Error('SERVER_ROOT_NOT_FOUND');
    err.code = 'SERVER_ROOT_NOT_FOUND';
    throw err;
  }
  return createRequire(base.anchor)('pg');
}

/** 退出码（对外接口） */
export const EXIT = { OK: 0, CONFIG: 2, DB: 3, SCHEMA: 4, ARTIFACTS: 5 };

/** 仓库里公开可见的默认值：出现在生产即为错误 */
const DEFAULT_VALUE_PATTERNS = [
  /^change-?me$/i,
  /-dev-secret(-change-me)?$/i,
  /-dev-token$/i,
  /^easyx-internal-dev-token$/,
  /^easyx-external-ref-token$/,
  /^easyx-captcha-secret-change-me$/,
];

// PORT 不列入必需：应用侧有默认 3000（config.ts），强制要求会打死默认部署
const REQUIRED = ['PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE'];
const TOKENS = ['INTERNAL_TOKEN', 'EXTERNAL_TOKEN', 'CAPTCHA_SECRET'];

/** 建议长度（低于此值只 WARN，PREFLIGHT_STRICT=1 才硬失败） */
const MIN_LEN = { JWT_SECRET: 32 };
const TOKEN_MIN_LEN = 16;

function isDefaultLike(v) {
  return DEFAULT_VALUE_PATTERNS.some((re) => re.test(v));
}

/**
 * 纯函数：配置检查。
 * @returns {{errors: Array<{key:string,reason:string}>, warnings: Array<{key:string,reason:string}>}}
 */
export function checkConfig(env = process.env, { strict = false } = {}) {
  const errors = [];
  const warnings = [];

  for (const key of REQUIRED) {
    const v = env[key];
    if (v == null || v === '') errors.push({ key, reason: 'missing' });
    else if (isDefaultLike(v)) errors.push({ key, reason: 'repository-default' });
  }

  // PORT：配了就验范围，没配按 3000（与应用 config.ts 对齐），不报错
  const port = env.PORT;
  if (port != null && port !== '') {
    const n = Number(port);
    if (!Number.isInteger(n) || n < 1 || n > 65535) errors.push({ key: 'PORT', reason: 'invalid-port' });
  }

  // JWT_SECRET：缺失不拦（应用会随机生成并 warn），但默认值/过短要管
  const jwt = env.JWT_SECRET;
  if (jwt == null || jwt === '') {
    warnings.push({ key: 'JWT_SECRET', reason: 'generated-random' });
  } else if (isDefaultLike(jwt)) {
    errors.push({ key: 'JWT_SECRET', reason: 'repository-default' });
  } else if (jwt.length < (MIN_LEN.JWT_SECRET ?? 0)) {
    warnings.push({ key: 'JWT_SECRET', reason: 'short' });
  }

  // token 类：配了就必须像样；没配说明该模块未启用，不拦
  for (const key of TOKENS) {
    const v = env[key];
    if (v == null || v === '') continue;
    if (isDefaultLike(v)) errors.push({ key, reason: 'repository-default' });
    else if (v.length < TOKEN_MIN_LEN) warnings.push({ key, reason: 'short' });
  }

  if (strict) {
    // 严格模式只把「过短」升级为错误；「缺失随机生成」仍不拦（那是应用既定行为）
    for (let i = warnings.length - 1; i >= 0; i--) {
      if (warnings[i].reason === 'short') {
        errors.push(warnings[i]);
        warnings.splice(i, 1);
      }
    }
  }

  return { errors, warnings };
}

/**
 * 纯函数：schema 比对。
 * @param {Array<{table:string,column?:string}>} actual  实际存在的表/列
 * @param {object} baseline  scripts/schema-baseline.json 的内容
 */
export function compareSchema(actual, baseline) {
  const tables = new Map();
  for (const row of actual) {
    if (!tables.has(row.table)) tables.set(row.table, new Set());
    if (row.column) tables.get(row.table).add(row.column);
  }

  const missing = [];
  for (const [table, spec] of Object.entries(baseline?.tables ?? {})) {
    const cols = tables.get(table);
    if (!cols) {
      missing.push(table);
      continue;
    }
    for (const col of spec?.columns ?? []) {
      if (!cols.has(col)) missing.push(`${table}.${col}`);
    }
  }
  if (!baseline || typeof baseline !== 'object' || !baseline.tables) {
    return { ok: false, missing: [], reason: 'baseline-invalid' };
  }
  return { ok: missing.length === 0, missing };
}

/**
 * 纯函数：schema 判定要区分「空库首次启动」与「老库缺表」。
 * 空库 = 应用启动后会自己 initSchema 建表，不能拦；有表但缺基线表 = 真问题。
 * @param {number} tableCount public schema 下的表数量
 * @param {{ok:boolean, missing:string[]}} cmp compareSchema 的结果
 */
export function evaluateSchema(tableCount, cmp, { strict = false } = {}) {
  if (tableCount === 0) return { action: 'skip-first-run' };
  const missing = cmp.missing ?? [];
  if (missing.length === 0) return { action: 'ok' };

  // 缺列 vs 缺表要分开：列改/删列 initSchema 修不了，是真漂移；
  // 缺表 initSchema 会 CREATE TABLE IF NOT EXISTS 建好，升级路径必须放行。
  const missingColumns = missing.filter((m) => m.includes('.'));
  const missingTables = missing.filter((m) => !m.includes('.'));

  if (missingColumns.length > 0) {
    return { action: 'fail', missing, missingColumns, missingTables };
  }
  if (strict) return { action: 'fail', missing, missingColumns, missingTables };
  return { action: 'warn', missing, missingTables };
}

/** 纯函数：产物检查（只两条，规则扫描只在构建期 check-dist-secrets.mjs） */
export function checkArtifacts(distDir) {
  try {
    const st = statSync(join(distDir, 'index.html'));
    if (!st.isFile()) return { ok: false, reason: 'index.html-not-file' };
    if (st.size <= 1024) return { ok: false, reason: 'index.html-too-small' };
  } catch {
    return { ok: false, reason: 'index.html-missing' };
  }
  try {
    const assets = join(distDir, 'assets');
    const js = readdirSync(assets).filter((f) => f.endsWith('.js'));
    if (js.length === 0) return { ok: false, reason: 'no-js-assets' };
  } catch {
    return { ok: false, reason: 'assets-missing' };
  }
  return { ok: true };
}

/** DB 连通性（带重试）；pool 由调用方注入，便于单测 */
export async function waitForDb(pool, { timeoutMs = 30000, intervalMs = 1000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const started = Date.now();
  let attempts = 0;
  for (;;) {
    attempts++;
    try {
      await pool.query('SELECT 1');
      return { ok: true, attempts, ms: Date.now() - started };
    } catch (e) {
      if (Date.now() - started >= timeoutMs) {
        return { ok: false, attempts, ms: Date.now() - started, reason: 'unreachable' };
      }
      await sleep(intervalMs);
    }
  }
}

/** 读取实际 schema（表 + 列） */
export async function fetchActualSchema(pool) {
  const r = await pool.query(
    `SELECT table_name AS table, column_name AS column
       FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position`,
  );
  return r.rows.map((x) => ({ table: x.table, column: x.column }));
}

function log(line) {
  process.stderr.write(line + '\n');
}

function fatalJson(checkName, code, extra = {}) {
  log(JSON.stringify({ level: 'fatal', check: checkName, code, ...extra, ts: new Date().toISOString() }));
}

export async function run(argv = process.argv.slice(2), env = process.env) {
  const onlyArg = argv.find((a) => a.startsWith('--only='))?.split('=')[1] ?? '';
  const onlyList = onlyArg.split(',').map((x) => x.trim()).filter(Boolean);
  const explicitDist = argv.find((a) => a.startsWith('--dist='))?.split('=')[1];
  // 默认只跑 config/db/schema。artifacts 必须显式开启：api 镜像里没有 index.html，
  // 默认开启会让「docker compose up」必然 rc5 退出。
  const checks = new Set(onlyList.length > 0 ? onlyList : ['config', 'db', 'schema']);
  if (explicitDist) checks.add('artifacts');
  const enabled = (name) => checks.has(name);
  const distDir = explicitDist ?? 'dist';
  const strict = env.PREFLIGHT_STRICT === '1';
  const skip = new Set((env.PREFLIGHT_SKIP ?? '').split(',').map((s) => s.trim()).filter(Boolean));
  const timeoutMs = Number(env.PREFLIGHT_DB_TIMEOUT_MS ?? 30000);

  if (env.PREFLIGHT === '0') {
    log('[preflight] disabled by PREFLIGHT=0');
    log(JSON.stringify({ level: 'info', check: 'preflight', code: 0, disabled: true, ts: new Date().toISOString() }));
    return EXIT.OK;
  }
  if (skip.size > 0 && env.NODE_ENV === 'production') {
    log(`[preflight] WARN PREFLIGHT_SKIP=${[...skip].join(',')} — 生产环境跳过部分校验，风险自负`);
  }

  log('[preflight] 检查 config' + (enabled('db') || enabled('schema') ? ' / db / schema' : ''));

  // ---- 配置 ----
  if (enabled('config')) {
    const { errors, warnings } = checkConfig(env, { strict });
    for (const w of warnings) {
      if (w.reason === 'generated-random') {
        log(`[preflight] WARN config.${w.key}: 未设置 —— 本次将随机生成，重启后登录态失效；生产请固定 32+ 随机串`);
      } else {
        log(`[preflight] WARN config.${w.key}: *** — 建议轮换为更长的随机串（本版不强制）`);
      }
    }
    if (errors.length > 0) {
      log(`[preflight] FAIL config.${errors.map((e) => e.key).join(',')}`);
      fatalJson('config', EXIT.CONFIG, { missing: errors.map((e) => e.key), reason: errors[0].reason });
      return EXIT.CONFIG;
    }
  }

  // ---- DB + schema ----
  let pool = null;
  if (enabled('db') || enabled('schema')) {
    if (skip.has('db') || skip.has('schema')) {
      log('[preflight] skip db/schema');
    } else {
      let pg;
      try {
        pg = loadPg();
      } catch (e) {
        log('[preflight] FAIL runtime: 请在 server 目录或 api 镜像内运行（未找到 node_modules/pg）');
        fatalJson('runtime', EXIT.CONFIG, { reason: e?.code ?? 'SERVER_ROOT_NOT_FOUND' });
        return EXIT.CONFIG;
      }
      const Pool = pg.default?.Pool ?? pg.Pool;
      pool = new Pool({
        host: env.PGHOST, port: Number(env.PGPORT), user: env.PGUSER,
        password: env.PGPASSWORD, database: env.PGDATABASE,
        connectionTimeoutMillis: 5000, max: 1,
      });
      const db = await waitForDb(pool, { timeoutMs });
      if (!db.ok) {
        log(`[preflight] FAIL db: unreachable after ${db.ms}ms`);
        fatalJson('db', EXIT.DB, { reason: 'unreachable', attempts: db.attempts });
        await pool.end().catch(() => {});
        return EXIT.DB;
      }

      if (enabled('schema')) {
        let baseline;
        try {
          const { readFileSync } = await import('fs');
          baseline = JSON.parse(readFileSync('scripts/schema-baseline.json', 'utf8'));
        } catch {
          log('[preflight] FAIL schema: baseline 文件缺失或非法');
          fatalJson('schema', EXIT.SCHEMA, { reason: 'baseline-invalid' });
          await pool.end().catch(() => {});
          return EXIT.SCHEMA;
        }
        const actual = await fetchActualSchema(pool);
        const tableCount = new Set(actual.map((r) => r.table)).size;
        const schemaStrict = env.PREFLIGHT_SCHEMA_STRICT === '1';
        const decision = evaluateSchema(tableCount, compareSchema(actual, baseline), { strict: schemaStrict });
        if (decision.action === 'skip-first-run') {
          log('[preflight] WARN schema: 空库（0 张表）—— 视为首次启动，应用将自动建表');
        } else if (decision.action === 'warn') {
          log(`[preflight] WARN schema: 缺少表 ${decision.missingTables.join(',')} —— 应用启动时会自动创建；若怀疑误删，请先核对备份`);
        } else if (decision.action === 'fail') {
          const cmp = { ok: false, missing: decision.missing };
          const why = (decision.missingColumns ?? []).length > 0 ? 'missing-columns' : 'missing-tables(strict)';
          log(`[preflight] FAIL schema: ${why} missing=${cmp.missing.join(',')}`);
          fatalJson('schema', EXIT.SCHEMA, { reason: why, missing: cmp.missing });
          await pool.end().catch(() => {});
          return EXIT.SCHEMA;
        }
      }
      log(`[preflight] OK db=${db.ms}ms schema=baseline`);
      await pool.end().catch(() => {});
    }
  }

  // ---- 产物 ----
  if (enabled('artifacts')) {
    const a = checkArtifacts(distDir);
    if (!a.ok) {
      log(`[preflight] FAIL artifacts: ${a.reason}`);
      fatalJson('artifacts', EXIT.ARTIFACTS, { reason: a.reason });
      return EXIT.ARTIFACTS;
    }
  }

  log('[preflight] OK');
  log(JSON.stringify({ level: 'info', check: 'preflight', code: 0, ts: new Date().toISOString() }));
  return EXIT.OK;
}

// 直接执行时跑 CLI（被 import 时不跑）
if (process.argv[1] && process.argv[1].endsWith('preflight.mjs')) {
  run().then((code) => process.exit(code)).catch((e) => {
    log(`[preflight] FAIL unexpected: ${e?.name ?? 'Error'}`);
    fatalJson('preflight', EXIT.CONFIG, { reason: 'unexpected' });
    process.exit(EXIT.CONFIG);
  });
}
