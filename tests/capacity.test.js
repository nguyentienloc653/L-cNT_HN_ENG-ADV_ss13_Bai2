import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {parseMinCapacity} from '../src/capacity.js';

describe('parseMinCapacity helper', () => {
  it('treats empty or whitespace-only input as no filter', () => {
    assert.deepEqual(parseMinCapacity(''), {value: null, error: ''});
    assert.deepEqual(parseMinCapacity('   '), {value: null, error: ''});
  });

  it('parses valid non-negative safe integers', () => {
    assert.deepEqual(parseMinCapacity('0'), {value: 0, error: ''});
    assert.deepEqual(parseMinCapacity('8'), {value: 8, error: ''});
    assert.deepEqual(parseMinCapacity(' 20 '), {value: 20, error: ''});
    assert.deepEqual(parseMinCapacity('08'), {value: 8, error: ''});
    assert.deepEqual(parseMinCapacity('9007199254740991'), {value: 9007199254740991, error: ''});
  });

  it('returns Vietnamese error for negative, text, decimal, or mixed inputs', () => {
    for (const raw of ['-1', '-0', 'abc', '8.5', '8abc', '+8', '1e2', 'NaN', 'Infinity', '８']) {
      const result = parseMinCapacity(raw);
      assert.equal(result.value, null);
      assert.equal(result.error, 'Số người dự họp phải là số nguyên không âm (ví dụ: 8).');
    }
  });

  it('returns a specific Vietnamese error for integers above MAX_SAFE_INTEGER', () => {
    const result = parseMinCapacity('9007199254740992');
    assert.equal(result.value, null);
    assert.equal(result.error, 'Số người dự họp quá lớn.');
  });
});
