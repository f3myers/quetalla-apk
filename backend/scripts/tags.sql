-- =====================================================
-- ETIQUETAS — QuéTalla
-- 158 etiquetas para negocios y eventos
-- =====================================================

-- =====================================================
-- BLOQUE 1: ETIQUETAS PRINCIPALES (50)
-- =====================================================

INSERT INTO etiqueta (idetiqueta, nombreetiqueta, slug) VALUES

-- ---------- COMIDA ----------
  (gen_random_uuid(), 'Vegano',              'vegano'),
  (gen_random_uuid(), 'Vegetariano',         'vegetariano'),
  (gen_random_uuid(), 'Sin gluten',          'sin-gluten'),
  (gen_random_uuid(), 'Comida criolla',      'comida-criolla'),
  (gen_random_uuid(), 'Comida italiana',     'comida-italiana'),
  (gen_random_uuid(), 'Comida mexicana',     'comida-mexicana'),
  (gen_random_uuid(), 'Comida asiática',     'comida-asiatica'),
  (gen_random_uuid(), 'Mariscos',            'mariscos'),
  (gen_random_uuid(), 'Parrillada',          'parrillada'),
  (gen_random_uuid(), 'Postres',             'postres'),

-- ---------- AMBIENTE ----------
  (gen_random_uuid(), 'Romántico',           'romantico'),
  (gen_random_uuid(), 'Familiar',            'familiar'),
  (gen_random_uuid(), 'Para grupos',         'para-grupos'),
  (gen_random_uuid(), 'Tranquilo',           'tranquilo'),
  (gen_random_uuid(), 'Ambiente juvenil',    'ambiente-juvenil'),
  (gen_random_uuid(), 'Vista al mar',        'vista-al-mar'),
  (gen_random_uuid(), 'Al aire libre',       'al-aire-libre'),
  (gen_random_uuid(), 'Pet friendly',        'pet-friendly'),

-- ---------- PÚBLICO ----------
  (gen_random_uuid(), 'Para niños',          'para-ninos'),
  (gen_random_uuid(), 'Para adultos',        'para-adultos'),
  (gen_random_uuid(), 'Apto para turistas',  'apto-turistas'),
  (gen_random_uuid(), 'Local',               'local'),

-- ---------- CALIDAD ----------
  (gen_random_uuid(), 'Recomendado',         'recomendado'),
  (gen_random_uuid(), 'Nuevo',               'nuevo'),
  (gen_random_uuid(), 'Popular',             'popular'),
  (gen_random_uuid(), 'Económico',           'economico'),
  (gen_random_uuid(), 'Premium',             'premium'),
  (gen_random_uuid(), 'Hecho a mano',        'hecho-a-mano'),
  (gen_random_uuid(), 'Artesanal',           'artesanal'),

-- ---------- EVENTOS ----------
  (gen_random_uuid(), 'Concierto',           'concierto'),
  (gen_random_uuid(), 'Feria',               'feria'),
  (gen_random_uuid(), 'Festival',            'festival'),
  (gen_random_uuid(), 'Exposición',          'exposicion'),
  (gen_random_uuid(), 'Taller',              'taller'),
  (gen_random_uuid(), 'Conferencia',         'conferencia'),
  (gen_random_uuid(), 'Deportivo',           'deportivo'),
  (gen_random_uuid(), 'Cultural',            'cultural'),
  (gen_random_uuid(), 'Gratis',              'gratis'),
  (gen_random_uuid(), 'Nocturno',            'nocturno'),

-- ---------- SERVICIOS ----------
  (gen_random_uuid(), 'A domicilio',         'a-domicilio'),
  (gen_random_uuid(), 'Online',              'online'),
  (gen_random_uuid(), 'Urgente',             'urgente'),
  (gen_random_uuid(), 'Personalizado',       'personalizado'),
  (gen_random_uuid(), 'Profesional',         'profesional'),
  (gen_random_uuid(), 'Express',             'express'),

-- ---------- ESPECIALES ----------
  (gen_random_uuid(), 'Oferta',              'oferta'),
  (gen_random_uuid(), 'Novedad',             'novedad'),
  (gen_random_uuid(), 'Exclusivo',           'exclusivo'),
  (gen_random_uuid(), 'Verificado',          'verificado'),
  (gen_random_uuid(), 'Sostenible',          'sostenible');

-- =====================================================
-- BLOQUE 2: ETIQUETAS ADICIONALES (108)
-- =====================================================

