# LUMEN 视觉设计规范 v1.3

> 交付对象：前端工程师（Phase 3 直接落地为 HTML/CSS）
> 适用范围：电商首页（移动端优先，Desktop ≥1024px 增强）
> 本文件所有 CSS 片段均为**可直接复制**的真实代码；所有色值均带实测对比度。
> 作者：视觉设计负责人 visual-lead ｜ 协作：team-lead / ux-lead

---

## 0. 一句话定位

> **「把光做成材料」—— 用一层薄而清的浅蓝玻璃，承载精密工业感的产品，让留白比装饰更贵。**

不是"给卡片加模糊"，而是**先造光，再让玻璃折射光**。这是本设计与廉价毛玻璃的分水岭。

---

## 1. 美学方向

### 1.1 三条设计原则

| # | 原则 | 具体含义（可检验） | 落地判据 |
|---|---|---|---|
| P1 | **光优先于色** | 背景永远不是"纯色 + 模糊"，而是"有色光斑 + 玻璃折射"。玻璃面板下方必须存在至少 1 个色相光源。 | 任一玻璃元素，删除其下方 aurora 光斑后视觉即失败 → 说明它不该是玻璃 |
| P2 | **大留白的纪律性** | 留白是网格的产物，不是随意加 padding。区块间距必须是 8pt 标尺值；Hero 上下留白 ≥ 96px（desktop）。 | 任意两区块间距落在 8 的倍数上；无 37px / 54px 这类"手感值" |
| P3 | **一屏一主角** | 每个视口只有 1 个视觉焦点（1 个大标题 或 1 个产品 或 1 个 CTA）。其余元素降级为 ink-500 及以下存在感。 | 一屏内 `font-size ≥ 40px` 的元素不超过 1 个；实心强调色块不超过 1 个 |

补充（克制感）：**动效只做"位移 / 透明度 / 阴影 / 模糊"四类**，不做旋转、弹跳、3D 翻转、颜色闪烁。

### 1.2 像什么 / 不像什么（边界）

**要像：**
- Apple 官网的产品页（大标题 + 居中产品 + 一句利益点 + 一个按钮）
- 高级护肤品包装上的哑光玻璃瓶
- 晨光穿过磨砂玻璃的冷白偏蓝
- 精密仪器的阳极氧化铝 + 蓝宝石玻璃

**不能像：**
- ❌ 塑料感：大面积 `rgba(255,255,255,.95)` + 高饱和 blur = 乳白色亚克力 → **廉价**
- ❌ 脏灰：玻璃下方是白/灰底，`backdrop-filter` 只能模糊"没有颜色的东西"，结果是一片灰雾
- ❌ 霓虹/赛博：蓝色发光描边 + 深色底 + 高饱和渐变 → 游戏感，不是精品电商
- ❌ 玻璃叠玻璃超过 2 层 → 透光率归零，视觉糊成一团
- ❌ 所有元素都有阴影 + 都有圆角 + 都有渐变 → 平均用力 = 没有重点
- ❌ 中文标题用很细的字重（200/300）→ 中文笔画会碎，必须 ≥ 500

---

## 2. 色彩系统

### 2.1 色板总表（含实测对比度）

> 对比度 = 相对白色 `#FFFFFF` 计算；"玻璃底对比"= 相对 `#EAF1FA`（玻璃面板的典型合成色）计算。
> 判定依据 WCAG 2.1：正文 AA ≥ 4.5:1；大字（≥18.66px bold 或 ≥24px）/ 非文本 UI 组件 ≥ 3:1。

#### 中性色（带蓝调，禁用纯灰）

| Token | HEX | OKLCH（近似） | 用途 | on #FFF | on 玻璃 |
|---|---|---|---|---|---|
| `--ink-900` | `#0B1220` | `oklch(0.18 0.028 258)` | 主标题 / 正文主色 / 深色按钮底 | **18.4:1** | 16.1:1 |
| `--ink-800` | `#1D2A3D` | `oklch(0.28 0.030 255)` | 次标题、导航选中态 | 13.4:1 | 11.7:1 |
| `--ink-700` | `#3A4A60` | `oklch(0.38 0.029 254)` | 正文（长段落）| 9.1:1 | 7.9:1 |
| `--ink-500` | `#55657D` | `oklch(0.48 0.028 253)` | 次要文本 / 描述 / 价格旁注 | **5.93:1** | **5.21:1** ✅ |
| `--ink-400` | `#7A879C` | `oklch(0.60 0.025 255)` | 仅限 ≥ 18px 辅助字 / 图标 / 占位符 | 3.64:1 ⚠️ | 3.19:1 ⚠️ |
| `--ink-300` | `#A8B4C4` | `oklch(0.75 0.020 255)` | 图标灰态、装饰线 | — | — |
| `--ink-200` | `#D3DCE7` | `oklch(0.88 0.016 253)` | 分割线 / 输入框描边 | — | — |
| `--ink-100` | `#E7EDF4` | `oklch(0.93 0.010 250)` | 浅色填充块、骨架屏 | — | — |
| `--ink-50` | `#F2F6FA` | `oklch(0.97 0.006 240)` | 页脚底、交替区带 | — | — |

> ⚠️ `--ink-400` 及更浅色**禁止**用于正文 / 价格 / 按钮文字。它只允许出现在：图标、占位符、≥18px 的辅助说明、禁用态文字。

#### 背景与光（背景渐变层）

| Token | HEX | 用途 |
|---|---|---|
| `--bg-base` | `#F4F8FC` | 页面最底层基色（冷白偏蓝）|
| `--bg-elevated` | `#FBFDFF` | 抬升区带（卡片下方/轮播背景）|
| `--bg-tint-1` | `#DCEBFA` | aurora 光斑 A（主，左上）|
| `--bg-tint-2` | `#E9F4FD` | aurora 光斑 B（中，右下）|
| `--bg-tint-3` | `#EAF7F4` | aurora 光斑 C（微量青绿，避免全蓝单调）|
| `--bg-tint-4` | `#F7F1FB` | aurora 光斑 D（微量冷紫，制造真实光感）|
| `--bg-scrim` | `rgba(11,18,32,.42)` | 图片上文字遮罩（黑色系，带蓝调）|

#### 强调色（Accent）

| Token | HEX | OKLCH | 用途 | 对比度 |
|---|---|---|---|---|
| `--accent-700` | `#084FA8` | `oklch(0.44 0.16 258)` | 玻璃上的链接文字、强调文字、徽标文字 | **7.79:1** ✅ |
| `--accent-600` | `#0A66D6` | `oklch(0.55 0.19 258)` | 主按钮底、focus ring、选中态 | **5.40:1** ✅ |
| `--accent-500` | `#2E8BFF` | `oklch(0.66 0.18 255)` | **仅装饰**：光晕、渐变、图标高亮 | 3.36:1 ❌ 禁用于文字 |
| `--accent-300` | `#8CBEFF` | `oklch(0.80 0.10 250)` | 插图、图形元素 | — |
| `--accent-100` | `#D6E9FF` | `oklch(0.92 0.045 240)` | 浅底徽标、进度条轨道 | — |

> 🔒 **硬规则**：`--accent-500` 永远不承载文字。它是"光"，不是"色"。

#### 功能色

| Token | HEX | 用途 | 对比度 |
|---|---|---|---|
| `--success-600` | `#0B7A57` | 成功提示文字、库存充足 | **5.34:1** ✅ |
| `--success-100` | `#DFF3EA` | 成功标签底 | — |
| `--warn-600` | `#B4600A` | 低库存、预计延迟 | **4.55:1** ✅ |
| `--warn-100` | `#FBEEDD` | 警示标签底 | — |
| `--danger-600` | `#C0342B` | 错误、售罄、表单报错 | **5.57:1** ✅ |
| `--danger-100` | `#FBE9E7` | 错误底 | — |
| `--star` | `#12192A` | 评分星（用墨色而非金色，更克制）| — |

#### 阴影色（禁用纯黑）

| Token | 值 | 用途 |
|---|---|---|
| `--shadow-hairline` | `rgba(16,42,84,.05)` | 1px 级发丝影（卡片贴地感）|
| `--shadow-soft` | `rgba(16,42,84,.08)` | 近景柔影 |
| `--shadow-ambient` | `rgba(16,42,84,.16)` | 远景环境影（大扩散）|
| `--shadow-accent` | `rgba(10,102,214,.32)` | 主按钮彩色投影 |
| `--shadow-inner-light` | `rgba(255,255,255,.95)` | 内高光（顶部 1px）|
| `--shadow-inner-dark` | `rgba(120,158,200,.28)` | 内暗边（底部 1px，让玻璃有厚度）|

---

### 2.2 浅蓝玻璃精确配方（核心）

#### ① 分层结构（必须四层齐全，缺一层就"脏"）

```
[L3 顶面高光] 1px inset 白线（左/上）
[L2 玻璃主体] 半透白渐变 + backdrop-filter: blur() saturate() brighten()
[L1 底边厚度] 1px inset 暗线（右/下）
[L0 环境光]  玻璃下方的 aurora 光斑（没有这个，前面三层全废）
```

#### ② 变量定义

```css
:root {
  /* ---- Glass: 3 个强度等级，全站只允许这 3 种 ---- */
  /* L1 轻玻璃：分类胶囊、标签、极轻按下 */
  --glass-lite-bg:        rgba(255, 255, 255, 0.38);
  --glass-lite-blur:      14px;
  --glass-lite-saturate:  160%;
  --glass-lite-border:    rgba(255, 255, 255, 0.55);

  /* L2 标准玻璃：商品卡片、信息面板、次级按钮（最常用） */
  --glass-bg:             rgba(255, 255, 255, 0.55);
  --glass-blur:           24px;
  --glass-saturate:       180%;
  --glass-border:         rgba(255, 255, 255, 0.72);

  /* L3 厚玻璃：吸顶导航、浮动购物车条、Toast、弹层 */
  --glass-thick-bg:       rgba(255, 255, 255, 0.72);
  --glass-thick-blur:     32px;
  --glass-thick-saturate: 200%;
  --glass-thick-border:   rgba(255, 255, 255, 0.85);
}
```

#### ③ `.glass` 类（可直接复制）

```css
/* ============ LUMEN GLASS L2 (标准) ============ */
.glass {
  position: relative;
  isolation: isolate;
  border-radius: var(--r-card, 24px);
  border: 1px solid var(--glass-border);

  /* 明暗对角渐变：左上更亮，右下更透 —— 模拟 135° 光源穿透玻璃 */
  background:
    linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.66) 0%,
      rgba(255, 255, 255, 0.34) 42%,
      rgba(226, 240, 255, 0.30) 100%
    );

  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) brightness(1.06);
  backdrop-filter:         blur(var(--glass-blur)) saturate(var(--glass-saturate)) brightness(1.06);

  /* 五层阴影：内高光 → 内暗边 → 发丝 → 近影 → 远景 */
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),      /* 顶面高光 */
    inset 1px 0 0 rgba(255, 255, 255, 0.55),      /* 左侧高光 */
    inset 0 -1px 0 rgba(120, 158, 200, 0.26),     /* 底边厚度 */
    0 1px 2px rgba(16, 42, 84, 0.04),
    0 10px 24px -12px rgba(16, 42, 84, 0.14),
    0 32px 64px -32px rgba(16, 42, 84, 0.18);
}

/* 斜向高光扫过（玻璃的"清透"感来源，不可省） */
.glass::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    118deg,
    rgba(255, 255, 255, 0.55) 0%,
    rgba(255, 255, 255, 0) 34%,
    rgba(255, 255, 255, 0) 70%,
    rgba(198, 225, 255, 0.22) 100%
  );
  /* 中段一条极窄的镜面反射 */
  mask-image: linear-gradient(to bottom, transparent 0%, #000 18%, #000 30%, transparent 46%);
}
```

> `brightness(1.06)` 是**关键防脏补丁**：浅色背景下 blur 会平均出灰调，+6% 亮度把它拉回"透光"。
> `saturate(180%)` 是为了让透过玻璃的冷蓝光不被灰化，这是浅色玻璃比深色玻璃**更难**的地方。

#### ④ 玻璃必须踩在光上（`.aurora` 光场）

```css
/* 页面级光场：放在 body 或首屏容器内，z-index 低于所有内容 */
.aurora {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--bg-base);
}
.aurora::before,
.aurora::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  will-change: transform;
}
/* 主光斑：左上，冷蓝，最大 */
.aurora::before {
  width: 78vw; height: 78vw; max-width: 1100px; max-height: 1100px;
  left: -18vw; top: -26vw;
  background: radial-gradient(circle at 40% 40%, #C9E1FB 0%, #DCEBFA 46%, rgba(220,235,250,0) 72%);
  opacity: 0.95;
}
/* 副光斑：右下，冷紫/青，制造真实色温差 */
.aurora::after {
  width: 64vw; height: 64vw; max-width: 900px; max-height: 900px;
  right: -16vw; top: 34vh;
  background:
    radial-gradient(circle at 60% 50%, #E4F1FE 0%, #F0F2FC 50%, rgba(240,242,252,0) 74%);
  opacity: 0.9;
}
```

需要更强光感时，用独立 DOM 节点追加第三个光斑（青绿 `--bg-tint-3`），散布在 Hero 与商品区交界，制造"光源在页面中段"的错觉。

#### ⑤ 浅色主题下的文字取色规则（强制查表）

| 场景 | 文字色 | 说明 |
|---|---|---|
| 玻璃面板（alpha ≥ .55）上的标题 | `--ink-900` | 16:1 余量充足 |
| 玻璃面板上的正文/描述 | `--ink-700` 或 `--ink-500` | 均 ≥ 5:1 |
| 玻璃面板上的链接/强调 | `--accent-700` | 7.79:1；**不要**用 `--accent-600` 以内的浅蓝做小字 |
| 玻璃面板上的弱提示（如"含税"）| `--ink-500` + 13px | 不低于 5:1 |
| 图片上叠字（深色产品图）| `#FFFFFF` + `text-shadow: 0 1px 3px rgba(11,18,32,.45)` | 且必须叠 `.scrim` |
| 图片上叠字（浅色产品图）| `--ink-900` + `text-shadow: 0 1px 3px rgba(255,255,255,.7)` | 且必须叠白色 scrim |
| 实心 `--accent-600` 按钮上的文字 | `#FFFFFF` | 5.40:1 ✅ |
| 实心 `--ink-900` 按钮上的文字 | `#FFFFFF` | 18.4:1 |

```css
/* 图片上文字的安全遮罩，必须用，不允许裸叠字 */
.scrim-bottom {
  position: absolute; inset: auto 0 0 0; height: 56%;
  background: linear-gradient(to top, rgba(11,18,32,.52) 0%, rgba(11,18,32,.18) 46%, transparent 100%);
  pointer-events: none;
}
```

**反向规则（防止系统崩坏）：**
- 玻璃透明度 < .45 时，禁止放任何文字（此时文字与背景对比不可控）。
- 不允许"玻璃上再叠玻璃再有文字"。最多 2 层。
- **字号硬下限（不是建议值）**：中文正文最小 **15px**；玻璃上文字最小 **13px**，且 13px 只允许 `--ink-500` 及以上深度。因 `--ink-500` 在玻璃上已达 **5.39:1**，13px 是**可读性下限**，不是"无障碍豁免换取的小字"——不得以此为由再往下压字号。

---

## 3. 字体系统

### 3.1 字体栈

```css
:root {
  /* 正文 / UI：优先系统字体，保证 iOS/macOS 上是 SF Pro，Windows 是 Segoe */
  --font-sans:
    -apple-system, BlinkMacSystemFont,
    "SF Pro Text", "SF Pro Display",
    "Segoe UI Variable Text", "Segoe UI",
    "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei",
    system-ui, sans-serif;

  /* 大标题专用：Display 光学尺寸更紧、更精致 */
  --font-display:
    "SF Pro Display", -apple-system, BlinkMacSystemFont,
    "Segoe UI Variable Display",
    "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei",
    system-ui, sans-serif;

  /* 数字/价格：等宽数字对齐，避免跳动 */
  --font-numeric:
    "SF Pro Display", "SF Mono", "Segoe UI", ui-rounded,
    -apple-system, system-ui, sans-serif;
}
```

> 中文回退顺序说明：`PingFang SC`（macOS/iOS 最优）→ `HarmonyOS Sans SC`（华为/鸿蒙）→ `Noto Sans SC`（安卓）→ `Microsoft YaHei`（Windows 兜底）。
> **不要**引外部 webfont 作为主字体（首屏 FOUT + 中文包体积），系统字体在本设计语境下反而更"Apple"。

### 3.2 字号阶梯（含 clamp 响应式）

```css
:root {
  /* ===== Display（营销级，仅 Hero / 区块主标题）===== */
  --fs-display-xl: clamp(2.75rem, 1.15rem + 6.2vw, 5.5rem);   /* 44 → 88px */
  --fs-display-lg: clamp(2.25rem, 1.10rem + 4.4vw, 3.75rem);  /* 36 → 60px */
  --fs-display-md: clamp(1.875rem, 1.05rem + 2.9vw, 2.75rem); /* 30 → 44px */

  /* ===== Heading ===== */
  --fs-h3:    clamp(1.25rem, 1.05rem + 0.7vw, 1.5rem);        /* 20 → 24px */
  --fs-h4:    clamp(1.0625rem, 0.98rem + 0.35vw, 1.1875rem);  /* 17 → 19px */

  /* ===== Body ===== */
  --fs-body-lg: 1.0625rem;  /* 17px  导语 / Hero 副标 */
  --fs-body:    0.9375rem;  /* 15px  默认正文 */
  --fs-body-sm: 0.875rem;   /* 14px  导航、密集列表 */
  --fs-caption: 0.8125rem;  /* 13px  辅助、评论数 */
  --fs-micro:   0.6875rem;  /* 11px  eyebrow / 徽标 */

  /* ===== 行高 ===== */
  --lh-display: 1.04;   /* 88px 标题配 1.04 极紧 */
  --lh-heading: 1.14;
  --lh-snug:    1.35;
  --lh-body:    1.62;   /* 中文正文 1.62 最舒适 */
  --lh-caption: 1.45;

  /* ===== 字重 ===== */
  --fw-regular:  400;
  --fw-medium:   500;   /* 中文小字最低字重 */
  --fw-semibold: 600;   /* 标题默认 */
  --fw-bold:     700;   /* 仅价格与 CTA，全站 ≤ 8 处 */

  /* ===== 字距（Apple 式负字距，随字号线性收敛）===== */
  --ls-display-xl: -0.045em;  /* 88px */
  --ls-display-lg: -0.035em;  /* 60px */
  --ls-display-md: -0.028em;  /* 44px */
  --ls-h3:         -0.020em;  /* 24px */
  --ls-h4:         -0.014em;  /* 19px */
  --ls-body-lg:    -0.011em;  /* 17px */
  --ls-body:       -0.006em;  /* 15px */
  --ls-body-sm:     0em;
  --ls-caption:     0em;
  --ls-micro:       0.14em;   /* 11px 全大写 eyebrow，正字距 */
}
```

**负字距对照表（记忆卡片）：**

| 字号 | 88 | 60 | 44 | 24 | 19 | 17 | 15 | 14 | 13 | 11(eyebrow) |
|---|---|---|---|---|---|---|---|---|---|---|
| letter-spacing (em) | -.045 | -.035 | -.028 | -.020 | -.014 | -.011 | -.006 | 0 | 0 | **+.14** |

> 规则：**字号 ≥ 44px 才用强负字距**；≤ 14px 归零；全大写小字必须**正**字距，否则会挤成一坨。
> 中文标题同样适用负字距，但幅度减半（中文方块字收紧过快会碰笔）——建议中文走 `-0.02em` 上限。

### 3.3 常用文字角色（直接可用的 class）

```css
.t-display-xl {
  font-family: var(--font-display);
  font-size: var(--fs-display-xl);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-display);
  letter-spacing: var(--ls-display-xl);
  color: var(--ink-900);
  text-wrap: balance;          /* 标题均衡换行，避免孤字 */
}

.t-eyebrow {
  font-family: var(--font-sans);
  font-size: var(--fs-micro);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-micro);
  line-height: 1.2;
  text-transform: uppercase;
  color: var(--accent-700);    /* 7.79:1 */
}

.t-body {
  font-family: var(--font-sans);
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
  line-height: var(--lh-body);
  letter-spacing: var(--ls-body);
  color: var(--ink-700);
}

.t-price {
  font-family: var(--font-numeric);
  font-size: var(--fs-h4);          /* 19px */
  font-weight: var(--fw-bold);
  letter-spacing: -0.015em;
  font-variant-numeric: tabular-nums;  /* 价格列对齐 */
  color: var(--ink-900);
}
```

