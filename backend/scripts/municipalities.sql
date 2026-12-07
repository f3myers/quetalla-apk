INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Consolación del Sur', 'consolacion-del-sur'),
    ('Guane',               'guane'),
    ('La Palma',            'la-palma'),
    ('Los Palacios',        'los-palacios'),
    ('Sandino',             'sandino'),
    ('San Juan y Martínez', 'san-juan-y-martinez'),
    ('San Luis',            'san-luis'),
    ('Mantua',              'mantua'),
    ('Pinar del Río',       'pinar-del-rio'),
    ('Minas de Matahambre', 'minas-de-matahambre'),
    ('Viñales',             'vinales')
) AS m(nombre, slug)
WHERE p.slug = 'pinar-del-rio';

-- =====================================================
-- MUNICIPIOS DE ARTEMISA
-- 11 municipios (división vigente desde 2011)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Bahía Honda',             'bahia-honda'),
    ('Mariel',                  'mariel'),
    ('Guanajay',                'guanajay'),
    ('Caimito',                 'caimito'),
    ('Bauta',                   'bauta'),
    ('San Antonio de los Baños','san-antonio-de-los-banos'),
    ('Güira de Melena',         'guira-de-melena'),
    ('Alquízar',                'alquizar'),
    ('Artemisa',                'artemisa'),
    ('Candelaria',              'candelaria'),
    ('San Cristóbal',           'san-cristobal')
) AS m(nombre, slug)
WHERE p.slug = 'artemisa';

-- =====================================================
-- MUNICIPIOS DE LA HABANA
-- 15 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Arroyo Naranjo',       'arroyo-naranjo'),
    ('Boyeros',              'boyeros'),
    ('Centro Habana',        'centro-habana'),
    ('Cerro',                'cerro'),
    ('Cotorro',              'cotorro'),
    ('Diez de Octubre',      'diez-de-octubre'),
    ('Guanabacoa',           'guanabacoa'),
    ('La Habana del Este',   'la-habana-del-este'),
    ('La Habana Vieja',      'la-habana-vieja'),
    ('La Lisa',              'la-lisa'),
    ('Marianao',             'marianao'),
    ('Playa',                'playa'),
    ('Plaza de la Revolución','plaza-de-la-revolucion'),
    ('Regla',                'regla'),
    ('San Miguel del Padrón','san-miguel-del-padron')
) AS m(nombre, slug)
WHERE p.slug = 'la-habana';

-- =====================================================
-- MUNICIPIOS DE MAYABEQUE
-- 11 municipios (división vigente desde 2011)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Bejucal',                'bejucal'),
    ('San José de las Lajas',  'san-jose-de-las-lajas'),
    ('Jaruco',                 'jaruco'),
    ('Santa Cruz del Norte',   'santa-cruz-del-norte'),
    ('Madruga',                'madruga'),
    ('Nueva Paz',              'nueva-paz'),
    ('San Nicolás',            'san-nicolas'),
    ('Güines',                 'guines'),
    ('Melena del Sur',         'melena-del-sur'),
    ('Batabanó',               'batabano'),
    ('Quivicán',               'quivican')
) AS m(nombre, slug)
WHERE p.slug = 'mayabeque';

-- =====================================================
-- MUNICIPIOS DE MATANZAS
-- 13 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Calimete',           'calimete'),
    ('Cárdenas',           'cardenas'),
    ('Ciénaga de Zapata',  'cienaga-de-zapata'),
    ('Colón',              'colon'),
    ('Jagüey Grande',      'jaguey-grande'),
    ('Jovellanos',         'jovellanos'),
    ('Limonar',            'limonar'),
    ('Los Arabos',         'los-arabos'),
    ('Martí',              'marti'),
    ('Matanzas',           'matanzas'),
    ('Pedro Betancourt',   'pedro-betancourt'),
    ('Perico',             'perico'),
    ('Unión de Reyes',     'union-de-reyes')
) AS m(nombre, slug)
WHERE p.slug = 'matanzas';

-- =====================================================
-- MUNICIPIOS DE VILLA CLARA
-- 13 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Caibarién',           'caibarien'),
    ('Camajuaní',           'camajuani'),
    ('Cifuentes',           'cifuentes'),
    ('Corralillo',          'corralillo'),
    ('Encrucijada',         'encrucijada'),
    ('Manicaragua',         'manicaragua'),
    ('Placetas',            'placetas'),
    ('Quemado de Güines',   'quemado-de-guines'),
    ('Ranchuelo',           'ranchuelo'),
    ('Remedios',            'remedios'),
    ('Sagua la Grande',     'sagua-la-grande'),
    ('Santa Clara',         'santa-clara'),
    ('Santo Domingo',       'santo-domingo')
) AS m(nombre, slug)
WHERE p.slug = 'villa-clara';

-- =====================================================
-- MUNICIPIOS DE CIENFUEGOS
-- 8 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Abreus',               'abreus'),
    ('Aguada de Pasajeros',  'aguada-de-pasajeros'),
    ('Cienfuegos',           'cienfuegos'),
    ('Cruces',               'cruces'),
    ('Cumanayagua',          'cumanayagua'),
    ('Lajas',                'lajas'),
    ('Palmira',              'palmira'),
    ('Rodas',                'rodas')
) AS m(nombre, slug)
WHERE p.slug = 'cienfuegos';

-- =====================================================
-- MUNICIPIOS DE SANCTI SPÍRITUS
-- 8 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Cabaiguán',      'cabaiguan'),
    ('Fomento',        'fomento'),
    ('Jatibonico',     'jatibonico'),
    ('La Sierpe',      'la-sierpe'),
    ('Sancti Spíritus','sancti-spiritus'),
    ('Taguasco',       'taguasco'),
    ('Trinidad',       'trinidad'),
    ('Yaguajay',       'yaguajay')
) AS m(nombre, slug)
WHERE p.slug = 'sancti-spiritus';

