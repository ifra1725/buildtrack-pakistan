const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { isValidPhone, isValidEmail, isValidNtn } = require('../dist/utils/validation');

describe('BuildTrack Validation Utils', () => {
  it('accepts valid Pakistani mobile and landline phone numbers', () => {
    assert.equal(isValidPhone('+92-300-1234567'), true);
    assert.equal(isValidPhone('+923458798098'), true);
    assert.equal(isValidPhone('03001234567'), true);
    assert.equal(isValidPhone('0300-1234567'), true);
    assert.equal(isValidPhone('+92-42-35761200'), true);
    assert.equal(isValidPhone('051-2845380'), true);
  });

  it('rejects empty, letters, non-Pakistani, or wrong-length phone numbers', () => {
    assert.equal(isValidPhone(''), false);
    assert.equal(isValidPhone('sdffdsfds'), false);
    assert.equal(isValidPhone('+92-300-abc1234'), false);
    assert.equal(isValidPhone('+92-300-'), false);
    assert.equal(isValidPhone('+92-345-98764352'), false); // 13 digits — too long for PK mobile
    assert.equal(isValidPhone('+92-300-123456'), false);   // 11 digits — too short for +923
    assert.equal(isValidPhone('0300123456'), false);       // 10 digits — too short for 03
    assert.equal(isValidPhone('030012345678'), false);     // 12 digits — too long for 03
    assert.equal(isValidPhone('+1 415 555 2671'), false);  // Non-Pakistani
  });

  it('validates emails correctly', () => {
    assert.equal(isValidEmail('admin@buildtrack.pk'), true);
    assert.equal(isValidEmail('bad-email'), false);
    assert.equal(isValidEmail('test@domain'), false);
  });

  it('validates FBR NTN numbers without letters', () => {
    assert.equal(isValidNtn('2847102-9'), true);
    assert.equal(isValidNtn('1984321-5'), true);
    assert.equal(isValidNtn('ABC-NTN'), false);
    assert.equal(isValidNtn('12345'), false);
  });
});
