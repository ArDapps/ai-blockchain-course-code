# Basics before you start

The finished code of the lesson for your very first code, from the AI + Blockchain course by Bahaa Taha.

A shopping list, four times: as a text, in TypeScript, on a page, and in Python.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/)

## Run it

1. The list in TypeScript:

   ```bash
   node list.ts
   ```

2. A server that hands out the files of this folder. It keeps running:

   ```bash
   uv run python -m http.server 8000 --bind 127.0.0.1
   ```

3. In a second terminal, ask it for the list:

   ```bash
   curl http://127.0.0.1:8000/list.json
   node ask.ts
   ```

4. What everything costs, in Python:

   ```bash
   uv run total.py
   ```

5. The page. Its address is in the output:

   ```bash
   cd page
   npm install
   npm run dev
   ```
