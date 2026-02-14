#!/usr/bin/env node
/**
 * Search 21st.dev components via Magic MCP server.
 * 
 * Usage: node search.js "hero section with gradient"
 * 
 * This script spawns the MCP server, sends a tool call, and prints results.
 * For agent use: prefer calling the MCP tool directly via your MCP client.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const query = process.argv.slice(2).join(' ').trim();
if (!query) {
  console.error('Usage: node search.js "<search query>"');
  console.error('Example: node search.js "responsive navbar"');
  process.exit(1);
}

// Load API key from mcp-config.json
function getApiKey() {
  const configPath = path.join(__dirname, '..', 'mcp-config.json');
  try {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    return config.mcpServers?.['@21st-dev/magic']?.env?.API_KEY;
  } catch {
    return process.env.API_KEY || process.env.TWENTYONE_API_KEY;
  }
}

const apiKey = getApiKey();
if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
  console.error('❌ API Key not configured.');
  console.error('   Set it in mcp-config.json or get one at https://21st.dev/mcp');
  process.exit(1);
}

// Spawn MCP server and communicate via JSON-RPC over stdio
const server = spawn('npx', ['-y', '@21st-dev/magic@latest'], {
  env: { ...process.env, API_KEY: apiKey },
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true,
});

let stdout = '';
let initialized = false;

server.stdout.on('data', (data) => {
  stdout += data.toString();
  
  // Parse JSON-RPC messages (newline-delimited)
  const lines = stdout.split('\n');
  stdout = lines.pop() || ''; // Keep incomplete last line
  
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const msg = JSON.parse(line);
      handleMessage(msg);
    } catch {
      // Not JSON, skip (could be MCP header)
    }
  }
});

server.stderr.on('data', (data) => {
  // MCP servers often log to stderr, ignore unless debugging
  if (process.env.DEBUG) {
    process.stderr.write(data);
  }
});

server.on('error', (err) => {
  console.error('❌ Failed to start MCP server:', err.message);
  process.exit(1);
});

server.on('close', (code) => {
  if (code !== 0 && !initialized) {
    console.error('❌ MCP server exited with code', code);
    process.exit(1);
  }
});

// Send JSON-RPC message to server
function send(msg) {
  const json = JSON.stringify(msg);
  // MCP uses Content-Length header framing
  const header = `Content-Length: ${Buffer.byteLength(json)}\r\n\r\n`;
  server.stdin.write(header + json);
}

function handleMessage(msg) {
  if (msg.id === 1) {
    // Initialize response — now call the tool
    initialized = true;
    send({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: '21st_magic_component_inspiration',
        arguments: { message: query },
      },
    });
  } else if (msg.id === 2) {
    // Tool call response
    if (msg.error) {
      console.error('❌ MCP Error:', msg.error.message || JSON.stringify(msg.error));
    } else if (msg.result) {
      const content = msg.result.content || msg.result;
      if (Array.isArray(content)) {
        for (const item of content) {
          if (item.type === 'text') {
            console.log(item.text);
          } else {
            console.log(JSON.stringify(item, null, 2));
          }
        }
      } else {
        console.log(JSON.stringify(content, null, 2));
      }
    }
    server.stdin.end();
    process.exit(0);
  }
}

// Start by initializing the MCP server
send({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'openclaw-21dev-skill', version: '1.0.0' },
  },
});

// Timeout after 30s
setTimeout(() => {
  console.error('❌ Timeout waiting for MCP server response');
  server.kill();
  process.exit(1);
}, 30000);
