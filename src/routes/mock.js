'use strict';
/**
 * Mock 支付收银台 + Mock 承运商控制台（仅 mock 驱动下可用）。
 * 收银台点击「确认支付」后：构造带 HMAC 签名的事件 → 走真实 notify 验签链路 → 订单转已支付并自动出运单。
 */
const express = require('express');
const config = require('../config');
const { getDb, now } = require('../db');
const payments = require('../services/payment.service');
const logistics = require('../services/logistics.service');
const adapters = require('../integrations/logistics');
const { sign } = require('../lib/sign');
const { money } = require('../lib/validate');
const { randomCode } = require('../lib/ids');
const { notFound } = require('../lib/errors');

const router = express.Router();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function shell({ title, body, script = '' }) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · LUMEN Sandbox</title>
<link rel="stylesheet" href="/assets/theme.css">
</head><body class="sandbox">
<div class="sandbox__band"><span class="dot"></span> LUMEN Sandbox · 非真实资金交易</div>
<main class="sandbox__wrap">${body}</main>
${script ? `<script>${script}</script>` : ''}
</body></html>`;
}

// ---------- 收银台 ----------
router.get('/mock/pay/:intentNo', (req, res, next) => {
  try {
    const intent = payments.getIntent(req.params.intentNo);
    const body = `
      <section class="pay-card">
        <p class="pay-card__brand">LUMEN 安全收银台</p>
        <h1 class="pay-card__amount">${money(intent.amountCents)}</h1>
        <p class="pay-card__meta">订单号 ${esc(intent.orderNo)} · 支付单号 ${esc(intent.intentNo)}</p>
        <div class="pay-card__channels">
          <label class="pay-channel"><input type="radio" name="ch" value="wechat" checked><span>微信支付</span></label>
          <label class="pay-channel"><input type="radio" name="ch" value="alipay" ${intent.channel === 'alipay' ? 'checked' : ''}><span>支付宝</span></label>
          <label class="pay-channel"><input type="radio" name="ch" value="unionpay" ${intent.channel === 'unionpay' ? 'checked' : ''}><span>银联云闪付</span></label>
        </div>
        <button class="btn-primary btn-block" id="payBtn">确认支付 ${money(intent.amountCents)}</button>
        <button class="btn-ghost btn-block" id="failBtn">模拟支付失败</button>
        <p class="pay-card__hint">这是链路验证用的沙箱收银台：确认后服务端会收到带签名的异步通知，验签、幂等、出运单全部走真实代码路径。</p>
      </section>
      <script>
      const intentNo = ${JSON.stringify(intent.intentNo)};
      const orderNo = ${JSON.stringify(intent.orderNo)};
      async function confirm(result){
        const ch = document.querySelector('input[name=ch]:checked').value;
        const btn = document.getElementById('payBtn');
        btn.disabled = true; btn.textContent = '处理中…';
        const r = await fetch('/mock/pay/' + intentNo + '/confirm', {
          method:'POST', headers:{'content-type':'application/json'},
          body: JSON.stringify({ result, channel: ch })
        });
        const j = await r.json();
        if (!j.ok) { alert(j.error ? j.error.message : '支付失败'); btn.disabled = false; btn.textContent = '重试'; return; }
        location.href = '/order.html?no=' + encodeURIComponent(orderNo);
      }
      document.getElementById('payBtn').onclick = () => confirm('success');
      document.getElementById('failBtn').onclick = () => confirm('failed');
      </script>`;
    res.type('html').send(shell({ title: '收银台', body }));
  } catch (err) { next(err); }
});

router.post('/mock/pay/:intentNo/confirm', (req, res, next) => {
  try {
    if (config.payment.driver !== 'mock') throw notFound('当前非 Mock 支付驱动');
    const intent = payments.getIntent(req.params.intentNo);
    const event = {
      eventId: `evt_${Date.now()}_${randomCode(4)}`,
      intentNo: intent.intentNo,
      status: req.body.result === 'failed' ? 'failed' : 'succeeded',
      transactionId: `TXN${Date.now()}${randomCode(4)}`,
      amountCents: intent.amountCents,
      paidAt: now(),
      channel: req.body.channel || intent.channel,
    };
    const raw = JSON.stringify(event);
    const signature = sign(config.payment.mock.secret, raw);
    const result = payments.handleNotify('mock', { rawBody: raw, signature, payload: event });
    res.json({ ok: true, data: result });
  } catch (err) { next(err); }
});

// ---------- 承运商控制台 ----------
router.get('/mock/carrier', (req, res, next) => {
  try {
    const list = logistics.listShipments({ limit: 30 });
    const rows = list.map((s) => `
      <tr>
        <td><span class="mono">${esc(s.trackingNo)}</span><div class="t-micro">${esc(s.carrierName)} · ${esc(s.orderNo)}</div></td>
        <td><span class="chip chip--${s.status}">${esc(s.statusLabel)}</span></td>
        <td class="t-right">
          ${s.status === 'delivered'
            ? '<span class="t-micro">已完成</span>'
            : `<button class="btn-sm" data-advance="${esc(s.trackingNo)}">推送下一站</button>`}
        </td>
      </tr>`).join('');

    const body = `
      <section class="panel">
        <h1 class="panel__title">承运商轨迹控制台</h1>
        <p class="panel__desc">模拟快递公司推送轨迹：每一步都带 HMAC 签名回调服务端，驱动订单状态 已支付 → 已发货 → 已签收。</p>
        <table class="table">
          <thead><tr><th>运单 / 订单</th><th>状态</th><th class="t-right">操作</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="3" class="t-center t-muted">暂无运单，先完成一笔支付</td></tr>'}</tbody>
        </table>
      </section>
      <script>
      document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-advance]');
        if (!btn) return;
        btn.disabled = true; btn.textContent = '推送中…';
        const r = await fetch('/mock/carrier/' + btn.dataset.advance + '/advance', { method:'POST' });
        const j = await r.json();
        if (!j.ok) { alert(j.error ? j.error.message : '推送失败'); btn.disabled = false; return; }
        location.reload();
      });
      </script>`;
    res.type('html').send(shell({ title: '承运商控制台', body }));
  } catch (err) { next(err); }
});

router.post('/mock/carrier/:trackingNo/advance', (req, res, next) => {
  try {
    if (config.logistics.driver !== 'mock') throw notFound('当前非 Mock 物流驱动');
    const db = getDb();
    const s = db.prepare('SELECT * FROM shipments WHERE tracking_no = ?').get(req.params.trackingNo);
    if (!s) throw notFound('运单不存在');
    const order = db.prepare('SELECT receiver_json FROM orders WHERE id = ?').get(s.order_id);
    let address = {};
    try { address = JSON.parse(order.receiver_json); } catch { address = {}; }
    const event = adapters.nextEvent(req.params.trackingNo, address);
    if (!event) return res.json({ ok: true, data: { done: true } });

    const payload = { eventId: `evt_${Date.now()}_${randomCode(4)}`, events: [{ trackingNo: req.params.trackingNo, ...event }] };
    const raw = JSON.stringify(payload);
    const signature = sign(config.logistics.mock.secret, raw);
    const result = logistics.handleWebhook('mock', { rawBody: raw, signature });
    return res.json({ ok: true, data: { ...result, event } });
  } catch (err) { return next(err); }
});

module.exports = router;
