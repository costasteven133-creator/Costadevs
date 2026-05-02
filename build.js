const fs = require('fs');
const path = require('path');

const productsDir = path.join(__dirname, '_products');
const outputDir = path.join(__dirname, '_data');

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);
if (!fs.existsSync(productsDir)) {
  fs.writeFileSync(path.join(outputDir, 'products.json'), '[]');
  process.exit(0);
}

const files = fs.readdirSync(productsDir).filter(f => f.endsWith('.md'));

const products = files.map(file => {
  const content = fs.readFileSync(path.join(productsDir, file), 'utf8');
  const lines = content.split('\n');
  const data = {};
  let inFrontmatter = false;
  for (const line of lines) {
    if (line.trim() === '---') { inFrontmatter = !inFrontmatter; continue; }
    if (inFrontmatter) {
      const match = line.match(/^(\w+):\s*"?(.+?)"?$/);
      if (match) data[match[1]] = match[2].trim();
    }
  }
  return data;
}).filter(p => p.name && p.price);

fs.writeFileSync(path.join(outputDir, 'products.json'), JSON.stringify(products, null, 2));
console.log(`Built ${products.length} products.`);
