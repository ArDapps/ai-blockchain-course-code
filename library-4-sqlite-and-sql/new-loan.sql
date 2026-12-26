PRAGMA foreign_keys = ON;

DELETE FROM loans WHERE book_id = 99;

INSERT INTO loans (book_id, reader_id, taken)
VALUES (2, 4, '2026-11-03');

SELECT * FROM loans WHERE reader_id = 4;
