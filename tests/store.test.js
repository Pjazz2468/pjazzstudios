import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentPrice, chargeCoversBundle, findBundle, saleIsLive, isEmail } from '../lib/store.js';

const premium = findBundle('premium');
const standard = findBundle('standard');

test('sale price applies while the sale is live', () => {
  assert.equal(saleIsLive(), true);
  assert.equal(currentPrice(premium), 5000);
  assert.equal(currentPrice(standard), 2000);
});

test('sale ends at endsAt', () => {
  const sale = { active: true, endsAt: '2026-12-31T23:00:00Z' };
  assert.equal(saleIsLive(new Date('2027-01-02'), sale), false);
  assert.equal(saleIsLive(new Date('2026-12-20'), sale), true);
});

test('charges are checked against the price table', () => {
  assert.equal(chargeCoversBundle({ amountKobo: 500000, currency: 'NGN' }, premium), true);
  assert.equal(chargeCoversBundle({ amountKobo: 200000, currency: 'NGN' }, premium), false);
  assert.equal(chargeCoversBundle({ amountKobo: 4000000, currency: 'NGN' }, premium), true);
  assert.equal(chargeCoversBundle({ amountKobo: 500000, currency: 'USD' }, premium), false);
});

test('email check', () => {
  assert.equal(isEmail('a@b.co'), true);
  assert.equal(isEmail('nope'), false);
});
