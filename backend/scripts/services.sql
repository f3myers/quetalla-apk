INSERT INTO categoriaServicio (idCategoriaServicio, nombreCategoriaServicio, slug, grupo, icono, orden) VALUES

-- =====================================================
-- GRUPO: BELLEZA Y ESTÉTICA
-- =====================================================
  (gen_random_uuid(), 'Cortes de cabello',         'cortes-cabello',           'Belleza y estética', 'Scissors',        1),
  (gen_random_uuid(), 'Cortes infantiles',         'cortes-infantiles',        'Belleza y estética', 'Baby',            2),
  (gen_random_uuid(), 'Arreglo de barba',          'arreglo-barba',            'Belleza y estética', 'Scissors',        3),
  (gen_random_uuid(), 'Afeitado clásico',          'afeitado-clasico',         'Belleza y estética', 'Scissors',        4),
  (gen_random_uuid(), 'Coloración',                'coloracion',               'Belleza y estética', 'PaintBucket',     5),
  (gen_random_uuid(), 'Mechas y balayage',         'mechas-balayage',          'Belleza y estética', 'Palette',         6),
  (gen_random_uuid(), 'Alisados y keratina',       'alisados-keratina',        'Belleza y estética', 'Wind',            7),
  (gen_random_uuid(), 'Ondas y rizos',             'ondas-rizos',              'Belleza y estética', 'Wind',            8),
  (gen_random_uuid(), 'Peinados para eventos',     'peinados-eventos',         'Belleza y estética', 'Sparkles',        9),
  (gen_random_uuid(), 'Peinados de novia',         'peinados-novia',           'Belleza y estética', 'Heart',          10),
  (gen_random_uuid(), 'Manicure',                  'manicure',                 'Belleza y estética', 'Hand',           11),
  (gen_random_uuid(), 'Pedicure',                  'pedicure',                 'Belleza y estética', 'Footprints',     12),
  (gen_random_uuid(), 'Uñas acrílicas',            'unas-acrilicas',           'Belleza y estética', 'Hand',           13),
  (gen_random_uuid(), 'Nail art',                  'nail-art',                 'Belleza y estética', 'Palette',        14),
  (gen_random_uuid(), 'Extensiones de pestañas',   'extensiones-pestanas',     'Belleza y estética', 'Eye',            15),
  (gen_random_uuid(), 'Lifting de pestañas',       'lifting-pestanas',         'Belleza y estética', 'Eye',            16),
  (gen_random_uuid(), 'Depilación con cera',       'depilacion-cera',          'Belleza y estética', 'Flame',          17),
  (gen_random_uuid(), 'Depilación láser',          'depilacion-laser',         'Belleza y estética', 'Zap',            18),
  (gen_random_uuid(), 'Maquillaje profesional',    'maquillaje-profesional',   'Belleza y estética', 'Brush',          19),
  (gen_random_uuid(), 'Maquillaje de novia',       'maquillaje-novia',         'Belleza y estética', 'Heart',          20),
  (gen_random_uuid(), 'Maquillaje de quinceañera', 'maquillaje-quinceanera',   'Belleza y estética', 'Sparkles',       21),
  (gen_random_uuid(), 'Tratamientos faciales',     'tratamientos-faciales',    'Belleza y estética', 'Sparkles',       22),
  (gen_random_uuid(), 'Limpieza facial',           'limpieza-facial',          'Belleza y estética', 'Droplet',        23),
  (gen_random_uuid(), 'Masajes relajantes',        'masajes-relajantes',       'Belleza y estética', 'Sparkles',       24),
  (gen_random_uuid(), 'Masajes terapéuticos',      'masajes-terapeuticos',     'Belleza y estética', 'HeartPulse',     25),
  (gen_random_uuid(), 'Masajes descontracturantes','masajes-descontracturantes','Belleza y estética', 'HeartPulse',     26),
  (gen_random_uuid(), 'Tratamientos corporales',   'tratamientos-corporales',  'Belleza y estética', 'Sparkles',       27),
  (gen_random_uuid(), 'Exfoliación corporal',      'exfoliacion-corporal',     'Belleza y estética', 'Droplet',        28),
  (gen_random_uuid(), 'Tatuajes',                  'tatuajes',                 'Belleza y estética', 'PenTool',        29),
  (gen_random_uuid(), 'Piercing',                  'piercing',                 'Belleza y estética', 'Sparkles',       30),

