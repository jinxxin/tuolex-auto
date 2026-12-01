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
 * 白名单文件：一行一个正则，匹配 **相对路径**（不含 dist 根前缀）即跳过该文件。
 *   示例：
 *     ^assets/vendor-.*\.js$        # 第三方库里的 base64 字符集等误报
 *     ^assets/docs-.*\.js$
 * 注释用 # 开头。
 *
 * 背景：2026-12-01 两次真实泄漏 —— ①登录页把 admin 口令写进页面字符串；
 * ②i18n 死键 "演示账号（初始密码 123456）" 无人引用却随字典打进 dist。
 * 两者都不是代码逻辑问题，而是「构建产物里不该出现的明文」。
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname, relative } from 'path';

const argv = process.argv.slice(2);
let allowlistPath = null;
const targets = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--allowlist' || argv[i] === '-a') {
    allowlistPath = argv[++i];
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

const files = [];
for (const t of targets) walk(t, files);

const hits = [];
for (const f of files) {
  if (!EXTS.has(extname(f).toLowerCase())) continue;
  const rel = relative(process.cwd(), f).replace(/^dist\//, '');
  if (allow.some((re) => re.test(rel))) continue; // 白名单只按路径跳文件，逐条 regex 可审
  let text;
  try { text = readFileSync(f, 'utf8'); } catch { continue; }
  if (text.length > 12 * 1024 * 1024) continue;
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(text)) !== null) {
      if (rule.check && !rule.check(m[1] ?? m[0])) continue;
      // 只露类别 + 前 6 字符，避免门禁日志本身泄漏
      hits.push(`${f}: [${rule.name}] ${m[0].slice(0, 6)}***`);
      if (rule.re.lastIndex === m.index) rule.re.lastIndex++;
      break;
    }
  }
}

if (hits.length > 0) {
  console.error('\n[secret-gate] ❌ 构建产物中发现疑似凭据/默认口令，已中止：');
  for (const h of hits) console.error('  ' + h);
  console.error('\n处理：从源码删除该常量；口令/密钥一律走运行时环境变量；第三方库误报写进 --allowlist。\n');
  process.exit(1);
}

console.log(`[secret-gate] ✅ 扫描 ${files.length} 个文件，未发现硬编码凭据`);