---

## 4. 间距与栅格

### 4.1 8pt 间距标尺

```css
:root {
  --sp-0:  0;
  --sp-1:  2px;    /* 图标内微调 */
  --sp-2:  4px;
  --sp-3:  8px;
  --sp-4:  12px;
  --sp-5:  16px;
  --sp-6:  20px;
  --sp-7:  24px;
  --sp-8:  32px;
  --sp-9:  40px;
  --sp-10: 48px;
  --sp-11: 64px;
  --sp-12: 80px;
  --sp-13: 96px;
  --sp-14: 120px;
  --sp-15: 160px;

  /* 语义化间距（区块级，与 02-ux-spec §3.3 已对齐） */
  --gap-section:    clamp(56px, 7vw, 112px);   /* 区块垂直间距，落 ux 的 56/72/96/120 区间 */
  --gap-subsection: clamp(24px, 3vw, 32px);    /* 区块内标题↔内容，ux 规定 24–32 */
  --gap-grid:       clamp(16px, 1.6vw, 24px);  /* 卡片间隙 16/20/24 */
  --pad-card:       clamp(16px, 1.4vw, 24px);
  --pad-page:       20px;                      /* 由下方断点覆盖：20/32/48/64 */
}
/* 页面左右安全边距：严格跟随 02-ux-spec §3.3（20 / 32 / 48 / 64） */
@media (min-width: 768px)  { :root { --pad-page: 32px; } }
@media (min-width: 1024px) { :root { --pad-page: 48px; } }
@media (min-width: 1440px) { :root { --pad-page: 64px; } }
```

### 4.2 容器与栅格

```css
:root {
  /* 与 02-ux-spec §3.3 已对齐：内容 1200，宽屏 1440 */
  --container-max:      1280px;  /* 容器外框（内容 1200 + 两侧 40 呼吸）—— 已锁定，双方向后不得各自更改 */
  --container-max-wide: 1440px;  /* ≥1440 视口的容器上限 */
  --content-max:        1200px;  /* 内容实际宽度 —— 硬值，与 ux 一致 */
  --measure:            640px;   /* 中文段落最大行长（28–36 字/行，ux 规定） */
  --measure-latin:      68ch;    /* 纯英文段落可用 68ch */
}

/* 断点（移动优先，与 02-ux-spec §3.1 一致） */
/* xxs: < 375     → 1 列商品网格（320 起支持）, pad 20  */
/* xs: 375–767    → 2 列商品网格 / 4 列内容栅格, gap 16, pad 20 */
/* md: 768–1023   → 8 列, gap 20, pad 32   (平板)   */
/* lg: 1024–1439  → 12 列, gap 24, pad 48  (桌面)   */
/* xl: ≥ 1440     → 12 列, gap 24, pad 64  (宽屏)   */

.container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--pad-page);
}
@media (min-width: 1440px) {
  .container { max-width: var(--container-max-wide); }
  /* 内容区仍锁 1200，避免宽屏行过长 */
  .container > * { max-width: var(--content-max); margin-inline: auto; }
}

.grid {
  display: grid;
  gap: var(--gap-grid);
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
@media (min-width: 768px)  { .grid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .grid { grid-template-columns: repeat(12, minmax(0, 1fr)); } }
```

**商品网格的具体落位：**

| 断点 | 每行列数 | 卡片最小宽度 | 卡片信息组成 |
|---|---|---|---|
| < 375px | **1** | 240px | 图 1:1 + 名称(2行) + 卖点(1行) + 价格 |
| 375–479px | **2** | 152px | 图 1:1 + 名称(2行) + 价格 —— **砍掉"一句卖点"**（152px 放不下，ux 已确认）|
| 480–767px | 2 | 200px | 图 + 名称 + 卖点 + 价格（480 是内容规则，不是栅格断点）|
| 768–1023px | 3 | 220px | 全套 |
| 1024–1439px | 4 | 260px | 全套 |
| ≥ 1440px | 4（限宽） | 270px | 全套，不超过 4 列 |

> **两条配套规则**
> 1. **「入门推荐」这类横滑列表不参与 2→4 列规则**（ux 已明确），单独用 `overflow-x: auto` + `scroll-snap`，卡宽固定 `clamp(200px, 46vw, 280px)`。
> 2. **某区块只有 3 件商品时，第 4 格用补位文字卡填充**（`查看全部耳机 →`），不留空洞 —— 样式见 §D.8。

### 4.3 圆角阶梯 + Squircle 观感

```css
:root {
  --r-xs:   6px;   /* 徽标、小标签 */
  --r-sm:   10px;  /* 输入框、swatch 外圈 */
  --r-md:   14px;  /* 图片内嵌、小卡片 */
  --r-lg:   18px;  /* 按钮（非胶囊）、面板 */
  --r-card: 24px;  /* 商品卡片（标准）*/
  --r-xl:   32px;  /* Hero 图容器、大面板 */
  --r-2xl:  40px;  /* 整块玻璃区 */
  --r-full: 999px; /* 胶囊按钮、分类 pill */
}
```

**Squircle（连续曲率）实现建议 —— 三档降级，按成本选：**

```css
/* ── 档 3：原生特性（Chrome 139+，渐进增强，不支持时静默忽略，无副作用）── */
@supports (corner-shape: squircle) {
  .squircle { corner-shape: squircle; }
}

/* ── 档 2：超椭圆 SVG mask（真正连续曲率，用于 Hero 大容器等 1–2 个元素）──
   原理：用 path 画 n=4 的超椭圆，作为 mask 裁切背景。
   成本：需按元素宽高生成 path，仅适合尺寸固定的容器。 */

/* ── 档 1：纯 CSS 近似（推荐给 100% 的卡片，零成本、零风险）── */
/* 要点：圆角比例取 0.10–0.12 的短边比时，普通 border-radius 在观感上已非常接近 squircle。 */
.card-squircle {
  border-radius: 24px;   /* 卡片短边约 220px → 24/220 ≈ 0.109 ✅ */
}
```

**实操结论（前端照做即可）：**
1. **默认全部用档 1**：`border-radius: 24px`（移动）/ `28px`（桌面），比例落在 0.10–0.12 即得 iOS 观感。不必强行上 SVG mask。
2. 图片在卡片内，圆角 = 外层圆角 − 内边距（例：外层 24、内距 8 → 内图 16px）。**禁止内外同半径**，会出现"圆角不平行"的廉价错位。
3. 大容器（Hero 图）用 32px；不要超过 40px，超过就变成"圆滚滚的玩具感"。
4. 同一个组件内**只允许一种圆角语言**：要么全胶囊（pill），要么全圆角块，不要 pill 按钮配 4px 输入框。
5. 若设计要求"卡片外框 + 内部图片"完全同心，用 `border-radius: calc(var(--r-card) - var(--pad-card))` 计算，不要手写两次数值。

---

## 5. 组件视觉规范

> 通用前提：所有组件默认颜色为 `--ink-900` / `--ink-700` / `--ink-500` 三级，不允许出现第 4 种文字灰。

### 5.1 顶部导航栏（透明 → 玻璃态）

| 属性 | 移动 (<768) | 桌面 (≥1024) |
|---|---|---|
| 高度 | 56px（+ `env(safe-area-inset-top)`）| 72px |
| 定位 | `position: fixed` | 同 |
| **顶部态 α** | **`0.50`（通透玻璃 L2）** —— 此时导航压的是 Aurora 光场，安全 | 同 |
| **滚动后 α** | **`0.82`（实底玻璃 L5）**，硬地板 `0.72` | 同 |
| **强制实底** | 抽屉 / 搜索浮层展开时 `data-force-solid="true"`，**与滚动位置无关** | 同 |
| Logo | 高 20px，`--ink-900`，字距 -0.02em | 高 24px |
| 导航项 | 不显示（收起为抽屉）| 14px/500，`--ink-700`，间距 `--sp-7`(24)，hover → `--ink-900` |
| 图标按钮 | 44×44 命中区，图标 20px，`--ink-800` | 同 |
| 购物车角标 | 16px 圆点，`--accent-600` 底 + 白字 10px/700 | 同 |

> ### ⚠️ 导航 α 的运行时失效（ux A.11 提出，已裁定）
> 我的对比度反解表（附录 C.1）是**按静态背景**算的。吸顶导航会在滚动时**压过深色商品图**，而运行时**拿不到 `backdrop-filter` 后面的像素**，无法自适应。因此**导航不能常驻 α=0.50**。
>
> 实测（白色覆盖层压在深色商品图 `#5A6474` 上，导航项为 14px `--ink-700`）：
>
> | α | 合成底 | `--ink-900` | `--ink-800` | `--ink-700`（导航项） | 判定 |
> |---|---|---|---|---|---|
> | 0.50 | `#ACB2BA` | 8.77 | 6.78 | **4.22** | ❌ 不达标 |
> | 0.60 | `#BDC1C7` | 10.36 | 8.01 | 4.99 | ✅ 勉强 |
> | **0.72（地板）** | `#D1D4D8` | 12.59 | 9.73 | 6.06 | ✅ |
> | **0.82（采用）** | — | ≥14.9 | ≥11.5 | ≥7.1 | ✅ 有余量 |
> | 0.88 | `#EBECEE` | 15.84 | 12.25 | 7.63 | ✅ 更保险 |
>
> **地板验证**：即使压在近黑图 `#1A1A1A` 上，α=0.72 时 `--ink-700` 仍达 **≈4.83:1** ✅。所以 `0.72` 是可信下限；实现取 `0.82` 是为 14px 小字与将来更暗的主图留余量。
>
> **三条硬规则**
> 1. **用滚动阈值切换，禁止连续插值**（`α = f(scrollY)`）——中途会长时间停留在低 α 区间，正好压过深色图时文字失效。
> 2. 阈值 = **越过 Hero 下沿**（`IntersectionObserver` 观察 Hero 底部，或 `scrollY > hero.offsetHeight - navHeight`），不是 `scrollY > 24px`。向下滚回顶部时滞回 8px 防抖。
> 3. **必须留 class 钩子** `data-scrolled` / `data-force-solid`，不要把 α 写死在单一状态上。

```css
:root {
  --nav-alpha-top:    0.50;   /* 顶部态：通透 */
  --nav-alpha-solid:  0.82;   /* 滚动后：实底（地板 0.72） */
  --nav-blur-top:     24px;
  --nav-blur-solid:   32px;
}

.nav {
  position: fixed; inset: 0 0 auto 0;
  z-index: 100;
  height: calc(56px + env(safe-area-inset-top, 0px));
  padding-top: env(safe-area-inset-top, 0px);
  display: flex; align-items: center;
  padding-inline: var(--pad-page);
  border-bottom: 1px solid transparent;
  /* 注意：背景与 backdrop-filter 全部由两个子层承担，见下 */
  transition: border-color 240ms var(--ease-glide), box-shadow 240ms var(--ease-glide);
}
/* 两个玻璃层叠放，用 opacity 交叉淡入 —— backdrop-filter 本身无法平滑插值 */
.nav__layer {
  position: absolute; inset: 0; z-index: -1;
  pointer-events: none;
  transition: opacity 260ms var(--ease-glide);
}
/* A 层：顶部态 α .50 / L2 */
.nav__layer--top {
  opacity: 1;
  background: rgba(255, 255, 255, var(--nav-alpha-top));
  -webkit-backdrop-filter: blur(var(--nav-blur-top)) saturate(180%) brightness(1.06);
  backdrop-filter:         blur(var(--nav-blur-top)) saturate(180%) brightness(1.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.55);
}
/* B 层：实底态 α .82 / L5 */
.nav__layer--solid {
  opacity: 0;
  background: rgba(255, 255, 255, var(--nav-alpha-solid));
  -webkit-backdrop-filter: blur(var(--nav-blur-solid)) saturate(200%) brightness(1.04);
  backdrop-filter:         blur(var(--nav-blur-solid)) saturate(200%) brightness(1.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 1px 0 rgba(16,42,84,.05), 0 8px 24px -16px rgba(16,42,84,.18);
}
/* 状态切换：滚动 或 强制（抽屉/搜索浮层展开）*/
.nav[data-scrolled="true"]    .nav__layer--top,
.nav[data-force-solid="true"] .nav__layer--top   { opacity: 0; }
.nav[data-scrolled="true"]    .nav__layer--solid,
.nav[data-force-solid="true"] .nav__layer--solid { opacity: 1; }

/* 契约（不要删）：前端必须在这三个时机设置属性
   document.body.dataset.drawerOpen / searchOpen 为真时 → nav.dataset.forceSolid = "true" */
```

> **实现要点**：`data-force-solid` 必须由「抽屉打开 / 搜索浮层打开 / 模态打开」三个时机同时驱动，
> 否则会出现"浮层已展开但导航还是半透"的可读性断层。收起后立即移除该属性，回到滚动态判断。

### 5.2 Hero 主视觉区

| 属性 | 规范 |
|---|---|
| 高度 | 移动 `min-height: 100svh`（与 02-ux-spec §3.3 一致，用 `svh` 防地址栏跳动）；桌面 `clamp(680px, 92svh, 920px)` —— 桌面不再强制满屏，为下方"分类胶囊"露头留 8% 提示 |
| 背景 | `--aurora` 光场 + 1 个主光斑聚焦在产品后方（`radial-gradient` 暖白 → 冷蓝）|
| 内容排布 | 桌面：左文右品（55/45）；移动：上文下品（文字垂直居中偏上，占 44vh）|
| Eyebrow | `--fs-micro` / 700 / `--ls-micro` / `--accent-700`，距标题 `--sp-5`(16) |
| 主标题 | `--fs-display-xl`，最多 2 行，`text-wrap: balance`，距 eyebrow `--sp-4`(12) |
| 副标 | `--fs-body-lg`(17) / `--ink-500` / `--lh-body` / `max-width: 46ch`，距标题 `--sp-6`(20) |
| CTA 组 | 主按钮 + 次级玻璃按钮，间距 `--sp-4`(12)；移动端满宽（各 100%）|
| 产品图 | 无边框，投**椭圆软影**（不是矩形阴影）：`radial-gradient(ellipse, rgba(16,42,84,.18), transparent 70%)`，`filter: blur(18px)`，宽为产品的 70% |
| 上下留白 | 桌面 top 128px / bottom 96px；移动 top 96px / bottom 64px |

```css
.hero { padding-block: clamp(96px, 12vw, 128px) clamp(64px, 8vw, 96px); position: relative; }

/* 产品底部椭圆接触影（比 box-shadow 高级得多）*/
.hero__product::after {
  content: "";
  position: absolute; left: 50%; bottom: -6%;
  width: 72%; height: 12%;
  transform: translateX(-50%);
  background: radial-gradient(ellipse at center, rgba(16,42,84,.20) 0%, rgba(16,42,84,.06) 46%, transparent 72%);
  filter: blur(20px);
  z-index: -1;
}
```

### 5.3 商品卡片（首页核心组件）

| 部位 | 规范 |
|---|---|
| 卡片 | `--r-card` 24px，L2 玻璃（桌面 hover 时升级感受：阴影加深，不换层）；移动端降级为**纯白实底 + 阴影识别边界**（非玻璃，见 §D.0 与附录 C.0）。<br>⚠️ **不要用 `1px var(--ink-100)` 描边**：实测 `#E7EDF4` 对卡片底 `#FBFDFF` 仅 **1.16:1**，远低于 WCAG 1.4.11 非文本对比 3:1，视觉上也等于"没有边框"。若审计强制要求卡片有可见边界，用 `--border-card: #7A879C`（**3.57:1** ✅）。 |
| 内边距 | `--pad-card` 16~24px |
| 图片区 | 比例 `1:1`，`object-fit: cover`，圆角 = 卡片圆角 − padding（如 24−8=16）；底色 `linear-gradient(160deg, #F7FBFE, #E9F2FA)` 用于透明底产品图 |
| 图片与信息间距 | `--sp-5`(16) |
| 徽标位 | 图片区左上角，`inset: 12px auto auto 12px` |
| 标题 | `--fs-body`(15) / 500 / `--ink-900` / `--lh-snug` / **2 行截断**（`-webkit-line-clamp: 2`），高度固定 2 行 → 保证卡片等高 |
| 副信息（如"主动降噪 · 40h 续航"）| `--fs-caption`(13) / 400 / `--ink-500`，1 行截断 |
| 颜色 swatch | **两种形态，按是否可交互区分**（详见 §5.3.1）：<br>· **展示型**（卡片内，不可点）：直径 16px 圆，间距 8px，`box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px rgba(16,42,84,.14)`<br>· **可选型**（PDP / 筛选，可点）：视觉直径 32px，热区 44×44，选中态「外环 + 白色内缩 + 中心对勾」三重编码 |
| 价格行 | 现价 `--fs-h4`(19)/700/`--ink-900`/tabular-nums；原价 13/400/`--ink-400`/`line-through`，间距 8px |
| 加购按钮 | 移动：40px 圆形实心 `--accent-600`，白图标，常驻卡片右下（叠在图片上，`inset: auto 12px 12px auto`）；桌面：默认隐藏，卡片 hover 时 `opacity 0→1 + translateY(4px→0)` |
| hover（桌面）| `translateY(-6px) scale(1.008)`，阴影升至 3 层，图片 `scale(1.04)`，`240ms` |
| active | `scale(0.985)`，`80ms` |
| focus-visible | `outline: 2px solid var(--accent-600); outline-offset: 3px;` |

```css
.card {
  position: relative;
  border-radius: var(--r-card);
  overflow: hidden;
  transition: transform 240ms var(--ease-out), box-shadow 240ms var(--ease-out);
  will-change: transform;
}
.card:hover {
  transform: translateY(-6px);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.95),
    0 2px 4px rgba(16,42,84,.05),
    0 18px 36px -16px rgba(16,42,84,.20),
    0 44px 80px -40px rgba(16,42,84,.26);
}
.card__media {
  aspect-ratio: 1 / 1;
  border-radius: calc(var(--r-card) - 8px);
  overflow: hidden;
  background: linear-gradient(160deg, #F8FCFF 0%, #E9F2FA 100%);
}
.card__media img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform 420ms var(--ease-out);
}
.card:hover .card__media img { transform: scale(1.04); }

.card__title {
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(2 * 1.35em);       /* 等高锁死 */
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  line-height: var(--lh-snug);
  color: var(--ink-900);
}

/* ===== 5.3.1 颜色 swatch：两种形态，不可混用 ===== */

/* 形态 A｜展示型（商品卡片内，不可点击，只表达"有几个颜色"）
   —— 16px，无热区要求，不参与 Tab 顺序，不进无障碍树（aria-hidden） */
.swatch-dot {
  width: 16px; height: 16px; border-radius: 50%;
  box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px rgba(16,42,84,.14);
  transition: box-shadow 160ms var(--ease-out);
}
.swatch-dot[data-active="true"] {
  box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px var(--ink-900);
}
.swatch-dot--more {           /* "+3" 溢出指示 */
  display: grid; place-items: center;
  font-size: 9px; font-weight: 700; color: var(--ink-500);
  background: #fff; box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px rgba(16,42,84,.14);
}

/* 形态 B｜可选型（PDP / 筛选，可点击）
   —— 视觉 32px + 热区 44×44；选中态三重编码（环 + 内白缝 + 对勾），
      因为"只靠描边颜色"对色弱用户不可辨（02-ux-spec §4.1-D 硬要求） */
.swatch {
  --sw-size: 32px; --sw-hit: 44px;
  position: relative;
  width: var(--sw-hit); height: var(--sw-hit);
  display: grid; place-items: center;
  border: 0; background: none; padding: 0; cursor: pointer;
}
.swatch__fill {
  width: var(--sw-size); height: var(--sw-size);
  border-radius: 50%;
  /* 双重目的：① 给浅色 swatch 一个可见边界 ② 选中时留出白色缝隙 */
  box-shadow:
    0 0 0 1px rgba(16,42,84,.18),          /* 默认：外描边，对 #FFF 3.1:1 足够辨认 */
    inset 0 0 0 1px rgba(255,255,255,.55); /* 内高光，避免深色球看起来像黑洞 */
  transition: transform 160ms var(--ease-out), box-shadow 200ms var(--ease-out);
}
/* 选中：深色环 → 2px 白缝 → 球体。三层结构在任何球色上都可见 */
.swatch[aria-checked="true"] .swatch__fill {
  box-shadow:
    0 0 0 2px var(--ink-900),
    0 0 0 4px #fff,
    0 0 0 4.5px rgba(16,42,84,.16),
    inset 0 0 0 1px rgba(255,255,255,.55);
  transform: scale(1.02);
}
.swatch:active .swatch__fill { transform: scale(.96); }
/* 对勾（选中态的第二重编码，色弱可用） */
.swatch__check {
  position: absolute; inset: 0; margin: auto;
  width: 14px; height: 14px; color: #fff;
  opacity: 0; transform: scale(.8);
  transition: opacity 160ms var(--ease-out), transform 200ms var(--ease-spring);
  filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.45));   /* 保证白勾在浅色球上也可辨 */
  pointer-events: none;
}
.swatch[aria-checked="true"] .swatch__check { opacity: 1; transform: scale(1); }
/* 缺货：对角线 + 不置灰（仍可聚焦以获知原因，02-ux-spec §4.1-D） */
.swatch[aria-disabled="true"] .swatch__fill {
  background-image: linear-gradient(
    45deg, transparent 46%, rgba(11,18,32,.55) 46%,
    rgba(11,18,32,.55) 54%, transparent 54%);
}
```