-- =====================================================
-- GRUPO: SALUD
-- =====================================================
  (gen_random_uuid(), 'Consulta médica general',   'consulta-medica-general',  'Salud', 'Stethoscope',            1),
  (gen_random_uuid(), 'Consulta pediátrica',       'consulta-pediatrica',      'Salud', 'Baby',                   2),
  (gen_random_uuid(), 'Consulta ginecológica',     'consulta-ginecologica',    'Salud', 'Heart',                  3),
  (gen_random_uuid(), 'Consulta cardiológica',     'consulta-cardiologica',    'Salud', 'HeartPulse',             4),
  (gen_random_uuid(), 'Consulta dermatológica',    'consulta-dermatologica',   'Salud', 'Sparkles',               5),
  (gen_random_uuid(), 'Consulta psicológica',      'consulta-psicologica',     'Salud', 'Brain',                  6),
  (gen_random_uuid(), 'Consulta nutricional',      'consulta-nutricional',     'Salud', 'Apple',                  7),
  (gen_random_uuid(), 'Odontología general',       'odontologia-general',      'Salud', 'Smile',                  8),
  (gen_random_uuid(), 'Ortodoncia',                'ortodoncia',               'Salud', 'Smile',                  9),
  (gen_random_uuid(), 'Implantes dentales',        'implantes-dentales',       'Salud', 'Smile',                 10),
  (gen_random_uuid(), 'Blanqueamiento dental',     'blanqueamiento-dental',    'Salud', 'Sparkles',              11),
  (gen_random_uuid(), 'Endodoncia',                'endodoncia',               'Salud', 'Smile',                 12),
  (gen_random_uuid(), 'Análisis clínicos',         'analisis-clinicos',        'Salud', 'FlaskConical',          13),
  (gen_random_uuid(), 'Rayos X',                   'rayos-x',                  'Salud', 'Scan',                  14),
  (gen_random_uuid(), 'Ultrasonido',               'ultrasonido',              'Salud', 'Scan',                  15),
  (gen_random_uuid(), 'Electrocardiograma',        'electrocardiograma',       'Salud', 'HeartPulse',            16),
  (gen_random_uuid(), 'Fisioterapia',              'fisioterapia',             'Salud', 'Activity',              17),
  (gen_random_uuid(), 'Rehabilitación',            'rehabilitacion',           'Salud', 'Activity',              18),
  (gen_random_uuid(), 'Terapia ocupacional',       'terapia-ocupacional',      'Salud', 'Activity',              19),
  (gen_random_uuid(), 'Vacunación',                'vacunacion',               'Salud', 'Syringe',               20),
  (gen_random_uuid(), 'Inyecciones',               'inyecciones',              'Salud', 'Syringe',               21),
  (gen_random_uuid(), 'Curas y suturas',           'curas-suturas',            'Salud', 'Bandage',               22),
  (gen_random_uuid(), 'Enfermería a domicilio',    'enfermeria-domicilio',     'Salud', 'HeartPulse',            23),
  (gen_random_uuid(), 'Consulta veterinaria',      'consulta-veterinaria',     'Salud', 'Dog',                   24),
  (gen_random_uuid(), 'Vacunación de mascotas',    'vacunacion-mascotas',      'Salud', 'Dog',                   25),
  (gen_random_uuid(), 'Peluquería canina',         'peluqueria-canina',        'Salud', 'Dog',                   26),
  (gen_random_uuid(), 'Baño de mascotas',          'bano-mascotas',            'Salud', 'Droplet',               27),

