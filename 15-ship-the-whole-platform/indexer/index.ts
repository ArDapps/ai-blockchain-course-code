import { writeFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import { blockAt, paymentsIn } from './chain.ts';
import { addBlock, addPayment, db, newest, retire } from './db.ts';

async function step() {
  let last: any = newest.get();
  while (last && (await blockAt(last.number))?.hash !== last.hash) {
    retire.run(last.hash);
    console.log(`- block ${last.number} is gone`);
    last = newest.get();
  }

  const block = await blockAt(last ? last.number + 1 : 0);
  if (!block) return false;
  if (last && block.parent !== last.hash) return true;
  const payments = await paymentsIn(block.hash);

  db.exec('BEGIN');
  addBlock.run(block.hash, block.number, block.time);
  for (const { position, sender, receiver } of payments) {
    addPayment.run(block.hash, position, sender, receiver);
  }
  db.exec('COMMIT');
  console.log(`+ block ${block.number}: ${payments.length} payments`);
  return true;
}

while (true) {
  await writeFile('../shared/indexer.alive', String(Date.now()));
  const moved = await step();
  if (!moved) await setTimeout(1000);
}
