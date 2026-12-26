import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'practice', version: '1.0.0' });
const server = new StdioClientTransport({ command: 'node', args: ['server.ts'] });
await client.connect(server);

const answer = await client.readResource({ uri: 'guide://arriving' });
console.log(answer.contents);

await client.close();
