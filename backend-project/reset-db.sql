-- Reset database schema to fix column naming issues
-- Run this script in MySQL to reset the database

-- Drop and recreate the database
DROP DATABASE IF EXISTS SIMS;
CREATE DATABASE SIMS;
USE SIMS;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Spare parts table (with correct 'id' column)
CREATE TABLE spare_part (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(14,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock in table
CREATE TABLE stock_in (
  id INT AUTO_INCREMENT PRIMARY KEY,
  spare_part_id INT NOT NULL,
  stock_in_quantity INT NOT NULL,
  stock_in_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_in_spare_part
    FOREIGN KEY (spare_part_id) REFERENCES spare_part(id)
    ON DELETE CASCADE
);

-- Stock out table
CREATE TABLE stock_out (
  id INT AUTO_INCREMENT PRIMARY KEY,
  spare_part_id INT NOT NULL,
  stock_out_quantity INT NOT NULL,
  stock_out_unit_price DECIMAL(12,2) NOT NULL,
  stock_out_total_price DECIMAL(14,2) NOT NULL,
  stock_out_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_out_spare_part
    FOREIGN KEY (spare_part_id) REFERENCES spare_part(id)
    ON DELETE CASCADE
);