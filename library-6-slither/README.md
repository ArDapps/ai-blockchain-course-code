# Library lesson 6: Slither

The finished code of a library lesson of the AI + Blockchain course by Bahaa Taha.

A small raffle, repaired and with its reasons written down. One hole is left on purpose, and Slither shows it to you: the weak random number. It's for learning only: never put it on a real network.

## What you need

- [uv](https://docs.astral.sh/uv/), which also installs Python for you
- Slither: `uv tool install slither-analyzer`
- The Solidity compiler: `uv tool install solc-select`, then `solc-select install 0.8.28` and `solc-select use 0.8.28`

## Run it

1. Check the contract:

   ```bash
   slither Raffle.sol
   ```

2. Who changes what?

   ```bash
   slither Raffle.sol --print vars-and-auth
   ```

If it says "Source file requires different compiler version", your terminal finds another compiler first. `which solc` shows you which one.
