# Supabase (Univalle Espacios)

## Qué no va a git
- `.env`
- `config.js`
- `SUPABASE_SERVICE_ROLE_KEY`
- contraseña de Postgres
- contraseña de aplicación de Gmail

Copia `.env.example` → `.env` y `config.example.js` → `config.js`.

## Cómo aplicar las migraciones
```bash
npx supabase login
npx supabase link --project-ref TU_PROYECTO
npx supabase db push
```
O pega los SQL de `supabase/migrations/` en el SQL Editor del dashboard, en orden.

## Buenas prácticas
- **Anon key** solo en el navegador (`config.js`).
- **service_role** nunca en HTML/JS; si hace falta, solo en el servidor.
- PHP usa `DATABASE_URL` (usuario de base de datos), no la service_role.
- RLS está activo: el anon no lee contraseñas ni PIN (`admin.ping`).
- SSL obligatorio (`sslmode=require`).
- Tras el primer login cambia `Univalle2024!` y el PIN `1234`.

## Cuentas de prueba (seed)
| Rol | Código | Contraseña |
|---|---|---|
| Admin especial | 202156016 | Univalle2024! |
| Admin | 1001 | Univalle2024! |
| Estudiante | 202100001 | Univalle2024! |
