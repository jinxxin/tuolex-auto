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
