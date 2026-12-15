# Supabase (Univalle Espacios)

## Qué no va a git
- `.env` (conexión real y `SESSION_SECRET`)
- `SUPABASE_SERVICE_ROLE_KEY`
- Contraseña de Postgres
- Contraseña de aplicación de Gmail

Copia `.env.example` → `.env` y completa los valores.

## Cómo aplicar las migraciones
```bash
npx supabase login
npx supabase link --project-ref TU_PROYECTO
npx supabase db push
```
O pega los SQL de `supabase/migrations/` en el SQL Editor del dashboard, en orden.

Las migraciones solo crean el esquema, las políticas RLS y los índices. **No
insertan usuarios, contraseñas ni datos de ejemplo** y nunca sobrescriben
contraseñas existentes.

## Crear la primera cuenta
```bash
npm run user:create -- --tipo admin --codigo 202199999 \
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali
```

Si no indicas `--password`, se genera una contraseña aleatoria y se muestra una
sola vez. Las contraseñas se guardan cifradas con bcrypt en la tabla
correspondiente (`admin` o `estudiante`) y se pueden cambiar desde la
plataforma; el cambio queda guardado en Supabase, no en la sesión del navegador.

## Buenas prácticas
- **Anon key** solo en el navegador (es pública).
- **service_role** nunca en HTML/JS; si hace falta, solo en el servidor.
- La aplicación Node usa `DATABASE_URL` (usuario de base de datos), no la
  service_role.
- RLS está activo: el anon no lee contraseñas ni PIN (`admin.ping`).
- SSL obligatorio (`sslmode=require`).
- Configura un `SESSION_SECRET` largo y aleatorio en producción y sirve por
  HTTPS (`COOKIE_SECURE=true`).
