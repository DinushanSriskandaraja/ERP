const fs = require('fs');
const path = require('path');

function replaceSymlinks(dir) {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.lstatSync(fullPath);
    if (stat.isSymbolicLink()) {
      const targetPath = fs.realpathSync(fullPath);
      console.log(`Replacing symlink ${fullPath} with real directory ${targetPath}`);
      fs.unlinkSync(fullPath);
      fs.cpSync(targetPath, fullPath, { recursive: true });
    } else if (stat.isDirectory()) {
      replaceSymlinks(fullPath);
    }
  }
}

console.log('Fixing symlinks in .next/standalone...');
replaceSymlinks(path.join(__dirname, '.next', 'standalone'));
console.log('Symlinks fixed successfully.');

if (fs.existsSync('.env.local')) {
  console.log('Copying .env.local to standalone directory...');
  fs.cpSync('.env.local', path.join(__dirname, '.next', 'standalone', '.env.local'));
}
