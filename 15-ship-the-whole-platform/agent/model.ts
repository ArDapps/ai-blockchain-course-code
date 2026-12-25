import { names } from './tools.ts';

const shape = {
  type: 'object',
  properties: {
    why: { type: 'string' },
    tool: { type: 'string', enum: [...names, 'answer'] },
    input: { type: 'string' },
  },
  required: ['why', 'tool', 'input'],
};

export async function decide(messages: any[]) {
  const reply = await fetch('http://127.0.0.1:8025/decide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, shape }),
  });
  if (!reply.ok) throw new Error(`The service answered ${reply.status}`);
  const { text } = await reply.json();
  return JSON.parse(text);
}
