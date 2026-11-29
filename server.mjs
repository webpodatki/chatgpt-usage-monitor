import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const html = await readFile(path.join(root, 'ui.html'), 'utf8');
const resourceUri = 'ui://chatgpt-usage-monitor/panel';
let input = '';

const unavailable = (reason) => ({ status: 'unavailable', value: null, reason });
function snapshot() {
  return {
    checkedAt: new Date().toISOString(),
    source: 'Brak oficjalnego interfejsu ChatGPT udostępniającego wtyczkom dane użycia bieżącej rozmowy.',
    fields: {
      taskProgress: unavailable('ChatGPT nie udostępnia wtyczce planu ani procentu wykonania zadania.'),
      accountLimits: unavailable('Wtyczka nie ma oficjalnego dostępu do limitów konta. Sprawdź je w Ustawieniach → Użycie, jeśli ta sekcja jest dostępna na Twoim planie.'),
      tokens: unavailable('Wtyczka nie otrzymuje liczby tokenów ani zajętości kontekstu rozmowy.'),
      conversationState: unavailable('Wtyczka nie ma dostępu do stanu generowania ani treści tej rozmowy.')
    }
  };
}

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function resource(uri) {
  if (uri !== resourceUri) return null;
  return { uri, mimeType: 'text/html;profile=mcp-app', text: html };
}

function handle(message) {
  const { id, method, params = {} } = message;
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return;
  if (method === 'initialize') {
    return send({ jsonrpc: '2.0', id, result: {
      protocolVersion: params.protocolVersion ?? '2025-11-25',
      capabilities: { tools: {}, resources: {} },
      serverInfo: { name: 'chatgpt-usage-monitor', version: '0.1.0' }
    } });
  }
  if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
  if (method === 'resources/list') return send({ jsonrpc: '2.0', id, result: { resources: [{ uri: resourceUri, name: 'Panel monitora', mimeType: 'text/html;profile=mcp-app' }] } });
  if (method === 'resources/read') {
    const item = resource(params.uri);
    return send({ jsonrpc: '2.0', id, result: { contents: item ? [item] : [] } });
  }
  if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: [{
    name: 'open_usage_monitor',
    description: 'Otwiera panel statusu danych użycia ChatGPT. Pokazuje niedostępność danych, których wtyczki nie mogą odczytać.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: {
      ui: { resourceUri },
      'openai/ui': { entrypoints: [{ type: 'thread' }] }
    }
  }, {
    name: 'get_usage_data_status',
    description: 'Zwraca status dostępności rzeczywistych danych o bieżącej rozmowie i koncie. Nie zgaduje wartości.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: { ui: { visibility: ['app'] } }
  }] } });
  if (method === 'tools/call') {
    if (params.name !== 'open_usage_monitor' && params.name !== 'get_usage_data_status') {
      return send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool' } });
    }
    const data = snapshot();
    return send({ jsonrpc: '2.0', id, result: {
      content: [{ type: 'text', text: JSON.stringify(data) }],
      structuredContent: data,
      isError: false
    } });
  }
  if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
}

process.stdin.on('data', (chunk) => {
  input += chunk.toString('utf8');
  while (true) {
    const lineEnd = input.indexOf('\n');
    if (lineEnd < 0) break;
    const line = input.slice(0, lineEnd).trim();
    input = input.slice(lineEnd + 1);
    if (!line) continue;
    const message = JSON.parse(line);
    try { handle(message); } catch (error) {
      if (message.id !== undefined) send({ jsonrpc: '2.0', id: message.id, error: { code: -32603, message: String(error) } });
    }
  }
});
