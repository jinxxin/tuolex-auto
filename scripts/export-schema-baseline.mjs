#!/usr/bin/env node
/**
 * 导出 schema 基线（用于 CI 漂移检查）
 *
 * 用法（CI）：
 *   PG* 环境变量指向一个**空库** → node scripts/export-schema-baseline.mjs --init > /tmp/baseline.json
 *   --init 会调用 server/dist/db.js 的 initSchema() 跑全量迁移（禁止使用任何已有 dump）
 *
 * 输出：与 scripts/schema-baseline.json 同构的 JSON，**排序确定**（表按字母序，列按 ordinal），
 * 保证同样的库每次导出字节一致，diff 才有意义。
 */
import { writeFileSync } from 'fs';
import { createRequire } from 'module';
import { existsSync } from 'fs';
import { dirname, basename, join } from 'path';
import { fileURLToPath } from 'url';

/** 基线覆盖的表（与 scripts/schema-baseline.json 保持一致；改这里要同 PR 改 JSON） */
export const CANONICAL_TABLES = [
  'audit_logs',
  'aspice_processes',
  'fs_hazards',
  'project_members',
  'projects',
  'req_items',
  'seqs',
  'trace_links',
  'users',
];

/** 只对这些表的这些列做列级锁定（其余仅锁表存在） */
export const COLUMN_LOCKS = {
  users: ['username', 'passwordHash', 'role'],
};

/**
 * 纯函数：information_schema 行 → 基线 JSON。
 * 排序确定：表按字典序、列按字典序、固定缩进 + 末尾换行，保证两次导出字节一致。
 */
export function buildBaseline(rows, { generatedFrom = 'fresh-migrate', verifiedAt } = {}) {
  const byTable = new Map();
  for (const r of rows) {
    if (!byTable.has(r.table)) byTable.set(r.table, []);
    byTable.get(r.table).push(r.column);
  }

  const tables = {};
  for (const t of [...CANONICAL_TABLES].sort()) {
    if (!byTable.has(t)) continue; // 缺表交给调用方/CI 报红，不在这里静默补
    const lock = COLUMN_LOCKS[t];
    tables[t] = lock
      ? { columns: [...lock].filter((c) => byTable.get(t).includes(c)).sort() }
      : {};
  }

  const out = { version: 1, generatedFrom, tables, ignoreExtraTables: true, ignoreExtraColumns: true };
  if (verifiedAt) out.verifiedAt = verifiedAt; // 仅显式传入才写，避免每天 diff 假红
  return out;
}

/** 与 preflight 同一契约：向上找含 node_modules/pg 的那一层，不做魔法回退 */
function loadPg() {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i++) {
    for (const cand of [join(dir, 'server', 'node_modules', 'pg'), join(dir, 'node_modules', 'pg')]) {
      if (existsSync(join(cand, 'package.json'))) return createRequire(join(dirname(cand), 'index.js'))('pg');
    }
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  throw new Error('SERVER_ROOT_NOT_FOUND: 请在 server 目录或镜像内运行');
}

async function main() {
  const argv = process.argv.slice(2);
  const shouldInit = argv.includes('--init');
  const outPath = argv.find((a) => a.startsWith('--out='))?.split('=')[1];

  const pg = loadPg();
  const Pool = pg.default?.Pool ?? pg.Pool;
  const pool = new Pool({
    host: process.env.PGHOST, port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER, password: process.env.PGPASSWORD, database: process.env.PGDATABASE,
    max: 1,
  });

  try {
    if (shouldInit) {
      const { initSchema } = await import('../server/dist/db.js');
      await initSchema();
    }
    const r = await pool.query(
      `SELECT table_name AS table, column_name AS column
         FROM information_schema.columns
        WHERE table_schema = 'public'
        ORDER BY table_name, ordinal_position`,
    );
    const baseline = buildBaseline(r.rows);
    const missing = CANONICAL_TABLES.filter((t) => !(t in baseline.tables));
    if (missing.length > 0) {
      console.error(`[baseline] ❌ 迁移后仍缺表：${missing.join(', ')}`);
      process.exit(4);
    }
    const json = JSON.stringify(baseline, null, 2) + '\n';
    if (outPath) writeFileSync(outPath, json);
    else process.stdout.write(json);
  } finally {
    await pool.end().catch(() => {});
  }
}

if (process.argv[1] && process.argv[1].endsWith('export-schema-baseline.mjs')) {
  main().catch((e) => {
    console.error(`[baseline] FAIL ${e?.name ?? 'Error'}: ${e?.message ?? ''}`);
    process.exit(4);
  });
}
