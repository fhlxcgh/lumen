/* LUMEN Shop · 前端共享客户端（无依赖） */
(function () {
  'use strict';

  var TOKEN_KEY = 'lumen:token';
  var USER_KEY = 'lumen:user';
  var CART_KEY = 'lumen:cart';       // 与首页保持一致：[{id,name,price,qty,color}]
  var FREE_SHIP_CENTS = 39900;

  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setSession(token, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user)); else localStorage.removeItem(USER_KEY);
    } catch (e) { /* 隐私模式忽略 */ }
  }
  function getUser() { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; } }
  function clearSession() { setSession('', null); }

  function api(path, opts) {
    var options = opts || {};
    var headers = Object.assign({ accept: 'application/json' }, options.headers || {});
    var token = options.token === undefined ? getToken() : options.token;
    if (token) headers.authorization = 'Bearer ' + token;
    if (options.body !== undefined) headers['content-type'] = 'application/json';

    return fetch(path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: { code: 'BAD_RESPONSE', message: '服务返回格式异常' } }; })
        .then(function (payload) {
          if (!res.ok || payload.ok === false) {
            var err = new Error((payload.error && payload.error.message) || ('请求失败（' + res.status + '）'));
            err.code = payload.error && payload.error.code;
            err.status = res.status;
            err.details = payload.error && payload.error.details;
            throw err;
          }
          return payload.data;
        });
    });
  }

  function money(cents) {
    var n = Number(cents) || 0;
    var yuan = n / 100;
    var fixed = Math.abs(yuan % 1) < 0.005 ? String(Math.round(yuan)) : yuan.toFixed(2);
    return '¥' + Number(fixed).toLocaleString('zh-CN', { minimumFractionDigits: fixed.indexOf('.') >= 0 ? 2 : 0 });
  }

  function dateTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    var p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var cart = {
    get: function () {
      try {
        var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        return Array.isArray(raw) ? raw.filter(function (i) { return i && i.id && i.qty > 0; }) : [];
      } catch (e) { return []; }
    },
    set: function (items) { try { localStorage.setItem(CART_KEY, JSON.stringify(items || [])); } catch (e) { /* noop */ } },
    clear: function () { this.set([]); },
    count: function () { return this.get().reduce(function (n, i) { return n + Number(i.qty || 0); }, 0); },
    subtotalCents: function () { return this.get().reduce(function (n, i) { return n + Math.round(Number(i.price || 0) * 100) * Number(i.qty || 0); }, 0); },
    toApiItems: function (list) {
      return (list || this.get()).map(function (i) { return { skuId: i.id, qty: Number(i.qty) }; });
    },
  };

  var toastEl = null;
  var toastTimer = null;
  function toast(message, tone) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.setAttribute('data-tone', tone || 'default');
    toastEl.setAttribute('data-open', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.removeAttribute('data-open'); }, 2600);
  }

  function artMarkup(art, cls) {
    var id = String(art || '#art-halo').replace(/^#/, '');
    return '<svg class="' + (cls || '') + '" viewBox="0 0 400 400" aria-hidden="true" focusable="false"><use href="/assets/art.svg#' + id + '"></use></svg>';
  }

  function qs(name) {
    return new URLSearchParams(location.search).get(name) || '';
  }

  function requireLogin(nextUrl) {
    if (getToken()) return true;
    var next = nextUrl || (location.pathname + location.search);
    location.href = '/account.html?next=' + encodeURIComponent(next);
    return false;
  }

  function statusLabel(status) {
    return {
      pending_payment: '待支付', paid: '已支付', shipped: '已发货', delivered: '已签收',
      refunding: '退款中', refunded: '已退款', cancelled: '已取消',
      created: '待揽收', picked_up: '已揽收', in_transit: '运输中',
      out_for_delivery: '派送中', exception: '物流异常',
    }[status] || status;
  }

  window.Lumen = {
    api: api, money: money, dateTime: dateTime, esc: esc, cart: cart, toast: toast,
    getToken: getToken, setSession: setSession, getUser: getUser, clearSession: clearSession,
    artMarkup: artMarkup, qs: qs, requireLogin: requireLogin, statusLabel: statusLabel,
    FREE_SHIP_CENTS: FREE_SHIP_CENTS,
  };
}());
