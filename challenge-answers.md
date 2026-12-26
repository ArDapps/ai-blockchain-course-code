# Answers to the challenges

Every lesson ends with a small challenge. Try it first. These are the answers, with the code to copy.

## Basics before you start: a third thing, and the sum

In `list.json`, a comma after the bread, and a new line:

```json
  { "name": "eggs", "price": 0.3, "amount": 10 }
```

At the end of `total.py`, without spaces in front:

```py
total = sum(cost(item) for item in items)
print(f"Together: {total} euros")
```

`uv run total.py` now ends with `Together: 9.0 euros`. The code of the lesson: [basics-before-you-start](basics-before-you-start/).

## Episode 1: an honest message when the service is down

`loadReport` throws an error when it can't reach the service. Catch it, and show it on the card. Check the request number before you show the error, too. Episode 2 builds exactly this on screen, so you can compare: [web/src/App.tsx](02-train-a-model-on-blockchain-activity/web/src/App.tsx).

## Episode 2: twelve transfers to four people

The model says 0.72, so it wants a review. Both numbers count about equally, and 12 + 4 is above the point where our invented reviewer asked for a closer look. The old rule would have said 1.0.

## Episode 3: "not final yet"

The newest live block has the highest number. A block isn't final yet when that number minus its own number is smaller than 3.

In `web/src/App.tsx`, above the last `return (`:

```tsx
  const live = (activity?.blocks ?? []).filter((block) => block.live)
  const top = Math.max(...live.map((block) => block.number))
```

And in the block's card, under the paragraph that says "On chain":

```tsx
            {block.live && top - block.number < 3 && (
              <p className="text-xs">not final yet</p>
            )}
```

Three is our own choice for the exercise. On a real network, ask the node for the `finalized` block instead.

## Episode 4: violet lines

In `web/src/Network.tsx`, give the line the same test as the sender's circle:

```tsx
className={flagged.includes(edge.sender) ? 'stroke-violet-400' : 'stroke-cyan-500'}
```

## Episode 5: a fourth case

In `service/check.py`, above `CASES`:

```python
SMALL = {
    "needs_review": False, "score": 0.0,
    "payments": 3, "different_people": 3,
    "points_from_payments": 3.02, "points_from_people": 2.96,
    "points_total": -9.12,
}
```

Then add `(SMALL, "payments")` to the list `CASES`.

Our run said "4 of 4 right". But read the sentence, too: ours spoke of a "high level of concern" about a quiet wallet. The count only looks for one word. A fuller set would check the meaning as well.

## Episode 6: when the cloud fails too

In `service/gateway.py`, the end of `cloud()`. The request and the line under it move into `try`:

```python
    try:
        reply = httpx.post(
            # everything that was in these brackets stays as it is
        )
        reply.raise_for_status()
    except httpx.HTTPError as error:
        raise Stopped(f"The cloud failed too: {error}")
    return reply.json()["choices"][0]["message"]["content"]
```

The service already catches `Stopped`, so each card shows the reason. The text names the address, never the key.

## Episode 7: a section about gas

The search reads `service/index.json`, and that file only changes when you build it. So after you add `## Gas` to `chain/ActivityLog.md`, run this in `service` again:

```bash
uv run docs.py
```

It says "7 chunks saved", and the new section is found and cited at once. Nothing has to be restarted.

## Episode 8: a sixth claim

Add this to the list in `service/review.json`:

```json
{
  "id": "self_peer_counts",
  "says": "A wallet can record itself as its own peer, and it counts as a peer.",
  "check": "unit",
  "how": "Record a payment to the caller's own address and read peers."
}
```

Then, in `chain/contracts/ActivityLog.t.sol`:

```solidity
    function test_self_peer_counts() public {
        activity.record(address(this));
        assertEq(activity.peers(address(this)), 1);
    }
```

`uv run report.py` in `service` adds a sixth row: confirmed. `record` doesn't check that `peer` is somebody else, so a wallet can raise its own count by paying itself. The scanner from episode 4 counts peers, so this is worth knowing.

## Episode 9: the same answer twice

Add this to `chain/contracts/Oracle.t.sol`:

```solidity
    function test_answer_twice() public {
        oracle.ask(address(7));
        bytes memory signature = sign(key, "yes");
        oracle.answer(1, "yes", signature);
        vm.expectRevert("already answered");
        oracle.answer(1, "yes", signature);
    }
```

The second answer passes the signature check, because it really is the worker's signature. It stops at this line of the contract:

```solidity
require(bytes(answers[id]).length == 0, "already answered");
```

One question takes one answer.

## Episode 10: a balance tool

In `agent/tools.ts`, under `opinion`:

