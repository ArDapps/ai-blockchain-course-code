import { appendFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { tools, use } from '../agent/tools.ts';

const calls = `${import.meta.dirname}/calls.log`;
const shapes: Record<string, z.ZodObject> = {
  empty: z.object({}),
  'the wallet': z.object({ wallet: z.string().describe('the full address') }),
};

function createServer() {
  const server = new McpServer({ name: 'blockchain', version: '1.0.0' });
  for (const [name, { about, input }] of Object.entries(tools)) {
    const card = {
      description: about,
      inputSchema: shapes[input],
      annotations: { readOnlyHint: true },
    };
    server.registerTool(name, card, async ({ wallet = '' }: any) => {
      await appendFile(calls, `${name}(${wallet})\n`);
      const result = await use(name, wallet);
      const text = JSON.stringify(result);
      return { content: [{ type: 'text', text }], isError: 'error' in result };
    });
  }
  return server;
}

serveStdio(createServer);
