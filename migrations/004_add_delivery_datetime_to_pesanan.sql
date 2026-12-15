-- Migration: Add delivery date and time columns to pesanan table
-- Date: 2026-06-19
-- Description: Add tanggal_pengiriman and waktu_pengiriman columns to pesanan table for schedule tracking

START TRANSACTION;

-- Check and add tanggal_pengiriman column if it doesn't exist
ALTER TABLE `pesanan` 
ADD COLUMN `tanggal_pengiriman` DATE NULL AFTER `tanggal_pesanan`;

-- Add waktu_pengiriman column
ALTER TABLE `pesanan` 
ADD COLUMN `waktu_pengiriman` TIME NULL AFTER `tanggal_pengiriman`;

-- Create index for better query performance on tanggal_pengiriman
CREATE INDEX `idx_tanggal_pengiriman` ON `pesanan` (`tanggal_pengiriman`);

COMMIT;