INSERT INTO etiqueta (idetiqueta, nombreetiqueta, slug) VALUES

-- ---------- COMIDA Y BEBIDA ----------
  (gen_random_uuid(), 'Café de especialidad',  'cafe-especialidad'),
  (gen_random_uuid(), 'Repostería',            'reposteria'),
  (gen_random_uuid(), 'Pan artesanal',         'pan-artesanal'),
  (gen_random_uuid(), 'Cerveza artesanal',     'cerveza-artesanal'),
  (gen_random_uuid(), 'Coctelería',            'cocteleria'),
  (gen_random_uuid(), 'Vinos',                 'vinos'),
  (gen_random_uuid(), 'Tapas',                 'tapas'),
  (gen_random_uuid(), 'Brunch',                'brunch'),
  (gen_random_uuid(), 'Desayunos',             'desayunos'),
  (gen_random_uuid(), 'Buffet',                'buffet'),
  (gen_random_uuid(), 'Pizza artesanal',       'pizza-artesanal'),
  (gen_random_uuid(), 'Sushi',                 'sushi'),
  (gen_random_uuid(), 'Barbacoa',              'barbacoa'),
  (gen_random_uuid(), 'Comida rápida',         'comida-rapida-tag'),
  (gen_random_uuid(), 'Sin azúcar',            'sin-azucar'),
  (gen_random_uuid(), 'Orgánico',              'organico'),

-- ---------- COMPRAS ----------
  (gen_random_uuid(), 'Moda',                  'moda'),
  (gen_random_uuid(), 'Vintage',               'vintage'),
  (gen_random_uuid(), 'Segunda mano',          'segunda-mano'),
  (gen_random_uuid(), 'Diseño cubano',         'diseno-cubano'),
  (gen_random_uuid(), 'Importado',             'importado'),
  (gen_random_uuid(), 'Nacional',              'nacional'),
  (gen_random_uuid(), 'En oferta',             'en-oferta'),
  (gen_random_uuid(), 'Liquidación',           'liquidacion'),
  (gen_random_uuid(), 'Nuevo en tienda',       'nuevo-en-tienda'),
  (gen_random_uuid(), 'Edición limitada',      'edicion-limitada'),

-- ---------- SALUD Y BIENESTAR ----------
  (gen_random_uuid(), 'Natural',               'natural'),
  (gen_random_uuid(), 'Holístico',             'holistico'),
  (gen_random_uuid(), 'Terapéutico',           'terapeutico'),
  (gen_random_uuid(), 'Preventivo',            'preventivo'),
  (gen_random_uuid(), 'Especializado',         'especializado'),
  (gen_random_uuid(), 'Certificado',           'certificado'),
  (gen_random_uuid(), 'Yoga',                  'yoga'),
  (gen_random_uuid(), 'Meditación',            'meditacion'),
  (gen_random_uuid(), 'Pilates',               'pilates'),
  (gen_random_uuid(), 'Crossfit',              'crossfit'),
  (gen_random_uuid(), 'Entrenamiento personal', 'entrenamiento-personal'),

-- ---------- BELLEZA ----------
  (gen_random_uuid(), 'Novias',                'novias'),
  (gen_random_uuid(), 'Quinceañeras',          'quinceaneras'),
  (gen_random_uuid(), 'Coloración',            'coloracion'),
  (gen_random_uuid(), 'Extensiones',           'extensiones'),
  (gen_random_uuid(), 'Maquillaje profesional', 'maquillaje-profesional'),
  (gen_random_uuid(), 'Nail art',              'nail-art'),

-- ---------- EDUCACIÓN ----------
  (gen_random_uuid(), 'Idiomas',               'idiomas'),
  (gen_random_uuid(), 'Música',                'musica'),
  (gen_random_uuid(), 'Arte',                  'arte'),
  (gen_random_uuid(), 'Tecnología',            'tecnologia-tag'),
  (gen_random_uuid(), 'Negocios',              'negocios'),
  (gen_random_uuid(), 'Refuerzo escolar',      'refuerzo-escolar'),
  (gen_random_uuid(), 'Preparación exámenes',  'preparacion-examenes'),

-- ---------- TECNOLOGÍA ----------
  (gen_random_uuid(), 'Apple',                 'apple'),
  (gen_random_uuid(), 'Android',               'android'),
  (gen_random_uuid(), 'Windows',               'windows'),
  (gen_random_uuid(), 'Linux',                 'linux'),
  (gen_random_uuid(), 'Accesorios',            'accesorios'),
  (gen_random_uuid(), 'Reparación express',    'reparacion-express'),

