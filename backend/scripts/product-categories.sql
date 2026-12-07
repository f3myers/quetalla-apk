INSERT INTO categoriaProducto (idCategoriaProducto, nombreCategoriaProducto, slug, grupo, icono, orden) VALUES

-- =====================================================
-- GRUPO: MERCADO — Frescos
-- =====================================================
  (gen_random_uuid(), 'Frutas',                    'frutas',                     'Mercado',   'Apple',          1),
  (gen_random_uuid(), 'Vegetales y hortalizas',   'vegetales-hortalizas',       'Mercado',   'Carrot',         2),
  (gen_random_uuid(), 'Tubérculos y raíces',      'tuberculos-raices',          'Mercado',   'Carrot',         3),
  (gen_random_uuid(), 'Carnes rojas',             'carnes-rojas',               'Mercado',   'Beef',           4),
  (gen_random_uuid(), 'Carnes blancas y aves',    'carnes-blancas-aves',        'Mercado',   'Drumstick',      5),
  (gen_random_uuid(), 'Cerdo',                    'cerdo',                      'Mercado',   'Ham',            6),
  (gen_random_uuid(), 'Embutidos y fiambres',     'embutidos-fiambres',         'Mercado',   'Ham',            7),
  (gen_random_uuid(), 'Pescados',                 'pescados',                   'Mercado',   'Fish',           8),
  (gen_random_uuid(), 'Mariscos',                 'mariscos-producto',          'Mercado',   'Fish',           9),
  (gen_random_uuid(), 'Lácteos',                  'lacteos',                    'Mercado',   'Milk',          10),
  (gen_random_uuid(), 'Quesos',                   'quesos',                     'Mercado',   'Milk',          11),
  (gen_random_uuid(), 'Huevos',                   'huevos',                     'Mercado',   'Egg',           12),

-- =====================================================
-- GRUPO: MERCADO — Despensa
-- =====================================================
  (gen_random_uuid(), 'Arroz',                    'arroz',                      'Mercado',   'Wheat',         13),
  (gen_random_uuid(), 'Frijoles y legumbres',     'frijoles-legumbres',         'Mercado',   'Wheat',         14),
  (gen_random_uuid(), 'Granos y cereales',        'granos-cereales',            'Mercado',   'Wheat',         15),
  (gen_random_uuid(), 'Pastas',                   'pastas',                     'Mercado',   'Wheat',         16),
  (gen_random_uuid(), 'Harinas',                  'harinas',                    'Mercado',   'Wheat',         17),
  (gen_random_uuid(), 'Aceites y vinagres',       'aceites-vinagres',           'Mercado',   'Bottle',        18),
  (gen_random_uuid(), 'Salsas y condimentos',     'salsas-condimentos',         'Mercado',   'Soup',          19),
  (gen_random_uuid(), 'Especias',                 'especias',                   'Mercado',   'Soup',          20),
  (gen_random_uuid(), 'Conservas y enlatados',    'conservas-enlatados',        'Mercado',   'Package',       21),
  (gen_random_uuid(), 'Congelados',               'congelados',                 'Mercado',   'Snowflake',     22),
  (gen_random_uuid(), 'Panadería',                'panaderia-producto',         'Mercado',   'Croissant',     23),
  (gen_random_uuid(), 'Repostería',               'reposteria-producto',        'Mercado',   'Cake',          24),
  (gen_random_uuid(), 'Dulces y golosinas',       'dulces-golosinas',           'Mercado',   'Candy',         25),
  (gen_random_uuid(), 'Snacks',                   'snacks',                     'Mercado',   'Cookie',        26),
  (gen_random_uuid(), 'Helados',                  'helados',                    'Mercado',   'IceCream',      27),
  (gen_random_uuid(), 'Comida preparada',         'comida-preparada',           'Mercado',   'Utensils',      28),
  (gen_random_uuid(), 'Comida para llevar',       'comida-para-llevar',         'Mercado',   'Package',       29),