-- =====================================================
-- GRUPO: HOGAR Y OFICIOS
-- =====================================================
  (gen_random_uuid(), 'Electricidad',              'electricidad',             'Hogar y oficios', 'Zap',            1),
  (gen_random_uuid(), 'Plomería',                  'plomeria',                 'Hogar y oficios', 'Droplet',        2),
  (gen_random_uuid(), 'Carpintería',               'carpinteria',              'Hogar y oficios', 'Hammer',         3),
  (gen_random_uuid(), 'Ebanistería',               'ebanisteria',              'Hogar y oficios', 'Hammer',         4),
  (gen_random_uuid(), 'Albañilería',               'albanileria',              'Hogar y oficios', 'Hammer',         5),
  (gen_random_uuid(), 'Pintura de interiores',     'pintura-interiores',       'Hogar y oficios', 'PaintBucket',    6),
  (gen_random_uuid(), 'Pintura de exteriores',     'pintura-exteriores',       'Hogar y oficios', 'PaintBucket',    7),
  (gen_random_uuid(), 'Cerrajería',                'cerrajeria',               'Hogar y oficios', 'Key',            8),
  (gen_random_uuid(), 'Herrería',                  'herreria',                 'Hogar y oficios', 'Hammer',         9),
  (gen_random_uuid(), 'Cristalería',               'cristaleria',              'Hogar y oficios', 'Square',        10),
  (gen_random_uuid(), 'Climatización',             'climatizacion',            'Hogar y oficios', 'Wind',          11),
  (gen_random_uuid(), 'Instalación de aires',      'instalacion-aires',        'Hogar y oficios', 'Wind',          12),
  (gen_random_uuid(), 'Reparación de aires',       'reparacion-aires',         'Hogar y oficios', 'Wind',          13),
  (gen_random_uuid(), 'Limpieza del hogar',        'limpieza-hogar',           'Hogar y oficios', 'SprayCan',      14),
  (gen_random_uuid(), 'Limpieza profunda',         'limpieza-profunda',        'Hogar y oficios', 'SprayCan',      15),
  (gen_random_uuid(), 'Limpieza de oficinas',      'limpieza-oficinas',        'Hogar y oficios', 'SprayCan',      16),
  (gen_random_uuid(), 'Jardinería',                'jardineria',               'Hogar y oficios', 'Flower2',       17),
  (gen_random_uuid(), 'Poda de árboles',           'poda-arboles',             'Hogar y oficios', 'TreePine',      18),
  (gen_random_uuid(), 'Fumigación',                'fumigacion',               'Hogar y oficios', 'Bug',           19),
  (gen_random_uuid(), 'Mudanzas',                  'mudanzas-servicio',        'Hogar y oficios', 'Truck',         20),
  (gen_random_uuid(), 'Montaje de muebles',        'montaje-muebles',          'Hogar y oficios', 'Hammer',        21),

