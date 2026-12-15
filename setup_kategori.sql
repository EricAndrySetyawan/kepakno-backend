-- Insert kategori menu
INSERT INTO `kategori_menu` (`kategori_id`, `nama_kategori`) VALUES
(1, 'Sarapan'),
(2, 'Makan Siang'),
(3, 'Makan Malam'),
(4, 'Snack')
ON DUPLICATE KEY UPDATE `nama_kategori` = VALUES(`nama_kategori`);
