const fs = require('fs');
const path = require('path');

const baseDir = 'C:/Users/40972377/.cowork/质量指标看板';
const outDir = 'C:/Users/40972377/.cowork/.tmp/github-upload/data';

const data = JSON.parse(fs.readFileSync(path.join(baseDir, 'data/parsed.json'), 'utf8'));
const whitelist = JSON.parse(fs.readFileSync(path.join(baseDir, 'data/site-whitelist.json'), 'utf8'));
data.siteWhitelist = whitelist;

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'parsed.json'), JSON.stringify(data));

const stat = fs.statSync(path.join(outDir, 'parsed.json'));
console.log('parsed.json size:', Math.round(stat.length / 1024 * 10) / 10, 'KB');
console.log('Done');
