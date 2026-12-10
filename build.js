/* Skrip build tanpa dependensi: menggabungkan index.template.html dan seluruh partials/*.html menjadi satu index.html utuh. */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname);
const templatePath = path.join(root, 'index.template.html');
const outputPath = path.join(root, 'index.html');

const template = fs.readFileSync(templatePath, 'utf8');
let count = 0;

const html = template.replace(/^[ \t]*<!--\s*@include\s+([^\s]+)\s*-->[ \t]*$/gm, (match, relPath) => {
  const fullPath = path.resolve(root, relPath);
  if (!fullPath.startsWith(root + path.sep) || !fs.existsSync(fullPath)) {
    throw new Error('Partial tidak ditemukan: ' + relPath);
  }
  const indent = match.match(/^[ \t]*/)[0];
  const content = fs.readFileSync(fullPath, 'utf8').trimEnd();
  count += 1;
  return content.split(/\r?\n/).map(line => (line ? indent + line : '')).join('\n');
});

fs.writeFileSync(outputPath, html.replace(/\r\n/g, '\n'), 'utf8');
console.log(`Berhasil menggabungkan ${count} partial ke index.html (${Buffer.byteLength(html, 'utf8')} byte).`);
