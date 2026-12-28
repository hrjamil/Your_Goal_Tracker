const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(www)) {
  fs.rmSync(www, { recursive: true, force: true });
}
fs.mkdirSync(www, { recursive: true });

const items = ['index.html', 'manifest.json', 'sw.js', 'css', 'js', 'assets'];
for (const item of items) {
  const srcPath = path.join(root, item);
  if (fs.existsSync(srcPath)) {
    copyRecursive(srcPath, path.join(www, item));
  }
}

console.log('Prepared www/ directory for Capacitor sync.');
