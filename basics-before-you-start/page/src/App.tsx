import { useState } from 'react';

const items = ['Milk', 'Bread', 'Eggs'];

export default function App() {
  const [done, setDone] = useState(0);

  return (
    <main className="card">
      <h1>My shopping</h1>
      {items.map((item) => <p key={item}>{item}</p>)}
      <button onClick={() => setDone(done + 1)}>Basket: {done}</button>
    </main>
  );
}
