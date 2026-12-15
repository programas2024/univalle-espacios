-- Datos iniciales. Contraseña de todos: Univalle2024!
-- Cámbiala al entrar. El PIN del admin especial es 1234.

INSERT INTO admin (
    codigo_admin, contraseña, correo, pais, sede, nombre, apellidos, edad, genero, ping, configuracion
) VALUES (
    '202156016',
    crypt('Univalle2024!', gen_salt('bf')),
    'admin.especial@univalle.edu.co',
    'Colombia',
    'Cali',
    'Admin',
    'Especial',
    30,
    'Otro',
    1234,
    '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}'::jsonb
)
ON CONFLICT (codigo_admin) DO NOTHING;

INSERT INTO admin (
    codigo_admin, contraseña, correo, pais, sede, nombre, apellidos, ping
) VALUES (
    '1001',
    crypt('Univalle2024!', gen_salt('bf')),
    'admin.cali@univalle.edu.co',
    'Colombia',
    'Cali',
    'Coordinación',
    'Cali',
    1234
)
ON CONFLICT (codigo_admin) DO NOTHING;

INSERT INTO estudiante (codigo, contraseña, correo, pais, sede)
VALUES (
    '202100001',
    crypt('Univalle2024!', gen_salt('bf')),
    'estudiante@univalle.edu.co',
    'Colombia',
    'Cali'
)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO espacios (codigo_espacio, nombre, descripcion, capacidad, estado, sede, ubicacion) VALUES
    ('CAL-101', 'Auditorio Meléndez', 'Auditorio principal campus Cali', 200, 'Disponible', 'Cali', 'Cali'),
    ('CAL-202', 'Sala múltiple E1', 'Sala para talleres y reservas', 40, 'Disponible', 'Cali', 'Cali'),
    ('CAI-010', 'Aula Caicedonia 1', 'Espacio académico sede Caicedonia', 35, 'Disponible', 'Caicedonia', 'Caicedonia'),
    ('SEV-010', 'Aula Sevilla 1', 'Espacio académico sede Sevilla', 30, 'Disponible', 'Sevilla', 'Sevilla')
ON CONFLICT (codigo_espacio) DO NOTHING;

INSERT INTO eventos (nombre, descripcion, fecha, hora_inicio, hora_fin, tipo_usuario, sede, lugar)
SELECT 'Bienvenida semestre', 'Inducción a la comunidad universitaria', CURRENT_DATE + 7, '08:00', '10:00', 'estudiantes', 'cali', 'Auditorio Meléndez'
WHERE NOT EXISTS (SELECT 1 FROM eventos LIMIT 1);
