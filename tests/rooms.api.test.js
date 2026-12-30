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
  });

  it('rejects negative numbers, text, decimals, and mixed values with 400 and Vietnamese error', async () => {
    const invalidValues = ['-1', '-8', 'abc', 'tam', '8.5', '8abc', '+8', '1e2'];
    for (const value of invalidValues) {
      const res = await server.api(`/api/rooms?minCapacity=${encodeURIComponent(value)}`);
      assert.equal(res.status, 400, `expected 400 for minCapacity=${value}`);
      assert.equal(typeof res.body.error, 'string');
      assert.match(
        res.body.error,
        /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i,
      );
    }
  });
});
