-- Add foto_menu column to menu_harian table if it doesn't exist
ALTER TABLE menu_harian 
ADD COLUMN IF NOT EXISTS foto_menu VARCHAR(500) NULL DEFAULT NULL 
AFTER stok;
