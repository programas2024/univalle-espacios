-- RLS: el frontend solo puede usar la anon key.
-- PHP debe conectarse con DATABASE_URL (rol de servidor), nunca con service_role en el navegador.

ALTER TABLE admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiante ENABLE ROW LEVEL SECURITY;
ALTER TABLE espacios ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitudes ENABLE ROW LEVEL SECURITY;
ALTER TABLE eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE eventos_vistos ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes ENABLE ROW LEVEL SECURITY;

-- Lectura pública limitada de catálogos (sin contraseñas ni PIN).
CREATE POLICY espacios_select_anon ON espacios
    FOR SELECT TO anon, authenticated
    USING (true);

CREATE POLICY eventos_select_auth ON eventos
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY solicitudes_select_auth ON solicitudes
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY mensajes_select_own ON mensajes
    FOR SELECT TO authenticated
    USING (emisor = auth.uid()::text OR receptor = auth.uid()::text);

CREATE POLICY mensajes_insert_own ON mensajes
    FOR INSERT TO authenticated
    WITH CHECK (emisor = auth.uid()::text);

-- admin / estudiante: nada para anon. El login PHP usa la conexión de servidor.
REVOKE ALL ON TABLE admin FROM anon, authenticated;
GRANT SELECT (codigo_admin, correo, pais, sede, nombre, apellidos, edad, genero, url, ultima_actividad)
    ON admin TO authenticated;

REVOKE ALL ON TABLE estudiante FROM anon, authenticated;
GRANT SELECT (codigo, correo, pais, sede, url, ultima_actividad)
    ON estudiante TO authenticated;
