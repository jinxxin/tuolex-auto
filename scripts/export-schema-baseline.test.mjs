import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBaseline, CANONICAL_TABLES } from './export-schema-baseline.mjs';

// 21. 导出器纯函数：结构 + 排序确定性（这次 CI 红的直接原因就是它被漏搬）

test('21a. 结构正确：9 张表、只有 users 带列、忽略额外表/列', () => {
  const rows = [
    { table: 'users', column: 'username' },
    { table: 'users', column: 'passwordHash' },
    { table: 'users', column: 'role' },
    { table: 'users', column: 'createdAt' },   // 基线之外的列，必须被忽略
    { table: 'projects', column: 'id' },       // 只锁表存在
  ];
  const b = buildBaseline(rows, { verifiedAt: '2026-12-01' });

  assert.equal(b.version, 1);
  assert.equal(b.generatedFrom, 'fresh-migrate');
  assert.equal(b.ignoreExtraTables, true);
  assert.equal(b.ignoreExtraColumns, true);
  assert.deepEqual(Object.keys(b.tables), ['projects', 'users']); // 字典序
  assert.deepEqual(b.tables.users.columns, ['passwordHash', 'role', 'username']); // 字典序
  assert.deepEqual(b.tables.projects, {});
  assert.equal(b.tables.users.columns.includes('createdAt'), false);
});

test('21b. 缺表不静默补：只输出实际存在的表', () => {
  const b = buildBaseline([{ table: 'users', column: 'username' }]);
  assert.deepEqual(Object.keys(b.tables), ['users']);
  assert.equal('audit_logs' in b.tables, false);
});

test('21c. 确定性：同一批行换顺序 → JSON 字节一致', () => {
  const a = [
    { table: 'users', column: 'role' },
    { table: 'seqs', column: 'id' },
    { table: 'users', column: 'username' },
    { table: 'users', column: 'passwordHash' },
  ];
  const b = [...a].reverse();
  assert.equal(JSON.stringify(buildBaseline(a)), JSON.stringify(buildBaseline(b)));
});

test('21d. 不传 verifiedAt 时不写时间戳（否则每天 diff 假红）', () => {
  const b = buildBaseline([{ table: 'users', column: 'username' }]);
  assert.equal('verifiedAt' in b, false);
});

test('21e. CANONICAL_TABLES 与仓库基线文件一致', async () => {
  const { readFileSync } = await import('node:fs');
  const onDisk = JSON.parse(readFileSync(new URL('./schema-baseline.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(onDisk.tables).sort(), [...CANONICAL_TABLES].sort());
});
