-- SIMS database schema
-- Create database
CREATE DATABASE IF NOT EXISTS SIMS;
USE SIMS;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add address column if upgrading an existing database
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS address VARCHAR(255);

-- Spare parts
CREATE TABLE IF NOT EXISTS spare_part (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(14,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock in
CREATE TABLE IF NOT EXISTS stock_in (
  id INT AUTO_INCREMENT PRIMARY KEY,
  spare_part_id INT NOT NULL,
  stock_in_quantity INT NOT NULL,
  stock_in_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_in_spare_part
    FOREIGN KEY (spare_part_id) REFERENCES spare_part(id)
    ON DELETE CASCADE
);

-- Stock out
CREATE TABLE IF NOT EXISTS stock_out (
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

