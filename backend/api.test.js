const assert = require('assert');

const BASE_URL = process.env.LIVE_APP_URL || 'http://localhost:3000';

async function run() {
  const resGet = await fetch(`${BASE_URL}/api/players`);
  assert.strictEqual(resGet.status, 200);
  const list = await resGet.json();
  assert.ok(Array.isArray(list) && list.length >= 2);
  console.log('PASS GET /api/players -> 200 OK (count:', list.length + ')');

  const resPost = await fetch(`${BASE_URL}/api/players`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Zawodnik', position: 'Obrońca' })
  });
  assert.strictEqual(resPost.status, 201);
  const created = await resPost.json();
  assert.strictEqual(created.name, 'Test Zawodnik');
  console.log('PASS POST /api/players -> 201 Created (id:', created.id + ')');
}

run().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
