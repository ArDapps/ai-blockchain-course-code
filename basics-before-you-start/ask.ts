const address = 'http://127.0.0.1:8000/list.json';

async function load() {
  const answer = await fetch(address);
  return answer.json();
}

try {
  console.log(await load());
} catch {
  console.log('No answer. Is the server running?');
}