-- =====================================================
-- GRUPO: BEBIDAS
-- =====================================================
  (gen_random_uuid(), 'Agua',                     'agua',                       'Bebidas',   'GlassWater',    1),
  (gen_random_uuid(), 'Refrescos',                'refrescos',                  'Bebidas',   'CupSoda',       2),
  (gen_random_uuid(), 'Jugos y néctares',         'jugos-nectares',             'Bebidas',   'Citrus',        3),
  (gen_random_uuid(), 'Café',                     'cafe-producto',              'Bebidas',   'Coffee',        4),
  (gen_random_uuid(), 'Té e infusiones',          'te-infusiones',              'Bebidas',   'CupSoda',       5),
  (gen_random_uuid(), 'Bebidas energéticas',      'bebidas-energeticas',        'Bebidas',   'Zap',           6),
  (gen_random_uuid(), 'Cervezas',                 'cervezas-producto',          'Bebidas',   'Beer',          7),
  (gen_random_uuid(), 'Vinos',                    'vinos-producto',             'Bebidas',   'Wine',          8),
  (gen_random_uuid(), 'Ron',                      'ron',                        'Bebidas',   'Wine',          9),
  (gen_random_uuid(), 'Whisky',                   'whisky',                     'Bebidas',   'Wine',         10),
  (gen_random_uuid(), 'Vodka',                    'vodka',                      'Bebidas',   'Wine',         11),
  (gen_random_uuid(), 'Ginebra',                  'ginebra',                    'Bebidas',   'Wine',         12),
  (gen_random_uuid(), 'Tequila',                  'tequila',                    'Bebidas',   'Wine',         13),
  (gen_random_uuid(), 'Brandy y coñac',           'brandy-conac',               'Bebidas',   'Wine',         14),
  (gen_random_uuid(), 'Licores',                  'licores',                    'Bebidas',   'Wine',         15),
  (gen_random_uuid(), 'Cócteles preparados',      'cocteles-preparados',        'Bebidas',   'Martini',      16),
  (gen_random_uuid(), 'Bebidas sin alcohol',      'bebidas-sin-alcohol',        'Bebidas',   'GlassWater',   17),

-- =====================================================
-- GRUPO: MENÚ (restaurantes)
-- =====================================================
  (gen_random_uuid(), 'Entrantes',                'entrantes',                  'Menú',      'Salad',         1),
  (gen_random_uuid(), 'Aperitivos',               'aperitivos',                 'Menú',      'Cookie',        2),
  (gen_random_uuid(), 'Tapas',                    'tapas',                      'Menú',      'Utensils',      3),
  (gen_random_uuid(), 'Ensaladas',                'ensaladas',                  'Menú',      'Salad',         4),
  (gen_random_uuid(), 'Sopas y cremas',           'sopas-cremas',               'Menú',      'Soup',          5),
  (gen_random_uuid(), 'Bocadillos y sándwiches',  'bocadillos-sandwiches',      'Menú',      'Sandwich',      6),
  (gen_random_uuid(), 'Hamburguesas',             'hamburguesas',               'Menú',      'Sandwich',      7),
  (gen_random_uuid(), 'Pizzas',                   'pizzas',                     'Menú',      'Pizza',         8),
  (gen_random_uuid(), 'Pastas',                   'pastas-menu',                'Menú',      'Utensils',      9),
  (gen_random_uuid(), 'Arroces',                  'arroces',                    'Menú',      'Utensils',     10),
  (gen_random_uuid(), 'Platos principales',       'platos-principales',         'Menú',      'Utensils',     11),
  (gen_random_uuid(), 'Parrilla y asados',        'parrilla-asados',            'Menú',      'Flame',        12),
  (gen_random_uuid(), 'Mariscos',                 'mariscos-menu',              'Menú',      'Fish',         13),
  (gen_random_uuid(), 'Pescados',                 'pescados-menu',              'Menú',      'Fish',         14),
  (gen_random_uuid(), 'Comida criolla',           'comida-criolla',             'Menú',      'Utensils',     15),
  (gen_random_uuid(), 'Comida internacional',     'comida-internacional',       'Menú',      'Utensils',     16),
  (gen_random_uuid(), 'Comida vegetariana',       'comida-vegetariana',         'Menú',      'Leaf',         17),
  (gen_random_uuid(), 'Comida vegana',            'comida-vegana',              'Menú',      'Leaf',         18),
  (gen_random_uuid(), 'Sin gluten',               'sin-gluten-menu',            'Menú',      'Leaf',         19),
  (gen_random_uuid(), 'Postres',                  'postres-menu',               'Menú',      'Cake',         20),
  (gen_random_uuid(), 'Helados y postres fríos',  'helados-postres-frios',      'Menú',      'IceCream',     21),
  (gen_random_uuid(), 'Menú infantil',            'menu-infantil',              'Menú',      'Baby',         22),
  (gen_random_uuid(), 'Menú del día',             'menu-del-dia',               'Menú',      'Utensils',     23),

