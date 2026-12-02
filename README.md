# LUMEN Shop · 苹果美学电商（前端 + 后端 + 支付 + 物流）

在「LUMEN 电商首页 UI 方案」成果基础上补齐完整后端：商品/库存/订单/优惠券、支付（含签名回调与退款）、物流（含运单与轨迹推送），并在浏览器里跑通「加购 → 结算 → 支付 → 发货 → 签收 → 退款」全链路。

- 前端：复用设计稿首页（视觉与交互未改动，仅注入数据水合与结算跳转），新增结算 / 订单 / 账户 / 运营台四页，统一使用设计稿 Token
- 后端：Node.js 22 + Express 4 + SQLite（Node 内置 `node:sqlite`，**零原生依赖、免安装数据库**）
- 支付：适配器架构，默认 Mock 沙箱（可跑通签名/幂等/退款），可切换支付宝电脑网站支付（RSA2）
- 物流：适配器架构，默认 Mock 承运商（可推送轨迹），预留快递100 真实轨迹驱动

---

## 1. 快速开始

```bash
# 要求 Node >= 22.5（node:sqlite 需要 --experimental-sqlite，已写进 npm scripts）
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start                 # http://localhost:3000
```

首次启动自动建库并写入 8 款商品（与首页 8 张卡一一对应）。

```bash
npm run demo              # 生成演示账号与三笔不同状态的订单
npm test                  # 26 项单元 + 接口集成测试
npm run e2e               # 浏览器端到端：加购→支付→签收→退款（需服务已启动）
npm run shots             # 页面验收截图 → screenshots/
```

| 入口 | 地址 | 说明 |
|---|---|---|
| 店铺首页 | http://localhost:3000/ | 原设计稿，商品/价格/库存由 API 水合 |
| 结算 | `/checkout.html` | 需登录；地址、优惠券、运费、支付方式 |
| 订单详情 | `/order.html?no=LM...` | 状态、物流时间线、支付/退款操作 |
| 我的账户 | `/account.html` | 注册/登录 + 订单列表 |
| 运营后台 | `/admin.html` | 令牌 `ADMIN_TOKEN`（默认 `lumen-dev-admin-token`） |
| 沙箱收银台 | `/mock/pay/:intentNo` | 确认支付 → 触发真实签名回调 |
| 承运商台 | `/mock/carrier` | 推送下一站轨迹 |

演示账号：`demo@lumen.test` / `lumen1234`

---

## 2. 目录结构

```
lumen-shop/
├─ src/
│  ├─ app.js / server.js / config.js
│  ├─ db/                 schema.sql · 连接与事务 · 种子数据
│  ├─ lib/                JWT+scrypt 鉴权 · 校验 · HMAC/RSA2 签名 · 单号
│  ├─ middleware/         鉴权（用户/运营）· 统一错误 · 限流
│  ├─ services/           商品 · 购物车报价 · 订单 · 支付 · 物流 · 运费优惠券
│  ├─ integrations/
│  │  ├─ payment/         index.js（mock / alipay 适配器）
│  │  └─ logistics/       index.js（mock / kuaidi100 适配器）
│  └─ routes/             catalog · auth · orders · payments · admin · webhooks · mock
├─ public/
│  ├─ index.html          设计稿首页（仅追加两个 script）
│  ├─ checkout.html · order.html · account.html · admin.html
│  └─ assets/             theme.css（Token 源自设计稿）· api.js · home-bridge.js · art.svg
├─ tests/                 unit.test.js · api.test.js
├─ scripts/               demo.js · e2e.js · shoot.js
├─ screenshots/           验收截图
└─ design/                原视觉/体验规范（随项目归档）
```

---

## 3. 核心设计

### 3.1 金额与计价

- 全链路使用**整数分**，只在展示层格式化为 `¥1,299`，避免浮点误差。
- 客户端提交结算只允许 `{ skuId, qty }`；**价格、库存、运费、优惠、总额一律服务端重算**（有测试用例验证「客户端传 priceCents 无效」）。
- 运费：满 ¥399 免运费；偏远地区（新疆/西藏/内蒙古/青海/宁夏/海南/港澳台）固定 ¥20；其余 ¥12。
- 优惠券：`LUMEN50`（满 ¥499 减 ¥50）、`NEW100`（满 ¥999 减 ¥100）、`FREESHIP`（免运费），含门槛/次数/有效期校验。

