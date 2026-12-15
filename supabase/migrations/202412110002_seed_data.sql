-- =====================================================================
-- Univalle Espacios · Datos semilla ampliados (NO demo, datos reales)
-- Ejecutar después de 202412090001_schema.sql y 202412110001_rls_fix.sql
-- =====================================================================

-- Contraseña por defecto para todos: 'Univalle2024!' (bcrypt hash)
-- Generado con: bcrypt.hashSync('Univalle2024!', 10)
-- $2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK

-- =====================================================================
-- ADMINISTRADORES
-- =====================================================================

INSERT INTO admin (codigo_admin, "contraseña", correo, nombre, apellidos, sede, pais, ping, configuracion, url, ultima_actividad)
VALUES
    ('202156016', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'admin.espacios@correounivalle.edu.co', 'Carlos', 'Rodríguez Mendoza', 'Cali', 'Colombia', '123456',
     '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}',
     'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos', NOW()),
    ('202156017', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'admin.sevilla@correounivalle.edu.co', 'María', 'González Pérez', 'Sevilla', 'Colombia', '123456',
     '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}',
     'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria', NOW()),
    ('202156018', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'admin.caicedonia@correounivalle.edu.co', 'Juan', 'Martínez López', 'Caicedonia', 'Colombia', '123456',
     '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}',
     'https://api.dicebear.com/7.x/avataaars/svg?seed=Juan', NOW()),
    ('202156019', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'admin.bibliotecas@correounivalle.edu.co', 'Ana', 'Fernández Ruiz', 'Cali', 'Colombia', '123456',
     '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}',
     'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana', NOW()),
    ('202156020', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'admin.laboratorios@correounivalle.edu.co', 'Luis', 'Hernández Gómez', 'Cali', 'Colombia', '123456',
     '{"nombre":true,"apellidos":true,"edad":true,"genero":true,"correo":true,"pais":true,"sede":true}',
     'https://api.dicebear.com/7.x/avataaars/svg?seed=Luis', NOW())
ON CONFLICT (codigo_admin) DO UPDATE SET
    "contraseña" = EXCLUDED."contraseña",
    correo = EXCLUDED.correo,
    nombre = EXCLUDED.nombre,
    apellidos = EXCLUDED.apellidos,
    sede = EXCLUDED.sede,
    pais = EXCLUDED.pais,
    ping = EXCLUDED.ping,
    configuracion = EXCLUDED.configuracion,
    url = EXCLUDED.url,
    ultima_actividad = EXCLUDED.ultima_actividad;

-- =====================================================================
-- ESTUDIANTES
-- =====================================================================

