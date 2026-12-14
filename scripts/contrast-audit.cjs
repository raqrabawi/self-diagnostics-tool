// Contrast audit (WCAG AA): run `npm run build && npx vite preview` then `node scripts/contrast-audit.cjs`.
// Walks every screen in light and dark, EN and AR, and lists text under 4.5:1 (3:1 for large text and icons).
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || require('os').tmpdir() + '/contrast-audit';
const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });

const measure = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => {
    const layers = []; let image = false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') image = true;
      const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
    return { bg, image };
  };
  const visible = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; if (n.classList?.contains('visually-hidden')) return false; } return true; };
  const opacityOf = (el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const desc = (el) => { const cls = [...el.classList].slice(0, 2).join('.'); const path = []; for (let n = el.parentElement; n && path.length < 2; n = n.parentElement) if (n.className && typeof n.className === 'string') path.unshift(n.className.split(' ')[0]); return `${path.join('>')}>${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}`; };
  const out = [];
  const disabledOf = (el) => !!el.closest('button:disabled, [aria-disabled="true"], input:disabled');
  // text
  for (const el of document.querySelectorAll('body *')) {
    if (['SCRIPT', 'STYLE', 'SVG', 'PATH'].includes(el.tagName.toUpperCase())) continue;
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!text || !visible(el)) continue;
    const cs = getComputedStyle(el); let fg = parse(cs.color); const { bg, image } = bgOf(el);
    fg = { ...fg, a: fg.a * opacityOf(el) }; const eff = blend(fg, bg);
    const size = parseFloat(cs.fontSize), weight = +cs.fontWeight; const large = size >= 24 || (size >= 18.66 && weight >= 700);
    out.push({ kind: 'text', what: desc(el), text: text.slice(0, 50), ratio: +ratio(eff, bg).toFixed(2), need: large ? 3 : 4.5, image, disabled: disabledOf(el) });
  }
  // icons (non-text, 3:1)
  for (const el of document.querySelectorAll('svg')) {
    if (!visible(el) || el.closest('button, a, .choice-end') && el.parentElement.textContent.trim()) continue;
    const cs = getComputedStyle(el); let fg = parse(cs.color); const { bg, image } = bgOf(el.parentElement);
    fg = { ...fg, a: fg.a * opacityOf(el) };
    out.push({ kind: 'icon', what: desc(el.parentElement), text: '', ratio: +ratio(blend(fg, bg), bg).toFixed(2), need: 3, image, disabled: disabledOf(el) });
  }
  // form controls borders (3:1)
  for (const el of document.querySelectorAll('input[type=checkbox], input[type=radio], .pill-button, .btn-outline, .button-outline')) {
    if (!visible(el)) continue; const cs = getComputedStyle(el); if (cs.appearance === 'none' && el.tagName === 'INPUT') {}
    const bc = parse(cs.borderTopColor); if (!bc || parseFloat(cs.borderTopWidth) === 0) continue; const { bg } = bgOf(el.parentElement);
    out.push({ kind: 'border', what: desc(el), text: el.textContent.trim().slice(0, 30), ratio: +ratio(blend(bc, bg), bg).toFixed(2), need: 3, image: false, disabled: disabledOf(el), info: true });
  }
  return out;
};

(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const theme of ['light', 'dark']) for (const lang of ['en', 'ar']) {
    const page = await browser.newPage({ viewport: { width: 393, height: 852 } }); page.setDefaultTimeout(5000);
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    const snap = async (name) => {
      await page.waitForTimeout(250);
      // Measure settled states: wait for entrance animations (not looping ones) to finish.
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
      const items = await page.evaluate(measure);
      await page.screenshot({ path: `${OUT}/${theme}-${lang}-${name}.png`, fullPage: true });
      report.push({ theme, lang, screen: name, items });
    };
    const go = async (q) => { await page.goto(`${BASE}?lang=${lang}&theme=${theme}`); await page.waitForSelector('.app'); };
    const click = async (name) => { await page.getByRole('button', { name }).first().click(); await page.waitForTimeout(150); await page.waitForFunction(() => !document.querySelector('[aria-busy=true]')); };
    const L = (en, ar) => (lang === 'en' ? en : ar);
    const toResult = async (svc, cat, issue, tag) => {
      await go(); await click(svc); await click(cat); await click(issue);
      if (tag === 'billing') await snap('checklist');
      const n = await page.locator('.check-action-done').count();
      for (let i = 0; i < n; i++) {
        if (tag === 'billing' && i === 0) {
          // Open the first check's details, snapshot the guided steps, and mark it done from there.
          await page.locator('.check-action-details').first().click(); await page.waitForTimeout(150);
          await snap('step-details');
          await page.locator('.action-bar button').first().click(); await page.waitForTimeout(150);
        } else {
          await page.locator('.check-action-done').first().click(); await page.waitForTimeout(60);
        }
      }
      if (tag === 'billing') await snap('checklist-done');
      await page.locator('.action-bar button').first().click();
      await page.waitForTimeout(200);
      if (tag === 'billing') await snap('confirm-dialog');
      await page.locator('[role=dialog] .agreement').click();
      await page.locator('[role=dialog] button').last().click();
      await page.waitForTimeout(2900);
      await snap(`scan-${tag}`);
      await page.waitForSelector('.result-card', { timeout: 15000 });
      await snap(`result-${tag}`);
    };
    try {
      await go(); await snap('service');
      await click(L('GSM', 'الموبايل')); await snap('category');
      await click(L('Calls', 'المكالمات')); await snap('issue');
      await toResult(L('GSM', 'الموبايل'), L('Calls', 'المكالمات'), L(/make local calls/, /مكالمات داخل الأردن/), 'billing');
      await page.locator('.action-bar button').nth(1).click(); await page.waitForTimeout(300); await snap('invoices');
      await page.locator('.action-bar button').first().click(); await page.waitForTimeout(300); await page.locator('.method-list > *').first().click(); await page.waitForTimeout(150); await snap('payment');
      await page.locator('.action-bar button').first().click(); await page.waitForTimeout(300); await snap('payment-review');
      await page.locator('.action-bar button').first().click(); await page.waitForTimeout(1500); await snap('payment-complete');
      await toResult(L('Fiber', 'الفايبر'), L('Internet connection', 'اتصال الفايبر'), L('No internet connection', /لا يوجد اتصال/), 'network-issue');
      await toResult(L('Fiber', 'الفايبر'), L('Internet connection', 'اتصال الفايبر'), L('Slow internet', /بطيء/), 'no-issue');
      await page.locator('.action-bar button').filter({ hasText: L('Contact', 'تواصل') }).first().click().catch(() => {});
      await page.waitForTimeout(300); await snap('contact');
    } catch (e) { errors.push('flow: ' + e.message.split('\n')[0]); await page.screenshot({ path: `${OUT}/${theme}-${lang}-FAIL.png`, fullPage: true }); }
    if (errors.length) console.error(theme, lang, errors);
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 1));
  const fails = [];
  for (const r of report) for (const i of r.items) if (!i.disabled && i.ratio < i.need && !(i.kind === 'border' && !/input/.test(i.what))) fails.push(`${r.theme}/${r.lang}/${r.screen}\t${i.kind}\t${i.ratio} < ${i.need}\t${i.what}\t${i.text}${i.image ? ' [image bg]' : ''}`);
  console.log([...new Set(fails)].join('\n') || 'no failures');
  console.log('screens:', [...new Set(report.map((r) => `${r.theme}/${r.lang}/${r.screen}`))].length);
})();