### 5.4 分类胶囊 / Tab

| 属性 | 规范 |
|---|---|
| 高度 | 36px（点按区 44px 用 padding 撑开 touch target）|
| 圆角 | `--r-full` 999px |
| 内距 | `0 16px` |
| 文字 | 13px / 600 / 字距 0 |
| 默认态 | L1 轻玻璃：`rgba(255,255,255,.38)` + `blur 10` + `1px rgba(255,255,255,.55)`，文字 `--ink-700` |
| hover | 底色升到 `rgba(255,255,255,.60)`，文字 `--ink-900`，`160ms` |
| 选中态 | 实心 `--ink-900`，文字 `#fff`（19:1），无描边，阴影 `0 4px 12px -4px rgba(16,42,84,.28)` |
| 滚动 | 横向滚动条隐藏，两端 `mask-image` 渐隐 24px，滚动 `scroll-snap-type: x proximity` |
| 移动 | 吸顶于导航下方（`top: 56px`），滚动时同样转玻璃 |

### 5.5 按钮三件套

```css
/* ---------- 主按钮 ---------- */
.btn-primary {
  --h: 52px;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: var(--h); padding-inline: 28px;
  border: 0; border-radius: var(--r-full);
  font-family: var(--font-sans);
  font-size: var(--fs-body-sm);   /* 14 */
  font-weight: var(--fw-semibold);
  letter-spacing: -0.005em;
  color: #fff;
  background: linear-gradient(180deg, #1470E4 0%, var(--accent-600) 52%, #0857BE 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.28),      /* 顶部内高光 = 精密金属感 */
    inset 0 -1px 0 rgba(0,0,0,.14),
    0 1px 2px rgba(10,102,214,.24),
    0 8px 20px -8px rgba(10,102,214,.52);
  cursor: pointer;
  transition: transform 160ms var(--ease-out),
              box-shadow 200ms var(--ease-out),
              filter 160ms var(--ease-out);
}
.btn-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.34),
    inset 0 -1px 0 rgba(0,0,0,.14),
    0 2px 4px rgba(10,102,214,.26),
    0 14px 32px -10px rgba(10,102,214,.60);
}
.btn-primary:active { transform: translateY(0) scale(.985); filter: brightness(.97); transition-duration: 80ms; }
.btn-primary:disabled,
.btn-primary[aria-disabled="true"] {
  background: var(--ink-100); color: var(--ink-400);
  box-shadow: none; cursor: not-allowed; transform: none; filter: none;
}
.btn-primary:focus-visible {
  outline: 2px solid var(--accent-600);
  outline-offset: 3px;
}

/* ---------- 次级玻璃按钮 ---------- */
.btn-glass {
  --h: 52px;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: var(--h); padding-inline: 26px;
  border-radius: var(--r-full);
  border: 1px solid rgba(255,255,255,.78);
  font-size: var(--fs-body-sm); font-weight: var(--fw-semibold);
  color: var(--ink-900);                                /* 18:1 */
  background: linear-gradient(135deg, rgba(255,255,255,.62), rgba(255,255,255,.30));
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.95),
    inset 0 -1px 0 rgba(120,158,200,.22),
    0 1px 2px rgba(16,42,84,.05),
    0 10px 24px -14px rgba(16,42,84,.18);
  cursor: pointer;
  transition: transform 180ms var(--ease-out), background 200ms var(--ease-out), box-shadow 200ms var(--ease-out);
}
.btn-glass:hover {
  transform: translateY(-1px);
  background: linear-gradient(135deg, rgba(255,255,255,.80), rgba(255,255,255,.48));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.98),
    inset 0 -1px 0 rgba(120,158,200,.24),
    0 2px 4px rgba(16,42,84,.06),
    0 16px 32px -16px rgba(16,42,84,.22);
}
.btn-glass:active { transform: scale(.985); transition-duration: 80ms; }

/* ---------- 图标按钮（导航/卡片加购/关闭）---------- */
.btn-icon {
  --size: 44px;
  width: var(--size); height: var(--size);
  display: inline-grid; place-items: center;
  border: 0; border-radius: 50%;
  background: transparent;
  color: var(--ink-800);
  cursor: pointer;
  transition: background-color 180ms var(--ease-out), transform 160ms var(--ease-out);
}
.btn-icon:hover { background: rgba(16,42,84,.055); }
.btn-icon:active { transform: scale(.92); transition-duration: 80ms; }

/* 实心圆形加购（卡片右下） */
.btn-add {
  --size: 40px;
  width: 40px; height: 40px; border-radius: 50%; border: 0;
  display: grid; place-items: center;
  color: #fff;
  background: linear-gradient(180deg, #1470E4, var(--accent-600));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.32),
    0 2px 6px rgba(10,102,214,.30),
    0 10px 20px -8px rgba(10,102,214,.50);
  transition: transform 160ms var(--ease-spring), box-shadow 200ms var(--ease-out);
}
.btn-add:hover { transform: scale(1.08); }
.btn-add:active { transform: scale(.94); }

/* 全局 focus 基线（所有可交互元素都必须有）*/
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--accent-600);
  outline-offset: 3px;
  border-radius: inherit;
}
```

**尺寸阶梯：** `sm 40` / `md 48`（表格内、次要 CTA）/ `lg 52`（Hero 主 CTA，默认）/ `xl 56`（移动端满宽主 CTA、加购浮条）。

> ⚠️ **`sm 40` 档必须做热区补偿（强制条款）**
> 40px 视觉高度低于 44×44 触控底线（Apple HIG + WCAG 2.5.8 加严档）。**视觉保持 40，可点区域撑到 44×44**，且与相邻可点元素的边缘间距 ≥ 8px（否则 44px 热区会重叠，造成误触）。52 / 56 档无此问题。
>
> ```css
> /* 40px 按钮的 44×44 热区补偿：不改变视觉尺寸，不产生布局位移 */
> .btn--sm {
>   --h: 40px;
>   position: relative;
>   height: var(--h);
>   /* 与相邻元素的间距由外层 gap 保证 ≥ 8px —— 见下方约束 */
> }
> .btn--sm::before {
>   content: "";
>   position: absolute;
>   /* 上下各扩 (44-40)/2 = 2px，左右扩 2px，凑满 44×44 */
>   top: 50%; left: 50%;
>   width: max(100%, 44px);
>   height: max(100%, 44px);
>   transform: translate(-50%, -50%);
>   border-radius: inherit;
>   /* 只吃事件，不参与绘制 */
>   background: transparent;
>   pointer-events: auto;
> }
> /* 若按钮宽度本身 > 44px，则只需补高度；宽度 < 44px 的方形图标按钮两种都要补 */
> .btn--sm.is-square { width: 40px; }
>
> /* 相邻可点元素最小间距（父容器） */
> .btn-row { display: flex; gap: 8px; }        /* 同排 */
> .btn-row--text { gap: 12px; }                /* 仅文字按钮之间，视觉更疏 */
> ```
>
> **验收方法**：DevTools 里 `document.elementFromPoint()` 在按钮视觉边界外 2px 处仍应命中该按钮；相邻按钮中心距 ≥ 52px。
**规则：按钮高度必须是 4 的倍数；同行按钮高度必须一致。**

### 5.6 徽标 Badge / 评分星 / 价格排版

```css
/* ---- Badge ---- */
.badge {
  display: inline-flex; align-items: center; gap: 4px;
  height: 20px; padding-inline: 7px;
  border-radius: var(--r-xs);            /* 6px —— 徽标用小圆角，不做胶囊 */
  font-size: var(--fs-micro);            /* 11 */
  font-weight: var(--fw-bold);
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.badge--new   { background: var(--ink-900); color: #fff; }                 /* 18:1 */
.badge--soft  { background: var(--accent-100); color: var(--accent-700); } /* 6.4:1 */
.badge--warn  { background: var(--warn-100); color: var(--warn-600); }     /* 4.6:1 */
.badge--stock { background: var(--success-100); color: var(--success-600);}/* 5.0:1 */
/* 玻璃小签：仅用于图上叠加，必须带 scrim */
.badge--glass {
  background: rgba(255,255,255,.66);
  -webkit-backdrop-filter: blur(12px) saturate(160%);
  backdrop-filter: blur(12px) saturate(160%);
  border: 1px solid rgba(255,255,255,.8);
  color: var(--ink-900);
  box-shadow: 0 1px 2px rgba(16,42,84,.06);
}
```

```css
/* ---- 评分星 ---- */
.rating { display: inline-flex; align-items: center; gap: 6px; }
.rating__stars { width: 12px; height: 12px; color: var(--star); }  /* 墨色星，不用金色 */
.rating__score { font-size: var(--fs-caption); font-weight: var(--fw-semibold); color: var(--ink-900); font-variant-numeric: tabular-nums; }
.rating__count { font-size: var(--fs-caption); color: var(--ink-500); }  /* 5.2:1 允许 */
/* 半星用 mask 裁切已有实心星，不自绘 */

/* ---- 价格排版 ---- */
.price { display: inline-flex; align-items: baseline; gap: 8px; }
.price__now {
  font-family: var(--font-numeric);
  font-size: var(--fs-h4);                 /* 19 */
  font-weight: var(--fw-bold);
  letter-spacing: -0.015em;
  font-variant-numeric: tabular-nums;
  color: var(--ink-900);
}
.price__was {
  font-size: var(--fs-caption);            /* 13 */
  color: var(--ink-400);                   /* 仅 13px 划线价可接受 3.6:1，因其为装饰性 */
  text-decoration: line-through;
  text-decoration-thickness: 1px;
}
.price__off {
  font-size: var(--fs-micro); font-weight: var(--fw-bold);
  color: var(--danger-600);                /* 5.57:1 */
}
/* 货币符号缩小：¥ 用 13px / 500，数字主体 19px / 700 —— 这是"高级感"的关键排版细节 */
.price__currency { font-size: var(--fs-caption); font-weight: var(--fw-medium); color: var(--ink-700); margin-right: 1px; }
```

### 5.7 页脚

| 属性 | 规范 |
|---|---|
| 背景 | `linear-gradient(180deg, var(--bg-elevated) 0%, var(--ink-50) 100%)`，无玻璃（页脚是"落地"，不该飘着）|
| 上边界 | `1px solid var(--ink-100)`，不用阴影 |
| 上内距 | `--sp-13` 96px（桌面）/ 64px（移动）|
| 栅格 | 桌面 4 栏（品牌 2 栏宽 + 3 个链接栏）；移动折叠为手风琴（2 列）|
| 品牌区 | Logo + 一句 13px `--ink-500` 简介 + 社交图标 20px `--ink-400` hover `--ink-900` |
| 链接标题 | 12px / 600 / `--ink-900` / 字距 +0.02em |
| 链接项 | 13px / 400 / `--ink-500` / 行高 2.2，hover → `--ink-900` + `translateX(2px)` |
| 分割线 | `1px solid var(--ink-100)`，上下 `--sp-8` 32px |
| 版权行 | 12px / `--ink-400`，与语言切换、支付图标同行 |
| 字号 | 页脚统一 ≤ 13px —— 页脚不该抢视线 |

---

## 6. 层次与光影

### 6.1 z 轴层级表（全站唯一真源）

| 层 | 名称 | 模糊 | 饱和度 | 底色 alpha | 阴影 | z-index |
|---|---|---|---|---|---|---|
| L0 | 页面基色 | — | — | — | — | 0 |
| L1 | Aurora 光场 | blur 90px（光斑自身）| — | — | — | 0（`::before`）|
| L2 | 实体内容（文字、图片、图标）| — | — | — | 仅产品投影 | 10 |
| L3 | 轻玻璃（胶囊、标签、小签）| 12–14px | 160% | .38 | 1 层 | 20 |
| L4 | 标准玻璃（卡片、面板）| 24px | 180% | .55 | 3 层 | 30 |
| L5 | 厚玻璃（吸顶导航、浮动条、Toast）| 32px | 200% | .72 | 4 层 | 100 |
| L6 | 弹层 / 抽屉 / 模态 | 40px | 210% | .82 | 5 层 + 遮罩 | 1000 |

**单调性铁律：** 层数越高 → 模糊越大、底色越白、阴影越大、模糊层数越多。**任意两层不可使用相同参数**，否则层次塌陷。

### 6.2 光源约定

- **主光源方向：左上 135°**（`linear-gradient(135deg, …)`）。全站所有渐变、内高光、内暗边、产品投影**必须服从同一光源**。
- 高光落在**上边缘 + 左边缘**；厚度暗边落在**下边缘 + 右边缘**（`inset 0 -1px 0 rgba(120,158,200,.28)`）。
- 产品投影：光从左上 → 影子落在**右下**，所以椭圆影中心需 `translate(6%, 0)` 微偏右，不能正中。
- 第二光源（补光）：右下角冷蓝，强度 ≤ 主光 40%，用于让玻璃右侧不"死黑"。

### 6.3 阴影三层写法（标准公式）

```css
/* 任何抬升元素都用这个三元组：贴地 → 近影 → 环境影 */
--shadow-1:  0 1px 2px        rgba(16,42,84,.04);   /* 贴地：1-2px，几乎看不见，但去掉就"浮空" */
--shadow-2:  0 12px 28px -14px rgba(16,42,84,.16);  /* 近影：扩散 ≈ 高度的 1.6 倍 */
--shadow-3:  0 40px 72px -36px rgba(16,42,84,.20);  /* 环境影：大扩散负值 offset，柔和不脏 */

.elevated { box-shadow: var(--shadow-1), var(--shadow-2), var(--shadow-3); }
```

> 计算口诀：**近影 blur ≈ 元素高度 × 1.5，环境影 blur ≈ 元素高度 × 3.5**；两层的 `spread` 都用负值（−blur/2），避免灰边外溢。
> **禁止**：`box-shadow: 0 4px 6px rgba(0,0,0,.1)` 这类默认值 —— 纯黑 + 小 blur = 廉价。

### 6.4 高光描边的模拟（玻璃"厚度"）

玻璃的物理厚度靠**三线**：

```css
.glass-edge {
  /* 线 1：顶部内白线（光打在棱上）—— 最亮，1px */
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.95),
  /* 线 2：左侧内白线（次亮，60% 强度）*/
    inset 1px 0 0 rgba(255,255,255,.55),
  /* 线 3：底部内暗线（玻璃断面）*/
    inset 0 -1px 0 rgba(120,158,200,.26);
  /* 外描边用 border 而非 box-shadow，才能参与 layout 对齐 */
  border: 1px solid rgba(255,255,255,.72);
}
```

加分项：**棱角高光点** —— 在 `border-radius` 的圆弧处放一个 1px × 8px 的白色斜线，模拟棱镜反射（用伪元素 + `rotate`）。

---

## 7. 动效语言

### 7.1 缓动曲线（Apple 式）

```css
:root {
  /* 主用：出场/抬升，先快后极缓，像 iOS 面板上推 */
  --ease-out:    cubic-bezier(0.22, 1, 0.36, 1);      /* easeOutQuint 近似 */
  /* 进出对称：位置移动、抽屉 */
  --ease-glide:  cubic-bezier(0.40, 0.00, 0.20, 1);   /* Material standard，稳定 */
  /* 强调：加购成功、徽标弹出 */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);   /* 轻过冲，不过 1.56/cubic-bezier 上限 */
  /* 离开：元素退出，加速走掉，比进场快 30% */
  --ease-in:     cubic-bezier(0.55, 0.00, 1.00, 0.45);
  /* 物理弹性（用于拖拽回弹，Safari 支持 linear() ） */
  --ease-bounce: linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 17.4%, 1.027 21.4%, 1.05 24.7%, 1.048 28%, 1.012 37.3%, 0.996 45.1%, 0.993 55%, 1.001 66.1%, 1);
}
```

### 7.2 时长阶梯

| Token | 值 | 用在哪 |
|---|---|---|
| `--dur-instant` | 80ms | 按下（active）、开关切换 |
| `--dur-micro` | 160ms | hover 颜色、swatch 选中、图标变化 |
| `--dur-quick` | 200ms | 导航玻璃态、按钮 hover 抬升 |
| `--dur-base` | 240ms | 卡片抬升、面板展开 |
| `--dur-slow` | 320ms | 导航隐藏、抽屉进出 |
| `--dur-enter` | 480ms | 区块入场、图片淡入 |
| `--dur-hero` | 700ms | Hero 首屏序列（含 stagger 总时长）|

> 规则：**离开 = 进场的 0.7 倍时长**（退出要快，不让人等）。

**与 02-ux-spec 附录 B.1 的四档命名对齐（前端优先用这组 alias，语义更清晰）：**

```css
:root {
  --duration-fast:       120ms;  /* ↳ 覆盖 --dur-instant (80) 与 --dur-micro (160) 之间的按下/微交互 */
  --duration-base:       240ms;  /* ↳ = --dur-base，卡片抬升、面板展开 */
  --duration-slow:       400ms;  /* ↳ 取 --dur-slow (320) 与 --dur-enter (480) 的中值，区块入场 */
  --duration-emphasized: 700ms;  /* ↳ = --dur-hero，Hero 序列、飞入购物车 */

  --ease-standard:   var(--ease-glide);   /* 位移、抽屉、进出对称 */
  --ease-emphasized: var(--ease-out);     /* 飞入购物车 / 成功反馈：先快后慢，符合 ux 要求 */
}
```

### 7.3 六个关键交互的动效描述

| 交互 | 触发 | 具体参数 | 物理感说明 |
|---|---|---|---|
| **① Hover 抬升** | 卡片 `:hover` | `translateY(-6px) scale(1.008)`，`240ms var(--ease-out)`；阴影 3 层 → 提升 blur 与负 spread；内部图片 `scale(1.04)`，`420ms`（比容器慢，形成视差） | 容器快、内容慢 = 有质量的东西被抬起 |
| **② 卡片光晕跟随** | `pointermove` 写 CSS 变量 `--mx / --my` | 伪元素 `radial-gradient(220px circle at var(--mx) var(--my), rgba(46,139,255,.16), transparent 62%)`，`opacity: 0→1`，`220ms`；移出 `300ms` 淡出 | 光晕半径 220px、透明度上限 **0.16**（超过就是"廉价霓虹"）；只影响背景不改变文字对比 |
| **③ 滚动视差** | `scroll` + `rAF` 节流 | Hero 产品 `translate3d(0, scrollY * 0.08, 0)`；光斑 `scrollY * 0.03`；标题 `scrollY * -0.02`（反向微移）；`will-change: transform`，位移上限 clamp 到 ±80px | 系数必须 ≤ 0.12，否则晕；三层不同系数制造深度 |
| **④ 页面加载入场** | `DOMContentLoaded` | 每元素：`opacity 0→1` + `translateY(16px→0)` + 玻璃元素额外 `blur(10px→0)`；`480ms var(--ease-out)`；`stagger 60ms`（同组元素依次）；Hero 标题先行，产品图延后 120ms | 总时长 = 480 + 60×n，**必须 ≤ 900ms**；绝不阻塞首屏可读 |
| **⑤ 加购反馈** | 点击 `.btn-add` | (a) 按钮 `scale(1)→0.9→1.06→1`，`380ms var(--ease-spring)`；(b) 图标 300ms 内 morph 为 ✓（用两个叠层 opacity 交叉，`160ms`）；(c) 一个 12px 圆点从按钮位置飞向购物车（`translate` + `scale`，`560ms var(--ease-glide)`）；(d) Toast 从底部 24px 上滑 `translateY(100%→0)`，L5 厚玻璃，`320ms var(--ease-spring)`，2.4s 后自动退出（`220ms var(--ease-in)`）；(e) 购物车角标数字 `scale` 弹动一次 | 五步中只有 (a)(c)(d) 是必须的，其余可砍 |
| **⑥ 导航玻璃态过渡** | `scrollY` 跨阈值 | 双层交叉淡入：`.nav__layer--top` 的 `opacity 1→0` 与 `.nav__layer--solid` 的 `opacity 0→1` 同时进行，`260ms var(--ease-glide)`；**不对 `backdrop-filter` 本身做 transition**。触发时机 = 越过 Hero 下沿（非 scrollY>24px），详见 §5.1 | 用 opacity 交叉而非 filter 插值，避免掉帧与闪烁 |

