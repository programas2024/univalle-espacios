-- =====================================================================
-- Univalle Espacios · RLS corregido para servidor Node.js (rol postgres)
-- El servidor usa conexión directa con rol postgres (bypassa RLS por ser owner).
-- El frontend (si usa PostgREST) usa rol anon/authenticated.
-- NOTA: ALTER ROLE postgres BYPASSRLS requiere superuser; en Supabase el rol
-- postgres ya es owner de las tablas y omite RLS automáticamente.
-- =====================================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE IF EXISTS admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS estudiante ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS espacios ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS solicitudes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS eventos_vistos ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS mensajes ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas antiguas si existen (idempotente)
DROP POLICY IF EXISTS espacios_select_anon ON espacios;
DROP POLICY IF EXISTS eventos_select_auth ON eventos;
DROP POLICY IF EXISTS eventos_select_anon ON eventos;
DROP POLICY IF EXISTS solicitudes_select_auth ON solicitudes;
DROP POLICY IF EXISTS solicitudes_select_own ON solicitudes;
DROP POLICY IF EXISTS solicitudes_insert_student ON solicitudes;
DROP POLICY IF EXISTS solicitudes_update_admin ON solicitudes;
DROP POLICY IF EXISTS eventos_vistos_own ON eventos_vistos;
DROP POLICY IF EXISTS mensajes_select_own ON mensajes;
DROP POLICY IF EXISTS mensajes_insert_own ON mensajes;
DROP POLICY IF EXISTS admin_select_auth ON admin;
DROP POLICY IF EXISTS estudiante_select_own ON estudiante;

-- =====================================================================
-- POLÍTICAS PARA ANON (frontend público vía PostgREST)
-- =====================================================================

-- Espacios: lectura pública para catálogo
CREATE POLICY espacios_select_anon ON espacios
    FOR SELECT TO anon, authenticated
    USING (true);

-- Eventos: lectura pública para agenda
CREATE POLICY eventos_select_anon ON eventos
    FOR SELECT TO anon, authenticated
    USING (true);

-- =====================================================================
-- POLÍTICAS PARA AUTHENTICATED (usuarios logueados vía PostgREST)
-- =====================================================================

-- Solicitudes: usuarios ven las suyas, admins ven todas
CREATE POLICY solicitudes_select_own ON solicitudes
    FOR SELECT TO authenticated
    USING (
        codigo_solicitud = auth.uid()::text
        OR EXISTS (SELECT 1 FROM admin WHERE codigo_admin = auth.uid()::text)
    );

-- Solicitudes: estudiantes crean las suyas
CREATE POLICY solicitudes_insert_student ON solicitudes
    FOR INSERT TO authenticated
    WITH CHECK (codigo_solicitud = auth.uid()::text);

-- Solicitudes: admins actualizan estado
CREATE POLICY solicitudes_update_admin ON solicitudes
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM admin WHERE codigo_admin = auth.uid()::text))
    WITH CHECK (EXISTS (SELECT 1 FROM admin WHERE codigo_admin = auth.uid()::text));

-- Eventos_vistos: usuarios marcan los suyos (columna es codigo_admin)
CREATE POLICY eventos_vistos_own ON eventos_vistos
    FOR ALL TO authenticated
    USING (codigo_admin = auth.uid()::text)
    WITH CHECK (codigo_admin = auth.uid()::text);

-- Mensajes: usuarios ven sus conversaciones
CREATE POLICY mensajes_select_own ON mensajes
    FOR SELECT TO authenticated
    USING (emisor = auth.uid()::text OR receptor = auth.uid()::text);

CREATE POLICY mensajes_insert_own ON mensajes
    FOR INSERT TO authenticated
    WITH CHECK (emisor = auth.uid()::text);

-- Admin: admins ven lista de admins (sin contraseñas ni PIN)
CREATE POLICY admin_select_auth ON admin
    FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM admin WHERE codigo_admin = auth.uid()::text));

-- Estudiante: estudiantes ven su propio perfil
CREATE POLICY estudiante_select_own ON estudiante
    FOR SELECT TO authenticated
    USING (codigo = auth.uid()::text);

-- =====================================================================
-- GRANTS PARA ROLES
-- =====================================================================

-- Anon: solo lectura de catálogos públicos
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON espacios, eventos TO anon;

-- Authenticated: lectura/escritura según políticas
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON solicitudes, eventos_vistos, mensajes TO authenticated;
GRANT SELECT ON admin, estudiante TO authenticated;

-- Postgres (servidor Node.js): acceso total (owner omite RLS)
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO postgres;

-- Default privileges para futuras tablas
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT ALL ON SEQUENCES TO postgres;