-- =====================================================
-- MUNICIPIOS DE CIEGO DE ÁVILA
-- 10 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Baraguá',           'baragua'),
    ('Bolivia',           'bolivia'),
    ('Chambas',           'chambas'),
    ('Ciego de Ávila',    'ciego-de-avila'),
    ('Ciro Redondo',      'ciro-redondo'),
    ('Florencia',         'florencia'),
    ('Majagua',           'majagua'),
    ('Morón',             'moron'),
    ('Primero de Enero',  'primero-de-enero'),
    ('Venezuela',         'venezuela')
) AS m(nombre, slug)
WHERE p.slug = 'ciego-de-avila';

-- =====================================================
-- MUNICIPIOS DE CAMAGÜEY
-- 13 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Camagüey',                 'camaguey'),
    ('Carlos Manuel de Céspedes','carlos-manuel-de-cespedes'),
    ('Esmeralda',                'esmeralda'),
    ('Florida',                  'florida'),
    ('Guáimaro',                 'guaimaro'),
    ('Jimaguayú',                'jimaguayu'),
    ('Minas',                    'minas'),
    ('Najasa',                   'najasa'),
    ('Nuevitas',                 'nuevitas'),
    ('Santa Cruz del Sur',       'santa-cruz-del-sur'),
    ('Sibanicú',                 'sibanicu'),
    ('Sierra de Cubitas',        'sierra-de-cubitas'),
    ('Vertientes',               'vertientes')
) AS m(nombre, slug)
WHERE p.slug = 'camaguey';

-- =====================================================
-- MUNICIPIOS DE LAS TUNAS
-- 8 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Amancio',             'amancio'),
    ('Colombia',            'colombia'),
    ('Jesús Menéndez',      'jesus-menendez'),
    ('Jobabo',              'jobabo'),
    ('Las Tunas',           'las-tunas'),
    ('Majibacoa',           'majibacoa'),
    ('Manatí',              'manati'),
    ('Puerto Padre',        'puerto-padre')
) AS m(nombre, slug)
WHERE p.slug = 'las-tunas';

-- =====================================================
-- MUNICIPIOS DE HOLGUÍN
-- 14 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Gibara',         'gibara'),
    ('Rafael Freyre',  'rafael-freyre'),
    ('Banes',          'banes'),
    ('Antilla',        'antilla'),
    ('Báguanos',       'baguanos'),
    ('Holguín',        'holguin'),
    ('Calixto García', 'calixto-garcia'),
    ('Cacocum',        'cacocum'),
    ('Urbano Noris',   'urbano-noris'),
    ('Cueto',          'cueto'),
    ('Mayarí',         'mayari'),
    ('Frank País',     'frank-pais'),
    ('Sagua de Tánamo','sagua-de-tanamo'),
    ('Moa',            'moa')
) AS m(nombre, slug)
WHERE p.slug = 'holguin';

-- =====================================================
-- MUNICIPIOS DE GRANMA
-- 13 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Río Cauto',          'rio-cauto'),
    ('Cauto Cristo',       'cauto-cristo'),
    ('Jiguaní',            'jiguani'),
    ('Bayamo',             'bayamo'),
    ('Yara',               'yara'),
    ('Manzanillo',         'manzanillo'),
    ('Campechuela',        'campechuela'),
    ('Media Luna',         'media-luna'),
    ('Niquero',            'niquero'),
    ('Pilón',              'pilon'),
    ('Bartolomé Masó',     'bartolome-maso'),
    ('Buey Arriba',        'buey-arriba'),
    ('Guisa',              'guisa')
) AS m(nombre, slug)
WHERE p.slug = 'granma';

-- =====================================================
-- MUNICIPIOS DE SANTIAGO DE CUBA
-- 9 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Contramaestre',   'contramaestre'),
    ('Guamá',           'guama'),
    ('Mella',           'mella'),
    ('Palma Soriano',   'palma-soriano'),
    ('San Luis',        'san-luis'),
    ('Segundo Frente',  'segundo-frente'),
    ('Santiago de Cuba','santiago-de-cuba'),
    ('Songo-La Maya',   'songo-la-maya'),
    ('Tercer Frente',   'tercer-frente')
) AS m(nombre, slug)
WHERE p.slug = 'santiago-de-cuba';

-- =====================================================
-- MUNICIPIOS DE GUANTÁNAMO
-- 10 municipios (división vigente)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('El Salvador',         'el-salvador'),
    ('Manuel Tames',        'manuel-tames'),
    ('Yateras',             'yateras'),
    ('Baracoa',             'baracoa'),
    ('Maisí',               'maisi'),
    ('Imías',               'imias'),
    ('San Antonio del Sur', 'san-antonio-del-sur'),
    ('Caimanera',           'caimanera'),
    ('Guantánamo',          'guantanamo'),
    ('Niceto Pérez',        'niceto-perez')
) AS m(nombre, slug)
WHERE p.slug = 'guantanamo';

-- =====================================================
-- MUNICIPIO ESPECIAL ISLA DE LA JUVENTUD
-- 1 municipio (municipio especial, no pertenece a ninguna provincia)
-- =====================================================

INSERT INTO municipio (idmunicipio, nombre, slug, provinciaidprovincia)
SELECT gen_random_uuid(), m.nombre, m.slug, p.idprovincia
FROM provincia p
CROSS JOIN (
  VALUES
    ('Isla de la Juventud', 'isla-de-la-juventud')
) AS m(nombre, slug)
WHERE p.slug = 'isla-de-la-juventud';