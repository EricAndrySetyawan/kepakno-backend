-- Migration: Add foto_menu column to menu_harian table
-- Date: 2026-06-18
-- Description: Add foto_menu column to store menu item photos

START TRANSACTION;

ALTER TABLE `menu_harian` 
ADD COLUMN `foto_menu` VARCHAR(255) DEFAULT NULL AFTER `stok`;

COMMIT;
