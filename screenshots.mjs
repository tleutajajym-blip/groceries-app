import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

const OUT = '/Users/dianaalmetova/Desktop/screenshots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });

const wait = (ms) => new Promise(r => setTimeout(r, ms));

const shot = async (filename) => {
  await wait(1800);
  await page.screenshot({ path: path.join(OUT, filename) });
  console.log('✓', filename);
};

const tap = async (text) => {
  await page.evaluate((t) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.trim() === t) { node.parentElement.click(); return; }
    }
  }, text);
};

// ── Авторизация через React internals ──
const reactSetInput = async (selector, value) => {
  await page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector, value);
};

const fillVerificationCode = async () => {
  // Используем keyboard tab для переключения между полями
  await page.evaluate(() => { document.querySelector('input')?.focus(); });
  for (const digit of ['1','2','3','4']) {
    await page.keyboard.type(digit);
    await wait(200);
  }
};

// ── 1. Splash ──
await page.goto('http://localhost:8081', { waitUntil: 'networkidle0' });
await shot('01_splash.png');

// ── 2. Onboarding ──
await wait(3000);
await shot('02_onboarding.png');

// ── 3. Signup ──
await tap('Get Started');
await wait(1000);
await shot('03_signup.png');

// Вводим телефон
await reactSetInput('input', '7771234567');
await wait(400);

// ── 4. Verification ──
await tap('Continue');
await wait(1200);
await shot('04_verification.png');

// Заполняем код
await fillVerificationCode();
await wait(600);
await tap('Verify');
await wait(3000);

// ── 5. Home ──
await shot('05_home.png');

// ── 6. Explore ──
await tap('Explore');
await shot('06_explore.png');

// ── 7. Search — открываем из поиска ──
await tap('Home');
await wait(1500);
// Нажимаем строку поиска
await page.evaluate(() => {
  const els = [...document.querySelectorAll('[tabindex="0"]')];
  const search = els.find(el => el.innerText?.includes('Search Store'));
  if (search) search.click();
});
await wait(1000);
await reactSetInput('input', 'apple');
await shot('07_search.png');

// ── 8. Категории ──
await tap('Explore');
await wait(1200);
// Нажимаем первую категорию
await page.evaluate(() => {
  const cards = [...document.querySelectorAll('[tabindex="0"]')].filter(el => el.querySelector('img'));
  if (cards[0]) cards[0].click();
});
await shot('08_categories.png');

// ── 9. Favourites ──
await tap('Favourites');
await shot('09_favourites.png');

// ── 10. Cart ──
await tap('Cart');
await shot('10_cart.png');

// ── 11. Profile ──
await tap('Profile');
await shot('11_profile.png');

// ── 12. Product details ──
await tap('Home');
await wait(2500);
await page.evaluate(() => {
  const cards = [...document.querySelectorAll('[tabindex="0"]')].filter(el => el.querySelector('img') && el.getBoundingClientRect().top > 100);
  if (cards[0]) cards[0].click();
});
await shot('12_product_details.png');

await browser.close();
console.log('\nВсе скриншоты в:', OUT);
