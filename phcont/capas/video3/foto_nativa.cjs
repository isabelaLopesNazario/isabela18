// Gera a capa no tamanho nativo da foto (sem reduzir), mantendo 9:16
const { chromium } = require('playwright');
(async () => {
  const escala = parseFloat(process.argv[4] || '1');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: escala });
  await p.goto('file://' + process.argv[2], { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
})();
