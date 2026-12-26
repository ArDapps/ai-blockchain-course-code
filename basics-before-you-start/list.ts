type Item = { name: string; price: number; amount: number };

const items = [
  { name: 'milk', price: 1.5, amount: 2 },
  { name: 'bread', price: 3, amount: 1 },
];

const cost = (item: Item) => item.price * item.amount;

for (const item of items) {
  const word = item.amount === 1 ? 'piece' : 'pieces';
  console.log(`${item.name}, ${item.amount} ${word}: ${cost(item)} euros`);
  if (item.price > 2) console.log('  not cheap');
}
