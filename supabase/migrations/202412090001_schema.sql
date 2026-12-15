-- Esquema reconstruido desde las consultas PHP del proyecto Univalle Espacios.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admin (
    codigo_admin TEXT PRIMARY KEY,
    contraseña TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    pais TEXT,
    sede TEXT,
    nombre TEXT,
    apellidos TEXT,
    edad INTEGER,
    genero TEXT,
    url TEXT,
    configuracion JSONB NOT NULL DEFAULT '{}'::jsonb,
    ping INTEGER,
    ultima_actividad TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS estudiante (
    codigo TEXT PRIMARY KEY,
    contraseña TEXT NOT NULL,
    correo TEXT UNIQUE,
    pais TEXT,
    sede TEXT,
    url TEXT,
    ultima_actividad TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS espacios (
    codigo_espacio TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    capacidad INTEGER CHECK (capacidad IS NULL OR capacidad > 0),
    estado TEXT NOT NULL DEFAULT 'Disponible'
        CHECK (estado IN ('Disponible', 'Ocupado', 'Mantenimiento')),
    sede TEXT,
    ubicacion TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE VIEW espacio AS
SELECT
    codigo_espacio,
    nombre,
    COALESCE(ubicacion, sede) AS ubicacion,
    capacidad,
    estado,
    sede,
    descripcion
FROM espacios;

CREATE OR REPLACE FUNCTION espacio_instead_insert()
RETURNS trigger AS $$
BEGIN
    INSERT INTO espacios (codigo_espacio, nombre, ubicacion, sede, capacidad, estado)
    VALUES (
        NEW.codigo_espacio,
        NEW.nombre,
        NEW.ubicacion,
        COALESCE(NEW.sede, NEW.ubicacion),
        NEW.capacidad,
        COALESCE(NEW.estado, 'Disponible')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION espacio_instead_delete()
RETURNS trigger AS $$
BEGIN
    DELETE FROM espacios WHERE codigo_espacio = OLD.codigo_espacio;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS espacio_insert_trg ON espacio;
CREATE TRIGGER espacio_insert_trg
INSTEAD OF INSERT ON espacio
FOR EACH ROW EXECUTE FUNCTION espacio_instead_insert();

DROP TRIGGER IF EXISTS espacio_delete_trg ON espacio;
CREATE TRIGGER espacio_delete_trg
INSTEAD OF DELETE ON espacio
FOR EACH ROW EXECUTE FUNCTION espacio_instead_delete();

CREATE TABLE IF NOT EXISTS solicitudes (
    id BIGSERIAL PRIMARY KEY,
    codigo_solicitud TEXT NOT NULL,
    codigo_espacio TEXT REFERENCES espacios(codigo_espacio) ON UPDATE CASCADE,
    nombre_espacio TEXT,
    descripcion TEXT,
    lugar TEXT,
    capacidad INTEGER,
    hora TIME,
    hora_inicio TIME,
    hora_finalizacion TIME,
    fecha DATE NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Pendiente'
        CHECK (estado IN ('Pendiente', 'Aprobado', 'Rechazado')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS solicitudes_unica_hora
    ON solicitudes (codigo_solicitud, fecha, hora_inicio);

CREATE INDEX IF NOT EXISTS solicitudes_fecha_idx ON solicitudes (fecha DESC);
CREATE INDEX IF NOT EXISTS solicitudes_estado_idx ON solicitudes (estado);

CREATE TABLE IF NOT EXISTS eventos (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    fecha DATE NOT NULL,
    hora_inicio TIME,
    hora_fin TIME,
    tipo_usuario TEXT CHECK (tipo_usuario IN ('estudiantes', 'administradores')),
    sede TEXT,
    lugar TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS eventos_fecha_idx ON eventos (fecha);

CREATE TABLE IF NOT EXISTS eventos_vistos (
    id BIGSERIAL PRIMARY KEY,
    evento_id BIGINT NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
    codigo_admin TEXT NOT NULL,
    visto SMALLINT NOT NULL DEFAULT 1 CHECK (visto IN (0, 1)),
    visto_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (evento_id, codigo_admin)
);

CREATE TABLE IF NOT EXISTS mensajes (
    id BIGSERIAL PRIMARY KEY,
    emisor TEXT NOT NULL,
    receptor TEXT NOT NULL,
    mensaje TEXT NOT NULL,
    fecha_envio TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS mensajes_receptor_idx ON mensajes (receptor, fecha_envio DESC);