-- =====================================================
-- GRUPO: AUTOMOTRIZ
-- =====================================================
  (gen_random_uuid(), 'Mecánica general',          'mecanica-general',         'Automotriz', 'Wrench',             1),
  (gen_random_uuid(), 'Cambio de aceite',          'cambio-aceite',            'Automotriz', 'Droplet',            2),
  (gen_random_uuid(), 'Alineación y balanceo',     'alineacion-balanceo',      'Automotriz', 'CircleDot',          3),
  (gen_random_uuid(), 'Frenos',                    'frenos',                   'Automotriz', 'CircleStop',         4),
  (gen_random_uuid(), 'Suspensión',                'suspension',               'Automotriz', 'Activity',           5),
  (gen_random_uuid(), 'Electricidad automotriz',   'electricidad-automotriz',  'Automotriz', 'Zap',                6),
  (gen_random_uuid(), 'Diagnóstico computarizado', 'diagnostico-computarizado','Automotriz', 'Scan',               7),
  (gen_random_uuid(), 'Lavado de autos',           'lavado-autos',             'Automotriz', 'Droplet',            8),
  (gen_random_uuid(), 'Lavado premium',            'lavado-premium',           'Automotriz', 'Sparkles',           9),
  (gen_random_uuid(), 'Pulido y encerado',         'pulido-encerado',          'Automotriz', 'Sparkles',          10),
  (gen_random_uuid(), 'Tapicería automotriz',      'tapiceria-automotriz',     'Automotriz', 'Armchair',          11),
  (gen_random_uuid(), 'Vidrios y parabrisas',      'vidrios-parabrisas',       'Automotriz', 'Square',            12),
  (gen_random_uuid(), 'Grúa y auxilio',            'grua-auxilio',             'Automotriz', 'Truck',             13),

-- =====================================================
-- GRUPO: TECNOLOGÍA
-- =====================================================
  (gen_random_uuid(), 'Reparación de móviles',     'reparacion-moviles',       'Tecnología', 'Smartphone',         1),
  (gen_random_uuid(), 'Cambio de pantalla',        'cambio-pantalla',          'Tecnología', 'Smartphone',         2),
  (gen_random_uuid(), 'Reparación de PC',          'reparacion-pc',            'Tecnología', 'Laptop',             3),
  (gen_random_uuid(), 'Reparación de laptops',     'reparacion-laptops',       'Tecnología', 'Laptop',             4),
  (gen_random_uuid(), 'Formateo e instalación',    'formateo-instalacion',     'Tecnología', 'HardDrive',          5),
  (gen_random_uuid(), 'Instalación de software',   'instalacion-software',     'Tecnología', 'Download',           6),
  (gen_random_uuid(), 'Eliminación de virus',      'eliminacion-virus',        'Tecnología', 'ShieldCheck',        7),
  (gen_random_uuid(), 'Recuperación de datos',     'recuperacion-datos',       'Tecnología', 'HardDrive',          8),
  (gen_random_uuid(), 'Redes y WiFi',              'redes-wifi',               'Tecnología', 'Wifi',               9),
  (gen_random_uuid(), 'Instalación de cámaras',    'instalacion-camaras',      'Tecnología', 'Camera',            10),
  (gen_random_uuid(), 'Soporte técnico remoto',    'soporte-tecnico-remoto',   'Tecnología', 'Monitor',           11),
  (gen_random_uuid(), 'Configuración de equipos',  'configuracion-equipos',    'Tecnología', 'Settings',          12),

-- =====================================================
-- GRUPO: EDUCACIÓN
-- =====================================================
  (gen_random_uuid(), 'Clases de matemáticas',     'clases-matematicas',       'Educación', 'Calculator',         1),
  (gen_random_uuid(), 'Clases de inglés',          'clases-ingles',            'Educación', 'Languages',          2),
  (gen_random_uuid(), 'Clases de francés',         'clases-frances',           'Educación', 'Languages',          3),
  (gen_random_uuid(), 'Clases de otros idiomas',   'clases-otros-idiomas',     'Educación', 'Languages',          4),
  (gen_random_uuid(), 'Clases de música',          'clases-musica',            'Educación', 'Music',              5),
  (gen_random_uuid(), 'Clases de guitarra',        'clases-guitarra',          'Educación', 'Guitar',             6),
  (gen_random_uuid(), 'Clases de piano',           'clases-piano',             'Educación', 'Music',              7),
  (gen_random_uuid(), 'Clases de canto',           'clases-canto',             'Educación', 'Mic',                8),
  (gen_random_uuid(), 'Clases de baile',           'clases-baile',             'Educación', 'Music',              9),
  (gen_random_uuid(), 'Clases de arte',            'clases-arte',              'Educación', 'Palette',           10),
  (gen_random_uuid(), 'Clases de dibujo',          'clases-dibujo',            'Educación', 'PenTool',           11),
  (gen_random_uuid(), 'Clases de fotografía',      'clases-fotografia',        'Educación', 'Camera',            12),
  (gen_random_uuid(), 'Refuerzo escolar',          'refuerzo-escolar',         'Educación', 'BookOpen',          13),
  (gen_random_uuid(), 'Preparación de exámenes',   'preparacion-examenes',     'Educación', 'BookOpen',          14),
  (gen_random_uuid(), 'Clases de cocina',          'clases-cocina',            'Educación', 'ChefHat',           15),
  (gen_random_uuid(), 'Clases de informática',     'clases-informatica',       'Educación', 'Monitor',           16),
  (gen_random_uuid(), 'Clases de yoga',            'clases-yoga',              'Educación', 'Activity',          17),
  (gen_random_uuid(), 'Entrenamiento personal',    'entrenamiento-personal',   'Educación', 'Dumbbell',          18),
  (gen_random_uuid(), 'Clases de manejo',          'clases-manejo',            'Educación', 'Car',               19),

