import { readFileSync } from 'node:fs';
import { z } from 'zod';

const Order = z.object({
  pizza: z.string(),
  size: z.enum(['small', 'large']),
  amount: z.coerce.number().int().min(1).max(20),
  name: z.string().trim().min(1, 'Who is it for?'),
  extras: z.array(z.string()).default([]),
  phone: z.string().optional(),
}).refine((order) => order.amount < 10 || order.phone, {
  error: 'Ten pizzas or more need a phone number',
  path: ['phone'],
});
type Order = z.infer<typeof Order>;

function bill(order: Order) {
  return `${order.amount} x ${order.pizza} for ${order.name}: ${order.amount * 12} euros`;
}

const result = Order.safeParse(JSON.parse(readFileSync('order.json', 'utf8')));
if (result.success) console.log(bill(result.data));
else console.log(z.prettifyError(result.error));
