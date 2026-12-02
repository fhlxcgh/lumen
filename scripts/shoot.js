'use strict';
/**
 * 页面验收截图：Chrome headless + CDP（零依赖，Node 内置 WebSocket）
 * 用法：node scripts/shoot.js   （需先启动 npm start）
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SITE = process.env.SITE || 'http://127.0.0.1:3000';
const OUT = path.join(require('../src/config').root, 'screenshots');
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitJson(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch { /* retry */ }
    await sleep(200);
  }
  throw new Error('CDP 未就绪：' + url);
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const waiters = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      return;
    }
    if (msg.method) waiters.slice().forEach((w) => { if (w.method === msg.method) { w.resolve(msg.params); waiters.splice(waiters.indexOf(w), 1); } });
  });
  const ready = new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const waitFor = (method, timeout = 15000) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('等待超时 ' + method)), timeout);
    waiters.push({ method, resolve: (p) => { clearTimeout(t); resolve(p); } });
  });
  return { ready, send, waitFor, close: () => ws.close() };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lumen-chrome-'));
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1', 'about:blank',
  ], { stdio: 'ignore' });

  const version = await waitJson(`http://127.0.0.1:${PORT}/json/version`);
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = connect(target.webSocketDebuggerUrl);
  await cdp.ready;
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  const logs = [];
  cdp.send('Runtime.consoleAPICalled').catch(() => {});
  await cdp.send('Log.enable').catch(() => {});

  // 收集页面错误
  const rawSend = cdp.send;
  cdp.send = rawSend;

  async function goto(url) {
    const loaded = cdp.waitFor('Page.loadEventFired');
    await cdp.send('Page.navigate', { url });
    await loaded;
    await sleep(900);
  }

  async function setStorage(values) {
    await goto(SITE + '/account.html');
    const expr = Object.entries(values).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)})`).join(';');
    await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true });
  }

  async function shoot(name, url, { width = 1440, height = 960, mobile = false, full = true } = {}) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile,
      screenWidth: width, screenHeight: height,
    });
    await goto(url);
    if (full) {
      await cdp.send('Runtime.evaluate', { expression: 'window.scrollTo(0,0)' });
      await sleep(350);
      const metrics = await cdp.send('Page.getLayoutMetrics');
      const cs = metrics.cssContentSize || metrics.contentSize;
      const h = Math.min(Math.ceil(cs.height), 3200);
      const res = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: h, scale: 1 },
      });
      fs.writeFileSync(path.join(OUT, name), Buffer.from(res.data, 'base64'));
    } else {
      const res = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, name), Buffer.from(res.data, 'base64'));
    }
    console.log('  ✓', name);
  }

  // ---- 准备登录态与购物车 ----
  const login = await fetch(SITE + '/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'demo@lumen.test', password: 'lumen1234' }),
  }).then((r) => r.json());
  const token = login.data.token;
  const orders = await fetch(SITE + '/api/orders', { headers: { authorization: 'Bearer ' + token } }).then((r) => r.json());
  const delivered = orders.data.find((o) => o.status === 'refunding' || o.status === 'delivered');
  const pending = orders.data.find((o) => o.status === 'pending_payment');

  const cart = [
    { id: 'p1', name: 'LUMEN Halo 头戴降噪耳机', price: 1299, qty: 1, color: '雾银' },
    { id: 'p5', name: 'LUMEN Nest 三合一充电座', price: 599, qty: 1, color: '霜白' },
  ];

  console.log('截图中…');
  await shoot('01-home-desktop.png', SITE + '/', { width: 1440, height: 960 });
  await shoot('02-home-mobile.png', SITE + '/', { width: 390, height: 844, mobile: true });

  await setStorage({ 'lumen:token': token, 'lumen:user': JSON.stringify(login.data.user), 'lumen:cart': JSON.stringify(cart) });
  await shoot('03-checkout.png', SITE + '/checkout.html', { width: 1440, height: 1100 });

  if (delivered) {
    await shoot('04-order-detail.png', SITE + '/order.html?no=' + encodeURIComponent(delivered.orderNo), { width: 1440, height: 1100 });
  }
  await shoot('05-account.png', SITE + '/account.html', { width: 1440, height: 1000 });

  // 收银台
  if (pending) {
    const pay = await fetch(SITE + `/api/orders/${pending.orderNo}/pay`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ channel: 'wechat' }),
    }).then((r) => r.json());
    if (pay.ok) await shoot('06-cashier.png', SITE + pay.data.redirectUrl, { width: 1000, height: 900 });
  }

  await setStorage({ 'lumen:admin': 'lumen-dev-admin-token' });
  await shoot('07-admin.png', SITE + '/admin.html', { width: 1440, height: 1200 });

  await shoot('08-carrier.png', SITE + '/mock/carrier', { width: 1000, height: 700 });

  // 页面级 JS 报错检查
  const errs = await cdp.send('Runtime.evaluate', {
    expression: 'JSON.stringify(window.__lumenErrors || [])', returnByValue: true,
  }).catch(() => ({ result: { value: '[]' } }));

  cdp.close();
  chrome.kill();
  console.log('\n完成，输出目录：' + OUT);
  if (errs.result && errs.result.value && errs.result.value !== '[]') console.log('页面错误：', errs.result.value);
}

main().catch((err) => { console.error(err); process.exit(1); });
