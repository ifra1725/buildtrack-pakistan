const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { isValidPhone, isValidEmail, isValidNtn } = require('../dist/utils/validation');

describe('BuildTrack Validation Utils', () => {
  it('accepts valid Pakistani and international phone numbers', () => {
    assert.equal(isValidPhone('+92-300-1234567'), true);
    assert.equal(isValidPhone('03001234567'), true);
    assert.equal(isValidPhone('+92-51-111284538'), true);
    assert.equal(isValidPhone('+1 415 555 2671'), true);
  });

  it('rejects phone numbers containing letters or invalid lengths', () => {
    assert.equal(isValidPhone('abcdefg123'), false);
    assert.equal(isValidPhone('+92-300-abc1234'), false);
    assert.equal(isValidPhone('+92-300-'), false);
    assert.equal(isValidPhone('12345'), false);
    assert.equal(isValidPhone('030012345678901234'), false);
    assert.equal(isValidPhone(''), false);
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
