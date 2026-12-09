const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1440 }, deviceScaleFactor: 2 });
  await p.goto('file://' + __dirname + '/post_modelo.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: __dirname + '/../../final/doctorfit_avaliacao_natalia_carvalho_modelo.png' });
  await b.close();
})();
