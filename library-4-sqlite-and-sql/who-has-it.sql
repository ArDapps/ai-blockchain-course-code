SELECT books.title, readers.name, loans.taken
FROM loans
JOIN books ON books.id = loans.book_id
JOIN readers ON readers.id = loans.reader_id
WHERE loans.returned IS NULL
ORDER BY loans.taken;
