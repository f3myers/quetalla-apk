-- =====================================================
-- MÉTODOS DE PAGO
-- =====================================================

INSERT INTO metodopago (idmetodopago, nombremetodopago) VALUES
  (gen_random_uuid(), 'Efectivo'),
  (gen_random_uuid(), 'Transferencia'),
  (gen_random_uuid(), 'Enzona'),
  (gen_random_uuid(), 'Zelle'),
  (gen_random_uuid(), 'PayPal'),
  (gen_random_uuid(), 'Tarjeta de crédito/débito'),
  (gen_random_uuid(), 'Western Union'),
  (gen_random_uuid(), 'Bitcoin'),
  (gen_random_uuid(), 'MLC');