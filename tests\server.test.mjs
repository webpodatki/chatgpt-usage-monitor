import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

async function request(server, id, method, params = {}) {
  const response = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 3000);
    const onData = (chunk) => {
      for (const line of chunk.toString().split('\n').filter(Boolean)) {
        const message = JSON.parse(line);
        if (message.id === id) { clearTimeout(timer); server.stdout.off('data', onData); resolve(message); }
      }
    };
    server.stdout.on('data', onData);
  });
  server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  return response;
}

test('MCP returns a thread panel and marks unsupported usage data unavailable', async (t) => {
  const server = spawn(process.execPath, ['server.mjs'], { stdio: ['pipe', 'pipe', 'pipe'] });
  t.after(() => server.kill());
  await request(server, 1, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  const listed = await request(server, 2, 'tools/list');
  const open = listed.result.tools.find((tool) => tool.name === 'open_usage_monitor');
  assert.equal(open._meta['openai/ui'].entrypoints[0].type, 'thread');
  assert.equal(open._meta.ui.resourceUri, 'ui://chatgpt-usage-monitor/panel');
  const called = await request(server, 3, 'tools/call', { name: 'get_usage_data_status', arguments: {} });
  const data = called.result.structuredContent;
  assert.match(data.checkedAt, /^\d{4}-\d\d-\d\dT/);
  for (const field of Object.values(data.fields)) {
    assert.equal(field.status, 'unavailable');
    assert.equal(field.value, null);
    assert.ok(field.reason.length > 10);
  }
  const resource = await request(server, 4, 'resources/read', { uri: open._meta.ui.resourceUri });
  assert.match(resource.result.contents[0].text, /Monitor użycia ChatGPT/);
  await delay(10);
});
