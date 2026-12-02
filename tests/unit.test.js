'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const { sign, verify, rsa2Sign, rsa2Verify } = require('../src/lib/sign');
const { hashPassword, verifyPassword, signJwt, verifyJwt } = require('../src/lib/auth');
const { money, cartItems, email, password } = require('../src/lib/validate');
const { orderNo, intentNo, trackingNo } = require('../src/lib/ids');

test('HMAC 回调签名：正确 / 篡改 / 过期', () => {
  const secret = 's3cr3t';
  const body = JSON.stringify({ hello: 'lumen' });
  const header = sign(secret, body);
  assert.equal(verify(secret, body, header).ok, true);
  assert.equal(verify(secret, body + 'x', header).ok, false);
  assert.equal(verify('other', body, header).ok, false);
  assert.equal(verify(secret, body, 'garbage').ok, false);

  const old = sign(secret, body, Math.floor(Date.now() / 1000) - 3600);
  const res = verify(secret, body, old);
  assert.equal(res.ok, false);
  assert.match(res.reason, /过期/);
});

test('支付宝 RSA2 签名与验签（2048 位密钥）', () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const content = 'app_id=2021000000&biz_content=%7B%22a%22%3A1%7D&charset=utf-8';
  const signature = rsa2Sign(content, privateKey);
  assert.equal(rsa2Verify(content, signature, publicKey), true);
  assert.equal(rsa2Verify(content + 'x', signature, publicKey), false);
});

test('密码哈希：scrypt 加盐且可校验', () => {
  const hash = hashPassword('lumen1234');
  assert.match(hash, /^scrypt\$\d+\$/);
  assert.equal(verifyPassword('lumen1234', hash), true);
  assert.equal(verifyPassword('lumen12345', hash), false);
  assert.notEqual(hash, hashPassword('lumen1234'), '相同密码应产生不同盐');
  assert.equal(verifyPassword('x', 'broken'), false);
});

test('JWT：签发 / 校验 / 篡改 / 过期', () => {
  const token = signJwt({ sub: 'user-1' }, 60);
  assert.equal(verifyJwt(token).sub, 'user-1');

  const [h, p, s] = token.split('.');
  const forged = `${h}.${Buffer.from(JSON.stringify({ sub: 'admin', exp: 9999999999 })).toString('base64url')}.${s}`;
  assert.throws(() => verifyJwt(forged), /登录凭证无效/);

  const expired = signJwt({ sub: 'user-2' }, -10);
  assert.throws(() => verifyJwt(expired), /登录已过期/);
});

test('金额格式化（分 → 元）', () => {
  assert.equal(money(129900), '¥1299');
  assert.equal(money(1200), '¥12');
  assert.equal(money(184750), '¥1847.50');
  assert.equal(money(0), '¥0');
});

test('购物车入参校验：重复商品 / 非法数量 / 空车', () => {
  assert.deepEqual(cartItems([{ skuId: 'p1', qty: 2 }]), [{ skuId: 'p1', qty: 2 }]);
  assert.throws(() => cartItems([{ skuId: 'p1', qty: 1 }, { skuId: 'p1', qty: 2 }]), /重复商品/);
  assert.throws(() => cartItems([]), /购物车为空/);
  assert.throws(() => cartItems([{ skuId: 'p1', qty: 0 }]), /购买数量/);
  assert.throws(() => cartItems([{ skuId: 'p1', qty: 1.5 }]), /整数/);
});

test('邮箱与密码强度校验', () => {
  assert.equal(email(' A@B.CO '), 'a@b.co');
  assert.throws(() => email('not-an-email'), /邮箱格式/);
  assert.equal(password('lumen1234'), 'lumen1234');
  assert.throws(() => password('short1'), /8–72/);
  assert.throws(() => password('onlyletters'), /字母和数字/);
});

test('单号生成规则', () => {
  assert.match(orderNo(new Date('2026-12-02T10:00:00Z')), /^LM20261202[0-9A-Z]{6}$/);
  assert.match(intentNo(), /^PI\d{8}[0-9A-Z]{8}$/);
  assert.match(trackingNo('SF'), /^SF\d{9}[0-9A-Z]{3}$/);
  assert.notEqual(orderNo(), orderNo());
});
