-- Run once in MySQL (Workbench or command line). Tables are created automatically by the backend.
CREATE DATABASE IF NOT EXISTS hiregenius CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'hireuser'@'localhost' IDENTIFIED BY 'StrongPass123';
ALTER USER 'hireuser'@'localhost' IDENTIFIED BY 'StrongPass123';
GRANT ALL PRIVILEGES ON hiregenius.* TO 'hireuser'@'localhost';
FLUSH PRIVILEGES;