```ts
async function balance(wallet: any) {
  const wei = await reader.getBalance({ address: wallet });
  return { wallet, eth: Number(wei) / 10 ** 18 };
}
```

And at the end of the list `tools`:

```ts
  balance: {
    about: 'how much ETH one wallet holds right now',
    input: 'the wallet',
    run: balance,
  },
```

Nothing else changes: the list for the model, the shape of its answer and our check all come from `tools`.

## Episode 11: the server has it, too

It's the answer of episode 10, unchanged. `tools/list` now shows four tools, and `server.ts` stays as it is. For Claude Code, add `mcp__blockchain__balance` to `--allowedTools`.

## Episode 12: a warning for strangers

In `web/src/Copilot.tsx`, in the draft's card, between the coloured part and the line that starts with `<dl`:

```tsx
          {!Object.values(contacts).includes(draft.to) && (
            <p className="bg-amber-100 p-4 text-amber-900">
              This address isn't in your contacts. Do you know whose it is?
            </p>
          )}
```

## Episode 13: a careful service

In `service/main.py`, before the line with `joblib.load`:

```python
made_by = fingerprint("model-1.joblib")
if made_by != json.loads(Path("record.json").read_text())["model"]:
    raise SystemExit("This is not the registered model.")
saved = joblib.load("model-1.joblib")
```

`Path` needs an import at the top: `from pathlib import Path`. The order matters: the check comes before the file is opened. It protects an honest service from a swapped file. It doesn't make a dishonest service honest, because whoever runs it can delete these lines.

## Episode 14: your own two numbers

In `web/src/Passport.tsx`, two states:

```tsx
const [payments, setPayments] = useState(8)
const [people, setPeople] = useState(8)
```

Two inputs of type `number` set them, with `Number(event.target.value)`. Then use them in both places. In the question to `/prove`:

```tsx
count: payments, peers: people
```

And in the check afterwards:

```tsx
result.payments !== payments || result.people !== people
```

Without the second one, a proof about other numbers would pass.

## Episode 15: the last sign of life

In `service/checker.py`, in `parts()`, before `return alive`:

```python
    beat = SHARED / "indexer.alive"
    if beat.exists():
        alive["seconds"] = round((now - float(beat.read_text() or 0)) / 1000)
```

In `web/src/Platform.tsx`, the indexer's card gets one more line:

```tsx
    says: alive.seconds === undefined ? undefined : `last sign ${alive.seconds} s ago`,
```

Further down, the line that starts with `{part.up ?` becomes two, so that the seconds also show when the part stands still:

```tsx
    {part.up ? 'Running' : 'Not running'}
    {part.says && `, ${part.says}`}
```

Then:

```bash
docker compose up -d --build --no-deps checker web
```

## Library lessons

### 1: NumPy and pandas

```python
units = sales.groupby("product")["quantity"].sum()
print(units, units.idxmax())
```

Apples, 320 of them. The product that sold the most units made the least money.

### 2: scikit-learn

```python
X = students[["hours"]]
new = pd.DataFrame({"hours": [2, 6, 9]})
```

The average of five exams falls from 0.95 to 0.93. Sleep helps, but only a little. With sixty students, a difference this small is one person.

### 3: Tailwind CSS

The classes of the `main` element:

```html
mx-auto grid max-w-7xl gap-8 md:grid-cols-2 lg:grid-cols-4
```

`md` counts from 768 pixels, and `lg` takes over from 1024.

### 4: SQLite and SQL

```sql
SELECT readers.name, count(loans.id) AS times
FROM readers
LEFT JOIN loans ON loans.reader_id = readers.id
GROUP BY readers.id
ORDER BY times DESC;
```

Omar has 3, Sara and Lina have 2 each, and Tom has 1.

### 5: Solidity tests

```solidity
function testFuzz_closedForAWeek(uint256 moment) public {
    moment = bound(moment, block.timestamp, jar.opensAt() - 1);
    vm.warp(moment);
    vm.expectRevert("too early");
    jar.open();
}
```

### 6: Slither

```solidity
function empty(address payable to) external {
    to.transfer(address(this).balance);
}
```

Two new results: `arbitrary-send-eth` (high), because anybody can send the money anywhere, and `missing-zero-check` (low), because the address could be zero.

### 7: Zod

```ts
hour: z.coerce.number().int().min(11, 'We open at eleven').max(22).default(18),
```

### 8: the MCP kit

A file `guide/parking.md` with any text, and in `server.ts`:

```ts
server.registerTool('price', {
  description: 'What a stay costs in euros',
  inputSchema: z.object({ nights: z.number().int().min(1) }),
}, function ({ nights }) {
  return { content: [{ type: 'text', text: `${nights * 80} euros` }] };
});
```
