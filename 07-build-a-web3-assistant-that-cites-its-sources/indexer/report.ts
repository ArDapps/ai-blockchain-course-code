import { db } from './db.ts';

const wallets = db.prepare(`
  SELECT substr(sender, 1, 6) AS wallet,
    COUNT(*) AS payments,
    COUNT(DISTINCT receiver) AS people
  FROM payments JOIN blocks ON blocks.hash = payments.block
  WHERE live = 1
  GROUP BY sender
`);
console.table(wallets.all());
