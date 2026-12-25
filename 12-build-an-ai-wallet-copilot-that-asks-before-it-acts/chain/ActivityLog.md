# ActivityLog

## About
ActivityLog runs on our local test chain, 31337. It keeps a public count of the payments each wallet records.

## record
record(peer) writes down one payment from the caller to peer. Anyone can call it. It moves no ETH: the caller only pays the gas.

## transfers
transfers(wallet) is the number of payments a wallet has recorded. It only goes up.

## peers
peers(wallet) is the number of different wallets it has paid. Paying the same wallet again doesn't change it.

## Recorded
Every record emits the event Recorded(wallet, peer). Our indexer reads these events into its database.

## Limits
Nobody owns the contract: it can't be paused, changed or emptied. It knows nothing about risk; the scores come from our service.
