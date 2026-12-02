'use strict';
/**
 * 种子数据：与设计稿首页 8 张商品卡一一对应（id/颜色/价格严格取自 data-* 属性）。
 * 商品 id 同时作为 sku id（单一规格），便于前端 localStorage 购物车直接映射。
 */
const { getDb, now } = require('./index');

const PRODUCTS = [
  {
    id: 'p1', slug: 'halo', name: 'LUMEN Halo 头戴降噪耳机', subtitle: '自适应降噪 · 40 小时续航',
    category: 'audio', price: 129900, compare: 159900, rating: 4.9, ratingCount: 1284,
    badge: '新品', color: '雾银', art: '#art-halo', stock: 8,
    description: 'Halo 用双芯自适应降噪把城市噪声压低到近乎静默，40 小时续航覆盖一整周通勤。记忆棉耳罩与 268g 轻量头梁，让长时间佩戴不再成为负担。',
    specs: [['单元', '40mm 生物振膜'], ['降噪深度', '最高 -42dB'], ['续航', '40 小时（ANC 开）'], ['重量', '268g'], ['连接', '蓝牙 5.4 / USB-C / 3.5mm']],
  },
  {
    id: 'p2', slug: 'air-open', name: 'LUMEN Air Open 开放式耳机', subtitle: '4.2g 轻量 · 不入耳久戴不闷',
    category: 'audio', price: 89900, compare: 109900, rating: 4.8, ratingCount: 962,
    badge: '口碑', color: '云雾白', art: '#art-airopen', stock: 40,
    description: '单耳 4.2g，钛丝耳挂贴合耳廓，不入耳的设计让耳道保持通透。定向声场把声音送进耳朵，也把内容留在你身边。',
    specs: [['重量', '4.2g / 单耳'], ['续航', '9 小时 + 32 小时充电盒'], ['防护', 'IPX5'], ['连接', '蓝牙 5.4']],
  },
  {
    id: 'p3', slug: 'orb', name: 'LUMEN Orb 桌面音箱', subtitle: '360° 声场 · 空间自适应',
    category: 'speaker', price: 149900, compare: 169900, rating: 4.9, ratingCount: 734,
    badge: '旗舰', color: '月光银', art: '#art-orb', stock: 6,
    description: '一只哑光球体，把 360° 声场均匀铺满房间。内置麦克风每 30 秒扫描空间反射，自动修正低频堆积。',
    specs: [['功率', '2 × 30W'], ['频响', '38Hz – 22kHz'], ['声场', '360° 全向'], ['接口', 'Wi-Fi 6 / 蓝牙 5.4 / AUX']],
  },
  {
    id: 'p4', slug: 'beam', name: 'LUMEN Beam 悬浮台灯', subtitle: '无频闪 · 色温 2700–6500K',
    category: 'light', price: 119900, compare: 139900, rating: 4.8, ratingCount: 651,
    badge: null, color: '霜白', art: '#art-beam', stock: 25,
    description: '磁悬浮灯臂让光源真正悬在桌面之上，照明均匀度 0.85。环境光感应自动调节亮度，深夜阅读不刺眼。',
    specs: [['照度', '中心 1200 lux'], ['显色', 'Ra 97'], ['色温', '2700–6500K'], ['功率', '18W']],
  },
  {
    id: 'p5', slug: 'nest', name: 'LUMEN Nest 三合一充电座', subtitle: '手机 / 手表 / 耳机 一次归位',
    category: 'charge', price: 59900, compare: 69900, rating: 4.7, ratingCount: 1180,
    badge: null, color: '霜白', art: '#art-nest', stock: 60,
    description: '一条线喂饱三件设备。磁吸对位自动校准，15W 快充不发热堆积，硅胶底衬让夜里放下手机几乎没有声音。',
    specs: [['无线', 'Qi2 15W'], ['手表', '5W 磁吸'], ['耳机', '5W'], ['材质', '铝合金 + 液态硅胶']],
  },
  {
    id: 'p6', slug: 'arc', name: 'LUMEN Arc 铝合金电脑支架', subtitle: '六档高度 · 一体折弯',
    category: 'office', price: 39900, compare: 45900, rating: 4.7, ratingCount: 842,
    badge: null, color: '银白', art: '#art-arc', stock: 30,
    description: '整块 6 系铝合金一体折弯，没有一颗外露螺丝。六档高度把屏幕抬到视线齐平，颈椎不再前倾。',
    specs: [['材质', '6063 铝合金'], ['承重', '8kg'], ['档位', '6 档'], ['适配', '11–17 英寸']],
  },
  {
    id: 'p7', slug: 'flow', name: 'LUMEN Flow 65W 氮化镓充电器', subtitle: '三口同充 · 单口 65W',
    category: 'charge', price: 29900, compare: 34900, rating: 4.9, ratingCount: 2043,
    badge: '热卖', color: '凝白', art: '#art-flow', stock: 120,
    description: '氮化镓方案把 65W 塞进 32mm 立方体。双 C 口 + 单 A 口智能分配功率，笔记本、手机、耳机同时满速。',
    specs: [['总功率', '65W'], ['接口', '2 × USB-C + 1 × USB-A'], ['协议', 'PD3.0 / PPS / QC4+'], ['体积', '32 × 32 × 40mm']],
  },
  {
    id: 'p8', slug: 'slate', name: 'LUMEN Slate 低轴机械键盘', subtitle: '矮轴静音 · 三模连接',
    category: 'office', price: 109900, compare: 124900, rating: 4.8, ratingCount: 512,
    badge: null, color: '雾银', art: '#art-slate', stock: 15,
    description: '18mm 超薄机身，矮轴结构保留清晰段落感又把噪音压低 40%。铝合金上盖与 PBT 键帽，长期使用不打油。',
    specs: [['轴体', '矮轴静音（45g）'], ['布局', '75% / 84 键'], ['连接', '2.4G / 蓝牙 / USB-C'], ['续航', '背光关 120 小时']],
  },
];