-- ---------- HOGAR Y SERVICIOS ----------
  (gen_random_uuid(), 'Limpieza',              'limpieza'),
  (gen_random_uuid(), 'Jardinería',            'jardineria'),
  (gen_random_uuid(), 'Cerrajería',            'cerrajeria'),
  (gen_random_uuid(), 'Albañilería',           'albanileria'),
  (gen_random_uuid(), 'Herrería',              'herreria'),
  (gen_random_uuid(), 'Cristalería',           'cristaleria'),

-- ---------- EVENTOS ----------
  (gen_random_uuid(), 'Bodas',                 'bodas'),
  (gen_random_uuid(), 'Cumpleaños',            'cumpleanos'),
  (gen_random_uuid(), 'Bautizos',              'bautizos'),
  (gen_random_uuid(), 'Graduaciones',          'graduaciones'),
  (gen_random_uuid(), 'Corporativo',           'corporativo'),
  (gen_random_uuid(), 'Al aire libre',         'aire-libre-eventos'),
  (gen_random_uuid(), 'Familiar',              'familiar-eventos'),

-- ---------- TURISMO Y HOSPEDAJE ----------
  (gen_random_uuid(), 'Boutique',              'boutique'),
  (gen_random_uuid(), 'Económico',             'economico-hotel'),
  (gen_random_uuid(), 'Lujo',                  'lujo'),
  (gen_random_uuid(), 'Céntrico',              'centrico'),
  (gen_random_uuid(), 'Frente al mar',         'frente-al-mar'),
  (gen_random_uuid(), 'Histórico',             'historico'),
  (gen_random_uuid(), 'Casa particular',       'casa-particular'),
  (gen_random_uuid(), 'Bed and breakfast',     'bed-and-breakfast'),

-- ---------- TRANSPORTE ----------
  (gen_random_uuid(), 'Chofer profesional',    'chofer-profesional'),
  (gen_random_uuid(), 'Autos clásicos',        'autos-clasicos'),
  (gen_random_uuid(), 'Van/Minibus',           'van-minibus'),
  (gen_random_uuid(), 'Transfer aeropuerto',   'transfer-aeropuerto'),
  (gen_random_uuid(), 'Tours guiados',         'tours-guiados'),

-- ---------- PAGO Y ENVÍO ----------
  (gen_random_uuid(), 'Acepta MLC',            'acepta-mlc'),
  (gen_random_uuid(), 'Acepta USD',            'acepta-usd'),
  (gen_random_uuid(), 'Acepta Zelle',          'acepta-zelle'),
  (gen_random_uuid(), 'Acepta cripto',         'acepta-cripto'),
  (gen_random_uuid(), 'Envío gratis',          'envio-gratis-tag'),
  (gen_random_uuid(), 'Envío a todo Cuba',     'envio-todo-cuba'),
  (gen_random_uuid(), 'Envío internacional',   'envio-internacional-tag'),

-- ---------- PROMOCIONES ----------
  (gen_random_uuid(), '2x1',                   'dos-por-uno'),
  (gen_random_uuid(), 'Descuento',             'descuento'),
  (gen_random_uuid(), 'Happy hour',            'happy-hour'),
  (gen_random_uuid(), 'Programa de puntos',    'programa-puntos'),
  (gen_random_uuid(), 'Cliente frecuente',     'cliente-frecuente'),
  (gen_random_uuid(), 'Primera compra',        'primera-compra'),

-- ---------- GENERALES ----------
  (gen_random_uuid(), '24 horas',              'veinticuatro-horas'),
  (gen_random_uuid(), 'Sin cita',              'sin-cita'),
  (gen_random_uuid(), 'Reserva online',        'reserva-online'),
  (gen_random_uuid(), 'Atención en español',   'atencion-espanol'),
  (gen_random_uuid(), 'Atención en inglés',    'atencion-ingles'),
  (gen_random_uuid(), 'Familiar',              'familiar-general'),
  (gen_random_uuid(), 'Con historia',          'con-historia'),
  (gen_random_uuid(), 'Recién abierto',        'recien-abierto'),
  (gen_random_uuid(), 'Favorito local',        'favorito-local'),
  (gen_random_uuid(), 'Escondido',             'escondido'),
  (gen_random_uuid(), 'De moda',               'de-moda'),
  (gen_random_uuid(), 'Tradicional',           'tradicional'),
  (gen_random_uuid(), 'Innovador',             'innovador');