BEGIN;

UPDATE loans
SET returned = '2026-11-10'
WHERE id = 4;

SELECT count(*) AS still_out FROM loans WHERE returned IS NULL;

COMMIT;