const COUPONS = [
  { code: 'LUMEN50', type: 'fixed', value: 5000, min: 49900, max: 500, desc: '满 ¥499 减 ¥50' },
  { code: 'NEW100', type: 'fixed', value: 10000, min: 99900, max: 200, desc: '新客满 ¥999 减 ¥100' },
  { code: 'FREESHIP', type: 'free_ship', value: 0, min: 0, max: 9999, desc: '免运费（不限门槛）' },
];

function seed({ force = false } = {}) {
  const db = getDb();
  const ts = now();
  const existing = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;

  if (force) {
    db.exec('DELETE FROM shipment_events; DELETE FROM shipments; DELETE FROM refunds; DELETE FROM inventory_logs; DELETE FROM order_items; DELETE FROM payments; DELETE FROM orders;');
    db.exec('DELETE FROM skus; DELETE FROM products;');
  } else if (existing > 0) {
    return { inserted: 0, skipped: existing };
  }

  const insProduct = db.prepare(`INSERT INTO products
    (id, slug, name, subtitle, category, price_cents, compare_at_cents, rating, rating_count, badge, color, art, description, specs_json, sort_order, active, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`);
  const insSku = db.prepare('INSERT INTO skus (id, product_id, name, price_cents, stock, active) VALUES (?,?,?,?,?,1)');
  const insCoupon = db.prepare('INSERT OR REPLACE INTO coupons (code, type, value_cents, min_subtotal, max_uses, used_count, active, description) VALUES (?,?,?,?,?,0,1,?)');

  db.exec('BEGIN');
  try {
    PRODUCTS.forEach((p, i) => {
      insProduct.run(p.id, p.slug, p.name, p.subtitle, p.category, p.price, p.compare,
        p.rating, p.ratingCount, p.badge, p.color, p.art, p.description,
        JSON.stringify(p.specs.map(([k, v]) => ({ label: k, value: v }))), i, ts);
      insSku.run(p.id, p.id, p.color, p.price, p.stock);
    });
    COUPONS.forEach((c) => insCoupon.run(c.code, c.type, c.value, c.min, c.max, c.desc));
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { inserted: PRODUCTS.length, skipped: 0 };
}

module.exports = { seed, PRODUCTS };

if (require.main === module) {
  const force = process.argv.includes('--force');
  const r = seed({ force });
  console.log(`[seed] 商品 ${r.inserted} 条，跳过 ${r.skipped} 条，优惠券 ${COUPONS.length} 张`);
}
