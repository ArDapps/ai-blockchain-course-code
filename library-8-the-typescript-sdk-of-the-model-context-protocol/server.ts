import { readdirSync, readFileSync } from 'node:fs';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const free = { friday: 2, saturday: 0, sunday: 3 };
const read = (page: string) => readFileSync(`guide/${page}.md`, 'utf8');
const pages = () => readdirSync('guide').map((file) => file.replace('.md', ''));

serveStdio(() => {
  const server = new McpServer({ name: 'guesthouse', version: '1.0.0' });

  server.registerTool('free_rooms', {
    description: 'How many rooms are free on one day',
    inputSchema: z.object({ day: z.enum(['friday', 'saturday', 'sunday']) }),
  }, ({ day }) => ({
    content: [{ type: 'text', text: `${free[day]} rooms are free on ${day}` }],
  }));

  const list = () => ({
    resources: pages().map((page) => ({ name: page, uri: `guide://${page}` })),
  });
  const guide = new ResourceTemplate('guide://{page}', { list });
  server.registerResource('guide', guide, {}, (uri, { page }) => {
    const name = String(page);
    if (!pages().includes(name)) throw new Error(`No page ${name}, only ${pages()}`);
    return { contents: [{ uri: uri.href, text: read(name) }] };
  });

  server.registerPrompt('welcome', {
    description: 'A welcome letter for a guest',
    argsSchema: z.object({ guest: z.string() }),
  }, ({ guest }) => {
    const text = `Write a short welcome letter for ${guest}. Use only this page.`;
    const page = { uri: 'guide://arriving', text: read('arriving') };
    return { messages: [
      { role: 'user', content: { type: 'text', text } },
      { role: 'user', content: { type: 'resource', resource: page } },
    ] };
  });

  return server;
});