-- =====================================================
-- GRUPO: PROFESIONALES
-- =====================================================
  (gen_random_uuid(), 'Contabilidad',              'contabilidad',             'Profesionales', 'Calculator',      1),
  (gen_random_uuid(), 'Asesoría fiscal',           'asesoria-fiscal',          'Profesionales', 'Calculator',      2),
  (gen_random_uuid(), 'Asesoría legal',            'asesoria-legal',           'Profesionales', 'Scale',           3),
  (gen_random_uuid(), 'Notaría',                   'notaria',                  'Profesionales', 'FileText',        4),
  (gen_random_uuid(), 'Consultoría empresarial',   'consultoria-empresarial',  'Profesionales', 'Briefcase',       5),
  (gen_random_uuid(), 'Marketing digital',         'marketing-digital-serv',   'Profesionales', 'TrendingUp',      6),
  (gen_random_uuid(), 'Diseño gráfico',            'diseno-grafico-serv',      'Profesionales', 'Palette',         7),
  (gen_random_uuid(), 'Diseño web',                'diseno-web',               'Profesionales', 'Monitor',         8),
  (gen_random_uuid(), 'Community manager',         'community-manager',        'Profesionales', 'Megaphone',       9),
  (gen_random_uuid(), 'Fotografía profesional',    'fotografia-profesional',   'Profesionales', 'Camera',         10),
  (gen_random_uuid(), 'Fotografía de eventos',     'fotografia-eventos',       'Profesionales', 'Camera',         11),
  (gen_random_uuid(), 'Video y edición',           'video-edicion',            'Profesionales', 'Video',          12),
  (gen_random_uuid(), 'Traducción',                'traduccion',               'Profesionales', 'Languages',      13),
  (gen_random_uuid(), 'Redacción de contenido',    'redaccion-contenido',      'Profesionales', 'PenTool',        14),

