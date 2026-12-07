-- =====================================================
-- MONEDAS
-- 9 monedas (principales + MLC + Asia)
-- =====================================================

INSERT INTO moneda (idmoneda, codigo, nombre, simbolo, activo) VALUES
  (gen_random_uuid(), 'CUP', 'Peso Cubano',                     '$',   true),
  (gen_random_uuid(), 'USD', 'Dólar Estadounidense',            '$',   true),
  (gen_random_uuid(), 'EUR', 'Euro',                            '€',   true),
  (gen_random_uuid(), 'MLC', 'Moneda Libremente Convertible',   'MLC', true),
  (gen_random_uuid(), 'MXN', 'Peso Mexicano',                   '$',   true),
  (gen_random_uuid(), 'CAD', 'Dólar Canadiense',                'C$',  true),
  (gen_random_uuid(), 'RUB', 'Rublo Ruso',                      '₽',   true),
  (gen_random_uuid(), 'CNY', 'Yuan Chino',                      '¥',   true),
  (gen_random_uuid(), 'JPY', 'Yen Japonés',                     '¥',   true);