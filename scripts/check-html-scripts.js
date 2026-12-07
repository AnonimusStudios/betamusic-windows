const fs = require('fs');
const vm = require('vm');
const files = ['widget.html', 'premium-widget.html', 'edge-tab.html'];
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  for (let index = 0; index < scripts.length; index++) {
    try { new vm.Script(scripts[index][1], { filename: `${file}#script-${index + 1}` }); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
if (!process.exitCode) console.log('Sintaxis JavaScript de widget.html, premium-widget.html y edge-tab.html: correcta.');
