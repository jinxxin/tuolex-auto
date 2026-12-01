#!/usr/bin/env node
/**
 * 构建期密钥门禁（dist 扫描）— 零依赖、不联网、fail-closed
 *
 * 用法：
 *   node check-dist-secrets.mjs <dist 目录…>
 *   node check-dist-secrets.mjs --allowlist .secret-gate-allowlist <dist 目录…>
 *
 * 命中即打印 file:line（打码）并 exit 1，用于 Dockerfile / CI 构建阶段最后一步，
 * 防止「源码里的常量、默认口令、死文案」被打进公网产物。
 *
 * 白名单文件：一行一个正则，匹配**相对路径**（相对每个被扫描目录的根）即跳过该文件。
 *   示例：
 *     ^assets/vendor-.*\.js$        # 第三方库里的 base64 字符集等误报
 *     ^assets/docs-.*\.js$
 *   注释用 # 开头。
 *
 * 退出码：0 通过 / 1 命中 / 2 用法或环境错误（含目标目录不存在、扫描到 0 个文件）
 *
 * 背景：2026-12-01 两次真实泄漏 —— ①登录页把 admin 口令写进页面字符串；
 * ②i18n 死键 "演示账号（初始密码 123456）" 无人引用却随字典打进 dist。
 * 两者都不是代码逻辑问题，而是「构建产物里不该出现的明文」。
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname, relative, sep, resolve } from 'path';

const argv = process.argv.slice(2);
let allowlistPath = null;
let maxBytes = 12 * 1024 * 1024; // 可用 --max-bytes 调整；超限即失败（大文件正是藏密钥的姿势）
const targets = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--allowlist' || argv[i] === '-a') {
    allowlistPath = argv[++i];
  } else if (argv[i] === '--max-bytes') {
    const n = Number(argv[++i]);
    if (!Number.isFinite(n) || n <= 0) {
      console.error('[secret-gate] ❌ --max-bytes 需要正整数');
      process.exit(2);
    }
    maxBytes = n;
  } else {
    targets.push(argv[i]);
  }
}
if (targets.length === 0) {
  console.error('[secret-gate] 用法: node check-dist-secrets.mjs [--allowlist <file>] <dist 目录…>');
  process.exit(2); // fail-closed：参数不对也算失败，避免 CI 里静默跳过
}

const allow = [];
if (allowlistPath) {
  let raw;
  try {
    raw = readFileSync(allowlistPath, 'utf8');
  } catch (e) {
    console.error(`[secret-gate] ❌ --allowlist 文件不存在或不可读: ${allowlistPath}`);
    process.exit(2); // fail-closed：给了白名单就必须能读到
  }
  for (const line of raw.split('\n')) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    try {
      allow.push(new RegExp(s));
    } catch {
      console.error(`[secret-gate] ❌ 白名单正则非法: ${s}`);
      process.exit(2);
    }
  }
}

const EXTS = new Set(['.js', '.mjs', '.cjs', '.html', '.css', '.json', '.map', '.txt', '.svg']);

const RULES = [
  // 独立键名 + 「像口令的值」：避开 inputPassword / password:"Password" 这类 UI 属性
  {
    name: '硬编码口令赋值',
    re: /(?<![A-Za-z0-9_])(?:password|passwd|adminPassword|jwtSecret|internalToken|externalToken|captchaSecret|apiKey|api_key|accessKey)\s*[:=]\s*['"`]([^'"`\s]{8,})['"`]/gi,
    check: (v) => /[A-Za-z]/.test(v) && /[0-9!@#$%^&*_\-]/.test(v) && !/^(password|passwd|changeme|placeholder)$/i.test(v),
  },
  { name: '已知开发默认值', re: /(?:change-me|change_me|dev-secret|dev-token|easyx-internal-dev-token|easyx-external-ref-token|easyx-captcha-secret|easyx-bom-delegation-dev-secret)/gi },
  { name: '云厂商密钥', re: /(?:AKID[A-Za-z0-9]{13,}|LTAI[A-Za-z0-9]{12,}|sk-[A-Za-z0-9]{20,})/g },
  { name: '私钥块', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: '弱口令字面量', re: /['"`](?:123456|admin123|password123|admin888)['"`]/g },
  // 2026-12-01 事故复现：口令词后面直接跟数字（"初始密码 123456"、"默认口令：888888"）
  // 该形状不会命中上面的「弱口令字面量」（值没有被引号单独包裹）。
  // 拆成中英两条：中文允许省略分隔符（事故串就是"初始密码 123456"），英文必须有 :/= 且加词边界，
  // 避免 password2024 / inputPassword1234 这类误报；两边都排除 19xx/20xx 年份。
  {
    name: '口令词+数字弱值(zh)',
    re: /(?:初始|默认|演示)(?:口令|密码|账号)\s*[:：=为是]?\s*['"`]?(\d{4,8})['"`]?/gi,
    check: (v) => !/^(19|20)\d{2}$/.test(v),
  },
  {
    name: '口令词+数字弱值(en)',
    re: /(?<![A-Za-z0-9_])(?:password|passwd|pwd)\s*[:=]\s*['"`]?(\d{4,8})['"`]?/gi,
    check: (v) => !/^(19|20)\d{2}$/.test(v),
  },
];

function walk(dir, out) {
  let st;
  try { st = statSync(dir); } catch { return; }
  if (st.isFile()) { out.push(dir); return; }
  if (!st.isDirectory()) return;
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const e of entries) {
    if (e === 'node_modules' || e === '.git') continue;
    walk(join(dir, e), out);
  }
}

// 每个 target 各自算「相对根」，白名单正则不受调用方 cwd 影响
const files = [];
for (const t of targets) {
  const abs = resolve(t);
  let st;
  try { st = statSync(abs); } catch {
    console.error(`[secret-gate] ❌ 目标不存在或不可读: ${t}`);
    process.exit(2); // fail-closed：路径写错不能当成"没扫到问题"
  }
  const root = st.isDirectory() ? abs : resolve(abs, '..');
  const raw = [];
  walk(abs, raw);
  for (const f of raw) files.push({ abs: f, rel: relative(root, f).split(sep).join('/') });
}

const scannable = files.filter((f) => EXTS.has(extname(f.abs).toLowerCase()));
if (scannable.length === 0) {
  console.error(`[secret-gate] ❌ 在 ${targets.join(', ')} 下没有扫描到任何可检文件（构建产物为空或路径不对）`);
  process.exit(2); // fail-closed
}

const hits = [];
const oversized = [];
for (const { abs: f, rel } of scannable) {
  if (allow.some((re) => re.test(rel))) continue; // 白名单只按路径跳文件，逐条 regex 可审
  let text;
  try { text = readFileSync(f, 'utf8'); } catch { continue; }
  if (text.length > maxBytes) { oversized.push(`${f} (${Math.round(text.length / 1024 / 1024)}MB)`); continue; }
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    let shown = 0;
    while ((m = rule.re.exec(text)) !== null) {
      if (rule.check && !rule.check(m[1] ?? m[0])) continue;
      // 只露类别 + 前 6 字符 + 行号，避免门禁日志本身泄漏
      const line = text.slice(0, m.index).split('\n').length;
      hits.push(`${f}:${line} [${rule.name}] ${m[0].slice(0, 6)}***`);
      shown++;
      if (rule.re.lastIndex === m.index) rule.re.lastIndex++;
      if (shown >= 3) break; // 每个规则每文件最多报 3 处，够定位即可
    }
  }
}

if (oversized.length > 0) {
  console.error(`[secret-gate] ❌ 有 ${oversized.length} 个文件超过 ${Math.round(maxBytes / 1024 / 1024)}MB，未扫描（fail-closed）：`);
  for (const o of oversized.slice(0, 5)) console.error('  ' + o);
  console.error('  产物里出现超大文件本身就可疑；确属正常请显式提高上限：--max-bytes <字节数>');
  process.exit(2);
}

if (hits.length > 0) {
  console.error('\n[secret-gate] ❌ 构建产物中发现疑似凭据/默认口令，已中止：');
  for (const h of hits) console.error('  ' + h);
  console.error('\n处理：从源码删除该常量；口令/密钥一律走运行时环境变量；第三方库误报写进 --allowlist。\n');
  process.exit(1);
}

console.log(`[secret-gate] ✅ 扫描 ${scannable.length} 个文件，未发现硬编码凭据`);