### 7.4 无障碍与性能红线

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  /* 视差与光晕跟随必须整体禁用，而不是"变快" */
  .hero__product, .aurora::before, .aurora::after { transform: none !important; }
}
@media (prefers-contrast: more) {
  :root {
    --glass-bg: rgba(255,255,255,.86);
    --glass-border: rgba(11,18,32,.16);
    --ink-500: #3A4A60;   /* 提升到 9:1 */
  }
  .glass { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
```

- 动效只用 `transform` / `opacity` / `filter` / `box-shadow`，**禁止** 动画 `width/height/top/left`。
- 同屏 `backdrop-filter` 元素 **≤ 6 个**（移动端 ≤ 4 个），否则 iOS 会掉帧。移动端商品卡片建议降级为非玻璃（纯白 + 细边）。
- 视差必须 `rAF` 节流，且在 `IntersectionObserver` 离开视口时停止。

---

## 8. 禁忌清单（绝对不要做）

1. **不要在无色背景上放毛玻璃。**
   纯白/纯灰底 + `backdrop-filter` = 一片灰雾，看起来像没加载完。玻璃下方必须存在有色光斑（`--bg-tint-1/2`）。**这是本设计最容易翻车的一条。**

2. **不要在浅色主题滥用高 alpha 白色 + 高饱和模糊。**
   `rgba(255,255,255,.92)` + `saturate(200%)` 会得到乳白亚克力/塑料板质感。浅色玻璃的 alpha **上限 0.78**（仅弹层），常规面板 **0.55 ± 0.05**。

3. **不要让玻璃叠玻璃超过 2 层，更不要在 3 层上放小字。**
   透光率衰减后文字对比度不可控，必然出现"看不清的灰字"。

4. **不要用 `--ink-400` 或更浅色承载正文、价格、按钮文字；不要用 `--accent-500` 做文字。**
   实测 `#7A879C` on white = 3.64:1，`#2E8BFF` = 3.36:1，**均不达 AA 4.5:1**。小字灰是"廉价感"的第一来源。

5. **不要用纯黑阴影、纯黑描边、多色发光。**
   `rgba(0,0,0,.3)` 的投影在冷白蓝底上会发脏；`border: 1px solid #000` 会像印刷描边。阴影必须是 `rgba(16,42,84,…)` 蓝调黑；发光只允许 `--shadow-accent` 一种颜色，且只给主 CTA。

> 附加红线：同一组件内混用多种圆角语言；给每个元素都加渐变；中文标题用 300 以下字重；用 4 种以上灰色做文字层级。

---

## 9. 首页视觉分区示意（从上到下）

```
┌──────────────────────────────────────────────────────────────┐
│ 移动 375px 视口                                               │
├──────────────────────────────────────────────────────────────┤
│ ╔══════════════════════════════════════════════════════════╗ │
│ ║ [L5 导航] 56px  透明 → 滚动变玻璃                        ║ │
│ ║ LOGO·LUMEN              🔍   ♡   🛒(2)                   ║ │
│ ╚══════════════════════════════════════════════════════════╝ │
│                                                              │
│   ░░░░░  aurora 主光斑（左上·冷蓝·blur 90px）░░░░░           │
│                                                              │
│   AUDIO · 2026                     ← eyebrow 11/700/字距+.14 │
│   ┌────────────────────────────┐    ← display-xl 44/600/-.045│
│   │  让声音成为                    │                            │
│   │  空间的一部分                  │   2 行，balance            │
│   └────────────────────────────┘                             │
│   轻至 4.2g 的开放式聆听，40 小时续航。                        │
│   ↑ body-lg 17 / ink-500 / 46ch                              │
│                                                              │
│   ┌──────────────────┐  ┌──────────────────┐                 │
│   │  立即选购  →      │  │  观看影片  ▶      │  ← 主按钮+玻璃钮 │
│   └──────────────────┘  └──────────────────┘    各 100% 宽    │
│                                                              │
│              ╭─────────────────╮                             │
│              │                 │   ← 产品图，无边框           │
│              │   [ 耳机产品 ]   │     底部椭圆软影 blur 20     │
│              │                 │     视差 translateY*.08      │
│              ╰─────────────────╯                             │
│                  ▒▒▒▒▒▒▒▒▒  ← 椭圆接触影                     │
│                                                              │
├──────────────────────────────────────────────────────────────┤  ← gap-section 64~120
│  ▣ 分类胶囊（横向滚动，吸顶 top:56px）                        │
│  (全部)(耳机)(音箱)(桌面灯)(充电)(办公)   ← L1 轻玻璃 / 选中实心│
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  精选单品                              ← display-md 30/600     │
│  为你的桌面与通勤挑一件                   13/ink-500            │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐   ← 2 列，gap 16          │
│  │ ┌──────────┐ │  │ ┌──────────┐ │      L2 玻璃 r24          │
│  │ │[NEW]     │ │  │ │          │ │      hover 抬升 -6px      │
│  │ │  产品图   │ │  │ │  产品图   │ │      + 光晕跟随           │
│  │ │       ⊕ │ │  │ │       ⊕ │ │   ← 实心圆加购 40px        │
│  │ └──────────┘ │  │ └──────────┘ │                            │
│  │ LUMEN Halo   │  │ LUMEN Beam   │   ← 15/500/ink-900 2行     │
│  │ 降噪 · 40h    │  │ 台灯 · 无极调光│  ← 13/ink-500            │
│  │ ● ● ○        │  │ ● ●          │   ← swatch 16px            │
│  │ ¥1,299 ¥1,599│  │ ¥ 899        │   ← 19/700 tabular         │
│  └──────────────┘  └──────────────┘                            │
│  （共 4 行 × 2 列）                                           │
│                                                              │
├──────────────────────────────────────────────────────────────┤  ← gap-section
│   ░░ 副光斑（冷紫·右下）░░                                    │
│  ╭──────────────────────────────────────────────────────╮    │
│  │  L4 标准玻璃 r32（全宽内嵌 24px）                     │    │
│  │                                                      │    │
│  │   技术，应当消失。          ← display-md 30           │    │
│  │   12 项声学专利，藏在 4.2g 的机身里。   13/ink-500    │    │
│  │                                                      │    │
│  │   ┌────────┐  ┌────────┐  ┌────────┐   ← 3 列指标     │    │
│  │   │  40h   │  │ 12mm   │  │  -42dB │    数字 24/600    │    │
│  │   │ 续航   │  │ 单元   │  │ 降噪   │    标签 11/ink-500│    │
│  │   └────────┘  └────────┘  └────────┘                 │    │
│  ╰──────────────────────────────────────────────────────╯    │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  评价摘录                          ← 引用卡，白色实底非玻璃    │
│  ★★★★★ 4.9 · 2,341 条评价         ← 星 12/墨色 + 13/ink-500  │
│  ┌────────────────────────────────┐                          │
│  │ "戴一整天，忘记它的存在。"        │  ← 17/ink-700/1.62       │
│  │  —— LUMEN Halo 用户             │  ← 13/ink-400 (允许)     │
│  └────────────────────────────────┘                          │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  ╔══════════════════════════════════════════════════════════╗│
│  ║ [L5 浮动条] 玻璃购物车条（移动端 scrollY>600 出现）      ║│
│  ║ 已选 2 件 · ¥2,198        [ 去结算 ]                    ║│
│  ╚══════════════════════════════════════════════════════════╝│
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  页脚（ink-50 渐隐底，无玻璃，落地感）                        │
│  LOGO LUMEN                                                  │
│  ─────────────────────────────────────────────────────────── │
│  产品    支持    公司           ← 手风琴 / 2 列               │
│  ─────────────────────────────────────────────────────────── │
│  © 2026 LUMEN    中文 ▾   支付图标    ← 12/ink-400            │
└──────────────────────────────────────────────────────────────┘

桌面 ≥1024px 的变化：
· 导航 72px，导航项横排显示
· Hero 左文右品（55/45），主标题 88px，CTA 左右排列
· 商品网格 4 列，卡片 hover 抬升 + 光晕跟随 + 加购浮现
· 指标区 3 列同行，评价区 2 列（引用 + 数据）
· 页脚 4 栏
```

---

## 10. 附录 A：完整 `:root` Token 块（一次性复制）

```css
:root {
  /* ===== 中性色 ===== */
  --ink-900: #0B1220;  --ink-800: #1D2A3D;  --ink-700: #3A4A60;
  --ink-500: #55657D;  --ink-400: #7A879C;  --ink-300: #A8B4C4;
  --ink-200: #D3DCE7;  --ink-100: #E7EDF4;  --ink-50:  #F2F6FA;

  /* ===== 背景 / 光 ===== */
  --bg-base: #F4F8FC;      --bg-elevated: #FBFDFF;
  --bg-tint-1: #DCEBFA;    --bg-tint-2: #E9F4FD;
  --bg-tint-3: #EAF7F4;    --bg-tint-4: #F7F1FB;
  --bg-scrim: rgba(11,18,32,.42);

  /* ===== 强调 ===== */
  --accent-700: #084FA8;  --accent-600: #0A66D6;
  --accent-500: #2E8BFF;  --accent-300: #8CBEFF;  --accent-100: #D6E9FF;

  /* ===== 功能 ===== */
  --success-600: #0B7A57; --success-100: #DFF3EA;
  --warn-600: #B4600A;    --warn-100: #FBEEDD;
  --danger-600: #C0342B;  --danger-100: #FBE9E7;
  --star: #12192A;

  /* ===== 阴影 ===== */
  --shadow-hairline: rgba(16,42,84,.05);
  --shadow-soft: rgba(16,42,84,.08);
  --shadow-ambient: rgba(16,42,84,.16);
  --shadow-accent: rgba(10,102,214,.32);
  --shadow-inner-light: rgba(255,255,255,.95);
  --shadow-inner-dark: rgba(120,158,200,.28);

  /* ===== 玻璃 ===== */
  --glass-lite-bg: rgba(255,255,255,.38); --glass-lite-blur: 14px; --glass-lite-saturate: 160%; --glass-lite-border: rgba(255,255,255,.55);
  --glass-bg: rgba(255,255,255,.55);      --glass-blur: 24px;      --glass-saturate: 180%;      --glass-border: rgba(255,255,255,.72);
  --glass-thick-bg: rgba(255,255,255,.72);--glass-thick-blur: 32px;--glass-thick-saturate: 200%;--glass-thick-border: rgba(255,255,255,.85);

  /* ===== 字体 ===== */
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI Variable Text", "Segoe UI", "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  --font-display: "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI Variable Display", "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  --font-numeric: "SF Pro Display", "SF Mono", "Segoe UI", ui-rounded, -apple-system, system-ui, sans-serif;

  --fs-display-xl: clamp(2.75rem, 1.15rem + 6.2vw, 5.5rem);
  --fs-display-lg: clamp(2.25rem, 1.10rem + 4.4vw, 3.75rem);
  --fs-display-md: clamp(1.875rem, 1.05rem + 2.9vw, 2.75rem);
  --fs-h3: clamp(1.25rem, 1.05rem + 0.7vw, 1.5rem);
  --fs-h4: clamp(1.0625rem, 0.98rem + 0.35vw, 1.1875rem);
  --fs-body-lg: 1.0625rem; --fs-body: 0.9375rem; --fs-body-sm: 0.875rem;
  --fs-caption: 0.8125rem; --fs-micro: 0.6875rem;

  --lh-display: 1.04; --lh-heading: 1.14; --lh-snug: 1.35; --lh-body: 1.62; --lh-caption: 1.45;

  --fw-regular: 400; --fw-medium: 500; --fw-semibold: 600; --fw-bold: 700;

  --ls-display-xl: -0.045em; --ls-display-lg: -0.035em; --ls-display-md: -0.028em;
  --ls-h3: -0.020em; --ls-h4: -0.014em; --ls-body-lg: -0.011em;
  --ls-body: -0.006em; --ls-body-sm: 0em; --ls-caption: 0em; --ls-micro: 0.14em;

  /* ===== 间距 / 栅格 ===== */
  --sp-1: 2px;  --sp-2: 4px;  --sp-3: 8px;  --sp-4: 12px; --sp-5: 16px;
  --sp-6: 20px; --sp-7: 24px; --sp-8: 32px; --sp-9: 40px; --sp-10: 48px;
  --sp-11: 64px;--sp-12: 80px;--sp-13: 96px;--sp-14: 120px;--sp-15: 160px;
  --gap-section: clamp(56px, 7vw, 112px);
  --gap-subsection: clamp(24px, 3vw, 32px);
  --gap-grid: clamp(16px, 1.6vw, 24px);
  --pad-card: clamp(16px, 1.4vw, 24px);
  --pad-page: 20px;   /* 断点覆盖：20 / 32 / 48 / 64 */
  --container-max: 1280px; --container-max-wide: 1440px;
  --content-max: 1200px;   --measure: 640px;  --measure-latin: 68ch;

  /* ===== 圆角 ===== */
  --r-xs: 6px; --r-sm: 10px; --r-md: 14px; --r-lg: 18px;
  --r-card: 24px; --r-xl: 32px; --r-2xl: 40px; --r-full: 999px;

  /* ===== 描边 / 焦点 / 禁用（应答 02-ux-spec 附录 B.1） ===== */
  --border-subtle: #D3DCE7;   /* 装饰性分割线、非交互区带（1.36:1，不承载控件边界） */
  --border-strong: #7A879C;   /* 输入框/控件边界：对 #FFF 3.64:1、对玻璃合成底 3.34:1 ✅ */
  --border-stronger: #55657D; /* 需要更明确时：5.93:1 */
  /* ★ 新增（原 `1px --ink-100` 方案作废，实测仅 1.16:1 不达 3:1）*/
  --border-card: #7A879C;     /* = --ink-400，对 #FBFDFF 3.57:1 ✅（审计强制时才用；与 --ink-400 同值，少一个 token）*/
  --focus-ring-inner: #0B1220;              /* 对浅底 18.72:1 ✅ */
  --focus-ring-outer: #FFFFFF;              /* 对深图 #202020 16.29:1 ✅ */
  --focus-ring-halo: rgba(10,102,214,.42);
  --state-disabled-opacity: 0.4;            /* ⚠️ 仅用于非文字元素；文字禁用见附录 C.2 */
  --hit-min: 44px;                          /* 触控热区底线，所有可点元素强制 */

  /* ===== 动效 ===== */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-glide: cubic-bezier(0.40, 0, 0.20, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-in: cubic-bezier(0.55, 0, 1.00, 0.45);
  --ease-standard: var(--ease-glide);
  --ease-emphasized: var(--ease-out);
  --dur-instant: 80ms; --dur-micro: 160ms; --dur-quick: 200ms;
  --dur-base: 240ms;   --dur-slow: 400ms;  --dur-enter: 480ms; --dur-hero: 700ms;
  --duration-fast: 120ms; --duration-base: 240ms;
  --duration-slow: 400ms; --duration-emphasized: 700ms;
}
```

---

## 附录 B：深色皮肤（Phase 2 预留，本期不实现）

仅列出**推导规则**，避免后续返工：

- 玻璃在深色下**更容易做好**（模糊深色底只会变深，不会变脏），因此 alpha 可降到 `.05–.10`，用 `1px rgba(255,255,255,.10)` 描边 + `inset 0 1px 0 rgba(255,255,255,.14)` 撑起厚度。
- 基色建议 `oklch(0.16 0.02 258)` ≈ `#0D1420`；玻璃底 `rgba(255,255,255,.06)`，`blur 28px saturate 160%`，`brightness(1.15)`（与浅色主题方向相反，需要提亮）。
- 强调色需整体上移一档：文字用 `--accent-300` (#8CBEFF)，按钮底仍用 `--accent-600`，但需加深至 `#0B57C0` 以保证白字 4.5:1。
- 阴影改为 `rgba(0,0,0,.5)`（深色下允许纯黑），且必须加 `inset 0 1px 0 rgba(255,255,255,.12)` 否则玻璃会"消失"。
- **不要**简单把浅色变量做 `filter: invert()`，会毁掉所有蓝调与对比度。

---

## 附录 C：答复 `02-ux-spec` 附录 B（Visual Lead 交付）

### C.0 四处数值冲突的裁定结果（已回写正文，此处留档）

| 项目 | ux 规定 | 视觉原值 | **裁定** | 理由 |
|---|---|---|---|---|
| 内容最大宽度 | 1200 / 宽屏 1440 | 容器 1280 / 内容 1180 | **容器 1280 / 内容 1200 / 宽屏容器 1440（已锁定 v1.3）** | 双向互让导致 1180↔1200 错开，现锁死；任何人不得再改 |
| 中文段落行长 | 640px | `68ch` | **`--measure: 640px`** + `--measure-latin: 68ch` | 中文 68ch ≈ 880px，行长失控，ux 正确 |
| 页面左右 padding | 20/32/48/64 | clamp(20,4vw,48) | **改用断点覆盖 20/32/48/64** | clamp 在 1440 只到 57.6，落不到 ux 的 64 |
| 区块垂直间距 | 56/72/96/120 | clamp(64,7vw,120) | **clamp(56px, 7vw, 112px)** | 落入 ux 区间；112 而非 120 是为避免 1440 以下过空 |
| 首屏高度 | `100svh` | `clamp(560,88svh,880)` | **移动 `100svh`；桌面 `clamp(680px, 92svh, 920px)`** | ux 的 svh 正确；桌面不必满屏，留 8% 让分类胶囊露头做"下一页提示" |
| 尺寸 swatch | 视觉 32–40 / 热区 44 | 16px | **拆成两形态**：卡片内展示型 16px（不可交互、`aria-hidden`）；可选型 32px 视觉 + 44px 热区 | 两种组件本质不同，不应统一。卡片里 32px 圆点会压过商品图 |
| 动效时长档 | 120/240/400/700 | 80/160/200/240/320/480/700 | **新增 4 档 alias 覆盖细档**（见 §7.2） | 保留细档精度，对外只暴露 4 档 |

### C.1 `--surface-glass-fill-min`：逐档推导（可用性红线）

玻璃填充率 α 与"允许的最暗背景"之间存在确定的数学关系。设玻璃为白色 α 覆盖层，则合成通道值 `v = α + (1−α)·v_bg`；要满足 `--ink-xxx` 对合成底的对比度 ≥ 4.5:1，可反解出背景通道上限：

| 玻璃填充 α | `--ink-500`(#55657D) 可用的最暗背景 | `--ink-700`(#3A4A60) | `--ink-900`(#0B1220) |
|---|---|---|---|
| 0.30 | `#D3D3D3` | `#989898` | `#464646` |
| **0.42** | `#CACACA` | `#838383` | `#202020` |
| **0.50** | `#C2C2C2` | `#6D6D6D` | 任意（≥ 0.40）|
| **0.55**（标准）| `#BABABA` | `#5F5F5F` | 任意 |
| 0.72（厚）| `#919191` | 任意 | 任意 |

> 表中"任意"指背景再深也达标（因为 α 已高到合成底恒亮）。
> 推导前提：白色覆盖层 + `brightness(1.06)` 已计入 α 折算（等效 α 提高约 0.06）。

> ### 🚫 本表的适用边界（**必读，否则必踩坑**）
> **这张表只适用于「静态背景」的玻璃面板** —— 即下方背景在布局时就已确定、不会因滚动而改变的面板（商品卡、信息面板、分类胶囊、Toast）。
>
> **不适用于任何会随滚动移动、且可能压过图片的玻璃层**，典型就是**吸顶导航**。
> 原因：运行时**拿不到 `backdrop-filter` 后面的像素**，无法判断当前是浅光场还是深色商品图，α 无法自适应。
>
> **实测反例（务必记住）**：白色 α=0.50 层压在深色商品图 `#5A6474` 上，`--ink-700`（导航项 14px）只有 **4.22:1 ❌**。
> 即"0.50 够用"这个结论**只在浅光场成立**，直接套到吸顶导航上就是失效。
> 吸顶导航的正确做法（三态状态机、α 顶部 .50 / 滚动后 .82、地板 .72）见 **§5.1 + §D.10**。

**因此给出三个硬阈值：**

```css
:root {
  /* ① 玻璃上要放 --ink-500 正文/次要文字 → 填充不得低于此值 */
  --surface-glass-fill-min: 0.50;
  /* ② 玻璃上只放 --ink-900 标题（无浅色字）→ 可降到此值 */
  --surface-glass-fill-min-title-only: 0.42;
  /* ③ 低于 0.42：该玻璃禁止承载任何文字（纯装饰层） */
}
```

**反推结论（比一个数字更有用）：**
- 玻璃叠在我们的 aurora 光场上（最暗 `#DCEBFA`，通道 0.86）时，α 即使只有 **0.30** 也满足 4.5:1 —— 因为光场本身够亮。这是"先造光"带来的免费额度。
- **一旦玻璃要盖在商品图/深色照片上，α 必须 ≥ 0.82 才安全**（对 mid-dark 图 `#5A6474` 实测需 0.81）。而 α=0.82 已经不是玻璃了。
  → **因此：正文永不放在"玻璃 + 深色图"组合上。** 正确做法是叠一层独立白色 scrim，而不是把玻璃调成不透明：
  ```css
  /* 正确做法：玻璃 + 独立白色 scrim 两层，而不是把玻璃调成不透明 */
  .glass--over-image {
    -webkit-backdrop-filter: blur(28px) saturate(180%) brightness(1.06);
    backdrop-filter: blur(28px) saturate(180%) brightness(1.06);
    background:
      linear-gradient(180deg, rgba(255,255,255,.88) 0%, rgba(255,255,255,.76) 100%);
    /* 此时等效填充 ≈ .82，--ink-900 仍 16:1，--ink-500 约 4.6:1，可用但已接近边界 */
  }
  /* 更省性能的替代：保留真玻璃，在图与文字之间插一层 .scrim-bottom（§2.2-⑤ 已定义） */
  ```
- 深色图上要文字，一律用 `--ink-900`（α 要求最低，β 最高），不要用 `--ink-500`。

### C.2 `--state-disabled-opacity` 的正确用法（ux 建议 0.4，需修正）

**不要对玻璃元素用 `opacity: 0.4`** —— 它会把该元素连同其 `backdrop-filter`、阴影、描边一起降到 40%，在浅蓝光场上的合成结果不可预测，且 `--ink-900` 会变成约 `#A0A8B4`（≈ 2.4:1，视觉上"消失"）。

改用**显式色值**，透明度只给非文字图形：

```css
[aria-disabled="true"], :disabled {
  /* 文字明确取 --ink-400（3.64:1，WCAG 对 inactive 组件豁免 1.4.3，但保持可读） */
  color: var(--ink-400);
  background: var(--ink-100);          /* 实色，不透明，避免与背后光场混色 */
  border-color: var(--ink-200);
  box-shadow: none;
  cursor: not-allowed;
  /* 关键：不要 pointer-events:none —— ux 要求可聚焦以便读屏获知"不可用" */
}
[aria-disabled="true"] :where(svg, img, .icon) {
  opacity: var(--state-disabled-opacity);   /* 0.4 只作用于图形 */
}
```
> 若必须用 opacity，上限 0.55，且只作用于"非玻璃、非文字"元素。

### C.3 焦点环（双环方案，含玻璃/深图/白卡三种背景验证）

**先纠正一个前提**：CSS `outline` **已自动跟随 `border-radius`**，且 `outline-offset` 是**法向等距**——所以 ux 附录 B.2-2 担心的"焦点环需 +2px 跟随圆角"在 `outline` 方案下**不需要任何补偿**。（只有改用 `box-shadow` 做环时才需手动 `+2px`，而那会覆盖玻璃的既有阴影，不建议。）

```css
:root {
  --focus-ring-inner: #0B1220;            /* 浅底 18.4:1 ✅ */
  --focus-ring-outer: #FFFFFF;            /* 深图 ≥4.6:1 ✅ */
  --focus-ring-halo: rgba(10,102,214,.42);
}

/* 基线：所有可交互元素，单层深环 + 3px 离身（对玻璃/白卡/浅色图 均 ≥ 3:1） */
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--focus-ring-inner);
  outline-offset: 3px;
  border-radius: inherit;
}
/* 深色图/深色底上的元素（.on-dark 由结构决定，如 Hero 图上的图标按钮） */
.on-dark:focus-visible,
.on-dark :where(a, button, [tabindex]):focus-visible {
  outline-color: var(--focus-ring-outer);
  outline-offset: 3px;
}
/* 需要"双环"（内深外浅）时：用 outline + 一圈 spread 光环，不触碰元素自身 box-shadow 语义之外的部分 */
.focus-double:focus-visible {
  outline: 2px solid var(--focus-ring-inner);
  outline-offset: 2px;
  /* 仅当元素本身无阴影时才可加这一层 */
  filter: drop-shadow(0 0 0.5px #fff) drop-shadow(0 0 3px var(--focus-ring-halo));
}
```

验证矩阵（前端上线前逐格截图确认，对应 ux 验收 Checklist #5）：

| 背景 | 内环 `#0B1220` 实测 | 结论 |
|---|---|---|
| 玻璃面板（α=.50 合成 `#EEF5FC`）| **17.03:1** | ✅ 单环足够，无需双环 |
| 白色卡面 `#FFF` | **18.72:1** | ✅ |
| 浅色产品图（≥ `#CACACA`）| ≥ 12:1 | ✅ |
| 深色产品图（≈ `#202020`）| **1.15:1** | ❌ 必须切 `.on-dark` → 白环 **16.29:1** ✅ |
| 深色按钮（`--accent-600` 底）| **3.46:1** | ⚠️ 刚过 3:1，建议同样走 `.on-dark` → 白环 **5.41:1** |

> 落地规则：**默认深环；凡是"深色底/深色图上的元素"一律加 `.on-dark` 类。** 不要试图用一层环通吃深浅背景——做不到。

### C.4 `--text-on-glass` / `--text-muted-on-glass`

```css
:root {
  /* 以 α=.50 玻璃叠在 Aurora 光场 #DCEBFA 上的合成底 #EEF5FC 为基准实测 */
  --text-on-glass:          #0B1220;  /* = --ink-900，17.03:1 ✅ */
  --text-secondary-on-glass:#3A4A60;  /* = --ink-700， 8.20:1 ✅ */
  --text-muted-on-glass:    #55657D;  /* = --ink-500， 5.39:1 ✅（已含玻璃叠加） */
  /* 以下两档在玻璃上不达标，仅限非玻璃白底使用 */
  --text-faint:             #7A879C;  /* 3.64:1，仅图标/≥18px */
}
```
> ux 要求"次要文字 4.5:1，若要更低需升字号"——本设计直接满足 4.5:1，**不需要升字号豁免**，把 `--text-muted-on-glass` 定为 `#55657D` 即可。
> 附 α 敏感性（实测，便于前端自查）：α=.30 → ink-500 **5.18:1**；α=.42 → 5.29；α=.55 → 5.44；α=.72 → 5.61。**只要光场够亮，α 降到 .30 也过**——这正是「先造光」的价值。

### C.5 `--border-subtle` / `--border-strong`

```css
:root {
  --border-subtle:   #D3DCE7;  /* 1.36:1 —— 装饰分割线、非交互区带，不承载控件边界 */
  --border-strong:   #7A879C;  /* 3.64:1 on #FFF / 3.34:1 on 玻璃合成底 ✅ 控件边界 */
  --border-stronger: #55657D;  /* 5.93:1 必填/错误前置强调 */
  --border-card:     #7A879C;  /* 3.57:1 on #FBFDFF ✅ = --ink-400 同值 */
  --border-glass:    rgba(255,255,255,.72);  /* 玻璃外描边，装饰性 */
  --border-glass-fallback: rgba(16,42,84,.10); /* ← 降级时必须替换，见 C.6 */
}
```
> 注意：`--border-strong` 用 `#7A879C`（正是"禁用于文字"的那档灰）—— **它在 3:1 门槛下合规用于描边，但依然不能承载文字**。两者规则不冲突，别混用。

**`--ink-100` 描边复核结论（team-lead 要求，已实测）：**

| 候选 | 对卡片底 `#FBFDFF` | 对白 `#FFF` | 3:1 判定 |
|---|---|---|---|
| `--ink-100` `#E7EDF4` | **1.16:1** | 1.18:1 | ❌ **不可作控件边界** |
| `--ink-200` `#D3DCE7` | 1.36:1 | 1.39:1 | ❌ |
| `--ink-300` `#A8B4C4` | 2.06:1 | 2.10:1 | ❌ |
| `#8F9DB0` | 2.70:1 | 2.76:1 | ❌ |
| `#828FA2`（备选）| 3.22:1 | 3.28:1 | ✅ 第一个合规档，**未采用** |
| **`--border-card` `#7A879C`** | **3.57:1** | 3.64:1 | ✅ **采用**（与 `--ink-400` 同值，少一个 token、余量更大）|

> **裁定（重要，避免前端两难）**
> 1. **首选方案：卡片不描边。** 边界由「白色实底 + 三层阴影 + 卡内含独立可聚焦入口（标题链接 + 加购按钮）」识别。WCAG 1.4.11 只对"识别控件所必需"的信息提 3:1 要求；卡内含真实可访问入口且有 focus ring 时，1px 描边不是必需信息（Apple 官网同款做法，可过审计）。
> 2. **仅当审计方明确要求卡片有 3:1 可见边界时**，启用 `--border-card: #7A879C`（3.57:1）。**不要**为了"看起来更轻"退回 `--ink-200`（1.36:1）。
> 3. `--ink-100` 的用途**收窄为**：骨架屏底色、装饰性区带、非交互容器填充。**不再用于任何控件边界。**

### C.6 无模糊/降透明度降级（应答 ux 附录 A.1）

```css
/* ① 浏览器不支持 backdrop-filter → 用高不透明度填充做视觉等效 */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :root {
    --glass-lite-bg:  rgba(247,251,255,.86);
    --glass-bg:       rgba(250,253,255,.92);
    --glass-thick-bg: rgba(255,255,255,.96);
    --glass-lite-border: rgba(16,42,84,.08);   /* ★ 白描边失效 → 换深描边 */
    --glass-border:      rgba(16,42,84,.10);   /* ★ 白描边失效 → 换深描边 */
    --glass-thick-border:rgba(16,42,84,.12);   /* ★ 白描边失效 → 换深描边 */
  }
  /* 此时必须补回"光感"：用静态渐变模拟折射 */
  .glass, .btn-glass {
    background:
      linear-gradient(135deg, rgba(255,255,255,.95) 0%, rgba(238,246,255,.88) 100%);
    box-shadow:
      inset 0 1px 0 #fff,
      inset 0 -1px 0 rgba(120,158,200,.28),
      0 10px 24px -12px rgba(16,42,84,.16);
  }
}

/* ② 用户主动要求降低透明度 */
@media (prefers-reduced-transparency: reduce) {
  :root {
    --glass-lite-bg:  rgba(247,251,255,.90);
    --glass-bg:       rgba(252,254,255,.94);
    --glass-thick-bg: rgba(255,255,255,.98);
    /* ★ 关键：无模糊后白描边在浅底完全不可见，必须同步换深描边，否则玻璃"没有边界" */
    --glass-lite-border:  rgba(16,42,84,.08);
    --glass-border:       rgba(16,42,84,.10);
    --glass-thick-border: rgba(16,42,84,.12);
  }
  .glass, .btn-glass, .badge--glass, .nav__layer,
  .aurora::before, .aurora::after {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    filter: none !important;
  }
}

/* ③ 低性能手动降级（前端按 UA/帧率检测加类） */
.no-blur {
  --glass-lite-border:  rgba(16,42,84,.08);   /* ★ 同 ② */
  --glass-border:       rgba(16,42,84,.10);   /* ★ 同 ② */
  --glass-thick-border: rgba(16,42,84,.12);   /* ★ 同 ② */
}
.no-blur .glass, .no-blur .btn-glass, .no-blur .nav__layer {
  -webkit-backdrop-filter: none; backdrop-filter: none;
  background: rgba(252,254,255,.94);
  /* 深描边兜底：即使 --glass-*-border 未生效也不会"无边" */
  border-color: var(--glass-border);
}
.no-blur .aurora::before, .no-blur .aurora::after { filter: blur(60px); }
```
> ⚠️ **降级三件套的共同前提**：一旦 `backdrop-filter` 关闭，白描边（`rgba(255,255,255,.72)`）在浅蓝底上对比度趋近 0，视觉上**完全不可见**。三套 fallback 里都已写入 `--glass-*-border` 的深色替换值（`rgba(16,42,84,.08–.12)`），前端**只需照抄**，不必自己判断。
> 反查方法：临时给 `.glass` 加 `outline: 1px solid red`，若看不出面板边界在哪，说明描边已失效。

### C.7 ux 附录 B.2 五个决策点 —— 视觉裁定

**① 玻璃层最低不透明度** → `--surface-glass-fill-min: 0.50`（有 `--ink-500` 文字时），标题专用可到 `0.42`，低于 `0.42` 禁放文字。完整推导见 C.1，可直接作为验收依据。

**② 卡片圆角与焦点环关系** → 卡片 `--r-card: 24px`（移动）/ `28px`（桌面）。焦点环用 **`outline: 2px / offset 3px`**，`outline` 原生跟随圆角且法向等距，**无需 +2px 补偿**。若前端坚持用 `box-shadow` 画环，则必须 `border-radius: calc(var(--r-card) + 2px)` 才不会出现"方角环套圆角卡"。

**③ swatch 形状与尺寸** → **圆形，两种形态**（决定性回答）：
- 卡片内：**圆形 16px**，纯展示、不可点、`aria-hidden="true"`，不占 Tab 顺序。选中用 1.5px 白缝 + 2.5px 墨环。
- PDP / 筛选：**圆形 32px 视觉 + 44×44 热区**。选中态 = **深色外环(2px) → 2px 白缝 → 球体 → 中心白对勾 + drop-shadow**，四重编码里有 2 重不依赖颜色（对勾形状、环的明度差），满足色弱要求。
- 缺货：对角线删除线（形状编码）+ tooltip，不用 `opacity` 置灰（置灰会让人误以为不可聚焦）。
- 完整 CSS 见 §5.3.1，可直接复制。

**④ 主 CTA 与次 CTA 的视觉权重差** → 用 **4 个维度同时拉开**，确保 0.5 秒可辨：
| 维度 | 主 | 次 |
|---|---|---|
| 填充 | 实心 `--accent-600` 渐变 | 透明玻璃，仅 1px 白描边 |
| 投影 | **彩色影** `rgba(10,102,214,.52)` | 中性影 `rgba(16,42,84,.18)` |
| 字色 | `#FFF`（5.40:1） | `--ink-900`（18.4:1） |
| 位置 | 左 / 上（F 型视线先到） | 右 / 下 |
**硬约束：一屏只允许 1 个实心强调色按钮。** 出现第 2 个时，后来者必须降为 `.btn-glass`。

**⑤ Hero 是否轮播** → **采纳 ux 的"不做自动轮播"，首页 Hero 用单张静态主视觉**（Apple 首页同款做法，也最省 LCP）。若业务方坚持要轮播，暂停按钮规范如下（可直接落 CSS）：
```css
.carousel-pause {
  position: absolute; right: 16px; bottom: 16px;
  z-index: 20;
  width: 40px; height: 40px; border-radius: 50%;
  display: grid; place-items: center;
  color: var(--ink-900);                                  /* 17:1 on 玻璃 */
  background: rgba(255,255,255,.38);                      /* L1 轻玻璃 */
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
  border: 1px solid rgba(255,255,255,.55);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 4px 12px -6px rgba(16,42,84,.20);
  /* 常驻可见，不允许 hover 才出现；命中区 40 视觉 / 44 触控 */
}
```

### C.8 给前端的「先做这 6 件事」清单

1. 粘 `附录 A` 的 `:root`，再粘 `附录 C` 的 C.1/C.4/C.5 补充变量 —— 变量一次配齐，后面不返工。
2. 先放 `.aurora` 光场，再放任何玻璃 —— 顺序反了会得到一片灰。
3. 玻璃只用三档：`.glass-lite` / `.glass` / `.glass--thick`，**禁止自创第四档参数**。
4. 所有文字先过一遍 §2.2-⑤ 的「玻璃上文字取色查表」，不要在组件里临时调灰。
5. 焦点环用 `outline`，深色图上的元素加 `.on-dark`；**全站禁止 `outline: none` 无替代**。
6. 结尾统一加 `@supports not` + `prefers-reduced-transparency` + `.no-blur` 三套降级（C.6），并同步把白描边换深描边。

---

## 附录 D：扩展组件视觉规范（覆盖 ux-lead 的 9 项缺口）

> 本节按 **fe-engineer 当前进度**排序：D.1–D.4 优先级最高（前端正在写），D.5–D.9 紧随其后。
> 所有类名可与 §5 的既有类组合使用；所有 token 引用 `附录 A`，不新增未定义变量。

### D.0 先定五条通用通则（避免后面 9 个组件各写一套）

1. **玻璃层级只有三档**：`L1 lite blur 14` / `L2 标准 blur 24` / `L5 厚 blur 32` / `L6 弹层 blur 40`。
   **弹层与抽屉一律用 L6**，不要用 L2 凑（弹层下面往往是商品图，L2 会透出图案、字看不清）。
2. **浮层内不再嵌套玻璃**。抽屉/浮层内部的卡片、输入框一律用**实底**（`#FFF` 或 `--ink-50`）+ 1px 边框，否则玻璃叠玻璃到第 3 层必糊。
3. **所有浮层的可点元素（含关闭按钮）热区 ≥ 44×44**，视觉可小，用 `::before` 撑（写法见 §5.5）。
4. **单模态互斥（同刻只允许 1 个 L6 存在）** —— 搜索浮层、购物车抽屉、Quick View（若启用）、任何模态，四者**互斥**。
   同时存在 2 个会立刻产生三个 bug：焦点陷阱争抢、`overflow: hidden` 滚动锁互相解除（先关的那个把滚动条还给页面）、`Escape` 关错层。
   ```css
   /* 契约：任何时刻 body 上最多 1 个模态标记；后开者必须先关前者 */
   body[data-modal="search"] { overflow: hidden; }
   body[data-modal="cart"]   { overflow: hidden; }
   /* 不要用 body.modal-open 这类累计类名，它无法表达"互斥" */
   ```
   实现要求：开新模态前先 `closeCurrent()`，不要靠 z-index 硬压。**移动端尤其重要**——抽屉里再点搜索是常见路径，必须走"先关抽屉再开搜索"。
5. **层级命名映射（防止与 ux 文档对不上）** —— ux 文档中的「**L3 模态**」指的是**本文档的 L6 弹层层级**，两者命名不同、含义一致：
   | ux 说法 | 本文档 | 含义 |
   |---|---|---|
   | L3 模态 | **L6 弹层**（`blur 40 / alpha .82–.88`）| 搜索浮层、购物车抽屉、模态 |
   | 「浮层/模态层级」 | `z-index: 1000` 遮罩 / `1001` 面板 | Toast 在 `1100`，永远浮在模态之上 |
   前端请**统一用 `z-index` 数值沟通**，不要用 L 编号跨文档引用。

---

### D.1 搜索浮层（Search Overlay）★ 最高优先

| 属性 | 移动 (<768) | 桌面 (≥768) |
|---|---|---|
| 形态 | 全屏浮层，从底部上滑 | 导航下方下拉面板，宽 640px 居中，距顶 72+8px |
| 层级 | L6：`blur(40px) saturate(210%)` + `alpha .82` | 同 L6 |
| 圆角 | 顶部 24px（下部贴屏幕边）| 24px 全圆角 |
| 遮罩 | `rgba(11,18,32,.28)` + `backdrop-filter: blur(2px)` | 同 |
| 入场 | `translateY(10%)→0` + `opacity 0→1`，`320ms var(--ease-out)` | `translateY(-8px)→0` + `scale(.98→1)`，`240ms` |
| 出场 | `220ms var(--ease-in)` | 同 |
| 安全区 | `padding-top: env(safe-area-inset-top)` | — |

**触发态（导航上的搜索入口，容易被漏）**

| 状态 | 视觉 |
|---|---|
| default | 44×44 命中区，图标 20px，`--ink-800`，无底色 |
| hover | 底色 `rgba(16,42,84,.055)` 圆形，图标 `--ink-900` |
| focus-visible | 2px 墨环 + offset 3px（导航在玻璃上，墨环 17:1 ✅）|
| active | `scale(.92)`，80ms |
| open（浮层已打开）| 图标替换为 `×`（同位置同尺寸），底色保持 hover 态，`aria-expanded="true"` |
| 附带快捷键 | 桌面在图标右侧 8px 处显示 `.kbd`「⌘K」，仅在 `min-width: 1024px` 且无输入焦点时显示 |

```css
/* 导航搜索入口：打开后图标 morph 为 ×，不改变尺寸（防抖动） */
.nav__search[aria-expanded="true"] {
  background: rgba(16,42,84,.055);
  color: var(--ink-900);
}
.nav__search[aria-expanded="true"] .icon-search { display: none; }
.nav__search[aria-expanded="true"] .icon-close  { display: block; }
.nav__search .icon-close { display: none; }
/* 键盘快捷键提示：仅桌面且未被遮挡时出现 */
.nav__kbd { margin-left: 8px; }
@media (max-width: 1023px) { .nav__kbd { display: none; } }
```

```css
/* ---------- 遮罩 ---------- */
.search-scrim {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(11,18,32,.28);
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
  opacity: 0;
  transition: opacity 240ms var(--ease-glide);
}
.search-scrim[data-open="true"] { opacity: 1; }

/* ---------- 浮层容器 ---------- */
.search-panel {
  position: fixed; z-index: 1001;
  display: flex; flex-direction: column;
  /* L6 弹层玻璃 */
  background: linear-gradient(135deg, rgba(255,255,255,.92) 0%, rgba(245,250,255,.86) 100%);
  -webkit-backdrop-filter: blur(40px) saturate(210%) brightness(1.04);
  backdrop-filter:         blur(40px) saturate(210%) brightness(1.04);
  border: 1px solid rgba(255,255,255,.88);
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -1px 0 rgba(120,158,200,.20),
    0 32px 72px -32px rgba(16,42,84,.28);
  transform: translateY(10%);
  opacity: 0;
  transition: transform 320ms var(--ease-out), opacity 280ms var(--ease-out);
}
.search-panel[data-open="true"] { transform: translateY(0); opacity: 1; }

/* 移动：全屏 sheet */
@media (max-width: 767px) {
  .search-panel {
    inset: 0 0 0 0;
    border-radius: 24px 24px 0 0;
    padding-top: env(safe-area-inset-top, 0px);
    /* 允许内容滚动，头部固定 */
  }
}
/* 桌面：居中下拉 */
@media (min-width: 768px) {
  .search-panel {
    top: 80px; left: 50%;
    width: 640px; max-height: 70svh;
    transform: translate(-50%, -8px) scale(.98);
    border-radius: var(--r-card);
  }
  .search-panel[data-open="true"] { transform: translate(-50%, 0) scale(1); }
}

/* ---------- ① 输入框（搜索/邮箱订阅共用，六态齐全） ---------- */
.field {
  --h: 56px;
  display: flex; align-items: center; gap: 10px;
  height: var(--h);
  padding-inline: 16px;
  border-radius: 16px;
  /* 实底（浮层内不叠玻璃，见 D.0-2） */
  background: #FFFFFF;
  /* ★ 文本输入框一律 --border-stronger(5.03–5.93:1)，不用 --border-strong：
     后者在页脚底 #E7EDF4 上只有 3.09:1，虽过 3:1 但无余量 */
  border: 1px solid var(--border-stronger);
  transition: border-color 160ms var(--ease-out),
              box-shadow 200ms var(--ease-out),
              background-color 160ms var(--ease-out);
}
.field:hover { border-color: var(--ink-900); }            /* 18.7:1，只加深不改尺寸 */

.field:focus-within {
  border-color: var(--accent-600);
  box-shadow: 0 0 0 3px rgba(10,102,214,.18);           /* 内层光环，不位移 */
  background: #FFFFFF;
}

.field__input {
  flex: 1; min-width: 0;
  border: 0; background: transparent; outline: none;
  font-family: var(--font-sans);
  font-size: 17px;                 /* ★ 必须 ≥16px，否则 iOS 聚焦时强制缩放整页 */
  font-weight: var(--fw-regular);
  line-height: 1.3;
  color: var(--ink-900);           /* 18.72:1 ✅ */
}
.field__input::placeholder {
  color: var(--ink-500);           /* 5.93:1 ✅ —— ux 要求 placeholder ≥4.5:1 */
}
.field__clear {
  /* 清除按钮：视觉 20，热区 44 */
  position: relative;
  width: 20px; height: 20px; flex: none;
  border: 0; padding: 0; background: none; cursor: pointer;
  color: var(--ink-400);
  display: grid; place-items: center;
}
.field__clear::before {
  content: ""; position: absolute; top: 50%; left: 50%;
  width: 44px; height: 44px; transform: translate(-50%,-50%);
  border-radius: 50%;
}
.field__clear:hover { color: var(--ink-900); }

/* 状态：filled / error / disabled / loading */
.field[data-filled="true"] { background: #FFFFFF; }
.field[data-error="true"] {
  border-color: var(--danger-600);
  border-width: 2px;                 /* 加粗 1px 会改变内宽，故同时减 padding */
  padding-inline: 15px;
  box-shadow: 0 0 0 3px rgba(192,52,43,.14);
}
.field[data-disabled="true"] {
  background: var(--ink-100);        /* 实色，不用 opacity（见 C.2）*/
  border-color: var(--border-subtle);
  color: var(--ink-400);
}
.field__spinner {
  width: 16px; height: 16px; flex: none;
  border: 2px solid var(--ink-200);
  border-top-color: var(--accent-600);
  border-radius: 50%;
  animation: spin 700ms linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* 错误文案（文字 + 图标，不只靠颜色） */
.field__error {
  display: flex; align-items: center; gap: 6px;
  margin-top: 8px;                   /* ux 要求 4–8px 贴近 */
  font-size: var(--fs-caption);
  color: var(--danger-600);          /* 5.57:1 ✅ */
}

/* ---------- ①-b 页脚订阅邮箱输入框（非玻璃区，六态同上 + 底色变体） ---------- */
/* 与搜索框共用 .field 的全部六态，只换底色与边框余量。
   页脚底是 #F2F6FA → #E7EDF4 渐变，比白底更暗，故边框必须用 --border-stronger。*/
.field--on-tint {
  background: #FFFFFF;                 /* 输入框本身仍是白底，避免"陷进"页脚 */
  border-color: var(--border-stronger);/* 对 #E7EDF4 实测 5.03:1 ✅ */
  box-shadow: 0 1px 2px rgba(16,42,84,.04);   /* 在暗底上托起 1px，代替描边加粗 */
}
.field--on-tint:hover { border-color: var(--ink-900); }
.field--on-tint:focus-within {
  border-color: var(--accent-600);             /* 对 #E7EDF4 实测 4.59:1 ✅ */
  box-shadow:
    0 0 0 3px rgba(10,102,214,.18),
    0 1px 2px rgba(16,42,84,.04);
}
.field--on-tint[data-error="true"] {
  border-color: var(--danger-600);             /* 对 #E7EDF4 实测 4.73:1 ✅ */
  border-width: 2px;
  padding-inline: 15px;
  box-shadow: 0 0 0 3px rgba(192,52,43,.14);
}
/* 提交按钮：与输入框同行（桌面）/ 换行（移动） */
.subscribe {
  display: flex; gap: 8px; align-items: flex-start;
}
.subscribe .field { flex: 1; min-width: 0; }
.subscribe > .btn-primary { --h: 56px; flex: none; padding-inline: 24px; }
@media (max-width: 599px) {
  .subscribe { flex-direction: column; align-items: stretch; }
  .subscribe > .btn-primary { width: 100%; }
}
/* 成功态：输入框换成确认条，不用绿色满屏 */
.field--confirmed {
  background: var(--success-100);
  border-color: transparent;
  box-shadow: none;
  color: var(--success-600);            /* 对 #DFF3EA 实测 4.61:1 ✅ */
}

/* ---------- ② 桌面快捷键提示 ---------- */
.kbd {
  display: inline-grid; place-items: center;
  min-width: 20px; height: 20px; padding-inline: 5px;
  border-radius: 4px;
  font-family: var(--font-sans);
  font-size: 11px; font-weight: var(--fw-semibold);
  color: var(--ink-500);             /* 5.93:1 ✅ */
  background: var(--ink-100);
  box-shadow: inset 0 -1px 0 rgba(16,42,84,.10);   /* 键帽下沿 */
}
@media (max-width: 767px) { .kbd { display: none; } }   /* 移动端无物理键盘，隐藏 */

/* ---------- ③ 结果分组与列表项 ---------- */
.search-group__title {
  padding: 20px 4px 8px;
  font-size: var(--fs-micro);        /* 11 */
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-micro);   /* +0.14em */
  text-transform: uppercase;
  color: var(--ink-500);
}
.search-item {
  display: flex; align-items: center; gap: 12px;
  min-height: 56px;                  /* ≥44 ✅ */
  padding: 8px 12px;
  border-radius: var(--r-md);
  color: var(--ink-900);
  text-decoration: none;
  transition: background-color 140ms var(--ease-out);
}
.search-item:hover,
.search-item[aria-selected="true"] { background: rgba(16,42,84,.045); }
.search-item:active { background: rgba(16,42,84,.075); }
.search-item__thumb {
  width: 40px; height: 40px; flex: none;
  border-radius: var(--r-sm);        /* 10 */
  background: linear-gradient(160deg, #F8FCFF, #E9F2FA);
  object-fit: cover;
}
.search-item__text { flex: 1; min-width: 0; font-size: var(--fs-body); font-weight: var(--fw-medium); }
.search-item__meta { font-size: var(--fs-caption); color: var(--ink-500); }
/* 匹配词高亮：必须有下划线或加粗之一，不能只靠底色（色弱可辨） */
.search-item mark {
  background: var(--accent-100);
  color: var(--accent-700);          /* 6.29:1 ✅ */
  font-weight: var(--fw-semibold);
  padding: 0 2px; border-radius: 3px;
}

/* ---------- ④ 空结果 ---------- */
/* 结构与样式复用 §D.7 空状态，此处只改文案槽位 */
```

**「不要怎么做」**：不要把浮层做成 `background: #fff` 实白——全屏纯白浮层会"闪瞎"，且与页面失去层次；也不要给结果项加 hover 阴影（浮层内元素不需要自身投影）。

#### D.1.1 输入框六态总表（搜索框 `.field` 与订阅邮箱 `.field--on-tint` 共用）

> **两处规范的分工，避免双份来源**：本节 = **六态矩阵与共用内核**（判据）；
> 订阅邮箱框的**完整尺寸、取值依据、focus 双环写法**在 **§D.11**（组件级规范）。
> 冲突时以 §D.11 的数值为准，本节只保证"两处状态逻辑一致"。

> ux 侧行为已定（首次校验在 blur/submit、错误文案在字段下方、`aria-invalid` + `aria-describedby`、提交后焦点落首个错误）；
> **本表只给视觉**。两变体差异仅「边框余量」与「底色」，六态结构一致。

| 状态 | `.field`（搜索框，浮层内白底）| `.field--on-tint`（页脚订阅，页脚渐变底）| 实测对比度 |
|---|---|---|---|
| **default** | 白底 + `1px --border-stronger` | 白底 + `1px --border-stronger` + 1px 托起影 | 边框 **5.03–5.93:1** ✅ |
| **hover** | 边框 → `--ink-900`，**尺寸不变** | 同 | **18.7:1** ✅ |
| **focus** | 边框 → `--accent-600` + `0 0 0 3px rgba(10,102,214,.18)` 外光环 | 同（光环 + 保留托起影）| **4.59–5.41:1** ✅ |
| **filled** | 底保持白；右侧出现清除按钮（20 视觉 / 44 热区）| 底保持白；无清除按钮（邮箱不可多值）| — |
| **error** | 边框 2px `--danger-600` + 光环 `.14`，`padding-inline` 由 16 减到 15（防内宽跳 1px）；下方 8px 处「图标 + 文字」 | 同 | 边框 **4.73–5.57:1** ✅ |
| **disabled** | 底 `--ink-100` 实色 + 边框 `--border-subtle` + 字 `--ink-400`；**不用 `opacity`**（见 C.2）| 同 | 文字 3.09–3.64:1（WCAG 对 inactive 组件豁免 1.4.3）|
| **loading** | 右侧 16px 环形指示器，`aria-busy="true"`，**不遮挡已输入文字** | 提交按钮内显示指示器，按钮宽度锁定 | — |
| **success** | —（搜索无"成功"态）| `.field--confirmed`：底 `--success-100` + 字 `--success-600` | **4.61:1** ✅ |

**三条实现约束**
1. `font-size` **必须 ≥ 16px**（本文档取 17px）——低于 16px 时 iOS Safari 聚焦会自动放大整页，页面会"跳一下"，这是移动端表单最典型的廉价感来源。
2. 错误态加粗边框必须**同时减 1px padding**，否则内宽变化 2px，输入文字会横移。
3. placeholder 用 `--ink-500`（白底 5.93:1 ✅），**不能用 `--ink-300/400`**——ux 要求 placeholder ≥ 4.5:1。

**「不要怎么做」**：不要给输入框用玻璃底（`.field` 在浮层内、在页脚区都必须是实白）——输入框是"可输入的面"，半透会让光标和文字一起变虚，这是表单可用性最差的一种"设计感"。

---

### D.2 Toast（L5 厚玻璃，三语义）★ 最高优先

| 属性 | 规范 |
|---|---|
| 移动位置 | 底部 `bottom: calc(env(safe-area-inset-bottom, 0px) + 16px)`，左右 16px，宽 `calc(100% - 32px)` |
| 桌面位置 | 右下 `right: 24px; bottom: 24px`，宽 360px |
| 层级 | L5：`blur(32px) saturate(200%)` + `alpha .82`，`--r-lg 18px`，内距 `14px 16px` |
| 结构 | `[3px 语义竖条] [20px 图标] [主文案+次文案] [动作文字链] [关闭 32]` |
| 语义编码 | **左侧 3px 竖条**上色，**不整块染色**（保护玻璃质感与白字对比）|
| 同屏数量 | **最多 1 条**（ux 硬要求），新 Toast 出现时旧的整体替换，不做堆叠 |
| 入场 | `translateY(100%)→0`，`320ms var(--ease-spring)` |
| 出场 | `translateY(0)→100%)` + `opacity→0`，`220ms var(--ease-in)` |
| 自动消失 | 4s；含动作按钮 6s；hover/focus 暂停计时 |
| 动效降级 | `prefers-reduced-motion` 下改为 `opacity` 淡入 160ms，不位移 |

```css
.toast {
  position: fixed; z-index: 1100;
  display: flex; align-items: flex-start; gap: 10px;
  padding: 14px 16px 14px 14px;
  border-radius: var(--r-lg);
  /* L5 厚玻璃 */
  background: linear-gradient(135deg, rgba(255,255,255,.88) 0%, rgba(246,251,255,.82) 100%);
  -webkit-backdrop-filter: blur(32px) saturate(200%) brightness(1.05);
  backdrop-filter:         blur(32px) saturate(200%) brightness(1.05);
  border: 1px solid rgba(255,255,255,.88);
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -1px 0 rgba(120,158,200,.20),
    0 2px 6px rgba(16,42,84,.06),
    0 20px 44px -20px rgba(16,42,84,.26);
  transform: translateY(100%);
  transition: transform 320ms var(--ease-spring), opacity 220ms var(--ease-out);
}
/* 语义竖条：3px，贴在左内边缘 */
.toast::before {
  content: ""; position: absolute;
  left: 0; top: 10px; bottom: 10px; width: 3px;
  border-radius: 0 2px 2px 0;
  background: var(--toast-accent, var(--accent-600));
}
.toast--success { --toast-accent: var(--success-600); }
.toast--info    { --toast-accent: var(--accent-600); }
.toast--error   { --toast-accent: var(--danger-600); }

.toast__icon { width: 20px; height: 20px; flex: none; margin-top: 2px; color: var(--toast-accent); }
.toast__body { flex: 1; min-width: 0; }
.toast__title {
  font-size: var(--fs-body);           /* 15 */
  font-weight: var(--fw-semibold);
  line-height: 1.4;
  color: var(--ink-900);               /* 玻璃上 17:1 ✅ */
}
.toast__sub {
  margin-top: 2px;
  font-size: var(--fs-caption);        /* 13 */
  line-height: 1.45;
  color: var(--ink-500);               /* 玻璃上 5.39:1 ✅ */
}
/* 动作按钮：文字链形态，不用实心按钮（Toast 里放实心按钮会抢主视觉） */
.toast__action {
  flex: none; align-self: center;
  min-height: 44px;                    /* 热区达标 */
  display: inline-grid; align-items: center;
  padding-inline: 4px;
  font-size: var(--fs-body-sm);
  font-weight: var(--fw-semibold);
  color: var(--accent-700);            /* 7.79:1 ✅ */
  text-decoration: underline;
  text-decoration-color: rgba(8,79,168,.32);
  text-underline-offset: 3px;
  background: none; border: 0; cursor: pointer;
}
.toast__close {
  flex: none; align-self: flex-start;
  position: relative;
  width: 20px; height: 20px; margin-top: 2px;
  display: grid; place-items: center;
  border: 0; background: none; padding: 0; cursor: pointer;
  color: var(--ink-400);
}
.toast__close::before {                 /* 44×44 热区 */
  content: ""; position: absolute; top: 50%; left: 50%;
  width: 44px; height: 44px; transform: translate(-50%,-50%);
  border-radius: 50%;
}
.toast__close:hover { color: var(--ink-900); }

.toast[data-open="true"] { transform: translateY(0); }
/* 位置 */
@media (max-width: 767px) {
  .toast { left: 16px; right: 16px; bottom: calc(env(safe-area-inset-bottom,0px) + 16px); }
}
@media (min-width: 768px) {
  .toast { right: 24px; bottom: 24px; width: 360px; }
}
/* 常驻变体（断网横条，不自动消失） */
.banner {
  position: sticky; top: 0; z-index: 900;
  display: flex; align-items: center; gap: 10px;
  padding: 10px 16px;
  background: var(--warn-100);         /* #FBEEDD，实底：常驻条不该是玻璃 */
  color: var(--warn-600);              /* 对 #FBEEDD 约 4.3:1，见下注 */
  font-size: var(--fs-caption);
  font-weight: var(--fw-medium);
  border-bottom: 1px solid rgba(180,96,10,.16);
}
```

> ⚠️ `.banner` 文字色需实测：`--warn-600 #B4600A` 对 `--warn-100 #FBEEDD` 仅 **3.98:1**，**不达 4.5:1**。常驻条的底色比白底暗，语义色必须整体加深：
> ```css
> .banner { --banner-ink: #8F4A05; }   /* 对 #FBEEDD 实测 5.83:1 ✅ */
> .banner__icon { color: var(--banner-ink); }
> ```
> 这是本规范内唯一需要偏离基础色板的特例（语义色在**浅色底**上要加深），已在附录 A 之外单独标注，请勿推广到其他场景。

**「不要怎么做」**：不要把 Toast 整块染成红色/绿色——玻璃被染色后既是"塑料感"来源，也让白字对比度不可控；语义只走 3px 竖条 + 图标颜色。也不要堆叠多条 Toast。

---

### D.3 购物车抽屉（桌面）/ 加购浮条（移动）★ 最高优先

**桌面抽屉**

| 属性 | 规范 |
|---|---|
| 宽 | 420px，`inset: 0 0 0 auto` |
| 层级 | L6：`blur(40px) saturate(210%)` + `alpha .86` |
| 圆角 | 左侧 24px（`border-radius: 24px 0 0 24px`）|
| 描边 | 仅左侧 `1px solid rgba(255,255,255,.88)` |
| 阴影 | `-24px 0 64px -32px rgba(16,42,84,.30)`（向左侧投射）|
| 入场 | `translateX(100%)→0`，`400ms var(--ease-out)` |
| 遮罩 | `rgba(11,18,32,.32)` + `blur(2px)`，`opacity 0→1 240ms` |
| 头部 | 高 64px，标题 17/600 + 计数 13/`--ink-500`，关闭 44 圆形靠右 |
| 行项高 | 88px，缩略图 64px `--r-sm`，标题 14/600（2 行截断），属性 12/`--ink-500`，价格 14/600 tabular |
| 小计区 | 顶部 `1px --border-subtle`，内距 20，合计 19/700，主按钮 48 满宽 |

**移动加购浮条**：高 **56px**（对齐按钮 `xl` 档），L5 厚玻璃，`bottom: calc(safe-area + 12px)`，左右 12px，`--r-lg`；左缩略图 40 + 文案 14/600 + 右侧「去结算」按钮 40px 视觉 / 44 热区补偿。8s 无操作或滚动 >200px 收起。

```css
/* ============ 桌面抽屉 ============ */
.drawer-scrim {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(11,18,32,.32);
  -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
  opacity: 0; transition: opacity 240ms var(--ease-glide);
}
.drawer-scrim[data-open="true"] { opacity: 1; }

.drawer {
  position: fixed; top: 0; right: 0; bottom: 0; z-index: 1001;
  width: 420px; max-width: 92vw;
  display: flex; flex-direction: column;
  border-radius: 24px 0 0 24px;
  border-left: 1px solid rgba(255,255,255,.88);
  background: linear-gradient(160deg, rgba(255,255,255,.94) 0%, rgba(247,252,255,.88) 100%);
  -webkit-backdrop-filter: blur(40px) saturate(210%) brightness(1.03);
  backdrop-filter:         blur(40px) saturate(210%) brightness(1.03);
  box-shadow: -24px 0 64px -32px rgba(16,42,84,.30);
  transform: translateX(100%);
  transition: transform 400ms var(--ease-out);
}
.drawer[data-open="true"] { transform: translateX(0); }

.drawer__head {
  flex: none;
  display: flex; align-items: center; gap: 8px;
  height: 64px; padding-inline: 20px;
  border-bottom: 1px solid var(--border-subtle);
}
.drawer__title { font-size: var(--fs-h4); font-weight: var(--fw-semibold); color: var(--ink-900); }
.drawer__count { font-size: var(--fs-caption); color: var(--ink-500); }
.drawer__body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 8px 20px; }

/* ---------- 行项（浮层内用实底，不叠玻璃 —— D.0-2）---------- */
.line-item {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  gap: 12px; align-items: start;
  min-height: 88px;
  padding-block: 16px;
  border-bottom: 1px solid var(--border-subtle);
}
.line-item__thumb {
  width: 64px; height: 64px; border-radius: var(--r-sm);
  background: linear-gradient(160deg, #F8FCFF, #E9F2FA);
  object-fit: cover;
}
.line-item__name {
  font-size: var(--fs-body-sm); font-weight: var(--fw-medium);
  line-height: var(--lh-snug); color: var(--ink-900);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.line-item__variant { margin-top: 4px; font-size: 12px; color: var(--ink-500); }
.line-item__price {
  font-family: var(--font-numeric);
  font-size: var(--fs-body-sm); font-weight: var(--fw-bold);
  font-variant-numeric: tabular-nums; color: var(--ink-900);
  text-align: right; white-space: nowrap;
}
.line-item__remove {
  margin-top: 6px;
  font-size: 12px; color: var(--ink-500);
  background: none; border: 0; padding: 0; cursor: pointer;
  text-decoration: underline; text-underline-offset: 2px;
}
.line-item__remove:hover { color: var(--danger-600); }

/* ---------- 数量步进器（32 视觉 + 44 热区）---------- */
.stepper {
  display: inline-flex; align-items: center;
  height: 32px;
  border: 1px solid var(--border-strong);   /* 3.64:1 ✅ */
  border-radius: var(--r-full);
  background: #fff;
  overflow: visible;                        /* 允许热区溢出 */
}
.stepper__btn {
  position: relative;
  width: 32px; height: 32px; flex: none;
  display: grid; place-items: center;
  border: 0; background: none; padding: 0; cursor: pointer;
  color: var(--ink-800);
}
.stepper__btn::before {                      /* 44×44 热区 */
  content: ""; position: absolute; top: 50%; left: 50%;
  width: 44px; height: 44px; transform: translate(-50%,-50%);
  border-radius: 50%;
}
.stepper__btn:hover { background: rgba(16,42,84,.055); border-radius: 50%; }
.stepper__btn:disabled { color: var(--ink-300); cursor: not-allowed; }
.stepper__value {
  min-width: 32px; text-align: center;
  font-family: var(--font-numeric);
  font-size: var(--fs-body-sm); font-weight: var(--fw-semibold);
  font-variant-numeric: tabular-nums; color: var(--ink-900);
}

/* ---------- 小计区 ---------- */
.drawer__foot {
  flex: none;
  padding: 20px;
  border-top: 1px solid var(--border-subtle);
  background: #fff;                          /* 实底，视线落点 */
  padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
}
.drawer__total {
  display: flex; align-items: baseline; justify-content: space-between;
  margin-bottom: 16px;
}
.drawer__total-label { font-size: var(--fs-body-sm); color: var(--ink-500); }
.drawer__total-value {
  font-family: var(--font-numeric);
  font-size: var(--fs-h4); font-weight: var(--fw-bold);
  font-variant-numeric: tabular-nums; color: var(--ink-900);
}
.drawer__foot .btn-primary { width: 100%; --h: 48px; }   /* md 档 */

/* ============ 移动加购浮条 ============ */
.cart-bar {
  position: fixed; left: 12px; right: 12px; z-index: 900;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
  height: 56px;
  display: flex; align-items: center; gap: 10px;
  padding: 0 10px 0 8px;
  border-radius: var(--r-lg);
  /* L5 厚玻璃（移动端玻璃预算内：导航/胶囊/浮条 共 3 处）*/
  background: rgba(255,255,255,.82);
  -webkit-backdrop-filter: blur(32px) saturate(200%) brightness(1.05);
  backdrop-filter:         blur(32px) saturate(200%) brightness(1.05);
  border: 1px solid rgba(255,255,255,.88);
  box-shadow:
    inset 0 1px 0 #fff,
    0 2px 6px rgba(16,42,84,.06),
    0 18px 40px -18px rgba(16,42,84,.28);
  transform: translateY(calc(100% + 24px));
  transition: transform 320ms var(--ease-spring);
}
.cart-bar[data-open="true"] { transform: translateY(0); }
.cart-bar__thumb { width: 40px; height: 40px; border-radius: 10px; flex: none; object-fit: cover; }
.cart-bar__text { flex: 1; min-width: 0; }
.cart-bar__title { font-size: var(--fs-body-sm); font-weight: var(--fw-semibold); color: var(--ink-900); }
.cart-bar__meta  { font-size: 12px; color: var(--ink-500); }
.cart-bar__cta   { flex: none; --h: 40px; padding-inline: 16px; }
/* ★ 40px 视觉按钮必须补 44×44 热区（§5.5） */
```

**「不要怎么做」**：不要在抽屉内部再给行项套玻璃卡片（抽屉本身已是 L6，再套就是 2–3 层玻璃叠加，文字必然发灰）；抽屉的小计区**必须是实底白**，因为它是视线终点，不能半透。

---

### D.4 快捷加入小按钮（卡片右下浮起那一枚）★ 最高优先

| 属性 | 规范 |
|---|---|
| 视觉尺寸 | **40px 圆形**（按钮阶梯 `sm` 档），图标 18px |
| 热区 | **44×44**，用 `::before` 撑（§5.5） |
| 位置 | 图片区右下：`inset: auto 12px 12px auto`，**必须完全落在图片区内**，不得跨界到信息区 |
| 层级 | 相对卡片 `z-index: 3`，高于图片（图片 `zoom` 时按钮不跟着缩）|
| 底色 | `linear-gradient(180deg, #1470E4, var(--accent-600))` + 内高光 + 彩色影 |
| 桌面默认 | `opacity: 0; transform: translateY(6px)`，卡片 hover 时 `opacity 1 / translateY(0)`，`200ms` |
| 移动 | **常驻显示**（无 hover），不参与 hover 逻辑 |
| 状态 | default / hover(`scale 1.08`) / focus-visible(**强制显示** + 焦点环 + `scale 1.04`) / active(`scale .94`, 80ms) / loading(12px spinner，宽度锁定) / success(✓ 380ms) / sold-out(**换成铃铛图标**，不常驻禁用态) |

```css
.btn-add {
  --size: 40px;
  position: absolute;
  inset: auto 12px 12px auto;
  z-index: 3;
  width: var(--size); height: var(--size);
  display: grid; place-items: center;
  border: 0; border-radius: 50%;
  color: #fff;
  background: linear-gradient(180deg, #1470E4 0%, var(--accent-600) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.32),
    inset 0 -1px 0 rgba(0,0,0,.12),
    0 2px 6px rgba(10,102,214,.30),
    0 10px 20px -8px rgba(10,102,214,.50);
  cursor: pointer;
  transition: opacity 200ms var(--ease-out),
              transform 200ms var(--ease-spring),
              box-shadow 200ms var(--ease-out);
  /* ★ 44×44 热区补偿，不改变视觉尺寸、不产生布局位移 */
}
.btn-add::before {
  content: "";
  position: absolute; top: 50%; left: 50%;
  width: 44px; height: 44px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
}
.btn-add > svg { width: 18px; height: 18px; }

/* 桌面：hover 才出现 —— 但必须保证"隐藏时不可被 Tab 聚焦"的可感知性 */
@media (hover: hover) and (pointer: fine) {
  .btn-add { opacity: 0; transform: translateY(6px); }
  .card:hover .btn-add,
  .card:focus-within .btn-add,
  .btn-add:focus-visible {
    opacity: 1; transform: translateY(0);
  }
}
/* 关键：键盘聚焦时强制可见，否则用户会"聚焦到看不见的按钮" */
.btn-add:focus-visible {
  opacity: 1 !important;
  transform: translateY(0) scale(1.04);
  outline: 2px solid #fff;             /* 按钮自身是深色底，用白环 */
  outline-offset: 2px;
}
.btn-add:hover  { transform: translateY(0) scale(1.08); }
.btn-add:active { transform: translateY(0) scale(.94); transition-duration: 80ms; }

/* loading：宽度锁定，只换内容 */
.btn-add[data-loading="true"] { pointer-events: none; opacity: 1; }
.btn-add[data-loading="true"] .icon-add { display: none; }
.btn-add__spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,.42);
  border-top-color: #fff; border-radius: 50%;
  animation: spin 700ms linear infinite;
}
/* 售罄：换成铃铛（到货提醒），不要常驻灰掉的加购按钮 */
.btn-add[data-state="soldout"] {
  background: rgba(255,255,255,.92);
  color: var(--ink-900);
  box-shadow: inset 0 0 0 1px var(--border-strong), 0 2px 6px rgba(16,42,84,.12);
}
```

**「不要怎么做」**：不要用 `opacity: 0` 隐藏后仍让它可 Tab 聚焦却不显示（用户会"聚焦到空气"）——必须 `:focus-visible` 强制 `opacity: 1`；也不要给这枚按钮加 `hover` 位移超过 6px，那是"抖动"不是"抬起"。

---

### D.5 筛选 chip（带 × 可移除）—— 与分类胶囊的区别必须讲清

| 对比项 | 分类胶囊 `.pill`（§5.4） | 筛选 chip `.chip`（本节） |
|---|---|---|
| 语义 | **导航**：切换内容区块 | **筛选条件**：可叠加、可移除 |
| 选择模式 | 单选（always one active） | 多选（0..n active） |
| 选中视觉 | **实心 `--ink-900` + 白字** | **`--accent-100` 底 + `--accent-700` 文字** |
| 是否可移除 | 否（点另一个即切换） | **是（右侧 ×，点击移除该条件）** |
| 高度 | 36px | **32px** |
| 出现位置 | 首页吸顶 | 仅搜索结果页 |

```css
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  height: 32px; padding: 0 8px 0 12px;
  border-radius: var(--r-full);
  font-size: var(--fs-caption);        /* 13 */
  font-weight: var(--fw-semibold);
  /* 未选中：L1 轻玻璃 */
  background: var(--glass-lite-bg);
  -webkit-backdrop-filter: blur(var(--glass-lite-blur)) saturate(var(--glass-lite-saturate));
  backdrop-filter: blur(var(--glass-lite-blur)) saturate(var(--glass-lite-saturate));
  border: 1px solid var(--glass-lite-border);
  color: var(--ink-700);
  cursor: pointer;
  /* 视觉 32 但热区需 44：靠外层行高留白，chip 本身用 ::before 扩竖向 */
  position: relative;
}
.chip::before {
  content: ""; position: absolute; top: 50%; left: 0; right: 0;
  height: 44px; transform: translateY(-50%);
}
/* 选中态 */
.chip[aria-pressed="true"] {
  background: var(--accent-100);
  border-color: rgba(8,79,168,.18);
  color: var(--accent-700);            /* 对 #D6E9FF 实测 6.29:1 ✅ */
}
.chip:hover { border-color: rgba(16,42,84,.14); color: var(--ink-900); }
.chip[aria-pressed="true"]:hover { color: var(--accent-700); filter: brightness(.98); }

/* × 移除区：视觉 16，热区 32 高 × 24 宽 */
.chip__x {
  position: relative;
  width: 16px; height: 16px; flex: none;
  display: grid; place-items: center;
  border: 0; background: none; padding: 0; cursor: pointer;
  color: currentColor; opacity: .62;
}
.chip__x::before {
  content: ""; position: absolute; top: 50%; left: 50%;
  width: 28px; height: 44px; transform: translate(-50%,-50%);
}
.chip__x:hover { opacity: 1; }

/* chip 行：保证相邻 chip 热区不重叠 */
.chip-row { display: flex; flex-wrap: wrap; gap: 8px; row-gap: 12px; padding-block: 6px; }
```

**「不要怎么做」**：不要把 chip 的选中态做成和胶囊一样的实心深色——用户会分不清"这是导航还是筛选条件"，且深色实心块一多，页面的"1 个强调色块"原则立刻崩。

---

### D.6 骨架屏（含静态版，尺寸与真实卡片 1:1）

| Token | 值 | 说明 |
|---|---|---|
| `--skeleton-base` | `#E7EDF4`（=`--ink-100`）| 1.16:1 on #FFF，装饰性填充，无 3:1 要求 |
| `--skeleton-sheen` | `rgba(255,255,255,.85)` | shimmer 高光 |
| `--skeleton-static` | `#EFF4FA` | **静态版**填充（reduced-motion 用），比 base 略亮，形成极弱层次而无需动画 |
| 角度 | `100deg` | 不是 90°，与 135° 光源呼应但更缓 |
| 速度 | `1.4s linear infinite` | 慢于此会"卡"，快于此会"闪" |
| 出现延迟 | `300ms` | 避免闪一下就消失 |

```css
.skeleton {
  position: relative;
  overflow: hidden;
  background: var(--skeleton-base);
  border-radius: var(--r-md);
}
.skeleton::after {
  content: "";
  position: absolute; inset: 0;
  background: linear-gradient(
    100deg,
    transparent 20%,
    var(--skeleton-sheen) 50%,
    transparent 80%
  );
  transform: translateX(-100%);
  animation: shimmer 1400ms linear infinite;
}
@keyframes shimmer { to { transform: translateX(100%); } }

/* ★ 静态版：reduced-motion 下不 shimmer，改用静态弱渐变 */
@media (prefers-reduced-motion: reduce) {
  .skeleton { background: var(--skeleton-static); }
  .skeleton::after { display: none; }
}

/* ===== 尺寸必须与真实卡片 1:1 对应，杜绝 CLS ===== */
.card-skeleton {
  border-radius: var(--r-card);
  background: #fff;                       /* 与真实卡片同为白色实底 */
  padding: var(--pad-card);
  box-shadow: 0 1px 2px rgba(16,42,84,.04),
              0 10px 24px -12px rgba(16,42,84,.14);
}
.card-skeleton__media {
  aspect-ratio: 1 / 1;                    /* ★ 与 .card__media 完全一致 */
  border-radius: calc(var(--r-card) - 8px);
  background: var(--skeleton-base);
}
.card-skeleton__title { margin-top: var(--sp-5); }   /* 16，与 .card__title 间距一致 */
.card-skeleton__title span {
  display: block; height: 14px; border-radius: 4px;
  background: var(--skeleton-base);
}
.card-skeleton__title span + span { margin-top: 8px; width: 62%; }  /* 第二行更短 */
.card-skeleton__price {
  margin-top: var(--sp-4);                /* 12 */
  height: 20px; width: 44%;
  border-radius: 4px;
  background: var(--skeleton-base);
}
/* 带 shimmer 的元素要注意：base 上再叠 sheen，需单独给 overflow:hidden */
.card-skeleton__media, .card-skeleton__title span, .card-skeleton__price {
  position: relative; overflow: hidden;
}
```

**尺寸对照表（前端逐项核对，错一个就会跳）**

| 真实元素 | 真实值 | 骨架对应值 |
|---|---|---|
| 卡片圆角 | `--r-card` 24 | 24 |
| 图片区 | `aspect-ratio: 1/1` | 同 |
| 图→标题间距 | `--sp-5` 16 | 16 |
| 标题行高 | `1.35 × 15px ≈ 20px` ×2 行 | 2 条 14px 条 + 8px gap ≈ 36px |
| 标题→价格间距 | `--sp-4` 12 | 12 |
| 价格高度 | 19px 行高 ≈ 25px | 20px 条（近似即可，同排等高） |

**「不要怎么做」**：不要让骨架比真实内容"矮一截"再撑开（CLS 立刻爆表）；`prefers-reduced-motion` 下**必须完全静止**，不许"降速 shimmer"。

---

### D.7 空状态（三处复用同一套：搜索无结果 / 购物车空 / 收藏空）

| 元素 | 规范 |
|---|---|
| 容器 | 垂直居中，`padding-block: clamp(48px, 8vw, 96px)`，`text-align: center` |
| 图标容器 | 64×64，`--r-lg` 18px，实底 `--ink-100`（不用玻璃：空态不需要抢注意力）|
| 图标 | 24px，`--ink-400` |
| 图标→标题 | `--sp-6` 20px |
| 标题 | `--fs-h4` 19/600/`--ink-900` |
| 标题→说明 | 8px |
| 说明 | 13/400/`--ink-500`，`max-width: 320px`，居中，`line-height: 1.6` |
| 说明→CTA | `--sp-7` 24px |
| CTA | **只允许 1 个**，`--h: 48px`（`md` 档），宽不超过 240px；空购物车用 `.btn-primary`，其余用 `.btn-glass` |

```css
.empty {
  display: flex; flex-direction: column; align-items: center;
  padding-block: clamp(48px, 8vw, 96px);
  text-align: center;
}
.empty__icon-wrap {
  width: 64px; height: 64px;
  display: grid; place-items: center;
  border-radius: var(--r-lg);
  background: var(--ink-100);          /* 实底，非玻璃 */
  color: var(--ink-400);
}
.empty__icon { width: 24px; height: 24px; }
.empty__title {
  margin-top: var(--sp-6);             /* 20 */
  font-size: var(--fs-h4);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-h4);
  color: var(--ink-900);
}
.empty__desc {
  margin-top: 8px;
  max-width: 320px;
  font-size: var(--fs-caption);
  line-height: 1.6;
  color: var(--ink-500);
}
.empty__cta { margin-top: var(--sp-7); --h: 48px; min-width: 160px; }
/* 搜索无结果额外带 chip 组 */
.empty__chips {
  display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
  margin-top: var(--sp-5);             /* 16 */
}
```

**三处文案 → 见 `02-ux-spec` §4.3（文案以 ux 为准，此处只管视觉）**。

**「不要怎么做」**：不要放 2 个以上按钮（空态本就"无路可走"，给两个选择等于没给）；也不要用大插画撑满屏——空态是"短暂停留"，不是"营销位"。

---

### D.8 补位文字卡 / 促销卡（网格出现非商品卡时）

**场景**：某区块只有 3 件商品，第 4 格用「查看全部耳机 →」补位，不留空洞。

| 属性 | 规范 |
|---|---|
| 尺寸 | **与商品卡完全等高**（同 grid 行高），必须用 `height: 100%` + `display: flex` 撑满 |
| 圆角 | `--r-card` 24px（同商品卡）|
| 边框 | `1.5px dashed var(--border-subtle)`（虚线是"非实体商品"的语义编码）|
| 底色 | `rgba(255,255,255,.44)`（L1 玻璃感，但不加 backdrop-filter，省性能）|
| 内容 | 图标 24 / 标题 15/600/`--ink-900` / 计数 13/`--ink-500` / 箭头 16 |
| 排布 | 垂直居中，图标→标题 12，标题→计数 4，箭头绝对定位右下 16 |
| hover | 虚线变 `--border-strong`（3.64:1），底色升到 `.62`，箭头 `translateX(3px)`，`200ms` |

```css
.card-slot {
  position: relative;
  height: 100%;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 0;
  padding: var(--pad-card);
  border-radius: var(--r-card);
  border: 1.5px dashed var(--border-subtle);
  background: rgba(255,255,255,.44);
  text-decoration: none;
  transition: border-color 200ms var(--ease-out),
              background-color 200ms var(--ease-out);
}
.card-slot:hover { border-color: var(--border-strong); background: rgba(255,255,255,.62); }
.card-slot__icon { width: 24px; height: 24px; color: var(--ink-400); }
.card-slot__title {
  margin-top: var(--sp-4);             /* 12 */
  font-size: var(--fs-body);
  font-weight: var(--fw-semibold);
  color: var(--ink-900);
}
.card-slot__count { margin-top: 4px; font-size: var(--fs-caption); color: var(--ink-500); }
.card-slot__arrow {
  position: absolute; right: 16px; bottom: 16px;
  width: 16px; height: 16px; color: var(--ink-500);
  transition: transform 200ms var(--ease-out);
}
.card-slot:hover .card-slot__arrow { transform: translateX(3px); color: var(--ink-900); }

/* 促销卡：有主题色，但不是商品 */
.card-promo {
  height: 100%;
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: var(--pad-card);
  border-radius: var(--r-card);
  background: linear-gradient(155deg, #EAF3FF 0%, #DCEBFA 100%);
  border: 1px solid rgba(255,255,255,.72);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 10px 24px -14px rgba(16,42,84,.16);
  text-decoration: none;
}
.card-promo__eyebrow {
  font-size: var(--fs-micro); font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-micro); text-transform: uppercase;
  color: var(--accent-700);
}
.card-promo__title {
  margin-top: 8px;
  font-size: var(--fs-h4); font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-h4); color: var(--ink-900);
}
```

**「不要怎么做」**：补位卡**绝不能放商品图**——用户会以为那是一张可买的商品卡，点进去发现是分类页，属于"视觉欺骗"；促销卡也不要放商品图（同理）。

---

### D.9 Quick View —— ❌ **本期不做**（已与 ux-lead / team-lead 一致）

> ### 明确结论：**不实现，不排期。**
> 首页**不提供** Quick View 浮层。首页只保留「快速加入」（§D.4，单 SKU 一步加购）；涉及多规格选择、库存校验、看图与评价的，一律进详情页。
>
> **为什么不做（双方理由一致，已成结论）**
> 1. 它是第三套完整状态面：规格选择 + 库存 + 加购 + 焦点陷阱 + 滚动锁 + 返回位置 + 6 状态，成本约等于一个小详情页。
> 2. 与「快速加入」功能重叠：单 SKU 场景快捷加入已经 1 步完成，多规格本来就该进详情。
> 3. 每多一个模态，就多一份焦点陷阱与滚动锁的互斥风险。
>
> **交付约束**：本节下方的表格**只是备档**，前端**不要实现**。若后续产品方坚持要加，须先回到 team-lead 重新评估，再启用下表。
> **启用时必须遵守 §D.0-4「单模态互斥」**：Quick View / 搜索浮层 / 购物车抽屉 同刻只允许存在 1 个（三者均为 L6，`z-index 1000/1001`），否则焦点陷阱与 `overflow:hidden` 滚动锁会互相解除。

**以下为备档规则（本期不落地）**：

| 属性 | 桌面 | 移动 |
|---|---|---|
| 形态 | 居中 modal，宽 880px，最大高 86svh | 底部 sheet，高 92svh，顶部 24 圆角 |
| 层级 | L6 `blur(40) saturate(210) alpha .88` | 同 |
| 结构 | 左图（`aspect-ratio:4/5`，圆角 20）右信息（55%/45%）| 上图下滑动内容 |
| 图与信息间距 | 32px | 0（图满宽，信息区 padding 20） |
| 关闭 | 右上 44 圆形，`top 12 right 12`，白底 + `--border-strong` 描边（浮在图上也可见）| 顶部拖动把手 + 右上关闭 |
| 内容顺序 | 名称 → 副标 → 价格 → swatch → 数量 → 加购 → 3 条规格摘要 | 同 |
| 入场 | `scale .96→1` + `opacity`，`280ms` | `translateY(100%)→0`，`400ms` |

**「不要怎么做」**：不要用 L2 标准玻璃做 modal（背后是商品大图，L2 会透出图案，标题完全读不清）；modal 关闭按钮不要贴在图片右上角而不加白色底——深色产品图上会完全消失。

---

### D.10 吸顶导航 α 阈值（运行时失效兜底）

> 完整推导见 §5.1 的「导航 α 的运行时失效」表。此处只放**可复制实现 + 验收口径**。

**为什么不能连续插值**：`α = f(scrollY)` 会让 α 在滚动过程中长时间停留在 0.50–0.60 区间，而这正是压过深色商品图时文字失效的区间（实测 0.50 时 `--ink-700` 仅 4.22:1）。只能**二值切换**。

```css
/* 完整可复制版本见 §5.1；此处为最小骨架 */
:root{
  --nav-alpha-top:   0.50;
  --nav-alpha-solid: 0.82;   /* 硬地板 0.72；0.82 为 14px 小字留余量 */
}
.nav__layer--top   { opacity: 1; }
.nav__layer--solid { opacity: 0; }
.nav[data-scrolled="true"] .nav__layer--top,
.nav[data-force-solid="true"] .nav__layer--top   { opacity: 0; }
.nav[data-scrolled="true"] .nav__layer--solid,
.nav[data-force-solid="true"] .nav__layer--solid { opacity: 1; }
```

**三个属性的设置契约（前端必须实现，缺一即断层）**

| 属性 | 何时设为 true | 何时移除 |
|---|---|---|
| `data-scrolled` | 越过 Hero 下沿（`IntersectionObserver` 观察 Hero 底部进入导航高度以下）| 回滚至 Hero 下沿以上 8px（滞回防抖）|
| `data-force-solid` | 购物车抽屉 / 搜索浮层 / 任何模态打开 | 该浮层关闭瞬间 |
| — | 两者任一为 true，导航即为实底态 | — |

**验收口径（3 条，可直接测）**
1. 滚到深色商品图区域截图取色：导航项文字对实际渲染背景 ≥ **4.5:1**。
2. 打开购物车抽屉（`data-force-solid="true"`）：导航**必须**是实底态，与滚动位置无关。
3. 缓慢滚动全程录屏：α 不得出现中间态（截帧里只应有两种导航外观）。

**「不要怎么做」**：不要用 `scrollY > 24` 作阈值（那只能避开 Hero 顶部，避不开 Hero 之后的产品图区）；也不要在导航上叠 `mix-blend-mode: difference` 之类"自动适配明暗"的技巧——在玻璃 + 浅蓝光场下会产生不可控的偏色。

---

### D.11 订阅区邮箱输入框（Newsletter Email Field）

> 位置：**页脚订阅区**，底为页脚渐变 `#F2F6FA → #E7EDF4`。**非玻璃区**，因此全部用实色。
> 六态矩阵与搜索框共用内核（见 §D.1.1），本节给**完整尺寸、取值依据与实算对比度**。
> ux 侧行为已定：首次校验在 blur/submit（不在每次按键）、错误文案在字段下方、`aria-invalid` + `aria-describedby`、提交后焦点落首个错误。本节只管视觉。

#### ① 尺寸与取值

| 属性 | 值 | 依据 |
|---|---|---|
| 高度 | **56px** | 与页脚主 CTA 同行等高（`--h: 56px` = 按钮 `xl` 档），同行不对齐是页脚最常见的廉价感来源 |
| 圆角 | **16px** | 落在 `--r-md 14` 与 `--r-lg 18` 之间；56px 高配 16 圆角 ≈ 0.29 短边比，接近 iOS 输入框观感 |
| 内边距 | `0 16px` | 左右 16 与圆角 16 形成光学平衡 |
| 字号 | **17px** | ≥16px 硬要求（低于则 iOS 聚焦放大整页）；与 Hero 副标同级 |
| 底色 | **`#FFFFFF` 纯白** | 输入框必须"浮出"页脚的灰底，不能用 `--ink-50`（会陷进去） |
| 描边 | **`1px var(--border-stronger)` `#55657D`** | 对 `#E7EDF4` 实测 **5.03:1** ✅ |
| 托起影 | `0 1px 2px rgba(16,42,84,.04)` | 在灰底上补 1px 立体感，代替"加粗描边"这种粗暴手法 |
| 文字 | `--ink-900` | 对白 **18.72:1** ✅ |
| placeholder | `--ink-500` | 对白 **5.93:1** ✅（ux 要求 placeholder ≥4.5:1） |

> ### 为什么**不用** `--border-glass-fallback`
> 需要澄清一个变量误用：`--border-glass-fallback`（`rgba(16,42,84,.10)`）**不是描边色，是"降级时的玻璃填充色"**，它的用途是"关掉 `backdrop-filter` 后给玻璃面板补一个可见边界"。
> 订阅区**本身就是非玻璃区**（页脚没有模糊层），所以不存在"降级"语境；且 `rgba(16,42,84,.10)` 对 `#E7EDF4` 实测仅约 **1.2:1**，远达不到控件边界 3:1。
> **正确选择是实色 `--border-stronger`（5.03:1）**，既满足 3:1，也在页脚这种"信息密度低、眼睛不常停留"的区域保证一眼可见。

#### ② 六态（全部实算，非估算）

| 状态 | 视觉 | 实测对比度 |
|---|---|---|
| **default** | 白底 + `1px --border-stronger` + 1px 托起影 | 边框 **5.03–5.93:1** ✅ |
| **hover** | 边框 → `--ink-900`，**尺寸/内宽不变** | **18.72:1** ✅ |
| **focus（键盘）** | 边框 → `--accent-600` + `outline: 2px`＋`offset: 3px`（见 ③） | 边框 **4.59:1** / outline **4.59–5.41:1** ✅ |
| **focus（鼠标/触摸）** | 边框 → `--accent-600` + `0 0 0 3px rgba(10,102,214,.18)` 光环，**不加 outline** | 同上 ✅ |
| **filled（已填写）** | **无视觉变化**（保持 default 外观）。克制：已填不等于成功，不该提前给正反馈 | — |
| **error** | 边框 **2px `--danger-600`**（同时 `padding-inline` 16→15，防内宽跳 2px）+ `0 0 0 3px rgba(192,52,43,.14)` 光环；左侧 16px 图标 `--danger-600`；下方 8px 处「图标 + 文字」`--danger-600` 13px | 边框 **4.73–5.57:1** ✅ / 文案 **5.57:1**（白底）✅ |
| **success（提交成功）** | `.field--confirmed`：底 → `--success-100`，描边 → `transparent`，文字 → `--success-600`，去影；**同时整块替换输入框为确认条**（不再允许二次输入） | 文字 **4.61:1** ✅ |
| **disabled** | 底 → **`--ink-100` 实色**，描边 → **`transparent`**，文字 → **`--ink-500`**，去影 | 文字 **5.03:1** ✅ |
| **loading（提交中）** | 按钮内 16px 环形指示器 + 按钮**宽度锁定**；输入框保持 default | — |

> ### disabled 为什么不按"常规"给 `--ink-400`
> 实测：`--ink-400 #7A879C` 在 `--ink-100 #E7EDF4` 上只有 **3.09:1**，是"看不清"而非"不可用"。
> 改用 **`--ink-500`（5.03:1）**：仍明显弱于启用态的 18.72:1（弱感靠**平灰底 + 无描边 + 无影**三件事表达，而不是靠把字调到看不清），且满足 ux"disabled 文字仍可读"的要求。
> 同时**严格遵守我自己定的规则**：**禁用态禁止用 `opacity` 降整体**（见 §C.2）——`opacity` 会把描边、托起影一起降掉，元素变"消失"而非"变灰"。
> `--state-disabled-opacity: 0.4` 此处仍可作用于**内部图标**（图形不受文字对比度约束）。

#### ③ focus 双环写法（单行输入框 · 16px 圆角）

team-lead 问"`outline` 跟随圆角是否够用"——**够用，不需要任何半径补偿**。原因：CSS `outline` 原生跟随 `border-radius`，`outline-offset` 是法向等距，在 16px 圆角上 offset 3px 的视觉效果自然（这一点与 §C.3 的结论一致，不需为小圆角单独 +2px）。

唯一要注意的是**区分键盘与鼠标**：文本输入框如果对鼠标点击也画 2px `outline`，会显得笨重（输入框本身宽度大，粗环很明显）。故拆两套：

```css
/* 默认（鼠标 / 触摸聚焦）：只换边框色 + 3px 柔光环 */
.field--on-tint:focus-within {
  border-color: var(--accent-600);
  box-shadow: 0 0 0 3px rgba(10,102,214,.18),
              0 1px 2px rgba(16,42,84,.04);
}
/* 键盘聚焦（:focus-visible）：额外加 2px outline，深环在页脚灰底上 5.03:1 清晰可见 */
.field--on-tint:has(.field__input:focus-visible) {
  outline: 2px solid var(--focus-ring-inner);   /* #0B1220，对 #E7EDF4 15.4:1 ✅ */
  outline-offset: 3px;
  border-color: var(--accent-600);
}
/* 降级：不支持 :has() 的老浏览器，统一用 :focus-within（宁可鼠标也显示环，不可漏掉键盘） */
@supports not selector(:has(*)) {
  .field--on-tint:focus-within {
    outline: 2px solid var(--focus-ring-inner);
    outline-offset: 3px;
  }
}
```

#### ④ 布局与按钮配对

```css
.subscribe {
  display: flex; gap: 8px; align-items: flex-start;
}
.subscribe .field { flex: 1; min-width: 0; }
.subscribe > .btn-primary { --h: 56px; flex: none; padding-inline: 24px; }
@media (max-width: 599px) {
  .subscribe { flex-direction: column; align-items: stretch; }
  .subscribe > .btn-primary { width: 100%; }
}
/* 错误文案占位：出现时不推动按钮行（用 margin，不用 padding 撑高） */
.subscribe__error {
  display: flex; align-items: center; gap: 6px;
  margin-top: 8px;
  font-size: var(--fs-caption);
  color: var(--danger-600);
}
```

**「不要怎么做」**：不要把邮箱框做成"只有一条下划线"（Material 风）——页脚是低对比灰底，下划线在 `#E7EDF4` 上无法达到 3:1，且与本设计的"精密实心块"语言冲突；也不要给邮箱框加玻璃或渐变底，输入框必须是"平的、实的、可预期的面"。

---

### D.12 前端替换清单（极简版，team-lead 可直接转发）

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LUMEN 视觉规范 v1.3 · 前端需替换项（共 19 条）
文件：design/01-visual-spec.md  附录 A + 附录 C + 附录 D
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【A. 新增变量 → 加进 :root】
  --border-card: #7A879C;                  /* = --ink-400，3.57:1 */
  --hit-min: 44px;
  --border-glass-fallback: rgba(16,42,84,.10);
  --text-on-glass: #0B1220;
  --text-secondary-on-glass: #3A4A60;
  --text-muted-on-glass: #55657D;
  --skeleton-base: #E7EDF4;
  --skeleton-sheen: rgba(255,255,255,.85);
  --skeleton-static: #EFF4FA;
  --nav-alpha-top: 0.50;
  --nav-alpha-solid: 0.82;
  --nav-blur-top: 24px;
  --nav-blur-solid: 32px;
  --field-h: 56px;                       /* 订阅邮箱框高度，与按钮 xl 档同行等高 */
  --field-radius: 16px;
  --field-border: var(--border-stronger); /* 文本输入框边框（5.03–5.93:1）*/

【B. 旧值 → 新值（覆盖）】
  --container-max      1280px   （锁定，勿改）
  --content-max        1180 → 1200px  （锁定，勿改）
  --pad-page           clamp(20px,4vw,48px) → 断点覆盖 20 / 32 / 48 / 64
  --measure            68ch → 640px（中文）；英文用 --measure-latin: 68ch
  --gap-section        clamp(64px,7vw,120px) → clamp(56px,7vw,112px)
  --gap-subsection     clamp(32px,3.4vw,56px) → clamp(24px,3vw,32px)
  --dur-slow           320ms → 400ms；另加 4 档 alias：
                       --duration-fast/base/slow/emphasized = 120/240/400/700ms

【C. 删除】
  卡片 `1px solid var(--ink-100)` 描边 → 删。改为「白色实底 + 三层阴影」识别边界；
                                        仅审计强制时才用 --border-card

【D. 结构变更（必改，否则导航失效）】
  .nav__glass  →  拆成 .nav__layer--top + .nav__layer--solid 两层
  切换方式     →  用 data-scrolled / data-force-solid 两个属性做 opacity 交叉
  触发阈值     →  越过 Hero 下沿，不是 scrollY > 24
  新增契约     →  抽屉/搜索浮层展开时必须置 data-force-solid="true"

【E. 用法收窄（值不变，用途变）】
  --ink-100  #E7EDF4  →  只做 骨架底 / 装饰带 / 非交互填充
                         不再做任何控件边界（对卡片底仅 1.16:1）

【E2. 新增组件规范（附录 D 内，需落地）】
  订阅邮箱框  →  见 §D.11。若尚未实现，按此补：
                 高 56 / 圆角 16 / 内距 0 16 / 字号 17 / 底 #FFF
                 描边 1px var(--border-stronger)（5.03:1，勿用 --ink-100 或 --border-glass-fallback）
                 托起影 0 1px 2px rgba(16,42,84,.04)
                 disabled = 底 --ink-100 + 字 --ink-500（5.03:1）+ 无描边，禁用 opacity 降整体
                 error    = 2px --danger-600 + padding-inline 减到 15（防内宽跳）
                 键盘焦点 = outline 2px + offset 3px；鼠标焦点只换边框色 + 3px 光环

【F. 无需改动，只需照抄的降级代码】
  @supports not (backdrop-filter) / prefers-reduced-transparency / .no-blur
  → 三处已内置 --glass-*-border 深色替换值，直接复制即可
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**交叉数值对账（供 team-lead 收尾抽查用，两份文档应完全一致）**

| 项 | 最终值 | 视觉文档 | UX 文档 |
|---|---|---|---|
| 容器 / 内容宽 | 1280 / 1200 | ✅ 附录 A | ✅ §3.3 |
| 宽屏容器 | 1440（内容仍 1200）| ✅ §4.2 | ✅ §3.3 |
| 断点 | **320 / 375 / 768 / 1024 / 1440**（与 ux §3.1 一致）| ✅ §4.2 | ✅ §3.1 |
| 栅格 | 4 / 8 / 12 列 | ✅ §4.2 | ✅ §3.1 |
| 卡片 gap | 16 / 20 / 24 | ✅ `--gap-grid` | ✅ §3.3 |
| 页面 padding | 20 / 32 / 48 / 64 | ✅ 断点覆盖 | ✅ §3.3 |
| 模块间距 | clamp(56,7vw,112) | ✅ `--gap-section` | ✅ 56/72/96/120 区间 |
| 中文行长 | 640px | ✅ `--measure` | ✅ §3.3 |
| 圆角 | 6/10/14/18/24/32/40/999 | ✅ §4.3 | ✅ 引用视觉 |
| 按钮高度 | 40/48/52/56 | ✅ §5.5 | ✅ §4.1 |
| 触控热区 | 44×44 | ✅ `--hit-min` | ✅ §3.2 |
| 动效时长 | 120/240/400/700 | ✅ 4 档 alias | ✅ §4.2 时间轴 |
| 输入框高度 | 56px | ✅ `--field-h` | ✅ §4.1-C |
| 输入框边框 | `--border-stronger`（5.03–5.93:1）| ✅ §D.11 | ✅ §5.1 控件边界 |
| 玻璃预算 | 移动 ≤4 / 桌面 ≤6 | ✅ §7.4 | ✅ A.11 |
| 正文对比度 | ≥4.5:1（玻璃上 `--ink-500` = 5.39:1）| ✅ 实测 | ✅ §5.1 |
| 非文本对比度 | ≥3:1（控件边界用 `--border-strong` 3.64:1）| ✅ 实测 | ✅ §5.1 |
| 玻璃上最小字号 | **13px（硬下限）** | ✅ §2.2-⑤ + C.6 | ✅ 待同步 |

---

*文档结束。所有色值对比度为实测值（Python 按 WCAG 2.1 相对亮度公式计算，非估算），所有 CSS 片段可直接粘贴使用。*
*与 `02-ux-spec` 的关系：**色彩/字号/间距/圆角/动效数值、组件视觉以本文档为准；布局结构、信息层级、交互状态、文案、无障碍硬约束以 `02-ux-spec` 为准**。冲突已在附录 C.0 / D.0 / D.10 / D.11 逐条裁定。*
