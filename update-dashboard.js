/**
 * 品质看板一键更新脚本
 * 用法: alink update-dashboard.js
 *
 * 流程：
 * 1. 合并 parsed.json + siteWhitelist → github-upload/data/parsed.json
 * 2. git commit + push 到 GitHub
 * 3. GitHub Pages 自动构建部署
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BASE = 'C:/Users/40972377/.cowork/质量指标看板';
const REPO = 'C:/Users/40972377/.cowork/.tmp/github-upload';
const DATA_DIR = path.join(REPO, 'data');

console.log('=== 品质看板数据更新 ===\n');

// 1. 读取数据
console.log('[1/4] 读取数据源...');
const data = JSON.parse(fs.readFileSync(path.join(BASE, 'data/parsed.json'), 'utf8'));
const whitelist = JSON.parse(fs.readFileSync(path.join(BASE, 'data/site-whitelist.json'), 'utf8'));
data.siteWhitelist = whitelist;

// 2. 写入 github-upload 目录
console.log('[2/4] 写入 parsed.json...');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const outFile = path.join(DATA_DIR, 'parsed.json');
fs.writeFileSync(outFile, JSON.stringify(data));
const sizeKB = Math.round(fs.statSync(outFile).length / 1024);
console.log(`  → ${sizeKB} KB`);

// 3. Git commit
console.log('[3/4] 提交到 git...');
const date = new Date().toLocaleString('zh-CN');
execSync(`git add data/parsed.json`, { cwd: REPO, stdio: 'inherit' });
try {
  execSync(`git commit -m "data: 更新看板数据 (${date})"`, { cwd: REPO, stdio: 'inherit' });
} catch (e) {
  // 可能没有变更
  if (e.stdout && e.stdout.toString().includes('nothing to commit')) {
    console.log('  → 数据无变更，跳过提交');
  } else {
    throw e;
  }
}

// 4. Git push
console.log('[4/4] 推送到 GitHub...');
try {
  execSync(`git push origin main`, { cwd: REPO, stdio: 'inherit' });
  console.log('\n✅ 推送成功！GitHub Pages 将在 1-2 分钟内自动更新');
  console.log('   访问: https://auxin-1.github.io/quality-dashboard/');
} catch (e) {
  console.error('\n❌ 推送失败:', e.message);
  console.error('请检查网络连接或 git 认证');
  process.exit(1);
}
