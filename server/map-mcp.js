import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function mapMCP() {
  const transport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', '@newtonschool/newton-mcp@latest'],
  });

  const client = new Client(
    { name: 'ghost-mode-mapper', version: '1.0.0' },
    { capabilities: { prompts: {}, tools: {}, resources: {} } }
  );

  await client.connect(transport);
  console.log('Connected to MCP.');

  const tools = await client.listTools();
  console.log('--- TOOLS ---');
  console.dir(tools.tools, { depth: null });

  const resources = await client.listResources();
  console.log('--- RESOURCES ---');
  console.dir(resources.resources, {depth: null});

  const prompts = await client.listPrompts();
  console.log('--- PROMPTS ---');
  console.dir(prompts.prompts, {depth:null});

  process.exit(0);
}

mapMCP().catch(console.error);
