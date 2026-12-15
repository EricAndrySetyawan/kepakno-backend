-- Migration: Add missing columns to menu_harian table
-- Date: 2026-05-19
-- Description: Add is_tersedia, created_at, and updated_at columns to menu_harian table

START TRANSACTION;

-- Add missing columns to menu_harian table
ALTER TABLE `menu_harian` 
ADD COLUMN `is_tersedia` tinyint(1) DEFAULT 1 AFTER `stok`,
ADD COLUMN `created_at` timestamp DEFAULT CURRENT_TIMESTAMP AFTER `is_tersedia`,
ADD COLUMN `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`;

COMMIT;
