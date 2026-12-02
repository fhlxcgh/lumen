/* 首页 ↔ 后端 桥接层：数据水合、售罄态、结算跳转、账户入口
   不修改设计稿的视觉与交互，只把「本地静态数据」换成「服务端数据」。 */
(function () {
  'use strict';
  var L = window.Lumen;
  if (!L) return;

  var productMap = {};

  function hydrate(products) {
    products.forEach(function (p) {
      productMap[p.id] = p;
      var card = document.getElementById(p.id);
      if (!card) return;

      card.dataset.name = p.name;
      card.dataset.price = String(Math.round(p.priceCents / 100));
      card.dataset.color = p.color;

      var nameEl = card.querySelector('.card__name');
      if (nameEl) nameEl.textContent = p.name;
      var subEl = card.querySelector('.card__sub');
      if (subEl) subEl.textContent = p.subtitle;

      var priceEl = card.querySelector('.price');
      if (priceEl) {
        priceEl.innerHTML =
          '<span class="price__now"><span class="price__currency">¥</span>' +
          Math.round(p.priceCents / 100).toLocaleString('zh-CN') + '</span>' +
          (p.compareAtCents
            ? '<del class="price__was"><span class="sr-only">原价</span>¥' + Math.round(p.compareAtCents / 100).toLocaleString('zh-CN') + '</del>' +
              '<span class="price__off">-' + Math.round((1 - p.priceCents / p.compareAtCents) * 100) + '%</span>'
            : '');
      }

      var rating = card.querySelector('.rating');
      if (rating) {
        rating.setAttribute('aria-label', '评分 ' + p.rating + ' 分，共 ' + p.ratingCount.toLocaleString('zh-CN') + ' 条评价');
        var score = rating.querySelector('.rating__score');
        var count = rating.querySelector('.rating__count');
        if (score) score.textContent = p.rating.toFixed(1);
        if (count) count.textContent = p.ratingCount.toLocaleString('zh-CN');
      }

      if (!p.inStock) {
        var add = card.querySelector('.card__add');
        if (add) {
          add.disabled = true;
          add.setAttribute('aria-disabled', 'true');
          add.setAttribute('aria-label', p.name + ' 已售罄');
          add.style.opacity = '.45';
          add.style.cursor = 'not-allowed';
        }
        var media = card.querySelector('.card__media');
        if (media && !media.querySelector('[data-soldout]')) {
          var tag = document.createElement('span');
          tag.className = 'badge';
          tag.setAttribute('data-soldout', 'true');
          tag.textContent = '已售罄';
          tag.style.background = 'rgba(11,18,32,.82)';
          tag.style.color = '#fff';
          tag.style.position = 'absolute';
          tag.style.insetInlineStart = '16px';
          tag.style.bottom = '16px';
          media.appendChild(tag);
        }
      } else if (p.stock <= 10) {
        var media2 = card.querySelector('.card__media');
        if (media2 && !media2.querySelector('[data-lowstock]')) {
          var low = document.createElement('span');
          low.className = 'badge';
          low.setAttribute('data-lowstock', 'true');
          low.textContent = '仅剩 ' + p.stock + ' 件';
          low.style.cssText = 'position:absolute;inset-inline-start:16px;bottom:16px;background:rgba(255,255,255,.92);color:#B4600A;box-shadow:0 1px 2px rgba(16,42,84,.08)';
          media2.appendChild(low);
        }
      }
    });

    // 同步本地购物车里的价格/名称，避免历史数据过期
    var cart = L.cart.get();
    if (cart.length) {
      var changed = false;
      cart.forEach(function (it) {
        var p = productMap[it.id];
        if (!p) return;
        var yuan = Math.round(p.priceCents / 100);
        if (it.price !== yuan || it.name !== p.name) { it.price = yuan; it.name = p.name; changed = true; }
      });
      if (changed) L.cart.set(cart);
    }
  }

  function installCheckout() {
    var old = document.getElementById('checkoutBtn');
    if (!old) return;
    var btn = old.cloneNode(true);
    old.parentNode.replaceChild(btn, old);
    btn.addEventListener('click', function () {
      if (!L.cart.count()) { L.toast('购物车还是空的', 'error'); return; }
      location.href = '/checkout.html';
    });
  }

  function installAccountEntry() {
    var tools = document.querySelector('.nav__tools');
    if (!tools || document.getElementById('accountEntry')) return;
    var a = document.createElement('a');
    a.id = 'accountEntry';
    a.className = 'btn-icon nav__tool--fav';
    a.href = '/account.html';
    a.setAttribute('aria-label', '我的订单');
    a.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-box"></use></svg>';
    tools.insertBefore(a, tools.firstChild);
  }

  installCheckout();
  installAccountEntry();

  L.api('/api/products').then(function (data) {
    hydrate(data.items);
  }).catch(function (err) {
    console.warn('[lumen] 商品数据加载失败，沿用静态内容：', err.message);
  });
}());
