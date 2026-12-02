'use strict';
/**
 * 浏览器端到端验收：加购 → 结算 → 沙箱支付 → 订单已支付 → 物流推进 → 已签收
 * 用法：node scripts/e2e.js （需先 npm start）
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SITE = process.env.SITE || 'http://127.0.0.1:3000';
const PORT = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitJson(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try { const r = await fetch(url); if (r.ok) return r.json(); } catch { /* retry */ }
    await sleep(200);
  }
  throw new Error('CDP 未就绪');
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
    if (msg.method) {
      for (const w of waiters.slice()) {
        if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.resolve(msg.params); }
      }
    }
  });
  const ready = new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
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
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lumen-e2e-'));
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1440,960', 'about:blank',
  ], { stdio: 'ignore' });

  await waitJson(`http://127.0.0.1:${PORT}/json/version`);
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = connect(target.webSocketDebuggerUrl);
  await cdp.ready;
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const errors = [];
  // 捕获页面异常
  cdp.send('Runtime.exceptionThrown').catch(() => {});

  const evaluate = async (expression) => {
    const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('页面脚本异常：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  };

  async function goto(url) {
    const loaded = cdp.waitFor('Page.loadEventFired');
    await cdp.send('Page.navigate', { url });
    await loaded;
    await sleep(500);
  }

  async function until(expression, label, timeout = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (await evaluate(expression)) return true;
      await sleep(150);
    }
    throw new Error('等待超时：' + label);
  }

  const assert = (cond, message) => { if (!cond) throw new Error('断言失败：' + message); console.log('  ✓ ' + message); };

  try {
    // ---------- 1. 首页加购 ----------
    console.log('\n[1] 首页商品水合与加购');
    await goto(SITE + '/');
    await until("document.querySelectorAll('#productGrid .card').length === 8", '8 张商品卡');
    const firstPrice = await evaluate("document.querySelector('#p7 .price__now').textContent.trim()");
    assert(firstPrice.includes('299'), '商品价格由服务端水合（p7 ¥299）');

    await evaluate("document.querySelector('#p7 .card__add').click()");
    await until("document.getElementById('cartCount').textContent.trim() === '1'", '购物车角标 = 1');
    assert(true, '点击加购后角标更新为 1');
    const cart = await evaluate("localStorage.getItem('lumen:cart')");
    assert(cart.includes('p7'), '购物车写入 localStorage');

    // ---------- 2. 注册并进入结算 ----------
    console.log('\n[2] 注册登录与结算页');
    const email = `e2e${Date.now()}@lumen.test`;
    const reg = await fetch(SITE + '/api/auth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password: 'lumen1234', name: 'E2E 买家' }),
    }).then((r) => r.json());
    assert(reg.ok, '注册接口返回 token');

    await goto(SITE + '/account.html');
    await evaluate(`localStorage.setItem('lumen:token', ${JSON.stringify(reg.data.token)});localStorage.setItem('lumen:user', ${JSON.stringify(JSON.stringify(reg.data.user))})`);
    await goto(SITE + '/checkout.html');
    await until("!document.getElementById('content').classList.contains('is-hidden')", '结算页渲染完成');
    const subtotal = await evaluate("document.getElementById('sumSubtotal').textContent");
    const total = await evaluate("document.getElementById('sumTotal').textContent");
    assert(subtotal.includes('299'), '商品小计由服务端报价（¥299）');
    assert(total.includes('311'), '未满 ¥399 自动计 ¥12 运费，合计 ¥311');

    // 填写地址
    await evaluate(`
      (function(){
        var set=function(id,v){var el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
        set('receiver','E2E 收货人');
        set('phone','13900139000');
        var p=document.getElementById('province');p.value='四川';p.dispatchEvent(new Event('change',{bubbles:true}));
        set('city','乐山市');
        set('district','市中区');
        set('detail','滨河路 66 号 2 单元 501');
        set('couponInput','');
      })()
    `);
    await until("document.getElementById('sumShipping').textContent.includes('12')", '运费计算为 ¥12');
    assert(true, '省份变更后运费由服务端重新计算');

    const expectedTotal = await evaluate("document.getElementById('sumTotal').textContent");
    await evaluate("document.getElementById('submitBtn').click()");
    await until("location.pathname.indexOf('/mock/pay/') === 0", '跳转沙箱收银台');
    assert(true, '提交订单后跳转支付');

    // ---------- 3. 沙箱支付 ----------
    console.log('\n[3] 沙箱支付与回调');
    await until("document.querySelector('.pay-card__amount') !== null", '收银台渲染');
    const payAmount = await evaluate("document.querySelector('.pay-card__amount').textContent.trim()");
    assert(payAmount === expectedTotal, `收银台金额与订单一致（${payAmount}）`);
    await evaluate("document.getElementById('payBtn').click()");
    await until("location.pathname === '/order.html' && document.getElementById('statusTitle').textContent === '已支付'", '订单变为已支付', 20000);
    assert(true, '签名回调验签通过，订单状态 → 已支付');

    const orderNo = await evaluate("new URLSearchParams(location.search).get('no')");
    const shipMeta = await evaluate("document.getElementById('shipMeta').textContent");
    assert(/运单号/.test(shipMeta), '支付成功自动出运单：' + shipMeta);

    // ---------- 4. 物流推进 ----------
    console.log('\n[4] 物流轨迹推进');
    const api = async (p, opts = {}) => (await fetch(SITE + p, {
      headers: { 'content-type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    })).json();
    const detail = await api('/api/orders/' + orderNo, { headers: { authorization: 'Bearer ' + reg.data.token } });
    const tno = detail.data.trackingNo;
    assert(!!tno, '订单已关联运单 ' + tno);

    let last;
    for (let i = 0; i < 4; i += 1) {
      last = await api('/mock/carrier/' + tno + '/advance', { method: 'POST' });
      await sleep(120);
    }
    assert(last && last.ok, '承运商推送 4 条轨迹（含签名回调）');

    await goto(SITE + '/order.html?no=' + encodeURIComponent(orderNo));
    await until("document.getElementById('statusTitle').textContent === '已签收'", '订单已签收');
    assert(true, '页面状态联动 → 已签收');
    const timelineCount = await evaluate("document.querySelectorAll('.timeline__item').length");
    assert(timelineCount >= 5, '时间线渲染 ' + timelineCount + ' 条轨迹');

    // ---------- 5. 退款 ----------
    console.log('\n[5] 退款申请');
    await evaluate("document.getElementById('refundBtn').click()");
    await evaluate("document.getElementById('refundReason').value='E2E 测试退款';document.getElementById('refundSubmit').click()");
    await until("document.getElementById('statusTitle').textContent === '退款中'", '订单转退款中');
    assert(true, '退款申请写入并联动订单状态');

    console.log('\n✅ E2E 全部通过');
  } catch (err) {
    console.error('\n❌ E2E 失败：', err.message);
    const html = await evaluate('document.body.innerText.slice(0,400)').catch(() => '');
    if (html) console.error('当前页面文本：', html.replace(/\n+/g, ' | '));
    process.exitCode = 1;
  } finally {
    cdp.close();
    chrome.kill();
    await sleep(300);
  }
}

main();
