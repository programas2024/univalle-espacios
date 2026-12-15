-- =====================================================================
-- Univalle Espacios · rol de aplicación para PostgreSQL (Supabase)
-- Ejecutar UNA VEZ en: Supabase Dashboard → SQL Editor → New query
--
-- Crea un usuario de base de datos dedicado para el servidor Node.js.
-- No cambia la contraseña de `postgres` ni afecta otras integraciones.
-- =====================================================================

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'univalle_app') then
    create role univalle_app login password 'UnivalleApp2024!';
  end if;
end
$$;

-- El servidor necesita leer y escribir todas las tablas y vistas del esquema.
grant usage on schema public to univalle_app;
grant select, insert, update, delete on all tables in schema public to univalle_app;
grant usage, select on all sequences in schema public to univalle_app;

-- Permisos para objetos que se creen en el futuro (migraciones).
alter default privileges in schema public
  grant select, insert, update, delete on tables to univalle_app;
alter default privileges in schema public
  grant usage, select on sequences to univalle_app;

-- Las tablas tienen RLS activado; el rol de servidor debe poder omitirlo.
alter role univalle_app bypassrls;

-- Comprobación rápida (debe devolver filas).
-- select codigo_espacio, nombre from espacio limit 3;
