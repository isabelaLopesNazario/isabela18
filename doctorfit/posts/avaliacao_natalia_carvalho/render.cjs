const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });   // 2160x2700 para impressão
  await p.goto('file://' + __dirname + '/post.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: __dirname + '/../../final/doctorfit_avaliacao_natalia_carvalho.png' });
  await b.close();
})();
