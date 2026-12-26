SELECT books.title, count(loans.id) AS times
FROM books
LEFT JOIN loans ON loans.book_id = books.id
GROUP BY books.id
ORDER BY times DESC;
