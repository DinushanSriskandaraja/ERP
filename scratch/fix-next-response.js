const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('route.ts') || file.endsWith('route.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const apiDir = path.join(__dirname, '..', 'src', 'app', 'api');
const routeFiles = walk(apiDir);

let updatedFiles = 0;

routeFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  
  if (content.includes('NextResponse')) {
    // Replace NextResponse.json(...) with Response.json(...)
    content = content.replace(/NextResponse\.json/g, 'Response.json');
    // For NextResponse.redirect, we might need Response.redirect or keep it if not supported, but Response.redirect is standard.
    content = content.replace(/NextResponse\.redirect/g, 'Response.redirect');
    // Remove the import if it is no longer used
    if (!content.includes('NextResponse')) {
      content = content.replace(/import\s*{\s*NextResponse\s*}\s*from\s*['"]next\/server['"];?\n?/g, '');
    }
    fs.writeFileSync(file, content, 'utf-8');
    updatedFiles++;
  }
});

console.log(`Updated ${updatedFiles} files.`);