### 3.2 订单与库存

- 下单在单个事务内完成：校验 → 条件扣减库存（`UPDATE ... WHERE stock >= qty`，`changes!==1` 即超卖拦截）→ 写订单/明细 → 库存流水 → 优惠券计数。
- `Idempotency-Key` 头 + `(user_id, idempotency_key)` 唯一索引：重复提交返回原订单，不重复扣库存。
- 待支付订单 30 分钟超时自动关闭并回补库存（读取订单时惰性清理）。
- 状态机：`pending_payment → paid → shipped → delivered`，旁支 `cancelled`、`refunding → refunded`。状态不合法一律 409。

### 3.3 支付（Adapters）

统一接口：`createPayment / verifyNotify / refund`。

**Mock 驱动（默认）**
1. `POST /api/orders/:no/pay` 创建支付意图（`PI...`），返回 `/mock/pay/:intentNo`。
2. 收银台点击确认 → 服务端构造事件并用 `HMAC-SHA256(t + '.' + rawBody)` 签名。
3. 走真实回调端点 `POST /api/payments/notify/mock`：验签 → 时间戳 5 分钟窗口 → 金额比对 → 事件幂等（`gateway_events` 唯一键）→ 支付单成功 → 订单 `paid` → **自动向承运商下单**。
4. 重放同一 `eventId` 返回 `duplicated: true`，不会重复发货（有测试）。

**切换真实支付宝**

```env
PAYMENT_DRIVER=alipay
ALIPAY_APP_ID=2021...
ALIPAY_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
ALIPAY_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n..."
ALIPAY_NOTIFY_URL=https://your-domain.com/api/payments/notify/alipay
ALIPAY_RETURN_URL=https://your-domain.com/order.html
```

驱动已实现 `alipay.trade.page.pay` 的 RSA2 参数签名（参数排序、剔除空值、`sign_type=RSA2`）、异步通知 RSA2 验签（剔除 `sign/sign_type`、校验 `app_id`、比对金额与 `trade_status`）、`alipay.trade.refund` 退款调用。**未配置密钥时接口返回 503 并给出明确提示**，不会静默降级。

### 3.4 物流（Adapters）

统一接口：`createShipment`（出运单）、轨迹回调、轨迹推进。

- 支付成功即调用承运商下单，写入 `shipments` 与首条轨迹「商家已打印电子面单，等待揽收」。
- 轨迹回调 `POST /api/webhooks/logistics/:provider`：同一套 HMAC 验签 + 事件幂等，轨迹入库并按状态联动订单（`picked_up/in_transit → shipped`，`delivered → delivered`）。
- 运营台/承运商台可逐步推进：`已揽收 → 运输中 → 派送中 → 已签收`；订单页每 10 秒轮询刷新时间线。
- `LOGISTICS_DRIVER=kuaidi100` 预留真实轨迹查询/订阅；电子面单下单需对接快递公司（菜鸟云打印/快递100 云打印），未配置时明确报 `NOT_CONFIGURED` 而非假装成功。

### 3.5 退款

买家申请（`requested`）→ 运营审核：通过则调用支付适配器退款（Mock 返回退款流水号，支付宝走 `trade.refund`）→ 订单 `refunded`、支付单 `refunded`、**库存回补**并记流水；驳回则订单按发货进度回退到 `paid/shipped/delivered`。

### 3.6 安全

- 密码 `scrypt`（N=16384, 每用户随机盐），登录接口 10 次/分钟限流。
- JWT HS256，7 天有效；运营接口用 `x-admin-token`，长度相同才 `timingSafeEqual`。
- 回调签名全部 `timingSafeEqual` + 时间窗；支付/物流事件幂等表防重放。
- 全链路 SQL 参数绑定；前端渲染用户数据统一 `esc()` 转义。
- 响应头 `X-Content-Type-Options / X-Frame-Options / Referrer-Policy / Permissions-Policy`。
- 生产环境默认关闭 Mock 收银台与承运商台（`ENABLE_SANDBOX=false`），并应在网关层再加 HTTPS 与 WAF。

---

## 4. API 一览

