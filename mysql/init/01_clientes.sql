USE app_db;

CREATE TABLE IF NOT EXISTS clientes (
    id            INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    nombre        VARCHAR(100)    NOT NULL,
    apellido      VARCHAR(100)    NOT NULL,
    email         VARCHAR(150)    NOT NULL UNIQUE,
    telefono      VARCHAR(20),
    ciudad        VARCHAR(100),
    fecha_registro DATE           NOT NULL DEFAULT (CURRENT_DATE),
    activo        TINYINT(1)      NOT NULL DEFAULT 1,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO clientes (nombre, apellido, email, telefono, ciudad, fecha_registro) VALUES
('Carlos',    'Mendoza',    'carlos.mendoza@email.com',    '591-70012345', 'La Paz',          '2024-01-15'),
('Ana',       'Quispe',     'ana.quispe@email.com',        '591-71123456', 'Cochabamba',      '2024-02-03'),
('Luis',      'Torrez',     'luis.torrez@email.com',       '591-72234567', 'Santa Cruz',      '2024-02-20'),
('María',     'Flores',     'maria.flores@email.com',      '591-73345678', 'Oruro',           '2024-03-08'),
('Jorge',     'Mamani',     'jorge.mamani@email.com',      '591-74456789', 'Potosí',          '2024-03-22'),
('Sofía',     'Choque',     'sofia.choque@email.com',      '591-75567890', 'La Paz',          '2024-04-10'),
('Diego',     'Vargas',     'diego.vargas@email.com',      '591-76678901', 'Sucre',           '2024-04-28'),
('Valentina', 'Rojas',      'valentina.rojas@email.com',   '591-77789012', 'Trinidad',        '2024-05-14'),
('Roberto',   'Condori',    'roberto.condori@email.com',   '591-78890123', 'Cobija',          '2024-05-30'),
('Camila',    'Gutierrez',  'camila.gutierrez@email.com',  '591-79901234', 'Santa Cruz',      '2024-06-18');
