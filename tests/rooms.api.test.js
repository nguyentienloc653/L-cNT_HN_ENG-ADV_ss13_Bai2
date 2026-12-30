import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('Rooms API capacity filtering', () => {
  let server;
  before(async () => {
    server = await startServer();
  });
  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted or blank', async () => {
    for (const path of ['/api/rooms', '/api/rooms?minCapacity=', '/api/rooms?minCapacity=%20%20']) {
      const res = await server.api(path);
      assert.equal(res.status, 200);
      assert.deepEqual(
        res.body.map((room) => room.name),
        ['Phòng Sen', 'Phòng Trúc', 'Phòng Mai'],
      );
    }
  });

  it('filters rooms by minimum capacity and combines with date bookedSlots', async () => {
    const res8 = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(res8.status, 200);
    assert.deepEqual(
      res8.body.map((room) => ({name: room.name, capacity: room.capacity})),
      [
        {name: 'Phòng Trúc', capacity: 10},
        {name: 'Phòng Mai', capacity: 20},
      ],
    );
    assert.deepEqual(res8.body[0].bookedSlots, [{startTime: '13:30', endTime: '14:30'}]);
    assert.deepEqual(res8.body[1].bookedSlots, []);

    const resExact = await server.api('/api/rooms?minCapacity=20');
    assert.equal(resExact.status, 200);
    assert.deepEqual(
      resExact.body.map((room) => room.name),
      ['Phòng Mai'],
    );

    const resZero = await server.api('/api/rooms?minCapacity=0');
    assert.equal(resZero.status, 200);
    assert.equal(resZero.body.length, 3);

    const resTooLarge = await server.api('/api/rooms?minCapacity=50');
    assert.equal(resTooLarge.status, 200);
    assert.deepEqual(resTooLarge.body, []);

    const resBoundary6 = await server.api('/api/rooms?minCapacity=6');
    assert.equal(resBoundary6.status, 200);
    assert.equal(resBoundary6.body.length, 3);

    const resBoundary7 = await server.api('/api/rooms?minCapacity=7');
    assert.equal(resBoundary7.status, 200);
    assert.deepEqual(
      resBoundary7.body.map((room) => room.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );
  });

  it('rejects negative numbers, text, decimals, unsafe integers, and duplicate params with 400 and Vietnamese error', async () => {
    const invalidValues = ['-1', '-0', '-8', 'abc', 'tam', '8.5', '8abc', '+8', '1e2', 'NaN', 'Infinity', '8 OR 1=1', '８'];
    for (const value of invalidValues) {
      const res = await server.api(`/api/rooms?minCapacity=${encodeURIComponent(value)}`);
      assert.equal(res.status, 400, `expected 400 for minCapacity=${value}`);
      assert.equal(typeof res.body.error, 'string');
      assert.match(
        res.body.error,
        /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i,
      );
    }

    const overflow = await server.api('/api/rooms?minCapacity=9007199254740992');
    assert.equal(overflow.status, 400);
    assert.equal(overflow.body.error, 'Số người dự họp quá lớn.');

    const duplicate = await server.api('/api/rooms?minCapacity=8&minCapacity=abc');
    assert.equal(duplicate.status, 400);
    assert.match(duplicate.body.error, /Chỉ được truyền một tham số/);

    const padded = await server.api('/api/rooms?minCapacity=%208%20');
    assert.equal(padded.status, 200);
    assert.deepEqual(
      padded.body.map((room) => room.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );
  });
});
