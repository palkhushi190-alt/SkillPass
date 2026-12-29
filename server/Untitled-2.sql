USE skillpass_db;
SHOW TABLES;

SELECT * FROM users;

DELETE FROM users
WHERE id = '3';

SELECT
    ROW_NUMBER() OVER (ORDER BY id) AS display_no,
    id,
    name,
    email
FROM users;