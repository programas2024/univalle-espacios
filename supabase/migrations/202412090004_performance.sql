-- ============================================================
-- Optimizaciones de rendimiento para Univalle Espacios
-- ============================================================

-- Búsquedas de texto por nombre/descripción/código
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS espacios_nombre_trgm
    ON espacios USING gin (nombre gin_trgm_ops);
CREATE INDEX IF NOT EXISTS espacios_codigo_trgm
    ON espacios USING gin (codigo_espacio gin_trgm_ops);
CREATE INDEX IF NOT EXISTS espacios_descripcion_trgm
    ON espacios USING gin (descripcion gin_trgm_ops);
CREATE INDEX IF NOT EXISTS espacios_sede_estado_idx
    ON espacios (sede, estado);

-- Solicitudes: los listados filtran por estado + fecha y ordenan por fecha.
CREATE INDEX IF NOT EXISTS solicitudes_estado_fecha_idx
    ON solicitudes (estado, fecha DESC, id DESC);
CREATE INDEX IF NOT EXISTS solicitudes_codigo_idx
    ON solicitudes (codigo_solicitud);
CREATE INDEX IF NOT EXISTS solicitudes_lugar_idx
    ON solicitudes (lugar);

-- Búsqueda de texto en solicitudes
CREATE INDEX IF NOT EXISTS solicitudes_nombre_trgm
    ON solicitudes USING gin (nombre_espacio gin_trgm_ops);
CREATE INDEX IF NOT EXISTS solicitudes_descripcion_trgm
    ON solicitudes USING gin (descripcion gin_trgm_ops);

-- Eventos: calendario por mes/sede y orden por fecha.
CREATE INDEX IF NOT EXISTS eventos_sede_fecha_idx
    ON eventos (sede, fecha, hora_inicio);
CREATE INDEX IF NOT EXISTS eventos_fecha_hora_idx
    ON eventos (fecha, hora_inicio);
CREATE INDEX IF NOT EXISTS eventos_nombre_trgm
    ON eventos USING gin (nombre gin_trgm_ops);

-- Vistas de eventos: la estadística hace DISTINCT por código.
CREATE INDEX IF NOT EXISTS eventos_vistos_codigo_idx
    ON eventos_vistos (codigo_admin, evento_id);

-- Mensajes: bandeja por receptor y conversación.
CREATE INDEX IF NOT EXISTS mensajes_emisor_receptor_idx
    ON mensajes (emisor, receptor, fecha_envio DESC);

-- Administradores conectados (últimos 5 minutos).
CREATE INDEX IF NOT EXISTS admin_ultima_actividad_idx
    ON admin (ultima_actividad DESC);
CREATE INDEX IF NOT EXISTS estudiante_ultima_actividad_idx
    ON estudiante (ultima_actividad DESC);

-- La tabla solicitudes se consulta mucho por fecha exacta.
CREATE INDEX IF NOT EXISTS solicitudes_fecha_idx2
    ON solicitudes (fecha);

ANALYZE espacios;
ANALYZE solicitudes;
ANALYZE eventos;
ANALYZE eventos_vistos;
ANALYZE mensajes;
ANALYZE admin;
ANALYZE estudiante;