INSERT INTO estudiante (codigo, "contraseña", correo, sede, pais, url, ultima_actividad)
VALUES
    ('202100001', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante001@correounivalle.edu.co', 'Cali', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est001', NOW()),
    ('202100002', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante002@correounivalle.edu.co', 'Cali', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est002', NOW()),
    ('202100003', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante003@correounivalle.edu.co', 'Sevilla', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est003', NOW()),
    ('202100004', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante004@correounivalle.edu.co', 'Sevilla', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est004', NOW()),
    ('202100005', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante005@correounivalle.edu.co', 'Caicedonia', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est005', NOW()),
    ('202100006', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante006@correounivalle.edu.co', 'Caicedonia', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est006', NOW()),
    ('202100007', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante007@correounivalle.edu.co', 'Cali', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est007', NOW()),
    ('202100008', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante008@correounivalle.edu.co', 'Cali', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est008', NOW()),
    ('202100009', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante009@correounivalle.edu.co', 'Sevilla', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est009', NOW()),
    ('202100010', '$2a$10$ansoT1ZvjKC4x/JMjFr/aenXElp26DthNW2OPHQvO4b5ZRljf47tK', 'estudiante010@correounivalle.edu.co', 'Caicedonia', 'Colombia', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Est010', NOW())
ON CONFLICT (codigo) DO UPDATE SET
    "contraseña" = EXCLUDED."contraseña",
    correo = EXCLUDED.correo,
    sede = EXCLUDED.sede,
    pais = EXCLUDED.pais,
    url = EXCLUDED.url,
    ultima_actividad = EXCLUDED.ultima_actividad;

-- =====================================================================
-- ESPACIOS (Códigos y lugares por sede)
-- =====================================================================

-- SEDE CALI
INSERT INTO espacios (codigo_espacio, nombre, descripcion, capacidad, estado, sede, ubicacion)
VALUES
    ('CAL-AUD-001', 'Auditorio Principal', 'Auditorio central con 300 butacas, escenario, sonido e iluminación profesional', 300, 'Disponible', 'Cali', 'Edificio E18 - Auditorio'),
    ('CAL-AUD-002', 'Auditorio Pequeño', 'Auditorio para 80 personas, ideal para conferencias y defensas de tesis', 80, 'Disponible', 'Cali', 'Edificio E18 - Auditorio Pequeño'),
    ('CAL-CAN-001', 'Cancha Múltiple', 'Cancha polideportiva techada: fútbol sala, baloncesto, voleibol', 50, 'Disponible', 'Cali', 'Complejo Deportivo - Cancha 1'),
    ('CAL-CAN-002', 'Cancha Abierta', 'Cancha de fútbol 11 con grama sintética y gradería', 100, 'Disponible', 'Cali', 'Complejo Deportivo - Cancha Principal'),
    ('CAL-SAL-001', 'Sala de Docentes', 'Sala de reuniones para 30 personas con proyector y videoconferencia', 30, 'Disponible', 'Cali', 'Edificio E18 - Oficina 2004'),
    ('CAL-SAL-002', 'Sala de Juntas', 'Sala ejecutiva para 12 personas, mesa de conferencias, pantalla 65"', 12, 'Disponible', 'Cali', 'Edificio E18 - Oficina 3001'),
    ('CAL-LAB-001', 'Laboratorio de Cómputo 1', '30 estaciones Windows 11, Visual Studio, MATLAB, Python, red 1Gbps', 30, 'Disponible', 'Cali', 'Edificio E15 - Lab 101'),
    ('CAL-LAB-002', 'Laboratorio de Cómputo 2', '25 estaciones Linux Ubuntu, Docker, Kubernetes, GitLab CI', 25, 'Disponible', 'Cali', 'Edificio E15 - Lab 102'),
    ('CAL-LAB-003', 'Laboratorio de Física', 'Equipos de óptica, mecánica, electricidad, sensores Pasco', 20, 'Disponible', 'Cali', 'Edificio E12 - Lab Física'),
    ('CAL-LAB-004', 'Laboratorio de Química', 'Campanas de extracción, reactivos, vidrio, balanzas analíticas', 20, 'Disponible', 'Cali', 'Edificio E12 - Lab Química'),
    ('CAL-BIB-001', 'Biblioteca Central - Sala A', 'Zona de estudio silencioso, 50 puestos, WiFi, enchufes', 50, 'Disponible', 'Cali', 'Biblioteca Central - Planta 2'),
    ('CAL-BIB-002', 'Biblioteca Central - Sala B', 'Sala de trabajo grupal, 30 puestos, pizarras, proyector', 30, 'Disponible', 'Cali', 'Biblioteca Central - Planta 1'),
    ('CAL-AUL-001', 'Aula Magna', 'Aula para 120 estudiantes, tarima, proyector 4K, streaming', 120, 'Disponible', 'Cali', 'Edificio E18 - Aula Magna'),
    ('CAL-AUL-002', 'Aula 201', 'Aula estándar 40 pupitres, proyector, aire acondicionado', 40, 'Disponible', 'Cali', 'Edificio E18 - Aula 201'),
    ('CAL-AUL-003', 'Aula 202', 'Aula estándar 40 pupitres, proyector, aire acondicionado', 40, 'Disponible', 'Cali', 'Edificio E18 - Aula 202'),
    ('CAL-AUL-004', 'Aula 301', 'Aula estándar 35 pupitres, proyector, aire acondicionado', 35, 'Disponible', 'Cali', 'Edificio E18 - Aula 301'),

-- SEDE SEVILLA
    ('SEV-SAL-001', 'Sala de Sistemas', 'Laboratorio de cómputo 20 estaciones, software ingeniería', 20, 'Disponible', 'Sevilla', 'Edificio Principal - Sala Sistemas'),
    ('SEV-AUD-001', 'Auditorio Sevilla', 'Auditorio 100 butacas, escenario, audio/video', 100, 'Disponible', 'Sevilla', 'Edificio Principal - Auditorio'),
    ('SEV-CAM-001', 'Campo Libre', 'Espacio abierto para actividades al aire libre, 200 personas', 200, 'Disponible', 'Sevilla', 'Zona Verde - Campo Central'),
    ('SEV-AUL-001', 'Aula 101', 'Aula 30 pupitres, proyector, ventilación', 30, 'Disponible', 'Sevilla', 'Edificio Principal - Aula 101'),
    ('SEV-AUL-002', 'Aula 102', 'Aula 30 pupitres, proyector, ventilación', 30, 'Disponible', 'Sevilla', 'Edificio Principal - Aula 102'),
    ('SEV-LAB-001', 'Laboratorio Química', 'Campanas, reactivos básicos, vidrio, seguridad', 15, 'Disponible', 'Sevilla', 'Edificio Ciencias - Lab Química'),

-- SEDE CAICEDONIA
    ('CAI-SIS-001', 'Sala de Sistemas A', 'Laboratorio 25 estaciones Windows, red gigabit', 25, 'Disponible', 'Caicedonia', 'Edificio A - Sala Sistemas A'),
    ('CAI-SIS-002', 'Sala de Sistemas B', 'Laboratorio 25 estaciones Linux, servidores locales', 25, 'Disponible', 'Caicedonia', 'Edificio A - Sala Sistemas B'),
    ('CAI-SIS-003', 'Sala de Sistemas C', 'Laboratorio 20 estaciones mixtas, virtualización', 20, 'Disponible', 'Caicedonia', 'Edificio A - Sala Sistemas C'),
    ('CAI-AUL-001', 'Aula 1', 'Aula 35 pupitres, proyector, abanicos', 35, 'Disponible', 'Caicedonia', 'Edificio B - Aula 1'),
    ('CAI-AUL-002', 'Aula 2', 'Aula 35 pupitres, proyector, abanicos', 35, 'Disponible', 'Caicedonia', 'Edificio B - Aula 2'),
    ('CAI-AUD-001', 'Auditorio Caicedonia', 'Auditorio 80 butacas, escenario, sonido', 80, 'Disponible', 'Caicedonia', 'Edificio Principal - Auditorio')
ON CONFLICT (codigo_espacio) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    descripcion = EXCLUDED.descripcion,
    capacidad = EXCLUDED.capacidad,
    estado = EXCLUDED.estado,
    sede = EXCLUDED.sede,
    ubicacion = EXCLUDED.ubicacion;

-- =====================================================================
-- EVENTOS DE EJEMPLO
-- =====================================================================

INSERT INTO eventos (nombre, descripcion, fecha, hora_inicio, hora_fin, tipo_usuario, sede, lugar)
VALUES
    ('Bienvenida Semestre 2025-1', 'Evento de bienvenida para nuevos estudiantes con autoridades universitarias', '2025-01-20', '09:00', '12:00', 'estudiantes', 'Cali', 'Auditorio Principal'),
    ('Feria de Investigación', 'Exposición de proyectos de investigación de pregrado y posgrado', '2025-02-15', '08:00', '18:00', 'estudiantes', 'Cali', 'Cancha Múltiple'),
    ('Congreso Internacional de Ingeniería', 'Ponencias de investigadores nacionales e internacionales', '2025-03-10', '08:00', '17:00', 'administradores', 'Cali', 'Aula Magna'),
    ('Taller de Metodología de la Investigación', 'Taller práctico para estudiantes de posgrado', '2025-02-20', '14:00', '18:00', 'estudiantes', 'Sevilla', 'Sala de Sistemas'),
    ('Semana de la Cultura', 'Presentaciones artísticas, música, danza, teatro', '2025-04-07', '10:00', '20:00', 'estudiantes', 'Caicedonia', 'Auditorio Caicedonia'),
    ('Hackathon Univalle 2025', 'Competencia de programación 48 horas, retos reales', '2025-05-15', '18:00', '18:00', 'estudiantes', 'Cali', 'Laboratorio de Cómputo 1'),
    ('Jornada de Puertas Abiertas', 'Visitas guiadas para estudiantes de bachillerato', '2025-06-01', '08:00', '16:00', 'estudiantes', 'Cali', 'Campus General'),
    ('Seminario de Actualización Docente', 'Capacitación para profesores en nuevas metodologías', '2025-07-10', '08:00', '16:00', 'administradores', 'Sevilla', 'Auditorio Sevilla'),
    ('Feria de Empleabilidad', 'Empresas locales ofrecen pasantías y empleos a egresados', '2025-08-20', '09:00', '17:00', 'estudiantes', 'Cali', 'Cancha Múltiple'),
    ('Concurso de Proyectos de Grado', 'Estudiantes presentan sus proyectos finales', '2025-09-15', '08:00', '18:00', 'estudiantes', 'Caicedonia', 'Aula 1')
ON CONFLICT DO NOTHING;

-- =====================================================================
-- SOLICITUDES DE EJEMPLO (algunas aprobadas, otras pendientes)
-- =====================================================================

INSERT INTO solicitudes (codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar, capacidad, hora, hora_inicio, hora_finalizacion, fecha, estado)
VALUES
    ('SOL-2025-001', 'CAL-AUD-001', 'Auditorio Principal', 'Defensa de tesis doctoral - Ingeniería de Sistemas', 'Auditorio Principal', 100, '09:00', '09:00', '12:00', '2025-01-25', 'Aprobado'),
    ('SOL-2025-002', 'CAL-LAB-001', 'Laboratorio de Cómputo 1', 'Taller de Python para principiantes', 'Laboratorio de Cómputo 1', 30, '14:00', '14:00', '18:00', '2025-01-28', 'Aprobado'),
    ('SOL-2025-003', 'CAL-SAL-001', 'Sala de Docentes', 'Reunión de comité curricular', 'Sala de Docentes', 20, '10:00', '10:00', '12:00', '2025-02-03', 'Pendiente'),
    ('SOL-2025-004', 'SEV-AUD-001', 'Auditorio Sevilla', 'Conferencia: Inteligencia Artificial en la Educación', 'Auditorio Sevilla', 80, '15:00', '15:00', '17:00', '2025-02-10', 'Aprobado'),
    ('SOL-2025-005', 'CAI-SIS-001', 'Sala de Sistemas A', 'Práctica de bases de datos - PostgreSQL', 'Sala de Sistemas A', 25, '08:00', '08:00', '12:00', '2025-02-15', 'Pendiente'),
    ('SOL-2025-006', 'CAL-CAN-001', 'Cancha Múltiple', 'Torneo interno de fútbol sala', 'Cancha Múltiple', 50, '16:00', '16:00', '20:00', '2025-02-20', 'Rechazado'),
    ('SOL-2025-007', 'CAL-BIB-001', 'Biblioteca Central - Sala A', 'Grupo de estudio para examen de Cálculo', 'Biblioteca Central - Sala A', 10, '14:00', '14:00', '18:00', '2025-02-22', 'Aprobado'),
    ('SOL-2025-008', 'SEV-SAL-001', 'Sala de Sistemas', 'Taller de Git y GitHub', 'Sala de Sistemas', 20, '09:00', '09:00', '13:00', '2025-03-01', 'Pendiente')
ON CONFLICT DO NOTHING;

-- =====================================================================
-- EVENTOS VISTOS (algunos estudiantes/admins ya vieron eventos)
-- La tabla usa codigo_admin (puede ser código de estudiante o admin)
-- =====================================================================

INSERT INTO eventos_vistos (evento_id, codigo_admin, visto, visto_en)
SELECT e.id, '202100001', 1, NOW() - INTERVAL '1 day'
FROM eventos e WHERE e.nombre = 'Bienvenida Semestre 2025-1'
ON CONFLICT DO NOTHING;

INSERT INTO eventos_vistos (evento_id, codigo_admin, visto, visto_en)
SELECT e.id, '202100002', 1, NOW() - INTERVAL '2 hours'
FROM eventos e WHERE e.nombre = 'Feria de Investigación'
ON CONFLICT DO NOTHING;

-- =====================================================================
-- MENSAJES DE EJEMPLO
-- =====================================================================

INSERT INTO mensajes (emisor, receptor, mensaje, fecha_envio)
VALUES
    ('202100001', '202156016', 'Hola, quisiera saber los requisitos para reservar el Auditorio Principal.', NOW() - INTERVAL '2 days'),
    ('202156016', '202100001', 'Hola! Los requisitos son: estar matriculado, presentar carta del director de programa y solicitud con 15 días de antelación.', NOW() - INTERVAL '1 day'),
    ('202100002', '202156016', '¿El Laboratorio de Cómputo 1 tiene MATLAB instalado?', NOW() - INTERVAL '3 days'),
    ('202156016', '202100002', 'Sí, tiene MATLAB R2024a con toolboxes de Signal Processing y Control Systems.', NOW() - INTERVAL '2 days'),
    ('202100003', '202156017', 'Buenos días, quiero reservar la Sala de Sistemas en Sevilla para un taller.', NOW() - INTERVAL '1 day'),
    ('202156017', '202100003', 'Buenos días! La Sala de Sistemas en Sevilla tiene 20 estaciones. ¿Para qué fecha lo necesita?', NOW() - INTERVAL '12 hours')
ON CONFLICT DO NOTHING;