import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saleIsLive, bundlePrice, isEmail, BUNDLE_TIERS } from '../lib/store.js';

const premium = { id: 'premium', price: 40000, sale_price: 5000 };
const standard = { id: 'standard', price: 15000, sale_price: 2000 };

test('sale price applies while the sale is live', () => {
  const s = { sale_active: true, sale_ends_at: null };
  assert.equal(saleIsLive(s), true);
  assert.equal(bundlePrice(premium, s), 5000);
  assert.equal(bundlePrice(standard, s), 2000);
});

test('regular price when the sale is off or over', () => {
  assert.equal(bundlePrice(premium, { sale_active: false }), 40000);
  const ended = { sale_active: true, sale_ends_at: '2026-12-31T23:00:00Z' };
  assert.equal(saleIsLive(ended, new Date('2027-01-02')), false);
  assert.equal(bundlePrice(premium, ended, new Date('2027-01-02')), 40000);
  assert.equal(bundlePrice(premium, ended, new Date('2026-12-20')), 5000);
});

test('a bundle without a sale price keeps its price', () => {
  assert.equal(bundlePrice({ price: 9000, sale_price: null }, { sale_active: true }), 9000);
});

test('premium carries every bundle tier, standard does not carry premium', () => {
  assert.deepEqual(BUNDLE_TIERS.premium, ['free', 'standard', 'premium']);
  assert.equal(BUNDLE_TIERS.standard.includes('premium'), false);
  assert.equal(BUNDLE_TIERS.standard.includes('custom'), false);
});

test('email check', () => {
  assert.equal(isEmail('a@b.co'), true);
  assert.equal(isEmail('nope'), false);
});

import { songAlonePrice } from '../lib/store.js';
test('single-song price: own price wins, bundle songs fall back to the default, arena-only needs its own', () => {
  const st = { default_song_price: 1500 };
  assert.equal(songAlonePrice({ tier: 'standard', price: 2500 }, st), 2500);
  assert.equal(songAlonePrice({ tier: 'premium', price: null }, st), 1500);
  assert.equal(songAlonePrice({ tier: 'custom', price: null }, st), null);
  assert.equal(songAlonePrice({ tier: 'custom', price: 3000 }, st), 3000);
  assert.equal(songAlonePrice({ tier: 'standard', price: null }, { default_song_price: null }), null);
});
