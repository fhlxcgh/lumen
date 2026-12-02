'use strict';
/**
 * 物流适配器：统一「下单出运单 / 轨迹推送验签 / 轨迹推进」三类能力。
 * 默认 mock（本地全链路可跑）；kuaidi100 为真实轨迹查询/订阅驱动（需密钥）。
 */
const config = require('../../config');
const { trackingNo: makeTrackingNo } = require('../../lib/ids');

const mock = {
  name: 'mock',
  createShipment({ orderNo, address }) {
    const carrier = address && /广东|北京|上海/.test(address.province || '') ? 'JD' : 'SF';
    return {
      carrier,
      carrierName: config.logistics.mock.carriers[carrier],
      trackingNo: makeTrackingNo(carrier),
      status: 'created',
      initialEvent: {
        status: 'created',
        description: '商家已打印电子面单，等待揽收',
        location: address ? `${address.province}${address.city}` : '',
        happenedAt: new Date().toISOString(),
      },
    };
  },
};

const FLOW = [
  { status: 'picked_up', description: '快件已揽收', offsetMinutes: 0 },
  { status: 'in_transit', description: '快件已发出，运往目的地转运中心', offsetMinutes: 180 },
  { status: 'out_for_delivery', description: '快件已到达派送网点，正在派送', offsetMinutes: 300 },
  { status: 'delivered', description: '快件已签收，感谢使用', offsetMinutes: 360 },
];

/** Mock 承运商：按顺序推进下一条轨迹（运营台 / 承运商控制台可触发） */
function nextEvent(trackingNoValue, address = {}) {
  const db = require('../../db').getDb();
  const s = db.prepare('SELECT * FROM shipments WHERE tracking_no = ?').get(trackingNoValue);
  if (!s) return null;
  const done = db.prepare('SELECT status FROM shipment_events WHERE shipment_id = ?').all(s.id).map((e) => e.status);
  const idx = FLOW.findIndex((f) => !done.includes(f.status));
  if (idx < 0) return null;
  const step = FLOW[idx];
  return {
    status: step.status,
    description: step.description,
    location: address.city ? `${address.province}${address.city}` : '区域转运中心',
    happenedAt: new Date(Date.now() + step.offsetMinutes * 60 * 1000).toISOString(),
  };
}

const kuaidi100 = {
  name: 'kuaidi100',
  createShipment() {
    const err = new Error('快递100 仅提供轨迹查询/订阅，电子面单下单需对接快递公司（菜鸟云打印 / 快递100 云打印）。请配置 LOGISTICS_DRIVER=mock 或接入面单服务商。');
    err.code = 'NOT_CONFIGURED';
    throw err;
  },
};

const DRIVERS = { mock, kuaidi100 };

function current() {
  const name = config.logistics.driver;
  const driver = DRIVERS[name];
  if (!driver) throw new Error(`未知物流驱动：${name}`);
  return driver;
}

module.exports = {
  current,
  createShipment: (payload) => current().createShipment(payload),
  nextEvent,
  FLOW,
};