-- =====================================================
-- GRUPO: EVENTOS Y ENTRETENIMIENTO
-- =====================================================
  (gen_random_uuid(), 'Catering para eventos',     'catering-eventos',         'Eventos', 'ChefHat',             1),
  (gen_random_uuid(), 'Decoración de eventos',     'decoracion-eventos',       'Eventos', 'PartyPopper',         2),
  (gen_random_uuid(), 'Decoración de bodas',       'decoracion-bodas',         'Eventos', 'Heart',               3),
  (gen_random_uuid(), 'Decoración de cumpleaños',  'decoracion-cumpleanos',    'Eventos', 'Cake',                4),
  (gen_random_uuid(), 'Animación infantil',        'animacion-infantil',       'Eventos', 'Baby',                5),
  (gen_random_uuid(), 'Payasos',                   'payasos',                  'Eventos', 'Smile',               6),
  (gen_random_uuid(), 'DJ y sonido',               'dj-sonido',                'Eventos', 'Music',               7),
  (gen_random_uuid(), 'Música en vivo',            'musica-vivo',              'Eventos', 'Music',               8),
  (gen_random_uuid(), 'Alquiler de local',         'alquiler-local',           'Eventos', 'Building',            9),
  (gen_random_uuid(), 'Alquiler de mobiliario',    'alquiler-mobiliario',      'Eventos', 'Armchair',           10),
  (gen_random_uuid(), 'Alquiler de equipos',       'alquiler-equipos',         'Eventos', 'Speaker',            11),
  (gen_random_uuid(), 'Wedding planner',           'wedding-planner',          'Eventos', 'Heart',              12),
  (gen_random_uuid(), 'Bartenders',                'bartenders',               'Eventos', 'Martini',            13),
  (gen_random_uuid(), 'Maestro de ceremonias',     'maestro-ceremonias',       'Eventos', 'Mic',                14),

-- =====================================================
-- GRUPO: TRANSPORTE Y TURISMO
-- =====================================================
  (gen_random_uuid(), 'Transporte de carga',       'transporte-carga',         'Transporte y turismo', 'Truck',      1),
  (gen_random_uuid(), 'Transporte de pasajeros',   'transporte-pasajeros',     'Transporte y turismo', 'Car',        2),
  (gen_random_uuid(), 'Alquiler de autos',         'alquiler-autos-serv',      'Transporte y turismo', 'Car',        3),
  (gen_random_uuid(), 'Chofer profesional',        'chofer-profesional',       'Transporte y turismo', 'User',       4),
  (gen_random_uuid(), 'Traslado al aeropuerto',    'traslado-aeropuerto',      'Transporte y turismo', 'Plane',      5),
  (gen_random_uuid(), 'Tours guiados',             'tours-guiados',            'Transporte y turismo', 'MapPin',     6),
  (gen_random_uuid(), 'Tours en autos clásicos',   'tours-autos-clasicos',     'Transporte y turismo', 'Car',        7),
  (gen_random_uuid(), 'Excursiones',               'excursiones',              'Transporte y turismo', 'Mountain',   8),
  (gen_random_uuid(), 'Guía turístico',            'guia-turistico',           'Transporte y turismo', 'MapPin',     9),
  (gen_random_uuid(), 'Mensajería y delivery',     'mensajeria-delivery',      'Transporte y turismo', 'Package',   10),

-- =====================================================
-- GRUPO: OTROS
-- =====================================================
  (gen_random_uuid(), 'Costura y arreglos',        'costura-arreglos',         'Otros', 'Scissors',              1),
  (gen_random_uuid(), 'Sastrería',                 'sastreria',                'Otros', 'Scissors',              2),
  (gen_random_uuid(), 'Zapatería',                 'zapateria',                'Otros', 'Footprints',            3),
  (gen_random_uuid(), 'Relojería',                 'relojeria',                'Otros', 'Watch',                 4),
  (gen_random_uuid(), 'Joyero',                    'joyero',                   'Otros', 'Gem',                   5),
  (gen_random_uuid(), 'Encuadernación',            'encuadernacion',           'Otros', 'Book',                  6),
  (gen_random_uuid(), 'Impresión',                 'impresion',                'Otros', 'Printer',               7),
  (gen_random_uuid(), 'Publicidad',                'publicidad-serv',          'Otros', 'Megaphone',             8),
  (gen_random_uuid(), 'Serigrafía',                'serigrafia',               'Otros', 'Printer',               9),
  (gen_random_uuid(), 'Rotulación',                'rotulacion',               'Otros', 'PenTool',              10),
  (gen_random_uuid(), 'Instalación de redes',      'instalacion-redes',        'Otros', 'Wifi',                 11),
  (gen_random_uuid(), 'Cerrajería automotriz',     'cerrajeria-automotriz',    'Otros', 'Key',                  12);