-- =====================================================
-- GRUPO: ELECTRODOMÉSTICOS
-- =====================================================
  (gen_random_uuid(), 'Refrigeración',            'refrigeracion',              'Electrodomésticos', 'Refrigerator',   1),
  (gen_random_uuid(), 'Cocción',                  'coccion',                    'Electrodomésticos', 'Flame',          2),
  (gen_random_uuid(), 'Lavado',                   'lavado',                     'Electrodomésticos', 'Droplet',        3),
  (gen_random_uuid(), 'Climatización',            'climatizacion-producto',     'Electrodomésticos', 'Wind',           4),
  (gen_random_uuid(), 'Pequeños electrodomésticos','pequenos-electrodomesticos', 'Electrodomésticos', 'Coffee',         5),
  (gen_random_uuid(), 'Cuidado personal eléctrico','cuidado-personal-electrico','Electrodomésticos', 'Wind',           6),
  (gen_random_uuid(), 'Limpieza eléctrica',       'limpieza-electrica',         'Electrodomésticos', 'SprayCan',       7),

-- =====================================================
-- GRUPO: TECNOLOGÍA
-- =====================================================
  (gen_random_uuid(), 'Móviles y smartphones',    'moviles-smartphones',        'Tecnología', 'Smartphone',     1),
  (gen_random_uuid(), 'Tablets',                  'tablets',                    'Tecnología', 'Tablet',         2),
  (gen_random_uuid(), 'Computadoras y laptops',   'computadoras-laptops',       'Tecnología', 'Laptop',         3),
  (gen_random_uuid(), 'Monitores',                'monitores',                  'Tecnología', 'Monitor',        4),
  (gen_random_uuid(), 'Componentes PC',           'componentes-pc',             'Tecnología', 'Cpu',            5),
  (gen_random_uuid(), 'Accesorios tech',          'accesorios-tech',            'Tecnología', 'Cable',          6),
  (gen_random_uuid(), 'Audio',                    'audio',                      'Tecnología', 'Headphones',     7),
  (gen_random_uuid(), 'Televisores',              'televisores',                'Tecnología', 'Tv',             8),
  (gen_random_uuid(), 'Videojuegos',              'videojuegos',                'Tecnología', 'Gamepad2',       9),
  (gen_random_uuid(), 'Cámaras',                  'camaras',                    'Tecnología', 'Camera',        10),
  (gen_random_uuid(), 'Redes y conectividad',     'redes-conectividad',         'Tecnología', 'Wifi',          11),

-- =====================================================
-- GRUPO: HOGAR
-- =====================================================
  (gen_random_uuid(), 'Cocina y menaje',          'cocina-menaje',              'Hogar', 'ChefHat',            1),
  (gen_random_uuid(), 'Almacenamiento',           'almacenamiento',             'Hogar', 'Boxes',              2),
  (gen_random_uuid(), 'Decoración',               'decoracion-producto',        'Hogar', 'Lamp',               3),
  (gen_random_uuid(), 'Textiles del hogar',       'textiles-hogar',             'Hogar', 'Bed',                4),
  (gen_random_uuid(), 'Iluminación',              'iluminacion',                'Hogar', 'Lightbulb',          5),
  (gen_random_uuid(), 'Limpieza y aseo',          'limpieza-aseo',              'Hogar', 'SprayCan',           6),
  (gen_random_uuid(), 'Jardín y terraza',         'jardin-terraza',             'Hogar', 'Flower2',            7),

