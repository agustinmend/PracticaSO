-- ── Tabla productos ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS productos (
    id             SERIAL          NOT NULL,
    nombre         VARCHAR(150)    NOT NULL,
    descripcion    TEXT,
    precio         NUMERIC(10, 2)  NOT NULL,
    stock          INT             NOT NULL DEFAULT 0,
    categoria      VARCHAR(100),
    codigo         VARCHAR(50)     UNIQUE,
    activo         BOOLEAN         NOT NULL DEFAULT TRUE,
    fecha_creacion DATE            NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (id)
);

-- ── Datos iniciales ───────────────────────────────────────────────────────────
INSERT INTO productos (nombre, descripcion, precio, stock, categoria, codigo) VALUES
('Teclado mecánico',       'Teclado con switches táctiles RGB',         85.00,  50, 'Periféricos',  'PRD-001'),
('Monitor 24"',            'Monitor Full HD IPS 75Hz',                 220.00,  20, 'Monitores',    'PRD-002'),
('Mouse inalámbrico',      'Mouse ergonómico con receptor USB',         35.00, 100, 'Periféricos',  'PRD-003'),
('Silla de oficina',       'Silla ergonómica con soporte lumbar',      180.00,  15, 'Mobiliario',   'PRD-004'),
('Disco SSD 1TB',          'Unidad de estado sólido SATA 2.5"',         90.00,  75, 'Almacenamiento','PRD-005'),
('Auriculares Bluetooth',  'Auriculares over-ear con cancelación de ruido', 60.00, 40, 'Audio',     'PRD-006'),
('Webcam HD',              'Cámara web 1080p con micrófono integrado',  45.00,  30, 'Periféricos',  'PRD-007'),
('Hub USB-C 7 en 1',       'Adaptador multipuerto USB-C',               28.00,  60, 'Accesorios',   'PRD-008'),
('Lámpara LED escritorio', 'Lámpara con intensidad y temperatura ajustable', 22.00, 80, 'Iluminación','PRD-009'),
('Alfombrilla XXL',        'Alfombrilla de escritorio 90x40cm',         18.00, 120, 'Accesorios',   'PRD-010');
