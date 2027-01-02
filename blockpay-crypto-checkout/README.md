# BlockPay: a crypto checkout from scratch

The finished code of the BlockPay project by Bahaa Taha. A customer pays with MetaMask, a smart contract takes exactly the right price once for every order, and a server reads each payment from the blockchain itself before it counts a sale.

**Test networks only.** Never use a wallet, a key or an account that holds anything real here.

| Folder | What is in it |
|---|---|
| `contracts` | The Solidity contract, its deploy script and its test (Hardhat, ethers) |
| `frontend` | The checkout page (Next.js, React, Tailwind CSS, ethers) |
| `backend` | The server and its table (Express, Postgres on Neon, ethers) |

## What you need

- An editor, for example [VS Code](https://code.visualstudio.com)
- [Node.js](https://nodejs.org/en/download), the version marked LTS (22 or newer). It brings npm along
- [Git](https://git-scm.com/downloads). On Windows, run every command of this README in Git Bash, the terminal that comes with it
- A browser with MetaMask, in a separate profile that is only for practice
- A free Postgres database, for example from [neon.com](https://neon.com)

## Run it on your computer

You need four terminals. Each block starts in the folder of this README.

### 1. Your own blockchain

```bash
cd contracts
npm install
npx hardhat compile
npx hardhat node
```

Leave it running. The accounts and private keys it prints are public, everybody in the world has them. Use them only on this local network.

### 2. Deploy and test the contract

```bash
cd contracts
node deploy.js
npm test
```

`deploy.js` writes the address and the ABI into `frontend/contract.json` and `backend/contract.json`. The test ends with `PASS · price, receipt, transfer, duplicate`.

### 3. The server

Run `backend/schema.sql` once in the SQL editor of your database. Then make your own settings file:

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and put your database address behind `DATABASE_URL`. Then:

```bash
cd backend
npm run dev
```

It prints `API on port 4000`.

### 4. The page

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

### 5. MetaMask

Add a custom network: RPC URL `http://127.0.0.1:8545`, chain ID `31337`, currency `ETH`. Import the private key of account 1 from the first terminal. Account 0 is the merchant.

Connect, type an order reference such as `B-104`, and press Pay.

## Put it online

1. **Contract on Sepolia.** Copy `contracts/.env.example` to `contracts/.env`. Fill in an HTTPS address for Sepolia (for example from Alchemy) and the private key of a throwaway account with a little test ether. Then run `node --env-file=.env deploy.js sepolia` in `contracts`.
2. **Server on Vercel.** Import your repository, root directory `backend`, with the variables `DATABASE_URL` and `RPC_URL` (the Sepolia address). Never upload `TEST_KEY`: the server only reads.
3. **Page on Vercel.** Import the same repository again, root directory `frontend`, with the variable `NEXT_PUBLIC_API`: the address of your server, without a slash at the end.
4. **Connect the two.** Set `WEB_ORIGIN` on the server to the address of your page, without a slash at the end, and redeploy the server.

To go back to your own network, run `node deploy.js` again.

## When something goes wrong

| What you see | What to check |
|---|---|
| `API offline · the chain still works` | Is the server running? Online: is `WEB_ORIGIN` exactly the address of your page? |
| `Check API configuration` | Did you run `schema.sql` in this database? Is one of the addresses wrong? |
| `Switch to chain …` | The page is connected to another network. In MetaMask: menu, Permissions, Disconnect all. Then pick the right network in its list and press Connect again |
| `insufficient funds` | This account has no test ether yet. If you have just sent some, wait until MetaMask shows it: a block takes about twelve seconds |
| A payment hangs after you restarted Hardhat | In MetaMask's advanced settings, clear the account's activity. It deletes nothing on the chain |

## What it doesn't do yet

No customer accounts, no refunds, and a payment that nobody reports to the server isn't counted. It has had no security audit, so it isn't ready for real money.
