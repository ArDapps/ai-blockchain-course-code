# Library lesson 4: SQLite and SQL

The finished code of a library lesson of the AI + Blockchain course by Bahaa Taha.

The database of a small public library: books, readers and loans.

## What you need

- SQLite 3. It comes with macOS; for other systems, see [sqlite.org](https://sqlite.org/download.html)

## Run it

1. Make the database:

   ```bash
   sqlite3 library.db < setup.sql
   ```

2. All books:

   ```bash
   sqlite3 -box library.db < all-books.sql
   ```

3. Who has which book?

   ```bash
   sqlite3 -box library.db < who-has-it.sql
   ```

4. What do people read the most?

   ```bash
   sqlite3 -box library.db < favourites.sql
   ```

5. Lend a book, as one transaction:

   ```bash
   sqlite3 -box library.db < new-loan.sql
   ```

6. Give a book back:

   ```bash
   sqlite3 -box library.db < give-back.sql
   ```

To start again, delete `library.db` and make it once more.