-- =====================================================
-- GRUPO: SALUD Y BELLEZA
-- =====================================================
  (gen_random_uuid(), 'Medicamentos',             'medicamentos',               'Salud y belleza', 'Pill',            1),
  (gen_random_uuid(), 'Suplementos y vitaminas',  'suplementos-vitaminas',      'Salud y belleza', 'FlaskConical',    2),
  (gen_random_uuid(), 'Cuidado personal',         'cuidado-personal',           'Salud y belleza', 'Droplet',         3),
  (gen_random_uuid(), 'Cosméticos',               'cosmeticos',                 'Salud y belleza', 'Brush',           4),
  (gen_random_uuid(), 'Perfumes',                 'perfumes',                   'Salud y belleza', 'Sparkles',        5),
  (gen_random_uuid(), 'Cuidado del cabello',      'cuidado-cabello',            'Salud y belleza', 'Wind',            6),
  (gen_random_uuid(), 'Cuidado de la piel',       'cuidado-piel',               'Salud y belleza', 'Droplet',         7),
  (gen_random_uuid(), 'Cuidado bucal',            'cuidado-bucal',              'Salud y belleza', 'Smile',           8),
  (gen_random_uuid(), 'Higiene femenina',         'higiene-femenina',           'Salud y belleza', 'Heart',           9),
  (gen_random_uuid(), 'Higiene masculina',        'higiene-masculina',          'Salud y belleza', 'User',           10),
  (gen_random_uuid(), 'Pañales y bebés',          'panales-bebes',              'Salud y belleza', 'Baby',           11),

-- =====================================================
-- GRUPO: ROPA Y MODA
-- =====================================================
  (gen_random_uuid(), 'Ropa de hombre',           'ropa-hombre',                'Ropa y moda', 'Shirt',           1),
  (gen_random_uuid(), 'Ropa de mujer',            'ropa-mujer',                 'Ropa y moda', 'Shirt',           2),
  (gen_random_uuid(), 'Ropa infantil',            'ropa-infantil',              'Ropa y moda', 'Baby',            3),
  (gen_random_uuid(), 'Ropa deportiva',           'ropa-deportiva',             'Ropa y moda', 'Dumbbell',        4),
  (gen_random_uuid(), 'Ropa interior',            'ropa-interior',              'Ropa y moda', 'Shirt',           5),
  (gen_random_uuid(), 'Calzado',                  'calzado-producto',           'Ropa y moda', 'Footprints',      6),
  (gen_random_uuid(), 'Bolsos y carteras',        'bolsos-carteras',            'Ropa y moda', 'Briefcase',       7),
  (gen_random_uuid(), 'Joyería',                  'joyeria-producto',           'Ropa y moda', 'Gem',             8),
  (gen_random_uuid(), 'Relojes',                  'relojes',                    'Ropa y moda', 'Watch',           9),
  (gen_random_uuid(), 'Gafas y óptica',           'gafas-optica',               'Ropa y moda', 'Glasses',        10),
  (gen_random_uuid(), 'Accesorios',               'accesorios-moda',            'Ropa y moda', 'Watch',          11),

-- =====================================================
-- GRUPO: OTROS
-- =====================================================
  (gen_random_uuid(), 'Papelería',                'papeleria',                  'Otros', 'PenTool',            1),
  (gen_random_uuid(), 'Libros',                   'libros',                     'Otros', 'Book',               2),
  (gen_random_uuid(), 'Juguetes',                 'juguetes-producto',          'Otros', 'ToyBrick',           3),
  (gen_random_uuid(), 'Mascotas',                 'mascotas-producto',          'Otros', 'Dog',                4),
  (gen_random_uuid(), 'Ferretería',               'ferreteria-producto',        'Otros', 'Hammer',             5),
  (gen_random_uuid(), 'Automotriz',               'automotriz',                 'Otros', 'Car',                6),
  (gen_random_uuid(), 'Deportes',                 'deportes',                   'Otros', 'Dumbbell',           7),
  (gen_random_uuid(), 'Bicicletas',               'bicicletas',                 'Otros', 'Bike',               8),
  (gen_random_uuid(), 'Instrumentos musicales',   'instrumentos-musicales',     'Otros', 'Guitar',             9),
  (gen_random_uuid(), 'Arte y manualidades',      'arte-manualidades',          'Otros', 'Palette',           10),
  (gen_random_uuid(), 'Regalos',                  'regalos',                    'Otros', 'Gift',              11),
  (gen_random_uuid(), 'Fiestas y decoración',     'fiestas-decoracion',         'Otros', 'PartyPopper',       12);