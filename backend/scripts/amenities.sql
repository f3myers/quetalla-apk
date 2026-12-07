INSERT INTO amenidad (idamenidad, clave, nombreamenidad) VALUES

-- ---------- COMIDA Y BEBIDA ----------
  (gen_random_uuid(), 'delivery',              'Delivery a domicilio'),
  (gen_random_uuid(), 'delivery-gratis',       'Delivery gratis'),
  (gen_random_uuid(), 'para-llevar',           'Para llevar'),
  (gen_random_uuid(), 'reservas',              'Reservas'),
  (gen_random_uuid(), 'reservas-online',       'Reservas online'),
  (gen_random_uuid(), 'buffet',                'Buffet libre'),
  (gen_random_uuid(), 'menu-infantil',         'Menú infantil'),
  (gen_random_uuid(), 'menu-vegano',           'Opciones veganas'),
  (gen_random_uuid(), 'menu-vegetariano',      'Opciones vegetarianas'),
  (gen_random_uuid(), 'menu-sin-gluten',       'Opciones sin gluten'),
  (gen_random_uuid(), 'musica-en-vivo',        'Música en vivo'),
  (gen_random_uuid(), 'catering',              'Servicio de catering'),

-- ---------- INSTALACIONES Y AMBIENTE ----------
  (gen_random_uuid(), 'wifi',                  'WiFi gratis'),
  (gen_random_uuid(), 'aire-acondicionado',    'Aire acondicionado'),
  (gen_random_uuid(), 'estacionamiento',       'Estacionamiento'),
  (gen_random_uuid(), 'terraza',               'Terraza'),
  (gen_random_uuid(), 'area-infantil',         'Área infantil'),
  (gen_random_uuid(), 'pet-friendly',          'Apto para mascotas'),
  (gen_random_uuid(), 'accesible',             'Acceso para discapacitados'),
  (gen_random_uuid(), 'salon-privado',         'Salón privado'),

-- ---------- COMPRAS Y ENVÍOS ----------
  (gen_random_uuid(), 'envio-nacional',        'Envío nacional'),
  (gen_random_uuid(), 'envio-internacional',   'Envío internacional'),
  (gen_random_uuid(), 'envio-gratis',          'Envío gratis'),
  (gen_random_uuid(), 'envio-cuba',            'Envío a toda Cuba'),
  (gen_random_uuid(), 'venta-mayorista',       'Venta al por mayor'),
  (gen_random_uuid(), 'pago-contra-entrega',   'Pago contra entrega'),
  (gen_random_uuid(), 'garantia',              'Garantía'),
  (gen_random_uuid(), 'devoluciones',          'Devoluciones'),
  (gen_random_uuid(), 'personalizado',         'Productos personalizados'),

-- ---------- SERVICIOS TÉCNICOS ----------
  (gen_random_uuid(), 'cita-previa',           'Requiere cita previa'),
  (gen_random_uuid(), 'cita-online',           'Cita online'),
  (gen_random_uuid(), 'atencion-24h',          'Atención 24 horas'),
  (gen_random_uuid(), 'emergencias-24h',       'Emergencias 24 horas'),
  (gen_random_uuid(), 'visita-domicilio',      'Visita a domicilio'),
  (gen_random_uuid(), 'presupuesto-gratis',    'Presupuesto gratis'),
  (gen_random_uuid(), 'instalacion',           'Servicio de instalación'),
  (gen_random_uuid(), 'reparacion',            'Servicio de reparación'),
  (gen_random_uuid(), 'mantenimiento',         'Mantenimiento'),
  (gen_random_uuid(), 'transporte',            'Transporte incluido'),

-- ---------- SALUD ----------
  (gen_random_uuid(), 'telemedicina',          'Consulta online'),
  (gen_random_uuid(), 'analisis-clinicos',     'Análisis clínicos'),
  (gen_random_uuid(), 'vacunacion',            'Vacunación'),
  (gen_random_uuid(), 'urgencias',             'Servicio de urgencias'),

-- ---------- BELLEZA ----------
  (gen_random_uuid(), 'maquillaje',            'Maquillaje'),
  (gen_random_uuid(), 'unas',                  'Uñas y manicure'),
  (gen_random_uuid(), 'depilacion',            'Depilación'),
  (gen_random_uuid(), 'masajes',               'Masajes'),
  (gen_random_uuid(), 'tratamientos-faciales', 'Tratamientos faciales'),

-- ---------- EDUCACIÓN ----------
  (gen_random_uuid(), 'clases-online',         'Clases online'),
  (gen_random_uuid(), 'clases-personalizadas', 'Clases personalizadas'),
  (gen_random_uuid(), 'certificado',           'Certificación'),

-- ---------- AUTO ----------
  (gen_random_uuid(), 'grua',                  'Servicio de grúa'),
  (gen_random_uuid(), 'lavado-autos',          'Lavado de autos'),
  (gen_random_uuid(), 'cambio-aceite',         'Cambio de aceite'),
  (gen_random_uuid(), 'chofer',                'Chofer incluido'),
  (gen_random_uuid(), 'traslado-aeropuerto',   'Traslado al aeropuerto'),

-- ---------- EVENTOS ----------
  (gen_random_uuid(), 'alquiler-local',        'Alquiler de local'),
  (gen_random_uuid(), 'decoracion-eventos',    'Decoración de eventos'),
  (gen_random_uuid(), 'dj-sonido',             'DJ y sonido'),
  (gen_random_uuid(), 'animacion-infantil',    'Animación infantil'),
  (gen_random_uuid(), 'fotografia-eventos',    'Fotografía de eventos'),

-- ---------- TURISMO ----------
  (gen_random_uuid(), 'desayuno-incluido',     'Desayuno incluido'),
  (gen_random_uuid(), 'media-pension',         'Media pensión'),
  (gen_random_uuid(), 'todo-incluido',         'Todo incluido'),
  (gen_random_uuid(), 'checkin-flexible',      'Check-in flexible'),
  (gen_random_uuid(), 'recepcion-24h',         'Recepción 24 horas');