| 方法 | 路径 | 鉴权 | 说明 |
|---|---|---|---|
| GET | `/api/health` | — | 健康检查（含驱动/商品数） |
| GET | `/api/products?category=&q=&sort=` | — | 商品列表（featured/price_asc/price_desc/rating） |
| GET | `/api/products/:slug` | — | 商品详情（含规格、库存） |
| GET | `/api/shipping/quote?province=&subtotal=` | — | 运费试算 |
| POST | `/api/cart/quote` | — | 服务端报价（小计/运费/优惠/合计） |
| POST | `/api/auth/register` · `/login` | — | 注册 / 登录 |
| GET | `/api/auth/me` | 用户 | 当前用户 |
| GET/POST/DELETE | `/api/addresses` | 用户 | 收货地址 |
| POST | `/api/orders` | 用户 | 下单（`Idempotency-Key`） |
| GET | `/api/orders` · `/api/orders/:no` | 用户 | 订单列表 / 详情 |
| POST | `/api/orders/:no/pay` | 用户 | 创建支付意图 |
| POST | `/api/orders/:no/cancel` | 用户 | 取消未支付订单 |
| POST | `/api/orders/:no/refund` | 用户 | 申请退款 |
| GET | `/api/orders/:no/tracking` | 用户 | 物流轨迹 |
| GET | `/api/payments/channels` | — | 可用支付方式 |
| GET | `/api/payments/:intentNo` | 可选 | 支付单状态（轮询） |
| POST | `/api/payments/notify/:provider` | 签名 | 支付异步通知 |
| POST | `/api/webhooks/logistics/:provider` | 签名 | 物流轨迹推送 |
| GET | `/api/admin/orders` · `/shipments` · `/refunds` · `/stats` | 运营 | 运营查询 |
| POST | `/api/admin/orders/:no/ship` | 运营 | 补出运单 |
| POST | `/api/admin/shipments/:tno/advance` | 运营 | 推进轨迹（Mock） |
| POST | `/api/admin/refunds/:no/approve` · `/reject` | 运营 | 退款审核 |

响应统一 `{ ok, data }` / `{ ok:false, error:{ code, message, details } }`。

---

## 5. 验证结果

### 5.1 接口测试（`npm test`，26/26 通过）

覆盖：商品目录与 404、免运费/偏远运费/优惠券/超卖、注册登录与弱密码、JWT 篡改与过期、密码哈希、幂等下单不重复扣库存、客户端改价无效、取消回补库存、支付回调验签（篡改/过期/金额不符/重放）、自动出运单、轨迹签名与状态联动、退款审核与库存回补、运营令牌鉴权。

### 5.2 浏览器 E2E（`npm run e2e`，全部通过）

```
[1] 首页水合 ¥299 → 加购角标 1 → 写入购物车
[2] 注册 → 结算页报价 ¥299 + 运费 ¥12 = ¥311 → 提交
[3] 收银台金额一致 → 签名回调 → 订单「已支付」→ 自动出运单 SF...
[4] 承运商推送 4 条轨迹 → 页面「已签收」，时间线 5 条
[5] 申请退款 → 订单「退款中」
```

### 5.3 页面截图（`screenshots/`）

首页桌面/移动、结算、订单详情（含轨迹）、账户、收银台、运营后台、承运商台。移动端 390px 无横向溢出（`scrollWidth === innerWidth`）。

---

## 6. 已知限制与后续

1. **真实收款/面单需商户资质**：支付宝需企业账号与应用私钥；电子面单需快递公司（菜鸟/快递100 云打印）签约。当前以 Mock 跑通全部代码路径，切换只改环境变量与驱动。
2. 商品为单规格（与设计稿 8 张卡一致）；多规格/SPU-SKU 已在表结构预留，未做前端选规格交互。
3. 优惠券为单张互斥，暂不支持叠加与自动选优。
4. 订单超时采用「读取时惰性清理」，生产建议加定时任务与消息通知（短信/邮件/企微）。
5. SQLite 适合单机与演示；高并发场景替换为 PostgreSQL（服务层已按仓储边界拆分，迁移集中在 `src/db`）。

---

## 7. 与设计稿的关系

`public/index.html` 仅追加两行脚本（`assets/api.js`、`assets/home-bridge.js`），设计 Token、玻璃拟态、动效、无障碍焦点环均未改动；桥接层负责把卡片价格/库存/评分替换为服务端数据、售罄与低库存标记、结算按钮跳转、导航「我的订单」入口。新增页面复用同一份 Token（`assets/theme.css` 首段逐字取自设计稿 `:root`）。
