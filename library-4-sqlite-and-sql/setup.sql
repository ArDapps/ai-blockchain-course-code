CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER
);

INSERT INTO books VALUES
  (1, 'Emma', 'Jane Austen', 1815),
  (2, 'Persuasion', 'Jane Austen', 1817),
  (3, 'Frankenstein', 'Mary Shelley', 1818),
  (4, 'The Time Machine', 'H. G. Wells', 1895),
  (5, 'Dracula', 'Bram Stoker', 1897),
  (6, 'Dune', 'Frank Herbert', 1965);

CREATE TABLE readers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

INSERT INTO readers VALUES (1, 'Sara'), (2, 'Omar'), (3, 'Lina'), (4, 'Tom');

CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(id),
  reader_id INTEGER NOT NULL REFERENCES readers(id),
  taken TEXT NOT NULL,
  returned TEXT
);

INSERT INTO loans (book_id, reader_id, taken, returned) VALUES
  (6, 1, '2026-09-01', '2026-09-20'),
  (5, 2, '2026-09-03', '2026-09-10'),
  (6, 3, '2026-09-25', '2026-10-14'),
  (1, 1, '2026-10-01', NULL),
  (3, 2, '2026-10-05', '2026-10-19'),
  (6, 2, '2026-10-20', NULL),
  (5, 3, '2026-11-02', NULL);
